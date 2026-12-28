import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read=(p:string)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("public market homepage uses live public data panels and keeps order execution disabled",()=>{
 const css=read("src/app/desk/public-market.css");
 for(const s of [".gem-public-market","--market-bg:#0a0a0c","--market-panel:#17171b","--market-accent:#22e66e","@media(max-width:760px)",":focus-visible"]) assert.ok(css.includes(s),s);
 const desk=read("src/components/public-market-desk.tsx");
 assert.ok(desk.includes("<MarketOverview />"));
 assert.ok(desk.includes("<TraderDiscoveryPanel />"));
 assert.ok(desk.includes('href="/account"'));
 assert.ok(desk.includes("does not hold funds, place orders, or copy trades"));
 assert.ok(desk.includes("/desk/market-notes")&&desk.includes("/desk/live"));
 const route=read("src/app/desk/page.tsx");
 assert.ok(route.includes("PublicMarketDesk"));
 const admin=read("src/components/desk-admin.tsx");
 assert.ok(admin.includes("Admin Workspace"));
});
