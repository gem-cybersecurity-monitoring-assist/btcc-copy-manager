import { NextResponse } from "next/server";
import { accountEntryCapability } from "../../../../../lib/gem-v7-account";

export const dynamic = "force-dynamic";

// Capability probe only. No credentials, no user data, no session.
// Disabled by default; see lib/gem-v7-account.ts fail-closed rules.
export async function GET() {
  const cap = accountEntryCapability(process.env);
  return NextResponse.json(cap, {
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
