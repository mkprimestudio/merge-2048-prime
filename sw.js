// Offline cache: everything is precached on install, then served cache-first. Bump VERSION to force an update.
const VERSION = 'merge2048-v2';
const FILES = ['./', 'index.html', 'css/style.css', 'fonts/cairo.woff2', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'js/main.js', 'js/config.js', 'js/engine.js', 'js/storage.js', 'js/i18n.js', 'js/themes.js', 'js/audio.js', 'js/ads.js', 'js/icons.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); if (new URL(e.request.url).origin === location.origin) caches.open(VERSION).then(c => c.put(e.request, cp)); return res; }).catch(() => caches.match('index.html'))));
});
