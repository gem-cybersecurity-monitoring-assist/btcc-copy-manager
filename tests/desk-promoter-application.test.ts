import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PROMOTER_TERMS_DEFERRED, ROOT_CODE, childCodeFor, rateLimitAllow, validatePromoterApplication } from "../lib/desk-promoter-application.ts";

const good = { name: "Ada Promoter", handle: "@ada_gem", country: "Nigeria", channel: "Telegram", audienceSize: "100–1,000", contact: "ada@example.com" };

test("valid application passes and handle is normalised", () => {
  const r = validatePromoterApplication(good);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.value.handle, "ada_gem");
});

test("honeypot, bad channel/audience/contact and secrets are rejected", () => {
  assert.deepEqual(validatePromoterApplication({ ...good, website: "http://spam" }), { ok: false, error: "rejected", spam: true });
  assert.equal(validatePromoterApplication({ ...good, channel: "Smoke signals" }).ok, false);
  assert.equal(validatePromoterApplication({ ...good, audienceSize: "millions" }).ok, false);
  assert.equal(validatePromoterApplication({ ...good, contact: "not a contact!!" }).ok, false);
  assert.equal(validatePromoterApplication({ ...good, name: "my seed phrase" }).ok, false);
  assert.equal(validatePromoterApplication({ ...good, handle: "bad handle!" }).ok, false);
});

test("child code derives from handle with collision salt, root stays 7PSOT6", () => {
  assert.equal(ROOT_CODE, "7PSOT6");
  assert.equal(childCodeFor("ada_gem"), "GEM-ADAGEM");
  assert.equal(childCodeFor("ada_gem", 1), "GEM-ADAGEM2");
  assert.match(PROMOTER_TERMS_DEFERRED, /does not promise income, payout/);
  assert.match(PROMOTER_TERMS_DEFERRED, /terms are deferred/);
});

test("rate limit allows 3 per window then blocks", () => {
  const hits = new Map<string, number[]>();
  assert.equal(rateLimitAllow(hits, "ip:1", 0), true);
  assert.equal(rateLimitAllow(hits, "ip:1", 1), true);
  assert.equal(rateLimitAllow(hits, "ip:1", 2), true);
  assert.equal(rateLimitAllow(hits, "ip:1", 3), false);
  assert.equal(rateLimitAllow(hits, "ip:1", 61 * 60 * 1000), true);
});

test("public form, owner queue, API and migration carry deferred-terms wording", () => {
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
  const route = readFileSync("src/app/api/desk/promoter-application/route.ts", "utf8");
  const migration = readFileSync("supabase/migrations/20261226_gem_promoter_applications.sql", "utf8");
  assert.match(desk, /t\("promoter\.applyTitle"\)/);
  assert.match(readFileSync("lib/desk-i18n.ts", "utf8"), /Apply for a child code — promoter application/);
  assert.match(readFileSync("lib/desk-i18n.ts", "utf8"), /does not promise income, payout, rebate percentage or a child code/);
  assert.match(desk, /Audience size/);
  assert.match(admin, /Promoter applications — owner review queue/);
  assert.match(admin, /memory-fallback/);
  assert.match(route, /withSentinelOwner/);
  assert.match(route, /promoter_application_approved/);
  assert.match(route, /rate_limited/);
  assert.match(migration, /create table if not exists public\.gem_promoter_applications/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /promoter_application_submitted/);
  assert.doesNotMatch(migration, /payout_usdt|rebate_pct/);
});
