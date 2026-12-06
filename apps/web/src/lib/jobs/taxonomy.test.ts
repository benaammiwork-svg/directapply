import { describe, expect, it } from "vitest";

import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  getCountryFlag,
  getCountryInfo,
  getCountryName,
  getEmploymentTypeLabel,
  getSeniorityLabel,
  getSeniorityTone,
  getTechnologyDotTone,
  getTechnologyLabel,
  isCountryCode,
  isEmploymentFilterValue,
  isRemoteScope,
  isSeniorityFilterValue,
  isTechnologySlug,
} from "./taxonomy";

describe("country display", () => {
  it("uses known country names and falls back to the code", () => {
    expect(getCountryName("FR")).toBe("France");
    expect(getCountryName("GB")).toBe("United Kingdom");
    expect(getCountryName("ZZ")).toBe("ZZ");
    expect(getCountryInfo("fr")).toEqual({
      code: "FR",
      name: "France",
      flag: "\u{1F1EB}\u{1F1F7}",
    });
  });

  it("returns no flag for a malformed or unknown code", () => {
    expect(getCountryFlag("FRA")).toBe("");
    expect(getCountryFlag("1A")).toBe("");
    expect(getCountryInfo("XK").flag).toBe("");
  });
});

describe("attribute labels", () => {
  it("labels every published employment and seniority value", () => {
    expect(getEmploymentTypeLabel("full_time")).toBe("Full-time");
    expect(getEmploymentTypeLabel("part_time")).toBe("Part-time");
    expect(getEmploymentTypeLabel("internship")).toBe("Internship");
    expect(getEmploymentTypeLabel("unknown")).toBe("Not specified");
    expect(getSeniorityLabel("internship")).toBe("Internship");
    expect(getSeniorityLabel("entry")).toBe("Entry level");
    expect(getSeniorityLabel("junior")).toBe("Junior");
    expect(getSeniorityLabel("mid")).toBe("Mid-level");
    expect(getSeniorityLabel("senior")).toBe("Senior");
    expect(getSeniorityLabel("lead")).toBe("Lead");
    expect(getSeniorityLabel("unknown")).toBe("Not specified");
  });

  it("returns no label for missing values", () => {
    expect(getEmploymentTypeLabel(null)).toBeNull();
    expect(getSeniorityLabel(undefined)).toBeNull();
  });

  it("returns null for unexpected stored values instead of inventing a label", () => {
    expect(getEmploymentTypeLabel("unexpected" as never)).toBeNull();
    expect(getSeniorityLabel("principal" as never)).toBeNull();
  });

  it("uses the same seniority tone for every value and never amber", () => {
    for (const option of SENIORITY_FILTER_OPTIONS) {
      expect(getSeniorityTone(option.value)).toContain("border-");
      expect(getSeniorityTone(option.value)).not.toContain("amber");
    }
  });

  it("exposes the approved filter options in order", () => {
    expect(SENIORITY_FILTER_OPTIONS.map((option) => option.label)).toEqual([
      "Internship",
      "Entry level",
      "Junior",
      "Mid-level",
      "Senior",
      "Lead",
    ]);
    expect(EMPLOYMENT_FILTER_OPTIONS.map((option) => option.label)).toEqual([
      "Full-time",
      "Part-time",
      "Internship",
    ]);
  });

  it("validates filter values, including the published unknown sentinel", () => {
    expect(isRemoteScope("worldwide")).toBe(true);
    expect(isRemoteScope("moon")).toBe(false);
    expect(isEmploymentFilterValue("full_time")).toBe(true);
    expect(isEmploymentFilterValue("unknown")).toBe(false);
    expect(isSeniorityFilterValue("senior")).toBe(true);
    expect(isSeniorityFilterValue("unknown")).toBe(false);
    expect(REMOTE_SCOPE_OPTIONS).toContainEqual({
      value: "unknown",
      label: "Not specified",
    });
  });

  it("displays known technology labels and falls back to the slug", () => {
    expect(getTechnologyLabel("typescript")).toBe("TypeScript");
    expect(getTechnologyLabel("node")).toBe("Node.js");
    expect(getTechnologyLabel("elixir")).toBe("elixir");
  });

  it("assigns a stable technology dot from the neutral palette", () => {
    const tones = new Set(
      ["typescript", "react", "aws", "python", "elixir"].map(
        getTechnologyDotTone,
      ),
    );
    expect(getTechnologyDotTone("typescript")).toBe(
      getTechnologyDotTone("typescript"),
    );
    expect([...tones].every((tone) => ["bg-brand", "bg-mint-strong", "bg-violet"].includes(tone))).toBe(true);
  });
});

describe("input validation", () => {
  it("accepts only the documented technology slug shape", () => {
    expect(isTechnologySlug("typescript")).toBe(true);
    expect(isTechnologySlug("c++")).toBe(true);
    expect(isTechnologySlug("a")).toBe(true);
    expect(isTechnologySlug("a".repeat(40))).toBe(true);
    expect(isTechnologySlug("a".repeat(41))).toBe(false);
    expect(isTechnologySlug("Typescript")).toBe(false);
    expect(isTechnologySlug("bad slug")).toBe(false);
    expect(isTechnologySlug("-leading")).toBe(false);
  });

  it("accepts only two-letter uppercase country codes", () => {
    expect(isCountryCode("FR")).toBe(true);
    expect(isCountryCode("fr")).toBe(false);
    expect(isCountryCode("FRA")).toBe(false);
  });
});
