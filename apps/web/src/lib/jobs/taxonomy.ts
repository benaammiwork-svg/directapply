import type {
  EmploymentType,
  RemoteScope,
  Seniority,
} from "@directapply/db/jobs";
import { getTechnologyLabel as getVocabularyTechnologyLabel } from "@directapply/db/technologies";

import {
  getCountryFlag,
  getCountryInfo,
  getCountryName,
  isCountryCode,
} from "../countries";

export type EmploymentFilterValue = Exclude<EmploymentType, "unknown">;
export type SeniorityFilterValue = Exclude<Seniority, "unknown">;
export type RemoteScopeFilterValue = Exclude<RemoteScope, "unknown">;

export { getCountryFlag, getCountryInfo, getCountryName, isCountryCode };

export const REMOTE_SCOPE_OPTIONS: readonly {
  value: RemoteScopeFilterValue;
  label: string;
}[] = [
  { value: "worldwide", label: "Worldwide" },
  { value: "region", label: "Region-wide" },
  { value: "country", label: "Country-wide" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
];

export const EMPLOYMENT_FILTER_OPTIONS: readonly {
  value: EmploymentFilterValue;
  label: string;
}[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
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

const EMPLOYMENT_TYPE_LABELS: Partial<Record<EmploymentType, string>> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  freelance: "Freelance",
};

const SENIORITY_LABELS: Partial<Record<Seniority, string>> = {
  internship: "Internship",
  entry: "Entry level",
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  lead: "Lead",
};

const SENIORITY_TONES: Record<Seniority, string> = {
  internship: "border-violet/20 bg-violet-soft text-violet-strong",
  entry: "border-violet/20 bg-violet-soft text-violet-strong",
  junior: "border-violet/30 bg-violet-soft text-violet-strong",
  mid: "border-violet/30 bg-violet-soft text-violet-strong",
  senior: "border-violet/40 bg-violet/15 text-violet-strong",
  lead: "border-violet/30 bg-violet-soft text-violet-strong",
  unknown: "border-line bg-surface text-ink-soft",
};

export function isRemoteScope(value: string): value is RemoteScopeFilterValue {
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

export function getRemoteScopeLabel(
  value: RemoteScope | null | undefined,
): string | null {
  if (!value) return null;
  return REMOTE_SCOPE_OPTIONS.find((option) => option.value === value)?.label ?? null;
}

export function getTechnologyLabel(slug: string): string {
  return getVocabularyTechnologyLabel(slug) ?? slug;
}
