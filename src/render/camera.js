// Cámara y gestos táctiles: un dedo mueve, dos dedos acercan, giran e inclinan; mantener apretado agarra.
// La cámara vive en coordenadas del mundo, así se puede recorrer de una ciudad a otra sin cortes.
const R3={dt:0};
const cam={x:0,y:0,dist:150,yaw:0,pitch:0,tx:0,ty:0,td:120,vx:0,vy:0,tyaw:0,tp:0,shake:0,h:0};
const DMIN=22,DMAX=2300;
const camTo=(x,y)=>{cam.tx=X3(x);cam.ty=Z3(y)}; // a un punto de la ciudad activa
function camReset(d=125){cam.x=cam.tx=X3(PX);cam.y=cam.ty=Z3(PY+8);cam.dist=d*2;cam.td=d;cam.yaw=.5;cam.tyaw=0;cam.pitch=cam.tp=0;cam.vx=cam.vy=0;cam.h=null}
function camClamp(){cam.tx=clamp(cam.tx,WX0+90,WX0+W*CS-90);cam.ty=clamp(cam.ty,WY0+90,WY0+H*CS-90)}
function camStep(rd){
 if(follow&&selP&&Z.ppl.includes(selP)){camTo(selP.x,selP.y);cam.vx=cam.vy=0}
 else if(follow&&selQ){const p=colPos(cw(),selQ);if(p){cam.tx=p.x;cam.ty=p.y;cam.vx=cam.vy=0}}
 else if(follow&&selC){const p=vecAt(selC);if(p){cam.tx=p.x;cam.ty=p.y;cam.vx=cam.vy=0}}
 if(!ptr.size){cam.tx+=cam.vx*rd;cam.ty+=cam.vy*rd;const f=Math.exp(-rd*4.5);cam.vx*=f;cam.vy*=f}
 camClamp();cam.td=clamp(cam.td,DMIN,DMAX);cam.tp=clamp(cam.tp,-.45,.5);
 const fl=cam.fly>0;if(fl)cam.fly-=rd;const k=1-Math.exp(-rd*(fl?2.6:follow?4:12));cam.x+=(cam.tx-cam.x)*k;cam.y+=(cam.ty-cam.y)*k;const k2=1-Math.exp(-rd*(fl?2.6:7));cam.dist*=Math.pow(cam.td/cam.dist,k2);cam.yaw+=(cam.tyaw-cam.yaw)*k2;cam.pitch+=(cam.tp-cam.pitch)*k2;camPlace(rd)}
function camPlace(rd){const d=cam.dist,pt=clamp(lerp(.5,1.02,sst(20,260,d))+.38*sst(300,1500,d)+cam.pitch*(1-sst(700,1900,d)*.8),.12,1.47),gh=Math.max(0,gH(cam.x,cam.y))+lerp(4.2,1,sst(30,140,d));cam.h=cam.h==null||!(rd>0)?gh:cam.h+(gh-cam.h)*(1-Math.exp(-rd*9));const h=cam.h;
 const nr=clamp(d*.025,1.2,22),fr=d*3.4+2400;if(Math.abs(camera.near-nr)>nr*.08||Math.abs(camera.far-fr)>fr*.08){camera.near=nr;camera.far=fr;camera.updateProjectionMatrix()}
 const sh=Z&&Z.shake>0?Z.shake:0,sx=sh?(Math.random()-.5)*sh*1.6:0,sy=sh?(Math.random()-.5)*sh*1.6:0;
 // deja la mira por encima del panel inferior
 const up=ui3.sheet*d*.2,X=cam.x,Zz=cam.y,cx=X+Math.sin(cam.yaw)*Math.cos(pt)*d,cz=Zz+Math.cos(cam.yaw)*Math.cos(pt)*d;let cy=h+Math.sin(pt)*d;
 cy=Math.max(cy,gH(cx,cz)+3);camera.position.set(cx+sx,cy+sy,cz);camera.lookAt(X+Math.sin(cam.yaw)*up,h-sy,Zz+Math.cos(cam.yaw)*up);camera.updateMatrixWorld()}
// vuela hasta un punto del mundo; si queda lejos, corta con un fundido
function flyTo(x,y,d,cb){const L=Math.hypot(x-cam.x,y-cam.y);follow=false;cam.vx=cam.vy=0;if(L<1500){cam.tx=x;cam.ty=y;if(d)cam.td=d;cam.fly=1.6;if(cb)cb();return}flash(()=>{cam.x=cam.tx=x;cam.y=cam.ty=y;if(d){cam.td=d;cam.dist=d*1.5}cam.h=null;openStep(1,cw(),1);camPlace(0);updateTerrain(true);if(cb)cb()})}
const ui3={sheet:0};
const _ray=new THREE.Raycaster(),_nd=new THREE.Vector2();
function rayAt(px,py,cm=camera){const r=canvas.getBoundingClientRect();_nd.set((px-r.left)/r.width*2-1,-(py-r.top)/r.height*2+1);_ray.setFromCamera(_nd,cm);return _ray.ray}
// punto del suelo bajo el dedo, en coordenadas del mundo
function pickW(px,py){const r=rayAt(px,py),o=r.origin,d=r.direction;let t=o.y>70&&d.y<-.01?(o.y-60)/-d.y:0,pt=t;for(let i=0;i<260;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=Math.max(0,gH(x,z));if(y<h){let a=pt,b=t;for(let k=0;k<8;k++){const m=(a+b)/2,yy=o.y+d.y*m;if(yy<Math.max(0,gH(o.x+d.x*m,o.z+d.z*m)))b=m;else a=m}return{X:o.x+d.x*b,Y:o.z+d.z*b,t:b}}pt=t;t+=Math.max(.6,(y-h)*.35);if(t>9000)break}return null}
const pickGround=(px,py)=>{const g=pickW(px,py);return g?{x:g.X-Z.ox,y:g.Y-Z.oy,t:g.t,X:g.X,Y:g.Y}:null};
const _pv=new THREE.Vector3();
function project(x,y,z){_pv.set(x,y,z).project(camera);return{x:(_pv.x*.5+.5)*innerWidth,y:(-_pv.y*.5+.5)*innerHeight,z:_pv.z}}
// recorre las ciudades vivas; si lo elegido está en otra, esa pasa a ser la activa
function eachLive(f){const p=Z;for(const z of zones.values())if(z.live){Z=z;f(z)}Z=p}
function pickPerson(px,py,rad=30){let b=null,bz=null,bd=rad;if(cam.dist>420)return null;eachLive(z=>{for(const a of z.ppl){if(a.in||!a._r)continue;const r=a._r,p=project(X3(a.x),(r.sy+r.top)/2,Z3(a.y));if(p.z>1)continue;const p2=project(X3(a.x),r.top,Z3(a.y)),half=Math.abs(p2.y-p.y),d=Math.hypot(px-p.x,Math.max(0,Math.abs(py-p.y)-half));if(d<bd){bd=d;b=a;bz=z}}});if(bz&&bz!==Z)setActive(bz);return b}
function pickAnimal(px,py){let b=null,bz=null,bd=26;if(cam.dist>320)return null;eachLive(z=>{for(const q of z.an){if(q.dead)continue;const p=project(X3(q.x),standH(q.x,q.y)+1.5,Z3(q.y)),d=Math.hypot(px-p.x,py-p.y);if(p.z<1&&d<bd){bd=d;b=q;bz=z}}});if(bz&&bz!==Z)setActive(bz);return b}
function pickBuilding(px,py){if(cam.dist>520)return null;const r=rayAt(px,py),o=r.origin,d=r.direction;let best=null,bz=null,bt=1e9;eachLive(z=>{for(const b of z.bld){if(b._y==null)continue;const w=b.ty==='factory'||b.ty==='pad'?11.5:FLAT[b.ty]?10:7.6,dd=FLAT[b.ty]?7:6.4,h=FLAT[b.ty]?1.6:Math.max(3,hgt(b)*Math.max(.3,b.prog)),cx=X3(b.x),cz=Z3(b.y-6);let t0=0,t1=1e9;for(const[a,n,x]of[['x',cx-w,cx+w],['y',b._y,b._y+h],['z',cz-dd,cz+dd]]){const i=1/d[a],u=(n-o[a])*i,v=(x-o[a])*i;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}if(t0<t1&&t0<bt){bt=t0;best=b;bz=z}}});if(!best)return null;if(bz!==Z)setActive(bz);return{b:best,t:bt}}
function pickColumn(px,py){const w=cw();let b=null,bd=cam.dist>260?40:30;for(const q of w.cols||[]){const p=colPos(w,q);if(!p)continue;const s=project(p.x,Math.max(0,gH(p.x,p.y))+3,p.y),d=Math.hypot(px-s.x,py-s.y);if(s.z<1&&d<bd){bd=d;b=q}}return b}
const camLoc=()=>[cam.x-Z.ox,cam.y-Z.oy];
function camNear(x,y){const d=Math.hypot(X3(x)-cam.x,Z3(y)-cam.y)+cam.dist*.55;return clamp(1.15-d/190,0,1)}

// ---- entradas ----
const ptr=new Map();let gMode=null,gst=null,holdT=null,moved=false,tapT=0,tapX=0,tapY=0,lastMv=0;
function gScale(){return 2*cam.dist*Math.tan(camera.fov*Math.PI/360)/innerHeight}
function panBy(dx,dy){const s=gScale(),c=Math.cos(cam.yaw),n=Math.sin(cam.yaw),py=dy*s*1.35,px=dx*s;return[-(px*c+py*n),-(-px*n+py*c)]}
canvas.addEventListener('pointerdown',e=>{audioWake();try{canvas.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});
 if(view!=='scene'){gDown(e);return}
 if(ptr.size===1){moved=false;gMode=e.button===2?'rot':'pan';gst={x:e.clientX,y:e.clientY};cam.vx=cam.vy=0;lastMv=performance.now();clearTimeout(holdT);
  if(gMode==='pan'&&!Z.asc)holdT=setTimeout(()=>{if(moved||ptr.size!==1||gMode!=='pan')return;const a=pickPerson(gst.x,gst.y,34);if(a&&grabStart(a)){gMode='grab';grabMove(gst.x,gst.y)}else if(!a&&preIni(pickGround(gst.x,gst.y))){gMode='pres'}},330)}
 else if(ptr.size===2){clearTimeout(holdT);if(gMode==='grab')grabEnd();if(gMode==='pres')preFin();gMode='pinch';const[a,b]=[...ptr.values()];gst={d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,dist:cam.td,yaw:cam.tyaw,tp:cam.tp};moved=true}});
function grabMove(px,py){if(!held)return;const g=pickGround(px,py+34);if(g){held.x=clamp(g.x,2,SW-2);held.y=clamp(g.y,10,SH-2)}}
canvas.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
 if(view!=='scene'){gMove(e,dx,dy);return}
 if(gMode==='grab'){grabMove(e.clientX,e.clientY);return}if(gMode==='pres'){if(Math.hypot(e.clientX-gst.x,e.clientY-gst.y)<13)return;preFin();gMode='pan';moved=true;follow=false;lastMv=performance.now();uiSel();return}
 if(gMode==='rot'){cam.tyaw-=dx*.008;cam.tp+=dy*.006;moved=true;return}
 if(gMode==='pan'){if(!moved&&Math.hypot(e.clientX-gst.x,e.clientY-gst.y)<9)return;if(!moved){moved=true;clearTimeout(holdT);follow=false;uiSel()}const[mx,my]=panBy(dx,dy),now=performance.now(),dt=Math.max(8,now-lastMv);lastMv=now;cam.tx+=mx;cam.ty+=my;cam.vx=lerp(cam.vx,mx/dt*1000,.4);cam.vy=lerp(cam.vy,my/dt*1000,.4);return}
 if(gMode==='pinch'&&ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;{const raw=gst.dist*gst.d/Math.max(20,d);cam.td=clamp(raw,DMIN,DMAX);if(raw>DMAX*1.2&&cam.dist>DMAX*.86){ptr.clear();gMode=null;toMap();return}}let da=an-gst.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.1||gst.rot){gst.rot=1;cam.tyaw=gst.yaw+da}
  const[px,py]=panBy(mx-gst.mx,0);if(!follow){cam.tx+=px;cam.ty+=py}cam.tp=gst.tp;const ddy=my-gst.my;gst.mx=mx;gst.my=my;gst.tp=clamp(gst.tp+ddy*.0045,-.45,.5)}});
const ptrEnd=e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);clearTimeout(holdT);if(view!=='scene'){gUp(e);return}
 if(gMode==='grab'){grabEnd();gMode=null;uiSel();return}if(gMode==='pres'){const t=PRE.t;preFin();gMode=t<.35?'pan':null;if(gMode==null)return}
 if(gMode==='pan'&&!moved&&!ptr.size&&e.type==='pointerup'){const now=performance.now();if(now-tapT<300&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<30&&!tool){const g=pickGround(e.clientX,e.clientY);if(g){cam.tx=g.X;cam.ty=g.Y;cam.td=cam.td>70?Math.max(60,cam.td*.42):120;cam.fly=.6}tapT=0}else{tapT=now;tapX=e.clientX;tapY=e.clientY;sceneTap(e.clientX,e.clientY)}}
 if(performance.now()-lastMv>90)cam.vx=cam.vy=0;
 if(ptr.size===1){const o=[...ptr.values()][0];gMode='pan';moved=true;gst={x:o.x,y:o.y};cam.vx=cam.vy=0}else if(!ptr.size)gMode=null};
canvas.addEventListener('pointerup',ptrEnd);canvas.addEventListener('pointercancel',ptrEnd);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();const f=e.deltaY<0?.88:1.14;if(view==='scene'){if(cam.td>=DMAX&&f>1&&cam.dist>DMAX*.95){toMap();return}cam.td=clamp(cam.td*f,DMIN,DMAX)}else {if(gc.td<=gc.min&&f<1&&gc.dist<gc.min+.6)enterHere();else gc.td=clamp(gc.td*f,gc.min,gc.max)}},{passive:false});
function sceneTap(px,py){if(!Z)return;const g=pickGround(px,py);
 if(tool){const P=POWERS.find(p=>p.id===tool);if(!P||!g)return;if(tool==='expandir'){crecer(tileAt(g.X,g.Y),14);renderSoon();return}let x=g.x,y=g.y,on=1;if(['bendecir','emparejar','inspirar','rayo','longevidad'].includes(tool)){const a=pickPerson(px,py,30);if(a){x=a.x;y=a.y;on=0}else{const b=pickBuilding(px,py);if(b){x=b.b.x;y=b.b.y-5;on=0}}}else if(tool==='fuego'){const b=pickBuilding(px,py);if(b){x=b.b.x;y=b.b.y-5;on=0}}
  if(on){const z=zoneAt(g.X,g.Y);if(!z){wildTool(tool,g.X,g.Y);renderSoon();return}if(z!==Z)setActive(z);x=g.X-Z.ox;y=g.Y-Z.oy}
  ringPing(x,y);useTool(tool,x,y);uiSel();renderSoon();return}
 const a=pickPerson(px,py);selB=selG=selQ=null;selC=selU=null;const bt=pickBot(px,py);if(bt&&(!a||bt[1]<6)){abreRobot(bt[0]);return}if(a){selP=a;follow=true;if(cam.td>75)cam.td=62;sfx('toque');hito('conocer')}
 else{selP=null;follow=false;const c=pickColumn(px,py);if(c){selQ=c;selA=null;follow=true;if(cam.td>170)cam.td=120;sfx('toque');uiSel();return}
  const vc=pickVec(px,py);if(vc){selC=vc;selA=null;follow=true;if(cam.td>90)cam.td=72;sfx('toque');hito('conocer');uiSel();return}
  const an=pickAnimal(px,py),b0=pickBuilding(px,py),ub_=pickUrb(px,py),b=ub_&&(!b0||ub_.t<b0.t)?null:b0,q=g&&Z.graves.find(q=>Math.hypot(q.x+Z.ox-g.X,q.y+Z.oy-g.Y)<3.2);if(!q&&g&&(Z.of||[]).length&&Math.hypot(ALT.x+Z.ox-g.X,ALT.y-1+Z.oy-g.Y)<6.5){offerTake();selA=null;uiSel();return}if(q)selG=q;else if(an){selA=an}else if(b)selB=b.b;else if(ub_&&cam.dist<420){selU=ub_;sfx('toque')}else if(g&&cam.dist>300){const e=nearCities(cw(),g.X,g.Y,cam.dist*.16+60)[0];if(e){sfx('toque');flyTo(tileX(e.q.i),tileY(e.q.i)+10,130)}}if(!an)selA=null}
 if(a)selA=null;uiSel()}
let selA=null,selQ=null;
function ringPing(x,y){for(let i=0;i<10;i++){const a=i/10*6.28;Z.parts.push({x:x+Math.cos(a)*1.5,y:y+Math.sin(a)*1.5,h:.4,vx:Math.cos(a)*9,vz:Math.sin(a)*9,vy:-2,l:.45,c:'#ffe9a0',s:.8,g:0,gl:1})}}
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const s=cam.dist*.12;if(view==='scene'){const K=e.key.length===1?e.key.toLowerCase():e.key,k=e.ctrlKey||e.metaKey||e.altKey?null:{ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s],a:[-s,0],d:[s,0],w:[0,-s],s:[0,s]}[K];if(k){const c=Math.cos(cam.yaw),n=Math.sin(cam.yaw);cam.tx+=k[0]*c+k[1]*n;cam.ty+=-k[0]*n+k[1]*c;follow=false}else if(K==='q')cam.tyaw+=.25;else if(K==='e')cam.tyaw-=.25;else if(e.key==='+')cam.td*=.8;else if(e.key==='-')cam.td*=1.25}if(e.key==='Escape')goBack();if(e.key===' '){e.preventDefault();setSpeed(speed?0:1)}});
