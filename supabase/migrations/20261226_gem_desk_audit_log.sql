-- GEM Crypto Desk admin audit log (prepare only; apply live only with Leonard approval)
create table if not exists public.gem_desk_audit_log (
  id uuid primary key default gen_random_uuid(),
  action text not null check (action in (
    'child_code_created','receipt_created','note_created',
    'receipt_approved','receipt_paid','receipt_rejected','receipt_clawback',
    'note_approved','note_published','code_status_changed'
  )),
  entity_table text not null,
  entity_id text,
  actor_label text not null default 'owner',
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists gem_desk_audit_log_created_idx on public.gem_desk_audit_log (created_at desc);
create index if not exists gem_desk_audit_log_entity_idx on public.gem_desk_audit_log (entity_table, entity_id);
alter table public.gem_desk_audit_log enable row level security;
-- No public policies: private, service/admin only. Audit rows are append-only by application design.
