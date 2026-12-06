-- DirectApply - Ticket 02.2d: seniority, retiring contract type.
-- contract_type only ever held fixture data. The precheck below refuses to
-- drop it if a non-fixture row has a value, so this migration cannot discard
-- a real employer fact silently.

do $$
begin
  if exists (
    select 1
    from public.jobs
    where contract_type is not null
      and external_id not like 'fixture-%'
  ) then
    raise exception
      'Refusing to drop contract_type: a non-fixture job has a value.';
  end if;
end
$$;

alter table public.jobs
  add column seniority text;

alter table public.jobs
  add constraint jobs_seniority_valid
    check (
      seniority is null
      or seniority in ('internship', 'entry', 'junior', 'mid', 'senior', 'lead', 'unknown')
    );

create index jobs_seniority_idx on public.jobs (seniority);

comment on column public.jobs.seniority is
  'Published seniority level. Null means not published; unknown means published without a recognized level.';

alter table public.jobs
  drop constraint jobs_contract_type_valid;

alter table public.jobs
  drop column contract_type;
