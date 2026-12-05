"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { FileCheck2, Radar, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { StepVisual } from "@/components/step-visuals";
import { cn } from "@directapply/ui";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

type Step = {
  number: string;
  icon: LucideIcon;
  title: string;
  body: string;
};

const steps: ReadonlyArray<Step> = [
  {
    number: "01",
    icon: Radar,
    title: "Discover opportunities",
    body: "Company career pages and ATS boards are monitored continuously, so new roles surface without the aggregator noise.",
  },
  {
    number: "02",
    icon: SlidersHorizontal,
    title: "Find the right match",
    body: "Filter by role, stack, location and remote eligibility to focus on the openings that actually fit.",
  },
  {
    number: "03",
    icon: FileCheck2,
    title: "Apply on the company website",
    body: "Continue to the original posting and apply with the employer directly. Nothing sits in between.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24">
      <StoryDesktop />
      <StoryMobile />
    </section>
  );
}

function StoryDesktop() {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.34 ? 0 : value < 0.68 ? 1 : 2;
    setActive((current) => (current === next ? current : next));
  });

  // Without motion, show the final step and the full checklist; the scroll
  // position no longer decides what is visible.
  const shown = reduce ? steps.length - 1 : active;

  return (
    <div
      className="hidden lg:block"
      data-story="desktop"
      data-active-step={shown}
    >
      <div ref={containerRef} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/3 h-[420px] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(37,99,235,0.06),transparent_70%)]"
          />
          <div className="relative mx-auto w-full max-w-6xl px-8">
            <div className="grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-center gap-16">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-strong uppercase">
                  How it works
                </p>
                <h2 className="mt-3 text-[2.45rem] leading-[1.06] font-semibold tracking-[-0.035em] text-ink">
                  Three steps.
                  <br />
                  One direct path.
                </h2>
                <p className="mt-4 max-w-sm text-[13.5px] leading-7 text-ink-soft">
                  A quieter way to look for work: fewer listings, better sources,
                  and an application that ends with the employer.
                </p>

                <div className="relative mt-9">
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-[7px] w-px bg-line"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{ height: `${((shown + 1) / steps.length) * 100}%` }}
                    transition={{ duration: 0.55, ease }}
                    className="absolute top-2 left-[7px] w-px origin-top bg-brand-strong"
                  />

                  <ol className="space-y-7">
                    {steps.map((step, index) => {
                      const isActive = shown === index;
                      return (
                        <li
                          key={step.number}
                          aria-current={isActive ? "step" : undefined}
                          className="relative pl-9"
                        >
                          <span
                            className={cn(
                              "absolute top-0.5 left-0 grid size-4 place-items-center rounded-full border-2 bg-white transition-colors duration-500",
                              isActive ? "border-brand-strong" : "border-line",
                            )}
                          >
                            <motion.span
                              initial={false}
                              animate={{ scale: isActive ? 1 : 0 }}
                              transition={{ duration: 0.3, ease }}
                              className="size-1.5 rounded-full bg-brand-strong"
                            />
                          </span>

                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-soft">
                              {step.number}
                            </span>
                            <step.icon
                              aria-hidden="true"
                              className={cn(
                                "size-3.5 transition-colors duration-500",
                                isActive ? "text-brand-strong" : "text-ink-soft/50",
                              )}
                            />
                          </div>

                          <motion.h3
                            initial={false}
                            animate={{ opacity: isActive ? 1 : 0.62 }}
                            transition={{ duration: 0.4, ease }}
                            className="mt-1 text-[16px] font-semibold tracking-[-0.015em] text-ink"
                          >
                            {step.title}
                          </motion.h3>
                          <motion.p
                            initial={false}
                            animate={{ opacity: isActive ? 1 : 0.54 }}
                            transition={{ duration: 0.4, ease }}
                            className="mt-1 max-w-sm text-[13px] leading-relaxed text-ink-soft"
                          >
                            {step.body}
                          </motion.p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(55%_55%_at_60%_30%,rgba(37,99,235,0.14),transparent_70%)] blur-2xl"
                />
                <div className="relative h-[470px] rounded-[30px] border border-line/80 bg-white/70 p-2.5 shadow-float backdrop-blur">
                  <div
                    aria-hidden="true"
                    className="relative h-full overflow-hidden rounded-[22px] border border-line/70 bg-white"
                  >
                    <AnimatePresence initial={false}>
                      <motion.div
                        key={shown}
                        initial={reduce ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? {} : { opacity: 0, y: -10 }}
                        transition={{ duration: 0.35, ease }}
                        className="absolute inset-0"
                      >
                        <StepVisual step={shown} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between px-1">
                  <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-soft">
                    STAGE 0{shown + 1} / 03
                  </span>
                  <span className="flex items-center gap-1.5 text-[10.5px] text-ink-soft">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-brand-strong"
                    />
                    Direct to the source
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoryMobile() {
  return (
    <div className="py-20 sm:py-24 lg:hidden">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps. One direct path."
          description="A quieter way to look for work: fewer listings, better sources, and an application that ends with the employer."
        />

        <ol className="mt-10 space-y-6">
          {steps.map((step, index) => (
            <MobileStep key={step.number} step={step} index={index} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function MobileStep({ step, index }: { step: Step; index: number }) {
  const reduce = useReducedMotion();

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.6, ease }}
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(10,18,34,0.04)]"
    >
      <div className="p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-soft">
            {step.number}
          </span>
          <span className="grid size-9 place-items-center rounded-xl border border-line bg-surface text-brand-strong">
            <step.icon className="size-4" aria-hidden="true" />
          </span>
        </div>
        <h3 className="mt-3 text-[18px] font-semibold tracking-[-0.015em] text-ink">
          {step.title}
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
          {step.body}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="mx-3 mb-3 h-[420px] overflow-hidden rounded-xl border border-line/80 bg-surface/40"
      >
        <StepVisual step={index} compact />
      </div>
    </motion.li>
  );
}
