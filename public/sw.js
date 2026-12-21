// Offline support: everything is cached on first visit, so the game works without Wi-Fi.
const VERSION = 'little-rooms-__VERSION__';
const PRECACHE = [/*__PRECACHE__*/];
const scoped = (p) => new URL(p, self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE.map(scoped))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit ||
      fetch(req).catch(() => (req.mode === 'navigate' ? caches.match(scoped('./')) : Response.error()))),
  );
});
