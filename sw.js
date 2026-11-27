/* GIF 만들기 서비스 워커: 앱 셸 사전 캐시, 버전별 캐시 정리, 내비게이션 캐시 우선 */
const CACHE_VERSION = 'gif-maker-v1';
const PRECACHE_URLS = [
  './',
  './index.html',
  './app.css',
  './manifest.webmanifest',
  './vendor/gifenc.esm.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // blob:, 외부 요청은 관여하지 않음

  if (req.mode === 'navigate') {
    // 내비게이션: 캐시 우선 (오프라인 실행 보장), 없으면 네트워크
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = (await cache.match('./index.html')) || (await cache.match('./'));
        if (cached) return cached;
        const res = await fetch(req);
        if (res.ok) cache.put('./index.html', res.clone());
        return res;
      })
    );
    return;
  }

  // 정적 자원: 캐시 우선, 없으면 네트워크 후 저장
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
