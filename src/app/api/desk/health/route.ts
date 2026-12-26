export const runtime = "nodejs";
export async function GET() {
  return Response.json({ ok: true, service: "GEM Crypto Desk", root: "7PSOT6", custody: false, publicAutoCopy: false, ledger: "owner-only", checkedAt: new Date().toISOString() });
}
