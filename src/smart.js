// Кухня по ответам: перебирает расстановки, выбирает лучшие, подбирает стиль и материалы
import {K,STYLES,autoKitchen,checks,placeAt,along,backWall,isLow,isUp,isTall} from './data.js';
import {tidyDoors,clashes,clashSum} from './doors.js';
export const ASK={lay:'auto',up:'yes',fr:'free',ov:'base',dw:60,ex:[],len:0,len2:0,bud:'mid',style:'auto'};
export const LAYN={line:'прямая',L:'угловая',U:'П-образная'};
const isHob=o=>o.t==='bov'||o.hob;
// дополнения ставятся вместо обычных шкафов той же ширины, поэтому ряд не сдвигается
function extras(room,a,std,items){const swap=(o,l)=>{items.splice(items.indexOf(o),1,...l)},at=o=>along(o,room,std),ex=a.ex||[];
 const hob=items.find(isHob),same=(o,q)=>o!==q&&o.r===q.r&&backWall(o,room,std)===q.r;
 if(ex.includes('bottle')&&hob){const[h0,h1]=at(hob),c=items.filter(o=>['bd','bdr'].includes(o.t)&&!o.hob&&o.w>=50&&same(o,hob)).map(o=>({o,s:at(o)})).filter(q=>Math.abs(q.s[1]-h0)<1||Math.abs(q.s[0]-h1)<1)[0];
  if(c){const w=c.o.w-20,left=Math.abs(c.s[1]-h0)<1,t=w>=40&&w!==45?c.o.t:'bd';swap(c.o,left?[placeAt(room,c.o.r,t,w,c.s[0],std),placeAt(room,c.o.r,'bbt',20,c.s[0]+w,std)]:[placeAt(room,c.o.r,'bbt',20,c.s[0],std),placeAt(room,c.o.r,t,w,c.s[0]+20,std)])}}
 if(ex.includes('drawers'))for(const o of[...items])if(o.t==='bd'&&o.w>=40)swap(o,[placeAt(room,o.r,'bdr',o.w,at(o)[0],std)]);
 // витрина и полки подальше от плиты
 const far=()=>items.filter(o=>o.t==='ud').sort((p,q)=>hob?Math.hypot(q.x-hob.x,q.y-hob.y)-Math.hypot(p.x-hob.x,p.y-hob.y):0);
 if(ex.includes('shelf')){const o=far().sort((p,q)=>p.w-q.w)[0];if(o)swap(o,[placeAt(room,o.r,'us',o.w,at(o)[0],std)])}
 if(ex.includes('glass')){const o=far().find(q=>q.w>=40);if(o)swap(o,[placeAt(room,o.r,'ug',o.w,at(o)[0],std)])}
 // умные механизмы: карусель в угол и складные подъёмники вместо дверец, до двух штук подальше от плиты
 if(ex.includes('mech')){for(const o of items)if(o.t==='bcr')o.m='car';for(const o of far().filter(q=>q.w===60||q.w===80).slice(0,2))swap(o,[placeAt(room,o.r,'ul',o.w,at(o)[0],std,{m:'hf'})])}
 // высокие навесные: пеналы тянутся до того же верха
 if(a.up==='high'&&std.top+std.ap+92<=room.h-2)for(const o of items){if(isUp(o))o.h=92;else if(K[o.t].lv==='tall')o.h=std.top+std.ap+92}
 return items}
// чего из заказанного не хватило места поставить
function missing(a,items){const has=f=>items.some(f),m=[];if(!has(o=>o.t==='bsk'))m.push('мойка');if(!has(isHob))m.push('плита');if(a.fr!=='none'&&!has(o=>o.t==='fr'||o.t==='tfr'))m.push('холодильник');if(a.ov==='tall'&&!has(o=>o.t==='tov'))m.push('духовка на уровне глаз');if(a.dw&&!has(o=>o.t==='bdw'))m.push('посудомойка');
 if(a.ex?.includes('bottle')&&!has(o=>o.t==='bbt'))m.push('бутылочница');if(a.ex?.includes('mech')&&!has(o=>o.m))m.push('умные механизмы');if(a.up!=='no'){if(a.ex?.includes('glass')&&!has(o=>o.t==='ug'))m.push('витрина');if(a.ex?.includes('shelf')&&!has(o=>o.t==='us'))m.push('открытые полки')}return m}
const under=(room,items,std)=>{const s=items.find(o=>o.t==='bsk');if(!s)return false;const w=room.ops.find(o=>o.type!=='door'&&o.wall===s.r);if(!w)return false;const[a,b]=along(s,room,std);return b>w.off&&a<w.off+w.w};
// длина кухни: общая, если форму подбираем сами, иначе по сторонам
function sizes(a,lay){const n=+a.len||0,m=+a.len2||0;if(a.lay==='auto'){if(!n)return[{}];if(lay==='U')return null;if(lay==='L'){const k=Math.max(150,Math.round(n*.4));return n-k<150?null:[{len:n-k,len2:k},{len:k,len2:n-k}]}}
 if(lay==='line')return n?['C','L','R'].map(at=>({len:n,at})):[{}];if(lay==='U')return[{len2:m}];return n===m?[{len:n,len2:m}]:[{len:n,len2:m},{len:m,len2:n}]}
function forLay(room,a,lay,std){const out=[],seen=new Set,sides=lay==='line'?['L','R']:['R'],sz=sizes(a,lay);if(!sz)return out;
 // не всё поместилось: пробуем плотнее, холодильник на другую сторону
 const more=[{tight:1},...(lay==='line'?[]:[{frS:1},{tight:1,frS:1}])];
 for(const[i,x]of[{},...more].entries()){if(i&&out.some(good))break;for(let wall=0;wall<4;wall++)for(const side of sides)for(const q of sz){const opt={...q,...x,lay,wall,side:'R',frSide:side,fr:a.fr,ov:a.ov,dw:a.dw,up:a.up!=='no'};
  const items=extras(room,a,std,autoKitchen(room,opt,std));if(!items.length)continue;const sig=items.map(o=>[o.t,o.w,o.x,o.y].join()).sort().join('|');if(seen.has(sig))continue;seen.add(sig);
  let c=checks(room,{items,top:'acr'},std);// навесной, который попал на окно, лишний
  const off=c.filter(q=>q.bad&&/на окно/.test(q.t)).flatMap(q=>q.ids).filter(id=>isUp(items.find(o=>o.id===id)));if(off.length){for(const id of off){const i=items.findIndex(o=>o.id===id);if(i>=0)items.splice(i,1)}}
  // петли, порядок шкафов: чтобы дверцы и ящики не задевали друг друга
  tidyDoors(room,items,std,true);c=checks(room,{items,top:'acr'},std);
  const bad=c.filter(q=>q.bad),miss=missing(a,items),win=under(room,items,std),len=items.filter(o=>isLow(o)||isTall(o)).reduce((s,o)=>s+o.w,0),walls=new Set(items.filter(isLow).map(o=>backWall(o,room,std))).size;
  // угловая без угла — это уже не угловая
  const lost=lay==='line'?0:(lay==='U'?2:1)-items.filter(o=>o.t==='bcr').length;
  out.push({lay,wall,items,bad,miss,win,len,lost,score:bad.length*1000+lost*500+miss.length*300+c.filter(q=>q.warn).length*120+Math.min(100,clashSum(clashes(room,items,std)))-(win?80:0)-len*.15-walls})}}
 return out.sort((p,q)=>p.score-q.score)}
const good=q=>q&&!q.bad.length&&!q.lost&&!q.miss.length;
// список расстановок от лучшей к худшей и подсказка, если выбранная форма не подходит комнате
export function layouts(room,a,std){const w=Math.min(room.w,room.l),area=room.w*room.l/1e4,order=w>=270&&area>=13?['L','U','line']:w>=180?['L','line','U']:['line','L','U'],all={};const get=l=>all[l]??=forLay(room,a,l,std);
 const auto=()=>order.find(l=>good(get(l)[0]))||order.filter(l=>get(l).length).sort((p,q)=>get(p)[0].score-get(q)[0].score)[0];
 const lay=a.lay==='auto'?auto():a.lay;let list=lay?get(lay):[];const ok=list.filter(q=>!q.bad.length&&!q.lost);if(ok.length)list=ok.filter(q=>q.miss.length<=ok[0].miss.length+1);else list=list.slice(0,1);
 // форму выбирали мы: показать и лучшие расстановки других форм
 if(a.lay==='auto')list=[...list,...order.filter(l=>l!==lay).map(l=>get(l)[0]).filter(good)];
 let tip=null;if(a.lay!=='auto'&&!good(list[0])){const b=auto();if(b&&b!==a.lay&&(!list[0]||get(b)[0].score<list[0].score-200))tip=b}return{lay,list,tip}}
// стиль «на ваш выбор»: от бюджета, площади и света
export function pickStyle(room,a){if(a.style!=='auto')return{id:a.style,why:''};const area=room.w*room.l/1e4,win=room.ops.some(o=>o.type!=='door');
 if(area<9||!win)return{id:a.bud==='eco'?'scandi':'modern',why:area<9?'светлые фасады, чтобы комната казалась больше':'светлые фасады, потому что нет окна'};
 if(a.bud==='eco')return{id:'scandi',why:'белый и дуб: недорого и не надоедает'};if(area>=14)return{id:a.bud==='top'?'japandi':'neo',why:'места много, можно выразительные фасады'};return{id:'modern',why:'спокойный и подходит к любой комнате'}}
export function material(v,a,id){const st=STYLES.find(q=>q.id===id);Object.assign(v,st.set,{style:st.id});if(!st.set.fcol2)v.fcol2=null;
 if(a.bud==='eco')Object.assign(v,{fac:'film',top:'ldsp',hw:'eco',ap:v.ap==='glass'||v.ap==='stone'?'panel':v.ap,hd:v.hd==='gola'||v.hd==='push'?'rail':v.hd});
 else if(a.bud==='mid')Object.assign(v,{fac:'film',top:'acr',hw:'soft'});
 else Object.assign(v,{fac:v.fac==='film'||v.fac==='ldsp'?'emat':v.fac,top:'qz',hw:'blum'});
 v.led=!!a.ex?.includes('led')&&a.up!=='no';return st}
