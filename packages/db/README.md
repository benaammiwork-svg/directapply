# @directapply/db

Database access for DirectApply, backed by Supabase Cloud Postgres.

## Entry points

- `@directapply/db` - the generated `Database` type only.
- `@directapply/db/server` - service-role client, guarded by `server-only`.
- `@directapply/db/browser` - publishable-key client for Client Components.

Import the root entry point from browser code; import the subpaths only where
their runtime is appropriate. Both factories reject legacy key formats;
the server factory reads `SUPABASE_SERVICE_ROLE_KEY` lazily inside the factory.

## Schema

`supabase/migrations/20261205140000_schema_v1.sql` defines:

- `companies` - tracked employers.
- `career_sources` - one pollable ATS/careers board per row; server-only.
- `jobs` - postings with the employer's original `apply_url` and a generated
  full-text search vector.

All three tables have RLS enabled. Anonymous and authenticated clients get
select-only access to `companies` and to `jobs` where `status = 'open'`.
`career_sources` has no client policy or grant. Writes remain with the
service role.

Types in `src/database.types.ts` are generated from the linked cloud schema:

```sh
supabase gen types typescript --linked --schema public
```

## RLS verification

```sh
pnpm --filter @directapply/db test:rls
```

The test reads `apps/web/.env.local`, creates disposable fixtures with the
secret key, attacks them with the publishable key, and deletes the fixtures.
It prints assertions only - never key values.

No credentials belong in this package or its files.
