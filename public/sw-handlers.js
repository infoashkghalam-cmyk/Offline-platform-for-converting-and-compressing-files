// Install Event: pre-cache shell files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate Event: clean up old caches but preserve FFmpeg cache!
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          // Avoid deleting the ffmpeg cache used by the main thread
          if (key !== CACHE_NAME && !key.startsWith('ffmpeg-core-cache')) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: intercept requests for offline capability
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle GET requests and http/https protocols
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // Handle FFmpeg core files (unpkg CDN)
  if (url.hostname === 'unpkg.com') {
    event.respondWith(
      caches.open('ffmpeg-core-cache-v3').then((cache) => {
        return cache.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(request).then((networkResponse) => {
            if (networkResponse.ok) {
              cache.put(request, networkResponse.clone());
            }
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // Handle same-origin assets
  if (url.origin === self.location.origin) {
    // 1. Navigation requests (HTML pages) -> Network-First with Offline Fallback
    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request)
          .then((response) => {
            // Cache the latest page structure
            if (response.ok) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
            }
            return response;
          })
          .catch(() => {
            // Fall back to the cached index/shell
            return caches.match('/').then((fallback) => {
              return fallback || caches.match('/offline');
            });
          })
      );
      return;
    }

    // 2. Static assets (JS, CSS, Webpack chunks, etc.) -> Stale-While-Revalidate
    const isStaticAsset = 
      url.pathname.includes('/_next/static/') ||
      url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('.json') ||
      url.pathname.endsWith('.svg') ||
      url.pathname.endsWith('.png') ||
      url.pathname.includes('/icon');

    if (isStaticAsset) {
      event.respondWith(
        caches.match(request).then((cachedResponse) => {
          const fetchPromise = fetch(request).then((networkResponse) => {
            if (networkResponse.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
            return networkResponse;
          }).catch(() => null);

          return cachedResponse || fetchPromise;
        })
      );
      return;
    }
  }
});
