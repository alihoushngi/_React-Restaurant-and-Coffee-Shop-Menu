import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import vm from 'node:vm';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const handlers = {};
const stored = new Map();
let networkCalls = 0;
let unavailableStorage = false;
let download;
const key = request => typeof request === 'string' ? request : request.url;
const cache = {
  match: async request => stored.get(key(request))?.clone(),
  put: async (request, response) => stored.set(key(request), response),
  keys: async () => [...stored.keys()].map(url => ({ url })),
  delete: async request => stored.delete(key(request)),
};
vm.runInNewContext(await readFile(new URL('../public/menu-image-cache.js', import.meta.url), 'utf8'), {
  URL, Response,
  self: { addEventListener: (name, handler) => { handlers[name] = handler; }, location: { origin: 'https://menu.test' } },
  caches: { open: async () => { if (unavailableStorage) throw new Error('Storage disabled'); return cache; } },
  fetch: async request => { networkCalls++; return download ? download : new Response(request.url, { headers: { 'Content-Type': 'image/jpeg' } }); },
});
const old = 'https://rayocafe.ir/uploads/old.jpg';
const updated = 'https://rayocafe.ir/uploads/new.jpg?v=2';
const other = 'https://rayocafe.ir/uploads/other.jpg';
async function sync(images, menuMode = 'dineIn') {
  let done;
  handlers.message({ data: { type: 'rayo-menu-images', menuMode, images }, waitUntil: promise => { done = promise; } });
  await done;
}
async function request(url, destination = 'image') {
  let response;
  const pending = [];
  handlers.fetch({ request: { url, destination, method: 'GET' }, respondWith: promise => { response = promise; }, waitUntil: promise => pending.push(promise) });
  if (!response) return;
  const result = await response;
  await Promise.all(pending);
  return result;
}
await sync([{ id: 1, src: old }, { id: 2, src: other }]);
await request(old);
await request(old);
assert.equal(networkCalls, 1, 'unchanged URL avoids downloading again');
await request(other);
await sync([{ id: 1, src: updated }, { id: 2, src: other }]);
assert.ok(!stored.has(old), 'old URL is evicted');
assert.ok(stored.has(other), 'unchanged product stays cached');
assert.equal(await (await request(updated)).text(), updated);
await request(updated);
assert.equal(networkCalls, 3, 'only changed photo is downloaded');
await sync([{ id: 3, src: updated }], 'delivery');
await sync([{ id: 2, src: other }]);
assert.ok(stored.has(updated), 'shared URL is retained for the other menu');
await sync([], 'delivery');
assert.ok(!stored.has(updated));
assert.equal(await request('https://menu.test/api/data/DineInItems', ''), undefined, 'API never intercepted');
await request('https://unrelated.test/photo.jpg');
assert.ok(!stored.has('https://unrelated.test/photo.jpg'), 'unlisted images not cached');
unavailableStorage = true;
assert.equal((await request(other)).status, 200, 'storage failure falls back to network');
unavailableStorage = false;
const many = Array.from({ length: 65 }, (_, id) => ({ id, src: `https://rayocafe.ir/uploads/${id}.jpg` }));
await sync(many);
for (const image of many) await request(image.src);
assert.equal([...stored.keys()].filter(url => !url.includes('__rayo-menu-image-index')).length, 64);
// An old in-flight download must not restore an invalidated cache entry.
let completeDownload;
download = new Promise(resolve => { completeDownload = resolve; });
await sync([{ id: 1, src: old }]);
const inFlight = request(old);
await new Promise(resolve => setTimeout(resolve, 0));
await sync([{ id: 1, src: updated }]);
completeDownload(new Response('old', { headers: { 'Content-Type': 'image/jpeg' } }));
await inFlight;
download = undefined;
assert.ok(!stored.has(old));
// Cross-origin <img> responses are opaque without requiring server CORS.
await sync([{ id: 1, src: old }]);
const opaque = { type: 'opaque', ok: false, clone() { return this; } };
download = Promise.resolve(opaque);
await request(old);
download = undefined;
assert.ok(stored.has(old), 'opaque cross-origin photo is cached');
let errorEviction;
handlers.message({ data: { type: 'rayo-image-error', src: old }, waitUntil: promise => { errorEviction = promise; } });
await errorEviction;
assert.ok(!stored.has(old), 'broken photo is evicted for retry');
const server = await createServer({ server: { middlewareMode: true, hmr: false } });
try {
  const { default: Image } = await server.ssrLoadModule('/src/components/ui/ProductImage.tsx');
  const render = props => renderToStaticMarkup(React.createElement(Image, { src: updated, hasRealImage: true, alt: 'محصول', ...props }));
  assert.ok(render({}).includes(`src="${updated}"`));
  assert.ok(render({}).includes('loading="lazy"'));
  assert.ok(render({ fetchPriority: 'high' }).includes('loading="eager"'));
  assert.ok(!render({ hasRealImage: false }).includes(updated));
} finally { await server.close(); }
await assert.rejects(access(new URL('../public/menu-images', import.meta.url)));
console.log('URL cache reuse, selective eviction, menu sharing, cache limit, in-flight change, storage fallback and direct image loading: passed');
