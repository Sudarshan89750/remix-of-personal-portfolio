-- Loan sectors: add business, wedding, and home. Wider amount and tenure ranges.
-- Run after 20261027100000_loan_applications.sql.

alter table public.loan_applications
  drop constraint if exists loan_applications_product_check,
  drop constraint if exists loan_applications_amount_check,
  drop constraint if exists loan_applications_tenure_months_check;

alter table public.loan_applications
  add constraint loan_applications_product_check
    check (product in ('gear', 'studio', 'float', 'business', 'personal', 'wedding', 'home')),
  add constraint loan_applications_amount_check
    check (amount >= 20000 and amount <= 10000000),
  add constraint loan_applications_tenure_months_check
    check (tenure_months >= 1 and tenure_months <= 240);
