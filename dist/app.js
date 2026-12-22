'use strict';
const toggle=document.querySelector('.nav-toggle');
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));document.querySelector('#navigation').classList.toggle('open',open)});
const search=document.querySelector('#search'),category=document.querySelector('#category');
function filter(){const q=search.value.trim().toLocaleLowerCase('id');let count=0;document.querySelectorAll('.filter-item').forEach(item=>{item.hidden=!(item.dataset.name.includes(q)&&(category.value==='all'||item.dataset.category===category.value));if(!item.hidden)count++});document.querySelector('#result-count').textContent=`${count} pilihan ditampilkan`;document.querySelector('.empty').hidden=count!==0}
if(search){search.addEventListener('input',filter);category.addEventListener('change',filter);filter()}
/* Muncul saat masuk layar, dan header menyingkir saat scroll turun. */
if(document.documentElement.classList.contains('motion')){
 const seen=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');seen.unobserve(e.target)}}),{threshold:.15});
 document.querySelectorAll('.wordmark').forEach(el=>seen.observe(el));
}
const external=(href,text)=>{const a=document.createElement('a');a.href=href;a.textContent=text+' ↗';a.target='_blank';a.rel='noopener noreferrer';a.className='button';return a};
const text=(tag,content)=>{const el=document.createElement(tag);el.textContent=content;return el};
if(document.querySelector('#menu-dialog,#delivery-branch'))fetch('/data.json').then(r=>{if(!r.ok)throw new Error('data');return r.json()}).then(data=>{
 const dialog=document.querySelector('#menu-dialog');let trigger;
 if(dialog){document.querySelectorAll('[data-menu]').forEach(button=>button.addEventListener('click',()=>{const m=data.menu.find(m=>m.id===button.dataset.menu);trigger=button;document.querySelector('#dialog-title').textContent=m.name;document.querySelector('#dialog-description').textContent=m.description;document.querySelector('#dialog-label').textContent=m.demo?'DEMO · BUKAN MENU RESMI':m.category;dialog.showModal()}));dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>trigger?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}})}
 const branch=document.querySelector('#delivery-branch');function delivery(){const b=data.branches.find(x=>x.id===branch.value),panel=document.querySelector('#delivery-panel');panel.replaceChildren(text('p','JAREA COFFEE'),text('h3','Cabang '+b.name),text('p','Pilih layanan untuk melihat menu, harga, dan ketersediaan pengantaran.'));const actions=document.createElement('div');actions.className='actions';Object.entries(b.delivery).forEach(([name,url])=>actions.append(external(url,'Pesan di '+name)));panel.append(actions)}if(branch){branch.addEventListener('change',delivery);delivery()}
}).catch(()=>{const panel=document.querySelector('#delivery-panel')||document.querySelector('#result-count');if(panel)panel.textContent='Data belum berhasil dimuat. Muat ulang halaman atau hubungi Jarea melalui kanal resmi di footer.';document.querySelectorAll('[data-menu]').forEach(b=>{b.disabled=true;b.textContent='Detail belum tersedia'})});

/* Warna header mengikuti section di belakangnya, supaya logo tidak pernah tenggelam */
(()=>{
 const header=document.querySelector('header.topbar'),brand=header?.querySelector('.brand');
 if(!brand)return;
 let queued=false;
 const colorAt=(x,y)=>{
  for(const el of document.elementsFromPoint(x,y)){
   if(header.contains(el)||el.getBoundingClientRect().width<innerWidth*.6)continue;
   const [r,g,b,a=1]=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[0,0,0,0]).map(Number);
   if(a>.6)return [r,g,b];
  }
  return null;
 };
 const check=()=>{
  queued=false;
  const r=brand.getBoundingClientRect(),y=Math.max(1,r.top+r.height/2);
  if(r.bottom<0)return;
  /* tiga titik sepanjang logo; ambil mayoritas supaya pita miring tidak menipu */
  const found=[.15,.5,.85].map(k=>colorAt(r.left+r.width*k,y)).filter(Boolean);
  if(!found.length)return;
  const isDark=([red,green,blue])=>.299*red+.587*green+.114*blue<150;
  const dark=found.filter(isDark).length*2>found.length;
  header.classList.toggle('on-dark',dark);
 };
 /* Pesan minuman punya latar sendiri di sisi kanan: warna bidang + piksel gambar yang lewat di belakangnya */
 const pesan=header.querySelector('.header-order'),peta=new WeakMap();
 const piksel=img=>{
  if(peta.has(img))return peta.get(img);
  const w=Math.min(240,img.naturalWidth),h=Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth)),c=document.createElement('canvas');
  c.width=w;c.height=h;let hasil=null;
  try{const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);hasil={w,h,d:x.getImageData(0,0,w,h).data}}catch{}
  peta.set(img,hasil);return hasil;
 };
 const terang=(r,g,b)=>.299*r+.587*g+.114*b;
 const latarPesan=()=>{
  const k=pesan?.getBoundingClientRect();
  if(!k?.width||k.bottom<0)return;
  const gambar=[...document.images].filter(i=>{if(!i.complete||!i.naturalWidth||header.contains(i))return false;const r=i.getBoundingClientRect();return r.width>24&&r.bottom>k.top&&r.top<k.bottom&&r.right>k.left&&r.left<k.right&&i.checkVisibility?.({opacityProperty:true,visibilityProperty:true})!==false});
  let gelap=0,cerah=0;const warna={};
  for(const u of [.04,.18,.32,.46,.6,.75,.92])for(const v of [.25,.75]){
   const x=k.left+k.width*u,y=Math.max(1,k.top+k.height*v);let nilai=null;
   for(const el of document.elementsFromPoint(x,y)){
    if(header.contains(el))continue;
    const [r,g,b,a=1]=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[0,0,0,0]).map(Number);
    if(a>.6){nilai=[r,g,b];break}
   }
   for(const i of gambar){
    const r=i.getBoundingClientRect();if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)continue;
    const p=piksel(i);if(!p)continue;
    const muat=getComputedStyle(i).objectFit,s=muat==='cover'?Math.max(r.width/p.w,r.height/p.h):muat==='contain'?Math.min(r.width/p.w,r.height/p.h):0;
    const px=Math.floor(s?p.w/2+(x-r.left-r.width/2)/s:(x-r.left)/r.width*p.w),py=Math.floor(s?p.h/2+(y-r.top-r.height/2)/s:(y-r.top)/r.height*p.h);
    if(px<0||py<0||px>=p.w||py>=p.h)continue;
    const o=(py*p.w+px)*4;if(p.d[o+3]>128)nilai=[p.d[o],p.d[o+1],p.d[o+2]];
   }
   if(nilai){terang(...nilai)<150?gelap++:cerah++;const n=nilai.map(v=>Math.round(v)).join();warna[n]=(warna[n]||0)+1}
  }
  if(!gelap&&!cerah)return;
  pesan.classList.toggle('di-gelap',!cerah);
  /* campuran: tepi krem; selain itu warna latar terbanyak */
  const tepi=cerah&&gelap?'':`rgb(${Object.entries(warna).sort((a,b)=>b[1]-a[1])[0][0]})`;
  tepi?pesan.style.setProperty('--tepi',tepi):pesan.style.removeProperty('--tepi');
 };
 /* dua frame: tunggu animasi scroll lain selesai menggambar dulu */
 const request=()=>{if(!queued){queued=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{check();latarPesan()}))}};
 if(!document.body.classList.contains('home')){
  let lastY=scrollY;
  addEventListener('scroll',()=>{
   const y=scrollY;
   header.classList.toggle('is-away',y>lastY&&y>120&&!document.querySelector('#navigation').classList.contains('open'));
   lastY=y;
  },{passive:true});
 }
 for(const type of ['scroll','resize','load','pageshow','click'])addEventListener(type,request,{passive:true});
 for(const type of ['transitionend','animationend'])document.addEventListener(type,request);
 /* cadangan: latar juga bisa berubah tanpa scroll (ganti cabang, menu, lingkaran membuka) */
 setInterval(request,350);
 check();latarPesan();
})();

/* Kurir di navbar: mundur sedikit, melaju, lalu diam. Selalu mulai dari posisi terakhir, jadi tidak pernah antre */
(()=>{
 const tombol=document.querySelector('.header-order'),motor=tombol?.querySelector('.kn-motor');
 if(!motor||!motor.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const q=s=>tombol.querySelector(s),atas=q('.kn-atas'),orang=q('.kn-orang'),roda=[...tombol.querySelectorAll('.kn-roda')],garis=[...q('.kn-garis').children];
 const HALUS='cubic-bezier(.22,1,.36,1)',TOTAL=720,bagian=[.17,.75];
 let jalan=[],aktif=false;
 const kini=(el,sifat)=>{const v=getComputedStyle(el)[sifat];return v==='none'?(sifat==='transform'?'translateX(0px)':v):v};
 const main=(el,kunci,ops)=>{const a=el.animate(kunci,{fill:'forwards',easing:HALUS,...ops});jalan.push(a);return a};
 const putar=el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return Math.atan2(m.b,m.a)*180/Math.PI};
 /* posisi sekarang dibaca dulu, baru animasi lama dibuang */
 const potret=()=>{const s={x:kini(motor,'transform'),a:putar(atas),o:putar(orang),r:roda.map(putar),g:garis.map(g=>[getComputedStyle(g).strokeDasharray,getComputedStyle(g).strokeDashoffset,getComputedStyle(g).opacity])};jalan.forEach(a=>a.cancel());jalan=[];return s};
 const rot=d=>`rotate(${d}deg)`;
 const melaju=()=>{
  const s=potret(),k=+getComputedStyle(tombol).getPropertyValue('--maju')||1,skala=760/motor.ownerSVGElement.getBoundingClientRect().width,px=n=>`translateX(${n*k*skala}px)`;
  main(motor,[{transform:s.x,easing:'ease-out'},{transform:px(-2.5),offset:bagian[0],easing:HALUS},{transform:px(8.5),offset:bagian[1],easing:'ease-in-out'},{transform:px(7.5)}],{duration:TOTAL,easing:'linear'});
  main(atas,[{transform:rot(s.a),easing:'ease-out'},{transform:rot(.6),offset:bagian[0],easing:'ease-out'},{transform:rot(-2.2),offset:.4,easing:'ease-in-out'},{transform:rot(0)}],{duration:TOTAL,easing:'linear'});
  main(orang,[{transform:rot(s.o),easing:'ease-out'},{transform:rot(-1.5),offset:bagian[0],easing:'ease-out'},{transform:rot(3),offset:.5,easing:'ease-in-out'},{transform:rot(1)}],{duration:TOTAL,easing:'linear'});
  roda.forEach((r,i)=>main(r,[{transform:rot(s.r[i]),easing:'ease-out'},{transform:rot(s.r[i]-18),offset:bagian[0],easing:HALUS},{transform:rot(s.r[i]+342)}],{duration:TOTAL,easing:'linear'}));
  garis.forEach((g,i)=>main(g,[{strokeDasharray:'1 1',strokeDashoffset:-1,opacity:1},{strokeDasharray:'1 1',strokeDashoffset:0,opacity:1}],{duration:260,delay:130+i*70,fill:'both'}));
 };
 const pulang=()=>{
  const s=potret();
  main(motor,[{transform:s.x},{transform:'translateX(0px)'}],{duration:420});
  main(atas,[{transform:rot(s.a)},{transform:rot(0)}],{duration:420});
  main(orang,[{transform:rot(s.o)},{transform:rot(0)}],{duration:420});
  roda.forEach((r,i)=>main(r,[{transform:rot(s.r[i])},{transform:rot(s.r[i]-50)}],{duration:420}));
  const t=garis[2];main(t,[{opacity:s.g[2][2]},{opacity:0}],{duration:220});
  garis.slice(0,2).forEach((g,i)=>main(g,[{strokeDasharray:'1 1',strokeDashoffset:s.g[i][1]},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:260}));
 };
 const mulai=()=>{if(!aktif){aktif=true;melaju()}},henti=()=>{if(aktif){aktif=false;pulang()}};
 let jeda;
 tombol.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mulai()});
 tombol.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!tombol.matches(':focus-visible'))henti()});
 tombol.addEventListener('focus',()=>{if(tombol.matches(':focus-visible'))mulai()});
 tombol.addEventListener('blur',()=>{if(!tombol.matches(':hover'))henti()});
 /* sentuh: satu tarikan gas, tautan tetap jalan tanpa ditunda */
 tombol.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clearTimeout(jeda);aktif=true;melaju();jeda=setTimeout(henti,900)});
 addEventListener('pageshow',e=>{if(e.persisted)henti()});
})();

/* Panggung menu: pilih lewat daftar, panah, tombol keyboard, atau geser */
(()=>{
 const stage=document.querySelector('.m-stage');if(!stage)return;
 const slides=[...stage.querySelectorAll('.m-slide')],tabs=[...stage.querySelectorAll('.m-index button')],list=stage.querySelector('.m-index');
 let at=0,startX=null;
 const show=i=>{
  at=(i+slides.length)%slides.length;
  slides.forEach((s,n)=>s.classList.toggle('is-on',n===at));
  tabs.forEach((t,n)=>t.setAttribute('aria-pressed',String(n===at)));
  stage.style.setProperty('--bg',slides[at].dataset.bg);
  stage.style.setProperty('--ink',slides[at].dataset.ink);
  list.scrollTo({left:tabs[at].offsetLeft-list.clientWidth/2+tabs[at].clientWidth/2,behavior:'smooth'});
 };
 tabs.forEach((t,i)=>t.addEventListener('click',()=>show(i)));
 stage.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>show(at+Number(b.dataset.step))));
 addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});
 stage.addEventListener('pointerdown',e=>{startX=e.target.closest('button,.m-index')?null:e.clientX});
 stage.addEventListener('pointerup',e=>{if(startX!==null&&Math.abs(e.clientX-startX)>50)show(at+(e.clientX<startX?1:-1));startX=null});
})();

/* Obrolan wedding: mengetik, terkirim, dibaca, lalu dibalas */
(()=>{
 const phone=document.querySelector('.w-phone');
 if(!phone||!document.documentElement.classList.contains('motion'))return;
 const thread=phone.querySelector('.w-thread'),typing=phone.querySelector('.w-typing'),draft=phone.querySelector('.w-draft');
 const status=phone.querySelector('.w-status'),send=phone.querySelector('.w-go'),messages=[...phone.querySelectorAll('.w-msg')];
 let run=0;
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 const bottom=()=>thread.scrollTo({top:thread.scrollHeight,behavior:'smooth'});
 const busy=on=>{typing.hidden=!on;status.textContent=on?'sedang mengetik…':'online';status.classList.toggle('is-typing',on)};
 async function play(){
  const id=++run,stale=()=>id!==run;
  phone.classList.add('is-playing');
  messages.forEach(m=>m.classList.remove('show','read','loved'));
  draft.textContent='';draft.classList.remove('is-writing');busy(false);
  await wait(500);
  for(const message of messages){
   if(stale())return;
   const text=message.querySelector('p').textContent.trim();
   if(message.classList.contains('me')){
    /* pesan kita diketik dulu di kolom bawah */
    draft.classList.add('is-writing');
    for(const letter of text){draft.textContent+=letter;await wait(38);if(stale())return}
    await wait(250);if(stale())return;
    draft.textContent='';draft.classList.remove('is-writing');
    send.classList.remove('is-sending');void send.offsetWidth;send.classList.add('is-sending');
    message.classList.add('show');bottom();
    await wait(600);if(stale())return;
    message.classList.add('read');
    if(message.querySelector('.w-react')){await wait(350);if(stale())return;message.classList.add('loved')}
    await wait(300);
   }else{
    thread.append(typing);busy(true);bottom();
    await wait(Math.min(1300,500+text.length*16));if(stale())return;
    busy(false);message.classList.add('show');bottom();
    await wait(message.classList.contains('card')?250:550);
   }
  }
 }
 phone.querySelector('.w-replay').addEventListener('click',play);
 phone.classList.add('is-playing');
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();play()}},{threshold:.45}).observe(phone);
})();
