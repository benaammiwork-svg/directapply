import type { JobListItem } from "@directapply/db/jobs";
import { Button, cn } from "@directapply/ui";
import { ArrowUpRight, BriefcaseBusiness, Globe2, MapPin } from "lucide-react";

import {
  getEmploymentTypeLabel,
  getSeniorityLabel,
  getSeniorityTone,
  getTechnologyLabel,
} from "@/lib/jobs/taxonomy";

import { CompanyLogo } from "./company-logo";
import { getLocationLabel } from "./job-view";

type JobDetailsProps = {
  job: JobListItem;
  variant: "panel" | "inline";
};

export function JobDetails({ job, variant }: JobDetailsProps) {
  const location = getLocationLabel(job.locationRaw);
  const employmentLabel = getEmploymentTypeLabel(job.employmentType);
  const seniorityLabel = getSeniorityLabel(job.seniority);
  const detailsId = `job-details-${variant}-${job.id}`;
  const titleId = `${detailsId}-title`;

  return (
    <article
      id={detailsId}
      aria-labelledby={titleId}
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "job-panel-enter relative overflow-hidden rounded-2xl border border-line/90 bg-white shadow-[0_22px_54px_-36px_rgba(10,18,34,0.34),0_1px_2px_rgba(10,18,34,0.04)] lg:rounded-3xl",
        variant === "panel" && "lg:min-h-[440px]",
      )}
    >
      <div className="relative p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <CompanyLogo name={job.companyName} slug={job.companySlug} size="panel" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-soft uppercase">
              Selected role
            </p>
            <p className="mt-0.5 truncate text-[13.5px] leading-5 font-semibold text-ink">
              {job.companyName}
            </p>
          </div>
        </div>

        <h2
          id={titleId}
          className="mt-5 text-balance text-[1.4rem] leading-[1.16] font-semibold tracking-[-0.035em] text-ink sm:text-[1.55rem]"
        >
          {job.title}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-brand/15 bg-brand-soft px-2.5 text-[10.5px] font-semibold text-brand-strong">
            <Globe2 className="size-3" aria-hidden="true" />
            {job.remoteScopeLabel}
          </span>
          {seniorityLabel ? (
            <span
              className={cn(
                "inline-flex h-6 items-center rounded-full border px-2.5 text-[10.5px] font-semibold",
                getSeniorityTone(job.seniority ?? "unknown"),
              )}
            >
              {seniorityLabel}
            </span>
          ) : null}
          {employmentLabel ? (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-[10.5px] font-medium text-ink-soft">
              <BriefcaseBusiness className="size-3" aria-hidden="true" />
              {employmentLabel}
            </span>
          ) : null}
        </div>

        {location ? (
          <p className="mt-4 flex items-center gap-1.5 text-[12.5px] leading-5 text-ink-soft">
            <MapPin className="size-3.5 shrink-0 text-brand/70" aria-hidden="true" />
            {location}
          </p>
        ) : null}

        <div className="mt-6 border-t border-line/70 pt-5">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
            Technologies
          </p>
          {job.technologies.length > 0 ? (
            <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Technologies">
              {job.technologies.map((technology) => (
                <li
                  key={technology}
                  className="inline-flex h-6 items-center rounded-md border border-line/70 bg-surface px-2 text-[10.5px] font-medium text-ink-soft"
                >
                  {getTechnologyLabel(technology)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-[12.5px] text-ink-soft italic">Not published</p>
          )}
        </div>

        <div className="mt-6">
          {job.applyUrl ? (
            <Button
              asChild
              className="group/apply h-12 w-full rounded-xl bg-brand-strong px-5 text-[14px] font-semibold text-white shadow-[0_14px_26px_-16px_rgba(29,78,216,0.9)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-brand hover:shadow-[0_18px_30px_-16px_rgba(37,99,235,0.9)] focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Apply to ${job.title} at ${job.companyName} (opens in a new tab)`}
              >
                Apply directly
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover/apply:-translate-y-0.5 group-hover/apply:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </a>
            </Button>
          ) : (
            <Button
              type="button"
              disabled
              className="h-12 w-full rounded-xl bg-brand-strong px-5 text-[14px] font-semibold text-white"
            >
              Apply directly
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
