-- Close insert-time bypasses. The update triggers guard assignment, but a direct INSERT could
-- create a job already "assigned" to someone else, or a proposal already "accepted".
-- That would let a user fake a hire and then leave a review on a stranger.

drop policy if exists jobs_insert_own on public.jobs;
create policy jobs_insert_own
  on public.jobs for insert to authenticated
  with check (
    client_id = (select auth.uid())
    and status = 'open'
    and freelancer_id is null
  );

drop policy if exists proposals_insert_own on public.proposals;
create policy proposals_insert_own
  on public.proposals for insert to authenticated
  with check (
    freelancer_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.status = 'open'
        and j.client_id <> (select auth.uid())
    )
  );

-- Notes: once a job is assigned, only the client and the hired photographer may read or write them.
-- Before that, anyone with a proposal on the job can. Without this, a rejected bidder could read the hired thread.
create or replace function private.job_unassigned(p_job uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.jobs where id = p_job and freelancer_id is null);
$$;

revoke all on function private.job_unassigned(uuid) from public, anon;
grant execute on function private.job_unassigned(uuid) to authenticated;

drop policy if exists job_messages_select on public.job_messages;
create policy job_messages_select
  on public.job_messages for select to authenticated
  using (
    exists (
      select 1 from public.jobs j
      where j.id = job_id
        and (j.client_id = (select auth.uid()) or j.freelancer_id = (select auth.uid()))
    )
    or (
      private.job_unassigned(job_id)
      and exists (
        select 1 from public.proposals p
        where p.job_id = job_messages.job_id
          and p.freelancer_id = (select auth.uid())
      )
    )
  );

drop policy if exists job_messages_insert on public.job_messages;
create policy job_messages_insert
  on public.job_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and (
      exists (
        select 1 from public.jobs j
        where j.id = job_id
          and (j.client_id = (select auth.uid()) or j.freelancer_id = (select auth.uid()))
      )
      or (
        private.job_unassigned(job_id)
        and exists (
          select 1 from public.proposals p
          where p.job_id = job_messages.job_id
            and p.freelancer_id = (select auth.uid())
        )
      )
    )
  );