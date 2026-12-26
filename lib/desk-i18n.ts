// Desk i18n string extraction. English is the source of truth.
// Nigeria Pidgin (pcm-NG) is a DRAFT, UNREVIEWED translation: it must be
// reviewed by a fluent Nigerian Pidgin speaker before any public launch,
// and where it conflicts with the English text, the English text controls.
// Legal/terms/rebate wording is intentionally NOT translated here.
export const DESK_LOCALES = [
  { id: "en", label: "English", status: "source" },
  { id: "pcm-NG", label: "Nigeria Pidgin (draft — unreviewed)", status: "draft-unreviewed" },
] as const;
export type DeskLocale = (typeof DESK_LOCALES)[number]["id"];
export const PIDGIN_DRAFT_NOTICE =
  "Nigeria Pidgin draft — unreviewed translation. English text controls if there is any conflict. Terms, privacy, risk and rebate wording stay in English until reviewed.";
export const PIDGIN_DRAFT_NOTICE_PCM =
  "Na draft Nigeria Pidgin be dis — dem never review am finish. If e no match di English, na English be di correct one. Terms, privacy, risk and rebate talk go remain for English until dem review am.";

export const DESK_STRINGS = {
  en: {
    "hero.lede": "Unified online crypto platform. Mitigate risk of losing. Test and understand first. $10 start, genuine rebate benefit, no false-hope hook.",
    "hero.disclosure": "Affiliate disclosure: GEM may earn commission. No custody, no guaranteed profit, no public auto-copy.",
    "nav.start": "Start",
    "nav.scorecard": "Scorecard",
    "nav.proof": "Proof",
    "nav.terms": "Terms",
    "engine.viral.title": "Viral engine",
    "engine.viral.body": "People recommending people: root code, child code, promoters, country captains, instant rebate receipt, share cards. Fast spread, genuine benefit.",
    "engine.asset.title": "Asset-return engine",
    "engine.asset.body": "Bring back assets and value in a given time: $10 test, Market Economy, scorecard, Guardian, Proof League, receipt and rebate. No false-hope hook.",
    "search.title": "Find your section — search / filter",
    "search.body": "Search every Desk section, or filter by category. Results link to the section or detail page; searching sends nothing and changes nothing.",
    "security.neverAsk": "Admins never DM first; never ask seed, private key, password or OTP.",
    "security.unknownBlocks": "Unknown risk blocks eligible.",
    "root.title": "Root promo code",
    "root.body": "Your code is root. Child code spreads, parent override and root override stay recorded. Child codes are created only inside GEM ledger and cannot detach.",
    "root.chain": "Code chain: {chain}",
    "share.title": "Share pack generator — approved records only",
    "share.noPromise": "No income promise, no false-hope hook, official links only.",
    "share.print": "Print share card",
    "promoter.applyTitle": "Apply for a child code — promoter application",
    "promoter.noPromise": "Applying does not promise income, payout, rebate percentage or a child code.",
    "receipt.rule": "Receipt rule: source record first, publish second. No invented receipt, no cropped winner-only proof, no rebate percentage until the venue confirms it in writing.",
    "proof.gate": "Scale only after 20 closed trades net positive after fees, funding and profit-share, plus Leonard review.",
    "support.officialOnly": "Official links only from this Desk page. Admins never DM first.",
    "footer.education": "Education and tools only, not financial advice. No guaranteed profit.",
    "keyboard.title": "Keyboard shortcuts",
    "keyboard.open": "Keyboard shortcuts (?)",
    "language.label": "Language",
  },
  "pcm-NG": {
    "hero.lede": "One crypto platform for online. Make we reduce risk of loss. Test am, understand am first. Start with $10, genuine rebate benefit, no false-hope hook.",
    "hero.disclosure": "Affiliate disclosure: GEM fit earn commission. No custody, no guaranteed profit, no public auto-copy.",
    "nav.start": "Start",
    "nav.scorecard": "Scorecard",
    "nav.proof": "Proof",
    "nav.terms": "Terms",
    "engine.viral.title": "Viral engine",
    "engine.viral.body": "People dey recommend people: root code, child code, promoters, country captains, instant rebate receipt, share cards. E dey spread fast, with genuine benefit.",
    "engine.asset.title": "Asset-return engine",
    "engine.asset.body": "Bring back asset and value for di time wey dem give: $10 test, Market Economy, scorecard, Guardian, Proof League, receipt and rebate. No false-hope hook.",
    "search.title": "Find your section — search / filter",
    "search.body": "Search every Desk section, or filter by category. Result go link you go di section or detail page; search no dey send anything, e no dey change anything.",
    "security.neverAsk": "Admins no dey DM first; dem no go ever ask seed, private key, password or OTP.",
    "security.unknownBlocks": "If risk no clear, e no fit eligible.",
    "root.title": "Root promo code",
    "root.body": "Your code na root. Child code dey spread, parent override and root override go remain for record. Na only inside GEM ledger dem dey create child code, e no fit detach.",
    "root.chain": "Code chain: {chain}",
    "share.title": "Share pack generator — na only approved records",
    "share.noPromise": "No income promise, no false-hope hook, na only official links.",
    "share.print": "Print share card",
    "promoter.applyTitle": "Apply for child code — promoter application",
    "promoter.noPromise": "To apply no mean say income, payout, rebate percentage or child code don sure.",
    "receipt.rule": "Receipt rule: source record first, publish second. No invented receipt, no cropped winner-only proof, no rebate percentage until di venue confirm am for writing.",
    "proof.gate": "Scale only after 20 closed trades wey net positive after fees, funding and profit-share, plus Leonard review.",
    "support.officialOnly": "Na only official links from dis Desk page. Admins no dey DM first.",
    "footer.education": "Na education and tools only, no be financial advice. No guaranteed profit.",
    "keyboard.title": "Keyboard shortcuts",
    "keyboard.open": "Keyboard shortcuts (?)",
    "language.label": "Language",
  },
} as const;
export type DeskStringKey = keyof (typeof DESK_STRINGS)["en"];

function isDeskLocale(v: string): v is DeskLocale {
  return DESK_LOCALES.some((l) => l.id === v);
}
export function deskString(locale: string, key: DeskStringKey, vars: Record<string, string> = {}): string {
  const table = isDeskLocale(locale) ? DESK_STRINGS[locale] : DESK_STRINGS.en;
  let out: string = (table as Record<string, string>)[key] ?? DESK_STRINGS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
}
export function missingStringKeys(locale: DeskLocale): string[] {
  return Object.keys(DESK_STRINGS.en).filter((k) => !(k in DESK_STRINGS[locale]) || !DESK_STRINGS[locale][k as DeskStringKey]);
}
export function localeStatus(locale: string): string {
  return DESK_LOCALES.find((l) => l.id === locale)?.status ?? "source";
}
