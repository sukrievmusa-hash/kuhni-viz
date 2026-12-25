// Окно «Для цеха»: деталировка, карта раскроя, закупка, чертежи с номерами. Выгрузка в Excel и PDF.
import * as P from './plan.js';
import {details,summary,nest,shopping,numbers,edgeText,SHEETS,TRIM} from './cut.js';
import {makeXLSX} from './xlsx.js';
import {backWall,fmt} from './data.js';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function shopData(r,v,std,sheet){const mods=details(r,v,std),sheets=nest(mods,sheet);return{mods,sheets,buy:shopping(r,v,std,mods,sheets),nums:numbers(r,v,std),walls:[0,1,2,3].filter(i=>v.items.some(o=>backWall(o,r,std)===i))}}
const notes=v=>['Размеры деталей готовые, вместе с кромкой. Перед распилом сверьте с замером и инструкцией к фурнитуре.',...(v.hd==='gola'?['Ручки Gola: у нижних фасадов вычтите высоту вашего профиля.']:[]),...(v.hw==='blum'?['Ящики посчитаны под Tandembox высоты M.']:[])];
const byMat=o=>{const g=new Map;for(const p of o.parts)(g.get(p.m.n)||g.set(p.m.n,[]).get(p.m.n)).push(p);return[...g]};
const hwText=h=>Object.entries(h).map(([k,q])=>`${k[0].toLowerCase()+k.slice(1)}: ${q}`).join(', ');
// лист раскроя картинкой
export function sheetSVG(s,i,w=900){const k=w/s.L,h=Math.round(s.B*k),t=TRIM*k,f=x=>x.toFixed(1);let o=`<rect width="${w}" height="${h}" fill="#f4f1ec"/><path d="M0 0H${w}V${h}H0Z" fill="none" stroke="#241d17" stroke-width="2"/>`;
 for(const p of s.sheets[i].put){const x=t+p.x*k,y=t+p.y*k,W=p.pw*k,H=p.ph*k,ver=H>W,a=ver?H:W,b=ver?W:H,fs=Math.min(13,b/2.7,a/8.5),tx=(s,dy)=>`<text x="0" y="${f(dy)}" text-anchor="middle" font-size="${f(fs)}" fill="#241d17">${esc(s)}</text>`;
  o+=`<rect x="${f(x)}" y="${f(y)}" width="${f(W)}" height="${f(H)}" fill="#fbdcb4" stroke="#a9521c"/>`;
  if(fs>=4){const nm=`№${p.no} ${p.n}`,sz=`${p.l}×${p.w}`,room=a/(fs*.56);o+=`<g transform="translate(${f(x+W/2)} ${f(y+H/2)})${ver?' rotate(-90)':''}">${tx(nm.length>room?`№${p.no}`:nm,-fs*.15)}${tx(sz,fs*1.05)}</g>`}}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Manrope,Arial,sans-serif">${o}</svg>`}
const buyText=(p,r,v,buy)=>{let g='',t=`Закупка: ${p.name}, ${r.name}, ${v.name}\n`;for(const[a,n,q,u]of buy){if(a!==g)t+=`\n${g=a}\n`;t+=`• ${n}: ${fmt(q,2)} ${u}\n`}return t};
export function excel(p,r,v,d){const parts=[['№','Модуль','Габарит, мм','Деталь','Материал','Длина, мм','Ширина, мм','Кол-во','Кромка','Кромка по длине','Кромка по ширине']];for(const o of d.mods)for(const q of o.parts)parts.push([o.no,o.n,o.size,q.n,q.m.n,q.l,q.w,q.q,edgeText(q.e),q.e[0],q.e[1]]);
 const sum=[['Материал','Деталь','Длина, мм','Ширина, мм','Кол-во','Кромка по длине','Кромка по ширине','Модули №']];for(const q of summary(d.mods))sum.push([q.m.n,q.n,q.l,q.w,q.q,q.e[0],q.e[1],[...q.nos].join(', ')]);
 const cut=[['Материал','Лист','Размер листа','Модуль №','Деталь','Длина, мм','Ширина, мм','Слева, мм','Сверху, мм','Повёрнута']];for(const s of d.sheets){s.sheets.forEach((c,i)=>c.put.forEach(q=>cut.push([s.m.n,i+1,`${s.L}×${s.B}`,q.no,q.n,q.l,q.w,TRIM+q.x,TRIM+q.y,q.pw===q.l?'':'да'])));for(const q of s.big)cut.push([s.m.n,'не входит в лист',`${s.L}×${s.B}`,q.no,q.n,q.l,q.w,'','',''])}
 const hw=[['№','Модуль','Фурнитура','Кол-во']];for(const o of d.mods)for(const k in o.hw)hw.push([o.no,o.n,k,o.hw[k]]);
 return makeXLSX([{name:'Деталировка',cols:[6,28,18,26,34,12,12,9,13,17,18],rows:parts},{name:'Сводная',cols:[34,26,12,12,9,17,18,24],rows:sum},{name:'Раскрой',cols:[34,8,14,11,26,12,12,12,12,12],rows:cut},{name:'Фурнитура',cols:[6,28,36,9],rows:hw},{name:'Закупка',cols:[40,52,10,8],rows:[['Раздел','Что','Кол-во','Ед.'],...d.buy]}])}
const img=u=>new Promise((a,b)=>{const i=new Image;i.onload=()=>a(i);i.onerror=b;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(u)});
// страницы PDF; on — какие разделы нужны: draw, det, cut, buy
export async function shopPages(p,r,v,std,on){const d=shopData(r,v,std,on.sheet),W=1240,H=1754,X=70,BOT=H-90,pages=[];let c,g,y;
 const T=(s,x,yy,z=20,w=400,col='#14161b',al='left',max)=>{g.font=`${w} ${z}px Manrope,Arial,sans-serif`;g.fillStyle=col;g.textAlign=al;g.fillText(s,x,yy,max)};
 const flush=()=>{if(c)pages.push({url:c.toDataURL('image/jpeg',.9),w:W,h:H})},page=t=>{flush();c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);T(`${p.name} · ${r.name} · ${v.name}`,X,62,20,400,'#666c78','left',900);T(String(pages.length+1),W-X,62,20,400,'#666c78','right');T(t,X,112,34,700);y=160};
 const need=(h,t)=>{if(y+h>BOT)page(t)},line=()=>{g.fillStyle='#e3ddd5';g.fillRect(X,y+9,W-2*X,1)};
 const pic=async(s,w,h)=>{const i=await img(s);g.drawImage(i,X,y,w,h);y+=h+30};
 if(on.draw){page('Чертежи');await pic(P.techPlan(r,v,1100,760,std,d.nums),1100,760);for(const i of d.walls){need(700,'Чертежи');await pic(P.techElev(r,v,i,1100,660,std,d.nums),1100,660)}}
 if(on.det){page('Деталировка');for(const n of notes(v)){T(n,X,y,17,400,'#666c78','left',W-2*X);y+=26}y+=14;
 for(const o of d.mods){const g0=byMat(o);need(Math.min(1400,34+g0.length*30+o.parts.length*31+(Object.keys(o.hw).length?30:0)),'Деталировка');T(`№${o.no} ${o.n}, ${o.size}`,X,y,23,700,'#a9521c');y+=34;
  for(const[m,l]of g0){need(70,'Деталировка');T(m,X,y,19,600);y+=30;for(const q of l){need(30,'Деталировка');T(q.n,X+20,y);T(`${q.l} × ${q.w}`,760,y,20,600,'#14161b','right');T(`${q.q} шт`,870,y,20,400,'#14161b','right');T('кромка: '+edgeText(q.e),910,y,18,400,'#666c78');line();y+=31}}
  if(Object.keys(o.hw).length){need(40,'Деталировка');T('Фурнитура: '+hwText(o.hw),X,y,18,400,'#666c78','left',W-2*X);y+=30}y+=16}}
 if(on.cut)for(const s of d.sheets){page('Раскрой');const h=Math.round(1100*s.B/s.L);T(`${s.m.n}: листов ${s.sheets.length}, лист ${s.L}×${s.B}, полезно ${Math.round(s.use*100)}%`,X,y,22,600,'#14161b','left',W-2*X);y+=24;if(s.big.length){y+=14;T('Не входят в лист: '+s.big.map(q=>`№${q.no} ${q.n} ${q.l}×${q.w}`).join(', '),X,y,18,400,'#b3202f','left',W-2*X);y+=20}
  for(let i=0;i<s.sheets.length;i++){need(h+40,'Раскрой');T(`Лист ${i+1}`,X,y+14,18,400,'#666c78');y+=26;await pic(sheetSVG(s,i,1100),1100,h)}}
 if(on.buy){page('Закупка');let gr='';for(const[a,n,q,u]of d.buy){if(a!==gr){need(80,'Закупка');y+=14;T(gr=a,X,y,21,700,'#a9521c');y+=34}need(32,'Закупка');T(n,X+20,y,20,400,'#14161b','left',850);T(`${fmt(q,2)} ${u}`,W-X,y,20,600,'#14161b','right');line();y+=33}}
 flush();return pages}
// ctx: {modal, mh, toast, copy, download, need, fname, sheet(), setSheet(s)}
export function shopModal(p,r,v,std,ctx){let tab='det',d=shopData(r,v,std,ctx.sheet());const m=ctx.modal(ctx.mh('Для цеха: '+esc(v.name))+`<div class="mc shop"><div class="seg w stb">${[['det','Детали'],['cut','Раскрой'],['buy','Закупка'],['draw','Чертежи']].map(q=>`<button data-t="${q[0]}">${q[1]}</button>`).join('')}</div><div class="sb"></div></div><div class="mf"><button class="b pri" data-x1>Excel</button><button class="b" data-x2>PDF</button></div>`,'full'),el=m.querySelector('.sb');
 const V={det:()=>notes(v).map(n=>`<p class="mu">${n}</p>`).join('')+d.mods.map(o=>`<section class="box dm"><b class="dh">№${o.no} ${esc(o.n)} <small>${o.size}</small></b>${byMat(o).map(([n,l])=>`<span class="cap">${esc(n)}</span>${l.map(q=>`<div class="dr1"><span>${esc(q.n)}<small>кромка: ${edgeText(q.e)}</small></span><b>${q.l} × ${q.w}</b><i>${q.q} шт</i></div>`).join('')}`).join('')}${Object.keys(o.hw).length?`<p class="mu">Фурнитура: ${esc(hwText(o.hw))}</p>`:''}</section>`).join(''),
  cut:()=>`<span class="cap">Размер листа, мм</span><div class="wrap">${SHEETS.map((s,i)=>`<button class="pill ${String(s)===String(ctx.sheet())?'on':''}" data-s="${i}">${s.join('×')}</button>`).join('')}</div><p class="mu">Обрезка края ${TRIM} мм, пропил 4 мм. Детали с рисунком дерева не поворачиваются. Коснитесь листа, чтобы увеличить.</p>`+d.sheets.map(s=>`<section class="box"><b>${esc(s.m.n)}: листов ${s.sheets.length}, полезно ${Math.round(s.use*100)}%</b>${s.big.length?`<p class="err">Не входят в лист: ${s.big.map(q=>`№${q.no} ${esc(q.n)} ${q.l}×${q.w}`).join(', ')}</p>`:''}${s.sheets.map((_,i)=>`<span class="cap">Лист ${i+1}</span><div class="shs">${sheetSVG(s,i)}</div>`).join('')}</section>`).join(''),
  buy(){let g='';return`<div class="dm">${d.buy.map(([a,n,q,u])=>(a!==g?`<span class="cap">${esc(g=a)}</span>`:'')+`<div class="dr1"><span>${esc(n)}</span><b>${fmt(q,2)} ${u}</b></div>`).join('')}</div><button class="b w" data-cp>Скопировать список</button>`},
  draw:()=>`<div class="shs">${P.techPlan(r,v,900,640,std,d.nums)}</div>${d.walls.map(i=>`<div class="shs">${P.techElev(r,v,i,900,560,std,d.nums)}</div>`).join('')}`};
 const show=()=>{m.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));el.innerHTML=d.mods.length?V[tab]():'<p class="mu empty">В этом варианте пока нет модулей.</p>'};show();
 const file=k=>`${ctx.fname(p.name)} — ${ctx.fname(v.name)} — цех.${k}`;
 m.addEventListener('click',async e=>{const z=e.target.closest('.shs');if(z)return z.classList.toggle('zm');const b=e.target.closest('button');if(!b)return;if(b.dataset.t){tab=b.dataset.t;show();m.querySelector('.mc').scrollTop=0}else if(b.dataset.s){ctx.setSheet(SHEETS[+b.dataset.s]);d=shopData(r,v,std,ctx.sheet());show()}else if('cp'in b.dataset)ctx.copy(buyText(p,r,v,d.buy));
  else if('x1'in b.dataset||'x2'in b.dataset){if(!d.mods.length)return ctx.toast('Сначала поставьте модули');if('x2'in b.dataset)return ctx.pdf();if(!ctx.need('Excel для цеха'))return;ctx.download(excel(p,r,v,d),file('xlsx'));ctx.toast('Excel готов')}});return m}
