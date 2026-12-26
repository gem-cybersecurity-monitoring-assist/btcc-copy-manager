import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { summarizeAdminOps } from "../lib/desk-admin-ops.ts";
import { buildReceiptSharePack, findReceipt, normalizeReceiptId, receiptAmount } from "../lib/desk-share-pack.ts";

const seed = { receipt_id: "BTCC-COMMISSION-2026-001", source: "BTCC affiliate settlement", gross_commission_usdt: null, user_rebate_usdt: 3.7, user_code: "7PSOT6", parent_code: null, root_code: "7PSOT6", status: "approved" };

test("receipt alias BTCC-COMMISSION-2026 resolves to canonical -001, case-insensitive", () => {
  assert.equal(normalizeReceiptId("BTCC-COMMISSION-2026"), "BTCC-COMMISSION-2026-001");
  assert.equal(findReceipt([seed], "BTCC-COMMISSION-2026")?.receipt_id, "BTCC-COMMISSION-2026-001");
  assert.equal(findReceipt([seed], "btcc-commission-2026-001")?.receipt_id, "BTCC-COMMISSION-2026-001");
  assert.equal(findReceipt([seed], "NOPE-1"), undefined);
});

test("approved seed receipt with amount in user_rebate_usdt gets public card, honestly labelled", () => {
  assert.deepEqual(receiptAmount(seed), { amount: 3.7, kind: "recorded amount" });
  const pack = buildReceiptSharePack(seed)!;
  assert.match(pack.telegram, /Receipt BTCC-COMMISSION-2026-001: 3\.70 USDT recorded amount/);
  assert.match(pack.telegram, /Status: approved/);
  assert.equal(buildReceiptSharePack({ ...seed, status: "recorded" }), null);
  assert.equal(buildReceiptSharePack({ ...seed, gross_commission_usdt: null, user_rebate_usdt: null }), null);
});

test("admin ops summary counts, receipt evidence, health flags, no private fields", () => {
  const ops = summarizeAdminOps({
    codes: [{ code: "7PSOT6", status: "active" }, { code: "GEM-ADA", status: "active" }],
    receipts: [seed, { receipt_id: "R2", status: "recorded", gross_commission_usdt: 1, root_code: "7PSOT6", payout_ref: "secret" }],
    notes: [{ status: "draft" }, { status: "published" }],
    applications: [{ status: "pending", contact: "private" }, { status: "approved" }],
    applicationsStorage: "ledger",
    audit: [{ created_at: "2026-12-26T00:00:00Z", action: "receipt_approved", entity_table: "gem_rebate_receipts", entity_id: "x" }],
    auditAvailable: true, tradersAvailable: true,
  });
  assert.equal(ops.applications.pending, 1);
  assert.equal(ops.codes.childCodes, 1);
  assert.deepEqual(ops.receipts.byStatus, { approved: 1, recorded: 1 });
  assert.deepEqual(ops.notes.byStatus, { draft: 1, published: 1 });
  assert.equal(ops.receipts.records[0].receipt_id, "BTCC-COMMISSION-2026-001");
  assert.equal(ops.custody, false); assert.equal(ops.publicLaunch, false); assert.equal(ops.payoutEnabled, false);
  assert.doesNotMatch(JSON.stringify(ops), /secret|private/);
});

test("admin-ops route owner-only and admin UI panel present", () => {
  const route = readFileSync("src/app/api/desk/admin-ops/route.ts", "utf8");
  assert.match(route, /withSentinelOwner/);
  assert.doesNotMatch(route, /payout_ref|contact/);
  const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
  assert.match(admin, /Admin Ops summary — owner only/);
  assert.match(admin, /\/api\/desk\/admin-ops/);
});
