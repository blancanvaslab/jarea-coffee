'use strict';
(()=>{
const $=(s,a=document)=>a.querySelector(s),$$=(s,a=document)=>[...a.querySelectorAll(s)];
const gerak=document.documentElement.classList.contains('motion');
const {produk,giling,wa}=JSON.parse($('#sk-data').textContent),P=Object.fromEntries(produk.map(p=>[p.slug,p]));
const atas=$('.sk-atas'),rak=$('.sk-rak'),bar=$('.sk-bar'),lembar=$('.sk-lembar'),kabar=$('#sk-kabar');
const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID'),MAKS=99;

/* Satu keadaan untuk semua: `isi` = tiap bungkus (berurutan), `g` = gilingan per produk. Disimpan di perangkat ini. */
const KUNCI='jarea-kotak';let isi=[],g={},sama=true,tahap='pilih',aktif=null,no=0;
try{
 const s=JSON.parse(localStorage.getItem(KUNCI)),lama=!s&&JSON.parse(localStorage.getItem('jarea-titipan'));
 const awal=s?s.isi:Object.entries(lama||{}).flatMap(([k,n])=>Array(Math.min(MAKS,Math.max(0,n|0))).fill(k));
 isi=awal.filter(k=>P[k]).map(slug=>({id:++no,slug}));
 for(const k in s?.g||{})if(P[k]&&giling[s.g[k]])g[k]=s.g[k];
 sama=s?.sama!==false;
}catch{isi=[];g={}}
const simpan=()=>{try{localStorage.setItem(KUNCI,JSON.stringify({isi:isi.map(x=>x.slug),g,sama}))}catch{/* penyimpanan dimatikan: tetap jalan sampai halaman ditutup */}};
const jumlah=k=>isi.reduce((a,x)=>a+(x.slug===k),0),dipilih=()=>produk.filter(p=>jumlah(p.slug)),gil=k=>g[k]||'utuh';
const hitung=()=>({n:isi.length,gram:isi.reduce((a,x)=>a+P[x.slug].gram,0),harga:isi.some(x=>P[x.slug].harga==null)?null:isi.reduce((a,x)=>a+P[x.slug].harga,0)});
const berat=x=>x.toLocaleString('id-ID')+' g';

/* Kotak: ukuran mengikuti jumlah bungkus. Bungkus dikenali dari id, jadi yang sudah ada hanya bergeser. */
const ISI=6;
class Kotak{
 constructor(el,maks){
  this.el=el;this.maks=maks;this.hal=0;this.ada=new Map();
  this.kb=$('#kb-pola').content.firstElementChild.cloneNode(true);this.wadah=$('.kb-isi',this.kb);el.append(this.kb);
  if(!el.closest('.sk-mini')){
   this.nav=document.createElement('div');this.nav.className='kb-hal';this.nav.hidden=true;
   this.nav.innerHTML='<button type="button" aria-label="Kotak sebelumnya"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.500 4 6.500 10l6 6"/></svg></button><span></span><button type="button" aria-label="Kotak berikutnya"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.500 4 6 6-6 6"/></svg></button>';
   $$('button',this.nav).forEach((b,i)=>b.addEventListener('click',()=>{this.hal+=i?1:-1;this.gambar()}));el.after(this.nav);el.parentElement.classList.contains('sk-panggung')&&(el.parentElement.style.position='relative');
  }
  new ResizeObserver(()=>this.pas()).observe(el);
 }
 ukur(){const n=this.tampak.length;this.kolom=n<4?Math.max(1,n):n===4?2:3;this.baris=n>3?2:1;this.w=86+this.kolom*196;this.h=103+this.baris*274}
 pas(){
  if(!this.tampak||!this.el.clientWidth)return;
  const nav=this.nav&&!this.nav.hidden?44:0;
  const k=Math.min(this.maks,this.el.clientWidth/(this.w+60),(this.el.clientHeight-nav-16)/(this.h+176));
  this.kb.style.setProperty('--k',k.toFixed(4));this.kb.style.marginTop=-nav/2+'px';
  /* transisi baru aktif setelah ukuran pertama terpasang */
  if(!this.siap){this.siap=true;requestAnimationFrame(()=>requestAnimationFrame(()=>this.kb.classList.add('siap')))}
 }
 gambar(ke){
  const hal=Math.max(1,Math.ceil(isi.length/ISI));
  if(ke!=null)this.hal=Math.floor(ke/ISI);
  this.hal=Math.min(hal-1,Math.max(0,this.hal));this.tampak=isi.slice(this.hal*ISI,(this.hal+1)*ISI);
  const lama=[this.w,this.h].join();this.ukur();const lebar=lama!==[this.w,this.h].join();
  if(this.nav){this.nav.hidden=hal<2;$('span',this.nav).textContent=`Kotak ${this.hal+1} dari ${hal}`;const [a,b]=$$('button',this.nav);a.disabled=!this.hal;b.disabled=this.hal===hal-1}
  this.kb.style.setProperty('--w',this.w+'px');this.kb.style.setProperty('--h',this.h+'px');this.kb.dataset.kolom=this.kolom;this.pas();
  const id=new Set(this.tampak.map(x=>x.id));
  for(const [i,el] of this.ada)if(!id.has(i)){this.ada.delete(i);if(!gerak||!this.siap||!this.el.clientWidth){el.remove();continue}el.classList.remove('masuk');el.classList.add('keluar');setTimeout(()=>el.remove(),300)}
  this.tampak.forEach((x,i)=>{
   const b=Math.floor(i/this.kolom),sebaris=Math.min(this.kolom,this.tampak.length-b*this.kolom),kol=i-b*this.kolom;
   let el=this.ada.get(x.id);const baru=!el;
   if(baru){el=document.createElement('div');el.className='kb-bungkus';el.dataset.slug=x.slug;const s=document.createElement('span'),m=new Image(560,790);m.src=P[x.slug].foto;m.alt='';s.append(m);el.append(s);
    if(this.siap&&this.mulai){el.classList.add('masuk');el.style.setProperty('--tunda',(lebar?130:30)+'ms');setTimeout(()=>el.classList.remove('masuk'),1000)}
    this.ada.set(x.id,el)}
   el.style.setProperty('--x',((kol-(sebaris-1)/2)*196-1).toFixed(1)+'px');el.style.setProperty('--y',49+b*274+'px');
   if(baru)this.wadah.append(el);
  });
  this.mulai=true;
 }
 tutup(ya){this.kb.classList.toggle('tertutup',ya)}
}
const utama=new Kotak($('.sk-panggung .sk-kotak'),1.12),mini=new Kotak($('.sk-mini .sk-kotak'),1),besar=new Kotak($('.sk-kotak',lembar),1),kotak=[utama,mini,besar];

/* Harga bergerak singkat ke nilai baru; klik beruntun melanjutkan dari angka yang sedang tampil */
let hargaTampil=hitung().harga||0,rafHarga=0;
function harga(ke){
 cancelAnimationFrame(rafHarga);const tulis=t=>$$('[data-harga]').forEach(e=>e.textContent=t);
 if(ke==null){tulis('Tanya admin');hargaTampil=0;return}
 const dari=hargaTampil,t0=performance.now();
 if(!gerak||dari===ke){hargaTampil=ke;tulis(rp(ke));return}
 const maju=t=>{const k=Math.min(1,Math.max(0,(t-t0)/300)),e=1-(1-k)**3;hargaTampil=k<1?dari+(ke-dari)*e:ke;tulis(rp(k<1?Math.round(hargaTampil/1000)*1000:ke));if(k<1)rafHarga=requestAnimationFrame(maju)};
 rafHarga=requestAnimationFrame(maju);
}
let jeda;const umumkan=t=>{clearTimeout(jeda);jeda=setTimeout(()=>{kabar.textContent=t},450)};
const el=(tag,isi,cls)=>{const e=document.createElement(tag);if(isi!=null)e.textContent=isi;if(cls)e.className=cls;return e};

function gambarGiling(){
 const d=dipilih();if(!d.some(p=>p.slug===aktif))aktif=d[0]?.slug||null;
 $('.sk-sama').hidden=d.length<2;$('.sk-sama input').checked=sama;
 const w=$('.sk-pilih');w.hidden=sama||d.length<2;
 const fokus=w.contains(document.activeElement);
 w.replaceChildren(...d.map(p=>{const b=el('button',p.pendek);b.type='button';b.setAttribute('aria-pressed',p.slug===aktif);b.append(el('small',giling[gil(p.slug)]));b.addEventListener('click',()=>{aktif=p.slug;gambarGiling()});return b}));
 if(fokus)$('[aria-pressed=true]',w)?.focus();
 $$('.sk-opsi input').forEach(i=>{i.checked=!!aktif&&i.value===gil(aktif)});
}
function pesan(){
 const h=hitung(),d=dipilih(),contoh=d.some(p=>p.contoh);
 const baris=d.map(p=>`${jumlah(p.slug)}x ${p.nama} — ${berat(p.gram)}\nGilingan: ${giling[gil(p.slug)]}`);
 return `Halo Jarea, aku mau pesan kopi:\n\n${baris.join('\n\n')}\n\nTotal berat: ${berat(h.gram)}\nSubtotal: ${h.harga==null?'mohon info harga':rp(h.harga)}\n\n${contoh?'Harga di website masih contoh. ':''}Mohon konfirmasi harga, stok, gilingan, dan ongkirnya.`;
}
function gambar(ke){
 const h=hitung(),d=dipilih();
 if(!h.n&&tahap!=='pilih')pindah('pilih');
 kotak.forEach(k=>k.gambar(ke));
 $$('[data-jumlah]').forEach(e=>e.textContent=`${h.n} bungkus · ${berat(h.gram)}`);harga(h.harga);
 const ket=h.n?'Isi kotak: '+d.map(p=>`${jumlah(p.slug)} ${p.pendek}`).join(', '):'Kotak masih kosong';
 [utama,besar].forEach(k=>k.el.setAttribute('aria-label',ket));
 $$('.sk-produk').forEach(li=>{
  const n=jumlah(li.dataset.slug),ada=n>0,tb=$('.sk-tambah',li),jm=$('.sk-jumlah',li),fokus=li.contains(document.activeElement)&&document.activeElement.dataset.ubah;
  $('output',li).textContent=n;$('[data-ubah="1"]',jm).disabled=n>=MAKS;
  if(li.classList.contains('ada')!==ada){li.classList.toggle('ada',ada);tb.inert=ada;jm.inert=!ada;if(fokus)(ada?$('[data-ubah="1"]',jm):tb).focus({preventScroll:true})}
 });
 const ul=$('.sk-baris'),punya=new Map($$('li',ul).map(l=>[l.dataset.slug,l]));
 for(const [k,l] of punya)if(!jumlah(k)){const f=l.contains(document.activeElement);l.remove();if(f)$('.sk-silang').focus()}
 d.forEach(p=>{let l=punya.get(p.slug);
  if(!l){l=el('li');l.dataset.slug=p.slug;const m=new Image(560,790);m.src=p.foto;m.alt='';const t=el('div',p.pendek);t.append(el('small'));
   const a=$(`.sk-produk[data-slug="${p.slug}"] .sk-jumlah`);l.append(m,t,...[...a.children].map(x=>x.cloneNode(true)));ul.append(l)}
  $('output',l).textContent=jumlah(p.slug);$('small',l).textContent=(p.harga==null?'Harga: tanya admin':rp(p.harga))+' · '+berat(p.gram)});
 $$('[data-lanjut]').forEach(b=>{b.textContent=!h.n?'Pilih biji kopi':tahap==='siap'?'Lihat pesanan':'Pilih gilingan'});
 $('.sk-daftar').replaceChildren(...d.map(p=>{const l=el('li');l.append(el('b',jumlah(p.slug)+'×'));const t=el('div',p.nama);t.append(el('small',`${berat(p.gram)} · ${giling[gil(p.slug)]}`));l.append(t);return l}));
 $('[data-kirim]').href=h.n?wa+'?text='+encodeURIComponent(pesan()):wa;
 gambarGiling();tampilBar();simpan();
}
function ubah(slug,by){
 if(by>0){if(jumlah(slug)>=MAKS)return;isi.push({id:++no,slug})}
 else{const i=isi.findLastIndex(x=>x.slug===slug);if(i<0)return;isi.splice(i,1);if(tahap==='siap')pindah('pilih');selesai(slug,i);return}
 if(tahap==='siap')pindah('pilih');selesai(slug,isi.length-1);
}
function selesai(slug,ke){
 if(!jumlah(slug))delete g[slug];else if(sama&&!g[slug]){const lain=dipilih().find(p=>p.slug!==slug&&g[p.slug]);if(lain)g[slug]=g[lain.slug]}
 gambar(Math.min(ke,Math.max(0,isi.length-1)));const h=hitung();
 umumkan(`${P[slug].pendek}: ${jumlah(slug)}. Total ${h.n} bungkus, ${h.gram} gram, ${h.harga==null?'harga ditanyakan ke admin':rp(h.harga)}.`);
}
function pindah(ke,fokus){
 tahap=ke;atas.dataset.tahap=ke;atas.classList.add('jalan');kotak.forEach(k=>k.tutup(ke==='siap'));
 if(fokus){gambar();ketop();$(`[data-untuk=${ke}] :is(h1,h2)`).focus({preventScroll:true})}
}
const halus=gerak?'smooth':'auto';
function ketop(){const r=innerWidth<=760?$('.sk-panel').getBoundingClientRect():atas.getBoundingClientRect();
 /* di HP panel ada di bawah kotak: gulir hanya bila belum terlihat */
 if(r.top<0||r.top>innerHeight*.55)atas.scrollIntoView({behavior:halus,block:'start'})}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ubah]');if(!b)return;const li=b.closest('[data-slug]');if(!li)return;
 ubah(li.dataset.slug,+b.dataset.ubah);
 if(li.classList.contains('sk-produk')&&+b.dataset.ubah>0){li.classList.remove('sentuh');void li.offsetWidth;li.classList.add('sentuh')}
});
$$('[data-lanjut]').forEach(b=>b.addEventListener('click',()=>{
 if(lembar.open)lembar.close();
 if(!isi.length){rak.scrollIntoView({behavior:halus,block:'start'});return}
 pindah(tahap==='siap'?'siap':'giling',true);
}));
$$('[data-balik]').forEach(b=>b.addEventListener('click',()=>pindah('pilih',true)));
$('[data-tutup]').addEventListener('click',()=>{dipilih().forEach(p=>{g[p.slug]=gil(p.slug)});pindah('siap',true);umumkan('Kotak ditutup. Pesanan belum dikirim.')});
$('.sk-opsi').addEventListener('change',e=>{(sama?dipilih().map(p=>p.slug):[aktif]).forEach(k=>{if(k)g[k]=e.target.value});gambar()});
$('.sk-sama input').addEventListener('change',e=>{sama=e.target.checked;if(sama&&aktif){const v=gil(aktif);dipilih().forEach(p=>{g[p.slug]=v})}gambar()});
$$('[data-lihat]').forEach(b=>b.addEventListener('click',()=>{lembar.showModal();besar.pas()}));
$('.sk-silang').addEventListener('click',()=>lembar.close());
lembar.addEventListener('click',e=>{if(e.target===lembar)lembar.close()});

/* Bar muncul saat kotak utama lewat, dan pergi sebelum bagian penutup */
let atasTerlihat=true,akhir=false;
function tampilBar(){const ya=!!isi.length&&!atasTerlihat&&!akhir;bar.classList.toggle('tampil',ya);bar.inert=!ya}
new IntersectionObserver(([e])=>{atasTerlihat=e.isIntersecting;tampilBar()},{rootMargin:'-210px 0px 0px 0px'}).observe(atas);
const penutup=$('.outro');if(penutup)new IntersectionObserver(([e])=>{akhir=e.isIntersecting||e.boundingClientRect.top<0;tampilBar()},{rootMargin:'0px 0px -28% 0px'}).observe(penutup);
gambar(isi.length?isi.length-1:0);
})();
