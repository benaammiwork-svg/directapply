import { describe, expect, it } from "vitest";

import {
  buildCompanyOptions,
  buildCountryOptions,
  buildRoleOptions,
  buildTechnologyOptions,
  foldText,
  matchesRoleTitle,
  matchesWordStart,
  roleCountMap,
} from "./typeahead";

describe("matching", () => {
  it("folds accents, punctuation, and case", () => {
    expect(foldText("  Côte d’Ivoire  ")).toBe("cote d ivoire");
    expect(foldText("Node.js")).toBe("node.js");
    expect(foldText("C++")).toBe("c++");
  });

  it("matches every query token at a word start", () => {
    expect(matchesWordStart("Software Engineer", "soft eng")).toBe(true);
    expect(matchesWordStart("Software Engineer", "ware")).toBe(false);
    expect(matchesRoleTitle("Data Engineer", "engineer")).toBe(true);
  });
});

describe("buildCountryOptions", () => {
  it("lists countries with jobs first, then alphabetically", () => {
    const options = buildCountryOptions("", { FR: 3, DE: 2, IE: 1 });
    expect(options[0]?.value).toBe("FR");
    expect(options[1]?.value).toBe("DE");
    expect(options.find((option) => option.value === "IE")?.count).toBe(1);
  });

  it("ranks an exact country code first and supports names and accents", () => {
    expect(buildCountryOptions("fr")[0]).toMatchObject({
      value: "FR",
      label: "France",
    });
    expect(buildCountryOptions("cote")[0]?.value).toBe("CI");
    expect(buildCountryOptions("zzzz")).toEqual([]);
  });

  it("caps suggestions at the expanded list size", () => {
    expect(buildCountryOptions("").length).toBeLessThanOrEqual(25);
    expect(buildCountryOptions("a").length).toBeLessThanOrEqual(25);
  });
});

describe("buildRoleOptions", () => {
  it("merges published role counts with the static list without duplicates", () => {
    const counts = roleCountMap([
      { title: "Staff Platform Engineer", count: 2 },
      { title: "Software Engineer", count: 4 },
    ]);
    const options = buildRoleOptions("", counts);
    const software = options.filter((option) => option.value === "Software Engineer");
    expect(software).toHaveLength(1);
    expect(software[0]?.count).toBe(4);
    expect(options[0]).toMatchObject({
      value: "Software Engineer",
      count: 4,
    });
  });

  it("ranks exact and prefix matches before word-start matches", () => {
    const options = buildRoleOptions("platform", roleCountMap([]));
    expect(options[0]?.value).toBe("Platform Engineer");
    expect(options.some((option) => option.value === "Site Reliability Engineer")).toBe(
      false,
    );
  });
});

describe("buildTechnologyOptions", () => {
  it("starts with the controlled featured vocabulary", () => {
    const options = buildTechnologyOptions("", { react: 2 });
    expect(options[0]?.group).toBe("Featured");
    expect(options.some((option) => option.value === "react")).toBe(true);
    expect(options.some((option) => option.value === "react-native")).toBe(true);
  });

  it("matches labels, slugs, and aliases", () => {
    expect(buildTechnologyOptions("k8s")[0]?.value).toBe("kubernetes");
    expect(buildTechnologyOptions("node")[0]?.value).toBe("nodejs");
    expect(buildTechnologyOptions("reactjs")[0]?.value).toBe("react");
    expect(buildTechnologyOptions("not-a-technology")).toEqual([]);
  });

  it("counts only active technologies and keeps the group label", () => {
    const options = buildTechnologyOptions("react", { react: 2 });
    expect(options[0]).toMatchObject({
      value: "react",
      count: 2,
      group: "Frontend",
    });
    expect(options.find((option) => option.value === "react-native")?.count).toBe(0);
  });
});

describe("buildCompanyOptions", () => {
  const companies = [
    { slug: "fixture-northwind", name: "Northwind Labs", count: 3 },
    { slug: "acme-cloud", name: "Acme Cloud", count: 1 },
  ];

  it("returns visible companies with counts", () => {
    expect(buildCompanyOptions("", companies)).toEqual([
      { value: "fixture-northwind", label: "Northwind Labs", count: 3 },
      { value: "acme-cloud", label: "Acme Cloud", count: 1 },
    ]);
  });

  it("finds a company by name or fallback slug", () => {
    expect(buildCompanyOptions("north", companies)[0]?.value).toBe(
      "fixture-northwind",
    );
    expect(buildCompanyOptions("acme", companies)[0]?.value).toBe("acme-cloud");
    expect(buildCompanyOptions("missing", companies)).toEqual([]);
  });
});
