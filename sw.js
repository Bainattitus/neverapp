/* Neverapp sin internet: guarda la app entera en el móvil. Los datos no pasan por aquí (IndexedDB y el buzón). */
'use strict';
const CAJA = 'neverapp-1.1-a052146ff2';
const ARCHIVOS = ['./', 'app.js', 'datos.js', 'dibujos.js', 'escaner.js', 'estilo.css', 'gestos.js', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'icono.svg', 'letras/fredoka.woff2', 'letras/nunito.woff2', 'letras/sora.woff2', 'libs/qrcode.js', 'libs/zxing.js', 'libs/zxing_reader.wasm', 'manifest.webmanifest', 'palabras.js'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const caja = await caches.open(CAJA);
  await caja.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })));  // siempre recién bajado, nunca de la caché del navegador
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const c of await caches.keys()) if (c.startsWith('neverapp-') && c !== CAJA) await caches.delete(c);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    const hay = await caja.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hay || fetch(e.request);
  })());
});
