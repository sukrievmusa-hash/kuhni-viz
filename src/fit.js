// Мебель не заходит друг на друга: пересечения, ближайшее свободное место у стены, обмен местами с соседом
import {uid,R1,isLow,isTall,isWr,isBoard,K,N,U,STD,size,rects,hitR,placeAt,along,backWall,wallLen,wallStart,isUp,isAn} from './data.js';
const E=.3;// см, допуск на округление
// отдельная столешница не ложится туда, где у нижних шкафов уже есть своя
const span=(o,std)=>{const z=size(o,std);return{el:z.el,h:isLow(o)&&!isUp(o)?Math.max(z.h,std.top):z.h}};
export function cross(a,b,std=STD){if(a===b)return false;if(isUp(a)||isUp(b)){const p=span(a,std),q=span(b,std);if(p.el+p.h<=q.el+.5||q.el+q.h<=p.el+.5)return false}
 return rects(a,std).some(p=>rects(b,std).some(q=>hitR(p,q,E)))}
export const busy=(items,o,std)=>items.some(q=>q.id!==o.id&&q.of!==o.id&&cross(q,o,std));
// пары, которые уже пересекаются: старые проекты не ломаем, новых пересечений не создаём
export function pairs(items,std){const s=new Set;for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)if(cross(items[i],items[j],std))s.add([items[i].id,items[j].id].sort().join());return s}
export const worse=(was,items,std)=>[...pairs(items,std)].some(k=>!was.has(k));
// края соседей вдоль стены w: сюда предмет может встать вплотную
export function edges(room,items,w,std){const a=wallStart(room,w),u=U[w],pr=(x,y)=>(x-a[0])*u[0]+(y-a[1])*u[1],l=[0,wallLen(room,w)];for(const q of items)for(const f of rects(q,std))l.push(pr(f.x0,f.y0),pr(f.x1,f.y1));return l}
// места, где предмет помещается у стены w, ближайшее к s первым; put(s) ставит предмет
export function spots(room,items,o,w,s,std,put){const L=wallLen(room,w)-o.w,c=new Set([s]);if(L<-.05)return[];const r1=x=>Math.round(x*10)/10;for(const e of edges(room,items.filter(q=>q.id!==o.id&&q.of!==o.id),w,std)){c.add(r1(e));c.add(r1(e-o.w))}
 return[...c].filter(x=>x>=-.05&&x<=L+.05).sort((a,b)=>Math.abs(a-s)-Math.abs(b-s)).filter(x=>{put(x);return!busy(items,o,std)})}
// ряд занят целиком: предмет меняется местами с соседом, через середину которого его перетянули. set(q,s) сдвигает вдоль стены
export function swap(room,items,o,want,std,set){const w=o.r;if(backWall(o,room,std)!==w||K[o.t].corner)return null;const[a,b]=along(o,room,std),mid=want+o.w/2,row=isUp(o)?1:0;
 for(const q of items){if(q===o||q.lock||q.of===o.id||K[q.t].corner||isAn(q)!==isAn(o)||(isUp(q)?1:0)!==row||backWall(q,room,std)!==w)continue;const[c,d]=along(q,room,std),R=Math.abs(c-b)<1,l=Math.abs(d-a)<1;if(!(R&&mid>(c+d)/2||l&&mid<(c+d)/2))continue;
  const old=[[o,o.x,o.y],[q,q.x,q.y]],was=pairs(items,std);set(q,R?a:b-q.w);set(o,R?d-o.w:c);if(!worse(was,items.filter(x=>x.of!==o.id&&x.of!==q.id),std))return q;for(const[t,x,y]of old){t.x=x;t.y=y}}return null}
// щели 1,5–15 см у стен и между шкафами: чем их закрыть. Возвращает готовые планки
export function gaps(room,items,std=STD){const out=[];for(let w=0;w<4;w++){const st=wallStart(room,w),u=U[w],n=N[w],L=wallLen(room,w),A=[];
  for(const o of items){if(isBoard(o)||isAn(o)||o.t==='hd')continue;for(const f of rects(o,std)){const p=(x,y)=>[(x-st[0])*u[0]+(y-st[1])*u[1],(x-st[0])*n[0]+(y-st[1])*n[1]],a=p(f.x0,f.y0),b=p(f.x1,f.y1);if(Math.min(a[1],b[1])<4)A.push({o,a:Math.min(a[0],b[0]),b:Math.max(a[0],b[0]),own:backWall(o,room,std)===w})}}
  for(const up of[0,1]){const l=A.filter(e=>up?!isLow(e.o)&&e.o.t!=='pnl':!isUp(e.o)).sort((p,q)=>p.a-q.a),E=[{b:0},...l,{a:L}];
   for(let i=1;i<E.length;i++){const p=E[i-1],q=E[i],a=R1(Math.max(0,...E.slice(0,i).map(e=>e.b))),g=R1(q.a-a);if(g<1.5||g>15)continue;const nb=[p,q].filter(e=>e.o&&e.own&&K[e.o.t].fr!=='filler').map(e=>e.o),m=up?nb.find(isUp):nb.find(isLow)||nb.sort((x,y)=>size(x,std).h-size(y,std).h)[0];if(!m||!up&&!isLow(m)&&!isTall(m)&&!isWr(m)||m.t==='fr')continue;
    if(room.ops.some(d=>d.wall===w&&d.type==='door'&&d.off<q.a&&d.off+d.w>a))continue;const z=size(m,std),ex=isUp(m)?{h:z.h,el:z.el,d:z.d}:isLow(m)?{}:{h:z.h,d:z.d},o=placeAt(room,w,isUp(m)?'ufl':isLow(m)?'bfl':'tfl',g,a,std,ex);o.id=uid();if(!busy([...items,...out],o,std))out.push(o)}}}
 return out}
// свободное место для нового предмета: у стен по порядку, потом посреди комнаты; ok — дополнительная проверка
export function free(room,items,o,walls,std,ok=()=>true){const ex={d:o.d,h:o.h,el:o.el};for(const k in ex)if(ex[k]==null)delete ex[k];
 if(!K[o.t].corner)for(const w of walls){const p={...o},put=s=>{const q=placeAt(room,w,o.t,o.w,s,std,ex);p.r=w;p.x=q.x;p.y=q.y};const l=spots(room,items,p,w,0,std,put).filter(s=>{put(s);return ok(p)});if(l.length){put(l[0]);return{r:p.r,x:p.x,y:p.y}}}
 return null}
export function floor(room,items,o,std){const p={...o,r:0},d=size(o,std).d,cx=room.w/2,cy=room.l/2,c=[];for(let x=o.w/2;x<=room.w-o.w/2+.01;x+=10)for(let y=d/2;y<=room.l-d/2+.01;y+=10)c.push([x,y]);c.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
 for(const[x,y]of c){p.x=Math.round(x*10)/10;p.y=Math.round(y*10)/10;if(!busy(items,p,std))return{r:0,x:p.x,y:p.y}}return null}
