# Job Source Verification

Use this skill before adding any ATS adapter or ingestion source. Record the date checked with every claim.

## Source priority

1. **A — documented public job API.** The API is documented by the ATS vendor or employer and is intended for job-board use.
2. **B — stable JSON endpoint.** A JSON endpoint that the employer's own careers page uses for its listings, with no HTML listing scraping.
3. **C — schema.org JobPosting.** Markup on individual public job pages, used only when A and B are absent.
4. **D — otherwise NOT SUPPORTED.**

**HTML listing scraping is never allowed.** Undocumented endpoints are **CONDITIONAL**, never SUPPORTED. Do not use an undocumented endpoint merely because it returns JSON.

## Terms

Find the employer's or ATS provider's terms that govern the board or API. Quote the automated-access clause verbatim, with its URL and date checked.

If no clause is found, record **UNVERIFIED-TERMS**. This is not permission. It means the source cannot be classified SUPPORTED until the absence or scope is resolved.

## robots.txt

Fetch robots.txt for the exact host that serves the API. Quote the applicable rule, or state the HTTP status and that no rule exists. A missing robots.txt is **not** permission; record it as missing.

## Blocking controls

Login, CAPTCHA, anti-bot steps, or rate-limit workarounds mean **NOT SUPPORTED**. Stop touching that source immediately. Do not bypass, rotate identities, or work around a limit.

## Categories

- **SUPPORTED** — documented API, robots.txt allows the path, and readable terms contain no prohibition.
- **CONDITIONAL** — the source is undocumented, or terms/robots leave a material unresolved condition. Do not build an adapter from a CONDITIONAL source without explicit approval.
- **NOT SUPPORTED** — no acceptable source, a blocking control, a prohibited term, or a robots rule that disallows the path.

## Evidence standard

Every claim needs:

- the URL checked;
- the quoted robots rule or terms clause;
- the HTTP status;
- the date checked.

Report the board URL, API pattern, HTTP status and job count, robots rule, terms result, and classification. Do not paste job contents into the report.
