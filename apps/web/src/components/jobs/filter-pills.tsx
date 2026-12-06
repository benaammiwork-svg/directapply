"use client";

import { X } from "lucide-react";

import type { JobFacets, JobFilters } from "@/lib/jobs/filter";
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
  onRemoveSearch: () => void;
  onRemoveScope: (scope: JobFilters["scopes"][number]) => void;
  onRemoveCompany: (companyId: string) => void;
  onRemoveCountry: (code: string) => void;
  onRemoveTechnology: (slug: string) => void;
  onRemoveEmployment: () => void;
  onRemoveSeniority: () => void;
  onClearAll: () => void;
};

type Pill = { key: string; label: string; onRemove: () => void };

export function FilterPills({
  filters,
  facets,
  onRemoveSearch,
  onRemoveScope,
  onRemoveCompany,
  onRemoveCountry,
  onRemoveTechnology,
  onRemoveEmployment,
  onRemoveSeniority,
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

  for (const scope of filters.scopes) {
    const option = REMOTE_SCOPE_OPTIONS.find((item) => item.value === scope);
    pills.push({
      key: `scope-${scope}`,
      label: `Remote: ${option?.label ?? scope}`,
      onRemove: () => onRemoveScope(scope),
    });
  }

  for (const companyId of filters.companyIds) {
    const company = facets.companies.find((item) => item.id === companyId);
    pills.push({
      key: `company-${companyId}`,
      label: `Company: ${company?.name ?? companyId}`,
      onRemove: () => onRemoveCompany(companyId),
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

  if (filters.employmentType) {
    pills.push({
      key: "employment",
      label: `Employment: ${getEmploymentTypeLabel(filters.employmentType) ?? filters.employmentType}`,
      onRemove: onRemoveEmployment,
    });
  }

  if (filters.seniority) {
    pills.push({
      key: "seniority",
      label: `Seniority: ${getSeniorityLabel(filters.seniority) ?? filters.seniority}`,
      onRemove: onRemoveSeniority,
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