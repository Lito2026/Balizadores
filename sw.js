// Caché y funcionamiento sin conexión
const CACHE = 'balizadores-v12-1';
const FILES = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.json',
    './images/Aviso.webp',
    './images/c.webp',
    './images/compass.svg',
    './images/first.png',
    './images/flag-en.svg',
    './images/flag-es.svg',
    './images/green.webp',
    './images/icon-192.png',
    './images/icon-512.png',
    './images/ics-chart.svg',
    './images/m.webp',
    './images/minus.webp',
    './images/n.png',
    './images/o.png',
    './images/plus.webp',
    './images/r.webp',
    './images/red.webp',
    './images/s.webp',
    './images/trapezoidal.png',
    './images/triangulo.png',
    './images/whistle.webp'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('balizadores-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin)
        return;
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
