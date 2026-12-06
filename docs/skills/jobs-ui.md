# Jobs UI

`docs/jobs-ui-contract.md` is the source of truth for `/jobs`. Read it before changing rows, details, filters, or pagination. If this summary and the contract differ, the contract wins; report the conflict instead of guessing.

## Rules that matter most

- No placeholder text such as "Not published" or "Not specified".
- No duplicate labels in a row or details panel.
- The filter band sits above the content row and spans the content width.
- Only the details panel is sticky; the filter band is not.
- Pagination sits below the list and must not be clipped.
- Posted labels come only from `posted_at`.
- If `posted_at` is null, omit the posted label and posted fact; never substitute `first_seen_at` as a posted date.
- Do not invent values, companies, dates, or technologies in the UI.

Filtering and pagination are currently client-side over the capped server result; do not describe them as server-side. Pagination changes should update the existing list in place, without a page remount or scroll jump.

## Duplicate check

At the time of writing, `.claude/skills` does not exist, so there is no duplicate of this skill. No file was removed.
