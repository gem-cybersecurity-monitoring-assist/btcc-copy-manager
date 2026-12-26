import { readServiceStoreConfig } from "./connection-store.ts";
export type DeskTable = "gem_promo_codes" | "gem_rebate_receipts" | "gem_market_economy_notes" | "gem_desk_audit_log" | "gem_trader_profiles" | "gem_promoter_applications" | "gem_impersonator_reports";
async function call(path: string, init: RequestInit = {}) {
  const { config, missing } = readServiceStoreConfig(process.env);
  if (!config) throw new Error("not_configured:" + missing.join(","));
  const headers: Record<string,string> = { apikey: config.serviceKey, "Content-Type": "application/json", Prefer: "return=representation" };
  if (config.serviceKey.startsWith("eyJ")) headers.Authorization = "Bearer " + config.serviceKey;
  const r = await fetch(config.url + path, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
  const text = await r.text(); const data = text ? JSON.parse(text) : null;
  if (!r.ok) throw new Error("store_failed:" + r.status);
  return data;
}
export const listDesk = (table: DeskTable) => call(`/rest/v1/${table}?select=*&order=created_at.desc&limit=100`);
export const insertDesk = (table: DeskTable, row: Record<string, unknown>) => call(`/rest/v1/${table}`, { method: "POST", body: JSON.stringify(row) });
export const updateDesk = (table: DeskTable, id: string, row: Record<string, unknown>) => call(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(row) });

// Audit log is best-effort until Leonard approves applying its migration live:
// a missing table must never block the underlying admin action.
export async function insertAudit(action: string, entityTable: string, entityId: string | null, detail: Record<string, unknown> = {}): Promise<boolean> {
  try { await insertDesk("gem_desk_audit_log", { action, entity_table: entityTable, entity_id: entityId, actor_label: "owner", detail }); return true; }
  catch { return false; }
}
export async function listAudit(): Promise<{ audit: unknown[]; auditAvailable: boolean }> {
  try { return { audit: await listDesk("gem_desk_audit_log"), auditAvailable: true }; }
  catch { return { audit: [], auditAvailable: false }; }
}

export async function listTraders(): Promise<{ traders: unknown[]; tradersAvailable: boolean }> {
  try { return { traders: await listDesk("gem_trader_profiles"), tradersAvailable: true }; }
  catch { return { traders: [], tradersAvailable: false }; }
}
