import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUARDIAN_CHECKLIST, evaluateGuardian } from "../lib/desk-guardian.ts";
import { traderBySlug, traderDetail, traderDetailSlugs, traderSlug } from "../lib/desk-trader-detail.ts";
import { seedTraders } from "../lib/desk-scorecard.ts";
import { venueDetails, venueFreshness, VENUE_KIND_LABEL } from "../lib/desk-venues-journal.ts";
import { validateImpersonatorReport, REPORT_RECEIVED_MESSAGE } from "../lib/desk-impersonator-report.ts";

test("trader detail slugs stable and resolve", () => {
  assert.deepEqual(traderDetailSlugs(), ["btcc-haogou", "bitget-hedge-trader", "hyperliquid-hlp"]);
  for (const t of seedTraders) assert.equal(traderBySlug(traderSlug(t))?.name, t.name);
  assert.equal(traderBySlug("nope"), null);
});
test("trader detail honest unknowns block PASS", () => {
  const d = traderDetail(seedTraders[0]);
  assert.equal(d.verdict, "WATCH");
  assert.ok(d.unknownCount >= 5);
  assert.match(d.guardian, /activates nothing/);
  const hedge = traderDetail(seedTraders[1]);
  assert.equal(hedge.unknownCount, 0);
  assert.equal(hedge.verdict, "WATCH"); // history under 90 days
});
test("guardian checklist blocks until every item confirmed", () => {
  assert.equal(evaluateGuardian({}).ready, false);
  assert.match(evaluateGuardian({}).message, /BLOCKED/);
  const all = Object.fromEntries(GUARDIAN_CHECKLIST.map((i) => [i.id, true]));
  const r = evaluateGuardian(all);
  assert.equal(r.ready, true);
  assert.match(r.message, /Nothing is activated/);
  const oneOff = { ...all, "kill-switch": false };
  assert.deepEqual(evaluateGuardian(oneOff).missing, ["Kill switch known"]);
});
test("venue freshness honest stale labelling", () => {
  for (const v of venueDetails) {
    assert.ok(v.checkedAt && v.statusKind, v.name);
    assert.ok(VENUE_KIND_LABEL[v.statusKind]);
  }
  const fresh = venueFreshness("2026-12-25", new Date("2026-12-26T00:00:00Z"));
  assert.equal(fresh.stale, false);
  const stale = venueFreshness("2026-12-01", new Date("2026-12-26T00:00:00Z"));
  assert.equal(stale.stale, true);
  assert.match(stale.label, /STALE/);
  assert.equal(venueFreshness("garbage").stale, true);
});
test("impersonator report validation", () => {
  const ok = validateImpersonatorReport({ platform: "Telegram", handle: "@fake-gem", profileUrl: "https://t.me/fake", description: "DM first claiming GEM support, asked for money", contact: "a@b.com" });
  assert.equal(ok.ok, true);
  assert.equal(validateImpersonatorReport({ platform: "Telegram", handle: "@x", description: "short" }).ok, false);
  assert.equal(validateImpersonatorReport({ platform: "Nope", handle: "@fake", description: "long enough description here" }).ok, false);
  const secret = validateImpersonatorReport({ platform: "Telegram", handle: "@fake", description: "they asked for my seed phrase today" });
  assert.equal(secret.ok, false);
  const spam = validateImpersonatorReport({ platform: "Telegram", handle: "@fake", description: "long enough description here", website: "http://spam" });
  assert.equal(spam.ok, false);
  if (!spam.ok) assert.equal(spam.spam, true);
  assert.match(REPORT_RECEIVED_MESSAGE, /never DM first/);
});
test("migration prepared only, RLS, no public policy", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261226_gem_impersonator_reports.sql", import.meta.url), "utf8");
  assert.match(sql, /PREPARED ONLY/);
  assert.match(sql, /enable row level security/);
  assert.doesNotMatch(sql, /create policy/i);
  assert.match(sql, /impersonator_report_submitted/);
});
test("desk page wires detail links, guardian, freshness, report form", () => {
  const desk = readFileSync(new URL("../src/components/gem-crypto-desk.tsx", import.meta.url), "utf8");
  assert.match(desk, /\/desk\/traders\/\$\{traderSlug\(t\)\}/);
  assert.match(desk, /Guardian risk checklist/);
  assert.match(desk, /venueFreshness\(v\.checkedAt, deskDate\)/);
  assert.match(desk, /\/api\/desk\/impersonator-report/);
  const admin = readFileSync(new URL("../src/components/desk-admin.tsx", import.meta.url), "utf8");
  assert.match(admin, /Impersonator reports — owner review queue/);
});
