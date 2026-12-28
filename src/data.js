// Каталог модулей, материалы, цены (демо), расчёт сметы, проверка планировки и автосборка кухни.
import {clashes,strong} from './doors.js';
export const uid=()=>Math.random().toString(36).slice(2,10);
export const R1=v=>Math.round(v*10)/10;
// стены: 0 верх, 1 право, 2 низ, 3 лево (по часовой). u — слева направо для того, кто смотрит на стену, n — внутрь комнаты
export const U=[[1,0],[0,1],[-1,0],[0,-1]],N=[[0,1],[-1,0],[0,-1],[1,0]];
export const wallLen=(r,i)=>i%2?r.l:r.w;
export const wallStart=(r,i)=>[[0,0],[r.w,0],[r.w,r.l],[0,r.l]][i];
export const WALLN=['Стена 1','Стена 2','Стена 3','Стена 4'];
// ---------- каталог
// lv: low нижний, up навесной, tall пенал, free отдельный, wr шкаф. ws: стандартные ширины
const k=(t,o)=>({t,...o});
export const K=Object.fromEntries([
 k('bd',{n:'Шкаф с дверцами',lv:'low',ws:[30,40,45,50,60,80],w:60,fr:'doors',s:'Полка внутри, 1 или 2 дверцы'}),
 k('bdr',{n:'Шкаф с ящиками',lv:'low',ws:[40,45,50,60,80,90],w:60,fr:'drawers',s:'3 ящика, можно поставить варочную сверху'}),
 k('bsk',{n:'Под мойку',lv:'low',ws:[50,60,80],w:80,fr:'doors',tech:'sink',s:'Мойка и смеситель сверху'}),
 k('bov',{n:'Под духовку',lv:'low',ws:[60],w:60,fr:'oven',tech:'oven',s:'Духовка, сверху варочная панель'}),
 k('bdw',{n:'Посудомойка',lv:'low',ws:[45,60],w:60,fr:'panel',tech:'dw',s:'Встроенная, закрыта фасадом'}),
 k('bcr',{n:'Угловой нижний',lv:'low',ws:[90,100,105],w:90,fr:'corner',corner:1,s:'Ставится в угол, двойная дверца'}),
 k('bbt',{n:'Бутылочница',lv:'low',ws:[15,20,30],w:20,fr:'cargo',s:'Выдвижная, для бутылок и специй'}),
 k('btb',{n:'Выдвижной стол',lv:'low',ws:[60,80,90],w:80,fr:'table',s:'Из ящика выезжает стол на двоих, ниже два ящика'}),
 k('btv',{n:'Тумба с ТВ-лифтом',lv:'low',ws:[100,120,150],w:120,fr:'doors',s:'Телевизор выезжает из столешницы'}),
 k('bfl',{n:'Добор нижний',lv:'low',ws:[3,5,10,15],w:5,fr:'filler',s:'Закрывает зазор у стены'}),
 k('ud',{n:'Навесной с дверцами',lv:'up',ws:[30,40,45,50,60,80],w:60,fr:'doors',s:'Полки внутри, высота 72 или 92'}),
 k('ug',{n:'Витрина со стеклом',lv:'up',ws:[40,50,60,80],w:60,fr:'doors',glass:1,s:'Стеклянные дверцы, подсветка'}),
 k('ul',{n:'С подъёмником',lv:'up',ws:[60,80,90],w:80,fr:'lift',s:'Фасад поднимается вверх'}),
 k('uh',{n:'Вытяжка со шкафом',lv:'up',ws:[60,90],w:60,fr:'hood',tech:'hood',s:'Встроенная вытяжка над плитой'}),
 k('uc',{n:'Угловой навесной',lv:'up',ws:[60,65],w:60,fr:'corner',corner:1,s:'Ставится в угол'}),
 k('utm',{n:'Навесной с жалюзи',lv:'up',ws:[45,60,90],w:60,fr:'tamb',s:'Рулонная штора вместо дверей, техника под рукой'}),
 k('us',{n:'Открытые полки',lv:'up',ws:[20,30,40,60,80],w:40,fr:'open',s:'Без фасадов'}),
 k('ufl',{n:'Добор навесной',lv:'up',ws:[3,5,10,15],w:5,fr:'filler',s:'Закрывает зазор'}),
 k('an',{n:'Антресоль',lv:'up',ws:[30,40,45,50,60,80,90],w:60,fr:'doors',an:1,s:'Верхний ряд до потолка'}),
 k('anc',{n:'Антресоль угловая',lv:'up',ws:[60,65],w:60,fr:'corner',corner:1,an:1,s:'Над угловым навесным'}),
 k('tp',{n:'Пенал с дверцами',lv:'tall',ws:[40,45,50,60],w:60,fr:'tall',s:'Высокий шкаф до верха навесных'}),
 k('tov',{n:'Пенал под духовку и СВЧ',lv:'tall',ws:[60],w:60,fr:'tov',tech:'tov',s:'Техника на уровне глаз'}),
 k('tcg',{n:'Выкатная колонна',lv:'tall',ws:[30,40,45,60],w:45,fr:'column',s:'Высокий фасад выезжает вместе с корзинами'}),
 k('tpk',{n:'Кофе-станция, двери прячутся',lv:'tall',ws:[90,100,110],w:100,fr:'pocket',s:'Двери открываются и уходят внутрь шкафа'}),
 k('tfr',{n:'Пенал под холодильник',lv:'tall',ws:[60],w:60,fr:'tfr',tech:'fridge',s:'Встроенный холодильник за фасадами'}),
 k('fr',{n:'Холодильник',lv:'free',ws:[60,70,90],w:60,fr:'fridge',tech:'fridge',d:65,h:200,s:'Отдельностоящий'}),
 k('hd',{n:'Вытяжка купольная',lv:'up',ws:[60,90],w:60,fr:'dome',tech:'hood',d:50,s:'Над плитой, без шкафа'}),
 k('wc',{n:'Шкаф-купе',lv:'wr',ws:[120,150,180,200,240,270,300],w:200,fr:'slide',d:60,s:'Раздвижные двери, зеркало или ЛДСП'}),
 k('wh',{n:'Шкаф распашной',lv:'wr',ws:[80,100,120,150,160,200],w:150,fr:'hinge',d:55,dn:3,s:'Двери на петлях, фасады как у кухни'}),
 k('wb',{n:'Встроенный в нишу',lv:'wr',ws:[100,120,150,180,200,240,300],w:180,fr:'slide',d:60,dn:2,s:'От стены до стены и до потолка, без боковин'}),
 k('wcr',{n:'Угловой шкаф',lv:'wr',ws:[90,100,110,120],w:100,fr:'corner',corner:1,d:56,s:'Г-образный, в угол комнаты, штанга внутри'}),
 k('ww',{n:'Гардеробная система',lv:'wr',ws:[150,200,240,300,360],w:240,fr:'walk',d:50,dn:0,s:'Открытые стеллажи: штанги, полки, ящики'}),
 k('wp',{n:'Шкаф-пенал',lv:'wr',ws:[40,45,50,60],w:50,fr:'hinge',d:55,dn:1,h:220,s:'Узкий, одна дверь, полки'}),
 k('wn',{n:'Шкаф в прихожую',lv:'wr',ws:[150,180,200,240],w:180,fr:'hall',d:45,dn:2,s:'Шкаф с дверями и открытая ниша: крючки, банкетка, обувь'}),
 k('wk',{n:'Детский шкаф',lv:'wr',ws:[80,100,120,150],w:100,fr:'hinge',d:50,dn:2,h:190,kid:1,s:'Ниже обычного, двухцветные двери, ящики снизу'}),
 k('ubr',{n:'Полка настенная',lv:'up',ws:[60,80,100,120,150],w:80,fr:'board',d:25,h:1.6,s:'Одна полка без шкафа, скрытое крепление'}),
 k('btp',{n:'Столешница отдельно',lv:'up',ws:[60,80,100,120,150,200],w:120,fr:'board',d:60,s:'Без шкафов: над стиральной машиной, барная, рабочий стол'}),
 k('pnl',{n:'Боковая панель',lv:'free',ws:[1.6,3.2],w:1.6,fr:'side',d:56,s:'Закрывает бок шкафа, делит ряд, держит столешницу'}),
 k('tfl',{n:'Добор высокий',lv:'tall',ws:[3,5,10,15],w:5,fr:'filler',s:'Закрывает щель у пенала или шкафа'}),
 k('col',{n:'Короб или колонна',lv:'obs',ws:[],w:30,d:30,s:'Выступ стены, вентканал'}),
 k('pipe',{n:'Стояк, газовая труба',lv:'obs',ws:[],w:11,d:11,s:'Мешает модулям, учитывается в проверке'})
].map(o=>[o.t,o]));
export const CAT=[['Нижние шкафы',['bd','bdr','bsk','bov','bdw','bcr','bbt','bfl']],['Навесные шкафы',['ud','ug','ul','uh','uc','us','ufl','hd']],['Механизмы',['tcg','tpk','btb','btv','utm']],['Пеналы и холодильник',['tp','tov','tfr','fr']],['Шкафы',['wc','wh','wb','wcr','ww','wp','wn','wk']],['Панели и полки',['ubr','btp','pnl','tfl']]];
export const dN=o=>o.doors??K[o.t].dn??2,isSlide=o=>K[o.t].fr==='slide';
export const isLow=o=>K[o.t].lv==='low',isUp=o=>K[o.t].lv==='up',isTall=o=>K[o.t].lv==='tall'||o.t==='fr',isWr=o=>K[o.t].lv==='wr';
// отдельная плита без корпуса: настенная полка, столешница
export const isBoard=o=>K[o.t].fr==='board';
// антресоль: свой тип или добор над добором (of — над каким шкафом стоит)
export const isAn=o=>!!(K[o.t].an||o.of);
// стандартные высоты: столешница, фартук, высота навесных
export const STD={top:86,ap:55,uh:72,tt:4};
export const plinth=s=>Math.max(6,s.top-s.tt-72);
// габарит предмета: ширина вдоль фасада, глубина, высота, низ от пола
export function size(o,s=STD){const k=K[o.t];let d=o.d??k.d??(k.lv==='up'?32:k.lv==='tall'?58:56),h,el=0;
 if(k.lv==='low'){h=s.top-s.tt}else if(o.t==='btp'){h=s.tt;el=o.el??s.top-s.tt}else if(o.t==='ubr'){h=k.h;el=o.el??s.top+s.ap}else if(k.lv==='up'){h=o.h??(o.t==='hd'?80:k.an?36:s.uh);el=o.el??(o.t==='hd'?s.top+64:s.top+s.ap+(k.an?s.uh:0))}
 else if(k.lv==='tall')h=o.h??(s.top+s.ap+s.uh);else if(o.t==='fr')h=o.h??200;else if(k.lv==='wr')h=o.h??k.h??240;else if(o.t==='pnl')h=o.h??s.top-s.tt;else h=o.h??270;
 if(k.corner)d=k.lv==='up'?32:56;return{w:o.w,d,h,el}}
// прямоугольники предмета на плане (угловые — Г-образные)
export function rects(o,s=STD){const z=size(o,s),k=K[o.t];if(k.corner){const W=o.w,D=z.d,n=N[o.r],u=U[o.r],c=o.cs||1;
  // квадрат W×W; спина у стены r, вторая стена справа (c=1) или слева (c=-1)
  const bx=o.x-n[0]*W/2,by=o.y-n[1]*W/2,ex=bx+u[0]*c*W/2,ey=by+u[1]*c*W/2;// точка угла комнаты
  const A=fromPts([[ex,ey],[ex-u[0]*c*W+n[0]*D,ey-u[1]*c*W+n[1]*D]]),B=fromPts([[ex,ey],[ex-u[0]*c*D+n[0]*W,ey-u[1]*c*D+n[1]*W]]);return[A,B]}
 return[foot(o,s)]}
const fromPts=([a,b])=>({x0:Math.min(a[0],b[0]),y0:Math.min(a[1],b[1]),x1:Math.max(a[0],b[0]),y1:Math.max(a[1],b[1])});
export function foot(o,s=STD){const z=size(o,s),k=K[o.t],W=k.corner?o.w:z.w,D=k.corner?o.w:z.d,sw=o.r%2;const a=sw?D:W,b=sw?W:D;return{x0:o.x-a/2,y0:o.y-b/2,x1:o.x+a/2,y1:o.y+b/2}}
export const hitR=(a,b,e=.5)=>a.x0<b.x1-e&&b.x0<a.x1-e&&a.y0<b.y1-e&&b.y0<a.y1-e;
// положение вдоль стены r: s0..s1 (слева направо для смотрящего на стену)
export function along(o,r,s=STD){const f=foot(o,s),st=wallStart(r,o.r),u=U[o.r],a=(f.x0-st[0])*u[0]+(f.y0-st[1])*u[1],b=(f.x1-st[0])*u[0]+(f.y1-st[1])*u[1];return[Math.min(a,b),Math.max(a,b)]}
// какая стена у спины предмета (или null, если стоит отдельно)
export function backWall(o,r,s=STD){const f=foot(o,s),d=[f.y0,r.w-f.x1,r.l-f.y1,f.x0][o.r];return d<2?o.r:null}
// ---------- материалы
export const FAC={ldsp:'ЛДСП',film:'МДФ плёнка',emat:'Эмаль матовая',egl:'Эмаль глянец',agt:'Пластик AGT',ven:'Шпон',stn:'Тонкий камень',met:'Металл'};
export const FCOL=[['Белый','#f2f1ec'],['Молочный','#ebe3d3'],['Бежевый','#d6c4a8'],['Светло-серый','#c8c8c3'],['Кашемир','#a89c8c'],['Шалфей','#9ba693'],['Оливка','#6c6d4d'],['Синий','#2f3d55'],['Терракота','#a8604a'],['Графит','#3a3c3f'],['Чёрный','#1c1d1f'],['Изумруд','#1f4a3f'],['Бордо','#5a1f2a'],['Бронза','#93755a'],['Сталь','#8f9396'],['Дуб светлый','#d4b48a','wood'],['Дуб','#b48655','wood'],['Орех','#6b4630','wood']];
export const TOPM={ldsp:'ЛДСП 38 мм',acr:'Искусственный камень',qz:'Кварц'};
export const TCOL=[['Белый мрамор','#efede9','marble'],['Бетон','#a19d97','concrete'],['Дуб','#b98a5c','wood'],['Песок','#d8ccb6','solid'],['Антрацит','#323335','concrete'],['Чёрный мрамор','#1c1c1e','dmarble']];
export const APM={tile:'Плитка',panel:'Стеновая панель',glass:'Стекло',stone:'Как столешница',none:'Без фартука'};
// рисунок стеновой панели; цвет выбирается у гладкой, дерева и бетона
export const APP={solid:'Гладкая',marble:'Мрамор',dmarble:'Чёрный мрамор',wood:'Дерево',concrete:'Бетон'};
export const APW=[['Дуб','#b98a5c'],['Светлый дуб','#d6c4a8'],['Белёный дуб','#e6ddce'],['Орех','#7a5236'],['Венге','#46352b']];
// раскладка плитки фартука: [название, ширина и высота куска текстуры в см]
export const APT={subway:['Кабанчик',30,15],subv:['Кабанчик стоя',15,30],herr:['Ёлочка',15,30],hex:['Шестигранник',25.98,15],sq:['Квадрат 10×10',30,30],mos:['Мозаика',15,15],zel:['Зеллиж',30,30],big:['Мрамор 60×120',60,120],brick:['Кирпич',50,14],kit:['Палочки',15,30]};
export const GROUT=[['Светлая затирка','#ece9e3'],['Серая затирка','#9a9893'],['Тёмная затирка','#2f3033'],['Бежевая затирка','#d3c3a8']];
export const FLOOR={parq:['Паркетная доска',130,130],herrw:['Паркет ёлочкой',24,60],lam:['Ламинат серый',130,130],tile:['Керамогранит 60×60',120,120],marb:['Мрамор 60×120',120,120],chk:['Шахматка',60,60],hexf:['Шестигранник',51.96,30]};
export const WALLC=[['Белый','#f1eee8'],['Тёплый серый','#dcd6cc'],['Бежевый','#e6dccb'],['Шалфей','#cfd6c8'],['Голубой','#d3dde3'],['Графит','#6f7275']];
export const ACOL=[['Белый','#f1efea'],['Молочный','#ebe4d6'],['Бежевый','#ddd0bb'],['Серый','#9fa3a6'],['Шалфей','#a9b4a2'],['Изумруд','#3f6b5a'],['Синий','#3a5878'],['Терракота','#b8735c'],['Тёмный','#2e3134'],['Чёрный','#17181a'],['Песочный','#c9b08a'],['Голубой','#a9c3cf'],['Пудровый','#dcb9ad'],['Горчичный','#c89b3c'],['Оливковый','#7d8158'],['Бордовый','#6e2f35']];
export const HND={rail:'Рейлинг',knob:'Кнопка',gola:'Без ручек (Gola)',push:'Нажатием (push)'};
export const FPR={flat:'Гладкие',shaker:'Рамка',classic:'Классика',slat:'Реечные',flute:'Волна',arch:'Арка',dia:'Ромбы 3D',gold:'Филёнка с золотом'};
// сложная форма режется на станке и стоит дороже
export const FPX={flute:1,arch:1,dia:1,gold:1};
export const HCOL={chrome:'Хром',black:'Чёрные',brass:'Латунь'};
// стили кухни: готовые сочетания фасадов, столешницы, фартука и ручек
export const STYLES=[
 {id:'modern',n:'Модерн',s:'Гладкие матовые фасады, без ручек, кварц',set:{fac:'emat',fcol:'#f2f1ec',fcol2:'#b48655',fp:'flat',top:'qz',tcol:'#efede9',ap:'stone',acol:'#f1efea',hd:'gola',hc:'chrome',body:'#f3f2ee',apt:'big',gr:'#ece9e3',flr:'tile',wcol:'#f1eee8'}},
 {id:'minimal',n:'Хай-тек',s:'Глянец графит, push, тёмный мрамор, стекло',set:{fac:'egl',fcol:'#3a3c3f',fcol2:'',fp:'flat',top:'qz',tcol:'#1c1c1e',ap:'glass',acol:'#2e3134',hd:'push',hc:'chrome',body:'#4a4b4d',apt:'big',gr:'#2f3033',flr:'marb',wcol:'#dcd6cc'}},
 {id:'scandi',n:'Скандинавский',s:'Белые фасады и светлый дуб, кнопки',set:{fac:'film',fcol:'#f2f1ec',fcol2:'',fp:'flat',top:'ldsp',tcol:'#b98a5c',ap:'tile',acol:'#f1efea',hd:'knob',hc:'black',body:'#f3f2ee',apt:'hex',gr:'#ece9e3',flr:'parq',wcol:'#f1eee8'}},
 {id:'loft',n:'Лофт',s:'Графит и дуб, бетон, плитка, чёрные скобы',set:{fac:'film',fcol:'#3a3c3f',fcol2:'#b48655',fp:'flat',top:'acr',tcol:'#a19d97',ap:'tile',acol:'#b8735c',hd:'rail',hc:'black',body:'#4a4b4d',apt:'subway',gr:'#2f3033',flr:'herrw',wcol:'#6f7275'}},
 {id:'neo',n:'Неоклассика',s:'Шейкер в шалфее, латунь, белый мрамор',set:{fac:'emat',fcol:'#9ba693',fcol2:'',fp:'shaker',top:'acr',tcol:'#efede9',ap:'tile',acol:'#f1efea',hd:'rail',hc:'brass',body:'#f3f2ee',apt:'herr',gr:'#ece9e3',flr:'herrw',wcol:'#e6dccb'}},
 {id:'classic',n:'Классика',s:'Филёнка, молочный цвет, латунные кнопки',set:{fac:'emat',fcol:'#ebe3d3',fcol2:'',fp:'classic',top:'acr',tcol:'#efede9',ap:'tile',acol:'#ddd0bb',hd:'knob',hc:'brass',body:'#f3f2ee',apt:'subway',gr:'#ece9e3',flr:'chk',wcol:'#e6dccb'}},
 {id:'japandi',n:'Джапанди',s:'Реечные фасады в дубе, бежевый, без ручек',set:{fac:'ven',fcol:'#b48655',fcol2:'#d6c4a8',fp:'slat',top:'acr',tcol:'#d8ccb6',ap:'stone',acol:'#ddd0bb',hd:'push',hc:'black',body:'#c9a77c',apt:'subv',gr:'#9a9893',flr:'lam',wcol:'#dcd6cc'}},
 {id:'provence',n:'Прованс',s:'Рамочные фасады в оливке, дерево, плитка',set:{fac:'emat',fcol:'#6c6d4d',fcol2:'#ebe3d3',fp:'shaker',top:'ldsp',tcol:'#b98a5c',ap:'tile',acol:'#ddd0bb',hd:'knob',hc:'brass',body:'#f3f2ee',apt:'zel',gr:'#ece9e3',flr:'hexf',wcol:'#f1eee8'}},
 {id:'deco',n:'Ар-деко',s:'Изумрудная волна, латунь, чёрный мрамор',set:{fac:'emat',fcol:'#1f4a3f',fcol2:'',fp:'flute',top:'qz',tcol:'#1c1c1e',ap:'stone',acol:'#3f6b5a',hd:'rail',hc:'brass',body:'#4a4b4d',apt:'big',gr:'#2f3033',flr:'chk',wcol:'#e6dccb'}},
 {id:'palace',n:'Дворцовый',s:'Филёнка с золотом, молочный цвет, мрамор',set:{fac:'emat',fcol:'#ebe3d3',fcol2:'',fp:'gold',top:'qz',tcol:'#efede9',ap:'stone',acol:'#ebe4d6',hd:'knob',hc:'brass',body:'#f3f2ee',apt:'big',gr:'#ece9e3',flr:'marb',wcol:'#e6dccb'}},
 {id:'mono',n:'Монолит',s:'Фасады из тонкого камня, без ручек',set:{fac:'stn',fcol:'#c8c8c3',fcol2:'#3a3c3f',fp:'flat',top:'qz',tcol:'#efede9',ap:'stone',acol:'#9fa3a6',hd:'push',hc:'black',body:'#4a4b4d',apt:'big',gr:'#9a9893',flr:'tile',wcol:'#dcd6cc'}},
 {id:'steam',n:'Металл и бронза',s:'Бронзовый металл, ромбы, бетон',set:{fac:'met',fcol:'#93755a',fcol2:'#3a3c3f',fp:'dia',top:'acr',tcol:'#323335',ap:'panel',pt:'concrete',acol:'#9fa3a6',hd:'rail',hc:'black',body:'#4a4b4d',apt:'subway',gr:'#2f3033',flr:'herrw',wcol:'#6f7275'}},
 {id:'medit',n:'Средиземноморье',s:'Арки, терракота, зеллиж ручной работы',set:{fac:'emat',fcol:'#a8604a',fcol2:'#ebe3d3',fp:'arch',top:'acr',tcol:'#d8ccb6',ap:'tile',acol:'#f1efea',hd:'knob',hc:'brass',body:'#f3f2ee',apt:'zel',gr:'#ece9e3',flr:'hexf',wcol:'#f1eee8'}}];
// ---------- механизмы: что можно выбрать у модуля
export const MECH={bcr:{'':'Полка',car:'Карусель',cdr:'Угловые ящики'},ul:{'':'Наклонный',hf:'Складной',hl:'Вертикальный'}};
export const MECHN={tcg:'выкатная колонна',tpk:'двери прячутся в шкаф',btb:'выдвижной стол',btv:'ТВ-лифт',utm:'жалюзи',car:'карусель',cdr:'угловые ящики',hf:'складной подъёмник',hl:'вертикальный подъёмник',sv:'электропривод'};
// электропривод ставят на ящики и подъёмники: открывается от касания
export const canServo=o=>['drawers','lift','column','table'].includes(K[o.t].fr)||o.t==='bcr'&&o.m==='cdr';
const ownM=o=>o.cm&&String(o.cm.n||'').trim()?{n:String(o.cm.n).trim().slice(0,60),p:Math.max(0,+o.cm.p||0)}:null;
export const mechs=o=>[MECHN[o.t],MECH[o.t]&&MECHN[o.m],o.sv&&canServo(o)&&MECHN.sv,ownM(o)?.n].filter(Boolean);
export const KIDC=[['Голубой','#9fc3d9'],['Мятный','#a9d3bf'],['Жёлтый','#f0d28a'],['Розовый','#e9b7b5'],['Белый','#f2f1ec']];
export const HW={eco:'Эконом',soft:'С доводчиками',blum:'Blum'};
export const WFILL={ldsp:'ЛДСП',mirror:'Зеркало',glass:'Стекло лакобель'};
export const WSEC={shelf:'Полки',rail:'Штанга',drawers:'Ящики',mix:'Штанга и полки'};
// фартук словами: материал, рисунок и цвет; и цвет для чертежа
export const apHas=v=>v.ap!=='stone'&&v.ap!=='none'&&!(v.ap==='panel'&&(v.pt==='marble'||v.pt==='dmarble'));
export const apName=v=>APM[v.ap]+(v.ap==='tile'?': '+APT[v.apt||'subway'][0].toLowerCase():v.ap==='panel'&&v.pt&&v.pt!=='solid'?': '+APP[v.pt].toLowerCase():'')+(apHas(v)?', '+colorName([...ACOL,...APW],v.acol).toLowerCase():'');
export const apCol=v=>v.ap==='stone'?v.tcol:v.ap==='panel'&&v.pt==='marble'?'#efede9':v.ap==='panel'&&v.pt==='dmarble'?'#1c1c1e':v.acol;
export const colorName=(l,c)=>(l.find(q=>q[1]===c)||['Свой цвет'])[0];
// цвет фасада модуля: свой или общий для верха и низа
export const facCol=(o,v)=>/^#[0-9a-f]{6}$/i.test(o.fc||'')?o.fc:isUp(o)?v.fcol2||v.fcol:v.fcol;
export const isWood=c=>!!FCOL.find(q=>q[1]===c&&q[2]==='wood');
// ---------- цены (демо, ₸)
export const PRICES={
 c_low:['Корпус нижний, ЛДСП 16 мм',30000,'пог. м','Корпуса'],c_up:['Корпус навесной',24000,'пог. м','Корпуса'],c_ant:['Корпус антресоли',15000,'пог. м','Корпуса'],c_tall:['Корпус пенала',62000,'пог. м','Корпуса'],c_brd:['Полка настенная',9000,'пог. м','Корпуса'],c_pnl:['Боковая панель',16000,'м²','Корпуса'],c_shf:['Дополнительная полка',3000,'шт','Корпуса'],
 f_ldsp:['Фасады ЛДСП',15000,'м²','Фасады'],f_film:['Фасады МДФ плёнка',28000,'м²','Фасады'],f_emat:['Фасады эмаль матовая',46000,'м²','Фасады'],f_egl:['Фасады эмаль глянец',54000,'м²','Фасады'],f_agt:['Фасады пластик AGT',36000,'м²','Фасады'],f_ven:['Фасады шпон',68000,'м²','Фасады'],f_stn:['Фасады тонкий камень',140000,'м²','Фасады'],f_met:['Фасады металл',120000,'м²','Фасады'],f_x:['Сложная форма фасада',22000,'м²','Фасады'],f_glass:['Фасады со стеклом',42000,'м²','Фасады'],
 t_ldsp:['Столешница ЛДСП 38 мм',16000,'пог. м','Столешница и фартук'],t_acr:['Столешница искусственный камень',80000,'пог. м','Столешница и фартук'],t_qz:['Столешница кварц',130000,'пог. м','Столешница и фартук'],
 a_panel:['Фартук: стеновая панель',10000,'м²','Столешница и фартук'],a_tile:['Фартук: плитка «кабанчик» с укладкой',15000,'м²','Столешница и фартук'],a_tile_herr:['Фартук: плитка ёлочкой',21000,'м²','Столешница и фартук'],a_tile_hex:['Фартук: шестигранник',19000,'м²','Столешница и фартук'],a_tile_sq:['Фартук: плитка 10×10',14000,'м²','Столешница и фартук'],a_tile_mos:['Фартук: мозаика',26000,'м²','Столешница и фартук'],a_tile_zel:['Фартук: зеллиж ручной работы',34000,'м²','Столешница и фартук'],a_tile_big:['Фартук: керамогранит 60×120',18000,'м²','Столешница и фартук'],a_tile_brick:['Фартук: плитка под кирпич',17000,'м²','Столешница и фартук'],a_tile_kit:['Фартук: плитка-палочки',24000,'м²','Столешница и фартук'],a_glass:['Фартук: стекло',42000,'м²','Столешница и фартук'],a_stone:['Фартук: камень',85000,'м²','Столешница и фартук'],
 plinth:['Цоколь',3500,'пог. м','Фурнитура'],h_eco:['Петля',700,'шт','Фурнитура'],h_soft:['Петля с доводчиком',1500,'шт','Фурнитура'],h_blum:['Петля Blum',3800,'шт','Фурнитура'],
 r_eco:['Направляющие ящика',2500,'компл.','Фурнитура'],r_soft:['Направляющие с доводчиком',7500,'компл.','Фурнитура'],r_blum:['Ящик Blum Tandembox',21000,'компл.','Фурнитура'],
 l_eco:['Подъёмник',7000,'шт','Фурнитура'],l_soft:['Подъёмник с доводчиком',12000,'шт','Фурнитура'],l_blum:['Подъёмник Blum Aventos',34000,'шт','Фурнитура'],
 hn_rail:['Ручка-рейлинг',1400,'шт','Фурнитура'],hn_knob:['Ручка-кнопка',900,'шт','Фурнитура'],hn_gola:['Профиль Gola',7500,'пог. м','Фурнитура'],hn_push:['Толкатель push',2200,'шт','Фурнитура'],
 m_col:['Выкатная колонна',95000,'шт','Механизмы'],m_pocket:['Прячущаяся дверь, механизм',210000,'дверь','Механизмы'],m_table:['Выдвижной стол',120000,'шт','Механизмы'],m_tv:['ТВ-лифт',180000,'шт','Механизмы'],m_tamb:['Жалюзи с направляющими',85000,'шт','Механизмы'],m_car:['Карусель в угол',45000,'шт','Механизмы'],m_cdr:['Угловые ящики, комплект',130000,'шт','Механизмы'],m_hf:['Складной подъёмник',52000,'шт','Механизмы'],m_hl:['Вертикальный подъёмник',66000,'шт','Механизмы'],m_sv:['Электропривод',95000,'фасад','Механизмы'],
 cargo:['Механизм бутылочницы',18000,'шт','Фурнитура'],led:['Подсветка под шкафами',8000,'пог. м','Фурнитура'],
 sink:['Мойка с сифоном',38000,'шт','Мойка и техника'],tap:['Смеситель',22000,'шт','Мойка и техника'],cut:['Вырез под мойку, варочную',6000,'шт','Мойка и техника'],tech:['Встройка техники',5000,'шт','Мойка и техника'],
 asm:['Сборка и монтаж кухни',14000,'пог. м','Работа'],dlv:['Доставка и подъём',15000,'раз','Работа'],
 w_body:['Корпус шкафа',26000,'м² фасада','Шкафы'],w_sys:['Система купе (профиль, ролики)',16000,'дверь','Шкафы'],w_ldsp:['Заполнение двери: ЛДСП',12000,'м²','Шкафы'],w_mirror:['Заполнение двери: зеркало',20000,'м²','Шкафы'],w_glass:['Заполнение двери: лакобель',28000,'м²','Шкафы'],
 w_shelf:['Полка',3000,'шт','Шкафы'],w_rail:['Штанга',3500,'шт','Шкафы'],w_drw:['Ящик с направляющими',11000,'шт','Шкафы'],w_asm:['Сборка шкафа',7000,'м² фасада','Работа']};
// ---------- фасады модуля: из каких створок он состоит (для 2D-фасада, 3D и сметы)
// возвращает [{x,y,w,h,kind:'door'|'drawer'|'lift'|'panel'|'glass'|'oven'|'open',hinge:'L'|'R'|'T'}], координаты в см от левого нижнего угла фасадной зоны
export function fronts(o,s=STD){const k=K[o.t],z=size(o,s),W=o.w,pl=k.lv==='low'||k.lv==='tall'?plinth(s):0,H=k.lv==='low'?72:z.h-pl,out=[],gap=.3;
 const doors=(x,y,w,h,n,glass)=>{n=n||1;const dw=w/n;for(let i=0;i<n;i++)out.push({x:x+i*dw,y,w:dw,h,kind:glass?'glass':'door',hinge:n===1?(o.hs||'L'):i===0?'L':'R'})};
 const drawers=(x,y,w,h,n)=>{const P={1:[1],2:[.5,.5],3:[.22,.39,.39],4:[.2,.2,.3,.3],5:[.2,.2,.2,.2,.2]}[n]||[1];let yy=y+h;for(const p of P){out.push({x,y:yy-h*p,w,h:h*p,kind:'drawer'});yy-=h*p}};
 switch(k.fr){
 case'doors':doors(0,pl,W,H,o.doors??(W>=50?2:1),k.glass||o.glass);break;
 case'drawers':drawers(0,pl,W,H,o.dr||3);break;
 case'oven':out.push({x:0,y:pl+H-60,w:W,h:60,kind:'oven'});out.push({x:0,y:pl,w:W,h:H-60,kind:'drawer'});break;
 case'panel':out.push({x:0,y:pl,w:W,h:H,kind:'panel'});break;
 case'cargo':out.push({x:0,y:pl,w:W,h:H,kind:'drawer'});break;
 case'column':out.push({x:0,y:pl,w:W,h:H,kind:'drawer',col:1});break;
 case'pocket':doors(0,pl,W,H,2);out.forEach(f=>f.pk=1);break;
 case'table':drawers(0,pl,W,H-16,2);out.push({x:0,y:pl+H-16,w:W,h:16,kind:'drawer',tb:1});break;
 case'tamb':out.push({x:0,y:0,w:W,h:H,kind:'tamb'});break;
 case'lift':if(o.m==='hl')out.push({x:0,y:0,w:W,h:H,kind:'lift',hinge:'T',m:'hl'});else if(o.m==='hf'){out.push({x:0,y:H/2,w:W,h:H/2,kind:'lift',hinge:'T',m:'hf'});out.push({x:0,y:0,w:W,h:H/2,kind:'lift',hinge:'T',m:'hf',low:1})}else if(H>80){out.push({x:0,y:H/2,w:W,h:H/2,kind:'lift',hinge:'T'});out.push({x:0,y:0,w:W,h:H/2,kind:'lift',hinge:'T'})}else out.push({x:0,y:0,w:W,h:H,kind:'lift',hinge:'T'});break;
 case'hood':out.push({x:0,y:0,w:W,h:H,kind:'door',hinge:o.hs||'L'});break;
 case'corner':{const D=k.lv==='up'?32:z.d,f=W-D;if(o.t==='bcr'&&o.m==='cdr'){for(let i=0;i<3;i++)for(const second of[0,1])out.push({x:o.cs===-1?D:0,y:pl+H*i/3,w:f,h:H/3,kind:'drawer',corner:1,...(second?{second}:{})});break}out.push({x:o.cs===-1?D:0,y:pl,w:f,h:H,kind:'door',hinge:o.cs===-1?'R':'L',corner:1});out.push({x:o.cs===-1?D:0,y:pl,w:f,h:H,kind:'door',hinge:o.cs===-1?'L':'R',corner:1,second:1});if(o.t==='bcr'&&o.m==='car')out.forEach(f=>f.rot=1);break}
 case'tall':{const t=Math.round((H-72)*10)/10;doors(0,pl+72,W,t,W>=50?2:1);doors(0,pl,W,72,W>=50?2:1);break}
 case'tov':{out.push({x:0,y:pl+H-72,w:W,h:72-38-2,kind:'door',hinge:'T'});out.push({x:0,y:pl+H-110,w:W,h:38,kind:'oven',mw:1});out.push({x:0,y:pl+H-170,w:W,h:60,kind:'oven'});drawers(0,pl,W,H-170,2);break}
 case'tfr':{const a=Math.round(H*.36);doors(0,pl+H-a,W,a,1);doors(0,pl,W,H-a,1);break}
 case'slide':{const n=dN(o),dw=W/n;for(let i=0;i<n;i++)out.push({x:i*dw,y:0,w:dw,h:z.h,kind:'slide',fill:(o.fill||[])[i]||'mirror',idx:i});break}
 case'hinge':{const n=dN(o),dw=W/n,y=k.kid?Math.min(70,z.h*.32):6;for(let i=0;i<n;i++)out.push({x:i*dw,y,w:dw,h:z.h-y,kind:'door',hinge:n===1?(o.hs||'L'):i%2?'R':'L',idx:i});if(k.kid)drawers(0,6,W,y-6,2);break}
 case'hall':{const n=dN(o),dw=W/(n+1);for(let i=0;i<n;i++)out.push({x:i*dw,y:6,w:dw,h:z.h-6,kind:'door',hinge:i%2?'R':'L',idx:i});break}
 case'walk':case'open':case'filler':case'fridge':case'dome':break}
 return out}
// секции шкафа
export function wsecs(o){const k=K[o.t],d=dN(o);
 if(o.t==='wn'){const b=(o.sec||[]).filter(q=>q.f!=='hall'),l=Array.from({length:d},(_,i)=>b[i]||{f:['rail','shelf'][i%2]});return[...l,{f:'hall'}]}
 if(o.sec?.length)return o.sec;
 if(o.t==='wp')return[{f:'shelf'}];if(o.t==='wk')return[{f:'mix'},{f:'shelf'}];
 const m=o.t==='ww'?Math.max(2,Math.round(o.w/60)):Math.max(2,Math.min(4,d));return Array.from({length:m},(_,i)=>({f:['rail','shelf','drawers','mix'][i%4]}))}
// ---------- полки: сколько и на какой высоте, см от низа корпуса. У модуля o.sh: число (поровну) или свои высоты
const SHT={bd:1,ud:1,ug:1,ul:1,utm:1,an:1,tp:1,us:1};
export const carc=(o,s=STD)=>isLow(o)?72:size(o,s).h-(isTall(o)?plinth(s):0);
export const shelfN=(o,s=STD)=>{if(!SHT[o.t])return null;const H=carc(o,s);return o.t==='us'?2:H>120?4:H>80?2:1};
export function shelves(o,s=STD){const d=shelfN(o,s);if(d==null)return null;const H=carc(o,s);if(Array.isArray(o.sh))return o.sh.map(x=>R1(Math.max(3,Math.min(H-3,x)))).sort((a,b)=>a-b);const n=o.sh??d;return Array.from({length:n},(_,i)=>R1(H*(i+1)/(n+1)))}
// секция шкафа: высоты полок от пола; у ящиков нижняя полка накрывает ящики, у штанги верхняя стоит над ней
export const secN=(q,h)=>q.f==='shelf'?Math.max(2,Math.floor(h/38)-1):q.f==='rail'?1:3;
export function secShelves(q,h){if(q.f==='hall')return[];const n=q.f==='rail'?1:q.n??secN(q,h),L=(k,a,b)=>Array.from({length:k},(_,i)=>R1(a+(b-a)*i/Math.max(1,k)));
 if(q.f==='shelf')return Array.from({length:n},(_,i)=>R1(6+(h-6)*(i+1)/(n+1)));if(q.f==='drawers')return L(n,72,h);return[...Array.from({length:n-1},(_,i)=>R1(6+(h-136)*(i+1)/Math.max(1,n-1))),R1(h-32)]}
// ---------- смета
export function est(room,v,P,std){const p=k=>k in P?P[k]:PRICES[k][1],add=(k,q,note)=>{if(q>0.0001){const i=rows.find(r=>r.k===k&&!note);if(i)i.q+=q;else rows.push({k,q,note})}},rows=[];
 const items=v.items.filter(o=>K[o.t].lv!=='obs');let lowL=0,upL=0,antL=0,tallL=0,face={},glassA=0,hinges=0,runners=0,lifts=0,handles=0,golaL=0,cuts=0,tech=0,sinks=0,cargo=0,topL=0,apL=0,plL=0,ledL=0,brd=0,pnl=0,shf=0;
 for(const o of items){const k=K[o.t],z=size(o,std),F=fronts(o,std),W=o.w/100;
  if(o.t==='btp'){topL+=W*z.d/60;continue}if(o.t==='ubr'){brd+=W;continue}if(o.t==='pnl'){pnl+=z.h*z.d/1e4*Math.max(1,Math.round(o.w/1.6));continue}
  if(o.sh!=null)shf+=Math.max(0,(shelves(o,std)?.length??0)-(shelfN(o,std)??0));
  if(k.lv==='low'){const ex=k.corner?(o.w-60)/100:0;lowL+=W+(k.corner?(o.w-56)/100:0);topL+=W+ex;if(backWall(o,room,std)!=null||k.corner)apL+=W+ex;plL+=W+ex;}
  else if(k.lv==='up'){if(isAn(o))antL+=W+(k.corner?(o.w-32)/100:0);else if(o.t!=='hd'){upL+=W+(k.corner?(o.w-32)/100:0);ledL+=W}}
  else if(k.lv==='tall'){tallL+=W;plL+=W}
  if(k.lv==='wr'){const A=(k.corner?o.w*2-z.d:o.w)*z.h/1e4;add('w_body',A);add('w_asm',A);
   if(isSlide(o)){add('w_sys',dN(o));for(const f of F)add('w_'+f.fill,f.w*f.h/1e4)}else{for(const f of F){face[v.fac]=(face[v.fac]||0)+f.w*f.h/1e4;hinges+=f.h>160?4:3;handles++}}
   if(!k.corner)for(const sc of wsecs(o)){if(sc.f==='hall'){add('w_shelf',2);continue}add('w_shelf',secShelves(sc,z.h).length);if(sc.f==='rail'||sc.f==='mix')add('w_rail',1);if(sc.f==='drawers')add('w_drw',3)}continue}
  const mk=MECH[o.t]&&o.m,own=ownM(o);if(o.t==='tcg')add('m_col',1);if(o.t==='tpk')add('m_pocket',2);if(o.t==='btb')add('m_table',1);if(o.t==='btv')add('m_tv',1);if(o.t==='utm')add('m_tamb',1);if(mk)add('m_'+mk,1);
  if(o.sv&&canServo(o))add('m_sv',F.filter(f=>(f.kind==='drawer'||f.kind==='lift')&&!f.second&&!f.low).length);if(own)rows.push({k:'own:'+own.n.replace(/["<>&]/g,''),q:1,note:own});
  for(const f of F){const a=f.w*f.h/1e4;if(f.kind==='oven'||f.kind==='open'||f.kind==='tamb')continue;if(FPX[v.fp]&&f.kind!=='glass')add('f_x',a);if(f.corner&&f.kind==='drawer'||f.col||f.tb){face[v.fac]=(face[v.fac]||0)+a;if(!f.second)handles++;continue}if(f.m){face[v.fac]=(face[v.fac]||0)+a;if(!f.low)handles++;continue}if(f.kind==='glass')glassA+=a;else face[v.fac]=(face[v.fac]||0)+a;
   if(f.kind==='door'||f.kind==='glass'){if(!f.rot)hinges+=f.h>150?4:f.h>95?3:2;handles++}else if(f.kind==='drawer'){runners++;handles++}else if(f.kind==='lift'){lifts++;handles++}else if(f.kind==='panel'){hinges+=2}}
  if(o.t==='bsk'){sinks++;cuts++;tech+=0}if(o.t==='bov'||o.hob){cuts++;tech+=1+(o.t==='bov'?1:0)}if(o.t==='tov')tech+=2;if(o.t==='tfr'||o.t==='bdw'||o.t==='uh')tech++;if(o.t==='bbt')cargo++;
  if(k.lv==='low'||k.lv==='tall')golaL+=W*(F.filter(f=>f.kind==='drawer').length>1?F.filter(f=>f.kind==='drawer').length:1)}
 add('c_low',lowL);add('c_up',upL);add('c_ant',antL);add('c_tall',tallL);add('c_brd',brd);add('c_pnl',pnl);add('c_shf',shf);for(const f in face)add('f_'+f,face[f]);add('f_glass',glassA);
 if(topL){add('t_'+v.top,topL);add(v.ap==='tile'?({herr:'a_tile_herr',hex:'a_tile_hex',sq:'a_tile_sq',mos:'a_tile_mos',zel:'a_tile_zel',big:'a_tile_big',brick:'a_tile_brick',kit:'a_tile_kit'})[v.apt]||'a_tile':'a_'+v.ap,v.ap==='none'?0:apL*std.ap/100)}add('plinth',plL);
 add('h_'+v.hw,hinges);add('r_'+v.hw,runners);add('l_'+v.hw,lifts);if(v.hd==='gola')add('hn_gola',golaL);else if(v.hd==='push')add('hn_push',handles);else add('hn_'+v.hd,handles);
 add('cargo',cargo);if(v.led)add('led',ledL);add('sink',sinks);add('tap',sinks);add('cut',cuts);add('tech',tech);
 const len=lowL+tallL;if(len>0){add('asm',len);add('dlv',1)}else if(items.some(isWr))add('dlv',1);
 const out=rows.map(r=>{const d=r.note?[r.note.n,r.note.p,'шт','Механизмы']:PRICES[r.k],q=d[2]==='шт'||d[2]==='раз'||d[2]==='дверь'||d[2]==='фасад'||d[2]==='компл.'?Math.round(r.q):Math.round(r.q*100)/100;return{g:d[3],n:d[0],k:r.k,q,u:d[2],p:r.note&&!(r.k in P)?d[1]:p(r.k),s:Math.round(q*(r.note&&!(r.k in P)?d[1]:p(r.k)))}}).filter(r=>r.q>0);
 const ord=['Корпуса','Фасады','Столешница и фартук','Фурнитура','Механизмы','Мойка и техника','Шкафы','Работа'];out.sort((a,b)=>ord.indexOf(a.g)-ord.indexOf(b.g));
 return{rows:out,sum:out.reduce((s,r)=>s+r.s,0),len:Math.round((lowL+tallL)*100)/100,upL,topL}}
// краткое описание варианта для КП
export function spec(room,v,std){const it=v.items.filter(o=>K[o.t].lv!=='obs'),e=est(room,v,{},std),wr=it.filter(isWr),kit=it.filter(o=>!isWr(o)),s=[];
 if(kit.length){s.push(['Планировка',layoutName(room,v,std)]);s.push(['Длина кухни',fmt2(e.len)+' пог. м']);s.push(['Фасады',FAC[v.fac]+', '+colorName(FCOL,v.fcol).toLowerCase()+(v.fcol2&&v.fcol2!==v.fcol?' / '+colorName(FCOL,v.fcol2).toLowerCase():'')]);s.push(['Столешница',TOPM[v.top]+', '+colorName(TCOL,v.tcol).toLowerCase()]);s.push(['Фартук',apName(v)]);s.push(['Ручки',HND[v.hd]]);s.push(['Фурнитура',HW[v.hw]]);{const m=[...new Set(kit.flatMap(mechs))];if(m.length)s.push(['Механизмы',m.join(', ')])}{const a=kit.find(isAn);if(a)s.push(['Антресоли',`над верхним рядом, ${fmt(size(a,std).h)} см`])}s.push(['Модулей',String(kit.length)]);const t=kit.filter(o=>K[o.t].tech).map(o=>({sink:'мойка',oven:'духовка и варочная',dw:'посудомойка',hood:'вытяжка',fridge:'холодильник',tov:'духовка и СВЧ'}[K[o.t].tech]));if(t.length)s.push(['Под технику',[...new Set(t)].join(', ')])}
 for(const o of wr){const z=size(o,std);{const n=fronts(o,std).filter(f=>f.kind==='door'||f.kind==='slide').length;s.push([K[o.t].n,`${fmt(o.w)} × ${fmt(z.h)} × ${fmt(z.d)} см, `+(n?`дверей ${n}`:'открытая система')])}}
 return s}
export function layoutName(room,v,std){const ws=new Set(v.items.filter(o=>isLow(o)||isTall(o)).map(o=>backWall(o,room,std)).filter(x=>x!=null));const n=ws.size;return n>=3?'П-образная':n===2?'Угловая':n===1?'Прямая':v.items.some(isLow)?'Остров':'—'}
export const fmt=(n,d=1)=>(Math.round(n*10**d)/10**d).toLocaleString('ru-RU');
export const fmt2=n=>fmt(n,2);
// ---------- проверка планировки
export function checks(room,v,std){const L=[],items=v.items,obs=room.obs||[],z=o=>foot(o,std),name=o=>K[o.t].n.toLowerCase();
 const lvl=o=>{const k=K[o.t].lv;return k==='low'?['l']:k==='up'?['u']:k==='obs'?['l','u']:['l','u']};
 const all=[...items,...obs];
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(!lvl(a).some(x=>lvl(b).includes(x)))continue;
  // навесные друг над другом не мешают: сравниваем и по высоте
  if(K[a.t].lv!=='obs'&&K[b.t].lv!=='obs'&&(isUp(a)||isUp(b))){const p=size(a,std),q=size(b,std);if(p.el+p.h<=q.el+.5||q.el+q.h<=p.el+.5)continue}if(K[a.t].lv==='obs'&&K[b.t].lv==='obs')continue;
  if(rects(a,std).some(p=>rects(b,std).some(q=>hitR(p,q,1)))){L.push({bad:1,t:`Пересекаются: ${name(a)} и ${name(b)}`,ids:[a.id,b.id]});if(L.length>6)break}}
 for(const op of room.ops){const st=wallStart(room,op.wall),u=U[op.wall],n=N[op.wall],a=[st[0]+u[0]*op.off,st[1]+u[1]*op.off],b=[st[0]+u[0]*(op.off+op.w),st[1]+u[1]*(op.off+op.w)];
  if(op.type==='door'){const zone=fromPts([[a[0],a[1]],[b[0]+n[0]*75,b[1]+n[1]*75]]);for(const o of items)if(!isUp(o)&&rects(o,std).some(q=>hitR(q,zone,1)))L.push({bad:1,t:`${K[o.t].n} закрывает дверной проём`,ids:[o.id]})}
  else{const zone=fromPts([[a[0],a[1]],[b[0]+n[0]*40,b[1]+n[1]*40]]);for(const o of items){if(!rects(o,std).some(q=>hitR(q,zone,1)))continue;const s=size(o,std);
    if(isUp(o)||isTall(o)||isWr(o)){if(s.el+s.h>op.sill+2&&s.el<op.sill+op.h)L.push({bad:1,t:`${K[o.t].n} заходит на окно`,ids:[o.id]})}
    else if(isLow(o)&&op.sill<std.top+1)L.push({bad:1,t:`Подоконник ${fmt(op.sill)} см ниже столешницы ${std.top} см`,ids:[o.id]})}}}
 const sink=items.find(o=>o.t==='bsk'),hob=items.find(o=>o.t==='bov'||o.hob),fr=items.find(o=>o.t==='fr'||o.t==='tfr');
 const gap=(a,b)=>{const p=z(a),q=z(b);return Math.max(0,Math.max(p.x0,q.x0)-Math.min(p.x1,q.x1),Math.max(p.y0,q.y0)-Math.min(p.y1,q.y1))};
 if(sink&&hob){const g=gap(sink,hob);if(g<30)L.push({bad:1,t:`Между мойкой и плитой ${fmt(g)} см. Нужно от 30 до 90 см столешницы`,ids:[sink.id,hob.id]});else L.push({t:`Между мойкой и плитой ${fmt(g)} см`})}
 if(hob){for(const o of items)if(o!==hob&&isTall(o)&&o.t!=='tfl'&&gap(o,hob)<15)L.push({bad:1,t:`Плита вплотную к ${o.t==='fr'?'холодильнику':'пеналу'}. Оставьте 15–30 см`,ids:[hob.id,o.id]});
  const hz=z(hob),hood=items.find(o=>(o.t==='uh'||o.t==='hd')&&hitR(z(o),{x0:hz.x0-5,y0:hz.y0-5,x1:hz.x1+5,y1:hz.y1+5},-10));if(!hood)L.push({warn:1,t:'Над плитой нет вытяжки'})}
 if(sink&&hob&&fr){const c=o=>{const f=z(o);return[(f.x0+f.x1)/2,(f.y0+f.y1)/2]},a=c(sink),b=c(hob),d=c(fr),P=Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-d[0],b[1]-d[1])+Math.hypot(d[0]-a[0],d[1]-a[1]);
  L.push(P<300?{warn:1,t:`Рабочий треугольник ${fmt(P,0)} см: тесно, удобно от 360 до 790`}:P>800?{warn:1,t:`Рабочий треугольник ${fmt(P,0)} см: много ходить, удобно до 790`}:{t:`Рабочий треугольник ${fmt(P,0)} см: удобно`})}
 for(const o of items)if(o.t==='ul'&&o.m==='hl'){const s=size(o,std),g=room.h-s.el-s.h;if(g<s.h*.9)L.push({warn:1,t:`Вертикальному подъёмнику нужно ${fmt(s.h*.9,0)} см над шкафом, есть ${fmt(Math.max(0,g),0)} см. Лучше складной`,ids:[o.id]})}
 const cl=strong(clashes(room,items,std));for(const q of cl.slice(0,3))L.push({warn:1,door:1,t:q.b?`Дверцы мешают: ${name(q.a)} и ${name(q.b)}`:`Дверца упрётся в стену: ${name(q.a)}`,ids:[q.a.id,q.b?.id].filter(Boolean)});if(!cl.length&&items.length>1)L.push({t:'Дверцы и ящики не мешают друг другу'});
 if(v.top==='ldsp'){for(const g of runs(room,v,std))if(g.len>305){L.push({warn:1,t:`Столешница ${fmt(g.len)} см у стены ${g.wall+1}: нужен стык, лист ЛДСП 305 см`});break}}
 if(!L.length&&items.length)L.push({t:'Замечаний нет'});return L}
// непрерывные ряды нижних модулей вдоль стен (для столешницы)
export function runs(room,v,std){const out=[];for(let w=0;w<4;w++){const pan=o=>o.t==='pnl'&&size(o,std).h<=std.top-std.tt+.1,L=v.items.filter(o=>(isLow(o)||pan(o))&&(backWall(o,room,std)===w||(K[o.t].corner&&((o.r===w)||((o.r+(o.cs||1)+4)%4===w))))).map(o=>{const f=foot(o,std),st=wallStart(room,w),u=U[w],a=(f.x0-st[0])*u[0]+(f.y0-st[1])*u[1],b=(f.x1-st[0])*u[0]+(f.y1-st[1])*u[1];return[Math.min(a,b),Math.max(a,b),isLow(o)]}).sort((a,b)=>a[0]-b[0]);
  // панель внутри ряда столешницу не разрывает, но сама по себе ряда не делает
  const put=c=>c?.[2]&&out.push({wall:w,a:c[0],b:c[1],len:c[1]-c[0]});let c=null;for(const s of L){if(c&&s[0]<=c[1]+1){c[1]=Math.max(c[1],s[1]);c[2]||=s[2]}else{put(c);c=[...s]}}put(c)}return out}
// острова: нижние шкафы без стены, которые стоят вплотную; full — без пустот, столешница одной плитой
export function isles(room,v,std=STD){const L=v.items.filter(o=>isLow(o)&&!K[o.t].corner&&backWall(o,room,std)==null).map(o=>({o,f:foot(o,std)})),out=[];
 while(L.length){const g=[L.pop()];for(let i=0;i<g.length;i++)for(let j=L.length-1;j>=0;j--)if(hitR(g[i].f,L[j].f,-1.5))g.push(...L.splice(j,1));
  const F=g.map(q=>q.f),b={x0:Math.min(...F.map(f=>f.x0)),y0:Math.min(...F.map(f=>f.y0)),x1:Math.max(...F.map(f=>f.x1)),y1:Math.max(...F.map(f=>f.y1))},A=F.reduce((s,f)=>s+(f.x1-f.x0)*(f.y1-f.y0),0);out.push({...b,items:g.map(q=>q.o),full:A>(b.x1-b.x0)*(b.y1-b.y0)*.97})}return out}
// ---------- автосборка кухни
// подбирает ширины модулей, чтобы заполнить длину L
export function fill(L,ws=[80,60,50,45,40,30]){const st=5,n=Math.floor(L/st),best=new Array(n+1).fill(null);best[0]=[];
 for(let i=1;i<=n;i++){for(const w of ws){const j=i-w/st;if(j<0||!Number.isInteger(j)||!best[j])continue;const c=[...best[j],w];if(!best[i]||score(c)>score(best[i]))best[i]=c}}
 for(let i=n;i>=0;i--)if(best[i])return{ws:best[i],rest:L-i*st};return{ws:[],rest:L}}
const score=c=>-c.length*10+c.filter(w=>w===60).length*3+c.filter(w=>w===80).length*2-c.filter(w=>w<40).length*6;
// свободные отрезки стены без дверей
export function freeSpans(room,w){const L=wallLen(room,w),st=wallStart(room,w),u=U[w],n=N[w],bl=[];
 for(const o of room.ops){if(o.type!=='door')continue;if(o.wall===w){bl.push([o.off-8,o.off+o.w+8]);continue}
  // дверь на соседней стене: зона открывания 80 см в комнату
  const s0=wallStart(room,o.wall),uu=U[o.wall],nn=N[o.wall],a=[s0[0]+uu[0]*(o.off-5),s0[1]+uu[1]*(o.off-5)],b=[s0[0]+uu[0]*(o.off+o.w+5)+nn[0]*80,s0[1]+uu[1]*(o.off+o.w+5)+nn[1]*80],z={x0:Math.min(a[0],b[0]),y0:Math.min(a[1],b[1]),x1:Math.max(a[0],b[0]),y1:Math.max(a[1],b[1])};
  const c=[st[0]+n[0]*65,st[1]+n[1]*65],e=[st[0]+u[0]*L,st[1]+u[1]*L],strip={x0:Math.min(st[0],c[0],e[0]),y0:Math.min(st[1],c[1],e[1]),x1:Math.max(st[0],c[0],e[0]),y1:Math.max(st[1],c[1],e[1])};
  if(!hitR(z,strip,0))continue;const pr=p=>(p[0]-st[0])*u[0]+(p[1]-st[1])*u[1],q=[pr([z.x0,z.y0]),pr([z.x1,z.y1])];bl.push([Math.min(...q),Math.max(...q)])}
 bl.sort((a,b)=>a[0]-b[0]);let c=0;const out=[];for(const d of bl){if(d[0]>c)out.push([c,Math.min(L,d[0])]);c=Math.max(c,d[1])}if(c<L)out.push([c,L]);return out.filter(s=>s[1]-s[0]>10)}
// поставить модуль вдоль стены w с левым краем s
export function placeAt(room,w,t,width,s,std,extra={}){const o={id:uid(),t,w:width,r:w,...extra},z=size(o,std),st=wallStart(room,w),u=U[w],n=N[w],c=s+width/2;
 const D=K[t].corner?width:z.d;o.x=R1(st[0]+u[0]*c+n[0]*D/2);o.y=R1(st[1]+u[1]*c+n[1]*D/2);return o}
// ---------- антресоли: ряд над навесными, пеналами и холодильником до потолка
const anTop=(l,std)=>Math.max(std.top+std.ap+std.uh,...l.map(o=>{const z=size(o,std);return z.el+z.h}));
const anBase=o=>!isAn(o)&&o.t!=='hd'&&!isBoard(o)&&(isUp(o)||isTall(o));
export function antresol(room,items,std){const l=items.filter(o=>anBase(o)&&backWall(o,room,std)!=null||o.t==='uc'),el=anTop(l,std),h=R1(Math.min(60,room.h-2-el));if(!l.length)return{err:'Сначала поставьте верхние шкафы'};if(h<20)return{err:'До потолка мало места: нужно хотя бы 22 см над шкафами'};
 return{items:l.map(o=>({id:uid(),t:o.t==='uc'?'anc':o.w<30?'ufl':'an',w:o.w,r:o.r,x:o.x,y:o.y,d:size(o,std).d,h,el,of:o.id,...(o.cs?{cs:o.cs}:{})}))}}
// антресоль над одним шкафом, в том числе над шкафом для одежды: стоит на его высоте, solo — не равняется на остальные
export const canSolo=o=>(anBase(o)||isWr(o))&&!K[o.t].corner&&K[o.t].fr!=='filler';
const soloD=w=>w>100?{doors:Math.min(8,Math.round(w/50))}:{};
export function antresol1(room,o,std){const z=size(o,std),el=R1(z.el+z.h),h=R1(Math.min(60,room.h-2-el));if(h<20)return{err:'До потолка мало места: нужно хотя бы 22 см над шкафом'};
 return{item:{id:uid(),t:o.w<30?'ufl':'an',w:o.w,r:o.r,x:o.x,y:o.y,d:z.d,h,el,of:o.id,solo:1,...soloD(o.w)}}}
// антресоли едут вместе со своим шкафом; own — выделенные: сдвинутая отдельно антресоль отвязывается
export function syncAn(room,items,std,own=[]){const A=items.filter(o=>o.of);if(!A.length)return;const by=new Map(items.map(o=>[o.id,o])),el0=anTop(A.filter(a=>!a.solo).map(a=>by.get(a.of)).filter(Boolean),std);
 for(const a of A){const p=by.get(a.of),drop=()=>items.splice(items.indexOf(a),1);if(!p||!(a.solo?canSolo(p):anBase(p))||!!K[p.t].corner!==!!K[a.t].corner){drop();continue}const z=size(p,std),el=a.solo?R1(z.el+z.h):el0,q={x:p.x,y:p.y,w:p.w,r:p.r,d:size(p,std).d,el,...(p.cs?{cs:p.cs}:{})};
  if(own.includes(a.id)&&!own.includes(p.id)&&Object.keys(q).some(k=>q[k]!==a[k])){delete a.of;continue}if(a.solo&&a.w!==q.w){delete a.doors;Object.assign(a,soloD(q.w))}Object.assign(a,q);if(!K[a.t].corner)a.t=a.w<30?'ufl':'an';a.h=R1(Math.min(a.h,room.h-2-el));if(a.h<15)drop()}}
export function autoKitchen(room,opt,std){const items=[],L=w=>wallLen(room,w),win=w=>room.ops.find(o=>o.wall===w&&o.type!=='door');
 const main=opt.wall,walls=opt.lay==='line'?[main]:opt.lay==='L'?(opt.side==='R'?[main,(main+1)%4]:[(main+3)%4,main]):[(main+3)%4,main,(main+1)%4];
 // для каждой стены: отрезок, углы
 const seg={};for(const w of walls){const sp=freeSpans(room,w);if(!sp.length)continue;const i=walls.indexOf(w),hasL=i>0,hasR=i<walls.length-1;
  let pick=sp[0];if(hasL&&!hasR)pick=sp[0];else if(hasR&&!hasL)pick=sp[sp.length-1];else pick=sp.reduce((a,b)=>b[1]-b[0]>a[1]-a[0]?b:a);
  if(hasL&&pick[0]>1)pick=sp[0];if(hasR&&pick[1]<L(w)-1)pick=sp[sp.length-1];
  seg[w]={a:pick[0]+(hasL?0:0),b:pick[1],cl:hasL&&pick[0]<1,cr:hasR&&pick[1]>L(w)-1}}
 // длина, которую просит человек: считаем от угла, а у прямой кухни от выбранного места
 const cut=(w,len,from)=>{const g=seg[w];if(!g||!(len>0)||g.b-g.a<=len)return;if(from==='L')g.b=g.a+len;else if(from==='R')g.a=g.b-len;else{const o=win(w),c=o?o.off+o.w/2:(g.a+g.b)/2;g.a=Math.max(g.a,Math.min(g.b-len,Math.round(c-len/2)));g.b=g.a+len}};
 if(walls.length===1)cut(main,opt.len,opt.at);else if(walls.length===2){cut(walls[0],opt.len,'R');cut(walls[1],opt.len2,'L')}else{cut(walls[0],opt.len2,'R');cut(walls[2],opt.len2,'L')}
 const lows=[],ups=[];
 // углы: угловой модуль ставим на стене слева от угла (на предыдущей по часовой)
 for(let i=0;i<walls.length-1;i++){const a=walls[i],b=walls[i+1];if(!seg[a]?.cr||!seg[b]?.cl)continue;
  const c=placeAt(room,a,'bcr',90,L(a)-90,std,{cs:1});lows.push(c);seg[a].b=L(a)-90;seg[b].a=90;
  if(opt.up){ups.push(placeAt(room,a,'uc',60,L(a)-60,std,{cs:1}));seg[a].ub=L(a)-60;seg[b].ua=60}}
 // план по стенам: что куда
 const sinkWall=walls.find(w=>win(w)&&seg[w])??(walls.length===3?main:walls[0]),hobWall=walls.length===1?main:walls.length===2?walls.find(w=>w!==sinkWall)??main:walls.find(w=>w!==sinkWall&&w!==walls[walls.length-1])??(walls[0]===sinkWall?walls[walls.length-1]:walls[0]);
 const frWall=walls.length===1?main:opt.frS&&seg[sinkWall]?sinkWall:walls.find(w=>w!==sinkWall&&w!==hobWall)??hobWall;
 const plan={};for(const w of walls)if(seg[w])plan[w]=[];
 const put=(w,t,width,ex={})=>plan[w]?.push({t,w:width,ex});
 // холодильник и пенал у дальнего от угла края
 const far=w=>{const i=walls.indexOf(w);return walls.length===1?(opt.frSide||'L'):i===0?'L':'R'};
 const tallList=[];if(opt.fr==='free')tallList.push(['fr',60]);else if(opt.fr==='built')tallList.push(['tfr',60]);if(opt.ov==='tall')tallList.push(['tov',60]);
 const mid=[];
 for(const w of walls){if(!plan[w])continue;const isS=w===sinkWall,isH=w===hobWall;
  if(isS){mid.push(w)}}
 for(const w of walls){if(!plan[w])continue;const len=seg[w].b-seg[w].a,parts=[];
  if(w===frWall)for(const t of tallList)parts.push({t:t[0],w:t[1],fixed:1,tall:1});
  if(w===sinkWall){parts.push({gap:1,min:30,pref:w===hobWall?0:40});parts.push({t:'bsk',w:len>260?80:60,fixed:1,sink:1});if(opt.dw)parts.push({t:'bdw',w:opt.dw,fixed:1})}
  if(w===hobWall){parts.push({gap:1,min:w===sinkWall?50:30,pref:60});parts.push({t:opt.ov==='tall'?'bdr':'bov',w:60,fixed:1,hob:1,ex:opt.ov==='tall'?{hob:true}:{}});parts.push({gap:1,min:20,pref:40})}
  else parts.push({gap:1,min:0,pref:40});
  // ориентируем: пеналы к дальнему краю
  let seq=parts;if(w===frWall&&far(w)==='R'){const t=seq.filter(p=>p.tall),r=seq.filter(p=>!p.tall);seq=[...r,...t.reverse()]}
  // мойка под окном: если на стене окно, двигаем к нему
  // не влезает: убираем по очереди посудомойку, пенал духовки, запас столешницы, холодильник
  const need=()=>seq.reduce((s,p)=>s+(p.fixed?p.w:p.min),0);
  // тесная кухня: сначала ужимаем запасы, мойку и посудомойку, и только потом убираем технику
  if(opt.tight&&need()>len){seq.forEach(p=>{if(p.gap)p.min=p.tight??0;if(p.sink)p.w=60});if(need()>len)seq.forEach(p=>{if(p.t==='bdw')p.w=45})}
  if(need()>len)seq=seq.filter(p=>p.t!=='bdw');
  if(need()>len&&seq.some(p=>p.t==='tov')){seq=seq.filter(p=>p.t!=='tov');const h=seq.find(p=>p.hob);if(h){h.t='bov';h.ex={}}}
  if(need()>len)seq.forEach(p=>{if(p.gap)p.min=0});
  if(need()>len)seq=seq.filter(p=>!p.tall);
  if(need()>len){const sk=seq.find(p=>p.sink);if(sk&&sk.w>50)sk.w=50}
  let free=len-seq.filter(p=>p.fixed).reduce((s,p)=>s+p.w,0);
  const gaps=seq.filter(p=>p.gap);const gm=gaps.reduce((s,g)=>s+g.min,0);gaps.forEach(g=>g.len=g.min);let left=Math.max(0,free-gm);
  // окно: подгоняем первый промежуток, чтобы центр мойки был у центра окна
  const wo=win(w),si=seq.findIndex(p=>p.sink);
  if(wo&&si>=0){let before=0;for(let i=0;i<si;i++)before+=seq[i].fixed?seq[i].w:seq[i].len;const want=wo.off+wo.w/2-seg[w].a-seq[si].w/2;const g=seq.slice(0,si).reverse().find(p=>p.gap);if(g){const add=Math.max(0,Math.min(left,want-before));g.len+=add;left-=add}}
  const tot=gaps.reduce((s,g)=>s+g.pref,0)||1;for(const g of gaps){const a=Math.min(left,Math.max(0,g.pref-g.len));g.len+=a;left-=a}
  (gaps[gaps.length-1]||{}).len+=left;
  let s=seg[w].a;const end=seg[w].b+.5;for(const p of seq){if(!p.gap&&s+p.w>end)continue;if(p.gap){const f=fill(Math.round(p.len));for(const x of f.ws){lows.push(placeAt(room,w,x>=40&&x!==45?'bdr':'bd',x,s,std));s+=x}if(f.rest>=2){lows.push(placeAt(room,w,'bfl',Math.round(f.rest*10)/10,s,std));s+=f.rest}continue}
   const o=placeAt(room,w,p.t,p.w,s,std,p.ex||{});lows.push(o);p.o=o;s+=p.w}
  // навесные
  if(opt.up){const ua=seg[w].ua??seg[w].a,ub=seg[w].ub??seg[w].b,block=[];for(const o of lows)if(isTall(o)&&backWall(o,room,std)===w)block.push(along(o,room,std));
   if(wo)block.push([wo.off-3,wo.off+wo.w+3]);const hob=lows.find(o=>(o.t==='bov'||o.hob)&&backWall(o,room,std)===w);let hs=null;if(hob)hs=along(hob,room,std);
   const spans=[];let c=ua;for(const b of block.filter(b=>b[1]>ua&&b[0]<ub).sort((a,b)=>a[0]-b[0])){if(b[0]>c)spans.push([c,b[0]]);c=Math.max(c,b[1])}if(c<ub)spans.push([c,ub]);
   for(const sp of spans){let a=sp[0];const parts=[];if(hs&&hs[0]>=sp[0]-1&&hs[1]<=sp[1]+1){parts.push([a,hs[0]]);parts.push('hood');parts.push([hs[1],sp[1]])}else parts.push([a,sp[1]]);
    for(const pp of parts){if(pp==='hood'){ups.push(placeAt(room,w,'uh',hs[1]-hs[0],hs[0],std));continue}let s=pp[0];const f=fill(Math.round(pp[1]-pp[0]),[80,60,50,45,40,30]);for(const x of f.ws){ups.push(placeAt(room,w,x>=90?'ul':'ud',x,s,std));s+=x}if(f.rest>=2&&pp[1]>=ub-.5)ups.push(placeAt(room,w,'ufl',Math.round(f.rest*10)/10,s,std))}}}}
 return[...lows,...ups]}
// ---------- новые объекты
export function newRoom(name='Кухня',w=360,l=300){return{id:uid(),name,w,l,h:270,ops:[],obs:[],variants:[newVariant()],active:null,choice:null}}
export function newVariant(name='Вариант 1'){return{id:uid(),name,items:[],fac:'film',fcol:'#f2f1ec',fcol2:null,top:'acr',tcol:'#efede9',ap:'tile',apt:'subway',gr:'#ece9e3',acol:'#f1efea',flr:'parq',wcol:'#f1eee8',hd:'rail',hw:'soft',led:true,body:'#f3f2ee',price:0,offer:true,own:0}}
export function newProject(name){const r=newRoom();r.active=r.variants[0].id;return{id:uid(),name,client:'',phone:'',created:Date.now(),updated:Date.now(),rooms:[r],std:{...STD},disc:0,mode:'rooms',total:0}}
export const V=r=>r.variants.find(v=>v.id===r.active)||r.variants[0];
