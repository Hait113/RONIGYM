const CACHE_NAME = "ronigym-v4-4";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=4.4",
  "./manifest.json",
  "./icon.png",
  "./js/main.js?v=4.4",
  "./js/defaults.js",
  "./js/store.js",
  "./js/progression.js",
  "./js/timer.js",
  "./js/charts.js",
  "./js/ui.js",
  "./js/views/home.js",
  "./js/views/workout.js",
  "./js/views/progress.js",
  "./js/views/grip.js",
  "./js/views/settings.js"
];

self.addEventListener("install", ev => {
  ev.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", ev => {
  if (ev.request.method !== "GET") return;
  const url = new URL(ev.request.url);
  if (url.origin !== self.location.origin) return;

  ev.respondWith(
    fetch(ev.request)
      .then(resp => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(ev.request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(ev.request, { ignoreSearch: true }))
  );
});
