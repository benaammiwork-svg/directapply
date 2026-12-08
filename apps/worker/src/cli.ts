import { getEnv } from "@directapply/config";
import { leverAdapter } from "@directapply/adapters";

import { fetchSource } from "./batch.ts";
import { createFetcher, HostRateLimiter, systemClock } from "./http.ts";
import { checkRobots, type RobotsOutcome } from "./robots.ts";
import { findSource, SOURCES } from "./sources.ts";
import {
  closeMissingJobs,
  countRows,
  createStoreClient,
  ensureCareerSource,
  ensureCompany,
  recordFailure,
  recordSuccess,
  upsertJobs,
} from "./store.ts";
import { leverNormalize, runSync, type SyncReport, type SyncStore } from "./sync.ts";

/**
 * Node CLI.
 *
 *   the worker sync --source <slug>     fetch, validate and write
 *   the worker dry-run --source <slug>  fetch and validate only, no writes
 */

const ADAPTERS: Record<string, { buildListRequest: (context: { url: string; cursor?: string }) => { url: string }; normalize: (payload: unknown) => ReturnType<typeof leverNormalize> }> = {
  lever: { buildListRequest: (context) => leverAdapter.buildListRequest(context), normalize: leverNormalize },
};

export interface ParsedArgs {
  readonly command: "sync" | "dry-run" | "help";
  readonly source: string;
}

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const [command, ...rest] = argv;
  let source = "";

  for (let index = 0; index < rest.length; index += 1) {
    const flag = rest[index];
    if (flag === "--source") {
      source = rest[index + 1] ?? "";
      index += 1;
    } else if (flag !== undefined && flag.startsWith("--source=")) {
      source = flag.slice("--source=".length);
    } else {
      throw new Error(`Unknown argument: ${String(flag)}`);
    }
  }

  if (command === undefined || command === "--help" || command === "help") {
    return { command: "help", source };
  }
  if (command !== "sync" && command !== "dry-run") {
    throw new Error(`Unknown command: ${command}`);
  }
  return { command, source };
}

function printer(line: string): void {
  console.log(line);
}

export interface CliDeps {
  readonly print: (line: string) => void;
  readonly now: () => Date;
}

async function main(argv: readonly string[]): Promise<number> {
  const deps: CliDeps = { print: printer, now: () => new Date() };
  let args: ParsedArgs;

  try {
    args = parseArgs(argv);
  } catch (error) {
    deps.print(error instanceof Error ? error.message : String(error));
    deps.print("Usage: sync --source <slug> | dry-run --source <slug>");
    return 2;
  }

  if (args.command === "help") {
    deps.print("Usage: sync --source <slug> | dry-run --source <slug>");
    deps.print(`Approved sources: ${SOURCES.map((source) => source.slug).join(", ")}`);
    return 0;
  }

  const source = findSource(args.source);
  if (!source) {
    deps.print(`Unknown or unapproved source: ${args.source || "(none)"}`);
    return 2;
  }

  const adapter = ADAPTERS[source.ats];
  if (!adapter) {
    deps.print(`No adapter registered for ${source.ats}`);
    return 2;
  }

  const limiter = new HostRateLimiter(systemClock);
  const fetcher = createFetcher(limiter);
  const robotsCache = new Map<string, RobotsOutcome>();

  if (args.command === "dry-run") {
    const robots = await checkRobots(fetcher, adapter.buildListRequest({ url: source.boardToken }).url, robotsCache);
    deps.print(`robots.txt ${new URL(adapter.buildListRequest({ url: source.boardToken }).url).origin} -> ${robots.kind} (HTTP ${robots.status ?? "n/a"})`);

    const outcome = await fetchSource(source, adapter, fetcher, robotsCache);
    deps.print(`pages fetched: ${outcome.pages}`);
    deps.print(`requests: ${outcome.requests.join(" ")}`);

    if (!outcome.ok) {
      deps.print(`DRY RUN FAILED (fetch): ${outcome.error ?? "unknown"}`);
      return 1;
    }

    const normalized = adapter.normalize(outcome.payload);
    const received = Array.isArray(outcome.payload) ? outcome.payload.length : 0;
    deps.print(`received: ${received}`);
    deps.print(`accepted: ${normalized.jobs.length}`);
    deps.print(`rejected: ${normalized.rejected.length}`);
    for (const entry of normalized.rejected) {
      deps.print(`  rejected #${entry.index} ${entry.externalId ?? "(no id)"}: ${entry.issues.join("; ")}`);
    }
    deps.print(`duplicate ids across pages: ${outcome.duplicateIds.length}`);
    deps.print("no database writes were attempted");

    return normalized.rejected.length === 0 ? 0 : 1;
  }

  // Real sync: one source at a time, database writes through the service role.
  getEnv();
  const client = createStoreClient();
  const before = await countRows(client);

  const store: SyncStore = {
    ensureCompany: (config) => ensureCompany(client, config),
    ensureCareerSource: (config, companyId) => ensureCareerSource(client, config, companyId),
    readFailures: async (sourceId) => {
      const result = await client
        .from("career_sources")
        .select("consecutive_failures")
        .eq("id", sourceId)
        .single();
      if (result.error) throw new Error(`Could not read career source: ${result.error.message}`);
      return result.data.consecutive_failures;
    },
    countOpenJobs: async (sourceId) => {
      const result = await client
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("source_id", sourceId)
        .eq("status", "open");
      if (result.error) throw new Error(`Could not count open jobs: ${result.error.message}`);
      return result.count ?? 0;
    },
    upsertJobs: (sourceId, companyId, rows, seenAt) =>
      upsertJobs(
        client,
        sourceId,
        companyId,
        rows.map((row) => ({
          external_id: row.externalId,
          title: row.title,
          apply_url: row.applyUrl,
          location_raw: row.locationRaw,
          remote_scope: row.remoteScope,
          employment_type: row.employmentType,
          posted_at: row.postedAt,
          description_text: row.description,
        })),
        seenAt,
      ),
    closeMissingJobs: (sourceId, seenIds, closedAt) =>
      closeMissingJobs(client, sourceId, seenIds, closedAt),
    recordSuccess: (sourceId, at) => recordSuccess(client, sourceId, at),
    recordFailure: (sourceId, previousFailures) =>
      recordFailure(client, sourceId, previousFailures),
  };

  const report: SyncReport = await runSync(
    source,
    {
      fetchSource: (config) => fetchSource(config, adapter, fetcher, robotsCache),
      normalize: (payload) => adapter.normalize(payload),
      store,
    },
    { now: deps.now },
  );

  const after = await countRows(client);

  deps.print(`source: ${report.slug}`);
  deps.print(`ok: ${report.ok}`);
  if (report.error) deps.print(`error: ${report.error}`);
  for (const entry of report.robots) {
    deps.print(`robots.txt ${entry.origin} -> ${entry.outcome.kind} (HTTP ${entry.outcome.status ?? "n/a"})`);
  }
  deps.print(`pages: ${report.pages}  received: ${report.received}  rejected: ${report.rejected.length}`);
  deps.print(`jobs inserted: ${report.jobs.inserted}`);
  deps.print(`jobs updated: ${report.jobs.updated}`);
  deps.print(`jobs unchanged: ${report.jobs.unchanged}`);
  deps.print(`jobs closed: ${report.jobs.closed}`);
  for (const table of ["companies", "career_sources", "jobs"] as const) {
    deps.print(`${table}: ${before[table] ?? "?"} -> ${after[table] ?? "?"}`);
  }

  return report.ok ? 0 : 1;
}

export { main };
