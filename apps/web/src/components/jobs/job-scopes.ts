import type { RemoteScope } from "@directapply/db/jobs";

export type JobScopeOption = {
  value: RemoteScope;
  label: string;
};

/**
 * Client-safe presentation labels for the six database scopes. The labels
 * match the read model while keeping this module free of the server-only
 * database import.
 */
export const JOB_SCOPE_OPTIONS: readonly JobScopeOption[] = [
  { value: "worldwide", label: "Worldwide" },
  { value: "region", label: "Region-specific" },
  { value: "country", label: "Country-specific" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
  { value: "unknown", label: "Not specified" },
];

export function isJobScope(value: string): value is RemoteScope {
  return JOB_SCOPE_OPTIONS.some((option) => option.value === value);
}
