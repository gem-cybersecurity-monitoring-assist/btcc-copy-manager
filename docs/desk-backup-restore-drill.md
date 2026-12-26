# GEM Desk backup / restore drill (local, no launch)

## Backup (owner-only)
- Desk Admin → **Export full backup JSON**, or `GET /api/desk/backup-export`
  (sentinel-owner gated, same gate as audit export).
- Covers all 7 Desk tables: promo codes, rebate receipts, Market Economy
  notes, audit log, trader profiles, promoter applications, impersonator
  reports. Root code `7PSOT6` in the manifest.
- Secret-shaped keys (`secret/password/token/api_key/private/seed/otp/dsn`)
  are redacted before export. Unavailable tables are marked
  `available:false` — never silently empty.
- Manifest carries per-table counts, `totalRows`, and a SHA-256 `checksum`
  over the tables payload.

## Restore drill (dry-run only — nothing writes)
1. Export a backup. Keep the file private (contains contact handles).
2. Validate: `validateDeskBackup(backup)` → format/version/root, table
   presence, count match, total match, checksum match.
3. Plan: `restorePlan(backup)` → dry-run steps in dependency order
   (promo codes → receipts → notes → traders → applications → reports →
   audit log last). `writes:false` always in this batch.
4. Drill pass = validation ok + counts match the admin UI + checksum stable
   across a re-export with no changes between exports.
5. Real restore is a separate Leonard-approved operation: fresh backup
   first, restore into a scratch project, verify counts/receipt
   `BTCC-COMMISSION-2026` 3.70 USDT and root `7PSOT6`, only then consider
   production. Never restore over production from an unvalidated file.

## Cadence suggestion (not scheduled)
Weekly owner export + after any migration apply. Store offline/private.
No automatic upload anywhere in this batch.

## Durable rate limits (design, migration prepared)
- Today: in-code fixed window, 3/hour per IP and per handle, resets on
  restart and is per-instance.
- Prepared: `supabase/migrations/20261226_gem_desk_rate_limits.sql` —
  `gem_desk_rate_limits(bucket_key, scope, window_start, hit_count,
  expires_at)`, RLS on, no public policies. `bucket_key =
  sha256(scope:identifier)` so raw IPs/handles are not stored.
- Apply only with Leonard approval; then swap `rateHits()` checks to an
  atomic upsert-increment and delete expired buckets opportunistically.
- Scopes: `promoter_application`, `impersonator_report` (3/hour each).

## Health metrics (local)
- `GET /api/desk/health` unchanged shape. `?metrics=1` adds local-process
  metrics: samples, ok count, uptime %, latency p50/p95/max, last check.
- Counts/latency only, in-process ring buffer (100), resets on restart,
  labelled `durable:false` — not a monitoring replacement.
