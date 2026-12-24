const CACHE_NAME = "wemisora-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        ASSETS.map(async (asset) => {
          const response = await fetch(asset, { cache: "no-store" });
          if (response.ok) {
            await cache.put(asset, response);
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navegaciones HTML: network-first con fallback a caché
  if (event.request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(event.request);
          if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put("./index.html", networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await caches.match("./index.html");
          return cached || new Response("Sin conexión", { status: 503 });
        }
      })()
    );
    return;
  }

  // Recursos estáticos del mismo origen: stale-while-revalidate
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);

      const networkPromise = fetch(event.request)
        .then(async (response) => {
          if (response && response.status === 200 && response.type === "basic") {
            await cache.put(event.request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      return cached || (await networkPromise) || new Response("", { status: 504 });
    })()
  );
});
