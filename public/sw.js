// GEM Desk PWA offline shell. Financial/owner/API data is NEVER cached:
// /api/* and non-GET always go to network no-store. Only the public /desk
// shell + static assets are cached so the installed app opens offline with
// an honest stale-shell notice from the page itself.
const CACHE = "gem-desk-shell-v1";
const SHELL = ["/desk", "/icon.svg", "/icon-192", "/icon-512", "/manifest.webmanifest"];
self.addEventListener("install", (event) => event.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map((u) => c.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name !== CACHE && (name.startsWith("btcc-live-manager-") || name.startsWith("gem-desk-shell-"))) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.pathname.startsWith("/api/") || url.origin !== self.location.origin) {
    event.respondWith(fetch(event.request, { cache: "no-store" }));
    return;
  }
  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      try { return await fetch(event.request); }
      catch { return (await caches.match("/desk")) || Response.error(); }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(event.request);
    if (hit) return hit;
    const res = await fetch(event.request);
    if (res.ok && (url.pathname.startsWith("/_next/static/") || /\.(png|svg|ico|css|js|woff2?)$/.test(url.pathname))) {
      const c = await caches.open(CACHE); c.put(event.request, res.clone());
    }
    return res;
  })());
});
