-- Keep admin helper off the PostgREST public surface (avoids RLS recursion + RPC exposure).

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres, anon, authenticated, service_role;

create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin
  on public.profiles for select to authenticated
  using (private.is_admin());

drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update
  on public.profiles for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists jobs_select on public.jobs;
create policy jobs_select
  on public.jobs for select to authenticated
  using (
    status = 'open'
    or client_id = auth.uid()
    or freelancer_id = auth.uid()
    or private.is_admin()
  );

drop policy if exists jobs_update_participants on public.jobs;
create policy jobs_update_participants
  on public.jobs for update to authenticated
  using (
    client_id = auth.uid()
    or freelancer_id = auth.uid()
    or private.is_admin()
  )
  with check (
    client_id = auth.uid()
    or freelancer_id = auth.uid()
    or private.is_admin()
  );

drop policy if exists media_select_own on public.media_assets;
create policy media_select_own
  on public.media_assets for select to authenticated
  using (owner_id = auth.uid() or private.is_admin());

drop policy if exists proposals_select on public.proposals;
create policy proposals_select
  on public.proposals for select to authenticated
  using (
    freelancer_id = auth.uid()
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = auth.uid())
    or private.is_admin()
  );

drop policy if exists proposals_update_participants on public.proposals;
create policy proposals_update_participants
  on public.proposals for update to authenticated
  using (
    freelancer_id = auth.uid()
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = auth.uid())
    or private.is_admin()
  )
  with check (
    freelancer_id = auth.uid()
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = auth.uid())
    or private.is_admin()
  );

create or replace function public.admin_list_pending_profiles()
returns table (
  id uuid,
  email text,
  first_name text,
  last_name text,
  role text,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not private.is_admin() then
    raise exception 'Not allowed';
  end if;

  return query
    select
      pr.id,
      pr.email,
      pr.first_name,
      pr.last_name,
      pr.role,
      pr.status,
      pr.created_at
    from public.profiles pr
    where pr.status = 'pending'
    order by pr.created_at desc;
end;
$$;

revoke all on function public.admin_list_pending_profiles() from public;
revoke all on function public.admin_list_pending_profiles() from anon;
grant execute on function public.admin_list_pending_profiles() to authenticated;

drop function if exists public.is_admin();

notify pgrst, 'reload schema';
