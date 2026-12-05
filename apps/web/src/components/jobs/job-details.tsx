import type { JobListItem } from "@directapply/db/jobs";
import type { ReactNode } from "react";
import { Badge, Button, cn } from "@directapply/ui";
import {
  ArrowUpRight,
  CalendarDays,
  Globe2,
  MapPin,
  type LucideIcon,
} from "lucide-react";

import {
  getLocationLabel,
  getMonogramInitials,
  getMonogramTone,
  getPostedDateLabel,
} from "./job-view";

type JobDetailsProps = {
  job: JobListItem;
  variant: "panel" | "inline";
};

export function JobDetails({ job, variant }: JobDetailsProps) {
  const location = getLocationLabel(job.locationRaw);
  const detailsId = `job-details-${variant}-${job.id}`;
  const titleId = `${detailsId}-title`;
  const noteId = `${detailsId}-apply-note`;

  // posted_at is not part of the current read model. Every fixture row is null,
  // so the honest fallback is the only date this panel can show.
  const postedLabel = getPostedDateLabel(null);

  return (
    <article
      id={detailsId}
      aria-labelledby={titleId}
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "job-panel-enter relative overflow-hidden rounded-2xl border border-line/90 bg-white shadow-[0_22px_54px_-36px_rgba(10,18,34,0.34),0_1px_2px_rgba(10,18,34,0.04)] xl:rounded-3xl",
        variant === "panel" && "xl:min-h-[510px]",
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(120%_100%_at_100%_0%,rgba(37,99,235,0.10),rgba(94,234,212,0.06)_44%,transparent_72%)]"
      />

      <div className="relative p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className={cn(
              "grid size-14 shrink-0 place-items-center rounded-2xl border text-lg font-semibold tracking-[-0.03em] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
              getMonogramTone(job.companyName),
            )}
          >
            {getMonogramInitials(job.companyName)}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-soft uppercase">
              Selected role
            </p>
            <p className="mt-1 text-[13.5px] leading-5 font-medium text-ink">
              {job.companyName}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="h-6 gap-1.5 rounded-full border-brand/15 bg-brand-soft px-2.5 text-[10.5px] font-semibold text-brand-strong"
          >
            <Globe2 className="size-3" aria-hidden="true" />
            {job.remoteScopeLabel}
          </Badge>
          <span className="text-[10.5px] font-medium text-ink-soft">
            Direct from the source
          </span>
        </div>

        <h2
          id={titleId}
          className="mt-5 text-balance text-[1.35rem] leading-[1.2] font-semibold tracking-[-0.03em] text-ink sm:text-[1.5rem]"
        >
          {job.title}
        </h2>

        <dl className="mt-6 divide-y divide-line/70 border-y border-line/70">
          {location ? (
            <MetaRow icon={MapPin} label="Location">
              {location}
            </MetaRow>
          ) : null}
          <MetaRow icon={CalendarDays} label="Published">
            {postedLabel}
          </MetaRow>
          <MetaRow icon={Globe2} label="Source">
            From the company&apos;s careers page
          </MetaRow>
        </dl>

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
                aria-label={`Apply directly to ${job.title} at ${job.companyName} (opens in a new tab)`}
                aria-describedby={noteId}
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
              aria-describedby={noteId}
              className="h-12 w-full rounded-xl bg-brand-strong px-5 text-[14px] font-semibold text-white"
            >
              Apply directly
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
          )}
          <p
            id={noteId}
            className="mt-3 text-center text-[11px] leading-5 text-ink-soft"
          >
            {job.applyUrl
              ? "Opens the employer's own application page in a new tab."
              : "The application link is unavailable for this listing."}
          </p>
        </div>
      </div>
    </article>
  );
}

function MetaRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3 py-3.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface text-brand-strong ring-1 ring-line/70">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-[13px] leading-5 text-ink">{children}</dd>
      </div>
    </div>
  );
}