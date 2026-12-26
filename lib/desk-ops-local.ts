// Local Desk ops batch: backup/export manifest, restore-drill validation,
// durable rate-limit design constants, and in-process health metrics.
// No secrets: backup redacts secret-shaped keys; metrics hold counts only.
import { createHash } from "node:crypto";

export const DESK_BACKUP_TABLES = [
  "gem_promo_codes", "gem_rebate_receipts", "gem_market_economy_notes",
  "gem_desk_audit_log", "gem_trader_profiles", "gem_promoter_applications",
  "gem_impersonator_reports",
] as const;
export type DeskBackupTable = (typeof DESK_BACKUP_TABLES)[number];

const SECRET_KEY = /(secret|password|passwd|token|api[_-]?key|private|seed|mnemonic|otp|service[_-]?key|dsn)/i;
export function redactSecrets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactSecrets);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) =>
      [k, SECRET_KEY.test(k) ? "[redacted]" : redactSecrets(v)]));
  }
  return value;
}

export interface DeskBackup {
  format: "gem-desk-backup"; version: 1; exportedAt: string; root: "7PSOT6";
  tables: Record<string, { available: boolean; count: number; rows: unknown[] }>;
  totalRows: number; checksum: string;
}
function backupChecksum(tables: DeskBackup["tables"]): string {
  return createHash("sha256").update(JSON.stringify(tables)).digest("hex");
}
export function buildDeskBackup(
  input: Partial<Record<DeskBackupTable, unknown[] | null>>, exportedAt = new Date().toISOString(),
): DeskBackup {
  const tables: DeskBackup["tables"] = {};
  let totalRows = 0;
  for (const t of DESK_BACKUP_TABLES) {
    const rows = input[t];
    const safe = Array.isArray(rows) ? (redactSecrets(rows) as unknown[]) : [];
    tables[t] = { available: Array.isArray(rows), count: safe.length, rows: safe };
    totalRows += safe.length;
  }
  return { format: "gem-desk-backup", version: 1, exportedAt, root: "7PSOT6", tables, totalRows, checksum: backupChecksum(tables) };
}
export function backupFilename(exportedAt: string): string {
  return `gem-desk-backup-${exportedAt.slice(0, 10)}.json`;
}

/** Restore-drill validation: shape + checksum + per-table counts. Never writes. */
export function validateDeskBackup(b: unknown): { ok: boolean; errors: string[]; totalRows: number } {
  const errors: string[] = [];
  if (!b || typeof b !== "object") return { ok: false, errors: ["not_an_object"], totalRows: 0 };
  const x = b as Partial<DeskBackup>;
  if (x.format !== "gem-desk-backup") errors.push("bad_format");
  if (x.version !== 1) errors.push("bad_version");
  if (x.root !== "7PSOT6") errors.push("bad_root");
  if (!x.tables || typeof x.tables !== "object") return { ok: false, errors: [...errors, "no_tables"], totalRows: 0 };
  let total = 0;
  for (const t of DESK_BACKUP_TABLES) {
    const entry = x.tables[t];
    if (!entry || !Array.isArray(entry.rows)) { errors.push(`missing_table:${t}`); continue; }
    if (entry.count !== entry.rows.length) errors.push(`count_mismatch:${t}`);
    total += entry.rows.length;
  }
  if (x.totalRows !== total) errors.push("total_mismatch");
  if (x.checksum !== backupChecksum(x.tables)) errors.push("checksum_mismatch");
  return { ok: errors.length === 0, errors, totalRows: total };
}

/** Dry-run restore order: parents before dependents. Planning only. */
export const RESTORE_ORDER: DeskBackupTable[] = [
  "gem_promo_codes", "gem_rebate_receipts", "gem_market_economy_notes",
  "gem_trader_profiles", "gem_promoter_applications", "gem_impersonator_reports", "gem_desk_audit_log",
];
export function restorePlan(b: DeskBackup) {
  const v = validateDeskBackup(b);
  return { dryRun: true, writes: false, valid: v.ok, errors: v.errors,
    steps: RESTORE_ORDER.map((t) => ({ table: t, rows: b.tables[t]?.count ?? 0, available: b.tables[t]?.available ?? false })) };
}

// Durable rate-limit design (migration prepared, not applied): fixed window
// buckets keyed by sha256(scope:identifier) so raw IPs/handles are not stored.
export const RATE_LIMIT_SCOPES = {
  promoter_application: { max: 3, windowMs: 60 * 60 * 1000 },
  impersonator_report: { max: 3, windowMs: 60 * 60 * 1000 },
} as const;
export function rateBucketKey(scope: string, identifier: string): string {
  return createHash("sha256").update(`${scope}:${identifier.trim().toLowerCase()}`).digest("hex");
}
export function rateWindowStart(nowMs: number, windowMs: number): number {
  return Math.floor(nowMs / windowMs) * windowMs;
}
/** Pure fixed-window decision used by tests and the future durable store. */
export function rateDecision(countInWindow: number, scope: keyof typeof RATE_LIMIT_SCOPES) {
  const { max, windowMs } = RATE_LIMIT_SCOPES[scope];
  return { allowed: countInWindow < max, remaining: Math.max(0, max - countInWindow - 1), max, windowMs };
}

// Observability: local in-process health metrics (counts/latency only,
// resets on restart — labelled as such, never presented as durable).
export interface HealthSample { at: string; ok: boolean; latencyMs: number }
const g = globalThis as unknown as { __gemDeskHealth?: HealthSample[] };
export function recordHealth(ok: boolean, latencyMs: number, at = new Date().toISOString()): HealthSample[] {
  const buf = (g.__gemDeskHealth ??= []);
  buf.push({ at, ok, latencyMs: Math.max(0, Math.round(latencyMs)) });
  if (buf.length > 100) buf.splice(0, buf.length - 100);
  return buf;
}
export function healthMetrics(samples: HealthSample[] = g.__gemDeskHealth ?? []) {
  const total = samples.length;
  const okCount = samples.filter((s) => s.ok).length;
  const lat = samples.map((s) => s.latencyMs).sort((a, b) => a - b);
  const pct = (p: number) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor((p / 100) * lat.length))] : null);
  return { scope: "local-process", durable: false, samples: total, ok: okCount,
    uptimePct: total ? Math.round((okCount / total) * 1000) / 10 : null,
    latencyMs: { p50: pct(50), p95: pct(95), max: lat.length ? lat[lat.length - 1] : null },
    lastAt: samples.length ? samples[samples.length - 1].at : null };
}
