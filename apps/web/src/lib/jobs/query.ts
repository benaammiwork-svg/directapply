import type { RemoteScope } from "@directapply/db/jobs";

import { COUNTRY_BY_CODE, isCountryCode } from "../countries";

import { createEmptyJobFilters, type JobFilters } from "./filter";
import {
  REMOTE_SCOPE_OPTIONS,
  isEmploymentFilterValue,
  isRemoteScope,
  isSeniorityFilterValue,
  isTechnologySlug,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "./taxonomy";

export const MAX_SEARCH_LENGTH = 100;

export type JobSearchParams = {
  q?: string | string[];
  scope?: string | string[];
  company?: string | string[];
  country?: string | string[];
  tech?: string | string[];
  emp?: string | string[];
  level?: string | string[];
  job?: string | string[];
};

export type JobFilterAllowlist = {
  companyIds?: readonly string[];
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

function unique<T extends string>(values: readonly T[]): T[] {
  return [...new Set(values)];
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

export function parseCompanyIds(
  value: string | string[] | undefined,
  allowedCompanyIds?: readonly string[],
): string[] {
  const allowed = allowedCompanyIds?.map((id) => id.toLowerCase());

  return unique(
    multiParam(value)
      .map((item) => parseUuid(item))
      .filter((item): item is string => item !== null)
      .filter((item) => isAllowed(item, allowed)),
  );
}

export function parseCountries(
  value: string | string[] | undefined,
  allowedCountries?: readonly string[],
): string[] {
  const allowed = allowedCountries?.map((code) => code.toUpperCase());

  return unique(
    multiParam(value)
      .map((item) => item.trim().toUpperCase())
      .filter(isCountryCode)
      .filter((item) => COUNTRY_BY_CODE.has(item))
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
    multiParam(value)
      .map((item) => item.trim().toLowerCase())
      .filter(isTechnologySlug)
      .filter((item) => isAllowed(item, allowed)),
  );
}

export function parseEmploymentType(
  value: string | string[] | undefined,
): EmploymentFilterValue | null {
  const item = singleParam(value)?.trim().toLowerCase();
  return item && isEmploymentFilterValue(item) ? item : null;
}

export function parseSeniority(
  value: string | string[] | undefined,
): SeniorityFilterValue | null {
  const item = singleParam(value)?.trim().toLowerCase();
  return item && isSeniorityFilterValue(item) ? item : null;
}

export function parseJobFilters(
  params: JobSearchParams = {},
  allowlist: JobFilterAllowlist = {},
): JobFilters {
  const empty = createEmptyJobFilters();

  return {
    ...empty,
    q: parseSearchQuery(singleParam(params.q)),
    scopes: parseScopes(params.scope),
    companyIds: parseCompanyIds(params.company, allowlist.companyIds),
    countries: parseCountries(params.country, allowlist.countries),
    technologies: parseTechnologies(
      params.tech,
      allowlist.technologies,
    ),
    employmentType: parseEmploymentType(params.emp),
    seniority: parseSeniority(params.level),
    jobId: parseUuid(singleParam(params.job)),
  };
}

export function buildJobsHref(
  filters: JobFilters,
  jobId: string | null = filters.jobId,
): string {
  const params = new URLSearchParams();
  const query = filters.q.trim().slice(0, MAX_SEARCH_LENGTH);

  if (query) params.set("q", query);

  for (const option of REMOTE_SCOPE_OPTIONS) {
    if (filters.scopes.includes(option.value)) {
      params.append("scope", option.value);
    }
  }

  for (const companyId of unique(filters.companyIds).sort()) {
    params.append("company", companyId);
  }

  for (const country of unique(filters.countries).sort()) {
    params.append("country", country);
  }

  for (const technology of unique(filters.technologies).sort()) {
    params.append("tech", technology);
  }

  if (filters.employmentType) params.set("emp", filters.employmentType);
  if (filters.seniority) params.set("level", filters.seniority);
  if (jobId) params.set("job", jobId);

  const queryString = params.toString();
  return queryString ? `/jobs?${queryString}` : "/jobs";
}
