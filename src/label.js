// Бирки: номер, название, размер, место на листе и QR. В код зашита сама кухня, поэтому деталь видно в 3D на любом телефоне без входа.
import qrcode from 'qrcode-generator';
import {K,STD,FAC,HND,size,fronts,plinth,shelves,secShelves,isLow,isUp,isTall,isWr,wsecs,newProject} from './data.js';
import {edgeText,T,TRIM} from './cut.js';
// списки только дополняются в конец: по ним читаются уже наклеенные бирки
export const TYPES='bd bdr bsk bov bdw bcr bbt bfl ud ug ul uh uc us ufl hd tcg tpk btb btv utm tp tov tfr fr wc wh wb wcr ww wp wn wk an anc ubr btp pnl tfl'.split(' ');
export const NAMES=['Боковина','Дно','Крышка','Планка','Полка','Задняя стенка','Перегородка','Цоколь','Дверь','Фасад ящика','Фасад подъёмный','Фасад посудомойки','Планка-добор','Боковина ящика','Перед и зад ящика','Дно ящика','Задняя стенка ящика','Полка под духовку','Полка под технику','Полка для обуви','Сиденье банкетки','Фасад внутреннего ящика','Перегородка кармана','Столешница ниши','Выдвижная столешница','Дно (часть 2)','Крышка (часть 2)','Планка (часть 2)','Полка (часть 2)','Боковая панель'];
const MECHI=['','car','cdr','hf','hl'],FTI=['two','one','sbs','fd'],SECI=['rail','shelf','drawers','mix','hall'],FACI=['ldsp','film','emat','egl','agt','ven','stn','met'],HNDI=['rail','gola','push','knob'];
const nameI=n=>NAMES.indexOf(n.startsWith('Дверь')?'Дверь':n);
// все детали по одной, с номером и местом на листе
export function pieces(mods,sheets){const where=new Map;for(const s of sheets)s.sheets.forEach((c,i)=>c.put.forEach(q=>where.set([q.no,q.pi,q.j].join(),{s,i,q})));
 const out=[];for(const o of mods)o.parts.forEach((p,pi)=>{for(let j=0;j<p.q;j++){const at=p.at[j],same=p.at.map((a,i)=>a===at?i:-1).filter(i=>i>=0);out.push({no:out.length+1,mod:o.no,id:o.id,mn:o.n,n:p.n,l:p.l,w:p.w,e:p.e,m:p.m,j:j+1,q:p.q,at,k:same.indexOf(j),kn:same.length,cut:where.get([o.no,pi,j].join())||null})}});return out}
// ---------- упаковка кухни и детали в короткую строку
const A32='0123456789ABCDEFGHIJKLMNOPQRSTUV';
const to32=b=>{let s='',a=0,n=0;for(const x of b){a=a<<8|x;n+=8;while(n>=5){n-=5;s+=A32[a>>n&31]}a&=(1<<n)-1}return n?s+A32[a<<5-n&31]:s},from32=s=>{const o=[];let a=0,n=0;for(const c of s){const i=A32.indexOf(c);if(i<0)throw 0;a=a<<5|i;n+=5;if(n>=8){n-=8;o.push(a>>n&255);a&=(1<<n)-1}}return o};
const W=()=>{const b=[];const f={b,u8:x=>b.push(Math.max(0,Math.min(255,Math.round(x)||0))),u16:x=>{x=Math.max(0,Math.min(65535,Math.round(x)||0));b.push(x>>8,x&255)},col:c=>{const n=parseInt(String(c||'#cccccc').slice(1),16)||0;b.push(n>>16&255,n>>8&255,n&255)}};return f};
const R=b=>{let i=0;const u8=()=>{if(i>=b.length)throw 0;return b[i++]},u16=()=>u8()<<8|u8();return{u8,u16,col:()=>'#'+[u8(),u8(),u8()].map(x=>x.toString(16).padStart(2,'0')).join('')}};
export function packRoom(r,v,std=STD){const w=W();w.u8(1);w.u16(r.w*10);w.u16(r.l*10);w.u8(r.h/2);w.u8(std.top);w.u8(std.ap);w.u8(std.uh);w.u8(Math.max(0,FACI.indexOf(v.fac))<<3|Math.max(0,HNDI.indexOf(v.hd))<<1|(v.fcol2?1:0));w.col(v.fcol);if(v.fcol2)w.col(v.fcol2);w.col(v.tcol);w.col(v.body);
 const its=v.items.filter(o=>K[o.t].lv!=='obs');w.u8(its.length);
 for(const o of its){const ext=[o.h,o.el,o.d,o.dr||o.doors,o.m,o.ft,o.sec?.length,o.sh!=null?1:0].map((x,i)=>x!=null&&x!==0&&x!==''?1<<i:0).reduce((a,b)=>a|b,0);
  w.u8(TYPES.indexOf(o.t));w.u8(o.r&3|(o.cs===-1)<<2|(o.hs==='R')<<3|(!!o.hob)<<4|(!!o.glass)<<5|(!!ext)<<6|(!!o.fc)<<7);w.u16(o.w*10);w.u16(o.x*10);w.u16(o.y*10);
  if(ext){w.u8(ext);if(ext&1)w.u16(o.h*10);if(ext&2)w.u16(o.el*10);if(ext&4)w.u16(o.d*10);if(ext&8)w.u8((o.dr||0)<<4|(o.doors||0));if(ext&16)w.u8(Math.max(0,MECHI.indexOf(o.m)));if(ext&32)w.u8(Math.max(0,FTI.indexOf(o.ft)));if(ext&64){w.u8(o.sec.length);for(const q of o.sec)w.u8(Math.max(0,SECI.indexOf(q.f))|(q.n!=null?Math.min(14,q.n)+1:0)<<4)}if(ext&128){const l=shelves(o,std)||[];w.u8(l.length);for(const x of l)w.u16(x*10)}}
  if(o.fc)w.col(o.fc)}
 return{bytes:w.b,ids:its.map(o=>o.id)}}
export function code(base,P){const w=W();w.u16(P.no);w.u8(base.ids.indexOf(P.id));w.u8(Math.max(0,nameI(P.n)));w.u16(P.l);w.u16(P.w);w.u8(P.at);w.u8(P.k);w.u8(P.kn);w.u8(P.mod);w.u8(P.cut?P.cut.i+1:0);return to32([...base.bytes,...w.b])}
// hs у шкафа с двумя дверцами не важен, у остальных нужен для показа
export function decode(s){const r=R(from32(s));if(r.u8()!==1)throw 0;const p=newProject('Деталь'),rm=p.rooms[0],v=rm.variants[0];rm.w=r.u16()/10;rm.l=r.u16()/10;rm.h=r.u8()*2;p.std={...STD,top:r.u8(),ap:r.u8(),uh:r.u8()};const f=r.u8();v.fac=FACI[f>>3]||'film';v.hd=HNDI[f>>1&3];v.fcol=r.col();if(f&1)v.fcol2=r.col();v.tcol=r.col();v.body=r.col();v.led=false;
 const n=r.u8();for(let i=0;i<n;i++){const t=TYPES[r.u8()],g=r.u8();if(!t||!K[t])throw 0;const o={id:'i'+i,t,r:g&3};if(g&4)o.cs=-1;else if(K[t].corner)o.cs=1;if(g&8)o.hs='R';if(g&16)o.hob=true;if(g&32)o.glass=true;o.w=r.u16()/10;o.x=r.u16()/10;o.y=r.u16()/10;
  if(g&64){const e=r.u8();if(e&1)o.h=r.u16()/10;if(e&2)o.el=r.u16()/10;if(e&4)o.d=r.u16()/10;if(e&8){const q=r.u8();if(q>>4)o.dr=q>>4;if(q&15)o.doors=q&15}if(e&16)o.m=MECHI[r.u8()]||'';if(e&32)o.ft=FTI[r.u8()]||'two';if(e&64){const c=r.u8();o.sec=Array.from({length:c},()=>{const x=r.u8(),q={f:SECI[x&15]||'shelf'};if(x>>4)q.n=(x>>4)-1;return q})}if(e&128)o.sh=Array.from({length:r.u8()},()=>r.u16()/10)}
  if(g&128)o.fc=r.col();if(K[t].kid)o.kc=['#9fc3d9','#f2f1ec'];v.items.push(o)}
 if(!(rm.w>=60&&rm.l>=60&&rm.h>=100))throw 0;
 const part={no:r.u16(),item:v.items[r.u8()],n:NAMES[r.u8()]||'Деталь',l:r.u16(),w:r.u16(),at:r.u8(),k:r.u8(),kn:r.u8(),mod:r.u8(),sheet:r.u8()};if(!part.item)throw 0;return{p,r:rm,v,part}}
// где деталь стоит в своём шкафу: центр и размер в см от середины шкафа и от пола; null — показываем весь шкаф
export function place(P,std=STD){const o=P.item,k=K[o.t];if(k.corner)return null;const z=size(o,std),wr=isWr(o),pl=isLow(o)||isTall(o)?plinth(std):0,Wd=o.w,H=isLow(o)?72:z.h-pl,y0=z.el+pl,zb=-z.d/2,zf=z.d/2,t=T/10,l=P.l/10,w=P.w/10,B=(x,y,c,a,b,d)=>({x,y,z:c,w:a,h:b,d}),row=(P.k+1)/(P.kn+1),F=fronts(o,std);
 if(P.n==='Планка-добор')return B(0,y0+H/2,0,Wd,H,z.d);
 if(P.at<128){const f=F[P.at];if(!f)return null;const x=-Wd/2+f.x+f.w/2,y=z.el+f.y+f.h/2;if(/^(Дверь|Фасад)/.test(P.n))return B(x,y,zf-.9,f.w,f.h,2.4);
  const by=z.el+f.y+2;if(P.n==='Боковина ящика')return B(x+(P.k%2?1:-1)*(f.w/2-3.5),by+w/2,zf-3-l/2,t,w,l);if(P.n==='Дно ящика')return B(x,by,zf-3-l/2,w,1,l);if(/ящика$/.test(P.n))return B(x,by+w/2,P.n[0]==='З'||P.k%2?zf-45:zf-4,l,w,t);return null}
 if(P.at<255){const n=wsecs(o).length,sw=(Wd-2*t)/n,x=-Wd/2+t+(P.at-128+.5)*sw;if(P.n==='Полка')return B(x,secShelves(wsecs(o)[P.at-128],z.h)[P.k]??y0+H*row,zb+w/2,sw,t,w);if(P.n==='Полка для обуви')return B(x,y0+20,zb+w/2,sw,t,w);if(P.n==='Сиденье банкетки')return B(x,y0+45,zb+w/2,sw,t,w);return B(x,y0+30,0,sw,56,z.d)}
 switch(P.n){case'Боковина':return B((P.k?1:-1)*(Wd/2-t/2),y0+H/2,zb+w/2,t,H,w);case'Дно':return B(0,y0+t/2,zb+w/2,l,t,w);case'Крышка':return B(0,y0+H-t/2,zb+w/2,l,t,w);case'Планка':return B(0,y0+H-t/2,P.k?zb+w/2:zf-2-w/2,l,t,w);case'Задняя стенка':return B(-Wd/2+Wd/P.kn*(P.k+.5),y0+H/2,zb+.3,w,H,.6);
  case'Цоколь':return B(0,y0+w/2,zf-4,l,w,t);case'Перегородка':return wr?B(-Wd/2+Wd*row,y0+H/2,zb+w/2,t,l,w):B(0,y0+H*.64,zb+w/2,l,t,w);case'Полка под духовку':return B(0,y0+H-60,zb+w/2,l,t,w);case'Боковая панель':return B(-Wd/2+Wd/P.kn*(P.k+.5),y0+H/2,0,t,H,w);case'Полка':case'Полка под технику':return B(0,y0+(P.n==='Полка'&&shelves(o,std)?.[P.k]||H*row),zb+w/2,l,t,w)}return null}
// ---------- рисунок бирки, 58×40 мм; k — точек в миллиметре
export function qr(url,data){for(const ec of['M','L']){const q=qrcode(0,ec);q.addData(url+'#d=','Byte');q.addData(data,'Alphanumeric');q.make();if(ec==='L'||q.getModuleCount()<=57)return q}}
export const LW=58,LH=40;
export function drawLabel(g,X,Y,k,L,q){const m=x=>x*k,n=q.getModuleCount(),box=28,c=Math.max(1,Math.floor(m(box)/n)),qs=c*n,qx=Math.round(X+m(LW-2)-qs),qy=Math.round(Y+m(LH-2)-qs),lw=(qx-X)/k-4;
 g.fillStyle='#fff';g.fillRect(X,Y,m(LW),m(LH));g.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect(qx+j*c,qy+i*c,c,c);
 const t=(s,x,y,z,b=400,al='left',mx)=>{g.font=`${b} ${m(z)}px Manrope,Arial,sans-serif`;g.textAlign=al;g.fillText(s,X+m(x),Y+m(y),mx?m(mx):undefined)};
 t(String(L.no),2,9.2,9.5,800);t(`Шкаф №${L.mod}`,LW-2,4.6,3.2,700,'right');t(L.cut?`лист ${L.cut.i+1} · ${L.j} из ${L.q}`:`на заказ · ${L.j} из ${L.q}`,LW-2,8.4,2.8,400,'right');
 const words=L.n.split(' '),ln=[''];g.font=`700 ${m(3.1)}px Manrope,Arial,sans-serif`;for(const w of words){const s=ln[ln.length-1];if(s&&g.measureText(s+' '+w).width>m(lw))ln.push(w);else ln[ln.length-1]=s?s+' '+w:w}let y=14.4;for(const s of ln.slice(0,2)){t(s,2,y,3.1,700,'left',lw);y+=3.6}
 y+=1;t(`${L.l} × ${L.w}`,2,y,4.2,800,'left',lw);y+=3.6;t('кромка: '+edgeText(L.e),2,y,2.5,400,'left',lw);if(L.cut){y+=2.9;t(L.m.n,2,y,2.3,400,'left',lw)}
 if(L.cut){const{s,i,q:p}=L.cut,h=Math.min(12,lw*s.B/s.L,LH-3-y),f=h/s.B,ox=X+m(2),oy=Y+m(LH-2-h);g.lineWidth=Math.max(1,k*.12);g.strokeStyle='#000';for(const a of s.sheets[i].put){const r=[ox+m((TRIM+a.x)*f),oy+m((TRIM+a.y)*f),m(a.pw*f),m(a.ph*f)];if(a===p)g.fillRect(...r);else g.strokeRect(...r)}g.strokeRect(ox,oy,m(s.L*f),m(h))}
 else t(L.m.n,2,LH-2.6,2.4,400,'left',lw)}
