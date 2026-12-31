import type { NextConfig } from "next";

// Desk security headers (reviewed 2026-12-26, local batch).
// Desk pages load no third-party scripts, fonts, images or frames: client
// fetches are same-origin only, the only image is the local icon, and the
// service worker is same-origin. CSP therefore pins everything to 'self'.
// 'unsafe-inline' stays for script/style because Next.js App Router emits
// inline RSC bootstrap scripts and React inline styles; there is no
// 'unsafe-eval' in production (dev HMR needs it, so it is dev-only).
// frame-ancestors/object-src/base-uri/form-action are fully locked down.
const isProd = process.env.NODE_ENV === "production";
const deskCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isProd ? "" : " ws: wss:"}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "media-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const deskHeaders = [
  { key: "Content-Security-Policy", value: deskCsp },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()",
  },
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const noStore = [{ key: "Cache-Control", value: "private, no-store" }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // V7 preview routing (GPT candidate, assembled 2026-12-31): only when
  // GEM_V7_PUBLIC_ROUTING=1 at build/start, / and the exact V7 page serve the
  // approved V7 HTML from public/v7/. Default off: production routing and
  // the Google market entry are unchanged. Files must be supplied from the
  // GPT v7 worktree; without them these routes 404 in preview only.
  async rewrites() {
    if (process.env.GEM_V7_PUBLIC_ROUTING !== "1") return [];
    return { beforeFiles: [
      { source: "/", destination: "/v7/index.html" },
      { source: "/index.html", destination: "/v7/index.html" },
      { source: "/gem-crypto-desk-unified.html", destination: "/v7/gem-crypto-desk-unified.html" },
    ], afterFiles: [], fallback: [] };
  },
  poweredByHeader: false,
  typedRoutes: false,
  async redirects() {
    if (process.env.GEM_V7_PUBLIC_ROUTING !== "1") return [];
    return [{ source: "/desk/:path*", destination: "/", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" }
        ]
      },
      // Desk public pages + sub-pages (countries, traders, proof, notes).
      { source: "/desk", headers: deskHeaders },
      { source: "/desk/:path*", headers: deskHeaders },
      // Live Predict Mini App: Telegram webview + Coinbase websocket ticks.
      // Only this page may be framed (Telegram), connect to Coinbase WS,
      // and load Telegram's WebApp bridge script. Everything else locked.
      {
        source: "/desk/live",
        headers: [
          { key: "Content-Security-Policy", value: [
            "default-src 'self'",
            `script-src 'self' 'unsafe-inline' https://telegram.org${isProd ? "" : " 'unsafe-eval'"}`,
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "connect-src 'self' wss://ws-feed.exchange.coinbase.com",
            "frame-ancestors https://web.telegram.org https://*.telegram.org",
            "object-src 'none'", "base-uri 'self'", "form-action 'self'",
            ...(isProd ? ["upgrade-insecure-requests"] : []),
          ].join("; ") },
          { key: "X-Frame-Options", value: "ALLOWALL" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      // Owner admin and every Desk API response: never cached anywhere.
      { source: "/desk/admin", headers: noStore },
      { source: "/api/desk/:path*", headers: [...deskHeaders, ...noStore] },
      { source: "/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "Cache-Control", value: "private, no-store" }] },
    ];
  }
};

export default nextConfig;
