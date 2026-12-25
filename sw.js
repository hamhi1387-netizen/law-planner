const CACHE = 'law-planner-v2';
const LOCAL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(LOCAL.map(u => new Request(u, { cache: 'reload' })));
  try {
    const css = await fetch(FONTS);
    const text = await css.clone().text();
    await c.put(FONTS, css);
    await c.addAll([...text.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch (err) {}
  self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreVary: true, ignoreSearch: e.request.mode === 'navigate' });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
    return res;
  })());
});
