/**
 * jVox AAC v5 — Service Worker
 * Cache-first strategy for offline support.
 * Bump CACHE_NAME when deploying new releases to force clients to refresh.
 */

// TEST COPY: johnlaz.github.io is shared by other apps, so only ever touch jvox-test caches
const CACHE_NAME = 'jvox-test-v5.7-natural5';

// Recorded phrases live in their own cache so app updates never throw them away
const CLIP_CACHE = 'jvoxtest-clips';

// The large voice engine files have their own cache too, and are only fetched if someone sets that voice up
const ENGINE_CACHE = 'jvoxtest-engine';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './assets/app-icon.jpg',
  './assets/jvox_summary.mp3',
  './voices/index.json',
  './voice-engine.js',
  './fonts/atkinson-400.woff2',
  './fonts/atkinson-700.woff2',
  './fonts/fredoka-500.woff2',
  './fonts/fredoka-600.woff2',
  './fonts/fredoka-700.woff2',
  './fonts/playfair-400.woff2',
  './fonts/playfair-600.woff2',
  './fonts/playfair-700.woff2',
  './icon-48.png',
  './icon-72.png',
  './icon-96.png',
  './icon-128.png',
  './icon-192.png',
  './icon-256.png',
  './icon-384.png',
  './icon-512.png',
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
      // 'reload' skips the browser's own cache so a new version is really new
      .then(cache => cache.addAll(PRECACHE_URLS.map(u => new Request(u, { cache: 'reload' }))))
      // No skipWaiting: an update must never reload the app in the middle of a conversation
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

  // Pass through anything from another site — never cache it here
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/voices/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(serveClip(event.request));
    return;
  }

  if (url.pathname.includes('/vendor/')) {
    event.respondWith(caches.open(ENGINE_CACHE).then(async c => {
      const have = await c.match(event.request);
      if (have) return have;
      const response = await fetch(event.request);
      if (response.status === 200) await c.put(event.request, response.clone());
      return response;
    }));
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

// Audio players often ask for part of a file, so answer ranges from the stored copy
async function serveClip(request) {
  const cache = await caches.open(CLIP_CACHE);
  let full = await cache.match(request.url);
  if (!full) {
    try { full = await fetch(request.url); } catch (e) { return Response.error(); }
    if (full.status !== 200) return full;
    await cache.put(request.url, full.clone());
  }
  const range = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!range) return full;
  const data = await full.arrayBuffer();
  const start = Number(range[1]);
  const end = range[2] ? Math.min(Number(range[2]), data.byteLength - 1) : data.byteLength - 1;
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + data.byteLength,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}
