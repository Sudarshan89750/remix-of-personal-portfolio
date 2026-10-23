-- Table-level SELECT was still exposing email; switch to explicit column grants.

revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;

grant select (
  id,
  first_name,
  last_name,
  role,
  status,
  membership_tier,
  bio,
  city,
  state,
  country,
  avatar_url,
  skills,
  hourly_rate,
  availability_status,
  created_at,
  updated_at
) on table public.profiles to anon, authenticated;

grant insert (
  id,
  email,
  first_name,
  last_name,
  role,
  status,
  membership_tier,
  bio,
  city,
  state,
  country,
  avatar_url,
  skills,
  hourly_rate,
  availability_status,
  created_at,
  updated_at
) on table public.profiles to authenticated;

grant update (
  first_name,
  last_name,
  membership_tier,
  bio,
  city,
  state,
  country,
  avatar_url,
  skills,
  hourly_rate,
  availability_status,
  updated_at,
  status,
  role
) on table public.profiles to authenticated;

notify pgrst, 'reload schema';
