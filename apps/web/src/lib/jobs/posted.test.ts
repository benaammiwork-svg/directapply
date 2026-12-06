import { describe, expect, it } from "vitest";
import type { JobListItem } from "@directapply/db/jobs";

import {
  formatPosted,
  formatPostedAbsolute,
  withPostedDisplay,
} from "./posted";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const NOW = new Date("2026-11-16T14:20:00.000Z");

function at(offsetMs: number): Date {
  return new Date(NOW.getTime() - offsetMs);
}

describe("formatPosted", () => {
  it("omits null and invalid values", () => {
    expect(formatPosted(null, NOW)).toBeNull();
    expect(formatPosted(undefined, NOW)).toBeNull();
    expect(formatPosted("", NOW)).toBeNull();
    expect(formatPosted("not-a-date", NOW)).toBeNull();
    expect(formatPosted(new Date(Number.NaN), NOW)).toBeNull();
  });

  it("returns Just now under one minute", () => {
    expect(formatPosted(at(0), NOW)).toBe("Just now");
    expect(formatPosted(at(59_999), NOW)).toBe("Just now");
  });

  it("uses minutes with a singular form at exactly one minute", () => {
    expect(formatPosted(at(MINUTE), NOW)).toBe("1 minute ago");
    expect(formatPosted(at(2 * MINUTE), NOW)).toBe("2 minutes ago");
    expect(formatPosted(at(59 * MINUTE + 59_000), NOW)).toBe("59 minutes ago");
  });

  it("uses hours with a singular form at exactly one hour", () => {
    expect(formatPosted(at(HOUR), NOW)).toBe("1 hour ago");
    expect(formatPosted(at(3 * HOUR), NOW)).toBe("3 hours ago");
    expect(formatPosted(at(23 * HOUR + 59 * MINUTE), NOW)).toBe("23 hours ago");
  });

  it("uses days with a singular form at exactly one day", () => {
    expect(formatPosted(at(DAY), NOW)).toBe("1 day ago");
    expect(formatPosted(at(2 * DAY), NOW)).toBe("2 days ago");
    expect(formatPosted(at(6 * DAY + 23 * HOUR), NOW)).toBe("6 days ago");
  });

  it("uses weeks with a singular form at exactly one week", () => {
    expect(formatPosted(at(7 * DAY), NOW)).toBe("1 week ago");
    expect(formatPosted(at(14 * DAY), NOW)).toBe("2 weeks ago");
    expect(formatPosted(at(34 * DAY + 23 * HOUR), NOW)).toBe("4 weeks ago");
  });

  it("switches to the absolute date at the 35-day boundary", () => {
    expect(formatPosted(at(35 * DAY - 1), NOW)).toBe("4 weeks ago");
    expect(formatPosted(at(35 * DAY), NOW)).toBe("12 Oct 2026");
    expect(formatPosted(at(40 * DAY), NOW)).toBe("7 Oct 2026");
  });

  it("accepts timestamps as strings", () => {
    expect(formatPosted(at(3 * HOUR).toISOString(), NOW.toISOString())).toBe(
      "3 hours ago",
    );
  });

  it("treats up to five minutes in the future as Just now", () => {
    expect(formatPosted(new Date(NOW.getTime() + 5 * MINUTE), NOW)).toBe(
      "Just now",
    );
    expect(
      formatPosted(new Date(NOW.getTime() + 5 * MINUTE + 1), NOW),
    ).toBeNull();
    expect(formatPosted(new Date(NOW.getTime() + DAY), NOW)).toBeNull();
  });

  it("returns null when now is invalid", () => {
    expect(formatPosted(at(HOUR), new Date(Number.NaN))).toBeNull();
  });
});

describe("formatPostedAbsolute", () => {
  it("formats the UTC date and time with fixed English months", () => {
    expect(formatPostedAbsolute("2026-10-12T14:20:00.000Z")).toBe(
      "12 Oct 2026, 14:20 UTC",
    );
    expect(formatPostedAbsolute("2026-01-05T00:05:00.000Z")).toBe(
      "5 Jan 2026, 00:05 UTC",
    );
  });

  it("omits null and invalid values", () => {
    expect(formatPostedAbsolute(null)).toBeNull();
    expect(formatPostedAbsolute("not-a-date")).toBeNull();
  });
});

describe("withPostedDisplay", () => {
  const baseJob: JobListItem = {
    id: "00000000-0000-4000-8000-000000000001",
    title: "Software Engineer",
    companyId: "00000000-0000-4000-8000-000000000002",
    companyName: "Northwind Labs",
    companySlug: "fixture-northwind",
    remoteScope: "worldwide",
    locationRaw: null,
    applyUrl: null,
    employmentType: "full_time",
    seniority: "mid",
    technologies: [],
    countryCodes: [],
    postedAt: null,
    firstSeenAt: "2025-01-01T00:00:00.000Z",
    experienceMinYears: null,
    experienceMaxYears: null,
    descriptionText: null,
  };

  it("never falls back to first_seen_at when posted_at is null", () => {
    expect(withPostedDisplay(baseJob, NOW).posted).toBeNull();
  });

  it("derives both lines from posted_at", () => {
    expect(
      withPostedDisplay(
        {
          ...baseJob,
          postedAt: at(3 * HOUR).toISOString(),
          firstSeenAt: "2025-01-01T00:00:00.000Z",
        },
        NOW,
      ).posted,
    ).toEqual({
      relative: "3 hours ago",
      absolute: "16 Nov 2026, 11:20 UTC",
    });
  });
});
