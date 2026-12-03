const IMAGE_CACHE = 'rayo-menu-images-v2';
const MAX_IMAGES = 64;
const INDEX_KEY = new URL('/__rayo-menu-image-index', self.location.origin).href;
let pending = Promise.resolve();
const mutate = operation => {
  const task = pending.then(operation);
  pending = task.catch(() => {});
  return task;
};
const readIndex = async cache => (await cache.match(INDEX_KEY))?.json() ?? {};
const imageUrls = index => new Set(Object.values(index).flatMap(images => Object.values(images)));

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('rayo-menu-images-') && key !== IMAGE_CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const message = event.data;
  if (!message || !['rayo-menu-images', 'rayo-image-error'].includes(message.type)) return;
  event.waitUntil(mutate(async () => {
    const cache = await caches.open(IMAGE_CACHE);
    if (message.type === 'rayo-image-error') {
      if (typeof message.src === 'string') await cache.delete(message.src);
      return;
    }
    if (!['dineIn', 'delivery'].includes(message.menuMode) || !Array.isArray(message.images)) return;
    const images = {};
    for (const image of message.images) {
      if (!image || !Number.isSafeInteger(image.id) || typeof image.src !== 'string') continue;
      try {
        const url = new URL(image.src, self.location.origin);
        if (['http:', 'https:'].includes(url.protocol)) images[image.id] = url.href;
      } catch { /* Invalid API image URLs are not cached. */ }
    }
    const index = await readIndex(cache);
    const previous = imageUrls(index);
    index[message.menuMode] = images;
    const current = imageUrls(index);
    await cache.put(INDEX_KEY, new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } }));
    for (const url of previous) if (!current.has(url)) await cache.delete(url);
  }).catch(() => { /* Cache storage is optional. */ }));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.destination !== 'image') return;
  event.respondWith((async () => {
    let cache;
    let known = false;
    try {
      await pending;
      cache = await caches.open(IMAGE_CACHE);
      known = imageUrls(await readIndex(cache)).has(event.request.url);
      const cached = known && await cache.match(event.request);
      if (cached) return cached;
    } catch { /* Storage restrictions must not prevent image loading. */ }
    const response = await fetch(event.request);
    if (known && (response.type === 'opaque' ||
        (response.ok && response.headers.get('content-type')?.startsWith('image/')))) {
      const copy = response.clone();
      event.waitUntil(mutate(async () => {
        try {
          // Recheck after the download: the API may have changed this URL meanwhile.
          if (!imageUrls(await readIndex(cache)).has(event.request.url)) return;
          await cache.put(event.request, copy);
          const keys = (await cache.keys()).filter(key => key.url !== INDEX_KEY);
          for (const key of keys.slice(0, Math.max(0, keys.length - MAX_IMAGES))) await cache.delete(key);
        } catch { /* Full storage: keep serving the network response. */ }
      }));
    }
    return response;
  })());
});
