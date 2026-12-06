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
    locationRaw: null,
    applyUrl: "https://example.com/careers/1",
    employmentType: "full_time",
    seniority: "mid",
    technologies: ["typescript"],
    countryCodes: [],
    postedAt: null,
    firstSeenAt: "2026-01-04T12:00:00.000Z",
    experienceMinYears: 3,
    experienceMaxYears: 5,
    descriptionText: null,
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
    employmentType: "internship",
    seniority: "internship",
    technologies: ["react", "css"],
    countryCodes: ["FR"],
    experienceMinYears: 0,
    experienceMaxYears: 1,
  }),
  job({
    id: "c",
    title: "DevOps Engineer",
    companyId: "company-2",
    companyName: "Acme Cloud",
    companySlug: "fixture-acme-cloud",
    remoteScope: "country",
    seniority: "senior",
    technologies: ["kubernetes", "aws"],
    countryCodes: ["IE"],
    experienceMinYears: 5,
    experienceMaxYears: 10,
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
    experienceMinYears: null,
    experienceMaxYears: null,
  }),
  job({
    id: "e",
    title: "Platform Engineer",
    remoteScope: "region",
    seniority: "lead",
    technologies: ["kubernetes", "terraform"],
    countryCodes: ["GB"],
    experienceMinYears: 8,
    experienceMaxYears: 15,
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

  it("preserves the supplied server order after filtering", () => {
    const ordered = [JOBS[4], JOBS[0], JOBS[2]] as JobListItem[];
    expect(ids(filterJobs(ordered, filters({ q: "engineer" })))).toEqual([
      "e",
      "a",
      "c",
    ]);
  });

  it("matches a role by word start", () => {
    expect(
      ids(filterJobs(JOBS, filters({ role: "Software Engineer" }))),
    ).toEqual(["a"]);
    expect(ids(filterJobs(JOBS, filters({ role: "Engineer" })))).toEqual([
      "a",
      "c",
      "d",
      "e",
    ]);
    expect(ids(filterJobs(JOBS, filters({ role: "Front" })))).toEqual(["b"]);
  });

  it("ORs values inside a dimension and ANDs dimensions", () => {
    expect(
      ids(filterJobs(JOBS, filters({ scopes: ["country", "region"] }))),
    ).toEqual(["c", "e"]);
    expect(
      ids(
        filterJobs(
          JOBS,
          filters({
            scopes: ["country", "region"],
            employmentTypes: ["full_time"],
          }),
        ),
      ),
    ).toEqual(["c", "e"]);
  });

  it("filters by company slug, country, and technology", () => {
    expect(
      ids(filterJobs(JOBS, filters({ companySlugs: ["fixture-acme-cloud"] }))),
    ).toEqual(["c", "d"]);
    expect(ids(filterJobs(JOBS, filters({ countries: ["FR", "GB"] })))).toEqual([
      "b",
      "e",
    ]);
    expect(
      ids(filterJobs(JOBS, filters({ technologies: ["react", "terraform"] }))),
    ).toEqual(["a", "b", "e"]);
  });

  it("supports multiple employment types and seniorities", () => {
    expect(
      ids(
        filterJobs(
          JOBS,
          filters({ employmentTypes: ["internship", "part_time"] }),
        ),
      ),
    ).toEqual(["b"]);
    expect(
      ids(
        filterJobs(JOBS, filters({ seniorities: ["internship", "lead"] })),
      ),
    ).toEqual(["b", "e"]);
  });

  it("counts and clears active filters", () => {
    const selected = filters({
      q: "engineer",
      role: "Data Engineer",
      scopes: ["worldwide"],
      companySlugs: ["fixture-northwind"],
      countries: ["FR"],
      technologies: ["react"],
      employmentTypes: ["full_time", "internship"],
      seniorities: ["mid"],
    });
    expect(countActiveFilters(selected)).toBe(9);
    expect(hasActiveFilters(selected)).toBe(true);
    expect(hasActiveFilters(createEmptyJobFilters())).toBe(false);
  });
});

describe("resolveSelectedJobId", () => {
  it("keeps the preferred selection when it is visible", () => {
    expect(resolveSelectedJobId(["a", "b"], "b")).toBe("b");
  });

  it("falls back to the first visible job and then null", () => {
    expect(resolveSelectedJobId(["a", "b"], "missing")).toBe("a");
    expect(resolveSelectedJobId([], "missing")).toBeNull();
  });
});

describe("buildJobFacets", () => {
  it("counts every country, technology, and company", () => {
    const facets = buildJobFacets(JOBS, filters());
    expect(facets.countries.find((country) => country.code === "FR")?.count).toBe(1);
    expect(facets.countries.find((country) => country.code === "US")?.count).toBe(0);
    expect(facets.technologies.find((item) => item.slug === "react")?.count).toBe(2);
    expect(facets.technologies.find((item) => item.slug === "java")?.count).toBe(0);
    expect(facets.companies).toEqual([
      { slug: "fixture-northwind", name: "Northwind Labs", count: 3 },
      { slug: "fixture-acme-cloud", name: "Acme Cloud", count: 2 },
    ]);
    expect(facets.roles).toContainEqual({ title: "Software Engineer", count: 1 });
  });

  it("keeps a dimension unfiltered so its own choices stay visible", () => {
    const seniorityFacets = buildJobFacets(
      JOBS,
      filters({ seniorities: ["senior"] }),
    );
    expect(
      seniorityFacets.seniorities.find((item) => item.value === "internship")
        ?.count,
    ).toBe(1);
    expect(
      seniorityFacets.seniorities.find((item) => item.value === "senior")?.count,
    ).toBe(1);

    const countryFacets = buildJobFacets(
      JOBS,
      filters({ countries: ["IE"] }),
    );
    expect(
      countryFacets.countries.find((country) => country.code === "FR")?.count,
    ).toBe(1);
    expect(
      countryFacets.countries.find((country) => country.code === "GB")?.count,
    ).toBe(1);
  });

  it("counts only the five visible remote scopes", () => {
    const facets = buildJobFacets(JOBS, filters());
    expect(facets.scopes.map((item) => item.value)).toEqual([
      "worldwide",
      "region",
      "country",
      "hybrid",
      "onsite",
    ]);
    expect(facets.scopes.find((item) => item.value === "worldwide")?.count).toBe(2);
    expect(facets.scopes.find((item) => item.value === "region")?.count).toBe(1);
  });
});
