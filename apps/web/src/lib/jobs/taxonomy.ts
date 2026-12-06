import type {
  EmploymentType,
  RemoteScope,
  Seniority,
} from "@directapply/db/jobs";

import {
  getCountryFlag,
  getCountryInfo,
  getCountryName,
  isCountryCode,
} from "../countries";

export type EmploymentFilterValue = Exclude<EmploymentType, "unknown">;
export type SeniorityFilterValue = Exclude<Seniority, "unknown">;

export { getCountryFlag, getCountryInfo, getCountryName, isCountryCode };

export const REMOTE_SCOPE_OPTIONS: readonly {
  value: RemoteScope;
  label: string;
}[] = [
  { value: "worldwide", label: "Worldwide" },
  { value: "region", label: "Region-specific" },
  { value: "country", label: "Country-specific" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
  { value: "unknown", label: "Not specified" },
];

export const EMPLOYMENT_FILTER_OPTIONS: readonly {
  value: EmploymentFilterValue;
  label: string;
}[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "internship", label: "Internship" },
];

export const SENIORITY_FILTER_OPTIONS: readonly {
  value: SeniorityFilterValue;
  label: string;
}[] = [
  { value: "internship", label: "Internship" },
  { value: "entry", label: "Entry level" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid-level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead" },
];

const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  unknown: "Not specified",
};

const SENIORITY_LABELS: Record<Seniority, string> = {
  internship: "Internship",
  entry: "Entry level",
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  lead: "Lead",
  unknown: "Not specified",
};

const SENIORITY_TONES: Record<Seniority, string> = {
  internship: "border-mint-strong/25 bg-mint-soft text-mint-strong",
  entry: "border-brand/20 bg-brand-soft text-brand-strong",
  junior: "border-violet/25 bg-violet-soft text-violet-strong",
  mid: "border-brand/40 bg-brand/10 text-brand-strong",
  senior: "border-violet/40 bg-violet/15 text-violet-strong",
  lead: "border-ink/15 bg-ink text-white",
  unknown: "border-line bg-surface text-ink-soft",
};

const TECHNOLOGY_DOT_TONES = [
  "bg-brand",
  "bg-mint-strong",
  "bg-violet",
] as const;

export function isRemoteScope(value: string): value is RemoteScope {
  return REMOTE_SCOPE_OPTIONS.some((option) => option.value === value);
}

export function isEmploymentFilterValue(
  value: string,
): value is EmploymentFilterValue {
  return EMPLOYMENT_FILTER_OPTIONS.some((option) => option.value === value);
}

export function isSeniorityFilterValue(
  value: string,
): value is SeniorityFilterValue {
  return SENIORITY_FILTER_OPTIONS.some((option) => option.value === value);
}

export function getEmploymentTypeLabel(
  value: EmploymentType | null | undefined,
): string | null {
  if (!value) return null;
  return EMPLOYMENT_TYPE_LABELS[value] ?? null;
}

export function getSeniorityLabel(
  value: Seniority | null | undefined,
): string | null {
  if (!value) return null;
  return SENIORITY_LABELS[value] ?? null;
}

export function getSeniorityTone(value: Seniority): string {
  return SENIORITY_TONES[value];
}

export function getTechnologyDotTone(slug: string): string {
  let hash = 0;
  for (let index = 0; index < slug.length; index += 1) {
    hash = (hash * 31 + slug.charCodeAt(index)) >>> 0;
  }
  return TECHNOLOGY_DOT_TONES[hash % TECHNOLOGY_DOT_TONES.length] ?? "bg-brand";
}

const TECHNOLOGY_LABELS: Record<string, string> = {
  aws: "AWS",
  css: "CSS",
  java: "Java",
  javascript: "JavaScript",
  kubernetes: "Kubernetes",
  node: "Node.js",
  postgresql: "PostgreSQL",
  python: "Python",
  react: "React",
  spark: "Spark",
  spring: "Spring",
  sql: "SQL",
  terraform: "Terraform",
  typescript: "TypeScript",
};

export const TECHNOLOGY_SLUG_PATTERN =
  /^[a-z0-9][a-z0-9+#.-]{0,39}$/;

export function isTechnologySlug(value: string): boolean {
  return TECHNOLOGY_SLUG_PATTERN.test(value);
}

export function getTechnologyLabel(slug: string): string {
  return TECHNOLOGY_LABELS[slug] ?? slug;
}
