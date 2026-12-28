import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const desk=readFileSync("src/app/desk/page.tsx","utf8");
const comp=readFileSync("src/components/front-live-versions.tsx","utf8");
const css=readFileSync("src/app/desk/market.css","utf8");
test("front video longer versions inside existing live section, real feed only",()=>{
  assert.ok(desk.includes("<FrontLiveVersions><LivePredict"));
  for(const m of ["Long flow · 90 seconds","Full window · 15 minutes","Split view · BTC + SOL","market preview; the account opens the full app","Real feed only"])assert.ok(comp.includes(m),m);
  for(const bad of ["Simulated","illustrative","Apex Momentum"])assert.ok(!comp.includes(bad),bad);
  assert.ok(css.includes(".gm-front-video-window canvas"));
  // structure preserved around it
  const order=["Explore live","<MarketStrip","gm-live-stream","identity-badge","id=\"investors-square\"","id=\"start-investing\""];;
  let last=-1; for(const m of order){const i=desk.indexOf(m);assert.ok(i>last,m);last=i;}
});
test("no visible demo label on homepage flow; public account goes to profile build",()=>{
  const ws=readFileSync("src/components/copy-center-workspace.tsx","utf8");
  assert.ok(ws.includes('window.location.replace("/desk/profile/build")'));
  assert.ok(!ws.includes("does not have owner workspace access"));
  for(const f of ["src/app/desk/page.tsx","src/app/desk/profile/build/page.tsx","lib/gem-home-flow.ts"])assert.ok(!readFileSync(f,"utf8").includes("Demo Account"),f);
});
