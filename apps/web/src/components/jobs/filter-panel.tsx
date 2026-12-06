"use client";

import { useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { ChevronDown, RotateCcw, Search, X } from "lucide-react";

import type {
  CompanyFacet,
  FilterSection as FilterSectionName,
  JobFacets,
  JobFilters,
} from "@/lib/jobs/filter";
import {
  EMPLOYMENT_FILTER_OPTIONS,
  REMOTE_SCOPE_OPTIONS,
  SENIORITY_FILTER_OPTIONS,
  getTechnologyLabel,
  type EmploymentFilterValue,
  type SeniorityFilterValue,
} from "@/lib/jobs/taxonomy";

import { CountryFilter } from "./country-filter";

type FilterPanelProps = {
  filters: JobFilters;
  facets: JobFacets;
  searchInput: string;
  showAllTechnologies: boolean;
  activeCount: number;
  onSearchInput: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onToggleScope: (scope: JobFilters["scopes"][number]) => void;
  onToggleCompany: (companyId: string) => void;
  onToggleCountry: (code: string) => void;
  onToggleTechnology: (slug: string) => void;
  onEmploymentType: (value: EmploymentFilterValue | null) => void;
  onSeniority: (value: SeniorityFilterValue | null) => void;
  onResetSection: (section: FilterSectionName) => void;
  onClearAll: () => void;
  onToggleShowAllTechnologies: () => void;
  onCloseMobileFilters: () => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
};

export function FilterPanel({
  filters,
  facets,
  searchInput,
  showAllTechnologies,
  activeCount,
  onSearchInput,
  onSubmit,
  onToggleScope,
  onToggleCompany,
  onToggleCountry,
  onToggleTechnology,
  onEmploymentType,
  onSeniority,
  onResetSection,
  onClearAll,
  onToggleShowAllTechnologies,
  onCloseMobileFilters,
  closeButtonRef,
}: FilterPanelProps) {
  const [companyQuery, setCompanyQuery] = useState("");

  const normalizedCompanyQuery = companyQuery.trim().toLowerCase();
  const visibleCompanies = facets.companies.filter((company) =>
    company.name.toLowerCase().includes(normalizedCompanyQuery),
  );

  const topTechnologies = facets.technologies.slice(0, 12);
  const selectedExtraTechnologies = facets.technologies
    .slice(12)
    .filter((technology) => filters.technologies.includes(technology.value));
  const visibleTechnologies = showAllTechnologies
    ? facets.technologies
    : [...topTechnologies, ...selectedExtraTechnologies];

  return (
    <form
      method="get"
      action="/jobs"
      aria-label="Filter jobs"
      onSubmit={onSubmit}
      className="rounded-2xl border border-line/90 bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] lg:p-5"
    >
      <div className="flex items-start justify-between gap-3 border-b border-line/80 pb-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
            Refine
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-[16px] font-semibold tracking-[-0.02em] text-ink">
            Filters
            {activeCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-strong px-1.5 text-[10px] font-semibold text-white tabular-nums">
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
              className="rounded-md px-1.5 py-1 text-[10.5px] font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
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
            className="size-8 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition-colors hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <FilterSection
        id="search"
        title="Search"
        activeCount={filters.q ? 1 : 0}
        onReset={() => onResetSection("search")}
      >
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-soft/70"
            aria-hidden="true"
          />
          <label htmlFor="job-search" className="sr-only">
            Role or company
          </label>
          <input
            id="job-search"
            name="q"
            type="search"
            placeholder="Role or company"
            value={searchInput}
            maxLength={100}
            autoComplete="off"
            onChange={(event) => onSearchInput(event.target.value)}
            className="h-9 w-full rounded-lg border border-line bg-white pr-8 pl-8 text-[12px] text-ink shadow-[inset_0_1px_0_rgba(10,18,34,0.02)] transition-[border-color,box-shadow] placeholder:text-ink-soft/70 focus:border-brand/30 focus:ring-4 focus:ring-ring/20 focus:outline-none"
          />
          {searchInput ? (
            <button
              type="button"
              data-js-only
              onClick={() => onSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-[10.5px] leading-4 text-ink-soft/80">
          Matches role titles and company names.
        </p>
      </FilterSection>

      <FilterSection
        id="country"
        title="Country"
        activeCount={filters.countries.length}
        onReset={() => onResetSection("country")}
      >
        <CountryFilter
          countries={facets.countries}
          selected={filters.countries}
          onToggle={onToggleCountry}
        />
      </FilterSection>

      <FilterSection
        id="technologies"
        title="Technologies"
        activeCount={filters.technologies.length}
        onReset={() => onResetSection("technologies")}
      >
        <div className="mt-3 flex flex-wrap gap-1.5">
          {visibleTechnologies.map((technology) => {
            const checked = filters.technologies.includes(technology.value);

            return (
              <FilterChip
                key={technology.value}
                name="tech"
                value={technology.value}
                checked={checked}
                count={technology.count}
                label={getTechnologyLabel(technology.value)}
                onToggle={onToggleTechnology}
              />
            );
          })}
        </div>
        {facets.technologies.length > 12 ? (
          <button
            type="button"
            data-js-only
            onClick={onToggleShowAllTechnologies}
            className="mt-2 inline-flex items-center gap-1 rounded-md px-1 py-1 text-[10.5px] font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            {showAllTechnologies ? "Show less" : "Show all"}
            <ChevronDown
              className={showAllTechnologies ? "size-3 rotate-180" : "size-3"}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </FilterSection>

      <FilterSection
        id="seniority"
        title="Seniority"
        activeCount={filters.seniority ? 1 : 0}
        onReset={() => onResetSection("seniority")}
      >
        <RadioList
          name="level"
          anyLabel="Any seniority"
          anyChecked={filters.seniority === null}
          onAny={() => onSeniority(null)}
          options={SENIORITY_FILTER_OPTIONS.map((option) => ({
            ...option,
            count:
              facets.seniorities.find((facet) => facet.value === option.value)
                ?.count ?? 0,
          }))}
          selected={filters.seniority}
          onSelect={onSeniority}
        />
        <p className="mt-2 text-[10.5px] leading-4 text-ink-soft/80">
          Roles without a published seniority level are not shown while a
          level is selected.
        </p>
      </FilterSection>

      <FilterSection
        id="employment"
        title="Employment type"
        activeCount={filters.employmentType ? 1 : 0}
        onReset={() => onResetSection("employment")}
      >
        <RadioList
          name="emp"
          anyLabel="Any employment type"
          anyChecked={filters.employmentType === null}
          onAny={() => onEmploymentType(null)}
          options={EMPLOYMENT_FILTER_OPTIONS.map((option) => ({
            ...option,
            count:
              facets.employmentTypes.find(
                (facet) => facet.value === option.value,
              )?.count ?? 0,
          }))}
          selected={filters.employmentType}
          onSelect={onEmploymentType}
        />
        <p className="mt-2 text-[10.5px] leading-4 text-ink-soft/80">
          Roles without a published employment type are not shown while a
          type is selected.
        </p>
      </FilterSection>

      <FilterSection
        id="scope"
        title="Remote scope"
        activeCount={filters.scopes.length}
        onReset={() => onResetSection("scope")}
      >
        <div className="mt-3 space-y-0.5">
          {REMOTE_SCOPE_OPTIONS.map((option) => {
            const facet = facets.scopes.find(
              (scope) => scope.value === option.value,
            );

            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-ink transition-colors hover:bg-surface focus-within:bg-brand-soft/60 focus-within:ring-2 focus-within:ring-ring/30"
              >
                <input
                  type="checkbox"
                  name="scope"
                  value={option.value}
                  checked={filters.scopes.includes(option.value)}
                  onChange={() => onToggleScope(option.value)}
                  className="size-3.5 shrink-0 accent-brand-strong"
                />
                <span className="min-w-0 flex-1">{option.label}</span>
                <span className="inline-flex min-w-5 justify-center rounded-full bg-surface px-1.5 text-[10px] font-semibold text-ink-soft tabular-nums">
                  {facet?.count ?? 0}
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection
        id="company"
        title="Company"
        activeCount={filters.companyIds.length}
        onReset={() => onResetSection("company")}
      >
        <div data-js-only className="relative mt-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-soft/70"
            aria-hidden="true"
          />
          <label htmlFor="company-filter-search" className="sr-only">
            Search companies
          </label>
          <input
            id="company-filter-search"
            type="search"
            placeholder="Search companies"
            value={companyQuery}
            onChange={(event) => setCompanyQuery(event.target.value)}
            className="h-9 w-full rounded-lg border border-line bg-white pr-3 pl-8 text-[12px] text-ink shadow-[inset_0_1px_0_rgba(10,18,34,0.02)] transition-[border-color,box-shadow] placeholder:text-ink-soft/70 focus:border-brand/30 focus:ring-4 focus:ring-ring/20 focus:outline-none"
          />
        </div>
        <CompanyList
          companies={visibleCompanies}
          selected={filters.companyIds}
          onToggle={onToggleCompany}
        />
      </FilterSection>

      <button
        type="submit"
        data-filters-submit
        className="mt-5 h-10 w-full rounded-xl bg-brand-strong px-4 text-[12.5px] font-semibold text-white shadow-[0_10px_20px_-14px_rgba(29,78,216,0.8)] transition-colors hover:bg-brand focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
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
      className="border-b border-line/70 py-4 last:border-b-0"
    >
      <div className="flex min-h-5 items-center justify-between gap-2">
        <h3
          id={`${id}-filter-heading`}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase"
        >
          {title}
          {activeCount > 0 ? (
            <span
              aria-label={`${activeCount} active`}
              className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-soft px-1 text-[9px] font-bold text-brand-strong tabular-nums"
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
            className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9.5px] font-medium text-ink-soft transition-colors hover:text-brand-strong focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <RotateCcw className="size-2.5" aria-hidden="true" />
            Reset section
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function FilterChip({
  name,
  value,
  checked,
  count,
  label,
  onToggle,
}: {
  name: string;
  value: string;
  checked: boolean;
  count: number;
  label: string;
  onToggle: (value: string) => void;
}) {
  return (
    <label
      className={checked
        ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-2.5 py-1 text-[10.5px] font-medium text-brand-strong transition-colors focus-within:ring-2 focus-within:ring-ring/30"
        : "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line/80 bg-white px-2.5 py-1 text-[10.5px] font-medium text-ink-soft transition-colors hover:border-brand/20 hover:text-ink focus-within:ring-2 focus-within:ring-ring/30"}
    >
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onToggle(value)}
        className="sr-only"
      />
      <span>{label}</span>
      <span className="text-[9px] font-semibold opacity-65 tabular-nums">
        {count}
      </span>
    </label>
  );
}

function RadioList<T extends string>({
  name,
  anyLabel,
  anyChecked,
  onAny,
  options,
  selected,
  onSelect,
}: {
  name: string;
  anyLabel: string;
  anyChecked: boolean;
  onAny: () => void;
  options: readonly { value: T; label: string; count: number }[];
  selected: T | null;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="mt-3 space-y-0.5">
      <label
        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-ink transition-colors hover:bg-surface focus-within:bg-brand-soft/60 focus-within:ring-2 focus-within:ring-ring/30"
      >
        <input
          type="radio"
          name={name}
          value=""
          checked={anyChecked}
          onChange={onAny}
          className="size-3.5 shrink-0 accent-brand-strong"
        />
        <span className="min-w-0 flex-1">{anyLabel}</span>
      </label>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-ink transition-colors hover:bg-surface focus-within:bg-brand-soft/60 focus-within:ring-2 focus-within:ring-ring/30"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={selected === option.value}
            onChange={() => onSelect(option.value)}
            className="size-3.5 shrink-0 accent-brand-strong"
          />
          <span className="min-w-0 flex-1">{option.label}</span>
          <span className="inline-flex min-w-5 justify-center rounded-full bg-surface px-1.5 text-[10px] font-semibold text-ink-soft tabular-nums">
            {option.count}
          </span>
        </label>
      ))}
    </div>
  );
}

function CompanyList({
  companies,
  selected,
  onToggle,
}: {
  companies: CompanyFacet[];
  selected: string[];
  onToggle: (companyId: string) => void;
}) {
  return (
    <ul className="mt-2 max-h-48 space-y-0.5 overflow-y-auto pr-1" aria-label="Companies">
      {companies.map((company) => (
        <li key={company.id}>
          <label
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-ink transition-colors hover:bg-surface focus-within:bg-brand-soft/60 focus-within:ring-2 focus-within:ring-ring/30"
          >
            <input
              type="checkbox"
              name="company"
              value={company.id}
              checked={selected.includes(company.id)}
              onChange={() => onToggle(company.id)}
              className="size-3.5 shrink-0 accent-brand-strong"
            />
            <span className="min-w-0 flex-1 truncate">{company.name}</span>
            <span className="inline-flex min-w-5 justify-center rounded-full bg-surface px-1.5 text-[10px] font-semibold text-ink-soft tabular-nums">
              {company.count}
            </span>
          </label>
        </li>
      ))}
      {companies.length === 0 ? (
        <li className="px-2 py-3 text-[11.5px] text-ink-soft">
          No companies match this search.
        </li>
      ) : null}
    </ul>
  );
}