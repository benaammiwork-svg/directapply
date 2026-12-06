# Database Changes

Use this skill for schema, policy, generated-type, or migration work. The linked database is treated as production unless the operator proves otherwise.

1. **Create a new numbered migration.** Add a new file under `supabase/migrations/` with a later timestamp. Never edit an applied migration or rewrite migration history.
2. **Record the starting state.** Run `supabase migration list --linked` before changing anything and report the local/remote rows. If the CLI is unavailable, stop and ask for the approved CLI; do not add a dependency.
3. **Precheck destructive work.** Before any drop, rename, type change, backfill, truncate, or delete, count the affected rows. Treat any row whose identifier does not start with `fixture-` as real and stop. Example precheck:

   ```sql
   select count(*) from public.jobs
     where external_id not like 'fixture-%';
   select count(*) from public.companies
     where slug not like 'fixture-%';
   select count(*) from public.career_sources
     where board_token not like 'fixture-%';
   ```

4. **Apply only with approval.** The operator runs the approved migration workflow. Do not run a database push, destructive SQL, or fixture script merely to test a migration.
5. **Confirm the ending state.** Run `supabase migration list --linked` again and report that local and remote rows match.
6. **Regenerate types from the remote.** Use the approved linked command to regenerate `packages/db/src/database.types.ts`, then report the exact diff. Do not hand-edit generated types.
7. **Run the RLS suite when authorized.** Use `pnpm --filter @directapply/db test:rls`. It creates disposable rows and deletes them. Report passed/failed assertions, starting counts, final counts, and any difference. Never print key values.

## Reproducibility gap

`supabase/config.jsonc` declares `./seed.sql` as the seed path, but `supabase/seed.sql` does not exist. Demo data is applied by `packages/db/scripts/fixtures.mjs` using the service-role key, not by the Supabase seed path. Therefore a clean database replay is **unverified**, and local reset would not reproduce the fixture data.

Test only what can be tested without scratch-project credentials: a clean checkout, `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`. These prove the application builds and tests, not that the database can be replayed. A true replay needs an isolated, disposable, non-production database approved by the operator; Docker is prohibited, and production must not be used. Until that exists, mark database replay as unverified rather than claiming it passed.
