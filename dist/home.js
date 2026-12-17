'use strict';
(()=>{
const root=document.documentElement,motion=root.classList.contains('motion');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const range=(p,a,b)=>clamp((p-a)/(b-a));

/* Kasir: kata, benda, dan rincian berganti bersama */
const reel=$('.h-reel'),moodTabs=$$('.h-moods button:not(.h-shuffle)'),objs=$$('.h-objs img'),results=$$('.h-result');
let mood=0;
function setMood(i){
 mood=(i+results.length)%results.length;
 $('.h-reel-in').style.setProperty('--i',mood);
 moodTabs.forEach((t,n)=>t.setAttribute('aria-pressed',String(n===mood)));
 objs.forEach((o,n)=>o.classList.toggle('is-on',n===mood));
 results.forEach((r,n)=>r.classList.toggle('is-on',n===mood));
}
moodTabs.forEach((t,i)=>t.addEventListener('click',()=>setMood(i)));
reel.addEventListener('click',()=>setMood(mood+1));
$('.h-shuffle').addEventListener('click',()=>setMood(mood+1+Math.floor(Math.random()*(results.length-1))));

/* Peta: pilih asal dan cabang, rutenya digambar sambil motor berjalan */
const svg=$('.h-board svg'),NS='http://www.w3.org/2000/svg';
const route=$('.h-route'),bed=$('.h-route-bed'),bike=$('.h-bike'),bikeImg=$('.h-bike image');
const froms=$$('.h-picker [data-from]'),tos=$$('.h-picker [data-to]');
const make=(tag,attrs,parent)=>{const el=document.createElementNS(NS,tag);for(const k in attrs)el.setAttribute(k,attrs[k]);parent.append(el);return el};
/* blok kota dan jalan hanya hiasan */
for(let c=0;c<10;c++)for(let r=0;r<7;r++){
 const n=Math.abs(Math.sin(c*12.9+r*78.2)*43758)%1;
 if(n>.22)make('rect',{x:c*104+12,y:r*92+10,width:58+n*30,height:44+((n*7)%1)*28,rx:10},$('.h-blocks'));
}
$('.h-street').setAttribute('d',[104,208,312,416,520,624,728,832,936].map(x=>`M${x} 0V600`).join('')+[92,184,276,368,460,552].map(y=>`M0 ${y}H1000`).join(''));
const spots=$('.h-spots');
[...froms,...tos].forEach(btn=>{
 const shop=!!btn.dataset.to,g=make('g',{class:'h-spot'+(shop?' shop':''),transform:`translate(${btn.dataset.x} ${btn.dataset.y})`},spots);
 if(shop)make('circle',{class:'halo',r:18},g);
 make('circle',{r:shop?18:11},g);
 make('text',{y:shop?-78:44},g).textContent=shop?'Jarea '+btn.textContent:btn.textContent;
 g.addEventListener('click',()=>btn.click());
 btn.spot=g;
});
let from=froms[0],to=tos[0],drive=0,facing=-1;
function path(){
 const x1=+from.dataset.x,y1=+from.dataset.y,x2=+to.dataset.x,y2=+to.dataset.y;
 const mx=Math.round((x1+x2)/2),sx=Math.sign(x2-x1)||1,sy=Math.sign(y2-y1)||1,r=Math.min(30,Math.abs(x2-x1)/4,Math.abs(y2-y1)/2);
 return `M${x1} ${y1}H${mx-sx*r}Q${mx} ${y1} ${mx} ${y1+sy*r}V${y2-sy*r}Q${mx} ${y2} ${mx+sx*r} ${y2}H${x2}`;
}
function place(t){
 const len=route.getTotalLength(),at=len*t,p=route.getPointAtLength(at),ahead=route.getPointAtLength(Math.min(len,at+4));
 if(Math.abs(ahead.x-p.x)>.5)facing=ahead.x>p.x?1:-1;
 bike.setAttribute('transform',`translate(${p.x} ${p.y})`);
 bikeImg.setAttribute('transform',`scale(${-facing} 1)`);
 route.style.strokeDasharray=`${at} ${len+1}`;
 /* kamera mendekat mengikuti motor, lalu kembali melebar */
 const zoom=1-.3*Math.sin(Math.PI*t),w=1000*zoom,h=600*zoom;
 svg.setAttribute('viewBox',`${Math.min(1000-w,Math.max(0,p.x-w/2))} ${Math.min(600-h,Math.max(0,p.y-h/2))} ${w} ${h}`);
}
function go(){
 cancelAnimationFrame(drive);
 const d=path();route.setAttribute('d',d);bed.setAttribute('d',d);
 [...froms,...tos].forEach(b=>b.spot.classList.toggle('is-on',b===from||b===to));
 $$('.h-ticket>div').forEach(el=>el.classList.toggle('is-on',el.dataset.branch===to.dataset.to));
 const maps=$('.h-maps'),base=maps.href.split('&origin=')[0];
 maps.href=base+(from.dataset.origin?'&origin='+encodeURIComponent(from.dataset.origin):'');
 if(!motion){place(1);return}
 const start=performance.now(),total=2200;
 const step=now=>{const t=clamp((now-start)/total);place(ease(t));if(t<1)drive=requestAnimationFrame(step)};
 place(0);drive=requestAnimationFrame(step);
}
function select(list,btn){list.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))}
froms.forEach(b=>b.addEventListener('click',()=>{from=b;select(froms,b);go()}));
tos.forEach(b=>b.addEventListener('click',()=>{to=b;select(tos,b);go()}));
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){go();o.disconnect()}},{threshold:.45}).observe($('.h-board'));
{const d=path();route.setAttribute('d',d);bed.setAttribute('d',d);place(0)}
if(!motion)return;


/* Satu alur: semua objek digerakkan oleh progres scroll section .h-cine */
const cine=$('.h-cine'),set=$('.h-set'),canvas=$('.h-fx'),ctx=canvas.getContext('2d');
const grinder=$('.h-grinder'),stage=$('.h-cine-stage');
const dripper=$('.h-dripper'),kettle=$('.h-kettle'),finalCup=$('.h-finalcup');
const words=$$('.h-words span'),steps=$$('.h-steps li'),dots=$$('.h-dots i');
const beanImgs=[2,3,5,7,9].map(n=>{const i=new Image();i.src=`/img/bean${n}.png?v=396941b7`;return i});
let cineP=0,sceneOn=0;
function setScene(i){
 if(i===sceneOn)return;sceneOn=i;
 words.forEach((w,n)=>w.classList.toggle('is-on',n===i));
 steps.forEach((li,n)=>li.classList.toggle('is-on',n===i));
 dots.forEach((d,n)=>d.classList.toggle('is-on',n===i));
}
function placeObjects(){
 const p=cineP,wide=innerWidth>860;
 const leave=ease(range(p,.46,.53)),busy=range(p,.26,.29)*(1-range(p,.44,.47));
 grinder.style.opacity=1-leave;
 grinder.style.transform=`translate(${Math.sin(performance.now()/18)*busy*1.4}px,${-leave*30}%) scale(${lerp(.94,1,ease(range(p,0,.22)))})`;
 const inD=ease(range(p,.48,.56)),outD=ease(range(p,.74,.8));
 dripper.style.opacity=inD*(1-outD);dripper.style.transform=`translateY(${(1-inD)*40-outD*25}%)`;
 const inK=ease(range(p,.53,.6)),tilt=ease(range(p,.59,.64))*(1-ease(range(p,.72,.76)));
 kettle.style.opacity=inK*(1-outD);
 kettle.style.transform=`translate(${(1-inK)*60}%,${(1-tilt)*8}%) rotate(${-22*tilt}deg)`;
 const inC=ease(range(p,.76,.86));
 finalCup.style.opacity=inC;finalCup.style.transform=`translateY(${(1-inC)*30}%) scale(${lerp(.7,1,inC)*(wide?1.18:.65)})`;
 if(!wide)finalCup.style.transform=`translateY(${(1-inC)*30-10}%) scale(${lerp(.5,.65,inC)})`;
}
/* partikel: biji jatuh, bubuk kopi, dan aliran air */
const fract=v=>v-Math.floor(v),noise=n=>fract(Math.sin(n*127.1)*43758.5);
function drawFx(time){
 const t=time/1000,p=cineP,dpr=Math.min(2,devicePixelRatio||1),W=stage.clientWidth,H=stage.clientHeight,w=set.clientWidth;
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 /* biji jatuh: dibagi rata di kiri dan kanan grinder, dari atas sampai bawah layar */
 const rain=1-range(p,.2,.27),wide=W>860,count=wide?28:14,half=count/2,gap=w*.24,band=Math.max(20,W/2-gap);
 if(rain>0)for(let i=0;i<count;i++){
  const img=beanImgs[i%5];if(!img.complete||!img.naturalWidth)continue;
  const side=i%2?1:-1,col=Math.floor(i/2),x=W/2+side*(gap+band*(col+.25+noise(i+9)*.5)/half);
  const f=fract(t*(.13+noise(i)*.05)+fract(i*.618)),y=lerp(-80,H+80,f),s=(wide?30:18)+noise(i+3)*(wide?30:14);
  ctx.save();ctx.globalAlpha=rain;ctx.translate(x,y);ctx.rotate(i+t*(noise(i+5)*2-1));
  ctx.drawImage(img,-s/2,-s*.65,s,s*img.naturalHeight/img.naturalWidth);ctx.restore();
 }
 /* efek lain memakai koordinat .h-set (0..100) */
 const sr=set.getBoundingClientRect(),st=stage.getBoundingClientRect(),u=w/100;
 ctx.translate(sr.left-st.left,sr.top-st.top);
 const dot=(x,y,r,color,a)=>{ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x*u,y*u,r*u,0,7);ctx.fill()};
 /* bubuk halus keluar dari corong ke wadah */
 const grind=range(p,.26,.3)*(1-range(p,.44,.47));
 if(grind>0)for(let i=0;i<160;i++){
  const f=fract(t*1.5+noise(i)),x=48.5+(noise(i+1)-.5)*(1.6+f*3.4),y=lerp(61,65,f*f);
  dot(x,y,.14+noise(i+2)*.24,['#3d2014','#6b3a20','#8a5231'][i%3],grind*(.95-f*.3));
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

/* Layar beans: tiap produk membuka melingkar di atas yang sebelumnya */
const beans=$('.h-beans'),beanStage=$('.h-beans-stage'),panels=$$('.h-panel');
const openAt=i=>i?1+(i-1)*.9+.1:0;
function spread(){
 const o=-beans.getBoundingClientRect().top/innerHeight;
 const ks=panels.map((_,i)=>ease(range(o,openAt(i),openAt(i)+.8)));
 panels.forEach((el,i)=>{
  el.style.setProperty('--k',ks[i]);
  el.style.setProperty('--c',ks[i+1]||0);
  el.classList.toggle('is-live',ks[i]>0&&(ks[i+1]||0)<1);
 });
 beanStage.style.setProperty('--all',range(o,.5,.9));
 const total=beans.offsetHeight/innerHeight-1;
 beanStage.style.setProperty('--out',ease(range(o,total-.35,total+.35)));
}
/* fokus keyboard pada tautan membawa layar ke produk tersebut */
panels.forEach((el,i)=>el.addEventListener('focusin',()=>{
 if((+el.style.getPropertyValue('--k'))===1&&!(+el.style.getPropertyValue('--c')))return;
 scrollTo({top:beans.getBoundingClientRect().top+scrollY+(openAt(i)+.85)*innerHeight,behavior:'auto'});
}));

/* Scroll: satu handler untuk semua transisi */
const order=$('.h-order'),wedding=$('.h-wedding'),envelope=$('.h-envelope'),party=$('.h-party'),visit=$('.h-visit');
const header=$('header.topbar');
const pinned=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const entering=(el,span=.8)=>clamp((innerHeight-el.getBoundingClientRect().top)/(innerHeight*span));
let lastY=scrollY,queued=false;
function update(){
 queued=false;
 const y=scrollY;
 header.classList.toggle('is-away',y>lastY&&y>200&&!$('#navigation').classList.contains('open'));lastY=y;

 day();

 /* layar terakhir cerita ditahan diam selama layar beans membuka di atasnya */
 cineP=clamp(-cine.getBoundingClientRect().top/Math.max(1,cine.offsetHeight-innerHeight*2));
 cine.style.setProperty('--p',cineP);
 setScene(cineP<.22?0:cineP<.48?1:cineP<.76?2:3);
 placeObjects();

 order.style.setProperty('--e',ease(entering(order,.7)));
 wedding.style.setProperty('--e',ease(entering(wedding,.85)));
 const open=ease(clamp((innerHeight*.95-envelope.getBoundingClientRect().top)/(innerHeight*.5)));
 envelope.style.setProperty('--open',open);envelope.classList.toggle('is-open',open>.5);
 party.style.setProperty('--open',open);party.classList.toggle('is-cheers',open>.97);

 spread();
 visit.style.setProperty('--e',ease(entering(visit,.75)));
}
const request=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
addEventListener('scroll',request,{passive:true});
addEventListener('resize',update,{passive:true});
document.fonts?.ready.then(update);
update();

/* Kartu produk dan undangan miring mengikuti kursor */
if(matchMedia('(pointer:fine)').matches){
 const tilt=(el,area,xName,yName,power)=>{
  area.addEventListener('pointermove',e=>{const r=area.getBoundingClientRect();
   el.style.setProperty(xName,((e.clientX-r.left)/r.width-.5)*power+'deg');
   el.style.setProperty(yName,(.5-(e.clientY-r.top)/r.height)*power+'deg')});
  area.addEventListener('pointerleave',()=>{el.style.removeProperty(xName);el.style.removeProperty(yName)});
 };
 tilt(envelope,wedding,'--tx','--ty',16);
}

/* Satu hari di Jarea: jam, matahari, dan adegan digerakkan oleh scroll */
function day(){
 const sec=$('.h-day');if(!sec)return;
 const p=clamp(-sec.getBoundingClientRect().top/Math.max(1,sec.offsetHeight-innerHeight));
 const scene=p<.14?0:p<.36?1:p<.58?2:p<.8?3:4;
 if(sec.dataset.scene!==String(scene)||!sec.dataset.ready){
  sec.dataset.scene=scene;sec.dataset.ready=1;
  $$('.h-moments li').forEach(li=>{const i=+li.dataset.i;li.classList.toggle('is-on',i===scene);li.style.setProperty('--side',i<scene?-1:1)});
  $$('.h-hours button').forEach(b=>b.setAttribute('aria-current',String(+b.dataset.i===scene)));
 }
 sec.style.setProperty('--out',ease(range(p,.03,.135)));
 /* waktu: diam di tiap adegan, melompat di antaranya */
 const keys=[[0,6],[.14,7],[.3,7.5],[.4,12],[.52,12.5],[.62,16],[.74,16.5],[.84,20],[1,21]];
 let time=21;
 for(let k=1;k<keys.length;k++){const[a,x]=keys[k-1],[b,y]=keys[k];if(p<=b){time=lerp(x,y,range(p,a,b));break}}
 const hour=Math.floor(time),minute=Math.floor((time-hour)*60/5)*5;
 const text=String(hour).padStart(2,'0')+String(minute).padStart(2,'0');
 $$('.h-digit b').forEach((col,n)=>col.style.translate=`0 ${-text[n]}em`);
 /* matahari mengikuti busur elips yang sama dengan garis putus-putus */
 const angle=Math.PI*(1-clamp((time-5.6)/15.8)),sun=$('.h-sun');
 sun.style.left=50+44*Math.cos(angle)+'%';sun.style.top=100-74*Math.sin(angle)+'%';
}
$$('.h-digit').forEach(d=>d.innerHTML='<b>'+[...'0123456789'].map(n=>`<i>${n}</i>`).join('')+'</b>');
$$('.h-hours button').forEach(b=>b.addEventListener('click',()=>{
 const sec=$('.h-day'),at=[0,.24,.46,.69,.93][+b.dataset.i];
 scrollTo({top:sec.getBoundingClientRect().top+scrollY+(sec.offsetHeight-innerHeight)*at,behavior:'smooth'});
}));
day();

/* Judul section terisi seperti dituang saat masuk layar */
const pourIO=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-poured');pourIO.unobserve(e.target)}}),{threshold:.6});
$$('.h-order h2,.h-wedding h2,.h-visit h2,.h-journal h2').forEach(el=>{el.style.setProperty('--pour',getComputedStyle(el).color);el.classList.add('pour');pourIO.observe(el)});

/* Ayunan mengikuti kecepatan scroll, lalu mereda */
let before=scrollY,sway=0,swaying=false;
const settle=()=>{
 const now=scrollY,target=Math.max(-7,Math.min(7,(now-before)*.12));before=now;
 sway+=(target-sway)*.12;
 document.documentElement.style.setProperty('--sway',sway.toFixed(2));
 if(Math.abs(sway)>.05||target)requestAnimationFrame(settle);else swaying=false;
};
addEventListener('scroll',()=>{if(!swaying){swaying=true;requestAnimationFrame(settle)}},{passive:true});
})();
