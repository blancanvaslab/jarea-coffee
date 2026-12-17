'use strict';
const toggle=document.querySelector('.nav-toggle');
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));document.querySelector('#navigation').classList.toggle('open',open)});
const search=document.querySelector('#search'),category=document.querySelector('#category');
function filter(){const q=search.value.trim().toLocaleLowerCase('id');let count=0;document.querySelectorAll('.filter-item').forEach(item=>{item.hidden=!(item.dataset.name.includes(q)&&(category.value==='all'||item.dataset.category===category.value));if(!item.hidden)count++});document.querySelector('#result-count').textContent=`${count} pilihan ditampilkan`;document.querySelector('.empty').hidden=count!==0}
if(search){search.addEventListener('input',filter);category.addEventListener('change',filter);filter()}
/* Muncul saat masuk layar, dan header menyingkir saat scroll turun. */
if(document.documentElement.classList.contains('motion')){
 const seen=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');seen.unobserve(e.target)}}),{threshold:.15});
 document.querySelectorAll('[data-reveal],.wordmark').forEach(el=>seen.observe(el));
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
 /* dua frame: tunggu animasi scroll lain selesai menggambar dulu */
 const request=()=>{if(!queued){queued=true;requestAnimationFrame(()=>requestAnimationFrame(check))}};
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
 check();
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

/* Pesan minuman: ganti cabang, warna dan tautan ikut berganti */
(()=>{
 const stage=document.querySelector('.p-stage');if(!stage)return;
 const bag=stage.querySelector('.p-bag');
 stage.querySelectorAll('.p-picker button').forEach(button=>button.addEventListener('click',()=>{
  const id=button.dataset.branch;if(stage.dataset.branch===id)return;
  stage.dataset.branch=id;
  stage.querySelectorAll('.p-picker button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  stage.querySelectorAll('.p-list').forEach(l=>l.classList.toggle('is-on',l.dataset.branch===id));
  bag.classList.remove('swap');void bag.offsetWidth;bag.classList.add('swap');
 }));
 bag.addEventListener('animationend',()=>bag.classList.remove('swap'));
})();

/* Coffee Wedding: surat terbuka sendiri, hati beterbangan di tempat yang diketuk */
(()=>{
 const hero=document.querySelector('.w-hero');if(!hero)return;
 const box=hero.querySelector('.w-letterbox');
 const motion=document.documentElement.classList.contains('motion');
 const set=open=>{box.classList.toggle('is-open',open);box.setAttribute('aria-pressed',String(open))};
 const burst=(x,y,count)=>{
  if(!motion)return;
  for(let i=0;i<count;i++){
   const heart=document.createElement('i'),angle=Math.random()*Math.PI*2,far=60+Math.random()*150;
   heart.className='w-burst';heart.textContent='♥';heart.setAttribute('aria-hidden','true');
   heart.style.cssText=`left:${x}px;top:${y}px;font-size:${14+Math.random()*26}px;--x:${Math.cos(angle)*far}px;--y:${Math.sin(angle)*far-80}px;--a:${Math.random()*90-45}deg`;
   heart.addEventListener('animationend',()=>heart.remove());
   document.body.append(heart);
  }
 };
 box.addEventListener('click',()=>set(!box.classList.contains('is-open')));
 hero.addEventListener('click',e=>{if(e.target.closest('a'))return;const r=box.getBoundingClientRect();e.detail?burst(e.clientX,e.clientY,10):burst(r.left+r.width/2,r.top+r.height/2,14)});
 if(!motion)return;
 /* surat miring mengikuti kursor */
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const r=box.getBoundingClientRect();
  box.style.setProperty('--tx',`${Math.max(-8,Math.min(8,(e.clientX-r.left-r.width/2)/r.width*12))}deg`);
  box.style.setProperty('--ty',`${Math.max(-8,Math.min(8,-(e.clientY-r.top-r.height/2)/r.height*12))}deg`);
 });
 set(false);
 setTimeout(()=>set(true),1300);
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
