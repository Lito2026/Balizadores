// Caché y funcionamiento sin conexión
const CACHE = 'balizadores-v8-puerta-5';
const FILES = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.json',
    './images/icon-192.png',
    './images/icon-512.png',
    './images/trapezoidal.png',
    './images/triangulo.png',
    './images/flag-es.svg',
    './images/flag-en.svg',
    './images/compass.svg'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('balizadores-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin)
        return;
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
