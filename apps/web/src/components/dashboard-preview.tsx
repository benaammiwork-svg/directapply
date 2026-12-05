"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Globe2, Lock, ShieldCheck } from "lucide-react";
import { cn } from "@directapply/ui";
import { sampleJobs, type SampleJob } from "@/lib/sample-jobs";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

export function DashboardPreview() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "-10% 0px -10% 0px" });
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setActive((current) => (current + 1) % sampleJobs.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Preview of the DirectApply explorer: four fictional sample jobs, each showing its company careers page as the source and a link to apply directly."
      className="relative"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(60%_55%_at_65%_20%,rgba(37,99,235,0.18),transparent_70%)] blur-2xl"
      />

      <div className="relative rounded-[26px] border border-white/60 bg-white/60 p-1.5 shadow-float backdrop-blur-sm">
        <div className="overflow-hidden rounded-[20px] border border-line/80 bg-white">
          <div className="flex items-center gap-3 border-b border-line/80 bg-surface/70 px-4 py-2.5">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#dfe5ee]" />
              <span className="size-2.5 rounded-full bg-[#dfe5ee]" />
              <span className="size-2.5 rounded-full bg-[#dfe5ee]" />
            </div>
            <div className="mx-auto flex items-center gap-1.5 rounded-md border border-line/70 bg-white px-2.5 py-1 font-mono text-[10.5px] text-ink-soft">
              <Lock className="size-3" aria-hidden="true" />
              directapply.app/explore
            </div>
            <span className="hidden rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-ink-soft sm:inline">
              Demo data
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
            <div>
              <p className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
                Explore opportunities
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                Fictional sample listings for this preview
              </p>
            </div>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-[10.5px] text-ink-soft">
              <span
                aria-hidden="true"
                className="pulse-dot size-1.5 rounded-full bg-emerald-500"
              />
              Synced today
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 px-4 pb-3">
            {["All roles", "Remote", "Engineering"].map((filter, index) => (
              <span
                key={filter}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10.5px] font-medium",
                  index === 0
                    ? "border-ink/10 bg-ink text-white"
                    : "border-line bg-white text-ink-soft",
                )}
              >
                {filter}
              </span>
            ))}
          </div>

          <div className="space-y-2 px-3 pb-3">
            {sampleJobs.map((job, index) => (
              <PreviewRow
                key={job.id}
                job={job}
                index={index}
                active={active === index}
                reduce={Boolean(reduce)}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 border-t border-line/80 bg-surface/60 px-4 py-2.5 text-[10.5px] text-ink-soft">
            <Globe2 className="size-3.5 shrink-0" aria-hidden="true" />
            Each listing links to the employer&apos;s application page.
          </div>
        </div>
      </div>

      <motion.div
        className="absolute -bottom-7 right-4 hidden lg:block"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 1.05, ease }}
      >
        <div className="float-slow">
          <FloatChip
            icon={<ShieldCheck className="size-4" aria-hidden="true" />}
            title="Source verified"
            caption="Careers page or ATS"
          />
        </div>
      </motion.div>
    </div>
  );
}

function PreviewRow({
  job,
  index,
  active,
  reduce,
}: {
  job: SampleJob;
  index: number;
  active: boolean;
  reduce: boolean;
}) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: reduce ? 0 : 0.5 + index * 0.09, ease }}
      className={cn(
        "group/row relative rounded-xl border p-3 pl-3.5 transition-colors duration-500",
        active
          ? "border-brand/25 bg-brand-soft/55"
          : "border-line/80 bg-white hover:border-line hover:bg-surface/50",
      )}
    >
      {active ? (
        <motion.span
          aria-hidden="true"
          layoutId="preview-active-bar"
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
          className="absolute top-3 bottom-3 left-0 w-[2.5px] rounded-full bg-brand"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <div
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg text-[11px] font-semibold transition-transform duration-500",
            job.logoClassName,
            active ? "scale-105" : "scale-100",
          )}
          aria-hidden="true"
        >
          {job.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-ink">
            {job.title}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-ink-soft">
            {job.company} · {job.location}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {[job.workMode, job.employment, ...job.stack.slice(0, 2)].map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-line/70 bg-white px-1.5 py-0.5 text-[9.5px] font-medium text-ink-soft"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2 border-t border-line/60 pt-2">
        <span className="flex min-w-0 shrink items-center gap-1 text-[10px] text-ink-soft">
          <Globe2 className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{job.sourceLabel}</span>
        </span>
        <span
          aria-hidden="true"
          className="relative mx-0.5 h-px min-w-3 flex-1 overflow-hidden bg-line/80"
        >
          <motion.span
            initial={false}
            animate={{ scaleX: active ? 1 : 0 }}
            transition={{ duration: 0.8, ease }}
            className="absolute inset-y-0 left-0 w-full origin-left bg-gradient-to-r from-brand/70 via-brand/40 to-cyan-500/40"
          />
        </span>
        <span className="group/apply inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-medium text-brand-strong">
          <span className="relative">
            Apply directly
            <span
              aria-hidden="true"
              className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-brand-strong/50 transition-transform duration-300 group-hover/row:scale-x-100"
            />
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-3 transition-transform duration-300 group-hover/row:-translate-y-0.5 group-hover/row:translate-x-0.5"
          />
        </span>
      </div>
    </motion.div>
  );
}

function FloatChip({
  icon,
  title,
  caption,
}: {
  icon: ReactNode;
  title: string;
  caption: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-line/80 bg-white/95 p-2.5 pr-4 shadow-float backdrop-blur">
      <span className="relative grid size-9 place-items-center rounded-xl bg-brand-soft text-brand-strong">
        <span
          aria-hidden="true"
          className="ping-soft absolute size-2 rounded-full bg-brand-strong/30"
        />
        <span className="relative">{icon}</span>
      </span>
      <span>
        <span className="block text-[11.5px] font-semibold text-ink">{title}</span>
        <span className="block text-[10.5px] text-ink-soft">{caption}</span>
      </span>
    </div>
  );
}
