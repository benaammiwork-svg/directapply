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

function getTechnologyLabels(technologies: readonly string[]): string[] {
  return dedupeVisibleLabels(
    technologies.map((slug) => ({ kind: slug, label: getTechnologyLabel(slug) })),
  ).map((label) => label.label);
}

export function getTechnologyFooter(
  technologies: readonly string[],
  limit = 3,
): { labels: string[]; hiddenCount: number } {
  const labels = getTechnologyLabels(technologies);

  return {
    labels: labels.slice(0, limit),
    hiddenCount: Math.max(0, labels.length - limit),
  };
}

/**
 * Formats the compact middle-dot line used by rows and details. Rows pass a
 * limit so the overflow becomes an explicit count; details omit the limit.
 */
export function formatTechnologyLine(
  technologies: readonly string[],
  limit?: number,
): string | null {
  const labels = getTechnologyLabels(technologies);
  if (labels.length === 0) return null;

  const shown =
    typeof limit === "number" ? labels.slice(0, Math.max(0, limit)) : labels;
  if (shown.length === 0) return null;

  const hiddenCount = labels.length - shown.length;
  return `${shown.join(" · ")}${hiddenCount > 0 ? ` +${hiddenCount}` : ""}`;
}

export type JobCardModel = {
  companyName: string;
  title: string;
  badges: JobMetaLabel[];
  technologyLine: string | null;
};

/** The fixed four-slot card model used by every row. */
export function getJobCardModel(job: JobListItem): JobCardModel {
  return {
    companyName: job.companyName,
    title: job.title,
    badges: getJobMetaLabels(job),
    technologyLine: formatTechnologyLine(job.technologies, 3),
  };
}

export function getJobDescription(job: JobListItem): string | null {
  return job.descriptionText?.trim() || null;
}

/** Rejects non-http(s) and malformed apply links at the render boundary. */
export function getSafeApplyHref(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}
