import type { JobListItem } from "@directapply/db/jobs";
import { cn } from "@directapply/ui";

import { getJobMetaLabels } from "@/lib/jobs/display";
import { getSeniorityTone } from "@/lib/jobs/taxonomy";

type JobBadgesProps = {
  job: JobListItem;
  size?: "card" | "panel";
  className?: string;
};

export function JobBadges({ job, size = "card", className }: JobBadgesProps) {
  const labels = getJobMetaLabels(job);
  if (labels.length === 0) return null;

  return (
    <span
      data-job-badges
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {labels.map((meta) => (
        <span
          key={meta.kind}
          data-job-meta={meta.kind}
          className={cn(
            "inline-flex items-center rounded-full border font-medium whitespace-nowrap",
            size === "card"
              ? "h-5 px-2 text-[10px]"
              : "h-6 px-2.5 text-[10.5px]",
            "border-line bg-surface text-ink-soft",
            meta.kind === "seniority" &&
              getSeniorityTone(job.seniority ?? "unknown"),
          )}
        >
          {meta.label}
        </span>
      ))}
    </span>
  );
}
