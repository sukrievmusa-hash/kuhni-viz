// node test/cut.mjs — проверяет деталировку, раскрой и закупку на всех модулях каталога
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import * as C from '../src/cut.js';
const room=(lay,h=270)=>{const p=D.newProject('t'),r=p.rooms[0];r.w=400;r.l=400;r.h=h;r.variants[0].items=lay?D.autoKitchen(r,{lay,wall:0,side:'R',fr:'built',ov:'tall',dw:60,up:true},p.std):[];return[r,r.variants[0],p.std]};
function checkSheets(sheets,mods){for(const s of sheets){const n=mods.flatMap(o=>o.parts).filter(p=>p.m.k===s.m.k).reduce((a,p)=>a+p.q,0);assert.equal(s.sheets.reduce((a,c)=>a+c.put.length,0)+s.big.length,n,'детали не теряются');
  for(const c of s.sheets)c.put.forEach((a,i)=>{assert(a.x>=0&&a.y>=0&&a.x+a.pw<=s.L-20&&a.y+a.ph<=s.B-20,'внутри листа');if(s.m.grain)assert.equal(a.pw,a.l,'рисунок не повёрнут');
   for(const b of c.put.slice(i+1))assert(a.x+a.pw+C.KERF<=b.x||b.x+b.pw+C.KERF<=a.x||a.y+a.ph+C.KERF<=b.y||b.y+b.ph+C.KERF<=a.y,`пропил между ${a.n} и ${b.n}`)})}}
for(const lay of['line','L','U'])for(const fac of Object.keys(D.FAC))for(const hw of['soft','blum'])for(const sh of C.SHEETS){const[r,v,s]=room(lay);v.fac=fac;v.hw=hw;v.fcol='#b48655';const m=C.details(r,v,s),n=C.nest(m,sh);checkSheets(n,m);assert(n.length>=2);assert(C.shopping(r,v,s,m,n).every(q=>q[2]>0&&!/undefined|NaN/.test(q.join())))}
for(const k of Object.values(D.K))for(const w of k.ws){const[r,v,s]=room();v.items=[{id:'a',t:k.t,w,r:0,x:200,y:30,cs:1}];const m=C.details(r,v,s);if(['fr','hd','btp'].includes(k.t)){assert.equal(m.length,0);continue}
 assert(m[0].parts.length,k.t);for(const p of m[0].parts)assert(Number.isInteger(p.l)&&Number.isInteger(p.w)&&p.l>=30&&p.w>=30,`${k.t} ${w}: ${p.n} ${p.l}×${p.w}`);checkSheets(C.nest(m),m)}
// эталон: нижний шкаф 800, две двери
{const[r,v,s]=room();v.fac='ldsp';v.items=[{id:'a',t:'bd',w:80,r:0,x:200,y:28}];const o=C.details(r,v,s)[0],g=n=>{const p=o.parts.filter(p=>p.n===n);return p.map(p=>`${p.l}×${p.w}×${p.q}`).join()};
 assert.equal(g('Боковина'),'720×540×2');assert.equal(g('Дно'),'768×540×1');assert.equal(g('Планка'),'768×100×2');assert.equal(g('Дверь'),'716×396×2');assert.equal(g('Задняя стенка'),'716×796×1');assert.equal(o.hw['Петли (с доводчиками)'],4)}
// механизмы: каждый попадает в смету, в закупку и в описание, детали целые
for(const[t,m]of[['tcg'],['tpk'],['btb'],['btv'],['utm'],['bcr','car'],['bcr','cdr'],['ul','hf'],['ul','hl']])for(const w of D.K[t].ws){const[r,v,s]=room();v.items=[{id:'a',t,w,r:0,x:200,y:50,cs:1,m,sv:1,cm:{n:'Мой механизм',p:777}}];const e=D.est(r,v,{},s),q=e.rows.filter(x=>x.g==='Механизмы');
 assert(q.length>=2,t+m);assert(q.some(x=>x.n==='Мой механизм'&&x.s===777));assert(Number.isFinite(e.sum));assert.equal(D.est(r,v,{'own:Мой механизм':1000},s).rows.find(x=>x.n==='Мой механизм').s,1000);
 const o=C.details(r,v,s);assert(o[0].hw['Мой механизм']===1);assert.equal(!!o[0].hw['Электропривод'],D.canServo(v.items[0]));assert(D.spec(r,v,s).some(x=>x[0]==='Механизмы'&&/мой механизм/i.test(x[1])));checkSheets(C.nest(o),o);assert(C.shopping(r,v,s,o,C.nest(o)).every(x=>x[2]>0&&!/undefined|NaN/.test(x.join())))}
console.log('ok');
