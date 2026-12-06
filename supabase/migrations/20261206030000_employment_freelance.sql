-- DirectApply - Ticket 02.2f: allow freelance employment type.

alter table public.jobs
  drop constraint jobs_employment_type_valid;

alter table public.jobs
  add constraint jobs_employment_type_valid
    check (
      employment_type is null
      or employment_type in (
        'full_time',
        'part_time',
        'internship',
        'freelance',
        'unknown'
      )
    );
