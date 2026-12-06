import type { ReactNode } from "react";
import type { JobListItem } from "@directapply/db/jobs";
import { Button, cn } from "@directapply/ui";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";

import {
  formatTechnologyLine,
  getJobDescription,
  getJobLocationDisplay,
  getSafeApplyHref,
} from "@/lib/jobs/display";
import { formatExperienceRange } from "@/lib/jobs/experience";

import { CompanyLogo } from "./company-logo";
import { DescriptionExcerpt } from "./description-excerpt";
import { JobBadges } from "./job-badges";

type JobDetailsProps = {
  job: JobListItem;
  variant: "panel" | "inline";
};

type FactItem = {
  key: string;
  label: string;
  value: string;
  icon: typeof Clock3;
};

function formatFirstSeen(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function JobDetails({ job, variant }: JobDetailsProps) {
  const { location, countries } = getJobLocationDisplay(job);
  const experience = formatExperienceRange(
    job.experienceMinYears,
    job.experienceMaxYears,
  );
  const firstSeen = formatFirstSeen(job.firstSeenAt);
  const locationDisplay =
    [location, countries.map((country) => country.name).join(", ")]
      .filter(Boolean)
      .join(" · ") || null;
  const technologyLine = formatTechnologyLine(job.technologies);
  const description = getJobDescription(job);
  const applyHref = getSafeApplyHref(job.applyUrl);
  const detailsId = `job-details-${variant}-${job.id}`;
  const titleId = `${detailsId}-title`;
  const descriptionId = `${detailsId}-description`;

  const facts: FactItem[] = [
    experience
      ? { key: "experience", label: "Experience", value: experience, icon: Clock3 }
      : null,
    locationDisplay
      ? {
          key: "location",
          label: "Location",
          value: locationDisplay,
          icon: MapPin,
        }
      : null,
    firstSeen
      ? {
          key: "first-seen",
          label: "First seen",
          value: firstSeen,
          icon: CalendarDays,
        }
      : null,
  ].filter((fact): fact is FactItem => fact !== null);

  return (
    <article
      id={detailsId}
      data-job-details={variant}
      aria-labelledby={titleId}
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "job-panel-enter relative overflow-hidden rounded-2xl border border-line/90 bg-white shadow-[0_22px_54px_-38px_rgba(10,18,34,0.34),0_1px_2px_rgba(10,18,34,0.04)]",
        variant === "panel" && "lg:rounded-3xl",
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand via-mint to-violet"
      />
      <div className="relative p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-3">
          <CompanyLogo
            name={job.companyName}
            slug={job.companySlug}
            size="panel"
          />
          <p className="min-w-0 truncate text-[13.5px] leading-5 font-semibold text-ink">
            {job.companyName}
          </p>
        </div>

        <h2
          id={titleId}
          className="mt-4 text-balance text-[1.42rem] leading-[1.14] font-semibold tracking-[-0.035em] text-ink sm:text-[1.55rem]"
        >
          {job.title}
        </h2>

        <JobBadges job={job} size="panel" className="mt-3" />

        {facts.length > 0 ? (
          <dl
            className={cn(
              "mt-5 grid gap-x-5 gap-y-3.5 border-y border-line/80 py-3.5",
              facts.length === 1 ? "grid-cols-1" : "grid-cols-2",
            )}
          >
            {facts.map((fact) => (
              <Fact
                key={fact.key}
                icon={fact.icon}
                label={fact.label}
                className={facts.length === 1 ? "col-span-1" : ""}
              >
                {fact.value}
              </Fact>
            ))}
          </dl>
        ) : null}

        {technologyLine ? (
          <p
            data-job-tech-line
            aria-label={`Technologies: ${technologyLine}`}
            className="mt-3.5 text-[11px] leading-[1.6] text-pretty text-ink-soft"
          >
            {technologyLine}
          </p>
        ) : null}

        {description ? (
          <div className="mt-4 border-t border-line/80 pt-4">
            <h3 className="text-[9.5px] font-semibold tracking-[0.15em] text-ink-soft uppercase">
              About this role
            </h3>
            <DescriptionExcerpt text={description} id={descriptionId} />
          </div>
        ) : null}

        {applyHref ? (
          <div className="mt-5">
            <Button
              asChild
              className="group/apply h-11 w-full rounded-xl bg-ink px-5 text-[13px] font-semibold text-white shadow-[0_14px_26px_-18px_rgba(10,18,34,0.9)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-brand-strong hover:shadow-[0_18px_30px_-16px_rgba(29,78,216,0.7)] focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <a
                href={applyHref}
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
          </div>
        ) : null}
      </div>
    </article>
  );
}

function Fact({
  icon: Icon,
  label,
  className,
  children,
}: {
  icon: typeof Clock3;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="flex items-center gap-1 text-[9px] font-semibold tracking-[0.12em] text-ink-soft/65 uppercase">
        <Icon className="size-3" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1 text-[11.5px] leading-[1.45] font-medium text-pretty text-ink">
        {children}
      </dd>
    </div>
  );
}
