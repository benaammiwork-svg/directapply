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

A full-width header, a full-width fingerprint strip, then three columns.

┌────────────────────────────────────────────────────────────────┐
│ HEADER: eyebrow, title, subtitle, sample-data note   (full)    │
├────────────────────────────────────────────────────────────────┤
│ FINGERPRINT: summary text and bar                    (full)    │
├───────────┬──────────────────────────────────┬─────────────────┤
│ SIDEBAR   │ LIST (the only thing that scrolls)│ DETAILS         │
│ 260–280px │ flexible                          │ 320–360px       │
│ outlined  │                                   │ sticky          │
│           │                                   │                 │
│           │ PAGINATION (footer of list column)│                 │
└───────────┴──────────────────────────────────┴─────────────────┘

Rules:

The three columns share one row. Its height is the viewport height minus the header, the fingerprint strip, and the page padding, with a minimum of 560px. The sidebar, list, and details all start at the same top edge and end at the same bottom edge, within 2px.
Only the list scrolls. On desktop, the sidebar and details never scroll for the fixture data.
The list scroll container uses min-height: 0 and overflow-y: auto. Its cards have 12px inner padding, so no card is cut at the top or bottom edge. A soft 24px fade at the bottom may indicate more content.
The details card is position: sticky, with its top equal to the top of the row. Its height is its content height, capped at the row height.
The sidebar is one outlined panel. At 1440×900 its contents fit without scrolling.
Pagination sits in a footer directly under the list, with the same width as the list. It is never inside the scroll area and never hidden by it.
The fingerprint strip spans the full width of the content container, matching the header. It is not limited to the list column.
On page 1 at 1440×900, the window does not scroll.
3. Widths and breakpoints
Content container: maximum 1344px, 48px side padding at 1280px and above.
Column gap: 24px.
1280–1439px: sidebar 260px, details 320px, list takes the rest.
1024–1279px: no sidebar column. Filters open from a button in a sheet. Two columns: list flexible with a minimum of 420px, details 340px, sticky.
Below 1024px: one column. The filter sheet is used. Details render inline directly under the selected row and are not sticky.
4. Scrollbars
Thin: 6px wide, rounded thumb, transparent track.
No arrow buttons anywhere on the page.
Scoped to /jobs only.
Visible only when content overflows.
5. Card content

Row cards have four fixed slots, in this order:

Top line: logo or monogram (32px), company name, and a decorative arrow icon on the right.
Title: one line, medium weight, truncated with an ellipsis.
Badges: at most three, in this order: employment type, seniority, remote scope. Only published values appear. Duplicate labels are suppressed. Unknown remote scope shows nothing. No dark filled badges.
Footer: technologies as one muted line, at most three names followed by +N, aligned to the bottom of the card.

Details panel, in this order, omitting empty items:

Company logo or monogram, and company name, on one row.
Job title, large.
Badge row, with the same duplicate rule.
Facts as a two-column grid: Experience, Location, First seen. Omit each cell with no value. A lone cell spans the full width.
Technologies as one plain wrapped line separated by middle dots. No category headings, no pills, no dots, no borders.
Description excerpt, following section 6.
Apply button, full width, validated as http or https, with target="_blank" and rel="noopener noreferrer".
6. Description excerpts
Use description_text only. If it is empty, show no description section.
Normalise whitespace. Take the first one or two sentences, capped at 240 characters.
If the first sentence is longer than 240 characters, cut at the last word boundary before 240 and add an ellipsis.
Show "Read more" only when the full text is longer than the excerpt. It expands in place, with aria-expanded and aria-controls.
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

List height equals sidebar height within 2px at 1440×900 and 1280×800.
Details top equals list top within 2px.
No card is cut at the top or bottom of the list without the fade.
Fingerprint width equals header width.
Pagination is visible without scrolling at 1440×900.
The window does not scroll at 1440×900 on page 1.
No arrow buttons on any scrollbar.
No "Not published" or "Not specified" text on the page.
No duplicate labels in any row or panel.
No horizontal overflow at 320, 390, 834, 1024, 1280, and 1440px.
No console errors.
Every screenshot was opened and described.
9. Forbidden
Placeholder text of any kind.
Category headings in the details panel.
Dark filled badges in lists.
Full-length descriptions in cards or the details panel.
Scroll regions inside the details panel on desktop.
Pagination inside the scroll area.
Generated or AI-written summaries.
10. Reporting

For each check in section 8, report the measured value and whether it passed. List the screenshot filenames with one sentence each describing what the screenshot shows. If a check fails, say so. Do not write "0px crop" unless the screenshot confirms it.
