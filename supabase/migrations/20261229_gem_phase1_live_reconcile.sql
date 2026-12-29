-- GEM Phase 1 live-schema reconciliation (29 Dec 2026, serious supervision).
-- Canonical: account_state in (unverified-email, profile-incomplete, active,
-- suspended); 'profile-complete' is a live alias only, never proof of email
-- verification. country has NO default: explicit 'Global' counts toward
-- progress, an untouched default does not. Owner audit canonical column is
-- user_id (live actor_id is backfilled/retained deprecated, code falls back).
-- Watchlist canonical table is gem_watchlist_items (gem_watchlist migrated).
-- Idempotent; safe on fresh repo schema, pre-existing gem_profiles
-- (id/handle/display_name/avatar_url/bio/role/is_verified), legacy
-- gem_follows/gem_admin_gate_states tables (canonical columns added and
-- backfilled from legacy aliases, nothing dropped), and diverged live.
-- Constraint creation tolerates duplicate_table (42P07: backing index name
-- already exists live) as well as duplicate_object.
-- Apply in Supabase project gem-copy-center. Gates stay closed.

-- 1. Profiles: add Phase 1 columns to whatever gem_profiles already exists.
create table if not exists public.gem_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text unique check (handle is null or handle ~ '^[A-Za-z0-9_.-]{3,32}$'),
  country text, experience text, instruments text, goal text, risk text,
  venue text, progress int not null default 0,
  account_state text not null default 'profile-incomplete',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
alter table public.gem_profiles
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists handle text,
  add column if not exists country text,
  add column if not exists experience text,
  add column if not exists instruments text,
  add column if not exists goal text,
  add column if not exists risk text,
  add column if not exists venue text,
  add column if not exists progress int not null default 0,
  add column if not exists account_state text not null default 'profile-incomplete',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();
-- Backfill user_id from legacy id only where that id is a real auth user.
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='gem_profiles' and column_name='id') then
    update public.gem_profiles p set user_id = p.id
     where p.user_id is null
       and exists (select 1 from auth.users u where u.id = p.id);
  end if;
end $$;
-- on_conflict=user_id (PostgREST upsert) needs a real unique constraint.
do $$ begin
  alter table public.gem_profiles add constraint gem_profiles_user_id_key unique (user_id);
exception when duplicate_object or duplicate_table then null; end $$;
alter table public.gem_profiles alter column country drop default;
-- Untouched legacy default: 'Global' with no other choice = not chosen.
update public.gem_profiles set country = null
 where country = 'Global' and experience is null and instruments is null
   and goal is null and risk is null and venue is null;

-- 2. Canonical companion tables + migrate legacy gem_watchlist if present.
create table if not exists public.gem_watchlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null, created_at timestamptz not null default now(),
  primary key (user_id, symbol));
create table if not exists public.gem_follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  trader_id text not null, created_at timestamptz not null default now(),
  primary key (user_id, trader_id));
create table if not exists public.gem_admin_gate_states (
  gate text primary key, open boolean not null default false, changed_by uuid,
  approval_ref text, changed_at timestamptz not null default now(),
  check (open = false or (approval_ref is not null and length(trim(approval_ref)) > 0)));
-- Legacy tables may already exist with other columns: CREATE IF NOT EXISTS
-- above is then a no-op, so add canonical columns and backfill from legacy
-- aliases. Nothing legacy is dropped; alias columns lose NOT NULL so
-- canonical inserts cannot be blocked by them.
alter table public.gem_follows
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists trader_id text,
  add column if not exists created_at timestamptz not null default now();
alter table public.gem_admin_gate_states
  add column if not exists gate text,
  add column if not exists open boolean not null default false,
  add column if not exists changed_by uuid,
  add column if not exists approval_ref text,
  add column if not exists changed_at timestamptz not null default now();
do $$
declare alias_col text;
begin
  foreach alias_col in array array['follower_id','follower_user_id','follower'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_follows' and column_name=alias_col) then
      execute format('update public.gem_follows set user_id = %I::text::uuid
                       where user_id is null and %I::text ~ ''^[0-9a-fA-F-]{36}$'' and exists (select 1 from auth.users u where u.id = %I::text::uuid)', alias_col, alias_col, alias_col);
      execute format('alter table public.gem_follows alter column %I drop not null', alias_col);
    end if;
  end loop;
  foreach alias_col in array array['followed_id','followed_trader_id','trader_handle','followed'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_follows' and column_name=alias_col) then
      execute format('update public.gem_follows set trader_id = %I::text
                       where trader_id is null and %I is not null', alias_col, alias_col);
      execute format('alter table public.gem_follows alter column %I drop not null', alias_col);
    end if;
  end loop;
  foreach alias_col in array array['gate_name','name','key','gate_key'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_admin_gate_states' and column_name=alias_col) then
      execute format('update public.gem_admin_gate_states set gate = %I::text
                       where gate is null and %I is not null', alias_col, alias_col);
      execute format('alter table public.gem_admin_gate_states alter column %I drop not null', alias_col);
    end if;
  end loop;
  foreach alias_col in array array['is_open','enabled','is_enabled'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_admin_gate_states' and column_name=alias_col) then
      execute format('update public.gem_admin_gate_states set open = coalesce(%I::boolean, false)',
                     alias_col);
      execute format('alter table public.gem_admin_gate_states alter column %I drop not null', alias_col);
    end if;
  end loop;
  foreach alias_col in array array['updated_by','actor_id'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_admin_gate_states' and column_name=alias_col) then
      execute format('update public.gem_admin_gate_states set changed_by = %I::text::uuid
                       where changed_by is null and %I::text ~ ''^[0-9a-fA-F-]{36}$''', alias_col, alias_col);
    end if;
  end loop;
  foreach alias_col in array array['approval_reference','approval'] loop
    if exists (select 1 from information_schema.columns where table_schema='public'
               and table_name='gem_admin_gate_states' and column_name=alias_col) then
      execute format('update public.gem_admin_gate_states set approval_ref = %I::text
                       where approval_ref is null and %I is not null', alias_col, alias_col);
    end if;
  end loop;
end $$;
-- Dedupe canonical pairs/gates before unique constraints (legacy tables may
-- hold repeats); for gates keep a closed row preferentially, gates stay shut.
delete from public.gem_follows a using public.gem_follows b
 where a.user_id is not null and a.trader_id is not null
   and a.user_id = b.user_id and a.trader_id = b.trader_id
   and a.ctid > b.ctid;
delete from public.gem_admin_gate_states a using public.gem_admin_gate_states b
 where a.gate is not null and a.gate = b.gate
   and (a.open and not b.open or (a.open = b.open and a.ctid > b.ctid));
do $$ begin
  alter table public.gem_follows
    add constraint gem_follows_user_trader_key unique (user_id, trader_id);
exception when duplicate_object or duplicate_table then null; end $$;
do $$ begin
  alter table public.gem_admin_gate_states
    add constraint gem_admin_gate_states_gate_key unique (gate);
exception when duplicate_object or duplicate_table then null; end $$;
update public.gem_admin_gate_states set open = false where open;
do $$ begin
  alter table public.gem_admin_gate_states
    add constraint gem_admin_gate_states_open_check
    check (open = false or (approval_ref is not null and length(trim(approval_ref)) > 0));
exception when duplicate_object or duplicate_table then null; end $$;
-- Canonical six gates, forced closed on every reconcile run.
insert into public.gem_admin_gate_states(gate, open) values
 ('public-launch',false),('public-auto-copy',false),('signal-mainnet',false),
 ('deposit-float',false),('promoter-payout',false),('pricing',false)
on conflict (gate) do update set open = false;
do $$ begin
  if to_regclass('public.gem_watchlist') is not null
     and exists (select 1 from information_schema.columns where table_schema='public'
                 and table_name='gem_watchlist' and column_name='user_id')
     and exists (select 1 from information_schema.columns where table_schema='public'
                 and table_name='gem_watchlist' and column_name='symbol') then
    insert into public.gem_watchlist_items(user_id, symbol)
    select user_id, symbol from public.gem_watchlist
     where user_id is not null and symbol is not null
    on conflict do nothing;
  end if;
end $$;

-- 3. Owner audit: canonical user_id; live actor_id backfilled, kept deprecated.
create table if not exists public.gem_owner_audit (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event text not null check (length(event) between 1 and 80),
  aal text, created_at timestamptz not null default now());
alter table public.gem_owner_audit
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists event text,
  add column if not exists aal text,
  add column if not exists created_at timestamptz not null default now();
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public'
             and table_name='gem_owner_audit' and column_name='actor_id') then
    update public.gem_owner_audit set user_id = actor_id::text::uuid where user_id is null and actor_id is not null;
    alter table public.gem_owner_audit alter column actor_id drop not null;
  end if;
end $$;

-- 4. Authoritative trigger: recompute progress/state from fields + real
-- email verification. Suspended preserved; profile-complete never stored.
create or replace function public.gem_profile_authoritative()
returns trigger language plpgsql security definer
set search_path = public, auth as $$
declare done int; verified boolean;
begin
  done := (case when new.country is not null then 1 else 0 end)
        + (case when new.experience is not null then 1 else 0 end)
        + (case when new.instruments is not null then 1 else 0 end)
        + (case when new.goal is not null then 1 else 0 end)
        + (case when new.risk is not null then 1 else 0 end)
        + (case when new.venue is not null then 1 else 0 end);
  new.progress := round(done * 100.0 / 6);
  select (email_confirmed_at is not null) into verified
    from auth.users where id = new.user_id;
  if tg_op = 'UPDATE' and old.account_state = 'suspended' then
    new.account_state := 'suspended';
  elsif coalesce(verified, false) = false then
    new.account_state := 'unverified-email';
  elsif new.progress >= 100 then
    new.account_state := 'active';
  else
    new.account_state := 'profile-incomplete';
  end if;
  new.updated_at := now();
  return new;
end; $$;
drop trigger if exists gem_profile_authoritative_trg on public.gem_profiles;
create trigger gem_profile_authoritative_trg
  before insert or update on public.gem_profiles
  for each row execute function public.gem_profile_authoritative();
revoke all on function public.gem_profile_authoritative() from anon, authenticated, public;
-- Recompute every existing row through the trigger (fixes profile-complete).
update public.gem_profiles set updated_at = now() where user_id is not null;
update public.gem_profiles set account_state = 'profile-incomplete'
 where account_state not in ('unverified-email','profile-incomplete','active','suspended');
-- Only now enforce the canonical enum (legacy alias rows already recomputed).
alter table public.gem_profiles drop constraint if exists gem_profiles_account_state_check;
alter table public.gem_profiles add constraint gem_profiles_account_state_check
  check (account_state in ('unverified-email','profile-incomplete','active','suspended'));
do $$ begin
  alter table public.gem_profiles add constraint gem_profiles_progress_check
    check (progress between 0 and 100);
exception when duplicate_object or duplicate_table then null; end $$;

-- 5. RLS + column grants: clients write choice columns only, never
-- progress/account_state; owner audit insert-own with MFA aal2 only.
alter table public.gem_profiles enable row level security;
alter table public.gem_watchlist_items enable row level security;
alter table public.gem_follows enable row level security;
alter table public.gem_admin_gate_states enable row level security;
alter table public.gem_owner_audit enable row level security;
drop policy if exists "own profile read" on public.gem_profiles;
create policy "own profile read" on public.gem_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own profile insert" on public.gem_profiles;
create policy "own profile insert" on public.gem_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own profile update" on public.gem_profiles;
create policy "own profile update" on public.gem_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "own watchlist" on public.gem_watchlist_items;
create policy "own watchlist" on public.gem_watchlist_items
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "own follows" on public.gem_follows;
create policy "own follows" on public.gem_follows
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "own audit insert" on public.gem_owner_audit;
create policy "own audit insert" on public.gem_owner_audit
  for insert to authenticated
  with check ((select auth.uid()) = user_id
              and coalesce(auth.jwt()->>'aal','') = 'aal2');
revoke all on public.gem_profiles, public.gem_watchlist_items,
  public.gem_follows, public.gem_admin_gate_states, public.gem_owner_audit
  from anon, authenticated, public;
grant select on public.gem_profiles to authenticated;
grant insert (user_id, handle, country, experience, instruments, goal, risk, venue)
  on public.gem_profiles to authenticated;
grant update (handle, country, experience, instruments, goal, risk, venue)
  on public.gem_profiles to authenticated;
grant select, insert, delete on public.gem_watchlist_items, public.gem_follows
  to authenticated;
grant insert (user_id, event, aal) on public.gem_owner_audit to authenticated;
-- No client policy/grant on gate states: closed, server/admin path only.
