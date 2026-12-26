// минимальный PDF: каждая страница A4 — картинка JPEG
// size — страница в пунктах, по умолчанию A4
export function makePDF(jpgs,[PW,PH]=[595,842]){const enc=new TextEncoder,parts=[],off=[];let pos=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);pos+=b.length};
 const obj=(n,h,bin)=>{off[n]=pos;put(`${n} 0 obj\n${h}`);if(bin){put('\nstream\n');put(bin);put('\nendstream')}put('\nendobj\n')};
 put('%PDF-1.4\n');const n=jpgs.length;obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${n}/Kids[${jpgs.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 jpgs.forEach((j,i)=>{const b=Uint8Array.from(atob(j.url.split(',')[1]),c=>c.charCodeAt(0)),k=3+i*3,c=`q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`;
  obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Contents ${k+1} 0 R/Resources<</XObject<</I ${k+2} 0 R>>>>>>`);obj(k+1,`<</Length ${c.length}>>`,enc.encode(c));obj(k+2,`<</Type/XObject/Subtype/Image/Width ${j.w}/Height ${j.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>`,b)});
 const x=pos,N=3+n*3;put(`xref\n0 ${N}\n0000000000 65535 f \n`);for(let i=1;i<N;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
