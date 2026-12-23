'use strict';
(()=>{
 const q=s=>document.querySelector(s),pil=[...document.querySelectorAll('[data-seduh]')],tanya=q('.dp-tanya');
 if(!tanya)return;
 /* pesan ke admin mengikuti metode seduh; tanpa pilihan, bagian itu tidak ikut */
 const dasar=tanya.href.split('?')[0];
 const tulis=()=>{const p=pil.find(b=>b.getAttribute('aria-pressed')==='true');tanya.href=dasar+'?text='+encodeURIComponent(tanya.dataset.pesan+(p?tanya.dataset.tambahan.replace('{seduh}',p.dataset.seduh):''))};
 pil.forEach(b=>b.addEventListener('click',()=>{const pilih=b.getAttribute('aria-pressed')!=='true';pil.forEach(x=>x.setAttribute('aria-pressed',String(x===b&&pilih)));tulis()}));
 const rasa=q('.dp-rasa button');
 rasa.addEventListener('click',()=>rasa.setAttribute('aria-expanded',String(rasa.getAttribute('aria-expanded')!=='true')));
 /* klik di mana saja atau Escape menutup; fokus kembali ke foto */
 const zoom=q('.dp-zoom'),foto=q('.dp-foto');
 if(!zoom)return;
 foto.addEventListener('click',()=>zoom.showModal());
 zoom.addEventListener('click',()=>zoom.close());
 zoom.addEventListener('close',()=>foto.focus({preventScroll:true}));
})();
