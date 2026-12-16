'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const motion=document.documentElement.classList.contains('motion');
const clamp=v=>Math.min(1,Math.max(0,v));

/* Titik di miniatur */
const spots=$$('.t-spot'),bubble=$('.t-bubble');
spots.forEach(spot=>spot.addEventListener('click',()=>{
 spots.forEach(s=>s.setAttribute('aria-pressed',String(s===spot)));
 bubble.querySelector('b').textContent=spot.dataset.title;
 bubble.querySelector('p').textContent=spot.dataset.text;
 bubble.classList.remove('pop');void bubble.offsetWidth;bubble.classList.add('pop');
}));

/* Kalimat: pecah per kata, lalu menyala mengikuti scroll */
const manifesto=$('.t-manifesto');
[...manifesto.childNodes].forEach(node=>{
 if(node.nodeType!==3)return;
 const fragment=document.createDocumentFragment();
 node.textContent.split(/(\s+)/).forEach(word=>{
  if(!word.trim()){fragment.append(word);return}
  const span=document.createElement('span');span.textContent=word;fragment.append(span);
 });
 node.replaceWith(fragment);
});
const words=[...manifesto.children],route=$('.t-route');
function onScroll(){
 const r=manifesto.getBoundingClientRect();
 const lit=Math.round(clamp((innerHeight*.85-r.top)/(r.height+innerHeight*.3))*words.length);
 words.forEach((w,i)=>w.classList.toggle('lit',i<lit));
 route.style.setProperty('--e',clamp((innerHeight-route.getBoundingClientRect().top)/(innerHeight*.7)));
}
if(motion){addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll()}

/* Rute */
const data=JSON.parse($('#t-data').textContent);
const points={dago:[110,80],alun:[110,210],me:[110,340],logam:[490,340],talaga:[490,210]};
const line=$('.t-line'),rider=$('.t-rider');
let frame=0;
function path(from,to){
 const [ax,ay]=points[from],[bx,by]=points[to];
 if(ay===by)return `M${ax} ${ay}H${bx}`;
 const dir=by>ay?1:-1;
 return `M${ax} ${ay}H276Q300 ${ay} 300 ${ay+24*dir}V${by-24*dir}Q300 ${by} 324 ${by}H${bx}`;
}
function ride(){
 cancelAnimationFrame(frame);
 const total=line.getTotalLength(),start=performance.now(),duration=motion?1600:0;
 line.style.strokeDasharray=total;
 const step=now=>{
  const raw=duration?clamp((now-start)/duration):1,t=raw*raw*(3-2*raw),pt=line.getPointAtLength(total*t);
  line.style.strokeDashoffset=total*(1-t);
  rider.setAttribute('transform',`translate(${pt.x} ${pt.y})`);
  if(raw<1)frame=requestAnimationFrame(step);
 };
 step(start);
}
function external(a,href,label){a.href=href;a.textContent=label+' ↗';a.target='_blank';a.rel='noopener noreferrer'}
function update(){
 const origin=data.landmarks.find(x=>x.id===$('input[name=origin]:checked').value);
 const branch=data.branches.find(x=>x.id===$('input[name=branch]:checked').value);
 line.setAttribute('d',path(origin.id,branch.id));
 $$('[data-at]').forEach(g=>g.classList.toggle('on',g.dataset.at===origin.id||g.dataset.at===branch.id));
 $('.t-from').textContent=origin.name;
 $('.t-to').textContent='Jarea '+branch.name;
 $('.t-address').textContent=branch.address||'Alamat lengkap belum terverifikasi. Tanyakan titik lokasi kepada admin.';
 if(branch.destination){
  const url=new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api','1');url.searchParams.set('destination',branch.destination);
  if(origin.origin)url.searchParams.set('origin',origin.origin);
  external($('.t-go'),url.href,'Buka rute di Google Maps');
 }else external($('.t-go'),data.whatsapp+'?text='+encodeURIComponent('Halo Jarea, boleh minta titik lokasi cabang '+branch.name+'?'),'Tanya lokasi ke admin');
 $('.t-delivery').replaceChildren(...Object.entries(branch.delivery).map(([name,url])=>{const a=document.createElement('a');external(a,url,name);return a}));
 ride();
}
$$('.t-picks input').forEach(i=>i.addEventListener('change',update));
update();
/* motor baru jalan saat peta terlihat */
new IntersectionObserver(([e],observer)=>{if(e.isIntersecting){ride();observer.disconnect()}},{threshold:.5}).observe($('.t-board'));
})();
