import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { APP_TOP_MENU, BOTTOM_SERVICES, HOME_FLOW_ORDER, START_INVESTING, TOP_LEFT_MENU } from "../lib/gem-home-flow.ts";
test("Leonard flow order: explore, menu, start investing, profile, app, bottom, profile, portfolio", () => {
  assert.deepEqual([...HOME_FLOW_ORDER], ["explore-live-homepage","top-left-page-menu","start-investing-create-sign-in","build-profile-in-live-data","signed-in-app-top-menu","bottom-service-navigation","profile","portfolio"]);
  assert.deepEqual(TOP_LEFT_MENU.map(g=>g.group), ["Explore","Features","About the company"]);
  assert.ok(APP_TOP_MENU.length >= 7 && APP_TOP_MENU.every(i=>i.body.length > 20));
  assert.equal(BOTTOM_SERVICES.at(-1)?.label, "Profile");
  assert.ok(BOTTOM_SERVICES.every(s=>s.body.length > 20));
  assert.match(START_INVESTING.body, /only \$10/);
  assert.match(START_INVESTING.body, /no custody/);
});
test("homepage wires exploration before start-investing, shell has top-left menu", () => {
  const desk = readFileSync(new URL("../src/app/desk/page.tsx", import.meta.url), "utf8");
  assert.ok(desk.indexOf("explore-live") < desk.indexOf("start-investing"), "exploration first");
  assert.ok(desk.indexOf("start-investing") < desk.indexOf("signed-in-app"), "account before app map");
  for (const m of ["LivePredict","MarketStrip","APP_TOP_MENU","BOTTOM_SERVICES","Start investing"]) assert.ok(desk.includes(m), m);
  const shell = readFileSync(new URL("../src/components/gem-market-shell.tsx", import.meta.url), "utf8");
  for (const m of ["gm-top-left-menu","TOP_LEFT_MENU","Start investing"]) assert.ok(shell.includes(m), m);
});
