import { describe, expect, it } from "vitest";

import {
  MAX_SEARCH_LENGTH,
  buildJobSearchHref,
  hasActiveFilters,
  parseJobFilters,
  parseSearchQuery,
  resolveSelectedJobId,
} from "./job-query";

const ACME_ID = "11111111-1111-4111-8111-111111111111";
const NORTHWIND_ID = "22222222-2222-4222-8222-222222222222";
const ALLOWED_COMPANIES = [ACME_ID, NORTHWIND_ID];

describe("parseJobFilters", () => {
  it("falls back to defaults when no query parameters are present", () => {
    expect(parseJobFilters()).toEqual({
      q: "",
      scope: null,
      companyId: null,
      jobId: null,
    });
  });

  it("trims the search query", () => {
    expect(parseJobFilters({ q: "  data engineer  " }).q).toBe(
      "data engineer",
    );
  });

  it("caps search input at the maximum length", () => {
    expect(parseSearchQuery("a".repeat(250))).toHaveLength(MAX_SEARCH_LENGTH);
  });

  it("rejects control characters in the search query", () => {
    expect(parseJobFilters({ q: "engineer\u0000" }).q).toBe("");
    expect(parseJobFilters({ q: "engineer\n" }).q).toBe("");
  });

  it("accepts each of the six remote scopes", () => {
    for (const scope of [
      "worldwide",
      "region",
      "country",
      "hybrid",
      "onsite",
      "unknown",
    ]) {
      expect(parseJobFilters({ scope }).scope).toBe(scope);
    }
  });

  it("ignores an unknown remote scope", () => {
    expect(parseJobFilters({ scope: "invalid" }).scope).toBeNull();
  });

  it("accepts a known company UUID case-insensitively", () => {
    expect(
      parseJobFilters(
        { company: ACME_ID.toUpperCase() },
        ALLOWED_COMPANIES,
      ).companyId,
    ).toBe(ACME_ID);
  });

  it("ignores a syntactically invalid company id", () => {
    expect(
      parseJobFilters({ company: "not-a-uuid" }, ALLOWED_COMPANIES)
        .companyId,
    ).toBeNull();
  });

  it("ignores a valid UUID that is not a visible company", () => {
    const unavailable = "33333333-3333-4333-8333-333333333333";
    expect(
      parseJobFilters({ company: unavailable }, ALLOWED_COMPANIES).companyId,
    ).toBeNull();
  });

  it("only accepts a single value per parameter", () => {
    expect(parseJobFilters({ q: ["engineer", "designer"] }).q).toBe("");
    expect(parseJobFilters({ scope: ["worldwide", "onsite"] }).scope).toBeNull();
  });

  it("keeps a valid selected job id and ignores malformed ids", () => {
    expect(parseJobFilters({ job: ACME_ID.toUpperCase() }).jobId).toBe(ACME_ID);
    expect(parseJobFilters({ job: "unknown-id" }).jobId).toBeNull();
  });
});

describe("buildJobSearchHref", () => {
  it("returns the bare jobs path when no filters are active", () => {
    expect(buildJobSearchHref({ q: " ", scope: null, companyId: null })).toBe(
      "/jobs",
    );
  });

  it("serializes active filters and an optional job id", () => {
    expect(
      buildJobSearchHref(
        { q: "data engineer", scope: "worldwide", companyId: ACME_ID },
        NORTHWIND_ID,
      ),
    ).toBe(
      `/jobs?q=data+engineer&scope=worldwide&company=${ACME_ID}&job=${NORTHWIND_ID}`,
    );
  });
});

describe("hasActiveFilters", () => {
  it("detects any active filter and ignores whitespace", () => {
    expect(hasActiveFilters({ q: " ", scope: null, companyId: null })).toBe(false);
    expect(hasActiveFilters({ q: "engineer", scope: null, companyId: null })).toBe(true);
    expect(hasActiveFilters({ q: "", scope: "onsite", companyId: null })).toBe(true);
    expect(hasActiveFilters({ q: "", scope: null, companyId: ACME_ID })).toBe(true);
  });
});

describe("resolveSelectedJobId", () => {
  it("uses the requested job when it is in the result set", () => {
    expect(resolveSelectedJobId([ACME_ID, NORTHWIND_ID], NORTHWIND_ID)).toBe(
      NORTHWIND_ID,
    );
  });

  it("falls back to the first result for an unknown job", () => {
    expect(resolveSelectedJobId([ACME_ID, NORTHWIND_ID], "unknown")).toBe(
      ACME_ID,
    );
  });

  it("returns null when there are no results", () => {
    expect(resolveSelectedJobId([], null)).toBeNull();
  });
});
