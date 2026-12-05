import { describe, expect, it } from "vitest";

import {
  POSTED_DATE_FALLBACK,
  getLocationLabel,
  getMonogramInitials,
  getMonogramTone,
  getPostedDateLabel,
} from "./job-view";

describe("getMonogramInitials", () => {
  it("uses the first letters of the first two words", () => {
    expect(getMonogramInitials("Northwind Labs")).toBe("NL");
    expect(getMonogramInitials("Acme Cloud")).toBe("AC");
  });

  it("uses the first two letters for a single-word company", () => {
    expect(getMonogramInitials("DirectApply")).toBe("DI");
  });

  it("handles extra whitespace and an empty name", () => {
    expect(getMonogramInitials("  Hidden   Corp  ")).toBe("HC");
    expect(getMonogramInitials("   ")).toBe("?");
  });
});

describe("getMonogramTone", () => {
  it("is deterministic for the same company", () => {
    expect(getMonogramTone("Acme Cloud")).toBe(getMonogramTone("Acme Cloud"));
  });

  it("returns one of the existing palette treatments", () => {
    expect(getMonogramTone("Acme Cloud")).toMatch(/bg-/);
    expect(getMonogramTone("")).toMatch(/bg-/);
  });
});

describe("getLocationLabel", () => {
  it("trims a present location", () => {
    expect(getLocationLabel("  Ireland ")).toBe("Ireland");
  });

  it("returns null when no location was published", () => {
    expect(getLocationLabel(null)).toBeNull();
    expect(getLocationLabel("   ")).toBeNull();
  });
});

describe("getPostedDateLabel", () => {
  it("falls back when posted_at is missing", () => {
    expect(getPostedDateLabel(null)).toBe(POSTED_DATE_FALLBACK);
    expect(getPostedDateLabel(undefined)).toBe(POSTED_DATE_FALLBACK);
    expect(getPostedDateLabel("")).toBe(POSTED_DATE_FALLBACK);
  });

  it("falls back for an invalid date", () => {
    expect(getPostedDateLabel("not-a-date")).toBe(POSTED_DATE_FALLBACK);
  });

  it("formats a real date without a relative label", () => {
    expect(getPostedDateLabel("2026-05-01T00:00:00.000Z")).toBe("May 1, 2026");
  });
});