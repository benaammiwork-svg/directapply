import type { Database } from "./database.types";

export type RemoteScope =
  | "worldwide"
  | "region"
  | "country"
  | "hybrid"
  | "onsite"
  | "unknown";

export type EmploymentType =
  | "full_time"
  | "part_time"
  | "internship"
  | "unknown";

export type Seniority =
  | "internship"
  | "entry"
  | "junior"
  | "mid"
  | "senior"
  | "lead"
  | "unknown";

const EMPLOYMENT_TYPES: readonly EmploymentType[] = [
  "full_time",
  "part_time",
  "internship",
  "unknown",
];

const SENIORITIES: readonly Seniority[] = [
  "internship",
  "entry",
  "junior",
  "mid",
  "senior",
  "lead",
  "unknown",
];

export const REMOTE_SCOPE_LABELS: Record<RemoteScope, string> = {
  worldwide: "Worldwide",
  region: "Region-specific",
  country: "Country-specific",
  hybrid: "Hybrid",
  onsite: "On-site",
  unknown: "Not specified",
};

export type JobListRow = Pick<
  Database["public"]["Tables"]["jobs"]["Row"],
  | "id"
  | "title"
  | "company_id"
  | "apply_url"
  | "location_raw"
  | "remote_scope"
  | "first_seen_at"
  | "employment_type"
  | "seniority"
  | "technologies"
  | "country_codes"
>;

export type CompanyRow = Pick<
  Database["public"]["Tables"]["companies"]["Row"],
  "id" | "name" | "slug"
>;

export type JobListItem = {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  remoteScope: RemoteScope;
  remoteScopeLabel: string;
  locationRaw: string | null;
  applyUrl: string | null;
  employmentType: EmploymentType | null;
  seniority: Seniority | null;
  technologies: string[];
  countryCodes: string[];
};

export function isRemoteScope(value: string): value is RemoteScope {
  return Object.hasOwn(REMOTE_SCOPE_LABELS, value);
}

export function isEmploymentType(value: string): value is EmploymentType {
  return EMPLOYMENT_TYPES.includes(value as EmploymentType);
}

export function isSeniority(value: string): value is Seniority {
  return SENIORITIES.includes(value as Seniority);
}

export function getRemoteScopeLabel(value: string): string {
  return isRemoteScope(value) ? REMOTE_SCOPE_LABELS[value] : REMOTE_SCOPE_LABELS.unknown;
}

/**
 * Only absolute HTTP(S) URLs may be rendered as apply links. This keeps
 * malformed or unsafe schemes out of the page even if a row is bad data.
 */
export function getSafeApplyUrl(value: string): string | null {
  const candidate = value.trim();

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

export function mapOpenJob(
  row: JobListRow,
  company: CompanyRow,
): JobListItem {
  const remoteScope = isRemoteScope(row.remote_scope)
    ? row.remote_scope
    : "unknown";
  const employmentType =
    row.employment_type && isEmploymentType(row.employment_type)
      ? row.employment_type
      : null;
  const seniority =
    row.seniority && isSeniority(row.seniority) ? row.seniority : null;

  return {
    id: row.id,
    title: row.title,
    companyId: row.company_id,
    companyName: company.name,
    companySlug: company.slug,
    remoteScope,
    remoteScopeLabel: REMOTE_SCOPE_LABELS[remoteScope],
    locationRaw: row.location_raw?.trim() || null,
    applyUrl: getSafeApplyUrl(row.apply_url),
    employmentType,
    seniority,
    technologies: [...(row.technologies ?? [])],
    countryCodes: [...(row.country_codes ?? [])],
  };
}
