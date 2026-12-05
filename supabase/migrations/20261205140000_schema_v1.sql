-- DirectApply - schema v1: companies, career sources, jobs.
--
-- Deliberately minimal. Job categories, technologies, locations, saved jobs,
-- applications, profiles and the `ingest` schema are later tickets.
-- All writes happen through the service role only; clients get read-only
-- access to companies and open jobs (see the RLS section).

-- ---------------------------------------------------------------------------
-- Shared: keep updated_at honest without trusting callers.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- companies
-- ---------------------------------------------------------------------------
create table public.companies (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  -- Nullable: only stored once the domain is actually known.
  domain      text unique,
  -- Nullable: only stored once the careers page is actually known.
  careers_url text,
  verified    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint companies_slug_not_blank check (length(btrim(slug)) > 0),
  constraint companies_name_not_blank check (length(btrim(name)) > 0)
);

comment on table public.companies is
  'Employers DirectApply tracks. verified = identity checked against an authoritative source.';

create trigger companies_set_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- career_sources
-- Server-side only: no client read policy and no client privileges.
-- ---------------------------------------------------------------------------
create table public.career_sources (
  id                   uuid primary key default gen_random_uuid(),
  company_id           uuid not null references public.companies (id) on delete cascade,
  -- Adapter id, e.g. 'greenhouse', 'ashby', 'custom'.
  ats                  text not null,
  board_token          text not null,
  careers_url          text,
  state                text not null default 'active',
  last_success_at      timestamptz,
  consecutive_failures integer not null default 0,
  created_at           timestamptz not null default now(),
  constraint career_sources_state_valid
    check (state in ('active', 'paused', 'disabled')),
  constraint career_sources_ats_not_blank check (length(btrim(ats)) > 0),
  constraint career_sources_board_token_not_blank check (length(btrim(board_token)) > 0),
  constraint career_sources_consecutive_failures_non_negative
    check (consecutive_failures >= 0),
  constraint career_sources_company_ats_board_key unique (company_id, ats, board_token)
);

comment on table public.career_sources is
  'One pollable board per row (ATS + board token). Never exposed to clients.';

create index career_sources_company_id_idx on public.career_sources (company_id);
create index career_sources_state_last_success_idx
  on public.career_sources (state, last_success_at nulls first);

-- ---------------------------------------------------------------------------
-- jobs
-- ---------------------------------------------------------------------------
create table public.jobs (
  id               uuid primary key default gen_random_uuid(),
  source_id        uuid not null references public.career_sources (id) on delete cascade,
  company_id       uuid not null references public.companies (id) on delete cascade,
  external_id      text not null,
  title            text not null,
  -- Required and stored exactly as the employer published it. No default:
  -- a job without its original apply URL must never be stored.
  apply_url        text not null,
  location_raw     text,
  -- Excerpt only; full text lives outside Postgres.
  description_text text,
  status           text not null default 'open',
  -- 'unknown' by default: never assume remote-worldwide.
  remote_scope     text not null default 'unknown',
  -- Never invented: left null unless the employer published one.
  posted_at        timestamptz,
  -- Never invented: left null unless the employer published one.
  salary_raw       text,
  -- Candidates for future de-duplication; intentionally NOT unique.
  dedupe_key       text,
  first_seen_at    timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  last_verified_at timestamptz,
  closed_at        timestamptz,
  search_vector    tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(location_raw, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description_text, '')), 'D')
  ) stored,
  constraint jobs_source_external_id_key unique (source_id, external_id),
  constraint jobs_status_valid check (status in ('open', 'closed', 'unknown')),
  constraint jobs_remote_scope_valid
    check (remote_scope in ('worldwide', 'region', 'country', 'hybrid', 'onsite', 'unknown')),
  -- closed_at is set only when the job is closed, and always when it is.
  constraint jobs_closed_at_matches_status
    check ((status = 'closed') = (closed_at is not null)),
  constraint jobs_apply_url_not_blank check (length(btrim(apply_url)) > 0),
  constraint jobs_title_not_blank check (length(btrim(title)) > 0)
);

comment on table public.jobs is
  'Open and closed roles sourced directly from career_sources. Original employer apply_url is authoritative.';

create index jobs_search_vector_idx on public.jobs using gin (search_vector);
create index jobs_status_first_seen_at_idx on public.jobs (status, first_seen_at desc);
create index jobs_company_id_idx on public.jobs (company_id);
create index jobs_source_id_idx on public.jobs (source_id);
create index jobs_dedupe_key_idx on public.jobs (dedupe_key);

-- ---------------------------------------------------------------------------
-- Row level security
-- Read-only surface for clients: companies and open jobs.
-- No insert/update/delete policies: writes go through the service role.
-- ---------------------------------------------------------------------------
alter table public.companies enable row level security;
alter table public.career_sources enable row level security;
alter table public.jobs enable row level security;

create policy "Companies are readable"
  on public.companies
  for select
  to anon, authenticated
  using (true);

create policy "Open jobs are readable"
  on public.jobs
  for select
  to anon, authenticated
  using (status = 'open');

-- career_sources has RLS enabled and no policy, so it is invisible to
-- clients. Revoke the table privileges as well so it cannot be reached
-- even if a policy is added by mistake later.
revoke all on public.career_sources from anon, authenticated;

-- Tables are reachable through the Data API only via explicit grants.
-- Select-only for clients; all writes stay with service_role.
-- NOTE: service_role is a member of anon, so revoking from anon also strips
-- the inherited path; re-grant the table privileges to service_role explicitly.
revoke all on public.companies from anon, authenticated;
revoke all on public.jobs from anon, authenticated;
grant select on public.companies to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant all on public.companies to service_role;
grant all on public.career_sources to service_role;
grant all on public.jobs to service_role;
