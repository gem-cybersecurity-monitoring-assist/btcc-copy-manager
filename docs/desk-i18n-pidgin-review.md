# Desk i18n — Nigeria Pidgin draft review checklist (local, not pushed)

Status: **DRAFT — UNREVIEWED.** Strings live in `lib/desk-i18n.ts`
(`en` source of truth, `pcm-NG` draft). The Desk language selector labels it
"Nigeria Pidgin (draft — unreviewed)" and shows a notice in both languages:
English controls on any conflict. Terms, privacy, risk and rebate wording are
intentionally **not** translated and stay in English until reviewed.

Extracted so far (key UI strings): hero lede/disclosure, nav, both engines,
search, security never-ask/unknown-blocks, root code + chain, share pack,
promoter application no-promise, receipt rule, proof gate, support
official-only, footer education line, keyboard help, language label.
Key parity is test-asserted (`missingStringKeys` empty for both locales);
unknown locales fall back to English.

## Before removing the "unreviewed" label
- [ ] Fluent Nigerian Pidgin speaker reviews every `pcm-NG` string for meaning,
      tone and regional neutrality (avoid slang that reads as hype).
- [ ] Financial terms checked one by one: commission, rebate, custody,
      eligible, drawdown/leverage if later extracted — keep English term +
      plain explanation where Pidgin has no settled equivalent.
- [ ] No string promises income/profit or softens a risk warning vs English.
- [ ] Leonard approves the reviewed wording; only then change locale status
      in `DESK_LOCALES` and drop the draft notice.
- [ ] Legal/terms/rebate translation, if ever wanted, is a separate reviewed
      task — never machine-guessed.
