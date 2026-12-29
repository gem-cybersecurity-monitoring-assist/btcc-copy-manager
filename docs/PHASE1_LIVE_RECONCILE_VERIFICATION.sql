-- Run AFTER 20261229_gem_phase1_live_reconcile.sql in gem-copy-center.
-- 1) Canonical state only (expect 0 rows):
select account_state, count(*) from public.gem_profiles
 where account_state not in ('unverified-email','profile-incomplete','active','suspended')
 group by 1;
-- 2) Gates closed (expect 6 rows, all open=false):
select gate, open from public.gem_admin_gate_states order by gate;
-- 3) Forgery must FAIL (rollback-wrapped; replace uuid with a test user):
-- begin;
-- set local role authenticated;
-- select set_config('request.jwt.claims',
--   '{"sub":"<test-user-uuid>","aal":"aal1"}', true);
-- update public.gem_profiles set account_state='active', progress=100
--  where user_id='<test-user-uuid>';  -- expect: permission denied
-- rollback;
-- 4) Owner audit columns (expect user_id present; actor_id deprecated/null ok):
select column_name from information_schema.columns
 where table_schema='public' and table_name='gem_owner_audit' order by 1;
