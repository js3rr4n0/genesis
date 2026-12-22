// Ciudad: genera el terreno cercano, los terrenos para construir y sincroniza edificios con la civilización.
const SW=384,SH=256,GW=48,GH=32,PX=192,PY=114,RY=128;
let Z=null,view='map',cityIx=0,selP=null,selB=null,selG=null,pairA=null,follow=false,held=null,zAcc=0;
const SKIN=['#f3cfae','#e3b088','#c98d5e','#a86b42','#7d4a2b','#5c3620','#f7dcc0','#d69b6b'];
const HAIR=['#1b1210','#3a2416','#6b4423','#a7642d','#d9b36a','#2a2a2a','#4a2a1a','#b5361f'];
const BN={jail:'Cárcel',home:'Casa',field:'Campo de cultivo',pen:'Corral',temple:'Templo',library:'Biblioteca',forge:'Forja',factory:'Fábrica',pad:'Plataforma de cohetes',well:'Pozo de agua',market:'Mercado',store:'Granero'};
const FLAT={field:1,pen:1};
// desde la Edad del Bronce el camino principal cruza el agua con un puente
const onRoad=(x,y)=>Z&&Z.e>=2&&y>=RY+1&&y<=RY+10&&x>=Z.rx0&&x<=Z.rx1;
// hasta dónde llega la calle: cruza ríos con puentes, pero no se mete en el mar
function roadSpan(z){fieldUse(z.w);fctx(z.ox,z.oy+RY,z.ox+SW,z.oy+RY+11);const wet=[];const alt=[];for(let x=0;x<=SW;x+=6){const h=fieldAt(x+z.ox,RY+5.5+z.oy).h;alt.push(h);wet.push(h<.3?1:0)}CTX.k='';const c=PX/6|0,run=(d)=>{let last=c;for(let i=c,n=0;i>=0&&i<wet.length;i+=d){if(wet[i]){if(++n>15)break}else{n=0;last=i}}if(last>0&&last<wet.length-1)while(last!==c&&alt[last]<1.15)last-=d;return last};const a=run(-1),b=run(1);z.rx0=a<=0?-9:a*6+1;z.rx1=b>=wet.length-1?SW+9:b*6-1}
// por dónde se sale de la ciudad a pie
function exitX(a){const L=Z.rx0<0,R=Z.rx1>SW;return L&&(a.x<PX||!R)?-6:R?SW+6:a.x<PX?Z.rx0+4:Z.rx1-4}
const wat=(x,y)=>{x|=0;y|=0;if(!Z.TP||x<0||y<0||x>=SW||y>=SH||onRoad(x,y))return 0;return Z.TP[y*SW+x]<2};
const land=(x,y)=>{x|=0;y|=0;if(!Z.TP)return 1;if(x<0||y<0||x>=SW||y>=SH)return 0;if(onRoad(x,y))return 1;const t=Z.TP[y*SW+x];return t>=2&&t!==9};
function curCity(c){if(!c.cities.length)return null;return c.cities[cityIx%c.cities.length]}
// ---- zonas: cada ciudad del mundo abierto es una zona; las cercanas están vivas y las demás solo muestran sus edificios ----
const zones=new Map();
let bgSim=false; // true mientras se simula una ciudad que no es la que estás mirando
const zKey=(w,ci)=>w.seed+':'+ci;
function cityPop(c,city){if(!c.cities.length)return c.pop;return c.pop*(city===c.cities[0]?2:1)/(c.cities.length+1)}
function snapOf(w,c,ci){const sc=S.sc||{},k=zKey(w,ci);if(sc[k])return JSON.parse(JSON.stringify(sc[k]));const old=Object.keys(sc).find(q=>{const p=q.split(':');return p.length===3&&+p[0]===w.seed&&+p[2]===ci});if(!old)return null;const v=sc[old];delete sc[old];sc[k]=v;return JSON.parse(JSON.stringify(v))}
function mkZone(w,c,city){fieldUse(w);if(!w.st.includes(city.i))addSite(w,city.i);
 const st=FW.sites.get(city.i),o=w.terr[city.i],base=o===7?6:o===9?8:o<2?2:o,prev=Z;
 Z={key:zKey(w,city.i),w,cid:c.id,ci:city.i,city,st,ox:st.cx-PX,oy:st.cy-PY-2,TP:null,DP:null,cell:null,trees:[],slots:siteSlots(st).map(q=>({...q,u:0})),bld:[],ppl:[],an:[],parts:[],veh:[],boats:[],shore:[],waves:[],
  base,biome:'pradera',warm:false,graves:[],cem:null,food:[],rain:null,bolts:[],t:w.clk||20,lifeT:0,logKey:'',banner:null,bq:[],e:era(c),dark:0,nid:1,skinBase:(c.id*3)%8,nv:1,target:8,lifespan:58+era(c)*3,stat:null,
  stock:{food:30,wood:20},ver:1,treeVer:1,live:false,lived:false,mine:false,acc:0,wear:null};
 roadSpan(Z);const z=Z;z.biome=setBiome(w,city,base);z.warm=base===5||base===2||z.biome==='selva';z.gov={l:null,tyr:0,un:0,since:0};z.yr=0;z.inv=null;
 const sn=snapOf(w,c,city.i);z.sn=sn||null;
 if(sn){z.nid=sn.nid;z.yr=sn.yr;z.gov=sn.gov;z.inv=sn.inv;z.mys=sn.mys;z.needJail=sn.needJail;z.cem=sn.cem;z.graves=sn.graves||[];if(sn.stock)z.stock=sn.stock;z.of=sn.of||[];z.mk=sn.mk||[];z.fp=sn.fp||null;if(sn.fpY!=null)z.fpY=sn.fpY;z.hd0=sn.herd||null;z.hdi=sn.herd?1:0;
  if(sn.v===2){z.bld=sn.bld;for(const q of z.slots)q.u=z.bld.concat(z.cem?[z.cem]:[]).some(b=>Math.abs(b.x-q.x)<20&&Math.abs(b.y-q.y)<18)?1:0}
  else{for(const e of sn.edits||[])w.ed.push({x:Math.round(e.x+z.ox),y:Math.round(e.y+z.oy),r:e.r,k:e.k});z.cem=null;z.graves=[];for(const b of sn.bld){const q=freeSlot(b.ty);if(q)z.bld.push({...b,x:q.x,y:q.y})}sn.ppl.forEach(a=>{a.x=PX+(rnd()-.5)*50;a.y=PY+(rnd()-.5)*24})}
  if(!z.bld.length)sync(w,c,1)}
 else sync(w,c,1);
 z.e=era(c);Z=prev;return z}
// tipo de suelo de la zona, sacado del mundo continuo
function tpFill(x0,y0,x1,y1){x0=Math.max(0,x0&~3);y0=Math.max(0,y0&~3);x1=Math.min(SW,(x1+4)&~3);y1=Math.min(SH,(y1+4)&~3);const nx=(x1-x0>>2)+1,ny=(y1-y0>>2)+1,f=new Float32Array(nx*ny),t=new Uint8Array(nx*ny),TP=Z.TP;fieldUse(Z.w);fctx(x0+Z.ox,y0+Z.oy,x1+Z.ox,y1+Z.oy);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=fieldAt(x0+i*4+Z.ox,y0+j*4+Z.oy);f[j*nx+i]=q.f;t[j*nx+i]=q.t}CTX.k='';
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const gx=(x-x0)/4,gy=(y-y0)/4,ix=gx|0,iy=gy|0,u=gx-ix,v=gy-iy,i=iy*nx+ix,F0=(f[i]*(1-u)+f[i+1]*u)*(1-v)+(f[i+nx]*(1-u)+f[i+nx+1]*u)*v,T0=t[(v>.5?iy+1:iy)*nx+(u>.5?ix+1:ix)];TP[y*SW+x]=F0<.518?0:F0<.53?1:T0<2?2:T0}}
const cellFill=()=>{for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)Z.cell[gy*GW+gx]=Z.TP[(gy*8+4)*SW+gx*8+4]};
// despierta una zona: terreno, árboles, clima, animales y gente. Z debe ser esa zona
// prepara el terreno de la zona por partes, para que despertarla no trabe el juego. Devuelve true cuando está lista
function prepZone(z){const P0=Z,w=z.w;Z=z;z.stp=z.stp||0;
 if(z.stp===0){z.TP=new Uint8Array(SW*SH);z.DP=new Uint8Array(SW*SH);z.cell=new Uint8Array(GW*GH);tpFill(0,0,SW,SH);
  if(z.biome==='desierto'&&(!PLA(w)||terE(w)>=2)){let wc=0;for(let i=0;i<z.TP.length;i+=7)if(z.TP[i]<2)wc++;if(wc<80&&!w.ed.some(e=>e.k==='agua'&&Math.hypot(e.x-z.ox-PX,e.y-z.oy-PY)<110)){w.ed.push({x:Math.round(PX+66+z.ox),y:Math.round(PY-44+z.oy),r:17,k:'agua'});if(typeof dirtyRect==='function')dirtyRect(PX+40+z.ox,PY-70+z.oy,PX+92+z.ox,PY-18+z.oy);tpFill(0,0,SW,SH);z.slots.forEach(s=>{if(Math.hypot(s.x-PX-66,s.y-7-PY+44)<27)s.u=1})}}cellFill();z.stp=1}
 else if(z.stp===1){coastData();z.stp=2}
 else if(z.stp===2){const seen=[];
  for(let cy=Math.floor((z.oy-WY0)/128);cy<=Math.floor((z.oy+SH-WY0)/128);cy++)for(let cx=Math.floor((z.ox-WX0)/128);cx<=Math.floor((z.ox+SW-WX0)/128);cx++)for(const t of chunkTrees(cx,cy)){const x=t.x-z.ox,y=t.y-z.oy;if(x>0&&y>0&&x<SW&&y<SH&&z.TP[(y|0)*SW+(x|0)]>=2)seen.push(mkTree(t.k,x,y,t.s))}
  z.trees=seen;if(z.biome==='desierto'&&(!PLA(w)||conAire(w))){const r=rng(z.ci);for(let i=0;i<11;i++){const an=i/11*6.28,x=PX+66+Math.cos(an)*24,y=PY-44+Math.sin(an)*20;if(z.TP[(y|0)*SW+(x|0)]>=2)z.trees.push(mkTree('palm',x,y,r()))}}
  cascoTala(1);z.stp=3}
 Z=P0;return z.stp>=3}
function goLive(w,c){const z=Z,sn=z.sn;while(!prepZone(z));z.live=true;z.lived=true;z.t=w.clk||20;
 if(!z.fg){z.bld.forEach(b=>clearTrees(b.x,b.y,b.ty));if(z.cem)clearTrees(z.cem.x,z.cem.y);initWeather();initEnv()}
 if(!z.ppl.length){if(sn&&sn.ppl){z.ppl=sn.ppl;z.ppl.forEach(a=>{if(a.jail)a.in=1;a.bio=a.bio||[];a.foes=a.foes||[];a.amig=a.amig||[];if(!land(a.x,a.y)){const q=landPt();a.x=q[0];a.y=q[1]}});sync(w,c,0)}
  else{sync(w,c,1);initPeople(c);z.stock.food=Math.max(30,z.ppl.length*2.6|0);z.stock.wood=Math.max(20,z.ppl.length|0)}}
 dockFind();lifeInit(c);
 z.logKey=c.log[0]?c.log[0].y+c.log[0].t:'';govEnter(w,c);navBuild()}
function buildZ(w,c,city){let z=zones.get(city.i);if(z&&z.w===w)zones.delete(city.i);z=mkZone(w,c,city);zones.set(city.i,z);Z=z;goLive(w,c);return z}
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
// moldear el terreno: agua, tierra, montaña o cráter (en coordenadas de la zona)
function applyEdit(e){const w=Z.w,rx=e.r;w.ed.push({x:Math.round(e.x+Z.ox),y:Math.round(e.y+Z.oy),r:rx,k:e.k});if(w.ed.length>240)w.ed.shift();CTX.k='';
 if(e.k!=='crater'){tpFill(e.x-rx*1.4|0,e.y-rx*1.4|0,e.x+rx*1.4|0,e.y+rx*1.4|0);cellFill()}
 Z.trees=Z.trees.filter(t=>e.k==='tierra'||Math.hypot(t.x-e.x,t.y-e.y)>rx+1||(e.k==='monte'&&t.k==='rock'));if(e.k==='monte')for(let i=0;i<4;i++){const a=rnd()*6.28,d=rnd()*rx*.7;Z.trees.push(mkTree('rock',e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,rnd()))}
 coastData();roadSpan(Z);dockFind();Z.can=null;Z.ver++;Z.treeVer++;if(typeof dirtyRect==='function')dirtyRect(e.x+Z.ox-rx*1.7,e.y+Z.oy-rx*1.7,e.x+Z.ox+rx*1.7,e.y+Z.oy+rx*1.7);
 if(e.k==='agua'){Z.bld.filter(b=>Math.hypot(b.x-e.x,b.y-7-e.y)<rx).forEach(b=>{Z.bld.splice(Z.bld.indexOf(b),1)});Z.food=Z.food.filter(f=>Math.hypot(f.x-e.x,f.y-e.y)>rx)}
 Z.slots.forEach(s=>{if(Math.hypot(s.x-e.x,s.y-7-e.y)<rx+9&&(e.k==='agua'||e.k==='monte'))s.u=1});
 if(Z.fuel)for(let i=0;i<GW*GH;i++)Z.fuel[i]=Math.min(Z.fuel[i],FUEL[Z.cell[i]]||0)||FUEL[Z.cell[i]]||0;navBuild()}
function snapZ(z=Z){if(!z||!z.lived||z.asc)return;S.sc=S.sc||{};S.sc[z.key]={v:2,ts:Date.now(),nid:z.nid,yr:z.yr,gov:z.gov,inv:z.inv,mys:z.mys||0,needJail:z.needJail||0,cem:z.cem,graves:z.graves.map(g=>({...g,fn:0})),mk:(z.mk||[]).slice(-36),bn:quemado(z),fp:z.fp||null,fpY:z.fpY,of:(z.of||[]).slice(-40),herd:z.an.filter(q=>q.fm&&!q.dead).map(q=>[q.k,q.sx,Math.round((q.g==null?1:q.g)*100)/100]),bld:z.bld.map(b=>({...b,_m:undefined})),stock:z.stock,
  ppl:z.ppl.filter(a=>!a.tmp).map(a=>({...a,x:Math.round(a.x*10)/10,y:Math.round(a.y*10)/10,obj:null,bub:null,emo:null,held:0,fly:0,in:0,st:'idle',path:null,boat:null,yo:undefined,hd0:undefined,look:null,jl:null,clq:0,dk:0,ac:0,at:null,negro:0,cor:0,rf:null,tc:null,_r:undefined,job:a.job==='leave'?'leave':null,carry:null,plan:a.plan}))};
 const ks=Object.keys(S.sc).sort((a,b)=>S.sc[b].ts-S.sc[a].ts);ks.slice(9).forEach(k=>delete S.sc[k])}
const slotY=b=>{for(const s of Z.slots)if(s.x===b.x&&s.y===b.y)return s.hh;return Math.max(1.2,fieldH(b.x+Z.ox,b.y-6+Z.oy))};
function freeSlot(ty){const f=Z.slots.filter(s=>!s.u);if(!f.length)return null;
 const s=ty==='pad'||ty==='cem'?f[f.length-1]:(ty==='field'||ty==='pen')?(f.find(s=>Z.slots.indexOf(s)>=6)||f[0]):f[0];s.u=1;return s}
const YARD={temple:15,escuela:13,cuartel:14,taberna:12,hospital:9,taller:9,market:6}; // patio al frente de cada edificio
function clearTrees(x,y,ty){const n=Z.trees.length,f=ty==='cem'?24:YARD[ty]||6,r=ty==='cem'?24:13,u=ty==='cem'?26:18;Z.trees=Z.trees.filter(t=>!(Math.abs(t.x-x)<r&&t.y<y+f&&t.y>y-u));if(Z.trees.length!==n)Z.treeVer++}
// en los barrios ya construidos se despejan las calles y los terrenos; quedan algunos árboles de vereda
function cascoTala(todo){const w=Z.w,e=Z.e;if(!w.ub||e<2||!Z.trees||!Z.trees.length)return;let n=0;const L=Z.trees.filter(t=>{if(!todo&&n>2||t.burn>0)return true;const i=tileAt(t.x+Z.ox,t.y+Z.oy),l=i<0?0:w.ub[i];if(!l)return true;const X=Math.abs(t.x-PX),Y=t.y-PY-2,q=hsh((t.x*7|0)+(t.y*131|0),5);
  let v=q<(l>1?.24:.18);if(v&&l>1){const r=Y<20?((Y+92)%24+24)%24-12:((Y-38)%24+24)%24-12;v=!(Math.abs(r)<4.6||Math.abs(X-66)<5||X>191)&&!Z.slots.some(s=>loteVec(Z,s)&&Math.abs(s.x-t.x)<10.5&&t.y<s.y+1&&t.y>s.y-14)}if(!v)n++;return v});if(n){Z.trees=L;Z.treeVer++}}
function homes(){return Z.bld.filter(b=>b.ty==='home')}
function homeOf(a){const h=homes();return h.length?h[a.home%h.length]:null}
const byId=id=>Z.ppl.find(a=>a.id===id);
const partnerOf=a=>a.partner!=null?byId(a.partner):null;
const isFam=(a,b)=>a.ln!=null&&a.ln===b.ln||a.par.includes(b.id)||b.par.includes(a.id)||a.par.some(x=>x>=0&&b.par.includes(x));
const BHG={home:[13,12,9,13,14,18,20,30,42,48],temple:18,library:15,forge:10,factory:20,pad:34,well:9,market:9,jail:11,store:11};
function hgt(b){const h=BHG[b.ty];return Array.isArray(h)?h[b.e]:h||4}
function newBld(ty,s,e,o){return{ty,x:s.x,y:s.y,e,prog:.02,g:Math.random(),v:Math.random(),lit:Math.random(),rk:Math.random()*20,burn:0,ruin:0,...o}}

function sync(w,c,inst){
 // inst: 0 ciudad viva (construye la gente), 1 aparece completa, 2 lejana (crece de a poco)
 const e=era(c),cp=cityPop(c,Z.city);Z.e=e;Z.pop=cp;Z.lifespan=58+e*3;
 Z.target=Math.max(6,Math.min(60,Math.round(6+Math.sqrt(cp)*.8)));
 const nH=Math.max(3,Math.min(44,Math.round(2+Math.log2(Math.max(1,cp/8))*(cp>4000?2.5:2))));
 const want={home:nH,field:has(c,6)?Math.min(9,Math.ceil(nH/2.8)):0,pen:has(c,7)?(e<1?1:Math.min(3,1+(Z.target/20|0))):0,well:has(c,5)?1:0,store:has(c,6)&&e<7?1:0,market:has(c,9)&&e>=2?1:0,temple:c.rel?1+(e>=3&&c.faith>.42&&Z.target>=24?1:0)+(e>=4&&c.faith>.6&&Z.target>=38?1:0):0,library:has(c,8)?1:0,forge:has(c,10)?1:0,factory:has(c,25)?(e>=7?2:1):0,pad:has(c,31)?1:0,jail:Z.needJail&&e>=2?1:0,taller:has(c,1)&&e>=1?1:0,hospital:e>=1||has(c,15)?1:0,taberna:e>=2?1:0,escuela:has(c,8)?1:0,cuartel:e>=2||e>=1&&atWarAny(w,c)?1:0};
 for(const ty in want){let hv=Z.bld.filter(b=>b.ty===ty).length;while(hv<want[ty]&&(inst||Z.bld.filter(b=>b.prog<1).length<3)){const s=freeSlot(ty);if(!s)break;Z.bld.push(newBld(ty,s,e,{prog:inst?1:.02}));if(Z.trees.length)clearTrees(s.x,s.y,ty);hv++;if(inst===2)break}}
 if(inst===1)Z.bld.forEach(b=>b.e=e);else if(inst===2){const b=Z.bld.find(b=>b.e<e);if(b){b.e=e;b.prog=1}Z.bld.forEach(b=>{if(b.prog<1&&!b.burn)b.prog=Math.min(1,b.prog+.34)})}else{const act=Z.bld.filter(b=>b.prog<1).length,lag=Z.bld.filter(b=>b.e<e&&!FLAT[b.ty]&&b.prog>=1).sort((a,b)=>a.e-b.e);if(lag.length&&act<1+(lag.length/3|0)){lag[0].e=e;lag[0].prog=.02}Z.bld.forEach(b=>{if(FLAT[b.ty])b.e=e})}
 if(Z.st&&!Z.st.rd&&e>=2){Z.st.rd=1;if(typeof dirtyRect==='function')dirtyRect(Z.ox-6,RY+Z.oy-4,Z.ox+SW+6,RY+Z.oy+16)}
 if(!Z.live)return;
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
 if(!inst){cascoTala();navBuild()}}
function landPt(){for(let i=0;i<60;i++){const x=6+Math.random()*(SW-12),y=14+Math.random()*(SH-18);if(land(x,y)&&Z.TP[(y|0)*SW+(x|0)]!==7&&!solAt(x,y))return[x,y]}return[PX,PY+6]}
function visible(){const v=Z.ppl.filter(a=>!a.in&&a.age>=4);return v.length?pick(v):null}
// partículas: x,y en el suelo; h altura; vx deriva; vy velocidad vertical (negativa sube); g gravedad
function puff(x,y,c,n,h=0){for(let i=0;i<n;i++)Z.parts.push({x,y,h,vx:(Math.random()-.5)*26,vz:(Math.random()-.5)*26,vy:(Math.random()-.85)*26,l:.6+Math.random()*.7,c,s:1,g:20})}
function confetti(x,y){for(let i=0;i<34;i++)Z.parts.push({x,y,h:12,vx:(Math.random()-.5)*36,vz:(Math.random()-.5)*36,vy:-18-Math.random()*22,l:1.8,c:pick(['#ff6fa0','#ffd76a','#7fe0ff','#7fff9f','#ff9a4a']),s:1,g:26,cf:1})}
function nearest(l,a){let b=null,bd=1e9;for(const o of l){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<bd){bd=d;b=o}}return b}
function go(a,x,y,w){a.tx=Math.max(-8,Math.min(SW+8,x));a.ty=Math.max(10,Math.min(SH-1,y));a.st='walk';a.wt=w;a.path=undefined}
