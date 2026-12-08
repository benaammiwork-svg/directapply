# Aggregator discovery: read-only findings

Date checked: **2026-12-08**. Task scope: read-only discovery. No database writes, no migrations, no fixture runs, no file changes other than this report. No HTML listing page was fetched on any site; only homepages, terms pages, developer/API documentation pages, `robots.txt`, and documented JSON/RSS endpoints. No job content is stored in this report; only field names, counts, HTTP statuses and quoted clauses.

---

## Part 1: why Spotify job details are empty

### 1.1 Fields the Lever adapter and worker actually read

| Field | Read at | Mapped to |
| --- | --- | --- |
| `id` | `packages/adapters/src/lever.ts:25` (schema), `:92` | `externalId` |
| `text` | `lever.ts:26`, `:93` | `title` |
| `applyUrl` | `lever.ts:29`, `:94` | `applyUrl` |
| `workplaceType` | `lever.ts:31`, `:96` via `mapRemoteScope` `:48-60` | `remoteScope` |
| `categories.location` | `lever.ts:34`, `:95` | `locationRaw` |
| `categories.commitment` | `lever.ts:35`, `:97` via `mapEmploymentType` `:67-88` | `employmentType` |
| `country` | `lever.ts:38` | **declared but never mapped** (`toNormalized`, `lever.ts:90-100`, does not use it) |

Worker side: `apps/worker/src/sync.ts:109-129` normalizes and upserts; `apps/worker/src/store.ts:113-121` defines the only job columns written:

```ts
export interface JobRowUpsert {
  readonly external_id: string;
  readonly title: string;
  readonly apply_url: string;
  readonly location_raw: string | null;
  readonly remote_scope: string;
  readonly employment_type: string;
  readonly posted_at: string | null;
}
```

So `description_text`, `seniority`, `experience_min_years`, `experience_max_years`, `technologies`, `country_codes` and every salary column are never written by the worker at all.

### 1.2 Documented Lever posting fields

Source: `https://raw.githubusercontent.com/lever/postings-api/master/README.md` (the repository cited in `packages/adapters/src/lever.ts:15-16`), section "Get a list of job postings", "In JSON mode, each job posting is a JSON object with the following fields". Verbatim descriptions:

| Field | Documented description (verbatim) | Status in our code |
| --- | --- | --- |
| `id` | "Unique job posting ID" | **used** |
| `text` | "Job posting name" | **used** |
| `categories` | "Object with location, commitment, team, department, and allLocations." | **partially used** (`location`, `commitment` only; `team`, `department`, `allLocations` unused) |
| `country` | "An ISO 3166-1 alpha-2 code for a country / territory (or null to indicate an unknown country). This is not filterable." | **unused** (schema only) |
| `opening` | "Job description opening (as styled HTML)." | unused |
| `openingPlain` | "Job description opening (as plaintext)." | unused |
| `description` | "Combined job description opening and body (as styled HTML)." | **unused** |
| `descriptionPlain` | "Combined job description opening and body (as plaintext)." | **unused** |
| `descriptionBody` | "Job description body without opening (as styled HTML)." | unused |
| `descriptionBodyPlain` | "Job description body without opening (as plaintext)." | unused |
| `lists` | "Extra lists (such as requirements, benefits, etc.) from the job posting. This is a list of `{text:NAME, content:"unstyled HTML of list elements"}`" | unused |
| `additional` | "Optional closing content for the job posting (as styled HTML). This may be an empty string." | unused |
| `additionalPlain` | "Optional closing content for the job posting (as plaintext). This may be an empty string." | unused |
| `hostedUrl` | "A URL which points to Lever's hosted job posting page." | unused |
| `applyUrl` | "A URL which points to Lever's hosted application form to apply to the job posting." | **used** |
| `workplaceType` | "Describes the primary workplace environment for a job posting. May be one of `unspecified`, `on-site`, `remote`, or `hybrid`. Not filterable" | **used** |
| `salaryRange` | "Object with `currency`, `interval`, `min`, and `max`. This field is optional." | unused |
| `salaryDescription` | "Optional description for the Salary range (as styled HTML)." | unused |
| `salaryDescriptionPlain` | "Optional description for the Salary range (as plainText)." | unused |
| `createdAt` | **undocumented** — absent from the list-API field table; only appears in responses | read nowhere; `posted_at` is hardcoded `null` (`lever.ts:98`) |

The same README states the purpose of the API: "This API is designed to help you create a job site."

### 1.3 One live list request

`GET https://api.lever.co/v0/postings/spotify?mode=json&limit=1` — HTTP **200** on 2026-12-08. Field names present on the single sample posting (names only, no values): `additional`, `additionalPlain`, `applyUrl`, `categories` (object with `allLocations`, `commitment`, `department`, `location`, `team`), `country`, `createdAt`, `description`, `descriptionBody`, `descriptionBodyPlain`, `descriptionPlain`, `hostedUrl`, `id`, `lists`, `opening`, `openingPlain`, `text`, `workplaceType`.

| Named field | Present | Type | Documented |
| --- | --- | --- | --- |
| `descriptionPlain` | yes | string | yes |
| `description` | yes | string | yes |
| `lists` | yes | array | yes |
| `additional` | yes | string | yes |
| `additionalPlain` | yes | string | yes |
| `workplaceType` | yes | string | yes |
| `categories` | yes | object | yes |
| `createdAt` | yes | number | **no** |

### 1.4 Cause of each empty item

| Empty UI item | Cause | Evidence |
| --- | --- | --- |
| Description | The adapter never reads `description`/`descriptionPlain` (schema is limited to `lever.ts:24-39`), and the worker has no `description_text` column in `JobRowUpsert` (`store.ts:113-121`). The page only renders the section when the column is non-empty (`job-details.tsx:148-152`, contract line 83 "If it is empty, show no description section"). The data exists in the payload — see 1.3. | `lever.ts:24-39`, `store.ts:113-121`, `jobs-ui-contract.md:83` |
| Seniority | No Lever field is mapped and the documented API has no seniority field (`level` exists only as a *query* filter). `seniority` is never written by the worker, so it stays `null` and `mapOpenJob` falls back to `null` (`jobs.mapper.ts:149-150`). | `jobs.mapper.ts:149-150`, `store.ts:113-121` |
| Experience | Same: no documented Lever field, and `experience_min_years` / `experience_max_years` are not in `JobRowUpsert`; `formatExperienceRange(null, null)` yields nothing (`job-details.tsx:33-36`, `:49-52`). | `store.ts:113-121`, `jobs.mapper.ts:151-160` |
| Posted date | Lever documents no posting date at all; `createdAt` is undocumented, so the adapter deliberately hardcodes `postedAt: null` (`lever.ts:20-21`, `:98`). The contract hides the Posted cell when `posted_at` is null (`jobs-ui-contract.md:78`), and `sync.ts:65` states observation time is "Never used as posted_at". | `lever.ts:18-22`, `lever.ts:98`, `sync.ts:65`, `jobs-ui-contract.md:78` |

### 1.5 Is there a rule that stopped the description from being stored?

**No.** No rule in `docs/skills/`, `AGENTS.md` or `docs/` forbids storing a job description — the UI contract in fact *requires* the column:

> "6. Description excerpts — Use description_text only. If it is empty, show no description section." — `docs/jobs-ui-contract.md:82-83`

What actually limited the adapter is its own comment, i.e. an implementation scope decision made when the adapter was written, not a data rule:

> "Documented field names ("Get a list of job postings", README of https://github.com/lever/postings-api, read 2026-12-07): id, text, categories.location, categories.commitment, workplaceType, applyUrl, country, hostedUrl. Nothing else is read." — `packages/adapters/src/lever.ts:15-18`

The other governing rules are about display, not storage: "Never invent copy or summaries. Descriptions appear only as deterministic excerpts." (`docs/jobs-ui-contract.md:9`) and "Never generate or rewrite text." (`docs/jobs-ui-contract.md:88`).

### 1.6 May we store a description excerpt?

**Yes, with conditions.** The postings API documentation grants the use for exactly our case:

> "This API is designed to help you create a job site." — `https://github.com/lever/postings-api` (README, "Introduction", read 2026-12-08)
>
> "Note that all job postings in the `published` state are publicly viewable. These jobs may be scraped by third parties." — same README, "Introduction"

The Lever corporate terms (`https://www.lever.co/terms-of-service/`, HTTP 200, read 2026-12-08) are a software/services agreement for Lever customers; a text search for `scrap`, `crawl`, `robot`, `automated`, `job post`, `posting` returns **no** reuse clause (only §9.5, about customers pulling their own data "via API functionality"). No clause prohibits excerpting posted content.

Our internal limits still apply: excerpt only, from `description_text`, first one or two sentences capped at 240 characters, whitespace normalised, no rewriting (`docs/jobs-ui-contract.md:83-88`), and the employer link (`applyUrl`) remains the call to action, so the source is always one click away.

---

## Part 2: the two reference sites (references only)

| Site | Pages fetched (status) | API or feed for reuse | Reuse clause | Classification |
| --- | --- | --- | --- | --- |
| `https://directroles.net` | `/` 200, `/terms.html` 200 (2026-12-08) | **None published.** The homepage links only to `/terms.html` and `/privacy.html`; no developer or API page exists. | "4. Acceptable use You agree not to scrape, resell, or redistribute listings, abuse the Service, or attempt to circumvent access controls." | **PROHIBITED** — the terms forbid scraping and redistribution of listings; no API exists to use instead. |
| `https://www.jobzyn.com/fr` | `/fr` 200, `/fr/cgu` 200; `/fr/cgv`, `/fr/terms`, `/fr/mentions-legales`, `/fr/conditions-generales`, `/fr/legal` all 404 (2026-12-08) | **None published.** No API/feed page found. | **UNVERIFIED-TERMS** — the CGU contain no automated-access, scraping or reuse clause (searched `scrap`, `extraction`, `robot`, `API`, `collecte`, `réutilisation`: no match). | **UNVERIFIED-TERMS** — silence is not permission (see `docs/skills/job-source-verification.md:18`). |

Neither site was crawled beyond the homepage and terms pages.

---

## Part 3: candidate sources with documented feeds or APIs

### 3.1 Field-by-field

**Remotive**
1. Docs: `https://github.com/remotive-com/remote-jobs-api` (the `https://remotive.com/api-documentation` URL redirects here). Endpoint: `GET https://remotive.com/api/remote-jobs` (HTTP 200).
2. No key, no registration. Rate guidance: "we advise max. 4 times a day … Note that excessive requests (more than 2x per minute) will be blocked."
3. Terms: "API documentation and access is granted so that developers can share our jobs further. Please do not submit Remotive jobs to third Party websites, including but not limited to: Jooble, Neuvoo, Google Jobs, LinkedIn Jobs." … "Displaying our jobs in order to collect signups/email addresses to show a listing constitutes a breach of our terms of services."
4. Attribution: "**Please link back to the URL found on Remotive AND mention Remotive as a source in order to Remotive to get traffic from your listing**. If you don't do that, we'll terminate your API access, sorry!" … "Jobs displayed are delayed by 24 hours".
5. Date: `publication_date` ("Publication date and time on remotive.com").
6. Location: `candidate_required_location` ("Geographical restriction for the remote candidate, if any."), documented example `"Worldwide"` — can express worldwide remote; Morocco only if a posting names it.
7. Apply link: `url` — "Job listing detail url" `https://remotive.com/remote-jobs/...` → **the source site**, not the employer.
8. Last 30 days: **15** (of 15 postings returned by one request).
9. Classification: **PERMITTED-WITH-CONDITIONS** — usable, but every apply/link must return to Remotive and must credit it, which defeats "Apply directly"; our free board is not the "collect signups to show a listing" pattern the terms forbid.

**Remote OK**
1. Docs/endpoint: `https://remoteok.com/api` (HTTP 200, JSON array whose first element carries the API licence text). Terms: `https://remoteok.com/legal` (HTTP 200).
2. No key, no registration.
3. Terms (API payload, element 0): "API Terms of Service: Please link back (with follow, and without nofollow!) to the URL on Remote OK and mention Remote OK as a source, so we get traffic back from your site. If you do not we'll have to suspend API access." Site terms: "You agree to link back with a web hyperlink or in-app hyperlink to our site on the page or app screen where you use the data from our APIs or site."
4. Attribution: as quoted above; also "Please don't use the Remote OK logo without written permission as it's a registered trademark, please DO use our name Remote OK though."
5. Date: `date` and `epoch` present on every posting.
6. Location: `location` — free-text field; can carry "Worldwide" or a country, but no structured code.
7. Apply link: `apply_url` → **the employer**; `url` is the Remote OK listing page.
8. Last 30 days: **100** (of 100 postings returned by one request).
9. Classification: **PERMITTED-WITH-CONDITIONS** — the employer apply link is preserved, but a "follow, without nofollow" link back to Remote OK plus a named credit is mandatory on every page that shows the data.

**Arbeitnow**
1. Docs: `https://www.arbeitnow.com/api/job-board-api` (HTTP 200) and `https://www.arbeitnow.com/blog/job-board-api`; the Postman document is at `https://documenter.getpostman.com/view/18545278/UVJbJdKh`. Endpoint: `GET https://www.arbeitnow.com/api/job-board-api` (paginated).
2. No key: "the Free Job Search API on the job board, requires no API key and API has been documented" (blog, 2026-08-01).
3. Terms: **UNVERIFIED-TERMS** — no reuse, attribution or prohibition clause found on the API page, the blog post or the imprints.
4. Attribution: none published found.
5. Date: `created_at` (Unix seconds).
6. Location: `location` plus a boolean `remote`; Germany-centric, so Morocco coverage would be incidental.
7. Apply link: `url` — resolves to `https://www.arbeitnow.com/jobs/...` → **the source site**, not the employer.
8. Last 30 days: **300** (of 300 postings returned by one page).
9. Classification: **UNVERIFIED-TERMS** — documented and keyless, but no permission clause was located, and the apply link never reaches the employer.

**We Work Remotely**
1. Docs: `https://weworkremotely.com/remote-job-rss-feed` (HTTP 200). Feed: `https://weworkremotely.com/remote-jobs.rss` (HTTP 200, RSS 2.0), plus per-category feeds.
2. No key, no registration.
3. Terms (official feed page): "Looking to fill a remote job feed and want to use openings listed on WWR? No problem! Our public rss feed can help you with that. Anyone can use the feed, all we ask is that you attribute the links back to We Work Remotely."
4. Attribution: "all we ask is that you attribute the links back to We Work Remotely."
5. Date: `pubDate` on every item.
6. Location: `region`, `country`, `state` elements (region carries `Anywhere in the World`) — can identify worldwide remote.
7. Apply link: `link` → `https://weworkremotely.com/...` → **the source site**; no employer URL is exposed in the feed.
8. Last 30 days: **100** (of 100 items in the feed).
9. Classification: **PERMITTED-WITH-CONDITIONS** — the clearest permission found, but the link must stay on WWR, so the apply button cannot point at the employer.

**Himalayas**
1. Docs: `https://himalayas.app/api` (HTTP 200); OpenAPI at `https://himalayas.app/docs/openapi.json`. Endpoints: `GET https://himalayas.app/jobs/api?limit=20` (cursor), `GET https://himalayas.app/jobs/api/search`, `GET https://himalayas.app/jobs/api/companies/:company/jobs/:slug`.
2. No key required: "No API key is required. Every endpoint works without one". A free key gives "60 requests per minute and 10,000 per day" and needs an account; not needed for testing.
3. Terms (`https://himalayas.app/terms`, clause 113): "These terms apply when you use the Himalayas Remote Jobs API, including with an API key. You may use the API in personal and commercial integrations, including showing Himalayas jobs on your own job board, website or app. You do not need to ask us first."
4. Attribution (clause 113(b)): "Clearly identify Himalayas as the source of the jobs, with a visible link to the Himalayas job or to himalayas.app." Also 113(c): "Show the jobs only on sites and apps you operate. Do not pass them on to third parties … including through feeds or JobPosting structured data."
5. Date: `pubDate` — documented as "When the job was last updated, as a Unix timestamp in seconds", i.e. **not** a posting date; `expiryDate` is the latest listing date.
6. Location: `locationRestrictions` — "Optional array. Countries where candidates must be located" plus `timezoneRestrictions`; can express Morocco and worldwide (empty array).
7. Apply link: `applicationLink` — "Link to apply for the position", and clause 113(a): "Every Apply action for a job from Himalayas must use the applicationLink supplied by the API. **Do not replace it with a direct employer or applicant tracking system link.**" → **the source site by contract**.
8. Last 30 days: not counted — the feed is cursor-paginated at 20 rows per request and `pubDate` is an update stamp, not a posting date.
9. Classification: **PROHIBITED for DirectApply** — the API is open, but the terms forbid the one thing this product does: linking to the employer instead of Himalayas.

**Adzuna**
1. Docs: `https://developer.adzuna.com/` (HTTP 200) and `https://developer.adzuna.com/docs/search` (HTTP 200). Pattern: `GET https://api.adzuna.com/v1/api/jobs/{country}/search/{page}?app_id={YOUR API ID}&app_key={YOUR API KEY}&results_per_page=20` — the endpoint answers **401 AUTH_FAIL** without credentials (verified 2026-12-08).
2. **Key required.** Registration: "Register for an API key now"; a developer account with `app_id` and `app_key`. Not created (out of scope).
3. Terms: **UNVERIFIED-TERMS** — `https://developer.adzuna.com/terms` returns 404 and `https://www.adzuna.com/api-terms` / `/terms-and-conditions` return **405 "Human Verification"**; per `docs/skills/job-source-verification.md:26` I stopped there.
4. Attribution: not verified (terms unreachable).
5. Date: `created` appears in documented example results; full field list needs a key.
6. Location: per-country endpoints plus an `area` object; Morocco coverage not verified.
7. Apply link: results carry `redirect_url` (Adzuna redirector) in the documented example — i.e. routed through Adzuna.
8. Last 30 days: not counted (no credentials).
9. Classification: **UNCLEAR** — key required, terms unreadable to us, applying goes through Adzuna.

**Jooble**
1. Docs: `https://jooble.org/api/about` → **403 "Just a moment... Enable JavaScript and cookies to continue"** (2026-12-08). `robots.txt` (HTTP 200) disallows `/desc/`, `/away/`, `/click/AFSClick`, `/Export/`, `/Handlers`, `/employer/api` for `*`.
2. Key required by design (Jooble issues per-partner API keys); registration details could not be read because the docs page is behind an anti-bot challenge. Not attempted.
3. Terms: **UNVERIFIED-TERMS** — no terms page could be fetched (403).
4. Attribution: not verified.
5. Date: not verified.
6. Location: not verified.
7. Apply link: not verified; `/click/AFSClick` and `/away/` being disallowed suggests click-tracking redirects.
8. Last 30 days: not counted.
9. Classification: **NOT SUPPORTED** — an anti-bot challenge blocks the documentation, which is a blocking control (`job-source-verification.md:26`). Do not retry or work around it.

---

## Part 4: Morocco-specific boards

| Board | Documented API or feed | robots.txt (2026-12-08) | Terms clause on automated access | Classification |
| --- | --- | --- | --- | --- |
| Rekrute (`rekrute.com`) | **None found.** No API/feed documented; homepage links expose no developer page. | HTTP 200; **no `User-agent: *` block** — only per-bot groups, most `Disallow: /`, plus `Sitemap: https://www.rekrute.com/sitemap.xml` | Not located: `/conditions.html` and `/conditions-generales-utilisation.html` both 404. | **UNVERIFIED-TERMS** — no permission, no documented feed, no generic robots rule. |
| Emploi.ma (`emploi.ma`) | **None found.** | HTTP 200: `User-agent: *` / `Content-Signal: search=yes,ai-train=no,use=reference` / `Allow: /`; training crawlers disallowed | Not reachable: `/conditions-generales` returned **403** to a non-browser client — a blocking control, so I stopped. | **NOT SUPPORTED** — HTML pages return 403 to us; no API; terms unreadable. |
| MarocAnnonces (`marocannonces.com`) | **None found.** | HTTP 200: `User-agent: *` → `Disallow: /` (generic agents are disallowed the whole site; only named search bots are allowed specific paths) | Not located (`/cgu.html` 404); the robots rule already decides it. | **PROHIBITED** — robots.txt disallows all paths for generic user agents. |

No listing page was fetched on any of the three; only `robots.txt` and two terms-URL guesses.

---

## Which sources can satisfy a 30-day filter with a documented date, and where they link

| Source | Documented date field | Points to employer? | Verdict |
| --- | --- | --- | --- |
| Remote OK | `date` / `epoch` | **Yes** — `apply_url` | Best fit on link target; needs a "follow" link back and a named credit on the page. |
| Remotive | `publication_date` | No — `url` is Remotive's own page | 24-hour delay plus mandatory link-back. |
| We Work Remotely | `pubDate` | No — `link` is WWR's page | Explicit permission, but no employer URL in the feed. |
| Arbeitnow | `created_at` | No — `url` is Arbeitnow's page | No terms clause found. |
| Himalayas | `pubDate` (last **updated**, not posted) | No, and forbidden to swap — `applicationLink` must be used | Blocked by clause 113(a). |
| Adzuna | `created` (in documented example) | Routed through Adzuna (`redirect_url`) | Needs a key; terms unreachable. |
| Jooble | unverified | unverified | Docs behind an anti-bot challenge. |
| Lever (current ATS source) | **none documented** (`createdAt` undocumented) | **Yes** — `applyUrl` | Keep the direct-employer model; posted dates will stay empty. |

Counts above are what one documented request returned on 2026-12-08 (Remotive 15, Remote OK 100, Arbeitnow 300, WWR 100); they are not total inventories.

---

## Notes and open items

* The rule cited by the user, "the Lever postings documentation cited in docs/skills/job-source-verification.md", does not exist: that skill contains no Lever section or URL. The only citation in the repository is the adapter comment at `packages/adapters/src/lever.ts:15-16`. Worth adding the link to the skill.
* Storing a description excerpt needs no permission change, only an adapter field (`descriptionPlain`) plus one column write in `JobRowUpsert`; seniority, experience and posting date cannot be filled from Lever, because the documented API has no such fields.
* Nothing was written to the database, no fixture script was run, no `db push`, no commit, push or staging, and `.env.local` was not read.
* `git status` after this report:

```
$ git status
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   apps/web/src/app/jobs/page.tsx
	modified:   docs/jobs-ui-contract.md

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	docs/reports/

no changes added to commit (use "git add" and/or "git commit -a")
```

The two modified files date from the previous, separately approved ticket (the sample-data notice removal); this task touched neither. `docs/reports/aggregator-discovery.md` is the only file this task adds.
