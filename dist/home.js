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
'use strict';
(()=>{
const root=document.documentElement,motion=root.classList.contains('motion');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const range=(p,a,b)=>clamp((p-a)/(b-a));

/* Kasir: kata, produk, coretan, stiker, dan rincian berganti bersama sesuai mood */
const poster=$('.o-stage'),moodTabs=$$('.o-moods [role=group] button'),wordButton=$('.o-words');
const moodKeys=['kedai','antar','rumah','nikah'],moodParts=$$('.o-stage [data-i]'),scribble=$('.o-scribble');
let mood=0;
function setMood(i){
 const next=(i+moodKeys.length)%moodKeys.length;
 if(next===mood)return;
 moodParts.forEach(el=>{const n=+el.dataset.i;el.classList.toggle('is-out',n===mood);el.classList.toggle('is-on',n===next)});
 mood=next;poster.dataset.mood=moodKeys[mood];
 moodTabs.forEach((t,n)=>t.setAttribute('aria-pressed',String(n===mood)));
 wordButton.setAttribute('aria-label',`Aku lagi mau ${$('.o-word.is-on').textContent} Ketuk untuk ganti mood`);
 scribble.classList.remove('redraw');void scribble.getBoundingClientRect();scribble.classList.add('redraw');
}
moodTabs.forEach((t,i)=>t.addEventListener('click',()=>setMood(i)));
wordButton.addEventListener('click',()=>setMood(mood+1));
if(motion){
 /* masuk bertahap sekali, lalu gerak halus hanya selama section terlihat */
 $$('.o-moods button').forEach((b,n)=>b.style.setProperty('--k',n));
 new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();poster.classList.add('is-seen','is-arriving');setTimeout(()=>poster.classList.remove('is-arriving'),1600)},{threshold:.3}).observe(poster);
 new IntersectionObserver(([e])=>poster.classList.toggle('is-live',e.isIntersecting)).observe(poster);
 let waiting=false;
 addEventListener('scroll',()=>{
  if(waiting||!poster.classList.contains('is-live'))return;
  waiting=true;requestAnimationFrame(()=>{waiting=false;const r=poster.getBoundingClientRect();poster.style.setProperty('--sy',Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight)).toFixed(3))});
 },{passive:true});
 if(matchMedia('(hover:hover)').matches){
  poster.addEventListener('pointermove',e=>{const r=poster.getBoundingClientRect();poster.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));poster.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  /* tombol utama sedikit tertarik ke kursor */
  $$('.o-cta').forEach(cta=>{
   cta.addEventListener('pointermove',e=>{const r=cta.getBoundingClientRect();cta.style.setProperty('--bx',((e.clientX-r.left-r.width/2)*.12).toFixed(1));cta.style.setProperty('--by',((e.clientY-r.top-r.height/2)*.22).toFixed(1))});
   cta.addEventListener('pointerleave',()=>{cta.style.setProperty('--bx',0);cta.style.setProperty('--by',0)});
  });
 }
}

/* Jarea City: kota mini, rute digambar mengikuti jalan, lalu Vespa berangkat. Satu putaran gambar untuk semuanya, jadi tidak pernah bertumpuk. */
(()=>{
const city=$('.c-city'),stage=$('.c-stage'),world=$('.c-world');
const {W,H,PAD,ANGKOT,SHOPS,NAMES,ROUTES,END,tracer}=KOTA;
const made={};
const routeOf=(f,t)=>made[f+t]||=tracer(ROUTES[f][t],END[f][t]);

const vespa=$('.c-vespa'),flip=$('.c-flip'),angkot=$('.c-angkot'),angkotImg=angkot.querySelector('img'),dust=$$('.c-dust i');
const lines=$$('.c-route path'),say=$('.c-say'),barista=$('.c-barista'),spark=$('.c-spark'),cat=$('.c-cat');
const froms=$$('[data-from]'),tos=$$('[data-to]'),signs=$$('[data-sign]'),shops=$$('[data-shop]');
const gas=$('.c-gas'),status=$('.c-status'),quick=$('.c-quick');
let from='me',to='logam',state='idle',trip=null,live=false,last=0;

/* ---------- kamera ---------- */
let sw=1,sh=1,base=1,small=false;
const cam={x:680,y:446,z:1},aim={x:680,y:446,z:1,ax:.5,ay:.5};
const look=(x,y,z,ax=.5,ay=.5)=>Object.assign(aim,{x,y,z,ax,ay});
function rest(){if(small){const p=state==='idle'?routeOf(from,to).at(0):[SHOPS[to].x,SHOPS[to].y];look(p[0]+(state==='idle'?80:30),p[1]+(state==='idle'?0:30),state==='idle'?1.25:1.15,.5,.55)}else look(680,446,1)}
function measure(){
 sw=stage.clientWidth;sh=stage.clientHeight;small=innerWidth<1100;
 base=Math.max(sw/W,sh/H);world.style.width=W*base+'px';
}
let ax=.5,ay=.5;
function frameCamera(k){
 cam.x+=(aim.x-cam.x)*k;cam.y+=(aim.y-cam.y)*k;cam.z+=(aim.z-cam.z)*k*.8;ax+=(aim.ax-ax)*k;ay+=(aim.ay-ay)*k;
 const s=base*cam.z,x=Math.min(0,Math.max(sw-W*s,ax*sw-(cam.x+PAD)*s)),y=Math.min(0,Math.max(sh-H*s,ay*sh-cam.y*s));
 world.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${cam.z.toFixed(4)})`;
}

/* ---------- kendaraan ---------- */
const put=(el,x,y,ox,oy)=>{el.style.transform=`translate(${(x+PAD)*base}px,${y*base}px) translate(${-ox*100}%,${-oy*100}%)`};
let faceX=1,away=false;
function drawVespa(route,s){
 const [x,y]=route.at(s),[dx,dy]=route.dir(s);
 if(Math.abs(dx)>.12)faceX=dx<0?-1:1;
 if(Math.abs(dy)>.1)away=dy<0;
 vespa.classList.toggle('away',away);flip.style.transform=`scaleX(${faceX})`;
 vespa.style.setProperty('--head',Math.atan2(dy,dx)+'rad');
 /* di belakang kedai bila posisinya lebih jauh dari bangunan */
 const behind=(Math.abs(x-1040)<175&&y<745&&y>520)||(Math.abs(x-1140)<130&&y<258);
 vespa.style.zIndex=behind?2:4;
 put(vespa,x,y,faceX<0?(away?.43:.47):(away?.57:.53),away?.86:.88);
 return [x,y,dx,dy];
}
let puffAt=0,puffN=0;
function puff(x,y,now){
 if(now-puffAt<130)return;puffAt=now;
 const el=dust[puffN++%dust.length],px=(x+PAD)*base,py=(y-3)*base;
 el.animate([{opacity:.85,transform:`translate(${px}px,${py}px) scale(.4)`},{opacity:0,transform:`translate(${px+(Math.random()*16-8)*base}px,${py-(6+Math.random()*9)*base}px) scale(1.7)`}],{duration:620,easing:'ease-out'});
}
const angkotRoute=tracer(ANGKOT);let angkotAt=angkotRoute.length*.3,angkotStop=0;
function drawAngkot(dt,now){
 if(now>angkotStop)angkotAt+=dt*34;
 if(angkotAt>angkotRoute.length+260)angkotAt=0;
 const s=Math.min(angkotAt,angkotRoute.length),p=angkotRoute.at(s),[dx,dy]=angkotRoute.dir(s);
 put(angkot,p[0],p[1],.5,.84);
 angkotImg.style.transform=`scaleX(${dx<0?-1:1})`;
 angkot.style.opacity=Math.min(clamp(s/60),clamp((angkotRoute.length-s)/50));
 angkot.style.pointerEvents=s>60&&s<angkotRoute.length-40?'':'none';
}

/* ---------- balon ucapan ---------- */
let sayTimer=0;
function talk(text,x,y,kind=''){
 clearTimeout(sayTimer);say.hidden=true;say.textContent=text;say.className='c-say '+kind;
 say.style.left=(x+PAD)/W*100+'%';say.style.top=y/H*100+'%';void say.offsetWidth;say.hidden=false;
 sayTimer=setTimeout(()=>{say.hidden=true},2600);
}
let baristaTimer=0;
function greet(key,ms=2600){
 const [x,y]=SHOPS[key].door;clearTimeout(baristaTimer);barista.classList.remove('is-up');
 barista.style.left=(x+PAD)/W*100+'%';barista.style.top=y/H*100+'%';void barista.offsetWidth;barista.classList.add('is-up');
 baristaTimer=setTimeout(()=>barista.classList.remove('is-up'),ms);
}
const replay=(el,name)=>{el.classList.remove(name);void el.getBoundingClientRect();el.classList.add(name)};

/* ---------- perjalanan ---------- */
function setState(next){
 state=next;city.dataset.state=next;
 gas.setAttribute('aria-disabled',String(next==='ride'));
 gas.querySelector('span').textContent={idle:'Gas, berangkat!',ride:'Lagi otw...',done:'Udah sampai!'}[next];
}
function drawLine(route,shown){lines.forEach(l=>{l.setAttribute('d',route.d);l.style.strokeDasharray=`${route.length*shown} ${route.length+20}`;l.style.opacity=shown>0?1:0})}
function ready(){
 trip=null;setState('idle');
 const route=routeOf(from,to);drawLine(route,0);
 vespa.classList.remove('moving','idle');drawVespa(route,0);replay(vespa,'hop');
 setTimeout(()=>{if(state==='idle'){vespa.classList.remove('hop');vespa.classList.add('idle')}},650);
 rest();
}
function sync(){
 froms.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.from===from)));
 tos.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.to===to)));
 signs.forEach(b=>b.classList.toggle('is-on',b.dataset.sign===from));
 shops.forEach(b=>b.classList.toggle('is-on',b.dataset.shop===to));
 $$('[data-card]').forEach(c=>c.classList.toggle('is-on',c.dataset.card===to));
 /* tautan asli selalu tersedia, tanpa menunggu animasi. Lokasiku: Google Maps memakai lokasi pengguna sendiri */
 const start=froms.find(b=>b.dataset.from===from).dataset.origin,maps=$('.c-maps').dataset.base+(start?'&origin='+encodeURIComponent(start):'');
 $('.c-maps').href=maps;
 quick.href=to==='logam'?maps:quick.dataset.wa;quick.textContent=to==='logam'?'Langsung buka Google Maps ↗':'Langsung tanya titik ke admin ↗';
}
function choose(f,t){from=f;to=t;sync();ready();status.textContent=`${NAMES[from]} ke ${NAMES[to]}`}
function depart(){
 if(state==='ride')return;
 const route=routeOf(from,to);
 say.hidden=true;setState('ride');status.textContent=`Berangkat dari ${NAMES[from]} ke ${NAMES[to]}`;
 vespa.classList.remove('idle','hop');
 trip={route,clock:0,ride:Math.min(6,Math.max(3,route.length/215)),to};
 if(!motion){arrive();return}
 if(small)stage.scrollIntoView({block:'start',behavior:'smooth'});
}
function arrive(){
 const {route}=trip;trip=null;
 drawLine(route,1);const p=drawVespa(route,route.length);vespa.classList.remove('moving');vespa.style.zIndex=4;
 const shop=shops.find(b=>b.dataset.shop===to),s=SHOPS[to];
 replay(shop,'bounce');spark.style.left=(s.spark[0]+PAD)/W*100+'%';spark.style.top=s.spark[1]/H*100+'%';replay(spark,'go');
 greet(to,4200);talk('Sampai juga!',p[0]+92,p[1]-46);
 gas.querySelector('span').textContent='Udah sampai!';
 status.textContent=`Sampai di ${NAMES[to]}`;
 small?look(s.x+30,s.y+30,1.15,.5,.5):look(s.x+20,s.y+34,1.45,.64,.5);
 const mine=to+from;setTimeout(()=>{if(state==='ride'&&!trip&&mine===to+from)setState('done')},motion?800:0);
}
function ride(dt,now){
 const t=trip;t.clock+=dt;
 const {route}=t,line=clamp((t.clock-.25)/.75);drawLine(route,ease(line));
 const u=clamp((t.clock-.8)/t.ride);
 /* berangkat dan berhenti pelan, stabil di tengah */
 const a=.16,v=1/(1-a),pos=u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)*(1-u)/(2*a):v*(u-a/2);
 const s=pos*route.length,p=drawVespa(route,s);
 vespa.classList.toggle('moving',u>0&&u<1);
 if(u>.02&&u<.97)puff(p[0]-p[2]*20,p[1]-p[3]*14,now);
 small?look(p[0]+p[2]*40,p[1]-26,1.25,.5,.52):look(p[0]+p[2]*70,p[1]-24,1.5,.62,.54);
 if(u>=1)arrive();
}

/* ---------- putaran gambar: berhenti saat section di luar layar ---------- */
function tick(now){
 if(!live)return;
 const dt=Math.min(.2,(now-last)/1000);last=now;
 if(trip)ride(dt,now);
 if(motion)drawAngkot(dt,now);
 frameCamera(motion?1-Math.exp(-dt*3.4):1);
 requestAnimationFrame(tick);
}
function still(){measure();rest();const r=routeOf(from,to);drawVespa(r,state==='done'?r.length:0);if(!motion)drawAngkot(0,0);frameCamera(1)}
new IntersectionObserver(([e])=>{
 const was=live;live=e.isIntersecting;city.classList.toggle('is-live',live);
 if(live&&!was){last=performance.now();requestAnimationFrame(tick)}
}).observe(city);
new ResizeObserver(still).observe(stage);

/* ---------- pilihan: tiket dan benda di peta selalu sama ---------- */
froms.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.from,to)));
tos.forEach(b=>b.addEventListener('click',()=>choose(from,b.dataset.to)));
signs.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.sign,to)));
shops.forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.shop;if(key!==to||state==='done')choose(from,key);replay(b,'bounce');greet(key)}));
gas.addEventListener('click',depart);
$('.c-skip').addEventListener('click',()=>{if(trip)arrive()});
$$('.c-again').forEach(b=>b.addEventListener('click',()=>{
 const f=['me','alun','dago'],next=f[(f.indexOf(from)+1)%3];choose(next,to==='logam'?'talaga':'logam');gas.focus({preventScroll:true});
}));

/* ---------- kejutan ---------- */
vespa.addEventListener('click',()=>{if(trip)return;replay(vespa,'tin');const m=vespa.getBoundingClientRect(),w=world.getBoundingClientRect(),k=base*cam.z;talk('Tin tin!',(m.left+m.width/2-w.left)/k-PAD,(m.top-w.top)/k,'tin');setTimeout(()=>vespa.classList.remove('tin'),520)});
angkot.addEventListener('click',()=>{angkotStop=performance.now()+2200;const m=angkot.getBoundingClientRect(),w=world.getBoundingClientRect(),k=base*cam.z;talk('Kiri, Mang!',(m.left+m.width/2-w.left)/k-PAD,(m.top-w.top)/k)});
let catTimer=0;
cat.addEventListener('click',()=>{clearTimeout(catTimer);replay(cat,'awake');talk('Meow!',1185,722);catTimer=setTimeout(()=>cat.classList.remove('awake'),2600)});
$$('.c-spot').forEach(b=>b.addEventListener('click',()=>{const m=b.getBoundingClientRect(),w=world.getBoundingClientRect(),k=base*cam.z;talk(b.dataset.say,(m.left+m.width/2-w.left)/k-PAD,Math.max(96,(m.top+m.height*.3-w.top)/k))}));

/* ---------- siang dan malam ---------- */
const sun=$('.c-sun');let loaded=false;
function loadNight(){if(loaded)return;loaded=true;$$('.c-city .night').forEach(i=>{i.src=small&&i.dataset.small||i.dataset.src})}
sun.addEventListener('pointerenter',loadNight);sun.addEventListener('focus',loadNight);
sun.addEventListener('click',()=>{
 loadNight();const night=!city.classList.contains('is-night'),map=$('.c-map.night');
 const flipIt=()=>{city.classList.toggle('is-night',night);sun.setAttribute('aria-pressed',String(night));sun.querySelector('span').textContent=night?'balik ke siang':'ubah ke malam'};
 night&&!map.complete?map.addEventListener('load',flipIt,{once:true}):flipIt();
});

/* kota tampil utuh setelah gambarnya siap */
{const map=$('.c-map.day'),show=()=>city.classList.add('is-ready');map.complete&&map.naturalWidth?show():(map.addEventListener('load',show,{once:true}),map.addEventListener('error',show,{once:true}))}
measure();sync();ready();still();
})();
if(!motion)return;


/* Satu alur: semua objek digerakkan oleh progres scroll section .h-cine */
const cine=$('.h-cine'),set=$('.h-set'),canvas=$('.h-fx'),ctx=canvas.getContext('2d');
const grinder=$('.h-grinder'),stage=$('.h-cine-stage');
const dripper=$('.h-dripper'),kettle=$('.h-kettle'),finalCup=$('.h-finalcup');
const words=$$('.h-words span'),steps=$$('.h-steps li'),dots=$$('.h-dots i');
const beanImgs=[2,3,5,7,9].map(n=>{const i=new Image();i.src=`/img/bean${n}.png?v=ad960477`;return i});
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
const order=$('.h-order'),visit=$('.h-visit');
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

 spread();
 visit.style.setProperty('--e',ease(entering(visit,.75)));
}
const request=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
addEventListener('scroll',request,{passive:true});
addEventListener('resize',update,{passive:true});
document.fonts?.ready.then(update);
update();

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
$$('.h-order h2').forEach(el=>{el.style.setProperty('--pour',getComputedStyle(el).color);el.classList.add('pour');pourIO.observe(el)});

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

/* Datang dari halaman lain lewat /#jarea-city: tunggu tinggi halaman final, lalu langsung ke sana */
if(location.hash==='#jarea-city')addEventListener('load',()=>setTimeout(()=>document.getElementById('jarea-city').scrollIntoView({behavior:'instant'}),60));
