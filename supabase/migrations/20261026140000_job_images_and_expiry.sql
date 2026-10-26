-- Job photos (Cloudinary URLs) and an optional close time.
-- The publisher can still set status to closed at any time.

alter table public.jobs
  add column if not exists image_urls text[] not null default '{}',
  add column if not exists expires_at timestamptz;

grant insert (image_urls, expires_at) on table public.jobs to authenticated;
grant update (image_urls, expires_at) on table public.jobs to authenticated;
