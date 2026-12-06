import { describe, expect, it } from "vitest";

import {
  getLocationLabel,
  getMonogramInitials,
  getMonogramTone,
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

  it("returns one of the approved blue, mint, or violet treatments", () => {
    for (const company of ["Acme Cloud", "Northwind Labs", ""]) {
      const tone = getMonogramTone(company);
      expect(tone).toMatch(/bg-(brand-soft|mint-soft|violet-soft)/);
      expect(tone).not.toContain("amber");
    }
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
