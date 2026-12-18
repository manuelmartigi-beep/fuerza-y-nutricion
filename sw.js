// Service worker: guarda la app para que funcione sin conexión.
const CACHE = 'fyn-v11';
const SHELL = ['./', 'index.html', 'css/styles.css', 'js/app.js', 'js/figure.js', 'js/exercises.js', 'js/store.js', 'js/nutri.js', 'js/diario.js', 'js/analisis.js', 'js/rutina.js', 'js/foods.js', 'js/progreso.js', 'js/nutricion.js', 'js/plan.js', 'js/importar.js', 'js/registro.js', 'js/ajuste.js', 'manifest.webmanifest', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Red primero (así cada versión nueva llega al momento); sin conexión, lo guardado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
