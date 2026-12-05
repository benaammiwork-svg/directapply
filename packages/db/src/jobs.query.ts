import { isRemoteScope, type RemoteScope } from "./jobs.mapper";

export const MAX_JOB_SEARCH_LENGTH = 100;

function hasControlCharacters(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return true;
  }

  return false;
}
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type JobsQuery = {
  q?: string;
  scope?: RemoteScope;
  companyId?: string;
};

export type NormalizedJobsQuery = {
  q: string;
  scope: RemoteScope | null;
  companyId: string | null;
};

/**
 * Normalizes public query input at the database boundary. The page parser has
 * already validated it, but this keeps the read function safe when called
 * directly from another server module.
 */
export function normalizeJobsQuery(
  filters: JobsQuery = {},
): NormalizedJobsQuery {
  const rawQuery = typeof filters.q === "string" ? filters.q : "";
  const trimmed = rawQuery.trim();
  const q = hasControlCharacters(rawQuery)
    ? ""
    : trimmed.slice(0, MAX_JOB_SEARCH_LENGTH);
  const scope =
    filters.scope && isRemoteScope(filters.scope) ? filters.scope : null;
  const companyId =
    typeof filters.companyId === "string" && isUuid(filters.companyId)
      ? filters.companyId.toLowerCase()
      : null;

  return { q, scope, companyId };
}

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value.trim());
}

/**
 * Escapes LIKE wildcards before the value is sent to PostgREST's ilike
 * filter. The value is still a parameter, not part of a filter expression.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_*]/g, "\\$&");
}
