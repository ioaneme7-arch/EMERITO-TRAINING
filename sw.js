const CACHE = 'emerito-training-v23';
const REPDB_CACHE = 'emerito-repdb-exercises-v1';
const ASSETS = [
  './','./index.html','./styles.css','./styles-v5.css','./styles-v6.css','./app.js','./manifest.webmanifest','./icon.svg',
  './icon-192.png','./icon-512.png','./apple-touch-icon.png','./cloud.js','./integrations.js'
];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => ![CACHE,REPDB_CACHE].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isExerciseAsset =
    (url.hostname === 'exercise-dataset.com' && (url.pathname.endsWith('.json') || request.destination === 'image')) ||
    (url.hostname === 'raw.githubusercontent.com' && url.pathname.includes('/RepDB/exercise-dataset/') && url.pathname.endsWith('/exercises.json')) ||
    (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/namnq/workout-free-videos@v2.0.0/'));
  if (isExerciseAsset) {
    event.respondWith(caches.open(REPDB_CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        return cached || Response.error();
      }
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  const refreshEveryVisit = ['/', '/index.html', '/styles.css', '/styles-v5.css','/styles-v6.css', '/app.js', '/cloud.js', '/integrations.js', '/manifest.webmanifest'];
  if (refreshEveryVisit.includes(url.pathname)) {
    event.respondWith(fetch(request, {cache:'no-store'}).then(response => {
      if (response && response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
