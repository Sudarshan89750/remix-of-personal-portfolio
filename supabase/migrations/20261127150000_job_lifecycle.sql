-- Job lifecycle fixes. Run after 20261127140000_insert_guards.sql.
--   1. No proposals on a job past its close time.
--   2. A closed job stays closed.
--   3. Reviews open only once the client has marked the job complete (closed).
--   4. In-app notifications for notes, invites and reviews.

-- 1. Proposals: the job must be open and not past expires_at.
drop policy if exists proposals_insert_own on public.proposals;
create policy proposals_insert_own
  on public.proposals for insert to authenticated
  with check (
    freelancer_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.status = 'open'
        and (j.expires_at is null or j.expires_at > now())
        and j.client_id <> (select auth.uid())
    )
  );

-- 2. Closed jobs cannot reopen.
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
  if old.status = 'closed' and new.status is distinct from 'closed' then
    raise exception 'a closed job cannot be reopened';
  end if;
  return new;
end;
$$;

revoke all on function public.jobs_guard() from public, anon, authenticated;

-- 3. Reviews only after completion.
drop policy if exists job_reviews_insert on public.job_reviews;
create policy job_reviews_insert
  on public.job_reviews for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.jobs j
      where j.id = job_id
        and j.status = 'closed'
        and j.freelancer_id is not null
        and (
          (j.client_id = (select auth.uid()) and subject_id = j.freelancer_id)
          or (j.freelancer_id = (select auth.uid()) and subject_id = j.client_id)
        )
    )
  );

-- 4. Notifications. The body never carries the note text.
create or replace function public.trg_message_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  job_row public.jobs;
  rec uuid;
begin
  select * into job_row from public.jobs where id = new.job_id;
  if not found then
    return new;
  end if;
  if new.sender_id = job_row.client_id then
    if job_row.freelancer_id is not null then
      perform public.notify_user(job_row.freelancer_id, 'job_message', 'New note',
        'New note on "' || job_row.title || '".', new.job_id);
    else
      for rec in
        select freelancer_id from public.proposals
        where job_id = new.job_id and status = 'pending' and freelancer_id <> new.sender_id
      loop
        perform public.notify_user(rec, 'job_message', 'New note',
          'New note on "' || job_row.title || '".', new.job_id);
      end loop;
    end if;
  else
    perform public.notify_user(job_row.client_id, 'job_message', 'New note',
      'New note on "' || job_row.title || '".', new.job_id);
  end if;
  return new;
end;
$$;

drop trigger if exists job_messages_notify_trg on public.job_messages;
create trigger job_messages_notify_trg
  after insert on public.job_messages
  for each row execute function public.trg_message_notify();

revoke all on function public.trg_message_notify() from public, anon, authenticated;

create or replace function public.trg_invite_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  job_title text;
begin
  select title into job_title from public.jobs where id = new.job_id;
  perform public.notify_user(new.talent_id, 'job_invite', 'You were invited',
    'You were invited to "' || coalesce(job_title, 'a job') || '".', new.job_id);
  return new;
end;
$$;

drop trigger if exists job_invites_notify_trg on public.job_invites;
create trigger job_invites_notify_trg
  after insert on public.job_invites
  for each row execute function public.trg_invite_notify();

revoke all on function public.trg_invite_notify() from public, anon, authenticated;

create or replace function public.trg_review_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  job_title text;
begin
  select title into job_title from public.jobs where id = new.job_id;
  perform public.notify_user(new.subject_id, 'job_review', 'New review',
    'You got a review on "' || coalesce(job_title, 'a job') || '".', new.job_id);
  return new;
end;
$$;

drop trigger if exists job_reviews_notify_trg on public.job_reviews;
create trigger job_reviews_notify_trg
  after insert on public.job_reviews
  for each row execute function public.trg_review_notify();

revoke all on function public.trg_review_notify() from public, anon, authenticated;

notify pgrst, 'reload schema';
