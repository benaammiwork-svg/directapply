import { describe, expect, it } from "vitest";

import {
  EXPERIENCE_BANDS,
  formatExperienceRange,
  getExperienceBand,
  getExperienceBandLabel,
  isExperienceBand,
} from "./experience";

describe("getExperienceBand", () => {
  it("maps every boundary to the documented five bands", () => {
    expect(getExperienceBand(0)).toBe("under-2");
    expect(getExperienceBand(1)).toBe("under-2");
    expect(getExperienceBand(2)).toBe("2-5");
    expect(getExperienceBand(4)).toBe("2-5");
    expect(getExperienceBand(5)).toBe("5-8");
    expect(getExperienceBand(7)).toBe("5-8");
    expect(getExperienceBand(8)).toBe("8-plus");
    expect(getExperienceBand(40)).toBe("8-plus");
  });

  it("treats missing and impossible values as not published", () => {
    for (const value of [null, undefined, -1, 41, 2.5, Number.NaN]) {
      expect(getExperienceBand(value)).toBe("not-published");
    }
  });

  it("exposes five unique labels in order", () => {
    expect(EXPERIENCE_BANDS.map((band) => band.value)).toEqual([
      "under-2",
      "2-5",
      "5-8",
      "8-plus",
      "not-published",
    ]);
    expect(getExperienceBandLabel("8-plus")).toBe("8+ years");
    expect(isExperienceBand("2-5")).toBe(true);
    expect(isExperienceBand("6-9")).toBe(false);
  });
});

describe("formatExperienceRange", () => {
  it("formats only published bounds", () => {
    expect(formatExperienceRange(3, 5)).toBe("3 to 5 years");
    expect(formatExperienceRange(4, 4)).toBe("4 years");
    expect(formatExperienceRange(1, 1)).toBe("1 year");
    expect(formatExperienceRange(5, null)).toBe("5+ years");
    expect(formatExperienceRange(null, 7)).toBe("Up to 7 years");
    expect(formatExperienceRange(null, 1)).toBe("Up to 1 year");
    expect(formatExperienceRange(null, null)).toBeNull();
  });
});
