import { describe, expect, it } from "vitest";

import {
  clampPage,
  getPageCount,
  getPageItems,
  getPageSlice,
  getPageSummary,
  parsePageValue,
} from "./pagination";

describe("page parsing", () => {
  it("accepts positive integers and falls back to page one", () => {
    expect(parsePageValue("2")).toBe(2);
    for (const value of [null, undefined, "", "0", "-1", "1.5", "two"]) {
      expect(parsePageValue(value)).toBe(1);
    }
  });
});

describe("page clamping and slicing", () => {
  it("computes page counts, including one page for no results", () => {
    expect(getPageCount(0)).toBe(1);
    expect(getPageCount(10)).toBe(1);
    expect(getPageCount(11)).toBe(2);
    expect(getPageCount(30)).toBe(3);
  });

  it("clamps direct page values to the available pages", () => {
    expect(clampPage(0, 30)).toBe(1);
    expect(clampPage(2, 30)).toBe(2);
    expect(clampPage(99, 30)).toBe(3);
    expect(clampPage(99, 0)).toBe(1);
  });

  it("returns ten jobs per page and a partial last page", () => {
    const jobs = Array.from({ length: 27 }, (_, index) => index + 1);
    expect(getPageSlice(jobs, 1)).toEqual(jobs.slice(0, 10));
    expect(getPageSlice(jobs, 3)).toEqual(jobs.slice(20));
    expect(getPageSlice(jobs, 99)).toEqual(jobs.slice(20));
    expect(getPageSlice(jobs, 0)).toEqual(jobs.slice(0, 10));
  });
});

describe("page summary", () => {
  it("describes the visible range", () => {
    expect(getPageSummary(30, 1)).toBe("Showing 1 to 10 of 30 roles");
    expect(getPageSummary(27, 3)).toBe("Showing 21 to 27 of 27 roles");
    expect(getPageSummary(1, 1)).toBe("Showing 1 to 1 of 1 role");
    expect(getPageSummary(0, 1)).toBe("No roles match these filters");
  });
});

describe("page items", () => {
  it("lists every page when there are at most five", () => {
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(2, 3)).toEqual([1, 2, 3]);
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(1, 7)).toEqual([
      1,
      2,
      3,
      4,
      "ellipsis-end",
      7,
    ]);
  });

  it("uses ellipses only where pages are skipped", () => {
    expect(getPageItems(2, 20)).toEqual([
      1,
      2,
      3,
      4,
      "ellipsis-end",
      20,
    ]);
    expect(getPageItems(10, 20)).toEqual([
      1,
      "ellipsis-start",
      9,
      10,
      11,
      "ellipsis-end",
      20,
    ]);
    expect(getPageItems(19, 20)).toEqual([
      1,
      "ellipsis-start",
      17,
      18,
      19,
      20,
    ]);
    expect(getPageItems(1, 20)).toEqual([
      1,
      2,
      3,
      4,
      "ellipsis-end",
      20,
    ]);
    expect(getPageItems(20, 20)).toEqual([
      1,
      "ellipsis-start",
      17,
      18,
      19,
      20,
    ]);
  });
});

describe("page item count", () => {
  it("never renders more than five numbered page buttons", () => {
    for (const total of [1, 2, 5, 6, 7, 10, 20, 99]) {
      for (let page = 1; page <= total; page += 1) {
        const numeric = getPageItems(page, total).filter(
          (item): item is number => typeof item === "number",
        );
        expect(numeric.length).toBeLessThanOrEqual(5);
      }
    }
  });
});
