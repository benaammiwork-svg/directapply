import type { ReactNode } from "react";
import type { JobListItem } from "@directapply/db/jobs";
import {
  getTechnology,
  getTechnologyCategoryLabel,
  type TechnologyCategory,
} from "@directapply/db/technologies";
import { Button, cn } from "@directapply/ui";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Globe2,
  MapPin,
} from "lucide-react";

import { formatExperienceRange } from "@/lib/jobs/experience";
import {
  getCountryInfo,
  getEmploymentTypeLabel,
  getSeniorityLabel,
  getSeniorityTone,
} from "@/lib/jobs/taxonomy";

import { CompanyLogo } from "./company-logo";
import { getLocationLabel } from "./job-view";

type JobDetailsProps = {
  job: JobListItem;
  variant: "panel" | "inline";
};

function formatFirstSeen(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function JobDetails({ job, variant }: JobDetailsProps) {
  const location = getLocationLabel(job.locationRaw);
  const employmentLabel = getEmploymentTypeLabel(job.employmentType);
  const seniorityLabel = getSeniorityLabel(job.seniority);
  const experience = formatExperienceRange(
    job.experienceMinYears,
    job.experienceMaxYears,
  );
  const firstSeen = formatFirstSeen(job.firstSeenAt);
  const countries = job.countryCodes.map(getCountryInfo);
  const detailsId = `job-details-${variant}-${job.id}`;
  const titleId = `${detailsId}-title`;
  const technologyGroups: {
    category: TechnologyCategory;
    items: string[];
  }[] = [];
  for (const slug of job.technologies) {
    const technology = getTechnology(slug);
    if (!technology) continue;
    const existing = technologyGroups.find(
      (group) => group.category === technology.category,
    );
    if (existing) {
      existing.items.push(technology.label);
    } else {
      technologyGroups.push({
        category: technology.category,
        items: [technology.label],
      });
    }
  }

  return (
    <article
      id={detailsId}
      aria-labelledby={titleId}
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "job-panel-enter relative overflow-hidden rounded-2xl border border-line/90 bg-white shadow-[0_22px_54px_-38px_rgba(10,18,34,0.34),0_1px_2px_rgba(10,18,34,0.04)] lg:rounded-3xl",
        variant === "panel" && "lg:min-h-[440px]",
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand via-mint to-violet"
      />
      <div className="relative p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <CompanyLogo name={job.companyName} slug={job.companySlug} size="panel" />
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold tracking-[0.17em] text-ink-soft uppercase">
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
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-mint-strong/20 bg-mint-soft px-2.5 text-[10.5px] font-semibold text-mint-strong">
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

        <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3 border-y border-line/70 py-4">
          <Fact icon={Clock3} label="Experience">
            {experience ?? <span className="italic text-ink-soft">Not published</span>}
          </Fact>
          <Fact icon={CalendarDays} label="First seen">
            {firstSeen ?? <span className="italic text-ink-soft">Not published</span>}
          </Fact>
          <Fact icon={MapPin} label="Location" className="col-span-2">
            {location ? (
              <span>
                {location}
                {countries.length > 0 ? (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {countries.map((country) => (
                      <span
                        key={country.code}
                        className="inline-flex items-center gap-1 rounded-md border border-line/70 bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-soft"
                      >
                        <span aria-hidden="true">{country.flag}</span>
                        {country.name}
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
            ) : countries.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {countries.map((country) => (
                  <span
                    key={country.code}
                    className="inline-flex items-center gap-1 rounded-md border border-line/70 bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-soft"
                  >
                    <span aria-hidden="true">{country.flag}</span>
                    {country.name}
                  </span>
                ))}
              </span>
            ) : (
              <span className="italic text-ink-soft">Not published</span>
            )}
          </Fact>
        </dl>

        <div className="mt-5">
          <p className="text-[9.5px] font-semibold tracking-[0.15em] text-ink-soft uppercase">
            Technologies
          </p>
          {technologyGroups.length > 0 ? (
            <div className="mt-2.5 space-y-2">
              {technologyGroups.map((group) => (
                <div key={group.category}>
                  <p className="text-[9px] font-medium tracking-[0.08em] text-ink-soft/60 uppercase">
                    {getTechnologyCategoryLabel(group.category)}
                  </p>
                  <ul
                    className="mt-1 flex flex-wrap gap-1"
                    aria-label={`${getTechnologyCategoryLabel(group.category)} technologies`}
                  >
                    {group.items.map((technology) => (
                      <li
                        key={technology}
                        className="inline-flex h-5.5 items-center rounded-md border border-line/70 bg-surface px-1.5 text-[10px] font-medium text-ink-soft"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[12.5px] text-ink-soft italic">Not published</p>
          )}
        </div>

        <div className="mt-6">
          {job.applyUrl ? (
            <Button
              asChild
              className="group/apply h-11 w-full rounded-xl bg-ink px-5 text-[13.5px] font-semibold text-white shadow-[0_14px_26px_-18px_rgba(10,18,34,0.9)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-brand-strong hover:shadow-[0_18px_30px_-16px_rgba(29,78,216,0.7)] focus-visible:ring-4 focus-visible:ring-ring/40"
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
              className="h-11 w-full rounded-xl bg-ink px-5 text-[13.5px] font-semibold text-white"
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
      <dd className="mt-1 text-[11.5px] leading-4.5 font-medium text-ink">
        {children}
      </dd>
    </div>
  );
}
