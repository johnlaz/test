/* Wiggle Room service worker. Bump SHELL on every release. */
// more than one copy of this app can live on the same web address, so the cache name carries the folder
const HOME = new URL('./', self.location).pathname;
const SHELL = 'wiggle-shell-1.5.0 ' + HOME;
const ENGINE = 'wiggle-engine-0.10.32';            // tracking library + model, kept across app updates
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const isEngine = u => u.href.startsWith('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/') ||
  u.href.startsWith('https://storage.googleapis.com/mediapipe-models/pose_landmarker/') || u.pathname.endsWith('.task');

self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  // other apps share this origin: only ever delete this copy's older caches (and ones from before names had a folder)
  .then(keys => Promise.all(keys.filter(k => k.startsWith('wiggle-shell-') && k !== SHELL && (k.endsWith(' ' + HOME) || !k.includes(' '))).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (isEngine(url)) {                                // cache first
    e.respondWith((async () => {
      let c;                                            // storage trouble must never block the download
      try { c = await caches.open(ENGINE); if (e.request.cache !== 'reload') { const hit = await c.match(e.request); if (hit) return hit; } } catch { /* go to network */ }
      const res = await fetch(e.request);
      if (res.ok && c) e.waitUntil(c.put(e.request, res.clone()).catch(() => {}));
      return res;
    })());
  } else if (url.origin === location.origin) {        // network first, so updates arrive
    e.respondWith(caches.open(SHELL).then(async c => {
      const cached = async () => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? c.match('index.html') : undefined);
      const live = fetch(e.request).then(async res => { if (res.ok) await c.put(e.request, res.clone()).catch(() => {}); return res; });
      e.waitUntil(live.catch(() => {}));
      // weak Wi-Fi must not stall startup: after 3 seconds use the saved copy
      const slow = new Promise(done => setTimeout(async () => done(await cached()), 3000));
      try { return await Promise.race([live, slow.then(hit => hit || live)]); }
      catch (err) { const hit = await cached(); if (hit) return hit; throw err; }
    }));
  }
});
