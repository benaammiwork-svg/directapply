"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Clock, Globe2, MapPin } from "lucide-react";
import { cn } from "@directapply/ui";
import type { SampleJob, WorkMode } from "@/lib/sample-jobs";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

const workModeStyles: Record<WorkMode, string> = {
  Remote: "border-emerald-200/80 bg-emerald-50/80 text-emerald-700",
  Hybrid: "border-amber-200/80 bg-amber-50/80 text-amber-700",
  "On-site": "border-slate-200 bg-slate-50 text-slate-600",
};

export function JobCard({ job, index = 0 }: { job: SampleJob; index?: number }) {
  const reduce = useReducedMotion();

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        delay: reduce ? 0 : Math.min(index, 5) * 0.08,
        ease,
      }}
      whileHover={
        reduce
          ? {}
          : { y: -6, transition: { duration: 0.25, ease } }
      }
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/90 bg-white p-5 shadow-[0_1px_2px_rgba(10,18,34,0.04)] transition-[border-color,box-shadow] duration-300 hover:border-brand/30 hover:shadow-card"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "grid size-10 place-items-center rounded-xl text-[12px] font-semibold transition-transform duration-300 group-hover:-translate-y-0.5",
            job.logoClassName,
          )}
          aria-hidden="true"
        >
          {job.initials}
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
            workModeStyles[job.workMode],
          )}
        >
          {job.workMode === "Remote" ? (
            <span className="size-1 rounded-full bg-emerald-500" aria-hidden="true" />
          ) : null}
          {job.workMode}
        </span>
      </div>

      <h3 className="mt-4 text-[15px] leading-snug font-semibold tracking-[-0.015em] text-ink">
        {job.title}
      </h3>
      <p className="mt-1 text-[12.5px] text-ink-soft">{job.company}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {job.stack.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-line/80 bg-surface/70 px-1.5 py-0.5 text-[10px] font-medium text-ink-soft transition-colors duration-300 group-hover:border-line group-hover:bg-surface"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 space-y-1.5">
        <p className="flex items-center gap-1.5 text-[11.5px] text-ink-soft">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          {job.location}
        </p>
        <p className="flex items-center gap-1.5 text-[11.5px] text-ink-soft">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          {job.posted} · {job.employment}
        </p>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center gap-2 border-t border-line/70 pt-3">
          <span className="flex min-w-0 shrink items-center gap-1 text-[10px] text-ink-soft">
            <Globe2 className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">Careers page</span>
          </span>
          <span
            aria-hidden="true"
            className="relative h-px min-w-4 flex-1 overflow-hidden bg-line/70"
          >
            <span className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-gradient-to-r from-brand/60 to-cyan-500/40 transition-transform duration-500 group-hover:scale-x-100" />
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-brand-strong">
            Apply directly
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
