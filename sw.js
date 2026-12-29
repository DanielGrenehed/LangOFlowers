const CACHE = 'lof-pwa-cache';

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  console.log('[SW] Fetch intercepted:', event.request.url);
 
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const allowed = url.origin === self.location.origin ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';
  if (allowed) return;

  even.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) {
      event.waitUntil(
        fetch(request)
        .then(response => {
          if (response.ok && response.type !== 'opaque') {
            return cache.put(request, response);
          }
        }).catch(() => {}));
      return cached;
    }

    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        return await cache.match('/') ||
          new Response('Offline', { status: 503 });
      }

      return new Response('', {status: 503});
    }
  })());
});
