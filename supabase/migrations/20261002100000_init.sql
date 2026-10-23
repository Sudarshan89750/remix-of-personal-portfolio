-- PhotoGigs core schema — RLS on, roles locked to profiles.role (not user_metadata)

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  role text not null default 'talent'
    check (role in ('talent', 'business', 'admin')),
  status text not null default 'approved'
    check (status in ('pending', 'approved', 'blocked')),
  membership_tier text not null default 'free'
    check (membership_tier in ('free', 'pro')),
  bio text,
  city text,
  state text,
  country text,
  avatar_url text,
  skills text[] default '{}',
  hourly_rate numeric,
  availability_status text default 'available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  freelancer_id uuid references public.profiles (id) on delete set null,
  title text not null,
  description text not null default '',
  category text not null default 'Creative',
  budget numeric not null default 0,
  city text,
  status text not null default 'open'
    check (status in ('open', 'assigned', 'closed')),
  event_date date,
  duration text,
  created_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  storage_key text not null unique,
  public_url text not null,
  content_type text not null,
  bytes bigint,
  created_at timestamptz not null default now()
);

create index jobs_status_idx on public.jobs (status);
create index jobs_client_idx on public.jobs (client_id);
create index media_owner_idx on public.media_assets (owner_id);

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.media_assets enable row level security;

-- Profiles
create policy profiles_select_authenticated
  on public.profiles for select to authenticated
  using (true);

create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_insert_own
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

create policy profiles_admin_update
  on public.profiles for update to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Jobs
create policy jobs_select
  on public.jobs for select to authenticated
  using (
    status = 'open'
    or client_id = auth.uid()
    or freelancer_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy jobs_insert_own
  on public.jobs for insert to authenticated
  with check (client_id = auth.uid());

create policy jobs_update_participants
  on public.jobs for update to authenticated
  using (
    client_id = auth.uid()
    or freelancer_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    client_id = auth.uid()
    or freelancer_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Media metadata (files live on Wasabi; DB only stores keys/urls)
create policy media_select_own
  on public.media_assets for select to authenticated
  using (
    owner_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy media_insert_own
  on public.media_assets for insert to authenticated
  with check (owner_id = auth.uid());

create policy media_delete_own
  on public.media_assets for delete to authenticated
  using (owner_id = auth.uid());

-- Block role / status self-escalation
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
    if new.status is distinct from old.status
       and coalesce(auth.jwt() ->> 'role', '') <> 'service_role'
       and not exists (
         select 1 from public.profiles p
         where p.id = auth.uid() and p.role = 'admin'
       ) then
      raise exception 'status cannot be changed by client';
    end if;
    new.updated_at = now();
  end if;
  return new;
end;
$$;

create trigger profiles_guard_trg
  before update on public.profiles
  for each row execute function public.profiles_guard();

-- Auto profile on signup (names from user_metadata OK; role defaults talent)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested text := coalesce(new.raw_user_meta_data ->> 'account_type', 'talent');
  safe_role text := case when requested in ('talent', 'business') then requested else 'talent' end;
begin
  insert into public.profiles (id, email, first_name, last_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    safe_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- No OTP for now: auto-confirm email at insert time
create or replace function public.auto_confirm_user()
returns trigger
language plpgsql
security definer
set search_path = auth, public
as $$
begin
  new.email_confirmed_at := coalesce(new.email_confirmed_at, now());
  return new;
end;
$$;

create trigger on_auth_user_auto_confirm
  before insert on auth.users
  for each row execute function public.auto_confirm_user();

revoke execute on function public.auto_confirm_user() from anon, authenticated, public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
