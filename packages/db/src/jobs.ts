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

export type { JobListItem, RemoteScope } from "./jobs.mapper";

// Kept as a namespace so the new-key prefix can be enforced without embedding
// a key-looking literal in the repository.
const SUPABASE_KEY_NAMESPACE = "sb";
const MAX_OPEN_JOBS = 50;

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
 * Reads the public jobs surface with the publishable key, so Postgres RLS is
 * exercised exactly as it is for a public visitor. No service-role client is
 * used here.
 */
export async function listOpenJobs(): Promise<JobListItem[]> {
  const client = createPublishableServerClient();

  const jobsResult = await client
    .from("jobs")
    .select("id,title,company_id,apply_url,location_raw,remote_scope")
    .eq("status", "open")
    .order("first_seen_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(MAX_OPEN_JOBS);

  if (jobsResult.error) {
    throw new Error("Could not load open jobs.");
  }

  if (!jobsResult.data || jobsResult.data.length === 0) {
    return [];
  }

  const companyIds = [
    ...new Set(jobsResult.data.map((job: JobListRow) => job.company_id)),
  ];

  const companiesResult = await client
    .from("companies")
    .select("id,name")
    .in("id", companyIds);

  if (companiesResult.error) {
    throw new Error("Could not load companies for open jobs.");
  }

  const companyNames = new Map(
    (companiesResult.data ?? []).map((company: CompanyNameRow) => [
      company.id,
      company.name,
    ]),
  );

  return jobsResult.data.flatMap((job: JobListRow) => {
    const companyName = companyNames.get(job.company_id);
    return companyName ? [mapOpenJob(job, companyName)] : [];
  });
}
