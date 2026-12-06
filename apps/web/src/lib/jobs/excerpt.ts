export const EXCERPT_MAX_LENGTH = 240;

export type DescriptionExcerpt = {
  excerpt: string;
  fullText: string;
  truncated: boolean;
};

/** Normalises published copy without inventing or rewriting it. */
export function normalizeDescription(
  value: string | null | undefined,
): string | null {
  const text = value?.replace(/\s+/g, " ").trim() ?? "";
  return text || null;
}

/**
 * Splits on sentence-ending punctuation only when it is followed by a space
 * and a capital letter, or by the end of the text. This deliberately stays
 * simple: it is an excerpt boundary, not a linguistic parser.
 */
export function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (!character || !/[.!?]/.test(character)) continue;

    const next = text[index + 1];
    const afterSpace = text[index + 2];
    const isEnd = index === text.length - 1;
    const startsNewSentence =
      next === " " && afterSpace !== undefined && /[A-Z]/.test(afterSpace);

    if (!isEnd && !startsNewSentence) continue;

    const sentence = text.slice(start, index + 1).trim();
    if (sentence) sentences.push(sentence);
    start = index + 1;
    index = start - 1;
  }

  const remainder = text.slice(start).trim();
  if (remainder) sentences.push(remainder);
  return sentences;
}

function cutAtWordBoundary(text: string): string {
  const limit = EXCERPT_MAX_LENGTH - 1;
  const candidate = text.slice(0, limit);
  const boundary = candidate.lastIndexOf(" ");
  const body = (boundary > 0 ? candidate.slice(0, boundary) : candidate).trimEnd();
  return `${body}…`;
}

/**
 * Returns the first one or two published sentences, capped at 240 characters.
 * No generated copy is involved and the stored description is never changed.
 */
export function getDescriptionExcerpt(
  value: string | null | undefined,
): DescriptionExcerpt | null {
  const fullText = normalizeDescription(value);
  if (!fullText) return null;

  const sentences = splitSentences(fullText);
  const first = sentences[0] ?? fullText;
  const firstTwo = sentences.slice(0, 2).join(" ");

  let excerpt: string;
  if (first.length > EXCERPT_MAX_LENGTH) {
    excerpt = cutAtWordBoundary(first);
  } else if (firstTwo.length <= EXCERPT_MAX_LENGTH) {
    excerpt = firstTwo;
  } else {
    excerpt = first;
  }

  return {
    excerpt,
    fullText,
    truncated: excerpt !== fullText,
  };
}
