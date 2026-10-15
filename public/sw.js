/* FocusED deliberately does not cache lessons, documents, API responses or login pages. */
const OFFLINE_CACHE = 'focused-offline-v1';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', event => {
    event.waitUntil(caches.open(OFFLINE_CACHE).then(cache => cache.add(new Request(OFFLINE_URL, { cache: 'reload' }))));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys
        .filter(key => key.startsWith('focused-offline-') && key !== OFFLINE_CACHE)
        .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
    if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
    event.respondWith(fetch(event.request).catch(async () => {
        const offline = await caches.match(OFFLINE_URL, { cacheName: OFFLINE_CACHE });
        return offline || new Response('FocusED needs an internet connection. Reconnect and reload this page.', {
            status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
        });
    }));
});
