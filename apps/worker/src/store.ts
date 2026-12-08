import { getEnv } from "@directapply/config";
import { createServerClient } from "@directapply/db/server";

import type { SourceConfig } from "./sources.ts";

/**
 * Database access for one sync run. Writes go through the service-role client
 * from packages/db; the key is read from the local env and never printed.
 */

export type StoreClient = ReturnType<typeof createServerClient>;

export function createStoreClient(): StoreClient {
  const env = getEnv();
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set in the local env file.");
  }
  return createServerClient();
}

export interface TableCounts {
  companies: number | null;
  career_sources: number | null;
  jobs: number | null;
}

export async function countRows(client: StoreClient): Promise<TableCounts> {
  const counts: TableCounts = { companies: null, career_sources: null, jobs: null };
  const tables = ["companies", "career_sources", "jobs"] as const;

  for (const table of tables) {
    const result = await client.from(table).select("*", { count: "exact", head: true });
    counts[table] = result.error ? null : (result.count ?? 0);
  }

  return counts;
}

/** Creates the employer row when missing. Always created unverified. */
export async function ensureCompany(
  client: StoreClient,
  source: SourceConfig,
): Promise<{ id: string; created: boolean }> {
  const existing = await client
    .from("companies")
    .select("id")
    .eq("slug", source.companySlug)
    .maybeSingle();

  if (existing.error) {
    throw new Error(`Could not read company ${source.companySlug}: ${existing.error.message}`);
  }
  if (existing.data) return { id: existing.data.id, created: false };

  const inserted = await client
    .from("companies")
    .insert({
      slug: source.companySlug,
      name: source.companyName,
      careers_url: source.careersUrl,
      verified: false,
    })
    .select("id")
    .single();

  if (inserted.error || !inserted.data) {
    throw new Error(
      `Could not create company ${source.companySlug}: ${inserted.error?.message ?? "no row returned"}`,
    );
  }

  return { id: inserted.data.id, created: true };
}

export async function ensureCareerSource(
  client: StoreClient,
  source: SourceConfig,
  companyId: string,
): Promise<{ id: string; created: boolean }> {
  const existing = await client
    .from("career_sources")
    .select("id")
    .eq("company_id", companyId)
    .eq("ats", source.ats)
    .eq("board_token", source.boardToken)
    .maybeSingle();

  if (existing.error) {
    throw new Error(`Could not read career source: ${existing.error.message}`);
  }
  if (existing.data) return { id: existing.data.id, created: false };

  const inserted = await client
    .from("career_sources")
    .insert({
      company_id: companyId,
      ats: source.ats,
      board_token: source.boardToken,
      careers_url: source.careersUrl,
    })
    .select("id")
    .single();

  if (inserted.error || !inserted.data) {
    throw new Error(
      `Could not create career source: ${inserted.error?.message ?? "no row returned"}`,
    );
  }

  return { id: inserted.data.id, created: true };
}

export interface JobRowUpsert {
  readonly external_id: string;
  readonly title: string;
  readonly apply_url: string;
  readonly location_raw: string | null;
  readonly remote_scope: string;
  readonly employment_type: string;
  readonly posted_at: string | null;
  readonly description_text: string | null;
}

export interface UpsertCounts {
  readonly inserted: number;
  readonly updated: number;
  readonly unchanged: number;
}

/**
 * Upserts on the (source_id, external_id) key. A job the source still lists is
 * open, its last_seen_at is refreshed, and its posted_at is never rewritten
 * from observation time.
 */
export async function upsertJobs(
  client: StoreClient,
  sourceId: string,
  companyId: string,
  rows: readonly JobRowUpsert[],
  seenAt: string,
): Promise<UpsertCounts> {
  const existing = await client
    .from("jobs")
    .select(
      "external_id,title,apply_url,location_raw,remote_scope,employment_type,posted_at,status",
    )
    .eq("source_id", sourceId);

  if (existing.error) {
    throw new Error(`Could not read existing jobs: ${existing.error.message}`);
  }

  const known = new Map((existing.data ?? []).map((row) => [row.external_id, row]));
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;

  for (const row of rows) {
    const prior = known.get(row.external_id);
    const changed =
      !prior ||
      prior.title !== row.title ||
      prior.apply_url !== row.apply_url ||
      prior.location_raw !== row.location_raw ||
      prior.remote_scope !== row.remote_scope ||
      prior.employment_type !== row.employment_type ||
      prior.posted_at !== row.posted_at ||
      prior.status !== "open";

    const result = await client.from("jobs").upsert(
      {
        ...row,
        source_id: sourceId,
        company_id: companyId,
        status: "open",
        closed_at: null,
        last_seen_at: seenAt,
      },
      { onConflict: "source_id,external_id" },
    );

    if (result.error) {
      throw new Error(`Could not upsert job ${row.external_id}: ${result.error.message}`);
    }

    if (!prior) inserted += 1;
    else if (changed) updated += 1;
    else unchanged += 1;
  }

  return { inserted, updated, unchanged };
}

/**
 * Closes jobs that a complete list no longer contains. Only called after a
 * fully successful run; a failed or partial run must never reach this.
 */
export async function closeMissingJobs(
  client: StoreClient,
  sourceId: string,
  seenIds: readonly string[],
  closedAt: string,
): Promise<number> {
  const open = await client
    .from("jobs")
    .select("id,external_id")
    .eq("source_id", sourceId)
    .eq("status", "open");

  if (open.error) {
    throw new Error(`Could not read open jobs: ${open.error.message}`);
  }

  const seen = new Set(seenIds);
  const missing = (open.data ?? []).filter((row) => !seen.has(row.external_id));
  if (missing.length === 0) return 0;

  const result = await client
    .from("jobs")
    .update({ status: "closed", closed_at: closedAt })
    .in("id", missing.map((row) => row.id));

  if (result.error) {
    throw new Error(`Could not close missing jobs: ${result.error.message}`);
  }

  return missing.length;
}

export async function recordSuccess(
  client: StoreClient,
  sourceId: string,
  at: string,
): Promise<void> {
  const result = await client
    .from("career_sources")
    .update({ consecutive_failures: 0, last_success_at: at })
    .eq("id", sourceId);

  if (result.error) {
    throw new Error(`Could not record success: ${result.error.message}`);
  }
}

/** Records a failed or partial run. Job statuses are left untouched. */
export async function recordFailure(
  client: StoreClient,
  sourceId: string,
  previousFailures: number,
): Promise<void> {
  const result = await client
    .from("career_sources")
    .update({ consecutive_failures: previousFailures + 1 })
    .eq("id", sourceId);

  if (result.error) {
    throw new Error(`Could not record failure: ${result.error.message}`);
  }
}
