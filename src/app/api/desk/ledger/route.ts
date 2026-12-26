import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { insertAudit, insertDesk, listAudit, listDesk, listTraders, updateDesk, type DeskTable } from "../../../../../lib/desk-ledger-store.ts";
export const runtime = "nodejs";
const TABLES: Record<string, DeskTable> = { codes: "gem_promo_codes", receipts: "gem_rebate_receipts", notes: "gem_market_economy_notes", traders: "gem_trader_profiles" };
const CREATE_ACTION: Record<string,string> = { gem_promo_codes: "child_code_created", gem_rebate_receipts: "receipt_created", gem_market_economy_notes: "note_created" };
const STATUS_ACTION: Record<string,Record<string,string>> = { gem_rebate_receipts: { approved: "receipt_approved", paid: "receipt_paid", rejected: "receipt_rejected", clawback: "receipt_clawback" }, gem_market_economy_notes: { approved: "note_approved", published: "note_published" }, gem_promo_codes: { active: "code_status_changed", paused: "code_status_changed", blocked: "code_status_changed" } };
const FIELDS: Record<DeskTable, string[]> = {
  gem_promo_codes: ["code","parent_code","root_code","owner_label","country","status"],
  gem_rebate_receipts: ["receipt_id","user_code","parent_code","root_code","source","gross_commission_usdt","user_rebate_usdt","parent_override_usdt","root_override_usdt","status","payout_ref"],
  gem_market_economy_notes: ["note_date","country","economy","liquidity","liquidation_risk","chart_insight","decision","evidence_url","status"],
  gem_desk_audit_log: [],
  gem_promoter_applications: [],
  gem_impersonator_reports: [],
  gem_trader_profiles: ["venue","name","drawdown_pct","leverage_max","follower_pnl_usdt","profit_share_pct","history_days","pairs","note","checked_at","verdict","status"],
};
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try { const [codes, receipts, notes, auditResult, traderResult] = await Promise.all([listDesk(TABLES.codes), listDesk(TABLES.receipts), listDesk(TABLES.notes), listAudit(), listTraders()]); return ok({ codes, receipts, notes, audit: auditResult.audit, auditAvailable: auditResult.auditAvailable, traders: traderResult.traders, tradersAvailable: traderResult.tradersAvailable }); }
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
      let inserted; try { inserted = await insertDesk(table, row); } catch (e) { if (table === 'gem_trader_profiles') return ok({ error: 'trader_table_not_applied', detail: 'Trader store unavailable. Keep local draft.' }, 503); throw e; } const first = Array.isArray(inserted) ? inserted[0] : inserted; const auditLogged = CREATE_ACTION[table] ? await insertAudit(CREATE_ACTION[table], table, first?.id ? String(first.id) : null, { code: row.code ?? null, parent_code: row.parent_code ?? null, receipt_id: row.receipt_id ?? null, status: row.status ?? null }) : false; return ok({ inserted, auditLogged }, 201);
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
export async function PATCH(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const input = await request.json(); const table = TABLES[String(input?.kind ?? "")];
      const status = String(input?.status ?? ""); const id = String(input?.id ?? "");
      const allowed: Record<string,string[]> = { gem_rebate_receipts:["approved","paid","rejected","clawback"], gem_market_economy_notes:["review","approved","published"], gem_promo_codes:["active","paused","blocked"] };
      if (!table || !id || !allowed[table]?.includes(status)) return ok({ error: "invalid_update" }, 400);
      const row: Record<string,unknown> = { status };
      if (status === "approved") row.approved_at = new Date().toISOString();
      if (status === "paid") row.paid_at = new Date().toISOString();
      const updated = await updateDesk(table, id, row); const auditAction = STATUS_ACTION[table]?.[status]; const auditLogged = auditAction ? await insertAudit(auditAction, table, id, { status }) : false; return ok({ updated, auditLogged });
    } catch (e) { return ok({ error: String(e) }, 503); }
  }, { mutation: true });
}
