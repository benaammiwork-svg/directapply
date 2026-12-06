import type { JobListItem } from "@directapply/db/jobs";
import { describe, expect, it } from "vitest";

import {
  buildJobFacets,
  countActiveFilters,
  createEmptyJobFilters,
  filterJobs,
  hasActiveFilters,
  resolveSelectedJobId,
  type JobFilters,
} from "./filter";

function job(
  overrides: Partial<JobListItem> & Pick<JobListItem, "id">,
): JobListItem {
  return {
    title: "Software Engineer",
    companyId: "company-1",
    companyName: "Northwind Labs",
    companySlug: "fixture-northwind",
    remoteScope: "worldwide",
    remoteScopeLabel: "Worldwide",
    locationRaw: null,
    applyUrl: "https://example.com/careers/1",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["typescript"],
    countryCodes: [],
    ...overrides,
  };
}

const JOBS: JobListItem[] = [
  job({
    id: "a",
    title: "Software Engineer",
    technologies: ["typescript", "react"],
  }),
  job({
    id: "b",
    title: "Frontend Developer",
    remoteScope: "unknown",
    remoteScopeLabel: "Not specified",
    employmentType: "internship",
    seniority: "internship",
    technologies: ["react", "css"],
    countryCodes: ["FR"],
  }),
  job({
    id: "c",
    title: "DevOps Engineer",
    companyId: "company-2",
    companyName: "Acme Cloud",
    companySlug: "fixture-acme-cloud",
    remoteScope: "country",
    remoteScopeLabel: "Country-specific",
    employmentType: "unknown",
    seniority: "senior",
    technologies: ["kubernetes", "aws"],
    countryCodes: ["IE"],
  }),
  job({
    id: "d",
    title: "Data Engineer",
    companyId: "company-2",
    companyName: "Acme Cloud",
    companySlug: "fixture-acme-cloud",
    employmentType: null,
    seniority: null,
    technologies: ["python", "sql"],
  }),
  job({
    id: "e",
    title: "Platform Engineer",
    remoteScope: "region",
    remoteScopeLabel: "Region-specific",
    seniority: "lead",
    technologies: ["kubernetes", "terraform"],
    countryCodes: ["GB"],
  }),
];

function filters(overrides: Partial<JobFilters> = {}): JobFilters {
  return { ...createEmptyJobFilters(), ...overrides };
}

function ids(jobs: JobListItem[]): string[] {
  return jobs.map((item) => item.id);
}

describe("filterJobs", () => {
  it("matches title and company text case-insensitively", () => {
    expect(ids(filterJobs(JOBS, filters({ q: "ENGINEER" })))).toEqual([
      "a",
      "c",
      "d",
      "e",
    ]);
    expect(ids(filterJobs(JOBS, filters({ q: "acme" })))).toEqual(["c", "d"]);
  });

  it("filters by remote scope alone", () => {
    expect(ids(filterJobs(JOBS, filters({ scopes: ["worldwide"] })))).toEqual([
      "a",
      "d",
    ]);
    expect(
      ids(filterJobs(JOBS, filters({ scopes: ["country", "unknown"] }))),
    ).toEqual(["b", "c"]);
  });

  it("filters by company alone", () => {
    expect(
      ids(filterJobs(JOBS, filters({ companyIds: ["company-2"] }))),
    ).toEqual(["c", "d"]);
  });

  it("filters by country eligibility alone", () => {
    expect(ids(filterJobs(JOBS, filters({ countries: ["FR"] })))).toEqual([
      "b",
    ]);
  });

  it("filters by technology alone", () => {
    expect(
      ids(filterJobs(JOBS, filters({ technologies: ["react"] }))),
    ).toEqual(["a", "b"]);
  });

  it("filters by employment and seniority alone", () => {
    expect(
      ids(filterJobs(JOBS, filters({ employmentType: "full_time" }))),
    ).toEqual(["a", "e"]);
    expect(
      ids(filterJobs(JOBS, filters({ seniority: "senior" }))),
    ).toEqual(["c"]);
  });

  it("combines filters", () => {
    expect(
      ids(
        filterJobs(
          JOBS,
          filters({
            q: "engineer",
            companyIds: ["company-2"],
            technologies: ["aws"],
            countries: ["IE"],
            employmentType: "full_time",
          }),
        ),
      ),
    ).toEqual([]);

    expect(
      ids(
        filterJobs(
          JOBS,
          filters({
            q: "devops",
            companyIds: ["company-2"],
            technologies: ["aws"],
            countries: ["IE"],
            seniority: "senior",
          }),
        ),
      ),
    ).toEqual(["c"]);
  });

  it("keeps unknown and unpublished rows when the type filter is inactive", () => {
    expect(ids(filterJobs(JOBS, filters()))).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("excludes unknown and unpublished rows when a type filter is active", () => {
    expect(
      ids(filterJobs(JOBS, filters({ employmentType: "internship" }))),
    ).toEqual(["b"]);
    expect(
      ids(filterJobs(JOBS, filters({ seniority: "entry" }))),
    ).toEqual([]);
    expect(
      ids(filterJobs(JOBS, filters({ seniority: "internship" }))),
    ).toEqual(["b"]);
  });
});

describe("buildJobFacets", () => {
  it("excludes a filter's own dimension from its counts", () => {
    const scoped = buildJobFacets(
      JOBS,
      filters({ scopes: ["worldwide"], technologies: ["react"] }),
    );

    expect(scoped.scopes).toEqual([
      { value: "worldwide", count: 1 },
      { value: "region", count: 0 },
      { value: "country", count: 0 },
      { value: "hybrid", count: 0 },
      { value: "onsite", count: 0 },
      { value: "unknown", count: 1 },
    ]);
  });

  it("counts other dimensions against the active filters", () => {
    const facets = buildJobFacets(
      JOBS,
      filters({ scopes: ["worldwide"], technologies: ["react"] }),
    );

    expect(facets.countries).toHaveLength(249);
    expect(facets.countries.find((country) => country.value === "FR")).toEqual({
      value: "FR",
      count: 0,
    });
    expect(facets.countries.find((country) => country.value === "IE")).toEqual({
      value: "IE",
      count: 0,
    });
    expect(facets.countries.find((country) => country.value === "DE")).toEqual({
      value: "DE",
      count: 0,
    });
    expect(facets.companies).toEqual([
      { id: "company-2", name: "Acme Cloud", count: 0 },
      { id: "company-1", name: "Northwind Labs", count: 1 },
    ]);
  });

  it("counts employment and seniority options only for known values", () => {
    const facets = buildJobFacets(
      JOBS,
      filters({ employmentType: "internship", seniority: "senior" }),
    );

    expect(facets.employmentTypes).toEqual([
      { value: "full_time", count: 0 },
      { value: "part_time", count: 0 },
      { value: "internship", count: 0 },
    ]);
    expect(facets.seniorities).toEqual([
      { value: "internship", count: 1 },
      { value: "entry", count: 0 },
      { value: "junior", count: 0 },
      { value: "mid", count: 0 },
      { value: "senior", count: 0 },
      { value: "lead", count: 0 },
    ]);
  });

  it("keeps zero-count countries in the facet list", () => {
    const facets = buildJobFacets(JOBS, filters({ q: "nothing-matches" }));

    expect(facets.countries).toHaveLength(249);
    expect(facets.countries.every((country) => country.count === 0)).toBe(true);
  });

  it("sorts technologies by count and then display name", () => {
    const facets = buildJobFacets(JOBS, filters());

    expect(facets.technologies.slice(0, 3)).toEqual([
      { value: "kubernetes", count: 2 },
      { value: "react", count: 2 },
      { value: "aws", count: 1 },
    ]);
  });
});

describe("active filter helpers", () => {
  it("counts every selected value and ignores the selected job", () => {
    expect(countActiveFilters(filters({ jobId: "not-a-filter" }))).toBe(0);
    expect(
      countActiveFilters(
        filters({
          q: "engineer",
          scopes: ["worldwide", "unknown"],
          companyIds: ["company-1"],
          countries: ["FR"],
          technologies: ["react", "css"],
          employmentType: "internship",
          seniority: "internship",
        }),
      ),
    ).toBe(9);
    expect(hasActiveFilters(filters())).toBe(false);
  });

  it("keeps the requested job when it is still in the result set", () => {
    expect(resolveSelectedJobId(["a", "b"], "b")).toBe("b");
    expect(resolveSelectedJobId(["a", "b"], "unknown")).toBe("a");
    expect(resolveSelectedJobId([], "b")).toBeNull();
  });
});