import type { JobListItem } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";
import { ChevronRight, Globe2 } from "lucide-react";

import {
  getEmploymentTypeLabel,
  getSeniorityLabel,
  getSeniorityTone,
  getTechnologyDotTone,
  getTechnologyLabel,
} from "@/lib/jobs/taxonomy";

import { CompanyLogo } from "./company-logo";

type JobRowProps = {
  job: JobListItem;
  index: number;
  selected: boolean;
  onSelect: (jobId: string) => void;
};

export function JobRow({ job, index, selected, onSelect }: JobRowProps) {
  const employmentLabel = getEmploymentTypeLabel(job.employmentType);
  const seniorityLabel = getSeniorityLabel(job.seniority);
  const visibleTechnologies = job.technologies.slice(0, 3);
  const hiddenTechnologyCount =
    job.technologies.length - visibleTechnologies.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      aria-pressed={selected}
      style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
      className={cn(
        "job-row-enter group relative block w-full rounded-2xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(10,18,34,0.03)] transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-brand/25 hover:shadow-[0_16px_34px_-28px_rgba(10,18,34,0.5)] focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none motion-reduce:hover:translate-y-0 sm:p-5",
        selected
          ? "border-mint-strong/30 bg-white shadow-[0_16px_32px_-28px_rgba(15,118,110,0.5)]"
          : "border-line/90",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-brand via-mint-strong to-violet transition-opacity duration-200",
          selected ? "opacity-100" : "opacity-0",
        )}
      />

      <span className="flex items-start gap-3 sm:gap-4">
        <CompanyLogo name={job.companyName} slug={job.companySlug} />

        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-[15px] leading-snug font-semibold tracking-[-0.015em] text-ink">
                {job.title}
              </span>
              <span className="mt-0.5 block truncate text-[12.5px] leading-5 text-ink-soft">
                {job.companyName}
              </span>
            </span>
            <span
              className={cn(
                "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border bg-white transition-[border-color,color] duration-200",
                selected
                  ? "border-mint-strong/25 text-mint-strong"
                  : "border-line text-ink-soft group-hover:border-brand/20 group-hover:text-brand",
              )}
            >
              <ChevronRight
                className={cn(
                  "size-3.5 transition-transform duration-200 motion-reduce:transform-none",
                  selected && "translate-x-0.5",
                )}
                aria-hidden="true"
              />
            </span>
          </span>

          <span className="mt-3 flex flex-wrap items-center gap-1.5">
            {seniorityLabel ? (
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-full border px-2 text-[10.5px] font-semibold",
                  getSeniorityTone(job.seniority ?? "unknown"),
                )}
              >
                {seniorityLabel}
              </span>
            ) : null}
            {employmentLabel ? (
              <span className="inline-flex h-5 items-center rounded-full border border-line/80 bg-white px-2 text-[10.5px] font-medium text-ink-soft">
                {employmentLabel}
              </span>
            ) : null}
            <span className="inline-flex h-5 items-center gap-1 rounded-full border border-line/80 bg-white px-2 text-[10.5px] font-medium text-ink-soft">
              <Globe2 className="size-3 shrink-0 text-brand/70" aria-hidden="true" />
              {job.remoteScopeLabel}
            </span>

            {visibleTechnologies.map((technology) => (
              <span
                key={technology}
                className="inline-flex h-5 items-center gap-1.5 rounded-md border border-line/70 bg-surface/80 px-1.5 text-[10px] font-medium tracking-[0.01em] text-ink-soft"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    getTechnologyDotTone(technology),
                  )}
                />
                {getTechnologyLabel(technology)}
              </span>
            ))}
            {hiddenTechnologyCount > 0 ? (
              <span
                className="inline-flex h-5 items-center rounded-md border border-line/70 bg-white px-1.5 text-[10px] font-medium text-ink-soft"
                title={job.technologies
                  .slice(3)
                  .map(getTechnologyLabel)
                  .join(", ")}
              >
                +{hiddenTechnologyCount}
              </span>
            ) : null}
          </span>
        </span>
      </span>
    </button>
  );
}