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
-- 5) Legacy gates/follows reconciled (expect canonical columns present):
select table_name, column_name from information_schema.columns
 where table_schema='public'
   and ((table_name='gem_follows' and column_name in ('user_id','trader_id'))
     or (table_name='gem_admin_gate_states' and column_name in ('gate','open','approval_ref')))
 order by 1,2;
-- 6) No duplicate canonical follows/gates (expect 0 rows each):
select user_id, trader_id, count(*) from public.gem_follows
 where user_id is not null and trader_id is not null group by 1,2 having count(*)>1;
select gate, count(*) from public.gem_admin_gate_states
 where gate is not null group by 1 having count(*)>1;
