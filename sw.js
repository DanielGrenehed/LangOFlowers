const CP = 'LOF-PWA-';
const CN = `${CP}v2`;

const FILES = [
  'index.html',
  'manifest.json',
  '512.png',
  'lof.js',
  'favicon.ico'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CN);
      await cache.addAll(FILES);
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CN);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CP) && key !== CN)).
      map(key => caches.delete(key)))
  );
  await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.locatiyin.origin) return;
  even.respondWith((async () => {
    const cache = await caches.open(CN);
    if (request.mode === 'navigate') {
      return await cache.match('index.html') || await fetch(request);
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return new Response('Offline resource unavailable', {
        status: 503,
        statusText: 'Service Unavailable'
      });
    }
  })());
});
