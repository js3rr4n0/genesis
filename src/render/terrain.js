// Terreno 3D del mundo abierto: trozos que ganan detalle al acercarse, agua, hielo, caminos y pasto fijo al suelo.
const X3=x=>x+Z.ox,Z3=y=>y+Z.oy; // ciudad -> mundo
const TR={w:null,n:0,nodes:new Map(),roots:[],shown:[],count:0,frame:0,ver:0,idx:null,L0:null};
const ndKey=(l,ix,iy)=>l*1e6+(iy+16)*1000+ix+16;
function mkNode(l,ix,iy){const s=128<<l,nd={l,ix,iy,s,x0:WX0+ix*s,y0:WY0+iy*s,kids:null,mesh:null,wat:null,HH:null,lo:-6,hi:30,stale:0,used:0,tk:null};return nd}
function getNode(l,ix,iy){const k=ndKey(l,ix,iy);let n=TR.nodes.get(k);if(!n){n=mkNode(l,ix,iy);TR.nodes.set(k,n)}return n}
const kidsOf=n=>n.kids||(n.kids=[getNode(n.l-1,n.ix*2,n.iy*2),getNode(n.l-1,n.ix*2+1,n.iy*2),getNode(n.l-1,n.ix*2,n.iy*2+1),getNode(n.l-1,n.ix*2+1,n.iy*2+1)]);
function freeNode(n){if(n.mesh){scene.remove(n.mesh);if(n.wat)scene.remove(n.wat);n.mesh.geometry.dispose();n.mesh=n.wat=null;n.HH=null;n.trees=null;TR.count--}}
function terrainUse(w){const n=Q.tn;fieldUse(w);if(TR.w===w&&TR.n===n&&TR.terr===w.terr)return;for(const x of TR.nodes.values())freeNode(x);TR.nodes.clear();TR.shown=[];TR.w=w;TR.n=n;TR.terr=w.terr;TR.L0=null;HS.key.fill(-1);
 const ix=[],k=n+1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*k+i,b=a+1,c=a+k,d=c+1;if((i+j)&1)ix.push(a,c,b,b,c,d);else ix.push(a,c,d,a,d,b)}
 // faldas en los cuatro bordes para tapar rendijas entre niveles
 const S0=k*k,side=[i=>i,i=>n*k+i,i=>i*k,i=>i*k+n];for(let q=0;q<4;q++)for(let i=0;i<n;i++){const a=side[q](i),b=side[q](i+1),c=S0+q*k+i,d=c+1;if(q===0||q===3)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d)}
 TR.idx=new THREE.BufferAttribute(new Uint16Array(ix),1);TR.roots=[];for(let y=-1;y<=4;y++)for(let x=-1;x<=5;x++)TR.roots.push(getNode(4,x,y));buildHS()}
function buildNode(nd){const n=TR.n,D=chunkData(nd.x0,nd.y0,nd.s,n),k=n+1,nv=k*k+4*k,P=new Float32Array(nv*3),No=new Float32Array(nv*3),C=new Uint8Array(nv*4),{HH,m,g}=D;
 for(let j=0;j<k;j++)for(let i=0;i<k;i++){const v=j*k+i,q=(j+1)*m+i+1,a=v*3,dx=(HH[q+1]-HH[q-1])/(2*g),dy=(HH[q+m]-HH[q-m])/(2*g),l=1/Math.hypot(dx,1,dy);P[a]=nd.x0+i*g;P[a+1]=HH[q];P[a+2]=nd.y0+j*g;No[a]=-dx*l;No[a+1]=l;No[a+2]=-dy*l}
 C.set(D.C);const S0=k*k,sk=g*1.5+1.5,side=[i=>i,i=>n*k+i,i=>i*k,i=>i*k+n];for(let q=0;q<4;q++)for(let i=0;i<k;i++){const a=side[q](i),b=S0+q*k+i;P[b*3]=P[a*3];P[b*3+1]=P[a*3+1]-sk;P[b*3+2]=P[a*3+2];for(let z=0;z<3;z++)No[b*3+z]=No[a*3+z];for(let z=0;z<4;z++)C[b*4+z]=C[a*4+z]}
 const ge=new THREE.BufferGeometry();ge.setIndex(TR.idx);ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('normal',new THREE.BufferAttribute(No,3));ge.setAttribute('aC',new THREE.BufferAttribute(C,4,true));
 if(nd.mesh){nd.mesh.geometry.dispose();nd.mesh.geometry=ge}else{nd.mesh=new THREE.Mesh(ge,gMatG);nd.mesh.receiveShadow=true;nd.mesh.frustumCulled=false;nd.mesh.visible=false;scene.add(nd.mesh);TR.count++}
 if(D.lo<.4){if(!nd.wat){nd.wat=new THREE.Mesh(ge,water.m);nd.wat.renderOrder=2;nd.wat.frustumCulled=false;nd.wat.visible=false;scene.add(nd.wat)}else nd.wat.geometry=ge}else if(nd.wat){if(flOn)nd.wat.geometry=ge;else{scene.remove(nd.wat);nd.wat=null}}
 nd.HH=HH;nd.C=nd.l===0?D.C:null;nd.lo=D.lo;nd.hi=D.hi;nd.stale=0;nd.bv=(nd.bv||0)+1;TR.ver++}
// altura del suelo en cualquier punto del mundo, igual a la que se ve
const bil=(nd,X,Y)=>{const g=nd.s/TR.n,m=TR.n+3,fx=(X-nd.x0)/g+1,fy=(Y-nd.y0)/g+1,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,i=iy*m+ix,H_=nd.HH,a=H_[i]+(H_[i+1]-H_[i])*tx,b=H_[i+m]+(H_[i+m+1]-H_[i+m])*tx;return a+(b-a)*ty};
function gH(X,Y){const ix=Math.floor((X-WX0)/128),iy=Math.floor((Y-WY0)/128);let nd=TR.L0;if(!nd||nd.ix!==ix||nd.iy!==iy||!nd.HH){nd=TR.nodes.get(ndKey(0,ix,iy));if(!nd||!nd.HH){nd=TR.nodes.get(ndKey(1,ix>>1,iy>>1));if(nd&&nd.HH)return bil(nd,X,Y);return fieldH(X,Y)}TR.L0=nd}return bil(nd,X,Y)}
const groundH=(x,y)=>gH(x+Z.ox,y+Z.oy);
// altura donde se pisa: suelo, puente, hielo o superficie del agua
function standH(x,y){const h=groundH(x,y);if(!Z.fl&&Z.e>=2&&y>=RY&&y<=RY+11&&x>=Math.max(0,Z.rx0)&&x<=Math.min(SW,Z.rx1))return Math.max(h+.08,1.55);if(h<0&&(Z.iceAmt||0)>=.6)return .06;if(Z.fl){const l=flL(Z,x,y);if(l>h+2.7)return l-2.7}return h}
function dirtyRect(x0,y0,x1,y1){if(TR.w!==cw())return;for(const n of TR.nodes.values())if(n.mesh&&n.x0<x1&&n.x0+n.s>x0&&n.y0<y1&&n.y0+n.s>y0)n.stale=1;for(const z of zones.values())if(z._road&&z.ox<x1&&z.ox+SW>x0&&z.oy<y1&&z.oy+SH>y0)z._re=-1;bDirty=1}
function dirtyPath(P){if(TR.w!==cw())return;for(const n of TR.nodes.values()){if(!n.mesh||n.s/TR.n>=13||n.stale)continue;for(const p of P)if(p[0]>n.x0-14&&p[0]<n.x0+n.s+14&&p[1]>n.y0-14&&p[1]<n.y0+n.s+14){n.stale=1;break}}}
const _tf=new THREE.Frustum(),_tm=new THREE.Matrix4(),_ts=new THREE.Sphere();
const tq=[];
function walkN(n,out,cx,cy,cz,k,all){
 _ts.center.set(n.x0+n.s/2,(n.lo+n.hi)/2,n.y0+n.s/2);_ts.radius=n.s*.71+(n.hi-n.lo)*.5;if(!_tf.intersectsSphere(_ts))return true;
 const dx=Math.max(n.x0-cx,0,cx-n.x0-n.s),dz=Math.max(n.y0-cz,0,cz-n.y0-n.s),dy=Math.max(0,cy-n.hi),d=Math.sqrt(dx*dx+dy*dy+dz*dz);
 if(n.l>0&&d<n.s*k){const L=out.length;let ok=true;for(const q of kidsOf(n))if(!walkN(q,out,cx,cy,cz,k,all)){ok=false;if(!all)break}if(ok)return true;out.length=L}
 if(n.mesh){n.used=TR.frame;out.push(n);return true}
 tq.push(n);n.pr=d/n.s;return false}
// elige qué trozos dibujar y prepara los que falten. full: espera a que esté todo (se usa detrás del fundido)
function updateTerrain(full){TR.frame++;const cp=camera.position,k=Q.kap,out=[];
 _tf.setFromProjectionMatrix(_tm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const t0=performance.now();let it=0;for(;;){out.length=0;tq.length=0;for(const r of TR.roots)walkN(r,out,cp.x,cp.y,cp.z,k,full);if(!full)for(const n of out)if(n.stale){n.pr=2;tq.push(n)}
  if(!tq.length)break;tq.sort((a,b)=>a.pr-b.pr);let nb_=0;for(const n of tq){if(n.mesh&&!n.stale)continue;buildNode(n);nb_++;if(!full&&performance.now()-t0>(sheetK?3:5))break}if(!full||++it>7||performance.now()-t0>2500)break}
 for(const n of TR.shown){n.mesh&&(n.mesh.visible=false);if(n.wat)n.wat.visible=false}for(const n of out){n.mesh.visible=true;if(n.wat)n.wat.visible=true}
 TR.sig=out.length;TR.shown=out.slice();
 // raíces y vecinos en segundo plano: nunca se ve un hueco
 if(!tq.length||full)for(const r of TR.roots)if(!r.mesh){buildNode(r);if(!full)break}
 if(TR.count>(Q.tn>=40?340:240)){const L=[...TR.nodes.values()].filter(n=>n.mesh&&n.l<4&&n.used<TR.frame-90).sort((a,b)=>a.used-b.used);for(const n of L.slice(0,24))freeNode(n)}
 hsStep()}

// inundación: agua sobre los trozos que normalmente son tierra seca
let flOn=0;
function floodSync(){let z=null,bd=1e9;for(const q of zones.values())if(q.live&&q.fl){const d=Math.hypot(q.ox+PX-cam.x,q.oy+PY-cam.y);if(d<bd){bd=d;z=q}}const A=U.uFA.value;if(!z){if(flOn){flOn=0;A.z=-99;U.uFC.value=0;for(const n of TR.nodes.values())if(n.wat&&n.lo>=.4){scene.remove(n.wat);n.wat=null}}return}
 const F=z.fl,cx=z.ox+PX,cy=z.oy+PY;flOn=1;A.set(cx,cy,F.lv,FLR);U.uFB.value.set(F.u[0],F.u[1],F.fr,F.sf);U.uFC.value=F.ola;
 for(const n of TR.shown)if(!n.wat&&n.mesh&&n.lo<F.top+1&&n.x0<cx+FLR&&n.x0+n.s>cx-FLR&&n.y0<cy+FLR&&n.y0+n.s>cy-FLR){n.wat=new THREE.Mesh(n.mesh.geometry,water.m);n.wat.renderOrder=2;n.wat.frustumCulled=false;scene.add(n.wat)}}

// ---- mosaico de alturas para el pasto: 4×4 trozos que se repiten como azulejos ----
const HS={key:new Int32Array(16).fill(-1),n:0,hd:null,cd:null};
function buildHS(){const n=TR.n*4;if(HS.n===n){HS.key.fill(-1);return}HS.n=n;for(const t of[U.uHT.value,U.uCol.value])if(t)t.dispose();HS.hd=new Uint16Array(n*n*2);HS.cd=new Uint8Array(n*n*4);
 const a=new THREE.DataTexture(HS.hd,n,n,THREE.RGFormat,THREE.HalfFloatType),b=new THREE.DataTexture(HS.cd,n,n,THREE.RGBAFormat);b.colorSpace=THREE.SRGBColorSpace;for(const t of[a,b]){t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true}U.uHT.value=a;U.uCol.value=b;HS.key.fill(-1)}
function hsStep(){if(cam.dist>600||!HS.hd)return;const cx=Math.round((U.uGC.value.x-WX0)/128),cy=Math.round((U.uGC.value.y-WY0)/128),n=TR.n,N4=HS.n,hf=THREE.DataUtils.toHalfFloat,m=n+3;let ch=0;
 for(let iy=cy-2;iy<cy+2;iy++)for(let ix=cx-2;ix<cx+2;ix++){const s=(iy&3)*4+(ix&3),nd=TR.nodes.get(ndKey(0,ix,iy)),ok=nd&&nd.HH&&nd.C,k=ok?ndKey(0,ix,iy)*8+(nd.bv&7):-2;if(HS.key[s]===(k|0))continue;if(ch>3&&HS.key[s]!==-1)continue;HS.key[s]=k|0;ch++;const ox=(ix&3)*n,oy=(iy&3)*n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(oy+j)*N4+ox+i;if(!ok){HS.hd[o*2+1]=0;continue}const c=(j*(n+1)+i)*4,v=nd.C[c+3];HS.hd[o*2]=hf(nd.HH[(j+1)*m+i+1]);HS.hd[o*2+1]=hf(v/255);HS.cd[o*4]=nd.C[c];HS.cd[o*4+1]=nd.C[c+1];HS.cd[o*4+2]=nd.C[c+2];HS.cd[o*4+3]=v}}
 if(ch)U.uHT.value.needsUpdate=U.uCol.value.needsUpdate=true}

const PLZ=`uniform vec3 uPl[6];float plazaAt(vec2 g,out float er,out vec2 lp){float b=9.;er=0.;lp=g;for(int i=0;i<6;i++){vec2 q=(g-uPl[i].xy)/vec2(24.,17.);float l=length(q);if(l<b){b=l;er=uPl[i].z;lp=g-uPl[i].xy;}}return b;}`;
const ST_G=`uniform sampler2D uSt;uniform vec2 uStC;vec4 stAt(vec2 g){vec2 d=abs(g-uStC);return texture2D(uSt,g/512.)*(1.-smoothstep(236.,250.,max(d.x,d.y)));}`;
// barrios y campos dibujados sobre el suelo: calles, veredas, surcos y luces
const URB_G=`uniform sampler2D uUb;vec3 urbAt(vec2 g,out vec2 f,out vec2 id){vec2 cu=(g-vec2(${WX0}.,${WY0}.))/64.;id=floor(cu);f=(cu-id)*64.-32.;vec4 t=texture2D(uUb,(id+.5)/vec2(${W}.,${H}.));return vec3(floor(t.r*255./40.+.5),floor(t.g*255./25.+.5),t.b);}
float cascoAt(vec2 g,out vec2 lp,out float er){lp=g;er=0.;for(int i=0;i<6;i++){vec2 q=g-uPl[i].xy;if(abs(q.x)<201.&&q.y>-104.&&q.y<143.){lp=q;er=uPl[i].z;return 1.;}}return 0.;}`;
const gMatG=(()=>{
 const m=new THREE.MeshLambertMaterial();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC;varying vec4 vC;varying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vWn=normal;vC=aC;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
varying vec4 vC;varying vec3 vWp;varying vec3 vWn;uniform sampler2D uId,uTint;uniform float uIce,uTB,uSelC,uLay;vec3 gEm;float gN;
${cloudShade}${PLZ}${ST_G}${URB_G}
float ida(vec2 u){vec4 t=texture2D(uId,u);return floor(t.r*255.+.5)+floor(t.g*255.+.5)*256.;}`)
  .replace('#include <color_fragment>',`
 vec2 g=vWp.xz;vec4 cs=vec4(pow(vC.rgb,vec3(2.2)),vC.a);vec4 n0=texture2D(uNoise,g*.0019),n1=texture2D(uNoise,g*.0105),n2=texture2D(uNoise,g*.047),n3=texture2D(uNoise,g*.21);
 vec3 c=cs.rgb;float veg=cs.a;gN=n3.r;float far=smoothstep(250.,900.,length(cameraPosition-vWp));
 float pat=n1.r*.5+n2.g*.35+n3.b*.3;c*=.66+pat*.62;c*=mix(1.,.72+n0.r*.56,.35+far*.5);
 vec3 dry=vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.45,1.08,.42);c=mix(c,c*vec3(.78,1.02,.68),veg*smoothstep(.45,.75,n2.r)*.6);
 c=mix(c,dry,veg*(uAut*.55+uDry*.35)*smoothstep(.2,.7,n1.g+.15));
 vec3 wn0=normalize(vWn);float st=smoothstep(.72,.9,wn0.y);
 vec3 rock=mix(vec3(.21,.19,.17),vec3(.36,.33,.3),n2.b*.6+n3.g*.5);c=mix(rock,c,mix(st,1.,step(vWp.y,1.)));veg*=st;
 vec4 stt=stAt(g);float wear=stt.r;
 vec3 dirt=mix(vec3(.3,.2,.11),vec3(.42,.3,.17),n3.r);c=mix(c,dirt,smoothstep(.12,.6,wear+(n3.g-.5)*.25)*.85);
 // plaza de cada ciudad
 float er;vec2 lp;float pd0=plazaAt(g,er,lp);float pd=pd0+(n2.r-.5)*.25*step(er,3.5);float pz=1.-smoothstep(.93,1.03,pd);
 if(pz>0.){vec3 pl=mix(vec3(.36,.255,.15),vec3(.47,.35,.21),n3.g);
 if(er>3.5){vec2 tq=lp*(er>6.5?.42:.62);if(er<6.5)tq.x+=.5*mod(floor(tq.y),2.);vec2 f=abs(fract(tq)-.5);float jn=smoothstep(.41,.48,max(f.x,f.y));float id=fract(sin(dot(floor(tq),vec2(12.9,78.2)))*437.5);
  vec3 stn=er>6.5?mix(vec3(.5,.49,.47),vec3(.6,.59,.57),id):mix(vec3(.3,.28,.25),vec3(.44,.41,.37),id);pl=mix(stn*(.85+n3.r*.3),vec3(.17,.15,.12),jn*.8);}
 c=mix(c,pl,pz);veg*=1.-pz;}
 float urb=0.;vec3 urE=vec3(0.);{vec2 uf,ui,cl;float ce;vec3 ub=urbAt(g,uf,ui);float cas=cascoAt(g,cl,ce);float fine=1.-smoothstep(260.,900.,length(cameraPosition-vWp));
 if(ub.x>.5&&vWp.y>.3){float hs=fract(sin(dot(ui,vec2(12.9898,78.233)))*43758.5453);
  if(cas>.5&&ub.x>1.5){ // casco: calles entre las hileras de casas
   if(ce>1.5){float ry=cl.y<20.?mod(cl.y+92.,24.)-12.:mod(cl.y-38.,24.)-12.;float ok=step(-96.,cl.y)*step(cl.y,136.)*(cl.y<20.?step(cl.y,-22.):step(38.,cl.y))*step(abs(cl.x),198.);float sr=(1.-smoothstep(2.4,2.9,abs(ry)))*ok;float seco=smoothstep(.85,1.3,vWp.y);sr*=seco;float vx=seco*(1.-smoothstep(2.4,2.9,abs(abs(cl.x)-(abs(cl.x)>120.?197.:66.))))*step(-92.,cl.y)*step(cl.y,132.)*step(24.,abs(cl.x));sr*=ce>3.5?1.:1.-smoothstep(140.,192.,abs(cl.x)+(n1.r-.5)*50.);sr=max(sr,vx*step(3.5,ce));
     vec3 as=ce>5.5?vec3(.06,.062,.067):ce>3.5?vec3(.21,.19,.165):vec3(.28,.2,.12);as*=.85+n3.r*.3;float lot=ub.x>3.5&&ce>5.5?.8*seco:0.;c=mix(c,vec3(.25,.248,.24)*(.85+n2.r*.3),lot*(1.-pz));c=mix(c,as,sr*(1.-pz)*(ce>3.5?.95:.7));urb=max(lot,sr);veg*=1.-max(sr,lot);}}
  else if(ub.x<1.5){vec2 qd=floor(uf/32.),lf=fract(uf/32.)*32.-16.;float h2=fract(hs*7.31+dot(qd,vec2(.37,.61))),h3=fract(h2*13.7);vec3 fc=h2<.26?vec3(.56,.41,.13):h2<.48?vec3(.16,.3,.06):h2<.64?vec3(.27,.17,.095):h2<.82?vec3(.33,.42,.1):vec3(.45,.43,.17);
   float ro=h3<.5?lf.x:lf.y,rw=.5+.5*sin(ro*2.3);fc*=.8+.36*mix(.5,rw,fine);fc=mix(fc,fc*vec3(1.25,.95,.6),uAut*.5);float hd=max(abs(lf.x),abs(lf.y));fc=mix(fc,vec3(.09,.17,.045),smoothstep(14.1,15.3,hd+(n3.g-.5)*1.8));float k=smoothstep(.7,1.3,vWp.y)*st*.92*(1.-uPT.a)*(1.-pz)*(1.-cas*(1.-smoothstep(8.,11.,abs(cl.y-17.5))));c=mix(c,fc*(.72+n2.r*.5),k);veg*=1.-.7*k;}
  else{float de=32.-max(abs(uf.x),abs(uf.y)),co=32.-min(abs(uf.x),abs(uf.y)),al=abs(uf.x)>abs(uf.y)?uf.y:uf.x;float stq=1.-smoothstep(3.2,3.7,de),aw=1.-smoothstep(5.8,6.3,de);
   vec3 as=ub.y>7.5?vec3(.035,.045,.06):ub.y>5.5?vec3(.055,.057,.062):ub.y>3.5?vec3(.2,.183,.16):vec3(.27,.19,.115);as*=.82+n3.r*.36;vec3 sd=ub.y>5.5?vec3(.33,.325,.31):ub.y>3.5?vec3(.29,.265,.23):vec3(.31,.225,.14);sd*=.86+n3.g*.28;
   vec3 ins=ub.x>3.5?(ub.y>5.5?vec3(.21,.21,.205):vec3(.25,.225,.19))*(.8+n2.r*.4):c*vec3(.86,1.,.74);if(ub.z>.1&&ub.z<.6)ins=vec3(.13,.23,.07)*(.7+n2.r*.6);vec3 b=mix(mix(ins,sd,aw),as,stq);
   if(ub.y>5.5){b=mix(b,ub.y>7.5?vec3(.3,.8,.95):vec3(.62,.52,.2),(1.-smoothstep(.12,.32,de))*step(.5,fract(al/7.))*step(7.,co)*fine);b=mix(b,vec3(.55),step(4.2,co)*step(co,6.8)*step(de,3.2)*step(.5,fract(de*.95))*fine*.8);if(ub.y>7.5)urE+=vec3(.12,.5,.62)*(1.-smoothstep(.1,.35,abs(de-3.45)))*(.25+uNight)*fine;}
   // desde lejos: techos
   vec2 rf=abs(fract(uf/(ub.x>3.5?27.:18.)+.5)-.5);float roof=(1.-smoothstep(.27,.33,max(rf.x,rf.y)))*step(7.,de)*smoothstep(1100.,1700.,length(cameraPosition-vWp));float rh=fract(sin(dot(floor(uf/18.+.5)+ui*3.,vec2(41.3,17.7)))*4758.5);b=mix(b,(ub.y>5.5?mix(vec3(.2,.2,.21),vec3(.42,.4,.37),rh):mix(vec3(.3,.13,.08),vec3(.42,.3,.18),rh)),roof*.8);
   float ku=smoothstep(.85,1.3,vWp.y);c=mix(c,b,ku*(ub.x>3.5?1.:mix(.82,1.,max(aw,stq))));veg*=1.-ku*(ub.x>3.5?1.:max(aw,.55));urb=ku;
   if(ub.y>1.5){vec2 aq=abs(uf);float ld=min(min(length(aq-vec2(27.4,0.)),length(aq-vec2(0.,27.4))),length(aq-vec2(27.4)));urE+=(ub.y>7.5?vec3(.75,.85,1.):vec3(1.,.66,.3))*(exp(-ld*ld*.022)*fine*.34*(ub.y>5.5?1.:.35)+(1.-fine)*(.035+.045*ub.x*step(5.5,ub.y))*(.4+1.2*rh))*uNight*(.35+dot(c,vec3(1.)));}}}}
 float bu=smoothstep(.1,.75,stt.g+(n2.g-.5)*.5);c=mix(c,vec3(.035,.03,.028)*(1.+n3.r),bu*.92);
 float ember=smoothstep(.35,.9,stt.b)*smoothstep(.55,.8,n3.r+.15*sin(uT*3.+g.x));gEm=vec3(2.6,.55,.08)*ember+urE;
 {float bq=(1.-smoothstep(.085,.15,cs.r))*veg*far;float cn=texture2D(uNoise,g*.0131+.37).g*.55+texture2D(uNoise,g.yx*.0047+.71).b*.55;c=mix(c,c*(.35+1.25*smoothstep(.3,.75,cn)),bq*.85);}
 // orilla mojada y fondo
 float hh=vWp.y+(n3.r-.5)*.25;c*=mix(.62,1.,smoothstep(.05,.75,hh));
 if(vWp.y<0.){float ca=pow(1.-abs(texture2D(uNoise,g*.035+uT*.012).r-texture2D(uNoise,g*.041-uT*.015).g),9.)*(1.-far);c=c*mix(vec3(1.),vec3(.28,.52,.55),clamp(-vWp.y*.42,0.,1.))+ca*.16*exp(vWp.y*.7)*(1.-uNight);}
 c*=1.-.3*uWet;
 c=mix(c,dot(c,vec3(.36,.48,.16))*uPT.rgb,uPT.a*(1.-clamp(urb*.7+pz*.55,0.,1.))*(1.-clamp(veg*1.6,0.,1.)));
 // territorios
 if(uTB>.01&&vWp.y>0.){vec2 tu=(g-vec2(${WX0}.,${WY0}.))/vec2(${W*CS}.,${H*CS}.)+((vec2(n0.g,n0.b)-.5)*1.5+(vec2(n1.r,n1.g)-.5)*.4)*vec2(1./${W}.,1./${H}.);float id=ida(tu);if(id>.5){vec4 q=texture2D(uId,tu);vec3 cc=vec3(q.b,q.a,texture2D(uTint,tu).b);cc*=cc;vec2 o=vec2(1./${W}.,1./${H}.)*mix(.035,.11,uTB);
  float e=step(.5,abs(ida(tu+vec2(o.x,0.))-id))+step(.5,abs(ida(tu-vec2(o.x,0.))-id))+step(.5,abs(ida(tu+vec2(0.,o.y))-id))+step(.5,abs(ida(tu-vec2(0.,o.y))-id));e=min(e,1.);o*=4.5;float e2=step(.5,abs(ida(tu+o)-id))+step(.5,abs(ida(tu-o)-id))+step(.5,abs(ida(tu+vec2(o.x,-o.y))-id))+step(.5,abs(ida(tu+vec2(-o.x,o.y))-id));float se=step(abs(id-1.-uSelC),.5);
  c=mix(c,cc*(.45+.7*n1.g)*(.6+dot(c,vec3(1.3))),uTB*mix((.075+.07*e2+se*.05)*(1.-.45*urb),.46+.12*e2,uLay));c=mix(c,cc*1.05,e*uTB*.66);gEm+=cc*e*uTB*uNight*.25;}}
 diffuseColor.rgb=c;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 e=vec2(.0039,0.);vec2 q=g*.16;float a=texture2D(uNoise,q).g;vec3 bn=vec3(a-texture2D(uNoise,q+e).g,0.,a-texture2D(uNoise,q+e.yx).g)*3.2*(1.-far);normal=normalize(normal+(viewMatrix*vec4(bn,0.)).xyz);}
 float sn=smoothstep(1.02-uSnow,1.3-uSnow,n1.r*.5+n2.r*.45+.28)*step(.02,vWp.y)*smoothstep(.55,.85,wn0.y);sn*=1.-.75*smoothstep(.2,.7,wear);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.95)*(.92+n3.r*.12),clamp(sn,0.,1.)*(1.-bu));`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;')
  .replace('#include <opaque_fragment>',`outgoingLight*=1.-.34*cloudAt(g)*(1.-uNight);
 if(uWet>.05){vec3 vd=normalize(cameraPosition-vWp);float pu=smoothstep(.52,.62,n1.b*.6+n2.a*.45)*uWet*step(.3,vWp.y)*(1.-.7*veg)*(1.-far);float fr=pow(1.-max(vd.y,0.),2.);outgoingLight=mix(outgoingLight,mix(uHorC,uSkyC,.4)*.9,pu*(.25+.6*fr));}
#include <opaque_fragment>`)};
 return m})();

// ---- agua: usa la misma malla del suelo, aplanada al nivel del mar ----
const water=(()=>{
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,fogC:{value:new THREE.Color()},fogN:{value:200},fogF:{value:700}},
 vertexShader:`varying vec3 w;varying float dp,vB,vS;${FL_G}void main(){float l=max(0.,flL(position.xz));vS=dot(position.xz-uFA.xy,uFB.xy)-uFB.z;vB=smoothstep(0.,1.2,l);w=vec3(position.x,l,position.z);dp=l-position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec3 w;varying float dp,vB,vS;uniform vec4 uFB;uniform float uFC;uniform float uIce,uRain;uniform vec3 fogC;uniform float fogN,fogF;
${GLSL_COMMON}
${cloudShade}
 float wv(vec2 p){return texture2D(uNoise,p*.021+uT*vec2(.011,.006)).r*.5+texture2D(uNoise,p*.052-uT*vec2(.013,.017)).g*.32+texture2D(uNoise,p*.13+uT*vec2(-.02,.03)).b*.18;}
 void main(){vec2 g=w.xz-uFB.xy*uT*2.6*vB;float d=dp;if(d<-.35||vB>.02&&d<-.04)discard;float fd=length(cameraPosition-w),far=smoothstep(180.,1100.,fd);
  float a=wv(g),e=.7;vec3 n=normalize(vec3((a-wv(g+vec2(e,0.)))*2.6*(1.-far*.8),1.,(a-wv(g+vec2(0.,e)))*2.6*(1.-far*.8)));
  if(uRain>.05&&far<.5){vec2 c=g*.7;vec2 id=floor(c);float rn=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);float tt=fract(uT*1.3+rn);float rr=length(fract(c)-.5);n.x+=sin((rr-tt*.5)*40.)*smoothstep(.5,.0,abs(rr-tt*.5)*8.)*.25*uRain*(1.-tt);n=normalize(n);}
  vec3 v=normalize(cameraPosition-w);float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.5);
  vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sk=mix(uHorC,uSkyC,clamp(r.y*1.5,0.,1.));
  vec3 lt=(uSunC*max(uSunD.y,.0)*.28+uSkyC*.35+.02);
  vec3 dc=mix(vec3(.12,.52,.5),vec3(.01,.1,.2),smoothstep(.2,5.,d));dc*=1.+(texture2D(uNoise,g*.0021+uT*.0006).r-.5)*.5*far;dc=mix(dc,mix(vec3(.78,.6,.4),vec3(.5,.37,.23),texture2D(uNoise,g*.013).r),vB*(uFB.w<20.?.62:.92));
  vec3 c=dc*lt*1.25;float al=smoothstep(-.02,.5,d)*.5+smoothstep(.3,4.,d)*.42;al=mix(al,smoothstep(-.04,.5,d)*.72+smoothstep(.4,2.4,d)*.24,vB);
  c=mix(c,sk,fr);al=max(al,fr*smoothstep(-.05,.3,d));
  float sp=pow(max(dot(r,uSunD),0.),220.);c+=uSunC*sp*2.4*(1.-far*.7);
  float band=sin((d*5.5-uT*1.05)+texture2D(uNoise,g*.05).r*6.);float fo=smoothstep(.55,1.,band)*smoothstep(1.15,.0,d)*smoothstep(.35,.65,texture2D(uNoise,g*.17+uT*.01).g)*(1.-far)+smoothstep(.16,.0,d)*.55*smoothstep(-.3,.02,d);
  if(uFC>.05){float q=smoothstep(26.,4.,abs(vS+uFB.w*1.1))*vB*min(1.,uFC*.5);float fn=texture2D(uNoise,w.xz*.09+uT*vec2(.05,.03)).g*.6+texture2D(uNoise,w.xz*.23-uT*vec2(.04,.07)).b*.4;fo=max(fo,q*smoothstep(.34,.66,fn+q*.2));}
  c=mix(c,vec3(.95)*(uSunC*.22+uSkyC*.45+.05),clamp(fo,0.,1.)*.8);al=max(al,clamp(fo,0.,1.)*.75);
  if(uIce>.01){float k=texture2D(uNoise,g*.019).r*.6+texture2D(uNoise,g*.09).g*.4;float ic=smoothstep(1.05-uIce*1.05,1.18-uIce*1.05,k+.12-smoothstep(0.,6.,d)*.12);
   float cr=1.-smoothstep(.0,.022,abs(texture2D(uNoise,g*.031).b-.5))*1.;float cr2=1.-smoothstep(.0,.03,abs(texture2D(uNoise,g*.075).a-.5));
   vec3 icc=mix(vec3(.55,.74,.84),vec3(.86,.93,.97),texture2D(uNoise,g*.06).r*.8+uSnow*.5)-vec3(.22,.12,.06)*max(cr,cr2*.6)*(1.-far);icc*=(uSunC*max(uSunD.y,.0)*.3+uSkyC*.5+.03);
   float fi=.04+.5*pow(1.-max(v.y,0.),3.);icc=mix(icc,sk,fi);c=mix(c,icc,ic);al=mix(al,smoothstep(-.2,.05,d)*.97,ic);}
  c*=1.-.25*cloudAt(g)*(1.-uNight);
  c=mix(c,fogC,smoothstep(fogN,fogF,fd));
  gl_FragColor=vec4(c,clamp(al,0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});return{m}})();

// ---- calle principal y puentes de cada ciudad ----
function dropRoad(z){if(z._road){scene.remove(z._road);z._road.geometry.dispose();z._road=null}}
const roadKey=z=>{const c=z.w.M.get(z.cid);return z.e+(c?Math.min(3,evoF(c)*4|0)/10:0)};
function buildRoad(){const e0=Z.e,cv_=Z.w.M.get(Z.cid);dropRoad(Z);Z._re=roadKey(Z);if(e0<2)return;
 const K=new Kit(),y0=RY,y1=RY+11;
 for(let x=Z.rx0<0?-4:Math.ceil(Z.rx0/4)*4;x<(Z.rx1>SW?SW+4:Z.rx1);x+=4){const h0=Math.max(groundH(x,y0+5.5)+.1,1.55),h1=Math.max(groundH(x+4,y0+5.5)+.1,1.55),br=groundH(x+2,y0+5.5)<.3;
  const e=cv_?Math.max(2,eraLoc(cv_,(x/24|0)*13+Z.ci)):e0,asp=e>=6,ce=e>=4&&e<6,neo=e>=8,cA=neo?'#3a4250':asp?'#3c3e44':ce?'#8a8172':e===3?'#93764e':'#8d6c43',cB=neo?'#454e5e':asp?'#424449':ce?'#827969':e===3?'#8b6f49':'#88673f',X0=X3(x),X1=X3(x+4),za=Z3(y0),zb=Z3(y1),c=((x/4)|0)%2?cA:cB;if(e===3||ce)for(let q=0;q<(ce?5:2);q++){const s=hsh(x*3+q,Z.ci&255),u=hsh(x*5+q,77),zz=y0+1+u*9,h=lerp(h0,h1,s);K.box(X3(x+s*4),h-.05,Z3(zz),.7+s*.7,.12,.6+u*.4,ce?['#9d9484','#7a7263','#a89f8d'][q%3]:'#a08a63',{tw:.86})}
  K.quad([X0,h0,zb],[X1,h1,zb],[X1,h1,za],[X0,h0,za],br&&e<6?(((x/4)|0)%2?'#8a6640':'#7a5834'):c);
  if(asp){if(((x/4)|0)%3===0)K.quad([X0,h0+.03,Z3(y0+5.7)],[X1,h1+.03,Z3(y0+5.7)],[X1,h1+.03,Z3(y0+5.3)],[X0,h0+.03,Z3(y0+5.3)],neo?'#7fe8ff':'#e8d36a',neo?2:0);
   for(const zz of[y0-.1,y1-.8])K.box(X3(x+2),h0-1.2,Z3(zz+.45),4,1.38,.9,'#a7a59f')}
  if(br){for(const zz of[y0+.3,y1-.3]){K.box(X3(x+2),h0+1.15,Z3(zz),4.05,.28,.28,e>=6?'#c9ccd0':'#6b4a2a');if(((x/4)|0)%2)K.box(X3(x+2),h0-6,Z3(zz),.55,7.3,.55,e>=6?'#9a9da2':e>=4?'#8a8378':'#5a3d22')}}
  else if(ce&&((x/4)|0)%2)for(const zz of[y0,y1])K.box(X3(x+2),h0-.8,Z3(zz),3.8,1,.6,'#9a9286')}
 for(const[fx,ab]of[[Z.rx0,Z.rx0<0],[Z.rx1,Z.rx1>SW]])if(!ab){const x=fx<PX?Math.max(0,Math.ceil(Z.rx0/4)*4)-.2:Math.floor(Z.rx1/4)*4+4.2,h=Math.max(groundH(x,y0+5.5),1.2),c=e0>=6?'#c9ccd0':e0>=4?'#8a8378':'#6b4a2a';for(let q=0;q<5;q++)K.box(X3(x),h-1.2,Z3(y0+.4+q*2.55),.5,e0>=6?3.1:2.9,.5,c);K.box(X3(x),h+1.35,Z3(y0+5.5),.3,.3,10.6,c)}
 const me=Z._road=new THREE.Mesh(K.geo(),matB);me.receiveShadow=true;me.frustumCulled=true;me.geometry.computeBoundingSphere();scene.add(me)}

// ---- senderos, quemado y brasas alrededor de la cámara (mosaico de 512 pasos) ----
const SQ=128,stT=new THREE.DataTexture(new Uint8Array(SQ*SQ*4),SQ,SQ,THREE.RGBAFormat);stT.magFilter=stT.minFilter=THREE.LinearFilter;stT.wrapS=stT.wrapT=THREE.RepeatWrapping;U.uSt.value=stT;
const TW=96,TH=64;let stTimer=9;
function wearInit(z){const w=z.wear=new Float32Array(TW*TH);for(const b of z.bld)if(!FLAT[b.ty]){const n=40;for(let k=0;k<n;k++){const x=lerp(b.x,PX,k/n),y=lerp(b.y+3,PY+4,k/n)+Math.sin(k*.4+b.x)*2.5,i=(y/4|0)*TW+(x/4|0);if(i>=0&&i<w.length)w[i]=Math.min(130,w[i]+60)}}}
// los patios de las escuelas, tabernas y templos quedan pisados
function yardWear(z){const w=z.wear;for(const b of z.bld){const f=YARD[b.ty];if(!f||b.prog<.5)continue;for(let y=b.y-10;y<b.y+f;y+=4)for(let x=b.x-8;x<=b.x+8;x+=4){const i=(y/4|0)*TW+(x/4|0);if(i>=0&&i<w.length)w[i]=Math.max(w[i],y>b.y+1&&Math.abs(x-b.x)>7?120:205)}}}
function stateTex(rd){for(const z of zones.values()){if(!z.live)continue;if(!z.wear||!z.yrd){if(!z.wear)wearInit(z);yardWear(z);z.yrd=1}const w=z.wear;for(const a of z.ppl){if(a.in||a.st!=='walk'||a.fly||a.held)continue;const i=(a.y/4|0)*TW+(a.x/4|0);if(i>=0&&i<w.length)w[i]=Math.min(255,w[i]+rd*42)}z.wt=(z.wt||0)+rd;if(z.wt>2.5){z.wt=0;for(let i=0;i<w.length;i++)w[i]*=.988;yardWear(z)}}
 stTimer+=rd;const C=U.uStC.value;if(stTimer<(cam.dist<420?.18:1.5)&&Math.abs(C.x-cam.x)+Math.abs(C.y-cam.y)<60)return;stTimer=0;const cx=Math.round(cam.x/8)*8,cy=Math.round(cam.y/8)*8;C.set(cx,cy);const d=stT.image.data;d.fill(0);
 for(const z of zones.values()){if(z.ox>cx+250||z.ox+SW<cx-250||z.oy>cy+250||z.oy+SH<cy-250)continue;if(!z.wear)wearInit(z);const w=z.wear;
  for(let j=0;j<TH;j++){const Y=z.oy+j*4;if(Math.abs(Y+2-cy)>250)continue;const r=(((Y/4)%SQ)+SQ)%SQ;for(let i=0;i<TW;i++){const X=z.ox+i*4;if(Math.abs(X+2-cx)>250)continue;const o=(r*SQ+(((X/4)%SQ)+SQ)%SQ)*4;d[o]=Math.max(d[o],w[j*TW+i]);if(z.fg){const k=(j>>1)*GW+(i>>1);d[o+1]=Math.min(255,Math.max(z.burnt[k],z.fg[k]*.8)*255);d[o+2]=z.fg[k]*255}}}}
 stT.needsUpdate=true}

// ---- pasto: cada mata tiene su lugar fijo en el mundo; solo cambia hasta dónde se dibuja ----
const grass={L:[]};
const grassMat=(cell,n,f0,f1)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...water.m.uniforms,uL:{value:new THREE.Vector4(cell,n,f0,f1)}},
  vertexShader:`attribute float tyA;attribute vec2 of;uniform sampler2D uHT,uCol;uniform vec3 uGC;uniform vec4 uL;varying vec3 vC;varying float vF;
${GLSL_COMMON}
uniform vec3 uPl[6];
${cloudShade}${ST_G}${URB_G}
  float h2(vec2 p){p=mod(p,vec2(251.,241.));return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 id=floor(uGC.xy/uL.x)-floor(uL.y*.5)+of;vec4 r=vec4(h2(id),h2(id+vec2(37.,17.)),h2(id+vec2(71.,113.)),h2(id+vec2(5.,191.)));vec2 p=(id+r.xy)*uL.x;
   vec2 u=(p-vec2(${WX0}.,${WY0}.))/512.;vec4 h=texture2D(uHT,u+uL.w*0.);float veg=h.g;float edge=1.-smoothstep(.7,.98,length(p-uGC.xy)/(uL.x*uL.y*.5));vec4 n1=texture2D(uNoise,p*.0105),n2=texture2D(uNoise,p*.047);vec4 st=stAt(p);
   float zf=1.-smoothstep(uL.z,uL.w,uGC.z);zf=clamp(zf*1.6-r.w*.6,0.,1.);
   float ty0=tyA;float fh=step(1.5,ty0);float s=step(r.z*.85+.1,veg)*edge*zf*(1.-smoothstep(.15,.5,st.g+st.b))*(1.-smoothstep(.1,.35,st.r))*(1.-smoothstep(.35,.75,uSnow)*.8);
   {vec2 uf,ui,cl;float ce;vec3 ub=urbAt(p,uf,ui);float cas=cascoAt(p,cl,ce);float de=32.-max(abs(uf.x),abs(uf.y));if(cas>.5){float ry=cl.y<20.?mod(cl.y+92.,24.)-12.:mod(cl.y-38.,24.)-12.;if(ub.x>1.5&&ce>1.5)s*=ub.x>3.5&&ce>5.5?0.:abs(ry)<3.&&abs(cl.x)<199.?0.:.7;}else s*=ub.x<.5?1.:ub.x<1.5?.42:ub.x>3.5?0.:step(6.6,de)*.6;}s*=(.65+.8*n2.r)*(.8+.5*r.w);float a=r.w*6.28;vec3 q=position;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;float fl=step(.45,r.z)*step(.8,veg)*(1.-uAut)*(1.-smoothstep(.1,.4,uSnow));q*=s*mix(1.32,1.5*fl,fh);float ty=min(ty0,1.);
   float sw=sin(uT*2.1+p.x*.13+p.y*.09)*.5+sin(uT*4.3+p.x*.31)*.25+.25;float gust=texture2D(uNoise,p*.006-uWind*uT*.03).r;q.xz+=uWind*(sw*.5+gust*1.3)*uWindP*.5*ty*s;
   vec3 w=vec3(p.x+q.x,h.r+q.y-.05,p.y+q.z);if(s<.05)w.y=-60.;
   vec3 c=texture2D(uCol,u).rgb;float pat=n1.r*.5+n2.g*.35+.15;c*=.66+pat*.62;vec3 dry=vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.45,1.08,.42);c=mix(c,dry,uAut*.6+uDry*.4*r.z);
   c*=mix(.5,1.36,ty)*(.85+r.z*.3);vec3 fc=r.w<.3?vec3(.95,.8,.2):r.w<.55?vec3(.9,.35,.5):r.w<.8?vec3(.95,.95,.95):vec3(.55,.4,.9);c=mix(c,fc,fh);if(ty0>2.5)c=vec3(.95,.72,.12);
   c=mix(c,vec3(.8,.86,.95),smoothstep(.1,.5,uSnow)*ty*.7);
   vec3 L2=uSunC*max(uSunD.y*.75+.25,0.)*(1.-.34*cloudAt(p)*(1.-uNight))*.318*.92+uSkyC*.42+uHorC*.1;vC=c*L2;
   vec4 mv=viewMatrix*vec4(w,1.);vF=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vC;varying float vF;uniform vec3 fogC;uniform float fogN,fogF;void main(){gl_FragColor=vec4(mix(vC,fogC,smoothstep(fogN,fogF,vF)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
function buildGrass(){for(const o of grass.L){scene.remove(o.me);o.me.geometry.dispose();o.me.material.dispose()}grass.L=[];if(!Q.grass)return;const r=rng(3),n=Q.grass,hi=n>50,P=[],V=[];
 for(let b=0;b<5;b++){const a=b*2.4+r()*.9,q=.12+r()*.42,cx=Math.cos(a)*q,cz=Math.sin(a)*q,w=.085+r()*.05,wx=Math.cos(a+1.4)*w,wz=Math.sin(a+1.4)*w,h=.5+r()*.5,lx=Math.cos(a)*(q*.9+.1),lz=Math.sin(a)*(q*.9+.1);
  if(!hi){P.push(cx-wx*1.2,0,cz-wz*1.2,cx+wx*1.2,0,cz+wz*1.2,cx+lx,h,cz+lz);V.push(0,0,1);continue}
  P.push(cx-wx,0,cz-wz,cx+wx,0,cz+wz,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6, cx-wx,0,cz-wz,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6,cx+lx*.35-wx*.6,h*.6,cz+lz*.35-wz*.6, cx+lx*.35-wx*.6,h*.6,cz+lz*.35-wz*.6,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6,cx+lx,h,cz+lz);V.push(0,0,.6,0,.6,.6,.6,.6,1)}
 const F2=[],V2=[];for(let b=0;b<3;b++){const a=b*2.1,x=Math.cos(a)*.34,z=Math.sin(a)*.34,h=.62+b*.12;for(let k=0;k<5;k++){const u=k*1.2566,v=u+1;F2.push(x,h,z,x+Math.cos(v)*.115,h+.035,z+Math.sin(v)*.115,x+Math.cos(u)*.115,h+.035,z+Math.sin(u)*.115);V2.push(3,2,2)}}
 const add=(p,v,cell,N_,f0,f1)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('tyA',new THREE.Float32BufferAttribute(v,1));const o=new Float32Array(N_*N_*2);for(let i=0;i<N_*N_;i++){o[i*2]=i%N_;o[i*2+1]=i/N_|0}g.setAttribute('of',new THREE.InstancedBufferAttribute(o,2));g.instanceCount=N_*N_;const me=new THREE.Mesh(g,grassMat(cell,N_,f0,f1));me.frustumCulled=false;me.visible=false;scene.add(me);grass.L.push({me,f1})};
 const k=hi?1:1.25;add(P,V,1.1*k,n,75,130);add(P,V,2.2*k,n,150,260);add(P,V,4.4*k,n,300,520);add(F2,V2,3.1,Math.round(n*.62),80,190)}
function grassStep(){const s=view==='scene';for(const o of grass.L)o.me.visible=s&&cam.dist<o.f1}
