import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Inbox, Info, TriangleAlert } from "lucide-react";

import { listOpenJobs, type JobListItem } from "@directapply/db/jobs";

import { JobsExplorer } from "@/components/jobs/jobs-explorer";
import { LogoMark, Wordmark } from "@/components/logo";
import { buildCompanyIndex } from "@/lib/jobs/company-index";
import { filterJobs, resolveSelectedJobId } from "@/lib/jobs/filter";
import { clampPage, getPageSlice } from "@/lib/jobs/pagination";
import { parseJobFilters, type JobSearchParams } from "@/lib/jobs/query";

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
  let loadFailed = false;

  try {
    jobs = await listOpenJobs();
  } catch {
    loadFailed = true;
  }

  const companyIndex = buildCompanyIndex(jobs);
  const parsedFilters = parseJobFilters(rawSearchParams, {
    companies: companyIndex.map(({ slug, name }) => ({ slug, name })),
  });
  const visibleJobs = filterJobs(jobs, parsedFilters);
  const page = clampPage(parsedFilters.page, visibleJobs.length);
  const pageJobs = getPageSlice(visibleJobs, page);
  const selectedJobId = resolveSelectedJobId(
    pageJobs.map((job) => job.id),
    parsedFilters.jobId,
  );
  const initialFilters = { ...parsedFilters, page, jobId: selectedJobId };

  return (
    <div className="jobs-page-shell flex min-h-dvh flex-col">
      <noscript>
        <style
          dangerouslySetInnerHTML={{
            __html:
              "[data-js-only]{display:none !important}[data-filters-submit]{display:flex !important;margin-top:4px !important;height:24px !important}@media (max-width:1279px){[data-job-filters]{display:block !important;position:static !important;width:auto !important;max-width:none !important;height:auto !important;max-height:none !important;overflow:visible !important;border:0 !important;border-radius:0 !important;background:transparent !important;box-shadow:none !important}[data-filters-trigger],[data-filters-backdrop],[data-filters-close]{display:none !important}}",
          }}
        />
      </noscript>

      <header className="border-b border-line/80 bg-white">
        <div className="mx-auto flex w-full max-w-[85rem] items-center justify-between gap-4 px-5 py-3 sm:px-8">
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

      <main id="main" className="jobs-page-main relative flex-1">
        <div aria-hidden="true" className="jobs-page-pattern" />

        <div className="relative mx-auto w-full max-w-[85rem] px-5 pt-4 pb-4 sm:px-8 sm:pt-5 sm:pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative max-w-2xl">
              <span
                aria-hidden="true"
                className="absolute -top-6 -left-4 -z-10 size-20 rounded-full border border-line/70 sm:size-28"
              />
              <span
                aria-hidden="true"
                className="absolute -top-1 -left-1 -z-10 size-10 rounded-full border border-mint-strong/20 sm:size-14"
              />
              <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
                Jobs
              </p>
              <h1 className="mt-1.5 text-balance text-[2rem] leading-[1.05] font-semibold tracking-[-0.04em] text-ink sm:text-[2.35rem]">
                Open <span className="text-gradient-brand">jobs</span>
              </h1>
              <p className="mt-2 max-w-xl text-pretty text-[13px] leading-5.5 text-ink-soft">
                Roles from verified companies, each linking straight to the
                employer&apos;s own application page.
              </p>
            </div>

            <div
              role="note"
              className="flex max-w-md items-start gap-2.5 rounded-xl border border-line bg-white/80 px-3.5 py-2.5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] backdrop-blur-sm"
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-violet-soft text-violet-strong">
                <Info className="size-3" aria-hidden="true" />
              </span>
              <p className="text-[11px] leading-4.5 text-ink-soft">
                <span className="font-semibold text-ink">Sample data.</span>{" "}
                Every company and job here is fictional fixture data.
              </p>
            </div>
          </div>

          <section className="mt-3 sm:mt-4" aria-label="Open roles">
            {loadFailed ? (
              <StateCard
                tone="error"
                title={"We couldn't load jobs."}
                description="Please try again later."
              />
            ) : jobs.length === 0 ? (
              <StateCard
                tone="empty"
                title="No open jobs right now."
                description="Check back soon for new roles."
              />
            ) : (
              <JobsExplorer
                jobs={jobs}
                initialFilters={initialFilters}
                initialSelectedJobId={selectedJobId}
              />
            )}
          </section>
        </div>
      </main>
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
      className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.03)] sm:p-6"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-soft">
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
