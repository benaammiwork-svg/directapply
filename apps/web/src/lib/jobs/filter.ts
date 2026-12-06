import type { JobListItem, RemoteScope } from "@directapply/db/jobs";
import { TECHNOLOGIES } from "@directapply/db/technologies";

import { COUNTRIES } from "../countries";

import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "./taxonomy";
import {
  EXPERIENCE_BANDS,
  getExperienceBand,
  type ExperienceBand,
} from "./experience";
import { matchesRoleTitle } from "./typeahead";

export type JobFilters = {
  q: string;
  role: string | null;
  scopes: RemoteScope[];
  companySlugs: string[];
  countries: string[];
  technologies: string[];
  employmentTypes: EmploymentFilterValue[];
  seniorities: SeniorityFilterValue[];
  experiences: ExperienceBand[];
  jobId: string | null;
};

export type FilterSection =
  | "search"
  | "country"
  | "technologies"
  | "seniority"
  | "employment"
  | "experience"
  | "scope"
  | "company";

type FilterDimension =
  | "search"
  | "scope"
  | "company"
  | "country"
  | "technology"
  | "employment"
  | "seniority"
  | "experience";

export function createEmptyJobFilters(): JobFilters {
  return {
    q: "",
    role: null,
    scopes: [],
    companySlugs: [],
    countries: [],
    technologies: [],
    employmentTypes: [],
    seniorities: [],
    experiences: [],
    jobId: null,
  };
}

export function hasActiveFilters(filters: JobFilters): boolean {
  return countActiveFilters(filters) > 0;
}

export function countActiveFilters(filters: JobFilters): number {
  return (
    (filters.q.trim() ? 1 : 0) +
    (filters.role ? 1 : 0) +
    filters.scopes.length +
    filters.companySlugs.length +
    filters.countries.length +
    filters.technologies.length +
    filters.employmentTypes.length +
    filters.seniorities.length +
    filters.experiences.length
  );
}

function matchesQuery(job: JobListItem, query: string): boolean {
  if (!query) return true;
  const haystack = `${job.title} ${job.companyName}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function matchesAny<T>(values: readonly T[], selected: readonly T[]): boolean {
  return selected.length === 0 || values.some((value) => selected.includes(value));
}

export function filterJobs(
  jobs: readonly JobListItem[],
  filters: JobFilters,
): JobListItem[] {
  const query = filters.q.trim();
  const role = filters.role?.trim() ?? "";

  return jobs.filter((job) => {
    if (!matchesQuery(job, query)) return false;
    if (role && !matchesRoleTitle(job.title, role)) return false;
    if (!matchesAny([job.remoteScope], filters.scopes)) return false;
    if (
      filters.companySlugs.length > 0 &&
      !filters.companySlugs.includes(job.companySlug)
    ) {
      return false;
    }
    if (!matchesAny(job.countryCodes, filters.countries)) return false;
    if (!matchesAny(job.technologies, filters.technologies)) return false;
    if (
      filters.employmentTypes.length > 0 &&
      (!job.employmentType ||
        !filters.employmentTypes.includes(job.employmentType as EmploymentFilterValue))
    ) {
      return false;
    }
    if (
      filters.seniorities.length > 0 &&
      (!job.seniority ||
        !filters.seniorities.includes(job.seniority as SeniorityFilterValue))
    ) {
      return false;
    }
    if (
      filters.experiences.length > 0 &&
      !filters.experiences.includes(getExperienceBand(job.experienceMinYears))
    ) {
      return false;
    }

    return true;
  });
}

export function resolveSelectedJobId(
  visibleJobIds: readonly string[],
  preferredJobId: string | null,
): string | null {
  if (preferredJobId && visibleJobIds.includes(preferredJobId)) {
    return preferredJobId;
  }
  return visibleJobIds[0] ?? null;
}

function filtersWithoutDimension(
  filters: JobFilters,
  dimension: FilterDimension,
): JobFilters {
  switch (dimension) {
    case "search":
      return { ...filters, q: "", role: null };
    case "scope":
      return { ...filters, scopes: [] };
    case "company":
      return { ...filters, companySlugs: [] };
    case "country":
      return { ...filters, countries: [] };
    case "technology":
      return { ...filters, technologies: [] };
    case "employment":
      return { ...filters, employmentTypes: [] };
    case "seniority":
      return { ...filters, seniorities: [] };
    case "experience":
      return { ...filters, experiences: [] };
  }
}

export type FacetCount<T extends string> = { value: T; count: number };
export type CompanyFacet = { slug: string; name: string; count: number };
export type CountryFacet = { code: string; name: string; count: number };
export type TechnologyFacet = { slug: string; count: number };
export type RoleFacet = { title: string; count: number };

export type JobFacets = {
  scopes: FacetCount<RemoteScope>[];
  companies: CompanyFacet[];
  countries: CountryFacet[];
  technologies: TechnologyFacet[];
  employmentTypes: FacetCount<EmploymentFilterValue>[];
  seniorities: FacetCount<SeniorityFilterValue>[];
  experiences: FacetCount<ExperienceBand>[];
  roles: RoleFacet[];
};

function countBy<T extends string>(
  jobs: readonly JobListItem[],
  options: readonly { value: T }[],
  getValues: (job: JobListItem) => readonly T[],
): FacetCount<T>[] {
  return options.map(({ value }) => ({
    value,
    count: jobs.filter((job) => getValues(job).includes(value)).length,
  }));
}

export function buildJobFacets(
  jobs: readonly JobListItem[],
  filters: JobFilters,
): JobFacets {
  const scopeJobs = filterJobs(jobs, filtersWithoutDimension(filters, "scope"));
  const companyJobs = filterJobs(jobs, filtersWithoutDimension(filters, "company"));
  const countryJobs = filterJobs(jobs, filtersWithoutDimension(filters, "country"));
  const technologyJobs = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "technology"),
  );
  const employmentJobs = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "employment"),
  );
  const seniorityJobs = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "seniority"),
  );
  const experienceJobs = filterJobs(
    jobs,
    filtersWithoutDimension(filters, "experience"),
  );
  const searchJobs = filterJobs(jobs, filtersWithoutDimension(filters, "search"));

  const companyMap = new Map<string, CompanyFacet>();
  for (const job of companyJobs) {
    const existing = companyMap.get(job.companySlug);
    if (existing) {
      existing.count += 1;
    } else {
      companyMap.set(job.companySlug, {
        slug: job.companySlug,
        name: job.companyName,
        count: 1,
      });
    }
  }

  const roleMap = new Map<string, number>();
  for (const job of searchJobs) {
    roleMap.set(job.title, (roleMap.get(job.title) ?? 0) + 1);
  }

  return {
    scopes: countBy(scopeJobs, REMOTE_SCOPE_OPTIONS, (job) => [job.remoteScope]),
    companies: [...companyMap.values()].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, "en"),
    ),
    countries: COUNTRIES.map((country) => ({
      code: country.code,
      name: country.name,
      count: countryJobs.filter((job) =>
        job.countryCodes.includes(country.code),
      ).length,
    })),
    technologies: TECHNOLOGIES.map((technology) => ({
      slug: technology.slug,
      count: technologyJobs.filter((job) =>
        job.technologies.includes(technology.slug),
      ).length,
    })),
    employmentTypes: countBy(
      employmentJobs,
      EMPLOYMENT_FILTER_OPTIONS,
      (job) =>
        job.employmentType
          ? [job.employmentType as EmploymentFilterValue]
          : [],
    ),
    seniorities: countBy(
      seniorityJobs,
      SENIORITY_FILTER_OPTIONS,
      (job) =>
        job.seniority ? [job.seniority as SeniorityFilterValue] : [],
    ),
    experiences: EXPERIENCE_BANDS.map((band) => ({
      value: band.value,
      count: experienceJobs.filter(
        (job) => getExperienceBand(job.experienceMinYears) === band.value,
      ).length,
    })),
    roles: [...roleMap.entries()]
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, "en")),
  };
}