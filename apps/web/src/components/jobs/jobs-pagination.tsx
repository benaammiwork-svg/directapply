import type { MouseEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@directapply/ui";

import { getPageItems, getPageSummary } from "@/lib/jobs/pagination";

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
      className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="text-[11px] leading-5 font-medium text-ink-soft"
      >
        {getPageSummary(total, page, pageSize)}
      </p>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <PageLink
          href={getPageHref(previousPage)}
          disabled={page <= 1}
          label="Previous page"
          onClick={(event) => handleClick(event, previousPage)}
          compact
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </PageLink>

        <ul className="flex items-center gap-0.5 sm:gap-1">
          {items.map((item) => {
            if (typeof item !== "number") {
              return (
                <li key={item}>
                  <span
                    aria-hidden="true"
                    className="grid size-7 place-items-center text-[11px] text-ink-soft/55 sm:size-9"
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
                    className="grid size-7 place-items-center rounded-lg bg-ink text-[11px] font-semibold text-white tabular-nums sm:size-9"
                  >
                    {item}
                  </span>
                ) : (
                  <a
                    href={getPageHref(item)}
                    aria-label={`Page ${item}`}
                    onClick={(event) => handleClick(event, item)}
                    className="grid size-7 place-items-center rounded-lg border border-line bg-white text-[11px] font-semibold text-ink-soft tabular-nums transition-colors hover:border-brand/25 hover:bg-brand-soft hover:text-brand-strong focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none sm:size-9"
                  >
                    {item}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <PageLink
          href={getPageHref(nextPage)}
          disabled={page >= pageCount}
          label="Next page"
          onClick={(event) => handleClick(event, nextPage)}
          compact
        >
          <span className="hidden sm:inline">Next</span>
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
  compact,
  onClick,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  compact?: boolean;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  const className = cn(
    "inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-line bg-white px-1.5 text-[11px] font-semibold text-ink-soft transition-colors focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none sm:h-9 sm:px-2.5",
    disabled
      ? "pointer-events-none opacity-40"
      : "hover:border-brand/25 hover:bg-brand-soft hover:text-brand-strong",
    compact && "w-7 sm:w-auto",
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
