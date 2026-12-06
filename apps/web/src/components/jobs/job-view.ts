const FALLBACK_MONOGRAM_TONE =
  "border-brand/15 bg-brand-soft text-brand-strong";

const MONOGRAM_TONES: readonly string[] = [
  FALLBACK_MONOGRAM_TONE,
  "border-mint-strong/25 bg-mint-soft text-mint-strong",
  "border-violet/25 bg-violet-soft text-violet-strong",
];

/**
 * Builds a two-letter monogram from a company name. Logos are a small static
 * registry; this is the honest fallback when a company has no mark.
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
