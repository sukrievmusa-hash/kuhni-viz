// Держит приложение доступным без интернета.
const N='kuhni-',C=N+'9c60b58ad2',F=["./","app.js?v=9c60b58ad2","style.css?v=9c60b58ad2","manrope-cyrillic.woff2","manrope-latin.woff2","manifest.webmanifest","hero.jpg","icons/64.png","icons/192.png"];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(N)&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request)).then(r=>r||fetch(e.request)))});
