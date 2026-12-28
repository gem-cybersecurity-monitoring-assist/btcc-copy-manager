import assert from "node:assert/strict";
import test from "node:test";
import { economyLayers, surprise, todayEvents, weekEvents } from "../lib/desk-economic-calendar.ts";
test("calendar complete fields, unknowns blank", () => {
  for (const e of [...todayEvents, ...weekEvents]) {
    assert.ok(e.date && e.timeWat && e.currency && e.impact && e.event);
    assert.ok(e.actual && e.forecast && e.previous);
  }
  assert.ok(todayEvents.some((e) => e.event.includes("Goods Trade") && e.actual === "-162.7B"));
  assert.ok(weekEvents.some((e) => e.impact === "High" && e.event.includes("FOMC")));
});
test("surprise only when actual and forecast exist", () => {
  assert.equal(surprise(todayEvents.find((e) => e.event.includes("Goods"))!), "Below forecast");
  assert.equal(surprise(weekEvents[0]), "—");
});
test("five layers in order, guardian watch, paper not earnings", () => {
  assert.deepEqual(economyLayers.map((l) => l.key), ["Economy", "Liquidity", "Liquidation risk", "Chart insight", "Guardian decision"]);
  assert.match(economyLayers[4].body, /WATCH/);
  assert.match(economyLayers[3].body, /not earnings/);
  assert.match(economyLayers[2].body, /unknown/);
});
