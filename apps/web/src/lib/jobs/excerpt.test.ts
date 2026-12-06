import { describe, expect, it } from "vitest";

import {
  EXCERPT_MAX_LENGTH,
  getDescriptionExcerpt,
  normalizeDescription,
  splitSentences,
} from "./excerpt";

describe("normalizeDescription", () => {
  it("collapses whitespace and returns null for empty copy", () => {
    expect(normalizeDescription("  Build\n\n  things.  ")).toBe("Build things.");
    expect(normalizeDescription("   ")).toBeNull();
    expect(normalizeDescription(null)).toBeNull();
  });
});

describe("splitSentences", () => {
  it("splits punctuation followed by a capital letter", () => {
    expect(splitSentences("One thing. Two things! Is this three? Yes.")).toEqual([
      "One thing.",
      "Two things!",
      "Is this three?",
      "Yes.",
    ]);
  });

  it("does not split on a period inside a word", () => {
    expect(splitSentences("Work with Node.js and React. Keep learning.")).toEqual([
      "Work with Node.js and React.",
      "Keep learning.",
    ]);
  });
});

describe("getDescriptionExcerpt", () => {
  it("returns short copy unchanged without a control", () => {
    const result = getDescriptionExcerpt("A short role description.");
    expect(result).toEqual({
      excerpt: "A short role description.",
      fullText: "A short role description.",
      truncated: false,
    });
  });

  it("keeps exactly two sentences when they fit", () => {
    const result = getDescriptionExcerpt(
      "Build the portal. Keep it accessible and fast.",
    );
    expect(result?.excerpt).toBe("Build the portal. Keep it accessible and fast.");
    expect(result?.truncated).toBe(false);
  });

  it("cuts a long first sentence at a word boundary and adds an ellipsis", () => {
    const first = Array.from({ length: 80 }, (_, index) => `word${index}`).join(
      " ",
    );
    const result = getDescriptionExcerpt(`${first}. Second sentence.`);

    expect(result?.excerpt.endsWith("…")).toBe(true);
    expect(result?.excerpt.length).toBeLessThanOrEqual(EXCERPT_MAX_LENGTH);
    expect(result?.excerpt).not.toContain("word79");
    expect(result?.truncated).toBe(true);
  });

  it("uses only the first sentence when two would exceed the cap", () => {
    const first = "A".repeat(150);
    const second = "B".repeat(150);
    const result = getDescriptionExcerpt(`${first}. ${second}.`);

    expect(result?.excerpt).toBe(first + ".");
    expect(result?.truncated).toBe(true);
  });

  it("normalises whitespace and omits empty copy", () => {
    expect(getDescriptionExcerpt("  Build\n\nthings.  ")?.excerpt).toBe(
      "Build things.",
    );
    expect(getDescriptionExcerpt("")).toBeNull();
    expect(getDescriptionExcerpt(null)).toBeNull();
  });

  it("reports no truncation when the excerpt equals the full text", () => {
    const text = "One sentence only.";
    const result = getDescriptionExcerpt(text);
    expect(result?.excerpt).toBe(text);
    expect(result?.truncated).toBe(false);
  });
});
