"use client";

import type { FormEvent, ReactNode, RefObject } from "react";
import { RotateCcw, X } from "lucide-react";

import type { FilterSection as FilterSectionName, JobFacets, JobFilters } from "@/lib/jobs/filter";
import { EXPERIENCE_BANDS } from "@/lib/jobs/experience";
import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  getCountryName,
  getTechnologyLabel,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "@/lib/jobs/taxonomy";
import {
  buildCompanyOptions,
  buildCountryOptions,
  buildRoleOptions,
  buildTechnologyOptions,
  roleCountMap,
} from "@/lib/jobs/typeahead";

import { TypeaheadField } from "./typeahead-field";

type FilterPanelProps = {
  filters: JobFilters;
  facets: JobFacets;
  searchInput: string;
  activeCount: number;
  onSearchInput: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSetRole: (role: string | null) => void;
  onToggleScope: (scope: JobFilters["scopes"][number]) => void;
  onToggleCompany: (companySlug: string) => void;
  onToggleCountry: (code: string) => void;
  onToggleTechnology: (slug: string) => void;
  onToggleEmploymentType: (value: EmploymentFilterValue) => void;
  onToggleSeniority: (value: SeniorityFilterValue) => void;
  onToggleExperience: (value: JobFilters["experiences"][number]) => void;
  onResetSection: (section: FilterSectionName) => void;
  onClearAll: () => void;
  onCloseMobileFilters: () => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
};

export function FilterPanel({
  filters,
  facets,
  searchInput,
  activeCount,
  onSearchInput,
  onSubmit,
  onSetRole,
  onToggleScope,
  onToggleCompany,
  onToggleCountry,
  onToggleTechnology,
  onToggleEmploymentType,
  onToggleSeniority,
  onToggleExperience,
  onResetSection,
  onClearAll,
  onCloseMobileFilters,
  closeButtonRef,
}: FilterPanelProps) {
  const countryCounts = new Map(
    facets.countries.map((country) => [country.code, country.count]),
  );
  const technologyCounts = new Map(
    facets.technologies.map((technology) => [technology.slug, technology.count]),
  );
  const companiesBySlug = new Map(
    facets.companies.map((company) => [company.slug, company]),
  );
  const roles = roleCountMap(facets.roles);

  return (
    <form
      method="get"
      action="/jobs"
      aria-label="Filter jobs"
      onSubmit={onSubmit}
      className="relative overflow-visible rounded-2xl border border-line/90 bg-white p-3 shadow-[0_1px_2px_rgba(10,18,34,0.03)]"
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-4 h-px w-10 bg-gradient-to-r from-brand via-mint to-violet"
      />
      <div className="flex items-start justify-between gap-3 border-b border-line/80 pb-2">
        <div>
          <p className="text-[9px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
            Refine
          </p>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-ink">
            Filters
            {activeCount > 0 ? (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-ink px-1.5 text-[9px] font-semibold text-white tabular-nums">
                {activeCount}
              </span>
            ) : null}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          {activeCount > 0 ? (
            <button
              type="button"
              data-js-only
              onClick={onClearAll}
              className="rounded-md px-1.5 py-1 text-[10px] font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              Clear all
            </button>
          ) : null}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCloseMobileFilters}
            data-filters-close
            aria-label="Close filters"
            className="grid size-8 place-items-center rounded-full border border-line bg-white text-ink-soft transition-colors hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none lg:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <FilterSection
        id="search"
        title="Search"
        activeCount={(filters.q ? 1 : 0) + (filters.role ? 1 : 0)}
        onReset={() => onResetSection("search")}
      >
        <TypeaheadField
          label="Search roles or companies"
          placeholder="Role, title, or company"
          name="q"
          selectedName="role"
          getOptions={(query) => buildRoleOptions(query, roles)}
          selected={filters.role ? [filters.role] : []}
          resolveLabel={(value) => value}
          onAdd={(value) => onSetRole(value)}
          onRemove={() => onSetRole(null)}
          query={searchInput}
          onQueryChange={onSearchInput}
          emptyLabel="No title suggestions. Free text still filters."
        />
      </FilterSection>

      <FilterSection
        id="country"
        title="Country"
        activeCount={filters.countries.length}
        onReset={() => onResetSection("country")}
      >
        <TypeaheadField
          label="Filter by country"
          placeholder="Search countries"
          name="country"
          getOptions={(query) => buildCountryOptions(query, countryCounts)}
          selected={filters.countries}
          resolveLabel={getCountryName}
          onAdd={onToggleCountry}
          onRemove={onToggleCountry}
        />
      </FilterSection>

      <FilterSection
        id="technologies"
        title="Technology"
        activeCount={filters.technologies.length}
        onReset={() => onResetSection("technologies")}
      >
        <TypeaheadField
          label="Filter by technology"
          placeholder="Search technologies"
          name="tech"
          getOptions={(query) => buildTechnologyOptions(query, technologyCounts)}
          selected={filters.technologies}
          resolveLabel={getTechnologyLabel}
          onAdd={onToggleTechnology}
          onRemove={onToggleTechnology}
        />
      </FilterSection>

      <FilterSection
        id="seniority"
        title="Seniority"
        activeCount={filters.seniorities.length}
        onReset={() => onResetSection("seniority")}
      >
        <CheckboxGrid
          name="level"
          options={SENIORITY_FILTER_OPTIONS.map((option) => ({
            ...option,
            count:
              facets.seniorities.find((facet) => facet.value === option.value)
                ?.count ?? 0,
          }))}
          selected={filters.seniorities}
          onToggle={onToggleSeniority}
        />
      </FilterSection>

      <FilterSection
        id="employment"
        title="Employment"
        activeCount={filters.employmentTypes.length}
        onReset={() => onResetSection("employment")}
      >
        <CheckboxGrid
          name="emp"
          options={EMPLOYMENT_FILTER_OPTIONS.map((option) => ({
            ...option,
            count:
              facets.employmentTypes.find(
                (facet) => facet.value === option.value,
              )?.count ?? 0,
          }))}
          selected={filters.employmentTypes}
          onToggle={onToggleEmploymentType}
        />
      </FilterSection>

      <FilterSection
        id="experience"
        title="Experience"
        activeCount={filters.experiences.length}
        onReset={() => onResetSection("experience")}
      >
        <CheckboxGrid
          name="exp"
          options={EXPERIENCE_BANDS.map((band) => ({
            value: band.value,
            label: band.label,
            count:
              facets.experiences.find((facet) => facet.value === band.value)
                ?.count ?? 0,
          }))}
          selected={filters.experiences}
          onToggle={onToggleExperience}
        />
      </FilterSection>

      <FilterSection
        id="scope"
        title="Remote scope"
        activeCount={filters.scopes.length}
        onReset={() => onResetSection("scope")}
      >
        <CheckboxGrid
          name="scope"
          options={REMOTE_SCOPE_OPTIONS.map((option) => ({
            ...option,
            count:
              facets.scopes.find((facet) => facet.value === option.value)?.count ??
              0,
          }))}
          selected={filters.scopes}
          onToggle={onToggleScope}
        />
      </FilterSection>

      <FilterSection
        id="company"
        title="Company"
        activeCount={filters.companySlugs.length}
        onReset={() => onResetSection("company")}
      >
        <TypeaheadField
          label="Filter by company"
          placeholder="Search verified companies"
          name="company"
          getOptions={(query) => buildCompanyOptions(query, facets.companies)}
          selected={filters.companySlugs}
          resolveLabel={(slug) => companiesBySlug.get(slug)?.name ?? slug}
          onAdd={onToggleCompany}
          onRemove={onToggleCompany}
        />
      </FilterSection>

      <button
        type="submit"
        data-filters-submit
        className="mt-2 h-8 w-full rounded-lg bg-ink px-4 text-[11.5px] font-semibold text-white shadow-[0_10px_20px_-16px_rgba(10,18,34,0.9)] transition-colors hover:bg-brand-strong focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
      >
        Apply filters
      </button>
    </form>
  );
}

function FilterSection({
  id,
  title,
  activeCount,
  onReset,
  children,
}: {
  id: string;
  title: string;
  activeCount: number;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-filter-heading`}
      className="border-b border-line/60 py-1 last:border-b-0"
    >
      <div className="flex min-h-4 items-center justify-between gap-2">
        <h3
          id={`${id}-filter-heading`}
          className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.15em] text-ink-soft uppercase"
        >
          {title}
          {activeCount > 0 ? (
            <span
              aria-label={`${activeCount} active`}
              className="inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand-soft px-1 text-[8.5px] font-bold text-brand-strong tabular-nums"
            >
              {activeCount}
            </span>
          ) : null}
        </h3>
        {activeCount > 0 ? (
          <button
            type="button"
            data-js-only
            onClick={onReset}
            aria-label={`Reset ${title} section`}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-medium text-ink-soft transition-colors hover:text-brand-strong focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <RotateCcw className="size-2.5" aria-hidden="true" />
            Reset
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function CheckboxGrid<T extends string>({
  name,
  options,
  selected,
  onToggle,
}: {
  name: string;
  options: readonly { value: T; label: string; count: number }[];
  selected: readonly T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-0">
      {options.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <label
            key={option.value}
            className={checked
              ? "flex min-h-5 cursor-pointer items-center gap-1.5 rounded-md bg-brand-soft px-1.5 text-[10.5px] font-medium text-brand-strong focus-within:ring-2 focus-within:ring-ring/30"
              : "flex min-h-5 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-[10.5px] text-ink transition-colors hover:bg-surface focus-within:bg-brand-soft/60 focus-within:ring-2 focus-within:ring-ring/30"}
          >
            <input
              type="checkbox"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onToggle(option.value)}
              className="size-3 shrink-0 accent-brand-strong"
            />
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className="shrink-0 text-[9px] font-semibold text-ink-soft/65 tabular-nums">
              {option.count}
            </span>
          </label>
        );
      })}
    </div>
  );
}