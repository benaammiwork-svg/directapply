"use client";

import { X } from "lucide-react";

import type { JobFacets, JobFilters } from "@/lib/jobs/filter";
import { getExperienceBandLabel } from "@/lib/jobs/experience";
import {
  REMOTE_SCOPE_OPTIONS,
  getCountryInfo,
  getEmploymentTypeLabel,
  getSeniorityLabel,
  getTechnologyLabel,
} from "@/lib/jobs/taxonomy";

type FilterPillsProps = {
  filters: JobFilters;
  facets: JobFacets;
  companyNames: ReadonlyMap<string, string>;
  onRemoveSearch: () => void;
  onRemoveRole: () => void;
  onRemoveScope: (scope: JobFilters["scopes"][number]) => void;
  onRemoveCompany: (companySlug: string) => void;
  onRemoveCountry: (code: string) => void;
  onRemoveTechnology: (slug: string) => void;
  onRemoveEmployment: (value: JobFilters["employmentTypes"][number]) => void;
  onRemoveSeniority: (value: JobFilters["seniorities"][number]) => void;
  onRemoveExperience: (value: JobFilters["experiences"][number]) => void;
  onClearAll: () => void;
};

type Pill = { key: string; label: string; onRemove: () => void };

export function FilterPills({
  filters,
  facets,
  companyNames,
  onRemoveSearch,
  onRemoveRole,
  onRemoveScope,
  onRemoveCompany,
  onRemoveCountry,
  onRemoveTechnology,
  onRemoveEmployment,
  onRemoveSeniority,
  onRemoveExperience,
  onClearAll,
}: FilterPillsProps) {
  const pills: Pill[] = [];

  if (filters.q) {
    pills.push({
      key: "q",
      label: `Search: ${filters.q}`,
      onRemove: onRemoveSearch,
    });
  }

  if (filters.role) {
    pills.push({
      key: "role",
      label: `Role: ${filters.role}`,
      onRemove: onRemoveRole,
    });
  }

  for (const scope of filters.scopes) {
    const option = REMOTE_SCOPE_OPTIONS.find((item) => item.value === scope);
    pills.push({
      key: `scope-${scope}`,
      label: `Remote: ${option?.label ?? scope}`,
      onRemove: () => onRemoveScope(scope),
    });
  }

  for (const companySlug of filters.companySlugs) {
    const company = facets.companies.find((item) => item.slug === companySlug);
    pills.push({
      key: `company-${companySlug}`,
      label: `Company: ${companyNames.get(companySlug) ?? company?.name ?? companySlug}`,
      onRemove: () => onRemoveCompany(companySlug),
    });
  }

  for (const code of filters.countries) {
    const country = getCountryInfo(code);
    pills.push({
      key: `country-${code}`,
      label: `Country: ${country.flag ? `${country.flag} ` : ""}${country.name}`,
      onRemove: () => onRemoveCountry(code),
    });
  }

  for (const technology of filters.technologies) {
    pills.push({
      key: `tech-${technology}`,
      label: `Tech: ${getTechnologyLabel(technology)}`,
      onRemove: () => onRemoveTechnology(technology),
    });
  }

  for (const value of filters.employmentTypes) {
    pills.push({
      key: `employment-${value}`,
      label: `Employment: ${getEmploymentTypeLabel(value) ?? value}`,
      onRemove: () => onRemoveEmployment(value),
    });
  }

  for (const value of filters.seniorities) {
    pills.push({
      key: `seniority-${value}`,
      label: `Seniority: ${getSeniorityLabel(value) ?? value}`,
      onRemove: () => onRemoveSeniority(value),
    });
  }

  for (const value of filters.experiences) {
    pills.push({
      key: `experience-${value}`,
      label: `Experience: ${getExperienceBandLabel(value)}`,
      onRemove: () => onRemoveExperience(value),
    });
  }

  if (pills.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-1.5">
      <ul
        aria-label="Active filters"
        className="flex flex-wrap items-center gap-1.5"
      >
        {pills.map((pill) => (
          <li key={pill.key}>
            <span className="inline-flex h-6 max-w-[16rem] items-center gap-1 rounded-full border border-brand/20 bg-brand-soft pl-2.5 text-[10.5px] font-medium text-brand-strong">
              <span className="truncate" title={pill.label}>
                {pill.label}
              </span>
              <button
                type="button"
                data-js-only
                onClick={pill.onRemove}
                aria-label={`Remove filter: ${pill.label}`}
                className="grid size-5 shrink-0 place-items-center rounded-full text-brand-strong/70 transition-colors hover:bg-brand/10 hover:text-brand-strong focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <X className="size-2.5" aria-hidden="true" />
              </button>
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        data-js-only
        onClick={onClearAll}
        className="ml-1 rounded-full px-2 py-1 text-[10.5px] font-semibold text-ink-soft transition-colors hover:bg-surface hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
      >
        Clear all
      </button>
    </div>
  );
}
