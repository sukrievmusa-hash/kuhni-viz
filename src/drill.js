// Присадка: где сверлить каждую деталь. Миллиметры, x — вдоль длины детали, y — поперёк, от переднего (окромлённого) края.
import {K,STD,size,fronts,plinth,shelves,wsecs,secShelves,isLow,isUp,isTall,isWr,isSlide} from './data.js';
import {T} from './cut.js';
// edge — первое отверстие от переднего края, back — от заднего, hinge — петля от края двери
export const DRILL={edge:50,back:50,hinge:100};
export const DLIM={edge:[30,120],back:[30,120],hinge:[60,200]};
const PIN=37;// система 32: штифты полок и планки петель от переднего края
const hinges=(h,wr)=>wr?(h>160?4:3):h>150?4:h>95?3:2;
// центры петель от нижнего края двери высотой h, мм
export const hingeAt=(h,n,e)=>Array.from({length:n},(_,i)=>Math.round(e+(h-2*e)*i/(n-1)));
// отверстия под стяжку по ширине узла; w — глубина детали
const row=(w,s)=>{const a=s.edge,b=w-s.back;return b-a<60?[Math.round(w/2)]:b-a>420?[a,Math.round((a+b)/2),b]:[a,b]};
// o — предмет, p — деталь из деталировки, j — какая по счёту из одинаковых. Возвращает {holes:[{x,y,d,z,f}],note}; f: face пласть, end торец
export function drill(o,p,j=0,std=STD,set={}){const s={...DRILL,...set},k=K[o.t],H=[],add=(x,y,d,z,n,f='face')=>H.push({x:Math.round(x),y:Math.round(y),d,z,n,f});if(k.corner||!p.m.sheet&&!p.m.face||p.m.k==='hdf')return null;
 const z=size(o,std),wr=isWr(o),pl=isLow(o)||isTall(o)?plinth(std):0,F=fronts(o,std),l=p.l,w=p.w,ends=(n='Стяжка в торец')=>{for(const y of row(w,s))for(const x of[0,l])add(x,y,5,50,n,'end')},cross=(x,n='Стяжка насквозь')=>{for(const y of row(w,s))add(x,y,7,T,n)},pins=x=>{for(const y of[PIN,Math.max(PIN+32,w-20-PIN)])add(x,y,5,12,'Штифт полки')};
 const f=F[p.at?.[j]];
 if(p.n==='Дверь'||p.n==='Фасад ящика'){if(!f)return null;
  if(p.n==='Дверь'&&!f.rot&&!f.pk){if(f.hinge==='T')for(const y of hingeAt(w,2,s.hinge))add(l-22,y,35,13,'Чашка петли');else for(const x of hingeAt(l,hinges(f.h,wr),s.hinge))add(x,22,35,13,'Чашка петли')}
  return H.length?{holes:H,side:f.hinge==='T'?'петли сверху':f.hinge==='R'?'петли справа':'петли слева'}:null}
 if(p.n==='Боковина'){const right=j%2===1;if(wr)cross(60+T/2);else if(o.t!=='uh')cross(T/2);
  if(isLow(o))for(const y of[30,70,w-70,w-30])add(l-T/2,y,7,T,'Стяжка насквозь');else cross(l-T/2);
  if(!wr){const y0=pl;for(const y of shelves(o,std)||[])if(k.fr==='open')cross(y*10);else pins(y*10-T/2-2);
   if(o.t==='bov')cross(l-600);if(o.t==='uh')cross(l/2);if(o.t==='tov')for(const y of[720,1100,1700])cross(l-y);if(o.t==='tfr')cross(l-Math.round(l*.036)*10);
   for(const q of F){if((q.kind==='door'||q.kind==='glass')&&q.hinge===(right?'R':'L')&&!q.pk){const b=(q.y-y0)*10;for(const x of hingeAt(q.h*10-4,hinges(q.h),s.hinge))for(const e of[-16,16])add(b+2+x+e,PIN,5,12,'Планка петли')}
    if(q.kind==='drawer'&&!q.col&&!q.tb&&o.t!=='bbt'){const b=(q.y-y0)*10+45;for(const y of[PIN,PIN+224])if(y<w-20)add(b,y,3,10,'Направляющая ящика')}}}
  else{const sec=wsecs(o),q=sec[right?sec.length-1:0];for(const y of secShelves(q,z.h))pins(y*10-T/2-2);
   for(const d of F)if(d.kind==='door'&&d.hinge===(right?'R':'L')&&(right?d.x+d.w>o.w-1:d.x<1))for(const x of hingeAt(d.h*10-4,hinges(d.h,1),s.hinge))for(const e of[-16,16])add(d.y*10+2+x+e,PIN,5,12,'Планка петли')}
  return{holes:H.filter(h=>h.x>=0&&h.x<=l&&h.y>=0&&h.y<=w),side:right?'правая':'левая'}}
 if(p.n==='Перегородка'&&wr){const sec=wsecs(o);const a=sec[j],b=sec[j+1];ends();for(const[q,n]of[[a,'Штифт полки слева'],[b,'Штифт полки справа']])if(q)for(const y of secShelves(q,z.h)){const x=y*10-(o.t==='wb'?0:60+T)-T/2-2;for(const yy of[PIN,Math.max(PIN+32,w-20-PIN)])if(x>10&&x<l-10)add(x,yy,5,7,n)}return{holes:H,side:'между секциями '+(j+1)+' и '+(j+2)}}
 if(['Дно','Крышка','Цоколь','Полка под духовку','Полка под технику'].includes(p.n)||p.n==='Полка'&&(k.fr==='open'||o.t==='uh')||p.n==='Перегородка'){ends();return{holes:H,side:''}}
 if(p.n==='Планка'){for(const y of[30,70])for(const x of[0,l])add(x,y,5,50,'Стяжка в торец','end');return{holes:H,side:''}}
 if(o.t==='ubr'){const n=Math.max(2,Math.ceil(o.w/50));for(let i=0;i<n;i++)add(l*(i+.5)/n,w,12,100,'Скрытый держатель','end');return{holes:H,side:'с заднего торца'}}
 return null}
// все детали с отверстиями; одинаковые по разметке складываются
export function drillAll(v,mods,std=STD,set){const out=[];for(const m of mods){const o=v.items.find(q=>q.id===m.id);if(!o)continue;for(const p of m.parts){const g=new Map;for(let j=0;j<p.q;j++){const d=drill(o,p,j,std,set);if(!d?.holes.length)continue;const k=JSON.stringify(d);g.has(k)?g.get(k).q++:g.set(k,{no:m.no,mn:m.n,p,j,q:1,...d})}out.push(...g.values())}}return out}
// одинаковые отверстия одной строкой: 6 × Ø7 насквозь
export const holeText=h=>`Ø${h.d}`+(h.z>=T&&h.f==='face'?' насквозь':` глубина ${h.z}`);
// рисунок детали с отверстиями и размерами от левого нижнего угла
// боковины видны с внутренней стороны, поэтому левая и правая зеркальны: у левой низ корпуса справа
export function drillSVG(q,W=900){const{p,holes}=q,k=Math.min((W-120)/p.l,(W*.62)/p.w),w=p.l*k,h=p.w*k,ox=70,oy=64,HH=Math.round(h+130),f=x=>x.toFixed(1),L=q.side==='левая',SD=L||q.side==='правая',X=x=>ox+(L?p.l-x:x)*k,Y=y=>oy+h-y*k,tx=(x,y,s,a='middle',z=13)=>`<text x="${f(x)}" y="${f(y)}" font-size="${z}" text-anchor="${a}" fill="#241d17">${s}</text>`;
 let s=`<rect x="${ox}" y="${oy}" width="${f(w)}" height="${f(h)}" fill="#fbdcb4" stroke="#a9521c" stroke-width="1.5"/><path d="M${ox} ${f(oy+h)}H${f(ox+w)}" stroke="#a9521c" stroke-width="5"/>`+tx(ox+w/2,oy+h+44,`${p.l} мм`,'middle',16)+`<g transform="translate(24 ${f(oy+h/2)}) rotate(-90)">${tx(0,0,`${p.w} мм`,'middle',16)}</g>`;
 for(const h of holes){const r=Math.max(2.5,h.d*k/2);s+=h.f==='end'?`<circle cx="${f(X(h.x))}" cy="${f(Y(h.y))}" r="${f(Math.max(3,r))}" fill="#fff" stroke="#1d5fa8" stroke-width="1.6"/>`:`<circle cx="${f(X(h.x))}" cy="${f(Y(h.y))}" r="${f(r)}" fill="${h.d>=30?'#fff':'#241d17'}" stroke="#241d17" stroke-width="1.4"/>`}
 // размеры: по длине сверху, по ширине справа; тесные подписи пропускаем, они есть в таблице
 if(SD)s+=tx(X(0),oy+h+44,'низ','middle',15)+tx(X(p.l),oy+h+44,'верх','middle',15);let last=-99;for(const x of[...new Set(holes.map(q=>q.x))].sort((a,b)=>X(a)-X(b))){const a=X(x);s+=`<path d="M${f(a)} ${oy-6}V${oy-14}" stroke="#241d17"/>`;if(a-last>32){s+=tx(a,oy-20,x);last=a}}
 last=1e9;for(const y of[...new Set(holes.map(q=>q.y))].sort((a,b)=>a-b)){const a=Y(y);s+=`<path d="M${f(ox+w+6)} ${f(a)}H${f(ox+w+14)}" stroke="#241d17"/>`;if(last-a>14){s+=tx(ox+w+18,a+4,y,'start');last=a}}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}" font-family="Manrope,Arial,sans-serif"><rect width="${W}" height="${HH}" fill="#fff"/>${s}</svg>`}
