// Service worker: keeps a copy of the game on the device so the home-screen app
// launches with no network. The deploy workflow stamps the build placeholder
// with the commit SHA, so each deploy gets its own cache and old ones are
// dropped once the new build takes over.
const BUILD = '__BUILD__';
const CACHE = `offrun-${BUILD}`;
const PAGE = './'; // every navigation (./, ./?v=…, index.html) is stored under this key
const ASSETS = [
  PAGE,
  `style.css?v=${BUILD}`,
  `js/main.js?v=${BUILD}`,
  `js/art.js?v=${BUILD}`,
  `js/audio.js?v=${BUILD}`,
  `js/style.js?v=${BUILD}`,
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];
const NAV_TIMEOUT = 3000; // ms to wait on a slow network before launching from the cache

// The build is in every asset URL, but just after a deploy the CDN can still answer a new URL
// with the previous build's file. These scripts carry the build stamp inside them, so a copy is
// only kept once it's from this build; keeping a stale one would break the game until the next
// deploy (the new page's markup with the old script).
const STAMPED = ['/js/main.js', '/js/art.js'];
async function fromThisBuild(url, res) {
  if (!STAMPED.some((p) => new URL(url, location.href).pathname.endsWith(p))) return true;
  return (await res.clone().text()).includes(BUILD);
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Skip the HTTP cache so the copy we keep matches this build. If the CDN hands back a stale
    // script the install fails, and the browser tries again on a later visit.
    await Promise.all(ASSETS.map(async (url) => {
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      if (!(await fromThisBuild(url, res))) throw new Error(`${url}: not from build ${BUILD}`);
      await cache.put(url, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('offrun-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) return; // the update check must hit the network

  if (req.mode === 'navigate') {
    e.respondWith(page(req, e));
    return;
  }
  // Assets have the build in their URL, so a cached copy is never stale (stale scripts are never
  // kept: see fromThisBuild).
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && await fromThisBuild(req.url, res)) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
    }
    return res;
  })());
});

// The page: network first so new deploys show up straight away (the in-game
// update check relies on that), falling back to the saved copy when offline or
// when the network is too slow to answer.
async function page(req, e) {
  let stored = null;
  const net = fetch(req).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      stored = caches.open(CACHE).then((c) => c.put(PAGE, copy));
    }
    return res;
  });
  // Keep the worker alive to save the fresh page, even if we answered from the cache first.
  e.waitUntil(net.then(() => stored).catch(() => {}));
  const saved = () => caches.match(PAGE);
  try {
    const res = await Promise.race([
      net,
      new Promise((resolve) => setTimeout(() => saved().then((s) => s && resolve(s)), NAV_TIMEOUT)),
    ]);
    return res;
  } catch (err) {
    const s = await saved();
    if (s) return s;
    throw err;
  }
}
