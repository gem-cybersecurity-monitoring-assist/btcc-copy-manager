-- GEM Crypto Desk ledger + Market Economy (draft migration; apply only with Leonard approval)
create table if not exists public.gem_promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  parent_code text references public.gem_promo_codes(code),
  root_code text not null,
  owner_label text,
  country text,
  status text not null default 'active' check (status in ('active','paused','blocked')),
  created_at timestamptz not null default now()
);
create table if not exists public.gem_rebate_receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_id text unique not null,
  user_code text references public.gem_promo_codes(code),
  parent_code text,
  root_code text not null,
  source text not null,
  gross_commission_usdt numeric(18,8),
  user_rebate_usdt numeric(18,8),
  parent_override_usdt numeric(18,8),
  root_override_usdt numeric(18,8),
  status text not null default 'recorded' check (status in ('recorded','approved','paid','rejected','clawback')),
  payout_ref text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  paid_at timestamptz
);
create table if not exists public.gem_market_economy_notes (
  id uuid primary key default gen_random_uuid(),
  note_date date not null,
  country text,
  economy text not null,
  liquidity text not null,
  liquidation_risk text not null,
  chart_insight text not null,
  decision text not null check (decision in ('trade','watch','no-trade')),
  evidence_url text,
  status text not null default 'draft' check (status in ('draft','approved','published')),
  created_at timestamptz not null default now()
);
alter table public.gem_promo_codes enable row level security;
alter table public.gem_rebate_receipts enable row level security;
alter table public.gem_market_economy_notes enable row level security;
-- No public policies: service/admin only until Leonard approves access model.
