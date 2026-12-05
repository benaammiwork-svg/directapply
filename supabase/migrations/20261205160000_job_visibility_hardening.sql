-- DirectApply - Ticket 01.6 job visibility and domain hardening.
-- Preconditions checked before applying: no companies/jobs rows, and no
-- existing domain violates the stricter whitespace rule.

-- ---------------------------------------------------------------------------
-- 1. Public clients may only see open jobs from verified companies.
-- ---------------------------------------------------------------------------
drop policy if exists "Open jobs are readable" on public.jobs;

create policy "Open verified jobs are readable"
  on public.jobs
  for select
  to anon, authenticated
  using (
    status = 'open'
    and exists (
      select 1
      from public.companies c
      where c.id = jobs.company_id
        and c.verified = true
    )
  );

-- ---------------------------------------------------------------------------
-- 2. Domains reject every whitespace character, not only surrounding spaces.
-- ---------------------------------------------------------------------------
alter table public.companies
  drop constraint companies_domain_normalized;

alter table public.companies
  add constraint companies_domain_normalized
  check (
    domain is null
    or (
      domain = lower(btrim(domain))
      and domain !~ '\s'
    )
  );
