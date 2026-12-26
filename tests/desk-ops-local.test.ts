import test from "node:test";
import assert from "node:assert/strict";
import { buildDeskBackup, validateDeskBackup, restorePlan, redactSecrets, rateBucketKey, rateWindowStart, rateDecision, healthMetrics, backupFilename } from "../lib/desk-ops-local.ts";

const sample = () => buildDeskBackup({
  gem_promo_codes: [{ code: "7PSOT6", root_code: "7PSOT6" }],
  gem_rebate_receipts: [{ receipt_id: "BTCC-COMMISSION-2026", gross_commission_usdt: 3.7, api_key: "should-not-leak" }],
  gem_market_economy_notes: [], gem_desk_audit_log: null,
  gem_trader_profiles: [], gem_promoter_applications: [], gem_impersonator_reports: [],
}, "2026-12-26T05:00:00.000Z");

test("backup manifest counts, unavailable marked, secrets redacted", () => {
  const b = sample();
  assert.equal(b.totalRows, 2);
  assert.equal(b.tables.gem_desk_audit_log.available, false);
  assert.equal(b.tables.gem_promo_codes.count, 1);
  assert.ok(!JSON.stringify(b).includes("should-not-leak"));
  assert.equal(backupFilename(b.exportedAt), "gem-desk-backup-2026-12-26.json");
});
test("validate + restore plan dry-run, tamper detected", () => {
  const b = sample();
  assert.deepEqual(validateDeskBackup(b), { ok: true, errors: [], totalRows: 2 });
  const plan = restorePlan(b);
  assert.equal(plan.dryRun, true); assert.equal(plan.writes, false);
  assert.equal(plan.steps[0].table, "gem_promo_codes");
  assert.equal(plan.steps.at(-1)?.table, "gem_desk_audit_log");
  const tampered = structuredClone(b); tampered.tables.gem_promo_codes.rows.push({ code: "FAKE" });
  const v = validateDeskBackup(tampered);
  assert.equal(v.ok, false); assert.ok(v.errors.includes("checksum_mismatch"));
});
test("redact nested secret keys only", () => {
  assert.deepEqual(redactSecrets({ a: 1, nested: { password: "x", keep: "y" } }), { a: 1, nested: { password: "[redacted]", keep: "y" } });
});
test("durable rate-limit design: hashed bucket, window, decision", () => {
  const k = rateBucketKey("promoter_application", "Handle@X");
  assert.equal(k.length, 64); assert.ok(!k.includes("handle"));
  assert.equal(k, rateBucketKey("promoter_application", "handle@x"));
  assert.equal(rateWindowStart(3700000, 3600000), 3600000);
  assert.equal(rateDecision(0, "promoter_application").allowed, true);
  assert.equal(rateDecision(3, "promoter_application").allowed, false);
});
test("health metrics local counts/latency", () => {
  const m = healthMetrics([
    { at: "2026-12-26T05:00:00Z", ok: true, latencyMs: 10 },
    { at: "2026-12-26T05:01:00Z", ok: false, latencyMs: 30 },
    { at: "2026-12-26T05:02:00Z", ok: true, latencyMs: 20 },
  ]);
  assert.equal(m.durable, false); assert.equal(m.samples, 3); assert.equal(m.ok, 2);
  assert.equal(m.uptimePct, 66.7); assert.equal(m.latencyMs.max, 30);
  assert.equal(healthMetrics([]).uptimePct, null);
});
