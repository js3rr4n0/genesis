// Mundo: generación del planeta, ajustes, guardado y carga de partidas.
const CFG_KEY='genesis-cfg';
const CFG={gfx:'auto',shadows:true,grass:true,dof:true,music:.5,sfx:.8,voices:.6,vibra:true,text:1,names:true,bubbles:true,borders:true,calls:true,lazos:true,mapa:'paises',cine:'todas',
 pred:1,drama:1,needs:true,tut:0,autoq:0,seen:0};
try{Object.assign(CFG,JSON.parse(localStorage.getItem(CFG_KEY)||'{}'))}catch(e){}
function saveCfg(){try{localStorage.setItem(CFG_KEY,JSON.stringify(CFG))}catch(e){}}

const WORLD_TYPES={continentes:'Continentes',islas:'Archipiélago',pangea:'Un solo continente',desierto:'Mundo árido',hielo:'Era glacial',selva:'Mundo selvático'};

function terrain(w){
 const ty=(w.opt&&w.opt.type)||'continentes',isl=ty==='islas',pan=ty==='pangea';
 const r=rng(w.seed),n1=noise(r,isl?13:26,W,H),n2=noise(r,isl?8:12,W,H),n3=noise(r,5,W,H),m1=noise(r,20,W,H),m2=noise(r,8,W,H);
 const t=new Uint8Array(N),co=new Uint8Array(N),hg=new Float32Array(N);
 const dm=ty==='desierto'?-.17:ty==='selva'?.16:0,dl=ty==='hielo'?.3:ty==='selva'?-.18:ty==='desierto'?-.12:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let h=n1(x,y)*.55+n2(x,y)*.3+n3(x,y)*.15;
  if(pan)h+=.17*(1-Math.min(1.6,Math.hypot((x-W/2)/(W*.36),(y-H/2)/(H*.4))));
  const ex=Math.min(x,W-1-x)/W,ey=Math.min(y,H-1-y)/H;h-=Math.max(0,.08-ex)*3+Math.max(0,.09-ey)*3;
  const lat=Math.abs(y/(H-1)-.5)*2+dl,m=m1(x,y)*.7+m2(x,y)*.3+dm;let v;
  if(h<.49)v=0;else if(h<.53)v=1;else if(lat>.9)v=9;else if(h>.76)v=7;else if(h>.69)v=6;else if(lat>.74)v=8;else if(h<.55)v=2;else if(m<.4&&lat<.6)v=5;else if(m>.57)v=4;else v=3;
  const i=y*W+x;t[i]=v;hg[i]=h}
 for(let i=0;i<N;i++)if(t[i]>=2)co[i]=nb(i).some(j=>t[j]<2)?1:0;
 w.terr=t;w.coast=co;w.hg=hg}

// ---------- estado ----------
let S={worlds:[],cur:0,god:'el Creador',inbox:[],sc:{},goals:{}},sel=null,speed=1,FX=null;
function newWorld(o={}){
 const num=S.worlds.length?Math.max(...S.worlds.map(x=>+(x.name.match(/\d+$/)||[0])[0]))+1:1;
 const w={seed:o.seed||(Math.random()*1e9|0),name:o.name||'Mundo '+num,opt:{type:o.type||'continentes'},year:0,nid:0,civs:[],own:new Int16Array(N).fill(-1),log:[],first:[],wars:{},contacts:0,M:new Map()};
 terrain(w);const spots=[],want=o.n||16;let tries=0,gap=want>14?11:15;
 while(spots.length<want&&tries++<9000){if(tries%3000===0)gap*=.6;const i=Math.random()*N|0,t=w.terr[i],ex=t===5||t===8;if((t===3||t===4||t===2||ex&&(tries>6000||spots.filter(q=>w.terr[q]===t).length<Math.max(1,want*((o.type==='desierto'&&t===5)||(o.type==='hielo'&&t===8)?.6:.13)))||tries>2500&&t===6)&&spots.every(s=>dist(s,i)>gap))spots.push(i)}
 spots.forEach(i=>spawn(w,i));urbInit(w);wlog(w,`Nació ${w.name}. ${spots.length} pueblos despiertan sin saber nada.`);S.worlds.push(w);return w}
function rle(a){const o=[];let v=a[0],n=0;for(let i=0;i<a.length;i++){if(a[i]===v)n++;else{o.push(v,n);v=a[i];n=1}}o.push(v,n);return o}
function unrle(o){const a=new Int16Array(N);let k=0;for(let i=0;i<o.length;i+=2)for(let j=0;j<o[i+1];j++)a[k++]=o[i];return a}
function ser(){return{v:5,cur:S.cur,god:S.god,inbox:S.inbox,sc:S.sc,goals:S.goals,dev:S.dev||0,con:S.con||0,sig:S.sig||null,mw:S.mw||0,worlds:S.worlds.map(w=>({seed:w.seed,name:w.name,opt:w.opt,year:w.year,nid:w.nid,civs:w.civs.map(c=>({...c,t:0})),ownz:rle(w.own),ubz:w.ub?rle(w.ub):null,uez:w.ue?rle(w.ue):null,vx:w.vx,al:w.al,nal:w.nal,dom:w.dom,log:w.log,first:w.first,wars:w.wars,contacts:w.contacts,st:w.st,ed:w.ed,gu:w.gu,cols:colSave(w),tru:w.tru,trt:w.trt,tk:w.tk,ru:w.ru,cr:w.cr,cru:w.cru,padre:w.padre,cisT:w.cisT,hed:w.hed,sit:w.sit,sitH:w.sitH,sitT:w.sitT,sitK:w.sitK,sitN:w.sitN,emb:w.emb,san:w.san,org:w.org,ter:w.ter,tfm:w.tfm,nv:w.nv,sis:w.sis,col:w.col,alg:w.alg,clk:Math.round((w.clk||20)*10)/10}))}}
function load(d){S={cur:Math.max(0,Math.min(d.cur|0,d.worlds.length-1)),god:d.god||'el Creador',inbox:d.inbox||[],sc:d.sc||{},goals:d.goals||{},dev:d.dev||0,con:d.con||0,sig:d.sig||null,mw:d.mw||0,worlds:d.worlds.map(s=>{
  const w={...s,own:s.ownz?unrle(s.ownz):Int16Array.from(s.own),M:new Map(s.civs.map(c=>[c.id,c]))};delete w.ownz;if(s.ubz){w.ub=Uint8Array.from(unrle(s.ubz));w.ue=s.uez?Uint8Array.from(unrle(s.uez)):new Uint8Array(N)}delete w.ubz;delete w.uez;w.uv=1;
  if(s.ownz){w.civs.forEach(c=>c.t=[]);for(let i=0;i<N;i++){const c=w.own[i]>=0&&w.M.get(w.own[i]);if(c)c.t.push(i)}}
  w.civs.forEach(c=>{c.words=c.words||[];c.harm=c.harm||0;c.trans=c.trans||0});
  terrain(w);trdCalc(w);return w})};for(const w of S.worlds)urbInit(w)}
let saveBad=0;
const serTxt=()=>{const d=ser();try{return JSON.stringify(d)}catch(e){const st=['obj','tgt','path','_m'];return JSON.stringify(d,(k,v)=>st.includes(k)?undefined:v)}};
function save(){try{if(view==='scene')for(const z of zones.values())if(z.live)snapZ(z);localStorage.setItem(KEY,serTxt());saveBad=0;return true}
 catch(e){ // sin espacio: conservar solo la ciudad más reciente
  try{const ks=Object.keys(S.sc||{}).sort((a,b)=>S.sc[b].ts-S.sc[a].ts);ks.slice(1).forEach(k=>delete S.sc[k]);localStorage.setItem(KEY,serTxt());return true}catch(e2){saveBad=1;return false}}}
const cw=()=>S.worlds[S.cur];
const $=id=>document.getElementById(id);
