// Digital identity trust wall — homepage first screen.
// Honesty rule: items Leonard stated on voice 2026-12-27 that we have not
// independently verified live are labelled "Leonard-stated", never shown as
// platform-verified. No NFT value, income or eligibility promise.
export const IDENTITY_ITEMS = [
  { id: "base", platform: "Base · Coinbase Wallet", handle: "allianceforward.base.eth", detail: "Base name + NFT held in the GEM Base wallet — onchain identity badge.", status: "Leonard-stated 2026-12-27; live wallet check pending", href: "https://www.coinbase.com/ens/allianceforward.base.eth" },
  { id: "phantom", platform: "Phantom", handle: "Verified Phantom account", detail: "Verified account; Predict live preview runs on the same 15-minute markets Phantom shows (Kalshi).", status: "Leonard-stated verified 2026-12-27", href: "https://phantom.com" },
  { id: "farcaster", platform: "Farcaster", handle: "2 voting NFTs", detail: "Community voting: which trader, which market, which country next; promoter/captain eligibility.", status: "Leonard-stated 2026-12-27; live check pending", href: "https://farcaster.xyz" },
  { id: "telegram-bot", platform: "Telegram bot", handle: "@gem_crypto_desk_bot", detail: "Official helper bot: /live, /menu, Guardian $10 check, proof, support. Never send seed phrase, OTP or password.", status: "Live-verified 2026-12-27", href: "https://t.me/gem_crypto_desk_bot" },
  { id: "telegram-group", platform: "Telegram group", handle: "GEM Crypto Desk group + @gemcryptodeskannouncements", detail: "Official group (Start Here pinned route) and announcements channel. Admins never DM first.", status: "Live-verified 2026-12-27", href: "https://t.me/gemcryptodeskannouncements" },
  { id: "x", platform: "X", handle: "@GemFirmassist", detail: "Official GEM X account. Verify every other handle against this page.", status: "On record since 2026-12-05", href: "https://x.com/GemFirmassist" },
] as const;

export const WHO_WE_ARE =
  "GEM Crypto Desk by GEM Cybersecurity-Monitoring Assist: one automated earning flow — live market preview, signal check, trader scorecard, Guardian $10 test first, proof receipts, root promoter code. Security and privacy attached, genuine benefit, no false-hope hook. Know who we are first, then explore.";

export type DeskCountry = "NG" | "US";
export const COUNTRY_STORAGE_KEY = "gem-desk-country";
export const COUNTRIES: Record<DeskCountry, { label: string; language: string; rules: string; payment: string; detailHref: string }> = {
  NG: {
    label: "Nigeria",
    language: "Plain English first; Pidgin explanations only when reviewed.",
    rules: "Confirm your own lawful funding route and venue eligibility before any deposit. Never use another person's bank, card or account. Borrowed money is never trading money.",
    payment: "Naira/dollar moves, transfer delays and fees change the real result — $10 test first, understand before scaling.",
    detailHref: "/desk/countries/nigeria",
  },
  US: {
    label: "USA",
    language: "Plain U.S. English, affiliate disclosure and risk warning on every share.",
    rules: "Check state/venue eligibility, tax records and your own bank/card rules before funding. No VPN or false residency to bypass restrictions.",
    payment: "Crypto is volatile; leverage can liquidate quickly. Education/tools only, not financial advice.",
    detailHref: "/desk/countries/usa",
  },
};
export function parseCountry(v: string | null | undefined): DeskCountry {
  return v === "US" ? "US" : "NG";
}

// Funding route in app flow: user funds their OWN Coinbase Wallet with fiat
// where Coinbase offers it; GEM processes no payment and holds no funds.
export const FUNDING_ROUTE = {
  title: "Fund your own wallet — Coinbase Wallet fiat option",
  body: "Where Coinbase offers fiat purchase in your country/state, buy in your own Coinbase Wallet (allianceforward.base.eth is GEM's Base identity; your wallet stays yours), then move only your $10 test amount to your chosen venue after Guardian check. GEM processes no payment, holds no funds, never asks seed phrase/OTP/password.",
  eligibility: "Eligibility labelled: fiat purchase availability, fees, limits and ID checks are Coinbase's, by country/state. Nigeria/USA rules differ — check in Coinbase before funding; no VPN or false residency.",
  href: "https://www.coinbase.com/wallet",
} as const;
