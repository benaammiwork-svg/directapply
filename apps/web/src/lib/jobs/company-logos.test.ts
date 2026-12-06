import { describe, expect, it } from "vitest";

import {
  COMPANY_LOGO_PATHS,
  getCompanyLogoPath,
} from "./company-logos";

describe("company logo registry", () => {
  it("maps the fictional fixture companies to local SVG marks", () => {
    expect(getCompanyLogoPath("fixture-northwind")).toBe(
      "/logos/northwind-labs.svg",
    );
    expect(getCompanyLogoPath("fixture-acme-cloud")).toBe(
      "/logos/acme-cloud.svg",
    );
    expect(Object.values(COMPANY_LOGO_PATHS).every((path) => path.endsWith(".svg"))).toBe(true);
  });

  it("falls back to a monogram for unknown companies", () => {
    expect(getCompanyLogoPath("fixture-unknown")).toBeNull();
    expect(getCompanyLogoPath(null)).toBeNull();
    expect(getCompanyLogoPath(undefined)).toBeNull();
  });

  it("never provides a mark for Hidden Corp", () => {
    expect(getCompanyLogoPath("fixture-hidden-corp")).toBeNull();
  });
});
