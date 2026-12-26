import { insertDesk, listDesk, updateDesk } from "./desk-ledger-store.ts";
import { ROOT_CODE, type PromoterApplication } from "./desk-promoter-application.ts";

// Promoter applications live in gem_promoter_applications once Leonard
// approves applying its migration. Until then the queue falls back to
// process memory, clearly labelled "memory-fallback" — applications are
// review requests only, never payout records, so a restart losing the
// fallback queue loses no money record. Approved child codes always go
// to the real ledger table gem_promo_codes.
type GlobalQueue = { __gemPromoterQueue?: PromoterApplication[]; __gemPromoterHits?: Map<string, number[]> };
const g = globalThis as GlobalQueue;
export const memoryQueue = () => (g.__gemPromoterQueue ??= []);
export const rateHits = () => (g.__gemPromoterHits ??= new Map());

export async function submitApplication(value: { name: string; handle: string; country: string; channel: string; audienceSize: string; contact: string }): Promise<PromoterApplication> {
  const row = {
    name: value.name, handle: value.handle, country: value.country, channel: value.channel,
    audience_size: value.audienceSize, contact: value.contact, status: "pending",
    child_code: null, parent_code: ROOT_CODE, root_code: ROOT_CODE,
  };
  try {
    const inserted = await insertDesk("gem_promoter_applications", row);
    const first = Array.isArray(inserted) ? inserted[0] : inserted;
    return { ...row, id: String(first.id), created_at: String(first.created_at ?? new Date().toISOString()), reviewed_at: null, storage: "ledger" } as PromoterApplication;
  } catch {
    const app: PromoterApplication = {
      ...row, id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      status: "pending", created_at: new Date().toISOString(), reviewed_at: null, storage: "memory-fallback",
    };
    memoryQueue().unshift(app);
    return app;
  }
}

export async function listApplications(): Promise<{ applications: PromoterApplication[]; storage: "ledger" | "memory-fallback" }> {
  try {
    const rows = (await listDesk("gem_promoter_applications")) as any[];
    return { applications: rows.map((r) => ({ ...r, storage: "ledger" })), storage: "ledger" };
  } catch {
    return { applications: [...memoryQueue()], storage: "memory-fallback" };
  }
}

export async function reviewApplication(id: string, status: "approved" | "rejected", childCode: string | null): Promise<PromoterApplication | null> {
  const reviewed_at = new Date().toISOString();
  if (!id.startsWith("mem-")) {
    try {
      const updated = await updateDesk("gem_promoter_applications", id, { status, child_code: childCode, reviewed_at });
      const first = Array.isArray(updated) ? updated[0] : updated;
      return first ? { ...first, storage: "ledger" } : null;
    } catch { /* fall through to memory */ }
  }
  const app = memoryQueue().find((a) => a.id === id);
  if (!app) return null;
  app.status = status; app.child_code = childCode; app.reviewed_at = reviewed_at;
  return app;
}

export async function findApplication(id: string): Promise<PromoterApplication | null> {
  const { applications } = await listApplications();
  return applications.find((a) => a.id === id) ?? null;
}
