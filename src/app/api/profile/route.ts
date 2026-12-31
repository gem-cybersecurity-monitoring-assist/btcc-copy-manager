import { NextRequest } from "next/server";
import { cloudService, guardMutation, notConfigured, readJson, sessionCookiesFrom, toResponse } from "../../../../lib/cloud-auth.ts";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const service = cloudService(); if (!service) return notConfigured();
  return toResponse(await service.getProfile(sessionCookiesFrom(request)));
}
export async function PUT(request: NextRequest) {
  const blocked = guardMutation(request, "workspace"); if (blocked) return blocked;
  const service = cloudService(); if (!service) return notConfigured();
  return toResponse(await service.putProfile(sessionCookiesFrom(request), await readJson(request)));
}

// PATCH is the canonical partial update (omitted = unchanged, explicit
// null clears); PUT is full-replace. P0 rehearsal 2026-12-30.
export async function PATCH(request: NextRequest) {
  const blocked = guardMutation(request, "workspace"); if (blocked) return blocked;
  const service = cloudService(); if (!service) return notConfigured();
  return toResponse(await service.patchProfile(sessionCookiesFrom(request), await readJson(request)));
}
