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
  const [canScroll, setCanScroll] = useState(false);
  const [atEnd, setAtEnd] = useState(true);
  const [hasClippedCard, setHasClippedCard] = useState(false);

  useEffect(() => {
    const node = listRef.current;
    node?.scrollTo({ top: 0 });
  }, [page]);

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;
    const scroller = node;

    function updateOverflow() {
      const overflow = scroller.scrollHeight > scroller.clientHeight + 2;
      const edge = scroller.getBoundingClientRect().bottom;
      const clipped = Array.from(
        scroller.querySelectorAll<HTMLElement>("[data-job-row]"),
      ).some((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top < edge && rect.bottom > edge + 1;
      });
      setCanScroll(overflow);
      setHasClippedCard(clipped);
      setAtEnd(
        !overflow ||
          scroller.scrollTop + scroller.clientHeight >=
            scroller.scrollHeight - 2,
      );
    }

    updateOverflow();
    scroller.addEventListener("scroll", updateOverflow, { passive: true });
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(scroller);
    const content = scroller.firstElementChild;
    if (content) observer.observe(content);
    window.addEventListener("resize", updateOverflow);

    return () => {
      scroller.removeEventListener("scroll", updateOverflow);
      observer.disconnect();
      window.removeEventListener("resize", updateOverflow);
    };
  }, [page, selectedJob?.id, jobs.length]);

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
    <div
      data-jobs-board
      className="jobs-board grid min-h-0 min-w-0 grid-cols-1 gap-6"
    >
      <div
        data-jobs-list
        className="jobs-list-column flex min-h-0 min-w-0 flex-col"
      >
        <div className="relative min-h-0 flex-1">
          <div
            ref={listRef}
            data-jobs-list-scroll
            onKeyDown={handleListKeyDown}
            className={cn(
              "jobs-scroll jobs-list-scroll h-full min-h-0 overflow-y-auto overscroll-contain p-3",
            )}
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
                        className="mt-3 lg:hidden"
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
          {canScroll && !atEnd && hasClippedCard ? (
            <div aria-hidden="true" className="jobs-list-fade" />
          ) : null}
        </div>

        {pagination ? (
          <div data-jobs-pagination-footer className="shrink-0">
            {pagination}
          </div>
        ) : null}
      </div>

      <aside
        data-jobs-details
        className="jobs-details hidden min-h-0 min-w-0 lg:block"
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
