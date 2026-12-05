import { ArrowUpRight, MapPin } from "lucide-react";

import type { JobListItem } from "@directapply/db/jobs";
import { Badge, Button } from "@directapply/ui";

export function JobRow({ job }: { job: JobListItem }) {
  return (
    <article className="rounded-2xl border border-line/90 bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.04)] sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-brand/15 bg-brand-soft text-brand-strong"
            >
              {job.remoteScopeLabel}
            </Badge>
            {job.locationRaw ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-soft">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {job.locationRaw}
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 text-balance text-[17px] leading-snug font-semibold tracking-[-0.02em] text-ink">
            {job.title}
          </h3>
          <p className="mt-1 text-[13px] text-ink-soft">{job.companyName}</p>
        </div>

        {job.applyUrl ? (
          <Button asChild size="sm" className="w-full shrink-0 sm:w-auto">
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Apply directly for ${job.title} at ${job.companyName}`}
            >
              Apply directly
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        ) : (
          <span className="text-[12px] text-ink-soft">
            Apply link unavailable
          </span>
        )}
      </div>
    </article>
  );
}
