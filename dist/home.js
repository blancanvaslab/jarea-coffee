'use strict';
(()=>{
const root=document.documentElement,motion=root.classList.contains('motion');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const range=(p,a,b)=>clamp((p-a)/(b-a));

/* Struk mood */
const moods=$$('.h-moods button'),receipts=$$('.h-receipt');
moods.forEach(b=>b.addEventListener('click',()=>{
 moods.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 receipts.forEach(r=>r.classList.toggle('is-on',r.dataset.mood===b.dataset.mood));
 if(innerWidth<=860)$('.h-printer').scrollIntoView({behavior:motion?'smooth':'auto',block:'nearest'});
}));
if(!motion)return;


/* Satu alur: semua objek digerakkan oleh progres scroll section .h-cine */
const cine=$('.h-cine'),set=$('.h-set'),canvas=$('.h-fx'),ctx=canvas.getContext('2d');
const parts=$$('.h-grinder img').sort((a,b)=>a.className.localeCompare(b.className)),grinder=$('.h-grinder');
const dripper=$('.h-dripper'),kettle=$('.h-kettle'),finalCup=$('.h-finalcup');
const words=$$('.h-words span'),steps=$$('.h-steps li'),dots=$$('.h-dots i'),orbits=$('.h-orbits'),cards=$$('.h-orbit');
const beanImgs=[2,3,5,7,9].map(n=>{const i=new Image();i.src=`/img/bean${n}.png`;return i});
/* posisi atas tiap bagian grinder (% tinggi): [rapat, terurai] */
const closed=[9,35.5,41.5,84.4],open_=[-6,29.4,59.4,105];
let cineP=0,sceneOn=0;
function setScene(i){
 if(i===sceneOn)return;sceneOn=i;
 words.forEach((w,n)=>w.classList.toggle('is-on',n===i));
 steps.forEach((li,n)=>li.classList.toggle('is-on',n===i));
 dots.forEach((d,n)=>d.classList.toggle('is-on',n===i));
 orbits.classList.toggle('is-on',i===3);
}
function placeObjects(){
 const p=cineP,wide=innerWidth>860;
 const explode=ease(range(p,.23,.36)),leave=ease(range(p,.46,.53));
 parts.forEach((el,n)=>el.style.top=lerp(closed[n],open_[n],explode)+'%');
 grinder.style.opacity=1-leave;grinder.style.transform=`translateY(${-leave*45}%) scale(${1+ease(range(p,0,.22))*.06})`;
 const inD=ease(range(p,.48,.56)),outD=ease(range(p,.74,.8));
 dripper.style.opacity=inD*(1-outD);dripper.style.transform=`translateY(${(1-inD)*40-outD*25}%)`;
 const inK=ease(range(p,.53,.6)),tilt=ease(range(p,.59,.64))*(1-ease(range(p,.72,.76)));
 kettle.style.opacity=inK*(1-outD);
 kettle.style.transform=`translate(${(1-inK)*60}%,${(1-tilt)*8}%) rotate(${-22*tilt}deg)`;
 const inC=ease(range(p,.76,.84));
 finalCup.style.opacity=inC;finalCup.style.transform=`translateY(${(1-inC)*30}%) scale(${lerp(.7,1,inC)*(wide?.86:.65)})`;
 if(!wide)finalCup.style.transform=`translateY(${(1-inC)*30-10}%) scale(${lerp(.5,.65,inC)})`;
 set.style.setProperty('--sx',wide?lerp(9,0,ease(range(p,.72,.8)))+'vw':'0px');
 cards.forEach((card,n)=>card.style.setProperty('--in',ease(range(p,.8+n*.025,.9+n*.025))));
}
/* partikel: biji jatuh, bubuk kopi, dan aliran air */
const fract=v=>v-Math.floor(v),noise=n=>fract(Math.sin(n*127.1)*43758.5);
function drawFx(time){
 const t=time/1000,p=cineP,dpr=Math.min(2,devicePixelRatio||1),w=set.clientWidth,pad=.3;
 /* kanvas dilebihkan ke atas lewat ruang gambar agar biji bisa jatuh dari luar set */
 if(canvas.width!==Math.round(w*dpr)){canvas.width=canvas.height=Math.round(w*dpr)}
 const u=canvas.width/100;ctx.clearRect(0,0,canvas.width,canvas.height);
 const dot=(x,y,r,color,a)=>{ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x*u,y*u,r*u,0,7);ctx.fill()};
 const rain=1-range(p,.2,.27);
 if(rain>0)for(let i=0;i<22;i++){
  const f=fract(t*(.3+noise(i)*.22)+noise(i+40)),x=50+(noise(i+9)-.5)*(17-f*10),y=lerp(-12,24,f*f),s=2.7+noise(i+3)*1.6,img=beanImgs[i%5];
  if(!img.complete||!img.naturalWidth)continue;
  ctx.save();ctx.globalAlpha=rain*Math.min(1,f*5,(1-f)*6);ctx.translate(x*u,y*u);ctx.rotate(i+t*(noise(i+5)*3-1.5));
  ctx.drawImage(img,-s*u/2,-s*u*.7,s*u,s*u*img.naturalHeight/img.naturalWidth);ctx.restore();
 }
 const grind=range(p,.3,.36)*(1-range(p,.45,.5));
 if(grind>0)for(let i=0;i<420;i++){
  const f=fract(t*.45+noise(i)),swirl=Math.sin(f*11+t*2)*(1+f*5),x=50+swirl+(noise(i+1)-.5)*(1.5+f*9),y=lerp(51,103,f);
  dot(x,y,.18+noise(i+2)*.42,['#3d2014','#6b3a20','#8a5231'][i%3],grind*(1-f*.7));
 }
 const fill=range(p,.52,.55)*(1-range(p,.58,.61));
 if(fill>0)for(let i=0;i<220;i++){
  const f=fract(t*.8+noise(i)),x=50+(noise(i+1)-.5)*(3+(1-f)*7),y=lerp(-6,38,f);
  dot(x,y,.16+noise(i+2)*.4,['#3d2014','#6b3a20','#8a5231'][i%3],fill);
 }
 const pour=range(p,.63,.65)*(1-range(p,.71,.73));
 if(pour>0){
  ctx.globalAlpha=.9*pour;ctx.lineCap='round';
  [[1.15,'#b9d3dc'],[.55,'#ffffff']].forEach(([lw,color])=>{
   ctx.strokeStyle=color;ctx.lineWidth=lw*u;ctx.beginPath();ctx.moveTo(51*u,18.2*u);
   ctx.quadraticCurveTo((48.6+Math.sin(t*9)*.25)*u,23*u,(49.6+Math.sin(t*13)*.3)*u,37.5*u);ctx.stroke();
  });
  for(let i=0;i<14;i++){const f=fract(t*2+noise(i));dot(49.6+(noise(i+4)-.5)*9*f,37.5-Math.sin(f*3.14)*3,.3,'#ffffff',pour*(1-f))}
  for(let i=0;i<3;i++){const f=fract(t*1.4+i/3);dot(44.5,lerp(70,82,f*f),.55,'#6b3a20',pour)}
 }
 ctx.globalAlpha=1;
}
let looping=false,visible=false;
function loop(time){if(!visible){looping=false;return}drawFx(time);requestAnimationFrame(loop)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!looping){looping=true;requestAnimationFrame(loop)}}).observe(cine);

/* Rak beans: ukur jarak geser */
const shelf=$('.h-shelf'),track=$('.h-track');
const measure=()=>{shelf.style.setProperty('--travel',Math.max(0,track.scrollWidth-innerWidth)+'px');update()};
/* fokus keyboard pada kartu harus membawa rak ke kartu tersebut */
track.addEventListener('focusin',e=>{if(innerWidth<=860)return;const card=e.target.closest('.h-bagcard');if(!card)return;const x=card.offsetLeft+card.offsetWidth/2-innerWidth/2;scrollTo({top:shelf.offsetTop+Math.max(0,Math.min(x,track.scrollWidth-innerWidth)),behavior:'auto'})});

/* Scroll: satu handler untuk semua transisi */
const hero=$('.h-hero'),order=$('.h-order'),tapes=$('.h-tapes'),wedding=$('.h-wedding'),envelope=$('.h-envelope'),visit=$('.h-visit');
const road=$('.h-road'),rider=$('.h-rider'),cup=$('.h-cup'),header=$('header.topbar');
const roadLength=road.getTotalLength();
const pinned=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const entering=(el,span=.8)=>clamp((innerHeight-el.getBoundingClientRect().top)/(innerHeight*span));
let lastY=scrollY,queued=false;
function update(){
 queued=false;
 const y=scrollY;
 header.classList.toggle('is-away',y>lastY&&y>200&&!$('#navigation').classList.contains('open'));lastY=y;

 const h=pinned(hero);
 hero.style.setProperty('--p',h);
 hero.style.setProperty('--f',ease(range(h,.12,.74)));
 hero.style.setProperty('--t',ease(range(h,.62,.86)));
 cup.style.setProperty('--tilt',lerp(0,-26,ease(range(h,0,.4)))+'deg');

 cineP=pinned(cine);
 cine.style.setProperty('--p',cineP);
 setScene(cineP<.22?0:cineP<.48?1:cineP<.76?2:3);
 placeObjects();

 order.style.setProperty('--e',ease(entering(order,.7)));
 tapes.style.setProperty('--shift',-(entering(tapes,1.6)*420)+'px');
 if(innerWidth>860){const r=shelf.getBoundingClientRect();shelf.style.setProperty('--x',clamp(-r.top/Math.max(1,r.height-innerHeight))*Math.max(0,track.scrollWidth-innerWidth))}
 wedding.style.setProperty('--e',ease(entering(wedding,.85)));
 const open=ease(clamp((innerHeight*.95-envelope.getBoundingClientRect().top)/(innerHeight*.5)));
 envelope.style.setProperty('--open',open);envelope.classList.toggle('is-open',open>.5);

 const v=visit.getBoundingClientRect(),go=clamp((innerHeight*.75-v.top)/(v.height*.75));
 const pt=road.getPointAtLength(go*roadLength);
 rider.setAttribute('transform',`translate(${pt.x} ${pt.y})`);
}
const request=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
addEventListener('scroll',request,{passive:true});
addEventListener('resize',measure,{passive:true});
document.fonts?.ready.then(measure);
measure();

/* Parallax halus mengikuti kursor di hero */
const win=$('.h-window');
win.querySelectorAll('[data-depth]').forEach(el=>el.style.setProperty('--d',el.dataset.depth/2));
if(matchMedia('(pointer:fine)').matches)$('.h-hero-stage').addEventListener('pointermove',e=>{
 win.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));
 win.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3));
});
})();
