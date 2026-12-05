"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@directapply/ui";
import { LogoMark, Wordmark } from "@/components/logo";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#jobs", label: "Explore jobs" },
  { href: "#companies", label: "For companies" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto w-full max-w-6xl">
        <div
          className={cn(
            "flex h-16 items-center justify-between gap-3 rounded-2xl border px-3 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 sm:px-4",
            scrolled || open
              ? "border-line bg-white/95 shadow-float"
              : "border-line/80 bg-white/80 shadow-[0_1px_2px_rgba(10,18,34,0.04),0_18px_36px_-30px_rgba(10,18,34,0.45)]",
          )}
        >
          <a
            href="#top"
            className="flex items-center gap-2.5 rounded-lg px-1 py-1 transition-opacity hover:opacity-80"
            aria-label="DirectApply home"
          >
            <LogoMark className="size-8" />
            <Wordmark className="text-[17px] leading-none text-ink" />
          </a>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-1.5 md:flex">
            <SignInNote />
            <a
              href="#jobs"
              className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-strong px-4 text-sm font-medium text-white shadow-[0_10px_22px_-14px_rgba(29,78,216,0.9)] transition-all hover:bg-brand hover:shadow-[0_14px_26px_-14px_rgba(37,99,235,0.9)]"
            >
              Get started
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:bg-surface md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {open ? (
          <div
            id="mobile-nav"
            className="reveal mt-2 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-float md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-1 border-t border-line px-3 pt-3 pb-2">
              <p className="text-sm font-medium text-ink">Sign in</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Authentication is not part of this design preview.
              </p>
            </div>
            <a
              href="#jobs"
              onClick={() => setOpen(false)}
              className="mt-1 flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-strong text-sm font-medium text-white transition-colors hover:bg-brand"
            >
              Get started
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function SignInNote() {
  return (
    <details className="group relative">
      <summary className="list-none cursor-pointer rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink [&::-webkit-details-marker]:hidden">
        Sign in
      </summary>
      <div className="absolute top-full right-0 z-50 mt-2 w-60 rounded-xl border border-line bg-white p-3 shadow-float">
        <p className="text-xs leading-relaxed text-ink-soft">
          Sign-in is not available in this design preview. It arrives with the
          product.
        </p>
      </div>
    </details>
  );
}
