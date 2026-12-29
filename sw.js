const CACHE = 'mme-karima-v5';
const SHELL = [
  './',
  './index.html',
  './assets/styles.css?v=8',
  './assets/app-core.js?v=8',
  './assets/dict-data.js?v=8',
  './assets/app-views.js?v=8',
  './assets/app-teacher.js?v=8',
  './assets/app-owner.js?v=8',
  './assets/manifest.webmanifest',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Cache /api/content with network-first + offline fallback
  if (url.pathname.endsWith('/api/content')) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Cache PDFs & Voice Notes (non-range) for offline study once opened
  if ((url.pathname.endsWith('/api/pdf') || url.pathname.endsWith('/api/voice')) && !req.headers.has('range')) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
        return res;
      }))
    );
    return;
  }

  // Skip other API or cross-origin dynamic requests
  if (url.pathname.includes('/api/') || url.origin !== self.location.origin) return;

  // Stale-while-revalidate for fast instant shell
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
