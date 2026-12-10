// Küçük Şef – service worker
// Uygulamanın kendi dosyaları kurulumda önbelleğe alınır; CDN'den gelen kütüphaneler
// (Tone.js, MediaPipe, el modeli, piyano sesleri) ilk kullanımda önbelleğe alınır.
// Böylece bir kez internetle açıldıktan sonra uçak modunda bile çalışır.
const VERSION = "kucuk-sef-v3";
const APP_SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Önce önbellek, arkada güncelle (stale-while-revalidate)
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(e.request);
      const network = fetch(e.request)
        .then((res) => {
          if (res && (res.ok || res.type === "opaque")) cache.put(e.request, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
