import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");

test("promoter pack explains root child user money flow plainly", () => {
  assert.match(desk, /Root 7PSOT6/);
  assert.match(desk, /Who pays whom/);
  assert.match(desk, /venue is the payer/);
  assert.match(desk, /No receipt, no claim/);
  assert.match(desk, /no rebate percentage is published until the venue confirms it in writing/);
  assert.match(desk, /No guaranteed income, no guaranteed profit, no false-hope hook/);
});

test("country packs cover Nigeria and USA honestly", () => {
  assert.match(desk, /Country pack — Nigeria first/);
  assert.match(desk, /Country pack — USA/);
  assert.match(desk, /Payment access/);
  assert.match(desk, /Economy effect/);
  assert.match(desk, /no VPN or false residency/);
});

test("anti-fraud rules and share templates are present without launch claim", () => {
  assert.match(desk, /Anti-fraud \/ impersonator rules/);
  assert.match(desk, /Admins never DM first/);
  assert.match(desk, /t\("share\.title"\)/);
  assert.match(readFileSync("lib/desk-i18n.ts", "utf8"), /Share pack generator — approved records only/);
  assert.match(desk, /Pending, paused, blocked or recorded-only records get no public pack/);
  assert.match(desk, /Nothing is posted automatically/);
});
