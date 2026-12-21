// Guarda el juego para jugar sin conexión. Con internet busca siempre la versión más nueva.
const CACHE = 'genesis-VERSION';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));

// Solo borra copias viejas de este juego: otros proyectos comparten el mismo dominio.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('genesis-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    // si la red tarda más de 3 segundos, abre la copia guardada
    return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(ok, 3000, saved))]);
  })());
});
