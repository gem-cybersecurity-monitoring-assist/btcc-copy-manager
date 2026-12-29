# Phase 0/1 HOLD corrections — evidence matrix (29 Dec 2026)

ChatGPT HOLD items, implementation and evidence. Gates stay closed; no
public launch/deposit/float/promoter/auto-copy/mainnet opened by this change.

| # | HOLD item | Implementation | Evidence |
|---|---|---|---|
| 1 | Canonical account origin tied to Google build, not Vercel redirect | `lib/gem-account-origin.ts`: Google build is the return target; confirmation lands `/sign-in?verified=1&return_to=<Google build>`, recovery `/reset-password?return_to=…`; `GEM_ACCOUNT_ORIGIN` env overrides origin; open-redirect values rejected | `tests/gem-phase01-hold.test.ts` canonical origin test; no `/copy-center` redirect in `lib/cloud-auth.ts` |
| 2 | Migration column grants; authoritative `account_state`/`progress` server only | `supabase/migrations/20261229_gem_phase1_hold_corrections.sql`: column grants on choice columns only; trigger recomputes progress/state; API rejects authoritative fields and omits them from writes | hold test (SQL grant assertions); live diverged (profile-complete/actor_id/country default); reconcile migration `20261229_gem_phase1_live_reconcile.sql` + `docs/PHASE1_LIVE_RECONCILE_VERIFICATION.sql` prepared, apply in `gem-copy-center` |
| 3 | Verification/status protected APIs | `GET /api/account/status`, `GET /api/account/verification` (401 anonymous, own account only, no enumeration) | route files + hold test; live signed-out check after deploy |
| 4 | Owner server auth MFA + audit fail closed | `lib/sentinel-access.ts`: owner UUID + `aal2` MFA + durable `gem_owner_audit` insert required; any failure denies (403 `owner_mfa_required` / 503 `owner_audit_unavailable`) | `tests/sentinel-owner-access.test.ts` MFA/audit test |
| 5 | PATCH/PUT align | `PATCH /api/profile` canonical, `PUT` identical alias; profile builder uses PATCH | hold test |
| 6 | Resume states + errors | `lib/gem-account-state.ts` state machine; auth page checks status on load and resumes; unverified-email, suspended, profile-incomplete, active, owner routes; inline errors, no fake success | hold test state machine |
| 7 | Realtime provenance | `lib/gem-provenance.ts`; market overview returns source/observedAt/receivedAt/ageSeconds/freshness; UI prints observed/received/fresh-stale; disconnected on failure | hold test provenance; live overview check after deploy |
| 8 | localStorage account-scoped, clear on switch | `lib/gem-local-scope.ts`; profile builder + auth clear other accounts' keys, own key `gem-profile-build:<accountId>` | hold test scoped clear |
| 9 | Leaderboard rights hold | `lib/gem-leaderboard-hold.ts`: dated 28 Dec 2026 snapshot, not live, no refresh/scrape, copy locked, notice shown | hold test; Google embed must show same notice (browser patch) |
| 10 | Evidence matrix | This file | — |

## Blockers / honest unknowns
- Supabase migrations `20261229_gem_phase1_profiles_gates.sql` and
  `20261229_gem_phase1_hold_corrections.sql` must be applied in project
  `gem-copy-center` before profile persistence, trigger authority and owner
  audit work live. Until then owner tools fail closed by design.
- Supabase Auth redirect allow-list must include the canonical account origin
  landing URLs (`/sign-in?verified=1…`, `/reset-password…`) or confirmation
  links fall back to the Supabase Site URL.
- Owner must enrol MFA (aal2) or owner tools stay closed; explicit env
  opt-outs `GEM_OWNER_MFA_REQUIRED=false` / `GEM_OWNER_AUDIT_REQUIRED=false`
  exist only for Leonard-approved break-glass, default is fail closed.
- Google embed Phase 0 cleanup + auth-link wiring + leaderboard notice need
  the live-browser editor route (parent); static embed cannot hold sessions.
- Real test account create → verify → profile → dashboard tap still needed.
