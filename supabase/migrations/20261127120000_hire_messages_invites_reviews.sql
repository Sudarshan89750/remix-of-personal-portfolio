-- Hire extras. Payment stays off the site: messages, invites, and one review each.

create table if not exists public.job_messages (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists job_messages_job_idx
  on public.job_messages (job_id, created_at);

create table if not exists public.job_invites (
  job_id uuid not null references public.jobs (id) on delete cascade,
  talent_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_id, talent_id)
);

create index if not exists job_invites_talent_idx
  on public.job_invites (talent_id, created_at desc);

create table if not exists public.job_reviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 500),
  created_at timestamptz not null default now(),
  unique (job_id, author_id)
);

create index if not exists job_reviews_subject_idx
  on public.job_reviews (subject_id, created_at desc);

alter table public.job_messages enable row level security;
alter table public.job_invites enable row level security;
alter table public.job_reviews enable row level security;

drop policy if exists job_messages_select on public.job_messages;
create policy job_messages_select
  on public.job_messages for select to authenticated
  using (
    exists (
      select 1 from public.jobs j
      where j.id = job_id
        and (j.client_id = (select auth.uid()) or j.freelancer_id = (select auth.uid()))
    )
    or exists (
      select 1 from public.proposals p
      where p.job_id = job_messages.job_id
        and p.freelancer_id = (select auth.uid())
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
      or exists (
        select 1 from public.proposals p
        where p.job_id = job_messages.job_id
          and p.freelancer_id = (select auth.uid())
      )
    )
  );

drop policy if exists job_invites_select on public.job_invites;
create policy job_invites_select
  on public.job_invites for select to authenticated
  using (
    talent_id = (select auth.uid())
    or exists (
      select 1 from public.jobs j
      where j.id = job_id and j.client_id = (select auth.uid())
    )
  );

drop policy if exists job_invites_insert on public.job_invites;
create policy job_invites_insert
  on public.job_invites for insert to authenticated
  with check (
    talent_id <> (select auth.uid())
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.client_id = (select auth.uid())
        and j.status = 'open'
    )
  );

drop policy if exists job_reviews_select on public.job_reviews;
create policy job_reviews_select
  on public.job_reviews for select to anon, authenticated
  using (true);

drop policy if exists job_reviews_insert on public.job_reviews;
create policy job_reviews_insert
  on public.job_reviews for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.status in ('assigned', 'closed')
        and j.freelancer_id is not null
        and (
          (j.client_id = (select auth.uid()) and subject_id = j.freelancer_id)
          or (j.freelancer_id = (select auth.uid()) and subject_id = j.client_id)
        )
    )
  );

grant select, insert on table public.job_messages to authenticated;
grant select, insert on table public.job_invites to authenticated;
grant select on table public.job_reviews to anon, authenticated;
grant insert on table public.job_reviews to authenticated;
