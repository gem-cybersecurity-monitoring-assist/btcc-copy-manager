# Desk dependency audit — local report, 2026-12-26

Local-only batch. Nothing was pushed, installed, upgraded or removed.
Vulnerability status is **unknown, not clean**: the live advisory checks
could not complete from this VM (details below), so this report records the
verified inventory and local hygiene only. Do not quote it as "no known
vulnerabilities".

## Verified inventory (from package.json + pnpm-lock.yaml)

- Package manager: `pnpm@10.28.0`, lockfileVersion 9.0, Node `>=24`
  (VM runs Node v24.22.1).
- Direct runtime dependencies (3): `next@16.4.5`, `react@19.2.4`,
  `react-dom@19.2.4`.
- Direct dev dependencies (4): `@types/node@^24.10.1` (locked 24.13.3),
  `@types/react@^19.2.7` (locked 19.2.18), `@types/react-dom@^19.2.3`
  (locked 19.2.4), `typescript@^5.9.3` (locked 5.9.3).
- Locked packages total: 19 unique name@version entries. Transitives:
  baseline-browser-mapping@2.11.16, caniuse-lite@1.0.30001809,
  client-only@0.0.1, csstype@3.2.3, detect-libc@2.1.2, nanoid@3.3.18,
  picocolors@1.1.1, postcss@8.5.23, scheduler@0.27.0, semver@7.8.5,
  sharp@0.35.5, source-map-js@1.2.2, styled-jsx@5.1.6, tslib@2.8.1,
  undici-types@7.18.2.
- Override in force: `source-map-js@1.2.2` pinned via pnpm overrides.
- Every lockfile resolution carries an integrity hash (60 `resolution:
  {integrity: …}` entries), so installs are hash-checked against the lock.
- Installed top-level tree in this VM: next, react, react-dom, typescript,
  @types only. No `preinstall`/`install`/`postinstall`/`prepare` scripts
  were found in the installed packages' package.json files scanned locally.
- Desk public pages add no client dependencies of their own: no third-party
  scripts, fonts, analytics or embeds (CSP in next.config.ts pins Desk
  routes to same-origin; see tests/desk-public-input-fuzz.test.ts).

## Advisory checks attempted

1. `pnpm audit` (via `npx -y pnpm@10.28.0 audit --json`): **blocked** —
   the registry proxy returned 403 `policy_denied` for
   `POST /-/npm/v1/security/audits`. No audit result was produced.
2. OSV querybatch (api.osv.dev) for the 19 locked versions: **did not
   complete** — the request timed out awaiting approval and was not
   retried. No OSV result was produced.

## Risk notes / next steps (need Leonard/parent approval)

- Re-run `pnpm audit` from an environment where the audit endpoint is
  allowed, or approve the OSV lookup, before any public launch. Until
  then treat advisory status as unverified.
- `sharp@0.35.5` is the only native-binary transitive (via Next image
  optimisation); Desk itself serves only the local SVG icon.
- Keep the surface this small: any new Desk dependency should come with a
  fresh audit run recorded here.
