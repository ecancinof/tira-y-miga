// Tira & Miga · app del celular: funciona sin señal (guarda la app en el teléfono). Los datos van por el buzón de Google.
// Publicada el 30 dic 2026
const CACHE = 'tmcel-v121';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png', './salida.jpg', '../config.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'tmcel-ajustes').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Primero internet (para tener siempre la versión nueva); si no hay señal, lo guardado.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
// v94: avisos con el celular bloqueado o la app cerrada. Los manda el buzón de Google.
// v99: agrega al tag el sonido y volumen elegidos en este celular (~s2v3); la APK los lee de ahí
const conSonido = tag => caches.open('tmcel-ajustes').then(c => c.match('./sonidos.json')).then(r => r && r.json()).then(j => { const x = j && j[/^rec/.test(tag) ? 'entrega' : 'llega']; return x ? `${tag}~s${x.s}v${x.v}` : tag; }).catch(() => tag);
self.addEventListener('push', e => { let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const tag = d.tag || 'pedido';
  e.waitUntil(Promise.all([
    conSonido(tag).then(etq => self.registration.showNotification(d.t || 'Pedido', { body: d.c || 'Toca para verlo en la app.', icon: 'icono-192.png', tag: etq, renotify: true, vibrate: [200, 100, 200, 100, 300], timestamp: Date.now(), data: { f: d.f || '', prueba: tag === 'prueba' } })),
    self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'sync', rec: !!d.rec })))
  ])); });
self.addEventListener('notificationclick', e => { e.notification.close(); const d = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { if (!d.prueba) c.postMessage({ tipo: 'pedidos', f: d.f }); return c.focus(); }
    return self.clients.openWindow(d.prueba ? './' : './#pedidos=' + d.f); })); });
