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
  getRemoteScopeLabel,
  getSeniorityTone,
  getTechnologyLabel,
  isCountryCode,
  isEmploymentFilterValue,
  isRemoteScope,
  isSeniorityFilterValue,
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
    expect(getEmploymentTypeLabel("freelance")).toBe("Freelance");
    expect(getEmploymentTypeLabel("unknown")).toBeNull();
    expect(getSeniorityLabel("internship")).toBe("Internship");
    expect(getSeniorityLabel("entry")).toBe("Entry level");
    expect(getSeniorityLabel("junior")).toBe("Junior");
    expect(getSeniorityLabel("mid")).toBe("Mid-level");
    expect(getSeniorityLabel("senior")).toBe("Senior");
    expect(getSeniorityLabel("lead")).toBe("Lead");
    expect(getSeniorityLabel("unknown")).toBeNull();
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
      "Freelance",
    ]);
    expect(REMOTE_SCOPE_OPTIONS.map((option) => option.label)).toEqual([
      "Worldwide",
      "Region-wide",
      "Country-wide",
      "Hybrid",
      "On-site",
    ]);
  });

  it("validates filter values and hides unknown scopes", () => {
    expect(isRemoteScope("worldwide")).toBe(true);
    expect(isRemoteScope("unknown")).toBe(false);
    expect(isRemoteScope("moon")).toBe(false);
    expect(isEmploymentFilterValue("full_time")).toBe(true);
    expect(isEmploymentFilterValue("unknown")).toBe(false);
    expect(isSeniorityFilterValue("senior")).toBe(true);
    expect(isSeniorityFilterValue("unknown")).toBe(false);
    expect(REMOTE_SCOPE_OPTIONS.map((option) => option.value)).not.toContain(
      "unknown",
    );
    expect(getRemoteScopeLabel("worldwide")).toBe("Worldwide");
    expect(getRemoteScopeLabel("unknown")).toBeNull();
    expect(getRemoteScopeLabel(null)).toBeNull();
  });

  it("displays known technology labels and falls back to the slug", () => {
    expect(getTechnologyLabel("typescript")).toBe("TypeScript");
    expect(getTechnologyLabel("nodejs")).toBe("Node.js");
    expect(getTechnologyLabel("not-in-vocabulary")).toBe("not-in-vocabulary");
  });
});

describe("input validation", () => {
  it("accepts only two-letter uppercase country codes", () => {
    expect(isCountryCode("FR")).toBe(true);
    expect(isCountryCode("fr")).toBe(false);
    expect(isCountryCode("FRA")).toBe(false);
  });
});
