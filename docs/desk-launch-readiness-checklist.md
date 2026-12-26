# GEM Crypto Desk — Launch Readiness Checklist (honest blockers)

Status 2026-12-26: **NOT launch-ready. No public launch/deposit/float/
payout/promoter terms approved.** Build continues locally; push/deploy and
launch are Leonard decisions.

## Done / verified
- [x] Desk, Admin, health endpoint live; custody:false, publicAutoCopy:false
- [x] Ledger (root 7PSOT6, real 3.70 USDT receipt), RLS on, owner-only APIs
- [x] Promoter application form + review queue; child codes under root
- [x] Scorecard/Guardian, journal 20-trade gate, Market Economy note flow
- [x] Sentry traces + DEV entry published; demo page live
- [x] Local E2E smoke script, admin runbook (this batch)

## Blockers — Leonard decisions (deferred)
- [ ] True BTCC rebate/commission % verified in writing (currently unknown;
      rebate Not Set, reduces Leonard share)
- [ ] Promoter terms: payout %, float source, payment rail, tax/KYC stance
- [ ] Deposit/float amount and who funds first $10 test
- [ ] Public launch approval + exact public wording (no false-hope hook)
- [ ] Legal review: copy-trading/promo rules Nigeria + USA, SEC/ARCON risk

## Blockers — evidence owed by agents
- [ ] Gem Assist: Telegram GEM Crypto Desk group link/screenshot/topics
      evidence on Agent Board (cards unchanged since 2026-12-25)
- [ ] Rocky: security/brand/proof audit evidence on Agent Board (To do)
- [ ] Trader proof: 20 closed trades net positive (currently 0/20,
      paper-forward 3 open 0 closed, -1.89 USDT entry costs)
- [ ] Venue live status beyond Bitget read-only ($0.32): BTCC funding
      0.13 vs 10 USDT needed; MT5/Phantom/Farcaster/Coinbase/Invo monitoring

## Blockers — technical before launch
- [ ] Promoter-applications migration applied + queue durability verified
      (approved by Leonard 2026-12-26, apply/verify pending in this batch)
- [ ] Rate-limit/anti-abuse durable store (in-code limits reset on restart)
- [ ] Backup/restore drill for Supabase ledger; audit-log retention policy
- [ ] Dependency audit clean or accepted risks signed (see
      docs/desk-dependency-audit-2026-12-26.md)
- [ ] Incident contacts + impersonator takedown playbook rehearsed

## Launch gate rule
All Leonard-decision boxes + agent evidence + technical boxes checked,
exact launch draft approved by Leonard, then launch. Until then: build,
paper-test, honest blanks.
