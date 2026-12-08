import { describe, expect, it } from "vitest";

import { HostRateLimiter, MIN_REQUEST_SPACING_MS, USER_AGENT } from "../src/http.ts";
import { normalizeLeverList } from "@directapply/adapters";
import { findSource, SOURCES } from "../src/sources.ts";
import { runSync, type NormalizedJob, type SyncStore } from "../src/sync.ts";

class FakeClock {
  current = 0;
  readonly waits: number[] = [];

  now = () => this.current;

  wait = async (ms: number) => {
    this.waits.push(ms);
    this.current += ms;
  };
}

describe("HostRateLimiter", () => {
  it("spaces requests to one host by the crawl delay", async () => {
    const clock = new FakeClock();
    const limiter = new HostRateLimiter(clock, MIN_REQUEST_SPACING_MS);

    await limiter.acquire("api.lever.co");
    await limiter.acquire("api.lever.co");
    await limiter.acquire("api.lever.co");

    expect(MIN_REQUEST_SPACING_MS).toBeGreaterThanOrEqual(1_000);
    expect(clock.waits).toEqual([1_000, 1_000]);
  });

  it("keeps separate budgets per host", async () => {
    const clock = new FakeClock();
    const limiter = new HostRateLimiter(clock, 1_000);

    await limiter.acquire("a.example");
    await limiter.acquire("b.example");

    expect(clock.waits).toEqual([]);
  });
});

describe("user agent", () => {
  it("identifies the bot", () => {
    expect(USER_AGENT.startsWith("DirectApplyBot/0.1")).toBe(true);
  });
});

describe("approved sources", () => {
  it("contains Spotify over Lever and no Ashby source", () => {
    expect(SOURCES.map((source) => source.slug)).toEqual(["spotify"]);
    expect(SOURCES.every((source) => source.ats === "lever")).toBe(true);
    expect(findSource("notion")).toBeUndefined();
    expect(findSource("ramp")).toBeUndefined();
  });
});

function job(id: string): NormalizedJob {
  return {
    externalId: id,
    title: `Job ${id}`,
    applyUrl: `https://jobs.lever.co/example/${id}/apply`,
    locationRaw: null,
    remoteScope: "unknown",
    employmentType: "unknown",
    postedAt: null,
    description: null,
  };
}

interface StoreState {
  closedCalls: number;
  successes: number;
  failures: number[];
  seen: string[];
}

function fakeStore(): {
  store: SyncStore;
  state: StoreState;
} {
  const state: StoreState = { closedCalls: 0, successes: 0, failures: [], seen: [] };

  const store: SyncStore = {
    ensureCompany: async () => ({ id: "company", created: true }),
    ensureCareerSource: async () => ({ id: "source", created: true }),
    countOpenJobs: async () => 0,
    readFailures: async () => 2,
    upsertJobs: async (_sourceId, _companyId, rows, seenAt) => {
      state.seen = rows.map((row) => row.externalId);
      expect(seenAt).toBe("2026-12-07T10:00:00.000Z");
      return { inserted: rows.length, updated: 0, unchanged: 0 };
    },
    closeMissingJobs: async () => {
      state.closedCalls += 1;
      return 0;
    },
    recordSuccess: async () => {
      state.successes += 1;
    },
    recordFailure: async (_sourceId, previousFailures) => {
      state.failures.push(previousFailures);
    },
  };

  return { store, state };
}

const spotify = findSource("spotify");
if (!spotify) throw new Error("spotify source missing");

const now = () => new Date("2026-12-07T10:00:00.000Z");

describe("runSync status rule", () => {
  it("writes jobs and closes missing ones after a clean run", async () => {
    const { store, state } = fakeStore();

    const report = await runSync(
      spotify,
      {
        fetchSource: async () => ({
          ok: true,
          payload: [],
          duplicateIds: [],
          pages: 1,
          robots: [],
          requests: [],
        }),
        normalize: () => ({ jobs: [job("a"), job("b")], rejected: [] }),
        store,
      },
      { now },
    );

    expect(report.ok).toBe(true);
    expect(state.seen).toEqual(["a", "b"]);
    expect(state.closedCalls).toBe(1);
    expect(state.successes).toBe(1);
    expect(state.failures).toEqual([]);
  });

  it("leaves job statuses alone when the fetch failed", async () => {
    const { store, state } = fakeStore();

    const report = await runSync(
      spotify,
      {
        fetchSource: async () => ({
          ok: false,
          payload: [],
          duplicateIds: [],
          pages: 0,
          robots: [],
          requests: [],
          error: "page 2 answered HTTP 500",
        }),
        normalize: () => ({ jobs: [], rejected: [] }),
        store,
      },
      { now },
    );

    expect(report.ok).toBe(false);
    expect(report.stage).toBe("fetch");
    expect(state.closedCalls).toBe(0);
    expect(state.successes).toBe(0);
    expect(state.failures).toEqual([2]);
  });

  it("rejects the whole sync when one row fails validation", async () => {
    const { store, state } = fakeStore();

    const report = await runSync(
      spotify,
      {
        fetchSource: async () => ({
          ok: true,
          payload: [],
          duplicateIds: [],
          pages: 1,
          robots: [],
          requests: [],
        }),
        normalize: () =>
          normalizeLeverList([{ id: "a", text: "A", applyUrl: "https://jobs.lever.co/example/a/apply" }, {}]),
        store,
      },
      { now },
    );

    expect(report.ok).toBe(false);
    expect(report.stage).toBe("validate");
    expect(report.rejected).toHaveLength(1);
    expect(report.rejected[0]?.index).toBe(1);
    expect(state.seen).toEqual([]);
    expect(state.closedCalls).toBe(0);
    expect(state.failures).toEqual([2]);
  });
});
