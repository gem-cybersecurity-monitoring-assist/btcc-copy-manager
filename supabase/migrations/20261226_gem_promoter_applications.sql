-- GEM Crypto Desk promoter applications (prepare only; apply live only with Leonard approval)
-- Public form submits via server API only; no public policies. Approval records
-- a child code in gem_promo_codes under root 7PSOT6. No payout fields: promoter
-- terms/rebate/float remain deferred until Leonard approves them.
create table if not exists public.gem_promoter_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handle text not null,
  country text not null,
  channel text not null,
  audience_size text not null,
  contact text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  child_code text references public.gem_promo_codes(code),
  parent_code text not null default '7PSOT6',
  root_code text not null default '7PSOT6',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists gem_promoter_applications_status_idx on public.gem_promoter_applications (status, created_at desc);
create index if not exists gem_promoter_applications_handle_idx on public.gem_promoter_applications (lower(handle));
alter table public.gem_promoter_applications enable row level security;
-- No public policies: private, service/admin only. Contact details never public.

-- Extend audit actions for the application flow (existing rows unaffected).
alter table public.gem_desk_audit_log drop constraint if exists gem_desk_audit_log_action_check;
alter table public.gem_desk_audit_log add constraint gem_desk_audit_log_action_check check (action in (
  'child_code_created','receipt_created','note_created',
  'receipt_approved','receipt_paid','receipt_rejected','receipt_clawback',
  'note_approved','note_published','code_status_changed',
  'promoter_application_submitted','promoter_application_approved','promoter_application_rejected'
));
