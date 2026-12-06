"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { JobListItem } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";

import { JobDetails } from "./job-details";
import { JobRow } from "./job-row";

type JobsBoardProps = {
  jobs: JobListItem[];
  selectedJobId: string | null;
  page: number;
  onSelect: (jobId: string, revealDetails: boolean) => void;
  pagination?: ReactNode;
};

export function JobsBoard({
  jobs,
  selectedJobId,
  page,
  onSelect,
  pagination,
}: JobsBoardProps) {
  const selectedJob =
    jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null;
  const listRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const [detailsOverflowing, setDetailsOverflowing] = useState(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [page]);

  useEffect(() => {
    const node = detailsRef.current;
    if (!node) return;

    function updateOverflow() {
      if (!node) return;
      setDetailsOverflowing(node.scrollHeight > node.clientHeight + 1);
    }

    updateOverflow();
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(node);
    const content = node.firstElementChild;
    if (content) observer.observe(content);
    window.addEventListener("resize", updateOverflow);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateOverflow);
    };
  }, [selectedJob?.id]);

  if (!selectedJob) return null;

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
      if (window.matchMedia("(min-width: 1024px)").matches) {
        const containerRect = container.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        if (buttonRect.top < containerRect.top) {
          container.scrollTop -= containerRect.top - buttonRect.top;
        } else if (buttonRect.bottom > containerRect.bottom) {
          container.scrollTop += buttonRect.bottom - containerRect.bottom;
        }
      } else {
        button.scrollIntoView({ block: "nearest" });
      }
    });
  }

  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div
          ref={listRef}
          data-jobs-list
          onKeyDown={handleListKeyDown}
          className="jobs-scroll max-h-none overflow-visible lg:overflow-y-auto lg:pr-1 lg:scrollbar-gutter-stable"
        >
          <ul className="space-y-3" aria-label="Open roles">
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
                    <div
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
        {pagination}
      </div>

      <aside
        ref={detailsRef}
        data-jobs-details
        tabIndex={detailsOverflowing ? 0 : undefined}
        className={cn(
          "jobs-scroll hidden rounded-3xl lg:sticky lg:top-6 lg:block lg:max-h-[calc(100dvh-48px)] lg:overscroll-contain",
          detailsOverflowing
            ? "lg:overflow-y-auto lg:pr-1"
            : "lg:overflow-y-hidden",
        )}
      >
        <JobDetails
          key={selectedJob.id}
          job={selectedJob}
          variant="panel"
        />
      </aside>
    </div>
  );
}
