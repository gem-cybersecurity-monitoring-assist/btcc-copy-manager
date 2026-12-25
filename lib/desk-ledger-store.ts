import { readServiceStoreConfig } from "./connection-store.ts";
export type DeskTable = "gem_promo_codes" | "gem_rebate_receipts" | "gem_market_economy_notes";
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
