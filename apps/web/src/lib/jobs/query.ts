import type { RemoteScope } from "@directapply/db/jobs";
import { normalizeTechnology } from "@directapply/db/technologies";

import {
  getCountryCodeByName,
  isCountryCode,
  isKnownCountryCode,
} from "../countries";

import {
  EXPERIENCE_BANDS,
  isExperienceBand,
  type ExperienceBand,
} from "./experience";
import { createEmptyJobFilters, type JobFilters } from "./filter";
import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  isEmploymentFilterValue,
  isRemoteScope,
  isSeniorityFilterValue,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "./taxonomy";

export const MAX_SEARCH_LENGTH = 100;

export type JobSearchParams = {
  q?: string | string[];
  role?: string | string[];
  scope?: string | string[];
  company?: string | string[];
  country?: string | string[];
  tech?: string | string[];
  emp?: string | string[];
  level?: string | string[];
  exp?: string | string[];
  job?: string | string[];
};

export type CompanyAllowlistEntry = { slug: string; name: string };

export type JobFilterAllowlist = {
  companies?: readonly CompanyAllowlistEntry[];
  countries?: readonly string[];
  technologies?: readonly string[];
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hasControlCharacters(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return true;
  }

  return false;
}

function singleParam(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function multiParam(value: string | string[] | undefined): string[] {
  if (typeof value === "string") return [value];
  return Array.isArray(value) ? value : [];
}

function splitList(values: readonly string[]): string[] {
  return values.flatMap((value) => value.split(",")).map((value) => value.trim());
}

function unique<T extends string>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

function foldName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isAllowed(
  value: string,
  allowlist: readonly string[] | undefined,
): boolean {
  if (!allowlist) return true;
  return allowlist.includes(value);
}

export function parseSearchQuery(value: string | undefined): string {
  if (typeof value !== "string") return "";
  if (hasControlCharacters(value)) return "";
  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

export function parseUuid(value: string | undefined): string | null {
  if (typeof value !== "string") return null;
  const candidate = value.trim().toLowerCase();
  return UUID_PATTERN.test(candidate) ? candidate : null;
}

export function parseScopes(
  value: string | string[] | undefined,
): RemoteScope[] {
  return unique(
    multiParam(value)
      .map((item) => item.trim().toLowerCase())
      .filter(isRemoteScope),
  );
}

/** Accepts stored slugs and display names so unchecked forms still work. */
export function parseCompanySlugs(
  value: string | string[] | undefined,
  companies: readonly CompanyAllowlistEntry[] = [],
): string[] {
  const bySlug = new Map(
    companies.map((company) => [company.slug.toLowerCase(), company.slug]),
  );
  const byName = new Map(
    companies.map((company) => [foldName(company.name), company.slug]),
  );

  return unique(
    splitList(multiParam(value))
      .map((item) => item.toLowerCase())
      .map((item) => bySlug.get(item) ?? byName.get(foldName(item)))
      .filter((item): item is string => item !== undefined),
  );
}

export function parseCountries(
  value: string | string[] | undefined,
  allowedCountries?: readonly string[],
): string[] {
  const allowed = allowedCountries?.map((code) => code.toUpperCase());

  return unique(
    splitList(multiParam(value))
      .map((item) => {
        const upper = item.toUpperCase();
        if (isCountryCode(upper)) return upper;
        return getCountryCodeByName(item) ?? upper;
      })
      .filter(isKnownCountryCode)
      .filter((item) => isAllowed(item, allowed)),
  );
}

export function parseTechnologies(
  value: string | string[] | undefined,
  allowedTechnologies?: readonly string[],
): string[] {
  const allowed = allowedTechnologies?.map((technology) =>
    technology.toLowerCase(),
  );

  return unique(
    splitList(multiParam(value))
      .map((item) => normalizeTechnology(item))
      .filter((item): item is string => item !== null)
      .filter((item) => isAllowed(item, allowed)),
  );
}

export function parseEmploymentTypes(
  value: string | string[] | undefined,
): EmploymentFilterValue[] {
  return unique(
    multiParam(value)
      .map((item) => item.trim().toLowerCase())
      .filter(isEmploymentFilterValue),
  );
}

export function parseSeniorities(
  value: string | string[] | undefined,
): SeniorityFilterValue[] {
  return unique(
    multiParam(value)
      .map((item) => item.trim().toLowerCase())
      .filter(isSeniorityFilterValue),
  );
}

export function parseExperienceBands(
  value: string | string[] | undefined,
): ExperienceBand[] {
  return unique(
    multiParam(value)
      .map((item) => item.trim().toLowerCase())
      .filter(isExperienceBand),
  );
}

export function parseJobFilters(
  params: JobSearchParams = {},
  allowlist: JobFilterAllowlist = {},
): JobFilters {
  const empty = createEmptyJobFilters();
  const role = parseSearchQuery(singleParam(params.role));

  return {
    ...empty,
    q: parseSearchQuery(singleParam(params.q)),
    role: role || null,
    scopes: parseScopes(params.scope),
    companySlugs: parseCompanySlugs(params.company, allowlist.companies),
    countries: parseCountries(params.country, allowlist.countries),
    technologies: parseTechnologies(params.tech, allowlist.technologies),
    employmentTypes: parseEmploymentTypes(params.emp),
    seniorities: parseSeniorities(params.level),
    experiences: parseExperienceBands(params.exp),
    jobId: parseUuid(singleParam(params.job)),
  };
}

export function buildJobsHref(
  filters: JobFilters,
  jobId: string | null = filters.jobId,
): string {
  const params = new URLSearchParams();
  const query = filters.q.trim().slice(0, MAX_SEARCH_LENGTH);
  const role = filters.role?.trim().slice(0, MAX_SEARCH_LENGTH) ?? "";

  if (query) params.set("q", query);
  if (role) params.set("role", role);

  for (const option of REMOTE_SCOPE_OPTIONS) {
    if (filters.scopes.includes(option.value)) {
      params.append("scope", option.value);
    }
  }

  for (const companySlug of unique(filters.companySlugs).sort()) {
    params.append("company", companySlug);
  }

  for (const country of unique(filters.countries).sort()) {
    params.append("country", country);
  }

  for (const technology of unique(filters.technologies).sort()) {
    params.append("tech", technology);
  }

  for (const option of EMPLOYMENT_FILTER_OPTIONS) {
    if (filters.employmentTypes.includes(option.value)) {
      params.append("emp", option.value);
    }
  }

  for (const option of SENIORITY_FILTER_OPTIONS) {
    if (filters.seniorities.includes(option.value)) {
      params.append("level", option.value);
    }
  }

  for (const band of EXPERIENCE_BANDS) {
    if (filters.experiences.includes(band.value)) {
      params.append("exp", band.value);
    }
  }

  if (jobId) params.set("job", jobId);

  const queryString = params.toString();
  return queryString ? `/jobs?${queryString}` : "/jobs";
}
