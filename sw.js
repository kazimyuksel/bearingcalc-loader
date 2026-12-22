// Serves the stored BearingCalc file at the app's address, also with no connection.
// Change SHELL when any file in this folder changes; the user's stored file is kept.
const SHELL = 'bearingcalc-shell-1';
const FILE_CACHE = 'bearingcalc-file';
const FILE_KEY = './stored-app.html';
const SHELL_FILES = ['./index.html', './loader.js', './inject.js', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
// The stored page may use only itself: no request can leave the device from it.
const CSP = "default-src 'self' blob: data: 'unsafe-inline' 'unsafe-eval'; object-src 'none'; base-uri 'none'; form-action 'none'";
const HEAD = '<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-180.png">'
  + '<meta name="apple-mobile-web-app-title" content="BearingCalc"><script src="./inject.js"></script>';

self.addEventListener('install', (e) => e.waitUntil((async () => {
  await (await caches.open(SHELL)).addAll(SHELL_FILES.map((f) => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bearingcalc-shell-') && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));

async function page(url) {
  if (!url.searchParams.has('setup')) {
    const hit = await (await caches.open(FILE_CACHE)).match(FILE_KEY);
    if (hit) {
      const html = (await hit.text()).replace(/<head>/i, (m) => m + HEAD);
      return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP } });
    }
  }
  return (await caches.open(SHELL)).match('./index.html');
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(page(url));
  e.respondWith((async () => (await (await caches.open(SHELL)).match(e.request)) ?? fetch(e.request))());
});
