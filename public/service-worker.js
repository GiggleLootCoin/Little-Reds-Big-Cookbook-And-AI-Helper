const CACHE = 'little-red-cookbook-v193';
const CACHE_PREFIX = 'little-red-cookbook-';
const APP_ROOT = new URL('./', self.location.href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const files = [
      APP_ROOT.href,
      new URL('./manifest.json', APP_ROOT).href,
      new URL('./data/creator-library.json', APP_ROOT).href,
      new URL('./src/offline-knowledge.js', APP_ROOT).href,
      new URL('./src/offline-assistant.js', APP_ROOT).href,
      new URL('./icon-192.png', APP_ROOT).href,
      new URL('./images/cookbook-cover-original.png', APP_ROOT).href,
      new URL('./1796534781944.gif', APP_ROOT).href
    ];
    await Promise.allSettled(files.map(file => cache.add(file)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const isFreshAsset = url.pathname.endsWith('/1796534781944.gif');
  if (url.pathname.includes('/models/')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        cache.put(isFreshAsset ? request : request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await caches.match(APP_ROOT.href)) ||
          new Response('You are offline. Reconnect to load the latest cookbook.', { status: 503, statusText: 'Offline' });
      }
      return new Response('', { status: 503, statusText: 'Offline and not cached' });
    }
  })());
});
