import { NextRequest } from "next/server";
import { cloudService, notConfigured, sessionCookiesFrom, toResponse } from "../../../../../lib/cloud-auth.ts";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Protected verification status for the signed-in account only. Resend stays
// on /api/auth/resend (anti-enumeration); this never reveals other accounts.
export async function GET(request: NextRequest) {
  const service = cloudService(); if (!service) return notConfigured();
  const status = await service.accountStatus(sessionCookiesFrom(request), process.env.COPY_CENTER_OWNER_USER_ID);
  if (status.status !== 200) return toResponse(status);
  return toResponse({
    status: 200,
    body: {
      ok: true,
      emailVerified: status.body.emailVerified,
      state: status.body.state,
      nextRoute: status.body.nextRoute,
      resendPath: "/api/auth/resend",
    },
    cookies: status.cookies,
  });
}
