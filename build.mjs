// Собирает сайт в папку dist/ (её содержимое лежит в корне репозитория для GitHub Pages)
import {build} from 'esbuild';import fs from 'fs';import {createHash} from 'crypto';
const logo='data:image/png;base64,'+fs.readFileSync('icons/192.png').toString('base64');
const js=(await build({define:{__LOGO__:JSON.stringify(logo)},entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2021',legalComments:'none',charset:'utf8'})).outputFiles[0].text;
const font=n=>`node_modules/@fontsource-variable/manrope/files/manrope-${n}-wght-normal.woff2`;
const RANGE={cyrillic:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+20B8'};
const css=Object.entries(RANGE).map(([n,r])=>`@font-face{font-family:Manrope;font-weight:200 800;font-display:swap;src:url(manrope-${n}.woff2) format('woff2');unicode-range:${r}}`).join('')+fs.readFileSync('src/style.css','utf8');
const TITLE='Кухни и шкафы: план, 3D и КП',DESC='Проект кухни и шкафа на заказ: план и развёртка стен, модули, фасады и столешница, 3D с открыванием дверец, смета и КП клиенту в WhatsApp';
const out='dist';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/icons',{recursive:true});
const files={'app.js':js,'style.css':css,'hero.jpg':fs.readFileSync('src/hero.jpg')};for(const n in RANGE)files[`manrope-${n}.woff2`]=fs.readFileSync(font(n));for(const n of fs.readdirSync('icons'))files['icons/'+n]=fs.readFileSync('icons/'+n);
files['manifest.webmanifest']=JSON.stringify({id:'./',name:TITLE,short_name:'Кухни',description:DESC,lang:'ru',start_url:'./',scope:'./',display:'standalone',background_color:'#f3efe9',theme_color:'#ffffff',orientation:'any',categories:['business','productivity','lifestyle'],icons:[{src:'icons/192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icons/512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]});
const v=createHash('sha256');for(const k in files)v.update(k).update(files[k]);const ver=v.digest('hex').slice(0,10);
files['index.html']=`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><title>${TITLE}</title><meta name="description" content="${DESC}"><meta name="referrer" content="no-referrer"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/64.png"><link rel="apple-touch-icon" href="icons/apple-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Кухни"><link rel="stylesheet" href="style.css?v=${ver}"></head><body><div id="app"></div><noscript>Включите JavaScript, чтобы открыть приложение.</noscript><script src="app.js?v=${ver}"></script></body></html>`;
const shell=['./',`app.js?v=${ver}`,`style.css?v=${ver}`,...Object.keys(RANGE).map(n=>`manrope-${n}.woff2`),'manifest.webmanifest','hero.jpg','icons/64.png','icons/192.png'];
files['sw.js']=`// Держит приложение доступным без интернета.
const N='kuhni-',C=N+'${ver}',F=${JSON.stringify(shell)};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(N)&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'?'./':e.request)).then(r=>r||fetch(e.request)))});
`;files['.nojekyll']='';files['privacy.html']=fs.readFileSync('src/privacy.html','utf8');
for(const k in files)fs.writeFileSync(`${out}/${k}`,files[k]);console.log('ok',ver,(js.length/1024|0)+'KB')
