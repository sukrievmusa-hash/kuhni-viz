// Куда открываются дверцы, ящики и техника, что при этом задевают и как их развести
import {K,U,N,size,fronts,rects,isWr,along,placeAt} from './data.js';
export const OPEN=Math.PI*.485; // дверца открывается до прямого угла, чтобы не заходить на соседнюю
const RAD=Math.PI/180,MAX=87,TURN=[20,40,60,75,MAX],DRAW=45,T=2;
// сколько у предмета дверец на одну сторону и можно ли перевесить петли
export const oneLeaf=o=>{const k=K[o.t];if(k.fr==='fridge')return o.ft!=='sbs'&&o.ft!=='fd';if(k.fr==='hood'||k.fr==='tfr')return true;if(k.fr==='doors'||k.fr==='tall')return(k.fr==='doors'&&o.doors||(o.w>=50?2:1))===1;return k.fr==='hinge'&&(o.doors??k.dn??2)===1};
const poly=(p,d,w)=>{const n=[-d[1],d[0]];return[[p[0]-n[0]*T/2,p[1]-n[1]*T/2],[p[0]+d[0]*w-n[0]*T/2,p[1]+d[1]*w-n[1]*T/2],[p[0]+d[0]*w+n[0]*T/2,p[1]+d[1]*w+n[1]*T/2],[p[0]+n[0]*T/2,p[1]+n[1]*T/2]]};
const box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
// створки предмета: высота и контур на плане при каждом угле; последний контур — открыто полностью
export function leaves(o,std){const k=K[o.t],z=size(o,std),W=o.w,D=k.corner?W:z.d,n=N[o.r],u=U[o.r],out=[],at=q=>q.map(([x,y])=>[o.x+u[0]*x+n[0]*y,o.y+u[1]*x+n[1]*y]);
 const swing=(p,c,to,w,y0,y1,max=MAX)=>out.push({y0,y1,st:TURN.filter(a=>a<max).concat(max).map(a=>at(poly(p,[c[0]*Math.cos(a*RAD)+to[0]*Math.sin(a*RAD),c[1]*Math.cos(a*RAD)+to[1]*Math.sin(a*RAD)],w))),swing:1});
 const pull=(x0,x1,d,y0,y1)=>out.push({y0,y1,st:[at(box(x0,D/2,x1,D/2+d))]});
 if(o.t==='bcr'&&o.m==='car')return out;// дверца уходит внутрь
 if(k.corner&&o.t==='bcr'&&o.m==='cdr'){const c=o.cs||1,e=c*W/2-c*z.d,b=-W/2+z.d;const q=[[e-c*36,b],[e,b],[e,b+36],[e-c*36,b+36]];out.push({y0:z.el,y1:z.el+z.h,st:[at(q)]});return out}
 if(k.corner){const c=o.cs||1,ex=c*W/2,w=W-z.d,y0=z.el,y1=z.el+z.h;swing([ex-c*W,-W/2+z.d],[c,0],[0,1],w,y0,y1);swing([ex-c*z.d,W/2],[0,-1],[-c,0],w,y0,y1,54);return out}
 if(k.fr==='fridge'&&!oneLeaf(o)){const y=o.ft==='fd'?z.h*.4:0;for(const s of[-1,1])swing([s*W/2,D/2],[-s,0],[0,1],W/2,y,z.h);if(y)pull(-W/2+1,W/2-1,DRAW,0,y);return out}
 if(k.fr==='fridge'){const s=o.hs==='L'?-1:1;swing([s*W/2,D/2],[-s,0],[0,1],W,0,z.h);return out}
 for(const f of fronts(o,std)){const x0=-W/2+f.x,x1=x0+f.w,y0=z.el+f.y,y1=y0+f.h;
  if(f.kind==='drawer')pull(x0+1,x1-1,f.tb?85:DRAW,y0,y1);else if(f.kind==='panel')pull(x0+1,x1-1,Math.min(70,f.h),0,y0+8);else if(f.kind==='oven')pull(x0+1,x1-1,Math.min(48,f.h),y0,y0+8);
  else if((f.kind==='door'||f.kind==='glass')&&f.hinge!=='T'){const s=f.hinge==='R'?1:-1;swing([s>0?x1:x0,D/2],[-s,0],[0,1],f.w,y0,y1)}}
 return out}
// насколько контуры зашли друг в друга, см (0 — не касаются)
function depth(a,b){let m=1e9;for(const P of[a,b])for(let i=0;i<2;i++){const e=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]],l=Math.hypot(...e)||1,x=-e[1]/l,y=e[0]/l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of a){const v=p[0]*x+p[1]*y;if(v<a0)a0=v;if(v>a1)a1=v}for(const p of b){const v=p[0]*x+p[1]*y;if(v<b0)b0=v;if(v>b1)b1=v}const d=Math.min(a1-b0,b1-a0);if(d<=0)return 0;if(d<m)m=d}return m}
const yHit=(a,b)=>a.y0<b.y1-1&&b.y0<a.y1-1;
const solid=(o,std)=>{const z=size(o,std),low=K[o.t].lv==='low';return{y0:z.el,y1:z.el+z.h+(low?std.tt:0),p:rects(o,std).map(q=>box(q.x0,q.y0,q.x1,q.y1))}};
// как предмет a мешает предмету b: hard — створка упирается в шкаф, soft — задевают, если открыты оба
function pair(a,b){let hard=0,soft=0;for(const[p,q]of[[a,b],[b,a]])for(const l of p.L)if(yHit(l,q.S)){const i=l.st.findIndex(s=>q.S.p.some(r=>depth(s,r)>T+1.5));if(i>=0)hard=Math.max(hard,l.swing?MAX-(i?TURN[i-1]:0):50)}
 for(const l of a.L)for(const m of b.L)if(yHit(l,m)){const d=depth(l.st.at(-1),m.st.at(-1));if(d>T+2)soft=Math.max(soft,d)}
 return{hard,soft}}
const info=(o,std)=>({o,L:K[o.t].lv==='obs'?[]:leaves(o,std),S:solid(o,std)});
const near=(a,b)=>Math.abs(a.o.x-b.o.x)<230&&Math.abs(a.o.y-b.o.y)<230;
// створка, которая упрётся в стену комнаты
const out=(a,r)=>{let m=0;for(const l of a.L)for(const p of l.st.at(-1))m=Math.max(m,-p[0],-p[1],p[0]-r.w,p[1]-r.l);return m>3?m:0};
const price=q=>q.hard*2+q.soft;
// все места, где дверцы мешают друг другу
export function clashes(room,items,std){const I=[...items,...(room.obs||[])].map(o=>info(o,std)),R=[];for(let i=0;i<I.length;i++){const w=out(I[i],room);if(w)R.push({a:I[i].o,b:null,hard:50,soft:0});for(let j=i+1;j<I.length;j++){if(!near(I[i],I[j]))continue;const q=pair(I[i],I[j]);if(q.hard||q.soft)R.push({a:I[i].o,b:I[j].o,...q})}}return R.sort((p,q)=>price(q)-price(p))}
export const clashSum=l=>l.reduce((s,q)=>s+price(q),0);
// соседи по ряду, которых можно поменять местами: мойка, плита, посудомойка и бутылочница стоят где надо
const MOVE={bd:1,bdr:1,ud:2,ug:2,us:2};
const mover=o=>!o.lock&&!o.hob&&MOVE[o.t]||0;
function reorder(room,items,std){let sum=clashSum(clashes(room,items,std)),ch=0;if(sum<1)return 0;const at=o=>along(o,room,std);
 const snap=()=>items.map(o=>({...o})),back=s=>items.forEach((o,i)=>{for(const k in o)delete o[k];Object.assign(o,s[i])});
 const go=(change,pay)=>{const s=snap();change();untangle(room,items,std);const v=clashSum(clashes(room,items,std));if(v+pay<sum-1){sum=v;ch++;return true}back(s);return false};
 for(let k=0;k<3&&sum>=1;k++){let mv=false;
  for(const a of items)for(const b of items){if(sum<1)break;const m=mover(a);if(a===b||!m||m!==mover(b)||a.r!==b.r)continue;const p=at(a),q=at(b);if(Math.abs(p[1]-q[0])>1)continue;
   if(go(()=>{const x=placeAt(room,a.r,a.t,a.w,p[0]+b.w,std),y=placeAt(room,b.r,b.t,b.w,p[0],std);a.x=x.x;a.y=x.y;b.x=y.x;b.y=y.y},2))mv=true}
  // ящики у самого угла: шкаф с дверцей там удобнее
  for(const a of items)if(a.t==='bdr'&&mover(a)&&a.w<=60&&items.filter(o=>o.t==='bdr').length>1&&go(()=>{a.t='bd';delete a.dr},5))mv=true;
  if(!mv)break}return ch}
// расставить дверцы так, чтобы не мешали; move разрешает менять местами соседние шкафы
export function tidyDoors(room,items,std,move){return untangle(room,items,std)+(move?reorder(room,items,std):0)}
// заметные помехи: створка во что-то упирается или две открытые заходят друг на друга больше чем на ладонь
export const NOTE=15;
export const strong=l=>l.filter(q=>q.hard||q.soft>NOTE);
// перевешивает петли и, если надо, ставит одну дверцу вместо двух, чтобы дверцы не мешали; закреплённое не трогает
export function untangle(room,items,std){const all=[...items,...(room.obs||[])].map(o=>info(o,std)),cost=a=>all.reduce((s,b)=>b===a||!near(a,b)?s:s+price(pair(a,b)),0)+(out(a,room)?100:0);let ch=0;
 for(let k=0;k<3;k++){let mv=0;for(const a of all){const o=a.o,fr=K[o.t].fr;if(o.lock||K[o.t].lv==='obs'||isWr(o)&&!oneLeaf(o))continue;const can=[];
   if(oneLeaf(o))can.push({hs:'L'},{hs:'R'});if(fr==='doors'&&o.w>=50&&o.w<=60)can.push({doors:1,hs:'L'},{doors:1,hs:'R'});if(!can.length)continue;
   const was={hs:o.hs,doors:o.doors},L0=a.L;let best=cost(a),pick=null,L=L0;if(best<1)continue;
   for(const c of can){Object.assign(o,was,c);a.L=leaves(o,std);const v=cost(a)+(c.doors&&was.doors!==1?6:0);if(v<best-1){best=v;pick=c;L=a.L}}
   for(const q of['hs','doors']){const v=pick?.[q]??was[q];if(v==null)delete o[q];else o[q]=v}a.L=pick?L:L0;if(pick){mv++;ch++}}
  if(!mv)break}return ch}
