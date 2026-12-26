# Desk dark/light contrast audit — 2026-12-26 (local, not pushed)

Method: WCAG 2.x relative-luminance ratios computed in `lib/desk-contrast.ts`
for every foreground/background pair in `src/app/desk/desk.css`, light scheme
plus the new `prefers-color-scheme: dark` scheme. Thresholds: normal text
4.5:1 (AA), large text and non-text UI (focus outline, meaningful borders,
gate fill) 3:1. Re-run any time: `node scripts/desk-contrast-audit.mjs`
(exits non-zero on any failure; also asserted in
`tests/desk-i18n-contrast-print-shortcuts.test.ts`).

## Finding fixed in this batch
- Focus outline was `#f59e0b` on white = **2.15:1 — FAIL** for non-text 3:1.
  Changed to `#b45309` = 5.02:1 on white, 3.47:1 on the dark hero — PASS both.
  Dark scheme focus is `#fbbf24` on `#0b1220` = 11.22:1.
- Decorative card border `#bfdbfe` on white (1.42:1) carries no meaning alone
  (cards are identified by heading/background), so it is not in the audited
  pairs; input borders that do carry meaning pass at 4.76:1 light / 7.3:1 dark.
- Disabled buttons use reduced opacity; WCAG exempts inactive components,
  and disabled state is also conveyed by cursor + label context.

## Results
| Scheme | Pair | Colours | Ratio | Threshold | Result |
|---|---|---|---|---|---|
| light | body text on panel | #0f172a on #ffffff | 17.85:1 | 4.5:1 | PASS |
| light | hero heading on gradient dark end | #ffffff on #071a33 | 17.43:1 | 3:1 | PASS |
| light | hero heading on gradient light end | #ffffff on #0b3b5e | 11.66:1 | 3:1 | PASS |
| light | eyebrow on gradient light end | #bae6fd on #0b3b5e | 8.78:1 | 4.5:1 | PASS |
| light | lede/disclosure on gradient light end | #dbeafe on #0b3b5e | 9.55:1 | 4.5:1 | PASS |
| light | action pill text | #111827 on #facc15 | 11.58:1 | 4.5:1 | PASS |
| light | card label / link on panel | #075985 on #ffffff | 7.56:1 | 4.5:1 | PASS |
| light | button text | #ffffff on #075985 | 7.56:1 | 4.5:1 | PASS |
| light | input placeholder | #475569 on #ffffff | 7.58:1 | 4.5:1 | PASS |
| light | chain text | #075985 on #eff6ff | 6.95:1 | 4.5:1 | PASS |
| light | table header | #0f172a on #eff6ff | 16.4:1 | 4.5:1 | PASS |
| light | offline notice | #78350f on #fffbeb | 8.75:1 | 4.5:1 | PASS |
| light | footer text | #dbeafe on #071a33 | 14.29:1 | 4.5:1 | PASS |
| light | details/pre body | #0f172a on #f8fafc | 17.06:1 | 4.5:1 | PASS |
| light | focus outline on panel | #b45309 on #ffffff | 5.02:1 | 3:1 | PASS |
| light | focus outline on hero | #b45309 on #071a33 | 3.47:1 | 3:1 | PASS |
| light | gate fill on track | #0369a1 on #e2e8f0 | 4.81:1 | 3:1 | PASS |
| light | input border on panel | #64748b on #ffffff | 4.76:1 | 3:1 | PASS |
| dark | dark body on page | #e2e8f0 on #0b1220 | 15.19:1 | 4.5:1 | PASS |
| dark | dark body on panel | #e2e8f0 on #111c2e | 13.86:1 | 4.5:1 | PASS |
| dark | dark link/label on panel | #7dd3fc on #111c2e | 10.25:1 | 4.5:1 | PASS |
| dark | dark chain text | #bae6fd on #0c2a44 | 11.06:1 | 4.5:1 | PASS |
| dark | dark input text | #f1f5f9 on #0b1220 | 17.09:1 | 4.5:1 | PASS |
| dark | dark input placeholder | #94a3b8 on #0b1220 | 7.3:1 | 4.5:1 | PASS |
| dark | dark table header | #e2e8f0 on #0c2a44 | 11.91:1 | 4.5:1 | PASS |
| dark | dark details body | #e2e8f0 on #0f1a2b | 14.16:1 | 4.5:1 | PASS |
| dark | dark offline notice | #fde68a on #451a03 | 12.03:1 | 4.5:1 | PASS |
| dark | dark button text | #ffffff on #0369a1 | 5.93:1 | 4.5:1 | PASS |
| dark | dark focus outline on page | #fbbf24 on #0b1220 | 11.22:1 | 3:1 | PASS |
| dark | dark gate fill on track | #38bdf8 on #1e293b | 6.83:1 | 3:1 | PASS |
| dark | dark input border | #94a3b8 on #0b1220 | 7.3:1 | 3:1 | PASS |

All pairs pass WCAG AA thresholds.
