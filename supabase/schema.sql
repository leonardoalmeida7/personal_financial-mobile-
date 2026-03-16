-- Stitch Finance MVP schema for Supabase
-- This setup enforces private access through authenticated user ownership.
-- If you already created the previous schema version, drop the four tables
-- (user_profiles, capital_entries, debts, budget_targets) before running this file.

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  monthly_income double precision not null default 0,
  monthly_fixed_costs double precision not null default 0,
  monthly_savings_target double precision not null default 0,
  preferred_currency text not null default 'BRL' check (preferred_currency in ('BRL')),
  updated_at timestamptz not null default now()
);

create table if not exists public.capital_entries (
  id text primary key,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  title text not null,
  category text not null,
  amount double precision not null check (amount >= 0),
  transaction_date date not null,
  notes text not null default '',
  recurring boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists capital_entries_user_id_idx on public.capital_entries(user_id);
create index if not exists capital_entries_transaction_date_idx on public.capital_entries(transaction_date);

create table if not exists public.debts (
  id text primary key,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  category text not null,
  amount double precision not null check (amount >= 0),
  debt_type text not null check (debt_type in ('fixed', 'installment')),
  installments integer,
  paid_installments integer not null default 0 check (paid_installments >= 0),
  due_date date not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (debt_type = 'fixed' and installments is null)
    or (debt_type = 'installment' and installments is not null and installments >= 2)
  )
);

create index if not exists debts_user_id_idx on public.debts(user_id);
create index if not exists debts_due_date_idx on public.debts(due_date);

create table if not exists public.budget_targets (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  category text not null,
  monthly_limit double precision not null check (monthly_limit > 0),
  primary key (user_id, category)
);

create index if not exists budget_targets_user_id_idx on public.budget_targets(user_id);

alter table public.user_profiles enable row level security;
alter table public.capital_entries enable row level security;
alter table public.debts enable row level security;
alter table public.budget_targets enable row level security;

drop policy if exists mvp_user_profiles_all on public.user_profiles;
drop policy if exists user_profiles_owner_access on public.user_profiles;
create policy user_profiles_owner_access
  on public.user_profiles
  for all
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists mvp_capital_entries_all on public.capital_entries;
drop policy if exists capital_entries_owner_access on public.capital_entries;
create policy capital_entries_owner_access
  on public.capital_entries
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists mvp_debts_all on public.debts;
drop policy if exists debts_owner_access on public.debts;
create policy debts_owner_access
  on public.debts
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists mvp_budget_targets_all on public.budget_targets;
drop policy if exists budget_targets_owner_access on public.budget_targets;
create policy budget_targets_owner_access
  on public.budget_targets
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
