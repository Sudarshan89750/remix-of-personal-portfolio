-- Proposals so talent can apply and business can hire

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  freelancer_id uuid not null references public.profiles (id) on delete cascade,
  cover_letter text not null default '',
  proposed_price numeric not null check (proposed_price > 0),
  estimated_duration text,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (job_id, freelancer_id)
);

create index proposals_job_idx on public.proposals (job_id);
create index proposals_freelancer_idx on public.proposals (freelancer_id);
create index proposals_status_idx on public.proposals (status);

alter table public.proposals enable row level security;

create policy proposals_select
  on public.proposals for select to authenticated
  using (
    freelancer_id = auth.uid()
    or exists (
      select 1 from public.jobs j
      where j.id = job_id and j.client_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy proposals_insert_own
  on public.proposals for insert to authenticated
  with check (
    freelancer_id = auth.uid()
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.status = 'open'
        and j.client_id <> auth.uid()
    )
  );

create policy proposals_update_participants
  on public.proposals for update to authenticated
  using (
    freelancer_id = auth.uid()
    or exists (
      select 1 from public.jobs j
      where j.id = job_id and j.client_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    freelancer_id = auth.uid()
    or exists (
      select 1 from public.jobs j
      where j.id = job_id and j.client_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create or replace function public.accept_proposal(p_proposal_id uuid)
returns public.jobs
language plpgsql
security definer
set search_path = public
as $$
declare
  prop public.proposals;
  job public.jobs;
begin
  select * into prop from public.proposals where id = p_proposal_id for update;
  if not found then
    raise exception 'Proposal not found';
  end if;
  if prop.status <> 'pending' then
    raise exception 'Proposal is not pending';
  end if;

  select * into job from public.jobs where id = prop.job_id for update;
  if not found then
    raise exception 'Job not found';
  end if;
  if job.client_id <> auth.uid()
     and not exists (
       select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
     ) then
    raise exception 'Not allowed';
  end if;
  if job.status <> 'open' then
    raise exception 'Job is not open';
  end if;

  update public.proposals
    set status = 'accepted'
    where id = prop.id;

  update public.proposals
    set status = 'rejected'
    where job_id = prop.job_id
      and id <> prop.id
      and status = 'pending';

  update public.jobs
    set freelancer_id = prop.freelancer_id,
        status = 'assigned'
    where id = prop.job_id
    returning * into job;

  return job;
end;
$$;

revoke all on function public.accept_proposal(uuid) from public;
grant execute on function public.accept_proposal(uuid) to authenticated;
