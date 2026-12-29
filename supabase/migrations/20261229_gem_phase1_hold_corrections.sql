-- GEM Phase 0/1 HOLD corrections (ChatGPT review, 29 Dec 2026).
-- Authoritative account_state/progress are server-only: column grants give
-- authenticated clients write access to profile choice columns only, and a
-- trigger recomputes progress/account_state on every insert/update.
-- Apply AFTER 20261229_gem_phase1_profiles_gates.sql in project gem-copy-center.

-- 1. Column-level grants: revoke table-wide write, re-grant editable columns.
revoke insert, update on public.gem_profiles from authenticated;
grant insert (user_id, handle, country, experience, instruments, goal, risk, venue)
  on public.gem_profiles to authenticated;
grant update (handle, country, experience, instruments, goal, risk, venue)
  on public.gem_profiles to authenticated;
-- progress, account_state, created_at, updated_at: no client insert/update grant.

-- 2. Server trigger computes progress + account_state authoritatively.
create or replace function public.gem_profile_authoritative()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  done int;
  verified boolean;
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
end;
$$;
drop trigger if exists gem_profile_authoritative_trg on public.gem_profiles;
create trigger gem_profile_authoritative_trg
  before insert or update on public.gem_profiles
  for each row execute function public.gem_profile_authoritative();
revoke all on function public.gem_profile_authoritative() from anon, authenticated, public;

-- 3. Owner audit: insert-own only, no client read/update/delete. Owner server
-- path fails closed when this insert cannot be recorded.
create table if not exists public.gem_owner_audit (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event text not null check (length(event) between 1 and 80),
  aal text,
  created_at timestamptz not null default now()
);
alter table public.gem_owner_audit enable row level security;
drop policy if exists "own audit insert" on public.gem_owner_audit;
create policy "own audit insert" on public.gem_owner_audit
  for insert to authenticated with check ((select auth.uid()) = user_id);
revoke all on public.gem_owner_audit from anon, authenticated, public;
grant insert (user_id, event, aal) on public.gem_owner_audit to authenticated;

-- 4. Hardening (architecture blocker fixes, 29 Dec 2026): enum checks,
-- anonymous exclusion, owner-audit MFA (aal2) enforced in RLS itself so
-- direct REST cannot bypass the app gate.
do $$ begin
  alter table public.gem_profiles add constraint gem_profiles_account_state_check
    check (account_state in ('unverified-email','profile-incomplete','active','suspended'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.gem_profiles add constraint gem_profiles_progress_check
    check (progress between 0 and 100);
exception when duplicate_object then null; end $$;
revoke all on public.gem_profiles from anon, public;
drop policy if exists "own audit insert" on public.gem_owner_audit;
create policy "own audit insert" on public.gem_owner_audit
  for insert to authenticated
  with check ((select auth.uid()) = user_id and coalesce(auth.jwt()->>'aal','') = 'aal2');
