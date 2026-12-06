import type { JobListItem } from "@directapply/db/jobs";
import { describe, expect, it } from "vitest";

import {
  dedupeVisibleLabels,
  getJobDescription,
  getJobLocationDisplay,
  getJobMetaLabels,
  getTechnologyFooter,
} from "./display";

const baseJob: JobListItem = {
  id: "job-1",
  title: "Frontend Developer",
  companyId: "company-1",
  companyName: "Lumen Labs",
  companySlug: "fixture-lumen-labs",
  remoteScope: "worldwide",
  locationRaw: null,
  applyUrl: "https://example.com/careers/frontend-developer",
  employmentType: "internship",
  seniority: "internship",
  technologies: [],
  countryCodes: [],
  firstSeenAt: "2026-01-04T12:00:00.000Z",
  experienceMinYears: null,
  experienceMaxYears: null,
  descriptionText: null,
};

describe("dedupeVisibleLabels", () => {
  it("keeps the first occurrence and drops blanks", () => {
    expect(
      dedupeVisibleLabels([
        { kind: "employment", label: " Internship " },
        { kind: "seniority", label: "internship" },
        { kind: "remote", label: null },
        { kind: "other", label: "   " },
      ]),
    ).toEqual([{ kind: "employment", label: "Internship" }]);
  });
});

describe("getJobMetaLabels", () => {
  it("shows one internship badge, using employment precedence", () => {
    expect(getJobMetaLabels(baseJob)).toEqual([
      { kind: "employment", label: "Internship" },
      { kind: "remote", label: "Worldwide" },
    ]);
  });

  it("keeps genuinely different labels", () => {
    expect(
      getJobMetaLabels({
        ...baseJob,
        employmentType: "freelance",
        seniority: "senior",
      }).map((label) => label.label),
    ).toEqual(["Freelance", "Senior", "Worldwide"]);
  });

  it("omits null and unknown values instead of placeholders", () => {
    expect(
      getJobMetaLabels({
        ...baseJob,
        employmentType: null,
        seniority: "unknown",
        remoteScope: "unknown",
      }),
    ).toEqual([]);
  });
});

describe("getJobLocationDisplay", () => {
  it("does not repeat a country that is already the location text", () => {
    expect(
      getJobLocationDisplay({
        ...baseJob,
        locationRaw: "France",
        countryCodes: ["FR"],
      }),
    ).toEqual({ location: "France", countries: [] });
  });

  it("deduplicates country codes and omits missing location", () => {
    const display = getJobLocationDisplay({
      ...baseJob,
      locationRaw: "   ",
      countryCodes: ["FR", "FR", "IE"],
    });
    expect(display.location).toBeNull();
    expect(display.countries.map((country) => country.code)).toEqual([
      "FR",
      "IE",
    ]);
  });
});

describe("getTechnologyFooter", () => {
  it("renders at most three quiet labels plus a count", () => {
    expect(
      getTechnologyFooter(["typescript", "react", "nodejs", "python", "aws"]),
    ).toEqual({
      labels: ["TypeScript", "React", "Node.js"],
      hiddenCount: 2,
    });
  });

  it("omits empty and duplicate technology labels", () => {
    expect(getTechnologyFooter(["react", "react", ""])).toEqual({
      labels: ["React"],
      hiddenCount: 0,
    });
    expect(getTechnologyFooter([])).toEqual({ labels: [], hiddenCount: 0 });
  });
});

describe("getJobDescription", () => {
  it("trims published descriptions and omits empty ones", () => {
    expect(getJobDescription({ ...baseJob, descriptionText: " Build. " })).toBe(
      "Build.",
    );
    expect(getJobDescription({ ...baseJob, descriptionText: "   " })).toBeNull();
    expect(getJobDescription(baseJob)).toBeNull();
  });
});
