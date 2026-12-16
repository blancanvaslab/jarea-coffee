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
