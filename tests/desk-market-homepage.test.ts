import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read=(p:string)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("market homepage meets uploaded file style, admin workspace separate",()=>{
 const css=read("src/app/desk/desk.css");
 for(const s of [".desk.market-home","#0a0a0c","#17171b","#22e66e","#ff3b46","max-width:560px","border-radius:26px","system-ui"]) assert.ok(css.includes(s),s);
 const desk=read("src/components/gem-crypto-desk.tsx");
 assert.ok(desk.includes('className="desk market-home"'));
 assert.ok(!desk.includes('href="/desk/admin"'),"admin not exposed on market homepage");
 assert.ok(desk.indexOf('id="identity"')<desk.indexOf('id="live-showcase"'));
 assert.ok(desk.indexOf('id="live-showcase"')<desk.indexOf('id="final-architecture"'));
 assert.ok(desk.includes("Nigeria")&&desk.includes("USA")&&desk.includes("FUNDING_ROUTE"));
 const admin=read("src/components/desk-admin.tsx");
 assert.ok(admin.includes("Admin Workspace"));
 assert.ok(admin.includes("not the market homepage"));
});
