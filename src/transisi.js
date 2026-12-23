'use strict';
/* Kemasan berpindah dari katalog Shop ke halaman detail dan sebaliknya (View Transitions antar dokumen).
   Dimuat tanpa defer: pagereveal terjadi sebelum gambar pertama. Browser tanpa dukungan memakai navigasi biasa. */
(()=>{
 const html=document.documentElement,shop=location.pathname==='/shop/',KUNCI='jarea-pindah',POSISI='jarea-shop-y';
 let klik='';
 const simpan=v=>{try{v?sessionStorage.setItem(KUNCI,JSON.stringify(v)):sessionStorage.removeItem(KUNCI)}catch{}};
 const ambil=()=>{try{return JSON.parse(sessionStorage.getItem(KUNCI))}catch{return null}};
 const thumb=path=>[...document.querySelectorAll('[data-gambar]')].find(a=>a.pathname===path)?.querySelector('img');
 /* tiap produk punya nama sendiri, jadi kemasan produk lain tidak mungkin ikut terbang */
 const namai=(img,path)=>{img.style.viewTransitionName='kemasan-'+path.split('/')[2];img.style.viewTransitionClass='kemasan'};
 const terlihat=el=>{const r=el?.getBoundingClientRect();return !!r&&r.width>0&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>r.height*.35};
 const bersih=()=>{html.classList.remove('pindah','masuk','balik','sama','tanpa-kemasan');document.querySelectorAll('.dipilih').forEach(e=>e.classList.remove('dipilih'));document.querySelectorAll('[data-gambar] img').forEach(i=>i.style.viewTransitionName='')};

 addEventListener('pageswap',e=>{
  simpan(null);
  if(shop)try{sessionStorage.setItem(POSISI,Math.round(scrollY))}catch{}
  if(!e.viewTransition)return;
  let ke=klik;try{ke=new URL(e.activation.entry.url).pathname}catch{}
  if(shop){
   const img=thumb(ke);if(!img)return;
   const ada=terlihat(img);if(ada)namai(img,ke);
   simpan({dari:'/shop/',ke,ada});
  }else if(ke==='/shop/'){
   const ada=terlihat(document.querySelector('.dp-kemasan'));
   html.classList.add('pindah');html.classList.toggle('tanpa-kemasan',!ada);
   simpan({dari:location.pathname,ke,ada});
  }
 });

 addEventListener('pagereveal',e=>{
  bersih();
  const p=ambil(),vt=e.viewTransition;simpan(null);
  if(!vt)return;
  html.classList.add('lewat-vt');
  if(p?.ke!==location.pathname)return;
  /* mundur ke Shop: browser baru memulihkan scroll sesudah ini, padahal posisi kemasan dibutuhkan sekarang */
  let mundur=false;try{mundur=navigation.activation.navigationType==='traverse'}catch{}
  if(shop&&mundur&&!scrollY){let y=0;try{y=+sessionStorage.getItem(POSISI)||0}catch{}if(y)scrollTo({top:y,behavior:'instant'})}
  if(shop){const img=thumb(p.dari);if(p.ada&&terlihat(img))namai(img,p.dari)}
  html.classList.add('pindah',shop?'balik':'masuk');
  html.classList.toggle('sama',!!(shop?thumb(p.dari)?.closest('[data-sama]'):document.querySelector('.dp[data-sama]')));
  /* scroll katalog dipulihkan: header langsung di keadaan tersembunyinya, tidak ikut bergerak */
  const kepala=document.querySelector('header.topbar');
  if(shop&&scrollY>120&&kepala){kepala.style.transition='none';kepala.classList.add('is-away');requestAnimationFrame(()=>requestAnimationFrame(()=>kepala.style.transition=''))}
  /* scroll di tengah animasi: langsung ke keadaan akhir */
  const lewati=()=>vt.skipTransition();
  /* klik di tengah animasi: elemen yang sedang dianimasikan belum bisa menerima klik, jadi diteruskan */
  let tekan=false;
  const turun=()=>{tekan=true;lewati()};
  const teruskan=ev=>{if(!tekan)return;lepas();if(ev.target===html&&ev.isTrusted)document.elementFromPoint(ev.clientX,ev.clientY)?.closest('a,button')?.click()};
  const lepas=()=>{removeEventListener('pointerdown',turun);removeEventListener('click',teruskan)};
  addEventListener('wheel',lewati,{passive:true});addEventListener('touchmove',lewati,{passive:true});
  addEventListener('pointerdown',turun);addEventListener('click',teruskan);
  vt.finished.catch(()=>{}).then(()=>{removeEventListener('wheel',lewati);removeEventListener('touchmove',lewati);if(!tekan)lepas();bersih()});
 });
 addEventListener('pageshow',e=>{if(e.persisted&&!('onpagereveal' in window))bersih()});

 const biasa=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented;
 addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a||!biasa(e))return;
  klik=a.pathname;
  if(shop)thumb(a.pathname)?.closest('.sk-produk,.sk-hijau').classList.add('dipilih');
  else if(a.matches('.dp-kembali')){
   /* datang dari Shop: mundur di riwayat, supaya posisi scroll katalog kembali */
   let dariShop=false;
   try{const n=navigation.entries()[navigation.currentEntry.index-1];dariShop=!!n&&new URL(n.url).pathname==='/shop/'}
   catch{try{dariShop=history.length>1&&new URL(document.referrer).pathname==='/shop/'&&new URL(document.referrer).origin===location.origin}catch{}}
   if(dariShop){e.preventDefault();history.back()}
  }
 });

 /* gambar detail disiapkan saat ada niat: hover, fokus, atau sentuh */
 if(shop){
  const sudah=new Set();
  const siapkan=e=>{
   const a=e.target.closest?.('.sk-produk,.sk-hijau')?.querySelector('[data-gambar]');
   if(!a||!e.target.closest('a')||sudah.has(a))return;
   sudah.add(a);
   const l=document.createElement('link');l.rel='prefetch';l.href=a.href;document.head.append(l);
   a.dataset.gambar.split(' ').forEach(u=>{const i=new Image();i.src=u;i.decode?.().catch(()=>{})});
  };
  for(const t of ['pointerover','pointerdown','focusin'])addEventListener(t,siapkan,{passive:true});
 }
})();
