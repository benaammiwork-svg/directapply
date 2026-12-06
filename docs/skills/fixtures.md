# Fixtures

Demo fixture identifiers use the `fixture-` prefix:

- companies: `slug`
- career sources: `board_token`
- jobs: `external_id`

Never read, update, or delete a row without the prefix. Do not use a broad table-wide update or delete to work around a fixture query. The RLS test's temporary rows use a separate test prefix and are not demo fixtures.

## Script behavior

| Command | Safety behavior |
|---|---|
| `seed` | **Refuses safely**: if any fixture rows exist, it skips instead of inserting duplicates. |
| `seed-more` | **Refuses safely**: if any of its additional fixture companies or jobs exist, it skips. |
| `enrich` | **Idempotent overwrite** for known fixture attributes; running it again produces the same attributes. It currently prints only an updated count. |
| `set-posted` | **Rerunnable but not value-idempotent**: it updates the same fixture set, but posted timestamps are relative to the run time. It leaves three fixture rows without a posted date. |
| `unseed` | **Idempotent delete** of all fixture rows; it verifies that none remain. |

## Required reporting

For every fixture run, report inserted, updated, and removed rows **per table** (`companies`, `career_sources`, `jobs`), including zeros. Do not rely on the script's summary when it prints only a total or a single count; derive the delta and report it.

- Never print the service-role key.
- Never describe a fixture as a real opening, real company, or real source.
- Do not run a fixture script on a database that contains real rows without explicit approval and a prefix-based precheck.
