"use client";

import { Fragment } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import { DashboardPreview } from "@/components/dashboard-preview";

const ease: [number, number, number, number] = [0.21, 0.6, 0.35, 1];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const wordVariant = {
  hidden: { opacity: 0, y: 26 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease, delay: 0.055 * index },
  }),
};

const headline = ["Find", "your", "next", "tech", "job."];

export function Hero() {
  const reduce = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 20, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 20, mass: 0.6 });

  const glowOneX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
  const glowOneY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);
  const glowTwoX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const glowTwoY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const tiltX = useTransform(smoothY, [-0.5, 0.5], [2.2, -2.2]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (reduce || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="bg-grid-soft mask-radial-top pointer-events-none absolute inset-0 opacity-80"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: glowOneX, y: glowOneY }}
        className="drift-slow pointer-events-none absolute -top-48 right-[-12%] size-[620px] rounded-full bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.16),transparent_65%)] blur-2xl"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: glowTwoX, y: glowTwoY }}
        className="pointer-events-none absolute top-44 -left-32 size-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(8,145,178,0.12),transparent_65%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] bottom-[-10%] size-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(94,234,212,0.14),transparent_68%)] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 sm:pt-20 lg:pt-24 lg:pb-28">
        <motion.div
          variants={container}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12 xl:gap-16"
        >
          <div className="min-w-0 max-w-xl">
            <motion.div
              variants={item}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 py-1 pr-3.5 pl-1.5 shadow-[0_1px_2px_rgba(10,18,34,0.04)] backdrop-blur"
            >
              <span className="relative grid size-6 place-items-center rounded-full bg-brand-soft text-brand-strong">
                <span
                  aria-hidden="true"
                  className="ping-soft absolute size-2 rounded-full bg-brand-strong/40"
                />
                <span
                  aria-hidden="true"
                  className="relative size-1.5 rounded-full bg-brand-strong"
                />
              </span>
              <span className="text-[12.5px] font-medium text-ink-soft">
                The smarter way to find tech jobs
              </span>
            </motion.div>

            <motion.h1
              variants={item}
              className="mt-6 text-balance text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] text-ink sm:text-[3.35rem] lg:text-[3.6rem]"
            >
              {headline.map((label, index) => (
                <Fragment key={label}>
                  <motion.span
                    custom={index}
                    variants={wordVariant}
                    className="inline-block"
                  >
                    {label}
                  </motion.span>{" "}
                </Fragment>
              ))}
              <motion.span
                custom={5}
                variants={wordVariant}
                className="text-gradient-brand text-gradient-flow inline-block"
              >
                Apply directly.
              </motion.span>
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-[30rem] text-pretty text-[15.5px] leading-7 text-ink-soft sm:text-base"
            >
              DirectApply discovers opportunities on company career pages and takes
              you to the original application. No reposted listings, no recruiter in
              between.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <motion.a
                href="#jobs"
                whileHover={reduce ? {} : { y: -1.5 }}
                whileTap={reduce ? {} : { scale: 0.985 }}
                transition={{ duration: 0.22, ease }}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-strong px-6 text-[15px] font-medium text-white shadow-[0_16px_32px_-16px_rgba(29,78,216,0.85)] transition-[background-color,box-shadow] duration-200 hover:bg-brand hover:shadow-[0_22px_38px_-16px_rgba(37,99,235,0.8)]"
              >
                Explore jobs
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </motion.a>
              <a
                href="#how-it-works"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink transition-colors duration-200 hover:border-ink/15 hover:bg-surface"
              >
                <PlayCircle className="size-4 text-ink-soft transition-colors group-hover:text-brand-strong" />
                How it works
              </a>
            </motion.div>

            <motion.p
              variants={item}
              className="mt-5 flex items-center gap-2 text-[12px] text-ink-soft"
            >
              <span
                aria-hidden="true"
                className="pulse-dot size-1.5 rounded-full bg-emerald-500"
              />
              Design preview with fictional sample listings.
            </motion.p>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 44, rotateX: 6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1, delay: 0.24, ease }}
            className="relative mx-auto w-full min-w-0 max-w-[540px] lg:max-w-none lg:pl-2"
          >
            <motion.div
              style={{
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 1400,
              }}
            >
              <DashboardPreview />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
