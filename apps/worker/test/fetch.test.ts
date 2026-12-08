import { describe, expect, it } from "vitest";

import { fetchSource } from "../src/batch.ts";
import type { FetchedResponse, Fetcher } from "../src/http.ts";
import { parseRobots, evaluateRobots, checkRobots } from "../src/robots.ts";
import type { SourceConfig } from "../src/sources.ts";

const source: SourceConfig = {
  slug: "example",
  companySlug: "example",
  companyName: "Example",
  ats: "lever",
  boardToken: "example",
  careersUrl: "https://jobs.lever.co/example",
  pageSize: 2,
};

const adapter = {
  buildListRequest: () => ({
    url: "https://api.lever.co/v0/postings/example?mode=json",
  }),
};

function response(status: number, body: string): FetchedResponse {
  return { status, body, headers: {}, finalUrl: "" };
}

function scriptedFetcher(routes: Record<string, FetchedResponse>): Fetcher & {
  requested: string[];
} {
  const requested: string[] = [];

  return {
    requested,
    async get(url) {
      const key = new URL(url).pathname === "/robots.txt" ? "robots" : url;
      requested.push(url);
      const hit = routes[key];
      if (!hit) throw new Error(`unexpected request ${url}`);
      return hit;
    },
  };
}

describe("robots.txt", () => {
  it("selects the group for our token and applies longest-match", () => {
    const { rules, matchedAgent } = parseRobots(
      [
        "User-agent: *",
        "Disallow: /",
        "",
        "User-agent: DirectApplyBot",
        "Allow: /v0/postings/",
        "Disallow: /v0/postings/private",
      ].join("\n"),
    );

    expect(matchedAgent).toBe(true);
    expect(evaluateRobots(rules, "/v0/postings/example")).toBe("allow");
    expect(evaluateRobots(rules, "/v0/postings/private/x")).toBe("deny");
    expect(evaluateRobots(rules, "/elsewhere")).toBe("allow");
  });

  it("caches one lookup per host and does not fetch the list twice", async () => {
    const cache = new Map();
    const fetcher = scriptedFetcher({ robots: response(200, "User-agent: *\nAllow: /\n") });

    const first = await checkRobots(fetcher, adapter.buildListRequest().url, cache);
    const second = await checkRobots(fetcher, adapter.buildListRequest().url, cache);

    expect(first.kind).toBe("allow");
    expect(second.kind).toBe("allow");
    expect(fetcher.requested).toEqual(["https://api.lever.co/robots.txt"]);
  });

  it("records a missing robots.txt as absent, not as a permit", async () => {
    const cache = new Map();
    const fetcher = scriptedFetcher({ robots: response(404, "") });
    const outcome = await checkRobots(fetcher, adapter.buildListRequest().url, cache);

    expect(outcome.kind).toBe("absent");
  });

  it("treats a server error or a rate limit as unavailable", async () => {
    for (const status of [500, 429]) {
      const cache = new Map();
      const fetcher = scriptedFetcher({ robots: response(status, "") });
      const outcome = await checkRobots(fetcher, adapter.buildListRequest().url, cache);
      expect(outcome.kind).toBe("unavailable");
    }
  });
});

describe("fetchSource", () => {
  const robots = "User-agent: *\nAllow: /\n";

  it("walks pages until a short page and never repeats an id", async () => {
    const list = "https://api.lever.co/v0/postings/example?mode=json&limit=2";
    const fetcher = scriptedFetcher({
      robots: response(200, robots),
      [list]: response(200, JSON.stringify([{ id: "a" }, { id: "b" }])),
      [`${list}&skip=2`]: response(200, JSON.stringify([{ id: "c" }])),
    });

    const outcome = await fetchSource(source, adapter, fetcher, new Map());

    expect(outcome.ok).toBe(true);
    expect(outcome.pages).toBe(2);
    expect(outcome.payload).toEqual([{ id: "a" }, { id: "b" }, { id: "c" }]);
    expect(fetcher.requested).toEqual([
      "https://api.lever.co/robots.txt",
      list,
      `${list}&skip=2`,
    ]);
  });

  it("stops at once when robots.txt denies the list path", async () => {
    const fetcher = scriptedFetcher({
      robots: response(200, "User-agent: *\nDisallow: \nUser-agent: DirectApplyBot\nDisallow: /\n"),
    });

    const outcome = await fetchSource(source, adapter, fetcher, new Map());

    expect(outcome.ok).toBe(false);
    expect(outcome.error).toBe("robots.txt disallows the list path");
    expect(fetcher.requested).toEqual(["https://api.lever.co/robots.txt"]);
  });

  it("abandons the run on a non-200 page", async () => {
    const list = "https://api.lever.co/v0/postings/example?mode=json&limit=2";
    const fetcher = scriptedFetcher({
      robots: response(200, robots),
      [list]: response(503, ""),
    });

    const outcome = await fetchSource(source, adapter, fetcher, new Map());

    expect(outcome.ok).toBe(false);
    expect(outcome.error).toBe("page 1 answered HTTP 503");
    expect(outcome.payload).toEqual([]);
  });

  it("rejects a page that is not a JSON list", async () => {
    const list = "https://api.lever.co/v0/postings/example?mode=json&limit=2";
    const fetcher = scriptedFetcher({
      robots: response(200, robots),
      [list]: response(200, "not json"),
    });

    const outcome = await fetchSource(source, adapter, fetcher, new Map());

    expect(outcome.ok).toBe(false);
    expect(outcome.error).toBe("page 1 body is not JSON");
  });
});
