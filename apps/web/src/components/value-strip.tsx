"use client";

import { motion, useReducedMotion } from "motion/react";
import { Code2, Globe2, ListChecks, MousePointerClick } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@directapply/ui";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

const items: ReadonlyArray<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: Globe2,
    title: "Direct from the source",
    body: "Opportunities are read from company career pages, not reposted by aggregators.",
  },
  {
    icon: MousePointerClick,
    title: "The original application",
    body: "Apply on the employer's own site, with no third-party form in the way.",
  },
  {
    icon: ListChecks,
    title: "Details up front",
    body: "Role, location, remote eligibility and the exact source before you click.",
  },
  {
    icon: Code2,
    title: "Built for tech",
    body: "Engineering, platform, data and product roles from teams that hire directly.",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

export function ValueStrip() {
  const reduce = useReducedMotion();

  return (
    <section aria-label="Why DirectApply" className="border-y border-line/80 bg-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <motion.div
          variants={container}
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0"
        >
          {items.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={item}
              className={cn(
                "group flex gap-3",
                index > 0 && "lg:border-l lg:border-line/70 lg:pl-7",
                index < items.length - 1 && "lg:pr-7",
              )}
            >
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink-soft transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-brand/25 group-hover:bg-brand-soft group-hover:text-brand-strong group-hover:shadow-sm">
                <feature.icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                  {feature.title}
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                  {feature.body}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
