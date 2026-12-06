-- DirectApply - job attributes for the public filter panel.
-- All new columns are optional facts: null means the source did not publish
-- the value, and empty arrays mean nothing was recorded.

alter table public.jobs
  add column employment_type text,
  add column contract_type text,
  add column technologies text[] not null default '{}',
  add column country_codes text[] not null default '{}';

alter table public.jobs
  add constraint jobs_employment_type_valid
    check (
      employment_type is null
      or employment_type in ('full_time', 'part_time', 'internship', 'unknown')
    ),
  add constraint jobs_contract_type_valid
    check (
      contract_type is null
      or contract_type in ('permanent', 'fixed_term', 'freelance', 'unknown')
    ),
  add constraint jobs_technologies_valid
    check (
      array_position(technologies, null) is null
      and (
        technologies = '{}'::text[]
        or array_to_string(technologies, ',')
          ~ '^[a-z0-9][a-z0-9+#.-]{0,39}(,[a-z0-9][a-z0-9+#.-]{0,39})*$'
      )
    ),
  add constraint jobs_country_codes_valid
    check (
      array_position(country_codes, null) is null
      and (
        country_codes = '{}'::text[]
        or array_to_string(country_codes, ',') ~ '^[A-Z]{2}(,[A-Z]{2})*$'
      )
    );

create index jobs_technologies_gin_idx
  on public.jobs using gin (technologies);

create index jobs_country_codes_gin_idx
  on public.jobs using gin (country_codes);

comment on column public.jobs.employment_type is
  'Published employment type. Null means not published.';
comment on column public.jobs.contract_type is
  'Published contract type. Null means not published.';
comment on column public.jobs.technologies is
  'Lowercase technology slugs. Empty means none recorded.';
comment on column public.jobs.country_codes is
  'Uppercase ISO 3166-1 alpha-2 eligibility codes. Empty means eligibility not recorded.';
