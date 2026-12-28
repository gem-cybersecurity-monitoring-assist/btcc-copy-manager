import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FINAL_ARCHITECTURE, FINAL_BOUNDARY } from "../lib/desk-final-architecture.ts";
const read=(p:string)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("final architecture rooms and boundaries",()=>{
 assert.equal(FINAL_ARCHITECTURE.length,8);
 const all=JSON.stringify(FINAL_ARCHITECTURE)+FINAL_BOUNDARY;
 for(const s of ["Front room","Engine room","Control room","without admin consent","no manual customer flow","Paper/testnet","Root 7PSOT6","No custody","No public auto-copy"]) assert.ok(all.includes(s),s);
});
test("final shell lands Desk, PWA mounted, architecture rendered after live",()=>{
 assert.ok(read("src/app/page.tsx").includes('redirect("/desk")'));
 assert.ok(read("src/app/layout.tsx").includes("<PwaRegister />"));
 const desk=read("src/components/gem-crypto-desk.tsx");
 assert.match(desk, /href="#identity"/);
 assert.ok(desk.indexOf('id="live-showcase"')<desk.indexOf('id="identity"'));
 assert.ok(desk.indexOf('id="live-showcase"')<desk.indexOf('id="final-architecture"'));
 assert.ok(read("src/app/layout.tsx").includes("GEM Crypto Desk"));
});
