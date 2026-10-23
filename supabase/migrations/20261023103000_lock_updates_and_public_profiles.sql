-- Lock job and proposal updates, stop client plan changes, require real email confirmation,
-- and let anonymous crawlers read approved talent profiles (no email column).

-- ── Email confirmation ───────────────────────────────────────────────────────
drop trigger if exists on_auth_user_auto_confirm on auth.users;
drop function if exists public.auto_confirm_user();

-- ── Admin status changes go through a definer RPC (column grant revoked) ───
create or replace function public.admin_set_profile_status(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not private.is_admin() then
    raise exception 'Not allowed';
  end if;
  if p_status not in ('pending', 'approved', 'blocked') then
    raise exception 'Invalid status';
  end if;
  update public.profiles
    set status = p_status
    where id = p_id;
  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

revoke all on function public.admin_set_profile_status(uuid, text) from public, anon;
grant execute on function public.admin_set_profile_status(uuid, text) to authenticated;

-- ── Profile column grants: no client write of role, status, or plan ────────
revoke insert on table public.profiles from authenticated;
grant insert (
  id,
  email,
  first_name,
  last_name,
  bio,
  city,
  state,
  country,
  avatar_url,
  skills,
  hourly_rate,
  availability_status
) on table public.profiles to authenticated;

revoke update on table public.profiles from authenticated;
grant update (
  first_name,
  last_name,
  bio,
  city,
  state,
  country,
  avatar_url,
  skills,
  hourly_rate,
  availability_status,
  updated_at
) on table public.profiles to authenticated;

create or replace function public.profiles_guard()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role
       and coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
      raise exception 'role cannot be changed by client';
    end if;
    if new.membership_tier is distinct from old.membership_tier
       and coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
      raise exception 'membership cannot be changed by client';
    end if;
    if new.status is distinct from old.status
       and coalesce(auth.jwt() ->> 'role', '') <> 'service_role'
       and not private.is_admin() then
      raise exception 'status cannot be changed by client';
    end if;
    new.updated_at = now();
  end if;
  return new;
end;
$$;

-- ── Public talent cards for crawlers ────────────────────────────────────────
drop policy if exists profiles_select_public_talent on public.profiles;
create policy profiles_select_public_talent
  on public.profiles for select to anon
  using (role = 'talent' and status = 'approved');

-- ── Jobs: owner or admin may edit copy and status. Not assignment. ─────────
drop policy if exists jobs_update_participants on public.jobs;
create policy jobs_update_owner
  on public.jobs for update to authenticated
  using (client_id = auth.uid() or private.is_admin())
  with check (client_id = auth.uid() or private.is_admin());

revoke update on table public.jobs from anon, authenticated;
grant update (
  title,
  description,
  category,
  budget,
  city,
  status,
  event_date,
  duration
) on table public.jobs to authenticated;

create or replace function public.jobs_guard()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_setting('photogigs.accept_proposal', true) = '1' then
    return new;
  end if;
  if new.client_id is distinct from old.client_id
     or new.freelancer_id is distinct from old.freelancer_id
     or new.id is distinct from old.id then
    raise exception 'job ownership cannot be changed';
  end if;
  if new.status = 'assigned' and old.status is distinct from 'assigned' then
    raise exception 'assignment happens when a proposal is accepted';
  end if;
  if old.status = 'assigned' and new.status not in ('assigned', 'closed') then
    raise exception 'assigned jobs can only be closed';
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_guard_trg on public.jobs;
create trigger jobs_guard_trg
  before update on public.jobs
  for each row execute function public.jobs_guard();

revoke all on function public.jobs_guard() from public, anon, authenticated;

-- ── Proposals: talent withdraws, client rejects, accept_proposal assigns ───
revoke update on table public.proposals from anon, authenticated;
grant update (status) on table public.proposals to authenticated;

create or replace function public.proposals_guard()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_setting('photogigs.accept_proposal', true) = '1' then
    return new;
  end if;
  if new.job_id is distinct from old.job_id
     or new.freelancer_id is distinct from old.freelancer_id
     or new.cover_letter is distinct from old.cover_letter
     or new.proposed_price is distinct from old.proposed_price
     or new.estimated_duration is distinct from old.estimated_duration
     or new.id is distinct from old.id then
    raise exception 'proposal fields are locked';
  end if;
  if auth.uid() = old.freelancer_id then
    if old.status = 'pending' and new.status = 'withdrawn' then
      return new;
    end if;
    raise exception 'talent can only withdraw a pending proposal';
  end if;
  if exists (
    select 1 from public.jobs j
    where j.id = old.job_id and j.client_id = auth.uid()
  ) then
    if old.status = 'pending' and new.status = 'rejected' then
      return new;
    end if;
    raise exception 'client can only reject a pending proposal';
  end if;
  raise exception 'not allowed';
end;
$$;

drop trigger if exists proposals_guard_trg on public.proposals;
create trigger proposals_guard_trg
  before update on public.proposals
  for each row execute function public.proposals_guard();

revoke all on function public.proposals_guard() from public, anon, authenticated;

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
  if job.client_id <> auth.uid() and not private.is_admin() then
    raise exception 'Not allowed';
  end if;
  if job.status <> 'open' then
    raise exception 'Job is not open';
  end if;

  perform set_config('photogigs.accept_proposal', '1', true);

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

revoke all on function public.accept_proposal(uuid) from public, anon;
grant execute on function public.accept_proposal(uuid) to authenticated;

-- ── Text limits ──────────────────────────────────────────────────────────────
alter table public.profiles
  drop constraint if exists profiles_bio_len;
alter table public.profiles
  add constraint profiles_bio_len check (bio is null or char_length(bio) <= 500);

alter table public.jobs
  drop constraint if exists jobs_title_len;
alter table public.jobs
  add constraint jobs_title_len check (char_length(title) <= 140);

alter table public.jobs
  drop constraint if exists jobs_description_len;
alter table public.jobs
  add constraint jobs_description_len check (char_length(description) <= 4000);

alter table public.jobs
  drop constraint if exists jobs_city_len;
alter table public.jobs
  add constraint jobs_city_len check (city is null or char_length(city) <= 80);

alter table public.proposals
  drop constraint if exists proposals_cover_len;
alter table public.proposals
  add constraint proposals_cover_len check (char_length(cover_letter) <= 2000);

-- is_admin stays callable by signed-in RLS. Anon does not need it.
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

notify pgrst, 'reload schema';
