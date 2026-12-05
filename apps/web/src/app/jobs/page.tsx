import type { Metadata } from "next";
import Link from "next/link";

import type { JobListItem } from "@directapply/db/jobs";
import { listOpenJobs } from "@directapply/db/jobs";
import { Badge } from "@directapply/ui";

import { JobRow } from "@/components/jobs/job-row";
import { LogoMark, Wordmark } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open jobs",
};

export default async function JobsPage() {
  let jobs: JobListItem[] = [];
  let loadFailed = false;

  try {
    jobs = await listOpenJobs();
  } catch {
    loadFailed = true;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface/40">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition-opacity hover:opacity-80"
            aria-label="DirectApply home"
          >
            <LogoMark className="size-8" />
            <Wordmark className="text-[17px] leading-none" />
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Back home
          </Link>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16"
      >
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-brand-strong uppercase">
            Jobs
          </p>
          <h1 className="mt-3 text-balance text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.035em] text-ink sm:text-[2.75rem]">
            Open jobs
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[14.5px] leading-7 text-ink-soft">
            Roles from verified companies, each linking straight to the
            employer&apos;s own application page.
          </p>
        </div>

        <div
          role="note"
          className="mt-8 flex flex-col gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 sm:flex-row sm:items-start sm:gap-4"
        >
          <Badge
            variant="outline"
            className="w-fit shrink-0 border-amber-300/80 bg-white/70 text-amber-800"
          >
            Sample data
          </Badge>
          <p className="text-[13px] leading-6 text-amber-900/80">
            Every company and job on this page is fictional fixture data. These
            listings are here to prove the database-backed read path, not to
            advertise real openings.
          </p>
        </div>

        <section className="mt-8" aria-labelledby="jobs-list-heading">
          <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="jobs-list-heading"
              className="text-[15px] font-semibold tracking-[-0.015em] text-ink"
            >
              Latest open roles
            </h2>
            {!loadFailed && jobs.length > 0 ? (
              <p className="text-[12px] text-ink-soft">
                {jobs.length} {jobs.length === 1 ? "role" : "roles"} from
                verified companies
              </p>
            ) : null}
          </div>

          {loadFailed ? (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-line bg-white p-6"
            >
              <h2 className="text-[17px] font-semibold text-ink">
                We couldn&apos;t load jobs.
              </h2>
              <p className="mt-2 text-[13px] leading-6 text-ink-soft">
                Please try again later.
              </p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-line bg-white p-6">
              <h2 className="text-[17px] font-semibold text-ink">
                No open jobs right now.
              </h2>
              <p className="mt-2 text-[13px] leading-6 text-ink-soft">
                Check back soon for new roles.
              </p>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {jobs.map((job) => (
                <li key={job.id}>
                  <JobRow job={job} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
