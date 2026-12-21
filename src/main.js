// Ciclo principal.
const VERSION='3.0';
let shot=false,last=performance.now(),acc=0,uiT=0,sheetT=0,hitT=0,lastBan=null,ready=false;
function afterBuild(){buildTerrain(cw(),Z.city);buildGrass();SM.length=0;boltCache.clear();for(const[b,m]of bMeshes)dropB(b,m);bMeshes.clear();ringM.visible=false;cropT=9;stTimer=9;wearKey='';lastBan=null}
function applyQuality(){scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true});sunL.castShadow=Q.sh>0;if(Z)buildGrass();veg.key=''}
function sceneFrame(rd){const w=cw(),c=curCiv();
 if(!c||(!c.alive&&!c.trans)){toast(c?`Los ${c.name} desaparecieron.`:'Ese pueblo ya no existe.');toMap(1);sel=null;return globeStep(rd,w)}
 if(!c.trans&&!c.cities.some(q=>q.i===Z.ci)){toast(`${Z.city.n} fue conquistada o destruida.`);if(c.cities.length){Z=null;cityIx=0;buildZ(w,c,c.cities[0]);afterBuild();camReset()}else{toMap(1);return globeStep(rd,w)}}
 if(c.trans&&!Z.ppl.length&&Z.asc===1){Z.asc=2;setTimeout(()=>{if(view==='scene'&&Z&&Z.asc===2){toMap();sel=null}},4500)}
 townStep(rd,w,c);if(!Z)return;
 if(TR.ver!==Z.ver||TR.key!==Z.key)buildTerrain(w,Z.city);if(road.e!==Z.e)buildRoad();
 R3.dt=rd*(speed?1:0);U.uT.value+=rd*(speed?1:.25);camStep(rd);lighting(rd);
 U.uGR.value=clamp(cam.dist*.66,38,125);const gf=cam.dist*.2;U.uGC.value.set(X3(cam.x)-Math.sin(cam.yaw)*gf,Z3(cam.y)-Math.cos(cam.yaw)*gf);
 U.uFoc.value.set(X3(cam.x),Math.max(0,groundH(cam.x,cam.y))+2.4,Z3(cam.y));U.uCut.value.set(5+cam.dist*.1,cam.dist<110?.86:.5);
 stateTex(rd);syncBuildings();syncTrees();syncCrops(rd);syncProps(c);drawPeople(rd);drawAnimals(rd);drawFx(rd,c);
 const near=1-sst(60,190,cam.dist),ph=document.body.classList.contains('ph');draw3(scene,camera,{...grade,dof:CFG.dof||ph?(.25+near*.75)*(ph?1:.85):0,focus:cam.dist});
 if(Z.banner&&Z.banner!==lastBan){lastBan=Z.banner;banner(Z.banner.t,Z.banner.k)}}
function frame(t){requestAnimationFrame(frame);const rd=Math.min(.1,(t-last)/1000);last=t;if(!ready||document.hidden)return;
 fpsWatch(rd); // antes de dibujar: cambiar el tamaño limpia el lienzo
 if(SPEEDS[speed]&&menuOpen!=='title'){acc+=rd*SPEEDS[speed];let n=0;while(acc>=1&&n<4){acc--;n++;S.worlds.forEach(tick)}if(acc>3)acc=0}
 const want=sheetK&&innerWidth<innerHeight?1:0;ui3.sheet+=(want-ui3.sheet)*Math.min(1,rd*7);
 try{if(view==='scene'&&Z)sceneFrame(rd);else{U.uT.value+=rd;globeStep(rd,cw())}labels()}catch(err){console.error(err);if(view==='scene'&&!(frame.err>performance.now()-4000)){frame.err=performance.now()}else if(view==='scene')toMap(1)}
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
 window.claude?.hot?.snapshot(()=>{if(Z&&view==='scene')snapZ();return ser()});if(hot)hideTitle()}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
