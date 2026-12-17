const CACHE = 'little-red-cookbook-v188';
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
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Large offline voice models are stored in OPFS by the Piper loader; avoid a second Cache Storage copy.
  if (url.pathname.includes('/models/')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const isNavigation = request.mode === 'navigate';
    const isFreshAsset = url.pathname.includes('/assets/') || url.pathname.includes('/images/') ||
      url.pathname.endsWith('/manifest.json') || url.pathname.endsWith('/service-worker.js') ||
      url.pathname.endsWith('/icon-192.png') ||
      url.pathname.endsWith('/1796534781944.gif');
    if (isNavigation || isFreshAsset) {
      try {
        const fresh = await fetch(request, { cache: 'no-cache' });
        if (fresh.ok && !url.pathname.endsWith('/manifest.json')) {
          cache.put(isNavigation ? BASE.href : request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch {
        return (await cache.match(request)) || (await cache.match(BASE.href)) ||
          new Response('You are offline. Reconnect to load the latest cookbook.', { status: 503, statusText: 'Offline' });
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
});
// Full verification batch: navigation, layout, offline speech and free-provider smoke checks.
