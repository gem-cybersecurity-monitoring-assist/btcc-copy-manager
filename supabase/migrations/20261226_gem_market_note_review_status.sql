-- Market Economy note flow: draft -> review -> approved -> published.
-- Prepared only; apply live with Leonard approval.
alter table public.gem_market_economy_notes drop constraint if exists gem_market_economy_notes_status_check;
alter table public.gem_market_economy_notes add constraint gem_market_economy_notes_status_check
  check (status in ('draft','review','approved','published'));
