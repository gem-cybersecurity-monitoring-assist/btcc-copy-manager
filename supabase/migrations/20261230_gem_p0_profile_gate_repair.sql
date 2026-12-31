-- GEM P0 isolated candidate 2026-12-30 (Grigor). DO NOT APPLY to production
-- without Leonard's explicit approval of this exact file + backup/rollback.
-- Fixes: profile upsert 42P10 (partial unique), legacy id PK, legacy policy
-- widening, gate approval_ref CHECK. All gates must remain closed.

begin;

-- Preflight guards: fail closed, change nothing if data needs reconciliation.
do $$
begin
  if exists (select 1 from public.gem_profiles where user_id is null) then
    raise exception 'P0 preflight: null profile user_id rows exist';
  end if;
  if exists (select user_id from public.gem_profiles group by user_id having count(*) > 1) then
    raise exception 'P0 preflight: duplicate profile user_id rows exist';
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='gem_profiles' and column_name='id')
     and exists (select 1 from public.gem_profiles p
                 where to_jsonb(p)->>'id' is distinct from p.user_id::text) then
    raise exception 'P0 preflight: legacy profile id <> user_id rows exist';
  end if;
end $$;

-- 1. Non-partial unique so ON CONFLICT (user_id) can infer it (42P10 fix).
do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname='gem_profiles_user_id_upsert_unique'
                   and conrelid='public.gem_profiles'::regclass) then
    alter table public.gem_profiles
      add constraint gem_profiles_user_id_upsert_unique unique (user_id);
  end if;
end $$;

-- 2. Legacy id fill: API sends user_id only; trigger sets id=user_id and
--    rejects any mismatch. No client grant on id/account_state/progress.
create or replace function public.gem_profile_legacy_id_fill()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if new.id is null then new.id := new.user_id; end if;
  if new.id is distinct from new.user_id then
    raise exception 'Profile identity mismatch' using errcode = '23514';
  end if;
  return new;
end $$;
revoke all on function public.gem_profile_legacy_id_fill() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='gem_profiles' and column_name='id')
     and not exists (select 1 from pg_trigger
                     where tgname='gem_profile_legacy_id_fill_trg'
                       and tgrelid='public.gem_profiles'::regclass) then
    create trigger gem_profile_legacy_id_fill_trg
      before insert or update on public.gem_profiles
      for each row execute function public.gem_profile_legacy_id_fill();
  end if;
end $$;

-- 2b. Nullable country (GPT profile-repair candidate 616c96f9): API allows
--     unanswered country; live column is NOT NULL with no default, so
--     PUT/PATCH-first-save/clear without country fail 23502. Drop NOT NULL
--     and any default; existing CHECK kept, no invented country.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='gem_profiles'
               and column_name='country' and is_nullable='NO') then
    alter table public.gem_profiles alter column country drop not null;
  end if;
  alter table public.gem_profiles alter column country drop default;
end $$;

-- 3. Restrictive canonical ownership: legacy permissive policies
--    (auth.uid()=user_id OR auth.uid()=id) can no longer widen access.
do $$
begin
  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='gem_profiles'
                   and policyname='profile canonical ownership') then
    create policy "profile canonical ownership" on public.gem_profiles
      as restrictive for all to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;
end $$;

-- PostgREST merge-duplicates updates the conflict column; RLS + restrictive
-- policy above forbid reassignment to another user.
grant update (user_id) on public.gem_profiles to authenticated;

-- 3b. Refuse if any gate is already open.
do $$
declare r record; n bigint;
begin
  for r in
    select c.table_name, bool_or(c.column_name='open') as has_open,
           bool_or(c.column_name='is_open') as has_is_open
    from information_schema.columns c
    where c.table_schema='public' and c.column_name in ('approval_ref','open','is_open')
    group by c.table_name
    having bool_or(c.column_name='approval_ref')
       and (bool_or(c.column_name='open') or bool_or(c.column_name='is_open'))
  loop
    execute format('select count(*) from public.%I where %s', r.table_name,
      concat_ws(' or ', case when r.has_open then 'open is distinct from false' end,
                        case when r.has_is_open then 'is_open is distinct from false' end)) into n;
    if n > 0 then raise exception 'P0 preflight: % gate row(s) already open in %', n, r.table_name; end if;
  end loop;
end $$;

-- 4. Gate invariant on every public gate table that has approval_ref and an
--    open flag (open or is_open): open=true requires non-empty approval_ref.
--    Dynamic so both gate tables (16 rows total, all closed) are covered
--    without assuming the legacy table name.
do $$
declare r record;
begin
  for r in
    select c.table_name,
           bool_or(c.column_name='open')    as has_open,
           bool_or(c.column_name='is_open') as has_is_open
    from information_schema.columns c
    where c.table_schema='public'
      and c.column_name in ('approval_ref','open','is_open')
    group by c.table_name
    having bool_or(c.column_name='approval_ref')
       and (bool_or(c.column_name='open') or bool_or(c.column_name='is_open'))
  loop
    if not exists (select 1 from pg_constraint
                   where conname = r.table_name || '_approval_ref_required'
                     and conrelid = ('public.' || quote_ident(r.table_name))::regclass) then
      execute format(
        'alter table public.%I add constraint %I check (%I is not null and (not %I or (approval_ref is not null and btrim(approval_ref) <> '''')))',
        r.table_name,
        r.table_name || '_approval_ref_required',
        case when r.has_open then 'open' else 'is_open' end,
        case when r.has_open then 'open' else 'is_open' end);
    end if;
    if r.has_open and r.has_is_open and not exists (select 1 from pg_constraint
                   where conname = r.table_name || '_is_open_approval_ref_required'
                     and conrelid = ('public.' || quote_ident(r.table_name))::regclass) then
      execute format(
        'alter table public.%I add constraint %I check (is_open is not null and (not is_open or (approval_ref is not null and btrim(approval_ref) <> '''')))',
        r.table_name, r.table_name || '_is_open_approval_ref_required');
    end if;
  end loop;
end $$;


-- 5. GPT gate-integrity reconciliation (29678e7/bb20b58): alias agreement,
--    required gates present, legacy gate table frozen closed (it has no
--    approval_ref/approved writer). Guarded so absent tables/columns skip.
do $$
begin
  if to_regclass('public.gem_admin_gate_states') is not null then
    if exists (select 1 from public.gem_admin_gate_states
               where gate is distinct from gate_key or open is distinct from is_open) then
      raise exception 'P0 preflight: gate alias disagreement';
    end if;
    if exists (select 1 from (values ('dashboard'),('portfolio'),('wallet'),('copy_trading'),
        ('public-launch'),('public-auto-copy'),('signal-mainnet'),('deposit-float'),
        ('promoter-payout'),('pricing')) e(gate_key)
      where not exists (select 1 from public.gem_admin_gate_states g where g.gate_key=e.gate_key)) then
      raise exception 'P0 preflight: required canonical gate missing';
    end if;
    if not exists (select 1 from pg_constraint where conname='gem_v7_gate_identity_matches'
                   and conrelid='public.gem_admin_gate_states'::regclass) then
      alter table public.gem_admin_gate_states
        add constraint gem_v7_gate_identity_matches check (gate is not distinct from gate_key),
        add constraint gem_v7_gate_flags_match check (open is not distinct from is_open);
    end if;
  end if;
  if to_regclass('public.admin_gate_states') is not null then
    if exists (select 1 from public.admin_gate_states where is_open is not false) then
      raise exception 'P0 preflight: legacy gate not closed';
    end if;
    if not exists (select 1 from pg_constraint where conname='gem_v7_legacy_gate_closed'
                   and conrelid='public.admin_gate_states'::regclass) then
      alter table public.admin_gate_states
        add constraint gem_v7_legacy_gate_closed check (is_open is false);
    end if;
  end if;
end $$;

commit;
