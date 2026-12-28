import { TELEGRAM_BOT_LINK, TELEGRAM_GROUP_LINK } from "./desk-freshness.ts";
import { ANNOUNCEMENTS_URL } from "./telegram-handler.ts";

// Digital identity trust wall — homepage first screen.
// Honesty rule: items Leonard stated on voice 2026-12-27 that we have not
// independently verified live are labelled "Leonard-stated", never shown as
// platform-verified. No NFT value, income or eligibility promise.
export const IDENTITY_ITEMS = [
  { id: "base", platform: "Base · Coinbase Wallet", handle: "allianceforward.base.eth", detail: "Base identity handle confirmed include by owner 2026-12-28. Base NFT proof unconfirmed — no value claim.", status: "Confirmed include 2026-12-28; NFT proof unconfirmed", href: "https://www.coinbase.com/ens/allianceforward.base.eth" },
  { id: "phantom", platform: "Phantom", handle: "@GemFirmassist", detail: "Verified Phantom social profile (purple badge, screenshot 2026-12-28): cybersecurity + manual/digital assets management; X GemFirmassist, TikTok alliance.trust.re linked; joined Aug 2026; no open positions shown.", status: "Screenshot-verified 2026-12-28", href: "https://phantom.com" },
  { id: "farcaster", platform: "Farcaster", handle: "@lendawn", detail: "Farcaster profile screenshot 2026-12-28: tech/trivia/trader/developer; X GemFirmassist linked; 29 following, 2 followers, no casts yet. Both voting NFTs screenshot-verified: (1) Network School Farcaster client, 'I VOTED FOR Network School Farcaster', Token ID 3324920, Chain Base; (2) Network Code v2, 'I VOTED FOR FARCASTER FRONTIER', Token ID 3324920, Chain Base. Participation proof only, no value claim.", status: "Handle + both voting NFTs screenshot-verified 2026-12-28", href: "https://farcaster.xyz" },
  { id: "telegram-bot", platform: "Telegram bot", handle: "@gem_crypto_desk_bot", detail: "Official helper bot: /live, /menu, Guardian $10 check, proof, support. Never send seed phrase, OTP or password.", status: "Live-verified 2026-12-27", href: TELEGRAM_BOT_LINK },
  { id: "telegram-announcements", platform: "Telegram announcements", handle: "t.me/gemcryptodeskannouncements", detail: "Official announcements channel, confirmed include by owner 2026-12-28.", status: "Verified public listing 2026-12-28", href: ANNOUNCEMENTS_URL },
  { id: "telegram-group", platform: "Telegram group", handle: "GEM Crypto Desk group", detail: "Official discussion group. The separate announcements channel is listed under Official links. Admins never DM first.", status: "Live-verified 2026-12-27", href: TELEGRAM_GROUP_LINK },
  { id: "tiktok", platform: "TikTok", handle: "@alliance.trust.re", detail: "Official GEM TikTok Shop handle, confirmed include by owner 2026-12-28.", status: "Confirmed include 2026-12-28; corroborated on Phantom profile screenshot", href: "https://www.tiktok.com/@alliance.trust.re" },
  { id: "x", platform: "X", handle: "@GemFirmassist", detail: "Official GEM X account. Verify every other handle against this page.", status: "Corroborated on Phantom + Farcaster screenshots 2026-12-28", href: "https://x.com/GemFirmassist" },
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

// Leonard approved badge wording 2026-12-28 — build into preview only.
// Identity/participation proof only; no value, resale, earnings or
// investment claim. Base NFT proof stays labelled unconfirmed.
export const IDENTITY_BADGE = {
  heading: "Verified source first",
  lead: "GEM Crypto Desk identity — know who we are before you explore. Handles only; verify every lookalike against this badge.",
  order: ["phantom", "farcaster", "base", "tiktok", "x", "telegram-bot", "telegram-announcements", "telegram-group"],
  note: "Identity and participation proof only. No value, resale, earnings or investment claim is made for any NFT. Base / Coinbase Wallet allianceforward.base.eth is confirmed include; Base NFT proof is unconfirmed and is not shown as verified proof.",
} as const;
