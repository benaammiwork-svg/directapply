"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import type { JobListItem } from "@directapply/db/jobs";

import { JobDetails } from "./job-details";
import { JobRow } from "./job-row";

type JobsBoardProps = {
  jobs: JobListItem[];
  selectedJobId: string | null;
  page: number;
  onSelect: (jobId: string, revealDetails: boolean) => void;
};

export function JobsBoard({
  jobs,
  selectedJobId,
  page,
  onSelect,
}: JobsBoardProps) {
  const selectedJob =
    jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null;
  const listRef = useRef<HTMLDivElement>(null);
  const inlineDetailsRef = useRef<HTMLDivElement>(null);
  const revealInlineRef = useRef(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [page]);

  useEffect(() => {
    if (!revealInlineRef.current) return;
    revealInlineRef.current = false;

    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    inlineDetailsRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedJob?.id]);

  if (!selectedJob) return null;

  function handleRowSelect(jobId: string, revealDetails: boolean) {
    revealInlineRef.current = revealDetails;
    onSelect(jobId, revealDetails);
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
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

    onSelect(nextJob.id, false);
    window.requestAnimationFrame(() => {
      const container = listRef.current;
      const button = container?.querySelectorAll<HTMLButtonElement>(
        "[data-job-row]",
      )[nextIndex];
      if (!container || !button) return;

      button.focus({ preventScroll: true });
      const containerRect = container.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      if (buttonRect.top < containerRect.top) {
        container.scrollTop -= containerRect.top - buttonRect.top;
      } else if (buttonRect.bottom > containerRect.bottom) {
        container.scrollTop += buttonRect.bottom - containerRect.bottom;
      }
    });
  }

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_350px]">
      <div className="min-w-0">
        <div
          ref={listRef}
          data-jobs-list
          onKeyDown={handleListKeyDown}
          className="max-h-none overflow-visible lg:max-h-[calc(100vh-220px)] lg:overflow-y-auto lg:pr-2 lg:scrollbar-gutter-stable"
        >
          <ul className="space-y-3" aria-label="Open roles">
            {jobs.map((job, index) => {
              const isSelected = job.id === selectedJob.id;

              return (
                <li key={job.id}>
                  <JobRow
                    job={job}
                    index={index}
                    selected={isSelected}
                    onSelect={handleRowSelect}
                  />

                  {isSelected ? (
                    <div
                      ref={inlineDetailsRef}
                      data-job-inline-details
                      className="mt-2.5 scroll-mt-4 lg:hidden"
                    >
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
        </div>
      </div>

      <aside
        aria-label="Selected job details"
        className="sticky top-6 hidden max-h-[calc(100vh-48px)] min-w-0 self-start overflow-y-auto overscroll-contain lg:block"
      >
        <JobDetails key={selectedJob.id} job={selectedJob} variant="panel" />
      </aside>
    </div>
  );
}
