import { NextRequest } from "next/server";
import { cloudService, notConfigured, sessionCookiesFrom, toResponse } from "../../../../../lib/cloud-auth.ts";
import { portfolioSummary, orderRule, activityLedger, guardian, CONNECTIONS, securityPosture } from "../../../../../lib/gem-backend.ts";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const s=cloudService(); if(!s) return notConfigured();
 const st=await s.accountStatus(sessionCookiesFrom(request),process.env.COPY_CENTER_OWNER_USER_ID);
 if(st.status!==200) return toResponse(st);
 if(st.body.state!=="active"&&st.body.state!=="owner")
   return toResponse({status:403,body:{error:"Complete verification and profile to access this section.",code:"account_not_active",state:st.body.state,nextRoute:st.body.nextRoute},cookies:st.cookies});
 return toResponse({status:200,body:{section:"security",data:securityPosture({emailVerified:Boolean(st.body.emailVerified),mfa:Boolean(st.body.mfa),suspended:(st.body.state as string)==="suspended"})},cookies:st.cookies});
}
