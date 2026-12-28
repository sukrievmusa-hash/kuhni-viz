// Казахский язык поверх русского: словарь src/kk.txt, # вместо чисел. Интерфейс пишется по-русски, перевод встаёт прямо на странице.
const D=new Map(__KK__.map(([a,b])=>[a,b]));
const cyr=/[А-Яа-яЁё]/,NUM=/\d+(?:[\u00a0\u202f]\d{3})*(?:,\d+)?/g,low=s=>s[0].toLowerCase()+s.slice(1),up=s=>s[0].toUpperCase()+s.slice(1);
export let lang='ru';export const setLang=l=>{lang=l==='kk'?'kk':'ru';document.documentElement.lang=lang};
export const savedLang=()=>{try{const s=localStorage.getItem('kuhni.lang');if(s)return s}catch{}return/^kk/i.test(navigator.language||'')?'kk':'ru'};
export const miss=new Set;// чего нет в словаре, для проверки
function find(s){const n=[],k=s.replace(NUM,x=>(n.push(x),'#')),put=v=>{let i=0;return v.replace(/#/g,()=>n[i++]??'')};
 if(D.has(k))return put(D.get(k));const e=/[.!?…:;,]+$/.exec(k),b=e?k.slice(0,e.index):k,t=e?e[0]:'';if(b&&D.has(b))return put(D.get(b))+t;
 if(b&&D.has(up(b)))return put(low(D.get(up(b))))+t;if(b&&D.has(low(b)))return put(up(D.get(low(b))))+t;return null}
// от целого к частям: предложения, потом «·», двоеточие, запятая, кавычки
const CUT=[/((?<=[!?…]|(?<!пог)\.)\s+|\n)/,/(\s·\s|\s—\s|\s\/\s)/,/(:\s|;\s)/,/(,\s|\sи\s|\(|\)|[«»„“"])/,/([≈✓⚠+−×]\s?|\s#)/];
// самый длинный кусок, который есть в словаре целиком: «Вырез под мойку, варочную» не рвётся по запятой
function join(l,i){let o='';for(let a=0;a<l.length;a++){if(a%2){o+=l[a]===' и '?' және ':l[a];continue}
  let b=l.length-1-(l.length-1)%2,r=null;for(;b>a;b-=2){const q=l.slice(a,b+1).join('');if((r=cyr.test(q)?find(q):null)!=null)break}
  if(r!=null){o+=r;a=b}else o+=part(l[a],i)}return o}
function part(s,i){if(!cyr.test(s))return s;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),r=find(m[2]);if(r!=null)return m[1]+r+m[3];
 const h=/^[✓⚠+≈−×·]\s*/.exec(m[2]);if(h)return m[1]+h[0]+part(m[2].slice(h[0].length),i)+m[3];
 // «№3 Полка 80»: переводится название, номер и размер остаются
 const w=/^(№\d+\s)?(\D+?)(\s\d+(?:,\d+)?)?$/.exec(m[2]);if(w&&(w[1]||w[3])){const q=find(w[2]);if(q!=null)return m[1]+(w[1]||'')+q+(w[3]||'')+m[3]}
 for(;i<CUT.length;i++){const l=s.split(CUT[i]);if(l.length>1)return join(l,i)}miss.add(m[2]);return s}
export const tr=s=>lang==='kk'&&s&&cyr.test(s)?part(String(s),0):s;
export const trSVG=s=>lang==='kk'?s.replace(/>([^<>]+)</g,(a,t)=>'>'+tr(t)+'<'):s;
const AT=['placeholder','aria-label','title','alt'],skip=e=>!!e?.closest?.('script,style,textarea,[data-ru]');
function node(n){if(n.nodeType===3){if(!cyr.test(n.data)||skip(n.parentNode))return;const t=tr(n.data);if(t!==n.data)n.data=t}
 else if(n.nodeType===1){if(skip(n))return;attrs(n);const w=document.createTreeWalker(n,5);let q;while(q=w.nextNode())if(q.nodeType===3)node(q);else attrs(q)}}
function attrs(e){for(const a of AT){const v=e.getAttribute(a);if(v&&cyr.test(v)&&!skip(e)){const t=tr(v);if(t!==v)e.setAttribute(a,t)}}}
new MutationObserver(l=>{if(lang!=='kk')return;for(const m of l)if(m.type==='childList')m.addedNodes.forEach(node);else if(m.type==='characterData')node(m.target);else attrs(m.target)}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});
