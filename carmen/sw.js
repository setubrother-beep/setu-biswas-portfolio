/* SetuBro Carmen PWA cache — © Setu */
const CACHE = 'setubro-carmen-2.0.5-ios1';
const ASSETS = [
  '.', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'js/i18n.js', 'js/cover.js', 'js/bridge.js', 'js/app.js',
  'img/carmen.png', 'img/logo.png', 'img/mark.png', 'img/knob.png', 'img/knob_base.png', 'img/onair_sq.jpg',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/Inter-Light.woff2', 'fonts/Inter-Medium.woff2', 'fonts/Inter-SemiBold.woff2',
  'fonts/Inter-Bold.woff2', 'fonts/Inter-ExtraBold.woff2', 'fonts/InterDisplay-ExtraBold.woff2',
  'fonts/noto-sans-bengali-bengali-600-normal.woff2',
  'fonts/noto-sans-bengali-bengali-700-normal.woff2',
  'fonts/noto-sans-bengali-bengali-800-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
    )
  );
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(list => {
    if (list.length) return list[0].focus();
    return clients.openWindow('.');
  }));
});
