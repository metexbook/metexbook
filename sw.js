const CACHE_NAME = 'metexbook-v24';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/auth.html',
  '/dashboard.html',
  '/fx-replay-alternative.html',
  '/position-size-calculator.html',
  '/prop-firm-consistency-calculator.html',
  '/copyright.html',
  '/manifest.json',
  '/metexbook-logo.png',
  '/gold-bull-bear.png',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.pathname.startsWith('/.well-known/')) return;

  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/')))
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'metexbook-sync-trades') {
    event.waitUntil(Promise.resolve());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'METEX-refresh-rates' || event.tag === 'p2p-refresh-rates') {
    event.waitUntil(checkBackgroundNewsAlert());
  }
});

self.addEventListener('push', (event) => {
  let payload = { title: 'MetexBook Alert', body: 'New market update on MetexBook.' };
  try {
    if (event.data) payload = Object.assign(payload, event.data.json());
  } catch (e) {
    if (event.data) payload.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: { url: '/dashboard.html' }
    })
  );
});

async function checkBackgroundNewsAlert() {
  try {
    const res = await fetch('https://faireconomy.media');
    if (!res.ok) return;
    const events = await res.json();
    if (!Array.isArray(events)) return;

    const nowMs = Date.now();
    for (const ev of events) {
      if ((ev.impact || '').toUpperCase() !== 'HIGH' || !ev.date) continue;
      const diffMins = Math.round((new Date(ev.date).getTime() - nowMs) / 60000);
      if (diffMins > 0 && diffMins <= 15) {
        await self.registration.showNotification('🚨 MetexBook News Alert in ' + diffMins + 'm', {
          body: ev.country + ' • ' + ev.title + ' — High volatility ahead.',
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: 'metexbook-bg-news-' + ev.title,
          data: { url: '/dashboard.html' }
        });
        break;
      }
    }
  } catch (e) {}
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/dashboard.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('dashboard.html') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
