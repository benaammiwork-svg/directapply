import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@directapply/config";

import type { Database } from "./database.types";
import {
  mapOpenJob,
  type CompanyNameRow,
  type JobListItem,
  type JobListRow,
} from "./jobs.mapper";
import {
  escapeLikePattern,
  normalizeJobsQuery,
  type JobsQuery,
  type NormalizedJobsQuery,
} from "./jobs.query";

export type { JobListItem, RemoteScope } from "./jobs.mapper";
export type { JobsQuery } from "./jobs.query";

// Kept as a namespace so the new-key prefix can be enforced without embedding
// a key-looking literal in the repository.
const SUPABASE_KEY_NAMESPACE = "sb";
const MAX_OPEN_JOBS = 50;
const JOB_COLUMNS =
  "id,title,company_id,apply_url,location_raw,remote_scope,first_seen_at";

export type CompanyOption = Pick<CompanyNameRow, "id" | "name">;

type PublishableServerClient = ReturnType<
  typeof createPublishableServerClient
>;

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

function buildJobsQuery(
  client: PublishableServerClient,
  filters: NormalizedJobsQuery,
  options: { companyIds?: readonly string[]; searchVector?: boolean } = {},
) {
  let query = client.from("jobs").select(JOB_COLUMNS).eq("status", "open");

  if (options.searchVector !== false && filters.q) {
    query = query.textSearch("search_vector", filters.q, {
      type: "websearch",
      config: "english",
    });
  }

  if (filters.scope) query = query.eq("remote_scope", filters.scope);
  if (filters.companyId) query = query.eq("company_id", filters.companyId);
  if (options.companyIds && options.companyIds.length > 0) {
    query = query.in("company_id", [...options.companyIds]);
  }

  return query
    .order("first_seen_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(MAX_OPEN_JOBS);
}

function dedupeAndSort(rows: JobListRow[]): JobListRow[] {
  const byId = new Map<string, JobListRow>();

  for (const row of rows) {
    if (!byId.has(row.id)) byId.set(row.id, row);
  }

  return [...byId.values()]
    .sort((left, right) => {
      const leftTime = Date.parse(left.first_seen_at);
      const rightTime = Date.parse(right.first_seen_at);

      if (leftTime !== rightTime) return rightTime - leftTime;
      return left.id.localeCompare(right.id);
    })
    .slice(0, MAX_OPEN_JOBS);
}

async function loadCompanyNames(
  client: PublishableServerClient,
  companyIds: readonly string[],
): Promise<Map<string, string>> {
  if (companyIds.length === 0) return new Map();

  const result = await client
    .from("companies")
    .select("id,name")
    .in("id", [...companyIds])
    .eq("verified", true);

  if (result.error) {
    throw new Error("Could not load companies for open jobs.");
  }

  return new Map(
    (result.data ?? []).map((company: CompanyNameRow) => [
      company.id,
      company.name,
    ]),
  );
}

async function mapRows(
  client: PublishableServerClient,
  rows: JobListRow[],
): Promise<JobListItem[]> {
  if (rows.length === 0) return [];

  const companyNames = await loadCompanyNames(
    client,
    [...new Set(rows.map((row) => row.company_id))],
  );

  return rows.flatMap((row) => {
    const companyName = companyNames.get(row.company_id);
    return companyName ? [mapOpenJob(row, companyName)] : [];
  });
}

/**
 * Reads the public jobs surface with the publishable key, so Postgres RLS is
 * exercised exactly as it is for a public visitor. No service-role client is
 * used here.
 */
export async function listOpenJobs(
  filters: JobsQuery = {},
): Promise<JobListItem[]> {
  const normalized = normalizeJobsQuery(filters);
  const client = createPublishableServerClient();

  if (!normalized.q) {
    const result = await buildJobsQuery(client, normalized);
    if (result.error) {
      throw new Error("Could not load open jobs.");
    }

    return mapRows(client, result.data ?? []);
  }

  let companyNameQuery = client
    .from("companies")
    .select("id")
    .eq("verified", true)
    .ilike("name", `%${escapeLikePattern(normalized.q)}%`)
    .limit(MAX_OPEN_JOBS);

  if (normalized.companyId) {
    companyNameQuery = companyNameQuery.eq("id", normalized.companyId);
  }

  const [vectorResult, companyNameResult] = await Promise.all([
    buildJobsQuery(client, normalized),
    companyNameQuery,
  ]);

  if (vectorResult.error) {
    throw new Error("Could not load open jobs.");
  }

  if (companyNameResult.error) {
    throw new Error("Could not load matching companies.");
  }

  const companyIds = [
    ...new Set(
      (companyNameResult.data ?? []).map((company: { id: string }) => company.id),
    ),
  ];

  let rows = vectorResult.data ?? [];

  if (companyIds.length > 0) {
    const companyJobsResult = await buildJobsQuery(client, normalized, {
      companyIds,
      searchVector: false,
    });

    if (companyJobsResult.error) {
      throw new Error("Could not load open jobs.");
    }

    rows = [...rows, ...(companyJobsResult.data ?? [])];
  }

  return mapRows(client, dedupeAndSort(rows));
}

/**
 * Returns companies that have at least one job visible through RLS. The
 * companies policy is broader than the jobs policy, so verified=true and the
 * visible jobs set are both enforced here.
 */
export async function listVisibleCompanies(): Promise<CompanyOption[]> {
  const client = createPublishableServerClient();

  const jobsResult = await client
    .from("jobs")
    .select("company_id")
    .eq("status", "open");

  if (jobsResult.error) {
    throw new Error("Could not load companies for open jobs.");
  }

  const companyIds = [
    ...new Set(
      (jobsResult.data ?? []).map((job: { company_id: string }) => job.company_id),
    ),
  ];

  if (companyIds.length === 0) return [];

  const companiesResult = await client
    .from("companies")
    .select("id,name")
    .in("id", companyIds)
    .eq("verified", true)
    .order("name", { ascending: true });

  if (companiesResult.error) {
    throw new Error("Could not load companies for open jobs.");
  }

  return companiesResult.data ?? [];
}

export async function countOpenJobs(): Promise<number> {
  const client = createPublishableServerClient();

  const result = await client
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  if (result.error) {
    throw new Error("Could not count open jobs.");
  }

  return result.count ?? 0;
}
