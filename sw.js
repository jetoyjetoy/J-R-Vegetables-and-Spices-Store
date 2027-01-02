```javascript
// J&R Vegetables & Spices Store — Lightweight Network-First Service Worker
// Always fetches the latest index.html from the network so app updates load immediately,
// and handles OS notification clicks to focus or open the app.

const SW_VERSION = 'jr-store-sw-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Network-first fetch handler (never traps users on stale app versions)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Bring the app window to the front when a user taps a notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetTab = (event.notification.data && event.notification.data.tab) || '';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (targetTab) {
            client.postMessage({ type: 'JR_NOTIF_CLICK', tab: targetTab });
          }
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('./index.html');
      }
    })
  );
});
```
