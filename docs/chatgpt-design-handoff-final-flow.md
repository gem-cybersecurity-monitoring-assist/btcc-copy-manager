# GEM Crypto Desk — Final Flow Design Handoff for ChatGPT
Date: 2026-12-28 WAT · Leonard direction: no demo work, building now is final flow. This version moves to ChatGPT to help designing.

## Links (live, verify before designing)
- Market homepage: https://btcc-copy-manager.vercel.app/desk
- Root (redirects to Desk): https://btcc-copy-manager.vercel.app/
- Standalone live: https://btcc-copy-manager.vercel.app/desk/live
- Repo: https://github.com/gem-cybersecurity-monitoring-assist/btcc-copy-manager
- Architecture: final-app-architecture-2026-12-27.md (same folder)
- Admin workspace: /desk/admin — Leonard only, owner-gated, NOT public, NOT market homepage. Previous built style kept there.

## Source of style — Leonard uploaded file
File: GEM Crypto Desk.webarchive (Safari archive of /desk/live, inspected safely, not executed).
Exact style found: black app background #0a0a0c, text #f5f5f7, muted #a5a5af, panel #17171b radius 26px, inactive pill #202026, active pill white, green #22e66e (Up), red #ff3b46 (Down), Up bg #0e3c22, Down bg #461218, market card radius 22px, Up/Down buttons radius 18px, system-ui font, max-width 560px, padding 14px, BTC/SOL 15min pills + ● LIVE, big Price/Target, delta pill, canvas line, 15 Minute Markets cards, small source line.
Market homepage now uses this style (.desk.market-home in src/app/desk/desk.css). Do not revert to light/blue wide-card style for market. That previous style = admin workspace only.

## Final flow — homepage order (do not reorder without Leonard)
1. Brand bar: GEM Crypto Desk, verified source first, pill nav (Copy Center, Start, Scorecard, Proof, Terms, BTCC links). No Admin link publicly.
2. Identity first: Base allianceforward.base.eth NFT, verified Phantom, Farcaster 2 voting NFTs (Leonard-stated where not live-checked, labelled), Telegram @gem_crypto_desk_bot + group/announcements, X @GemFirmassist. Unified own verified part, not just account names. No NFT value/income promise.
3. Nigeria/USA selector (persisted): language, rules, payment notes, eligibility. Install app (PWA, Add to Home Screen).
4. Coinbase Wallet fiat funding route: eligibility labelled, GEM processes no payment, holds no funds, user own account, add any money anytime without admin consent, no custody.
5. Exact standalone live preview (full /desk/live version, not Telegram image, not GIF): BTC/SOL, Kalshi Up/Down, Coinbase spot ticks, preview only, no placement.
6. Final architecture map: Desk front room, Copy Center control room, Signal Bot engine room (market data → Market Economy → signal → surge → prediction unwired labelled → paper executor → risk gate → Guardian/kill-switch → coordinator), Telegram mirror, venues own account, Admin Leonard only.
7. Start / Scorecard / Guardian: $10 test only, scale after 20 closed net-positive after fees/funding/profit-share + review. Scorecard reject DD>20%, leverage>10x, follower PnL≤0, share>30%; unknown blocks PASS. Guardian warns, does not block own account.
8. Venues honest labels: BTCC copy prepared not activated, Bitget read-only, MT5 parked, Coinbase/Invo/Phantom/Farcaster monitoring/identity.
9. Journal/Proof/receipts: root 7PSOT6, real receipt BTCC-COMMISSION-2026-001 3.70 USDT commission (not user rebate). Paper/virtual labelled test, never earnings.
10. Promoter/root-child, country packs, support/security, terms/privacy/risk.

## Design rules for ChatGPT
- Fast door, reliable house. Earn, not gamble. No false-hope, no guaranteed profit/income, no fake data/demo/placeholder figures. Unknown stays blank/labelled.
- Nigerian promo skeleton (identity face → live showcase → Telegram → code → proof → promoters), toxic economics NOT copied.
- Mobile-first app feel, black style above, big readable price/buttons, minimal caption on live.
- Security/privacy visibly attached. Admins never DM first, never ask seed/private key/password/OTP.
- Prediction = preview only in GEM app; real placement only in user's own eligible Coinbase/Phantom account.
- Buffett/value lane discussed as reliable-house research only, not live, no deposit approved.

## Final vs deferred
Final/live: market homepage file-style, identity, live preview, architecture, Nigeria/USA, Coinbase fiat route label, PWA, ledger/health (custody false, publicAutoCopy false), Telegram handler/live buttons, admin workspace owner-gated.
Deferred/not approved: public launch, deposit/float, payout/promoter terms, BTCC exact commission/rebate % (unconfirmed, promise no %), mainnet signal trading, public auto-copy, BTCC copy activation, 20-trade proof complete, Signal Bot V3 location (Leonard latest, unverified; repo 6 working parts + prediction 7th unwired).

## Ask to ChatGPT
Design within this final flow and style tokens. Improve hierarchy, spacing, brand polish, section rhythm, iconography — without changing order, claims, labels, or adding demo data. Return design spec/components Leonard can approve; Muse implements.
