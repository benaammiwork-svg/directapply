import type { JobListItem } from "@directapply/db/jobs";
import { describe, expect, it } from "vitest";

import {
  COMPANY_INDEX_CAP,
  buildCompanyIndex,
  shouldUseCompanyRoute,
} from "./company-index";

function job(slug: string, name: string): JobListItem {
  return {
    id: slug,
    title: "Engineer",
    companyId: slug,
    companyName: name,
    companySlug: slug,
    remoteScope: "worldwide",
    locationRaw: null,
    applyUrl: null,
    employmentType: null,
    seniority: null,
    technologies: [],
    countryCodes: [],
    postedAt: null,
    firstSeenAt: "2026-01-04T12:00:00.000Z",
    experienceMinYears: null,
    experienceMaxYears: null,
    descriptionText: null,
  };
}

describe("buildCompanyIndex", () => {
  it("deduplicates companies and counts visible jobs", () => {
    const index = buildCompanyIndex([
      job("acme", "Acme Cloud"),
      job("northwind", "Northwind Labs"),
      job("acme", "Acme Cloud"),
      job("acme", "Acme Cloud"),
    ]);

    expect(index).toEqual([
      { slug: "acme", name: "Acme Cloud", count: 3 },
      { slug: "northwind", name: "Northwind Labs", count: 1 },
    ]);
  });

  it("sorts ties by name and applies a payload cap", () => {
    const index = buildCompanyIndex(
      [job("zeta", "Zeta"), job("alpha", "Alpha"), job("beta", "Beta")],
      2,
    );
    expect(index.map((company) => company.slug)).toEqual(["alpha", "beta"]);
    expect(buildCompanyIndex([job("a", "A")], 0)).toEqual([]);
    expect(COMPANY_INDEX_CAP).toBe(200);
  });

  it("only switches to a company route above the cap", () => {
    expect(shouldUseCompanyRoute(3)).toBe(false);
    expect(shouldUseCompanyRoute(200)).toBe(false);
    expect(shouldUseCompanyRoute(201)).toBe(true);
    expect(shouldUseCompanyRoute(20, 10)).toBe(true);
  });
});
