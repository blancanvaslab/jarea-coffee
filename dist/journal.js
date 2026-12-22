'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const motion=document.documentElement.classList.contains('motion');

/* ===== Mau baca apa? Satu judul aktif; CSS transition yang menangani perpindahan, jadi bisa disela kapan saja ===== */
const daftar=$('.a-daftar'),baris=$$('.a-baris'),sempit=matchMedia('(max-width:760px)');
let kini=0,minta=0;
const siap=img=>img.complete&&img.naturalWidth?Promise.resolve():img.decode().catch(()=>{});
function pilih(i){
 const urutan=++minta;
 if(i===kini)return;
 /* foto lama bertahan sampai foto baru siap; permintaan yang sudah basi diabaikan */
 siap(baris[i].querySelector('img')).then(()=>{
  if(urutan!==minta)return;
  daftar.dataset.arah=i>kini?'turun':'naik';
  kini=i;tandai();
 });
}
const tandai=()=>baris.forEach((b,k)=>{b.classList.toggle('is-on',k===kini);if(sempit.matches)b.querySelector('.a-judul').setAttribute('aria-expanded',String(k===kini))});

/* HP: baris yang diketuk tetap di tempatnya walau baris di atasnya menutup */
let jangkar=null;
const luruskan=()=>{
 if(!jangkar)return;
 const geser=jangkar.el.getBoundingClientRect().top-jangkar.atas;
 if(Math.abs(geser)>.5)scrollBy({top:geser,behavior:'instant'});
};
/* ResizeObserver berjalan setelah tata letak dan sebelum gambar, jadi koreksinya tidak pernah terlihat */
const ukur=new ResizeObserver(luruskan);
baris.forEach(b=>ukur.observe(b));
let lepas;
function tahan(el){jangkar={el,atas:el.getBoundingClientRect().top};clearTimeout(lepas);lepas=setTimeout(()=>{jangkar=null},620)}
for(const t of ['touchmove','wheel'])addEventListener(t,()=>{jangkar=null},{passive:true});
function buka(i){tahan(baris[i]);minta++;kini=kini===i?-1:i;tandai()}

let penunjuk='mouse';
addEventListener('pointerdown',e=>{penunjuk=e.pointerType},{capture:true,passive:true});
addEventListener('keydown',()=>{penunjuk='keyboard'},{capture:true});
baris.forEach((b,i)=>{
 const judul=b.querySelector('.a-judul');
 judul.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!sempit.matches)pilih(i)});
 judul.addEventListener('focus',()=>{if(!sempit.matches&&penunjuk==='keyboard')pilih(i)});
 judul.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(sempit.matches){e.preventDefault();buka(i)}
  else if(penunjuk==='touch'&&i!==kini){e.preventDefault();pilih(i)}
 });
 judul.addEventListener('keydown',e=>{if(e.key===' '&&sempit.matches){e.preventDefault();buka(i)}});
});
function mode(){
 baris.forEach((b,i)=>{
  const judul=b.querySelector('.a-judul');
  if(sempit.matches){judul.setAttribute('role','button');judul.setAttribute('aria-controls','pratinjau-'+i)}
  else for(const a of ['role','aria-controls','aria-expanded'])judul.removeAttribute(a);
 });
 if(!sempit.matches&&kini<0)kini=0;
 tandai();
}
sempit.addEventListener('change',mode);mode();

/* ===== Masih mau baca? Kartu foto bertingkat, saring, dan muat bertahap =====
   Tiap kelompok 6 kartu dibagi ke kolom yang tingginya sama: satu kartu tinggi = dua kartu pendek.
   Jumlah kartu bebas; kolom berkurang kalau kartunya lebih sedikit dari kolomnya. */
const wadah=$('.ar-daftar'),isi=$$('.ar-item'),tombol=$$('.ar-saring button'),lagi=$('.ar-lagi'),status=$('.ar-status'),PER=Number(wadah.dataset.per);
const tetikus=matchMedia('(hover:hover) and (pointer:fine)');
let kategori='',batas=PER,tampak=isi.filter(x=>!x.hidden),urut=0,lebarLama=0;

/* berapa satuan tinggi per kolom, dan berapa kartu yang jadi tinggi */
function bagi(n,k){
 let pilihan=null;
 for(let u=1;u<=n+1;u++){
  const t=k*u-n;
  if(t<0||t>n||t>k*Math.floor(u/2))continue;
  const nilai=Math.abs(t-n/3);
  if(!pilihan||nilai<pilihan.nilai)pilihan={u,t,nilai};
 }
 return pilihan;
}
function kelompok(kartu,k,genap){
 const n=kartu.length,{u,t}=bagi(n,k),kolom=Array.from({length:k},()=>[]),jatah=Array(k).fill(0);
 /* judul panjang didahulukan, lalu foto yang cocok dipotong tegak */
 const nilai=x=>{const p=x.querySelector('b').textContent.length;return (p>44?p*10:0)+Number(x.dataset.bobot)*50+p/100};
 const besar=new Set([...kartu].sort((a,b)=>nilai(b)-nilai(a)).slice(0,t));
 const giliran=[...Array(k).keys()].sort((a,b)=>((a+genap)%2?0:1)-((b+genap)%2?0:1)||a-b);
 for(let i=0,sisa=t;sisa>0;i=(i+1)%k){const c=giliran[i];if(jatah[c]<Math.floor(u/2)){jatah[c]++;sisa--}}
 const slot=[];
 jatah.forEach((j,c)=>{
  const pola=[...Array(j).fill(2),...Array(u-2*j).fill(1)];if((c+genap)%2===0)pola.reverse();
  let y=0;pola.forEach(b=>{slot.push({c,y,b});y+=b});
 });
 slot.sort((a,b)=>a.y-b.y||a.c-b.c);
 const kecil=kartu.filter(x=>!besar.has(x)),tinggi=kartu.filter(x=>besar.has(x));
 slot.forEach(s=>kolom[s.c].push({x:(s.b===2?tinggi:kecil).shift(),b:s.b}));
 return {kolom,u};
}
/* hitung semua posisi untuk lebar tertentu; tinggi minimum diukur dari teksnya sendiri */
function hitung(kartu){
 const W=wadah.clientWidth,n=kartu.length,k=Math.min(n,innerWidth>=(tetikus.matches?1000:1200)?4:innerWidth>=600?2:1),sela=W>=1100?20:W>=560?18:16,w=(W-sela*(k-1))/k;
 const kel=[];for(let i=0;i<n;i+=PER)kel.push(kartu.slice(i,i+PER));
 if(kel.length>1&&kel.at(-1).length<k){const ekor=kel.pop();kel.push(kel.pop().concat(ekor))}
 const rencana=kel.map((g,i)=>k===1?{kolom:[g.map(x=>({x,b:Number(x.dataset.bobot)||x.classList.contains('panjang')?1.25:1}))],u:2}:kelompok(g,k,i%2));
 wadah.classList.remove('gerak');
 const lama=kartu.map(x=>x.style.width);
 rencana.forEach(r=>r.kolom.flat().forEach(({x,b})=>{x.classList.toggle('tinggi',b>1);x.style.width=w+'px'}));
 const ukuran=new Map(kartu.map(x=>{const a=x.firstElementChild,g=getComputedStyle(a);return [x,{min:x.querySelector('.ar-kat').offsetHeight+x.querySelector('.ar-teks').offsetHeight+parseFloat(g.paddingTop)+parseFloat(g.paddingBottom)+parseFloat(g.rowGap),turun:x.querySelector('.ar-lanjut').offsetHeight-2}]}));
 kartu.forEach((x,i)=>{x.style.width=lama[i]});
 const hasil=new Map();let atas=0;
 rencana.forEach(({kolom,u},i)=>{
  const satuan=w*(k===1?1.04:u===1?1.36:1.17),mundur=c=>i===0&&k>1&&c%2?Math.round(w*.13):0;
  const susunan=kolom.map((isiKolom,c)=>isiKolom.map(({x,b},j)=>({x,b:b===1&&isiKolom.length>1&&k>1?1+((j+c/2)%2<1?.03:-.03):b,h:Math.max(ukuran.get(x).min,satuan*b+(b===2?sela:0))})));
  const jumlah=s=>s.reduce((a,o)=>a+o.h,0)+sela*(s.length-1);
  /* semua kolom berakhir di garis yang sama; sisa ruang dibagi ke kartunya */
  const dasar=Math.max(...susunan.map((s,c)=>jumlah(s)+mundur(c)-(mundur(c)&&s.every(o=>o.h>ukuran.get(o.x).min+mundur(c))?mundur(c):0)));
  susunan.forEach((s,c)=>{
   const ruang=dasar-mundur(c)-sela*(s.length-1);let bebas=s,sisa=ruang;
   /* kartu yang butuh tempat lebih dapat ukuran minimumnya, lainnya berbagi menurut bobot */
   for(;;){const total=bebas.reduce((a,o)=>a+o.b,0),sempitnya=bebas.filter(o=>sisa*o.b/total<ukuran.get(o.x).min);if(!sempitnya.length||sempitnya.length===bebas.length){bebas.forEach(o=>o.h=k===1?o.h:sisa*o.b/total);break}sempitnya.forEach(o=>{o.h=ukuran.get(o.x).min;sisa-=o.h});bebas=bebas.filter(o=>!sempitnya.includes(o))}
   let y=atas+mundur(c);s.forEach(o=>{hasil.set(o.x,{x:c*(w+sela),y,w,h:o.h,turun:ukuran.get(o.x).turun});y+=o.h+sela});
  });
  atas+=dasar+sela;
 });
 return {hasil,tinggi:atas-sela};
}
const pasang=(x,p)=>{x.style.translate=`${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`;x.style.width=p.w.toFixed(2)+'px';x.style.height=p.h.toFixed(2)+'px';x.style.setProperty('--turun',p.turun+'px')};
function tata(gerak,baru=[]){
 const {hasil,tinggi}=hitung(tampak);
 baru.forEach(x=>pasang(x,hasil.get(x)));
 void wadah.offsetHeight;
 wadah.classList.toggle('gerak',gerak);
 hasil.forEach((p,x)=>pasang(x,p));wadah.style.height=tinggi.toFixed(2)+'px';
}
const lembut='cubic-bezier(.22,1,.36,1)',jeda=ms=>new Promise(r=>setTimeout(r,ms));
/* kartu yang tidak cocok memudar dulu, baru sisanya berpindah; klik baru membatalkan urutan lama */
async function saring(){
 const ini=++urut,cocok=isi.filter(x=>!kategori||x.dataset.cat===kategori),nanti=cocok.slice(0,batas);
 lagi.hidden=cocok.length<=batas;
 tombol.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===kategori)));
 status.textContent=`${nanti.length} dari ${cocok.length} bacaan${kategori?' tentang '+kategori:''}`;
 const pergi=isi.filter(x=>!x.hidden&&!nanti.includes(x));
 if(motion&&pergi.length){
  pergi.forEach(x=>{x.inert=true;x.animate([{opacity:getComputedStyle(x).opacity},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'})});
  await jeda(190);if(ini!==urut)return [];
 }
 isi.forEach(x=>{if(!nanti.includes(x)){x.hidden=true;x.getAnimations().forEach(a=>{if(!(a instanceof CSSTransition))a.cancel()})}});
 const baru=nanti.filter(x=>x.hidden),kembali=nanti.filter(x=>x.inert);
 nanti.forEach(x=>{x.hidden=false;x.inert=false});tampak=nanti;tata(motion,baru);
 if(motion){
  baru.forEach((x,i)=>x.animate([{opacity:0,scale:.97},{opacity:1,scale:1}],{duration:420,delay:140+Math.min(i,5)*40,easing:lembut,fill:'backwards'}));
  kembali.forEach(x=>{const o=getComputedStyle(x).opacity;x.getAnimations().forEach(a=>{if(!(a instanceof CSSTransition))a.cancel()});x.animate([{opacity:o},{opacity:1}],{duration:240})});
 }
 return baru;
}
tombol.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.cat===kategori)return;kategori=b.dataset.cat;batas=PER;saring()}));
lagi.addEventListener('click',async()=>{batas+=PER;const baru=await saring();if(penunjuk==='keyboard')baru[0]?.querySelector('a').focus({preventScroll:false})});
wadah.classList.add('susun');tata(false);
new ResizeObserver(()=>{if(wadah.clientWidth!==lebarLama){lebarLama=wadah.clientWidth;tata(false)}}).observe(wadah);
document.fonts?.ready.then(()=>tata(false));

/* Selipan merah digambar saat masuk layar */
const selipan=$('.j-break');
new IntersectionObserver((d,o)=>{if(d.some(e=>e.isIntersecting)){selipan.classList.add('is-shown');o.disconnect()}},{rootMargin:'0px 0px -12% 0px'}).observe(selipan);
})();
