import { test } from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, FUNDING_ROUTE, IDENTITY_ITEMS, WHO_WE_ARE, parseCountry } from "../lib/desk-identity.ts";

test("identity wall: Base, Phantom, Farcaster, X with honest labels", () => {
  assert.deepEqual(IDENTITY_ITEMS.map((i) => i.id), ["base", "phantom", "farcaster", "telegram-bot", "telegram-group", "x"]);
  assert.match(IDENTITY_ITEMS[0].handle, /allianceforward\.base\.eth/);
  assert.match(IDENTITY_ITEMS[2].handle, /2 voting NFTs/);
  for (const i of IDENTITY_ITEMS) assert.ok(i.status.length > 5 && i.href.startsWith("https://"));
  assert.doesNotMatch(JSON.stringify(IDENTITY_ITEMS), /guaranteed|profit promise/i);
});
test("who we are + NG/US country managing", () => {
  assert.match(WHO_WE_ARE, /no false-hope/);
  assert.equal(parseCountry("US"), "US");
  assert.equal(parseCountry("xx"), "NG");
  assert.match(COUNTRIES.NG.rules, /eligibility/);
  assert.match(COUNTRIES.US.rules, /No VPN/);
});

test("coinbase fiat funding route labelled, no processing by GEM", () => {
  assert.match(FUNDING_ROUTE.body, /GEM processes no payment/);
  assert.match(FUNDING_ROUTE.eligibility, /Eligibility labelled/);
});
