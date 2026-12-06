import { describe, expect, it } from "vitest";

import { formatExperienceRange } from "./experience";

describe("formatExperienceRange", () => {
  it("formats only published bounds", () => {
    expect(formatExperienceRange(3, 5)).toBe("3 to 5 years");
    expect(formatExperienceRange(4, 4)).toBe("4 years");
    expect(formatExperienceRange(1, 1)).toBe("1 year");
    expect(formatExperienceRange(5, null)).toBe("5+ years");
    expect(formatExperienceRange(0, null)).toBe("0+ years");
  });

  it("omits the fact when the range is missing or impossible", () => {
    expect(formatExperienceRange(null, 7)).toBeNull();
    expect(formatExperienceRange(null, null)).toBeNull();
    expect(formatExperienceRange(8, 2)).toBeNull();
  });
});
