'use strict';
/* Menu lengkap: ganti kategori dengan animasi yang bisa dipotong kapan saja */
(()=>{
 const akar=document.querySelector('.ml');if(!akar)return;
 const gerak=document.documentElement.classList.contains('motion'),lembut='cubic-bezier(.22,1,.36,1)';
 const tab=[...akar.querySelectorAll('[role=tab]')],panel=tab.map(t=>document.getElementById(t.getAttribute('aria-controls')));
 let tampil=0,tuju=0,keluar=null;

 /* sudut di atas section mengikuti warna carousel di atasnya */
 const hero=document.querySelector('.m-stage'),warna=()=>akar.style.setProperty('--hero',hero.style.getPropertyValue('--bg'));
 if(hero){warna();new MutationObserver(warna).observe(hero,{attributes:true,attributeFilter:['style']})}

 const nyala=p=>{p.style.setProperty('--mulai-isi','380ms');void p.offsetWidth;p.classList.add('nyala')};
 const masuk=p=>{
  p.querySelector('.ml-catatan').animate([{opacity:0},{opacity:1}],{duration:400,delay:200,easing:'ease-out',fill:'backwards'});
  p.querySelectorAll('.ml-produk').forEach((x,i)=>x.animate([{opacity:0,transform:'translateY(14px) scale(.985)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(i,11)*45,easing:lembut,fill:'backwards'}));
  nyala(p);
 };
 const ganti=i=>{
  const lama=panel[tampil],baru=panel[i];
  lama.classList.remove('tampil','nyala');lama.inert=true;
  lama.getAnimations({subtree:true}).forEach(a=>{if(!(a instanceof CSSTransition))a.cancel()});
  baru.classList.add('tampil');baru.inert=false;tampil=i;
  gerak?masuk(baru):baru.classList.add('nyala');
 };
 const pilih=i=>{
  if(i===tuju)return;tuju=i;
  tab.forEach((t,n)=>{t.setAttribute('aria-selected',String(n===i));t.tabIndex=n===i?0:-1});
  if(!gerak){ganti(i);return}
  const p=panel[tampil];
  if(keluar){
   /* sedang keluar: cukup ganti tujuan, atau putar balik kalau kembali ke kategori yang masih tampak */
   keluar.playbackRate=tuju===tampil?-1:1;keluar.play();return;
  }
  keluar=p.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(10px)'}],{duration:210,easing:'ease-out',fill:'both'});
  keluar.onfinish=()=>{const a=keluar;keluar=null;if(tuju!==tampil)ganti(tuju);a.cancel()};
 };
 tab.forEach((t,i)=>t.addEventListener('click',()=>pilih(i)));
 /* panah di sini memindah kategori; jangan sampai ikut menggeser carousel di atas */
 akar.querySelector('[role=tablist]').addEventListener('keydown',e=>{
  const n={ArrowRight:tuju+1,ArrowLeft:tuju-1,Home:0,End:tab.length-1}[e.key];if(n===undefined)return;
  e.preventDefault();e.stopPropagation();const i=(n+tab.length)%tab.length;pilih(i);tab[i].focus();
 });

 /* keterangan rasa di layar sentuh: ketuk untuk membuka, ketuk di mana saja atau Escape untuk menutup */
 const tutup=k=>akar.querySelectorAll('.ml-nilai.buka').forEach(x=>{if(x!==k)x.classList.remove('buka')});
 akar.addEventListener('click',e=>{const n=e.target.closest('.ml-nilai');if(n&&!matchMedia('(hover:hover) and (pointer:fine)').matches)n.classList.toggle('buka')});
 document.addEventListener('click',e=>tutup(e.target.closest?.('.ml-nilai')));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});

 /* foto kategori lain disiapkan begitu section mendekat */
 new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();akar.querySelectorAll('img[loading=lazy]').forEach(m=>{m.loading='eager';m.decode?.().catch(()=>{})})},{rootMargin:'600px'}).observe(akar);
 /* pertama kali terlihat: isi naik pelan, sekali saja */
 const daftar=panel[0].querySelector('.ml-daftar');
 if(gerak&&daftar.getBoundingClientRect().top>innerHeight){
  panel[0].classList.remove('nyala');
  const siap=[...panel[0].querySelectorAll('.ml-produk')].map(x=>x.animate([{opacity:0},{opacity:0}],{duration:1,fill:'both'}));
  new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();siap.forEach(a=>a.cancel());if(tampil===0&&tuju===0)masuk(panel[0])},{rootMargin:'0px 0px -12%'}).observe(daftar);
 }
})();
