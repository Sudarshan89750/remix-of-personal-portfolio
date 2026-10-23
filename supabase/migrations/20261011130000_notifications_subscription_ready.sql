-- Notifications (live) + membership plans shell (ready for next update)

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id) where is_read = false;

alter table public.notifications enable row level security;

create policy notifications_select_own
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

create policy notifications_update_own
  on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.notify_user(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text,
  p_reference_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_user_id is null then
    return;
  end if;
  insert into public.notifications (user_id, type, title, body, reference_id)
  values (p_user_id, p_type, p_title, p_body, p_reference_id);
end;
$$;

revoke all on function public.notify_user(uuid, text, text, text, uuid) from public;

create or replace function public.trg_proposal_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  job_row public.jobs;
begin
  select * into job_row from public.jobs where id = new.job_id;
  if tg_op = 'INSERT' then
    perform public.notify_user(
      job_row.client_id,
      'proposal_received',
      'New proposal',
      'Someone applied to "' || job_row.title || '".',
      new.job_id
    );
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    if new.status = 'accepted' then
      perform public.notify_user(
        new.freelancer_id,
        'proposal_accepted',
        'Proposal accepted',
        'You were hired for "' || job_row.title || '".',
        new.job_id
      );
    elsif new.status = 'rejected' then
      perform public.notify_user(
        new.freelancer_id,
        'proposal_rejected',
        'Proposal declined',
        'Your proposal for "' || job_row.title || '" was declined.',
        new.job_id
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger proposals_notify_trg
  after insert or update of status on public.proposals
  for each row execute function public.trg_proposal_notify();

create or replace function public.trg_job_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and old.status is distinct from new.status and new.status = 'closed' then
    if new.freelancer_id is not null then
      perform public.notify_user(
        new.freelancer_id,
        'job_closed',
        'Job closed',
        '"' || new.title || '" was closed.',
        new.id
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger jobs_notify_trg
  after update of status on public.jobs
  for each row execute function public.trg_job_notify();

create table public.membership_plans (
  id text primary key,
  name text not null,
  price numeric not null default 0,
  currency text not null default 'INR',
  interval text not null default 'month',
  trial_duration_days integer not null default 0,
  features text[] not null default '{}',
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.membership_plans enable row level security;

create policy membership_plans_select_all
  on public.membership_plans for select to authenticated
  using (is_active = true);

insert into public.membership_plans (id, name, price, currency, interval, trial_duration_days, features, is_popular, sort_order)
values
  (
    'free',
    'Free',
    0,
    'INR',
    'month',
    0,
    array['Post & browse jobs', 'Submit proposals', 'Talent directory'],
    false,
    0
  ),
  (
    'pro',
    'Pro',
    999,
    'INR',
    'month',
    7,
    array['Everything in Free', 'Priority listing', 'Unlimited proposals', 'Early access to features'],
    true,
    1
  )
on conflict (id) do nothing;
