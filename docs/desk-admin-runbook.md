# GEM Crypto Desk — Admin Runbook (owner)

Scope: Desk/Admin operations only. No public launch, deposit, float, payout,
promoter terms or live trading are approved — see
`docs/desk-launch-readiness-checklist.md` for blockers.

## Daily (5 min)
1. Health: open `/api/desk/health` — expect `ok:true, root:"7PSOT6",
   custody:false, publicAutoCopy:false`. Any change = stop, investigate.
2. Desk Admin (`/desk/admin`, owner sign-in): review promoter queue,
   Market Economy note status, receipt drafts, audit log tail.
3. Paper journal: confirm 20-trade gate counts; no scaling before
   20 closed net-positive trades + Leonard review.

## Promoter applications
- Approve only real, checkable handles; approval creates child code
  `GEM-<HANDLE>` in ledger under root `7PSOT6`. It promises **no income,
  payout or rebate %** — terms deferred until Leonard sets them in writing.
- Reject duplicates/impersonators; already-reviewed returns 409 by design.
- Queue storage: durable only after promoter-applications migration is
  applied; until then admin UI labels memory-fallback (clears on restart).

## Receipts / proof
- Only real receipts (seed: BTCC commission 3.70 USDT). Paper/virtual
  results must stay labelled test money. Never invent earnings.
- Approve/mark-paid only against evidence Leonard has seen.

## Market Economy notes
- Flow draft → review → approved → published; Telegram preview is dry-run
  only from approved/published. Leonard approves publish wording.

## Incidents
- Impersonator report: use Support/Security flow on Desk; verify official
  links only (Desk, root code 7PSOT6); never ask users for keys/seeds.
- Suspected secret leak: rotate via secure entry Leonard controls; never
  paste secrets in chat. DSN is a public client key, still keep out of posts.
- Site down: check Vercel deployment + health endpoint; do not change DNS,
  custody or auto-copy flags as a "fix".

## Local verification before any push
```bash
npm run typecheck && npm test && npm run build
npm start            # terminal 1
node scripts/desk-e2e-smoke.mjs   # terminal 2, localhost only
```
