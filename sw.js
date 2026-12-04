/**
 * jVox AAC v5 — Service Worker
 * Cache-first strategy for offline support.
 * Bump CACHE_NAME when deploying new releases to force clients to refresh.
 */

// TEST COPY: johnlaz.github.io is shared by other apps, so only ever touch jvox-test caches
const CACHE_NAME = 'jvox-test-v5.7-offline1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './assets/jvox_summary.mp3',
  './manifest.json',
  './icon-48.png',
  './icon-72.png',
  './icon-96.png',
  './icon-128.png',
  './icon-192.png',
  './icon-256.png',
  './icon-384.png',
  './icon-512.png',
  
  './screenshot-splash.jpg',
  './screenshot-categories.jpg',
  './screenshot-wordbuilder.jpg',
  './screenshot-aura.jpg',
  './screenshot-regulate.jpg',
  './screenshot-wide.jpg',
];

// Allow the app to trigger immediate activation (e.g. "Update available" prompt)
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// ── Activate: purge old caches ───────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('jvox-test-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: cache-first, network fallback ─────────────────────────────────────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Pass through external API calls — never cache
  if (
    url.hostname === 'api.groq.com' ||
    url.hostname === 'nominatim.openstreetmap.org'
  ) return;

  // Network-first + cache for Google Fonts
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(event.request).then(cached => {
          const net = fetch(event.request).then(r => { if (r.ok) cache.put(event.request, r.clone()); return r; });
          return cached || net;
        })
      )
    );
    return;
  }

  // Cache-first for everything else (app shell, icons, sounds)
  const isPage = event.request.mode === 'navigate';
  event.respondWith(
    caches.open(CACHE_NAME).then(c => c.match(event.request, { ignoreSearch: isPage })).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || event.request.method !== 'GET') return response;
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return response;
      }).catch(() => isPage
        // Only a page may fall back to the app page; a missing sound or picture must fail as itself
        ? caches.open(CACHE_NAME).then(c => c.match('./index.html'))
        : Response.error());
    })
  );
});
