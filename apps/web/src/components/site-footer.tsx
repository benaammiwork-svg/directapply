import { LogoMark, Wordmark } from "@/components/logo";

const productLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#jobs", label: "Explore jobs" },
  { href: "#companies", label: "For companies" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line/80 bg-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-8" />
              <Wordmark className="text-[16px] leading-none text-ink" />
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">
              Direct job discovery for tech professionals. Opportunities are sourced
              from company career pages and applications go straight to the employer.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:gap-16">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                Product
              </p>
              <ul className="mt-3 space-y-2">
                {productLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="relative inline-block text-[13px] text-ink-soft transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-ink/25 after:transition-transform after:duration-300 hover:text-ink hover:after:scale-x-100"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                About this build
              </p>
              <p className="mt-3 max-w-[15rem] text-[12.5px] leading-relaxed text-ink-soft">
                A visual prototype. Companies, listings and applications on this page
                are fictional samples.
              </p>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line/80 pt-6 text-[11.5px] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} DirectApply. Prototype brand, not a live service.</p>
          <p>Built with Next.js, TypeScript and Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
