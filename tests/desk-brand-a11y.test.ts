import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const desk = readFileSync("src/components/gem-crypto-desk.tsx", "utf8");
const admin = readFileSync("src/components/desk-admin.tsx", "utf8");
const css = readFileSync("src/app/desk/desk.css", "utf8");

test("desk landmarks, headings and table semantics", () => {
  assert.match(desk, /<nav className="actions" aria-label="Desk sections and official links">/);
  assert.match(desk, /aria-labelledby="public-pages"/);
  assert.match(desk, /<caption>Known trader profiles/);
  assert.match(desk, /<th scope="col">Venue \/ Trader<\/th>/);
  assert.match(desk, /role="region" aria-label="Trader scorecard table, scrollable"/);
  assert.match(desk, /role="status" aria-live="polite">Guardian verdict:/);
});

test("admin status is announced and buttons are explicit", () => {
  assert.match(admin, /role="status" aria-live="polite"/);
  assert.doesNotMatch(admin, /<button onClick=/);
  assert.match(admin, /GEM Cybersecurity-Monitoring Assist · Leonard only/);
});

test("focus, tap targets, contrast and mobile overflow guards", () => {
  assert.match(css, /:focus-visible\{outline:3px solid #b45309/); // contrast-fixed focus (was #f59e0b 2.15:1, failed non-text 3:1)
  assert.match(css, /\.desk button\{[^}]*min-height:44px/);
  assert.match(css, /\.actions a\{[^}]*min-height:44px/);
  assert.match(css, /minmax\(min\(300px,100%\),1fr\)/);
  assert.match(css, /\.card span\{color:#075985/);
  assert.match(css, /prefers-reduced-motion/);
});

test("brand footer keeps security and no invented claims visible", () => {
  assert.match(desk, /brand-footer/);
  assert.match(desk, /Security and privacy visibly attached/);
  assert.match(desk, /No guaranteed profit/);
  assert.doesNotMatch(desk, /guaranteed returns|public launch is live/i);
});
