// Efectos: fuego, humo, chispas, lluvia, nieve, rayos, meteorito, tornado, luces y cielo.
const bill=`vec3 rgt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);`;
function qInst(n,attrs){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const k in attrs)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*attrs[k]),attrs[k]).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g}
const TAIL='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// llamas
const FLMAX=420,flG=qInst(FLMAX,{iP:4,iS:2}),flM=new THREE.Mesh(flG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,uniforms:U,
 vertexShader:`attribute vec4 iP;attribute vec2 iS;varying vec2 v;varying float r;void main(){${bill}v=vec2(position.x+.5,position.y);r=iS.x;vec3 w=iP.xyz+rgt*position.x*iP.w*1.25+vec3(0.,1.,0.)*position.y*iP.w*1.45*iS.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec2 v;varying float r;uniform float uT;uniform sampler2D uNoise;void main(){vec2 p=v;float n=texture2D(uNoise,vec2(p.x*.2+r*3.1,p.y*.15-uT*.34-r)).r,n2=texture2D(uNoise,vec2(p.x*.5+r*1.7,p.y*.36-uT*.74)).g,n3=texture2D(uNoise,vec2(p.x*1.05-r,p.y*.66-uT*1.25)).b;
  float x=abs(p.x-.5+((n-.5)*.95+(n2-.5)*.4)*p.y)*2.,w=mix(.86,.05,pow(p.y,.75))*smoothstep(-.05,.2,p.y);float s=clamp(1.-x/max(w,.02),0.,1.)*(1.2-p.y*.5);s-=(n2*.6+n3*.42)*(.22+p.y*.95)-.16;
  float a=smoothstep(.03,.3,s),k=smoothstep(.08,.85,s)*(1.-p.y*.5);vec3 c=mix(vec3(.95,.1,.015),vec3(1.75,.5,.05),smoothstep(.0,.42,k));c=mix(c,vec3(2.1,1.25,.32),smoothstep(.42,.95,k));gl_FragColor=vec4(c*a,a*.6);${TAIL}}`}));flM.frustumCulled=false;flM.renderOrder=6;scene.add(flM);
let flN=0;const flame=(x,y,z,s,seed=0,h=1)=>{if(flN>=FLMAX)return;flG.attributes.iP.setXYZW(flN,x,y,z,s);flG.attributes.iS.setXY(flN,seed,h);flN++};
// humo, polvo y nubes de vapor
const SMMAX=260,smG=qInst(SMMAX,{iP:4,iC:4}),smM=new THREE.Mesh(smG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
 vertexShader:`attribute vec4 iP;attribute vec4 iC;varying vec2 v;varying vec4 c;void main(){${bill}v=vec2(position.x,position.y-.5);c=iC;float a=iP.x*3.+iP.z;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*v;vec3 w=iP.xyz+(rgt*q.x+up*q.y)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec2 v;varying vec4 c;uniform sampler2D uNoise;uniform vec3 uSunC,uSkyC;uniform vec3 uSunD;void main(){float d=length(v)*2.;float n=texture2D(uNoise,v*.35+c.rg).r;float a=smoothstep(1.,.1,d+(n-.5)*.9)*c.a;if(a<.01)discard;vec3 L=uSunC*max(uSunD.y,.0)*.3*(1.1+v.y)+uSkyC*.5+.04;gl_FragColor=vec4(c.rgb*L,a);${TAIL}}`}));smM.frustumCulled=false;smM.renderOrder=7;scene.add(smM);
const SM=[];function smoke(x,y,z,o={}){if(SM.length>=SMMAX)SM.shift();SM.push({x,y,z,vx:(o.vx||0)+(rnd()-.5)*(o.sp||.8),vy:o.vy==null?4:o.vy,vz:(rnd()-.5)*(o.sp||.8),s:o.s||1.5,gs:o.gs==null?1.6:o.gs,l:o.l||3,L:o.l||3,c:LC(o.c||'#8a8a8a'),a:o.a||.5})}
// partículas pequeñas
const paG=qInst(430,{iP:4,iC:4}),paM=new THREE.Mesh(paG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,
 vertexShader:`attribute vec4 iP;attribute vec4 iC;varying vec4 c;varying vec2 v;uniform float uT;void main(){${bill}c=iC;v=vec2(position.x,position.y-.5);vec2 q=v;if(iC.a>1.5){float a=uT*6.+iP.x*9.+iP.z*5.;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.x*=.35+.65*abs(cos(a*1.7));}vec3 w=iP.xyz+(rgt*q.x+up*q.y)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec4 c;varying vec2 v;void main(){float a=c.a>1.5?1.:smoothstep(.5,.2,length(v))*c.a;if(a<.02)discard;gl_FragColor=vec4(c.rgb,a);${TAIL}}`}));paM.frustumCulled=false;paM.renderOrder=8;scene.add(paM);
// lluvia y nieve alrededor de la cámara
function dropMesh(n,snow){const g=qInst(n,{of:4});const o=g.attributes.of.array;for(let i=0;i<n*4;i++)o[i]=Math.random();const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uAm:{value:0},uB:{value:new THREE.Vector3(90,70,90)},uC:{value:new THREE.Vector3()}},
 vertexShader:`attribute vec4 of;uniform vec3 uB,uC;uniform float uT,uAm,uWindP;uniform vec2 uWind;varying vec2 v;varying float al;void main(){${bill}v=vec2(position.x,position.y);float sp=${snow?'mix(5.,9.,of.w)':'mix(70.,95.,of.w)'};vec3 p=of.xyz*uB*2.;p.y-=uT*sp;p.xz+=uWind*uT*${snow?'4.':'14.'};${snow?'p.x+=sin(uT*1.3+of.w*40.)*2.;p.z+=cos(uT*1.1+of.x*40.)*2.;':''}p=mod(p-uC+uB,uB*2.)-uB+uC;al=step(of.w,uAm);vec3 w=p${snow?'+(rgt*position.x+up*(position.y-.5))*mix(.32,.7,of.x)':'+rgt*position.x*.11+vec3(uWind.x*.13,1.,uWind.y*.13)*(position.y-.5)*4.6'};if(w.y<0.||al<.5)w.y=-999.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec2 v;uniform float uNight;void main(){${snow?'float a=smoothstep(.5,.15,length(v-vec2(0.,.5)))*.9;gl_FragColor=vec4(vec3(1.05)*(1.-uNight*.6),a);':'float a=(1.-abs(v.x)*2.)*sin(v.y*3.14)*.34;gl_FragColor=vec4(vec3(.78,.88,1.)*(1.-uNight*.55),a);'}${TAIL}}`});const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=9;me.visible=false;g.instanceCount=n;scene.add(me);return me}
const rainM=dropMesh(1500,false),snowM=dropMesh(1100,true);
// rayos
const boltG=new THREE.CylinderGeometry(.5,.5,1,5,1,true).translate(0,.5,0),boltI=inst(boltG,new THREE.MeshBasicMaterial({color:new THREE.Color(5,6,9),fog:false,toneMapped:false}),160,{cast:false,recv:false});
const boltCache=new Map();
function boltPath(b){let p=boltCache.get(b);if(p)return p;p=[];const x=X3(b.x),z=Z3(b.y),y=Math.max(0,groundH(b.x,b.y));const seg=(a,e,w,d)=>{const n=9;let c=a;for(let i=1;i<=n;i++){const t=i/n,j=i<n?(1-Math.abs(t-.5))*d:0,q=[lerp(a[0],e[0],t)+(rnd()-.5)*j,lerp(a[1],e[1],t),lerp(a[2],e[2],t)+(rnd()-.5)*j];p.push([c,q,w*(1-t*.4)]);if(w>.3&&rnd()<.3)seg(q,[q[0]+(rnd()-.5)*40,q[1]-22-rnd()*20,q[2]+(rnd()-.5)*40],w*.35,6);c=q}};seg([x+(rnd()-.5)*30,150,z+(rnd()-.5)*30],[x,y,z],.75,13);boltCache.set(b,p);if(boltCache.size>12)boltCache.delete(boltCache.keys().next().value);return p}
// luces móviles
const PL=[];for(let i=0;i<5;i++){const l=new THREE.PointLight('#ffa050',0,60,1.7);scene.add(l);PL.push(l)}
// haz, cúpula, meteoro, tornado, señal
const addMat=(fs,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:o.n?THREE.NormalBlending:THREE.AdditiveBlending,uniforms:{...U,k:{value:0}},vertexShader:'varying vec2 v;varying vec3 n;varying vec3 w;void main(){v=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec2 v;varying vec3 n;varying vec3 w;uniform float uT,k;uniform sampler2D uNoise;uniform vec3 uSunC,uSkyC;void main(){${fs}${TAIL}}`});
const beamM=new THREE.Mesh(new THREE.CylinderGeometry(1.6,3.4,90,20,1,true).translate(0,45,0),addMat('float a=pow(max(0.,1.-v.y),1.6)*(.55+.45*texture2D(uNoise,vec2(v.x*2.,v.y*.4-uT*.15)).r)*k;gl_FragColor=vec4(vec3(2.4,2.,1.1)*a,a);'));
const domeM=new THREE.Mesh(new THREE.SphereGeometry(185,40,20,0,6.2832,0,1.5708),addMat('float f=pow(max(0.,1.-abs(dot(normalize(cameraPosition-w),n))),2.);vec2 h=v*vec2(60.,24.);h.x+=.5*mod(floor(h.y),2.);vec2 q=abs(fract(h)-.5);float g=smoothstep(.42,.5,max(q.x,q.y));float a=(f*.7+g*.35)*k;gl_FragColor=vec4(vec3(.3,1.4,2.2)*a,a);'));
const signM=new THREE.Mesh(new THREE.PlaneGeometry(120,120),addMat('vec2 p=(v-.5)*2.;float r=length(p),a=atan(p.y,p.x);float eye=smoothstep(.05,.0,abs(length(vec2(p.x,p.y*1.9))-.42))+smoothstep(.17,.14,r)*.9;float ray=smoothstep(.35,1.,abs(sin(a*9.+uT*.2)))*smoothstep(1.,.45,r)*smoothstep(.42,.55,r);float g=smoothstep(1.,.0,r)*.35;float i=(eye+ray*.8+g)*k;gl_FragColor=vec4(vec3(2.2,1.8,.9)*i,i);'));
const torG=(()=>{const p=[];for(let i=0;i<=16;i++){const t=i/16;p.push(new THREE.Vector2(1.6+Math.pow(t,1.7)*19,t*62))}return new THREE.LatheGeometry(p,28)})();
const torM=new THREE.Mesh(torG,addMat('float a1=texture2D(uNoise,vec2(v.x*1.2+uT*.5+v.y*.9,v.y*.7-uT*.12)).r,b=texture2D(uNoise,vec2(v.x*3.+uT*1.1+v.y*1.6,v.y*1.4)).g;float f=abs(dot(normalize(cameraPosition-w),n));float a=smoothstep(.25,.75,a1*.7+b*.45)*(.35+.65*f)*(1.-smoothstep(.75,1.,v.y))*k*.8;vec3 c=mix(vec3(.3,.27,.23),vec3(.62,.58,.52),b);gl_FragColor=vec4(c*(uSkyC*.7+uSunC*.16+.05),a);',{n:1}));
const torM2=new THREE.Mesh(torG,torM.material);torM2.scale.set(.6,.98,.6);torM.add(torM2);
const metM=new THREE.Mesh(new THREE.IcosahedronGeometry(3.4,1),new THREE.MeshBasicMaterial({color:new THREE.Color(5,1.7,.4),fog:false,toneMapped:false}));
const ringM=new THREE.Mesh(new THREE.RingGeometry(.82,1,40).rotateX(-Math.PI/2),addMat('gl_FragColor=vec4(vec3(1.8,1.4,.35)*k,k);'));
for(const m of[beamM,domeM,signM,torM,metM,ringM]){m.visible=false;m.frustumCulled=false;m.renderOrder=10;scene.add(m)}
// cielo
const sky=new THREE.Mesh(new THREE.SphereGeometry(1400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;${GLSL_COMMON}
 void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(uHorC,uSkyC,pow(h,.55));float s=max(dot(v,uSunD),0.);c+=uSunC*(pow(s,900.)*8.*(1.-uNight)+pow(s,12.)*.12+pow(s,1400.)*2.*uNight);
 if(uNight>.1&&v.y>0.){vec2 p=v.xz/(v.y+.35)*46.;vec2 id=floor(p);float r=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);vec2 o=fract(p)-.5;float st=smoothstep(.12,.0,length(o+vec2(r-.5,fract(r*7.)-.5)*.7))*step(.86,r);c+=vec3(.9,.95,1.)*st*uNight*(1.-uCloud)*(.6+.4*sin(uT*2.+r*50.));}
 if(v.y>.01){vec2 p=v.xz/(v.y+.18)*.09;float n=texture2D(uNoise,p+uT*.0012).r*.6+texture2D(uNoise,p*2.7-uT*.0009).g*.3+texture2D(uNoise,p*6.).b*.14;float cl=smoothstep(.72-.42*uCloud,.95-.3*uCloud,n)*smoothstep(.01,.2,v.y);c=mix(c,(uHorC*.55+uSunC*.13+.03)*(1.15-n*.35),cl*.85);}
 gl_FragColor=vec4(c,1.);${TAIL}}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const sunL=new THREE.DirectionalLight('#fff',3),hemi=new THREE.HemisphereLight('#bcd8f0','#6b5a40',1);scene.add(sunL,sunL.target,hemi);sunL.castShadow=true;sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.35;scene.fog=new THREE.Fog('#bcd',200,900);
const LK={ // colores por hora: cénit, horizonte, luz, intensidad, ambiente
 day:['#2f74c4','#b9d8ea','#fff0d4',3.5,1.15],gold:['#4f78b4','#f3c08a','#ffb56a',3.0,.95],dusk:['#3b4a86','#f08a5a','#ff7f42',2.0,.75],night:['#0b1636','#233a68','#8fadf0',1.35,.95],gray:['#6f7f8c','#a9b4ba','#d5dde2',1.35,1.05]};
for(const k in LK)LK[k]=LK[k].map(v=>typeof v==='string'?col3(v):v);
const ST={z:col3('#000'),h:col3('#000'),l:col3('#000'),li:1,am:1};
function mixL(a,b,t){ST.z.lerpColors(a[0],b[0],t);ST.h.lerpColors(a[1],b[1],t);ST.l.lerpColors(a[2],b[2],t);ST.li=lerp(a[3],b[3],t);ST.am=lerp(a[4],b[4],t)}
const grade={};
function lighting(rd){
 const s=Z.sun,ph=Z.ph,X=Z.wxs;if(s>=.3)mixL(LK.gold,LK.day,sst(.3,.6,s));else if(s>=.08)mixL(LK.dusk,LK.gold,sst(.08,.3,s));else if(s>=-.25)mixL(LK.night,LK.dusk,sst(-.25,.08,s));else mixL(LK.night,LK.night,0);
 const night=1-sst(-.3,.05,s),g=X.gray*(1-night*.55);const G=LK.gray;ST.z.lerp(night>.5?col3('#16203a'):G[0],g*.85);ST.h.lerp(night>.5?col3('#2a3a58'):G[1],g*.8);ST.l.lerp(G[2],g*.6);ST.li=lerp(ST.li,ST.li*lerp(.38,.6,night),g);ST.am=lerp(ST.am,ST.am*1.05,g);
 if(Z.biome==='desierto'&&night<.5){ST.h.lerp(col3('#ecd3a2'),.35)}
 const an=ph*6.2832,nt=s<-.06,a2=nt?an+Math.PI:an;U.uSunD.value.set(Math.cos(a2)*.95,Math.max(.16,Math.abs(Math.sin(an))*.95+.05),.5).normalize();
 const dimp=sst(0,.08,Math.abs(s+.06));U.uSunC.value.copy(ST.l).multiplyScalar(ST.li*(.25+.75*dimp));U.uSkyC.value.copy(ST.z);U.uHorC.value.copy(ST.h);U.uNight.value=night;U.uCloud.value=lerp(.32,1,X.gray);const sk=OP.sw>0?Math.min(1,rd*1.6):1,sm=(u,v)=>{u.value+=(v-u.value)*sk};if(OP.sw>0)OP.sw-=rd;sm(U.uSnow,Z.snowAmt);sm(U.uWet,Z.wet);sm(U.uRain,X.rain);sm(U.uIce,Z.iceAmt||0);U.uEra.value=Z.e;
 const yp=(Z.t/200)%4,sea=Z.warm||Z.biome==='tundra'?0:1;const aut=sea*(sst(1.85,2.15,yp)-sst(2.95,3.2,yp)),win=sea*(sst(2.95,3.2,yp)-sst(3.9,4,yp));sm(U.uAut,aut);sm(U.uLeaf,Z.biome==='selva'||!sea?1:1-win*.98);sm(U.uDry,Z.biome==='desierto'?.8:sea*sst(1,1.3,yp)*(1-sst(1.8,2,yp))*.45+win*.5);
 U.uWind.value.set(Z.wind.x,Z.wind.y);U.uWindP.value=lerp(U.uWindP.value,Z.tor?4:Z.wx==='storm'?2.8:Z.wx==='rain'?1.5:.85,rd);
 sunL.color.copy(ST.l);sunL.intensity=ST.li*1.14*(.25+.75*dimp);hemi.color.copy(ST.z).lerp(ST.h,.45).lerp(col3('#ffffff'),.18);hemi.groundColor.set(Z.biome==='tundra'||Z.snowAmt>.4?'#8a94a4':'#5e5036').lerp(ST.h,.2);hemi.intensity=ST.am*lerp(1.24,1.75,night);
 const fl=Z.flash>0?Z.flash*2.2:0;if(fl){hemi.intensity+=fl*5}
 scene.fog.color.copy(ST.h).lerp(ST.z,.18);const fk=X.fog,d=cam.dist,wk=1-sst(260,900,d);scene.fog.near=lerp(d*1.15+230,d*.55,Math.max(fk,X.rain*.35)*wk);scene.fog.far=lerp(d*2.3+1500,d+150,Math.max(fk,X.rain*.4)*wk);const wu=water.m.uniforms;wu.fogC.value.copy(scene.fog.color);wu.fogN.value=scene.fog.near;wu.fogF.value=scene.fog.far;
 grade.flash=fl*.25;grade.sat=lerp(1.08,.92,X.gray*.8)-night*.06;grade.bloom=lerp(.42,.95,night)+(X.fog*.2);grade.vig=.42+night*.25;grade.exp=lerp(1.02,1.42,night);const go=(1-night)*(1-sst(.2,.6,s));grade.lift=[.012+go*.018,.012+go*.004,.03+night*.03];grade.gain=[1+go*.03,1,1-go*.05+night*.02];
 // sombra ajustada a lo que se ve
 if(Q.sh){const sz=clamp(cam.dist*.62,42,520),tx=cam.x,tz=cam.y,sc=sunL.shadow.camera;if(sunL.shadow.mapSize.x!==Q.sh){sunL.shadow.mapSize.set(Q.sh,Q.sh);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}if(Math.abs(sc.right-sz)>sz*.04){sc.left=sc.bottom=-sz;sc.right=sc.top=sz;sc.near=10;sc.far=620+sz*2;sc.updateProjectionMatrix();sunL.shadow.normalBias=lerp(.35,1.2,sst(120,520,sz))}
  const px=sz*2/Q.sh*4,qx=Math.round(tx/px)*px,qz=Math.round(tz/px)*px;sunL.target.position.set(qx,0,qz);sunL.position.copy(U.uSunD.value).multiplyScalar(300+sz).add(sunL.target.position)}else{sunL.target.position.set(cam.x,0,cam.y);sunL.position.copy(U.uSunD.value).multiplyScalar(300).add(sunL.target.position)}}
const LS=[];const lsrc=(x,y,z,i,c,r=60)=>LS.push({x,y,z,i,c,r});
function fxBegin(){flN=0;LS.length=0;fxN=0;const t=U.uT.value,night=U.uNight.value;
 for(const q of TORCH){flame(q[0],q[1]-.1,q[2],1.15,q[0],1.2);lsrc(q[0],q[1]+.6,q[2],60,'#ff9a4a',34)}
 for(const L of LAMPS){if(L[4]<6){if(night>.25){flame(L[0],L[1]+5.6,L[2],1.4,L[0],1.1);lsrc(L[0],L[1]+7,L[2],70*night,'#ff9a4a',40)}}else if(night>.2)lsrc(L[0],L[1]+8.6,L[2]+2.4,95*night,'#ffe2a8',46)}
 for(const z of FIRES)if(!z.live){const x=PX-10+z.ox,y=PY+2+z.oy,h=gH(x,y);for(let i=0;i<3;i++)flame(x+Math.cos(i*2.1)*.55,h+.2,y+Math.sin(i*2.1)*.55,3-i*.25,i*.37,1.15);if(night>.2)lsrc(x,h+3.4,y,200*night,'#ff9a4a',70)}}
// efectos de una ciudad viva (Z)
let fxN=0;
function fxZone(rd,c){const t=U.uT.value,e=Z.e,night=U.uNight.value;
 const at=(x,y)=>[X3(x),standH(x,y),Z3(y)];
 if(has(c,0)&&e<6&&!(Z.fl&&floodD(PX-10,PY+2)>.7)){const[x,y,z]=at(PX-10,PY+2);for(let i=0;i<4;i++)flame(x+Math.cos(i*2.1)*.55,y+.2,z+Math.sin(i*2.1)*.55,3.1-i*.25,i*.37,1.15);lsrc(x,y+3.4,z,240+Math.sin(t*13)*22+Math.sin(t*7.3)*18,'#ff9a4a',70);if(rnd()<rd*3)smoke(x,y+4.5,z,{s:1.2,l:4,a:.22,c:'#9a9a9a',vx:Z.wind.x*1.4,vy:5});if(rnd()<rd*5)Z.parts.push({x:PX-10,y:PY+2,h:3,vx:(rnd()-.5)*5,vz:(rnd()-.5)*5,vy:-9,l:1.3,c:'#ffb050',s:.6,g:0,gl:1})}
 // incendio
 let fc=0;if(Z.fireN)for(let i=0;i<GW*GH;i++){const v=Z.fg[i];if(v<=0)continue;fc++;const x=(i%GW)*8,y=(i/GW|0)*8,n=Z.fireN>60?2:3;for(let k=0;k<n;k++){const h1=((i*13+k*7)%17)/17,h2=((i*7+k*11)%13)/13,fx=x+h1*8,fy=y+h2*8;flame(X3(fx),groundH(fx,fy)-.2,Z3(fy),(.5+v*3.6)*(k&&v<.3?0.01:1),h1+k,.6+v*.7)}if(fc%7===0)lsrc(X3(x+4),4,Z3(y+4),190*v,'#ff7a30',56);if(rnd()<rd*.8)smoke(X3(x+4),4,Z3(y+4),{s:2.6,gs:2.4,l:4.5,a:.5,c:'#3a3632',vx:Z.wind.x*5,vy:7})}
 for(const o of Z.trees)if(o.burn>0){const y=o._y||0;const q=o.burn,n=q<.12?1:q<.4?2:4;for(let k=0;k<n;k++)flame(X3(o.x)+Math.sin(k*2.2)*1.3,y+1.2+k*2.1*Math.min(1,q*2),Z3(o.y)+Math.cos(k*2.2)*1.3,1.1+q*2.6,k+o.s,.7+q*.6);if(rnd()<rd*(1+q*1.4))smoke(X3(o.x),y+4+q*7,Z3(o.y),{s:1.3+q*1.6,gs:1.6+q,l:4,a:.3+q*.25,c:q<.25?'#8d8a86':'#3a3632',vx:Z.wind.x*4,vy:7});if(q>.1)lsrc(X3(o.x),y+6,Z3(o.y),150*q,'#ff7a30',50)}
 for(const b of Z.bld){const y=b._y||0,x=X3(b.x),z=Z3(b.y-6),h=hgt(b);
  if(b.hu>0&&!(b.burn>0)&&rnd()<rd*Math.min(1.6,b.hu*.12))smoke(x+(rnd()-.5)*7,y+1.5,z+(rnd()-.5)*5,{s:1.4,gs:1.8,l:4.5,a:.32,c:'#7d7a76',vx:Z.wind.x*3,vy:5});
  // empieza con humo y una llama chica en una esquina; después sube por la pared y toma el techo
  if(b.burn>0){const bb=bldBox(b),wx=Math.min(8,bb.max.x*.82),wz=Math.min(8.5,bb.max.z*.9)+.5,q=b.burn,n=q<.1?1:q<.25?2:q<.5?5:q<.75?9:14,al=h*Math.max(.3,b.prog)*clamp((q-.12)*1.5,0,1),an=clamp(q*1.5,.18,1),sx=((b.x*7+b.y*3)|0)%2?1:-1;for(let k=0;k<n;k++){const a=k*2.4+b.x;const rt=k/Math.max(1,n-1)||0,ad=rt>.45?.62-rt*.25:1;flame(x+sx*wx*.6*(1-an)+Math.sin(a)*wx*an*ad+Math.sin(k*5.1)*1.2,y+.4+rt*al,z+wz*(1-an)+(Math.cos(a)>-.35?wz:Math.cos(a)*wz)*an*ad,1.5+q*4.4,k*.31+b.y,.6+q*.75)}if(q>.08)lsrc(x+sx*wx*.6*(1-an),y+2+al*.6,z+wz+1.5,340*q*q+30,'#ff7a30',30+q*55);if(rnd()<rd*(1.4+q*3.4))smoke(x+sx*wx*.6*(1-an),y+2+al,z+wz*(1-an),{s:1.2+q*2.6,gs:1.6+q*1.8,l:5,a:.3+q*.35,c:q<.2?'#8d8a86':q<.5?'#55504c':'#2a2623',vx:Z.wind.x*5,vy:7+q*2})}
  if(b.prog>=1&&!b.ruin){const cold=Z.season===3||Z.dark>.05||Z.biome==='tundra';if(b.ty==='home'&&(e<=6)&&cold&&rnd()<rd*.7){const ch=b.e===4?[4.1,17,-3]:b.e===5?[5,23,-3]:b.e===6?[3.6,23,-2.6]:[0,h+1,0];smoke(x+ch[0],y+ch[1],z+ch[2],{s:.9,gs:1.1,l:4.5,a:.3,c:'#b0aca6',vx:Z.wind.x*2,vy:3.4})}
   if(b.ty==='forge'){if(rnd()<rd*2)smoke(x-2.4,y+13,z-2.8,{s:1.1,l:4,a:.42,c:'#5e5a56',vx:Z.wind.x*2,vy:4});lsrc(x-2.4,y+2.4,z+1,90,'#ff7a30',30)}
   if(b.ty==='factory'&&b.e<8){for(const q of[[-8,-4],[-3,-4.6]])if(rnd()<rd*2.6)smoke(x+q[0],y+26.5,z+q[1],{s:2,gs:2.2,l:6,a:.5,c:'#4b4845',vx:Z.wind.x*3.4,vy:5})}
   if(b.ty==='temple'&&night>.3)lsrc(x,y+8,z+8,70*night,'#ffd890',46);
   if(b.ty==='pad'&&b.rk>19.4&&b.rk<30){const off=b.rk>20?Math.pow(b.rk-20,2.2)*1.6:0;for(let k=0;k<4;k++){flame(x+(rnd()-.5)*1.5,y+off-5,z+(rnd()-.5)*1.5,6,k,1);}lsrc(x,y+off,z,900,'#ffc070',160);for(let k=0;k<2;k++)if(off<200)smoke(x+(rnd()-.5)*4,y+Math.max(1,off-2),z+(rnd()-.5)*4,{s:3,gs:off<20?7:3,l:5,a:.7,c:'#d8d4ce',sp:off<20?22:3,vy:off<20?1.5:-1})}}}
 for(const b of Z.boats)if(e>=6&&e<8&&rnd()<rd*2)smoke(X3(b.x),10,Z3(b.y),{s:1,l:4,a:.4,c:'#5e5a56',vx:Z.wind.x*2});
}
// lo que solo pasa en la ciudad activa: haces, señales, meteoritos, tornados y selección
let boltN=0,paN=0;
function fxAct(rd){const t=U.uT.value;boltN=0;paN=0;
 beamM.visible=!!Z.beam||(FX&&FX.cid===Z.cid&&FX.g.k!=null&&FX.t<3);if(beamM.visible){const bx=Z.beam?Z.beam.x:PX,by=Z.beam?Z.beam.y:PY,k=Z.beam?Math.sin(clamp(Z.beam.t/1.4,0,1)*3.14):Math.sin(clamp(FX.t/3,0,1)*3.14);beamM.position.set(X3(bx),groundH(bx,by),Z3(by));beamM.material.uniforms.k.value=k*.8;lsrc(X3(bx),6,Z3(by),260*k,'#ffe9a0',60)}
 const F=FX&&FX.cid===Z.cid?FX:null;metM.visible=signM.visible=domeM.visible=false;
 if(F&&F.g.k!=null&&F.t<2){const y=lerp(80,groundH(PX,PY)+1,F.t/2);if(rnd()<.8)Z.parts.push({x:PX+(rnd()-.5)*2,y:PY+(rnd()-.5)*2,h:y,vx:0,vy:4,l:.8,c:'#fff3b0',s:1,g:0,gl:1})}
 if(F&&F.g.f==='met'&&F.t<1.5&&F.tx!=null){const k=F.t/1.5,x=lerp(F.tx+190,F.tx,k),y=lerp(F.ty-120,F.ty,k),h=lerp(210,groundH(F.tx,F.ty),k);metM.visible=true;metM.position.set(X3(x),h,Z3(y));metM.rotation.set(t*5,t*4,0);for(let i=0;i<7;i++)flame(X3(x)+i*3.2,h+i*2.6-3,Z3(y)-i*2,9-i*.8,i*.3,1);for(let i=0;i<2;i++)smoke(X3(x)+5,h+3,Z3(y)-3,{s:4,gs:3,l:3.5,a:.6,c:'#4a4440',vy:1});lsrc(X3(x),h,Z3(y),2600,'#ff8a40',260)}
 if(F&&F.g.f==='met'&&F.t>=1.5&&F.t<1.7)for(let i=0;i<5;i++)smoke(X3(F.tx)+(rnd()-.5)*10,2,Z3(F.ty)+(rnd()-.5)*10,{s:5,gs:7,l:5,a:.75,c:'#5a524a',sp:30,vy:9});
 if(F&&F.g.f==='sign'){signM.visible=true;const k=Math.sin(clamp(F.t/6,0,1)*3.14);signM.material.uniforms.k.value=k*.9;const f=_p.set(0,0,-1).applyQuaternion(camera.quaternion);signM.position.copy(camera.position).addScaledVector(f,cam.dist*1.05);signM.position.y+=cam.dist*.16;signM.quaternion.copy(camera.quaternion);const s=cam.dist/210;signM.scale.set(s,s,s)}
 if(F&&F.g.f==='shield'){domeM.visible=true;domeM.position.set(X3(PX),-6,Z3(PY));domeM.material.uniforms.k.value=Math.sin(clamp(F.t/2.5,0,1)*3.14)*.8}
 torM.visible=!!Z.tor;if(Z.tor){const T=Z.tor;torM.position.set(X3(T.x),Math.max(0,groundH(T.x,T.y))-1,Z3(T.y));torM.rotation.y=-t*3.2;torM.material.uniforms.k.value=Math.min(1,T.t,17-T.t);if(rnd()<rd*14)smoke(X3(T.x)+(rnd()-.5)*8,1.5,Z3(T.y)+(rnd()-.5)*8,{s:3,gs:3.5,l:2.2,a:.5,c:'#8a7a62',sp:16,vy:3})}
 // selección
 const sp=selP&&!selP.in&&Z.ppl.includes(selP)?selP:pairA&&!pairA.in?pairA:null;ringM.visible=!!sp||!!selB;if(sp||selB){const k=1+Math.sin(t*4)*.06,x=sp?sp.x:selB.x,y=sp?sp.y:selB.y-6,r=(sp?2.3:11)*k;ringM.position.set(X3(x),standH(x,y)+.16+(sp&&sp._r?sp._r.h*0:0),Z3(y));ringM.scale.set(r,1,r);ringM.material.uniforms.k.value=.75}}
function fxZone2(rd){const t=U.uT.value,night=U.uNight.value;let bn=boltN;for(const b of Z.bolts){const P=boltPath(b);if(b.t<.06)continue;const fl=b.t>.2||((t*30)|0)%2;if(!fl)continue;for(const[a,q,w]of P){if(bn>=160)break;_p.set(...a);const d=_s.set(q[0]-a[0],q[1]-a[1],q[2]-a[2]),l=d.length();_q.setFromUnitVectors(_v1.set(0,1,0),d.normalize());_m.compose(_p,_q,_v2.set(w,l*1.03,w));boltI.setMatrixAt(bn++,_m)}lsrc(X3(b.x),14,Z3(b.y),1600,'#c8d8ff',200)}boltN=bn;
 // partículas
 let n=paN;const amb=lerp(1,.45,night);for(const q of Z.parts){if(n>=430)break;const C=LC(q.c),bright=C[0]+C[1]+C[2]>1.5&&!q.cf,k=q.gl||bright?1.9:amb;paG.attributes.iP.setXYZW(n,X3(q.x),Math.max(0,groundH(q.x,q.y))+q.h,Z3(q.y),(q.cf?.75:q.s>1?1.2:.75)*(q.s<1?.6:1));paG.attributes.iC.setXYZW(n,C[0]*k,C[1]*k,C[2]*k,q.cf?2:Math.min(1,q.l*2));n++}
 if(Z.proj)for(const pr of Z.proj){if(n>=425)break;const f=Math.min(1,pr.t/pr.T),x=lerp(pr.x,pr.tx,f),y=lerp(pr.y+8,pr.ty+4,f),h=4.2+(pr.k==='b'?0:Math.sin(f*3.14)*4);for(let k=0;k<4;k++){const g=f-k*.03;if(g<0)break;paG.attributes.iP.setXYZW(n,X3(lerp(pr.x,pr.tx,g)),Math.max(0,groundH(x,y))+4.2+(pr.k==='b'?0:Math.sin(g*3.14)*4),Z3(lerp(pr.y+8,pr.ty+4,g)),.5);const cc=pr.k==='b'?[4,3,1]:k?[.3,.2,.1]:[.8,.8,.85];paG.attributes.iC.setXYZW(n,...cc,1);n++}}
 paN=n}
function fxEnd(rd){const t=U.uT.value,night=U.uNight.value;done(boltI,boltN);
 // luces: las más importantes cerca de la mira
 const cx=cam.x,cz=cam.y;LS.forEach(l=>l.w=l.i/(1+((l.x-cx)**2+(l.z-cz)**2)/2600));LS.sort((a,b)=>b.w-a.w);PL.forEach((l,i)=>{const s=LS[i],vis=lerp(.5,1.25,night);if(s){l.position.set(s.x,s.y,s.z);l.color.set(s.c);l.distance=s.r;l.intensity=s.i*vis}else l.intensity=0});
 flG.instanceCount=flN;flM.visible=flN>0;flG.attributes.iP.needsUpdate=flG.attributes.iS.needsUpdate=true;
 // humo
 let n=0;for(let i=SM.length-1;i>=0;i--){const s=SM[i];s.l-=rd;if(s.l<=0){SM.splice(i,1);continue}s.x+=s.vx*rd;s.y+=s.vy*rd;s.z+=s.vz*rd;s.vy*=1-rd*.25;s.vx*=1-rd*.3;s.vz*=1-rd*.5;s.s+=s.gs*rd}
 for(const s of SM){const k=s.l/s.L,a=s.a*Math.min(1,(1-k)*7)*Math.min(1,k*1.6);smG.attributes.iP.setXYZW(n,s.x,s.y,s.z,s.s*2);smG.attributes.iC.setXYZW(n,s.c[0],s.c[1],s.c[2],a);n++}smG.instanceCount=n;smM.visible=n>0;smG.attributes.iP.needsUpdate=smG.attributes.iC.needsUpdate=true;
 // luciérnagas y mariposas
 n=paN;if(cam.dist<260&&(Z.wx==='clear'&&Z.season<2&&!Z.warm||Z.biome==='selva')){const N3=night>.5?26:night<.1?12:0;for(let i=0;i<N3&&n<430;i++){const a=i*2.399,r=12+i*2.6,x=cam.x+Math.cos(a+t*.05)*r+Math.sin(t*.7+i)*5,y=cam.y+Math.sin(a+t*.05)*r+Math.cos(t*.6+i*2)*5,gh=gH(x,y);if(gh<.3)continue;const h=gh+2.2+Math.sin(t*1.3+i*3)*1.2;if(night>.5){const b=Math.max(0,Math.sin(t*2.2+i*1.7));if(b<.1)continue;paG.attributes.iP.setXYZW(n,x,h,y,.6);paG.attributes.iC.setXYZW(n,1.6*b,2.6*b,.5*b,1)}else{const cc=[[1,.8,.2],[1,1,1],[.95,.45,.6],[.5,.75,1]][i%4];paG.attributes.iP.setXYZW(n,x,h,y,.3+Math.sin(t*16+i)*.14);paG.attributes.iC.setXYZW(n,...cc,2)}n++}}
 paG.instanceCount=n;paM.visible=n>0;paG.attributes.iP.needsUpdate=paG.attributes.iC.needsUpdate=true;
 const X=Z.wxs;for(const[m,a]of[[rainM,X.rain],[snowM,X.snow]]){m.visible=a>.04;m.material.uniforms.uAm.value=a;const s=clamp(cam.dist*.55,45,120);m.material.uniforms.uB.value.set(s,s*.8,s);m.material.uniforms.uC.value.set(cx,s*.75,cz)}}
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3();
