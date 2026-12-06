# Project Rules

**Purpose.** Keep changes small, evidence-based, and safe for a Next.js/Supabase jobs product with no real ingestion yet.
**Current phase.** Late Phase 02 / pre-Phase 03: schema, RLS, read path, and a fixture-backed jobs UI exist; the first real adapter and three real companies do not.

## Non-negotiables

- Do not commit, push, or stage without explicit approval.
- Do not use Docker.
- Never print, log, quote, or commit secret values. Read variable names only unless a ticket explicitly authorizes a local command that consumes them.
- Never describe fixture data as real data or a real opening.
- Never invent values in the UI.
- Do not add dependencies without approval.
- Never kill a running process. Reuse an existing dev server when one is running.

## Ticket workflow

1. Read the relevant skill in `docs/skills/`.
2. Run `git status -sb` and report any differences before editing.
3. Make the smallest change that meets the written spec.
4. Run the validation commands relevant to the change and report measured results.
5. Open every screenshot and describe what it shows in one factual sentence.
6. Stop for approval. Do not commit.

## Architecture

| Workspace | Responsibility |
|---|---|
| `apps/web` (`@directapply/web`) | Next.js App Router UI, homepage, `/jobs`, client-side filtering and pagination, OpenNext scripts. |
| `packages/config` (`@directapply/config`) | Zod environment schema and `getEnv`/`parseEnv`. |
| `packages/db` (`@directapply/db`) | Supabase types, client factories, job queries and mapping, technology vocabulary, fixture and RLS scripts. |
| `packages/adapters` (`@directapply/adapters`) | ATS adapter interfaces only; no implementation yet. |
| `packages/core` (`@directapply/core`) | Empty placeholder for future pure domain logic. |
| `packages/ui` (`@directapply/ui`) | Shared badge, button, and class-name primitives. |

**Keys and access.** The `/jobs` read path uses the publishable/anon key from the server and is still subject to RLS. The service-role key is used only by server-side scripts or the server client factory, not by the page. The browser client and server client factories are currently unused by application code. RLS applies in Postgres to `companies` and `jobs`; `career_sources` has no client policy or grant.

**Data flow.** `/jobs` calls `listOpenJobs()`, which creates a publishable-key Supabase client, selects open jobs visible under RLS ordered by `posted_at` descending with nulls last, then `first_seen_at` and `id`, and caps the result at 200. The mapper normalizes rows, the page adds posted display strings and URL filters, then `JobsExplorer` filters, facets, and paginates in the browser. Later filter and page changes use client state and `history.replaceState`; they do not query the database.

## Validation commands

Run from the repository root, in this order, unless the ticket narrows the scope:

1. `git status -sb`
2. `pnpm install --frozen-lockfile`
3. `pnpm typecheck`
4. `pnpm lint`
5. `pnpm test`
6. `pnpm build`
7. `git status --short`

For database changes, also follow `docs/skills/database-change.md`; the RLS suite writes disposable rows and is not part of the default read-only checks. For UI changes, keep an existing dev server running, capture the requested widths, and open every screenshot. Inspect the final status after a build because Next.js may rewrite generated files.
