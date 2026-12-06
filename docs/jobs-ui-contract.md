DirectApply /jobs UI contract

This file is the source of truth for the /jobs page layout, scrolling, sticky behaviour, card content, excerpts, and visual rules. Read it before changing anything under apps/web/src/app/jobs, apps/web/src/components/jobs, apps/web/src/lib/jobs, or the jobs section of globals.css.

0. Non-negotiables
No commits, pushes, staging, or Docker.
Never show "Not published", "Not specified", or any placeholder. Omit empty values.
Never show the same text twice in one row or one panel.
Never invent copy or summaries. Descriptions appear only as deterministic excerpts.
No new dependencies.
A layout is not finished because numbers pass. It is finished when the screenshots match this contract.
1. Before you edit
Run git status and report it.
Take screenshots at 1440×900, 1280×800, 1024×768, and 390×844. Save them outside the repository.
Open each screenshot and write one plain sentence describing what is wrong, if anything. Do not skip this step.
2. Desktop layout (1280px and above)

The page reads from top to bottom in this order:

1. Header: eyebrow, title, subtitle, sample-data note. Full content width.
2. Results bar: the "Showing X to Y of Z roles" summary on the left and the fingerprint strip on the right, in one row across the full content width.
3. Filter band: a full-width panel containing the same filters as before, in this order: Search, Country, Technology, Seniority, Employment type, Remote scope, Company. The band is in normal flow and is NOT sticky.
   - Row one: the typeahead fields (Search, Country, Technology, Company) in a four-column grid.
   - Row two: the checkbox groups (Seniority, Employment type, Remote scope) in a three-column grid.
   - Each group keeps its label, counts, and reset control. Clear all stays visible in the band header.
   - No control may be clipped or hidden behind a scroll area inside the band.
4. Content row: two columns below the filter band, starting at the same top edge.
   - List column on the left, taking the remaining width. It has no inner scroll area.
   - Details column on the right. It is the only sticky element on desktop.
5. Pagination: directly below the list, inside the list column.

The page scrolls normally, like any website. Nothing on the page is locked to the viewport height.

The header and the results bar span the full content width.

The desktop stack is:

┌────────────────────────────────────────────────────────────────┐
│ HEADER: eyebrow, title, subtitle, sample-data note            │
├────────────────────────────────────────────────────────────────┤
│ RESULTS BAR: summary                          fingerprint     │
├────────────────────────────────────────────────────────────────┤
│ FILTER BAND: Search  Country  Technology  Company              │
│              Seniority  Employment type  Remote scope          │
├───────────────────────────────┬────────────────────────────────┤
│ LIST (normal flow)            │ DETAILS (sticky)               │
│                               │ top: 24px                      │
│ PAGINATION (below the list)   │ max-height: calc(100vh - 48px) │
└───────────────────────────────┴────────────────────────────────┘

The details card is the only sticky element on desktop. Its top is 24px from the viewport top. Its maximum height is calc(100vh - 48px). If its content is taller than that, the card scrolls internally with the thin scrollbar. Otherwise it has no inner scroll.

Pagination sits directly below the list, inside the same column, with the same width as the list. It is never inside a scroll area and never hidden by one.
3. Widths and breakpoints
1280px and above: content maximum 1344px. List column flexible, minimum 560px. Details column 380px. Gap 24px.
1024px to 1279px: list column flexible, minimum 420px. Details column 340px. Gap 24px. The filter band stays full width and wraps into more rows as needed.
Below 1024px: the filter band collapses behind a Filters button. Pressing it opens the same band full width above the list. Details render inline under the selected row and are not sticky.
4. Scrollbars
Thin: 6px wide, rounded thumb, transparent track.
The thin scrollbar applies to the details card only, and only when that card overflows.
The page scrollbar is the browser default style, thinned.
No arrow buttons anywhere on the page.
Visible only when content overflows.
5. Card content

Row cards have four fixed slots, in this order:

Top line: logo or monogram (32px), company name, posted label, and a decorative arrow icon on the right. The posted label reads "Posted 3 hours ago" in muted small text and sits immediately before the arrow. Omit it when posted_at is null; never substitute first_seen_at or show a placeholder.
Title: one line, medium weight, truncated with an ellipsis.
Badges: at most three, in this order: employment type, seniority, remote scope. Only published values appear. Duplicate labels are suppressed. Unknown remote scope shows nothing. No dark filled badges.
Footer: technologies as one muted line, at most three names followed by +N, aligned to the bottom of the card.

Details panel, in this order, omitting empty items:

Company logo or monogram, and company name, on one row.
Job title, large.
Badge row, with the same duplicate rule.
Facts as a two-column grid: Experience, Location, Posted. Omit each cell with no value. A lone cell spans the full width. The Posted cell shows the relative value, for example "3 hours ago", with the absolute UTC date and time below it in muted text, for example "12 Oct 2026, 14:20 UTC". Omit the Posted cell when posted_at is null. "First seen" does not appear in the user interface.
Technologies as one plain wrapped line separated by middle dots. No category headings, no pills, no dots, no borders.
Description excerpt, following section 6.
Apply button, full width, validated as http or https, with target="_blank" and rel="noopener noreferrer".
6. Description excerpts
Use description_text only. If it is empty, show no description section.
Normalise whitespace. Take the first one or two sentences, capped at 240 characters.
If the first sentence is longer than 240 characters, cut at the last word boundary before 240 and add an ellipsis.
Show "Read more" only when the full text is longer than the excerpt. It expands in place, with aria-expanded and aria-controls.
When "Read more" expands the text inside the sticky details card, the card grows up to its maximum height and then scrolls internally. Never hide text.
Never generate or rewrite text.
7. Visual system
Page background: off-white. The decorative pattern (a hairline grid, one soft glow at the top right, and one arc near the title) sits behind the page only. It never appears behind cards.
No blue page background.
Cards: white, 1px border, 16px radius, subtle shadow. Selected row: a 2px accent border on the left only.
At most three accent colours on any screen: blue for actions and selection, mint for open or fresh states, violet for seniority.
Text: ink for titles, muted grey for metadata. Keep the existing type scale.
Motion: one 180ms fade when the page changes. No continuous animation. All motion is disabled under prefers-reduced-motion.
8. Verification

The ticket fails if any of these fail:

Fingerprint width equals header width.
The filter band spans the full content width.
The gap between the filter band bottom and the content row top is 24px, within 2px.
The list column and details column start at the same top edge, within 2px.
The filter band is not sticky. Scrolling the page moves it away.
While scrolling the list, the details card top stays at 24px from the viewport top.
Click a job whose description is longer than the visible card height. Read the full excerpt, using Read more if present. All text must be reachable.
Scroll the page to the bottom. The pagination appears directly under the last card, and the page does not clip it.
At 1024×768, the filter band is full width, the list and details start at the same top edge, and the details card sticks at 24px while scrolling.
No arrow buttons on any scrollbar.
No "Not published" or "Not specified" text on the page.
No duplicate labels in any row or panel.
Each row with posted_at shows its posted label. Rows with null posted_at show no label and no placeholder.
The list order is posted_at descending, with null posted_at last. Verify the first five titles against the database.
The posted label never shows first_seen_at as its value. Verify this in code, not just visually.
No horizontal overflow at 320, 390, 834, 1024, 1280, and 1440px.
No console errors.
Every screenshot was opened and described.
9. Forbidden
Placeholder text of any kind.
Category headings in the details panel.
Dark filled badges in lists.
Full-length descriptions in row cards. The details panel may reveal the full text through Read more.
Scroll regions inside the filter band or the job list on desktop.
Pagination inside a scroll area.
Generated or AI-written summaries.
10. Pagination

The pagination is a full-width bar, not a centred pill. Its width equals the list card width exactly.

Previous sits on the left, the page numbers are centred, and Next sits on the right.

On narrow widths, collapse to Previous, the current page and total, and Next, still spanning the full width.

Keep the existing disabled, aria-current, and no-JavaScript link rules.

11. Reporting

For each check in section 8, report the measured value and whether it passed. List the screenshot filenames with one sentence each describing what the screenshot shows. If a check fails, say so. Do not write "0px crop" unless the screenshot confirms it.
