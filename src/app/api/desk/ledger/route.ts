import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { insertDesk, listDesk, updateDesk, type DeskTable } from "../../../../../lib/desk-ledger-store.ts";
export const runtime = "nodejs";
const TABLES: Record<string, DeskTable> = { codes: "gem_promo_codes", receipts: "gem_rebate_receipts", notes: "gem_market_economy_notes" };
const FIELDS: Record<DeskTable, string[]> = {
  gem_promo_codes: ["code","parent_code","root_code","owner_label","country","status"],
  gem_rebate_receipts: ["receipt_id","user_code","parent_code","root_code","source","gross_commission_usdt","user_rebate_usdt","parent_override_usdt","root_override_usdt","status","payout_ref"],
  gem_market_economy_notes: ["note_date","country","economy","liquidity","liquidation_risk","chart_insight","decision","evidence_url","status"],
};
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try { const [codes, receipts, notes] = await Promise.all([listDesk(TABLES.codes), listDesk(TABLES.receipts), listDesk(TABLES.notes)]); return ok({ codes, receipts, notes }); }
    catch (e) { return ok({ error: String(e) }, 503); }
  });
}
export async function POST(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const input = await request.json(); const table = TABLES[String(input?.kind ?? "")];
      if (!table || typeof input?.row !== "object" || !input.row) return ok({ error: "invalid_kind_or_row" }, 400);
      const row: Record<string, unknown> = {};
      for (const f of FIELDS[table]) if (input.row[f] !== undefined) row[f] = input.row[f];
      if (!Object.keys(row).length) return ok({ error: "empty_row" }, 400);
      return ok({ inserted: await insertDesk(table, row) }, 201);
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
export async function PATCH(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const input = await request.json(); const table = TABLES[String(input?.kind ?? "")];
      const status = String(input?.status ?? ""); const id = String(input?.id ?? "");
      const allowed: Record<string,string[]> = { gem_rebate_receipts:["approved","paid","rejected","clawback"], gem_market_economy_notes:["approved","published"], gem_promo_codes:["active","paused","blocked"] };
      if (!table || !id || !allowed[table]?.includes(status)) return ok({ error: "invalid_update" }, 400);
      const row: Record<string,unknown> = { status };
      if (status === "approved") row.approved_at = new Date().toISOString();
      if (status === "paid") row.paid_at = new Date().toISOString();
      return ok({ updated: await updateDesk(table, id, row) });
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
