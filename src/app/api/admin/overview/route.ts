import { NextRequest, NextResponse } from "next/server";
import { withOwnerRequest } from "../../../../lib/owner-request.ts";
import { adminOverview, liveTradeReadiness } from "../../../../../lib/gem-backend.ts";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 return withOwnerRequest(request, async()=>NextResponse.json({admin:adminOverview(),live:liveTradeReadiness()}));
}
