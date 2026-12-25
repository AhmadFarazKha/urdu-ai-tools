'use strict';
(function(){
 const $=id=>document.getElementById(id);
 const cards=[...document.querySelectorAll('#grid .card')];
 const search=$('search'),count=$('resultCount'),noRes=$('noResults');
 let filter='all';
 const favs=new Set(JSON.parse(localStorage.getItem('uat-favs')||'[]'));
 const recent=JSON.parse(localStorage.getItem('uat-recent')||'[]');
 // theme
 const themeBtn=$('themeBtn');
 function setTheme(t){document.documentElement.dataset.theme=t;localStorage.setItem('uat-theme',t);if(themeBtn)themeBtn.textContent=t==='dark'?'☀️':'🌙';}
 setTheme(localStorage.getItem('uat-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 if(themeBtn)themeBtn.onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
 // favourites + recent tracking
 cards.forEach(c=>{
  const slug=c.getAttribute('href').split('/').pop().replace('.html','');
  const fav=c.querySelector('.fav');
  if(favs.has(slug)){fav.classList.add('on');fav.textContent='♥';}
  fav.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
   if(favs.has(slug)){favs.delete(slug);fav.classList.remove('on');fav.textContent='♡';}
   else{favs.add(slug);fav.classList.add('on');fav.textContent='♥';}
   localStorage.setItem('uat-favs',JSON.stringify([...favs]));apply();});
  c.addEventListener('click',()=>{
   const r=[slug,...recent.filter(s=>s!==slug)].slice(0,5);
   localStorage.setItem('uat-recent',JSON.stringify(r));});
 });
 if(recent.length){const box=$('recent');box.hidden=false;
  $('recentList').innerHTML=recent.map(s=>{const c=cards.find(x=>x.getAttribute('href').includes(s));
   return c?'<a href="'+c.getAttribute('href')+'">'+c.querySelector('h3').textContent.split('—')[0].trim()+'</a>':'';}).join('');}
 // live search + category filter
 function apply(){
  const q=(search.value||'').trim().toLowerCase();let shown=0;
  cards.forEach(c=>{
   const slug=c.getAttribute('href').split('/').pop().replace('.html','');
   const catOk=filter==='all'||(filter==='popular'?c.dataset.popular==='1':filter==='fav'?favs.has(slug):c.dataset.cat.split(' ').includes(filter));
   const qOk=!q||c.textContent.toLowerCase().includes(q);
   const show=catOk&&qOk;c.style.display=show?'':'none';if(show){shown++;c.classList.add('in');}});
  count.textContent=shown+' / '+cards.length+' tools';
  noRes.hidden=shown!==0;
 }
 if(search){search.oninput=apply;
  document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==search&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();search.focus();}});}
 document.querySelectorAll('.chip').forEach(ch=>ch.onclick=()=>{
  document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
  ch.classList.add('active');filter=ch.dataset.filter;apply();});
 const clear=$('clearSearch');if(clear)clear.onclick=()=>{search.value='';filter='all';
  document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.dataset.filter==='all'));apply();search.focus();};
 apply();
 // animated counters
 document.querySelectorAll('[data-count]').forEach(el=>{
  const target=+el.dataset.count;let n=0;const step=Math.max(1,Math.ceil(target/40));
  const tick=()=>{n=Math.min(target,n+step);el.textContent=n;if(n<target)requestAnimationFrame(tick);};
  requestAnimationFrame(tick);});
 // reveal on scroll
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08});
 cards.forEach((c,i)=>{c.style.transitionDelay=(i%4)*60+'ms';io.observe(c);});
 // drag & drop quick actions (detection only, file never uploaded)
 const dz=$('dropzone'),actions=$('dropActions');
 const PDF=[['tools/compress-pdf.html','🗜️ Compress PDF'],['tools/pdf-merge.html','📚 Merge PDF'],['tools/split-pdf.html','✂️ Split PDF'],['tools/pdf-to-word.html','📝 PDF to Word'],['tools/pdf-to-jpg.html','🌄 PDF to JPG']];
 const IMG=[['tools/photo-resize.html','🪪 Photo Resize'],['tools/background-remover.html','✂️ Remove Background'],['tools/image-compress.html','🖼️ Compress Image'],['tools/images-to-pdf.html','🗂️ Images to PDF'],['tools/image-to-text-ocr.html','🔍 Image to Text OCR']];
 function suggest(file){
  const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name);
  const isImg=file.type.startsWith('image/');
  const list=isPdf?PDF:isImg?IMG:null;
  actions.innerHTML=list?('<p style="width:100%;font-weight:800;margin:0">“'+file.name.replace(/</g,'&lt;')+'” →</p>'+list.map(a=>'<a href="'+a[0]+'">'+a[1]+'</a>').join(''))
   :'<p style="font-weight:800">Please drop a PDF or an image file.</p>';
 }
 if(dz){
  ['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('drag');}));
  ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('drag');}));
  dz.addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f)suggest(f);});
  dz.addEventListener('click',()=>{const inp=document.createElement('input');inp.type='file';inp.accept='.pdf,image/*';
   inp.onchange=()=>{if(inp.files[0])suggest(inp.files[0]);};inp.click();});
 }
 // back to top
 const top=$('toTop');
 addEventListener('scroll',()=>top.classList.toggle('show',scrollY>600),{passive:true});
 top.onclick=()=>scrollTo({top:0,behavior:'smooth'});

 // colorful upgrade: marquee, tiles, modal preview, toast, ripple, skeleton, surprise
 const track=$('marqueeTrack');
 if(track){const names=cards.slice(0,14).map(c=>c.querySelector('h3').textContent);track.innerHTML=[...names,...names].map(n=>'<span>✦ '+n+'</span>').join('');}
 function toast(msg){const b=$('toastBody');if(b)b.textContent=msg;const el=$('liveToast');
  if(el&&window.bootstrap)bootstrap.Toast.getOrCreateInstance(el,{delay:2600}).show();}
 document.querySelectorAll('.cat-tile').forEach(t=>t.onclick=()=>{const f=t.dataset.jump;
  document.querySelectorAll('.chip').forEach(x=>{if(x.dataset.filter===f)x.click();});
  document.getElementById('tools').scrollIntoView({behavior:'smooth'});toast('Showing '+f+' tools');});
 document.querySelectorAll('.ripple,.btn,.chip,.cat-tile').forEach(el=>el.addEventListener('pointerdown',e=>{
  const r=el.getBoundingClientRect();el.style.setProperty('--rx',((e.clientX-r.left)/r.width*100)+'%');
  el.style.setProperty('--ry',((e.clientY-r.top)/r.height*100)+'%');}));
 cards.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='preview-btn';b.textContent='👁 Preview';
  b.onclick=e=>{e.preventDefault();e.stopPropagation();
   $('modalTitle').textContent=c.querySelector('h3').textContent;
   $('modalIcon').textContent=c.querySelector('.icon').textContent;
   $('modalDesc').textContent=c.querySelectorAll('p')[1]?.textContent||'';
   $('modalUrdu').textContent=c.querySelector('.urdu')?.textContent||'';
   $('modalOpen').href=c.getAttribute('href');
   if(window.bootstrap)bootstrap.Modal.getOrCreateInstance($('toolModal')).show();};
  c.appendChild(b);});
 const surprise=$('surpriseBtn');if(surprise)surprise.onclick=()=>{const c=cards[Math.floor(Math.random()*cards.length)];
  toast('🎲 '+c.querySelector('h3').textContent);setTimeout(()=>location.href=c.getAttribute('href'),650);};
 const sk=$('skeleton');if(sk)setTimeout(()=>sk.remove(),650);
 setTimeout(()=>toast('🎉 27 free tools — no signup, files stay private!'),900);
})();

