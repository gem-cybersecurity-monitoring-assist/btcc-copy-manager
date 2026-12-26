-- PREPARED ONLY — do not apply without Leonard approval.
-- Durable fixed-window rate limits for public Desk forms.
-- bucket_key = sha256(scope:identifier); raw IPs/handles are never stored.
create table if not exists public.gem_desk_rate_limits (
  bucket_key text not null,
  scope text not null check (scope in ('promoter_application','impersonator_report')),
  window_start timestamptz not null,
  hit_count integer not null default 0 check (hit_count >= 0),
  expires_at timestamptz not null,
  primary key (bucket_key, scope, window_start)
);
create index if not exists gem_desk_rate_limits_expires_idx
  on public.gem_desk_rate_limits (expires_at);
alter table public.gem_desk_rate_limits enable row level security;
-- No public policies: service-role only, same as other Desk tables.
-- Atomic increment sketch (apply-time decision, keep in app or RPC):
-- insert ... on conflict (bucket_key, scope, window_start)
-- do update set hit_count = gem_desk_rate_limits.hit_count + 1
-- returning hit_count;  -- allow while hit_count <= max (3/hour)
-- Cleanup: delete where expires_at < now() (scheduled or opportunistic).
