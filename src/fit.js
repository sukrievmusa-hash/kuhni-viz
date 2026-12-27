// Мебель не заходит друг на друга: пересечения, ближайшее свободное место у стены, обмен местами с соседом
import {K,N,U,STD,size,rects,hitR,placeAt,along,backWall,wallLen,wallStart,isUp,isAn} from './data.js';
const E=.3;// см, допуск на округление
export function cross(a,b,std=STD){if(a===b)return false;if(isUp(a)||isUp(b)){const p=size(a,std),q=size(b,std);if(p.el+p.h<=q.el+.5||q.el+q.h<=p.el+.5)return false}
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
// свободное место для нового предмета: у стен по порядку, потом посреди комнаты; ok — дополнительная проверка
export function free(room,items,o,walls,std,ok=()=>true){const ex={d:o.d,h:o.h,el:o.el};for(const k in ex)if(ex[k]==null)delete ex[k];
 if(!K[o.t].corner)for(const w of walls){const p={...o},put=s=>{const q=placeAt(room,w,o.t,o.w,s,std,ex);p.r=w;p.x=q.x;p.y=q.y};const l=spots(room,items,p,w,0,std,put).filter(s=>{put(s);return ok(p)});if(l.length){put(l[0]);return{r:p.r,x:p.x,y:p.y}}}
 return null}
export function floor(room,items,o,std){const p={...o,r:0},d=size(o,std).d,cx=room.w/2,cy=room.l/2,c=[];for(let x=o.w/2;x<=room.w-o.w/2+.01;x+=10)for(let y=d/2;y<=room.l-d/2+.01;y+=10)c.push([x,y]);c.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
 for(const[x,y]of c){p.x=Math.round(x*10)/10;p.y=Math.round(y*10)/10;if(!busy(items,p,std))return{r:0,x:p.x,y:p.y}}return null}
