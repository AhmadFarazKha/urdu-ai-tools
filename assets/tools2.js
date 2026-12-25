'use strict';
/* Urdu AI Tools — batch 2 (demand audit 2026-12-25). All client-side, zero server cost. */
const $2=id=>document.getElementById(id);
function fmt2(n){return Number(n||0).toLocaleString('en-PK',{maximumFractionDigits:0});}
function dl2(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s);});}
async function pdfLib2(){if(!window.PDFLib)await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');return window.PDFLib;}
async function pdfJs2(){if(!window.pdfjsLib){await loadScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';}return window.pdfjsLib;}
/* ---- pure logic (tested) ---- */
function parsePageRange(str,total){const out=[];String(str||'').split(',').forEach(part=>{part=part.trim();if(!part)return;const m=part.match(/^(\d+)\s*-\s*(\d+)$/);if(m){let a=+m[1],b=+m[2];if(a>b)[a,b]=[b,a];for(let i=a;i<=b;i++)if(i>=1&&i<=total&&!out.includes(i))out.push(i);}else{const n=parseInt(part,10);if(n>=1&&n<=total&&!out.includes(n))out.push(n);}});return out;}
const PTA_BANDS=[[30,240,.18,100,100],[100,2400,.18,200,100],[200,6000,.18,200,100],[350,8800,.18,1800,970],[500,12000,.18,4000,5000],[700,17600,.25,8000,11500],[Infinity,17600,.25,16000,11500]];
function ptaTax(usd,rate,route){const band=PTA_BANDS.find(b=>usd<=b[0]);const value=usd*rate,customs=250,reg=band[1];const sales=(value+customs+reg)*band[2];const levy=band[3];let income=0,fine=0;
 if(route!=='passport'){income=band[4]*(route==='cnic-nonfiler'?2:1);fine=(customs+reg+sales+income)*0.10;}
 const total=customs+reg+sales+levy+income+fine;
 return{value,customs,reg,sales,levy,income,fine,total};}
const INPAGE_ALPHA='ابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیے';
function inpageBytesToUnicode(bytes){let out='';for(let i=0;i<bytes.length;i++){if(bytes[i]===4&&i+1<bytes.length&&bytes[i+1]>=0x81&&bytes[i+1]<=0xA7){out+=INPAGE_ALPHA[bytes[i+1]-0x81];i++;}
 else if(bytes[i]===13||bytes[i]===10)out+='\n';else if(bytes[i]>=32&&bytes[i]<127)out+=String.fromCharCode(bytes[i]);else if(bytes[i]===32)out+=' ';}
 return out.replace(/[ \t]{2,}/g,' ').trim();}
function inpageTextToUnicode(text){/* pasted text: chars are CP1252-decoded bytes; rebuild bytes */
 const rev={};const dec=new TextDecoder('windows-1252');for(let b=0;b<256;b++){const ch=dec.decode(new Uint8Array([b]));if(!(ch in rev))rev[ch]=b;}
 const bytes=[];for(const ch of String(text||'')){if(ch in rev)bytes.push(rev[ch]);else if(ch==='\n')bytes.push(10);else bytes.push(32);}
 return inpageBytesToUnicode(bytes);}
function qrPayload(type,input,pass){input=String(input||'').trim();
 if(type==='whatsapp'){const num=input.replace(/[^\d]/g,'');return 'https://wa.me/'+num;}
 if(type==='wifi'){const esc=s=>String(s||'').replace(/([\\;,:"])/g,'\\$1');return 'WIFI:T:WPA;S:'+esc(input)+';P:'+esc(pass)+ ';;';}
 return input;}
/* ---- browser tools ---- */
function init2(){const tool=document.body.dataset.tool;const out=$2('out'),run=$2('run');if(!tool||!run)return;
 const val=id=>{const e=$2(id);return e?e.value:'';};
 const file=id=>{const e=$2(id);return e&&e.files?e.files[0]:null;};
 const busy=t=>{out.textContent=t;};
 if(tool==='compress-pdf')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose a PDF.');
  const targetKB=+val('target');busy('Compressing in your browser…');
  try{const pdfjs=await pdfJs2();const{PDFDocument}=await pdfLib2();const src=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;
   const attempts=[[1.6,.82],[1.3,.72],[1.0,.62],[0.8,.52],[0.65,.42],[0.5,.34]];
   let best=null;
   for(const[scale,q]of attempts){const doc=await PDFDocument.create();
    for(let p=1;p<=src.numPages;p++){const page=await src.getPage(p);const vp=page.getViewport({scale});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
     await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
     const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));const img=await doc.embedJpg(await blob.arrayBuffer());
     const pg=doc.addPage([vp.width/scale,vp.height/scale]);pg.drawImage(img,{x:0,y:0,width:vp.width/scale,height:vp.height/scale});}
    const bytes=await doc.save();best=bytes;if(bytes.length<=targetKB*1024)break;}
   dl2(new Blob([best],{type:'application/pdf'}),'compressed.pdf');
   out.innerHTML='Done: '+(f.size/1024).toFixed(0)+' KB → <b>'+(best.length/1024).toFixed(0)+' KB</b>'+(best.length<=targetKB*1024?' (under '+targetKB+' KB ✓)':' — could not reach '+targetKB+' KB without destroying quality; smallest honest version downloaded.')+'<br>Note: pages are now images; keep your original for selectable text.';
  }catch(e){busy('Could not compress. Check the PDF is valid and internet is available for the free PDF library.');}};
 if(tool==='background-remover')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose a photo.');
  busy('Removing background in your browser… first AI load can take a while.');
  const finish=async(blob,mode)=>{let outBlob=blob;
   if(val('bg')!=='transparent'){const img=await createImageBitmap(blob);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.fillStyle=val('bg');x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0);outBlob=await new Promise(r=>c.toBlob(r,'image/png'));}
   dl2(outBlob,'background-removed.png');out.innerHTML='Done — full-size PNG downloaded ('+mode+'). Photo never left your device.';};
  try{const mod=await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm');
   const blob=await mod.removeBackground(f);await finish(blob,'browser AI model');}
  catch(e){/* honest fallback: plain-background flood fill from edges */
   try{const img=await createImageBitmap(f);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
    const d=x.getImageData(0,0,c.width,c.height),px=d.data,W=c.width,H=c.height;
    const corners=[[0,0],[W-1,0],[0,H-1],[W-1,H-1]].map(([cx,cy])=>{const i=(cy*W+cx)*4;return[px[i],px[i+1],px[i+2]];});
    const bg=corners.reduce((a,c2)=>[a[0]+c2[0]/4,a[1]+c2[1]/4,a[2]+c2[2]/4],[0,0,0]);
    const tol=+val('tol')*2.2,seen=new Uint8Array(W*H),stack=[];
    const close=i=>Math.abs(px[i]-bg[0])+Math.abs(px[i+1]-bg[1])+Math.abs(px[i+2]-bg[2])<tol;
    for(let cx=0;cx<W;cx++){stack.push(cx,(H-1)*W+cx);}for(let cy=0;cy<H;cy++){stack.push(cy*W,cy*W+W-1);}
    while(stack.length){const p=stack.pop();if(seen[p])continue;seen[p]=1;const i=p*4;if(!close(i))continue;px[i+3]=0;
     const cx=p%W,cy=(p/W)|0;if(cx>0)stack.push(p-1);if(cx<W-1)stack.push(p+1);if(cy>0)stack.push(p-W);if(cy<H-1)stack.push(p+W);}
    x.putImageData(d,0,0);await finish(await new Promise(r=>c.toBlob(r,'image/png')),'plain-background mode — AI model could not load; best on one plain colour');
   }catch(e2){busy('Could not process this image. Try a JPG/PNG photo.');}}};
 if(tool==='pdf-to-word')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose a PDF.');busy('Extracting text in your browser…');
  try{const pdfjs=await pdfJs2();if(!window.JSZip)await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
   const src=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;let paras=[];
   for(let p=1;p<=src.numPages;p++){const page=await src.getPage(p);const tc=await page.getTextContent();let line='',lastY=null;
    for(const item of tc.items){const y=Math.round(item.transform[5]);if(lastY!==null&&Math.abs(y-lastY)>2){paras.push(line);line='';}line+=item.str+' ';lastY=y;}
    if(line.trim())paras.push(line);paras.push('');}
   paras=paras.map(s=>s.replace(/\s+/g,' ').trim());
   if(!paras.join('').trim()){busy('No text layer found — this looks like a scanned PDF. Use Image to Text OCR on its pages (PDF to JPG first).');return;}
   const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
   const body=paras.map(s=>s?'<w:p><w:r><w:t xml:space="preserve">'+esc(s)+'</w:t></w:r></w:p>':'<w:p/>').join('');
   const zip=new JSZip();
   zip.file('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
   zip.file('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
   zip.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>');
   dl2(await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'converted.docx');
   out.textContent='Done — Word file downloaded ('+src.numPages+' pages). Layout/tables may differ from the PDF; proofread before use.';
  }catch(e){busy('Could not convert. Check the PDF is valid.');}};
 if(tool==='image-to-text-ocr')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose an image.');
  busy('Reading text in your browser… first use downloads language data.');
  try{if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
   const{data}=await Tesseract.recognize(f,val('lang'),{logger:m=>{if(m.status==='recognizing text')out.textContent='OCR '+Math.round(m.progress*100)+'%…';}});
   out.textContent=data.text.trim()||'No text found. Try a clearer, straighter image.';
   if(/[؀-ۿ]/.test(out.textContent))out.classList.add('urdu');
  }catch(e){busy('OCR failed. Check internet for the free OCR library and try a clearer image.');}};
 if(tool==='inpage-to-unicode')run.onclick=async()=>{const f=file('file');
  try{let result='';if(f){const bytes=new Uint8Array(await f.arrayBuffer());
    if(bytes.length>4&&bytes[0]===0xD0&&bytes[1]===0xCF){/* compound file: extract 04-pair runs */
     result=inpageBytesToUnicode(bytes);}
    else result=inpageBytesToUnicode(bytes);}
   else result=inpageTextToUnicode(val('input'));
   out.textContent=result||'Nothing converted. Paste text copied from InPage, or choose a .inp file.';out.classList.add('urdu');
  }catch(e){busy('Could not convert this file.');}};
 if(tool==='split-pdf')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose a PDF.');busy('Splitting in your browser…');
  try{const{PDFDocument}=await pdfLib2();const src=await PDFDocument.load(await f.arrayBuffer());
   const pages=parsePageRange(val('pages'),src.getPageCount());
   if(!pages.length)return busy('Enter valid pages. This PDF has '+src.getPageCount()+' pages, e.g. 1-3,5');
   const doc=await PDFDocument.create();const copied=await doc.copyPages(src,pages.map(p=>p-1));copied.forEach(p=>doc.addPage(p));
   dl2(new Blob([await doc.save()],{type:'application/pdf'}),'split.pdf');
   out.textContent='Done — pages '+pages.join(', ')+' downloaded as a new PDF.';
  }catch(e){busy('Could not split. Check the PDF is valid.');}};
 if(tool==='pdf-to-jpg')run.onclick=async()=>{const f=file('file');if(!f)return busy('Please choose a PDF.');busy('Converting pages in your browser…');
  try{const pdfjs=await pdfJs2();const src=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;const scale=+val('scale');
   for(let p=1;p<=src.numPages;p++){const page=await src.getPage(p);const vp=page.getViewport({scale});
    const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
    dl2(await new Promise(r=>c.toBlob(r,'image/jpeg',.92)),'page-'+p+'.jpg');
    out.textContent='Page '+p+' of '+src.numPages+' downloaded…';await new Promise(r=>setTimeout(r,350));}
   out.textContent='Done — '+src.numPages+' JPG page(s) downloaded.';
  }catch(e){busy('Could not convert. Check the PDF is valid.');}};
 if(tool==='qr-generator')run.onclick=async()=>{const payload=qrPayload(val('type'),val('input'),val('pass'));
  if(!payload)return busy('Enter text, link, number or Wi-Fi name.');
  try{if(!window.QRCode)await loadScript('https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js');
   const c=document.createElement('canvas');await QRCode.toCanvas(c,payload,{width:512,margin:2});
   $2('qrbox').innerHTML='';$2('qrbox').appendChild(c);
   c.toBlob(b=>dl2(b,'qr-code.png'),'image/png');
   out.textContent='Done — QR code shown above and downloaded as PNG. It never expires.';
  }catch(e){busy('Could not make QR. Check the input length.');}};
 if(tool==='cnic-one-page')run.onclick=async()=>{const front=file('front'),back=file('back'),sig=file('sig');
  if(!front||!back)return busy('Choose both CNIC front and back images.');busy('Making one-page PDF in your browser…');
  try{const{PDFDocument}=await pdfLib2();const doc=await PDFDocument.create();const page=doc.addPage([595,842]);
   const embed=async f=>{const bytes=await f.arrayBuffer();try{return await doc.embedJpg(bytes);}catch(e){
    const img=await createImageBitmap(f);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);
    return doc.embedJpg(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.92))).arrayBuffer());}};
   const fi=await embed(front),bi=await embed(back);
   const draw=(img,y)=>{const s=Math.min(495/img.width,340/img.height);page.drawImage(img,{x:(595-img.width*s)/2,y:y,width:img.width*s,height:img.height*s});};
   draw(fi,470);draw(bi,90);
   dl2(new Blob([await doc.save()],{type:'application/pdf'}),'cnic-both-sides.pdf');
   let msg='Done — CNIC front+back one-page A4 PDF downloaded.';
   if(sig){const targetKB=+val('sigkb');const img=await createImageBitmap(sig);
    let blob=null;for(const[w,q]of[[600,.9],[500,.82],[400,.74],[320,.66],[260,.58],[200,.5]]){
     const c=document.createElement('canvas');c.width=Math.min(w,img.width);c.height=Math.round(img.height*c.width/img.width);
     const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
     blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(blob.size<=targetKB*1024)break;}
    dl2(blob,'signature.jpg');msg+=' Signature downloaded at '+(blob.size/1024).toFixed(1)+' KB (target '+targetKB+' KB).';}
   out.textContent=msg+' Nothing was uploaded.';
  }catch(e){busy('Could not make PDF. Use JPG/PNG images.');}};
 if(tool==='pta-tax')run.onclick=()=>{const usd=parseFloat(val('usd'))||0,rate=parseFloat(val('rate'))||0,route=val('route');
  if(!usd||!rate)return busy('Enter phone value in USD and dollar rate.');
  const t=ptaTax(usd,rate,route);
  out.innerHTML='<b>Estimated PTA tax: PKR '+fmt2(t.total)+'</b><br>Phone value: PKR '+fmt2(t.value)+'<br>Customs duty: PKR '+fmt2(t.customs)+'<br>Regulatory duty: PKR '+fmt2(t.reg)+'<br>Sales tax: PKR '+fmt2(t.sales)+'<br>Handset levy: PKR '+fmt2(t.levy)+(t.income?'<br>Income tax (CNIC): PKR '+fmt2(t.income):'')+(t.fine?'<br>Fine 10% (CNIC): PKR '+fmt2(t.fine):'')+'<br>Estimate only (FY2026-27 bands) — FBR assessed value and the DIRBS PSID amount are final.';};
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',init2);
if(typeof module!=='undefined')module.exports={parsePageRange,ptaTax,inpageBytesToUnicode,inpageTextToUnicode,qrPayload};
