'use strict';
(()=>{
const pm=document.querySelector('.pm');if(!pm)return;
const $=s=>pm.querySelector(s),$$=s=>[...pm.querySelectorAll(s)];
const tenang=matchMedia('(prefers-reduced-motion: reduce)');
const HALUS='cubic-bezier(.22,1,.36,1)',KELUAR='cubic-bezier(.33,0,.67,1)',TULIS='cubic-bezier(.45,.05,.35,1)';

/* ---------- Pilih kedai: satu rangkaian, selalu berakhir di pilihan terakhir ---------- */
const tombol=$$('.pm-kedai button'),tautan=$$('.pm-app a'),nama=$$('.pm-nama'),tas=$('.pm-tas'),struk=$('.pm-struk'),garis=$('.pm-tulis path'),suara=$('.pm-suara');
const panjang=new Map([garis,...$$('.pm-lingkar path')].map(p=>[p,Math.ceil(p.getTotalLength())+2]));
let aktif=pm.dataset.branch,jalan=[];
const main=(el,kunci,durasi,jeda=0,easing=HALUS)=>{const a=el.animate(kunci,{duration:durasi,delay:jeda,easing,fill:'backwards'});jalan.push(a);return a};
const gores=(p,dari,ke,durasi,jeda,easing)=>{const l=panjang.get(p);return main(p,[{strokeDasharray:`${l} ${l}`,strokeDashoffset:dari*l},{strokeDasharray:`${l} ${l}`,strokeDashoffset:ke*l}],durasi,jeda,easing)};
/* tulisan tangan: tiap baris dibuka miring dari kiri; mask hanya ada selama menulis */
const tulis=(el,jeda)=>[...el.children].forEach((baris,i)=>{
 baris.classList.add('menulis');
 const a=main(baris,[{maskPosition:'100% 0',webkitMaskPosition:'100% 0'},{maskPosition:'0% 0',webkitMaskPosition:'0% 0'}],el.children.length>1?270:400,jeda+i*190,TULIS);
 a.onfinish=()=>baris.classList.remove('menulis');
});
function pilih(id){
 if(id===aktif)return;
 const lama=tombol.find(b=>b.dataset.branch===aktif),baru=tombol.find(b=>b.dataset.branch===id),arah=tombol.indexOf(baru)>tombol.indexOf(lama)?-1:1;
 /* posisi saat ini dicatat dulu, jadi ganti cepat menyambung dari sana, bukan melompat */
 const posisi=el=>getComputedStyle(el).transform,dari={tas:posisi(tas),struk:posisi(struk),lama:posisi(lama.querySelector('img')),baru:posisi(baru.querySelector('img'))};
 const lingkarLama=lama.querySelector('path'),sisa=(parseFloat(getComputedStyle(lingkarLama).strokeDashoffset)||0)/panjang.get(lingkarLama);
 jalan.forEach(a=>a.cancel());jalan=[];nama.forEach(n=>[...n.children].forEach(b=>b.classList.remove('menulis')));
 /* keadaan akhir dipasang seketika: tautan, struk, dan pilihan tidak pernah berbeda */
 aktif=id;pm.dataset.branch=id;
 const label=baru.querySelector('b').textContent;
 tombol.forEach(b=>b.setAttribute('aria-pressed',String(b===baru)));
 tautan.forEach(a=>{a.href=a.dataset[id];a.setAttribute('aria-label',`${a.dataset.layanan}, kedai ${label}, buka di tab baru`)});
 const teksLama=nama.find(n=>n.classList.contains('is-on')),teksBaru=nama.find(n=>n.dataset.branch===id);
 nama.forEach(n=>n.classList.toggle('is-on',n===teksBaru));
 suara.textContent=`Kedai ${label} dipilih.`;
 if(tenang.matches){main(teksBaru,[{opacity:0},{opacity:1}],160);return}
 main(lama.querySelector('.pm-lingkar'),[{opacity:1},{opacity:1,offset:.6},{opacity:0}],220,0,'linear');
 gores(lingkarLama,sisa,1,220,0,KELUAR);
 main(lama.querySelector('img'),[{transform:dari.lama},{transform:'none'}],220);
 gores(baru.querySelector('path'),1,0,570,80,TULIS);
 main(baru.querySelector('img'),[{transform:dari.baru},{transform:'translateY(-3px) scale(1.035)',offset:.45},{transform:'none'}],560,80,'ease-in-out');
 main(tas,[{transform:dari.tas,easing:'cubic-bezier(.3,.1,.3,1)'},{transform:`translateY(-5px) rotate(${1.5*arah}deg)`,offset:.34,easing:'ease-in-out'},{transform:`translateY(-1px) rotate(${-.7*arah}deg)`,offset:.7,easing:'ease-in-out'},{transform:'none'}],800,60,'linear');
 main(struk,[{transform:dari.struk,easing:'cubic-bezier(.3,.1,.3,1)'},{transform:`rotate(${-4.2*arah}deg)`,offset:.36,easing:'ease-in-out'},{transform:`rotate(${2*arah}deg)`,offset:.72,easing:'ease-in-out'},{transform:'none'}],740,180,'linear');
 main(teksLama,[{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],190,0,'linear');
 tulis(teksBaru,300);
 gores(garis,1,0,220,690,TULIS);
}
tombol.forEach(b=>b.addEventListener('click',()=>pilih(b.dataset.branch)));

/* ---------- Kurir: roda menapak di garis jalan yang sama dengan batas warnanya ---------- */
const jalur=$('.pm-garis'),wadah=$('.pm-jalan'),kurir=$('.pm-kurir'),badan=kurir.querySelector('img'),roda=$$('.pm-roda'),angin=$('.pm-angin');
/* ukuran di gambar kurir, dalam satuan artwork 1748 px */
const ART={lebar:1748,belakang:[385,1360],depan:[1537,1363],jari:210};
const VB=[1440,150],N=720;
/* contoh titik jalan cukup diambil sekali dalam satuan viewBox */
const total=jalur.getTotalLength(),titik=Array.from({length:N+1},(_,i)=>{const p=jalur.getPointAtLength(total*i/N);return [p.x/VB[0],p.y/VB[1]]});
let X=[],Y=[],S=[],lebar=0,k=0,jari=0,sumbu=0,atas=0,mulai=0,selesai=1;
function ukur(){
 const r=wadah.getBoundingClientRect();lebar=r.width;atas=r.top+scrollY;
 const w=kurir.offsetWidth;k=w/ART.lebar;jari=ART.jari*k;sumbu=Math.hypot(ART.depan[0]-ART.belakang[0],ART.depan[1]-ART.belakang[1])*k;
 /* titik jalan dalam px layar, digeser sejauh jari-jari roda sepanjang garis normal: lintasan as roda */
 const x=titik.map(t=>t[0]*lebar),y=titik.map(t=>t[1]*r.height);X=[];Y=[];S=[];
 /* disambung lurus ke luar layar supaya bisa masuk dan keluar */
 const m0=(y[1]-y[0])/(x[1]-x[0]),m1=(y[N]-y[N-1])/(x[N]-x[N-1]);
 x.unshift(-2*w);y.unshift(y[0]-m0*2*w);x.push(lebar+2*w);y.push(y[y.length-1]+m1*2*w);
 for(let i=0;i<x.length;i++){const a=Math.max(0,i-1),b=Math.min(x.length-1,i+1);let dx=x[b]-x[a],dy=y[b]-y[a];if(i===1){dx=x[2]-x[1];dy=y[2]-y[1]}if(i===x.length-2){dx=x[i]-x[i-1];dy=y[i]-y[i-1]}
  const l=Math.hypot(dx,dy);X.push(x[i]+dy/l*jari);Y.push(y[i]-dx/l*jari);S.push(i?S[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]):0)}
 const vh=innerHeight,maks=document.documentElement.scrollHeight-vh,tengah=atas+r.height/2;
 mulai=Math.max(0,tengah-vh*.94);selesai=Math.max(mulai+160,Math.min(maks,tengah-vh*.24));
}
const cari=(A,v)=>{let a=0,b=A.length-1;while(b-a>1){const m=a+b>>1;A[m]>v?b=m:a=m}return a};
const diX=x=>{const i=cari(X,x),f=(x-X[i])/(X[i+1]-X[i]);return [x,Y[i]+(Y[i+1]-Y[i])*f,S[i]+(S[i+1]-S[i])*f]};
function depan(p){ /* as depan: titik di lintasan yang sejarak sumbu roda */
 let a=p[0],b=p[0]+sumbu*1.02;
 for(let i=0;i<22;i++){const m=(a+b)/2,q=diX(m);Math.hypot(q[0]-p[0],q[1]-p[1])<sumbu?a=m:b=m}
 return diX((a+b)/2);
}
const dasar=Math.atan2(ART.depan[1]-ART.belakang[1],ART.depan[0]-ART.belakang[0]);
function gambar(p,laju){
 const w=ART.lebar*k,kiri=w*.46,kanan=lebar-w*.92,x=kiri+(kanan-kiri)*p;
 const r=diX(x),f=depan(r),sudut=Math.atan2(f[1]-r[1],f[0]-r[0])-dasar;
 kurir.style.transform=`translate(${(r[0]-ART.belakang[0]*k).toFixed(2)}px,${(r[1]-ART.belakang[1]*k).toFixed(2)}px) rotate(${sudut.toFixed(5)}rad)`;
 roda[0].style.rotate=`${(r[2]/jari).toFixed(4)}rad`;roda[1].style.rotate=`${(f[2]/jari).toFixed(4)}rad`;
 const v=Math.min(1,Math.abs(laju)/260);
 badan.style.translate=`0 ${(Math.sin(r[2]/(jari*2.6))*1.1*v).toFixed(2)}px`;
 angin.style.opacity=(laju>0?v*.95:0).toFixed(2);
}
const sasaran=()=>Math.min(1,Math.max(0,(scrollY-mulai)/(selesai-mulai)));
let p=-.1,vp=0,laju=0,akhir=0,bergerak=false,tampak=true;
/* pegas teredam kritis: mulai pelan, menyusul scroll, lalu berhenti tanpa memantul */
const OMEGA=7.5;
function langkah(t){
 const dt=Math.min(.05,(t-akhir)/1000||.016);akhir=t;
 const tuju=sasaran(),d=p-tuju,e=Math.exp(-OMEGA*dt),c=vp+OMEGA*d;
 p=tuju+(d+c*dt)*e;vp=(vp-OMEGA*c*dt)*e;
 if(Math.abs(p-tuju)<.0004&&Math.abs(vp)<.004){p=tuju;vp=laju=0;gambar(p,0);bergerak=false;return}
 laju=vp*(lebar-ART.lebar*k*1.38);
 gambar(p,laju);requestAnimationFrame(langkah);
}
const gerak=()=>{if(!bergerak&&tampak&&!tenang.matches){bergerak=true;akhir=performance.now();requestAnimationFrame(langkah)}};
function pasang(){ukur();if(tenang.matches){p=.8;gambar(p,0)}else{gambar(p,laju);gerak()}pm.classList.add('siap')}
pasang();
addEventListener('scroll',gerak,{passive:true});
new IntersectionObserver(([e])=>{tampak=e.isIntersecting;gerak()},{rootMargin:'160px'}).observe(wadah);
/* tinggi konten, lebar layar, orientasi, font, dan foto semuanya berujung pada ukuran section */
let antre=0;const ulang=()=>{cancelAnimationFrame(antre);antre=requestAnimationFrame(pasang)};
const pantau=new ResizeObserver(ulang);pantau.observe(pm);pantau.observe(document.body);
addEventListener('resize',ulang);tenang.addEventListener('change',ulang);

/* pembuka: pilihan pertama dilingkari dan namanya ditulis, sekali saja */
if(!tenang.matches){gores(tombol[0].querySelector('path'),1,0,700,350,TULIS);tulis(nama[0],600);gores(garis,1,0,240,980,TULIS)}
})();
