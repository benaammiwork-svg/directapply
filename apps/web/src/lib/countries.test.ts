import { describe, expect, it } from "vitest";

import {
  ALL_COUNTRY_CODES,
  COUNTRIES,
  getCountryFlag,
  getCountryInfo,
  getCountryName,
  isCountryCode,
  suggestCountries,
} from "./countries";

describe("country data", () => {
  it("contains the complete ISO 3166-1 alpha-2 list once", () => {
    expect(COUNTRIES).toHaveLength(249);
    expect(new Set(COUNTRIES.map((country) => country.code)).size).toBe(249);
    expect(new Set(COUNTRIES.map((country) => country.name)).size).toBe(249);
    expect(ALL_COUNTRY_CODES).toHaveLength(249);
  });

  it("includes common countries and omits non-ISO Kosovo", () => {
    expect(COUNTRIES).toContainEqual({ code: "FR", name: "France" });
    expect(COUNTRIES).toContainEqual({ code: "GB", name: "United Kingdom" });
    expect(COUNTRIES).toContainEqual({ code: "TW", name: "Taiwan" });
    expect(ALL_COUNTRY_CODES).not.toContain("XK");
  });

  it("formats names, codes, and flags for known and unknown input", () => {
    expect(getCountryName("fr")).toBe("France");
    expect(getCountryName("ZZ")).toBe("ZZ");
    expect(getCountryFlag("FR")).toBe("\u{1F1EB}\u{1F1F7}");
    expect(getCountryInfo("zz")).toEqual({ code: "ZZ", name: "ZZ", flag: "" });
    expect(isCountryCode("FR")).toBe(true);
    expect(isCountryCode("fr")).toBe(false);
  });
});

describe("suggestCountries", () => {
  it("returns the first 50 alphabetic countries for an empty query", () => {
    const suggestions = suggestCountries("");

    expect(suggestions).toHaveLength(50);
    expect(suggestions[0]?.code).toBe("AF");
    expect(suggestions.every((country) => country.count === 0)).toBe(true);
  });

  it("ranks exact codes, name prefixes, word starts, code prefixes, then substrings", () => {
    expect(suggestCountries("de")[0]?.code).toBe("DE");
    expect(suggestCountries("united").map((country) => country.code)).toEqual([
      "AE",
      "GB",
      "US",
    ]);
    expect(suggestCountries("kingdom")[0]?.code).toBe("GB");
    expect(suggestCountries("cote")[0]?.code).toBe("CI");
    expect(suggestCountries("curacao")[0]?.code).toBe("CW");
  });

  it("folds accents and apostrophes", () => {
    expect(suggestCountries("côte d'ivoire")[0]?.code).toBe("CI");
    expect(suggestCountries("turkiye")[0]?.code).toBe("TR");
  });

  it("keeps zero counts and joins supplied counts by code", () => {
    const counts = new Map([
      ["FR", 0],
      ["DE", 4],
    ]);

    expect(suggestCountries("france", counts)[0]).toEqual({
      code: "FR",
      name: "France",
      count: 0,
    });
    expect(suggestCountries("germany", counts)[0]?.count).toBe(4);
  });

  it("caps results at 50 and respects a smaller limit", () => {
    expect(suggestCountries("", undefined, 3)).toHaveLength(3);
    expect(suggestCountries("", undefined, 500)).toHaveLength(50);
  });

  it("returns no rows for an unmatched query", () => {
    expect(suggestCountries("zzzz")).toEqual([]);
  });
});
