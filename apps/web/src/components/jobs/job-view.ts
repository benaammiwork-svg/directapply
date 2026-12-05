export const POSTED_DATE_FALLBACK = "Date not published";

const FALLBACK_MONOGRAM_TONE = "border-brand/10 bg-brand-soft text-brand-strong";

const MONOGRAM_TONES: readonly string[] = [
  FALLBACK_MONOGRAM_TONE,
  "border-cyan-100 bg-cyan-50 text-cyan-800",
  "border-emerald-100 bg-emerald-50 text-emerald-800",
  "border-sky-100 bg-sky-50 text-sky-800",
  "border-teal-100 bg-teal-50 text-teal-800",
];

/**
 * Builds a two-letter monogram from a company name. There is no logo column
 * in the public jobs view, so this is the only stable visual identity we can
 * derive without fetching a third-party asset.
 */
export function getMonogramInitials(companyName: string): string {
  const words = companyName.trim().split(/\s+/).filter(Boolean);

  const first = words[0];
  const second = words[1];

  if (!first) return "?";
  if (!second) return first.slice(0, 2).toUpperCase();

  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

/**
 * Picks a palette class deterministically so a company keeps the same
 * monogram colour across the list and the details panel.
 */
export function getMonogramTone(companyName: string): string {
  const source = companyName.trim().toLowerCase() || "directapply";
  let hash = 0;

  for (const character of source) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }

  return MONOGRAM_TONES[hash % MONOGRAM_TONES.length] ?? FALLBACK_MONOGRAM_TONE;
}

export function getLocationLabel(
  locationRaw: string | null | undefined,
): string | null {
  const location = locationRaw?.trim();
  return location ? location : null;
}

/**
 * The current read model does not select posted_at yet, and every fixture row
 * is null. Keep the fallback explicit rather than inventing a relative date.
 */
export function getPostedDateLabel(value: string | null | undefined): string {
  if (!value) return POSTED_DATE_FALLBACK;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return POSTED_DATE_FALLBACK;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}