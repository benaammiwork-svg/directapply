import { describe, expect, it } from "vitest";

import { createEmptyJobFilters } from "./filter";
import {
  buildJobsHref,
  MAX_SEARCH_LENGTH,
  parseCompanySlugs,
  parseCountries,
  parseEmploymentTypes,
  parseExperienceBands,
  parseJobFilters,
  parseScopes,
  parseSearchQuery,
  parseSeniorities,
  parseTechnologies,
  parseUuid,
} from "./query";

const COMPANY_1 = { slug: "fixture-northwind", name: "Northwind Labs" };
const COMPANY_2 = { slug: "fixture-acme-cloud", name: "Acme Cloud" };
const JOB_1 = "00000000-0000-4000-8000-0000000000aa";

describe("parseJobFilters", () => {
  it("returns empty defaults for a bare URL", () => {
    expect(parseJobFilters()).toEqual(createEmptyJobFilters());
  });

  it("parses a complete multi-select filter set", () => {
    expect(
      parseJobFilters(
        {
          q: "  Engineer  ",
          role: "Data Engineer",
          scope: ["worldwide", "hybrid"],
          company: ["fixture-northwind", "Acme Cloud"],
          country: ["fr", "Ireland"],
          tech: ["TypeScript", "React.js", "unknown"],
          emp: ["full_time", "internship"],
          level: ["senior", "lead"],
          exp: ["2-5", "8-plus"],
          job: JOB_1,
        },
        { companies: [COMPANY_1, COMPANY_2] },
      ),
    ).toEqual({
      ...createEmptyJobFilters(),
      q: "Engineer",
      role: "Data Engineer",
      scopes: ["worldwide", "hybrid"],
      companySlugs: ["fixture-northwind", "fixture-acme-cloud"],
      countries: ["FR", "IE"],
      technologies: ["typescript", "react"],
      employmentTypes: ["full_time", "internship"],
      seniorities: ["senior", "lead"],
      experiences: ["2-5", "8-plus"],
      jobId: JOB_1,
    });
  });

  it("caps and normalizes the search query and role", () => {
    expect(parseSearchQuery("  Role  ")).toBe("Role");
    expect(parseSearchQuery("x".repeat(250))).toHaveLength(MAX_SEARCH_LENGTH);
    expect(parseSearchQuery("dev\u0000ops")).toBe("");
    expect(parseJobFilters({ q: ["duplicate", "duplicate"] }).q).toBe("");
    expect(parseJobFilters({ role: "x".repeat(250) }).role).toHaveLength(
      MAX_SEARCH_LENGTH,
    );
  });

  it("deduplicates repeated scope values and ignores unknown values", () => {
    expect(parseScopes(["worldwide", "WORLDWIDE", "moon", "hybrid"])).toEqual([
      "worldwide",
      "hybrid",
    ]);
    expect(parseScopes("moon")).toEqual([]);
  });

  it("accepts allowlisted company slugs and display names", () => {
    expect(
      parseCompanySlugs(
        ["fixture-northwind", "acme cloud", "Acme Cloud", "unknown"],
        [COMPANY_1, COMPANY_2],
      ),
    ).toEqual(["fixture-northwind", "fixture-acme-cloud"]);
    expect(parseCompanySlugs("fixture-northwind", [])).toEqual([]);
    expect(parseUuid(` ${JOB_1.toUpperCase()} `)).toBe(JOB_1);
  });

  it("accepts ISO codes and country names, and rejects unknown places", () => {
    expect(parseCountries("fr")).toEqual(["FR"]);
    expect(parseCountries(["fr", "FR", "ZZ", "1A"])).toEqual(["FR"]);
    expect(parseCountries("France")).toEqual(["FR"]);
    expect(parseCountries("Côte d’Ivoire")).toEqual(["CI"]);
    expect(parseCountries("XK")).toEqual([]);
    expect(parseCountries(["fr", "ie"], ["FR"])).toEqual(["FR"]);
  });

  it("normalizes technologies and drops unknown vocabulary", () => {
    expect(
      parseTechnologies(
        ["TypeScript", "typescript", "React.js", "node", "bad slug", "fortran"],
        ["typescript", "react", "nodejs"],
      ),
    ).toEqual(["typescript", "react", "nodejs"]);
    expect(parseTechnologies("not-real")).toEqual([]);
  });

  it("parses multiple employment, seniority, and experience values", () => {
    expect(parseEmploymentTypes(["full_time", "FULL_TIME", "unknown"])).toEqual([
      "full_time",
    ]);
    expect(parseSeniorities(["senior", "lead", "bogus"])).toEqual([
      "senior",
      "lead",
    ]);
    expect(parseExperienceBands(["2-5", "8-plus", "moon"])).toEqual([
      "2-5",
      "8-plus",
    ]);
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
      role: "Data Engineer",
      scopes: ["hybrid", "worldwide"],
      companySlugs: ["fixture-acme-cloud", "fixture-northwind"],
      countries: ["IE", "FR"],
      technologies: ["react", "typescript"],
      employmentTypes: ["internship", "full_time"],
      seniorities: ["lead", "senior"],
      experiences: ["8-plus", "2-5"],
      jobId: JOB_1,
    });

    expect(href).toBe(
      `/jobs?q=Engineer&role=Data+Engineer&scope=worldwide&scope=hybrid&company=fixture-acme-cloud&company=fixture-northwind&country=FR&country=IE&tech=react&tech=typescript&emp=full_time&emp=internship&level=senior&level=lead&exp=2-5&exp=8-plus&job=${JOB_1}`,
    );
  });

  it("round-trips repeated values through the parser", () => {
    const filters = parseJobFilters(
      {
        q: "Engineer",
        role: "Platform Engineer",
        scope: ["worldwide", "region"],
        company: ["fixture-northwind", "fixture-acme-cloud"],
        country: ["FR", "IE"],
        tech: ["react", "kubernetes"],
        emp: ["internship", "full_time"],
        level: ["internship", "senior"],
        exp: ["under-2", "8-plus"],
        job: JOB_1,
      },
      { companies: [COMPANY_1, COMPANY_2] },
    );

    const roundTripped = parseJobFilters(
      paramsToObject(buildJobsHref(filters)),
      { companies: [COMPANY_1, COMPANY_2] },
    );
    expect(canonical(roundTripped)).toEqual(canonical(filters));
  });

  it("writes a role without a free-text query", () => {
    expect(
      buildJobsHref({ ...createEmptyJobFilters(), role: "Lead Engineer" }),
    ).toBe("/jobs?role=Lead+Engineer");
  });
});

function canonical(filters: ReturnType<typeof createEmptyJobFilters>) {
  return {
    ...filters,
    scopes: [...filters.scopes].sort(),
    companySlugs: [...filters.companySlugs].sort(),
    countries: [...filters.countries].sort(),
    technologies: [...filters.technologies].sort(),
    employmentTypes: [...filters.employmentTypes].sort(),
    seniorities: [...filters.seniorities].sort(),
    experiences: [...filters.experiences].sort(),
  };
}

function paramsToObject(href: string): Record<string, string | string[]> {
  const url = new URL(`http://localhost${href}`);
  const result: Record<string, string | string[]> = {};
  for (const key of new Set(url.searchParams.keys())) {
    const values = url.searchParams.getAll(key);
    result[key] = values.length > 1 ? values : (values[0] ?? "");
  }
  return result;
}
