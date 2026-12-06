import type { JobWithPosted } from "@/lib/jobs/posted";
import { cn } from "@directapply/ui";
import { ArrowUpRight } from "lucide-react";

import { getJobCardModel } from "@/lib/jobs/display";

import { CompanyLogo } from "./company-logo";
import { JobBadges } from "./job-badges";

type JobRowProps = {
  job: JobWithPosted;
  selected: boolean;
  onSelect: (jobId: string, revealDetails: boolean) => void;
};

/**
 * A row is a four-slot card: company and posted time, title, badges,
 * technologies. The footer is pushed to the bottom so cards keep a stable
 * reading rhythm even when a badge slot is absent.
 */
export function JobRow({ job, selected, onSelect }: JobRowProps) {
  const card = getJobCardModel(job);

  return (
    <button
      type="button"
      onClick={(event) => onSelect(job.id, event.detail > 0)}
      aria-pressed={selected}
      data-job-row
      data-job-card
      className={cn(
        "group relative flex min-h-[176px] w-full flex-col rounded-2xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(10,18,34,0.03)] transition-colors duration-150 focus-visible:ring-4 focus-visible:ring-ring/35 focus-visible:outline-none sm:p-[18px]",
        selected
          ? "border-line/90 border-l-2 border-l-brand bg-white"
          : "border-line/90 hover:border-brand/25",
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <CompanyLogo name={job.companyName} slug={job.companySlug} size="card" />
        <span
          data-job-company
          className="min-w-0 flex-1 truncate text-[12.5px] leading-5 font-semibold text-ink"
        >
          {job.companyName}
        </span>
        {job.posted ? (
          <span
            data-job-posted
            className="shrink-0 whitespace-nowrap text-[10.5px] leading-4 font-medium text-ink-soft/75"
          >
            Posted {job.posted.relative}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-soft/75 transition-[border-color,color] duration-200 group-hover:border-brand/25 group-hover:text-brand-strong"
        >
          <ArrowUpRight className="size-3.5" />
        </span>
      </span>

      <span
        data-job-title
        title={job.title}
        className="mt-3.5 block truncate text-[15.5px] leading-snug font-medium tracking-[-0.012em] text-ink"
      >
        {card.title}
      </span>

      {card.badges.length > 0 ? (
        <JobBadges job={job} size="card" className="mt-2.5" />
      ) : null}

      {card.technologyLine ? (
        <span className="mt-auto flex min-w-0 items-end gap-2 pt-4">
          <span
            data-job-tech-footer
            title={card.technologyLine}
            className="min-w-0 truncate text-[10.5px] leading-4 font-medium text-ink-soft/75"
          >
            {card.technologyLine}
          </span>
        </span>
      ) : null}
    </button>
  );
}
