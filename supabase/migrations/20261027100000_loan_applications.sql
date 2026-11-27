create table if not exists public.loan_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  product text not null check (product in ('gear', 'studio', 'float', 'personal')),
  amount integer not null check (amount >= 20000 and amount <= 2500000),
  tenure_months integer not null check (tenure_months >= 1 and tenure_months <= 60),
  city text not null check (char_length(city) between 1 and 80),
  purpose text not null check (char_length(purpose) between 8 and 500),
  status text not null default 'submitted' check (status = 'submitted'),
  created_at timestamptz not null default now()
);

create index if not exists loan_applications_applicant_idx
  on public.loan_applications (applicant_id, created_at desc);

alter table public.loan_applications enable row level security;

drop policy if exists loan_applications_select_own on public.loan_applications;
create policy loan_applications_select_own
  on public.loan_applications
  for select
  to authenticated
  using (applicant_id = (select auth.uid()));

drop policy if exists loan_applications_insert_own on public.loan_applications;
create policy loan_applications_insert_own
  on public.loan_applications
  for insert
  to authenticated
  with check (applicant_id = (select auth.uid()) and status = 'submitted');

grant select, insert on table public.loan_applications to authenticated;
