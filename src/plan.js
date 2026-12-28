// Чертежи: план сверху и развёртка стены (вид на фасады).
import {K,U,N,STD,size,foot,rects,fronts,along,backWall,wallLen,wallStart,runs,plinth,wsecs,isLow,isUp,isAn,isTall,isWr,fmt,uid,isSlide,facCol,apCol,shelves,secShelves,isBoard} from './data.js';
const f=v=>(+v).toFixed(1);
export const DARK={bg:'none',fl:'var(--fl)',wall:'var(--wl)',ln:'var(--tx)',mu:'var(--mu)',acc:'var(--bl)',lab:'var(--pn)',txt:'var(--tx)',on:'var(--on)',win:'var(--win)',up:'var(--tx)',st:'var(--st)',rd:'var(--rd)',tx:'var(--tx)',gl:'#6f93ad'};
export const LIGHT={bg:'#fff',fl:'#ffffff',wall:'#3b332c',ln:'#241d17',mu:'#8b8074',acc:'#a9521c',lab:'#fff',txt:'#241d17',on:'#fff',win:'#dcebf5',up:'#241d17',st:'#efebe5',rd:'#c0263a',tx:'#241d17',gl:'#dcebf5'};
export function label(x,y,s,o={}){const fs=o.fs||11,w=String(s).length*fs*.6+12,h=fs+8;
 return`<g ${o.at||''} ${o.at?'style="cursor:pointer"':''}>${o.at?`<rect x="${f(x-w/2-8)}" y="${f(y-h/2-9)}" width="${f(w+16)}" height="${h+18}" fill="transparent"/>`:''}<rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${h}" rx="${h/2}" fill="${o.bg||'none'}"/><text x="${f(x)}" y="${f(y+fs*.36)}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="${o.c||'var(--on)'}">${s}</text></g>`}
export function fitView(b,w,h,pad=[46,46,46,46]){const bw=Math.max(1,b.x1-b.x0),bh=Math.max(1,b.y1-b.y0),k=Math.min((w-pad[1]-pad[3])/bw,(h-pad[0]-pad[2])/bh);return{k,ox:pad[3]+(w-pad[1]-pad[3]-bw*k)/2-b.x0*k,oy:pad[0]+(h-pad[0]-pad[2]-bh*k)/2-b.y0*k}}
const hx=c=>/^#[0-9a-f]{6}$/i.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):null;
let BASE='var(--fl)';
const mixc=(c,p,b=BASE)=>{if(b==='transparent')return`color-mix(in srgb,${c} ${p}%,transparent)`;const A=hx(c),B=hx(b);if(A&&B)return'#'+A.map((v,i)=>Math.round(v*p/100+B[i]*(100-p)/100).toString(16).padStart(2,'0')).join('');return`color-mix(in srgb,${c} ${p}%,${b})`};
// ---------- план
export function drawPlan(r,v,S,k,T,o={}){const std=o.std||STD;BASE=T.fl;let s='';const P=(x,y)=>S(x,y).map(f).join(' '),rect=(q,a)=>{const A=S(q.x0,q.y0),B=S(q.x1,q.y1);return`<rect x="${f(Math.min(A[0],B[0]))}" y="${f(Math.min(A[1],B[1]))}" width="${f(Math.abs(B[0]-A[0]))}" height="${f(Math.abs(B[1]-A[1]))}" ${a}/>`};
 const t=12;// толщина стены на чертеже
 s+=`<path d="M${P(-t,-t)}L${P(r.w+t,-t)}L${P(r.w+t,r.l+t)}L${P(-t,r.l+t)}ZM${P(0,0)}L${P(0,r.l)}L${P(r.w,r.l)}L${P(r.w,0)}Z" fill="${T.wall}" fill-rule="evenodd"/>`;
 s+=`<rect x="${f(S(0,0)[0])}" y="${f(S(0,0)[1])}" width="${f(r.w*k)}" height="${f(r.l*k)}" fill="${o.mini?T.fl:'none'}"/>`;
 // проёмы
 for(const op of r.ops){const st=wallStart(r,op.wall),u=U[op.wall],n=N[op.wall],a=[st[0]+u[0]*op.off,st[1]+u[1]*op.off],b=[a[0]+u[0]*op.w,a[1]+u[1]*op.w],sel=o.selOp===op.id,c=sel?T.acc:T.ln;
  const q=[a,b,[b[0]-n[0]*t,b[1]-n[1]*t],[a[0]-n[0]*t,a[1]-n[1]*t]];s+=`<path d="M${q.map(p=>P(...p)).join('L')}Z" fill="${op.type==='door'?(o.mini?T.fl:T.st):T.win}" stroke="${c}" stroke-width="${sel?2:1}"/>`;
  if(op.type==='door'){const L=op.w,hx=a,ex=[a[0]+n[0]*L,a[1]+n[1]*L],A=S(...hx),B=S(...ex),C=S(...b);s+=`<path d="M${A.map(f).join(' ')}L${B.map(f).join(' ')}" stroke="${c}" stroke-width="1.6"/><path d="M${B.map(f).join(' ')}A${f(L*k)} ${f(L*k)} 0 0 ${op.wall%3?1:0} ${C.map(f).join(' ')}" fill="none" stroke="${c}" stroke-dasharray="3 3" opacity=".7"/>`}
  else{const m1=[(a[0]+q[3][0])/2,(a[1]+q[3][1])/2],m2=[(b[0]+q[2][0])/2,(b[1]+q[2][1])/2];s+=`<path d="M${P(...m1)}L${P(...m2)}" stroke="${c}"/>`}}
 // столешница по рядам
 const tc=v.tcol;
 const L=v.items.filter(isLow),UP=v.items.filter(isUp),TA=v.items.filter(q=>!isLow(q)&&!isUp(q));
 for(const it of r.obs||[]){const z=foot(it,std),c=o.selItem===it.id?T.acc:T.mu;if(it.t==='pipe'){const p=S(it.x,it.y);s+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(it.w/2*k)}" fill="${T.wall}" stroke="${c}" stroke-width="${o.selItem===it.id?2.4:1}"/>`}else s+=rect(z,`fill="${T.wall}" stroke="${c}" stroke-width="${o.selItem===it.id?2.4:1}"`)}
 const bad=new Set(o.bad||[]);
 const body=(it,lw=1.3)=>{const on=isSel(o,it),c=on?T.acc:bad.has(it.id)?T.rd:T.ln;return{c,sw:on?2.4:lw}};
 for(const it of [...TA,...L]){const kk=K[it.t],z=size(it,std),{c,sw}=body(it),n=N[it.r],u=U[it.r];
  const tops=isLow(it)?rects(it,std).map(q=>grow(q,it,kk.corner?4:60-z.d,std)):rects(it,std);
  const fill=isLow(it)?mixc(tc,o.mini?70:42):it.t==='fr'?mixc(it.frc||'#c9ccd0',55):mixc(facCol(it,v),isWr(it)?40:55);
  if(kk.corner&&isLow(it)){const A=tops[0],B=tops[1];s+=rect(A,`fill="${fill}" stroke="none"`)+rect(B,`fill="${fill}" stroke="none"`);s+=cornerPath(it,S,std,60,`fill="none" stroke="${c}" stroke-width="${sw}"`)}
  else for(const q of tops)s+=rect(q,`fill="${fill}" stroke="${c}" stroke-width="${sw}"`);
  // фасадная линия
  const fz=foot(it,std),cx=(fz.x0+fz.x1)/2,cy=(fz.y0+fz.y1)/2,fw=kk.corner?it.w:z.w,fd=kk.corner?it.w:z.d;
  const fp=(a,dd)=>[cx+u[0]*a+n[0]*dd,cy+u[1]*a+n[1]*dd];
  if(!kk.corner&&!isLow(it)){const A=S(...fp(-fw/2,fd/2)),B=S(...fp(fw/2,fd/2));s+=`<path d="M${A.map(f).join(' ')}L${B.map(f).join(' ')}" stroke="${c}" stroke-width="${isSel(o,it)?3:2.2}"/>`}
  if(o.mini)continue;
  // символы
  if(it.t==='bsk'){const W=Math.min(fw-14,it.w>=80?62:46),D=40;const q=box(cx,cy,u,n,W,D,fd/2-z.d/2+2);s+=poly(q,S,`fill="${mixc('#b9bec4',70)}" stroke="${c}" stroke-width="1"`);const m=S(...fp(0,0));s+=`<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(3*k)}" fill="none" stroke="${c}"/>`;const t1=S(...fp(0,-z.d/2+6)),t2=S(...fp(0,-z.d/2+18));s+=`<path d="M${t1.map(f).join(' ')}L${t2.map(f).join(' ')}" stroke="${c}" stroke-width="2"/>`}
  if(it.t==='bov'||it.hob){const W=Math.min(fw-10,56),D=48,q=box(cx,cy,u,n,W,D,fd/2-z.d/2+2);s+=poly(q,S,`fill="${mixc('#1b1c1e',80)}" stroke="${c}" stroke-width="1"`);for(const[a,b,rr]of[[-W/4,-D/4,8],[W/4,-D/4,6],[-W/4,D/4,6],[W/4,D/4,9]]){const m=S(...fp(a,b+(fd/2-z.d/2+2)));s+=`<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(rr*k)}" fill="none" stroke="#e9e6e1" stroke-opacity=".75"/>`}}
  const tx=(txt,dy=0)=>{const m=S(...fp(0,dy));return fw*k>26?`<text x="${f(m[0])}" y="${f(m[1]+3.5)}" text-anchor="middle" font-size="${Math.min(11,fw*k/4+3).toFixed(1)}" font-weight="600" fill="${c}" opacity=".8">${txt}</text>`:''};
  if(it.t==='bdw')s+=tx('ПММ');if(it.t==='fr')s+=tx('Холод.');if(it.t==='tfr')s+=tx('Холод.');if(it.t==='tov')s+=tx('Духовка');if(it.t==='bbt')s+=tx('Б');if(it.t==='tp')s+=tx('Пенал');
  if(isWr(it)){const A=S(...fp(-fw/2+4,fd/2-6)),B=S(...fp(fw/2-4,fd/2-6)),C=S(...fp(-fw/2+4,fd/2-12)),D=S(...fp(fw/2-4,fd/2-12));if(isSlide(it))s+=`<path d="M${A.map(f).join(' ')}L${B.map(f).join(' ')}M${C.map(f).join(' ')}L${D.map(f).join(' ')}" stroke="${c}" stroke-width="1"/>`;s+=tx(({wc:'Купе',wb:'Купе',ww:'Гардероб',wn:'Прихожая',wk:'Детский',wp:'Пенал',wcr:'Угловой'})[it.t]||'Шкаф',-4)}}
 // навесные пунктиром
 for(const it of UP){const{c,sw}=body(it,1.1),kk=K[it.t];if(kk.corner)s+=cornerPath(it,S,std,32,`fill="${o.mini?'none':mixc(facCol(it,v),14,'transparent')}" stroke="${c}" stroke-width="${sw}" stroke-dasharray="5 3"`);
  else for(const q of rects(it,std))s+=rect(q,`fill="${o.mini?'none':mixc(facCol(it,v),14,'transparent')}" stroke="${c}" stroke-width="${sw}" stroke-dasharray="5 3"`);
  if((it.t==='uh'||it.t==='hd')&&!o.mini){const q=foot(it,std),a=S(q.x0,q.y0),b=S(q.x1,q.y1);s+=`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}M${f(a[0])} ${f(b[1])}L${f(b[0])} ${f(a[1])}" stroke="${c}" stroke-dasharray="4 3" opacity=".7"/>`}}
 return s}
const isSel=(o,it)=>o.selItem===it.id||!!o.selIds?.includes(it.id);
function grow(q,it,dd,std){const n=N[it.r];const r={...q};if(n[0]>0)r.x1+=dd;if(n[0]<0)r.x0-=dd;if(n[1]>0)r.y1+=dd;if(n[1]<0)r.y0-=dd;return r}
function box(cx,cy,u,n,W,D,off){const c=[cx+n[0]*off,cy+n[1]*off];return[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]].map(([a,b])=>[c[0]+u[0]*a+n[0]*b,c[1]+u[1]*a+n[1]*b])}
const poly=(q,S,a)=>`<path d="M${q.map(p=>S(...p).map(f).join(' ')).join('L')}Z" ${a}/>`;
// Г-образный контур углового модуля глубиной D
function cornerPath(it,S,std,D,a){const W=it.w,n=N[it.r],u=U[it.r],c=it.cs||1,bx=it.x-n[0]*W/2,by=it.y-n[1]*W/2,e=[bx+u[0]*c*W/2,by+u[1]*c*W/2],p=(al,de)=>[e[0]-u[0]*c*al+n[0]*de,e[1]-u[1]*c*al+n[1]*de];
 return poly([p(0,0),p(W,0),p(W,D),p(D,D),p(D,W),p(0,W)],S,a)}
// подписи стен (касание — ввод длины)
export function wallLabels(r,S,k,T,edit){let s='';const lab=(i,x,y)=>s+=label(x,y,(edit?`${i+1} · `:'')+fmt(i%2?r.l:r.w),{c:T.txt,bg:T.lab,at:edit?`data-lab="wall:${i}"`:''});
 const a=S(r.w/2,0),b=S(r.w,r.l/2),c=S(r.w/2,r.l),d=S(0,r.l/2);lab(0,a[0],a[1]-26);lab(1,b[0]+34,b[1]);lab(2,c[0],c[1]+26);lab(3,d[0]-34,d[1]);return s}
export function planSVG(r,v,w,h,T=LIGHT,mini,std=STD){const z=fitView({x0:-12,y0:-12,x1:r.w+12,y1:r.l+12},w,h,mini?[10,10,10,10]:[44,52,44,52]),S=(x,y)=>[x*z.k+z.ox,y*z.k+z.oy];
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Manrope,Arial,sans-serif">${T.bg!=='none'?`<rect width="${w}" height="${h}" fill="${T.bg}"/>`:''}${drawPlan(r,v,S,z.k,T,{mini,std})}${mini?'':wallLabels(r,S,z.k,T,false)}</svg>`}
// ---------- развёртка стены wi: x вдоль стены, y высота от пола
export function wallItems(r,v,wi,std){const out=[];for(const it of v.items){const kk=K[it.t];if(kk.lv==='obs')continue;
  if(kk.corner){const j=(it.r+(it.cs||1)+4)%4;if(it.r===wi)out.push({it,cs:it.cs||1,...span(it,wi,std,r)});else if(j===wi)out.push({it,cs:-(it.cs||1),second:1,...span(it,wi,std,r)});continue}
  if(backWall(it,r,std)===wi&&it.r===wi)out.push({it,cs:0,...span(it,wi,std,r)})}return out}
function span(it,wi,std,r){const q=foot(it,std),st=wallStart(r,wi),u=U[wi],a=(q.x0-st[0])*u[0]+(q.y0-st[1])*u[1],b=(q.x1-st[0])*u[0]+(q.y1-st[1])*u[1];return{a:Math.min(a,b),b:Math.max(a,b)}}
export function drawElev(r,v,wi,S,k,T,o={}){BASE=T.fl;const std=o.std||STD,L=wallLen(r,wi),H=r.h,pl=plinth(std);let s='';const P=(x,y)=>S(x,y).map(f).join(' '),R=(x0,y0,x1,y1,a)=>{const A=S(x0,y1),B=S(x1,y0);return`<rect x="${f(A[0])}" y="${f(A[1])}" width="${f(B[0]-A[0])}" height="${f(B[1]-A[1])}" ${a}/>`},ln=(x0,y0,x1,y1,a)=>`<path d="M${P(x0,y0)}L${P(x1,y1)}" ${a}/>`;
 s+=R(0,0,L,H,`fill="${o.mini?T.fl:mixc(T.tx,4)}" stroke="${T.ln}" stroke-width="1.6"`);
 const IT=wallItems(r,v,wi,std);
 // фартук
 if(v.ap!=='none')for(const g of runs(r,v,std).filter(g=>g.wall===wi))s+=R(g.a,std.top,g.b,std.top+std.ap,`fill="${mixc(apCol(v),45)}" stroke="none"`);
 if(v.ap==='tile'&&!o.mini){const t=v.apt||'subway',d={subway:[15,7.5,1,0],subv:[15,7.5,1,90],sq:[10,10,0,0],mos:[2.5,2.5,0,0],zel:[10,10,0,0],big:[60,120,0,0],herr:[15,5,1,45],hex:[8.66,7.5,1,0],brick:[25,7,1,0],kit:[2.5,15,0,0]}[t],pw=d[0]*k,ph=d[1]*k*2,id='ap'+wi+t,gc=(v.gr||'#ece9e3')==='#2f3033'?'#2f3033':'#ffffff',op=(v.gr||'#ece9e3')==='#ece9e3'?.7:.6;
  if(d[0]*k>2.2){const st=`stroke="${gc}" stroke-opacity="${op}" stroke-width=".8"`;s+=`<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${f(pw)}" height="${f(ph)}" patternTransform="rotate(${d[3]})"><path d="M0 0H${f(pw)}M0 ${f(ph/2)}H${f(pw)}M0 0V${f(ph/2)}M${f(d[2]?pw/2:0)} ${f(ph/2)}V${f(ph)}" ${st} fill="none"/></pattern></defs>`;
   for(const g of runs(r,v,std).filter(g=>g.wall===wi))s+=R(g.a,std.top,g.b,std.top+std.ap,`fill="url(#${id})" stroke="none"`)}}
 for(const op of r.ops.filter(q=>q.wall===wi)){const y0=op.type==='door'?0:op.sill,y1=y0+op.h;s+=R(op.off,y0,op.off+op.w,y1,`fill="${op.type==='door'?T.st:T.gl}" stroke="${T.ln}" stroke-width="1.2"`);if(op.type!=='door'){s+=ln(op.off+op.w/2,y0,op.off+op.w/2,y1,`stroke="${T.ln}"`)+R(op.off-4,y0-3,op.off+op.w+4,y0,`fill="${T.ln}"`)}else s+=ln(op.off+op.w-8,y1/2,op.off+op.w-8,y1/2+10,`stroke="${T.ln}" stroke-width="2"`)}
 const bad=new Set(o.bad||[]);
 for(const e of IT){const it=e.it,kk=K[it.t],z=size(it,std),sel=isSel(o,it),c=sel?T.acc:bad.has(it.id)?T.rd:T.ln,sw=sel?2.2:1.1,x0=e.a,x1=e.b,col=facCol(it,v);
  if(it.t==='fr'){const m=(x0+x1)/2,h=z.h,ft=it.ft||'two',C=`stroke="${c}"`,H=C+' stroke-width="2.4"';s+=R(x0+.5,0,x1-.5,h,`fill="${mixc(it.frc||'#c9ccd0',70)}" stroke="${c}" stroke-width="${sw}" rx="${f(3*k)}"`);
   if(ft==='sbs'||ft==='fd'){const y=ft==='fd'?h*.4:0;s+=ln(m,y,m,h,C)+ln(m-4,y+(h-y)*.3,m-4,y+(h-y)*.75,H)+ln(m+4,y+(h-y)*.3,m+4,y+(h-y)*.75,H);if(y)s+=ln(x0+.5,y,x1-.5,y,C)+ln(x0+.5,y/2,x1-.5,y/2,C)+ln(x0+15,y-6,x1-15,y-6,H)+ln(x0+15,y/2-6,x1-15,y/2-6,H)}
   else{const x=it.hs==='L'?x1-5:x0+5;s+=ft==='one'?ln(x,h*.4,x,h*.65,H):ln(x0+.5,h*.66,x1-.5,h*.66,C)+ln(x,h*.66+6,x,h*.66+40,H)+ln(x,h*.66-6,x,h*.66-46,H)}continue}
  if(it.t==='hd'){s+=`<path d="M${P(x0,z.el)}L${P(x1,z.el)}L${P(x1-8,z.el+14)}L${P((x0+x1)/2+12,z.el+20)}L${P((x0+x1)/2+12,H)}L${P((x0+x1)/2-12,H)}L${P((x0+x1)/2-12,z.el+20)}L${P(x0+8,z.el+14)}Z" fill="${mixc('#b9bec4',60)}" stroke="${c}" stroke-width="${sw}"/>`;continue}
  if(isBoard(it)||kk.fr==='side'){s+=R(x0,z.el,x1,z.el+z.h,`fill="${mixc(it.t==='btp'?v.tcol:col,85)}" stroke="${c}" stroke-width="${sw}"`);continue}
  // корпус
  s+=R(x0,z.el,x1,z.el+z.h,`fill="${mixc(v.body,40)}" stroke="${c}" stroke-width="${sw}"`);
  if(isLow(it)||isTall(it))s+=R(x0+1,0,x1-1,pl,`fill="${mixc(T.tx,22)}" stroke="none"`);
  const F=fronts(it,std).filter(q=>!q.second||e.second).filter(q=>e.second?q.second:!q.second);
  const corner=kk.corner;let shift=0;if(corner){const D=isUp(it)?32:56;F.forEach(q=>q.x=e.cs===-1?D:0);if(e.cs===-1)s+=R(x0,z.el+(isLow(it)?pl:0),x0+D,z.el+z.h,`fill="${mixc(v.body,30)}" stroke="${c}" stroke-width=".8"`);else s+=R(x1-D,z.el+(isLow(it)?pl:0),x1,z.el+z.h,`fill="${mixc(v.body,30)}" stroke="${c}" stroke-width=".8"`)}
  if(isWr(it)&&(o.inside||kk.fr==='walk')&&!kk.corner){s+=wrInside(it,x0,x1,z,P,R,ln,c,col);continue}
  if(it.t==='wn'){const n=(it.doors??2),a=x0+(x1-x0)*n/(n+1);s+=wrInside({...it,sec:[{f:'hall'}],doors:0},a,x1,z,P,R,ln,c,col)}
  for(const q of F){const X0=x0+q.x+.3,X1=x0+q.x+q.w-.3,Y0=z.el+q.y+.3,Y1=z.el+q.y+q.h-.3;
   const fill=q.kind==='oven'?'#202124':q.kind==='slide'?(q.fill==='mirror'?'#cfdde6':q.fill==='glass'?mixc(col,85,'#fff'):mixc(col,70)):q.kind==='glass'?mixc(col,70):mixc(col,88);
   const kc=kk.kid?(it.kc||['#9fc3d9','#f2f1ec'])[q.kind==='door'?(q.idx||0)%2:1]:null;
   s+=R(X0,Y0,X1,Y1,`fill="${kc?mixc(kc,92):fill}" stroke="${c}" stroke-width="${sw*.9}"`);
   if(!o.mini&&!kc&&v.fp&&v.fp!=='flat'&&!['slide','tamb','glass','oven'].includes(q.kind)&&q.w>12&&q.h>9){const b=Math.min(6.5,q.w*.16,q.h*.2);if(v.fp==='arch'&&q.h>q.w*.7){const r=(X1-X0)/2-b,m=(X0+X1)/2,A=S(m-r,Y0+b),B=S(m-r,Y1-b-r),C=S(m+r,Y1-b-r),E=S(m+r,Y0+b);s+=`<path d="M${A.map(f).join(' ')}L${B.map(f).join(' ')}A${f(r*k)} ${f(r*k)} 0 0 1 ${C.map(f).join(' ')}L${E.map(f).join(' ')}Z" fill="none" stroke="${c}" stroke-width=".6" opacity=".7"/>`}else if(v.fp==='dia'){const nx=Math.max(1,Math.round(q.w/10)),ny=Math.max(1,Math.round(q.h/16)),w=(X1-X0)/nx,h=(Y1-Y0)/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=X0+(i+.5)*w,y=Y0+(j+.5)*h;s+=`<path d="M${P(x-w/2,y)}L${P(x,y+h/2)}L${P(x+w/2,y)}L${P(x,y-h/2)}Z" fill="none" stroke="${c}" stroke-width=".4" opacity=".6"/>`}}else if(v.fp==='slat'||v.fp==='flute'){for(let xx=X0+3.5;xx<X1-1;xx+=3.5)s+=ln(xx,Y0+1,xx,Y1-1,`stroke="${c}" stroke-width=".35" opacity=".5"`)}else{s+=R(X0+b,Y0+b,X1-b,Y1-b,`fill="none" stroke="${v.fp==='gold'?'#b8862f':c}" stroke-width="${v.fp==='gold'?1.1:.6}" opacity=".7"`);if(v.fp==='classic'||v.fp==='gold')s+=R(X0+b+2.5,Y0+b+2.5,X1-b-2.5,Y1-b-2.5,`fill="none" stroke="${c}" stroke-width=".5" opacity=".55"`)}}
   if(q.kind==='glass'){s+=R(X0+5,Y0+5,X1-5,Y1-5,`fill="#cfe3ef" fill-opacity=".55" stroke="${c}" stroke-width=".7"`)}
   if(q.kind==='oven'){s+=R(X0+5,Y0+5,X1-5,Y1-12,`fill="#3a3d42" stroke="#888" stroke-width=".6"`)+ln(X0+8,Y1-7,X1-8,Y1-7,`stroke="#b9bec4" stroke-width="2"`)}
   if(q.kind==='tamb')for(let yy=Y0+3;yy<Y1-1;yy+=3)s+=ln(X0,yy,X1,yy,`stroke="${c}" stroke-width=".45" opacity=".6"`);
   if(q.kind==='slide'&&q.fill==='mirror')s+=ln(X0+8,Y0+q.h*.55,X0+q.w*.45,Y0+q.h*.85,`stroke="#fff" stroke-opacity=".8"`)+ln(X0+8,Y0+q.h*.42,X0+q.w*.6,Y0+q.h*.82,`stroke="#fff" stroke-opacity=".6"`);
   if(o.mini)continue;
   // направление открывания
   if(q.kind==='door'||q.kind==='glass'){const hx=q.hinge==='R'?X1:X0,ox=q.hinge==='R'?X0:X1;s+=`<path d="M${P(ox,Y0+3)}L${P(hx-(q.hinge==='R'?3:-3),(Y0+Y1)/2)}L${P(ox,Y1-3)}" fill="none" stroke="${c}" stroke-width=".7" stroke-dasharray="4 3" opacity=".6"/>`}
   if(q.kind==='lift')s+=`<path d="M${P(X0+3,Y0)}L${P((X0+X1)/2,Y1-3)}L${P(X1-3,Y0)}" fill="none" stroke="${c}" stroke-width=".7" stroke-dasharray="4 3" opacity=".6"/>`;
   // ручки
   if(v.hd!=='gola'&&v.hd!=='push'&&q.kind!=='oven'&&q.kind!=='slide'&&q.kind!=='panel'&&q.kind!=='tamb'&&!(q.m==='hf'&&!q.low)){const hc=v.hc==='black'?'#26282b':v.hc==='brass'?'#b8925a':'#8d9196';if(q.kind==='drawer'||q.kind==='lift'||isLow(it)&&q.kind!=='drawer'&&false){const m=(X0+X1)/2,yy=q.kind==='lift'?Y0+5:Y1-5,hw=v.hd==='knob'?1.5:Math.min(16,q.w*.35);s+=ln(m-hw,yy,m+hw,yy,`stroke="${hc}" stroke-width="2.6" stroke-linecap="round"`)}
    else{const xx=q.hinge==='R'?X0+4:X1-4,yy=isUp(it)?Y0+8:isLow(it)?Y1-8:(Y0+Y1)/2,hh=v.hd==='knob'?1.5:Math.min(9,q.h*.2);s+=ln(xx,yy-hh,xx,yy+hh,`stroke="${hc}" stroke-width="2.6" stroke-linecap="round"`)}}}
  if(v.hd==='gola'&&isLow(it))s+=R(x0,z.el+z.h-3,x1,z.el+z.h,`fill="#9aa0a6"`);
  if(kk.fr==='open'){for(const y of shelves(it,std).map(q=>z.el+q))s+=ln(x0+1.5,y,x1-1.5,y,`stroke="${c}" stroke-width="1.4"`)}
  if(it.t==='uh')s+=R(x0+2,z.el-8,x1-2,z.el,`fill="#b9bec4" stroke="${c}" stroke-width=".8"`);
 }
 // столешница
 for(const g of runs(r,v,std).filter(g=>g.wall===wi)){const sel=IT.some(e=>e.it.id===o.selItem&&isLow(e.it)&&e.a>=g.a-1&&e.b<=g.b+1);s+=R(g.a-1,std.top-std.tt,g.b+(g.b<L-1?1:0),std.top,`fill="${mixc(v.tcol,85)}" stroke="${sel?T.acc:T.ln}" stroke-width="1"`)}
 for(const e of IT){if(e.it.t==='bsk')s+=`<path d="M${P((e.a+e.b)/2-2,std.top)}L${P((e.a+e.b)/2-2,std.top+24)}Q${P((e.a+e.b)/2-2,std.top+30)} ${P((e.a+e.b)/2+10,std.top+28)}" fill="none" stroke="#8d9196" stroke-width="2.4"/>`}
 s+=ln(-30,0,L+30,0,`stroke="${T.ln}" stroke-width="2"`);
 return{s,IT}}
function wrInside(it,x0,x1,z,P,R,ln,c,col){let s='';const sec=wsecs(it),n=sec.length,W=(x1-x0)/n,t=1.6;s+=R(x0,0,x1,z.h,`fill="${mixc('#efece6',80)}" stroke="${c}" stroke-width="1.2"`);
 sec.forEach((q,i)=>{const a=x0+i*W,b=a+W;if(i)s+=R(a-t/2,6,a+t/2,z.h-2,`fill="${c}" fill-opacity=".5"`);const sh=y=>s+=ln(a+1,y,b-1,y,`stroke="${c}" stroke-width="1.5"`);
  if(q.f==='hall'){sh(z.h-30);sh(14);s+=R(a+2,42,b-2,50,`fill="${mixc('#8d8578',70)}" stroke="${c}" stroke-width=".8"`);for(let x=a+10;x<b-6;x+=14)s+=`<circle cx="${P(x,162).split(' ')[0]}" cy="${P(x,162).split(' ')[1]}" r="2" fill="#8d9196"/>`}
  else if(q.f==='shelf'){secShelves(q,z.h).forEach(sh)}else if(q.f==='rail'){sh(z.h-30);s+=ln(a+4,z.h-38,b-4,z.h-38,`stroke="#8d9196" stroke-width="2.4"`);for(let x=a+8;x<b-6;x+=9)s+=`<path d="M${P(x,z.h-38)}L${P(x-5,z.h-52)}L${P(x-5,z.h-140)}L${P(x+5,z.h-140)}L${P(x+5,z.h-52)}Z" fill="${mixc(col,35,'#fff')}" stroke="${c}" stroke-width=".4" opacity=".55"/>`}
  else if(q.f==='drawers'){for(let j=0;j<3;j++){s+=R(a+2,8+j*22,b-2,8+j*22+20,`fill="${mixc(col,60)}" stroke="${c}" stroke-width=".8"`)}secShelves(q,z.h).forEach(sh)}
  else{secShelves(q,z.h).forEach(sh);s+=ln(a+4,z.h-38,b-4,z.h-38,`stroke="#8d9196" stroke-width="2.4"`)}
  s+=`<text x="${P((a+b)/2,z.h/2).split(' ')[0]}" y="${P((a+b)/2,z.h/2).split(' ')[1]}" text-anchor="middle" font-size="10" fill="${c}" opacity=".7">${({shelf:'полки',rail:'штанга',drawers:'ящики',mix:'штанга+полки',hall:'крючки, банкетка'})[q.f]}</text>`});return s}
export function elevSVG(r,v,wi,w,h,T=LIGHT,std=STD,mini){const L=wallLen(r,wi),z=fitView({x0:-20,y0:0,x1:L+20,y1:r.h},w,h,mini?[8,8,8,8]:[24,24,36,24]),S=(x,y)=>[x*z.k+z.ox,(r.h-y)*z.k+z.oy];const{s}=drawElev(r,v,wi,S,z.k,T,{std,mini});
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Manrope,Arial,sans-serif">${T.bg!=='none'?`<rect width="${w}" height="${h}" fill="${T.bg}"/>`:''}${s}</svg>`}
// ---------- чертежи для цеха: номера модулей и цепочки размеров в мм
const mm=v=>String(Math.round(v*10)),badge=(x,y,n)=>`<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#fff" stroke="#a9521c" stroke-width="1.6"/><text x="${f(x)}" y="${f(y+4.5)}" text-anchor="middle" font-size="13" font-weight="700" fill="#241d17">${n}</text>`;
const wrapSVG=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Manrope,Arial,sans-serif"><rect width="${w}" height="${h}" fill="#fff"/>${s}</svg>`;
export function techPlan(r,v,w,h,std,nums){const z=fitView({x0:-12,y0:-12,x1:r.w+12,y1:r.l+12},w,h,[56,80,56,80]),S=(x,y)=>[x*z.k+z.ox,y*z.k+z.oy],T=LIGHT;let s=drawPlan(r,v,S,z.k,T,{std});
 const lab=(x,y,t)=>s+=label(x,y,t,{c:T.txt,bg:'#fff',fs:14});lab(S(r.w/2,0)[0],S(0,0)[1]-30,`1: ${mm(r.w)}`);lab(S(r.w,0)[0]+44,S(0,r.l/2)[1],`2: ${mm(r.l)}`);lab(S(r.w/2,0)[0],S(0,r.l)[1]+30,`3: ${mm(r.w)}`);lab(S(0,0)[0]-44,S(0,r.l/2)[1],`4: ${mm(r.l)}`);
 for(const it of v.items){const n=nums.get(it.id);if(!n)continue;const q=foot(it,std),kk=K[it.t],nn=N[it.r],z2=size(it,std),d=kk.corner?0:isAn(it)?z2.d/2-4:isUp(it)?-z2.d/2+8:z2.d/2-12,p=S((q.x0+q.x1)/2+nn[0]*d,(q.y0+q.y1)/2+nn[1]*d);
  // у угловых номер ставим в сам угол: навесной ближе к стене
  if(kk.corner){const u=U[it.r],c=it.cs||1,W=it.w/2,off=isAn(it)?28:isUp(it)?14:42,e=S((q.x0+q.x1)/2-nn[0]*(W-off)+u[0]*c*(W-off),(q.y0+q.y1)/2-nn[1]*(W-off)+u[1]*c*(W-off));s+=badge(...e,n)}else s+=badge(...p,n)}
 return wrapSVG(w,h,s)}
export function techElev(r,v,wi,w,h,std,nums){const L=wallLen(r,wi),IT=wallItems(r,v,wi,std),rows=[['низ',IT.filter(e=>!isUp(e.it))],['верх',IT.filter(e=>isUp(e.it)&&!isAn(e.it))],['антр.',IT.filter(e=>isAn(e.it))]].filter(q=>q[1].length),T=LIGHT;
 const top=44+rows.length*28,z=fitView({x0:0,y0:0,x1:L,y1:r.h},w,h,[top+16,40,26,130]),S=(x,y)=>[x*z.k+z.ox,(r.h-y)*z.k+z.oy];let s=drawElev(r,v,wi,S,z.k,T,{std}).s;
 const ln=d=>s+=`<path d="${d}" stroke="${T.ln}" stroke-width=".9" fill="none"/>`,tx=(x,y,t,a='middle',fs=12)=>s+=`<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" font-size="${fs}" fill="${T.txt}">${t}</text>`;
 // по горизонтали: общая, верх, низ, вместе с пустыми промежутками
 const chain=(y,pts,name)=>{const xs=[...new Set([0,L,...pts].map(q=>Math.round(q*10)/10))].sort((a,b)=>a-b).filter((q,i,a)=>!i||q-a[i-1]>.4),a=S(0,0)[0],b=S(L,0)[0];ln(`M${f(a)} ${y}H${f(b)}`);tx(a-10,y+4,name,'end',11);xs.forEach((q,i)=>{const x=S(q,0)[0];ln(`M${f(x-4)} ${y+4}L${f(x+4)} ${y-4}`);if(i){const p=S(xs[i-1],0)[0],t=mm(q-xs[i-1]);if(x-p>t.length*5)tx((x+p)/2,y-5,t,'middle',x-p>t.length*7+4?12:9)}})};
 chain(34,[],`стена ${wi+1}`);[...rows].reverse().forEach(([n,l],i)=>chain(62+i*28,l.flatMap(e=>[e.a,e.b]),n));
 // по вертикали: цоколь, корпус, столешница, фартук, навесные
 const ys=new Set([0,r.h]);if(IT.some(e=>isLow(e.it)))[plinth(std),std.top-std.tt,std.top].forEach(q=>ys.add(q));for(const e of IT)if(!isLow(e.it)){const q=size(e.it,std);if(q.el)ys.add(q.el);ys.add(q.el+q.h)}
 const yl=[...ys].sort((a,b)=>a-b).filter((q,i,a)=>!i||q-a[i-1]>.4),x=S(0,0)[0]-34;ln(`M${f(x)} ${f(S(0,0)[1])}V${f(S(0,r.h)[1])}`);yl.forEach((q,i)=>{const y=S(0,q)[1];ln(`M${f(x-4)} ${f(y+4)}L${f(x+4)} ${f(y-4)}`);if(i)tx(x-9,(y+S(0,yl[i-1])[1])/2+4,mm(q-yl[i-1]),'end',11)});
 {const y0=S(0,0)[1],y1=S(0,r.h)[1],m=(y0+y1)/2,X=x-52;ln(`M${f(X)} ${f(y0)}V${f(y1)}M${f(X-5)} ${f(y0)}h10M${f(X-5)} ${f(y1)}h10`);s+=`<text transform="translate(${f(X-7)} ${f(m)}) rotate(-90)" text-anchor="middle" font-size="12" fill="${T.txt}">${mm(r.h)}</text>`}
 for(const e of IT){const n=nums.get(e.it.id),q=size(e.it,std);if(n)s+=badge(S((e.a+e.b)/2,0)[0],S(0,q.el+q.h*(isUp(e.it)?.5:isLow(e.it)?.42:.5))[1],n)}
 return wrapSVG(w,h,s)}
// значок модуля для каталога
export function icon(t,ft){const k=K[t],st='var(--tx)',fl='color-mix(in srgb,var(--bl) 26%,transparent)';let s='';
 const R=(x,y,w,h,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="${fl}" stroke="${st}" stroke-width="1.2" ${a}/>`,L=(a)=>`<path d="${a}" stroke="${st}" stroke-width="1.1" fill="none"/>`;
 switch(k.fr){case'doors':s=R(4,7,22,17)+(k.lv==='up'?'':L('M4 21h22'))+L('M15 7v17')+(k.glass?'<rect x="7" y="10" width="5" height="11" fill="#bfe0f2" opacity=".8"/><rect x="18" y="10" width="5" height="11" fill="#bfe0f2" opacity=".8"/>':'')+(t==='bsk'?L('M12 7V3.5h6'):'');break;
  case'drawers':s=R(4,7,22,17)+L('M4 11h22M4 17h22M13 9h4M13 14h4M13 20h4');break;case'oven':s=R(4,7,22,17)+'<rect x="7" y="9" width="16" height="9" fill="#2b2c2f"/>'+L('M4 20h22');break;
  case'panel':s=R(4,7,22,17)+`<text x="15" y="19" font-size="7" text-anchor="middle" fill="${st}">ПММ</text>`;break;case'corner':s=`<path d="M4 6h22v6H10v14H4z" fill="${fl}" stroke="${st}" stroke-width="1.2"/>`;break;
  case'cargo':s=R(10,5,10,20)+L('M13 9h4');break;case'filler':s=k.lv==='tall'?R(13,2,4,26):R(12,5,6,20);break;case'board':s=t==='btp'?R(2,11,26,5)+L('M5 16v9M25 16v9'):R(3,13,24,3)+L('M7 16v4M23 16v4');break;case'side':s=`<path d="M10 7l9-4v20l-9 4z" fill="${fl}" stroke="${st}" stroke-width="1.2"/>`;break;case'lift':s=R(4,8,22,14)+L('M9 12l6-3 6 3');break;
  case'hood':s=R(4,5,22,10)+`<path d="M6 15h18l-2 5H8z" fill="#b9bec4" stroke="${st}" stroke-width="1"/>`;break;case'dome':s=`<path d="M13 3h4v9l7 4H6l7-4z" fill="#b9bec4" stroke="${st}" stroke-width="1"/>`;break;
  case'column':s=R(5,2,9,26)+L('M14 5h11v20H14M14 11h11M14 18h11M8 13v5');break;case'pocket':s=R(4,3,22,24)+L('M8 3v24M22 3v24M8 16h14')+'<rect x="11" y="10" width="5" height="6" fill="#2b2c2f"/>';break;case'table':s=R(4,9,18,16)+L('M4 13h22M26 13v12M4 19h18');break;case'tamb':s=R(5,6,20,18)+L('M5 9h20M5 12h20M5 15h20');break;
  case'open':s=R(4,7,22,17,'fill="none"')+L('M4 13h22M4 19h22');break;case'tall':s=R(9,2,12,26)+L('M9 14h12M15 2v26');break;case'tov':s=R(9,2,12,26)+'<rect x="11" y="9" width="8" height="5" fill="#2b2c2f"/><rect x="11" y="15" width="8" height="5" fill="#2b2c2f"/>';break;
  case'tfr':s=R(9,2,12,26)+L('M9 11h12M19 5v4M19 13v6');break;case'fridge':{const w=ft==='sbs'||ft==='fd';s=`<rect x="${w?6:9}" y="${w?4:2}" width="${w?18:12}" height="${w?24:26}" rx="2" fill="#c9ccd0" stroke="${st}" stroke-width="1.2"/>`+L(ft==='one'?'M11 11v8':ft==='sbs'?'M15 4v24M13 11v9M17 11v9':ft==='fd'?'M15 4v14M6 18h18M6 23h18M13 9v5M17 9v5M12 20h6M12 25h6':'M9 11h12M11 5v4M11 13v6');break}
  case'slide':s=R(3,4,24,22)+'<rect x="4" y="5" width="11" height="20" fill="#cfdde6"/>'+L('M15 4v22');break;case'hinge':s=t==='wp'?R(10,3,10,24)+L('M17 13v4'):t==='wk'?R(4,7,22,19)+'<rect x="5" y="8" width="10" height="12" fill="#9fc3d9"/>'+L('M15 7v13M4 20h22'):R(4,4,22,22)+L('M11.300 4v22M18.700 4v22');break;
  case'walk':s=R(3,4,24,22,'fill="none"')+L('M11 4v22M19 4v22M4 9h7M5 11h5M19 12h8M19 18h8M11 18h8');break;case'hall':s=R(3,4,24,22)+L('M17 4v22M17 18h10M21 10h0')+'<circle cx="21" cy="10" r="1.2" fill="currentColor"/>';break}
 if(t==='btv')s='<rect x="6" y="3" width="18" height="11" rx="1" fill="#2b2c2f"/>'+R(3,16,24,10)+L('M15 16v10');if(t==='wb')s+=L('M2 3v24M28 3v24');if(t==='wcr')s=`<path d="M3 4h24v7H11v15H3z" fill="${fl}" stroke="${st}" stroke-width="1.2"/>`+L('M7 7h6');
 if(k.lv==='obs')s=t==='pipe'?`<circle cx="15" cy="15" r="6" fill="var(--wl)" stroke="${st}"/>`:`<rect x="8" y="8" width="14" height="14" fill="var(--wl)" stroke="${st}"/>`;
 return`<svg width="30" height="30" viewBox="0 0 30 30">${s}</svg>`}
