// Cache policy revision. Activate by deleting only this app's retired caches.
// This worker never stores a Next.js document, Flight response or build asset.
const POLICY_VERSION = "2";
const RETIRED_CACHE = /^(gem-desk-shell-|btcc-live-manager-)/;

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter((name) => RETIRED_CACHE.test(name)).map((name) => caches.delete(name)));
  await self.clients.claim();
})()));

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }
  if (request.method !== "GET") return;
  const isFlight = request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
  if (request.mode !== "navigate" && !isFlight) return;

  event.respondWith(fetch(request, { cache: "no-store" }).catch((error) => {
    if (request.mode !== "navigate" || url.pathname !== "/desk") throw error;
    return new Response(
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Desk offline</title><main><h1>GEM Crypto Desk is offline</h1><p>Reconnect to load the current Desk. No exchange action was taken.</p><a href="/desk">Try again</a></main></html>',
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-GEM-Offline-Policy": POLICY_VERSION } },
    );
  }));
});
