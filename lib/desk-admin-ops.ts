// Owner-only Admin Ops summary: counts and health flags only.
// No contact details, payout refs or private account data leave here.
type Row = Record<string, unknown>;
const byStatus = (rows: Row[]) => {
  const out: Record<string, number> = {};
  for (const r of rows) { const k = String(r.status ?? "unknown").trim() || "unknown"; out[k] = (out[k] ?? 0) + 1; }
  return out;
};
export function summarizeAdminOps(input: {
  codes?: Row[]; receipts?: Row[]; notes?: Row[]; applications?: Row[];
  applicationsStorage?: string; audit?: Row[]; auditAvailable?: boolean;
  tradersAvailable?: boolean;
}) {
  const codes = input.codes ?? [], receipts = input.receipts ?? [], notes = input.notes ?? [];
  const applications = input.applications ?? [], audit = input.audit ?? [];
  const childCodes = codes.filter((c) => String(c.code ?? "").toUpperCase() !== "7PSOT6");
  return {
    ok: true,
    root: "7PSOT6",
    custody: false,
    publicAutoCopy: false,
    publicLaunch: false,
    payoutEnabled: false,
    applications: { total: applications.length, pending: applications.filter((a) => a.status === "pending").length, byStatus: byStatus(applications), storage: input.applicationsStorage ?? "unknown" },
    codes: { total: codes.length, childCodes: childCodes.length, byStatus: byStatus(codes) },
    receipts: {
      total: receipts.length, byStatus: byStatus(receipts),
      records: receipts.map((r) => ({ receipt_id: String(r.receipt_id ?? ""), status: String(r.status ?? "unknown"), gross_commission_usdt: r.gross_commission_usdt ?? null, user_rebate_usdt: r.user_rebate_usdt ?? null, root_code: String(r.root_code ?? "") })),
    },
    notes: { total: notes.length, byStatus: byStatus(notes) },
    audit: {
      available: input.auditAvailable !== false, total: audit.length,
      recent: audit.slice(0, 10).map((a) => ({ created_at: String(a.created_at ?? ""), action: String(a.action ?? ""), entity_table: String(a.entity_table ?? ""), entity_id: a.entity_id ? String(a.entity_id) : null })),
    },
    health: {
      ledger: "owner-only", auditAvailable: input.auditAvailable !== false,
      tradersAvailable: input.tradersAvailable !== false,
      applicationsStorage: input.applicationsStorage ?? "unknown",
      custody: false, publicAutoCopy: false,
    },
    checkedAt: new Date().toISOString(),
  };
}
