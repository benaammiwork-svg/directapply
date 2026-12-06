import type { MouseEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@directapply/ui";

import { getPageItems } from "@/lib/jobs/pagination";

type JobsPaginationProps = {
  page: number;
  total: number;
  pageSize: number;
  getPageHref: (page: number) => string;
  onPageChange: (page: number) => void;
};

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

export function JobsPagination({
  page,
  total,
  pageSize,
  getPageHref,
  onPageChange,
}: JobsPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (total <= 0) return null;

  const items = getPageItems(page, pageCount);
  const previousPage = Math.max(1, page - 1);
  const nextPage = Math.min(pageCount, page + 1);

  function handleClick(
    event: MouseEvent<HTMLAnchorElement>,
    targetPage: number,
  ) {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    if (targetPage !== page) onPageChange(targetPage);
  }

  return (
    <nav
      aria-label="Job pages"
      data-jobs-pagination
      className="mt-3 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_1px_2px_rgba(10,18,34,0.04)]"
    >
      <div className="flex min-w-0 justify-start">
        <PageLink
          href={getPageHref(previousPage)}
          disabled={page <= 1}
          label="Previous page"
          onClick={(event) => handleClick(event, previousPage)}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          <span>Previous</span>
        </PageLink>
      </div>

      <div className="flex min-w-0 justify-center">
        <ul className="hidden items-center gap-0.5 sm:flex" aria-label="Pages">
          {items.map((item) => {
            if (typeof item !== "number") {
              return (
                <li key={item}>
                  <span
                    aria-hidden="true"
                    className="grid size-7 place-items-center text-[11px] text-ink-soft/55 sm:size-8"
                  >
                    …
                  </span>
                </li>
              );
            }

            const current = item === page;

            return (
              <li key={item}>
                {current ? (
                  <span
                    aria-current="page"
                    aria-label={`Page ${item}, current page`}
                    className="grid size-7 place-items-center rounded-full bg-brand-strong text-[11px] font-semibold text-white tabular-nums sm:size-8"
                  >
                    {item}
                  </span>
                ) : (
                  <a
                    href={getPageHref(item)}
                    aria-label={`Page ${item}`}
                    onClick={(event) => handleClick(event, item)}
                    className="grid size-7 place-items-center rounded-full text-[11px] font-semibold text-ink-soft tabular-nums transition-colors hover:bg-brand-soft hover:text-brand-strong focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none sm:size-8"
                  >
                    {item}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <span
          className="px-2 text-[11px] font-semibold text-ink-soft tabular-nums sm:hidden"
          aria-label={`Page ${page} of ${pageCount}`}
        >
          {page} / {pageCount}
        </span>
      </div>

      <div className="flex min-w-0 justify-end">
        <PageLink
          href={getPageHref(nextPage)}
          disabled={page >= pageCount}
          label="Next page"
          onClick={(event) => handleClick(event, nextPage)}
        >
          <span>Next</span>
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </PageLink>
      </div>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  label,
  onClick,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  const className = cn(
    "inline-flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none",
    disabled
      ? "cursor-not-allowed text-ink-soft/35"
      : "text-ink-soft hover:bg-brand-soft hover:text-brand-strong",
  );

  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} className={className}>
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      aria-label={label}
      onClick={onClick}
      className={className}
    >
      {children}
    </a>
  );
}
