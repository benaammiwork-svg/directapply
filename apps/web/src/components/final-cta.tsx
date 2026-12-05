"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

export function FinalCta() {
  const reduce = useReducedMotion();

  return (
    <section className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease }}
          className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 sm:px-12 sm:py-18"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(to_right,rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:52px_52px] [mask-image:radial-gradient(ellipse_65%_70%_at_50%_0%,black,transparent_78%)]"
          />
          <div
            aria-hidden="true"
            className="drift-slow pointer-events-none absolute -top-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.55),transparent_62%)] blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              reduce
                ? { opacity: 0.3 }
                : { opacity: [0.25, 0.5, 0.25], scale: [1, 1.08, 1] }
            }
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-44 -left-24 size-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.28),transparent_65%)] blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-sky-300/90 uppercase">
              Start here
            </p>
            <h2 className="mt-3 text-balance text-[1.9rem] leading-[1.1] font-semibold tracking-[-0.03em] text-white sm:text-[2.6rem]">
              Your next role is one direct application away.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-[14.5px] leading-7 text-slate-300">
              Browse opportunities sourced from company career pages, then apply
              where the team will actually read it.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <motion.a
                href="#jobs"
                whileHover={reduce ? {} : { y: -1.5 }}
                whileTap={reduce ? {} : { scale: 0.985 }}
                transition={{ duration: 0.22, ease }}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-ink shadow-[0_18px_40px_-24px_rgba(255,255,255,0.65)] transition-colors hover:bg-slate-100"
              >
                Explore jobs
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </motion.a>
              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-5 text-[15px] font-medium text-white transition-colors hover:border-white/35 hover:bg-white/5"
              >
                How it works
              </a>
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-[11.5px] text-slate-400">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Visual prototype · fictional sample listings
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
