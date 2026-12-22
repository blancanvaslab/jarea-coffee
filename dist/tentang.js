'use strict';
/* Geometri Jarea City: dipakai peta di Beranda dan peta tiket di Tentang. build.py menempelkannya di depan home.js dan tentang.js. */
const KOTA=(()=>{
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const W=1840,H=893,PAD=240;
const S=[[1035,592],[1087,622],[1165,667],[1235,708],[1278,745],[1240,779],[1202,802],[1158,831]];             /* menuju Logam */
const up=[[870,630],[930,590],[990,550],[1047,512],[1100,477],[1147,440],[1192,399]];                         /* jalan utama ke timur laut */
const cross=[[925,283],[966,267],[1022,296],[1075,322],[1115,342],[1160,363]];
/* enam rute, masing-masing lewat jalan yang berbeda */
const ROUTES={
 me:{logam:[[560,820],[610,791],[665,762],[720,728],[790,682],[870,630],[930,592],[978,564],...S],
  talaga:[[560,820],[586,801],[590,770],[562,735],[535,710],[480,670],[427,627],[396,590],[392,555],[418,526],[455,506],[520,474],[570,442],[640,407],[690,383],[732,361],[775,340],[825,324],[885,296],...cross,[1196,380],[1232,366]]},
 alun:{logam:[[800,676],...up,[1225,371],[1262,342],[1310,341],[1365,367],[1420,385],[1465,405],[1497,430],[1517,460],[1521,500],[1500,555],[1465,600],[1420,635],[1367,675],[1320,712],[1275,752],[1240,779],[1202,802],[1158,831]],
  talaga:[[800,676],...up,[1232,366]]},
 dago:{logam:[[600,222],[650,247],[700,270],[750,294],[790,316],[835,319],[885,296],...cross,[1186,388],[1147,440],[1100,477],[1047,512],[1002,548],...S],
  talaga:[[600,222],[650,247],[700,270],[750,294],[790,316],[835,319],[885,296],[925,283],[985,255],[1040,227],[1070,212],[1100,203],[1140,204],[1180,217],[1255,247],[1298,268],[1312,290],[1277,323],[1251,347],[1236,360]]}
};
const END={me:{logam:-11,talaga:14},alun:{logam:-11,talaga:14},dago:{logam:-11,talaga:-12}};
const ANGKOT=[[515,180],[560,203],[650,247],[700,270],[750,294],[776,318],[762,342],[732,361],[690,383],[640,407],[570,442],[520,474],[455,506],[418,526],[392,555],[396,590],[427,627],[480,670],[535,710],[578,752],[566,806],[530,838],[440,890],[380,926]];
const SHOPS={logam:{x:1040,y:704,door:[1128,806],spark:[1040,640]},talaga:{x:1140,y:228,door:[1196,326],spark:[1140,150]}};
const NAMES={me:'Lokasiku',alun:'Alun-alun',dago:'Dago',logam:'Jarea Logam',talaga:'Jarea Talaga Bodas'};

/* lengkung halus melewati semua titik */
const curve=p=>p.reduce((d,c,i)=>{if(!i)return`M${c}`;const a=p[i-2]||p[i-1],b=p[i-1],e=p[i+1]||c,k=.15;return`${d}C${b[0]+(c[0]-a[0])*k} ${b[1]+(c[1]-a[1])*k} ${c[0]-(e[0]-b[0])*k} ${c[1]-(e[1]-b[1])*k} ${c[0]} ${c[1]}`},'');
const tracer=(pts,end=7)=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',curve(pts));
 const raw=el.getTotalLength(),step=4,lane=[],list=[];
 for(let s=0;s<=raw;s+=step){
  const q=el.getPointAtLength(s),a=el.getPointAtLength(Math.max(0,s-9)),b=el.getPointAtLength(Math.min(raw,s+9)),n=Math.hypot(b.x-a.x,b.y-a.y)||1,o=lerp(7,end,ease(clamp((s-raw+120)/120)));
  lane.push([q.x+(b.y-a.y)/n*o,q.y-(b.x-a.x)/n*o]);
 }
 /* bagi ulang supaya kecepatannya rata */
 let rest=0,length=0;list.push(lane[0]);
 for(let i=1;i<lane.length;i++){const [px,py]=lane[i-1],[qx,qy]=lane[i],n=Math.hypot(qx-px,qy-py);let at=step-rest;while(at<=n){list.push([lerp(px,qx,at/n),lerp(py,qy,at/n)]);at+=step}rest=n-(at-step);length+=n}
 return {d:'M'+list.map(p=>p.map(v=>v.toFixed(1))).join('L'),length,at(s){const f=Math.min(list.length-1.001,Math.max(0,s/step)),i=Math.floor(f),t=f-i;return [lerp(list[i][0],list[i+1][0],t),lerp(list[i][1],list[i+1][1],t)]},
  dir(s){const a=this.at(s-7),b=this.at(s+7),n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/n,(b[1]-a[1])/n]}};
};
return {W,H,PAD,ANGKOT,SHOPS,NAMES,ROUTES,END,tracer};
})();
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const motion=document.documentElement.classList.contains('motion');
const clamp=v=>Math.min(1,Math.max(0,v)),W=ms=>new Promise(r=>setTimeout(r,motion?ms:0));

/* ---------- 1. Rumah Jarea ---------- */
const rumah=$('.r-rumah'),dunia=$('.r-dunia'),panggung=$('.r-panggung'),cerita=$('.r-cerita');
const urut=['sangrai','bar','rak','meja'];
/* titik pusat (persen ilustrasi) dan seberapa dekat kameranya */
const kamera={sangrai:[48,35,2.05],bar:[32,50,1.95],rak:[62,31,2.25],meja:[59,59,2.05],kucing:[73.5,46,2.5]};
const kecil=()=>innerWidth<=900;
let langkah=0,zona=null,siap=null,terlihat=true;

const muat=()=>siap||=(async()=>{
 const imgs=$$('.r-dunia img[data-src]');
 imgs.forEach(i=>{i.src=kecil()&&i.dataset.kecil?i.dataset.kecil:i.dataset.src});
 await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
 rumah.classList.add('r-siap');
})();
if(document.readyState==='complete')setTimeout(muat,600);else addEventListener('load',()=>setTimeout(muat,600));

function arah(k){
 if(!k){dunia.style.transform='';return}
 const [x,y,s]=k,w=dunia.offsetWidth,h=dunia.offsetHeight;
 /* pusat bidang pandang: kanan di layar lebar, tengah panggung di HP */
 const cx=kecil()?panggung.clientWidth/2:rumah.clientWidth*.7-panggung.offsetLeft,cy=kecil()?panggung.clientHeight/2:panggung.offsetHeight/2;
 dunia.style.transform=`translate(${cx-dunia.offsetLeft-x/100*w*s}px,${cy-dunia.offsetTop-y/100*h*s}px) scale(${s})`;
}
const status=s=>{rumah.dataset.state=s};
function tampil(id){$$('[data-cerita]').forEach(a=>{a.hidden=a.dataset.cerita!==id})}

async function masuk(){
 if(rumah.dataset.state!=='luar')return;
 const n=++langkah;status('ketuk');
 await muat();if(n!==langkah)return;
 tampil('awal');
 if(kecil())panggung.scrollIntoView({behavior:motion?'smooth':'auto',block:'start'});
 await W(520);if(n!==langkah)return;
 if(motion)arah([31,60,kecil()?1.7:1.75]);
 await W(1050);if(n!==langkah)return;
 status('buka');
 await W(240);if(n!==langkah)return;
 arah();
 await W(1300);if(n!==langkah)return;
 status('dalam');cerita.focus({preventScroll:true});jadwal();
}
async function keluar(){
 const n=++langkah;pilih(null);
 status('tutup');await W(520);if(n!==langkah)return;
 status('luar');$('.r-salam .r-masuk').focus({preventScroll:true});jadwal();
}
let putar=0;
function pose(id,on){$(`[data-pose="${id}"]`).classList.toggle('is-b',on)}
function diam(){clearTimeout(putar);$$('.r-pose').forEach(p=>p.classList.remove('is-b'))}
/* sudut yang dipilih bergerak: tahan pose kedua, lalu kembali */
function hidup(id){
 if(!motion){pose(id,true);return}
 let ke=0;
 const ganti=()=>{const on=ke%2===0;pose(id,on);ke++;putar=setTimeout(ganti,on?2100:id==='kucing'?5200:2600)};
 putar=setTimeout(ganti,750);
}
function pilih(id){
 diam();zona=id;
 if(!id){delete rumah.dataset.zona;arah();return}
 rumah.dataset.zona=id;tampil(id);arah(kamera[id]);hidup(id);
}
$('.r-salam .r-masuk').addEventListener('click',masuk);
$('.r-pintu').addEventListener('click',masuk);
$('.r-pintu').addEventListener('pointerenter',muat);
$('.r-keluar').addEventListener('click',()=>{if(zona){pilih(null);tampil('awal');jadwal();return}keluar()});
$$('[data-zona].r-zona').forEach(b=>{
 b.addEventListener('click',()=>{if(rumah.dataset.state==='dalam')pilih(b.dataset.zona)});
 b.addEventListener('pointerenter',e=>{if(!zona&&e.pointerType==='mouse'){diam();pose(b.dataset.zona,true)}});
 b.addEventListener('pointerleave',()=>{if(!zona){diam();jadwal()}});
});
$('[data-ke]').addEventListener('click',()=>pilih('sangrai'));
const geser=d=>{const i=urut.indexOf(zona);pilih(urut[i<0?(d>0?0:urut.length-1):(i+d+urut.length)%urut.length])};
$$('[data-geser]').forEach(b=>b.addEventListener('click',()=>geser(+b.dataset.geser)));
rumah.addEventListener('keydown',e=>{
 if(rumah.dataset.state!=='dalam')return;
 if(e.key==='Escape')$('.r-keluar').click();
 else if(e.key==='ArrowRight')geser(1);else if(e.key==='ArrowLeft')geser(-1);
});
addEventListener('resize',()=>{if(zona)arah(kamera[zona])});
const label=new MutationObserver(()=>{$('.r-keluar').textContent=rumah.dataset.zona?'Lihat seisi kedai':'Balik ke luar'});
label.observe(rumah,{attributes:true,attributeFilter:['data-zona']});

/* kehidupan kecil: satu orang bergerak, jeda panjang, lalu yang lain */
let giliran=0,nanti=0;
function jadwal(){
 clearTimeout(nanti);if(!motion||!terlihat)return;
 nanti=setTimeout(()=>{
  const s=rumah.dataset.state;
  if(s==='luar'&&siap){$('.r-dada').classList.add('sapa');setTimeout(()=>$('.r-dada').classList.remove('sapa'),1500)}
  if(s==='dalam'&&!zona&&!$('.r-zona:hover')){const id=['meja','bar','sangrai'][giliran++%3];pose(id,true);putar=setTimeout(()=>pose(id,false),1700)}
  jadwal();
 },4200+Math.random()*2600);
}
new IntersectionObserver(([e])=>{terlihat=e.isIntersecting;rumah.classList.toggle('is-live',terlihat);if(terlihat){jadwal();if(zona)pilih(zona)}else{clearTimeout(nanti);diam()}},{threshold:.1}).observe(rumah);

/* ---------- 2. Petik ceri ---------- */
$('.r-ceri').addEventListener('click',e=>{
 const b=e.currentTarget,buka=b.getAttribute('aria-expanded')!=='true';
 b.setAttribute('aria-expanded',String(buka));b.setAttribute('aria-label',buka?'Kembalikan ceri ke ranting':'Petik ceri kopi');
 const [a,c]=$$('.r-petik p');a.hidden=buka;c.hidden=!buka;
});

/* ---------- 3. Perjalanan kopi ---------- */
const jalan=$('.r-jalan'),objek=$('.r-objek'),gambar=$$('.r-objek img'),teks=$$('.r-tahap article'),tombol=$$('.r-pilih div button'),namaTahap=$$('.r-tanda span');
let tahap=0;
function ke(i){
 tahap=Math.min(gambar.length-1,Math.max(0,i));jalan.dataset.tahap=tahap;
 gambar.forEach((g,k)=>{g.classList.toggle('is-on',k===tahap);g.classList.toggle('lewat',k<tahap)});
 teks.forEach((t,k)=>{t.hidden=k!==tahap});
 tombol.forEach((t,k)=>{t.setAttribute('aria-pressed',String(k===tahap));t.classList.toggle('lewat',k<tahap)});
 namaTahap.forEach((t,k)=>{t.hidden=k!==tahap});
 const [a,b]=$$('[data-langkah]');a.disabled=tahap===0;b.disabled=tahap===gambar.length-1;
}
tombol.forEach((t,i)=>t.addEventListener('click',()=>ke(i)));
$$('[data-langkah]').forEach(b=>b.addEventListener('click',()=>ke(tahap+ +b.dataset.langkah)));
let mulai=null;
objek.addEventListener('pointerdown',e=>{mulai=e.clientX;objek.setPointerCapture(e.pointerId);objek.classList.add('seret')});
objek.addEventListener('pointermove',e=>{if(mulai!==null)objek.style.setProperty('--dx',Math.round((e.clientX-mulai)*.6))});
const lepas=e=>{
 if(mulai===null)return;const d=e.type==='pointerup'?e.clientX-mulai:0;mulai=null;
 objek.classList.remove('seret');objek.style.removeProperty('--dx');
 if(Math.abs(d)>45)ke(tahap+(d<0?1:-1));
};
objek.addEventListener('pointerup',lepas);objek.addEventListener('pointercancel',lepas);
ke(0);

/* ---------- 4. Sehari di Jarea: scroll (desktop) atau panah (HP dan tablet) ----------
   Satu nilai saja, `letak` (posisi matahari 0..1), yang menggambar semuanya:
   matahari, jalur, label, warna bawah, dan kedua foto. Tidak ada timer sendiri-sendiri. */
const hari=$('.r-hari'),jalur=$('.r-hari-jalur'),isiHari=$('.r-hari-isi'),langit=$('.r-langit'),lintas=$('.r-lintas'),titik=$$('.r-lintas [role=group] button');
const momen=$$('.r-momen').map(m=>[m,m.querySelector('.utama'),m.querySelector('.dekat'),m.querySelector('.utama img')]),jam=$$('.r-pukul'),[mundur,maju]=$$('.r-hari-jam button');
const HENTI=[.09,.37,.68,.94];
/* bagian scroll tempat tiap waktu diam sejenak: [mulai, selesai] */
const DIAM=[[0,.15],[.28,.40],[.55,.68],[.85,1]];
const WARNA=[[255,243,223],[255,247,233],[255,225,194],[56,37,34]];
const halus=u=>{u=clamp(u);return u*u*(3-2*u)},antara=(u,a,b)=>halus((u-a)/(b-a));
let letak=-1,waktu=0,gelap=0,gelapTuju=0,tuju=HENTI[0],ayun=null,kejar=0,akhir=0,mode='';

function pasang(t){
 letak=t;
 const x=5+90*t,y=100-92*Math.sin(Math.PI*t);
 lintas.style.setProperty('--x',x+'%');lintas.style.setProperty('--y',y+'%');
 hari.style.setProperty('--malam',clamp((t-.74)/.14));
 const w=HENTI.reduce((a,h,i)=>Math.abs(h-t)<Math.abs(HENTI[a]-t)?i:a,0);
 if(w!==waktu)ganti(w);
 /* fase pecahan: 1.4 berarti 40% perjalanan dari Siang ke Sore */
 let i=0;while(i<2&&t>HENTI[i+1])i++;
 const u=clamp((t-HENTI[i])/(HENTI[i+1]-HENTI[i]));
 foto(i,u);
 /* Saat malam datang, warna tengah (cokelat sedang) membuat teks susah dibaca.
    Jadi warnanya tidak pernah berhenti di sana: hanya dilewati dengan cepat dan halus. */
 gelapTuju=i<2?0:u<.5?.05*halus(u*2):.86+.14*halus(u*2-1);
 dasar=i<2?campur(WARNA[i],WARNA[i+1],halus(u)):WARNA[2];
}
let dasar=WARNA[0];
const campur=(a,b,u)=>a.map((v,n)=>v+(b[n]-v)*u);
function warnai(){
 hari.style.setProperty('--b',`rgb(${campur(dasar,WARNA[3],gelap).map(Math.round)})`);
 hari.classList.toggle('malam',gelap>.5);
}
function foto(i,u){
 momen.forEach(([m,utama,dekat,gambar],n)=>{
  const tampil=n===i&&u<1||n===i+1&&u>0;
  m.classList.toggle('is-on',tampil);if(!tampil)return;
  if(n===i){/* yang pergi: tetap utuh di bawah sampai penggantinya hampir penuh */
   const k=antara(u,.5,.88),d=antara(u,.34,.7),x=antara(u,.28,.88);
   utama.style.opacity=1-k;gambar.style.transform=`translateX(${-18*x}px) scale(${1-.012*x})`;
   dekat.style.opacity=1-d;dekat.style.transform=`translateY(${16*d}px) rotate(${-2*d}deg)`;
  }else{
   /* bingkainya diam, gambarnya yang bergeser di dalam: tepi foto tidak pernah dobel */
   const k=antara(u,.14,.6),d=antara(u,.3,.66),j=antara(u,.3,.92);
   utama.style.opacity=k;gambar.style.transform=`translateX(${26*(1-antara(u,.14,.8))}px) scale(${1.035-.035*antara(u,.14,.9)})`;
   dekat.style.opacity=d;dekat.style.transform=`translateY(${26*(1-j)}px) rotate(${4*(1-j)}deg)`;
  }
 });
}
function ganti(w){
 waktu=w;hari.dataset.waktu=w;
 titik.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===w)));
 tombolHari(w);
}
function tombolHari(w){
 /* yang sudah lewat menunggu di atas, yang belum di bawah: arah maju dan mundur beres dengan sendirinya */
 jam.forEach((j,i)=>{j.classList.toggle('is-on',i===w);j.classList.toggle('lewat',i<w);j.setAttribute('aria-hidden',String(i!==w))});
 mundur.disabled=w===0;maju.disabled=w===3;
}
/* scroll 0..1 menjadi posisi matahari */
let maju01=0;
function dariScroll(){
 const r=jalur.getBoundingClientRect(),p=maju01=clamp(-r.top/Math.max(1,r.height-innerHeight));
 for(let i=0;i<4;i++){
  if(p<=DIAM[i][1])return p>=DIAM[i][0]?HENTI[i]:HENTI[i-1]+(HENTI[i]-HENTI[i-1])*halus((p-DIAM[i-1][1])/(DIAM[i][0]-DIAM[i-1][1]));
 }
 return HENTI[3];
}
/* satu loop, hidup hanya selama masih ada yang bergerak */
function langkahHari(n){
 const dt=Math.min(64,n-akhir);akhir=n;let t=letak;
 if(ayun){
  const u=clamp((n-ayun.awal)/ayun.lama),e=1-Math.pow(1-u,3);
  t=ayun.dari+(ayun.ke-ayun.dari)*e;if(u===1)ayun=null;
 }else if(mode==='pin'){
  t+=(tuju-t)*(1-Math.exp(-dt/170));if(Math.abs(tuju-t)<.0004)t=tuju;
 }
 if(t!==letak)pasang(t);
 gelap+=(gelapTuju-gelap)*(1-Math.exp(-dt/120));if(Math.abs(gelapTuju-gelap)<.003)gelap=gelapTuju;
 warnai();
 kejar=ayun||gelap!==gelapTuju||mode==='pin'&&letak!==tuju?requestAnimationFrame(langkahHari):0;
}
function jalankan(){if(!kejar){akhir=performance.now();kejar=requestAnimationFrame(langkahHari)}}
function langsung(t){ayun=null;tuju=t;pasang(t);gelap=gelapTuju;warnai()}
/* panah, usapan jari, atau ketukan pada nama waktu */
let tujuan2=0;
function keWaktu(w){
 w=Math.min(3,Math.max(0,w));
 if(mode==='pin'){
  const [a,b]=DIAM[w],r=jalur.getBoundingClientRect();
  scrollTo({top:scrollY+r.top+(w===0?.02:w===3?.95:(a+b)/2)*(r.height-innerHeight)});return;
 }
 tujuan2=w;
 if(!motion){langsung(HENTI[w]);return}
 ayun={dari:letak,ke:HENTI[w],lama:900+Math.abs(w-waktu)*150,awal:performance.now()};jalankan();
}
const melangkah=d=>keWaktu(Math.min(3,Math.max(0,(ayun?tujuan2:waktu)+d)));
mundur.addEventListener('click',()=>melangkah(-1));maju.addEventListener('click',()=>melangkah(1));
titik.forEach((b,i)=>b.addEventListener('click',()=>keWaktu(i)));
{
 let x=0,y=0;const f=$('.r-foto');
 f.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX;y=e.changedTouches[0].clientY},{passive:true});
 f.addEventListener('touchend',e=>{if(mode==='pin')return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.8)melangkah(dx<0?1:-1)},{passive:true});
}
const saatScroll=()=>{
 tuju=dariScroll();if(tuju===letak)return;
 const r=jalur.getBoundingClientRect();
 /* di luar layar (muat ulang, lompat tautan) langsung pas, tanpa memutar hari */
 if(r.bottom<0||r.top>innerHeight)langsung(tuju);else jalankan();
};
/* pin hanya untuk layar lebar dengan tetikus, dan hanya kalau seluruh komposisi muat */
let diTengah=false;/* apakah bagian ini ada di tengah layar sebelum ukurannya berubah */
const keScroll=p=>{const r=jalur.getBoundingClientRect();scrollTo({top:scrollY+r.top+p*(r.height-innerHeight),behavior:'instant'})};
function pilihMode(){
 const sedang=mode==='pin'&&maju01>0&&maju01<1,dulu=maju01;let baru='panah';
 if(HARI_MUAT()){
  hari.classList.add('pin');
  if(isiHari.scrollHeight<=isiHari.clientHeight+1)baru='pin';
 }
 hari.classList.toggle('pin',baru==='pin');
 if(baru===mode){/* ukuran layar berubah di tengah hari: tetap di jam yang sama */
  if(mode==='pin'){if(sedang)keScroll(dulu);langsung(dariScroll())}return;
 }
 const terlihat=mode==='panah'&&diTengah;
 const awal=mode==='';mode=baru;ayun=null;removeEventListener('scroll',saatScroll);
 if(mode==='pin'){
  if(terlihat)keScroll((DIAM[waktu][0]+DIAM[waktu][1])/2);
  addEventListener('scroll',saatScroll,{passive:true});langsung(dariScroll());
 }else{if(sedang)scrollTo({top:scrollY+hari.getBoundingClientRect().top,behavior:'instant'});langsung(HENTI[awal?0:waktu])}
}
tombolHari(0);pilihMode();
addEventListener('resize',pilihMode);matchMedia('(hover:hover) and (pointer:fine)').addEventListener('change',pilihMode);
document.fonts?.ready.then(pilihMode);addEventListener('load',pilihMode);addEventListener('pageshow',()=>{if(mode==='pin')langsung(dariScroll())});
/* semua foto dimuat dan di-decode sebelum bagiannya sampai di layar */
if('IntersectionObserver' in window){
 const dekat=new IntersectionObserver(([e])=>{
  hari.classList.toggle('dekat-layar',e.isIntersecting);
  if(e.isIntersecting)$$('.r-momen img').forEach(i=>{if(i.loading!=='eager'){i.loading='eager';i.decode().catch(()=>{})}});
 },{rootMargin:'900px 0px'});
 dekat.observe(hari);
 new IntersectionObserver(([e])=>{diTengah=e.isIntersecting},{rootMargin:'-45% 0px'}).observe(hari);
}

/* ---------- 5. Kursi kosong ---------- */
const tutup=$('.r-tutup'),kursi=$('.r-kursi'),utama=$('.r-main');
let ditarik=false;
const duduk=on=>{tutup.classList.toggle('r-duduk',on);kursi.setAttribute('aria-pressed',String(on));kursi.setAttribute('aria-label',on?'Rapikan kursinya':'Tarik kursinya')};
kursi.addEventListener('click',()=>{ditarik=!ditarik;duduk(ditarik)});
utama.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')duduk(true)});
utama.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')duduk(ditarik)});
utama.addEventListener('focus',()=>duduk(true));utama.addEventListener('blur',()=>duduk(ditarik));
utama.addEventListener('click',()=>duduk(true));

/* ---------- 6. Tiket, peta, dan tautan sungguhan ---------- */
const data=JSON.parse($('#t-data').textContent),{W:LEBAR,H:TINGGI,PAD,SHOPS,NAMES,ROUTES,END,tracer}=KOTA;
const bagian=$('.r-rute'),peta=$('.r-peta'),kota=$$('.r-kota'),vespa=$('.r-vespa'),gas=$('.r-gas'),buka=$('.r-maps'),kabar=$('.r-tiket [role=status]');
const garis=$$('.r-garis path'),jejak=$('.r-garis .jalan'),jadi={};
const ruteDari=(a,b)=>jadi[a+b]||=tracer(ROUTES[a][b],END[a][b]);
const nilai=n=>$(`input[name=${n}]:checked`).value;
let asal='me',tujuan='logam',trip=0,tiba=0,hadap=1,jauh=false;
function kamera2(){
 const p=ruteDari(asal,tujuan),xs=[],ys=[];
 for(let s=0;s<=p.length;s+=20){const [x,y]=p.at(s);xs.push(x);ys.push(y)}
 const toko=SHOPS[tujuan],papan=parseFloat($(`.r-papan[data-papan=${asal}]`).style.left)/100*LEBAR-PAD;xs.push(papan-(innerWidth<900?90:30));xs.push(toko.x-130,toko.x+130);ys.push(toko.y-130,toko.y+110);
 const sw=peta.clientWidth,sh=peta.clientHeight,gaya=getComputedStyle(bagian),bawah=parseFloat(gaya.getPropertyValue('--tindih'))||0,aman=bawah+(parseFloat(gaya.getPropertyValue('--pudar'))||0)*.5,atas=34;
 const x0=Math.min(...xs)-50,x1=Math.max(...xs)+50,y0=Math.min(...ys)-50,y1=Math.max(...ys)+20;
 const s=Math.max(sw/LEBAR,(sh-bawah+6)/TINGGI,Math.min(1.15,sw/(x1-x0),(sh-aman-atas)/(y1-y0)));
 const x=Math.min(0,Math.max(sw-LEBAR*s,sw/2-((x0+x1)/2+PAD)*s)),y=Math.min(0,Math.max(sh-bawah+6-TINGGI*s,Math.min(atas+(sh-aman-atas)/2-(y0+y1)/2*s,sh-aman-(y1-60)*s)));
 kota.forEach(k=>{k.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;k.style.setProperty('--s',s.toFixed(4))});
 /* papan yang tidak dipilih disembunyikan kalau akan terpotong tepi peta atau tiket */
 $$('.r-kedai').forEach(b=>{const t=SHOPS[b.dataset.kedai].y*s+y;b.classList.toggle('luar',t<30||b.dataset.kedai!==tujuan&&t+115*s>sh-bawah)});
 $$('.r-papan').forEach(b=>{const t=parseFloat(b.style.top)/100*TINGGI*s+y;b.classList.toggle('luar',b.dataset.papan!==asal&&(t<76||t>sh-bawah-4))});
}
function taruh(p,s){
 const [x,y]=p.at(s),[dx,dy]=p.dir(s);
 if(Math.abs(dx)>.12)hadap=dx<0?-1:1;if(Math.abs(dy)>.1)jauh=dy<0;
 vespa.classList.toggle('jauh',jauh);vespa.firstElementChild.style.transform=`scaleX(${hadap})`;
 vespa.style.zIndex=(Math.abs(x-1040)<175&&y<745&&y>520)||(Math.abs(x-1140)<130&&y<258)?2:4;
 vespa.style.left=(x+PAD)+'px';vespa.style.top=y+'px';
}
function tahapTrip(s){
 bagian.dataset.status=s;gas.setAttribute('aria-disabled',String(s==='jalan'));
 gas.firstElementChild.textContent={siap:'Gas, berangkat!',jalan:'Lagi di jalan…',sampai:'Lagi di jalan…'}[s];
}
const gores=(p,u)=>{jejak.style.strokeDasharray=`${p.length*u} ${p.length+20}`;jejak.style.opacity=u>0?1:0};
function luar(a,href,label){a.href=href;a.innerHTML='';a.append(label);a.insertAdjacentHTML('beforeend',' <svg class="r-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500"/></svg>');a.target='_blank';a.rel='noopener noreferrer'}
function pilihRute(){
 cancelAnimationFrame(trip);asal=nilai('origin');tujuan=nilai('branch');
 const p=ruteDari(asal,tujuan),mulai=data.landmarks.find(x=>x.id===asal),cabang=data.branches.find(x=>x.id===tujuan),nama='Jarea '+cabang.name;
 garis.forEach(g=>g.setAttribute('d',p.d));gores(p,0);tahapTrip('siap');vespa.classList.remove('melaju');taruh(p,0);kamera2();
 $$('.r-papan').forEach(b=>b.classList.toggle('is-on',b.dataset.papan===asal));
 $$('.r-kedai').forEach(b=>b.classList.toggle('is-on',b.dataset.kedai===tujuan));
 $('.r-catat').textContent=`${NAMES[asal]} ke ${nama}`;
 $('.r-cabang').textContent=nama;
 $('.r-jalan-nama').textContent=cabang.address||'Titik persisnya belum terverifikasi. Tanyakan ke admin sebelum berangkat.';
 /* tautan asli tidak pernah menunggu animasi */
 if(cabang.destination){
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');url.searchParams.set('destination',cabang.destination);
  if(mulai.origin)url.searchParams.set('origin',mulai.origin);
  [$('.r-go'),buka].forEach(a=>luar(a,url.href,'Buka Google Maps'));
  $('.r-go-ket').textContent=mulai.origin?`Rute sungguhan dari ${mulai.name}.`:'Rute sungguhan. Lokasimu dibaca Google Maps, bukan halaman ini.';
 }else{
  const wa=data.whatsapp+'?text='+encodeURIComponent('Halo Jarea, boleh minta titik lokasi cabang '+cabang.name+'?');[$('.r-go'),buka].forEach(a=>luar(a,wa,'Tanya titik ke admin'));
  $('.r-go-ket').textContent='Dibuka di WhatsApp. Google Maps menyusul setelah titiknya pasti.';
 }
 $('.r-antar-aksi').replaceChildren(...Object.entries(cabang.delivery).map(([layanan,url])=>{const a=document.createElement('a');a.className='r-kedua';luar(a,url,layanan);return a}));
 $('.r-antar-ket').textContent=`Pesanan dari ${nama}.`;
}
function sampai(p){
 const fokus=document.activeElement===gas;gores(p,1);taruh(p,p.length);vespa.classList.remove('melaju');tahapTrip('sampai');tiba=performance.now();
 if(fokus)buka.focus({preventScroll:true});
 kabar.textContent=`Sampai di ${NAMES[tujuan]}. ${buka.textContent.trim()} sudah bisa dipilih.`;
}
function berangkat(){
 if(bagian.dataset.status==='jalan')return;
 const p=ruteDari(asal,tujuan);tahapTrip('jalan');kabar.textContent=`Berangkat dari ${NAMES[asal]} ke ${NAMES[tujuan]}`;
 if(!motion){sampai(p);return}
 const r=peta.getBoundingClientRect();if(r.top<0&&r.bottom<innerHeight*.62)peta.scrollIntoView({block:'start',behavior:'smooth'});
 const lama=Math.min(5200,Math.max(2800,p.length*4.4)),awal=performance.now()+260;vespa.classList.add('melaju');
 const jalan=n=>{
  const u=clamp((n-awal)/lama),a=.16,v=1/(1-a),pos=u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)*(1-u)/(2*a):v*(u-a/2);
  taruh(p,pos*p.length);gores(p,pos);
  u<1?trip=requestAnimationFrame(jalan):sampai(p);
 };
 taruh(p,0);trip=requestAnimationFrame(jalan);
}
$$('.r-tiket input').forEach(i=>i.addEventListener('change',()=>{pilihRute();kabar.textContent=$('.r-catat').textContent}));
gas.addEventListener('click',berangkat);
/* ketukan sisa dari tombol berangkat tidak boleh ikut membuka tautannya */
buka.addEventListener('click',e=>{if(performance.now()-tiba<400)e.preventDefault()});
/* papan dan kedai di peta ikut memilih, sama dengan tiketnya */
$$('.r-papan,.r-kedai').forEach(b=>b.addEventListener('click',()=>{const i=$(`.r-tiket input[value=${b.dataset.papan||b.dataset.kedai}]`);if(!i.checked){i.checked=true;i.dispatchEvent(new Event('change'))}}));
new ResizeObserver(kamera2).observe(peta);
pilihRute();requestAnimationFrame(()=>bagian.classList.add('hidup'));
})();
