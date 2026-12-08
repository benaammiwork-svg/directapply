import type { FetchedResponse, Fetcher } from "./http.ts";
import { checkRobots, type RobotsOutcome } from "./robots.ts";
import type { SourceConfig } from "./sources.ts";

/** Runs one adapter over one source: robots.txt check, then a bounded page walk. */

export const MAX_PAGES = 20;

function withPage(url: string, pageSize: number, page: number): string {
  const target = new URL(url);
  target.searchParams.set("limit", String(pageSize));
  if (page > 0) target.searchParams.set("skip", String(page * pageSize));
  return target.toString();
}

export interface FetchOutcome {
  readonly ok: boolean;
  /** Every raw posting the source returned, in source order. */
  readonly payload: unknown;
  /** Raw postings whose id repeats an earlier page of the same run. */
  readonly duplicateIds: readonly string[];
  readonly pages: number;
  readonly robots: readonly { readonly origin: string; readonly outcome: RobotsOutcome }[];
  readonly requests: readonly string[];
  readonly error?: string;
}

function postingIds(payload: unknown): string[] {
  if (!Array.isArray(payload)) return [];
  return payload.flatMap((entry) => {
    if (entry === null || typeof entry !== "object" || !("id" in entry)) return [];
    const id = (entry as { id?: unknown }).id;
    return typeof id === "string" ? [id] : [];
  });
}

/** Fetches every page of a source, refusing to continue when anything is off. */
export async function fetchSource(
  source: SourceConfig,
  adapter: { buildListRequest: (context: { url: string; cursor?: string }) => { url: string } },
  fetcher: Fetcher,
  robotsCache: Map<string, RobotsOutcome>,
): Promise<FetchOutcome> {
  const first = withPage(adapter.buildListRequest({ url: source.boardToken }).url, source.pageSize ?? 100, 0);
  const robots: { origin: string; outcome: RobotsOutcome }[] = [];
  const requests: string[] = [];
  const collected: unknown[] = [];
  const seen = new Set<string>();
  const duplicateIds: string[] = [];

  const outcome = await checkRobots(fetcher, first, robotsCache);
  robots.push({ origin: new URL(first).origin, outcome });

  if (outcome.kind === "deny") {
    return { ok: false, payload: [], duplicateIds, pages: 0, robots, requests, error: "robots.txt disallows the list path" };
  }
  if (outcome.kind === "unavailable") {
    return { ok: false, payload: [], duplicateIds, pages: 0, robots, requests, error: `robots.txt unavailable (${outcome.reason})` };
  }

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = page === 0 ? first : withPage(first, source.pageSize ?? 100, page);
    requests.push(url);

    let response: FetchedResponse;
    try {
      response = await fetcher.get(url, { accept: "application/json" });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      return { ok: false, payload: [], duplicateIds, pages: page, robots, requests, error: `page ${page + 1} request failed: ${reason}` };
    }

    if (response.status !== 200) {
      return {
        ok: false,
        payload: [],
        duplicateIds,
        pages: page,
        robots,
        requests,
        error: `page ${page + 1} answered HTTP ${response.status}` ,
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(response.body);
    } catch {
      return { ok: false, payload: [], duplicateIds, pages: page, robots, requests, error: `page ${page + 1} body is not JSON` };
    }

    if (!Array.isArray(parsed)) {
      return { ok: false, payload: [], duplicateIds, pages: page, robots, requests, error: `page ${page + 1} is not a list` };
    }

    collected.push(...parsed);

    const ids = postingIds(parsed);
    const fresh = ids.filter((id) => !seen.has(id));
    duplicateIds.push(...ids.filter((id) => seen.has(id)));
    fresh.forEach((id) => seen.add(id));

    // A short page (or a page of only repeats) is the end of the board.
    if (parsed.length < (source.pageSize ?? 100) || fresh.length === 0) {
      return { ok: true, payload: collected, duplicateIds, pages: page + 1, robots, requests };
    }
  }

  return {
    ok: false,
    payload: [],
    duplicateIds,
    pages: MAX_PAGES,
    robots,
    requests,
    error: `stopped after ${MAX_PAGES} pages without reaching the end of the board` ,
  };
}