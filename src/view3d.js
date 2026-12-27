// 3D: комната, кухня и шкафы. Свет днём из окна с тенями, вечером подсветка и споты. Дверцы и ящики открываются.
import {OPEN} from './doors.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {isles,K,U,N,STD,size,foot,fronts,runs,plinth,wallLen,wallStart,backWall,wsecs,isLow,isUp,isAn,isTall,isWr,isWood,TCOL,isSlide,dN,APT,FLOOR,facCol} from './data.js';
const M=.01,PI=Math.PI;
// ---------- текстуры, нарисованные в коде
let TX=null;
function rnd(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function cv(n,fn){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function textures(){if(TX)return TX;TX={};
 TX.parq=cv(1024,(g,n)=>{const rn=rnd(7),rows=12,h=n/rows;for(let j=0;j<rows;j++){let x=-rn()*260;while(x<n){const w=260+rn()*240,b=200+rn()*34;g.fillStyle=`rgb(${b},${b*.83|0},${b*.64|0})`;g.fillRect(x,j*h,w,h);
   for(let i=0;i<22;i++){g.strokeStyle=`rgba(${110+rn()*50|0},${70+rn()*30|0},40,${.04+rn()*.08})`;g.lineWidth=.6+rn()*1.8;const y=j*h+rn()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y+rn()*6-3,x+w*.6,y+rn()*6-3,x+w,y+rn()*4-2);g.stroke()}
   g.fillStyle='rgba(70,46,24,.45)';g.fillRect(x,j*h,2,h);x+=w}g.fillStyle='rgba(70,46,24,.4)';g.fillRect(0,j*h,n,2)}});
 TX.wood=cv(1024,(g,n)=>{const rn=rnd(11);g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<260;i++){const x=rn()*n,w=1+rn()*5,a=.04+rn()*.12;g.fillStyle=`rgba(120,80,40,${a})`;g.beginPath();g.moveTo(x,0);for(let y=0;y<=n;y+=32)g.lineTo(x+Math.sin(y/90+x)*6+Math.sin(y/23)*1.5,y);for(let y=n;y>=0;y-=32)g.lineTo(x+w+Math.sin(y/90+x)*6+Math.sin(y/23)*1.5,y);g.fill()}
   for(let i=0;i<5;i++){const cx=rn()*n,cy=rn()*n;for(let r=4;r<40;r+=4){g.strokeStyle=`rgba(110,70,35,${.05})`;g.beginPath();g.ellipse(cx,cy,r*.5,r*2.4,0,0,PI*2);g.stroke()}}});
 TX.marble=cv(1024,(g,n)=>{const rn=rnd(5);g.fillStyle='#f4f3f0';g.fillRect(0,0,n,n);for(let k=0;k<1400;k++){g.fillStyle=`rgba(${200+rn()*40|0},${200+rn()*40|0},${205+rn()*40|0},.05)`;g.beginPath();g.arc(rn()*n,rn()*n,10+rn()*60,0,PI*2);g.fill()}
   for(let v=0;v<9;v++){let x=rn()*n,y=0;g.strokeStyle=`rgba(120,120,128,${.18+rn()*.3})`;g.lineWidth=.6+rn()*2.6;g.beginPath();g.moveTo(x,y);while(y<n){x+=(rn()-.5)*48;y+=12+rn()*30;g.lineTo(x,y)}g.stroke()}});
 TX.dmarble=cv(1024,(g,n)=>{const rn=rnd(9);g.fillStyle='#171718';g.fillRect(0,0,n,n);for(let v=0;v<12;v++){let x=rn()*n,y=0;g.strokeStyle=`rgba(230,225,215,${.12+rn()*.3})`;g.lineWidth=.5+rn()*1.8;g.beginPath();g.moveTo(x,y);while(y<n){x+=(rn()-.5)*50;y+=10+rn()*26;g.lineTo(x,y)}g.stroke()}});
 TX.concrete=cv(512,(g,n)=>{const rn=rnd(3);g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let k=0;k<6000;k++){const b=200+rn()*55|0;g.fillStyle=`rgba(${b},${b},${b},.18)`;g.fillRect(rn()*n,rn()*n,1+rn()*5,1+rn()*5)}for(let k=0;k<60;k++){g.fillStyle=`rgba(150,150,150,${rn()*.08})`;g.beginPath();g.arc(rn()*n,rn()*n,20+rn()*80,0,PI*2);g.fill()}});
 TX.tile=cv(512,(g,n)=>{g.fillStyle='#bdb8b0';g.fillRect(0,0,n,n);const w=n/2,h=n/8;for(let j=0;j<8;j++)for(let i=-1;i<3;i++){const x=i*w+(j%2?w/2:0)+3,y=j*h+3,gr=g.createLinearGradient(0,y,0,y+h-6);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#f4f4f2');gr.addColorStop(1,'#e8e7e3');g.fillStyle=gr;g.beginPath();g.roundRect(x,y,w-6,h-6,6);g.fill()}});
 TX.sky=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#8fb8e3');gr.addColorStop(.55,'#cfe1ef');gr.addColorStop(.62,'#b7c2b0');gr.addColorStop(1,'#7f8c74');g.fillStyle=gr;g.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 TX.night=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#0b1220');gr.addColorStop(.6,'#1b2638');gr.addColorStop(1,'#10141a');g.fillStyle=gr;g.fillRect(0,0,256,256);const rn=rnd(4);for(let i=0;i<40;i++){g.fillStyle=`rgba(255,${200+rn()*40|0},120,${.4+rn()*.5})`;g.fillRect(rn()*256,150+rn()*90,2,3)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 return TX}
// ---------- плитка: рисуем раскладку на холсте. Кусок текстуры = pw×ph см
const TT=new Map,PX=16;
function shade(c,f){const x=new THREE.Color(c);x.offsetHSL(0,0,f);return'#'+x.getHexString()}
function tileTex(kind,pw,ph,col,gr,seed=1){const key=[kind,pw,ph,col,gr].join();if(TT.has(key))return TT.get(key);const sc=Math.min(PX,1024/Math.max(pw,ph)),W=Math.round(pw*sc),H=Math.round(ph*sc),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),rn=rnd(seed*97+W),gp=Math.max(2,.22*sc);
 g.fillStyle=gr;g.fillRect(0,0,W,H);
 const fillT=(path,jit=.025,gl=1)=>{const b=g.getTransform();g.save();path();g.clip();const cc=shade(col,(rn()-.5)*jit*2);g.fillStyle=cc;g.fill();if(gl){const bb=path.bb||[0,0,W,H],gr2=g.createLinearGradient(bb[0],bb[1],bb[2],bb[3]);gr2.addColorStop(0,'rgba(255,255,255,.16)');gr2.addColorStop(.5,'rgba(255,255,255,0)');gr2.addColorStop(1,'rgba(0,0,0,.07)');g.fillStyle=gr2;g.fill()}g.restore()};
 const rect=(x,y,w,h,jit,r=1.2)=>{const p=()=>{g.beginPath();g.roundRect(x+gp/2,y+gp/2,w-gp,h-gp,r*sc*.3)};p.bb=[x,y,x,y+h];fillT(p,jit)};
 const wrap=(fn)=>{for(const dx of[-W,0,W])for(const dy of[-H,0,H]){g.save();g.translate(dx,dy);fn();g.restore()}};
 const S=v=>v*sc;
 switch(kind){
  case'subway':wrap(()=>{for(let j=0;j<2;j++)for(let i=-1;i<3;i++)rect(S(i*15+(j%2?7.5:0)),S(j*7.5),S(15),S(7.5),.03)});break;
  case'subv':wrap(()=>{for(let i=0;i<2;i++)for(let j=-1;j<3;j++)rect(S(i*7.5),S(j*15+(i%2?7.5:0)),S(7.5),S(15),.03)});break;
  case'brick':wrap(()=>{for(let j=0;j<2;j++)for(let i=-1;i<3;i++)rect(S(i*25+(j%2?12.5:0)),S(j*7),S(25),S(7),.09,.8)});break;
  case'kit':for(let i=0;i<6;i++)for(let j=0;j<2;j++)rect(S(i*2.5),S(j*15),S(2.5),S(15),.025,1);break;
  case'sq':wrap(()=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)rect(S(i*10),S(j*10),S(10),S(10),.025)});break;
  case'mos':for(let i=0;i<6;i++)for(let j=0;j<6;j++)rect(S(i*2.5),S(j*2.5),S(2.5),S(2.5),.09,.4);break;
  case'zel':for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=S(i*10),y=S(j*10),w=S(10),q=()=>{g.beginPath();const o=()=>(rn()-.5)*gp*.8;g.moveTo(x+gp/2+o(),y+gp/2+o());g.lineTo(x+w-gp/2+o(),y+gp/2+o());g.lineTo(x+w-gp/2+o(),y+w-gp/2+o());g.lineTo(x+gp/2+o(),y+w-gp/2+o());g.closePath()};q.bb=[x,y,x+w,y+w];fillT(q,.12);
    g.save();q();g.clip();for(let k=0;k<3;k++){const rg=g.createRadialGradient(x+rn()*w,y+rn()*w,0,x+rn()*w,y+rn()*w,w*.6);rg.addColorStop(0,`rgba(255,255,255,${.1+rn()*.12})`);rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(x,y,w,w)}g.restore()}break;
  case'hex':case'hexf':{const r=kind==='hex'?5:10,hw=Math.sqrt(3)*r;wrap(()=>{for(let j=-1;j<3;j++)for(let i=-1;i<4;i++){const cx=S(i*hw+(j%2?hw/2:0)),cy=S(j*1.5*r),R=S(r)-gp*.6,p=()=>{g.beginPath();for(let k=0;k<6;k++){const a=PI/6+k*PI/3;g.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a))}g.closePath()};p.bb=[cx-R,cy-R,cx+R,cy+R];fillT(p,kind==='hexf'?.04:.03)}});break}
  case'herr':case'herrw':{const cw=kind==='herr'?7.5:12,st=kind==='herr'?5:12,n=Math.round(pw/cw),wood=kind==='herrw';for(let i=0;i<n;i++){const x0=S(i*cw),x1=S((i+1)*cw),sg=i%2?1:-1,dy=S(cw)*sg;for(let k=-3;k<ph/st+3;k++){const y=S(k*st),p=()=>{g.beginPath();g.moveTo(x0+gp/2,y+gp/2);g.lineTo(x1-gp/2,y+dy+gp/2);g.lineTo(x1-gp/2,y+dy+S(st)-gp/2);g.lineTo(x0+gp/2,y+S(st)-gp/2);g.closePath()};p.bb=[x0,y,x1,y+S(st)];
    if(wood){g.save();p();g.clip();g.fillStyle=shade(col,(rn()-.5)*.12);g.fill();g.globalAlpha=.35;g.drawImage(TX.wood.image,rn()*600,rn()*600,200,200,x0,Math.min(y,y+dy),x1-x0,Math.abs(dy)+S(st));g.restore()}else fillT(p,.03)}}break}
  case'big':case'marb':case'tile':case'chk':{const tw=kind==='chk'?30:60,th=kind==='chk'?30:kind==='tile'?60:120,img=kind==='tile'?TX.concrete.image:TX.marble.image;for(let i=0;i<pw/tw;i++)for(let j=0;j<ph/th;j++){const x=S(i*tw),y=S(j*th),w=S(tw),h=S(th);g.save();g.beginPath();g.rect(x+gp/2,y+gp/2,w-gp,h-gp);g.clip();
    const dark=kind==='chk'&&(i+j)%2;g.fillStyle=dark?'#1f2022':col;g.fillRect(x,y,w,h);g.globalAlpha=kind==='tile'?.55:dark?.25:.9;g.globalCompositeOperation=dark?'screen':'multiply';g.drawImage(img,(i*137+j*61)%400,(j*211)%400,600,600,x,y,w,h);g.restore()}break}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;TT.set(key,t);return t}
let GLOW=null;function glowTex(){if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,8,128);GLOW=new THREE.CanvasTexture(c);GLOW.colorSpace=THREE.SRGBColorSpace;return GLOW}
const G=new Map;const rbox=(w,h,d,r=.0025)=>{const k=[w,h,d,r].map(x=>x.toFixed(4)).join();if(!G.has(k))G.set(k,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.2,h/2.2,d/2.2)));return G.get(k)};
const bx=(w,h,d)=>{const k='b'+[w,h,d].map(x=>x.toFixed(4)).join();if(!G.has(k))G.set(k,new THREE.BoxGeometry(w,h,d));return G.get(k)};
const tex=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rx,ry);return c};
const HOLD=250,TAU=70;// мс: сколько держать палец, чтобы взять предмет; за сколько камера догоняет палец
export class Viewer{
 constructor(){textures();this.lite=innerWidth<900||matchMedia('(pointer:coarse)').matches;this.el=document.createElement('canvas');this.el.className='gl';
  const R=this.R=new THREE.WebGLRenderer({canvas:this.el,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
  RectAreaLightUniformsLib.init();
  this.S=new THREE.Scene;const pm=new THREE.PMREMGenerator(R);this.env=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();this.S.environment=this.env;
  this.cam=new THREE.PerspectiveCamera(55,1,.05,60);this.W=new THREE.Group;this.S.add(this.W);
  this.C=new OrbitControls(this.cam,this.el);this.C.enableDamping=true;this.C.dampingFactor=.12;this.C.minDistance=.4;this.C.maxDistance=14;this.C.rotateSpeed=.55;this.C.zoomSpeed=.9;this.C.maxPolarAngle=PI*.495;this.C.screenSpacePanning=true;
  this.C.addEventListener('change',()=>this.draw());this.C.addEventListener('start',()=>{this.moving=1});this.C.addEventListener('end',()=>{this.moving=0;this.draw()});
  this.mode='day';this.view='eye';this.open=0;this.openT=0;this.w=this.h=0;this.walls=[];this.anim=[];this.gaps=[];this.pick=[];this.sel=null;this.onPick=null;this.onDrag=null;
  // касание предмета в 3D выделяет его
  // пальцем: провёл сразу — поворот камеры, задержал на выделенном предмете — двигается предмет; мышью предмет берётся сразу
  let d0=null,dg=null,hold=0,multi=false;const tp=new Set,C=this.C,grab=(id,p,at)=>{dg={id,p,at};C.enabled=false;this.el.setPointerCapture?.(p)};
  this.el.addEventListener('pointerdown',e=>{clearTimeout(hold);const touch=e.pointerType==='touch';
   // первый палец: забываем касания, конец которых браузер не прислал, иначе камера считает их вторым пальцем
   if(e.isPrimary){tp.clear();multi=false;C.touches.ONE=THREE.TOUCH.ROTATE;if(touch&&C._pointers.length){C._pointers.length=0;C._pointerPositions={}}if(dg){dg=null;C.enabled=true}}
   tp.add(e.pointerId);if(tp.size>1){multi=true;return}
   d0={x:e.clientX,y:e.clientY,t:Date.now()};if(e.button||!this.selId||!this.onDrag)return;
   const h=this.hit(e);if(!h?.id||![].concat(this.selId).includes(h.id))return;const at=this.spot(e);if(!touch)return grab(h.id,e.pointerId,at);
   hold=setTimeout(()=>{grab(h.id,e.pointerId,at);navigator.vibrate?.(15)},HOLD)},true);
  this.el.addEventListener('pointermove',e=>{if(d0&&!dg&&Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>6)clearTimeout(hold)});
  // выделенный предмет едет за пальцем, остальное пересобирается, когда его отпустят
  this.el.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.p)return;if(!dg.on){if(Math.hypot(e.clientX-d0.x,e.clientY-d0.y)<=6)return;dg.on=this.onDrag(dg.id,dg.at)||{}}const x=dg.on.move?.(this.spot(e));for(const id of[].concat(this.selId||dg.id,x||[]))this.place(id)});
  const end=e=>{clearTimeout(hold);tp.delete(e.pointerId);if(tp.size)C.touches.ONE=null;if(!dg||e.pointerId!==dg.p)return;const q=dg.on;dg=null;this.C.enabled=true;q?.end?.()};this.el.addEventListener('pointercancel',end);
  this.el.addEventListener('pointerup',e=>{const was=dg?.on;end(e);if(was||multi||e.button||!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>6||Date.now()-d0.t>600){d0=null;return}d0=null;const h=this.hit(e);this.onPick?.(h?.id||null,h?.part)})}
 ray(e){const b=this.el.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),this.cam);return rc}
 hit(e){for(const h of this.ray(e).intersectObjects(this.W.children,true)){const q=h.object.userData;if(!h.object.visible||q.wall&&!q.part||q.selbox||h.object.material?.colorWrite===false)continue;if(q.part)return{part:q.part};let o=h.object;while(o&&!o.userData.id)o=o.parent;if(o)return{id:o.userData.id};if(h.object.userData.solid)return null}return null}
 // куда смотрит палец: стена и расстояние от её начала, точка на полу; всё в см
 spot(e){const{origin:a,direction:d}=this.ray(e).ray,r=this.r;let wall=null,best=1e9;for(let i=0;i<4;i++){const n=N[i],u=U[i],st=wallStart(r,i),k=d.x*n[0]+d.z*n[1];if(k>-1e-4)continue;const t=((st[0]*M-a.x)*n[0]+(st[1]*M-a.z)*n[1])/k,s=((a.x+d.x*t)/M-st[0])*u[0]+((a.z+d.z*t)/M-st[1])*u[1];if(t>0&&t<best&&s>-1&&s<wallLen(r,i)+1){best=t;wall={wall:i,s}}}
  const t=d.y<-1e-3?-a.y/d.y:0;return{wall,floor:t>0?[(a.x+d.x*t)/M,(a.z+d.z*t)/M]:null}}
 place(id){const it=this.v.items.find(o=>o.id===id);if(!it)return;const f=foot(it,this.std);this.W.traverse(o=>{if(o.userData.id===id&&o.isGroup){o.position.set((f.x0+f.x1)/2*M,0,(f.y0+f.y1)/2*M);o.rotation.y=-it.r*PI/2}});this.R.shadowMap.needsUpdate=true;this.highlight();this.draw()}
 size(w,h,dpr=Math.min(window.devicePixelRatio||1,innerWidth<900?1.5:2)){if(w<2||h<2||(w===this.w&&h===this.h&&dpr===this.dpr))return;this.w=w;this.h=h;this.dpr=dpr;this.R.setPixelRatio(this.low?this.lowPx():dpr);this.R.setSize(w,h,false);this.cam.aspect=w/h;
  // угол обзора меняется плавно: карточка шкафа снизу не дёргает картинку
  this.cam.fov=68-16*Math.max(0,Math.min(1,(w/h-.7)/.6));this.cam.updateProjectionMatrix();
  // смена размера стирает холст, рисуем сразу, чтобы он не мигал
  if(this.r)this.now();this.draw()}
 lowPx(){return Math.max(1,this.dpr*.67)}
 // камера не уезжает дальше комнаты: цель и камера сдвигаются вместе
 step(){const ch=this.C.update();if(!this.r)return ch;const t=this.C.target,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),x=cl(t.x,0,this.r.w*M)-t.x,y=cl(t.y,.1,this.r.h*M)-t.y,z=cl(t.z,0,this.r.l*M)-t.z;if(x||y||z){t.x+=x;t.y+=y;t.z+=z;const p=this.cam.position;p.x+=x;p.y+=y;p.z+=z;this.cam.updateMatrixWorld()}return ch}
 draw(){if(this.q)return;this.q=requestAnimationFrame(t=>{this.q=0;this.frame(t)})}
 frame(now=performance.now()){if(!this.w)return;if(this.busy){this.last=0;setTimeout(()=>this.draw(),30);return}
  // догоняем палец за одно и то же время при любой частоте кадров; на слабом телефоне в движении рисуем чуть грубее
  const dt=this.last?Math.min(200,now-this.last):16;if(this.last)this.avg=(this.avg||16)*.8+dt*.2;this.C.dampingFactor=1-Math.exp(-Math.max(1,dt)/TAU);
  const ch=this.step(),low=!!(this.moving||ch)&&this.dpr>1&&this.avg>(this.low?18:30);if(low!==!!this.low&&(low||!this.moving&&!ch)){this.low=low;this.R.setPixelRatio(low?this.lowPx():this.dpr)}
  let an=false;if(Math.abs(this.open-this.openT)>.002){this.open+=(this.openT-this.open)*.16;if(Math.abs(this.open-this.openT)<.003)this.open=this.openT;this.applyOpen();an=true}
  this.hideWalls();this.R.render(this.S,this.cam);this.onFrame?.();const go=ch||an||this.moving;this.last=go?now:0;if(go)this.draw()}
 // точки для подписей размеров выделенного предмета: [x, y] на экране
 dims(id){let g=null;const it=this.v?.items.find(o=>o.id===id);if(!it||!this.w)return null;this.W.traverse(o=>{if(o.userData.id===id&&!g&&o.isGroup)g=o});if(!g)return null;const z=size(it,this.std),c=K[it.t].corner,W=it.w*M/2,D=(c?it.w:z.d)*M/2,y0=z.el*M,y1=(z.el+z.h)*M;
  this.cam.updateMatrixWorld();g.updateWorldMatrix(true,false);const P=(x,y,zz)=>{const q=new THREE.Vector3(x,y,zz).applyMatrix4(g.matrixWorld).project(this.cam);return q.z<1&&Math.abs(q.x)<.98&&Math.abs(q.y)<.98?[(q.x+1)/2*this.w,(1-q.y)/2*this.h]:null};
  return{w:P(0,y1,D),h:P(W,(y0+y1)/2,D),d:P(-W,y1,0),z}}
 // виден ли предмет: центр в кадре
 seen(id){const g=this.W.children.find(o=>o.isGroup&&o.userData.id===id);if(!g)return false;const q=new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3).project(this.cam);return q.z<1&&Math.abs(q.x)<1&&Math.abs(q.y)<1}
 now(){this.step();this.hideWalls();this.R.render(this.S,this.cam)}
 hideWalls(){const p=this.cam.position;for(const w of this.walls){const out=(p.x-w.c.x)*w.n.x+(p.z-w.c.z)*w.n.z<-.02,hide=out&&!w.always;for(const m of w.ms){m.material.colorWrite=!hide;m.material.depthWrite=!hide;if(m.userData.cap)m.visible=!hide}for(const m of w.vis)m.visible=!hide}
  if(this.ceil)this.ceil.visible=p.y<this.H-.02&&this.view!=='top';const hi=p.y>this.H;for(const w of this.walls)for(const m of w.vis)if(m.userData.sky&&hi)m.visible=false}
 showWalls(){for(const w of this.walls){for(const m of w.ms){m.material.colorWrite=true;m.material.depthWrite=true;if(m.userData.cap)m.visible=true}for(const m of w.vis)m.visible=true}}
 setOpen(v,now){this.openT=v?1:0;if(now){this.open=this.openT;this.applyOpen()}this.R.shadowMap.needsUpdate=true;this.draw()}
 applyOpen(){const t=this.open,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;for(const a of this.anim){const q=a.w?Math.max(0,Math.min(1,(e-a.w[0])/(a.w[1]-a.w[0]))):e;if(a.k==='rot')a.o.rotation[a.ax]=a.max*q;else if(a.k==='scl')a.o.scale[a.ax]=1+(a.max-1)*q;else a.o.position[a.ax]=a.base+a.max*q}for(const g of this.gaps||[])g.visible=t<.02;this.R.shadowMap.needsUpdate=true}
 // материалы убираем после сборки новой сцены: шейдеры остаются в памяти и картинка не замирает
 clear(){const old=this.old??=[];this.W.traverse(o=>{if(o.isReflector){o.dispose?.();return}if(o.material&&!o.material.shared){const m=o.material;for(const k of['map'])m[k]?.userData?.own&&old.push(m[k]);old.push(m)}if(o.isLight&&o.dispose)o.dispose()});this.W.clear();this.walls=[];this.anim=[];this.gaps=[];this.ceil=null}
 set(r,v,std,o={}){this.r=r;this.v=v;this.std=std||STD;this.selId=o.sel||null;this.build();const key=r.id+'|'+r.w+'|'+r.l+'|'+this.view;if(this.key!==key||o.reframe){this.key=key;this.preset(this.view,o.wall)}this.R.shadowMap.needsUpdate=true;
  // шейдеры собираем в фоне, чтобы смена дня и вечера не подвешивала телефон
  const t=this.ct=(this.ct||0)+1,old=this.old;this.old=null;const free=()=>old?.forEach(m=>m.dispose());if(this.R.compileAsync){this.busy=1;this.R.compileAsync(this.S,this.cam).catch(()=>{}).then(()=>{free();if(t===this.ct){this.busy=0;this.draw()}})}else free();this.draw()}
 // ---------- ракурсы
 focus(){const r=this.r,v=this.v,its=v.items.filter(o=>K[o.t].lv!=='obs');if(!its.length)return{c:[r.w/2,r.l/2],n:[0,-1],b:{x0:0,y0:0,x1:r.w,y1:r.l}};let b={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9},n=[0,0];
  for(const o of its){const f=foot(o,this.std);b={x0:Math.min(b.x0,f.x0),y0:Math.min(b.y0,f.y0),x1:Math.max(b.x1,f.x1),y1:Math.max(b.y1,f.y1)};const q=N[o.r];n[0]+=q[0]*o.w;n[1]+=q[1]*o.w}const l=Math.hypot(...n)||1;return{c:[(b.x0+b.x1)/2,(b.y0+b.y1)/2],n:[n[0]/l,n[1]/l],b}}
 preset(name,wall){this.view=name;this.C._sphericalDelta.set(0,0,0);this.C._panOffset.set(0,0,0);const r=this.r,H=r.h*M,T=this.C.target,F=this.focus(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),W=r.w*M,L=r.l*M;
  if(name==='top'){const c=[r.w/2*M,r.l/2*M],R=Math.max(W,L);this.cam.position.set(c[0]+R*.55,H+R*1.05,c[1]+R*1.05);T.set(c[0],.6,c[1])}
  else if(name==='front'){const wi=wall??this.mainWall(),Lw=wallLen(r,wi)*M,st=wallStart(r,wi),u=U[wi],n=N[wi],c=[st[0]*M+u[0]*Lw/2,st[1]*M+u[1]*Lw/2],fov=this.cam.fov*PI/180,hf=2*Math.atan(Math.tan(fov/2)*this.cam.aspect),d=Math.max((Lw*.55)/Math.tan(hf/2),(H*.55)/Math.tan(fov/2));
   this.cam.position.set(c[0]+n[0]*d,1.35,c[1]+n[1]*d);T.set(c[0],1.25,c[1])}
  else{// с уровня глаз: от противоположной стороны на кухню, чуть сбоку
   const n=F.n,c=[F.c[0]*M,F.c[1]*M],span=Math.max(F.b.x1-F.b.x0,F.b.y1-F.b.y0)*M,fov=this.cam.fov*PI/180,hf=2*Math.atan(Math.tan(fov/2)*this.cam.aspect),dist=Math.max(2,Math.min(6,span*.55/Math.tan(hf/2)+.3)),s=[n[1],-n[0]];
   // встаём там, где холодильник и пеналы не закрывают кухню
   const T1=this.v.items.filter(o=>isTall(o)||isWr(o)).map(o=>foot(o,this.std)),pts=[-.4,-.2,0,.2,.4].map(q=>[c[0]+s[0]*span*q,c[1]+s[1]*span*q]);let x=0,z=0,bs=1e9;
   for(const[i,q]of[.16,-.16,0,.32,-.32].entries())for(const[j,e]of[1,.8].entries()){const X=cl(c[0]+n[0]*dist*e+s[0]*span*q,-1.2,W+1.2),Z=cl(c[1]+n[1]*dist*e+s[1]*span*q,-1.2,L+1.2);let sc=i*.1+j*.15;for(const p of pts)for(let k=0;k<17;k++){const a=(X+(p[0]-X)*k/20)/M,b=(Z+(p[1]-Z)*k/20)/M;if(T1.some(f=>a>f.x0-12&&a<f.x1+12&&b>f.y0-12&&b<f.y1+12)){sc+=k<6?1.5:.5;break}}if(sc<bs-1e-9){bs=sc;x=X;z=Z}}
   this.cam.position.set(x,1.62,z);T.set(c[0]-n[0]*.15,1.22,c[1]-n[1]*.15)}
  this.C.update();this.draw()}
 mainWall(){const s=[0,0,0,0];for(const o of this.v.items){const w=backWall(o,this.r,this.std);if(w!=null)s[w]+=o.w}let b=0;for(let i=1;i<4;i++)if(s[i]>s[b])b=i;return b}
 snap(w,h,view='eye'){const s=[this.w,this.h,this.dpr],v=this.view;this.w=0;this.size(w,h,1);this.preset(view);if(this.q){cancelAnimationFrame(this.q);this.q=0}this.R.shadowMap.needsUpdate=true;this.now();const u=this.el.toDataURL('image/jpeg',.9);this.w=0;if(s[0])this.size(...s);this.view=v;return u}
 // ---------- материалы
 mats(){const v=this.v,eve=this.mode==='eve',T=TX,P=(o)=>new THREE.MeshPhysicalMaterial(o),S=(o)=>new THREE.MeshStandardMaterial(o);
  const fac=(c)=>{const wood=isWood(c)||v.fac==='ven',base={color:new THREE.Color(c),envMapIntensity:.7};let m;
   switch(v.fac){case'egl':m=P({...base,roughness:.16,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1});break;case'agt':m=P({...base,roughness:.08,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.1});break;
    case'emat':m=P({...base,roughness:.58,sheen:.2,sheenRoughness:.8});break;case'film':m=S({...base,roughness:.5});break;case'ven':m=S({...base,roughness:.5});break;case'met':m=S({...base,metalness:.55,roughness:.4,envMapIntensity:1.3});break;case'stn':m=P({...base,roughness:.32,clearcoat:.25});break;default:m=S({...base,roughness:.68})}
   if(wood){m.map=tex(T.wood,1.2,1);m.map.userData.own=1;m.color.multiplyScalar(1.12)}else if(v.fac==='stn'){m.map=tex(T.concrete,1,1);m.map.userData.own=1;m.color.lerp(new THREE.Color('#ffffff'),.35)}return m};
  const tk=TCOL.find(q=>q[1]===v.tcol)?.[2]||'solid',top=new THREE.MeshPhysicalMaterial({color:new THREE.Color(tk==='marble'||tk==='dmarble'?'#ffffff':v.tcol),roughness:v.top==='ldsp'?.55:tk==='concrete'?.6:.22,clearcoat:v.top==='ldsp'?0:.35,clearcoatRoughness:.2,envMapIntensity:.8});
  if(tk!=='solid'){top.map=tex(T[tk==='wood'?'wood':tk],1,1);top.map.userData.own=1;if(tk==='wood')top.map.rotation=PI/2}
  const ap=v.ap==='stone'?top:v.ap==='glass'?P({color:new THREE.Color(v.acol),roughness:.04,clearcoat:1,envMapIntensity:1.2}):v.ap==='tile'?P({color:0xffffff,map:tex(tileTex(v.apt||'subway',...APT[v.apt||'subway'].slice(1),v.acol,v.gr||'#ece9e3'),1,1),roughness:v.apt==='zel'?.08:.22,clearcoat:v.apt==='zel'?1:.6,envMapIntensity:1}):v.ap==='none'?S({color:new THREE.Color(v.wcol||'#f1eee8'),roughness:.92}):v.ap==='panel'&&T[v.pt]?S({color:v.pt==='marble'||v.pt==='dmarble'?0xffffff:new THREE.Color(v.acol),map:tex(T[v.pt],1,1),roughness:v.pt==='concrete'?.7:.4}):S({color:new THREE.Color(v.acol),roughness:.5});if(ap.map){ap.map.userData.own=1;if(v.ap==='panel'&&v.pt==='wood')ap.map.rotation=PI/2}
  if(v.ap==='tile'&&v.apt==='brick'){ap.clearcoat=0;ap.roughness=.85}
  const own={};// свои цвета модулей, материал один на цвет
  return{own:c=>own[c]??=fac(c),fac:fac(v.fcol),fac2:fac(v.fcol2||v.fcol),body:S({color:new THREE.Color(v.body),roughness:.6}),edge:S({color:new THREE.Color(v.body).multiplyScalar(.92),roughness:.6}),top,ap,
   steel:S({color:0xc9cdd1,metalness:.75,roughness:.3}),gold:S({color:0xc79a4e,metalness:1,roughness:.3}),chrome:S({color:0xe8eaec,metalness:1,roughness:.08}),dark:P({color:0x0d0d0e,roughness:.05,metalness:.1,clearcoat:1,envMapIntensity:1.2}),alu:S({color:0xa6abb0,metalness:1,roughness:.35}),
   hand:S(v.hc==='black'?{color:0x1d1e20,metalness:.5,roughness:.45}:v.hc==='brass'?{color:0xb8925a,metalness:1,roughness:.28}:{color:0x9ea3a8,metalness:1,roughness:.3}),fabric:S({color:0x8d8578,roughness:.95}),gap:S({color:0x2c2b29,roughness:.9}),black:S({color:0x232426,roughness:.45}),inner:S({color:0xf0eee9,roughness:.7}),glass:P({color:0xdfeff5,roughness:.03,transparent:true,opacity:.28,envMapIntensity:1.4,depthWrite:false}),
   mirror:S({color:0xeef3f6,metalness:1,roughness:.02,envMapIntensity:1.3}),wall:S({color:new THREE.Color(v.wcol||'#f1eee8').multiplyScalar(eve?.99:1),roughness:.92}),ceil:S({color:0xfbfaf7,emissive:0xfff6ea,emissiveIntensity:eve?.05:.22,roughness:.95}),
   floor:(()=>{const f=v.flr||'parq',q=FLOOR[f],c={herrw:'#c79a68',tile:'#d4d0c8',marb:'#f2f0ec',chk:'#efede8',hexf:'#d9d3c8'}[f];const mp=f==='parq'||f==='lam'?tex(T.parq,1,1):tex(tileTex(f,q[1],q[2],c,f==='herrw'?'#7a5a3c':f==='chk'?'#d8d6d0':'#c9c5bd'),1,1);mp.userData.own=1;mp.userData.p=q;return S({color:f==='lam'?0xc9c6c0:0xffffff,map:mp,roughness:f==='marb'||f==='chk'?.25:f==='tile'?.6:.48,envMapIntensity:f==='marb'?.8:.5})})(),white:S({color:0xf6f6f4,roughness:.5}),ceram:S({color:0xf1ede6,roughness:.25}),leaf:S({color:0x4d7a45,roughness:.7}),plinth:fac(v.fcol),led:new THREE.MeshBasicMaterial({color:eve&&v.led?0xfff1d6:0xdedbd4})}}
 // ---------- сборка сцены
 build(){this.clear();const r=this.r,v=this.v,std=this.std,eve=this.mode==='eve',W=this.W,m=this.mats();this.m=m;this.H=r.h*M;
  const add=(g,mat,x,y,z,par=W,sh=true)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};
  this.R.setClearColor(document.documentElement.dataset.theme==='light'?0xe6dfd5:0x171411);
  this.room(add);
  for(const it of r.obs||[]){const z=size(it,std),f=foot(it,std),c=[(f.x0+f.x1)/2*M,(f.y0+f.y1)/2*M];if(it.t==='pipe'){const p=add(new THREE.CylinderGeometry(it.w/2*M,it.w/2*M,r.h*M,24),m.white,c[0],r.h*M/2,c[1]);p.userData.id=it.id}else{const b=add(bx((f.x1-f.x0)*M,r.h*M,(f.y1-f.y0)*M),m.wall,c[0],r.h*M/2,c[1]);b.userData.id=it.id}}
  for(const it of v.items)this.item(it,add);
  this.tops(add);this.lights();this.applyOpen();this.highlight()}
 room(add){const r=this.r,m=this.m,W=this.W,H=r.h*M,Wd=r.w*M,L=r.l*M,eve=this.mode==='eve';
  const fl=add(new THREE.PlaneGeometry(Wd,L),m.floor,Wd/2,0,L/2,W,false);fl.rotation.x=-PI/2;{const q=m.floor.map.userData.p||[0,130,130];m.floor.map.repeat.set(Wd/(q[1]/100),L/(q[2]/100))};fl.userData.solid=1;fl.userData.part='flr';
  const ce=add(new THREE.PlaneGeometry(Wd,L),m.ceil,Wd/2,H,L/2,W,false);ce.rotation.x=PI/2;this.ceil=ce;
  const skyM=new THREE.MeshBasicMaterial({map:eve?TX.night:TX.sky});
  for(let i=0;i<4;i++){const st=wallStart(r,i),u=U[i],n=N[i],l=wallLen(r,i)*M,ax=st[0]*M,az=st[1]*M,ops=r.ops.filter(o=>o.wall===i);
   const sh=new THREE.Shape([[0,0],[l,0],[l,H],[0,H]].map(q=>new THREE.Vector2(...q)));for(const o of ops){const x0=Math.max(.005,o.off*M),x1=Math.min(l-.005,(o.off+o.w)*M),y0=o.type==='door'?.0005:o.sill*M,y1=Math.min(H-.01,(o.type==='door'?0:o.sill+o.h)*M+(o.type==='door'?o.h*M:0));sh.holes.push(new THREE.Path([[x0,y0],[x0,y1],[x1,y1],[x1,y0]].map(q=>new THREE.Vector2(...q))))}
   const g=new THREE.ShapeGeometry(sh),mat=m.wall.clone(),mesh=new THREE.Mesh(g,mat),bas=new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0],0,u[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(n[0],0,n[1]));bas.setPosition(ax,0,az);mesh.applyMatrix4(bas);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.wall=1;mesh.userData.part='flr';W.add(mesh);
   // наружная сторона стены и торец, чтобы сверху стена читалась толщиной
   const T=.12,ms=[mesh],P=(a,y,d)=>new THREE.Vector3(ax+u[0]*a-n[0]*d,y,az+u[1]*a-n[1]*d);
   const cap=new THREE.Mesh(bx(l+2*T,.02,T),new THREE.MeshStandardMaterial({color:0x2c2724,roughness:.9}));cap.position.copy(P(l/2,H+.01,T/2));cap.rotation.y=-i*PI/2;cap.userData.cap=1;cap.userData.wall=1;W.add(cap);ms.push(cap);
   const back=mesh.clone();back.material=new THREE.MeshStandardMaterial({color:0xd9d4cc,roughness:.95,side:THREE.BackSide});back.position.add(new THREE.Vector3(-n[0]*T,0,-n[1]*T));back.castShadow=false;W.add(back);
   const vis=[],wl={ms,vis,c:{x:ax+u[0]*l/2,z:az+u[1]*l/2},n:{x:n[0],z:n[1]}};this.walls.push(wl);vis.push(back);
   const Q=(a0,a1,y0,y1,d0,d1,mt,sh2=true)=>{const o=new THREE.Mesh(bx(Math.max(.002,a1-a0),Math.max(.002,y1-y0),Math.max(.002,d1-d0)),mt);o.position.copy(P((a0+a1)/2,(y0+y1)/2,(d0+d1)/2));o.rotation.y=-i*PI/2;o.castShadow=sh2;o.receiveShadow=true;W.add(o);vis.push(o);return o};
   // плинтус
   let cur=0;for(const o of ops.filter(o=>o.type==='door').sort((a,b)=>a.off-b.off)){if(o.off*M>cur+.01)Q(cur,o.off*M,0,.07,-.012,0,m.white,false);cur=(o.off+o.w)*M}if(cur<l-.01)Q(cur,l,0,.07,-.012,0,m.white,false);
   for(const o of ops){const x0=o.off*M,x1=(o.off+o.w)*M,y0=o.type==='door'?0:o.sill*M,y1=Math.min(H-.01,(o.type==='door'?o.h:o.sill+o.h)*M),rev=new THREE.MeshStandardMaterial({color:0xe9e5de,roughness:.9});
    // откосы
    for(const[a,b,c,d]of[[x0,x0,y0,y1],[x1,x1,y0,y1]])Q(a-.002,b+.002,c,d,0,T,rev,false);Q(x0,x1,y1,y1+.002,0,T,rev,false);if(o.type!=='door')Q(x0,x1,y0-.002,y0,0,T,rev,false);
    if(o.type==='door'){const ca=m.white;Q(x0-.07,x0,0,y1+.07,-.015,0,ca);Q(x1,x1+.07,0,y1+.07,-.015,0,ca);Q(x0-.07,x1+.07,y1,y1+.07,-.015,0,ca);
     const hall=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0+1,y1+.2),new THREE.MeshStandardMaterial({color:eve?0x2a2622:0xbcb4a8,roughness:1}));hall.position.copy(P((x0+x1)/2,(y1+.2)/2,1.2));hall.rotation.y=-i*PI/2;W.add(hall);vis.push(hall);const hf=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0+.2,1.2),m.floor);hf.rotation.x=-PI/2;hf.position.copy(P((x0+x1)/2,0,.6));hf.rotation.z=-i*PI/2;W.add(hf);vis.push(hf)}
    else{const fr=m.white,D=T*.55,t=.06;Q(x0,x1,y0,y0+t,D,D+.07,fr);Q(x0,x1,y1-t,y1,D,D+.07,fr);Q(x0,x0+t,y0,y1,D,D+.07,fr);Q(x1-t,x1,y0,y1,D,D+.07,fr);const k=Math.max(1,Math.round((x1-x0)/.75));for(let q=1;q<k;q++){const a=x0+(x1-x0)*q/k;Q(a-.03,a+.03,y0,y1,D,D+.07,fr)}
     const gl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.02,transmission:0,transparent:true,opacity:.12,envMapIntensity:1.5,depthWrite:false}));gl.position.copy(P((x0+x1)/2,(y0+y1)/2,D+.035));gl.rotation.y=-i*PI/2;W.add(gl);vis.push(gl);
     const sky=new THREE.Mesh(new THREE.PlaneGeometry((x1-x0)*2.2+1.4,2.8),skyM);sky.position.copy(P((x0+x1)/2,y0+.5,1.1));sky.userData.sky=1;sky.rotation.y=-i*PI/2;W.add(sky);vis.push(sky);
     Q(x0-.05,x1+.05,y0-.025,y0,-.06,D,m.white)}}}}
 // ---------- модуль
 item(it,add){const k=K[it.t];if(k.lv==='obs')return;const std=this.std,m=this.m,z=size(it,std),f=foot(it,std),g=new THREE.Group;g.position.set((f.x0+f.x1)/2*M,0,(f.y0+f.y1)/2*M);g.rotation.y=-it.r*PI/2;g.userData.id=it.id;this.W.add(g);
  const Wd=it.w*M,D=(k.corner?it.w:z.d)*M,dd=z.d*M,el=z.el*M,h=z.h*M,pl=(isLow(it)||isTall(it))&&it.t!=='fr'?plinth(std)*M:0,t=.016,up=isUp(it),cu=facCol(it,this.v),fm=it.fc&&cu===it.fc?m.own(cu):up?m.fac2:m.fac;
  const A=(geo,mat,x,y,zz,par=g,sh=true)=>add(geo,mat,x,y,zz,par,sh);
  if(it.t==='fr')return this.fridge(g,Wd,dd,h,A,it.hs==='L'?-1:1,it);
  if(it.t==='hd')return this.dome(g,Wd,dd,el,A);
  if(k.corner)return this.corner(it,g,Wd,dd,el,h,pl,A,fm);
  const zb=-D/2,zf=D/2-.019;// спина и плоскость за фасадом
  const cd=zf-zb,y0=el+pl,y1=el+h,ch=y1-y0;
  // корпус
  if(k.fr!=='filler'){A(bx(t,ch,cd),m.body,-Wd/2+t/2,y0+ch/2,zb+cd/2);A(bx(t,ch,cd),m.body,Wd/2-t/2,y0+ch/2,zb+cd/2);A(bx(Wd-2*t,t,cd),m.body,0,y0+t/2,zb+cd/2);A(bx(Wd-2*t,t,cd),m.body,0,y1-t/2,zb+cd/2);A(bx(Wd-2*t,ch-2*t,.004),m.inner,0,y0+ch/2,zb+.004)}
  if(pl)A(bx(Wd,pl,.016),m.plinth,0,pl/2,zf-.05);
  if(k.fr==='filler'){A(rbox(Wd,ch,D-.002,.002),fm,0,y0+ch/2,0);return}
  if(k.fr==='open'){for(let j=1;j<3;j++)A(bx(Wd-2*t,t,cd),m.body,0,y0+ch*j/3,zb+cd/2);this.decor(g,Wd,cd,zb,y0+ch/3+t/2,A);this.decor(g,Wd,cd,zb,y0+2*ch/3+t/2,A,1);return}
  // полки внутри
  const F=fronts(it,std),hasDr=F.some(q=>q.kind==='drawer');
  if(!hasDr&&!it.t.match(/bsk|bdw|tfr|btv|tpk|utm/)&&!isWr(it)){const n=ch>1.2?4:ch>.8?2:1;for(let j=1;j<=n;j++)A(bx(Wd-2*t-.002,t,cd-.03),m.inner,0,y0+ch*j/(n+1),zb+cd/2-.01)}
  if(k.glass||it.glass)this.plates(g,Wd,cd,zb,y0,ch,A);
  if(isWr(it))return this.wardrobe(it,g,Wd,D,h,A,fm);
  if(it.t==='bdw'){A(bx(Wd-2*t,ch-.04,cd-.02),m.steel,0,y0+ch/2,zb+cd/2)}
  if(it.t==='tfr'){A(bx(Wd-2*t,ch-.02,cd-.02),m.white,0,y0+ch/2,zb+cd/2)}
  if(it.t==='tpk')this.coffee(g,Wd,cd,zb,y0,ch,A);if(it.t==='btv')this.tv(g,Wd,cd,zb,y0,ch,A);if(it.t==='utm')this.decor(g,Wd,cd,zb,y0+t,A);
  this.gaps.push(A(bx(Wd-.004,ch-.004,.002),m.gap,0,y0+ch/2,zf-.002,g,false));
  for(const q of F)this.front(it,g,q,Wd,zf,el,A,fm,cd,zb);
  if(it.t==='uh'){A(bx(Wd-.01,.03,.36),m.steel,0,el-.015,zb+.18);A(bx(Wd-.04,.004,.3),m.black,0,el-.032,zb+.17,g,false)}
  if(it.hob||it.t==='bov')this.hob(g,Wd,zb,A);
  if(it.t==='bsk')this.tap(g,zb,A);
  if(isLow(it)&&this.v.hd==='gola')A(bx(Wd,.03,.025),m.alu,0,el+h-.015,zf-.008)}
 front(it,g,q,Wd,zf,el,A,fm,cd,zb){const m=this.m,gap=.004,fw=q.w*M-gap,fh=q.h*M-gap,x=-Wd/2+(q.x+q.w/2)*M,y=el+(q.y+q.h/2)*M,ft=.018,gola=this.v.hd==='gola'&&isLow(it)&&q.y+q.h>70,fh2=gola?fh-.025:fh,y2=gola?y-.0125:y;
  if(q.kind==='oven'){const o=A(rbox(fw,fh,ft+.01,.002),m.dark,x,y,zf+ft/2);A(bx(fw-.04,.022,.004),m.black,x,y+fh/2-.02,zf+ft+.006,g,false);const hd=A(new THREE.CylinderGeometry(.006,.006,fw*.8,12),m.steel,x,y+fh/2-.06,zf+ft+.03);hd.rotation.z=PI/2;return}
  if(q.kind==='tamb'){// рулонная штора: планки собираются вверх
   const p=new THREE.Group,n=Math.round(fh/.028);p.position.set(x,y+fh/2,zf+ft/2);g.add(p);for(let i=0;i<n;i++){const s=new THREE.Mesh(rbox(fw,fh/n-.003,.012,.004),fm);s.position.y=-(i+.5)*fh/n;s.castShadow=s.receiveShadow=true;p.add(s)}
   A(bx(fw,.02,.02),m.hand,0,-fh+.01,.004,p);this.anim.push({o:p,k:'scl',ax:'y',max:.1});return}
  const piv=new THREE.Group;g.add(piv);let mesh;const mat=q.kind==='slide'?(q.fill==='mirror'?m.mirror:q.fill==='glass'?m.fac:fm):fm;
  const hinge=q.kind==='panel'?'B':q.hinge;
  if(q.kind==='glass'){// рамка и стекло
   const fr=new THREE.Group,b=.05;for(const[ww,hh,xx,yy]of[[fw,b,0,fh/2-b/2],[fw,b,0,-fh/2+b/2],[b,fh-2*b,-fw/2+b/2,0],[b,fh-2*b,fw/2-b/2,0]])A(rbox(ww,hh,ft,.002),mat,xx,yy,0,fr);A(bx(fw-2*b+.004,fh-2*b+.004,.004),m.glass,0,0,0,fr,false);mesh=fr}
  else mesh=new THREE.Mesh(rbox(fw,fh2,ft,.0028),mat),mesh.castShadow=mesh.receiveShadow=true;
  piv.add(mesh);
  if(K[it.t].kid&&mesh.isMesh){const cs=it.kc||['#9fc3d9','#f2f1ec'];mesh.material=this.kmat(q.kind==='door'?cs[(q.idx||0)%2]:cs[1])}
  const fp=this.v.fp;if(fp&&fp!=='flat'&&mesh.isMesh&&!K[it.t].kid&&!['slide','glass'].includes(q.kind))this.profile(mesh,fw,fh2,ft,mesh.material,fp);
  if(q.kind==='slide'&&q.fill==='mirror'){const rf=new Reflector(new THREE.PlaneGeometry(fw-.05,fh-.07),{textureWidth:512,textureHeight:1024,color:0xb9c0c4,clipBias:.003});rf.position.z=ft/2+.0015;rf.userData.mirror=1;const ob=rf.onBeforeRender;rf.onBeforeRender=(...a)=>{this.showWalls();ob.apply(rf,a);this.hideWalls()};piv.add(rf)}
  // ручка
  const hd=this.v.hd,hm=m.hand;if(hd!=='gola'&&hd!=='push'&&q.kind!=='panel'&&!(q.m==='hf'&&!q.low)){const hor=q.kind==='drawer'&&!q.col||q.kind==='lift',ln=hd==='knob'?0:q.col?.4:Math.min(.16,(hor?fw:fh)*.45);let hx=0,hy=0;
   if(q.col){hx=0;hy=-fh/2+1.05-(it.t==='tcg'?.1:0)}else if(hor){hy=q.kind==='lift'?-fh/2+.04:fh/2-.035}else{hx=(hinge==='R'?-1:1)*(fw/2-.035);hy=isUp(it)?-fh/2+.07:isLow(it)?fh/2-.07:0;if(isWr(it))hy=0}
   if(q.kind==='slide'){hx=(q.idx%2?-1:1)*(fw/2-.03);}
   if(ln){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,ln,12),hm);bar.position.set(hx,hy,ft/2+.022);if(hor)bar.rotation.z=PI/2;bar.castShadow=true;piv.add(bar);for(const s of[-1,1]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.022,8),hm);st.rotation.x=PI/2;st.position.set(hx+(hor?s*ln*.42:0),hy+(hor?0:s*ln*.42),ft/2+.011);piv.add(st)}}
   else{const kn=new THREE.Mesh(new THREE.CylinderGeometry(.011,.009,.024,16),hm);kn.rotation.x=PI/2;kn.position.set(hx,hy,ft/2+.012);kn.castShadow=true;piv.add(kn)}}
  // петля и открывание
  if(q.col){piv.position.set(x,y2,zf+ft/2);const dep=Math.min(cd-.05,.5);for(const s of[-1,1])for(const yy of[-fh/2+.04,fh/2-.04])A(bx(.012,.02,dep),m.steel,s*(fw/2-.04),yy,-dep/2,piv,false);
   const n=5;for(let i=0;i<n;i++){const by=-fh/2+.05+i*(fh-.25)/(n-.4);A(bx(fw-.09,.01,dep-.03),m.inner,0,by,-dep/2,piv);for(const s of[-1,1])A(bx(.004,.07,dep-.03),m.chrome,s*(fw/2-.045),by+.05,-dep/2,piv,false);for(let j=0;j<4;j++){const hh=.13+((i+j)%3)*.045,b=A(new THREE.CylinderGeometry(.032,.032,hh,16),[m.ceram,m.steel,m.leaf,m.black][(i+j)%4],0,by+hh/2+.005,-.09-j*(dep-.12)/4,piv);b.position.x=fw>.33?(j%2?.07:-.07):0}}
   A(bx(.012,fh-.08,.03),m.steel,0,0,-dep+.02,piv);this.anim.push({o:piv,k:'pos',ax:'z',base:piv.position.z,max:dep*.92});return void(piv.userData.front=1)}
  if(q.tb){// стол: два телескопических листа едут за фасадом
   piv.position.set(x,y2,zf+ft/2);const L=.46,s1=new THREE.Group;s1.position.set(x,y2+.02,zf-L/2);g.add(s1);A(bx(fw-.05,.018,L),m.top,0,.03,-L/2-ft/2,piv);A(bx(fw-.07,.018,L),m.top,0,.01,0,s1);for(const s of[-1,1])A(bx(.012,.03,L),m.steel,s*(fw/2-.03),-.015,0,s1,false);
   this.anim.push({o:piv,k:'pos',ax:'z',base:piv.position.z,max:.86});this.anim.push({o:s1,k:'pos',ax:'z',base:s1.position.z,max:.43});return void(piv.userData.front=1)}
  if(q.m==='hl'){piv.position.set(x,y,zf+ft/2);this.anim.push({o:piv,k:'pos',ax:'z',base:piv.position.z,max:.07,w:[0,.3]});this.anim.push({o:piv,k:'pos',ax:'y',base:y,max:Math.max(.05,Math.min(fh*.93,this.H-y-fh/2-.02)),w:[.2,1]});return void(piv.userData.front=1)}
  if(q.m==='hf'){const dy=c=>{c.position.y-=fh/2};if(!q.low){piv.position.set(x,y+fh/2,zf+ft/2);piv.children.forEach(dy);this.hfp=piv;this.anim.push({o:piv,k:'rot',ax:'x',max:-PI*.58})}
   else{g.remove(piv);this.hfp.add(piv);piv.position.set(0,-fh-.004,0);piv.children.forEach(dy);this.anim.push({o:piv,k:'rot',ax:'x',max:PI*.85})}return void(piv.userData.front=1)}
  if(q.pk){// дверь открывается и уезжает в карман у боковины
   const s=q.hinge==='R'?1:-1,sl=new THREE.Group;g.add(sl);sl.add(piv);piv.position.set(s*(Wd/2-.03),y,zf+ft/2);const dx=-s*fw/2+s*(Wd/2-.03-(x*s+fw/2));piv.children.forEach(c=>{c.position.x+=-s*(fw/2)+s*.028});this.anim.push({o:piv,k:'rot',ax:'y',max:s*PI*.5,w:[0,.5]});this.anim.push({o:sl,k:'pos',ax:'z',base:0,max:-(fw-.05),w:[.5,1]});return void(piv.userData.front=1)}
  if(q.kind==='drawer'){piv.position.set(x,y2,zf+ft/2);const dep=Math.min(cd-.05,.5),box=new THREE.Group;box.position.z=-ft/2-dep/2;piv.add(box);const bh=Math.max(.06,fh-.05),ib=m.inner;A(bx(fw-.05,.012,dep),ib,0,-fh/2+.03,0,box,false);A(bx(.012,bh,dep),ib,-fw/2+.03,-fh/2+.03+bh/2,0,box,false);A(bx(.012,bh,dep),ib,fw/2-.03,-fh/2+.03+bh/2,0,box,false);A(bx(fw-.05,bh,.012),ib,0,-fh/2+.03+bh/2,-dep/2,box,false);
   this.anim.push({o:piv,k:'pos',ax:'z',base:piv.position.z,max:dep*.82})}
  else if(q.kind==='slide'){const tr=q.idx%2?0:-.03;piv.position.set(x,y,zf+ft/2+tr);mesh.scale.set(1,1,1);const fr=new THREE.Group;piv.add(fr);for(const[ww,hh,xx,yy]of[[.02,fh,-fw/2+.01,0],[.02,fh,fw/2-.01,0],[fw,.03,0,fh/2-.015],[fw,.03,0,-fh/2+.015]])A(bx(ww,hh,ft+.006),m.alu,xx,yy,0,fr);this.anim.push({o:piv,k:'pos',ax:'x',base:x,max:(q.idx%2?-1:1)*fw*.85})}
  else if(hinge==='T'){piv.position.set(x,y+fh/2,zf+ft/2);mesh.position.y=-fh/2;piv.children.slice(1).forEach(c=>c.position.y-=fh/2);this.anim.push({o:piv,k:'rot',ax:'x',max:-PI*.42})}
  else if(hinge==='B'){piv.position.set(x,y-fh/2,zf+ft/2);mesh.position.y=fh/2;this.anim.push({o:piv,k:'rot',ax:'x',max:PI*.45})}
  else{const s=hinge==='R'?1:-1;piv.position.set(x+s*fw/2,y2,zf+ft/2);mesh.position.x=-s*fw/2;piv.children.slice(1).forEach(c=>c.position.x-=s*fw/2);this.anim.push({o:piv,k:'rot',ax:'y',max:s*OPEN})}
  piv.userData.front=1}
 // начинка кофе-станции: карманы, столешница, полка, кофемашина
 coffee(g,Wd,cd,zb,y0,ch,A){const m=this.m,p=.075,w=Wd-2*p,z=zb+cd/2,c=this.std.top*M-y0;for(const s of[-1,1])A(bx(.014,ch-.034,cd-.02),m.body,s*(Wd/2-p),y0+ch/2,z);A(bx(w-.016,.03,cd-.05),m.top,0,y0+c,z-.02);A(bx(w-.016,c-.04,.018),m.body,0,y0+c/2,zb+cd-.09);
  for(const yy of[c+.52,c+.86])if(yy<ch-.15){A(bx(w-.016,.018,cd*.6),m.body,0,y0+yy,zb+cd*.3);this.decor(g,w-.04,cd*.6,zb,y0+yy+.009,A,yy>c+.6)}A(bx(w-.03,.008,.02),new THREE.MeshBasicMaterial({color:0xfff1d6}),0,y0+c+.505,zb+cd*.55,g,false);
  A(rbox(.24,.3,.3,.015),m.black,-w/4,y0+c+.165,zb+.24);A(bx(.18,.012,.12),m.chrome,-w/4,y0+c+.03,zb+.42);A(new THREE.CylinderGeometry(.012,.012,.05,12),m.chrome,-w/4,y0+c+.17,zb+.42);for(let i=0;i<3;i++)A(new THREE.CylinderGeometry(.036,.028,.07,20),m.ceram,w/8+i*.09,y0+c+.05,zb+.3)}
 // телевизор поднимается из столешницы
 tv(g,Wd,cd,zb,y0,ch,A){const m=this.m,w=Math.min(Wd-.1,1.24),h=Math.min(ch-.06,w*.56),p=new THREE.Group;p.position.set(0,y0+.03+h/2,zb+.14);g.add(p);A(rbox(w,h,.035,.006),m.black,0,0,0,p);const s=A(new THREE.PlaneGeometry(w-.02,h-.02),m.dark,0,0,.0185,p,false);s.userData.solid=1;A(bx(w+.03,.012,.09),m.top,0,h/2+.02,0,p);A(bx(.12,h,.03),m.steel,0,-h/2-.1,-.02,p);this.anim.push({o:p,k:'pos',ax:'y',base:p.position.y,max:this.std.top*M+h/2+.05-p.position.y})}
 kmat(c){this._km=this._km||{};return this._km[c]||(this._km[c]=new THREE.MeshStandardMaterial({color:new THREE.Color(c),roughness:.55}))}
 profile(mesh,fw,fh,ft,mat,fp){if(fw<.12||fh<.09)return;const b=Math.min(.065,fw*.16,fh*.2);
  const add=(w,h,x,y,d)=>{const o=new THREE.Mesh(rbox(w,h,d,.0015),mat);o.position.set(x,y,ft/2+d/2-.001);o.receiveShadow=true;mesh.add(o)};
  if(fp==='slat'){const n=Math.max(2,Math.round(fw/.035));for(let i=1;i<n;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(.0035,fh-.012,.002),this.m.gap);o.position.set(-fw/2+i*fw/n,0,ft/2+.0004);mesh.add(o)}return}
  const one=(geo,mt=mat)=>{const o=new THREE.Mesh(geo,mt);o.receiveShadow=true;mesh.add(o);return o};
  if(fp==='flute'){const n=Math.max(3,Math.round(fw/.03)),s=new THREE.Shape,w=(fw-.004)/n,h=fh-.004;s.moveTo(-fw/2+.002,0);for(let i=0;i<n;i++){const a=-fw/2+.002+i*w;for(let k=1;k<=6;k++)s.lineTo(a+w*k/6,Math.sin(PI*k/6)*.009)}s.closePath();const ge=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:1});ge.rotateX(PI/2);ge.scale(1,1,1);ge.translate(0,h/2,ft/2-.0005);one(ge);return}
  if(fp==='dia'){const nx=Math.max(1,Math.round(fw/.1)),ny=Math.max(1,Math.round(fh/.16)),P=[],w=fw/nx,h=fh/ny,z=ft/2+.0004;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=-fw/2+(i+.5)*w,y=-fh/2+(j+.5)*h,c=[x,y,z+.011],q=[[x+w/2,y,z],[x,y+h/2,z],[x-w/2,y,z],[x,y-h/2,z]];for(let k=0;k<4;k++)P.push(...c,...q[k],...q[(k+1)%4])}const ge=new THREE.BufferGeometry;ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(P.flatMap((v,i)=>i%3===2?[]:[v]),2));ge.computeVertexNormals();one(ge);return}
  if(fp==='arch'&&fh>fw*.7){const s=new THREE.Shape([[-fw/2,-fh/2],[fw/2,-fh/2],[fw/2,fh/2],[-fw/2,fh/2]].map(q=>new THREE.Vector2(...q))),r=fw/2-b,h=new THREE.Path;h.moveTo(-r,-fh/2+b);h.lineTo(-r,fh/2-b-r);h.absarc(0,fh/2-b-r,r,PI,0,true);h.lineTo(r,-fh/2+b);h.closePath();s.holes.push(h);const ge=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:20});ge.translate(0,0,ft/2-.0005);one(ge);
   const arc=(p,q)=>{p.moveTo(-q,-fh/2+b+r-q);p.lineTo(-q,fh/2-b-r);p.absarc(0,fh/2-b-r,q,PI,0,true);p.lineTo(q,-fh/2+b+r-q);p.closePath();return p},g2=arc(new THREE.Shape,r);g2.holes.push(arc(new THREE.Path,r-.004));const gg=new THREE.ShapeGeometry(g2,20);gg.translate(0,0,ft/2+.0006);one(gg,this.m.gap);return}
  add(fw,b,0,fh/2-b/2,.006);add(fw,b,0,-fh/2+b/2,.006);add(b,fh-2*b,-fw/2+b/2,0,.006);add(b,fh-2*b,fw/2-b/2,0,.006);
  if(fp==='classic'||fp==='gold'){const iw=fw-2*b-.03,ih=fh-2*b-.03;if(iw>.05&&ih>.05){add(iw,ih,0,0,.008);if(fp!=='gold'){const o=new THREE.Mesh(new THREE.BoxGeometry(iw+.012,ih+.012,.001),this.m.gap);o.position.set(0,0,ft/2+.0002);mesh.add(o)}}
   if(fp==='gold'){const G=(w,h,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,.004),this.m.gold);o.position.set(x,y,z);mesh.add(o)},fr=(w,h,z,t)=>{if(w<.03||h<.03)return;for(const s of[-1,1]){G(w,t,0,s*(h/2-t/2),z);G(t,h,s*(w/2-t/2),0,z)}};fr(fw-2*b+.004,fh-2*b+.004,ft/2+.005,.005);fr(iw-.05,ih-.05,ft/2+.008,.003)}}}
 corner(it,g,Wd,dd,el,h,pl,A,fm){const m=this.m,c=it.cs||1,t=.016,y0=el+pl,ch=h-pl,D=Wd;// квадрат W×W, спина к -z, вторая стена справа (c=1) по +x
  const ex=c*Wd/2,arm=(x0,x1,z0,z1)=>{const w=Math.abs(x1-x0),d=Math.abs(z1-z0),x=(x0+x1)/2,z=(z0+z1)/2;A(bx(w,t,d),m.body,x,y0+t/2,z);A(bx(w,t,d),m.body,x,y0+ch-t/2,z)};
  const zb=-D/2,dep=dd-.019;
  arm(ex-c*Wd,ex,zb,zb+dep);arm(ex-c*dep,ex,zb+dep,zb+Wd);// дно и крыша Г
  A(bx(t,ch,dep),m.body,ex-c*(Wd-t/2),y0+ch/2,zb+dep/2);A(bx(dep,ch,t),m.body,ex-c*dep/2,y0+ch/2,zb+Wd-t/2);A(bx(Wd,ch,.004),m.inner,0,y0+ch/2,zb+.003);A(bx(.004,ch,Wd),m.inner,ex-c*.003,y0+ch/2,0);
  if(pl){A(bx(Wd-dep,pl,.016),m.plinth,ex-c*(dep+(Wd-dep)/2),pl/2,zb+dep-.05);A(bx(.016,pl,Wd-dep),m.plinth,ex-c*(dep-.05),pl/2,zb+dep+(Wd-dep)/2)}
  const fw=Wd-dep-.004,fh=ch-.003,y=y0+ch/2,ft=.018;
  const leaf=(w,hh,side)=>{const o=new THREE.Mesh(rbox(w,hh,ft),fm),fp=this.v.fp;o.castShadow=o.receiveShadow=true;if(fp&&fp!=='flat'&&!isWr(it))this.profile(o,w,hh,ft,fm,fp);if(side)o.rotation.y=-c*PI/2;return o};
  if(it.t==='bcr'&&it.m==='cdr'){// ящики с фасадом-углом выезжают по диагонали
   const n=3,hh=fh/n;for(let i=0;i<n;i++){const p=new THREE.Group,yy=y-fh/2+(i+.5)*hh,cx=ex-c*dep,cz=zb+dep;p.position.set(cx,yy,cz);g.add(p);const a=leaf(fw,hh-.004),b=leaf(fw,hh-.004,1);a.position.set(-c*(fw/2+ft/2),0,ft/2);b.position.set(-c*ft/2,0,fw/2+ft/2);p.add(a,b);
    const s=new THREE.Shape([[0,0],[-c*fw*.85,0],[c*.3,-.5],[c*.5,-.3],[0,fw*.85]].map(q=>new THREE.Vector2(...q))),bt=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false}),m.inner);bt.rotation.x=PI/2;bt.position.y=-hh/2+.03;bt.material.side=THREE.DoubleSide;p.add(bt);
    if(this.v.hd!=='gola'&&this.v.hd!=='push')for(const k of[0,1]){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.12,12),m.hand);if(k){bar.rotation.x=PI/2;bar.position.set(-c*(ft+.02),hh/2-.04,fw/2)}else{bar.rotation.z=PI/2;bar.position.set(-c*fw/2,hh/2-.04,ft+.02)}p.add(bar)}
    this.anim.push({o:p,k:'pos',ax:'x',base:cx,max:-c*(.34-i*.09)});this.anim.push({o:p,k:'pos',ax:'z',base:cz,max:.34-i*.09})}return}
  if(it.t==='bcr'&&it.m==='car'){// карусель: дверца закреплена на полках и уходит внутрь вместе с ними
   const R=Wd/2-.03,p=new THREE.Group;p.position.set(ex-c*Wd/2,y0,0);g.add(p);A(new THREE.CylinderGeometry(.014,.014,ch-.05,16),m.chrome,0,ch/2,0,p);const a0=c>0?0:PI/2;for(const yy of[.09,ch*.54]){const d=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.014,48,1,false,a0,PI*1.5),m.inner);d.position.y=yy;d.castShadow=d.receiveShadow=true;p.add(d);const rr=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.05,48,1,true,a0,PI*1.5),m.chrome.clone());rr.material.side=THREE.DoubleSide;rr.position.y=yy+.03;p.add(rr);for(let i=0;i<7;i++){const q=a0+(i+.5)*PI*1.5/7,h=.1+(i%3)*.05;A(new THREE.CylinderGeometry(.04,.04,h,18),[m.ceram,m.steel,m.black,m.leaf][i%4],Math.sin(q)*R*.68,yy+.007+h/2,Math.cos(q)*R*.68,p)}}
   const px=-c*(dep-Wd/2),pz=zb+dep,q1=leaf(fw,fh),q2=leaf(fw,fh,1);q1.position.set(px-c*(fw/2+ft/2),ch/2,pz+ft/2);q2.position.set(px-c*ft/2,ch/2,pz+fw/2+ft/2);p.add(q1,q2);
   if(this.v.hd!=='gola'&&this.v.hd!=='push'){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.14,12),m.hand);bar.position.set(px-c*.06,ch-.09,pz+ft+.02);p.add(bar)}
   this.anim.push({o:p,k:'rot',ax:'y',max:c*PI});return}

  // двойная складная дверца: одна по фронту, вторая боком
  const p1=new THREE.Group;p1.position.set(ex-c*Wd+c*.002,y,zb+dep+ft/2);g.add(p1);const d1=leaf(fw,fh);d1.position.x=c*fw/2;p1.add(d1);
  const p2=new THREE.Group;p2.position.set(ex-c*dep-c*ft/2,y,zb+Wd-.002);g.add(p2);const d2=leaf(fw,fh,1);d2.position.z=-fw/2;p2.add(d2);
  if(this.v.hd!=='gola'&&this.v.hd!=='push'){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.14,12),m.hand);bar.position.set(c*(fw-.04),isUp(it)?-fh/2+.08:isWr(it)?0:fh/2-.08,ft/2+.02);p1.add(bar)}
  this.anim.push({o:p1,k:'rot',ax:'y',max:-c*OPEN});this.anim.push({o:p2,k:'rot',ax:'y',max:c*PI*.3});
  if(isLow(it)){A(bx(Wd*.4,t,Wd*.4),m.inner,ex-c*Wd*.3,y0+ch*.5,zb+Wd*.3)}
  if(isWr(it)){arm(ex-c*Wd,ex,zb,zb+dep);for(const yy of[ch-.32])A(bx(Wd-.02,t,dep-.02),m.body,ex-c*Wd/2,yy,zb+dep/2);A(bx(dep-.02,t,Wd-dep-.02),m.body,ex-c*dep/2,ch-.32,zb+dep+(Wd-dep)/2);
   const rl=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,Wd-dep-.02,12),m.chrome);rl.rotation.z=PI/2;rl.position.set(ex-c*(dep+(Wd-dep)/2),ch-.38,zb+dep/2);g.add(rl);
   const cols=[0xd8d2c6,0x5d6a7a,0xa9a096,0x2f3640];for(let k=0;k<Math.floor((Wd-dep)/.1);k++){const cl=new THREE.Mesh(rbox(.012,.9,dep*.8,.006),new THREE.MeshStandardMaterial({color:cols[k%4],roughness:.9}));cl.position.set(ex-c*(dep+.06+k*.1),ch-.86,zb+dep/2);g.add(cl)}
   for(let yy=.4;yy<ch-.5;yy+=.38)A(bx(dep-.03,t,Wd-dep-.03),m.body,ex-c*dep/2,yy,zb+dep+(Wd-dep)/2)}}
 fridge(g,Wd,dd,h,A,s0=1,it={}){const m=this.m,zf=dd/2,ft=it.ft||'two',c=it.frc,mt=c&&c!=='#c9cdd1'?new THREE.MeshPhysicalMaterial({color:new THREE.Color(c),roughness:.28,clearcoat:.5}):m.steel;A(rbox(Wd-.01,h-.02,dd-.06,.02),mt,0,h/2+.01,-.03);const a=h*.35,t=.05,lo=h*.4;
  // двери: центр по высоте, высота, сторона петель, ширина
  const L=ft==='one'?[[h/2,h-.03,s0,Wd]]:ft==='sbs'?[-1,1].map(q=>[h/2,h-.03,q,Wd/2]):ft==='fd'?[-1,1].map(q=>[lo+(h-lo)/2-.005,h-lo-.02,q,Wd/2]):[[h-a/2-.01,a-.02,s0,Wd],[(h-a)/2,h-a-.03,s0,Wd]];
  if(ft==='fd')for(const i of[0,1]){const hh=(lo-.02)/2,p=new THREE.Group,y=.012+hh*(i+.5);p.position.set(0,y,zf-t/2);g.add(p);A(rbox(Wd-.012,hh-.008,t,.012),mt,0,0,0,p);const hd=A(new THREE.CylinderGeometry(.008,.008,Wd*.7,12),m.chrome,0,hh/2-.05,t/2+.025,p);hd.rotation.z=PI/2;A(bx(Wd-.1,hh-.08,.4),m.white,0,-.02,-.22,p);this.anim.push({o:p,k:'pos',ax:'z',base:zf-t/2,max:.38})}
  for(const[yy,hh,s,w]of L){const p=new THREE.Group;p.position.set(s*(Wd/2-.005),yy,zf-t);g.add(p);const d=new THREE.Mesh(rbox(w-.01,hh,t,.012),mt);d.position.set(-s*(w-.01)/2,0,t/2);d.castShadow=true;p.add(d);const hd=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,Math.min(w<Wd?.7:.3,hh*.5),12),m.chrome);hd.position.set(s*(-w+.05),0,t+.025);hd.castShadow=true;p.add(hd);this.anim.push({o:p,k:'rot',ax:'y',max:s*OPEN})}
  A(bx(Wd-.06,h-.12,.01),m.white,0,h/2,zf-.07)}
 dome(g,Wd,dd,el,A){const m=this.m,H=this.H,c=new THREE.Mesh(new THREE.CylinderGeometry(.13,Wd*.62,.16,4,1),m.steel);c.rotation.y=PI/4;c.scale.set(1,1,dd/Wd*1.1);c.position.set(0,el+.08,-dd/2+dd/2);c.castShadow=true;g.add(c);
  A(bx(Wd,.03,dd),m.steel,0,el+.015,0);A(bx(.24,Math.max(.1,H-el-.16),.2),m.steel,0,el+.16+(H-el-.16)/2,-dd/2+.1)}
 hob(g,Wd,zb,A){const m=this.m,top=this.std.top*M,w=Math.min(Wd-.06,.58),d=.51,z=zb+.3;A(rbox(w,.006,d,.002),m.dark,0,top+.003,z,g,false);
  for(const[x,zz,r]of[[-w/4,-d/4,.09],[w/4,-d/4,.07],[-w/4,d/4,.07],[w/4,d/4,.1]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.0018,6,48),new THREE.MeshStandardMaterial({color:0x6b6e72,roughness:.5,emissive:this.mode==='eve'?0x000000:0x000000}));ring.rotation.x=PI/2;ring.position.set(x,top+.0065,z+zz);g.add(ring)}}
 tap(g,zb,A){const m=this.m,top=this.std.top*M,x=0,z=zb+.07;A(new THREE.CylinderGeometry(.024,.028,.05,24),m.chrome,x,top+.025,z);const cu=new THREE.CatmullRomCurve3([new THREE.Vector3(x,top+.04,z),new THREE.Vector3(x,top+.3,z),new THREE.Vector3(x,top+.36,z+.07),new THREE.Vector3(x,top+.33,z+.17),new THREE.Vector3(x,top+.26,z+.2)]);const tb=new THREE.Mesh(new THREE.TubeGeometry(cu,40,.011,12,false),m.chrome);tb.castShadow=true;g.add(tb);const lv=A(bx(.012,.012,.07),m.chrome,x+.03,top+.07,z);lv.rotation.y=.4}
 plates(g,Wd,cd,zb,y0,ch,A){const m=this.m,n=ch>.8?3:2;for(let j=0;j<n;j++){const y=y0+ch*(j+.5)/(n+1)+.01;for(let i=0;i<Math.floor((Wd-.06)/.11);i++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.04,.012,24),m.ceram);p.rotation.x=PI/2-.15;p.position.set(-Wd/2+.08+i*.11,y+.045,zb+.08);g.add(p)}}}
 decor(g,Wd,cd,zb,y,A,alt){const m=this.m,n=Math.max(1,Math.floor(Wd/.14));for(let i=0;i<n;i++){const x=-Wd/2+(i+.5)*Wd/n;if((i+(alt||0))%2){const j=A(new THREE.CylinderGeometry(.04,.045,.12+((i*7)%3)*.03,20),m.ceram,x,y+.07,zb+cd/2);j.material=m.ceram}else{for(let s=0;s<3;s++)A(bx(.03,.2,.15),[m.black,m.steel,m.ceram][(i+s)%3],x-.04+s*.033,y+.1,zb+cd/2)}}}
 wardrobe(it,g,Wd,D,h,A,fm){const m=this.m,z=size(it,this.std),t=.018,zb=-D/2,dep=D-.06,sec=wsecs(it),n=sec.length,sw=(Wd-2*t)/n;
  const bi=it.t==='wb',sl=isSlide(it);if(!bi){A(bx(t,h,dep),m.body,-Wd/2+t/2,h/2,zb+dep/2);A(bx(t,h,dep),m.body,Wd/2-t/2,h/2,zb+dep/2);A(bx(Wd,t,dep),m.body,0,h-t/2,zb+dep/2)}A(bx(Wd,.06,dep),m.body,0,.03,zb+dep/2);A(bx(Wd,h,.004),m.inner,0,h/2,zb+.003);
  sec.forEach((q,i)=>{const x0=-Wd/2+t+i*sw,x=x0+sw/2;if(i)A(bx(t,h-.08,dep-.01),m.body,x0,h/2,zb+dep/2);const sh=y=>A(bx(sw-.004,t,dep-.02),m.body,x,y,zb+dep/2-.01);
   if(q.f==='hall'){sh(h-.3);sh(.14);A(bx(sw-.004,.004,.004),m.body,x,.14,zb+dep);A(bx(sw-.02,.045,dep-.04),m.body,x,.45,zb+dep/2);A(rbox(sw-.04,.05,dep-.08,.02),m.fabric,x,.5,zb+dep/2);A(bx(sw-.004,h-.9,.012),fm,x,.5+(h-.9)/2+.05,zb+.01);
    const nh=Math.max(2,Math.floor(sw/.14));for(let k=0;k<nh;k++){const hx=x-sw/2+(k+.5)*sw/nh,hk=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.07,10),m.hand);hk.rotation.x=PI/2;hk.position.set(hx,1.62,zb+.05);g.add(hk);if(k===0){const ct=new THREE.Mesh(rbox(.26,.85,.07,.03),new THREE.MeshStandardMaterial({color:0x3f4650,roughness:.95}));ct.position.set(hx,1.2,zb+.1);ct.castShadow=true;g.add(ct)}}
    for(let k=0;k<Math.floor(sw/.16);k++){const sh2=new THREE.Mesh(rbox(.1,.07,.26,.02),new THREE.MeshStandardMaterial({color:[0x2b2d30,0x8a5a3c,0xd8d2c6][k%3],roughness:.6}));sh2.position.set(x-sw/2+.09+k*.16,.05,zb+dep/2+.05);sh2.castShadow=true;g.add(sh2)}}
   else if(q.f==='shelf'){for(let y=.42;y<h-.1;y+=.38)sh(y)}else if(q.f==='rail'||q.f==='mix'){sh(h-.32);const rl=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,sw-.01,12),m.chrome);rl.rotation.z=PI/2;rl.position.set(x,h-.38,zb+dep/2);g.add(rl);
    const cols=[0xd8d2c6,0x5d6a7a,0xa9a096,0x2f3640,0xc9b8a0,0x8a5a4a];for(let k=0;k<Math.floor(sw/.09);k++){const cl=new THREE.Mesh(rbox(.012,q.f==='mix'?.7:.95,dep*.8,.006),new THREE.MeshStandardMaterial({color:cols[(i*3+k)%cols.length],roughness:.9}));cl.position.set(x-sw/2+.05+k*.09,h-.4-(q.f==='mix'?.35:.475),zb+dep/2);cl.castShadow=true;g.add(cl)}
    if(q.f==='mix')for(let y=.4;y<h-1.2;y+=.36)sh(y)}
   else{for(let j=0;j<3;j++){const dp=new THREE.Group;dp.position.set(x,.1+j*.2+.09,zb+dep);g.add(dp);A(rbox(sw-.01,.18,.018,.002),fm,0,0,.009,dp);this.anim.push({o:dp,k:'pos',ax:'z',base:dp.position.z,max:.35})}for(let y=.78;y<h-.1;y+=.38)sh(y)}});
  const F=fronts(it,this.std);if(sl){A(bx(Wd,.04,.08),m.alu,0,h-.02,zb+dep+.04);A(bx(Wd,.012,.08),m.alu,0,.006,zb+dep+.04)}
  for(const q of F)this.front(it,g,{...q,y:sl?q.y+2:q.y,h:sl?q.h-6:q.h},Wd,sl?zb+dep+.04:zb+dep,0,A,fm,dep,zb)}
 // столешницы по рядам: одна плита на ряд, с вырезом под мойку
 tops(add){const r=this.r,v=this.v,std=this.std,m=this.m,y=(std.top-std.tt)*M,tt=std.tt*M,R=runs(r,v,std),has=(w,end)=>R.some(g=>g.wall===w&&(end?g.b>wallLen(r,w)-1:g.a<1));
  const sinks=v.items.filter(o=>o.t==='bsk').map(o=>({o,f:foot(o,std)}));
  for(const g of R){const st=wallStart(r,g.wall),u=U[g.wall],n=N[g.wall];let a=g.a,b=g.b;const prev=(g.wall+3)%4;if(a<1&&has(prev,true))a=Math.max(a,60);
   const L=(b-a)*M,dep=.6,sh=new THREE.Shape([[0,0],[L,0],[L,dep],[0,dep]].map(q=>new THREE.Vector2(...q)));
   for(const{o,f}of sinks){if(backWall(o,r,std)!==g.wall&&o.r!==g.wall)continue;const c=[(f.x0+f.x1)/2,(f.y0+f.y1)/2],s=(c[0]-st[0])*u[0]+(c[1]-st[1])*u[1];if(s<a||s>b)continue;const sw=(o.w>=80?.68:.5),sx=(s-a)*M,hd=.42,z0=.09;sh.holes.push(new THREE.Path([[sx-sw/2,z0],[sx-sw/2,z0+hd],[sx+sw/2,z0+hd],[sx+sw/2,z0]].map(q=>new THREE.Vector2(...q))));
    // чаша мойки
    const bw=sw-.04,bd=hd-.04,bh=.19,cx=st[0]*M+u[0]*(s*M)+n[0]*(z0+hd/2),cz=st[1]*M+u[1]*(s*M)+n[1]*(z0+hd/2),grp=new THREE.Group;grp.position.set(cx,y,cz);grp.rotation.y=-g.wall*PI/2;this.W.add(grp);
    const ss=m.steel;for(const[w,h,d,x,yy,zz]of[[bw,.004,bd,0,-bh,0],[.004,bh,bd,-bw/2,-bh/2,0],[.004,bh,bd,bw/2,-bh/2,0],[bw,bh,.004,0,-bh/2,-bd/2],[bw,bh,.004,0,-bh/2,bd/2]]){const q=new THREE.Mesh(bx(w,h,d),ss);q.position.set(x,yy,zz);q.receiveShadow=true;grp.add(q)}
    const rim=new THREE.Shape([[-sw/2-.01,-hd/2-.01],[sw/2+.01,-hd/2-.01],[sw/2+.01,hd/2+.01],[-sw/2-.01,hd/2+.01]].map(q=>new THREE.Vector2(...q)));rim.holes.push(new THREE.Path([[-bw/2,-bd/2],[bw/2,-bd/2],[bw/2,bd/2],[-bw/2,bd/2]].map(q=>new THREE.Vector2(...q))));const rg=new THREE.Mesh(new THREE.ExtrudeGeometry(rim,{depth:.004,bevelEnabled:false}),ss);rg.rotation.x=PI/2;rg.position.y=tt+.004;grp.add(rg);
    const dr=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.003,24),m.chrome);dr.position.set(0,-bh+.004,0);grp.add(dr)}
   const geo=new THREE.ExtrudeGeometry(sh,{depth:tt,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2});geo.rotateX(PI/2);geo.translate(0,tt,0);
   // uv в метрах для текстуры
   const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/1.6,pos.getZ(i)/1.6);
   const mesh=new THREE.Mesh(geo,m.top);const bas=new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0],0,u[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(n[0],0,n[1]));bas.setPosition(st[0]*M+u[0]*a*M,y,st[1]*M+u[1]*a*M);mesh.applyMatrix4(bas);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.part='top';this.W.add(mesh);
   // фартук до навесных
   const La=(b-g.a)*M,am=m.ap===m.top?m.top.clone():m.ap.clone();if(am.map){am.map=am.map.clone();am.map.needsUpdate=true;am.map.userData.own=1}const ap=new THREE.Mesh(new THREE.PlaneGeometry(La,std.ap*M),am);const mid=st[0]*M+u[0]*(g.a+b)/2*M,midz=st[1]*M+u[1]*(g.a+b)/2*M;ap.position.set(mid+n[0]*.003,(std.top+std.ap/2)*M,midz+n[1]*.003);ap.rotation.y=-g.wall*PI/2;ap.receiveShadow=true;ap.userData.part='ap';if(am.map){const q=v.ap==='tile'?APT[v.apt||'subway']:[0,160,160],rx=La/(q[1]/100),ry=std.ap*M/(q[2]/100);am.map.repeat.set(...(am.map.rotation?[ry,rx]:[rx,ry]))}this.W.add(ap);this.walls[g.wall].ms.push(ap)}
  // островные нижние без стены: своя столешница
  for(const f of isles(r,v,std).flatMap(q=>q.full?[q]:q.items.map(o=>foot(o,std)))){const w=(f.x1-f.x0+4)*M,d=(f.y1-f.y0+4)*M;add(rbox(w,tt,d,.003),m.top,(f.x0+f.x1)/2*M,y+tt/2,(f.y0+f.y1)/2*M).userData.part='top'}}
 // ---------- свет
 lights(){const r=this.r,v=this.v,eve=this.mode==='eve',W=this.W,H=r.h*M,c=[r.w/2*M,r.l/2*M],std=this.std;
  this.S.environmentIntensity=eve?.14:.55;
  const hemi=new THREE.HemisphereLight(0xfff8ee,eve?0xb8a690:0xf0e6d8,eve?.25:.7);W.add(hemi);
  const win=r.ops.find(o=>o.type!=='door');let dir;
  if(win&&!eve){const st=wallStart(r,win.wall),u=U[win.wall],n=N[win.wall],s=win.off+win.w/2,p=[st[0]+u[0]*s,st[1]+u[1]*s];dir=[p[0]*M-n[0]*3.2+u[0]*.9,(win.sill+win.h)*M+2.2,p[1]*M-n[1]*3.2+u[1]*.9]}
  else dir=[c[0]+1.5,H+3,c[1]+2.5];
  const sun=new THREE.DirectionalLight(eve?0x8aa0c8:0xfff3e2,eve?.12:win?2.6:1.3);sun.position.set(...dir);sun.target.position.set(c[0],0,c[1]);sun.castShadow=!eve;const sc=sun.shadow.camera,R=Math.max(r.w,r.l)*M*.75+.6;sc.left=-R;sc.right=R;sc.top=R;sc.bottom=-R;sc.near=.1;sc.far=14;sun.shadow.mapSize.set(this.lite?1024:2048,this.lite?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;sun.shadow.radius=3;W.add(sun,sun.target);
  // заполняющий свет с потолка, без теней
  const fill=new THREE.PointLight(0xfff1e0,eve?0:.5,0,2);fill.position.set(c[0],H*.6,c[1]);W.add(fill);
  if(eve){// споты на потолке
   let nx=Math.max(1,Math.round(r.w/150)),ny=Math.max(1,Math.round(r.l/150));if(this.lite){nx=Math.min(nx,2);ny=Math.min(ny,2)}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=(i+.5)/nx*r.w*M,z=(j+.5)/ny*r.l*M,sp=new THREE.SpotLight(0xffe6c8,7/(nx*ny)**.3,0,PI*.38,.8,2);sp.position.set(x,H-.02,z);sp.target.position.set(x,0,z);W.add(sp,sp.target);const d=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.004,20),new THREE.MeshBasicMaterial({color:0xfff4e0}));d.position.set(x,H-.002,z);W.add(d)}}
  else for(let i=0;i<2;i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.004,20),new THREE.MeshStandardMaterial({color:0xf2f2f0,roughness:.4}));d.position.set(c[0]+(i?.6:-.6),H-.002,c[1]);W.add(d)}
  // подсветка под навесными
  if(v.led){const ups=v.items.filter(o=>isUp(o)&&!isAn(o)&&o.t!=='hd'&&!K[o.t].corner),spans=[];for(const o of ups){const z=size(o,std),f=foot(o,std),n=N[o.r],cx=(f.x0+f.x1)/2*M,cz=(f.y0+f.y1)/2*M,el=z.el*M,len=o.w*M-.04,fz=z.d*M/2-.03;
    const strip=new THREE.Mesh(bx(len,.006,.012),this.m.led);strip.position.set(cx+n[0]*fz,el-.004,cz+n[1]*fz);strip.rotation.y=-o.r*PI/2;W.add(strip);
    // соседние навесные у одной стены — одна полоса света
    const st=wallStart(r,o.r),u=U[o.r],a0=((f.x0+f.x1)/2-st[0])*u[0]+((f.y0+f.y1)/2-st[1])*u[1]-o.w/2,a1=a0+o.w,sp=spans.find(q=>q.w===o.r&&Math.abs(q.el-el)<.01&&a0<=q.b+2&&a1>=q.a-2);if(sp){sp.a=Math.min(sp.a,a0);sp.b=Math.max(sp.b,a1)}else spans.push({w:o.r,a:a0,b:a1,el,d:z.d})}
   if(eve)for(const q of spans){const st=wallStart(r,q.w),u=U[q.w],n=N[q.w],m=(q.a+q.b)/2,len=(q.b-q.a)*M-.04,x=st[0]*M+u[0]*m*M,z=st[1]*M+u[1]*m*M;
    // мягкое пятно света на фартуке: дёшево и для телефона
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(len,.42),new THREE.MeshBasicMaterial({map:glowTex(),color:0xffcf98,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));gl.position.set(x+n[0]*.008,q.el-.21,z+n[1]*.008);gl.rotation.y=-q.w*PI/2;gl.renderOrder=2;W.add(gl);this.walls[q.w]?.vis.push(gl);
    const fz=q.d*M*.55,px=x+n[0]*fz,pz=z+n[1]*fz;if(this.lite){const pl=new THREE.PointLight(0xffe2bd,1.1*Math.min(2.5,len),Math.max(.9,len*.7),2);pl.position.set(px,q.el-.05,pz);W.add(pl)}
    else{const ra=new THREE.RectAreaLight(0xfff0dc,6,len,.05);ra.position.set(px,q.el-.01,pz);ra.lookAt(px,0,pz);W.add(ra)}}}
  if(eve){const tone=new THREE.PointLight(0xffe2c0,.35,0,2);tone.position.set(c[0],1.2,c[1]);W.add(tone)}}
 highlight(){for(const o of this.W.children.filter(o=>o.userData.selbox))o.removeFromParent();const ids=[].concat(this.selId||[]);for(const id of ids){let g=null;this.W.traverse(o=>{if(o.userData.id===id&&!g)g=o});if(g)this.box(g)}}
 // деталь с бирки: её шкаф яркий, остальные бледные, сама деталь зелёная и видна сквозь дверцы
 mark(it,b){const g=this.W.children.find(o=>o.isGroup&&o.userData.id===it.id);if(!g)return;const G=op=>new THREE.MeshStandardMaterial({color:0x9c948a,transparent:true,opacity:op,depthWrite:false}),near=G(.42),far=G(.1),wl=backWall(it,this.r,this.std);
  // соседи по стене видны, всё остальное почти прозрачное, чтобы не закрывало деталь
  this.W.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&!p.userData.id)p=p.parent;if(p?p.userData.id!==it.id:o.userData.part==='top'||o.userData.part==='ap'){const q=p&&this.v.items.find(x=>x.id===p.userData.id);o.material=q&&backWall(q,this.r,this.std)===wl?near:far;o.castShadow=false}});
  const z=size(it,this.std),q=b||{x:0,y:z.el+z.h/2,z:0,w:it.w,h:z.h,d:K[it.t].corner?it.w:z.d},geo=new THREE.BoxGeometry(Math.max(1.6,q.w)*M,Math.max(1.6,q.h)*M,Math.max(1.6,q.d)*M),m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x19b35a,transparent:true,opacity:b?.6:.22,depthTest:false,depthWrite:false})),l=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0x0c7a3a,depthTest:false,transparent:true}));
  for(const o of[m,l]){o.position.set(q.x*M,q.y*M,q.z*M);o.renderOrder=o===m?8:9;o.userData.selbox=1;g.add(o)}
  const n=N[it.r],u=U[it.r],c=[it.x*M,it.y*M],R=2.9+it.w*M*.5;this.cam.position.set(c[0]+n[0]*R+u[0]*R*.42,(z.el+z.h*.6)*M+.75,c[1]+n[1]*R+u[1]*R*.42);this.C.target.set(c[0],(z.el+z.h/2)*M,c[1]);this.C.update();this.R.shadowMap.needsUpdate=true;this.draw()}
 box(g){const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
  const l=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x+.02,s.y+.02,s.z+.02)),new THREE.LineBasicMaterial({color:0xeda041,depthTest:false,transparent:true,opacity:.95}));l.position.copy(c);l.renderOrder=9;l.userData.selbox=1;this.W.add(l)}
 select(id){this.selId=id;this.highlight();this.draw()}
}
