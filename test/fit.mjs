// node test/fit.mjs — мебель не заходит друг на друга: свободные места, обмен с соседом, готовые расстановки
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import * as F from '../src/fit.js';import {ASK,layouts} from '../src/smart.js';
const mk=(w,l)=>{const p=D.newProject('t'),r=p.rooms[0];r.w=w;r.l=l;r.ops=[];return[p.std,r]},at=(r,w,t,x,s,std)=>D.placeAt(r,w,t,x,s,std);
let n=0,auto=0;for(const[w,l]of[[300,300],[360,300],[420,360]])for(const lay of['line','L','U']){const[std,r]=mk(w,l),it=layouts(r,{...ASK,lay},std).list[0].items;auto+=F.pairs(it,std).size;
 for(const t of['bd','ud','fr','tp','wc'])for(let i=0;i<4;i++){const o={id:'x',t,w:D.K[t].w,r:0,x:0,y:0},p=F.free(r,it,o,[0,1,2,3],std)||!D.isUp(o)&&F.floor(r,it,o,std);if(!p)continue;Object.assign(o,p);n++;assert(!F.busy(it,o,std),t);const f=D.foot(o,std);assert(f.x0>-.2&&f.y0>-.2&&f.x1<w+.2&&f.y1<l+.2);
  for(let s=0;s<w-o.w;s+=17){const q={...o},put=x=>{const p=at(r,0,t,o.w,x,std);Object.assign(q,{r:0,x:p.x,y:p.y})};for(const x of F.spots(r,it,q,0,s,std,put)){put(x);assert(!F.busy(it,q,std))}}}}
assert.equal(auto,0,'готовые расстановки без пересечений');
// полный ряд: соседи меняются местами, разной ширины тоже
{const[std,r]=mk(180,300),a=at(r,0,'bd',60,0,std),b=at(r,0,'bdr',80,60,std),c=at(r,0,'bsk',40,140,std),l=[a,b,c],set=(o,s)=>{const p=at(r,0,o.t,o.w,s,std);o.x=p.x;o.y=p.y},s=o=>D.along(o,r,std)[0];
 assert.equal(F.swap(r,l,a,20,std,set),null);assert.equal(F.swap(r,l,a,75,std,set),b);assert.deepEqual([s(b),s(a),s(c)],[0,80,140]);assert.equal(F.swap(r,l,a,75,std,set),null,'не прыгает обратно');b.lock=1;assert.equal(F.swap(r,l,a,0,std,set),null,'закреплённый стоит');assert.equal(F.pairs(l,std).size,0)}
console.log('свободных мест',n,'ок')
