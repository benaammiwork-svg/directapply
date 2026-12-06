export const EXPERIENCE_BANDS = [
  { value: "under-2", label: "Under 2 years", min: 0, max: 1 },
  { value: "2-5", label: "2–4 years", min: 2, max: 4 },
  { value: "5-8", label: "5–7 years", min: 5, max: 7 },
  { value: "8-plus", label: "8+ years", min: 8, max: null },
  { value: "not-published", label: "Not published", min: null, max: null },
] as const;

export type ExperienceBand = (typeof EXPERIENCE_BANDS)[number]["value"];

export const EXPERIENCE_BAND_VALUES: readonly ExperienceBand[] =
  EXPERIENCE_BANDS.map((band) => band.value);

export function isExperienceBand(value: string): value is ExperienceBand {
  return EXPERIENCE_BAND_VALUES.includes(value as ExperienceBand);
}

/** A job is banded solely by its published minimum years. */
export function getExperienceBand(
  experienceMinYears: number | null | undefined,
): ExperienceBand {
  if (
    typeof experienceMinYears !== "number" ||
    !Number.isInteger(experienceMinYears) ||
    experienceMinYears < 0 ||
    experienceMinYears > 40
  ) {
    return "not-published";
  }
  if (experienceMinYears < 2) return "under-2";
  if (experienceMinYears < 5) return "2-5";
  if (experienceMinYears < 8) return "5-8";
  return "8-plus";
}

export function getExperienceBandLabel(band: ExperienceBand): string {
  return EXPERIENCE_BANDS.find((item) => item.value === band)?.label ?? band;
}

/** Formats only what was published; never guesses a missing bound. */
export function formatExperienceRange(
  minYears: number | null,
  maxYears: number | null,
): string | null {
  if (minYears !== null && maxYears !== null) {
    return minYears === maxYears
      ? `${minYears} ${minYears === 1 ? "year" : "years"}`
      : `${minYears} to ${maxYears} years`;
  }
  if (minYears !== null) {
    return `${minYears}+ years`;
  }
  if (maxYears !== null) {
    return `Up to ${maxYears} ${maxYears === 1 ? "year" : "years"}`;
  }
  return null;
}
