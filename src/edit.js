// Смена типа предмета на месте: ширина подбирается, соседние простые шкафы подстраиваются
import {K,MECH,STD,canServo,placeAt,along,backWall,wallLen,rects,hitR,checks,isUp,isLow,isTall,isAn,uid} from './data.js';
export const FRIDGE={two:{n:'Двухдверный',w:60,h:200,d:65},one:{n:'Однодверный',w:60,h:185,d:65},sbs:{n:'Две двери рядом',w:90,h:180,d:70},fd:{n:'Две двери и ящики',w:90,h:180,d:70}};
export const FRC=[['Сталь','#c9cdd1'],['Белый','#f4f4f2'],['Чёрный','#2a2c2f'],['Бежевый','#ddd0b8']];
const GROUPS=[['bd','bdr','bbt','bsk','bov','bdw','btb','btv'],['ud','ug','ul','utm','us','uh','hd'],['tp','tov','tcg','tpk','tfr','fr'],['wc','wh','wb','ww','wn','wk','wp']];
const EXACT={bov:1,bdw:1,uh:1,hd:1,tov:1,tfr:1,fr:1,tpk:1},PLAIN={bd:1,bdr:1,ud:1,ug:1,us:1,tp:1,bfl:1,ufl:1},FILL={bfl:1,ufl:1};
// на что можно сменить предмет: [тип, вид холодильника, название]
export function kinds(o){if(o.t==='fr'||o.t==='tfr')return[...Object.entries(FRIDGE).map(([ft,q])=>['fr',ft,q.n]),['tfr','','Встроенный']];
 return(GROUPS.find(g=>g.includes(o.t))||[]).map(t=>[t,t==='fr'?'two':'',K[t].n])}
export const isKind=(o,[t,ft])=>o.t===t&&(t!=='fr'||(o.ft||'two')===ft);
const near=(l,x)=>l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const lv=o=>isLow(o)?1:isUp(o)?2:3,over=(a,b)=>!isAn(a)&&!isAn(b)&&(lv(a)===lv(b)||lv(a)===3||lv(b)===3);
export function retype(room,items,std=STD,id,[t,ft]){const o=items.find(q=>q.id===id),k=K[t],F=t==='fr'&&FRIDGE[ft||'two'],n={id:o.id,t,w:0,x:o.x,y:o.y,r:o.r};
 for(const q of['fc','hs','lock','cm','frc'])if(o[q]!=null)n[q]=o[q];
 if(o.t===t)for(const q of['dr','doors','glass','hob','fill','sec','kc'])if(o[q]!=null)n[q]=o[q];
 if(o.m&&MECH[t]?.[o.m])n.m=o.m;if(o.sv&&canServo(n))n.sv=o.sv;if(isUp(o)&&isUp(n)&&t!=='hd'&&o.t!=='hd')for(const q of['h','el'])if(o[q]!=null)n[q]=o[q];
 if(F)Object.assign(n,{ft:ft||'two',h:F.h,d:F.d});else if(o.t!=='fr'&&isTall(o)&&o.h)n.h=o.h;
 if(t==='wb')n.h=room.h;if(k.kid)n.kc=o.kc||['#9fc3d9','#f2f1ec'];
 n.w=F?F.w:EXACT[t]?near(k.ws,o.w):Math.max(Math.min(...k.ws),Math.min(Math.max(...k.ws),o.w));
 const put=(q,s,w=q.w)=>{q.w=Math.round(w*10)/10;const p=placeAt(room,q.r,q.t,q.w,s,std,{d:q.d,cs:q.cs});q.x=p.x;q.y=p.y},wall=backWall(o,room,std),swap=n2=>items.map(q=>q.id===id?n2:{...q});
 if(wall==null||K[o.t].corner)return{items:swap(n)};
 const[s0,s1]=along(o,room,std),L=wallLen(room,wall),key=q=>q.t+(q.ids||[]).join(),was=new Set(checks(room,{items},std).filter(q=>q.bad).map(key));let err='';
 const hits=(l,m)=>l.filter(q=>q!==m&&over(q,m)&&rects(q,std).some(a=>rects(m,std).some(b=>hitR(a,b,1))));
 const ok=l=>{const b=checks(room,{items:l},std).find(q=>q.bad&&!was.has(key(q)));if(b)err||=b.t;return!b};
 // место, которое освободилось, занимает простой шкаф или добор
 if(n.w<=o.w){const d=Math.round((o.w-n.w)*10)/10,side=items.filter(q=>q.id!==id&&backWall(q,room,std)===wall&&over(q,o)).map(q=>along(q,room,std)),lf=s0<1||side.some(q=>Math.abs(q[1]-s0)<1),rt=s1>L-1||side.some(q=>Math.abs(q[0]-s1)<1);for(const s of rt&&!lf?[s1-n.w,s0]:[s0,s1-n.w]){const m={...n};put(m,s);const l=swap(m);if(d>=3&&lf&&rt&&t!=='hd'){const up=isUp(m),f={id:uid(),t:d<20?(up?'ufl':'bfl'):up?'ud':'bd',w:d,r:o.r,...(up&&n.h?{h:n.h}:{})};put(f,s===s0?s0+n.w:s0);if(!hits(l,f).length)l.push(f)}if(ok(l))return{items:l}}return{err:err||'Здесь не помещается'}}
 const starts=[s0,s1-n.w].map(s=>Math.max(0,Math.min(L-n.w,s)));
 // сначала свободное место, потом сужаем простых соседей
 for(const shrink of[0,1])for(const s of starts){const m={...n};put(m,s);let l=swap(m),note='',bad=false;const h=hits(l,m);if(h.length&&!shrink)continue;
  for(const q of h){if(!PLAIN[q.t]||q.lock||q.hob||q.r!==o.r){bad=true;err||=`Рядом ${K[q.t].n.toLowerCase()}: нет места`;break}const[a,b]=along(q,room,std),left=a<s,rest=left?s-a:b-(s+m.w);
   if(rest>=20){put(q,left?a:s+m.w,rest);if(!FILL[q.t])note=`Соседний шкаф стал ${Math.round(rest*10)/10} см`}
   else if(q.w<=30||FILL[q.t]||rest>=3){if(rest>=3&&lv(q)<3){q.t=isUp(q)?'ufl':'bfl';for(const x of['m','dr','doors','glass','hs'])delete q[x];put(q,left?a:s+m.w,rest);note='Соседний шкаф заменён добором'}else{l=l.filter(x=>x!==q);if(!FILL[q.t])note='Соседний узкий шкаф убран'}}
   else{bad=true;err||='Рядом нет места'}if(bad)break}
  if(!bad&&ok(l))return{items:l,note}}
 // потом сдвигаем весь ряд справа или слева
 const d=n.w-o.w;for(const dir of[1,-1]){const l=swap({...n}),m=l.find(q=>q.id===id),row=l.filter(q=>q!==m&&backWall(q,room,std)===wall&&(dir>0?along(q,room,std)[0]>=s1-.6:along(q,room,std)[1]<=s0+.6));if(row.some(q=>q.lock||K[q.t].corner)||row.some(q=>{const[a,b]=along(q,room,std);return dir>0?b+d>L+.1:a-d<-.1}))continue;if(dir>0?s0+n.w>L+.1:s1-n.w<-.1)continue;
  for(const q of row)put(q,along(q,room,std)[0]+dir*d);put(m,dir>0?s0:s1-n.w);if(ok(l))return{items:l,note:'Соседние шкафы сдвинулись'}}
 return{err:err||'Рядом нет места'}}
