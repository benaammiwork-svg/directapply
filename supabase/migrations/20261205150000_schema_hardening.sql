-- DirectApply - Ticket 01.5 schema hardening.
-- Preconditions checked before applying: zero companies/jobs rows, so no
-- backfill is required for the new domain or source/company constraints.

-- ---------------------------------------------------------------------------
-- 1. Clients may only see verified companies.
-- ---------------------------------------------------------------------------
drop policy if exists "Companies are readable" on public.companies;

create policy "Verified companies are readable"
  on public.companies
  for select
  to anon, authenticated
  using (verified);

-- ---------------------------------------------------------------------------
-- 2. A job's company must be the same company that owns its source.
-- ---------------------------------------------------------------------------
alter table public.career_sources
  add constraint career_sources_id_company_id_key unique (id, company_id);

-- Replace the single-column source FK. The existing jobs.company_id FK stays
-- in place, so the company reference is still enforced directly as well.
alter table public.jobs
  drop constraint jobs_source_id_fkey;

alter table public.jobs
  add constraint jobs_source_company_fkey
  foreign key (source_id, company_id)
  references public.career_sources (id, company_id)
  on delete cascade;

-- ---------------------------------------------------------------------------
-- 3. Domains are stored normalized: lowercase and trimmed.
-- ---------------------------------------------------------------------------
alter table public.companies
  add constraint companies_domain_normalized
  check (domain is null or domain = lower(btrim(domain)));
