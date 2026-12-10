/* 떴다떴다 종이비행기 — 오프라인 파일(서비스 워커)
   - 처음 켤 때 게임 화면·3D 엔진·묶음 그림(atlas)을 미리 담아 둠
   - 그 밖의 그림은 한 번 본 뒤 담아 두고, 다음부터는 인터넷 없이도 열림
   - CACHE 이름은 도구_출시용만들기.py 가 게임 버전으로 바꿔 넣음(버전이 바뀌면 옛 담음을 지움) */
const CACHE = 'paperflight-1.93';
const CORE = [
 "./",
 "./index.html",
 "./manifest.json",
 "./app_icon/icon-192.png",
 "./app_icon/icon-512.png",
 "./atlas/a0.webp?v=207",
 "./atlas/a1.webp?v=207",
 "./atlas/a10.webp?v=207",
 "./atlas/a11.webp?v=207",
 "./atlas/a12.webp?v=207",
 "./atlas/a13.webp?v=207",
 "./atlas/a14.webp?v=207",
 "./atlas/a15.webp?v=207",
 "./atlas/a16.webp?v=207",
 "./atlas/a17.webp?v=207",
 "./atlas/a18.webp?v=207",
 "./atlas/a19.webp?v=207",
 "./atlas/a2.webp?v=207",
 "./atlas/a20.webp?v=207",
 "./atlas/a21.webp?v=207",
 "./atlas/a22.webp?v=207",
 "./atlas/a23.webp?v=207",
 "./atlas/a24.webp?v=207",
 "./atlas/a25.webp?v=207",
 "./atlas/a26.webp?v=207",
 "./atlas/a27.webp?v=207",
 "./atlas/a28.webp?v=207",
 "./atlas/a29.webp?v=207",
 "./atlas/a3.webp?v=207",
 "./atlas/a30.webp?v=207",
 "./atlas/a31.webp?v=207",
 "./atlas/a32.webp?v=207",
 "./atlas/a33.webp?v=207",
 "./atlas/a34.webp?v=207",
 "./atlas/a35.webp?v=207",
 "./atlas/a4.webp?v=207",
 "./atlas/a5.webp?v=207",
 "./atlas/a6.webp?v=207",
 "./atlas/a7.webp?v=207",
 "./atlas/a8.webp?v=207",
 "./atlas/a9.webp?v=207",
 "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
 "https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('paperflight-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 게임 화면(index.html)은 인터넷이 되면 새 판을 먼저, 안 되면 담아 둔 것
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    /* v1.84 대표 「버전이 자동으로 안 올라가」: 인터넷 10분 기억(max-age=600)을 건너뛰고 늘 새 판을 확인 */
    e.respondWith(fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // 그림·엔진·글꼴은 담아 둔 것 먼저, 없으면 받아서 담기
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
