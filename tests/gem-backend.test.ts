import assert from "node:assert/strict"; import test from "node:test";
import {guardian,portfolioSummary,canTransition,adminOverview,CONNECTIONS,gateState} from "../lib/gem-backend.ts";
test("guardian canonical gates",()=>{
 assert.equal(guardian({drawdownPct:21,leverage:1,followerPnl:1,profitSharePct:1,historyDays:100}).verdict,"REJECT");
 assert.equal(guardian({drawdownPct:null,leverage:1,followerPnl:1,profitSharePct:1,historyDays:100}).verdict,"WATCH");
 assert.equal(guardian({drawdownPct:10,leverage:2,followerPnl:5,profitSharePct:10,historyDays:100}).verdict,"PASS");
});
test("portfolio unknown withheld, no custody",()=>{
 const p=portfolioSummary([{symbol:"BTC",quantity:1,avgCost:100,price:null,venue:"BTCC",observedAt:null}]);
 assert.equal(p.totalValue,null); assert.equal(p.custody,false);
});
test("orders unknown never blind retry path",()=>{assert.equal(canTransition("submitted","unknown"),true);assert.equal(canTransition("filled","submitted"),false);});
test("admin gates closed, connections no withdraw",()=>{
 assert.equal(adminOverview().allClosed,true); assert.equal(Object.values(gateState()).some(Boolean),false);
 assert.ok(CONNECTIONS.every(c=>!c.withdrawPermission&&!c.custody));
});
