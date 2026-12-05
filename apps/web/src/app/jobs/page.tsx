import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Inbox, Info, SearchX, TriangleAlert } from "lucide-react";

import type {
  CompanyOption,
  JobListItem,
  JobsQuery,
} from "@directapply/db/jobs";
import { countOpenJobs, listOpenJobs, listVisibleCompanies } from "@directapply/db/jobs";

import { JobsBoard } from "@/components/jobs/jobs-board";
import { JobsFilters } from "@/components/jobs/jobs-filters";
import {
  hasActiveFilters,
  parseJobFilters,
  resolveSelectedJobId,
  type JobSearchParams,
} from "@/components/jobs/job-query";
import { LogoMark, Wordmark } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open jobs",
};

type JobsPageProps = {
  searchParams: Promise<JobSearchParams>;
};

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const rawSearchParams = await searchParams;
  let jobs: JobListItem[] = [];
  let companies: CompanyOption[] = [];
  let totalCount = 0;
  let loadFailed = false;

  try {
    [companies, totalCount] = await Promise.all([
      listVisibleCompanies(),
      countOpenJobs(),
    ]);
  } catch {
    loadFailed = true;
  }

  const filters = parseJobFilters(
    rawSearchParams,
    companies.map((company) => company.id),
  );
  const activeFilters = hasActiveFilters(filters);

  if (!loadFailed) {
    const jobsQuery: JobsQuery = {};
    if (filters.q) jobsQuery.q = filters.q;
    if (filters.scope) jobsQuery.scope = filters.scope;
    if (filters.companyId) jobsQuery.companyId = filters.companyId;

    try {
      jobs = await listOpenJobs(jobsQuery);
    } catch {
      loadFailed = true;
    }
  }

  const selectedJobId = resolveSelectedJobId(
    jobs.map((job) => job.id),
    filters.jobId,
  );
  const boardKey = `${filters.q}|${filters.scope ?? ""}|${filters.companyId ?? ""}`;

  return (
    <div className="flex min-h-dvh flex-col bg-surface/40">
      <header className="border-b border-line/80 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition-opacity hover:opacity-80 focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
            aria-label="DirectApply home"
          >
            <LogoMark className="size-8" />
            <Wordmark className="text-[17px] leading-none" />
          </Link>
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap text-ink-soft transition-colors hover:text-ink focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
          >
            <ArrowLeft
              className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
              aria-hidden="true"
            />
            Back home
          </Link>
        </div>
      </header>

      <main id="main" className="relative flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(65%_100%_at_50%_0%,rgba(37,99,235,0.055),transparent_72%),radial-gradient(40%_80%_at_88%_0%,rgba(94,234,212,0.07),transparent_70%)]"
        />

        <div className="relative mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
              Jobs
            </p>
            <h1 className="mt-3 text-balance text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.04em] text-ink sm:text-[3rem]">
              Open jobs
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-[14.5px] leading-7 text-ink-soft">
              Roles from verified companies, each linking straight to the
              employer&apos;s own application page.
            </p>
          </div>

          <div
            role="note"
            className="mt-7 flex items-start gap-3 rounded-xl border border-line/80 bg-white/75 px-4 py-3.5 shadow-[0_1px_2px_rgba(10,18,34,0.025)] backdrop-blur-sm"
          >
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
              <Info className="size-3.5" aria-hidden="true" />
            </span>
            <p className="text-[12.5px] leading-5.5 text-ink-soft">
              <span className="font-semibold text-ink">Sample data.</span>{" "}
              Every company and job on this page is fictional fixture data. These
              listings prove the database-backed read path, not real openings.
            </p>
          </div>

          <section className="mt-9 sm:mt-11" aria-labelledby="jobs-list-heading">
            <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="jobs-list-heading"
                  className="text-[15px] font-semibold tracking-[-0.015em] text-ink"
                >
                  Latest open roles
                </h2>
                <p className="mt-1 text-[12px] leading-5 text-ink-soft">
                  Straight from verified company career pages.
                </p>
              </div>
              {!loadFailed && totalCount > 0 ? (
                <p
                  aria-live="polite"
                  className="inline-flex items-center gap-2 text-[12px] font-medium text-ink-soft sm:justify-end sm:text-right"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-brand"
                  />
                  {activeFilters
                    ? `${jobs.length} of ${totalCount}`
                    : totalCount}{" "}
                  {totalCount === 1 ? "role" : "roles"} from verified
                  companies
                </p>
              ) : null}
            </div>

            {!loadFailed && totalCount > 0 ? (
              <JobsFilters filters={filters} companies={companies} />
            ) : null}

            {loadFailed ? (
              <StateCard
                tone="error"
                title={"We couldn't load jobs."}
                description="Please try again later."
              />
            ) : totalCount === 0 ? (
              activeFilters ? (
                <FilteredEmptyState />
              ) : (
                <StateCard
                  tone="empty"
                  title="No open jobs right now."
                  description="Check back soon for new roles."
                />
              )
            ) : jobs.length === 0 ? (
              <FilteredEmptyState />
            ) : (
              <JobsBoard
                key={boardKey}
                jobs={jobs}
                initialSelectedJobId={selectedJobId}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function FilteredEmptyState() {
  return (
    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] sm:p-6">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-soft">
        <SearchX className="size-4.5" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
          No roles match these filters.
        </h2>
        <p className="mt-1 text-[13px] leading-6 text-ink-soft">
          Try a different search, or{" "}
          <a
            href="/jobs"
            className="font-medium text-brand-strong underline decoration-brand/30 underline-offset-4 transition-colors hover:text-brand focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none"
          >
            clear the filters
          </a>{" "}
          to see every open role.
        </p>
      </div>
    </div>
  );
}

function StateCard({
  tone,
  title,
  description,
}: {
  tone: "error" | "empty";
  title: string;
  description: string;
}) {
  const Icon = tone === "error" ? TriangleAlert : Inbox;

  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] sm:p-6"
    >
      <span
        className={
          tone === "error"
            ? "grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700"
            : "grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-soft"
        }
      >
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-ink">
          {title}
        </h2>
        <p className="mt-1 text-[13px] leading-6 text-ink-soft">{description}</p>
      </div>
    </div>
  );
}
