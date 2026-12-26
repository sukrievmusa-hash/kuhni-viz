// node test/edit.mjs — длина кухни из опроса и смена типа предмета
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import {ASK,layouts} from '../src/smart.js';import {kinds,isKind,retype} from '../src/edit.js';
const mk=(w,l,ops=[])=>{const p=D.newProject('t'),r=p.rooms[0];r.w=w;r.l=l;r.ops=ops;return[p,r]};
const ext=(r,items,std)=>{const m={};for(const o of items){if(D.isUp(o))continue;for(let w=0;w<4;w++){const z=D.foot(o,std),d=[z.y0,r.w-z.x1,r.l-z.y1,z.x0][w];if(d>2||(o.r!==w&&!D.K[o.t].corner))continue;const s=w%2?[z.y0,z.y1]:[z.x0,z.x1];(m[w]??=[]).push(...s)}}return Object.values(m).map(a=>Math.max(...a)-Math.min(...a))};
const big=process.argv[2];let n=0,short=0;
for(const[w,l]of[[360,300],[420,360],[600,450]])for(const win of[null,0,2])for(const len of[210,240,300,360]){const[p,r]=mk(w,l,win==null?[]:[{id:'w',wall:win,type:'win',w:120,h:145,sill:92,off:60}]);
 for(const a of[{lay:'line',len},{lay:'L',len,len2:180},{lay:'U',len2:Math.min(len,240)},{lay:'auto',len}]){const R=layouts(r,{...ASK,...a},p.std);assert(R.list.length,'есть расстановка');n++;const q=R.list[0],e=ext(r,q.items,p.std).sort((x,y)=>y-x);
  if(big)console.log(w,l,win,JSON.stringify(a),q.lay,e.join('+'),q.bad.length,q.miss.join());
  if(a.lay==='line')for(const c of R.list)assert(Math.max(...ext(r,c.items,p.std))<=len+.5,'не длиннее, чем просили');
  if(a.lay==='L'&&q.lay==='L')assert(e[0]<=len+.5&&e[1]<=Math.max(180,0)+.5||e[0]<=Math.max(len,180)+.5,'угловая по длине '+e);
  if(a.lay==='auto')assert(q.lay==='line'?e[0]<=len+.5:e[0]+e[1]<=len+1,'общая длина '+e);
  if(a.lay==='line'&&e[0]<len-20&&w>=len)short++}}
console.log('длина ок',n,'короче просили',short);
let ok=0,no=0;const why={};for(const[w,l]of[[300,300],[360,300],[420,360]])for(const lay of['line','L'])for(const fr of['free','built']){const[p,r]=mk(w,l),base=layouts(r,{...ASK,lay,fr,ov:'tall'},p.std).list[0].items,b0=D.checks(r,{items:base},p.std).filter(c=>c.bad).length;
 for(const o of base)for(const k of kinds(o)){const src=JSON.stringify(base),R=retype(r,base,p.std,o.id,k);assert.equal(JSON.stringify(base),src,'исходное не меняем');if(R.err){no++;why[R.err]=(why[R.err]||0)+1;continue}ok++;const m=R.items.find(q=>q.id===o.id);assert(isKind(m,k),'тип сменился');assert(D.checks(r,{items:R.items},p.std).filter(c=>c.bad).length<=b0,'нет новых ошибок');
  for(const q of R.items){const f=D.foot(q,p.std);assert(f.x0>-1&&f.y0>-1&&f.x1<w+1&&f.y1<l+1,'в пределах комнаты')}}}
console.log('смена типа',{ok,no});if(big)console.log(why);
// остров: проходы вокруг и никаких новых ошибок; «кубик» собирает целую кухню
{const {island,dice}=await import('../src/smart.js');let yes=0;for(const[w,l]of[[300,300],[360,340],[420,420],[600,450]])for(const lay of['line','L','U']){const[p,r]=mk(w,l),it=layouts(r,{...ASK,lay},p.std).list[0].items,q=island(r,it,p.std);if(w>=420)assert(q||lay==='U',w+lay);if(!q)continue;yes++;
  for(const o of q){const f=D.foot(o,p.std);assert(f.x0>=79&&f.y0>=79&&f.x1<=w-79&&f.y1<=l-79);for(const c of it)if(!D.isUp(c)){const g=D.foot(c,p.std);assert(!D.hitR(g,{x0:f.x0-87,y0:f.y0-87,x1:f.x1+87,y1:f.y1+87},0),'проход')}}assert.equal(D.isles(r,{items:[...it,...q]},p.std).length,1);assert(D.isles(r,{items:q},p.std)[0].full)}
 let good=0,t=Date.now(),prev=null,same=0,mt=0;for(const[w,l]of[[300,300],[360,300],[420,360],[240,340]]){const[p,r]=mk(w,l);prev=null;for(let i=0;i<12;i++){const t1=Date.now(),q=dice(r,p.std,prev);mt=Math.max(mt,Date.now()-t1);assert(q?.list[0].items.length);if(prev&&q.sig===prev.sig)same++;if(prev)assert.notEqual(q.a.style,prev.style);prev={sig:q.sig,style:q.a.style};if(!q.q.miss.length&&!q.q.bad.length)good++}}
 console.log('остров',yes,'кубик: целых',good,'из 48, повторов',same,'мс',Math.round((Date.now()-t)/48),'макс',mt)}
