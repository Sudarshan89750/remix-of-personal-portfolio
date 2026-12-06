-- Job categories + subcategories managed from admin
-- Applied remotely as job_categories_and_subcategories (20261206051218)

create table if not exists public.job_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint job_categories_name_key unique (name),
  constraint job_categories_slug_key unique (slug)
);

create table if not exists public.job_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.job_categories(id) on delete cascade,
  name text not null,
  slug text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint job_subcategories_cat_slug_key unique (category_id, slug),
  constraint job_subcategories_cat_name_key unique (category_id, name)
);

alter table public.jobs
  add column if not exists subcategory text;

create index if not exists job_categories_active_sort_idx
  on public.job_categories (is_active, sort_order, name);

create index if not exists job_subcategories_cat_sort_idx
  on public.job_subcategories (category_id, is_active, sort_order, name);

create index if not exists jobs_subcategory_idx
  on public.jobs (subcategory)
  where subcategory is not null;

alter table public.job_categories enable row level security;
alter table public.job_subcategories enable row level security;

drop policy if exists job_categories_select_active on public.job_categories;
create policy job_categories_select_active
  on public.job_categories for select
  to authenticated, anon
  using (is_active = true or private.is_admin());

drop policy if exists job_categories_admin_write on public.job_categories;
create policy job_categories_admin_write
  on public.job_categories for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists job_subcategories_select_active on public.job_subcategories;
create policy job_subcategories_select_active
  on public.job_subcategories for select
  to authenticated, anon
  using (is_active = true or private.is_admin());

drop policy if exists job_subcategories_admin_write on public.job_subcategories;
create policy job_subcategories_admin_write
  on public.job_subcategories for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select on public.job_categories to anon, authenticated;
grant select, insert, update, delete on public.job_categories to authenticated;
grant select on public.job_subcategories to anon, authenticated;
grant select, insert, update, delete on public.job_subcategories to authenticated;
