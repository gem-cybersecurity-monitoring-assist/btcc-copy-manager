import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BTCC_USER_LINK, REAL_RECEIPT, VERIFY_LINE, buildChildSharePack, buildReceiptSharePack, isShareableCode, isShareableReceipt } from "../lib/desk-share-pack.ts";

const code = { code: "GEM-ADA", parent_code: "7PSOT6", root_code: "7PSOT6", owner_label: "@ada_gem", country: "Nigeria", status: "active" };
const receipt = { receipt_id: "BTCC-COMMISSION-2026", source: "BTCC affiliate settlement", gross_commission_usdt: 3.7, user_code: "7PSOT6", parent_code: null, root_code: "7PSOT6", status: "approved" };

test("child pack only for active root-chained codes", () => {
  assert.equal(isShareableCode(code), true);
  assert.equal(buildChildSharePack({ ...code, status: "paused" }), null);
  assert.equal(buildChildSharePack({ ...code, status: "blocked" }), null);
  assert.equal(buildChildSharePack({ ...code, root_code: "OTHER" }), null);
  assert.equal(buildChildSharePack({ ...code, code: "7PSOT6" }), null);
  assert.equal(buildChildSharePack({ ...code, owner_label: "send seed phrase" }), null);
});

test("child pack is copy-ready, verified, no income promise", () => {
  const pack = buildChildSharePack(code)!;
  assert.match(pack.telegram, /Root 7PSOT6 → 7PSOT6 → GEM-ADA/);
  assert.match(pack.telegram, /No guaranteed income or profit/);
  assert.match(pack.telegram, /Admins never DM first/);
  assert.match(pack.whatsapp, /never ask for seed phrase/);
  assert.ok(pack.x.length <= 280);
  assert.match(pack.link, /btcc-copy-manager\.vercel\.app\/desk\?code=GEM-ADA/);
  assert.match(pack.qrPlaceholder, /QR placeholder/);
  assert.ok(pack.telegram.includes(BTCC_USER_LINK));
  assert.doesNotMatch(pack.telegram, /guaranteed profit(?!.*No)/i);
  assert.doesNotMatch(pack.telegram, /\d+%\s*(rebate|return|profit)/i);
});

test("receipt card only for approved/paid; recorded gets watermarked admin preview", () => {
  assert.equal(isShareableReceipt(receipt), true);
  assert.equal(buildReceiptSharePack({ ...receipt, status: "recorded" }), null);
  assert.equal(buildReceiptSharePack({ ...receipt, status: "rejected" }), null);
  assert.equal(buildReceiptSharePack({ ...receipt, status: "clawback" }), null);
  const preview = buildReceiptSharePack({ ...receipt, status: "recorded" }, { adminPreview: true })!;
  assert.match(preview.telegram, /ADMIN PREVIEW — NOT APPROVED FOR PUBLIC SHARING/);
  assert.equal(buildReceiptSharePack({ ...receipt, gross_commission_usdt: "abc" }), null);
});

test("real 3.70 USDT receipt is labelled commission, not rebate or earnings promise", () => {
  assert.equal(REAL_RECEIPT.gross_commission_usdt, 3.7);
  assert.match(REAL_RECEIPT.label, /Real receipt — 3\.70 USDT/);
  assert.match(REAL_RECEIPT.label, /not a rebate paid/);
  const pack = buildReceiptSharePack(receipt)!;
  assert.match(pack.telegram, /3\.70 USDT gross commission/);
  assert.match(pack.telegram, /not a promise of future earnings/);
  assert.match(pack.telegram, /No guaranteed income or profit/);
  assert.ok(pack.x.length <= 280);
  assert.ok(pack.verifyLine === VERIFY_LINE);
});

test("API and UI enforce approved-only with no private fields", () => {
  const route = readFileSync("src/app/api/desk/share-pack/route.ts", "utf8");
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
  assert.match(route, /code_not_approved/);
  assert.match(route, /receipt_not_approved/);
  assert.doesNotMatch(route, /payout_ref/);
  assert.match(desk, /t\("share\.title"\)/);
  assert.match(readFileSync("lib/desk-i18n.ts", "utf8"), /Share pack generator — approved records only/);
  assert.match(desk, /Generate child-code share pack/);
  assert.match(desk, /Nothing is posted automatically/);
  assert.match(admin, /Share packs — approved records only/);
  assert.match(admin, /NOT APPROVED for public sharing/);
});
