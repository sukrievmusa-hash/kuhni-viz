// Себестоимость по настоящему раскрою: листы и кромка поштучно, остальное — доля от цены в смете.
import {est} from './data.js';
import {edgeLen} from './cut.js';
// закупочные цены, ₸: примерные, человек вписывает свои
export const BUY={ldsp:['Лист ЛДСП 16 мм',24000],agt:['Лист пластика AGT',62000],hdf:['Лист ХДФ 3 мм',7000],e04:['Кромка 0,4 мм, метр',120],e2:['Кромка 2 мм, метр',260],pct:['Закупка остального, % от сметы',65]};
export const buyP=(P={})=>Object.fromEntries(Object.entries(BUY).map(([k,q])=>[k,P[k]??q[1]]));
export function cost(room,v,std,d,prices,P){const b=buyP(P),rows=[],add=(n,q,u,p)=>{if(q>0)rows.push({n,q,u,s:Math.round(q*p)})};let sheet=0,agt=0,hdf=0,e04=0,e2=0;
 for(const s of d.sheets){const n=s.sheets.length;if(s.m.k==='hdf')hdf+=n;else if(s.m.face&&v.fac==='agt')agt+=n;else sheet+=n}
 for(const o of d.mods)for(const p of o.parts){if(!p.m.sheet)continue;const x=edgeLen(p)*1.1;if(p.m.face||p.e[1]===2)e2+=x;else e04+=x}
 add('Листы ЛДСП 16 мм',sheet,'шт',b.ldsp);add('Листы пластика AGT',agt,'шт',b.agt);add('Листы ХДФ 3 мм',hdf,'шт',b.hdf);add('Кромка 0,4 мм',Math.ceil(e04),'м',b.e04);add('Кромка 2 мм',Math.ceil(e2),'м',b.e2);
 // корпуса, полки и фасады из листа уже посчитаны листами, работа не закупается
 const cutF={ldsp:1,agt:1}[v.fac],g=new Map;for(const r of est(room,v,prices,std).rows){if(r.g==='Работа'||r.g==='Корпуса'||/^w_(body|shelf)$/.test(r.k)||cutF&&r.k==='f_'+v.fac)continue;g.set(r.g,(g.get(r.g)||0)+r.s)}
 for(const[n,s]of g)rows.push({n,pct:b.pct,s:Math.round(s*b.pct/100)});return{rows,sum:rows.reduce((a,r)=>a+r.s,0)}}
