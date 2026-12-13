/* Guarda o app no computador para abrir sem internet. Abre a cópia guardada e baixa a versão nova
   em segundo plano (vale na próxima abertura). As leis vêm de outro endereço e não passam por aqui. */
const C = 'calculadora-irrf-v1';
const ARQ = ['./', 'index.html', 'instalar.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(ARQ))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    if (guardado) { e.waitUntil(rede.catch(() => {})); return guardado; }
    return rede;
  }));
});