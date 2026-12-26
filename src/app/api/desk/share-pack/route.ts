import { listDesk } from "../../../../../lib/desk-ledger-store.ts";
import { buildChildSharePack, buildReceiptSharePack, type ShareCodeRecord, type ShareReceiptRecord } from "../../../../../lib/desk-share-pack.ts";
export const runtime = "nodejs";
// Public read: share packs ONLY for ledger-approved records — active child
// codes under root 7PSOT6 (?code=GEM-...) and approved/paid receipts
// (?receipt=ID). Pending/paused/blocked/recorded/rejected records return
// no pack. Only public-safe fields leave the ledger; no contact details,
// no payout refs, no private account data.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") || "").trim().toUpperCase();
  const receipt = (url.searchParams.get("receipt") || "").trim();
  if (!code && !receipt) return Response.json({ pack: null, error: "code_or_receipt_required" }, { status: 400 });
  try {
    if (code) {
      const codes = (await listDesk("gem_promo_codes")) as ShareCodeRecord[];
      const row = codes.find((c) => String(c.code ?? "").toUpperCase() === code);
      const pack = row ? buildChildSharePack(row) : null;
      if (!pack) return Response.json({ pack: null, error: "code_not_approved" }, { status: 404 });
      return Response.json({ pack });
    }
    const receipts = (await listDesk("gem_rebate_receipts")) as ShareReceiptRecord[];
    const row = receipts.find((r) => String(r.receipt_id ?? "") === receipt);
    const pack = row ? buildReceiptSharePack(row) : null;
    if (!pack) return Response.json({ pack: null, error: "receipt_not_approved" }, { status: 404 });
    return Response.json({ pack });
  } catch {
    return Response.json({ pack: null, error: "share_pack_unavailable" }, { status: 503 });
  }
}
