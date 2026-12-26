import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DESK_LOCALES, DESK_STRINGS, PIDGIN_DRAFT_NOTICE, deskString, localeStatus, missingStringKeys } from "../lib/desk-i18n.ts";
import { auditContrast, contrastRatio } from "../lib/desk-contrast.ts";
import { DESK_SHORTCUTS, isTypingTarget, matchShortcut } from "../lib/desk-shortcuts.ts";
import { buildPrintShareCard } from "../lib/desk-print.ts";

const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
const css = readFileSync("src/app/desk/desk.css", "utf8");

test("i18n: Pidgin draft is labelled unreviewed, English controls, keys complete", () => {
  assert.equal(localeStatus("pcm-NG"), "draft-unreviewed");
  assert.match(DESK_LOCALES.find((l) => l.id === "pcm-NG")!.label, /draft — unreviewed/i);
  assert.match(PIDGIN_DRAFT_NOTICE, /unreviewed/i);
  assert.match(PIDGIN_DRAFT_NOTICE, /English text controls/i);
  assert.deepEqual(missingStringKeys("pcm-NG"), []);
  assert.deepEqual(missingStringKeys("en"), []);
  assert.match(desk, /pidgin-draft-notice/);
  assert.match(desk, /DESK_LOCALES\.map/);
});

test("i18n: fallback, interpolation, honesty wording in both locales", () => {
  assert.equal(deskString("xx-unknown", "nav.start"), "Start");
  assert.equal(deskString("en", "root.chain", { chain: "7PSOT6 → GEM-X → USER" }), "Code chain: 7PSOT6 → GEM-X → USER");
  for (const locale of ["en", "pcm-NG"] as const) {
    const all = Object.values(DESK_STRINGS[locale]).join(" ");
    assert.match(all, /no guaranteed profit/i);
    assert.match(all, /no false-hope hook/i);
    assert.doesNotMatch(all, /guaranteed income|sure profit|double your money/i);
  }
  assert.match(deskString("pcm-NG", "security.neverAsk"), /no dey DM first/);
});

test("contrast audit: every light and dark pair passes WCAG AA threshold", () => {
  const rows = auditContrast();
  assert.ok(rows.some((r) => r.scheme === "light") && rows.some((r) => r.scheme === "dark"));
  for (const r of rows) assert.ok(r.pass, `${r.scheme} ${r.name} ${r.ratio} < ${r.threshold}`);
  // Regression: old focus amber #f59e0b on white was 2.15:1 and failed non-text 3:1.
  assert.ok(contrastRatio("#f59e0b", "#ffffff") < 3);
  assert.ok(contrastRatio("#b45309", "#ffffff") >= 3);
  assert.match(css, /outline:3px solid #b45309/);
  assert.match(css, /@media\(prefers-color-scheme:dark\)/);
});

test("print stylesheet: share card + receipts print, interactive UI hidden", () => {
  assert.match(css, /@media print/);
  assert.match(css, /\.print-share-card\{display:none\}/);
  assert.match(css, /\.print-share-card\{display:block/);
  assert.match(css, /section\[aria-labelledby="receipts"\]/);
  assert.match(css, /\.desk button[^{]*\{display:none!important\}/);
  assert.match(desk, /window\.print\(\)/);
  assert.match(desk, /print-share-card/);
  const card = buildPrintShareCard({ title: "GEM-X share pack", telegram: "Join via official link", qrPlaceholder: "QR placeholder" });
  assert.ok(card);
  assert.match(card!.disclosure, /No custody, no guaranteed profit, no income promise/);
  assert.match(card!.footer, /Admins never DM first/);
  assert.equal(buildPrintShareCard(null), null);
  assert.equal(buildPrintShareCard({ telegram: "  " }), null);
});

test("keyboard shortcuts: help/search/jumps, typing guard, no submit actions", () => {
  assert.equal(matchShortcut({ key: "?" }, false)?.id, "help");
  assert.equal(matchShortcut({ key: "/" }, false)?.id, "search");
  assert.equal(matchShortcut({ key: "p", altKey: true }, false)?.target, "#proof-league");
  assert.equal(matchShortcut({ key: "Escape" }, true)?.id, "close");
  assert.equal(matchShortcut({ key: "?" }, true), null);
  assert.equal(matchShortcut({ key: "s", altKey: true }, true), null);
  assert.equal(matchShortcut({ key: "s", ctrlKey: true }, false), null);
  assert.equal(isTypingTarget("INPUT"), true);
  assert.equal(isTypingTarget("TEXTAREA"), true);
  assert.equal(isTypingTarget("DIV"), false);
  assert.equal(isTypingTarget("DIV", true), true);
  assert.ok(DESK_SHORTCUTS.length >= 8);
  assert.match(desk, /keyboard-help/);
  assert.match(desk, /aria-expanded=\{helpOpen\}/);
  assert.doesNotMatch(JSON.stringify(DESK_SHORTCUTS), /submit|activate|deposit/i);
});
