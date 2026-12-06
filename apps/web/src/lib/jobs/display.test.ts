import type { JobListItem } from "@directapply/db/jobs";
import { describe, expect, it } from "vitest";

import {
  dedupeVisibleLabels,
  formatTechnologyLine,
  getJobCardModel,
  getJobDescription,
  getJobLocationDisplay,
  getJobMetaLabels,
  getSafeApplyHref,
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
  postedAt: null,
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

describe("getTechnologyFooter and formatTechnologyLine", () => {
  it("formats three names with middle dots", () => {
    expect(formatTechnologyLine(["typescript", "react", "nodejs"], 3)).toBe(
      "TypeScript · React · Node.js",
    );
  });

  it("adds +N after more than three names", () => {
    expect(
      formatTechnologyLine(["typescript", "react", "nodejs", "python", "aws"]),
    ).toBe("TypeScript · React · Node.js · Python · AWS");
    expect(
      formatTechnologyLine(
        ["typescript", "react", "nodejs", "python", "aws"],
        3,
      ),
    ).toBe("TypeScript · React · Node.js +2");
  });

  it("handles a single name and an empty list", () => {
    expect(formatTechnologyLine(["react"], 3)).toBe("React");
    expect(formatTechnologyLine([], 3)).toBeNull();
  });
});

describe("getJobCardModel", () => {
  it("returns all four slots in order", () => {
    expect(
      getJobCardModel({
        ...baseJob,
        employmentType: "full_time",
        seniority: "mid",
        remoteScope: "worldwide",
        technologies: ["typescript", "react", "nodejs", "python"],
      }),
    ).toEqual({
      companyName: "Lumen Labs",
      title: "Frontend Developer",
      badges: [
        { kind: "employment", label: "Full-time" },
        { kind: "seniority", label: "Mid-level" },
        { kind: "remote", label: "Worldwide" },
      ],
      technologyLine: "TypeScript · React · Node.js +1",
    });
  });

  it("removes the employment slot when it is unpublished", () => {
    expect(
      getJobCardModel({ ...baseJob, employmentType: null }).badges,
    ).toEqual([
      { kind: "seniority", label: "Internship" },
      { kind: "remote", label: "Worldwide" },
    ]);
  });

  it("removes the seniority slot when it is unpublished", () => {
    expect(
      getJobCardModel({ ...baseJob, seniority: null }).badges,
    ).toEqual([
      { kind: "employment", label: "Internship" },
      { kind: "remote", label: "Worldwide" },
    ]);
  });

  it("suppresses a duplicate employment and seniority label", () => {
    expect(getJobCardModel(baseJob).badges).toEqual([
      { kind: "employment", label: "Internship" },
      { kind: "remote", label: "Worldwide" },
    ]);
  });

  it("shows no remote badge for an unknown remote scope", () => {
    expect(
      getJobCardModel({ ...baseJob, remoteScope: "unknown" }).badges,
    ).toEqual([{ kind: "employment", label: "Internship" }]);
  });
});

describe("getSafeApplyHref", () => {
  it("accepts only http and https URLs", () => {
    expect(getSafeApplyHref("https://example.com/careers/role")).toBe(
      "https://example.com/careers/role",
    );
    expect(getSafeApplyHref("http://example.com/role")).toBe(
      "http://example.com/role",
    );
    expect(getSafeApplyHref("javascript:alert(1)")).toBeNull();
    expect(getSafeApplyHref("not a url")).toBeNull();
    expect(getSafeApplyHref(null)).toBeNull();
  });
});
