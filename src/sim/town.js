// Ciudad: genera el terreno cercano, los terrenos para construir y sincroniza edificios con la civilización.
const SW=384,SH=256,GW=48,GH=32,PX=192,PY=114,RY=128;
let Z=null,view='map',cityIx=0,selP=null,selB=null,selG=null,pairA=null,follow=false,held=null,zAcc=0;
const SKIN=['#f3cfae','#e3b088','#c98d5e','#a86b42','#7d4a2b','#5c3620','#f7dcc0','#d69b6b'];
const HAIR=['#1b1210','#3a2416','#6b4423','#a7642d','#d9b36a','#2a2a2a','#4a2a1a','#b5361f'];
const BN={jail:'Cárcel',home:'Casa',field:'Campo de cultivo',pen:'Corral',temple:'Templo',library:'Biblioteca',forge:'Forja',factory:'Fábrica',pad:'Plataforma de cohetes',well:'Pozo de agua',market:'Mercado',store:'Granero'};
const FLAT={field:1,pen:1};
// desde la Edad del Bronce el camino principal cruza el agua con un puente
const onRoad=(x,y)=>Z&&Z.e>=2&&y>=RY+1&&y<=RY+10;
const wat=(x,y)=>{x|=0;y|=0;if(x<0||y<0||x>=SW||y>=SH||onRoad(x,y))return 0;return Z.TP[y*SW+x]<2};
const land=(x,y)=>{x|=0;y|=0;if(x<0||y<0||x>=SW||y>=SH)return 0;if(onRoad(x,y))return 1;const t=Z.TP[y*SW+x];return t>=2&&t!==9};
function curCity(c){if(!c.cities.length)return null;return c.cities[cityIx%c.cities.length]}
// tipo de terreno en cualquier celda (también fuera del área jugable, para el paisaje lejano)
function worldType(w,city,gx,gy,jx,jy){const cx=city.i%W,cy=city.i/W|0;
 const x=Math.max(0,Math.min(W-1,Math.round(cx+(gx-23.5)/6+jx))),y=Math.max(0,Math.min(H-1,Math.round(cy+(gy-15)/6+jy)));return w.terr[y*W+x]}

function buildZ(w,c,city){
 const r=rng((city.i*7919+c.id*104729+w.seed)|0),o=w.terr[city.i],base=o===7?6:o===9?8:o<2?2:o;
 const cell=new Uint8Array(GW*GH);
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){let t=worldType(w,city,gx,gy,(r()-.5)*.5,(r()-.5)*.5);
  if(Math.abs(gx-23.5)<10&&Math.abs(gy-14.5)<7&&(t<2||t===9||t===7))t=base;cell[gy*GW+gx]=t}
 const biome=setBiome(w,city,base);
 const wn=noise(r,10,SW,SH),wn2=noise(r,10,SW,SH),TP=new Uint8Array(SW*SH),DP=new Uint8Array(SW*SH);
 for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){const gx=Math.max(0,Math.min(GW-1,(x+(wn(x,y)-.5)*14)>>3)),gy=Math.max(0,Math.min(GH-1,(y+(wn2(x,y)-.5)*14)>>3));TP[y*SW+x]=cell[gy*GW+gx]}
 if(biome==='desierto'){let wc=0;for(let i=0;i<TP.length;i+=7)if(TP[i]<2)wc++;if(wc<80)carveOasis(TP,PX+64,PY-40,20,12)}
 const slots=[];
 for(const y of [30,54,78,102,160,184,208,232,254])for(let x=16;x<SW-8;x+=26){const xx=x+((y/24|0)%2)*6;
  if(Math.abs(xx-PX)<38&&Math.abs(y-PY)<26)continue;
  const ok=[[-9,-1],[0,-1],[9,-1],[0,-8],[-9,-14],[9,-14]].every(([dx,dy])=>{const t=TP[(y+dy)*SW+xx+dx];return t>=2&&t!==9&&t!==7});if(!ok)continue;
  slots.push({x:xx,y,d:Math.hypot(xx-PX,(y-PY)*1.5)+r()*20,u:0})}
 slots.sort((a,b)=>a.d-b.d);
 const trees=[];
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const t=cell[gy*GW+gx];
  const n=t===4?(biome==='selva'?3:2):t===3?(r()<.13?1:0):t===6?(r()<.24?1:0):t===8?(r()<.2?1:0):t===5?(r()<.06?1:0):t===7?(r()<.8?2:1):t===2?(r()<.06?1:0):0;
  for(let i=0;i<n;i++){const x=gx*8+r()*8,y=gy*8+r()*8;if(TP[Math.min(SH-1,y|0)*SW+Math.min(SW-1,x|0)]<2)continue;
   if(Math.abs(x-PX)<34&&Math.abs(y-PY)<26)continue;if(y>RY-3&&y<RY+13)continue;
   const k=t===7?'rock':t===8?'snow':t===5?'cactus':t===2?'palm':t===4?(biome==='selva'?(r()<.25?'bush':'jungle'):r()<.5?'pine':r()<.2?'bush':'oak'):t===6?(r()<.35?'rock':r()<.5?'bush':'oak'):(r()<.3?'bush':'oak');
   trees.push(mkTree(k,x,y,r()))}}
 if(biome==='desierto')for(let i=0;i<11;i++){const an=i/11*6.28,x=PX+64+Math.cos(an)*26,y=PY-40+Math.sin(an)*17;if(TP[(y|0)*SW+(x|0)]>=2)trees.push(mkTree('palm',x,y,r()))}
 Z={key:w.seed+':'+c.id+':'+city.i,cid:c.id,ci:city.i,city,TP,DP,trees,slots,bld:[],ppl:[],an:[],parts:[],veh:[],boats:[],shore:[],waves:[],edits:[],
  base,biome,cell,warm:base===5||base===2||biome==='selva',graves:[],cem:null,food:[],rain:null,bolts:[],t:20,lifeT:0,logKey:'',banner:null,bq:[],e:era(c),dark:0,nid:1,skinBase:(c.id*3)%8,nv:1,target:8,lifespan:58+era(c)*3,stat:null,
  stock:{food:30,wood:20},ver:1,treeVer:1};
 Z.gov={l:null,tyr:0,un:0,since:0};Z.yr=0;Z.inv=null;
 const sn=S.sc&&S.sc[Z.key];
 if(sn&&sn.edits){sn.edits.forEach(e=>applyEdit(e,1));Z.edits=sn.edits}
 coastData();
 if(sn){Z.nid=sn.nid;Z.yr=sn.yr;Z.gov=sn.gov;Z.inv=sn.inv;Z.mys=sn.mys;Z.needJail=sn.needJail;Z.cem=sn.cem;Z.graves=sn.graves||[];if(sn.stock)Z.stock=sn.stock;if(sn.t)Z.t=sn.t;
  Z.bld=sn.bld;const occ=Z.bld.concat(Z.cem?[Z.cem]:[]);
  Z.slots.forEach(q=>{q.u=occ.some(b=>Math.abs(b.x-q.x)<20&&Math.abs(b.y-q.y)<18)?1:0});
  Z.bld.forEach(b=>clearTrees(b.x,b.y));if(Z.cem)clearTrees(Z.cem.x,Z.cem.y);
  Z.ppl=sn.ppl;Z.ppl.forEach(a=>{if(a.jail)a.in=1;a.bio=a.bio||[];a.foes=a.foes||[];a.amig=a.amig||[]});sync(w,c,false);Z.logKey=c.log[0]?c.log[0].y+c.log[0].t:''}
 else{sync(w,c,true);initPeople(c);Z.stock.food=Math.max(30,Z.ppl.length*2.6|0);Z.stock.wood=Math.max(20,Z.ppl.length|0)}
 initWeather();initEnv();navBuild()}
function mkTree(k,x,y,s){return{x,y,k,s,hp:k==='rock'||k==='cactus'?99:3,rg:0,sh:0,burn:0,fall:0}}
// orilla, profundidad y puntos de agua
function coastData(){const TP=Z.TP,DP=Z.DP,q=[];DP.fill(255);
 for(let i=0;i<SW*SH;i++)if(TP[i]>=2){DP[i]=0;q.push(i)}
 let h=0;while(h<q.length){const i=q[h++],d=DP[i]+1;if(d>60)continue;const x=i%SW,y=i/SW|0;if(x>0&&DP[i-1]>d){DP[i-1]=d;q.push(i-1)}if(x<SW-1&&DP[i+1]>d){DP[i+1]=d;q.push(i+1)}if(y>0&&DP[i-SW]>d){DP[i-SW]=d;q.push(i-SW)}if(y<SH-1&&DP[i+SW]>d){DP[i+SW]=d;q.push(i+SW)}}
 for(let i=0;i<SW*SH;i++)DP[i]=TP[i]<2?Math.min(9,Math.ceil(DP[i]/7)):0;
 const shore=[];Z.waves=[];
 for(let y=2;y<SH-2;y+=2)for(let x=2;x<SW-2;x+=2){const i=y*SW+x;if(TP[i]>=2)continue;if(DP[i]>=2&&(x*7+y*13)%11===0)Z.waves.push([x,y]);
  for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]]){const t=TP[i+dy*SW+dx];if(t>=2&&t!==9){shore.push({x:x+dx,y:y+dy,wx:x-dx*2,wy:y-dy*2,d:Math.hypot(x-PX,y-PY)});break}}}
 shore.sort((a,b)=>a.d-b.d);Z.shore=shore.filter((s,i)=>i%2===0).slice(0,120)}
// moldear el terreno: agua, tierra, montaña o cráter
function applyEdit(e,quiet){const TP=Z.TP,rx=e.r;for(let y=Math.max(0,e.y-rx|0);y<=Math.min(SH-1,e.y+rx);y++)for(let x=Math.max(0,e.x-rx|0);x<=Math.min(SW-1,e.x+rx);x++){
  const d=Math.hypot(x-e.x,y-e.y)+Math.sin(x*.6+y*.4)*1.2;if(d>rx)continue;const i=y*SW+x;
  if(e.k==='agua')TP[i]=d<rx*.72?0:1;else if(e.k==='tierra')TP[i]=Z.base<2?3:Z.base;else if(e.k==='monte'&&TP[i]>=2)TP[i]=d<rx*.7?7:6}
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*8+4,y=gy*8+4;if(Math.hypot(x-e.x,y-e.y)<rx+6)Z.cell[gy*GW+gx]=TP[y*SW+x]}
 Z.trees=Z.trees.filter(t=>e.k==='tierra'||Math.hypot(t.x-e.x,t.y-e.y)>rx+1||(e.k==='monte'&&t.k==='rock'));
 if(!quiet){Z.edits.push({x:Math.round(e.x),y:Math.round(e.y),r:e.r,k:e.k});if(Z.edits.length>80)Z.edits.shift();coastData();Z.ver++;Z.treeVer++;
  if(e.k==='agua'){Z.bld.filter(b=>Math.hypot(b.x-e.x,b.y-7-e.y)<rx).forEach(b=>{Z.bld.splice(Z.bld.indexOf(b),1)});Z.food=Z.food.filter(f=>Math.hypot(f.x-e.x,f.y-e.y)>rx)}
  Z.slots.forEach(s=>{if(Math.hypot(s.x-e.x,s.y-7-e.y)<rx+9&&(e.k==='agua'||e.k==='monte'))s.u=1});
  if(Z.fuel)for(let i=0;i<GW*GH;i++)Z.fuel[i]=Math.min(Z.fuel[i],FUEL[Z.cell[i]]||0)||FUEL[Z.cell[i]]||0;navBuild()}}
function snapZ(){if(!Z||Z.asc)return;S.sc=S.sc||{};S.sc[Z.key]={ts:Date.now(),t:Z.t,nid:Z.nid,yr:Z.yr,gov:Z.gov,inv:Z.inv,mys:Z.mys||0,needJail:Z.needJail||0,cem:Z.cem,graves:Z.graves,used:Z.slots.map(q=>q.u),bld:Z.bld.map(b=>({...b,_m:undefined})),stock:Z.stock,edits:Z.edits,
  ppl:Z.ppl.map(a=>({...a,x:Math.round(a.x*10)/10,y:Math.round(a.y*10)/10,obj:null,bub:null,emo:null,held:0,fly:0,in:0,st:'idle',path:null,_r:undefined,job:a.job==='leave'?'leave':null,carry:null,plan:a.plan}))};
 const ks=Object.keys(S.sc).sort((a,b)=>S.sc[b].ts-S.sc[a].ts);ks.slice(5).forEach(k=>delete S.sc[k])}
function freeSlot(ty){const f=Z.slots.filter(s=>!s.u);if(!f.length)return null;
 const s=ty==='pad'||ty==='cem'?f[f.length-1]:(ty==='field'||ty==='pen')?(f.find(s=>Z.slots.indexOf(s)>=6)||f[0]):f[0];s.u=1;return s}
function clearTrees(x,y){const n=Z.trees.length;Z.trees=Z.trees.filter(t=>!(Math.abs(t.x-x)<13&&t.y<y+6&&t.y>y-18));if(Z.trees.length!==n)Z.treeVer++}
function homes(){return Z.bld.filter(b=>b.ty==='home')}
function homeOf(a){const h=homes();return h.length?h[a.home%h.length]:null}
const byId=id=>Z.ppl.find(a=>a.id===id);
const partnerOf=a=>a.partner!=null?byId(a.partner):null;
const isFam=(a,b)=>a.par.includes(b.id)||b.par.includes(a.id)||a.par.some(x=>x>=0&&b.par.includes(x));
const BHG={home:[13,12,9,13,14,18,20,30,42,48],temple:18,library:15,forge:10,factory:20,pad:34,well:9,market:9,jail:11,store:11};
function hgt(b){const h=BHG[b.ty];return Array.isArray(h)?h[b.e]:h||4}
function newBld(ty,s,e,o){return{ty,x:s.x,y:s.y,e,prog:.02,g:Math.random(),v:Math.random(),lit:Math.random(),rk:Math.random()*20,burn:0,ruin:0,...o}}

function sync(w,c,inst){
 const e=era(c),n=Math.max(1,c.cities.length),cp=c.pop/n;Z.e=e;Z.lifespan=58+e*3;
 Z.target=Math.max(6,Math.min(60,Math.round(6+Math.sqrt(cp)*.8)));
 const nH=Math.max(3,Math.min(22,Math.round(2+Math.log2(Math.max(1,cp/8))*2)));
 const want={home:nH,field:has(c,6)?Math.min(7,Math.ceil(nH/2.5)):0,pen:has(c,7)?1:0,well:has(c,5)?1:0,store:has(c,6)&&e<7?1:0,market:has(c,9)&&e>=2?1:0,temple:c.rel?1:0,library:has(c,8)?1:0,forge:has(c,10)?1:0,factory:has(c,25)?(e>=7?2:1):0,pad:has(c,31)?1:0,jail:Z.needJail&&e>=2?1:0};
 for(const ty in want){let hv=Z.bld.filter(b=>b.ty===ty).length;while(hv<want[ty]&&(inst||Z.bld.filter(b=>b.prog<1).length<3)){const s=freeSlot(ty);if(!s)break;Z.bld.push(newBld(ty,s,e,{prog:inst?1:.02}));clearTrees(s.x,s.y);hv++}}
 if(inst)Z.bld.forEach(b=>b.e=e);else{const act=Z.bld.filter(b=>b.prog<1).length,lag=Z.bld.filter(b=>b.e<e&&!FLAT[b.ty]&&b.prog>=1).sort((a,b)=>a.e-b.e);if(lag.length&&act<1+(lag.length/3|0)){lag[0].e=e;lag[0].prog=.02}Z.bld.forEach(b=>{if(FLAT[b.ty])b.e=e})}
 animalsSync(c);
 const nb=has(c,12)&&Z.waves.length>12?(e>=6?3:2):0;while(Z.boats.length<nb){const q=pick(Z.waves);Z.boats.push({x:q[0],y:q[1],tx:q[0],ty:q[1],hd:0})}while(Z.boats.length>nb)Z.boats.pop();
 Z.stat=(c.faith>.45||c.words.length)&&e>=1?1:0;
 const L=c.log[0],key=L?L.y+L.t:'';
 if(key!==Z.logKey){if(!inst&&L){
   const m=L.t.match(/^(?:Descubrieron|Aprendieron|Recibieron del cielo:|Por fin entendieron la reliquia sagrada:) (.+?)(?: de los .+)?$/);
   Z.banner={t:L.t,l:6,k:m?'idea':0};
   if(m){const inv=byId(Z.inv),gift=/cielo/.test(L.t),a=(!gift&&inv&&!inv.in)?inv:visible();sfx('idea');if(a){a.bub={t:gift?'¡'+m[1]+' cayó del cielo!':'¡Lo logré! ¡'+m[1]+'!',l:4.5};emo(a,'!',4);if(!gift&&a===inv){bio(a,'inventó '+m[1]);a.mood+=.8}puff(WX,WY,'#fff3a0',30,10);confetti(WX,WY)}
    Z.ppl.filter(q=>!q.in&&q!==a&&q.age>=6&&Math.hypot(q.x-WX,q.y-WY)<90).slice(0,6).forEach(q=>{q.bub={t:pick(['¡Increíble!','¡Bravo!','¿Cómo lo hizo?','¡Esto lo cambia todo!']),l:3};emo(q,'!');q.job='cheer';q.st='work';q.t=3})}
   const em=L.t.match(/^Entraron en la (.+)$/);if(em){Z.banner={t:'¡Comienza la '+em[1]+'!',l:7,k:'era'};sfx('era')}
   if(/simulación/.test(L.t))Z.ppl.forEach(a=>{if(!a.in&&Math.random()<.5)a.bub={t:pick(['¿Y si alguien nos mira?','¿Esto es real?','Hay un patrón en todo…','¿Hola? ¿Hay alguien ahí?']),l:4}})}Z.logKey=key}
 if(!inst)navBuild()}
function landPt(){for(let i=0;i<60;i++){const x=6+Math.random()*(SW-12),y=14+Math.random()*(SH-18);if(land(x,y)&&Z.TP[(y|0)*SW+(x|0)]!==7)return[x,y]}return[PX,PY+6]}
function visible(){const v=Z.ppl.filter(a=>!a.in&&a.age>=4);return v.length?pick(v):null}
// partículas: x,y en el suelo; h altura; vx deriva; vy velocidad vertical (negativa sube); g gravedad
function puff(x,y,c,n,h=0){for(let i=0;i<n;i++)Z.parts.push({x,y,h,vx:(Math.random()-.5)*26,vz:(Math.random()-.5)*26,vy:(Math.random()-.85)*26,l:.6+Math.random()*.7,c,s:1,g:20})}
function confetti(x,y){for(let i=0;i<34;i++)Z.parts.push({x,y,h:12,vx:(Math.random()-.5)*36,vz:(Math.random()-.5)*36,vy:-18-Math.random()*22,l:1.8,c:pick(['#ff6fa0','#ffd76a','#7fe0ff','#7fff9f','#ff9a4a']),s:1,g:26,cf:1})}
function nearest(l,a){let b=null,bd=1e9;for(const o of l){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<bd){bd=d;b=o}}return b}
function go(a,x,y,w){a.tx=Math.max(-8,Math.min(SW+8,x));a.ty=Math.max(10,Math.min(SH-1,y));a.st='walk';a.wt=w;a.path=undefined}
