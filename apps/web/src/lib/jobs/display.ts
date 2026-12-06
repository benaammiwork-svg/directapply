import type { JobListItem } from "@directapply/db/jobs";

import { getCountryInfo } from "../countries";
import {
  getEmploymentTypeLabel,
  getRemoteScopeLabel,
  getSeniorityLabel,
  getTechnologyLabel,
} from "./taxonomy";

export type VisibleLabel<T extends string> = {
  kind: T;
  label: string;
};

type LabelCandidate<T extends string> = {
  kind: T;
  label: string | null | undefined;
};

function labelKey(label: string): string {
  return label.trim().replace(/\s+/g, " ").toLocaleLowerCase("en");
}

/**
 * Keeps the first occurrence of each visible label. Callers provide the
 * precedence order; this is the single rule used by both rows and details.
 */
export function dedupeVisibleLabels<T extends string>(
  candidates: readonly LabelCandidate<T>[],
): VisibleLabel<T>[] {
  const seen = new Set<string>();
  const labels: VisibleLabel<T>[] = [];

  for (const candidate of candidates) {
    const label = candidate.label?.trim().replace(/\s+/g, " ") ?? "";
    if (!label) continue;

    const key = labelKey(label);
    if (seen.has(key)) continue;

    seen.add(key);
    labels.push({ kind: candidate.kind, label });
  }

  return labels;
}

export type JobMetaLabel = VisibleLabel<"employment" | "seniority" | "remote">;

/**
 * Employment comes first so an internship title wins over an internship
 * seniority value; the duplicate seniority label is dropped.
 */
export function getJobMetaLabels(job: JobListItem): JobMetaLabel[] {
  return dedupeVisibleLabels([
    { kind: "employment", label: getEmploymentTypeLabel(job.employmentType) },
    { kind: "seniority", label: getSeniorityLabel(job.seniority) },
    { kind: "remote", label: getRemoteScopeLabel(job.remoteScope) },
  ]);
}

export function getJobLocationDisplay(job: JobListItem): {
  location: string | null;
  countries: { code: string; name: string; flag: string }[];
} {
  const location = job.locationRaw?.trim() || null;
  const labels = dedupeVisibleLabels([
    { kind: "location", label: location },
    ...job.countryCodes.map((code) => ({
      kind: code,
      label: getCountryInfo(code).name,
    })),
  ]);

  return {
    location: labels.find((label) => label.kind === "location")?.label ?? null,
    countries: labels
      .filter((label) => label.kind !== "location")
      .map((label) => getCountryInfo(label.kind)),
  };
}

export function getTechnologyFooter(
  technologies: readonly string[],
  limit = 3,
): { labels: string[]; hiddenCount: number } {
  const labels = dedupeVisibleLabels(
    technologies.map((slug) => ({ kind: slug, label: getTechnologyLabel(slug) })),
  ).map((label) => label.label);

  return {
    labels: labels.slice(0, limit),
    hiddenCount: Math.max(0, labels.length - limit),
  };
}

export function getJobDescription(job: JobListItem): string | null {
  return job.descriptionText?.trim() || null;
}
