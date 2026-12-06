import type { JobListItem } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";
import { ChevronRight, Globe2 } from "lucide-react";

import { getJobMetaLabels, getTechnologyFooter } from "@/lib/jobs/display";
import { getSeniorityTone } from "@/lib/jobs/taxonomy";

import { CompanyLogo } from "./company-logo";

type JobRowProps = {
  job: JobListItem;
  index: number;
  selected: boolean;
  onSelect: (jobId: string, revealDetails: boolean) => void;
};

export function JobRow({ job, index, selected, onSelect }: JobRowProps) {
  const metaLabels = getJobMetaLabels(job);
  const technologyFooter = getTechnologyFooter(job.technologies);
  const footerLabel = technologyFooter.labels.join(", ");

  return (
    <button
      type="button"
      onClick={(event) => onSelect(job.id, event.detail > 0)}
      aria-pressed={selected}
      data-job-row
      style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
      className={cn(
        "job-row-enter group relative flex min-h-[132px] w-full flex-col rounded-2xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(10,18,34,0.03)] transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-brand/25 hover:shadow-[0_16px_34px_-28px_rgba(10,18,34,0.5)] focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none motion-reduce:hover:translate-y-0 sm:p-5",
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
              <span
                data-job-title
                className="block text-[15px] leading-snug font-semibold tracking-[-0.015em] text-ink"
              >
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

          {metaLabels.length > 0 ? (
            <span className="mt-3 flex flex-wrap items-center gap-1.5">
              {metaLabels.map((meta) => {
                if (meta.kind === "remote") {
                  return (
                    <span
                      key={meta.kind}
                      data-job-meta={meta.kind}
                      className="inline-flex h-5 items-center gap-1 rounded-full border border-line/80 bg-white px-2 text-[10.5px] font-medium text-ink-soft"
                    >
                      <Globe2
                        className="size-3 shrink-0 text-brand/70"
                        aria-hidden="true"
                      />
                      {meta.label}
                    </span>
                  );
                }

                if (meta.kind === "seniority") {
                  return (
                    <span
                      key={meta.kind}
                      data-job-meta={meta.kind}
                      className={cn(
                        "inline-flex h-5 items-center rounded-full border px-2 text-[10.5px] font-semibold",
                        getSeniorityTone(job.seniority ?? "unknown"),
                      )}
                    >
                      {meta.label}
                    </span>
                  );
                }

                return (
                  <span
                    key={meta.kind}
                    data-job-meta={meta.kind}
                    className="inline-flex h-5 items-center rounded-full border border-line/80 bg-white px-2 text-[10.5px] font-medium text-ink-soft"
                  >
                    {meta.label}
                  </span>
                );
              })}
            </span>
          ) : null}
        </span>
      </span>

      {technologyFooter.labels.length > 0 ? (
        <span
          data-job-tech-footer
          aria-label={`Technologies: ${technologyFooter.labels.join(", ")}${
            technologyFooter.hiddenCount > 0
              ? ` plus ${technologyFooter.hiddenCount} more`
              : ""
          }`}
          className="mt-auto block pt-4 text-[10px] leading-4 font-medium text-ink-soft/75"
        >
          <span aria-hidden="true">{footerLabel}</span>
          {technologyFooter.hiddenCount > 0 ? (
            <span aria-hidden="true" className="text-ink-soft/60">
              {` +${technologyFooter.hiddenCount}`}
            </span>
          ) : null}
        </span>
      ) : null}
    </button>
  );
}
