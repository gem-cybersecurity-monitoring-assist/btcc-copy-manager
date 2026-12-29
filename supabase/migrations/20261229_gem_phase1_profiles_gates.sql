-- GEM Phase 1: client profiles, watchlist, follows, admin gates. RLS own-rows only.
create table if not exists public.gem_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text unique check (handle is null or handle ~ '^[A-Za-z0-9_.-]{3,32}$'),
  country text, -- no default: explicit 'Global' counts, untouched does not experience text, instruments text, goal text,
  risk text, venue text, progress int not null default 0 check (progress between 0 and 100),
  account_state text not null default 'profile-incomplete' check (account_state in ('unverified-email','profile-incomplete','active','suspended')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.gem_watchlist_items (
  user_id uuid not null references auth.users(id) on delete cascade, symbol text not null,
  created_at timestamptz not null default now(), primary key (user_id, symbol));
create table if not exists public.gem_follows (
  user_id uuid not null references auth.users(id) on delete cascade, trader_id text not null,
  created_at timestamptz not null default now(), primary key (user_id, trader_id));
create table if not exists public.gem_admin_gate_states (
  gate text primary key, open boolean not null default false, changed_by uuid,
  approval_ref text, changed_at timestamptz not null default now(),
  check (open = false or (approval_ref is not null and length(trim(approval_ref)) > 0)));
insert into public.gem_admin_gate_states(gate) values
 ('public-launch'),('public-auto-copy'),('signal-mainnet'),('deposit-float'),('promoter-payout'),('pricing')
on conflict (gate) do nothing;
alter table public.gem_profiles enable row level security;
alter table public.gem_watchlist_items enable row level security;
alter table public.gem_follows enable row level security;
alter table public.gem_admin_gate_states enable row level security;
drop policy if exists "own profile read" on public.gem_profiles;
create policy "own profile read" on public.gem_profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own profile insert" on public.gem_profiles;
create policy "own profile insert" on public.gem_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own profile update" on public.gem_profiles;
create policy "own profile update" on public.gem_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own watchlist" on public.gem_watchlist_items;
create policy "own watchlist" on public.gem_watchlist_items for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own follows" on public.gem_follows;
create policy "own follows" on public.gem_follows for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- No client policy on gate states: service-role/admin server path only, default closed.
revoke all on public.gem_profiles, public.gem_watchlist_items, public.gem_follows, public.gem_admin_gate_states from anon, authenticated, public;
grant select, insert, update on public.gem_profiles to authenticated;
grant select, insert, delete on public.gem_watchlist_items, public.gem_follows to authenticated;
