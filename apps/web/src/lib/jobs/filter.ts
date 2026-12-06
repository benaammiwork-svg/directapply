import type { JobListItem, RemoteScope } from "@directapply/db/jobs";

import { COUNTRIES } from "../countries";

import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  getCountryName,
  getTechnologyLabel,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "./taxonomy";

export type JobFilters = {
  q: string;
  scopes: RemoteScope[];
  companyIds: string[];
  countries: string[];
  technologies: string[];
  employmentType: EmploymentFilterValue | null;
  seniority: SeniorityFilterValue | null;
  jobId: string | null;
};

export type FilterSection =
  | "search"
  | "country"
  | "technologies"
  | "seniority"
  | "employment"
  | "scope"
  | "company";

type FilterDimension =
  | "scope"
  | "company"
  | "country"
  | "technology"
  | "employment"
  | "seniority";

export function createEmptyJobFilters(): JobFilters {
  return {
    q: "",
    scopes: [],
    companyIds: [],
    countries: [],
    technologies: [],
    employmentType: null,
    seniority: null,
    jobId: null,
  };
}

export function hasActiveFilters(filters: JobFilters): boolean {
  return countActiveFilters(filters) > 0;
}

export function countActiveFilters(filters: JobFilters): number {
  return (
    (filters.q.trim() ? 1 : 0) +
    filters.scopes.length +
    filters.companyIds.length +
    filters.countries.length +
    filters.technologies.length +
    (filters.employmentType ? 1 : 0) +
    (filters.seniority ? 1 : 0)
  );
}

function matchesQuery(job: JobListItem, query: string): boolean {
  if (!query) return true;
  const haystack = `${job.title} ${job.companyName}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function filterJobs(
  jobs: readonly JobListItem[],
  filters: JobFilters,
): JobListItem[] {
  const query = filters.q.trim();

  return jobs.filter((job) => {
    if (!matchesQuery(job, query)) return false;
    if (
      filters.scopes.length > 0 &&
      !filters.scopes.includes(job.remoteScope)
    ) {
      return false;
    }
    if (
      filters.companyIds.length > 0 &&
      !filters.companyIds.includes(job.companyId)
    ) {
      return false;
    }
    if (
      filters.countries.length > 0 &&
      !job.countryCodes.some((code) => filters.countries.includes(code))
    ) {
      return false;
    }
    if (
      filters.technologies.length > 0 &&
      !job.technologies.some((technology) =>
        filters.technologies.includes(technology),
      )
    ) {
      return false;
    }
    if (
      filters.employmentType !== null &&
      job.employmentType !== filters.employmentType
    ) {
      return false;
    }
    if (filters.seniority !== null && job.seniority !== filters.seniority) {
      return false;
    }

    return true;
  });
}

function filtersWithoutDimension(
  filters: JobFilters,
  dimension: FilterDimension,
): JobFilters {
  switch (dimension) {
    case "scope":
      return { ...filters, scopes: [] };
    case "company":
      return { ...filters, companyIds: [] };
    case "country":
      return { ...filters, countries: [] };
    case "technology":
      return { ...filters, technologies: [] };
    case "employment":
      return { ...filters, employmentType: null };
    case "seniority":
      return { ...filters, seniority: null };
  }
}

export type FacetCount<T extends string> = { value: T; count: number };
export type CompanyFacet = { id: string; name: string; count: number };

export type JobFacets = {
  scopes: FacetCount<RemoteScope>[];
  companies: CompanyFacet[];
  countries: FacetCount<string>[];
  technologies: FacetCount<string>[];
  employmentTypes: FacetCount<EmploymentFilterValue>[];
  seniorities: FacetCount<SeniorityFilterValue>[];
};

function countBy<T extends string>(
  jobs: readonly JobListItem[],
  values: readonly T[],
  matches: (job: JobListItem, value: T) => boolean,
): FacetCount<T>[] {
  return values.map((value) => ({
    value,
    count: jobs.filter((job) => matches(job, value)).length,
  }));
}

/**
 * Faceted counts. Every dimension is counted against the jobs matching all
 * *other* active filters, so a value's count is what selecting it would show.
 * Country options come from the complete ISO list, with zero counts kept, so
 * any country remains selectable even when no visible role mentions it.
 */
export function buildJobFacets(
  jobs: readonly JobListItem[],
  filters: JobFilters,
): JobFacets {
  const withoutScope = filterJobs(jobs, filtersWithoutDimension(filters, "scope"));
  const withoutCompany = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "company"),
  );
  const withoutCountry = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "country"),
  );
  const withoutTechnology = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "technology"),
  );
  const withoutEmployment = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "employment"),
  );
  const withoutSeniority = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "seniority"),
  );

  const companyNames = new Map<string, string>();
  const technologySlugs = new Set<string>();

  for (const job of jobs) {
    companyNames.set(job.companyId, job.companyName);
    for (const technology of job.technologies) technologySlugs.add(technology);
  }

  const scopes = REMOTE_SCOPE_OPTIONS.map((option) => ({
    value: option.value,
    count: withoutScope.filter((job) => job.remoteScope === option.value).length,
  }));

  const companies = [...companyNames.entries()]
    .map(([id, name]) => ({
      id,
      name,
      count: withoutCompany.filter((job) => job.companyId === id).length,
    }))
    .sort((left, right) => left.name.localeCompare(right.name));

  const countryCounts = new Map<string, number>();
  for (const code of new Set(jobs.flatMap((job) => job.countryCodes))) {
    countryCounts.set(
      code,
      withoutCountry.filter((job) => job.countryCodes.includes(code)).length,
    );
  }

  const countries = COUNTRIES.map((country) => ({
    value: country.code,
    count: countryCounts.get(country.code) ?? 0,
  }));

  const knownCountries = new Set(COUNTRIES.map((country) => country.code));
  const extraCountries = [...countryCounts.keys()]
    .filter((code) => !knownCountries.has(code))
    .sort((left, right) =>
      getCountryName(left).localeCompare(getCountryName(right)),
    )
    .map((code) => ({ value: code, count: countryCounts.get(code) ?? 0 }));

  countries.push(...extraCountries);

  const technologies = [...technologySlugs]
    .map((technology) => ({
      value: technology,
      count: withoutTechnology.filter((job) =>
        job.technologies.includes(technology),
      ).length,
    }))
    .sort(
      (left, right) =>
        right.count - left.count ||
        getTechnologyLabel(left.value).localeCompare(
          getTechnologyLabel(right.value),
        ),
    );

  const employmentTypes = countBy(
    withoutEmployment,
    EMPLOYMENT_FILTER_OPTIONS.map((option) => option.value),
    (job, value) => job.employmentType === value,
  );

  const seniorities = countBy(
    withoutSeniority,
    SENIORITY_FILTER_OPTIONS.map((option) => option.value),
    (job, value) => job.seniority === value,
  );

  return {
    scopes,
    companies,
    countries,
    technologies,
    employmentTypes,
    seniorities,
  };
}

export function resolveSelectedJobId(
  jobIds: readonly string[],
  requestedJobId: string | null,
): string | null {
  if (requestedJobId && jobIds.includes(requestedJobId)) {
    return requestedJobId;
  }

  return jobIds[0] ?? null;
}
