// GEM backend domain (Google Sites version is public entry; this is server
// function layer only). Non-custodial: customer money stays in own venue.
// Gates closed by default; no launch/deposit/auto-copy/mainnet here.
export const GATES = ["public-launch","public-auto-copy","signal-mainnet","deposit-float","promoter-payout","pricing"] as const;
export type Gate = typeof GATES[number];
export const gateState = (open: Partial<Record<Gate,boolean>> = {}) =>
  Object.fromEntries(GATES.map(g=>[g, open[g]===true])) as Record<Gate,boolean>;

export type Holding={symbol:string;quantity:number;avgCost:number|null;price:number|null;venue:string;observedAt:string|null};
export function portfolioSummary(holdings:Holding[]){
  let value=0,cost=0,unknown=holdings.length?0:1;
  const rows=holdings.map(h=>{
    const bad=!Number.isFinite(h.quantity)||h.quantity<0||(h.price!=null&&(!Number.isFinite(h.price)||h.price<0))||(h.avgCost!=null&&(!Number.isFinite(h.avgCost)||h.avgCost<0));
    const v=bad||h.price==null?null:h.quantity*h.price;
    const c=bad||h.avgCost==null?null:h.quantity*h.avgCost;
    if(v==null||c==null)unknown++; else {value+=v;cost+=c;}
    return {...h,value:v,cost:c,unrealised:v!=null&&c!=null?v-c:null,
      freshness:h.observedAt&&Number.isFinite(Date.parse(h.observedAt))?Math.max(0,(Date.now()-Date.parse(h.observedAt))/1000):null};
  });
  return {rows,totalValue:unknown?null:value,totalCost:unknown?null:cost,
    unrealised:unknown?null:value-cost,unknownCount:unknown,custody:false,
    note:unknown?"Totals withheld: unknown price/cost, never invented":"Own venue accounts; GEM holds no funds"};
}
export type OrderState="intent"|"prepared"|"submitted"|"unknown"|"filled"|"partial"|"cancelled"|"rejected";
const NEXT:Record<OrderState,OrderState[]>={intent:["prepared","cancelled"],prepared:["submitted","unknown","cancelled"],
 submitted:["filled","partial","unknown","cancelled","rejected"],unknown:["filled","partial","cancelled","rejected"],
 partial:["filled","unknown","cancelled"],filled:[],cancelled:[],rejected:[]};
export const canTransition=(a:OrderState,b:OrderState)=>NEXT[a].includes(b);
export const orderRule={firstCopyUsd:10,scaleAfterClosed:20,scaleRequiresNetPositiveAfterCosts:true,
 timeout:"query venue by client order id, never blind retry",idempotencyRequired:true};

export type Activity={id:string;kind:string;amount:number|null;currency:string;at:string;source:string};
export const activityLedger=(items:Activity[])=>({items:[...items].sort((a,b)=>b.at.localeCompare(a.at)),
 appendOnly:true,paperIsEarnings:false});

export type GuardianInput={drawdownPct:number|null;leverage:number|null;followerPnl:number|null;profitSharePct:number|null;historyDays:number|null};
const validNum=(v:number|null,min:number,max=Infinity)=>v!=null&&Number.isFinite(v)&&v>=min&&v<=max;
export function guardian(i:GuardianInput){
  const reject:string[]=[],watch:string[]=[];
  if(!validNum(i.drawdownPct,0,100))watch.push("drawdownPct unknown/invalid");
  if(!validNum(i.leverage,0.0001))watch.push("leverage unknown/invalid");
  if(!validNum(i.followerPnl,-Infinity))watch.push("followerPnl unknown/invalid");
  if(!validNum(i.profitSharePct,0,100))watch.push("profitSharePct unknown/invalid");
  if(!validNum(i.historyDays,0))watch.push("historyDays unknown/invalid");
  if(i.drawdownPct!=null&&i.drawdownPct>20)reject.push("drawdown >20%");
  if(i.leverage!=null&&i.leverage>10)reject.push("leverage >10x");
  if(i.followerPnl!=null&&i.followerPnl<=0)reject.push("follower PnL ≤0");
  if(i.profitSharePct!=null&&i.profitSharePct>30)reject.push("profit-share >30%");
  if(i.historyDays!=null&&i.historyDays<90)watch.push("history <90 days");
  return {verdict:reject.length?"REJECT":watch.length?"WATCH":"PASS",reject,watch,
    recommend:reject.length===0&&watch.length===0,copyLocked:true,
    plain:"$10 first copy only; scale after 20 closed net-positive after fees/funding/profit-share + review"};
}
export const scaleEligibility=(s:{closedTrades:number;netAfterCosts:number;reviewApproved:boolean})=>
  ({eligible:Number.isFinite(s.closedTrades)&&s.closedTrades>=20&&Number.isFinite(s.netAfterCosts)&&s.netAfterCosts>0&&s.reviewApproved===true,
    firstCopyUsd:10,rule:"scale only after 20 closed net-positive after fees/funding/profit-share + review"});
export const CONNECTIONS=["BTCC","Bitget","MT5","Coinbase Wallet","Invo","Phantom","Farcaster","eToro"].map(venue=>({
 venue,mode:"read-only-first",withdrawPermission:false,transferPermission:false,custody:false,
 status:"not-connected-until-user-verifies"}));
export const securityPosture=(s:{emailVerified:boolean;mfa:boolean;suspended:boolean})=>({
 ...s,ownerAdmin:"server-enforced+MFA aal2+audit",secretsInEmbed:false,tokensInQuery:false,
 kyc:"partner handoff only; GEM stores status/reference, no ID images/SSN/DOB"});
export const adminOverview=(gates=gateState())=>({gates,allClosed:Object.values(gates).every(v=>!v),
 queues:["verification","guardian-review","connections","support"],auditRequired:true,
 launchApproved:false,depositApproved:false,autoCopyApproved:false,mainnetApproved:false});
export const liveTradeReadiness=()=>({mode:"paper/testnet",mainnetApproved:false,
 newMarketPlatform:"awaiting Leonard platform to configure final version",
 signalBot:"engine inside Desk, watch/wait/no-trade until approved"});
