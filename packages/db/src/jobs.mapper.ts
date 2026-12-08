import type { Database } from "./database.types.ts";
import { normalizeTechnology } from "./technologies.ts";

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
  | "freelance"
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
  "freelance",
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

const REMOTE_SCOPES: readonly RemoteScope[] = [
  "worldwide",
  "region",
  "country",
  "hybrid",
  "onsite",
  "unknown",
];

export type JobListRow = Pick<
  Database["public"]["Tables"]["jobs"]["Row"],
  | "id"
  | "title"
  | "company_id"
  | "apply_url"
  | "location_raw"
  | "remote_scope"
  | "posted_at"
  | "first_seen_at"
  | "employment_type"
  | "seniority"
  | "technologies"
  | "country_codes"
  | "experience_min_years"
  | "experience_max_years"
  | "description_text"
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
  locationRaw: string | null;
  applyUrl: string | null;
  employmentType: EmploymentType | null;
  seniority: Seniority | null;
  technologies: string[];
  countryCodes: string[];
  postedAt: string | null;
  firstSeenAt: string;
  experienceMinYears: number | null;
  experienceMaxYears: number | null;
  descriptionText: string | null;
};

export function isRemoteScope(value: string): value is RemoteScope {
  return REMOTE_SCOPES.includes(value as RemoteScope);
}

export function isEmploymentType(value: string): value is EmploymentType {
  return EMPLOYMENT_TYPES.includes(value as EmploymentType);
}

export function isSeniority(value: string): value is Seniority {
  return SENIORITIES.includes(value as Seniority);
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

function validExperienceYear(value: number | null): number | null {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 40
    ? value
    : null;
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
  let experienceMinYears = validExperienceYear(row.experience_min_years);
  let experienceMaxYears = validExperienceYear(row.experience_max_years);
  if (
    experienceMinYears !== null &&
    experienceMaxYears !== null &&
    experienceMinYears > experienceMaxYears
  ) {
    experienceMinYears = null;
    experienceMaxYears = null;
  }
  const technologies = [
    ...new Set(
      (row.technologies ?? [])
        .map((technology) => normalizeTechnology(technology))
        .filter((technology): technology is string => technology !== null),
    ),
  ];

  return {
    id: row.id,
    title: row.title,
    companyId: row.company_id,
    companyName: company.name,
    companySlug: company.slug,
    remoteScope,
    locationRaw: row.location_raw?.trim() || null,
    applyUrl: getSafeApplyUrl(row.apply_url),
    employmentType,
    seniority,
    technologies,
    countryCodes: [...new Set(row.country_codes ?? [])],
    postedAt: row.posted_at,
    firstSeenAt: row.first_seen_at,
    experienceMinYears,
    experienceMaxYears,
    descriptionText: row.description_text?.trim() || null,
  };
}
