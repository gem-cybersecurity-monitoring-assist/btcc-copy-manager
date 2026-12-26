import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_PACKS, DESK_CATEGORIES, LEARN_MODULES, countryPackBySlug, learnProgress, parseLearnState, proofReceiptById, proofReceiptSlugs, searchDeskSections } from "../lib/desk-discovery.ts";

test("search finds sections by keyword and category filter narrows", () => {
  assert.ok(searchDeskSections("rebate").some((s) => s.id === "promoter"));
  assert.ok(searchDeskSections("nigeria").some((s) => s.href === "/desk/countries/nigeria"));
  assert.ok(searchDeskSections("", "Country").every((s) => s.category === "Country"));
  assert.equal(searchDeskSections("zzz-no-match").length, 0);
  assert.ok(DESK_CATEGORIES.includes("All") && DESK_CATEGORIES.includes("Proof"));
  assert.ok(searchDeskSections("").length >= 12);
});

test("country packs Nigeria/USA detail complete, unknown slug null", () => {
  assert.deepEqual(COUNTRY_PACKS.map((c) => c.slug), ["nigeria", "usa"]);
  for (const c of COUNTRY_PACKS) {
    assert.ok(c.language && c.paymentAccess && c.economyEffect && c.captainRule);
    assert.ok(c.riskWarnings.length >= 3 && c.checklist.length >= 5);
    assert.ok(!/guaranteed (income|profit) (is|will)/i.test(JSON.stringify(c)));
  }
  assert.equal(countryPackBySlug("NIGERIA")?.name, "Nigeria");
  assert.equal(countryPackBySlug("france"), null);
});

test("learn checklist local progress + safe parse", () => {
  assert.equal(LEARN_MODULES.length, 6);
  assert.equal(learnProgress({}).pct, 0);
  const all = Object.fromEntries(LEARN_MODULES.map((m) => [m.id, true]));
  const p = learnProgress(all);
  assert.equal(p.pct, 100); assert.match(p.message, /local only/); assert.match(p.message, /unlocks nothing/);
  assert.deepEqual(parseLearnState(null), {});
  assert.deepEqual(parseLearnState("not json"), {});
  assert.deepEqual(parseLearnState(JSON.stringify({ "module-1": true, evil: true, "module-2": "yes" })), { "module-1": true });
});

test("proof receipt detail approved-only, paper/virtual get none", () => {
  const r = proofReceiptById("BTCC-COMMISSION-2026-001");
  assert.equal(r?.amount, "3.70 USDT"); assert.match(r?.label ?? "", /not a rebate paid/);
  assert.equal(proofReceiptById("BTCC-COMMISSION-2026")?.id, "BTCC-COMMISSION-2026-001"); // alias
  assert.equal(proofReceiptById("PAPER-2026-12-25"), null);
  assert.equal(proofReceiptById("HAOGOU-MIRROR"), null);
  assert.equal(proofReceiptById(""), null);
  assert.deepEqual(proofReceiptSlugs(), ["BTCC-COMMISSION-2026-001"]);
});
