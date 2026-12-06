import {
  TECHNOLOGIES,
  TECHNOLOGY_CATEGORIES,
  getTechnologyCategoryLabel,
  getTechnologyLabel,
  normalizeTechnology,
  type Technology,
} from "@directapply/db/technologies";

import { COUNTRIES, getCountryFlag } from "../countries";
import type { CompanyIndexEntry } from "./company-index";

export type SuggestionOption = {
  value: string;
  label: string;
  count: number;
  group?: string;
  meta?: string;
};

export const DEFAULT_SUGGESTION_LIMIT = 8;
export const EXPANDED_SUGGESTION_LIMIT = 25;

export const STATIC_ROLE_SUGGESTIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Engineer",
  "Full-stack Developer",
  "DevOps Engineer",
  "Site Reliability Engineer",
  "Data Engineer",
  "Data Scientist",
  "Machine Learning Engineer",
  "QA Engineer",
  "Security Engineer",
  "Cloud Engineer",
  "Platform Engineer",
  "Mobile Developer",
  "Engineering Manager",
  "Product Manager",
  "Solutions Architect",
] as const;

type Counts = ReadonlyMap<string, number> | Readonly<Record<string, number>>;

export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countFor(counts: Counts | undefined, key: string): number {
  if (!counts) return 0;
  if (counts instanceof Map) return counts.get(key) ?? 0;
  return (counts as Readonly<Record<string, number>>)[key] ?? 0;
}

export function matchesWordStart(candidate: string, query: string): boolean {
  const foldedQuery = foldText(query);
  if (!foldedQuery) return true;
  const words = foldText(candidate).split(" ").filter(Boolean);
  return foldedQuery.split(" ").every((token) =>
    words.some((word) => word.startsWith(token)),
  );
}

function textRank(candidate: string, query: string): number {
  const foldedQuery = foldText(query);
  if (!foldedQuery) return 3;
  const foldedCandidate = foldText(candidate);
  if (foldedCandidate === foldedQuery) return 0;
  if (foldedCandidate.startsWith(foldedQuery)) return 1;
  if (matchesWordStart(candidate, query)) return 2;
  if (foldedCandidate.includes(foldedQuery)) return 3;
  return -1;
}

export function buildCountryOptions(
  query: string,
  counts?: Counts,
): SuggestionOption[] {
  const trimmed = query.trim();
  const rows = COUNTRIES.map((country) => ({
    ...country,
    count: countFor(counts, country.code),
    rank: trimmed ? textRank(country.name, trimmed) : 0,
  }));

  if (trimmed) {
    const code = trimmed.toUpperCase();
    return rows
      .filter((country) => country.rank >= 0 || country.code === code)
      .map((country) => ({
        ...country,
        rank: country.code === code ? -1 : country.rank,
      }))
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          b.count - a.count ||
          a.name.localeCompare(b.name, "en"),
      )
      .slice(0, EXPANDED_SUGGESTION_LIMIT)
      .map((country) => ({
        value: country.code,
        label: country.name,
        count: country.count,
        meta: getCountryFlag(country.code),
      }));
  }

  return rows
    .sort((a, b) => {
      if (a.count > 0 && b.count === 0) return -1;
      if (a.count === 0 && b.count > 0) return 1;
      if (a.count !== b.count) return b.count - a.count;
      return a.name.localeCompare(b.name, "en");
    })
    .slice(0, EXPANDED_SUGGESTION_LIMIT)
    .map((country) => ({
      value: country.code,
      label: country.name,
      count: country.count,
      meta: getCountryFlag(country.code),
    }));
}

export function buildRoleOptions(
  query: string,
  roleCounts?: ReadonlyMap<string, number>,
): SuggestionOption[] {
  const byLabel = new Map<string, SuggestionOption>();
  for (const [title, count] of roleCounts ?? []) {
    byLabel.set(foldText(title), { value: title, label: title, count });
  }
  for (const title of STATIC_ROLE_SUGGESTIONS) {
    const key = foldText(title);
    if (!byLabel.has(key)) {
      byLabel.set(key, { value: title, label: title, count: 0 });
    }
  }

  const trimmed = query.trim();
  const options = [...byLabel.values()];

  if (!trimmed) {
    return options.sort(
      (a, b) =>
        b.count - a.count || a.label.localeCompare(b.label, "en"),
    );
  }

  return options
    .map((option) => ({ option, rank: textRank(option.label, trimmed) }))
    .filter(({ rank }) => rank >= 0)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        b.option.count - a.option.count ||
        a.option.label.localeCompare(b.option.label, "en"),
    )
    .map(({ option }) => option);
}

export function matchesRoleTitle(title: string, role: string): boolean {
  return matchesWordStart(title, role);
}

type TechnologySearchRow = Technology & { search: string };

const TECHNOLOGY_ROWS: readonly TechnologySearchRow[] = TECHNOLOGIES.map(
  (technology) => ({
    ...technology,
    search: [technology.label, technology.slug, ...technology.aliases]
      .map(foldText)
      .join(" "),
  }),
);

function technologyRank(technology: TechnologySearchRow, query: string): number {
  const exactSlug = normalizeTechnology(query);
  if (exactSlug === technology.slug) return 0;
  const foldedQuery = foldText(query);
  if (!foldedQuery) return 3;
  const label = foldText(technology.label);
  if (label === foldedQuery) return 0;
  if (label.startsWith(foldedQuery)) return 1;
  if (matchesWordStart(technology.label, query)) return 2;
  if (technology.search.includes(foldedQuery)) return 4;
  return -1;
}

export function buildTechnologyOptions(
  query: string,
  counts?: Counts,
): SuggestionOption[] {
  const trimmed = query.trim();
  const toOption = (technology: TechnologySearchRow, group: string) => ({
    value: technology.slug,
    label: technology.label,
    count: countFor(counts, technology.slug),
    group,
  });

  if (!trimmed) {
    const featured = TECHNOLOGY_ROWS.filter((technology) => technology.featured).map(
      (technology) => toOption(technology, "Featured"),
    );
    const rest = TECHNOLOGY_CATEGORIES.flatMap((category) =>
      TECHNOLOGY_ROWS.filter(
        (technology) =>
          technology.category === category.id && !technology.featured,
      ).map((technology) => toOption(technology, category.label)),
    );
    return [...featured, ...rest];
  }

  return TECHNOLOGY_ROWS.map((technology) => ({
    technology,
    rank: technologyRank(technology, trimmed),
  }))
    .filter(({ rank }) => rank >= 0)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.technology.label.localeCompare(b.technology.label, "en"),
    )
    .map(({ technology }) =>
      toOption(technology, getTechnologyCategoryLabel(technology.category)),
    );
}

function companyRank(name: string, slug: string, query: string): number {
  const nameRank = textRank(name, query);
  if (nameRank >= 0) return nameRank;
  const slugRank = textRank(slug, query);
  return slugRank >= 0 ? slugRank + 1 : -1;
}

export function buildCompanyOptions(
  query: string,
  companies: readonly CompanyIndexEntry[],
): SuggestionOption[] {
  const trimmed = query.trim();
  const rows = companies.map((company) => ({
    ...company,
    rank: trimmed ? companyRank(company.name, company.slug, trimmed) : 0,
  }));

  return rows
    .filter((company) => company.rank >= 0)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        b.count - a.count ||
        a.name.localeCompare(b.name, "en"),
    )
    .map((company) => ({
      value: company.slug,
      label: company.name,
      count: company.count,
    }));
}

/** Dynamic title facets plus the static role list live in one place. */
export function roleCountMap(
  titles: readonly { title: string; count: number }[],
): Map<string, number> {
  return new Map(titles.map(({ title, count }) => [title, count]));
}

export function getTechnologyOptionMeta(slug: string): string | null {
  return getTechnologyLabel(slug);
}