import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@directapply/config";

import type { Database } from "./database.types.ts";
import {
  mapOpenJob,
  type CompanyRow,
  type JobListItem,
  type JobListRow,
} from "./jobs.mapper.ts";

export type {
  EmploymentType,
  JobListItem,
  RemoteScope,
  Seniority,
} from "./jobs.mapper.ts";

// Kept as a namespace so the new-key prefix can be enforced without embedding
// a key-looking literal in the repository.
const SUPABASE_KEY_NAMESPACE = "sb";

/**
 * Hard safety cap, not pagination. The jobs page asks for the whole public
 * surface once and filters it in the browser; rows beyond this cap are not
 * returned until a later ticket adds paging.
 */
export const MAX_OPEN_JOBS = 200;

const JOB_COLUMNS =
  "id,title,company_id,apply_url,location_raw,remote_scope,posted_at,first_seen_at,employment_type,seniority,technologies,country_codes,experience_min_years,experience_max_years,description_text";

type PublishableServerClient = ReturnType<typeof createPublishableServerClient>;

function createPublishableServerClient() {
  const env = getEnv();
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!publishableKey.startsWith(`${SUPABASE_KEY_NAMESPACE}_publishable_`)) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY must be a new Supabase publishable key.",
    );
  }

  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Restricts a jobs query to employers that passed identity verification. The
 * jobs table itself cannot join companies without losing RLS, so the verified
 * ids are read first and the publishable client applies the same filter again.
 */
async function verifiedCompanyIds(
  client: PublishableServerClient,
  companyIds?: readonly string[],
): Promise<string[]> {
  if (companyIds?.length === 0) return [];

  const base = client.from("companies").select("id").eq("verified", true);
  const result = companyIds
    ? await base.in("id", [...companyIds])
    : await base;

  if (result.error) {
    throw new Error("Could not load verified companies.");
  }

  return (result.data ?? []).map((company) => company.id);
}

async function loadCompanies(
  client: PublishableServerClient,
  companyIds: readonly string[],
): Promise<Map<string, CompanyRow>> {
  if (companyIds.length === 0) return new Map();

  const result = await client
    .from("companies")
    .select("id,name,slug")
    .in("id", [...companyIds])
    .eq("verified", true);

  if (result.error) {
    throw new Error("Could not load companies for open jobs.");
  }

  return new Map(
    (result.data ?? []).map((company: CompanyRow) => [company.id, company]),
  );
}

async function mapRows(
  client: PublishableServerClient,
  rows: JobListRow[],
): Promise<JobListItem[]> {
  if (rows.length === 0) return [];

  const companies = await loadCompanies(
    client,
    [...new Set(rows.map((row) => row.company_id))],
  );

  return rows.flatMap((row) => {
    const company = companies.get(row.company_id);
    return company ? [mapOpenJob(row, company)] : [];
  });
}

/**
 * Reads the public jobs surface with the publishable key, so Postgres RLS is
 * exercised exactly as it is for a public visitor. No service-role client is
 * used here. Returns at most MAX_OPEN_JOBS rows, newest posted first, with
 * rows that have no posted date last.
 */
export async function listOpenJobs(): Promise<JobListItem[]> {
  const client = createPublishableServerClient();
  const verifiedIds = await verifiedCompanyIds(client);

  const result = await client
    .from("jobs")
    .select(JOB_COLUMNS)
    .eq("status", "open")
    .in("company_id", verifiedIds)
    .order("posted_at", { ascending: false, nullsFirst: false })
    .order("first_seen_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(MAX_OPEN_JOBS);

  if (result.error) {
    throw new Error("Could not load open jobs.");
  }

  return mapRows(client, (result.data ?? []) as JobListRow[]);
}

/**
 * Number of verified companies, read through the publishable key so the
 * company typeahead can decide whether its local index covers the full set.
 */
export async function countVerifiedCompanies(): Promise<number> {
  const client = createPublishableServerClient();
  const result = await client
    .from("companies")
    .select("id", { count: "exact", head: true })
    .eq("verified", true);

  if (result.error) {
    throw new Error("Could not count verified companies.");
  }

  return result.count ?? 0;
}
