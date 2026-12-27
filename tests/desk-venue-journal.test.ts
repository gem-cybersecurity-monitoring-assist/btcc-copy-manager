import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gateProgressPct, journalGates, venueDetails } from "../lib/desk-venues-journal.ts";

test("every venue carries honest status, unlock step and risk note", () => {
  assert.deepEqual(venueDetails.map((v) => v.name), ["BTCC", "Bitget", "MT5", "Coinbase/Base", "Invo", "Phantom", "Farcaster"]);
  for (const v of venueDetails) {
    assert.ok(v.status && v.roleInFlow && v.nextUnlock && v.riskNote, v.name);
  }
  assert.match(venueDetails[0].status, /NOT activated/);
  assert.match(venueDetails[1].roleInFlow, /200 USDT/);
  assert.match(venueDetails[2].status, /NOT live/);
  assert.ok(venueDetails.slice(3).every((v) => /monitoring/i.test(v.status)));
});

test("journal gates are test money, figures in review, no stale headline", () => {
  assert.equal(journalGates.length, 2);
  assert.match(journalGates[0].detail, /figures in review.*Updated 2026-12-26/);
  assert.match(journalGates[1].detail, /figures in review.*not earnings/);
  assert.ok(journalGates.every((g) => g.closed === null));
  assert.ok(journalGates.every((g) => /Test money/.test(g.moneyLabel) && g.target === 20));
  assert.equal(gateProgressPct(null, 20), 0);
  assert.equal(gateProgressPct(0, 20), 0);
  assert.equal(gateProgressPct(10, 20), 50);
  assert.equal(gateProgressPct(25, 20), 100);
  assert.equal(gateProgressPct(Number.NaN, 20), 0);
});

test("desk renders venue detail panels and journal gate bars", () => {
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  assert.match(desk, /Venue detail — what each venue does in one flow/);
  assert.match(desk, /Next unlock step/);
  assert.match(desk, /Journal gates — 20-trade proof progress/);
  assert.match(desk, /role="progressbar"/);
  assert.match(desk, /Daily check cadence/);
});
