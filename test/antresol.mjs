// node test/antresol.mjs — антресоли: ставятся, не пересекаются, едут за шкафом, попадают в смету, раскрой и бирки
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import {ASK,layouts} from '../src/smart.js';import {details} from '../src/cut.js';import {packRoom,code,decode,pieces} from '../src/label.js';import {clashes,strong} from '../src/doors.js';
let n=0,no=0;
for(const[w,l]of[[240,300],[300,300],[360,300],[420,360]])for(const lay of['line','L','U'])for(const up of['yes','high'])for(const h of[250,270,300])for(const fr of['free','built']){
 const p=D.newProject('t'),r=p.rooms[0],v=r.variants[0];r.w=w;r.l=l;r.h=h;const R=layouts(r,{...ASK,lay,up,fr},p.std);if(!R.list.length)continue;v.items=JSON.parse(JSON.stringify(R.list[0].items));
 const was=D.checks(r,v,p.std).filter(q=>q.bad).length,sum0=D.est(r,v,{},p.std).sum,q=D.antresol(r,v.items,p.std);if(q.err){no++;assert(h-2-(p.std.top+p.std.ap+(up==='high'?92:72))<20,'место есть, а не встало');continue}
 n++;v.items.push(...q.items);assert.equal(D.checks(r,v,p.std).filter(q=>q.bad).length,was,'новых пересечений нет');
 for(const o of q.items){const z=D.size(o,p.std);assert(z.el+z.h<=h,'ниже потолка');const b=D.size(v.items.find(x=>x.id===o.of),p.std);assert(b.el+b.h<=z.el+.01,'над шкафом')}
 assert(D.est(r,v,{},p.std).sum>sum0,'дороже');assert(details(r,v,p.std).filter(m=>/Антресоль/.test(m.n)).length>0);
 const a=q.items.find(o=>o.t==='an'),b=v.items.find(o=>o.id===a.of);b.x+=3;D.syncAn(r,v.items,p.std);assert.equal(a.x,b.x,'едет за шкафом');
 a.x+=50;D.syncAn(r,v.items,p.std,[a.id]);assert(!a.of&&a.x!==b.x,'сдвинутая отдельно отвязалась');
 const k=v.items.length,o=v.items.find(o=>o.t==='uh'||o.t==='ud'),had=v.items.some(x=>x.of===o.id);v.items.splice(v.items.indexOf(o),1);D.syncAn(r,v.items,p.std);assert.equal(v.items.length,k-1-(had?1:0),'ушла вместе со шкафом');
 {const M=details(r,v,p.std),P=pieces(M,[]).find(x=>v.items.find(o=>o.id===x.id)?.t==='an');if(P){const d=decode(code(packRoom(r,v,p.std),P));assert.equal(d.part.item.t,'an');assert(Math.abs(d.part.item.h-v.items.find(o=>o.id===P.id).h)<.06)}}}
console.log('антресоли',{n,no});assert(n>60);
