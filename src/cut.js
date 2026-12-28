// Для цеха: номера модулей, деталировка, раскрой листов и список закупки. Все размеры здесь в миллиметрах.
import {K,U,N,FAC,FCOL,TOPM,TCOL,apName,HND,HW,WFILL,STD,size,fronts,plinth,shelves,secShelves,isBoard,along,backWall,wallLen,runs,isles,wsecs,isLow,isUp,isAn,isTall,isWr,isSlide,isWood,colorName,facCol,mechs,MECH,canServo} from './data.js';
export const T=16;// толщина ЛДСП
export const SHEETS=[[2750,1830],[2800,2070],[2440,1830]];
export const TRIM=10,KERF=4;// обрезка края листа и ширина пропила
export const BODYC=[['Белый','#f3f2ee'],['Серый','#bdbcb8'],['Графит','#4a4b4d'],['Дуб','#c9a77c','wood']];
// номера модулей: нижние, пеналы, навесные, шкафы; внутри группы по стенам слева направо
export function numbers(room,v,std=STD){const g=o=>isLow(o)?0:isTall(o)?1:isAn(o)?2.5:isUp(o)?2:3,s=o=>[g(o),o.r,along(o,room,std)[0]];
 const l=v.items.filter(o=>K[o.t].lv!=='obs').map(o=>[o,s(o)]).sort((a,b)=>a[1][0]-b[1][0]||a[1][1]-b[1][1]||a[1][2]-b[1][2]);return new Map(l.map(([o],i)=>[o.id,i+1]))}
const hwn=v=>v.hw==='blum'?'Blum':HW[v.hw].toLowerCase();
const hinges=(h,wr)=>wr?(h>160?4:3):h>150?4:h>95?3:2;
// материалы: sheet — режем из листа сами, иначе заказываем в размер
function mats(v){const bc=colorName(BODYC,v.body),cut={ldsp:1,agt:1}[v.fac];
 const body={k:'body',n:`ЛДСП 16 · ${bc}`,c:bc,hex:v.body,sheet:1,grain:!!BODYC.find(q=>q[1]===v.body&&q[2])};
 const hdf={k:'hdf',n:'ХДФ 3 мм',hex:'#efe9df',sheet:1};
 const face=c=>{const cn=colorName(FCOL,c);if(v.fac==='ldsp'&&c.toLowerCase()===v.body.toLowerCase())return body;return{k:'f'+c,n:`${v.fac==='ldsp'?'ЛДСП 16':FAC[v.fac]} · ${cn}`,c:cn,hex:c,sheet:cut,grain:isWood(c)||v.fac==='ven',face:1}};
 return{body,hdf,face,glass:c=>({k:'g'+c,n:`Фасад со стеклом · ${colorName(FCOL,c)}`,hex:c,face:1}),slide:{k:'slide',n:'Двери-купе (размер по проёму)',hex:'#cfdde6',face:1}}}
// деталировка: список модулей с деталями и фурнитурой. Деталь: l — вдоль рисунка, w — поперёк, e=[кромок по длине, по ширине]
export function details(room,v,std=STD){const M=mats(v),num=numbers(room,v,std),out=[];
 for(const it of v.items){const k=K[it.t];if(k.lv==='obs'||it.t==='fr'||it.t==='hd'||it.t==='btp')continue;
  const z=size(it,std),parts=[],hw={},F=fronts(it,std),W=Math.round(it.w*10),wr=isWr(it),base=isLow(it)||isTall(it),pl=base?plinth(std):0,H=Math.round((isLow(it)?72:z.h-pl)*10),up=isUp(it);
  const D=Math.floor((z.d*10-(isSlide(it)||k.fr==='board'||k.fr==='side'||k.fr==='walk'||k.fr==='open'?0:18))/10)*10,I=W-2*T,fm=M.face(facCol(it,v));
  let cur=255;// к какой дверце или секции относится деталь, для бирок
  const P=(n,l,w,q=1,e=[1,0],m=M.body)=>{l=Math.round(l);w=Math.round(w);if(!(q>0&&l>0&&w>0))return;const s=parts.find(p=>p.n===n&&p.l===l&&p.w===w&&p.m.k===m.k&&String(p.e)===String(e));const at=Array(q).fill(cur);if(s){s.q+=q;s.at.push(...at)}else parts.push({n,l,w,q,e,m,at})},Hw=(n,q)=>{if(q>0)hw[n]=(hw[n]||0)+q};
  const shelf=(n,l,w,name='Полка')=>{P(name,l,w,n);Hw('Полкодержатели',n*4)},feet=q=>Hw('Опоры',q);
  const back=(w=W,h=H,n=1)=>P('Задняя стенка',h-4,w-4,n,[0,0],M.hdf);
  // ящик: iw — просвет, hf — высота фасада, см→мм уже переведены
  const box=(iw,hf,d=D)=>{const L=Math.max(250,Math.min(500,Math.floor((d-20)/50)*50));Hw(`Направляющие ${L} мм (${hwn(v)})`,1);
   if(v.hw==='blum'){P('Дно ящика',L-24,iw-75,1,[0,0]);P('Задняя стенка ящика',iw-87,84,1,[1,0]);return}
   const h=Math.max(60,Math.min(200,Math.round((hf-60)/10)*10)),bw=iw-26;P('Боковина ящика',L,h,2,[1,0]);P('Перед и зад ящика',bw-2*T,h,2,[1,0]);P('Дно ящика',L-2,bw-2,1,[0,0],M.hdf)};
  const handle=()=>{if(v.hd==='rail'||v.hd==='knob')Hw(HND[v.hd].replace('Рейлинг','Ручка-рейлинг').replace('Кнопка','Ручка-кнопка'),1);else if(v.hd==='push')Hw('Толкатель push',1)};
  const MN={tcg:'Механизм выкатной колонны',btb:'Механизм выдвижного стола',btv:'ТВ-лифт',utm:'Жалюзи с направляющими',car:'Карусель в угол',cdr:'Угловые ящики, комплект',hf:'Складной подъёмник',hl:'Вертикальный подъёмник'};
  if(MN[it.t])Hw(MN[it.t],1);if(it.t==='tpk')Hw('Механизм прячущейся двери',2);if(MECH[it.t]&&MN[it.m])Hw(MN[it.m],1);if(it.sv&&canServo(it))Hw('Электропривод',F.filter(f=>(f.kind==='drawer'||f.kind==='lift')&&!f.second&&!f.low).length);if(it.cm&&mechs(it).includes(String(it.cm.n||'').trim().slice(0,60)))Hw(String(it.cm.n).trim().slice(0,60),1);
  const face=(f,m=fm)=>{cur=F.indexOf(f);const w=f.w*10-4,h=f.h*10-4,nm=f.kind==='drawer'?'Фасад ящика':f.kind==='lift'?'Фасад подъёмный':f.kind==='panel'?'Фасад посудомойки':'Дверь';
   P(nm,h,f.second?w-17:w,1,[2,2],f.kind==='glass'?M.glass(facCol(it,v)):m);
   if((f.kind==='door'||f.kind==='glass')&&!f.rot)Hw(`Петли (${hwn(v)})`,f.hinge==='T'?2:hinges(f.h,wr));if(f.kind==='lift'&&!f.m)Hw(`Подъёмники (${hwn(v)})`,1);if(f.kind!=='panel'&&!f.low&&!(f.corner&&f.kind==='drawer'&&f.second))handle()};
  if(it.t==='ubr'){P('Полка',W,D,1,[2,2],fm);Hw('Скрытые полкодержатели',Math.max(2,Math.ceil(W/500)))}
  else if(it.t==='pnl')P('Боковая панель',Math.round(z.h*10),D,Math.max(1,Math.round(it.w/1.6)),[2,2],fm);
  else if(k.fr==='filler')P('Планка-добор',H-4,W,1,[2,2],fm);
  else if(it.t==='bdw')F.forEach(f=>face(f));
  else if(k.corner){const L=(n,d,q=1)=>{P(n,W-T,d,q);P(n+' (часть 2)',W-T-d,d,q)};P('Боковина',H,D,2);L('Дно',D);
   if(up||wr)L('Крышка',D);else L('Планка',100,2);if(it.t!=='bcr'||!it.m){L('Полка',D-20,wr?2:1);Hw('Полкодержатели',wr?16:8)}back(W,H,2);if(up)Hw('Навесы',4);else feet(6);if(wr)Hw('Штанга, шт',1);F.forEach(f=>face(f))}
  else if(wr){const sec=wsecs(it),n=sec.length,built=it.t==='wb',walk=k.fr==='walk',sl=isSlide(it),dep=D-(sl?100:0),sw=Math.floor((W-(built?0:2*T)-(n-1)*T)/n),low=k.kid?Math.round(Math.min(70,z.h*.32)*10):60;
   if(built){P('Перегородка',H-10,dep,n-1)}else{P('Боковина',H,D,2);P('Крышка',I,D);P('Дно',I,dep);P('Цоколь',I,low>60?60:low);P('Перегородка',H-92,dep,n-1);if(!walk)back(Math.floor(W/n),H,n)}
   for(const[si,q]of sec.entries()){cur=128+si;if(q.f==='hall'){P('Полка',sw,dep);P('Полка для обуви',sw,dep-20);P('Сиденье банкетки',sw,dep-40);Hw('Крючки',Math.max(2,Math.floor(sw/140)));continue}
    shelf(secShelves(q,z.h).length,sw,dep-20);if(q.f==='rail'||q.f==='mix')Hw('Штанга, шт',1);
    if(q.f==='drawers')for(let i=0;i<3;i++){P('Фасад внутреннего ящика',sw-6,176,1,[2,2]);box(sw,180,dep)}}
   for(const f of F){if(f.kind==='slide'){cur=F.indexOf(f);P(`Дверь: ${WFILL[f.fill].toLowerCase()}`,f.h*10,f.w*10,1,[0,0],M.slide);Hw('Комплект роликов купе',1);continue}
    face(f,k.kid?M.face((it.kc||['#9fc3d9','#f2f1ec'])[f.kind==='door'?(f.idx||0)%2:1]):fm);if(f.kind==='drawer')box(I,f.h*10)}
   if(!built)feet(Math.max(4,(n+1)*2))}
  else{// обычные нижние, навесные, пеналы
   P('Боковина',H,D,2);P('Дно',I,D,it.t==='uh'?0:1);if(isLow(it))P('Планка',I,100,2);else P('Крышка',I,D);
   if(it.t==='bov')P('Полка под духовку',I,D);else if(it.t==='tov')P('Полка под технику',I,D,3);else if(it.t==='tfr')P('Перегородка',I,D);else if(it.t==='uh')P('Полка',I,D-20);
   else if(k.fr==='open')P('Полка',I,D,shelves(it,std).length);else if(it.t==='tpk'){P('Перегородка кармана',H-2*T,D,2);P('Столешница ниши',I-150,D-20);shelf(3,I-150,D-20)}else if(it.t==='btv');else if(it.t==='btb')P('Выдвижная столешница',I-40,700,1,[2,2]);else if(shelves(it,std))shelf(shelves(it,std).length,I,D-20);
   if(!['bsk','bov','tov','tfr','uh'].includes(it.t))back();
   for(const f of F){if(f.kind==='oven'||f.kind==='open'||f.kind==='tamb')continue;face(f);if(f.kind==='drawer'&&!f.col&&!f.tb){if(it.t==='bbt')Hw('Механизм бутылочницы',1);else box(I,f.h*10)}}
   if(up)Hw('Навесы',2);else feet(W>=800?6:4)}
  if(it.t==='bsk'){Hw('Мойка с сифоном',1);Hw('Смеситель',1)}
  out.push({id:it.id,no:num.get(it.id),n:k.n,size:`${W}×${Math.round(z.h*10)}×${Math.round(z.d*10)}`,parts,hw})}
 return out.sort((a,b)=>a.no-b.no)}
export const edgeText=e=>e[0]===2&&e[1]===2?'4 стороны':e[0]===1?'перед':'нет';
export const edgeLen=p=>(p.e[0]*p.l+p.e[1]*p.w)*p.q/1000;
// одинаковые детали складываем: материал, размер, кромка
export function summary(mods){const m=new Map;for(const o of mods)for(const p of o.parts){const k=[p.m.k,p.n,p.l,p.w,p.e].join('|'),c=m.get(k);if(c){c.q+=p.q;c.nos.add(o.no)}else m.set(k,{...p,nos:new Set([o.no])})}
 return[...m.values()].sort((a,b)=>a.m.n.localeCompare(b.m.n,'ru')||b.l*b.w-a.l*a.w)}
// ---------- раскрой: сквозные резы (гильотина), как на форматнике
function packOnce(list,W,H,rot,ord,split){const S=[];for(const p of [...list].sort(ord)){let b=null;
  const tryIn=(sh,si)=>sh.free.forEach((f,fi)=>{for(const r of rot?[0,1]:[0]){const w=r?p.w:p.l,h=r?p.l:p.w;if(w>f.w||h>f.h)continue;const sc=Math.min(f.w-w,f.h-h)+si*1e5;if(!b||sc<b.sc)b={sc,sh,fi,w,h}}});
  S.forEach(tryIn);if(!b){const sh={free:[{x:0,y:0,w:W,h:H}],put:[]};S.push(sh);tryIn(sh,S.length-1)}
  const f=b.sh.free.splice(b.fi,1)[0],w=b.w+KERF,h=b.h+KERF,rw=f.w-w,rh=f.h-h;b.sh.put.push({...p,x:f.x,y:f.y,pw:b.w,ph:b.h});
  const hor=split?rw*f.h<rh*f.w:rw<rh;// куда тянуть сквозной рез
  const A=hor?{x:f.x+w,y:f.y,w:rw,h:b.h}:{x:f.x+w,y:f.y,w:rw,h:f.h},B=hor?{x:f.x,y:f.y+h,w:f.w,h:rh}:{x:f.x,y:f.y+h,w:b.w,h:rh};for(const q of[A,B])if(q.w>30&&q.h>30)b.sh.free.push(q)}
 return S}
export function nest(mods,[L,B]=SHEETS[0]){const g=new Map;for(const o of mods)for(const[pi,p]of o.parts.entries()){if(!p.m.sheet)continue;if(!g.has(p.m.k))g.set(p.m.k,{m:p.m,list:[]});for(let i=0;i<p.q;i++)g.get(p.m.k).list.push({no:o.no,n:p.n,l:p.l,w:p.w,pi,j:i})}
 const W=L-2*TRIM,H=B-2*TRIM,ords=[(a,b)=>b.l*b.w-a.l*a.w,(a,b)=>Math.max(b.l,b.w)-Math.max(a.l,a.w)||b.l*b.w-a.l*a.w,(a,b)=>b.w-a.w||b.l-a.l,(a,b)=>b.l-a.l||b.w-a.w];
 return[...g.values()].map(({m,list})=>{const rot=!m.grain,fits=p=>p.l<=W&&p.w<=H||rot&&p.w<=W&&p.l<=H,big=list.filter(p=>!fits(p)),ok=list.filter(fits);let best=null,bs=1/0;
  // меньше листов, а при равенстве — пустее последний лист (больше цельный остаток)
  for(const o of ords)for(const sp of[0,1]){const S=packOnce(ok,W,H,rot,o,sp),sc=S.length*1e9+(S.length?S[S.length-1].put.reduce((s,p)=>s+p.pw*p.ph,0):0);if(sc<bs){bs=sc;best=S}}
  const area=ok.reduce((s,p)=>s+p.l*p.w,0);return{m,L,B,sheets:best,big,area:area/1e6,use:best.length?area/(best.length*L*B):0}}).sort((a,b)=>b.area-a.area)}
// куски столешницы: в углу вторая плита стыкуется к первой
export function tops(room,v,std=STD){const R=runs(room,v,std),out=[];for(const g of R){const joined=g.a<1&&R.some(q=>q.wall===(g.wall+3)%4&&q.b>wallLen(room,q.wall)-1),a=joined?Math.max(g.a,60):g.a;if(g.b-a>1)out.push({wall:g.wall,l:Math.round((g.b-a)*10),w:600})}
 for(const q of isles(room,v,std)){const a=Math.round((q.x1-q.x0+4)*10),b=Math.round((q.y1-q.y0+4)*10);out.push({wall:null,l:Math.max(a,b),w:Math.min(a,b)})}for(const o of v.items)if(o.t==='btp')out.push({wall:null,l:Math.round(o.w*10),w:Math.round(size(o,std).d*10)});return out}
// ---------- список закупки: [раздел, название, количество, единица]
export function shopping(room,v,std,mods,sheets){const L=[],add=(g,n,q,u)=>{if(q>0)L.push([g,n,q,u])},up=x=>Math.ceil(x*1.1);
 for(const s of sheets)add('Листы',`${s.m.n}, ${s.L}×${s.B}`,s.sheets.length,'шт');
 const ed={},hw={},ord={};for(const o of mods){for(const p of o.parts){const x=edgeLen(p);if(x&&p.m.sheet){const k=p.m.face||p.e[1]===2?`Кромка 2 мм · ${p.m.c||''}`:`Кромка 0,4 мм · ${p.m.c||''}`;ed[k]=(ed[k]||0)+x}if(!p.m.sheet)ord[p.m.n]=(ord[p.m.n]||0)+p.q}for(const k in o.hw)hw[k]=(hw[k]||0)+o.hw[k]}
 for(const k in ed)add('Кромка (с запасом 10%)',k,up(ed[k]),'м');for(const k in ord)add('Фасады на заказ (размеры в деталировке)',k,ord[k],'шт');
 for(const t of tops(room,v,std))add('Столешница, фартук, цоколь',`${TOPM[v.top]} · ${colorName(TCOL,v.tcol)}, ${t.l}×${t.w} мм`,1,'шт');
 const R=runs(room,v,std).reduce((s,g)=>s+g.len,0)/100;if(v.ap!=='none')add('Столешница, фартук, цоколь',`Фартук: ${apName(v).toLowerCase()}`,Math.round(R*std.ap)/100,'м²');
 let pl=0,led=0,gola=0;for(const o of v.items){const k=K[o.t],w=o.w/100;if(isLow(o)||isTall(o)&&o.t!=='fr')pl+=k.corner?2*w-1.12:w;if(isUp(o)&&!isAn(o)&&!isBoard(o)&&o.t!=='hd')led+=w;if(isLow(o))gola+=(k.corner?2*w-1.12:w)*Math.max(1,fronts(o,std).filter(f=>f.kind==='drawer').length)}
 const m1=x=>Math.ceil(x*10)/10;add('Столешница, фартук, цоколь',`Цоколь, высота ${Math.round(plinth(std)*10)} мм`,m1(pl),'м');
 for(const k of Object.keys(hw).sort((a,b)=>a.localeCompare(b,'ru')))add('Фурнитура',k,hw[k],/^Направляющие|^Комплект/.test(k)?'компл.':'шт');
 if(v.hd==='gola')add('Фурнитура','Профиль Gola',m1(gola),'м');if(v.led)add('Фурнитура','Подсветка под навесные',m1(led),'м');return L}
