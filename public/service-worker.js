const CACHE = 'little-red-cookbook-v166';
const CACHE_PREFIX = 'little-red-cookbook-';
const BASE = new URL('./', self.location.href);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.add(BASE.href))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const isNavigation = request.mode === 'navigate';
    const isAppAsset = url.pathname.includes('/assets/') ||
      url.pathname.includes('/images/') ||
      url.pathname.endsWith('/1796534781944.gif') ||
      url.pathname.endsWith('/icon-192.png') ||
      url.pathname.endsWith('/IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png') ||
      url.pathname.endsWith('/manifest.json') ||\n      url.pathname.endsWith('/icon-192.png');

    if (isNavigation || isAppAsset) {
      try {
        const fresh = await fetch(request, { cache: 'no-cache' });
        if (fresh.ok) {
          cache.put(isNavigation ? BASE.href : request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch {
        return (await cache.match(request)) || (await cache.match(BASE.href)) ||
          new Response('You are offline. Reconnect to load the latest cookbook.', {
            status: 503, statusText: 'Offline'
          });
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const fresh = await fetch(request);
      if (fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    } catch {
      return new Response('', { status: 503, statusText: 'Offline and not cached' });
    }
  })());
}