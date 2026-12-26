-- GEM Crypto Desk trader scorecard profiles (prepare only; apply live only with Leonard approval)
create table if not exists public.gem_trader_profiles (
  id uuid primary key default gen_random_uuid(),
  venue text not null,
  name text not null,
  drawdown_pct numeric,
  leverage_max numeric,
  follower_pnl_usdt numeric,
  profit_share_pct numeric,
  history_days integer,
  pairs text,
  note text,
  checked_at text,
  verdict text check (verdict in ('PASS','WATCH','REJECT')),
  status text not null default 'draft' check (status in ('draft','review','published','blocked')),
  created_at timestamptz not null default now()
);
create index if not exists gem_trader_profiles_created_idx on public.gem_trader_profiles (created_at desc);
alter table public.gem_trader_profiles enable row level security;
-- No public policies: private, service/admin only. Unknown numeric fields stay null.
