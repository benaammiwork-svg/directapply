"use client";

import { motion, useReducedMotion } from "motion/react";
import { SectionHeading } from "@/components/section-heading";
import { JobCard } from "@/components/job-card";
import { featuredJobs } from "@/lib/sample-jobs";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

export function FeaturedJobs() {
  const reduce = useReducedMotion();

  return (
    <section
      id="jobs"
      className="scroll-mt-24 border-y border-line/80 bg-surface/70 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease }}
          className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <SectionHeading
            eyebrow="Explore jobs"
            title="A preview of what you will find."
            description="Each listing shows where it came from and sends you to the employer's own application page."
          />
          <span className="shrink-0 self-start rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-ink-soft sm:self-auto">
            Fictional sample data
          </span>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {featuredJobs.map((job, index) => (
            <JobCard key={job.id} job={job} index={index} />
          ))}
        </div>

        <p className="mt-6 text-[12px] text-ink-soft">
          These cards are part of the design preview. No real listings or
          applications exist yet.
        </p>
      </div>
    </section>
  );
}
