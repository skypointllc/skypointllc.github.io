importScripts("./assets/paths.js");
const CACHE_NAME = "skypoint-field-training-v6";
const coursePages = new Set(Object.values(self.SKYPOINT_PATHS).map((name) =>
  new URL(name ? name + "/" : "./", self.registration.scope).pathname
));
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/training.css",
  "./assets/modules.js",
  "./assets/paths.js",
  "./assets/app.js",
  "./assets/skypoint-logo-white.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/individual-portrait-framing.svg",
  "./assets/indoor-digital-background-setup.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("skypoint-field-training-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (!coursePages.has(url.pathname.replace(/index\.html$/, ""))) return;
    event.respondWith(fetch(request).catch(async () =>
      (await caches.open(CACHE_NAME)).match("./index.html")
    ));
    return;
  }

  if (!CORE_ASSETS.some((file) => new URL(file, self.registration.scope).pathname === url.pathname)) return;
  event.respondWith(fetch(request).catch(async () =>
    (await caches.open(CACHE_NAME)).match(request, { ignoreSearch: true })
  ));
});
