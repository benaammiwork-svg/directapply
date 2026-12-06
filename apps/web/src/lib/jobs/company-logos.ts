/**
 * Static logo marks for fictional fixture companies. Real company logos will
 * need a database column and a licensing decision before they are added.
 */
export const COMPANY_LOGO_PATHS = {
  "fixture-northwind": "/logos/northwind-labs.svg",
  "fixture-acme-cloud": "/logos/acme-cloud.svg",
} as const;

export type KnownCompanySlug = keyof typeof COMPANY_LOGO_PATHS;

export function getCompanyLogoPath(
  slug: string | null | undefined,
): string | null {
  if (!slug) return null;
  return Object.hasOwn(COMPANY_LOGO_PATHS, slug)
    ? COMPANY_LOGO_PATHS[slug as KnownCompanySlug]
    : null;
}
