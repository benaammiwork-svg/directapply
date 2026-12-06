"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import type { JobListItem } from "@directapply/db/jobs";
import { SearchX, SlidersHorizontal } from "lucide-react";

import {
  buildJobFacets,
  countActiveFilters,
  createEmptyJobFilters,
  filterJobs,
  resolveSelectedJobId,
  type FilterSection,
  type JobFilters,
} from "@/lib/jobs/filter";
import {
  clampPage,
  getPageSlice,
  getPageSummary,
  JOBS_PAGE_SIZE,
} from "@/lib/jobs/pagination";
import { buildJobsHref, MAX_SEARCH_LENGTH } from "@/lib/jobs/query";
import type { EmploymentFilterValue, SeniorityFilterValue } from "@/lib/jobs/taxonomy";

import { FilterPanel } from "./filter-panel";
import { FilterPills } from "./filter-pills";
import { JobsBoard } from "./jobs-board";
import { JobsPagination } from "./jobs-pagination";

type JobsExplorerProps = {
  jobs: JobListItem[];
  initialFilters: JobFilters;
  initialSelectedJobId: string | null;
};

export function JobsExplorer({
  jobs,
  initialFilters,
  initialSelectedJobId,
}: JobsExplorerProps) {
  const [filters, setFilters] = useState(initialFilters);
  const [selectedId, setSelectedId] = useState(initialSelectedJobId);
  const [searchInput, setSearchInput] = useState(initialFilters.q);
  const [mobileOpen, setMobileOpen] = useState(false);

  const latestRef = useRef({ filters: initialFilters, selectedId: initialSelectedJobId });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const filteredJobs = useMemo(() => filterJobs(jobs, filters), [jobs, filters]);
  const pageJobs = useMemo(
    () => getPageSlice(filteredJobs, filters.page),
    [filteredJobs, filters.page],
  );
  const facets = useMemo(() => buildJobFacets(jobs, filters), [jobs, filters]);
  const companyNames = useMemo(
    () => new Map(jobs.map((job) => [job.companySlug, job.companyName])),
    [jobs],
  );
  const activeCount = countActiveFilters(filters);
  const matchPercent = jobs.length > 0 ? (filteredJobs.length / jobs.length) * 100 : 0;

  const closeMobileFilters = useCallback(() => {
    setMobileOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    const href = buildJobsHref(latestRef.current.filters, latestRef.current.selectedId);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== href) {
      window.history.replaceState(window.history.state, "", href);
    }
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileFilters();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = document.getElementById("job-filters");
      if (!panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, closeMobileFilters]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    function onChange(event: MediaQueryListEvent) {
      if (event.matches) setMobileOpen(false);
    }

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function replaceUrl(nextFilters: JobFilters, nextSelectedId: string | null) {
    const href = buildJobsHref(nextFilters, nextSelectedId);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== href) {
      window.history.replaceState(window.history.state, "", href);
    }
  }

  function commit(
    nextFilters: JobFilters,
    requestedJobId?: string | null,
    resetPage = false,
  ) {
    const current = latestRef.current;
    const candidate = resetPage ? { ...nextFilters, page: 1 } : nextFilters;
    const nextJobs = filterJobs(jobs, candidate);
    const nextPage = clampPage(candidate.page, nextJobs.length);
    const nextPageJobs = getPageSlice(nextJobs, nextPage);
    const nextSelectedId = resolveSelectedJobId(
      nextPageJobs.map((job) => job.id),
      requestedJobId === undefined ? current.selectedId : requestedJobId,
    );
    const committedFilters = {
      ...candidate,
      page: nextPage,
      jobId: nextSelectedId,
    };
    const nextState = { filters: committedFilters, selectedId: nextSelectedId };

    latestRef.current = nextState;
    flushSync(() => {
      setFilters(committedFilters);
      setSelectedId(nextSelectedId);
    });
    replaceUrl(committedFilters, nextSelectedId);
  }

  function handleSearchInput(value: string) {
    const nextValue = value.slice(0, MAX_SEARCH_LENGTH);
    setSearchInput(nextValue);

    const current = latestRef.current;
    const query = nextValue.trim();
    // Empty input never clears an exact role chip; typing text does, because
    // free text and an exact title are alternate search modes.
    if (query === current.filters.q && (!query || current.filters.role === null)) {
      return;
    }
    commit(
      {
        ...current.filters,
        q: query,
        role: query ? null : current.filters.role,
      },
      undefined,
      true,
    );
  }

  function handleSetRole(role: string | null) {
    setSearchInput("");
    const current = latestRef.current;
    commit({ ...current.filters, q: "", role }, undefined, true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = latestRef.current;
    const query = searchInput.trim();
    if (query !== current.filters.q || current.filters.page !== 1) {
      commit({ ...current.filters, q: query }, undefined, true);
    }
  }

  function toggleValue<T extends string>(values: T[], value: T): T[] {
    return values.includes(value)
      ? values.filter((item) => item !== value)
      : [...values, value];
  }

  function handleToggleScope(scope: JobFilters["scopes"][number]) {
    const current = latestRef.current;
    commit(
      { ...current.filters, scopes: toggleValue(current.filters.scopes, scope) },
      undefined,
      true,
    );
  }

  function handleToggleCompany(companySlug: string) {
    const current = latestRef.current;
    commit(
      {
        ...current.filters,
        companySlugs: toggleValue(current.filters.companySlugs, companySlug),
      },
      undefined,
      true,
    );
  }

  function handleToggleCountry(code: string) {
    const current = latestRef.current;
    commit(
      {
        ...current.filters,
        countries: toggleValue(current.filters.countries, code),
      },
      undefined,
      true,
    );
  }

  function handleToggleTechnology(technology: string) {
    const current = latestRef.current;
    commit(
      {
        ...current.filters,
        technologies: toggleValue(current.filters.technologies, technology),
      },
      undefined,
      true,
    );
  }

  function handleToggleEmployment(value: EmploymentFilterValue) {
    const current = latestRef.current;
    commit(
      {
        ...current.filters,
        employmentTypes: toggleValue(current.filters.employmentTypes, value),
      },
      undefined,
      true,
    );
  }

  function handleToggleSeniority(value: SeniorityFilterValue) {
    const current = latestRef.current;
    commit(
      {
        ...current.filters,
        seniorities: toggleValue(current.filters.seniorities, value),
      },
      undefined,
      true,
    );
  }

  function handleResetSection(section: FilterSection) {
    const current = latestRef.current;
    const next = { ...current.filters };

    switch (section) {
      case "search":
        setSearchInput("");
        next.q = "";
        next.role = null;
        break;
      case "country":
        next.countries = [];
        break;
      case "technologies":
        next.technologies = [];
        break;
      case "employment":
        next.employmentTypes = [];
        break;
      case "seniority":
        next.seniorities = [];
        break;
      case "scope":
        next.scopes = [];
        break;
      case "company":
        next.companySlugs = [];
        break;
    }

    commit(next, undefined, true);
  }

  function handleClearAll() {
    setSearchInput("");
    commit(createEmptyJobFilters(), undefined, true);
  }

  function handleSelectJob(jobId: string) {
    const current = latestRef.current;
    if (current.selectedId === jobId) return;

    const nextFilters = { ...current.filters, jobId };
    latestRef.current = { filters: nextFilters, selectedId: jobId };
    flushSync(() => {
      setFilters(nextFilters);
      setSelectedId(jobId);
    });
    replaceUrl(nextFilters, jobId);
  }

  function handlePageChange(page: number) {
    const current = latestRef.current;
    if (page === current.filters.page) return;
    commit({ ...current.filters, page });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <div data-jobs-explorer className="flex min-h-0 flex-1 flex-col">
      <div
        data-jobs-fingerprint
        className="jobs-fingerprint mt-3 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-white/80 px-3.5 py-2 shadow-[0_1px_2px_rgba(10,18,34,0.03)] backdrop-blur-sm"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <p
            data-jobs-summary
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-[11.5px] leading-5 font-medium text-ink-soft"
          >
            {getPageSummary(
              filteredJobs.length,
              filters.page,
              JOBS_PAGE_SIZE,
            )}
          </p>
          <button
            ref={triggerRef}
            type="button"
            data-filters-trigger
            aria-expanded={mobileOpen}
            aria-controls="job-filters"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[11.5px] font-semibold text-ink transition-colors hover:border-brand/25 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none xl:hidden"
          >
            <SlidersHorizontal className="size-3.5 text-brand" aria-hidden="true" />
            Filters
            {activeCount > 0 ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white tabular-nums">
                {activeCount}
              </span>
            ) : null}
          </button>
        </div>

        <div
          role="group"
          aria-label="Filter fingerprint"
          className="flex w-full min-w-0 items-center gap-2.5 sm:w-auto sm:min-w-[260px] sm:max-w-[360px]"
        >
          <span className="shrink-0 text-[9px] font-semibold tracking-[0.12em] text-ink-soft/55 uppercase">
            Fingerprint
          </span>
          <span
            aria-hidden="true"
            className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-surface"
          >
            <span
              className="block h-full rounded-full bg-gradient-to-r from-brand via-mint-strong to-violet"
              style={{ width: `${matchPercent}%` }}
            />
          </span>
          <span className="shrink-0 text-[9.5px] font-medium text-ink-soft/60 tabular-nums">
            {filteredJobs.length} of {jobs.length}
          </span>
        </div>
      </div>

      <FilterPills
        filters={filters}
        facets={facets}
        companyNames={companyNames}
        onRemoveSearch={() => handleResetSection("search")}
        onRemoveRole={() => handleSetRole(null)}
        onRemoveScope={handleToggleScope}
        onRemoveCompany={handleToggleCompany}
        onRemoveCountry={handleToggleCountry}
        onRemoveTechnology={handleToggleTechnology}
        onRemoveEmployment={handleToggleEmployment}
        onRemoveSeniority={handleToggleSeniority}
        onClearAll={handleClearAll}
      />

      <div data-jobs-layout className="jobs-layout mt-3 grid min-h-0 flex-1 grid-cols-1 gap-6">
        <aside
          id="job-filters"
          aria-label="Job filters"
          role={mobileOpen ? "dialog" : undefined}
          aria-modal={mobileOpen ? true : undefined}
          data-job-filters
          data-mobile-open={mobileOpen ? "true" : "false"}
          className="jobs-sidebar hidden min-w-0 self-start xl:block"
        >
          <FilterPanel
            filters={filters}
            facets={facets}
            searchInput={searchInput}
            activeCount={activeCount}
            onSearchInput={handleSearchInput}
            onSubmit={handleSubmit}
            onSetRole={handleSetRole}
            onToggleScope={handleToggleScope}
            onToggleCompany={handleToggleCompany}
            onToggleCountry={handleToggleCountry}
            onToggleTechnology={handleToggleTechnology}
            onToggleEmploymentType={handleToggleEmployment}
            onToggleSeniority={handleToggleSeniority}
            onResetSection={handleResetSection}
            onClearAll={handleClearAll}
            onCloseMobileFilters={closeMobileFilters}
            closeButtonRef={closeButtonRef}
          />
        </aside>

        <button
          type="button"
          data-filters-backdrop
          data-open={mobileOpen ? "true" : "false"}
          tabIndex={-1}
          aria-label="Close filters"
          onClick={closeMobileFilters}
        />

        <div className="flex min-h-0 min-w-0 flex-col">
          {filteredJobs.length === 0 ? (
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] sm:p-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-soft">
                <SearchX className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
                  No roles match these filters.
                </h2>
                <p className="mt-1 text-[13px] leading-6 text-ink-soft">
                  Try removing a filter to see more open roles.
                </p>
                <a
                  href="/jobs"
                  onClick={(event) => {
                    event.preventDefault();
                    handleClearAll();
                  }}
                  className="mt-3 inline-flex h-9 items-center rounded-lg border border-line bg-white px-3 text-[12px] font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
                >
                  Clear filters
                </a>
              </div>
            </div>
          ) : (
            <div key={filters.page} className="jobs-list-enter flex min-h-0 flex-1 flex-col">
              <JobsBoard
                jobs={pageJobs}
                selectedJobId={selectedId}
                onSelect={handleSelectJob}
                pagination={
                  <JobsPagination
                    page={filters.page}
                    total={filteredJobs.length}
                    pageSize={JOBS_PAGE_SIZE}
                    getPageHref={(page) => buildJobsHref({ ...filters, page }, null)}
                    onPageChange={handlePageChange}
                  />
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
