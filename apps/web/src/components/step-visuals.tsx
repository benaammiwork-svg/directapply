"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Lock,
  Radar,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { cn } from "@directapply/ui";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

const careersRoles = [
  {
    title: "Senior Frontend Developer",
    meta: "Remote · Europe · Full-time",
    fresh: true,
  },
  {
    title: "Staff Product Designer",
    meta: "Remote · Europe · Full-time",
    fresh: false,
  },
  {
    title: "Platform Engineer",
    meta: "Hybrid · Berlin · Full-time",
    fresh: false,
  },
  {
    title: "Backend Engineer, Core",
    meta: "Remote · Europe · Full-time",
    fresh: false,
  },
  {
    title: "Data Engineer",
    meta: "Hybrid · Berlin · Full-time",
    fresh: false,
  },
] as const;

const matches = [
  {
    title: "Senior Frontend Developer",
    meta: "Northwind Labs · Remote, Europe",
    score: 94,
    strong: true,
  },
  {
    title: "Staff Product Designer",
    meta: "Halcyon Systems · Remote, Europe",
    score: 81,
    strong: false,
  },
  {
    title: "Backend Engineer, Core",
    meta: "Kestrel Cloud · Remote, Worldwide",
    score: 76,
    strong: false,
  },
] as const;

export function StepVisual({
  step,
  compact = false,
}: {
  step: number;
  compact?: boolean;
}) {
  if (step === 0) return <DiscoverVisual compact={compact} />;
  if (step === 1) return <MatchVisual />;
  return <ApplyVisual />;
}

function DiscoverVisual({ compact }: { compact: boolean }) {
  const reduce = useReducedMotion();
  const roles = compact ? careersRoles.slice(0, 4) : careersRoles;

  return (
    <div className="flex h-full flex-col p-3.5 sm:p-4">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line/80 bg-white shadow-[0_1px_2px_rgba(10,18,34,0.04)]">
        <div className="flex items-center gap-2 border-b border-line/80 bg-surface/60 px-3 py-2">
          <span className="flex gap-1" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-[#dfe5ee]" />
            <span className="size-1.5 rounded-full bg-[#dfe5ee]" />
            <span className="size-1.5 rounded-full bg-[#dfe5ee]" />
          </span>
          <span className="mx-auto flex items-center gap-1 rounded border border-line/70 bg-white px-2 py-0.5 font-mono text-[9px] text-ink-soft">
            <Lock className="size-2.5" aria-hidden="true" />
            northwind.dev/careers
          </span>
          <span className="flex items-center gap-1 text-[8.5px] font-medium text-emerald-600">
            <span className="size-1 rounded-full bg-emerald-500" aria-hidden="true" />
            live
          </span>
        </div>

        <div className="p-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-brand-soft text-[10px] font-semibold text-brand-strong">
              NL
            </span>
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-ink">Northwind Labs</p>
              <p className="text-[9px] text-ink-soft">Careers · 12 open roles</p>
            </div>
            <span className="ml-auto shrink-0 rounded-full border border-line bg-white px-1.5 py-0.5 text-[8px] text-ink-soft">
              careers page
            </span>
          </div>

          <div className="mt-3 space-y-1.5">
            {roles.map((role, index) => (
              <motion.div
                key={role.title}
                initial={reduce ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.1 + index * 0.06, ease }}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border p-2",
                  role.fresh
                    ? "border-brand/25 bg-brand-soft/50"
                    : "border-line/70 bg-white",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-[10.5px] font-medium text-ink">
                    {role.title}
                  </p>
                  <p className="truncate text-[9px] text-ink-soft">{role.meta}</p>
                </div>
                {role.fresh ? (
                  <motion.span
                    initial={reduce ? false : { scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, delay: 0.7, ease }}
                    className="shrink-0 rounded-full bg-brand-strong px-1.5 py-0.5 text-[8px] font-semibold text-white"
                  >
                    New
                  </motion.span>
                ) : (
                  <ArrowUpRight
                    className="size-3 shrink-0 text-ink-soft/40"
                    aria-hidden="true"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line/70 bg-surface/40 px-3 py-2">
          <span className="text-[8.5px] text-ink-soft">Showing {roles.length} of 12 roles</span>
          <span className="flex items-center gap-1 text-[8.5px] font-medium text-ink-soft">
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-brand"
            />
            source: careers page
          </span>
        </div>

        {!reduce ? (
          <motion.span
            aria-hidden="true"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: [0, 342], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 3, repeat: 2, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent shadow-[0_0_14px_rgba(37,99,235,0.45)]"
          />
        ) : null}
      </div>

      <p className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-ink-soft">
        <Radar className="size-3.5 text-brand-strong" aria-hidden="true" />
        Scanning company career pages and ATS boards
      </p>
    </div>
  );
}

function MatchVisual() {
  const reduce = useReducedMotion();
  const filters = ["Remote", "Europe", "React", "Full-time"];

  return (
    <div className="flex h-full flex-col p-3.5 sm:p-4">
      <div className="rounded-xl border border-line/80 bg-surface/60 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink">
            <SlidersHorizontal className="size-3.5 text-brand-strong" aria-hidden="true" />
            Filters
          </span>
          <span className="rounded-full border border-line bg-white px-1.5 py-0.5 text-[8px] text-ink-soft">
            3 active
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filters.map((filter, index) => (
            <motion.span
              key={filter}
              initial={reduce ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.05 + index * 0.05, ease }}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9.5px] font-medium",
                index < 3
                  ? "border-brand/25 bg-brand-soft text-brand-strong"
                  : "border-line bg-white text-ink-soft",
              )}
            >
              {index < 3 ? (
                <Check className="size-2.5" aria-hidden="true" />
              ) : null}
              {filter}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="mt-3 mb-2 flex items-center justify-between">
        <span className="text-[8.5px] font-medium tracking-[0.14em] text-ink-soft uppercase">
          Matching roles
        </span>
        <span className="text-[8.5px] text-ink-soft">3 of 42</span>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.14, ease }}
        className="rounded-xl border border-brand/25 bg-white p-3 shadow-card"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-semibold text-ink">
              {matches[0].title}
            </p>
            <p className="mt-0.5 truncate text-[9px] text-ink-soft">{matches[0].meta}</p>
          </div>
          <MatchRing value={matches[0].score} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {["React", "TypeScript", "Remote"].map((tag) => (
            <span
              key={tag}
              className="rounded border border-line/70 bg-white px-1.5 py-0.5 text-[8.5px] text-ink-soft"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-line/60 pt-1.5">
          <span className="text-[8.5px] text-ink-soft">Careers page source</span>
          <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-brand-strong">
            Apply directly
            <ArrowUpRight className="size-2.5" aria-hidden="true" />
          </span>
        </div>
      </motion.div>

      <div className="mt-1.5 space-y-1.5">
        {matches.slice(1).map((match, index) => (
          <motion.div
            key={match.title}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.2 + index * 0.06, ease }}
            className="flex items-center justify-between gap-2 rounded-lg border border-line/70 bg-white/70 px-2.5 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-[10px] font-medium text-ink">{match.title}</p>
              <p className="truncate text-[8.5px] text-ink-soft">{match.meta}</p>
            </div>
            <span className="shrink-0 rounded-full border border-line bg-white px-1.5 py-0.5 text-[8px] font-medium text-ink-soft">
              {match.score}%
            </span>
          </motion.div>
        ))}
      </div>

      <p className="mt-auto flex items-center gap-1.5 pt-3 text-[10.5px] text-ink-soft">
        <Sparkles className="size-3.5 text-brand-strong" aria-hidden="true" />1
        strong match from 42 indexed roles
      </p>
    </div>
  );
}

function MatchRing({ value }: { value: number }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative grid size-11 shrink-0 place-items-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="#e4e9f1" strokeWidth="3" />
        <motion.circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1, delay: 0.3, ease }}
        />
      </svg>
      <span className="text-[9px] font-semibold text-ink">{value}%</span>
    </div>
  );
}

function ApplyVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="flex h-full flex-col justify-center p-3.5 sm:p-4">
      <div className="rounded-xl border border-line/80 bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="text-[8px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
            DirectApply listing
          </span>
          <span className="inline-flex items-center gap-1 text-[8px] font-medium text-emerald-600">
            <ShieldCheck className="size-2.5" aria-hidden="true" />
            source verified
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] font-semibold text-ink">
          Senior Frontend Developer
        </p>
        <p className="text-[9px] text-ink-soft">Northwind Labs · Remote, Europe</p>
      </div>

      <div className="relative flex h-14 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-brand/40"
        />
        {!reduce ? (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ y: [0, 48], opacity: [0, 1, 0] }}
            transition={{ duration: 1.7, repeat: 2, ease: "easeInOut" }}
            className="absolute top-1 left-[calc(50%-3px)] size-1.5 rounded-full bg-brand-strong"
          />
        ) : null}
        <span className="relative rounded-full border border-brand/20 bg-white px-2.5 py-1 text-[8.5px] font-medium text-brand-strong shadow-[0_1px_2px_rgba(10,18,34,0.05)]">
          opening the original application
        </span>
      </div>

      <div className="rounded-xl border border-emerald-200/70 bg-white p-3">
        <div className="flex items-center gap-1.5 border-b border-line/70 pb-2">
          <Lock className="size-2.5 text-ink-soft" aria-hidden="true" />
          <span className="font-mono text-[8.5px] text-ink-soft">northwind.dev/apply</span>
          <span className="ml-auto inline-flex items-center gap-0.5 text-[8px] font-medium text-emerald-600">
            <Check className="size-2.5" aria-hidden="true" />
            employer site
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded bg-surface text-[8.5px] font-semibold text-ink-soft">
            NL
          </span>
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold text-ink">Application</p>
            <p className="truncate text-[8.5px] text-ink-soft">
              Senior Frontend Developer
            </p>
          </div>
          <motion.span
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4, delay: 0.45, type: "spring", stiffness: 300, damping: 20 }}
            className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"
          >
            <Check className="size-3" aria-hidden="true" />
          </motion.span>
        </div>

        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between rounded border border-line/70 bg-surface/40 px-2 py-1.5">
            <span className="text-[8.5px] text-ink-soft">Full name</span>
            <span className="text-[8.5px] font-medium text-ink">Jordan Lee</span>
          </div>
          <div className="flex items-center justify-between rounded border border-line/70 bg-surface/40 px-2 py-1.5">
            <span className="text-[8.5px] text-ink-soft">Email</span>
            <span className="text-[8.5px] font-medium text-ink">jordan@email.com</span>
          </div>
          <div className="flex items-center justify-between rounded border border-line/70 bg-surface/40 px-2 py-1.5">
            <span className="text-[8.5px] text-ink-soft">Portfolio</span>
            <span className="text-[8.5px] font-medium text-ink">jordanlee.dev</span>
          </div>
        </div>

        <div className="mt-2 flex h-6 items-center justify-center rounded-md bg-ink text-[9px] font-medium text-white">
          Submit application
        </div>
      </div>

      <p className="mt-2.5 text-center text-[9.5px] text-ink-soft">
        You continue on the employer&apos;s own site.
      </p>
    </div>
  );
}
