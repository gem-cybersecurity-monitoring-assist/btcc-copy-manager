-- GEM Crypto Desk impersonator reports (PREPARED ONLY — apply live only with
-- Leonard approval; batched on the unmerged Desk branch while Vercel deploy
-- is rate limited). Public form submits via server API only; no public
-- policies. Contact details are owner-review only, never public.
create table if not exists public.gem_impersonator_reports (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  handle text not null,
  profile_url text not null default '',
  description text not null,
  contact text not null default '',
  status text not null default 'new' check (status in ('new','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists gem_impersonator_reports_status_idx on public.gem_impersonator_reports (status, created_at desc);
create index if not exists gem_impersonator_reports_handle_idx on public.gem_impersonator_reports (lower(handle));
alter table public.gem_impersonator_reports enable row level security;
-- No public policies: private, service/admin only.

-- Extend audit actions for the report flow (existing rows unaffected).
alter table public.gem_desk_audit_log drop constraint if exists gem_desk_audit_log_action_check;
alter table public.gem_desk_audit_log add constraint gem_desk_audit_log_action_check check (action in (
  'child_code_created','receipt_created','note_created',
  'receipt_approved','receipt_paid','receipt_rejected','receipt_clawback',
  'note_approved','note_published','code_status_changed',
  'promoter_application_submitted','promoter_application_approved','promoter_application_rejected',
  'impersonator_report_submitted','impersonator_report_reviewed'
));
