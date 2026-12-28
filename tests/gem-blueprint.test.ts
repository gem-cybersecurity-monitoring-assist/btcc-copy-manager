import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const css=readFileSync(new URL("../src/app/desk/market.css",import.meta.url),"utf8");
const desk=readFileSync(new URL("../src/app/desk/page.tsx",import.meta.url),"utf8");
const shell=readFileSync(new URL("../src/components/gem-market-shell.tsx",import.meta.url),"utf8");
test("blueprint modern design system",()=>{for(const m of ["Blueprint V2","max-width:1320px","gm-mobile-nav","prefers-reduced-motion","backdrop-filter"])assert.ok(css.includes(m),m)});
test("final flow + realtime disclosure on homepage",()=>{for(const m of ["Explore live","LivePredict","IDENTITY_BADGE","GemRealtimeDisclosureDashboard","Start investing","APP_TOP_MENU","BOTTOM_SERVICES"])assert.ok(desk.includes(m),m);for(const m of ["gm-top-left-menu","gm-mobile-nav","Create account","Sign in"])assert.ok(shell.includes(m),m)});
