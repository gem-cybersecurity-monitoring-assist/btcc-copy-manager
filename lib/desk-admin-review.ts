// Admin bulk-review safeguards, promoter application detail, audit filter/CSV.
// Owner-only surfaces. Bulk review can never bypass single-review rules:
// pending only, explicit confirmation, small batch cap, per-item results.
import { PROMOTER_TERMS_DEFERRED, ROOT_CODE, type PromoterApplication } from "./desk-promoter-application.ts";

export const BULK_REVIEW_MAX = 10;
export const BULK_CONFIRM_PHRASE = "REVIEW";
export type BulkReviewInput = { ids?: unknown; action?: unknown; confirm?: unknown; dryRun?: unknown };
export type BulkReviewPlan =
  | { ok: true; ids: string[]; action: "approve" | "reject"; dryRun: boolean }
  | { ok: false; error: string };

export function planBulkReview(input: BulkReviewInput): BulkReviewPlan {
  const action = String(input.action ?? "");
  if (!["approve", "reject"].includes(action)) return { ok: false, error: "invalid_action" };
  if (!Array.isArray(input.ids)) return { ok: false, error: "ids_required" };
  const ids = [...new Set(input.ids.map((v) => String(v ?? "").trim()).filter(Boolean))];
  if (!ids.length) return { ok: false, error: "ids_required" };
  if (ids.length > BULK_REVIEW_MAX) return { ok: false, error: "bulk_limit_exceeded" };
  if (input.confirm !== BULK_CONFIRM_PHRASE) return { ok: false, error: "confirm_required" };
  return { ok: true, ids, action: action as "approve" | "reject", dryRun: input.dryRun === true };
}

/** Preflight against current queue state; reviewed/missing items are skipped, never re-reviewed. */
export function bulkPreflight(apps: PromoterApplication[], ids: string[]) {
  const byId = new Map(apps.map((a) => [a.id, a]));
  return ids.map((id) => {
    const app = byId.get(id);
    if (!app) return { id, eligible: false, reason: "application_not_found" };
    if (app.status !== "pending") return { id, eligible: false, reason: "already_reviewed", status: app.status };
    return { id, eligible: true, reason: "pending", handle: app.handle };
  });
}

export function applicationDetail(app: PromoterApplication) {
  return {
    ...app,
    detail: {
      rootCode: ROOT_CODE,
      parentCode: app.parent_code || ROOT_CODE,
      proposedChildCode: app.child_code,
      terms: PROMOTER_TERMS_DEFERRED,
      checklist: [
        { label: "Handle format valid", done: /^[A-Za-z0-9_.-]{2,60}$/.test(app.handle) },
        { label: "Country recorded", done: app.country.trim().length >= 2 },
        { label: "Channel recorded", done: app.channel.trim().length >= 2 },
        { label: "Audience band recorded", done: app.audience_size.trim().length >= 2 },
        { label: "Contact recorded (owner only)", done: app.contact.trim().length >= 3 },
        { label: "Still pending owner review", done: app.status === "pending" },
      ],
      safeguards: [
        "Approval records a child code only — no payout, rebate percentage or float is created.",
        "Contact details stay owner-only; never share them in promoter packs.",
        "Already-reviewed applications cannot be reviewed again, including in bulk.",
      ],
    },
  };
}

export type AuditRow = Record<string, unknown>;
export function filterAudit(rows: AuditRow[], filter: { action?: string; entityTable?: string; query?: string; limit?: number } = {}): AuditRow[] {
  const action = (filter.action ?? "").trim().toLowerCase();
  const entity = (filter.entityTable ?? "").trim().toLowerCase();
  const q = (filter.query ?? "").trim().toLowerCase();
  const limit = Math.min(Math.max(filter.limit ?? 100, 1), 500);
  return rows.filter((r) =>
    (!action || String(r.action ?? "").toLowerCase() === action) &&
    (!entity || String(r.entity_table ?? "").toLowerCase() === entity) &&
    (!q || JSON.stringify(r).toLowerCase().includes(q)),
  ).slice(0, limit);
}

const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // spreadsheet formula-injection guard
  return `"${s.replace(/"/g, '""')}"`;
};
export const AUDIT_CSV_COLUMNS = ["created_at", "action", "entity_table", "entity_id", "actor_label", "detail"] as const;
export function auditToCsv(rows: AuditRow[]): string {
  const lines = [AUDIT_CSV_COLUMNS.join(",")];
  for (const r of rows) lines.push(AUDIT_CSV_COLUMNS.map((c) => csvCell(r[c])).join(","));
  return lines.join("\r\n") + "\r\n";
}
export function auditActions(rows: AuditRow[]): string[] {
  return [...new Set(rows.map((r) => String(r.action ?? "")).filter(Boolean))].sort();
}
