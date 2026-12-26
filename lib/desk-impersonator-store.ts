import { insertDesk, listDesk, updateDesk } from "./desk-ledger-store.ts";
import type { ImpersonatorReport, ReportStatus } from "./desk-impersonator-report.ts";

// Reports live in gem_impersonator_reports once Leonard approves applying
// its migration (prepared only in this batch). Until then the queue falls
// back to process memory, clearly labelled "memory-fallback".
type GlobalQueue = { __gemReportQueue?: ImpersonatorReport[]; __gemReportHits?: Map<string, number[]> };
const g = globalThis as GlobalQueue;
export const reportMemoryQueue = () => (g.__gemReportQueue ??= []);
export const reportRateHits = () => (g.__gemReportHits ??= new Map());

export async function submitReport(value: { platform: string; handle: string; profileUrl: string; description: string; contact: string }): Promise<ImpersonatorReport> {
  const row = { platform: value.platform, handle: value.handle, profile_url: value.profileUrl, description: value.description, contact: value.contact, status: "new" as ReportStatus };
  try {
    const inserted = await insertDesk("gem_impersonator_reports", row);
    const first = Array.isArray(inserted) ? inserted[0] : inserted;
    return { ...row, id: String(first.id), created_at: String(first.created_at ?? new Date().toISOString()), reviewed_at: null, storage: "ledger" };
  } catch {
    const report: ImpersonatorReport = { ...row, id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, created_at: new Date().toISOString(), reviewed_at: null, storage: "memory-fallback" };
    reportMemoryQueue().unshift(report);
    return report;
  }
}
export async function listReports(): Promise<{ reports: ImpersonatorReport[]; storage: "ledger" | "memory-fallback" }> {
  try {
    const rows = (await listDesk("gem_impersonator_reports")) as any[];
    return { reports: rows.map((r) => ({ ...r, storage: "ledger" })), storage: "ledger" };
  } catch {
    return { reports: [...reportMemoryQueue()], storage: "memory-fallback" };
  }
}
export async function reviewReport(id: string, status: ReportStatus): Promise<ImpersonatorReport | null> {
  const reviewed_at = new Date().toISOString();
  if (!id.startsWith("mem-")) {
    try {
      const updated = await updateDesk("gem_impersonator_reports", id, { status, reviewed_at });
      const first = Array.isArray(updated) ? updated[0] : updated;
      return first ? { ...first, storage: "ledger" } : null;
    } catch { /* fall through to memory */ }
  }
  const report = reportMemoryQueue().find((r) => r.id === id);
  if (!report) return null;
  report.status = status; report.reviewed_at = reviewed_at;
  return report;
}
