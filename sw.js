const cacheName = "auto-ribas-v1";
const assets = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "192.png",
  "512.png",
  "app.webmanifest",
];
self.oninstall = (event) =>
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)));
self.onfetch = (event) => {
  if (event.request.method !== "GET") return;
  if (
    !assets.some(
      (path) => new URL(path, self.location).href === event.request.url,
    )
  )
    return;
  event.respondWith(
    fetch(event.request).catch(async () =>
      (await caches.open(cacheName)).match(event.request),
    ),
  );
};
