import { NextRequest } from "next/server";
import { withSentinelOwner } from "../../../../lib/sentinel-owner.ts";
import { listAudit, listDesk, listTraders } from "../../../../../lib/desk-ledger-store.ts";
import { listApplications } from "../../../../../lib/desk-promoter-store.ts";
import { summarizeAdminOps } from "../../../../../lib/desk-admin-ops.ts";
export const runtime = "nodejs";
const ok = (body: unknown, status = 200) => ({ status, body: body as Record<string, unknown> });
// Owner-only ops summary: counts, receipt id/status evidence, recent audit,
// health flags. No payout, launch or public data.
export async function GET(request: NextRequest) {
  return withSentinelOwner(request, async () => {
    try {
      const [codes, receipts, notes, auditResult, traderResult, appResult] = await Promise.all([
        listDesk("gem_promo_codes"), listDesk("gem_rebate_receipts"), listDesk("gem_market_economy_notes"),
        listAudit(), listTraders(), listApplications(),
      ]);
      return ok(summarizeAdminOps({
        codes, receipts, notes, applications: appResult.applications as any[],
        applicationsStorage: appResult.storage, audit: auditResult.audit as any[],
        auditAvailable: auditResult.auditAvailable, tradersAvailable: traderResult.tradersAvailable,
      }));
    } catch (e) { return ok({ error: String(e) }, 503); }
  });
}
