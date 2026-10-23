-- Re-lock email column and SECURITY DEFINER RPC grants after recreate.

revoke select (email) on table public.profiles from public;
revoke select (email) on table public.profiles from anon, authenticated;

revoke insert, update, delete on table public.profiles from anon;
revoke insert, update, delete on table public.profiles from public;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.admin_list_pending_profiles() from public;
revoke all on function public.admin_list_pending_profiles() from anon;
grant execute on function public.admin_list_pending_profiles() to authenticated;

revoke all on function public.accept_proposal(uuid) from public;
revoke all on function public.accept_proposal(uuid) from anon;
grant execute on function public.accept_proposal(uuid) to authenticated;

revoke all on function public.notify_user(uuid, text, text, text, uuid) from public;
revoke all on function public.notify_user(uuid, text, text, text, uuid) from anon, authenticated;

notify pgrst, 'reload schema';
