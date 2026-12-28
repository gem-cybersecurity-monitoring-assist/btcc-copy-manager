import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Blueprint V2 pages: Home/Markets/Copy Traders/Live/Portfolio/Watchlist/
// Proof/Learn/Support/Disclosure/Security (+ Profile account page).
const PAGES: Record<string, string> = {
  "/desk": "src/app/desk/page.tsx",
  "/desk/markets": "src/app/desk/markets/page.tsx",
  "/desk/copy-traders": "src/app/desk/copy-traders/page.tsx",
  "/desk/live": "src/app/desk/live/page.tsx",
  "/desk/portfolio": "src/app/desk/portfolio/page.tsx",
  "/desk/watchlist": "src/app/desk/watchlist/page.tsx",
  "/desk/proof": "src/app/desk/proof/page.tsx",
  "/desk/learn": "src/app/desk/learn/page.tsx",
  "/desk/support": "src/app/desk/support/page.tsx",
  "/desk/disclosure": "src/app/desk/disclosure/page.tsx",
  "/desk/security": "src/app/desk/security/page.tsx",
  "/desk/profile": "src/app/desk/profile/page.tsx",
};

test("every Blueprint page exists in the modern shell", () => {
  for (const [route, file] of Object.entries(PAGES)) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
    const src = read(file);
    assert.ok(src.includes("GemMarketShell"), `${route} shell`);
    assert.ok(src.includes(`active="${route}"`), `${route} active nav`);
    assert.ok(src.includes("market.css"), `${route} modern design system`);
  }
});

test("shell: top-left menu, account/profile, bottom nav, status band", () => {
  const shell = read("src/components/gem-market-shell.tsx");
  for (const marker of [
    "gm-top-left-menu", "TOP_LEFT_MENU", // top-left page menu
    "gm-menu", "GEM_MENU", // page menu pills (all Blueprint pages)
    "gm-mobile-nav", "MOBILE_MENU", // bottom nav
    "/desk/profile", "Profile", "/sign-in", "Sign in",
    "/sign-up", "Create account", // account actions
    "gm-status-band", "WATCH", "No custody", "No execution",
    "no public auto-copy", "7PSOT6",
  ]) assert.ok(shell.includes(marker), marker);
  for (const route of Object.keys(PAGES))
    assert.ok(shell.includes(`"${route}"`), `menu links ${route}`);
});

test("homepage keeps final-flow exploration first", () => {
  const home = read(PAGES["/desk"]);
  const order = ["Explore live", "<MarketStrip", "<LivePredict",
    "IDENTITY_BADGE.heading", "Investors Square", 'id="start-investing"',
    "APP_TOP_MENU.map", "BOTTOM_SERVICES.map"];
  let last = -1;
  for (const marker of order) {
    const i = home.indexOf(marker);
    assert.ok(i > last, `${marker} in final-flow order`);
    last = i;
  }
  assert.ok(home.includes("GemRealtimeDisclosureDashboard"));
});

test("honest data: WATCH unknowns, no custody/execution promises", () => {
  const all = Object.values(PAGES).map(read).join("\n")
    + read("src/components/gem-market-shell.tsx");
  for (const marker of ["WATCH", "custody", "7PSOT6", "20 closed trades"])
    assert.ok(all.includes(marker), marker);
  // No un-negated guarantee / execution CTA anywhere on Blueprint pages.
  for (const banned of ["guaranteed earnings are",
    "Start copying now", "Deposit now", "Trade now"])
    assert.ok(!all.toLowerCase().includes(banned.toLowerCase()), banned);
});

test("thin pages carry real guidance, profile carries account gate", () => {
  assert.ok(read(PAGES["/desk/watchlist"]).includes("Privacy by design"));
  assert.ok(read(PAGES["/desk/learn"]).includes("Before-you-copy checklist"));
  assert.ok(read(PAGES["/desk/support"]).includes("How to reach GEM"));
  assert.ok(read(PAGES["/desk/security"]).includes("60-second check"));
  assert.ok(read(PAGES["/desk/live"]).includes("How to read this page"));
  assert.ok(read(PAGES["/desk/portfolio"]).includes("gm-account-card"));
  assert.ok(read(PAGES["/desk/profile"]).includes("gm-account-card"));
  assert.ok(read(PAGES["/desk/profile"]).includes("/desk/profile/build"));
});
