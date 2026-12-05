import { describe, expect, it } from "vitest";

import {
  MAX_JOB_SEARCH_LENGTH,
  escapeLikePattern,
  normalizeJobsQuery,
} from "./jobs.query";

describe("normalizeJobsQuery", () => {
  it("returns safe defaults for empty input", () => {
    expect(normalizeJobsQuery()).toEqual({
      q: "",
      scope: null,
      companyId: null,
    });
  });

  it("trims and caps the search query", () => {
    expect(normalizeJobsQuery({ q: "  engineer  " }).q).toBe("engineer");
    expect(normalizeJobsQuery({ q: "a".repeat(140) }).q).toHaveLength(
      MAX_JOB_SEARCH_LENGTH,
    );
  });

  it("rejects control characters instead of passing them through", () => {
    expect(normalizeJobsQuery({ q: "engineer\u0000" }).q).toBe("");
    expect(normalizeJobsQuery({ q: "engineer\n" }).q).toBe("");
  });

  it("accepts only the six remote-scope values", () => {
    for (const scope of ["worldwide", "region", "country", "hybrid", "onsite", "unknown"] as const) {
      expect(normalizeJobsQuery({ scope }).scope).toBe(scope);
    }

    expect(normalizeJobsQuery({ scope: "invalid" as never }).scope).toBeNull();
  });

  it("lowercases valid company UUIDs and ignores invalid ones", () => {
    const companyId = "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA";
    expect(normalizeJobsQuery({ companyId }).companyId).toBe(
      companyId.toLowerCase(),
    );
    expect(normalizeJobsQuery({ companyId: "not-a-uuid" }).companyId).toBeNull();
  });
});

describe("escapeLikePattern", () => {
  it("escapes LIKE wildcards without changing ordinary text", () => {
    expect(escapeLikePattern("northwind")).toBe("northwind");
    expect(escapeLikePattern("100%_*match\\")).toBe("100\\%\\_\\*match\\\\");
  });
});
