-- DirectApply - Ticket 02.2e: published experience range.
-- Null means the source did not publish experience. Values are whole years.

alter table public.jobs
  add column experience_min_years smallint,
  add column experience_max_years smallint;

alter table public.jobs
  add constraint jobs_experience_range_valid
    check (
      (experience_min_years is null or experience_min_years between 0 and 40)
      and (experience_max_years is null or experience_max_years between 0 and 40)
      and (
        experience_min_years is null
        or experience_max_years is null
        or experience_min_years <= experience_max_years
      )
    );

comment on column public.jobs.experience_min_years is
  'Minimum published experience in whole years. Null means not published.';
comment on column public.jobs.experience_max_years is
  'Maximum published experience in whole years. Null means not published.';
