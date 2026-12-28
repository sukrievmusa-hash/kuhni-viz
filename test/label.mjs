// node test/label.mjs — бирки: у каждой детали свой номер, код читается обратно и деталь попадает внутрь своего шкафа
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import * as C from '../src/cut.js';import * as L from '../src/label.js';
for(const t in D.K)if(D.K[t].lv!=='obs')assert(L.TYPES.includes(t),'нет в списке бирок: '+t);
for(const f in D.FAC)assert(['ldsp','film','emat','egl','agt','ven','stn','met'].includes(f),f);
let n=0,whole=0,mx=0,mq=0;const run=(r,v,s)=>{const m=C.details(r,v,s),sh=C.nest(m),P=L.pieces(m,sh),b=L.packRoom(r,v,s);assert.equal(P.length,m.flatMap(o=>o.parts).reduce((a,p)=>a+p.q,0));
 for(const p of P){if(p.m.sheet&&!sh.some(q=>q.big.some(x=>x.no===p.mod)))assert(p.cut,'место на листе');const c=L.code(b,p),d=L.decode(c);n++;mx=Math.max(mx,c.length);assert(L.NAMES.includes(p.n)||/^Дверь/.test(p.n),'имя '+p.n);assert.equal(d.part.l,p.l);assert.equal(d.part.w,p.w);assert.equal(d.part.no,p.no);const o=v.items.find(q=>q.id===p.id);
  assert.equal(d.v.items.length,v.items.length);for(const k of['t','r','w'])assert.equal(d.part.item[k],o[k]);assert(Math.abs(d.part.item.x-o.x)<.06&&Math.abs(d.part.item.y-o.y)<.06);
  const q=L.place(d.part,d.p.std),z=D.size(o,s);if(!q){whole++;continue}assert(Object.values(q).every(Number.isFinite),p.n);assert(q.x-q.w/2>-o.w/2-1&&q.x+q.w/2<o.w/2+1,`${o.t} ${p.n} по ширине`);assert(q.y-q.h/2>z.el-1&&q.y+q.h/2<z.el+z.h+2,`${o.t} ${p.n} по высоте ${JSON.stringify(q)}`);assert(q.z-q.d/2>-z.d/2-3&&q.z+q.d/2<z.d/2+3,`${o.t} ${p.n} по глубине ${JSON.stringify(q)}`)}
 mq=Math.max(mq,L.qr('https://sukrievmusa-hash.github.io/kuhni-viz/',L.code(b,P[P.length-1])).getModuleCount())};
const room=()=>{const p=D.newProject('t'),r=p.rooms[0];r.w=400;r.l=400;return[r,r.variants[0],p.std]};
for(const lay of['line','L','U'])for(const hw of['soft','blum']){const[r,v,s]=room();v.hw=hw;v.fcol2='#aabbcc';v.items=D.autoKitchen(r,{lay,wall:0,side:'R',fr:'built',ov:'tall',dw:60,up:true},s);run(r,v,s)}
console.log('кухни',{n,whole,'длина кода':mx,'клеток в QR':mq});
for(const k of Object.values(D.K)){if(k.lv==='obs')continue;for(const w of k.ws)for(const m of['',...(D.MECH[k.t]?Object.keys(D.MECH[k.t]):[])]){const[r,v,s]=room();v.items=[{id:'a',t:k.t,w,r:0,x:200,y:50,cs:1,m,fc:'#112233',kc:k.kid?['#9fc3d9','#f2f1ec']:undefined}];if(['fr','hd','btp'].includes(k.t))continue;run(r,v,s)}}
assert.throws(()=>L.decode('XYZ'));assert.throws(()=>L.decode('00'));console.log('ok',n);
