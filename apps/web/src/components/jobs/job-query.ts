import type { RemoteScope } from "@directapply/db/jobs";

import { isJobScope } from "./job-scopes";

export const MAX_SEARCH_LENGTH = 100;

function hasControlCharacters(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return true;
  }

  return false;
}
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type JobSearchParams = {
  q?: string | string[];
  scope?: string | string[];
  company?: string | string[];
  job?: string | string[];
};

export type JobFilters = {
  q: string;
  scope: RemoteScope | null;
  companyId: string | null;
  jobId: string | null;
};

export type JobFilterValues = Pick<JobFilters, "q" | "scope" | "companyId">;

function singleParam(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export function parseSearchQuery(value: string | undefined): string {
  if (typeof value !== "string") return "";
  if (hasControlCharacters(value)) return "";
  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

export function parseScope(value: string | undefined): RemoteScope | null {
  if (typeof value !== "string") return null;
  return isJobScope(value) ? value : null;
}

export function parseUuid(value: string | undefined): string | null {
  if (typeof value !== "string") return null;
  const candidate = value.trim().toLowerCase();
  return UUID_PATTERN.test(candidate) ? candidate : null;
}

export function parseCompanyId(
  value: string | undefined,
  allowedCompanyIds: readonly string[],
): string | null {
  const candidate = parseUuid(value);
  if (!candidate) return null;

  return allowedCompanyIds.some(
    (companyId) => companyId.toLowerCase() === candidate,
  )
    ? candidate
    : null;
}

export function parseJobFilters(
  params: JobSearchParams = {},
  allowedCompanyIds: readonly string[] = [],
): JobFilters {
  return {
    q: parseSearchQuery(singleParam(params.q)),
    scope: parseScope(singleParam(params.scope)),
    companyId: parseCompanyId(
      singleParam(params.company),
      allowedCompanyIds,
    ),
    jobId: parseUuid(singleParam(params.job)),
  };
}

export function hasActiveFilters(filters: JobFilterValues): boolean {
  return Boolean(
    filters.q.trim() || filters.scope !== null || filters.companyId !== null,
  );
}

export function buildJobSearchHref(
  filters: JobFilterValues,
  jobId?: string | null,
): string {
  const params = new URLSearchParams();
  const q = filters.q.trim().slice(0, MAX_SEARCH_LENGTH);

  if (q) params.set("q", q);
  if (filters.scope) params.set("scope", filters.scope);
  if (filters.companyId) params.set("company", filters.companyId);
  if (jobId) params.set("job", jobId);

  const query = params.toString();
  return query ? `/jobs?${query}` : "/jobs";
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
