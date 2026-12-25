// node test/smart.mjs — кухня по ответам: разные комнаты, без пересечений и потерянной техники
import assert from 'node:assert/strict';
import * as D from '../src/data.js';import {ASK,layouts,pickStyle,material} from '../src/smart.js';import {clashes,clashSum,strong,tidyDoors} from '../src/doors.js';
let doors=0,n=0,bad=0,miss=0,tips=0;const worst=[];
for(const[w,l]of[[160,300],[200,300],[240,340],[300,300],[360,300],[420,360],[600,450]])for(const win of[null,0,1,2,3])for(const door of[null,[2,'a'],[2,'b'],[3,'m'],[1,'a']])for(const lay of['auto','line','L','U'])for(const a of[{},{up:'high',ov:'tall',fr:'built',ex:['bottle','glass','shelf','drawers','led','mech']},{up:'no',fr:'none',dw:0,ov:'base'}]){
 const p=D.newProject('t'),r=p.rooms[0];r.w=w;r.l=l;const L=i=>D.wallLen(r,i);if(win!=null)r.ops.push({id:'w',wall:win,type:'win',w:120,h:145,sill:92,off:(L(win)-120)/2});if(door&&door[0]!==win)r.ops.push({id:'d',wall:door[0],type:'door',w:80,h:205,sill:0,off:{a:5,b:L(door[0])-85,m:(L(door[0])-80)/2}[door[1]]});
 const q={...ASK,...a,lay},R=layouts(r,q,p.std),b=R.list[0];n++;if(!b){bad++;worst.push([w,l,win,door,lay,'пусто']);continue}
 for(const c of R.list)for(const o of c.items){const f=D.foot(o,p.std);assert(f.x0>-1&&f.y0>-1&&f.x1<w+1&&f.y1<l+1,'в пределах комнаты');assert(Number.isFinite(o.x+o.y+o.w))}
 if(strong(clashes(r,b.items,p.std)).length)doors++;if(b.bad.length){bad++;if(lay==='auto')worst.push([w,l,win,door,JSON.stringify(a),b.lay,b.bad[0].t])}if(b.miss.length)miss++;if(R.tip)tips++}
console.log({n,bad,miss,tips,doors});assert(doors<=n*.005,'дверцы мешают в '+doors);if(process.argv[2])worst.forEach(x=>console.log(x.join(' ')));
// бюджет должен менять цену в нужную сторону
{const p=D.newProject('t'),r=p.rooms[0];r.w=360;r.l=300;for(const s of D.STYLES){const sum=['eco','mid','top'].map(bud=>{const a={...ASK,bud},v=D.newVariant();v.items=layouts(r,a,p.std).list[0].items;material(v,a,s.id);return D.est(r,v,{},p.std).sum});assert(sum[0]<sum[1]&&sum[1]<sum[2],s.id+' '+sum);if(process.argv[2])console.log(s.id,sum.join(' '))}
 for(const bud of['eco','mid','top'])assert(D.STYLES.some(s=>s.id===pickStyle(r,{...ASK,bud}).id))}
// петли: холодильник между пеналами и стеной, шкаф в углу у ящиков
{const p=D.newProject('t'),r=p.rooms[0];r.w=300;r.l=300;const a=D.placeAt(r,0,'bd',60,60,p.std,{doors:1,hs:'L'}),b=D.placeAt(r,1,'bdr',60,60,p.std);b.y=90;const c=D.placeAt(r,0,'bd',45,195,p.std,{hs:'R'}),it=[a,b,c],s0=clashSum(clashes(r,it,p.std));assert(s0>0);tidyDoors(r,it,p.std);assert(clashSum(clashes(r,it,p.std))<s0);assert.equal(c.hs,'L')}
console.log('ok');
