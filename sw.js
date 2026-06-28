/* Scene Attendance Marking Key — service worker.
   Cache-first app shell so it works fully offline once visited.
   Bump CACHE when you change any asset. */
const CACHE = 'scene-marking-key-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './assets/fonts.css',
  './assets/favicon.svg', './assets/icon-180.png', './assets/icon-192.png', './assets/icon-512.png',
  './assets/fonts/space-grotesk-500.woff2', './assets/fonts/space-grotesk-600.woff2', './assets/fonts/space-grotesk-700.woff2',
  './assets/fonts/ibm-plex-sans-400.woff2', './assets/fonts/ibm-plex-sans-500.woff2', './assets/fonts/ibm-plex-sans-600.woff2',
  './assets/fonts/ibm-plex-mono-400.woff2', './assets/fonts/ibm-plex-mono-500.woff2', './assets/fonts/ibm-plex-mono-600.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(resp => {
      try {
        if (new URL(e.request.url).origin === location.origin) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
      } catch (_) {}
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});
