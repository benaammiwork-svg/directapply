export const JOBS_PAGE_SIZE = 10;

export type PageItem = number | "ellipsis-start" | "ellipsis-end";

export function parsePageValue(value: string | null | undefined): number {
  if (!value || !/^\d+$/.test(value.trim())) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

export function getPageCount(total: number, pageSize = JOBS_PAGE_SIZE): number {
  if (!Number.isFinite(total) || total <= 0) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}

export function clampPage(
  page: number,
  total: number,
  pageSize = JOBS_PAGE_SIZE,
): number {
  const lastPage = getPageCount(total, pageSize);
  if (!Number.isFinite(page)) return 1;
  return Math.min(lastPage, Math.max(1, Math.trunc(page)));
}

export function getPageSlice<T>(
  items: readonly T[],
  page: number,
  pageSize = JOBS_PAGE_SIZE,
): T[] {
  const clamped = clampPage(page, items.length, pageSize);
  const start = (clamped - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function getPageSummary(
  total: number,
  page: number,
  pageSize = JOBS_PAGE_SIZE,
): string {
  if (total <= 0) return "No roles match these filters";

  const clamped = clampPage(page, total, pageSize);
  const first = (clamped - 1) * pageSize + 1;
  const last = Math.min(clamped * pageSize, total);

  return `Showing ${first} to ${last} of ${total} ${total === 1 ? "role" : "roles"}`;
}

export function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 0) return [];
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const clamped = Math.min(total, Math.max(1, Math.trunc(current)));
  const first = 1;
  const last = total;

  if (clamped <= 3) {
    return [first, 2, 3, 4, "ellipsis-end", last];
  }

  if (clamped >= total - 2) {
    return [
      first,
      "ellipsis-start",
      total - 3,
      total - 2,
      total - 1,
      last,
    ];
  }

  return [
    first,
    "ellipsis-start",
    clamped - 1,
    clamped,
    clamped + 1,
    "ellipsis-end",
    last,
  ];
}
