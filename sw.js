/* Uygulama dosyalarını telefonda tutar; internetsiz açılır. Dosya değişince V artırılmalı. */
const V = 'hk-28', FILES = ['./', 'style.css', 'core.js', 'db.js', 'pdf.js', 'import.js', 'app.js', 'manifest.webmanifest', 'deri.webp', 'cepce-180.png', 'cepce-192.png', 'cepce-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hk-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

self.addEventListener('message', e => { if (e.data === 'apply') e.waitUntil(self.skipWaiting()); });
