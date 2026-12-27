import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  BTCC_AGENT_LINK,
  BTCC_USER_LINK,
  DESK_URL,
  OFFICIAL_LINKS,
  PAPER_TESTING_STATUS,
  TELEGRAM_ANNOUNCEMENTS_LINK,
  TELEGRAM_BOT_LINK,
  TELEGRAM_GROUP_LINK,
  TELEGRAM_OFFICIAL_LINK,
  calendarAgeDays,
  datedLabel,
  relativeAgeLabel,
} from "../lib/desk-freshness.ts";
import { journalGates, venueFreshness } from "../lib/desk-venues-journal.ts";

test("official links are exact, including Leonard-approved Telegram links", () => {
  assert.equal(DESK_URL, "https://btcc-copy-manager.vercel.app/desk");
  assert.equal(BTCC_USER_LINK, "https://partner.btcc.com/us/c/7PSOT6");
  assert.equal(BTCC_AGENT_LINK, "https://partner.btcc.com/us/b/7PSOT6");
  assert.equal(TELEGRAM_ANNOUNCEMENTS_LINK, "https://t.me/gemcryptodeskannouncements");
  assert.equal(TELEGRAM_GROUP_LINK, "https://t.me/+0s4Z0wU0z6ZhYTlk");
  assert.equal(TELEGRAM_BOT_LINK, "https://t.me/gem_crypto_desk_bot");
  assert.deepEqual(OFFICIAL_LINKS.map((l) => l.href), [
    DESK_URL,
    TELEGRAM_ANNOUNCEMENTS_LINK,
    TELEGRAM_GROUP_LINK,
    TELEGRAM_BOT_LINK,
    BTCC_USER_LINK,
    BTCC_AGENT_LINK,
  ]);
  assert.equal(TELEGRAM_OFFICIAL_LINK, TELEGRAM_ANNOUNCEMENTS_LINK);
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  assert.match(desk, /id="official-links"/);
  assert.match(desk, /OFFICIAL_LINKS\.map/);
  assert.match(desk, /TELEGRAM_PLACEHOLDER/);
  const discovery = readFileSync("lib/desk-discovery.ts", "utf8");
  assert.match(discovery, /Telegram announcements, group and Handler bot/);
  assert.doesNotMatch(discovery, /official link pending/);
});

test("paper status is dated, no-headline, not earnings", () => {
  assert.equal(PAPER_TESTING_STATUS.updatedAt, "2026-12-26");
  assert.match(PAPER_TESTING_STATUS.headline, /figures in review/);
  assert.match(PAPER_TESTING_STATUS.detail, /not earnings/);
  assert.ok(journalGates.every((g) => g.closed === null && /figures in review/.test(g.detail)));
  const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
  assert.doesNotMatch(desk, /-1\.89|PAPER-2026-12-25|HAOGOU-MIRROR|virtual 10 USDT unchanged/);
});

test("relative age labels compute from the date", () => {
  const now = new Date("2026-12-27T04:33:00Z");
  assert.equal(calendarAgeDays("2026-12-27", now), 0);
  assert.equal(relativeAgeLabel("2026-12-27", now), "today");
  assert.equal(relativeAgeLabel("2026-12-26", now), "yesterday");
  assert.equal(relativeAgeLabel("2026-12-20", now), "7 days ago");
  assert.equal(relativeAgeLabel("2026-12-28", now), "tomorrow");
  assert.equal(relativeAgeLabel("2026-02-31", now), "date unknown");
  assert.equal(datedLabel("Updated", "2026-12-26", now), "Updated 2026-12-26 (yesterday)");
  assert.match(venueFreshness("2026-12-26", now).label, /\(yesterday\)/);
  assert.match(venueFreshness("2026-12-01", now).label, /26 days ago.*STALE/);
});
