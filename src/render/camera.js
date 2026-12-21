// Cámara y gestos táctiles: un dedo mueve, dos dedos acercan, giran e inclinan; mantener apretado agarra.
const R3={dt:0};
const cam={x:PX,y:PY+6,dist:150,yaw:0,pitch:0,tx:PX,ty:PY+6,td:120,vx:0,vy:0,tyaw:0,tp:0,shake:0};
const DMIN=22,DMAX=330;
function camReset(d=125){cam.x=cam.tx=PX;cam.y=cam.ty=PY+8;cam.dist=d*2;cam.td=d;cam.yaw=.5;cam.tyaw=0;cam.pitch=cam.tp=0;cam.vx=cam.vy=0}
function camStep(rd){
 if(follow&&selP&&Z.ppl.includes(selP)){cam.tx=selP.x;cam.ty=selP.y;cam.vx=cam.vy=0}
 if(!ptr.size){cam.tx+=cam.vx*rd;cam.ty+=cam.vy*rd;const f=Math.exp(-rd*4.5);cam.vx*=f;cam.vy*=f}
 cam.tx=clamp(cam.tx,-10,SW+10);cam.ty=clamp(cam.ty,-6,SH+14);cam.td=clamp(cam.td,DMIN,DMAX);cam.tp=clamp(cam.tp,-.45,.5);
 const k=1-Math.exp(-rd*(follow?4:12));cam.x+=(cam.tx-cam.x)*k;cam.y+=(cam.ty-cam.y)*k;const k2=1-Math.exp(-rd*7);cam.dist+=(cam.td-cam.dist)*k2;cam.yaw+=(cam.tyaw-cam.yaw)*k2;cam.pitch+=(cam.tp-cam.pitch)*k2;
 const pt=clamp(lerp(.5,1.02,sst(20,260,cam.dist))+cam.pitch,.12,1.45),h=Math.max(0,groundH(cam.x,cam.y))+lerp(4.2,1,sst(30,140,cam.dist));
 const sh=Z&&Z.shake>0?Z.shake:0,sx=sh?(Math.random()-.5)*sh*1.6:0,sy=sh?(Math.random()-.5)*sh*1.6:0;
 // deja la mira por encima del panel inferior
 const up=ui3.sheet*cam.dist*.2,X=X3(cam.x),Zz=Z3(cam.y),cx=X+Math.sin(cam.yaw)*Math.cos(pt)*cam.dist,cz=Zz+Math.cos(cam.yaw)*Math.cos(pt)*cam.dist;let cy=h+Math.sin(pt)*cam.dist;
 cy=Math.max(cy,groundH(cx+SW/2,cz+SH/2)+3);camera.position.set(cx+sx,cy+sy,cz);camera.lookAt(X+Math.sin(cam.yaw)*up,h-sy,Zz+Math.cos(cam.yaw)*up);camera.updateMatrixWorld()}
const ui3={sheet:0};
const _ray=new THREE.Raycaster(),_nd=new THREE.Vector2();
function rayAt(px,py,cm=camera){const r=canvas.getBoundingClientRect();_nd.set((px-r.left)/r.width*2-1,-(py-r.top)/r.height*2+1);_ray.setFromCamera(_nd,cm);return _ray.ray}
function pickGround(px,py){const r=rayAt(px,py),o=r.origin,d=r.direction;let t=0,pt=0;for(let i=0;i<220;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=Math.max(0,groundH(x+SW/2,z+SH/2));if(y<h){let a=pt,b=t;for(let k=0;k<8;k++){const m=(a+b)/2,yy=o.y+d.y*m;if(yy<Math.max(0,groundH(o.x+d.x*m+SW/2,o.z+d.z*m+SH/2)))b=m;else a=m}return{x:o.x+d.x*b+SW/2,y:o.z+d.z*b+SH/2,t:b}}pt=t;t+=Math.max(.6,(y-h)*.35);if(t>1200)break}return null}
const _pv=new THREE.Vector3();
function project(x,y,z){_pv.set(x,y,z).project(camera);return{x:(_pv.x*.5+.5)*innerWidth,y:(-_pv.y*.5+.5)*innerHeight,z:_pv.z}}
function pickPerson(px,py,rad=30){let b=null,bd=rad;for(const a of Z.ppl){if(a.in||!a._r)continue;const r=a._r,p=project(X3(a.x),(r.sy+r.top)/2,Z3(a.y));if(p.z>1)continue;const p2=project(X3(a.x),r.top,Z3(a.y)),half=Math.abs(p2.y-p.y),d=Math.hypot(px-p.x,Math.max(0,Math.abs(py-p.y)-half));if(d<bd){bd=d;b=a}}return b}
function pickAnimal(px,py){let b=null,bd=26;for(const q of Z.an){if(q.dead)continue;const p=project(X3(q.x),standH(q.x,q.y)+1.5,Z3(q.y)),d=Math.hypot(px-p.x,py-p.y);if(p.z<1&&d<bd){bd=d;b=q}}return b}
function pickBuilding(px,py){const r=rayAt(px,py),o=r.origin,d=r.direction;let best=null,bt=1e9;for(const b of Z.bld){const m=bMeshes.get(b);if(!m)continue;const w=b.ty==='factory'||b.ty==='pad'?11.5:FLAT[b.ty]?10:7.6,dd=FLAT[b.ty]?7:6.4,h=FLAT[b.ty]?1.6:Math.max(3,hgt(b)*Math.max(.3,b.prog)),cx=X3(b.x),cz=Z3(b.y-6);let t0=0,t1=1e9;for(const[a,n,x]of[['x',cx-w,cx+w],['y',m.y,m.y+h],['z',cz-dd,cz+dd]]){const i=1/d[a],u=(n-o[a])*i,v=(x-o[a])*i;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}if(t0<t1&&t0<bt){bt=t0;best=b}}return best?{b:best,t:bt}:null}
function camNear(x,y){const d=Math.hypot(x-cam.x,y-cam.y)+cam.dist*.55;return clamp(1.15-d/190,0,1)}

// ---- entradas ----
const ptr=new Map();let gMode=null,gst=null,holdT=null,moved=false,tapT=0,tapX=0,tapY=0,lastMv=0;
function gScale(){return 2*cam.dist*Math.tan(camera.fov*Math.PI/360)/innerHeight}
function panBy(dx,dy){const s=gScale(),c=Math.cos(cam.yaw),n=Math.sin(cam.yaw),py=dy*s*1.35,px=dx*s;return[-(px*c+py*n),-(-px*n+py*c)]}
canvas.addEventListener('pointerdown',e=>{audioWake();try{canvas.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});
 if(view!=='scene'){gDown(e);return}
 if(ptr.size===1){moved=false;gMode=e.button===2?'rot':'pan';gst={x:e.clientX,y:e.clientY};cam.vx=cam.vy=0;lastMv=performance.now();clearTimeout(holdT);
  if(gMode==='pan'&&!Z.asc)holdT=setTimeout(()=>{if(moved||ptr.size!==1||gMode!=='pan')return;const a=pickPerson(gst.x,gst.y,34);if(a&&grabStart(a)){gMode='grab';grabMove(gst.x,gst.y)}},330)}
 else if(ptr.size===2){clearTimeout(holdT);if(gMode==='grab')grabEnd();gMode='pinch';const[a,b]=[...ptr.values()];gst={d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,dist:cam.td,yaw:cam.tyaw,tp:cam.tp};moved=true}});
function grabMove(px,py){if(!held)return;const g=pickGround(px,py+34);if(g){held.x=clamp(g.x,2,SW-2);held.y=clamp(g.y,10,SH-2)}}
canvas.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;
 if(view!=='scene'){gMove(e,dx,dy);return}
 if(gMode==='grab'){grabMove(e.clientX,e.clientY);return}
 if(gMode==='rot'){cam.tyaw-=dx*.008;cam.tp+=dy*.006;moved=true;return}
 if(gMode==='pan'){if(!moved&&Math.hypot(e.clientX-gst.x,e.clientY-gst.y)<9)return;if(!moved){moved=true;clearTimeout(holdT);follow=false;uiSel()}const[mx,my]=panBy(dx,dy),now=performance.now(),dt=Math.max(8,now-lastMv);lastMv=now;cam.tx+=mx;cam.ty+=my;cam.vx=lerp(cam.vx,mx/dt*1000,.4);cam.vy=lerp(cam.vy,my/dt*1000,.4);return}
 if(gMode==='pinch'&&ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;cam.td=clamp(gst.dist*gst.d/Math.max(20,d),DMIN,DMAX);let da=an-gst.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.1||gst.rot){gst.rot=1;cam.tyaw=gst.yaw+da}
  const[px,py]=panBy(mx-gst.mx,0);if(!follow){cam.tx+=px;cam.ty+=py}cam.tp=gst.tp;const ddy=my-gst.my;gst.mx=mx;gst.my=my;gst.tp=clamp(gst.tp+ddy*.0045,-.45,.5)}});
const ptrEnd=e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);clearTimeout(holdT);if(view!=='scene'){gUp(e);return}
 if(gMode==='grab'){grabEnd();gMode=null;uiSel();return}
 if(gMode==='pan'&&!moved&&!ptr.size&&e.type==='pointerup'){const now=performance.now();if(now-tapT<300&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<30&&!tool){const g=pickGround(e.clientX,e.clientY);if(g){cam.tx=g.x;cam.ty=g.y;cam.td=cam.td>70?cam.td*.5:120}tapT=0}else{tapT=now;tapX=e.clientX;tapY=e.clientY;sceneTap(e.clientX,e.clientY)}}
 if(performance.now()-lastMv>90)cam.vx=cam.vy=0;
 if(ptr.size===1){const o=[...ptr.values()][0];gMode='pan';moved=true;gst={x:o.x,y:o.y};cam.vx=cam.vy=0}else if(!ptr.size)gMode=null};
canvas.addEventListener('pointerup',ptrEnd);canvas.addEventListener('pointercancel',ptrEnd);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();const f=e.deltaY<0?.88:1.14;if(view==='scene')cam.td=clamp(cam.td*f,DMIN,DMAX);else gc.td=clamp(gc.td*f,gc.min,gc.max)},{passive:false});
function sceneTap(px,py){if(!Z)return;const g=pickGround(px,py);
 if(tool){const P=POWERS.find(p=>p.id===tool);if(!P)return;let x=g&&g.x,y=g&&g.y;if(['bendecir','emparejar','inspirar','rayo'].includes(tool)){const a=pickPerson(px,py,30);if(a){x=a.x;y=a.y}else{const b=pickBuilding(px,py);if(b){x=b.b.x;y=b.b.y-5}}}else if(tool==='fuego'){const b=pickBuilding(px,py);if(b){x=b.b.x;y=b.b.y-5}}if(x==null)return;ringPing(x,y);useTool(tool,x,y);uiSel();renderSoon();return}
 const a=pickPerson(px,py);selB=selG=null;if(a){selP=a;follow=true;if(cam.td>75)cam.td=62;sfx('toque');hito('conocer')}
 else{selP=null;follow=false;const q=g&&Z.graves.find(q=>Math.hypot(q.x-g.x,q.y-g.y)<3.2),b=pickBuilding(px,py),an=pickAnimal(px,py);if(q)selG=q;else if(an){selA=an}else if(b)selB=b.b;if(!an)selA=null}
 if(a)selA=null;uiSel()}
let selA=null;
function ringPing(x,y){for(let i=0;i<10;i++){const a=i/10*6.28;Z.parts.push({x:x+Math.cos(a)*1.5,y:y+Math.sin(a)*1.5,h:.4,vx:Math.cos(a)*9,vz:Math.sin(a)*9,vy:-2,l:.45,c:'#ffe9a0',s:.8,g:0,gl:1})}}
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const s=cam.dist*.12;if(view==='scene'){if(e.key==='ArrowLeft')cam.tx-=s;else if(e.key==='ArrowRight')cam.tx+=s;else if(e.key==='ArrowUp')cam.ty-=s;else if(e.key==='ArrowDown')cam.ty+=s;else if(e.key==='q')cam.tyaw+=.25;else if(e.key==='e')cam.tyaw-=.25;else if(e.key==='+')cam.td*=.8;else if(e.key==='-')cam.td*=1.25}if(e.key==='Escape')goBack();if(e.key===' '){e.preventDefault();setSpeed(speed?0:1)}});
