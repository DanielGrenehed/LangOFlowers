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
  if (!allowed) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);

    if (cached) {
      console.log("[SW] Serving cached:", request.url);
      return cached;
    }

    try {
      console.log('[SW] No cache, waiting for network:', request.url);
      return await cacheUpdate;
    } catch (error) {
      console.error('[SW] Network fetch failed:', request.url, error);
      if (request.mode === 'navigate') {
        return await cache.match('/') || 
          new Response('Offline', { status: 503 });
      }
      return new Response('', {status: 503});
    }
  })());
});
