import { z } from "zod";

import {
  type AtsAdapter,
  type AtsNormalizedJob,
  type AtsNormalizedResult,
  type AtsRejectedJob,
  type AtsRemoteScope,
  type AtsEmploymentType,
} from "./index.ts";

/**
 * Lever Postings API mapping.
 *
 * Documented field names ("Get a list of job postings", README of
 * https://github.com/lever/postings-api, read 2026-12-07): id, text,
 * categories.location, categories.commitment, workplaceType, applyUrl,
 * country, hostedUrl, descriptionPlain. Nothing else is read.
 *
 * descriptionPlain is the documented "Combined job description opening and
 * body (as plaintext)". Only plain text is stored, capped at
 * DESCRIPTION_MAX_CHARS and cut at a word boundary; the HTML variants are
 * never read.
 *
 * The live list also carries createdAt, which the list documentation does not
 * define; it is not a documented publish date, so postedAt is always null.
 */

/** Stored plain-text description cap. The page builds its own 240-char excerpt. */
export const DESCRIPTION_MAX_CHARS = 4000;

/**
 * Collapses whitespace, trims, and cuts the plain-text description at the last
 * word boundary inside the cap. Returns null when the source published nothing.
 */
export function toDescriptionExcerpt(
  value: string | null | undefined,
): string | null {
  const normalized = (value ?? "").replace(/\s+/g, " ").trim();

  if (normalized.length === 0) {
    return null;
  }
  if (normalized.length <= DESCRIPTION_MAX_CHARS) {
    return normalized;
  }

  const capped = normalized.slice(0, DESCRIPTION_MAX_CHARS);
  const boundary = capped.lastIndexOf(" ");

  return (boundary > 0 ? capped.slice(0, boundary) : capped).trimEnd();
}

const postingSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1),
  // "A URL which points to Lever's hosted application form". Stored exactly;
  // a non-https value is rejected instead of being repaired.
  applyUrl: z.url({ protocol: /^https$/ }).trim(),
  // "May be one of unspecified, on-site, remote, or hybrid."
  workplaceType: z.string().nullish(),
  categories: z
    .object({
      location: z.string().nullish(),
      commitment: z.string().nullish(),
    })
    .nullish(),
  country: z.string().nullish(),
  // "Combined job description opening and body (as plaintext)."
  descriptionPlain: z.string().nullish(),
});

type Posting = z.infer<typeof postingSchema>;

/**
 * Narrows the reported workplace type to the stored vocabulary. A remote
 * posting does not state its geographic scope, so it stays "unknown" and is
 * never widened to worldwide. Unknown wording also stays "unknown".
 */
export function mapRemoteScope(
  workplaceType: string | null | undefined,
): AtsRemoteScope {
  switch (workplaceType?.trim().toLowerCase()) {
    case "hybrid":
      return "hybrid";
    case "onsite":
    case "on-site":
      return "onsite";
    default:
      return "unknown";
  }
}

/**
 * Maps the published commitment tag. Lever documents the tag as free text
 * (e.g. Full-time, Part-time, Internship); absent or unrecognised wording
 * stays null so the caller stores "not published".
 */
export function mapEmploymentType(
  commitment: string | null | undefined,
): AtsEmploymentType | null {
  switch (commitment?.trim().toLowerCase()) {
    case "full-time":
    case "full time":
    case "fulltime":
      return "full_time";
    case "part-time":
    case "part time":
    case "parttime":
      return "part_time";
    case "internship":
    case "intern":
      return "internship";
    case "freelance":
    case "contractor":
      return "freelance";
    default:
      return null;
  }
}

function toNormalized(posting: Posting): AtsNormalizedJob {
  return {
    externalId: posting.id,
    title: posting.text,
    applyUrl: posting.applyUrl,
    locationRaw: posting.categories?.location?.trim() || null,
    remoteScope: mapRemoteScope(posting.workplaceType),
    employmentType: mapEmploymentType(posting.categories?.commitment) ?? "unknown",
    postedAt: null,
    description: toDescriptionExcerpt(posting.descriptionPlain),
  };
}

function describeIssue(path: readonly PropertyKey[], message: string): string {
  const where = path.map((key) => String(key)).join(".");
  return where ? `${where}: ${message}` : message;
}

/**
 * Validates and maps a whole Lever list response. A malformed payload throws;
 * individual postings that fail validation are returned in rejected so the
 * caller can abandon the sync without writing anything.
 */
export function normalizeLeverList(payload: unknown): AtsNormalizedResult {
  const list = z.array(z.unknown()).safeParse(payload);

  if (!list.success) {
    throw new Error("Lever list response is not a JSON array.");
  }

  const jobs: AtsNormalizedJob[] = [];
  const rejected: AtsRejectedJob[] = [];
  const seen = new Set<string>();

  list.data.forEach((entry, index) => {
    const parsed = postingSchema.safeParse(entry);

    if (!parsed.success) {
      const rawId =
        entry !== null && typeof entry === "object" && "id" in entry
          ? (entry as { id?: unknown }).id
          : undefined;
      rejected.push({
        externalId: typeof rawId === "string" ? rawId : null,
        index,
        issues: parsed.error.issues.map((issue) =>
          describeIssue(issue.path, issue.message),
        ),
      });
      return;
    }

    if (seen.has(parsed.data.id)) {
      rejected.push({
        externalId: parsed.data.id,
        index,
        issues: ["id: duplicate posting id in the same response"],
      });
      return;
    }

    seen.add(parsed.data.id);
    jobs.push(toNormalized(parsed.data));
  });

  return { jobs, rejected };
}

export const leverAdapter: AtsAdapter = {
  id: "lever",
  detect(context) {
    try {
      const { hostname } = new URL(context.url);
      return (
        hostname === "jobs.lever.co" ||
        hostname === "api.lever.co" ||
        hostname.endsWith(".lever.co")
      );
    } catch {
      return false;
    }
  },
  buildListRequest(context) {
    return {
      url: `https://api.lever.co/v0/postings/${encodeURIComponent(context.url)}?mode=json`,
      method: "GET",
      headers: { accept: "application/json" },
    };
  },
  parseList(payload) {
    return { jobs: normalizeLeverList(payload).jobs };
  },
  capabilities: { detail: false, pagination: "none" },
  normalizeList: normalizeLeverList,
};
