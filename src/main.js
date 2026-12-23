// Ciclo principal.
const VERSION='11.1.1';
let shot=false,last=performance.now(),acc=0,uiT=0,sheetT=0,hitT=0,lastBan=null,ready=false,rdT=0;
function applyQuality(){scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true});sunL.castShadow=Q.sh>0;buildGrass();veg.cp=null;veg.sg=-1;bDirty=1;const w=cw();if(w&&view==='scene'){terrainUse(w);updateTerrain(true)}}
// la vida de todas las ciudades despiertas
function simStep(rd,w){const act=Z,sd=rd*smul();w.clk=(w.clk||20)+sd;
 for(const z of [...zones.values()]){if(!z.live)continue;const c=w.M.get(z.cid);if(!c||(!c.alive&&!c.trans))continue;bgSim=z!==act;let q=rd;if(bgSim){z.lag=(z.lag||0)+rd;if((TR.frame+z.ci)%2)continue;q=Math.min(.12,z.lag);z.lag=0}Z=z;townStep(q,w,c)}
 bgSim=false;Z=zones.has(act.ci)?act:Z;
 if(sd>0){colsStep(w,sd);if(selQ&&!w.cols.includes(selQ)){selQ=null;follow=false}tradeStep(w,sd,cam.x,cam.y);pereStep(w,sd,cam.x,cam.y)}rdT+=rd;if(rdT>.3){rdT=0;roadsStep(w)}}
function sceneFrame(rd){const w=cw();let c=curCiv();
 openStep(rd,w);
 if(!Z||Z.ghost||!Z.live){const L=nearCities(w,cam.x,cam.y,1e9);if(!L.length){toast('No queda ninguna ciudad en este mundo.');toMap(1);sel=null;return globeStep(rd,w)}
  toast(c?`Los ${c.name} ya no están aquí.`:'La ciudad quedó en ruinas.');const z=zones.get(L[0].q.i)||newZone(w,L[0]);if(!z.live)wake(z);const o=Z;Z=z;sel=z.cid;lastBan=z.banner;if(L[0].d>700)flyTo(tileX(L[0].q.i),tileY(L[0].q.i),130);void o}
 c=curCiv();if(c&&c.trans&&Z.asc===1&&!Z.ppl.length)Z.asc=2;
 simStep(rd,w);if(!Z)return;c=curZC();if(!c)return;
 ACT_=Z;miraStep(rd);R3.dt=rd*(speed?1:0);U.uT.value+=rd*(speed?1:.25);if(!cineCam(rd))camStep(rd);lighting(rd);if(cam.dist>105)globeOwn(w,false,rd*.3);
 const gf=cam.dist*.2;U.uGC.value.set(cam.x-Math.sin(cam.yaw)*gf,cam.y-Math.cos(cam.yaw)*gf,cam.dist);
 U.uFoc.value.set(cam.x,Math.max(0,gH(cam.x,cam.y))+2.4,cam.y);U.uCut.value.set(5+cam.dist*.1,cam.dist<110?.86:.5);U.uTB.value=sst(110,900,cam.dist)*(CFG.borders===false||PLA(w)&&alive(w).length<2&&U.uLay.value<.5?0:1);U.uSelC.value=Z.cid;U.uLay.value+=((['paises','alianzas'].includes(CFG.mapa)?0:1)-U.uLay.value)*Math.min(1,rd*4);
 updateTerrain();grassStep();stateTex(rd);syncBuildings(rd);urbeSync(w,rd);crowdSync(w,rd);syncTrees();syncCrops(rd);syncProps(w);aguaProps();pantStep(w);floodSync();
 peopleBegin();animalsBegin();const lz=[...zones.values()].filter(z=>z.live&&(z===ACT_||Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y)<cam.dist+520));if(cam.dist<460)for(const z of lz){Z=z;peopleZone(rd);animalsZone(rd);const q=w.M.get(z.cid);if(q)vidaZone(rd,q)}Z=ACT_;
 fxBegin();if(cam.dist<900)for(const z of lz){Z=z;const q=w.M.get(z.cid);if(q)fxZone(rd,q)}Z=ACT_;fxAct(rd);drawColumns(rd,w);if(cam.dist<900)for(const z of lz){Z=z;fxZone2(rd)}Z=ACT_;preDraw();fxEnd(rd);pflStep(rd);lazosStep(w,rd);
 barrioStep(rd);peopleEnd();animalsEnd();propsEnd();
 const near=1-sst(60,190,cam.dist),ph=document.body.classList.contains('ph');draw3(scene,camera,cineGrade({...grade,...(ph?{con:PHO.con,gr:PHO.gr,sat:grade.sat*PHO.col}:{}),dof:CFG.dof||ph?(.25*(1-sst(300,700,cam.dist))+near*.75)*(ph?PHO.dof*1.3:.85):0,focus:cam.dist}));
 ACT_=null;if(Z.banner&&Z.banner!==lastBan){lastBan=Z.banner;if(!CINE.on)banner(Z.banner.t,Z.banner.k)}}
function frame(t){requestAnimationFrame(frame);const rd=Math.min(.1,(t-last)/1000);last=t;if(!ready||document.hidden)return;
 fpsWatch(rd); // antes de dibujar: cambiar el tamaño limpia el lienzo
 if(SPEEDS[speed]&&menuOpen!=='title'){acc+=rd*(filmando()?1:SPEEDS[speed]);let n=0;while(acc>=1&&n<4){acc--;n++;S.worlds.forEach(tick)}if(acc>3)acc=0}
 const want=sheetK&&innerWidth<innerHeight?1:0;ui3.sheet+=(want-ui3.sheet)*Math.min(1,rd*7);
 try{cineStep(rd);preStep(rd);if(view==='scene'&&Z)sceneFrame(rd);else{U.uT.value+=rd;const w=cw();if(SPEEDS[speed]&&menuOpen!=='title')colsStep(w,rd*smul());rdT+=rd;if(rdT>1&&menuOpen!=='title'){rdT=0;fieldUse(w);roadsStep(w)}globeStep(rd,w)}labels()}catch(err){console.error(err);ACT_=null;bgSim=false;if(view==='scene'&&!(frame.err>performance.now()-4000)){frame.err=performance.now()}else if(view==='scene')toMap(1)}
 if(shot){shot=false;canvas.toBlob(b=>b&&saveFile('genesis-foto.png',b).then(ok=>ok!==null&&toast(ok?'Foto guardada.':'No se pudo guardar la foto acá.')))}
 ambience(rd);music(rd);
 uiT+=rd;if(uiT>.4){uiT=0;renderHud()}sheetT+=rd;if(sheetT>1.2){sheetT=0;if(sheetK&&!['opciones','nuevo','hablar','ayuda','mas','mundos','poderes'].includes(sheetK)&&!$('shb')._touch)renderSheet()}hitT+=rd;if(hitT>2){hitT=0;hitoCheck()}}
$('shb').addEventListener('pointerdown',()=>{$('shb')._touch=1});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>setTimeout(()=>{$('shb')._touch=0},600));
addEventListener('resize',()=>{resize();renderHud()});document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(AC)AC.suspend()}else if(AC)AC.resume()});addEventListener('pagehide',save);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();toast('El teléfono liberó memoria. Recargá el juego: tu partida está guardada.')});
function start(d){
 let s=d&&d.worlds&&d.worlds.length?d:null;const hot=!!s;
 if(!s){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.worlds&&v.worlds.length)s=v}catch(e){}}
 try{if(s)load(s);else newWorld()}catch(e){console.error(e);S={worlds:[],cur:0,god:'el Creador',inbox:[],sc:{},goals:{}};newWorld()}
 textSize();setQuality();uiSpeed();uiNav();gc.dist=60;showTitle();ready=true;requestAnimationFrame(frame);setInterval(()=>{if(!document.hidden)save()},20000);
 window.claude?.hot?.snapshot(()=>{if(view==='scene')for(const z of zones.values())if(z.live)snapZ(z);return ser()});if(hot)hideTitle()}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
