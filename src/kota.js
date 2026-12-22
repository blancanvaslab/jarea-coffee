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
