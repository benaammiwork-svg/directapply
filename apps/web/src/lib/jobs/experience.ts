/** Formats only what was published; never guesses a missing bound. */
export function formatExperienceRange(
  minYears: number | null,
  maxYears: number | null,
): string | null {
  if (minYears === null) return null;
  if (maxYears === null) return `${minYears}+ years`;
  if (maxYears < minYears) return null;
  return minYears === maxYears
    ? `${minYears} ${minYears === 1 ? "year" : "years"}`
    : `${minYears} to ${maxYears} years`;
}
