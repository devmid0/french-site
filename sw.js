const CACHE = 'mme-karima-v10';
const SHELL = [
  './',
  './index.html',
  './assets/styles.css?v=12',
  './assets/app-core.js?v=12',
  './assets/dict-data.js?v=12',
  './assets/app-views.js?v=12',
  './assets/app-teacher.js?v=12',
  './assets/app-owner.js?v=12',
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

  // Cache /api/content and /api/leaderboard with network-first + offline fallback
  if (url.pathname.endsWith('/api/content') || url.pathname.endsWith('/api/leaderboard')) {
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

  // Cache PDFs, Voice Notes, & French TTS Audio (non-range) for offline study once opened
  if ((url.pathname.endsWith('/api/pdf') || url.pathname.endsWith('/api/voice') || url.pathname.endsWith('/api/tts')) && !req.headers.has('range')) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
        return res;
      }))
    );
    return;
  }

  // Cache Google Fonts & Tesseract OCR CDN assets offline once loaded
  if (url.origin !== self.location.origin) {
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.jsdelivr.net') {
      e.respondWith(
        caches.match(req).then(hit => {
          const net = fetch(req).then(res => {
            if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
            return res;
          }).catch(() => hit);
          return hit || net;
        })
      );
    }
    return;
  }

  // Skip dynamic API routes other than cached ones above
  if (url.pathname.includes('/api/')) return;

  // Network-first for HTML/navigation so new deployments appear immediately on first load
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(new Request(req, { cache: 'no-cache' }))
        .then(res => {
          if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }) || caches.match('./index.html'))
    );
    return;
  }

  // Stale-while-revalidate for versioned JS/CSS/manifest assets
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
