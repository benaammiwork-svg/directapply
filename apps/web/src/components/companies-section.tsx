"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Building2, Check, FileCheck2, Globe2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@directapply/ui";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

const checks = [
  "Candidates land on the page you already maintain.",
  "Applications reach your own ATS, not a third-party inbox.",
  "Listings stay attributed to your company, not an aggregator.",
] as const;

type JourneyStage = {
  icon: LucideIcon;
  title: string;
  caption: string;
  activeClass: string;
};

const journey: ReadonlyArray<JourneyStage> = [
  {
    icon: Building2,
    title: "Company careers page",
    caption: "The original source",
    activeClass: "bg-brand-soft text-brand-strong",
  },
  {
    icon: Globe2,
    title: "DirectApply discovery",
    caption: "Indexed, deduplicated, linked",
    activeClass: "bg-ink text-white",
  },
  {
    icon: FileCheck2,
    title: "Original application",
    caption: "Submitted with the employer",
    activeClass: "bg-emerald-50 text-emerald-600",
  },
];

export function CompaniesSection() {
  const reduce = useReducedMotion();
  const journeyRef = useRef<HTMLDivElement>(null);
  const inView = useInView(journeyRef, { margin: "-25% 0px -25% 0px" });
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setStage((current) => (current + 1) % journey.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const activeStage = reduce ? journey.length - 1 : stage;
  const complete = activeStage === journey.length - 1;

  return (
    <section id="companies" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease }}
          className="grid items-center gap-10 rounded-3xl border border-line bg-white p-7 shadow-[0_1px_2px_rgba(10,18,34,0.04)] sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:p-12"
        >
          <div>
            <SectionHeading
              eyebrow="For companies"
              title="Your careers page is the destination."
              description="DirectApply surfaces the roles you already publish and hands candidates back to your own application. No duplicate listing, no middle layer."
            />
            <motion.ul
              initial={reduce ? false : "hidden"}
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
              }}
              className="mt-6 space-y-2.5"
            >
              {checks.map((check) => (
                <motion.li
                  key={check}
                  variants={{
                    hidden: { opacity: 0, x: -8 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
                  }}
                  className="flex items-start gap-2.5 text-[13px] text-ink-soft"
                >
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <Check className="size-2.5" aria-hidden="true" />
                  </span>
                  {check}
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <div
            ref={journeyRef}
            aria-hidden="true"
            className="relative rounded-2xl border border-line/80 bg-surface/60 p-4 sm:p-5"
          >
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(60%_45%_at_65%_15%,rgba(37,99,235,0.07),transparent_70%)]" />

            <div className="relative">
              {journey.map((item, index) => (
                <div key={item.title}>
                  <JourneyCard stage={item} active={activeStage === index} />
                  {index < journey.length - 1 ? (
                    <JourneyConnector
                      active={activeStage > index}
                      live={!reduce && inView}
                    />
                  ) : null}
                </div>
              ))}
            </div>

            <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-3">
              <span className="flex min-w-0 items-center gap-1.5 text-[10.5px] text-ink-soft">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full transition-colors duration-500",
                    complete ? "bg-emerald-500" : "bg-brand-strong",
                  )}
                />
                <span className="truncate">
                  {complete
                    ? "Application handed to the employer"
                    : "One role, one source, one handoff"}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-ink-soft">
                0{activeStage + 1} / 0{journey.length}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function JourneyCard({ stage, active }: { stage: JourneyStage; active: boolean }) {
  const Icon = stage.icon;

  return (
    <motion.div
      initial={false}
      animate={{ scale: active ? 1 : 0.99 }}
      transition={{ duration: 0.45, ease }}
      className={cn(
        "relative flex items-center gap-3 rounded-xl border p-3 transition-colors duration-500",
        active
          ? "border-brand/30 bg-white shadow-card"
          : "border-line/80 bg-white",
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-500",
          active ? stage.activeClass : "bg-surface text-ink-soft/80",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p
          className={cn(
            "text-[12.5px] font-semibold transition-colors duration-500",
            active ? "text-ink" : "text-ink-soft",
          )}
        >
          {stage.title}
        </p>
        <p className="text-[10.5px] text-ink-soft/90">{stage.caption}</p>
      </div>
      <motion.span
        initial={false}
        animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.75 }}
        transition={{ duration: 0.35, ease }}
        className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong"
      >
        <Check className="size-3" />
      </motion.span>
    </motion.div>
  );
}

function JourneyConnector({ active, live }: { active: boolean; live: boolean }) {
  return (
    <div className="relative flex h-8 justify-center">
      <span className="absolute inset-y-0 w-px bg-line" />
      <motion.span
        initial={false}
        animate={{ scaleY: active ? 1 : 0 }}
        transition={{ duration: 0.45, ease }}
        className="absolute inset-y-0 w-px origin-top bg-gradient-to-b from-brand-strong to-cyan-500"
      />
      {active && live ? (
        <span className="absolute top-0 left-[calc(50%-3px)]">
          <motion.span
            initial={false}
            animate={{ y: [0, 26], opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            className="block size-1.5 rounded-full bg-brand-strong shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
          />
        </span>
      ) : null}
    </div>
  );
}
