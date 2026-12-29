import { NextRequest } from "next/server";
import { cloudService, notConfigured, sessionCookiesFrom, toResponse } from "../../../../../lib/cloud-auth.ts";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Protected: 401 anonymous, authoritative state + resume route when signed in.
export async function GET(request: NextRequest) {
  const service = cloudService(); if (!service) return notConfigured();
  return toResponse(await service.accountStatus(sessionCookiesFrom(request), process.env.COPY_CENTER_OWNER_USER_ID));
}
