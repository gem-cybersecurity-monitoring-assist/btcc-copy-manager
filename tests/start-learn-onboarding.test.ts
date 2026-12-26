import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");

test("start journey is page-by-page in one automated flow", () => {
  assert.match(desk, /Start — your journey, page by page, one automated flow/);
  assert.match(desk, /Step 1 — Read the Market Economy note/);
  assert.match(desk, /Step 2 — Check the scorecard and Guardian/);
  assert.match(desk, /Step 3 — The \$10 test rule/);
  assert.match(desk, /Step 4 — Root\/child code/);
  assert.match(desk, /Step 5 — Receipt and proof/);
  assert.match(desk, /Step 6 — Support and security/);
  assert.match(desk, /Nothing here activates live trading for you/);
  assert.match(desk, /20 closed trades net positive after fees, funding and profit-share/);
});

test("learn modules cover economy, scorecard, rebate flow and risks", () => {
  assert.match(desk, /Economy → liquidity → liquidation/);
  assert.match(desk, /Drawdown, leverage, follower PnL/);
  assert.match(desk, /unknown risk is never scored as safe/);
  assert.match(desk, /Rebate money flow, plainly/);
  assert.match(desk, /the venue is the payer/);
  assert.match(desk, /No rebate percentage is published until the venue confirms it in writing/);
  assert.match(desk, /Risks — no false-hope hook/);
  assert.match(desk, /No guaranteed profit, no guaranteed income/);
});

test("venue labels stay honest, no launch or live-trading claim", () => {
  assert.match(desk, /Venue differences, honest labels/);
  assert.match(desk, /copy prepared, not activated/);
  assert.match(desk, /bridge not live/);
  assert.match(desk, /monitoring only/);
  assert.match(desk, /it does not mean trading is live there/);
  assert.doesNotMatch(desk, /public launch is live|now live for everyone|guaranteed returns/i);
});
