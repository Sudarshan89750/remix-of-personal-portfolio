-- Speed up "assigned to me" lookups.
create index if not exists jobs_freelancer_idx
  on public.jobs (freelancer_id)
  where freelancer_id is not null;
