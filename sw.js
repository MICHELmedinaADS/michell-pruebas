const CACHE_NAME = "cctvcomshop-shell-v27";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.html",
  "./app.css",
  "./app.js",
  "./selfie-guide.js",
  "./session-timeout.js",
  "./manifest.json",
  "./pwa.js",
  "./assets/cctvcomshop-logo.png",
  "./assets/favicon.png",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/hero-ecommerce.jpg",
  "./assets/bento-catalog.jpg",
  "./assets/bento-commerce.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\/(admin\.html|admin\.js|admin\.css|supabase-config\.js|selfie-guide\.js)$/i.test(url.pathname)) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("./app.html") || caches.match("./index.html")))
  );
});
