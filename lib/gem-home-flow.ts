// Leonard flow 2026-12-28: homepage exploration highlighted first (live real
// market data), top-left page menu, scroll a little -> start investing /
// create / sign account, then signed-in app: top menu describing the whole
// app, bottom navigation of real services with explanations, profile below,
// portfolios after understanding. Homepage exploration is visible; the full
// app (trader detail, portfolio, copy tools) opens after account + profile.
export const HOME_FLOW_ORDER = [
  "explore-live-homepage",
  "top-left-page-menu",
  "start-investing-create-sign-in",
  "build-profile-in-live-data",
  "signed-in-app-top-menu",
  "bottom-service-navigation",
  "profile",
  "portfolio",
] as const;

export const TOP_LEFT_MENU = [
  { group: "Explore", items: [
    { href: "/desk", label: "Home — live exploration" },
    { href: "/desk/markets", label: "Markets" },
    { href: "/desk/live", label: "Live 15-minute markets" },
    { href: "/desk/copy-traders", label: "Copy Traders" },
    { href: "/desk/market-notes", label: "Market Economy notes" },
  ]},
  { group: "Features", items: [
    { href: "/desk/watchlist", label: "Watchlist" },
    { href: "/desk/paper-journal", label: "Paper Journal — $10 test" },
    { href: "/desk/proof", label: "Proof and receipts" },
    { href: "/desk/promoter", label: "Promoter root code" },
    { href: "/desk/learn", label: "Learn — Guardian gates" },
  ]},
  { group: "About the company", items: [
    { href: "/desk/support", label: "About GEM / Support" },
    { href: "/desk/disclosure", label: "Disclosure library" },
    { href: "/desk/security", label: "Security and privacy" },
    { href: "/desk/profile", label: "GEM identity profile" },
  ]},
] as const;

// After account: top menu that fully describes the app before portfolios.
export const APP_TOP_MENU = [
  { href: "/desk", label: "Home", body: "Your feed: live markets, traders you follow, movers and market notes." },
  { href: "/desk/markets", label: "Discover Markets", body: "Every pair with source, freshness and detail before any action." },
  { href: "/desk/copy-traders", label: "Copy Traders", body: "Complete profiles: strategy, drawdown, leverage, losses, costs, proof." },
  { href: "/desk/live", label: "Live", body: "Real-time BTC/SOL 15-minute markets, labelled source, final live version." },
  { href: "/desk/watchlist", label: "Watchlist", body: "People and markets you follow, saved on your device." },
  { href: "/desk/learn", label: "Learn", body: "Guardian $10/20 rule, fees and risk explained plainly." },
  { href: "/desk/disclosure", label: "Disclosure", body: "Who provides what, limits, eligibility — eToro-style library, GEM words." },
] as const;

// Bottom navigation: real services, each explained. Profile sits below them.
export const BOTTOM_SERVICES = [
  { href: "/desk", label: "Home", icon: "⌂", body: "Live exploration and your personalised feed." },
  { href: "/desk/markets", label: "Markets", icon: "◈", body: "Real prices, source and time on every pair." },
  { href: "/desk/copy-traders", label: "Copy", icon: "◎", body: "Risk-checked trader profiles; copy only in your own venue account." },
  { href: "/desk/live", label: "Live", icon: "●", body: "Real-time 15-minute market stream, final live version." },
  { href: "/desk/profile", label: "Profile", icon: "◉", body: "Your profile, identity badge, Main/Paper switch — below the services." },
] as const;

export const START_INVESTING = {
  heading: "Start investing — create or sign in to your account",
  body: "Explore the homepage freely. To open the full app — trader detail, portfolio and copy tools — create your account or sign in again, then build your profile in live market data. Start with only $10 in your own venue account, prove 20 closed trades net after fees, then decide. GEM holds no custody and promises no earnings.",
} as const;
