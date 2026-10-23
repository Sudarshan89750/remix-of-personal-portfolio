-- Security harden: profile PII leak + dangerous SECURITY DEFINER RPC grants

-- ── 1) Tighten profiles SELECT (no more USING true) ──────────────────────────
drop policy if exists profiles_select_authenticated on public.profiles;

create policy profiles_select_own
  on public.profiles for select to authenticated
  using (id = auth.uid());

-- Directory / talent cards (authenticated)
create policy profiles_select_talent_directory
  on public.profiles for select to authenticated
  using (role = 'talent' and status = 'approved');

-- Admins can read all profiles (status queue etc.)
create policy profiles_select_admin
  on public.profiles for select to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Anon public talent policy already exists: profiles_select_public_talent

-- ── 2) Block email column for anon/authenticated (own email comes from auth.users) ─
revoke select (email) on table public.profiles from anon, authenticated;

-- Admin pending queue needs emails via SECURITY DEFINER RPC (not direct table select)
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
  if not exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ) then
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
grant execute on function public.admin_list_pending_profiles() to authenticated;

-- ── 3) Lock down notification / trigger RPCs ─────────────────────────────────
-- notify_user must NOT be callable by clients (spam). Triggers still work as owner.
revoke all on function public.notify_user(uuid, text, text, text, uuid) from public;
revoke all on function public.notify_user(uuid, text, text, text, uuid) from anon, authenticated;

-- Trigger helpers must not be callable via PostgREST
revoke all on function public.trg_proposal_notify() from public;
revoke all on function public.trg_proposal_notify() from anon, authenticated;
revoke all on function public.trg_job_notify() from public;
revoke all on function public.trg_job_notify() from anon, authenticated;

-- accept_proposal: authenticated only (already intended); ensure anon/public cannot call
revoke all on function public.accept_proposal(uuid) from public;
revoke all on function public.accept_proposal(uuid) from anon;
grant execute on function public.accept_proposal(uuid) to authenticated;
