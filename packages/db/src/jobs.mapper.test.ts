import { describe, expect, it } from "vitest";

import {
  getRemoteScopeLabel,
  getSafeApplyUrl,
  mapOpenJob,
  REMOTE_SCOPE_LABELS,
  type CompanyRow,
  type JobListRow,
} from "./jobs.mapper";

const baseRow: JobListRow = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Software Engineer",
  company_id: "00000000-0000-4000-8000-000000000002",
  apply_url: "https://example.com/careers/software-engineer",
  location_raw: "Remote (Worldwide)",
  remote_scope: "worldwide",
  first_seen_at: "2026-01-04T12:00:00.000Z",
  employment_type: "full_time",
  seniority: "mid",
  technologies: ["typescript", "react"],
  country_codes: ["FR"],
};

const company: CompanyRow = {
  id: baseRow.company_id,
  name: "Northwind Labs",
  slug: "fixture-northwind",
};

const otherCompany: CompanyRow = {
  id: "00000000-0000-4000-8000-000000000003",
  name: "Acme Cloud",
  slug: "fixture-acme-cloud",
};

describe("mapOpenJob", () => {
  it("maps a database row to the jobs page view model", () => {
    expect(mapOpenJob(baseRow, company)).toEqual({
      id: baseRow.id,
      title: "Software Engineer",
      companyId: baseRow.company_id,
      companyName: "Northwind Labs",
      companySlug: "fixture-northwind",
      remoteScope: "worldwide",
      remoteScopeLabel: "Worldwide",
      locationRaw: "Remote (Worldwide)",
      applyUrl: "https://example.com/careers/software-engineer",
      employmentType: "full_time",
      seniority: "mid",
      technologies: ["typescript", "react"],
      countryCodes: ["FR"],
    });
  });

  it("keeps unpublished attributes null and empty arrays empty", () => {
    expect(
      mapOpenJob(
        {
          ...baseRow,
          employment_type: null,
          seniority: null,
          technologies: [],
          country_codes: [],
        },
        company,
      ),
    ).toMatchObject({
      employmentType: null,
      seniority: null,
      technologies: [],
      countryCodes: [],
    });
  });

  it("keeps published unknown values instead of converting them to null", () => {
    expect(
      mapOpenJob(
        {
          ...baseRow,
          employment_type: "unknown",
          seniority: "unknown",
        },
        company,
      ),
    ).toMatchObject({
      employmentType: "unknown",
      seniority: "unknown",
    });
  });

  it("ignores an unexpected stored type", () => {
    expect(
      mapOpenJob(
        { ...baseRow, employment_type: "unexpected", seniority: "bogus" },
        company,
      ),
    ).toMatchObject({
      employmentType: null,
      seniority: null,
    });
  });

  it("normalizes missing locations and unknown scopes", () => {
    expect(
      mapOpenJob(
        { ...baseRow, location_raw: "   ", remote_scope: "moon" },
        otherCompany,
      ),
    ).toMatchObject({
      locationRaw: null,
      remoteScope: "unknown",
      remoteScopeLabel: "Not specified",
    });
  });

  it("maps every supported remote scope to a label", () => {
    for (const [scope, label] of Object.entries(REMOTE_SCOPE_LABELS)) {
      expect(getRemoteScopeLabel(scope)).toBe(label);
    }
    expect(getRemoteScopeLabel("unexpected")).toBe("Not specified");
  });
});

describe("getSafeApplyUrl", () => {
  it("accepts absolute http and https links", () => {
    expect(getSafeApplyUrl("https://example.com/careers/1")).toBe(
      "https://example.com/careers/1",
    );
    expect(getSafeApplyUrl(" http://example.com/careers/1 ")).toBe(
      "http://example.com/careers/1",
    );
  });

  it("rejects relative links and non-http(s) schemes", () => {
    for (const value of [
      "/careers/1",
      "javascript:alert(1)",
      "mailto:jobs@example.com",
      "ftp://example.com/careers/1",
      "not a url",
    ]) {
      expect(getSafeApplyUrl(value)).toBeNull();
    }
  });

  it("does not expose an unsafe apply URL in the view model", () => {
    expect(
      mapOpenJob({ ...baseRow, apply_url: "javascript:alert(1)" }, company)
        .applyUrl,
    ).toBeNull();
  });
});