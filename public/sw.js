const version = "aisurix-public-v3";
const assets = [
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.svg",
  "/favicon.svg?v=3",
  "/instagram.png",
  "/linkedin.png",
  "/whatsapp.png",
  "/github.png",
  "/onur-turgut.jpg",
  "/manifest.webmanifest",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(assets))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("aisurix-public-") && key !== version)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const page = request.mode === "navigate" && ["/", "/en"].includes(url.pathname);
  const asset = assets.includes(url.pathname) || url.pathname.startsWith("/_next/static/");
  if (!page && !asset) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const key = page ? url.pathname : request;
      if (!page) {
        const cached = await cache.match(key);
        if (cached) return cached;
      }
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(key, response.clone());
        return response;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
