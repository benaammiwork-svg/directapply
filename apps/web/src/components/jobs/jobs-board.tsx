"use client";

import type { KeyboardEvent, ReactNode } from "react";
import type { JobWithPosted } from "@/lib/jobs/posted";

import { JobDetails } from "./job-details";
import { JobRow } from "./job-row";

type JobsBoardProps = {
  jobs: JobWithPosted[];
  selectedJobId: string | null;
  onSelect: (jobId: string, revealDetails: boolean) => void;
  pagination?: ReactNode;
};

export function JobsBoard({
  jobs,
  selectedJobId,
  onSelect,
  pagination,
}: JobsBoardProps) {
  const selectedJob =
    jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null;

  if (!selectedJob) return null;

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    event.preventDefault();
    const currentIndex = jobs.findIndex((job) => job.id === selectedJob?.id);
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = Math.min(
      jobs.length - 1,
      Math.max(0, (currentIndex < 0 ? 0 : currentIndex) + direction),
    );
    const nextJob = jobs[nextIndex];
    if (!nextJob || nextJob.id === selectedJob?.id) return;

    const list = event.currentTarget;
    onSelect(nextJob.id, false);
    window.requestAnimationFrame(() => {
      const button = list.querySelectorAll<HTMLButtonElement>(
        "[data-job-row]",
      )[nextIndex];
      button?.focus();
    });
  }

  return (
    <div
      data-jobs-board
      data-jobs-content-row
      className="jobs-board grid min-w-0 grid-cols-1 gap-6"
    >
      <div data-jobs-list className="jobs-list-column min-w-0">
        <ul
          className="space-y-3"
          aria-label="Open roles"
          onKeyDown={handleListKeyDown}
        >
          {jobs.map((job) => {
            const isSelected = job.id === selectedJob.id;

            return (
              <li key={job.id}>
                <JobRow
                  job={job}
                  selected={isSelected}
                  onSelect={onSelect}
                />

                {isSelected ? (
                  <div data-job-inline-details className="mt-3 lg:hidden">
                    <JobDetails
                      key={selectedJob.id}
                      job={selectedJob}
                      variant="inline"
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>

        {pagination ? (
          <div data-jobs-pagination-footer>{pagination}</div>
        ) : null}
      </div>

      <aside data-jobs-details className="jobs-details hidden min-w-0 lg:block">
        <JobDetails
          key={selectedJob.id}
          job={selectedJob}
          variant="panel"
        />
      </aside>
    </div>
  );
}
