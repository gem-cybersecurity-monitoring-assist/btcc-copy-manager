import { healthMetrics, recordHealth } from "../../../../../lib/desk-ops-local.ts";
export const runtime = "nodejs";
export async function GET(request: Request) {
  const started = Date.now();
  const body = { ok: true, service: "GEM Crypto Desk", root: "7PSOT6", custody: false, publicAutoCopy: false, ledger: "owner-only", checkedAt: new Date().toISOString() };
  recordHealth(true, Date.now() - started, body.checkedAt);
  const url = new URL(request.url);
  // Local-process metrics only (counts/latency, resets on restart).
  if (url.searchParams.get("metrics") === "1") return Response.json({ ...body, metrics: healthMetrics() });
  return Response.json(body);
}
