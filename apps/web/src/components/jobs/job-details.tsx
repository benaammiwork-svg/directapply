import type { ReactNode } from "react";
import type { JobWithPosted } from "@/lib/jobs/posted";
import { Button, cn } from "@directapply/ui";
import { ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";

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
  job: JobWithPosted;
  variant: "panel" | "inline";
};

type FactItem = {
  key: string;
  label: string;
  value: string;
  detail?: string;
  icon: typeof Clock3;
};

export function JobDetails({ job, variant }: JobDetailsProps) {
  const { location, countries } = getJobLocationDisplay(job);
  const experience = formatExperienceRange(
    job.experienceMinYears,
    job.experienceMaxYears,
  );
  const posted = job.posted;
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
    posted
      ? {
          key: "posted",
          label: "Posted",
          value: posted.relative,
          detail: posted.absolute,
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
        "relative overflow-hidden rounded-2xl border border-line/90 bg-white shadow-[0_22px_54px_-38px_rgba(10,18,34,0.34),0_1px_2px_rgba(10,18,34,0.04)]",
        variant === "panel" &&
          "lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100vh-3rem)] lg:flex-col",
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand via-mint to-violet"
      />
      <div
        data-job-details-scroll={variant}
        className={cn(
          "relative p-5",
          variant === "panel" &&
            "jobs-details-scroll lg:min-h-0 lg:flex-1 lg:overflow-y-auto",
        )}
      >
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
          className="mt-3.5 text-balance text-[1.35rem] leading-[1.14] font-semibold tracking-[-0.035em] text-ink sm:text-[1.48rem]"
        >
          {job.title}
        </h2>

        <JobBadges job={job} size="panel" className="mt-2.5" />

        {facts.length > 0 ? (
          <dl
            className={cn(
              "mt-3.5 grid gap-x-5 gap-y-3 border-y border-line/80 py-3",
              facts.length === 1 ? "grid-cols-1" : "grid-cols-2",
            )}
          >
            {facts.map((fact) => (
              <Fact
                key={fact.key}
                icon={fact.icon}
                label={fact.label}
                detail={fact.detail}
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
            className="mt-3 text-[11px] leading-[1.55] text-pretty text-ink-soft"
          >
            {technologyLine}
          </p>
        ) : null}

        {description ? (
          <div className="mt-3 border-t border-line/80 pt-3">
            <DescriptionExcerpt text={description} id={descriptionId} />
          </div>
        ) : null}

        {applyHref ? (
          <div className="mt-4">
            <Button
              asChild
              className="h-10 w-full rounded-xl bg-brand-strong px-5 text-[12.5px] font-semibold text-white shadow-[0_12px_24px_-18px_rgba(29,78,216,0.8)] transition-colors duration-150 hover:bg-brand focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <a
                href={applyHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Apply to ${job.title} at ${job.companyName} (opens in a new tab)`}
              >
                Apply directly
                <ArrowUpRight className="size-4" aria-hidden="true" />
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
  detail,
  className,
  children,
}: {
  icon: typeof Clock3;
  label: string;
  detail: string | undefined;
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
        {detail ? (
          <span
            data-job-posted-absolute
            className="mt-0.5 block text-[9.5px] leading-4 font-normal text-ink-soft/75"
          >
            {detail}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
