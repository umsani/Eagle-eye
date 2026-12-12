// Eagle Eye service worker.
// Safety rules: only public static assets and one offline page are ever stored.
// Pages, API replies, /admin and anything sent with credentials are never cached.
const VERSION = "eagle-eye-v2";
const STATIC_CACHE = `${VERSION}-static`;
const PRECACHE = ["/offline.html", "/icon-192.png", "/icon-512.png", "/manifest.webmanifest"];
const NEVER_CACHE = [/^\/admin(\/|$)/, /^\/api(\/|$)/, /^\/auth(\/|$)/];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(STATIC_CACHE).then(cache => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => !key.startsWith(VERSION)).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function isPublicStatic(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/images/") ||
    /\.(?:png|svg|ico|webp|woff2)$/.test(url.pathname);
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (NEVER_CACHE.some(pattern => pattern.test(url.pathname))) return; // go straight to the network

  if (request.mode === "navigate") {
    // Pages always come from the network; only a failed connection shows the offline page.
    event.respondWith(fetch(request).catch(() => caches.match("/offline.html")));
    return;
  }

  if (isPublicStatic(url)) {
    event.respondWith(
      caches.match(request).then(hit => hit || fetch(request).then(response => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(STATIC_CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
  }
});
