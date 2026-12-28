import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ANNOUNCEMENTS_URL, BOT_COMMANDS, HANDLER_BOT_URL } from "../lib/telegram-handler.ts";
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("Desk homepage bot showcase: identity, real commands, Start/live/announcements CTAs, no fake", () => {
  const page = read("src/app/desk/page.tsx");
  assert.match(page, /id="telegram-bot"[^>]*aria-label="Telegram bot showcase"/);
  assert.ok(page.includes("@gem_crypto_desk_bot"));
  assert.ok(page.includes("Live-verified 2026-12-27"));
  assert.ok(page.includes("Admins never DM first"));
  assert.ok(page.includes("never send seed phrase, private key, password or OTP"));
  // Commands come from the handler's single source of truth, not a copied list.
  assert.ok(page.includes("BOT_COMMANDS.map"));
  assert.ok(BOT_COMMANDS.length >= 10 && BOT_COMMANDS.some((c) => c.command === "menu"));
  assert.ok(!(BOT_COMMANDS.map((c) => c.command as string).includes("live")), "no /live bot command is advertised");
  assert.equal(HANDLER_BOT_URL, "https://t.me/gem_crypto_desk_bot");
  assert.equal(ANNOUNCEMENTS_URL, "https://t.me/gemcryptodeskannouncements");
  assert.ok(page.includes("Start bot"));
  assert.ok(page.includes('href="/desk/live"'));
  assert.ok(page.includes("Watch live preview"));
  assert.ok(page.includes("Announcements channel"));
  assert.ok(page.includes("promises no income"));
  const css = read("src/app/desk/market.css");
  assert.ok(css.includes(".gm-bot-commands"));
});
