import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { leverAdapter, mapEmploymentType, mapRemoteScope, normalizeLeverList } from "../src/lever.ts";

async function recordedResponse(): Promise<unknown> {
  const raw = await readFile(
    new URL("../test-data/lever-spotify-list.json", import.meta.url),
    "utf8",
  );
  return JSON.parse(raw);
}

function posting(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    id: "f2f01e16-27f8-4711-a728-7d49499795a0",
    text: "Infrastructure Engineer",
    applyUrl: "https://jobs.lever.co/example/f2f01e16-27f8-4711-a728-7d49499795a0/apply",
    workplaceType: "onsite",
    categories: { location: "San Francisco", commitment: "Full-time" },
    country: "US",
    ...overrides,
  };
}

describe("normalizeLeverList on a recorded response", () => {
  it("accepts every posting and maps only documented fields", async () => {
    const result = normalizeLeverList(await recordedResponse());

    expect(result.rejected).toEqual([]);
    expect(result.jobs).toEqual([
      {
        externalId: "a7434f24-4a92-4771-9a5e-82d3f73da02f",
        title: "2027 Summer Internship, Research Scientist - PhD, Content Platform (London)",
        applyUrl:
          "https://jobs.lever.co/spotify/a7434f24-4a92-4771-9a5e-82d3f73da02f/apply",
        locationRaw: "London",
        remoteScope: "hybrid",
        employmentType: "internship",
        postedAt: null,
      },
      {
        externalId: "c71bde83-3569-4602-95ef-8bd438f24e56",
        title: "2027 Summer Internship, Research Scientist - PhD, Content Platform (New York City)",
        applyUrl:
          "https://jobs.lever.co/spotify/c71bde83-3569-4602-95ef-8bd438f24e56/apply",
        locationRaw: "New York, NY",
        remoteScope: "unknown",
        employmentType: "unknown",
        postedAt: null,
      },
      {
        externalId: "b24fe5e5-dcb2-4238-a883-5fdb6bd404db",
        title: "Accounting Analyst, Content Accounting",
        applyUrl:
          "https://jobs.lever.co/spotify/b24fe5e5-dcb2-4238-a883-5fdb6bd404db/apply",
        locationRaw: "New York, NY",
        remoteScope: "onsite",
        employmentType: "unknown",
        postedAt: null,
      },
      {
        externalId: "e7f1ad5a-0cde-4c1b-ba0b-b8fcbde00304",
        title: "2027 Summer Internship, Research Scientist - PhD, Personalization (London)",
        applyUrl:
          "https://jobs.lever.co/spotify/e7f1ad5a-0cde-4c1b-ba0b-b8fcbde00304/apply",
        locationRaw: "London",
        remoteScope: "unknown",
        employmentType: "unknown",
        postedAt: null,
      },
    ]);
  });

  it("never derives a posted date from an undocumented timestamp", async () => {
    const payload = await recordedResponse();
    const withCreatedAt = (payload as Record<string, unknown>[]).map((entry) => ({
      ...entry,
      createdAt: 1_796_072_328_947,
    }));

    for (const job of normalizeLeverList(withCreatedAt).jobs) {
      expect(job.postedAt).toBeNull();
    }
  });
});

describe("normalizeLeverList rejection", () => {
  it("throws when the payload is not a list", () => {
    expect(() => normalizeLeverList({ data: [] })).toThrow(
      "Lever list response is not a JSON array.",
    );
    expect(() => normalizeLeverList("[]")).toThrow(
      "Lever list response is not a JSON array.",
    );
  });

  it("reports a malformed posting instead of storing it", () => {
    const result = normalizeLeverList([
      posting({ id: "" }),
      posting({ text: "   " }),
      posting({ applyUrl: "http://jobs.lever.co/example/apply" }),
      posting({ applyUrl: "not a url" }),
      posting({ applyUrl: undefined }),
      posting({ categories: { location: 42 } }),
      "not an object",
      null,
    ]);

    expect(result.jobs).toEqual([]);
    expect(result.rejected.map((entry) => entry.index)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7,
    ]);
    expect(result.rejected[0]?.issues).toEqual(["id: Too small: expected string to have >=1 characters"]);
    expect(result.rejected[2]?.issues).toEqual([
      "applyUrl: Invalid URL",
    ]);
    // A posting with an unusable URL still reports its id; a non-object has none.
    expect(result.rejected[3]?.externalId).toBe(
      "f2f01e16-27f8-4711-a728-7d49499795a0",
    );
    expect(result.rejected[7]?.externalId).toBeNull();
    expect(result.rejected[5]?.issues).toEqual([
      "categories.location: Invalid input: expected string, received number",
    ]);
    expect(result.rejected[6]?.issues).toEqual([
      "Invalid input: expected object, received string",
    ]);
  });

  it("reports a duplicated posting id", () => {
    const result = normalizeLeverList([posting({}), posting({})]);

    expect(result.jobs).toHaveLength(1);
    expect(result.rejected).toEqual([
      {
        externalId: "f2f01e16-27f8-4711-a728-7d49499795a0",
        index: 1,
        issues: ["id: duplicate posting id in the same response"],
      },
    ]);
  });
});

describe("mapRemoteScope", () => {
  it("maps each documented workplace type", () => {
    expect(mapRemoteScope("onsite")).toBe("onsite");
    expect(mapRemoteScope("on-site")).toBe("onsite");
    expect(mapRemoteScope("hybrid")).toBe("hybrid");
    expect(mapRemoteScope("HYBRID")).toBe("hybrid");
  });

  it("keeps an unscoped or unknown value unknown", () => {
    expect(mapRemoteScope("remote")).toBe("unknown");
    expect(mapRemoteScope("Remote - US")).toBe("unknown");
    expect(mapRemoteScope("unspecified")).toBe("unknown");
    expect(mapRemoteScope(undefined)).toBe("unknown");
    expect(mapRemoteScope(null)).toBe("unknown");
  });
});

describe("mapEmploymentType", () => {
  it("maps the documented commitment tags", () => {
    expect(mapEmploymentType("Full-time")).toBe("full_time");
    expect(mapEmploymentType("Part-time")).toBe("part_time");
    expect(mapEmploymentType("Internship")).toBe("internship");
    expect(mapEmploymentType("Freelance")).toBe("freelance");
  });

  it("returns null for unpublished or unknown wording", () => {
    expect(mapEmploymentType("Short Term")).toBeNull();
    expect(mapEmploymentType("Permanent")).toBeNull();
    expect(mapEmploymentType("")).toBeNull();
    expect(mapEmploymentType(undefined)).toBeNull();
    expect(mapEmploymentType(null)).toBeNull();
  });
});

describe("leverAdapter", () => {
  it("detects Lever hosts only", () => {
    expect(leverAdapter.detect({ url: "https://jobs.lever.co/spotify" })).toBe(true);
    expect(leverAdapter.detect({ url: "https://api.lever.co/v0/postings/spotify" })).toBe(true);
    expect(leverAdapter.detect({ url: "https://example.com/careers" })).toBe(false);
    expect(leverAdapter.detect({ url: "not a url" })).toBe(false);
  });
});
