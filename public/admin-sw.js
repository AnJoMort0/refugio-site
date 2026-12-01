const CACHE_PREFIX = 'refugio-admin-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const ADMIN_DOCUMENT = './admin.html';
const APP_SHELL = [
  ADMIN_DOCUMENT,
  './admin.webmanifest',
  './assets/icons/admin-pwa-icon.svg',
  './assets/icons/admin-pwa-192.png',
  './assets/icons/admin-pwa-512.png',
  './assets/icons/admin-apple-touch-180.png',
  './css/reset.css',
  './css/variables.css',
  './css/base.css',
  './css/layout.css',
  './css/components.css',
  './css/mobile.css',
  './css/pages/admin.css',
  './js/admin/main.js',
  './js/admin/pwa.js',
  './js/admin/admin-auth.js',
  './js/admin/admin-permissions.js',
  './js/admin/admin-store.js',
  './js/admin/admin-seed.js',
  './js/admin/admin-logic.js',
  './js/config/site-config.js',
  './js/ui/custom-selects.js',
  './js/utils/date.js',
  './js/utils/countries.js',
  './js/services/discount-gifts.js',
  './js/services/prototype-storage.js',
  './js/services/pricing-promotions.js',
  './js/services/booking-rules.js',
  './locales/messages.json'
];
const APP_SHELL_URLS = new Set(APP_SHELL.map((path) => new URL(path, self.registration.scope).href));

function canCache(response) {
  return response.ok && !response.redirected && response.type !== 'opaque'
    && !/\b(?:private|no-store)\b/i.test(response.headers.get('Cache-Control') || '');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const responses = await Promise.all(APP_SHELL.map((reference) => fetch(new URL(reference, self.registration.scope), { cache: 'reload' })));
    if (!responses.every(canCache)) throw new Error('Admin shell contains an unavailable or private response.');
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map((reference, index) => cache.put(reference, responses[index])));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    )),
    self.clients.claim()
  ]));
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

async function loadShellResource(request, cacheKey = request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (canCache(response)) await cache.put(cacheKey, response.clone());
    else await cache.delete(cacheKey);
    return response;
  } catch {
    return await cache.match(cacheKey) || new Response('The admin shell is unavailable offline.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('Authorization')) return;

  const url = new URL(request.url);
  const scopedApiPath = new URL('./api/', self.registration.scope).pathname;
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith(scopedApiPath)) return;

  const adminUrl = new URL(ADMIN_DOCUMENT, self.registration.scope);
  if (request.mode === 'navigate' && url.pathname === adminUrl.pathname && ['', '?source=pwa'].includes(url.search)) {
    event.respondWith(loadShellResource(request, ADMIN_DOCUMENT));
    return;
  }

  if (APP_SHELL_URLS.has(url.href)) event.respondWith(loadShellResource(request));
});
