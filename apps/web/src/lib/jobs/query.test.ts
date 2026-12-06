import { describe, expect, it } from "vitest";

import { createEmptyJobFilters } from "./filter";
import {
  buildJobsHref,
  MAX_SEARCH_LENGTH,
  parseCompanyIds,
  parseCountries,
  parseEmploymentType,
  parseJobFilters,
  parseScopes,
  parseSearchQuery,
  parseSeniority,
  parseTechnologies,
  parseUuid,
} from "./query";

const COMPANY_1 = "00000000-0000-4000-8000-000000000001";
const COMPANY_2 = "00000000-0000-4000-8000-000000000002";
const JOB_1 = "00000000-0000-4000-8000-0000000000aa";

describe("parseJobFilters", () => {
  it("returns empty defaults for a bare URL", () => {
    expect(parseJobFilters()).toEqual(createEmptyJobFilters());
  });

  it("parses a complete filter set", () => {
    expect(
      parseJobFilters(
        {
          q: "  Engineer  ",
          scope: ["worldwide", "hybrid"],
          company: [COMPANY_1],
          country: ["fr", "ie"],
          tech: ["TypeScript", "react"],
          emp: "full_time",
          level: "senior",
          job: JOB_1,
        },
        {
          companyIds: [COMPANY_1],
          countries: ["FR", "IE"],
          technologies: ["typescript", "react"],
        },
      ),
    ).toEqual({
      q: "Engineer",
      scopes: ["worldwide", "hybrid"],
      companyIds: [COMPANY_1],
      countries: ["FR", "IE"],
      technologies: ["typescript", "react"],
      employmentType: "full_time",
      seniority: "senior",
      jobId: JOB_1,
    });
  });

  it("caps and normalizes the search query", () => {
    expect(parseSearchQuery("  Role  ")).toBe("Role");
    expect(parseSearchQuery("x".repeat(250))).toHaveLength(MAX_SEARCH_LENGTH);
    expect(parseSearchQuery("dev\u0000ops")).toBe("");
    expect(parseJobFilters({ q: ["duplicate", "duplicate"] }).q).toBe("");
  });

  it("deduplicates repeated values and ignores unknown values", () => {
    expect(parseScopes(["worldwide", "WORLDWIDE", "moon", "hybrid"])).toEqual([
      "worldwide",
      "hybrid",
    ]);
    expect(parseScopes("moon")).toEqual([]);
  });

  it("accepts only allowlisted companies", () => {
    expect(
      parseCompanyIds([COMPANY_1, COMPANY_1, COMPANY_2], [COMPANY_1]),
    ).toEqual([COMPANY_1]);
    expect(parseCompanyIds("not-a-uuid")).toEqual([]);
    expect(parseCompanyIds(COMPANY_1, [])).toEqual([]);
    expect(parseUuid(` ${JOB_1.toUpperCase()} `)).toBe(JOB_1);
  });

  it("accepts ISO countries and rejects values outside the ISO list", () => {
    expect(parseCountries("fr")).toEqual(["FR"]);
    expect(parseCountries(["fr", "FR", "ZZ", "1A"])).toEqual(["FR"]);
    expect(parseCountries("XK")).toEqual([]);
    expect(parseCountries(["fr", "ie"], ["FR"])).toEqual(["FR"]);
    expect(parseCountries("zz", [])).toEqual([]);
  });

  it("normalizes technology slugs against the allowlist", () => {
    expect(
      parseTechnologies(
        ["TypeScript", "typescript", "c++", "bad slug"],
        ["typescript"],
      ),
    ).toEqual(["typescript"]);
    expect(parseTechnologies("x".repeat(41), ["x".repeat(41)])).toEqual([]);
  });

  it("ignores unknown, duplicate, and unpublished type values", () => {
    expect(parseEmploymentType("unknown")).toBeNull();
    expect(parseEmploymentType(["full_time"])).toBeNull();
    expect(parseEmploymentType("part_time")).toBe("part_time");
    expect(parseSeniority("unknown")).toBeNull();
    expect(parseSeniority("senior")).toBe("senior");
    expect(parseSeniority(["lead"])).toBeNull();
    expect(parseSeniority("bogus")).toBeNull();
  });

  it("ignores malformed and oversized values without throwing", () => {
    expect(parseJobFilters({ q: 1 as unknown as string })).toEqual(
      createEmptyJobFilters(),
    );
    expect(parseJobFilters({ country: "FRA", tech: "has space" })).toEqual(
      createEmptyJobFilters(),
    );
  });
});

describe("buildJobsHref", () => {
  it("returns the bare jobs route when nothing is active", () => {
    expect(buildJobsHref(createEmptyJobFilters())).toBe("/jobs");
  });

  it("writes repeated params in a stable order", () => {
    const href = buildJobsHref({
      ...createEmptyJobFilters(),
      q: "Engineer",
      scopes: ["hybrid", "worldwide"],
      companyIds: [COMPANY_2, COMPANY_1],
      countries: ["IE", "FR"],
      technologies: ["react", "typescript"],
      employmentType: "full_time",
      seniority: "senior",
      jobId: JOB_1,
    });

    expect(href).toBe(
      `/jobs?q=Engineer&scope=worldwide&scope=hybrid&company=${COMPANY_1}&company=${COMPANY_2}&country=FR&country=IE&tech=react&tech=typescript&emp=full_time&level=senior&job=${JOB_1}`,
    );
  });

  it("round-trips through the parser", () => {
    const filters = parseJobFilters(
      {
        scope: "worldwide",
        company: COMPANY_1,
        country: "FR",
        tech: "react",
        emp: "internship",
        level: "internship",
        job: JOB_1,
      },
      {
        companyIds: [COMPANY_1],
        countries: ["FR"],
        technologies: ["react"],
      },
    );

    expect(
      parseJobFilters(
        Object.fromEntries(new URL(hrefToUrl(buildJobsHref(filters))).searchParams),
      ),
    ).toEqual(filters);
  });

  it("writes only the level parameter for seniority", () => {
    const href = buildJobsHref({
      ...createEmptyJobFilters(),
      seniority: "lead",
    });
    expect(href).toBe("/jobs?level=lead");
  });
});

function hrefToUrl(href: string): string {
  return `http://localhost${href}`;
}