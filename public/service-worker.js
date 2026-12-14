const CACHE_NAME = 'yetf-shell-v4';
const API_ORIGIN = 'https://youthevertaskforce.onrender.com';
const APP_SHELL = ['/', '/site.webmanifest', '/yetf-logo.svg', '/yetf-icon-192.png', '/yetf-icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(APP_SHELL.map((url) => cache.add(url).catch(() => undefined)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('yetf-shell-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  const isAppOrigin = url.origin === self.location.origin;
  if (request.method !== 'GET' || (!isAppOrigin && url.origin !== API_ORIGIN)) {
    return;
  }

  if (url.pathname === '/api/public/bootstrap') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          if (self.navigator.onLine !== false) return Response.error();
          const cachedData = await caches.match(request);
          if (cachedData) return cachedData;
          return Response.error();
        })
    );
    return;
  }

  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put('/', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match('/');
          if (cachedPage) return cachedPage;
          return Response.error();
        })
    );
    return;
  }

  const isAppAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/src/assets/') ||
    url.pathname === '/site.webmanifest' ||
    url.pathname === '/yetf-logo.svg' ||
    url.pathname.startsWith('/yetf-icon-');

  if (isAppAsset) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
    );
  }
});
