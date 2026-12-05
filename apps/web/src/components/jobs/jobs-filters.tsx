import type { CompanyOption } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";
import { Building2, Search, X } from "lucide-react";

import { JobSearchField } from "./job-search-field";
import { buildJobSearchHref, hasActiveFilters, type JobFilters } from "./job-query";
import { JOB_SCOPE_OPTIONS } from "./job-scopes";

type JobsFiltersProps = {
  filters: JobFilters;
  companies: CompanyOption[];
};

export function JobsFilters({ filters, companies }: JobsFiltersProps) {
  const active = hasActiveFilters(filters);
  const clearSearchHref = buildJobSearchHref({
    q: "",
    scope: filters.scope,
    companyId: filters.companyId,
  });

  return (
    <form
      action="/jobs"
      method="get"
      className="mt-6 rounded-2xl border border-line/90 bg-white/90 p-4 shadow-[0_1px_2px_rgba(10,18,34,0.03)] backdrop-blur-sm sm:p-5"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-end">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor="job-search"
              className="text-[11px] font-semibold tracking-[0.12em] text-ink-soft uppercase"
            >
              Search roles
            </label>
            <span
              id="job-search-hint"
              className="text-[11px] text-ink-soft"
            >
              Title or company
            </span>
          </div>

          <div className="mt-2 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft/75"
                aria-hidden="true"
              />
              <JobSearchField defaultValue={filters.q} />
              {filters.q ? (
                <a
                  href={clearSearchHref}
                  data-skip-search
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>

            <button
              type="submit"
              data-search-submit
              name="scope"
              value={filters.scope ?? ""}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand-strong px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-14px_rgba(29,78,216,0.9)] transition-[background-color,box-shadow] hover:bg-brand focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              Search
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="company-filter"
            className="text-[11px] font-semibold tracking-[0.12em] text-ink-soft uppercase"
          >
            Company
          </label>
          <div className="relative mt-2">
            <Building2
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft/75"
              aria-hidden="true"
            />
            <select
              id="company-filter"
              name="company"
              defaultValue={filters.companyId ?? ""}
              className="h-11 w-full appearance-none rounded-xl border border-line bg-white pr-9 pl-9 text-[13px] text-ink shadow-[0_1px_2px_rgba(10,18,34,0.025)] transition-[border-color,box-shadow] focus-visible:border-brand/35 focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
            >
              <option value="">All companies</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-ink-soft"
            >
              ▾
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">
        <span
          id="scope-label"
          className="mr-1 text-[10px] font-semibold tracking-[0.12em] text-ink-soft uppercase"
        >
          Remote scope
        </span>
        <div
          role="group"
          aria-labelledby="scope-label"
          className="flex flex-wrap items-center gap-1.5"
        >
          <ScopeChip label="All" active={filters.scope === null} />
          {JOB_SCOPE_OPTIONS.map((option) => (
            <ScopeChip
              key={option.value}
              label={option.label}
              value={option.value}
              active={filters.scope === option.value}
            />
          ))}
        </div>

        {active ? (
          <a
            href="/jobs"
            data-skip-search
            className="ml-auto inline-flex h-8 items-center rounded-lg px-2.5 text-[11.5px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
          >
            Clear filters
          </a>
        ) : null}
      </div>
    </form>
  );
}

function ScopeChip({
  label,
  value = "",
  active,
}: {
  label: string;
  value?: string;
  active: boolean;
}) {
  return (
    <button
      type="submit"
      name="scope"
      value={value}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-8 items-center rounded-full border px-3 text-[11.5px] font-medium transition-[border-color,background-color,color,box-shadow] focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none",
        active
          ? "border-brand/25 bg-brand-soft text-brand-strong shadow-[inset_0_0_0_1px_rgba(37,99,235,0.04)]"
          : "border-line/80 bg-white text-ink-soft hover:border-brand/20 hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}
