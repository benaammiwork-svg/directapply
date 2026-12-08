import { normalizeLeverList } from "@directapply/adapters";

import type { FetchOutcome } from "./batch.ts";
import type { RobotsOutcome } from "./robots.ts";
import type { SourceConfig } from "./sources.ts";

/**
 * The sync orchestration, split from the CLI so the status rule, the
 * stop-on-failure rule and the upsert key can be tested without a network or
 * a database.
 */

export interface SyncDeps {
  readonly fetchSource: (source: SourceConfig) => Promise<FetchOutcome>;
  readonly normalize: (payload: unknown) => {
    jobs: readonly NormalizedJob[];
    rejected: readonly { externalId: string | null; index: number; issues: readonly string[] }[];
  };
  readonly store: SyncStore;
}

export interface NormalizedJob {
  readonly externalId: string;
  readonly title: string;
  readonly applyUrl: string;
  readonly locationRaw: string | null;
  readonly remoteScope: string;
  readonly employmentType: string;
  readonly postedAt: string | null;
  /** Plain-text description excerpt from the source, or null. */
  readonly description: string | null;
}

export interface SyncStore {
  ensureCompany(source: SourceConfig): Promise<{ id: string; created: boolean }>;
  ensureCareerSource(source: SourceConfig, companyId: string): Promise<{ id: string; created: boolean }>;
  countOpenJobs(sourceId: string): Promise<number>;
  upsertJobs(
    sourceId: string,
    companyId: string,
    rows: readonly NormalizedJob[],
    seenAt: string,
  ): Promise<{ inserted: number; updated: number; unchanged: number }>;
  closeMissingJobs(sourceId: string, seenIds: readonly string[], closedAt: string): Promise<number>;
  recordSuccess(sourceId: string, at: string): Promise<void>;
  recordFailure(sourceId: string, previousFailures: number): Promise<void>;
  readFailures(sourceId: string): Promise<number>;
}

export interface SyncReport {
  readonly slug: string;
  readonly ok: boolean;
  readonly stage: "fetch" | "validate" | "write" | "done";
  readonly error?: string;
  readonly robots: readonly { readonly origin: string; readonly outcome: RobotsOutcome }[];
  readonly pages: number;
  readonly received: number;
  readonly rejected: readonly { externalId: string | null; index: number; issues: readonly string[] }[];
  readonly jobs: { inserted: number; updated: number; unchanged: number; closed: number };
  readonly rows: { company: "created" | "existing"; careerSource: "created" | "existing" };
}

/** Lever serializes one posting. Injected so tests can exercise the status rule. */
export const leverNormalize = normalizeLeverList;

export interface SyncOptions {
  /** Observation time; defaults to now. Never used as posted_at. */
  readonly now?: () => Date;
}

/**
 * One sync run for one source.
 *
 * Job statuses change only when the run completed fully: every page was
 * fetched, the response validated with zero rejected rows, and the upserts
 * succeeded. Any failure leaves job statuses exactly as they were and records
 * consecutive_failures on the career source instead.
 */
export async function runSync(
  source: SourceConfig,
  deps: SyncDeps,
  options: SyncOptions = {},
): Promise<SyncReport> {
  const now = options.now ?? (() => new Date());
  const company = await deps.store.ensureCompany(source);
  const careerSource = await deps.store.ensureCareerSource(source, company.id);
  const rows = { company: company.created ? "created" : "existing" } as SyncReport["rows"];
  (rows as { careerSource: "created" | "existing" }).careerSource = careerSource.created
    ? "created"
    : "existing";

  const failuresBefore = await deps.store.readFailures(careerSource.id);
  const emptyJobs = { inserted: 0, updated: 0, unchanged: 0, closed: 0 };

  const fetching = await deps.fetchSource(source);
  const base = {
    slug: source.slug,
    robots: fetching.robots,
    pages: fetching.pages,
    received: Array.isArray(fetching.payload) ? fetching.payload.length : 0,
    rejected: [],
    jobs: emptyJobs,
    rows,
  };

  if (!fetching.ok) {
    await deps.store.recordFailure(careerSource.id, failuresBefore);
    return { ...base, ok: false, stage: "fetch", error: fetching.error ?? "fetch failed" };
  }

  const normalized = deps.normalize(fetching.payload);
  if (normalized.rejected.length > 0) {
    await deps.store.recordFailure(careerSource.id, failuresBefore);
    return {
      ...base,
      rejected: normalized.rejected,
      ok: false,
      stage: "validate",
      error: `${normalized.rejected.length} row(s) failed validation; the whole sync was rejected`,
    };
  }

  const seenAt = now().toISOString();

  try {
    const counts = await deps.store.upsertJobs(
      careerSource.id,
      company.id,
      normalized.jobs,
      seenAt,
    );
    const closed = await deps.store.closeMissingJobs(
      careerSource.id,
      normalized.jobs.map((job) => job.externalId),
      seenAt,
    );
    await deps.store.recordSuccess(careerSource.id, seenAt);

    return {
      ...base,
      ok: true,
      stage: "done",
      jobs: { ...counts, closed },
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    await deps.store.recordFailure(careerSource.id, failuresBefore);
    return { ...base, ok: false, stage: "write", error: reason };
  }
}

