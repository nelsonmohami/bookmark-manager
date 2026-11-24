/* Bookmark Manager service worker. Plain JS, served as-is from /sw.js. */
const VERSION = "v1";
const STATIC_CACHE = `bm-static-${VERSION}`;
const PAGE_CACHE = `bm-pages-${VERSION}`;
const API_CACHE = `bm-api-${VERSION}`;
const ALL_CACHES = [STATIC_CACHE, PAGE_CACHE, API_CACHE];
const OFFLINE_URL = "/offline";

// Never cached: auth endpoints and the auth pages.
const NO_CACHE_PATHS = [/^\/api\/auth\//, /^\/login/, /^\/signup/];
const CACHEABLE_API = [/^\/api\/bookmarks/, /^\/api\/tags/];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("bm-") && !ALL_CACHES.includes(k)).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// The page asks us to wipe user data on sign out, and to activate an update.
self.addEventListener("message", (event) => {
  if (event.data === "CLEAR_USER_DATA") {
    event.waitUntil(Promise.all([caches.delete(PAGE_CACHE), caches.delete(API_CACHE)]));
  }
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function networkFirst(request, cacheName, fallbackToOfflinePage) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    // Skip redirects (e.g. signed-out users bounced to /login) so we never cache the wrong page.
    if (response.ok && !response.redirected) cache.put(request, response.clone());
    return response;
  } catch {
    const hit = await cache.match(request);
    if (hit) return hit;
    if (fallbackToOfflinePage) {
      const offline = await caches.match(OFFLINE_URL);
      if (offline) return offline;
    }
    return Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(API_CACHE);
  const hit = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok && !response.redirected) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (hit) {
    network.catch(() => {});
    return hit;
  }
  return (await network) ?? Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (NO_CACHE_PATHS.some((re) => re.test(url.pathname))) return;

  // Next client-side data requests share URLs with the HTML, so leave them alone.
  // If offline, Next falls back to a full navigation, which we handle below.
  if (request.headers.has("RSC")) return;

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (CACHEABLE_API.some((re) => re.test(url.pathname))) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, PAGE_CACHE, true));
  }
});
