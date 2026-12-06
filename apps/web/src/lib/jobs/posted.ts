import type { JobListItem } from "@directapply/db/jobs";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const FUTURE_GRACE_MS = 5 * MINUTE_MS;
const WEEKS_LIMIT_MS = 35 * DAY_MS;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export type PostedDateInput = string | Date | null | undefined;

export type PostedDisplay = {
  relative: string;
  absolute: string;
};

export type JobWithPosted = JobListItem & {
  posted: PostedDisplay | null;
};

function toTimestamp(value: PostedDateInput): number | null {
  if (value instanceof Date) {
    const timestamp = value.getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  }
  if (typeof value !== "string" || value.trim() === "") return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function formatUtcDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function relativeText(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/**
 * Formats the employer posted date as relative text. Null or invalid input
 * returns null so the UI can omit it; first_seen_at is never a fallback.
 */
export function formatPosted(
  postedAt: PostedDateInput,
  now: PostedDateInput,
): string | null {
  const postedTimestamp = toTimestamp(postedAt);
  const nowTimestamp = toTimestamp(now);
  if (postedTimestamp === null || nowTimestamp === null) return null;

  const elapsed = nowTimestamp - postedTimestamp;

  if (elapsed < 0) {
    return -elapsed <= FUTURE_GRACE_MS ? "Just now" : null;
  }
  if (elapsed < MINUTE_MS) return "Just now";
  if (elapsed < HOUR_MS) {
    return relativeText(Math.floor(elapsed / MINUTE_MS), "minute");
  }
  if (elapsed < DAY_MS) {
    return relativeText(Math.floor(elapsed / HOUR_MS), "hour");
  }
  if (elapsed < WEEK_MS) {
    return relativeText(Math.floor(elapsed / DAY_MS), "day");
  }
  if (elapsed < WEEKS_LIMIT_MS) {
    return relativeText(Math.floor(elapsed / WEEK_MS), "week");
  }

  return formatUtcDate(postedTimestamp);
}

/** Formats the absolute posted date and time in UTC with fixed English months. */
export function formatPostedAbsolute(postedAt: PostedDateInput): string | null {
  const timestamp = toTimestamp(postedAt);
  if (timestamp === null) return null;

  const date = new Date(timestamp);
  return `${formatUtcDate(timestamp)}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

/**
 * Adds server-computed posted display text to a job. Only posted_at is read;
 * first_seen_at can never become the posted label.
 */
export function withPostedDisplay<T extends JobListItem>(
  job: T,
  now: Date,
): T & { posted: PostedDisplay | null } {
  const relative = formatPosted(job.postedAt, now);
  const absolute = formatPostedAbsolute(job.postedAt);
  return {
    ...job,
    posted: relative && absolute ? { relative, absolute } : null,
  };
}

export function addPostedDisplay(
  jobs: readonly JobListItem[],
  now: Date,
): JobWithPosted[] {
  return jobs.map((job) => withPostedDisplay(job, now));
}
