// Offline support: serve the saved copy right away, refresh it in the background when online.
// Bump CACHE when you change the app so old files are cleared.
const CACHE = 'axis-v41';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './sync.js',
  './app.js',
  './jars.js',
  './foes.js',
  './art.js',
  './faces.js',
  './races3d.js',
  './sculpt.js',
  './looks.js',
  './play.js',
  './data.js',
  './entries.js',
  './classes.js',
  './scripts.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin || /\/sw\.js$/.test(new URL(req.url).pathname)) return; // sw.js is how the Refresh button checks for a new version
  const fresh = fetch(req, { cache: 'no-cache' }).then(async res => {
    if (res.ok) { const c = await caches.open(CACHE); await c.put(req, res.clone()); }
    return res;
  }).catch(() => null);
  e.waitUntil(fresh);
  e.respondWith((async () => (await caches.match(req, { ignoreSearch: true })) || (await fresh) || Response.error())());
});
