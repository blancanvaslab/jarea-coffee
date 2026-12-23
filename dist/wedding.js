'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const motion=document.documentElement.classList.contains('motion');
const wait=ms=>new Promise(r=>setTimeout(r,motion?ms:0));
const W=JSON.parse($('#l-data').textContent);
const rp=n=>'Rp'+n.toLocaleString('id-ID');
const FONT={serif:'"Cormorant Garamond",serif',round:'"Momo Trust Display",sans-serif',hand:'"Playpen Sans",cursive',body:'"Nunito Sans",sans-serif'};
const SRC={gelas:'/img/wc-gelas.webp?v=ad960477',romantis:'/img/wc-stiker-romantis.webp?v=ad960477',klasik:'/img/wc-stiker-klasik.webp?v=ad960477',ceria:'/img/wc-stiker-ceria.webp?v=ad960477',taman:'/img/wc-stiker-taman.webp?v=ad960477'};
const CARD={klasik:'/img/wu-klasik.webp?v=ad960477',romantis:'/img/wu-romantis.webp?v=ad960477',taman:'/img/wu-taman.webp?v=ad960477',ceria:'/img/wu-ceria.webp?v=ad960477'};

/* ---------- satu cerita untuk seluruh halaman, hanya hidup di tab ini ---------- */
const us={satu:'',dua:'',tanggal:'',gaya:''},hooks=[];
try{Object.assign(us,JSON.parse(sessionStorage.getItem('jarea-berdua')||'{}'))}catch{/* penyimpanan dimatikan */}
const name=k=>us[k].trim();
const both=()=>[name('satu'),name('dua')].filter(Boolean).join(' & ');
const today=new Date();today.setHours(0,0,0,0);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const longDate=s=>day(s).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const niceDate=s=>day(s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const validDate=()=>/^\d{4}-\d\d-\d\d$/.test(us.tanggal);
const fields=$$('[data-share]');
const changed=()=>{try{sessionStorage.setItem('jarea-berdua',JSON.stringify(us))}catch{/* tidak apa-apa */}hooks.forEach(f=>f())};
$$('input[type=date]').forEach(i=>{i.min=iso(today)});
fields.forEach(i=>{i.value=us[i.dataset.share]||'';i.addEventListener('input',()=>{const k=i.dataset.share;us[k]=i.value;fields.forEach(o=>{if(o!==i&&o.dataset.share===k)o.value=i.value});changed()})});

/* ---------- 1. undangan pop-up ---------- */
const wp=$('.wp'),canvas3=$('.wp-canvas'),inside=$('.wp-inside'),note=$('.wp-note'),noteIn=$('.wp-note-in'),skip=$('.wp-skip');
const ver=($('.wp-poster').getAttribute('src').match(/\?.*/)||[''])[0];
let book=null,loading=null,wanted=false,hintTimer=0,seenAll=new Set();
const state=v=>{wp.dataset.state=v};
function loadBook(){
 return loading??=(async()=>{
  const m=await import('/popup.min.js');
  await document.fonts.load('400 40px "Momo Trust Display"','A&').catch(()=>{});
  book=await m.create(canvas3,{onpick:touched,still:!motion,low:(navigator.deviceMemory||8)<4,ver});
  canvas3.buku=book;book.setNames(name('satu'),name('dua'));hooks.push(()=>book.setNames(name('satu'),name('dua')));
  requestAnimationFrame(()=>requestAnimationFrame(()=>wp.classList.add('siap')));
  new IntersectionObserver(([e])=>book.run(e.isIntersecting&&!document.hidden),{threshold:.02}).observe(wp);
  document.addEventListener('visibilitychange',()=>book.run(!document.hidden&&wp.getBoundingClientRect().bottom>0));
 })().catch(()=>{wp.classList.add('tanpa3d')});
}
/* perangkat tanpa WebGL tetap melihat isi bukunya lewat gambar */
function flatOpen(){
 const s=$('.wp-stage source'),i=$('.wp-poster');s.dataset.was=s.srcset;i.dataset.was=i.src;
 s.srcset='/img/wp-poster-buka-kecil.webp?v=ad960477';i.src='/img/wp-poster-buka.webp?v=ad960477';i.alt='Buku pop-up terbuka: taman pernikahan dengan pengantin, tamu, dan booth kopi Jarea';
}
async function openBook(){
 if(wp.dataset.state!=='tutup')return;
 const mine=wp.contains(document.activeElement);
 state('membuka');await loadBook();
 if(!book)flatOpen();
 else{skip.hidden=!motion;if(mine&&motion)skip.focus({preventScroll:true});await book.open();skip.hidden=true}
 state('buka');inside.hidden=false;$$('[data-spot]').forEach(b=>{b.hidden=!book&&b.dataset.spot==='lampu'});
 if(mine)$('[data-spot]').focus({preventScroll:true});
 clearInterval(hintTimer);let n=0;const order=['booth','gelas','foto'];
 if(book)hintTimer=setInterval(()=>{const id=order[n++%3];if(!seenAll.has(id)&&note.hidden)book.hint(id)},4200);
}
function closeNote(back=true){
 if(note.hidden)return;note.hidden=true;inside.hidden=wp.dataset.state!=='buka';$$('[data-spot]').forEach(b=>{if(b.dataset.spot!=='lampu')b.setAttribute('aria-pressed','false')});
 if(back)book?.look('buka');
}
function visit(id,from){
 if(wp.dataset.state!=='buka')return;seenAll.add(id);
 if(id==='lampu'){const on=!book?.isNight();book?.night(on);wp.classList.toggle('malam',on);const b=$('[data-spot=lampu]');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Kembali ke sore':'Lampu';return}
 const t=$(`template[data-note="${id}"]`);noteIn.replaceChildren(t.content.cloneNode(true));
 note.hidden=true;void note.offsetWidth;note.hidden=false;inside.hidden=true;
 const b=$(`[data-spot="${id}"]`);$$('[data-spot]').forEach(o=>{if(o.dataset.spot!=='lampu')o.setAttribute('aria-pressed',String(o===b))});
 book?.look(id);if(from==='key')$('.wp-x').focus({preventScroll:true});
 if(id==='pasangan')setTimeout(()=>book?.cheers(),motion?700:0);
 if(id==='booth')setTimeout(()=>book?.serve(),motion?900:0);
 if(id==='foto')setTimeout(()=>book?.shoot(),motion?900:0);
}
function touched(id){
 if(wp.dataset.state==='tutup'){if(id)openBook();return}
 if(id)visit(id);else closeNote();
}
$('.wp-open').addEventListener('click',openBook);
skip.addEventListener('click',()=>book?.skip());
$('.wp-replay').addEventListener('click',()=>{
 closeNote(false);clearInterval(hintTimer);inside.hidden=true;wp.classList.remove('malam');const l=$('[data-spot=lampu]');l.setAttribute('aria-pressed','false');l.textContent='Lampu';
 if(book)book.close();else{const s=$('.wp-stage source'),i=$('.wp-poster');s.srcset=s.dataset.was;i.src=i.dataset.was}
 state('tutup');$('.wp-open').focus({preventScroll:true});
});
$$('[data-spot]').forEach(b=>b.addEventListener('click',e=>visit(b.dataset.spot,e.detail===0?'key':'')));
$('.wp-x').addEventListener('click',()=>{const id=$('[data-spot][aria-pressed=true]:not([data-spot=lampu])');closeNote();id?.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!note.hidden)$('.wp-x').click()});
if(document.readyState==='complete')loadBook();else addEventListener('load',()=>setTimeout(loadBook,60));

/* ---------- foto muncul saat terlihat ---------- */
const seen=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');seen.unobserve(e.target)}}),{threshold:.12});
$$('.l-close').forEach(el=>seen.observe(el));

/* ---------- album: geser, angkat, balik ---------- */
const prints=$$('.l-print');let top=1;
const settle=except=>prints.forEach(p=>{if(p!==except){p.classList.remove('lift','flip');p.setAttribute('aria-pressed','false')}});
prints.forEach(p=>{
 let start=null,moved=false,dx=0,dy=0;
 p.addEventListener('pointerdown',e=>{if(innerWidth<=900)return;start=[e.clientX-dx,e.clientY-dy];moved=false;p.setPointerCapture(e.pointerId);p.style.zIndex=++top});
 p.addEventListener('pointermove',e=>{
  if(!start)return;const x=e.clientX-start[0],y=e.clientY-start[1];
  if(!moved&&Math.hypot(x-dx,y-dy)<5)return;
  moved=true;p.classList.add('drag');dx=x;dy=y;p.style.translate=`${dx}px ${dy}px`;
 });
 const drop=()=>{start=null;p.classList.remove('drag')};
 p.addEventListener('pointerup',drop);p.addEventListener('pointercancel',drop);
 p.addEventListener('click',()=>{
  if(moved){moved=false;return}
  settle(p);const on=!p.classList.contains('flip');
  p.classList.toggle('lift',on);p.classList.toggle('flip',on);p.setAttribute('aria-pressed',String(on));
 });
});
document.addEventListener('click',e=>{if(!e.target.closest('.l-print'))settle()});

/* ---------- gambar yang dipakai bareng oleh studio gelas dan undangan ---------- */
const images={};
const image=src=>images[src]??=new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=src});
const near=(el,f)=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();f()}},{rootMargin:'1000px'});o.observe(el)};
const roundFonts=()=>Promise.all([`italic 600 60px ${FONT.serif}`,`italic 500 60px ${FONT.serif}`,`400 60px ${FONT.round}`,`500 60px ${FONT.hand}`,`700 30px ${FONT.body}`].map(f=>document.fonts.load(f,'Aa&'))).catch(()=>{});
const fit=(c,text,max,size,font,min=26)=>{do{c.font=font.replace('$',size);size-=2}while(c.measureText(text).width>max&&size>min);return size+2};
const save=(blob,file)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
const slug=(tail)=>`jarea-${both()||'berdua'}-${tail}`.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png';
const blobOf=k=>new Promise((r,x)=>k.toBlob(b=>b?r(b):x(new Error('gagal')),'image/png'));

/* ---------- 3. studio gelas ---------- */
const wc=$('.wc'),stage=$('.wc-stage'),cups=$$('.wc-cup'),line=$('.wc-line'),fly=$('.wc-fly'),say=$('.wc-keep [role=status]');
let art={},ready=false,sticking=1,busy=false;
const gaya=()=>us.gaya||'romantis';
/* stiker datar 900px; kotak namanya berbeda di setiap gambar */
function flatSticker(style){
 const im=art[style],k=document.createElement('canvas');k.width=900;k.height=Math.round(900*im.height/im.width);const c=k.getContext('2d'),X=450,h=k.height;
 c.drawImage(im,0,0,900,h);c.textAlign='center';c.textBaseline='alphabetic';c.lineCap='round';
 const a=name('satu'),b=name('dua'),date=validDate()?us.tanggal.split('-').reverse().join('.'):'';
 /* nama yang belum diisi tampil samar supaya tidak terbaca sebagai nama sungguhan */
 const put=(v,ghost,x,y,max,size,font)=>{const second=ghost==='nama dia';c.save();if(!v)c.globalAlpha=.38;const t=v||ghost,one=fit(c,t,max,size,font),cap=Math.max(50,size*.42),W2=t.split(' ');
  /* nama panjang dipecah jadi dua baris supaya tetap terbaca di gelas */
  if(one<cap*.8&&W2.length>1){let cut=1,best=1e9;for(let i=1;i<W2.length;i++){const d=Math.max(W2.slice(0,i).join(' ').length,W2.slice(i).join(' ').length);if(d<best){best=d;cut=i}}
   const up=W2.slice(0,cut).join(' '),low=W2.slice(cut).join(' '),z=Math.min(fit(c,up,max,cap,font),fit(c,low,max,cap,font)),y1=second?y-(size-z)*.3:y-z*.95;c.font=font.replace('$',z);c.fillText(up,x,y1);c.fillText(low,x,y1+z*.95)}
  else c.fillText(t,x,y);c.restore()};
 const small=(t,y,font)=>{c.font=font;c.fillText(t,X,y)};
 if(style==='romantis'){
  c.fillStyle='#6E1420';put(a,'nama kamu',X,h*.42,385,158,`italic 600 $px ${FONT.serif}`);small('&',h*.5,`italic 500 84px ${FONT.serif}`);put(b,'nama dia',X,h*.605,385,158,`italic 600 $px ${FONT.serif}`);
  if(date)small(date,h*.67,`700 36px ${FONT.body}`);small('jarea',h*.735,`400 44px ${FONT.round}`);
 }else if(style==='klasik'){
  c.fillStyle='#6E1420';
  if(a||b){c.font=`italic 500 190px ${FONT.serif}`;const i=[...a][0]?.toUpperCase()||'',j=[...b][0]?.toUpperCase()||'';if(i&&j){c.fillText(i,X-92,h*.315);c.fillText(j,X+92,h*.345);c.strokeStyle='#6E1420';c.lineWidth=2.5;c.beginPath();c.moveTo(X-44,h*.36);c.lineTo(X+48,h*.19);c.stroke()}else c.fillText(i||j,X,h*.33)}
  put(a,'nama kamu',X,h*.475,600,96,`400 $px ${FONT.round}`);small('&',h*.535,`italic 500 62px ${FONT.serif}`);put(b,'nama dia',X,h*.61,600,96,`400 $px ${FONT.round}`);
  if(date)small(date,h*.67,`600 38px ${FONT.body}`);small('jarea coffee',h*.745,`400 38px ${FONT.round}`);
 }else if(style==='ceria'){
  c.fillStyle='#FFF4D8';put(a,'nama kamu',X,h*.645,740,112,`400 $px ${FONT.round}`);c.fillStyle='#FFDF8A';small('sama',h*.705,`500 48px ${FONT.hand}`);c.fillStyle='#FFF4D8';put(b,'nama dia',X,h*.795,740,112,`400 $px ${FONT.round}`);
  small(date?`${date}  x  jarea`:'x  jarea',h*.885,`400 38px ${FONT.round}`);
 }else{
  c.fillStyle='#3F5638';put(a,'nama kamu',X,h*.43,470,146,`italic 600 $px ${FONT.serif}`);small('&',h*.515,`italic 500 70px ${FONT.serif}`);put(b,'nama dia',X,h*.625,470,146,`italic 600 $px ${FONT.serif}`);
  if(date)small(date,h*.69,`700 32px ${FONT.body}`);small('jarea',h*.755,`400 36px ${FONT.round}`);
 }
 return k;
}
/* dinding gelas pada foto 900 x 1254: miring di kedua sisi, melengkung ke bawah */
const wall=y=>{const l=40+(y-190)*.137,r=870-(y-190)*.115,arc=66+(y-190)*.026;return{m:(l+r)/2,r:(r-l)/2,arc}};
const wrap=document.createElement('canvas');wrap.width=900;wrap.height=1254;
function bend(flat){
 const c=wrap.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,900,1254);
 const R=356,w=Math.min(560,700*flat.width/flat.height),h=w*flat.height/flat.width,half=w/2/R,y0=705-h/2,y1=705+h/2,N=220;
 const at=(y,t)=>{const e=wall(y);return[e.m+e.r*Math.sin(t),y-e.arc+e.arc*Math.cos(t)]};
 for(let i=0;i<N;i++){
  const t=-half+2*half*i/N,u=-half+2*half*(i+1)/N,[x,y]=at(y0,t),[x2,y2]=at(y0,u),[bx,by]=at(y1,t),s=flat.width/N;
  c.setTransform((x2-x)/s,(y2-y)/s,(bx-x)/flat.height,(by-y)/flat.height,x,y);c.drawImage(flat,i*s,0,Math.min(s+1.2,flat.width-i*s),flat.height,0,0,Math.min(s+1.2,flat.width-i*s),flat.height);
 }
 c.setTransform(1,0,0,1,0,0);
 /* cahaya gelas ikut jatuh di stikernya */
 c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(60,0,850,0);g.addColorStop(0,'#ffffff30');g.addColorStop(.38,'#ffffff00');g.addColorStop(.62,'#6b472a1f');g.addColorStop(1,'#5b3a2452');c.fillStyle=g;c.fillRect(0,0,900,1254);c.globalCompositeOperation='source-over';
}
function paintCup(k,sticker=true){
 const c=k.getContext('2d');c.clearRect(0,0,900,1254);c.drawImage(art.gelas,0,0,900,1254);
 if(sticker){c.save();c.shadowColor='#4a2a1866';c.shadowBlur=5;c.shadowOffsetY=2;c.drawImage(wrap,0,0);c.restore()}
}
let queued=false;
function drawCups(){
 if(!ready||queued)return;queued=true;
 requestAnimationFrame(()=>{queued=false;bend(flatSticker(gaya()));cups.forEach(k=>paintCup(k,!!sticking));$$('.wc-stickers button').forEach(thumb);
  const n=both();line.textContent=name('satu')&&name('dua')?`${n}, this one’s for you.`:n?`${n}, this one’s for you two.`:'This one’s for the two of you.'});
}
function thumb(b){
 const k=b.querySelector('canvas'),c=k.getContext('2d'),f=flatSticker(b.dataset.style),s=Math.min(k.width/f.width,k.height/f.height);c.clearRect(0,0,k.width,k.height);c.imageSmoothingQuality='high';c.drawImage(f,(k.width-f.width*s)/2,(k.height-f.height*s)/2,f.width*s,f.height*s);
}
near(wc,async()=>{
 for(const [k,im] of await Promise.all(Object.entries(SRC).map(async([k,s])=>[k,await image(s)])))art[k]=im;
 await roundFonts();ready=true;drawCups();
});
hooks.push(drawCups);
/* stiker terkelupas: bagian setelah garis lipat dibalik dan tampak putih di baliknya */
function peel(flat,p){
 const c=fly.getContext('2d'),w=fly.width,h=Math.round(w*flat.height/flat.width);if(fly.height!==h)fly.height=h;c.clearRect(0,0,w,h);
 const L=(w+h)*(1-p*.62);/* garis x+y=L */
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.lineTo(0,L);c.closePath();c.clip();c.drawImage(flat,0,0,w,h);c.restore();
 if(p<.01)return;
 c.save();c.beginPath();c.moveTo(L,0);c.lineTo(0,L);c.lineTo(-w,-h);c.closePath();c.clip();
 c.transform(0,-1,-1,0,L,L);const t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.drawImage(flat,0,0,w,h);x.globalCompositeOperation='source-in';const g=x.createLinearGradient(w,h,w-w*p,h-h*p);g.addColorStop(0,'#fffdf7');g.addColorStop(.7,'#efe6d8');g.addColorStop(1,'#cdbda8');x.fillStyle=g;x.fillRect(0,0,w,h);
 c.shadowColor='#4a2a1855';c.shadowBlur=14;c.drawImage(t,0,0);c.restore();
}
const tween=(ms,f)=>new Promise(r=>{const a=performance.now(),go=t=>{const k=Math.min(1,(t-a)/ms);f(k);k<1?requestAnimationFrame(go):r()};requestAnimationFrame(go)});
const smooth=k=>k<.5?2*k*k:1-(2-2*k)**2/2;
async function choose(style,from){
 if(busy)return;const same=gaya()===style;
 if(!motion||!ready||same||!from){us.gaya=style;press();changed();return}
 busy=true;stage.dataset.view==='meja'&&setView('berdua');
 const flat=flatSticker(style),a=from.querySelector('canvas').getBoundingClientRect(),aw=Math.min(a.width,a.height*flat.width/flat.height),ah=aw*flat.height/flat.width;
 peel(flat,0);fly.style.visibility='visible';fly.style.width=aw+'px';
 const sx=a.left+(a.width-aw)/2,sy=a.top+(a.height-ah)/2,place=(x,y,s,r)=>{fly.style.transform=`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`};
 place(sx,sy,1,0);us.gaya=style;press();sticking=0;drawCups();
 await tween(420,k=>{peel(flat,smooth(k)*.62);place(sx,sy-10*smooth(k),1+.05*k,-3*k)});
 const goal=()=>{const b=cups[0].getBoundingClientRect(),w=Math.min(560,700*flat.width/flat.height)/900*b.width*.93,h=w*flat.height/flat.width;return{x:b.left+b.width*.502-aw/2,y:b.top+b.height*(705-14)/1254-ah/2,s:w/aw,h}};
 await tween(620,k=>{const g=goal(),e=smooth(k);place(sx+(g.x-sx)*e,sy-10+(g.y-sy+10)*e-60*Math.sin(k*Math.PI),1.05+(g.s-1.05)*e,-3+Math.sin(k*Math.PI)*-6*(1-k)+3*e)});
 await tween(380,k=>{const g=goal();peel(flat,.62*(1-smooth(k)));place(g.x,g.y,g.s,0)});
 sticking=1;bend(flat);cups.forEach(k=>paintCup(k));fly.style.visibility='hidden';
 cups.forEach((k,i)=>k.animate([{transform:'none'},{transform:'scale(1.015,.982)'},{transform:'none'}],{duration:260,delay:i*90,easing:'ease-out'}));
 busy=false;changed();
}
const press=()=>{$$('.wc-stickers button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===gaya())))};
$$('.wc-stickers button').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.style,b)));
hooks.push(press);press();
const setView=v=>{stage.dataset.view=v;$$('.wc-views button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)))};
$$('.wc-views button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
/* cheers: dua gelas terangkat, bertemu, lalu kembali ke meja */
const cheersBtn=$('.wc-cheers');
cheersBtn.addEventListener('click',async()=>{
 if(busy||!ready)return;busy=true;setView('berdua');await wait(120);
 stage.classList.add('cheers');const heart=$('.wc-heart'),P=heart.querySelector('path');
 if(!motion){heart.style.opacity=1;heart.style.strokeDashoffset=0;setTimeout(()=>{stage.classList.remove('cheers');heart.style.opacity='';heart.style.strokeDashoffset='';busy=false},4200);return}
 const T=3600,o={duration:T,easing:'linear'},ez='cubic-bezier(.45,0,.2,1)';
 const path=d=>[{transform:'none',easing:ez},{transform:`translate(${d*3}%,-13%) rotate(${d*-4}deg)`,offset:.17,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:`translate(${d*6.400}%,-14%) rotate(${d*6}deg)`,offset:.25,easing:'ease-out'},{transform:`translate(${d*4.200}%,-13%) rotate(${d*4}deg)`,offset:.33,easing:'ease-in-out'},{transform:`translate(${d*4.800}%,-13.500%) rotate(${d*4.500}deg)`,offset:.76,easing:ez},{transform:'none'}];
 cups[0].animate(path(1),o);const end=cups[1].animate(path(-1),o);
 $$('.wc-shade').forEach(s=>s.animate([{opacity:1},{opacity:.35,transform:'scale(.9)',offset:.2},{opacity:.35,transform:'scale(.9)',offset:.78},{opacity:1}],o));
 heart.animate([{opacity:0},{opacity:0,offset:.24},{opacity:1,offset:.26},{opacity:1,offset:.8},{opacity:0}],o);P.animate([{strokeDashoffset:1},{strokeDashoffset:1,offset:.25},{strokeDashoffset:0,offset:.48},{strokeDashoffset:0}],o);
 await end.finished;await wait(900);stage.classList.remove('cheers');busy=false;
});

/* gambar yang disimpan: hanya gelas, nama, tanggal, dan nama Jarea */
const SIZES={story:[1080,1920],portrait:[1080,1350],besar:[2160,2700]};
async function keepsake(kind){
 const [w,h]=SIZES[kind],k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d'),table=await image($('.wc-table>img').getAttribute('src'));
 const tall=h/w>1.5,cw=w*.415,ch=cw*1254/900,base=h*(tall?.77:.8);
 /* cakrawala meja di foto ada di 43%: posisikan tepat di belakang gelas */
 const s=Math.max(h/table.height*1.02,(base-ch*.42)/(table.height*.43)),tw=table.width*s,th=table.height*s,ty=Math.min(0,Math.max(h-th,base-ch*.42-th*.43));
 c.drawImage(table,(w-tw)/2,ty,tw,th);
 bend(flatSticker(gaya()));const one=document.createElement('canvas');one.width=900;one.height=1254;paintCup(one);
 for(const [d,x] of [[1,w*.5-cw*1.010],[-1,w*.5+cw*.010]]){
  c.save();c.filter=`blur(${w*.014}px)`;c.fillStyle='#4a2a1870';c.beginPath();c.ellipse(x+cw*.54,base-ch*.012,cw*.4,ch*.045,0,0,7);c.fill();c.restore();
  c.drawImage(one,x,base-ch,cw,ch);
 }
 c.fillStyle='#6E1420';c.textAlign='center';const n=both()||'Kita berdua',y=base-ch-(tall?h*.165:h*.12);
 fit(c,n,w*.84,Math.round(w*.092),`400 $px ${FONT.round}`,w*.035);c.fillText(n,w/2,y);
 c.font=`500 ${w*.034}px ${FONT.hand}`;c.fillText(validDate()?niceDate(us.tanggal):'Love is brewing.',w/2,y+w*.066);
 c.font=`400 ${w*.036}px ${FONT.round}`;c.fillText('Jarea Coffee Wedding',w/2,h-(tall?h*.075:h*.05));
 return blobOf(k);
}
const NOTE=say.textContent;let sayTimer=0;const tell=(t,el=say,back=NOTE)=>{el.textContent=t;clearTimeout(sayTimer);if(back)sayTimer=setTimeout(()=>{el.textContent=back},7000)};
$$('.wc-save button').forEach(b=>b.addEventListener('click',async()=>{
 if(!ready)return;b.disabled=true;
 try{save(await keepsake(b.dataset.size),slug(b.dataset.size));tell('Desainnya sudah diunduh ke perangkat kamu.')}catch{tell('Gambarnya belum bisa dibuat di browser ini. Coba lagi sebentar.')}
 b.disabled=false;
}));
$('.wc-send').addEventListener('click',async()=>{
 if(!ready)return;
 try{
  const f=new File([await keepsake('story')],slug('story'),{type:'image/png'});
  if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],text:'Gimana kalau kita berdua ada di gelas ini?'});
  else{save(f,f.name);tell('Browser ini belum bisa berbagi langsung. Gambarnya diunduh, tinggal kirim dari galeri.')}
 }catch(e){if(e.name!=='AbortError')tell('Belum berhasil dibagikan. Coba simpan gambarnya dulu.')}
});
$('.wc-use').addEventListener('click',()=>{if(!us.gaya){us.gaya=gaya();changed()}});

/* ---------- 2. kamera ---------- */
const cam=$('.wf-cam'),view=$('.wf-view'),shots=$$('.wf-view>img'),cap=$('.wf-cap'),count=$('.wf-count'),knob=$('.wf-knob'),frames=$$('.wf-strip li'),print=$('.wf-print'),stat=$('.wf-stat'),saveStrip=$('.wf-save');
let now=0,taking=false;const taken=new Set(),liked=new Set();
function show(i,dir){
 i=(i+shots.length)%shots.length;if(i===now||taking)return;dir??=i>now?1:-1;
 view.style.setProperty('--arah',dir);shots.forEach(s=>s.classList.remove('pergi'));shots[now].classList.replace('on','pergi');shots[now].setAttribute('aria-hidden','true');
 now=i;shots[i].classList.add('on');shots[i].removeAttribute('aria-hidden');if(!motion)shots.forEach(s=>s.classList.remove('pergi'));cap.textContent=W.moments[i][1];count.textContent=i+1;frames.forEach((f,j)=>f.classList.toggle('kini',j===i));
}
view.addEventListener('animationend',e=>e.target.classList.remove('pergi'));
frames[0].classList.add('kini');
$('.wf-prev').addEventListener('click',()=>show(now-1,-1));$('.wf-next').addEventListener('click',()=>show(now+1,1));
$('.wf').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(now-1,-1);else if(e.key==='ArrowRight')show(now+1,1);else return;e.preventDefault()});
{let x0=null;view.addEventListener('pointerdown',e=>{x0=e.clientX;view.setPointerCapture(e.pointerId)});
 view.addEventListener('pointermove',e=>{if(x0!==null&&!taking)view.style.setProperty('--dx',(e.clientX-x0)*.5+'px')});
 const up=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;view.style.removeProperty('--dx');if(e.type==='pointerup'&&Math.abs(d)>46)show(now+(d<0?1:-1),d<0?1:-1)};view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up)}
function strip(){
 frames.forEach((f,i)=>{const on=taken.has(i);f.classList.toggle('ada',on);$('.wf-acts',f).hidden=!on;$('.wf-fav',f).setAttribute('aria-pressed',String(liked.has(i)))});
 saveStrip.disabled=!taken.size;
 stat.textContent=!taken.size?'Belum ada yang dijepret. Fotonya tetap bisa kalian lihat di sini.':liked.size?`${Math.min(4,liked.size)} favorit akan masuk ke strip kalian.`:`${taken.size} dari 6 momen tersimpan. Strip memuat sampai empat foto.`;
}
async function shoot(){
 if(taking)return;taking=true;const i=now,f=frames[i];
 await shots[i].decode?.().catch(()=>{});
 knob.classList.add('tekan');view.classList.add('fokus');await wait(430);view.classList.remove('fokus');view.classList.add('jepret');await wait(150);knob.classList.remove('tekan');await wait(230);view.classList.remove('jepret');
 if(motion){
  /* foto keluar dari bawah kamera, lalu turun ke lembar kontak */
  $('img',print).src=shots[i].currentSrc||shots[i].src;$('figcaption',print).textContent=W.moments[i][1];print.style.visibility='visible';
  const img=$('img',print);
  img.animate([{filter:'brightness(.18) sepia(1)'},{filter:'brightness(.5) sepia(.7)',offset:.4},{filter:'none'}],{duration:1500,easing:'ease-out'});
  await print.animate([{transform:'translate(-50%,-6%)'},{transform:'translate(-50%,86%) rotate(-2.500deg)'}],{duration:900,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished;
  await wait(720);
  const a=print.getBoundingClientRect(),t=$('.wf-see',f);if(innerWidth<=760)$('.wf-strip').scrollTo({left:f.offsetLeft-innerWidth/2+f.offsetWidth/2,behavior:'smooth'}),await wait(330);
  const b=t.getBoundingClientRect(),dx=b.left+b.width/2-a.left-a.width/2,dy=Math.min(innerHeight*1.1,b.top+b.height/2)-a.top-a.height/2;
  await print.animate([{transform:'translate(-50%,86%) rotate(-2.500deg)'},{transform:`translate(calc(-50% + ${dx}px),calc(86% + ${dy}px)) scale(${b.width/a.width*.96}) rotate(0deg)`}],{duration:640,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished;
  print.style.visibility='hidden';print.getAnimations().forEach(x=>x.cancel());
 }
 taken.add(i);strip();taking=false;
}
$('.wf-shoot').addEventListener('click',shoot);knob.addEventListener('click',shoot);
frames.forEach((f,i)=>{
 $('.wf-see',f).addEventListener('click',()=>{show(i);const r=cam.getBoundingClientRect();if(r.top<-r.height*.3)cam.scrollIntoView({block:'center',behavior:motion?'smooth':'auto'})});
 $('.wf-fav',f).addEventListener('click',()=>{if(liked.has(i))liked.delete(i);else if(liked.size>=4){stat.textContent='Strip hanya muat empat favorit. Lepas satu dulu, ya.';return}else liked.add(i);strip()});
 $('.wf-redo',f).addEventListener('click',()=>{taken.delete(i);liked.delete(i);strip();show(i);$('.wf-shoot').focus({preventScroll:true});const r=cam.getBoundingClientRect();if(r.top<-r.height*.3)cam.scrollIntoView({block:'center',behavior:motion?'smooth':'auto'})});
});
saveStrip.addEventListener('click',async()=>{
 const pick=[...(liked.size?liked:taken)].sort((a,b)=>a-b).slice(0,4);if(!pick.length)return;await roundFonts();
 const pw=800,ph=Math.round(pw*2/3),gap=34,w=900,k=document.createElement('canvas');k.width=w;k.height=50+pick.length*(ph+gap)+250;const c=k.getContext('2d');
 c.fillStyle='#FBF3E4';c.fillRect(0,0,w,k.height);
 for(const [n,i] of pick.entries())c.drawImage(await image(shots[i].getAttribute('src')),50,50+n*(ph+gap),pw,ph);
 c.fillStyle='#6E1420';c.textAlign='center';const n=both()||'Yang kecil, yang tinggal.',y=50+pick.length*(ph+gap)+72;
 fit(c,n,760,64,`400 $px ${FONT.round}`);c.fillText(n,w/2,y);c.font=`500 28px ${FONT.hand}`;c.fillText(validDate()?niceDate(us.tanggal):'Love is brewing.',w/2,y+52);
 c.font=`700 22px ${FONT.body}`;c.fillText('Jarea Coffee Wedding, foto inspirasi',w/2,y+112);
 try{save(await blobOf(k),slug('strip'));stat.textContent='Strip fotonya sudah diunduh.'}catch{stat.textContent='Strip belum bisa dibuat di browser ini.'}
});

/* ---------- 4. undangan untuk Jarea ---------- */
const wu=$('.wu'),form=$('.wu-form'),E=form.elements,steps=$$('fieldset',form),tabs=$$('.wu-pages button'),cardEl=$('.wu-card'),cardImg=$('.wu-card>img'),back=$('.wu-back'),next=$('.wu-next'),seal=$('.wu-seal'),done=$('.wu-done'),deskEl=$('.wu-desk'),env=$('.wu .l-env');
let step=0;const v=n=>E[n].value.trim();
const pack=()=>W.packages.find(p=>String(p.cups)===E.paket.value);
const styleName=()=>us.gaya?$(`.wu-dot.${us.gaya} span`).textContent:'';
const place=()=>[E.venuenanti.checked?'':v('venue'),v('kota')].filter(Boolean).join(', ');
function go(i,focus=true){
 step=Math.max(0,Math.min(4,i));steps.forEach((s,j)=>{s.hidden=j!==step;s.classList.toggle('masuk',j===step&&focus)});
 tabs.forEach((t,j)=>{t.parentElement.classList.toggle('lewat',j<step);if(j===step)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current')});
 back.hidden=step===0;next.hidden=step===4;seal.hidden=step!==4;if(step===4)summary();
 if(focus){$('legend',steps[step]).focus({preventScroll:true});const r=form.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.7)form.scrollIntoView({block:'start',behavior:motion?'smooth':'auto'})}
}
function facts(){
 const p=pack(),g=Number(v('tamu'));
 return[['Nama',both(),0],['Tanggal',validDate()&&!E.tglnanti.checked?longDate(us.tanggal):E.tglnanti.checked?'Masih menentukan tanggal':'',1],['Lokasi',place()+(E.venuenanti.checked?(v('kota')?', venue belum dipilih':'Venue belum dipilih'):''),1],['Tamu',g>0?`sekitar ${g.toLocaleString('id-ID')} orang`:'',2],['Cup',p?`${p.cups} cup Kopi Susu Nyalse`:'',2],['Desain',styleName(),3],['Catatan',v('pesan'),3]];
}
function summary(){
 $('.wu-sum').replaceChildren(...facts().map(([t,d,i])=>{const r=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),b=document.createElement('button');dt.textContent=t;dd.textContent=d||'Belum diisi, boleh menyusul';b.type='button';b.textContent='Ubah';b.setAttribute('aria-label','Ubah '+t.toLowerCase());b.addEventListener('click',()=>go(i));r.append(dt,dd,b);return r}));
}
function live(){
 const a=name('satu'),b=name('dua'),n=both(),p=pack(),set=(s,t,ghost)=>{const el=$(s,cardEl);el.textContent=t||ghost||'';el.classList.toggle('kosong',!t&&!!ghost)};
 const first=x=>[...x][0]?.toUpperCase()||'';
 set('.wu-mono',a&&b?`${first(a)} & ${first(b)}`:first(a||b));set('.wu-us',n,'nama kalian berdua');
 const us0=$('.wu-us',cardEl);us0.style.fontSize=n.length>34?'5.4cqw':n.length>20?'6.8cqw':'';
 set('.wu-when',validDate()&&!E.tglnanti.checked?niceDate(us.tanggal):'',E.tglnanti.checked?'tanggalnya menyusul':'tanggal bahagia kalian');set('.wu-where',place(),E.venuenanti.checked?'tempatnya menyusul':'kota dan tempatnya');
 set('.wu-cups',p?`Coffee Wedding, ${p.cups} Cups`:'Coffee Wedding');set('.wu-love',n&&n.length<=24?`With love, ${n}`:'With love');
 E.tanggal.disabled=E.tglnanti.checked;E.venue.disabled=E.venuenanti.checked;
 const g=Number(v('tamu'));$('.wu-ratio').textContent=p&&g>p.cups?`Tamunya lebih banyak dari ${p.cups} cup. Tanyakan penyesuaiannya ke tim Jarea.`:'';
 const s=us.gaya||'klasik';E.gaya.value=us.gaya;
 if(cardEl.dataset.style!==s){cardEl.dataset.style=s;const src=CARD[s];image(src).then(()=>{if(cardEl.dataset.style!==s)return;cardEl.classList.remove('ganti');void cardEl.offsetWidth;cardEl.classList.add('ganti');setTimeout(()=>{cardImg.src=src},motion?260:0)})}
 $$('.l-row input').forEach(r=>{r.checked=r.value===E.paket.value});
}
form.addEventListener('input',e=>{if(e.target.name==='gaya'){us.gaya=e.target.value;changed()}else live()});
$$('.l-row input').forEach(r=>r.addEventListener('change',()=>{E.paket.value=r.value;live()}));
$('.l-menu .l-btn').addEventListener('click',()=>{const r=$('.l-row input:checked');if(r){E.paket.value=r.value;live()}});
hooks.push(live);
next.addEventListener('click',()=>go(step+1));back.addEventListener('click',()=>go(step-1));tabs.forEach(t=>t.addEventListener('click',()=>go(Number(t.dataset.to))));
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')&&step<4){e.preventDefault();go(step+1)}});
/* pesan hanya memuat hal yang benar-benar diisi */
function message(){
 const n=both(),p=pack(),g=Number(v('tamu')),L=['Halo Jarea Coffee!','',n?`Kami ${n} tertarik menghadirkan Coffee Wedding di hari bahagia kami.`:'Kami tertarik menghadirkan Coffee Wedding di hari bahagia kami.',''];
 const add=(k,t)=>{if(t)L.push(`${k}: ${t}`)};
 add('Tanggal',E.tglnanti.checked?'masih kami tentukan':validDate()?longDate(us.tanggal):'');
 add('Lokasi',place()+(E.venuenanti.checked?(v('kota')?' (venue belum dipilih)':'venue belum dipilih'):''));
 add('Perkiraan tamu',g>0?`${g.toLocaleString('id-ID')} orang`:'');add('Jumlah cup',p?String(p.cups):'');add('Paket',p?`Kopi Susu Nyalse ${p.cups} cup`:'');add('Preferensi desain',styleName());add('Catatan',v('pesan'));
 if(L[L.length-1]!=='')L.push('');
 L.push('Boleh dibantu informasi ketersediaan dan penawaran terbarunya?','','Terima kasih!');return L.join('\n');
}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(wu.classList.contains('kirim'))return;wu.classList.add('kirim');
 const n=both();$('.wu-ready h3').textContent=n?`${n}, undangan kalian sudah siap.`:'Undangan kalian sudah siap.';
 $('.wu-wa').href=form.dataset.wa+'?text='+encodeURIComponent(message());
 const a=cardEl.getBoundingClientRect(),copy=cardEl.cloneNode(true);
 env.className='l-env mini unseal flap rise';deskEl.hidden=true;done.hidden=false;done.classList.add('jalan');
 (wu.offsetHeight<=innerHeight+60?wu:done).scrollIntoView({block:'center',behavior:'auto'});
 if(motion){
  /* kartu yang sama maju ke tengah, lalu masuk ke amplop */
  const slot=$('.l-card',env),b=slot.getBoundingClientRect();slot.style.visibility='hidden';copy.classList.add('wu-kirim');copy.style.width=a.width+'px';copy.style.left='0';copy.style.top='0';copy.style.rotate='0deg';wu.append(copy);
  const s=b.width/a.width,mid=Math.min(1.05,innerHeight*.86/a.height);
  const at=(x,y,z,r)=>`translate(${x-a.width/2}px,${y-a.height/2}px) scale(${z}) rotate(${r}deg)`,sy=Math.min(Math.max(a.top+a.height/2,0),innerHeight);
  await copy.animate([{transform:at(a.left+a.width/2,sy,1,2)},{transform:at(innerWidth/2,innerHeight/2,mid,0),offset:.42,easing:'ease-in-out'},{transform:at(innerWidth/2,innerHeight/2,mid,0),offset:.62,easing:'cubic-bezier(.5,0,.2,1)'},{transform:at(b.left+b.width/2,b.top+a.height*s/2,s,-5)}],{duration:2300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished;
  slot.style.visibility='';await copy.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).finished;copy.remove();
 }
 env.classList.remove('rise');await wait(850);env.classList.remove('flap');await wait(720);env.classList.remove('unseal');env.classList.add('sealed');
 $('.wu-ready h3').focus({preventScroll:true});done.classList.remove('jalan');wu.classList.remove('kirim');
});
$('.wu-edit').addEventListener('click',()=>{done.hidden=true;deskEl.hidden=false;go(0)});
go(0,false);live();
})();
