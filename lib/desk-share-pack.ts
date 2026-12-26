// Receipt share-card + promoter child-code share pack generator.
// Public share text is generated ONLY for ledger-approved records:
// active child codes under root 7PSOT6 and approved/paid receipts.
// Nothing here promises income: no guaranteed profit, no rebate
// percentage, no payout claim, no false-hope hook. Every pack carries
// the anti-impersonator verification line and official links only.
import { ROOT_CODE } from "./desk-promoter-application.ts";

export const OFFICIAL_DESK_URL = "https://btcc-copy-manager.vercel.app/desk";
export const BTCC_USER_LINK = `https://partner.btcc.com/us/c/${ROOT_CODE}`;
export const BTCC_AGENT_LINK = `https://partner.btcc.com/us/b/${ROOT_CODE}`;
export const NO_PROMISE_LINE =
  "No guaranteed income or profit. Education and tools only, not financial advice. GEM may earn affiliate commission; any rebate comes only from commission actually received, and no rebate percentage is published until the venue confirms it in writing.";
export const VERIFY_LINE =
  `Verify before you join: official Desk ${OFFICIAL_DESK_URL} — check the code chain reads Root ${ROOT_CODE}. Admins never DM first and never ask for seed phrase, private key, password or OTP. Anyone who does is an impersonator.`;

// The one real receipt on record. Labelled honestly: real BTCC affiliate
// commission, recorded — not a rebate payout, not user earnings.
export const REAL_RECEIPT = {
  receipt_id: "BTCC-COMMISSION-2026",
  source: "BTCC affiliate settlement",
  gross_commission_usdt: 3.7,
  user_code: ROOT_CODE,
  parent_code: null as string | null,
  root_code: ROOT_CODE,
  status: "recorded",
  label: "Real receipt — 3.70 USDT BTCC affiliate commission recorded 2026-12-23. This is commission received by GEM, not a rebate paid to a user and not a promise of future earnings.",
};

export type ShareCodeRecord = {
  code?: unknown; parent_code?: unknown; root_code?: unknown;
  owner_label?: unknown; country?: unknown; status?: unknown;
};
export type ShareReceiptRecord = {
  receipt_id?: unknown; source?: unknown; gross_commission_usdt?: unknown;
  user_code?: unknown; parent_code?: unknown; root_code?: unknown; status?: unknown;
};
export type SharePack = {
  kind: "child-code" | "receipt";
  title: string; link: string; qrPlaceholder: string;
  card: string; telegram: string; whatsapp: string; x: string;
  verifyLine: string; noPromiseLine: string;
};

const clean = (v: unknown, max = 120) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
const SECRET_RE = /(seed phrase|private key|password|otp|mnemonic)/i;
const CODE_RE = /^[A-Z0-9][A-Z0-9-]{1,23}$/;

/** Approved = active in the ledger and chained to root 7PSOT6. */
export function isShareableCode(r: ShareCodeRecord): boolean {
  const code = clean(r.code, 24).toUpperCase();
  return clean(r.status, 20) === "active" && clean(r.root_code, 24).toUpperCase() === ROOT_CODE
    && CODE_RE.test(code) && code !== ROOT_CODE;
}
/** Approved = Leonard approved (or paid) and chained to root 7PSOT6. */
export function isShareableReceipt(r: ShareReceiptRecord): boolean {
  const status = clean(r.status, 20);
  return (status === "approved" || status === "paid")
    && clean(r.root_code, 24).toUpperCase() === ROOT_CODE
    && clean(r.receipt_id, 60).length > 0
    && Number.isFinite(Number(r.gross_commission_usdt));
}

export function deskCodeLink(code: string): string {
  return `${OFFICIAL_DESK_URL}?code=${encodeURIComponent(clean(code, 24).toUpperCase())}`;
}
export function qrPlaceholder(link: string): string {
  return `[QR placeholder — encode this official link only: ${link}]`;
}

function pack(kind: SharePack["kind"], title: string, link: string, body: string, xBody: string): SharePack {
  const full = `${title}\n${body}\n${NO_PROMISE_LINE}\n${VERIFY_LINE}\nOfficial link: ${link}`;
  const x = `${xBody} ${link}`.slice(0, 280);
  return { kind, title, link, qrPlaceholder: qrPlaceholder(link), card: full, telegram: full, whatsapp: full, x, verifyLine: VERIFY_LINE, noPromiseLine: NO_PROMISE_LINE };
}

/** Share pack for an approved (active, root-chained) child code. Null otherwise. */
export function buildChildSharePack(r: ShareCodeRecord): SharePack | null {
  if (!isShareableCode(r)) return null;
  const code = clean(r.code, 24).toUpperCase();
  const parent = clean(r.parent_code, 24).toUpperCase() || ROOT_CODE;
  const owner = clean(r.owner_label, 60);
  const country = clean(r.country, 60);
  if (SECRET_RE.test(owner) || SECRET_RE.test(country)) return null;
  const link = deskCodeLink(code);
  const who = owner ? ` Promoter: ${owner}${country ? ` (${country})` : ""}.` : "";
  const body = `GEM Crypto Desk — test and understand first. $10 test rule, Market Economy, trader scorecard, Guardian, receipt proof.${who} Code chain: Root ${ROOT_CODE} → ${parent} → ${code} → you. You keep custody of your own account and funds; GEM never holds user money. BTCC user link (root code): ${BTCC_USER_LINK}`;
  const xBody = `GEM Crypto Desk: test & understand first, $10 test, scorecard + Guardian + receipt proof. Root ${ROOT_CODE} → ${code}. No guaranteed profit. Admins never DM first.`;
  return pack("child-code", `GEM Crypto Desk — child code ${code}`, link, body, xBody);
}

/**
 * Share pack for an approved/paid receipt. Null otherwise, unless
 * `adminPreview` is set — then the card is watermarked NOT APPROVED and
 * must never be posted publicly. The real 3.70 USDT receipt is labelled
 * as commission received, never as a user rebate or earnings promise.
 */
export function buildReceiptSharePack(r: ShareReceiptRecord, opts: { adminPreview?: boolean } = {}): SharePack | null {
  const approved = isShareableReceipt(r);
  if (!approved && !opts.adminPreview) return null;
  const id = clean(r.receipt_id, 60);
  const amount = Number(r.gross_commission_usdt);
  if (!id || !Number.isFinite(amount) || clean(r.root_code, 24).toUpperCase() !== ROOT_CODE) return null;
  const source = clean(r.source, 120) || "Source record on file";
  if (SECRET_RE.test(source)) return null;
  const chain = [ROOT_CODE, clean(r.parent_code, 24).toUpperCase(), clean(r.user_code, 24).toUpperCase()].filter(Boolean).join(" → ");
  const amountText = `${amount.toFixed(2)} USDT`;
  const realNote = id === REAL_RECEIPT.receipt_id ? ` ${REAL_RECEIPT.label}` : "";
  const watermark = approved ? "" : "ADMIN PREVIEW — NOT APPROVED FOR PUBLIC SHARING. ";
  const link = `${OFFICIAL_DESK_URL}#receipts`;
  const body = `${watermark}Receipt ${id}: ${amountText} gross commission — ${source}. Code chain: ${chain}. Status: ${clean(r.status, 20)}.${realNote} Receipt rule: source record first, publish second. Losers and costs are shown beside wins; paper/virtual records are test money, never earnings.`;
  const xBody = `${watermark}GEM receipt ${id}: ${amountText} gross commission (${source}), chain ${chain}. Proof first, no guaranteed profit.`;
  return pack("receipt", `GEM Crypto Desk — receipt ${id}`, link, body, xBody);
}
