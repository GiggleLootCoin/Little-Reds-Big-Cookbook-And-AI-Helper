const CACHE = 'little-red-cookbook-v189-offline-helper-ui';
const CACHE_PREFIX = 'little-red-cookbook-';
const BASE = new URL('./', self.location.href);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all([
        BASE.href,
        new URL('./manifest.json', BASE).href,
        new URL('./data/creator-library.json', BASE).href,
        new URL('./src/offline-knowledge.js', BASE).href,
        new URL('./src/offline-assistant.js', BASE).href,
        new URL('./icon-192.png', BASE).href,
        new URL('./images/cookbook-cover-original.png', BASE).href,
        new URL('./images/food/stuffed-blue-cheese-burger.webp', BASE).href,
        new URL('./images/food/recipe-pie.jpg', BASE).href,
        new URL('./images/food/recipe-fish-and-chips.jpg', BASE).href,
        new URL('./images/food/recipe-bangers-and-mash.jpg', BASE).href,
        new URL('./images/food/recipe-carbonara.jpg', BASE).href,
        new URL('./images/food/recipe-red-lentil-dal.jpg', BASE).href,
        new URL('./images/food/recipe-chickpea-curry.jpg', BASE).href,
        new URL('./images/food/recipe-egg-fried-rice.jpg', BASE).href,
        new URL('./images/food/recipe-jollof-rice.jpg', BASE).href,
        new URL('./images/food/recipe-rice-and-peas.jpg', BASE).href,
        new URL('./images/food/recipe-shakshuka.jpg', BASE).href,
      ].map(url => cache.add(url).catch(() => null)))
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
