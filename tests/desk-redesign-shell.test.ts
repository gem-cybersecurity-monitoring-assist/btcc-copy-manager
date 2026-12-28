
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("redesign shell: menu pages, disclosure strip, no admin in public nav", () => {
  const shell = read("src/components/gem-market-shell.tsx");
  for (const href of ["/desk", "/desk/markets", "/desk/copy-traders", "/desk/live", "/desk/portfolio",
    "/desk/watchlist", "/desk/proof", "/desk/learn", "/desk/support", "/desk/disclosure"])
    assert.ok(shell.includes(`href: "${href}"`), href);
  assert.ok(!shell.includes("/desk/admin"), "admin out of public nav");
  assert.match(shell, /Paper test \$10/);
  assert.match(shell, /no guaranteed earnings/i);
  assert.match(shell, /gm-mobile-nav/);
});

test("redesign homepage is entry/discovery with rails, not document wall", () => {
  const home = read("src/app/desk/page.tsx");
  assert.match(home, /paper-test with a \$10 cap/i);
  assert.match(home, /MarketStrip/);
  assert.match(home, /TraderCard/);
  assert.match(home, /ProofStrip/);
  assert.ok(!home.includes("GemCryptoDesk"), "old long document not homepage");
  assert.ok(!home.includes("/desk/admin"));
});

test("redesign routes exist and trader cards keep unknowns blank/WATCH", () => {
  for (const route of ["markets", "copy-traders", "portfolio", "watchlist", "proof", "learn", "support", "disclosure", "security"])
    assert.ok(existsSync(new URL(`../src/app/desk/${route}/page.tsx`, import.meta.url)), route);
  const cards = read("src/components/gem-market-cards.tsx");
  assert.match(cards, /0\/20 trades/);
  assert.match(cards, /Copy locked/);
  assert.match(cards, /7PSOT6/);
  const css = read("src/app/desk/market.css");
  for (const s of [".gm-header", ".gm-menu", ".gm-mobile-nav", ".gm-trader-card", ".gm-table", "#22e66e"])
    assert.ok(css.includes(s), s);
});

test("finish slices: asset detail, trader shell, portfolio states, promoter/share/journal", () => {
  for (const route of ["markets/[symbol]", "promoter", "share", "paper-journal"])
    assert.ok(existsSync(new URL(`../src/app/desk/${route}/page.tsx`, import.meta.url)), route);
  const live = read("src/components/gem-market-live.tsx");
  for (const s of ["Sparkline", "AssetDetail", "BTC/SOL parity", "PortfolioState", "disconnected", "stale", "partial", "gem-desk-watchlist"])
    assert.ok(live.includes(s), s);
  const trader = read("src/app/desk/traders/[slug]/page.tsx");
  assert.match(trader, /GemMarketShell/); assert.match(trader, /Costs and net result/); assert.match(trader, /unknown — blocks PASS/);
  const css = read("src/app/desk/market.css");
  for (const s of [":focus-visible", "overflow-x:hidden", "min(300px,100%)", "prefers-reduced-motion"]) assert.ok(css.includes(s), s);
  const shell = read("src/components/gem-market-shell.tsx");
  for (const href of ["/desk/promoter", "/desk/share", "/desk/paper-journal"]) assert.ok(shell.includes(href), href);
});

test("global v3: profile top menu, no More clutter, Investors Square, honest voices", () => {
  const shell = read("src/components/gem-market-shell.tsx");
  assert.ok(shell.includes('href: "/desk/profile"'));
  assert.ok(shell.includes("gm-profile-link"));
  assert.ok(!shell.includes("gm-mobile-more"), "small More/session clutter removed");
  assert.ok(!shell.includes("gm-disclosure-strip"), "disclosure is full library, not strip only");
  for (const s of ["t.me/+0s4Z0wU0z6ZhYTlk", "gemcryptodeskannouncements", "gem_crypto_desk_bot", "partner.btcc.com/us/c/7PSOT6", "partner.btcc.com/us/b/7PSOT6"])
    assert.ok(shell.includes(s), s);
  assert.ok(existsSync(new URL("../src/app/desk/profile/page.tsx", import.meta.url)));
  const home = read("src/app/desk/page.tsx");
  for (const s of ["Investors Square", "Community voices", "No consented, sourced testimony or review is published yet"])
    assert.ok(home.includes(s), s);
  const cards = read("src/components/gem-market-cards.tsx");
  for (const s of ["Initials avatar", "Followers", "Strategy", "Losses", "Costs"])
    assert.ok(cards.includes(s), s);
});

test("global v3: full disclosure library and unified 10-pair live", () => {
  const disclosure = read("src/app/desk/disclosure/page.tsx");
  for (const s of ["Risk", "Fees, costs and profit-share", "Eligibility and jurisdictions", "Venues and wallets", "Copy trading controls", "Promoter and referral", "Privacy and security", "Complaints and support"])
    assert.ok(disclosure.includes(s), s);
  const live = read("src/components/gem-market-live.tsx");
  for (const s of ["UnifiedLive", "LIVE_PAIRS", '"XRP"', '"DOGE"', '"ADA"', '"LINK"', '"AVAX"', '"LTC"', '"DOT"', "Partial feed", "Stale"])
    assert.ok(live.includes(s), s);
  const overview = read("src/app/api/v1/market/overview/route.ts");
  for (const id of ["bitcoin", "ethereum", "solana", "ripple", "dogecoin", "cardano", "chainlink", "avalanche-2", "litecoin", "polkadot"])
    assert.ok(overview.includes(id), id);
});


test("V3 wording and dock clearance", () => { const home=read("src/app/desk/page.tsx"); assert.match(home,/Trader profiles and risk records/); assert.match(home,/No verified reviews published/); const shell=read("src/components/gem-market-shell.tsx"); assert.match(shell,/Search markets/); assert.match(shell,/gm-telegram-link/); const d=read("src/app/desk/disclosure/page.tsx"); assert.match(d,/Paper cap/); assert.match(d,/simulated funds/); assert.match(d,/separate approval/); const live=read("src/components/gem-market-live.tsx"); for(const s of ["Venue provenance","Recency","Stale","Disconnected from source","Recovery: feed retries"]) assert.ok(live.includes(s),s); const css=read("src/app/desk/market.css"); assert.match(css,/compact mobile/); assert.match(css,/scroll-margin-bottom:104px/); });
