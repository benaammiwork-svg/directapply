"use client";

import type { JobListItem } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";

import { JobDetails } from "./job-details";
import { JobRow } from "./job-row";

type JobsBoardProps = {
  jobs: JobListItem[];
  selectedJobId: string | null;
  onSelect: (jobId: string) => void;
};

export function JobsBoard({ jobs, selectedJobId, onSelect }: JobsBoardProps) {
  const selectedJob =
    jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null;

  if (!selectedJob) return null;

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px] lg:items-start lg:gap-8">
      <div className="min-w-0">
        <div className="relative pl-5">
          <span
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-[7px] w-px bg-gradient-to-b from-line via-line to-line/30"
          />

          <ul className="space-y-3" aria-label="Open roles">
            {jobs.map((job, index) => {
              const isSelected = job.id === selectedJob.id;

              return (
                <li key={job.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-7 -left-[18px] z-10 size-2.5 rounded-full border-2 border-white transition-[background-color,box-shadow]",
                      isSelected
                        ? "bg-mint-strong shadow-[0_0_0_4px_rgba(15,118,110,0.10)]"
                        : "bg-line",
                    )}
                  />

                  <JobRow
                    job={job}
                    index={index}
                    selected={isSelected}
                    onSelect={onSelect}
                  />

                  {isSelected ? (
                    <div className="mt-2.5 lg:hidden">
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
        className="hidden min-w-0 lg:block"
        aria-label="Selected job details"
      >
        <div className="sticky top-6">
          <JobDetails
            key={selectedJob.id}
            job={selectedJob}
            variant="panel"
          />
        </div>
      </aside>
    </div>
  );
}