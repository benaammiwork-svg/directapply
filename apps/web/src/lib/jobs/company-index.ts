import type { JobListItem } from "@directapply/db/jobs";

export const COMPANY_INDEX_CAP = 200;

export type CompanyIndexEntry = {
  slug: string;
  name: string;
  count: number;
};

/**
 * Compact company index for the typeahead. It is derived from visible jobs,
 * so counts and names respect RLS exactly. The cap is a payload guard, not
 * pagination; callers use `shouldUseCompanyRoute` when the verified company
 * set is larger than the index.
 */
export function buildCompanyIndex(
  jobs: readonly JobListItem[],
  cap = COMPANY_INDEX_CAP,
): CompanyIndexEntry[] {
  const counts = new Map<string, CompanyIndexEntry>();

  for (const job of jobs) {
    const existing = counts.get(job.companySlug);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(job.companySlug, {
        slug: job.companySlug,
        name: job.companyName,
        count: 1,
      });
    }
  }

  return [...counts.values()]
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.name.localeCompare(b.name, "en"),
    )
    .slice(0, Math.max(0, cap));
}

export function shouldUseCompanyRoute(
  totalVerifiedCompanies: number,
  cap = COMPANY_INDEX_CAP,
): boolean {
  return totalVerifiedCompanies > cap;
}
