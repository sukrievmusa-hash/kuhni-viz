// Держит приложение доступным без интернета.
const N='kuhni-',C=N+'d4a7f8fbcc',F=["./","app.js?v=d4a7f8fbcc","style.css?v=d4a7f8fbcc","manrope-cyrillic-ext.woff2","manrope-cyrillic.woff2","manrope-latin.woff2","manifest.webmanifest","hero.jpg","ready/a26.jpg","ready/a30.jpg","ready/l210.jpg","ready/l240.jpg","ready/l300.jpg","ready/u28.jpg","icons/64.png","icons/192.png"];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(N)&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'&&/(\/|index\.html)$/.test(u.pathname)?'./':e.request)).then(r=>r||fetch(e.request)))});
