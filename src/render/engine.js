// Motor de dibujo: renderizador, uniformes compartidos, materiales y posprocesado.
// tn: celdas por trozo de terreno · kap: a qué distancia se detalla · zl: ciudades vivas a la vez · gr: matas de pasto por lado
const QUAL={baja:{pr:1,lod:0,ms:0,sh:0,grass:0,post:0,trees:.5,tn:26,kap:1.15,zl:1,far:0},media:{pr:1.35,lod:80,ms:0,sh:1024,grass:44,post:1,trees:.8,tn:32,kap:1.4,zl:2,far:2},alta:{pr:1.8,lod:150,ms:4,sh:2048,grass:58,post:1,trees:1,tn:40,kap:1.6,zl:3,far:2},ultra:{pr:2.5,lod:240,ms:4,sh:3072,grass:84,post:1,trees:1,tn:40,kap:2.1,zl:4,far:2}};
let Q=null,qName='media';
const col3=h=>new THREE.Color(h);
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const canvas=$('c');
// Sin 3D no hay juego: mejor decirlo que dejar la pantalla vacía.
function sin3D(){const t=document.querySelector('#title p')||document.body.appendChild(document.createElement('p'));t.textContent='Este navegador no puede dibujar en 3D. Probá con Chrome o Safari al día, o activá la aceleración por hardware en los ajustes del navegador.'}
const renderer=(()=>{try{return new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false})}catch(e){sin3D();throw e}})();
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.localClippingEnabled=true;renderer.info.autoReset=true;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,1.5,6000);

// ruido repetible (4 canales)
const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4),r=rng(77);
 for(let ch=0;ch<4;ch++){const L=[];for(const per of [[8,.5],[16,.27],[32,.15],[64,.08]]){const g=new Float32Array(per[0]*per[0]).map(()=>r());L.push([per[0],per[1],g])}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(const[pn,a,g]of L){const fx=x/n*pn,fy=y/n*pn,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),x1=(ix+1)%pn,y1=(iy+1)%pn,A=g[iy*pn+ix],B=g[iy*pn+x1],C=g[y1*pn+ix],D=g[y1*pn+x1];v+=a*(A+(B-A)*sx+(C-A)*sy+(A-B-C+D)*sx*sy)}d[(y*n+x)*4+ch]=clamp((v-.5)*1.5+.5,0,1)*255}}
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();

// uniformes globales
const U={uT:{value:0},uNoise:{value:noiseTex},uSnow:{value:0},uWet:{value:0},uAut:{value:0},uLeaf:{value:1},uDry:{value:0},uNight:{value:0},uLuz:{value:1},uWind:{value:new THREE.Vector2(1,.2)},uWindP:{value:1},
 uSunD:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uSkyC:{value:new THREE.Color(.4,.6,.9)},uHorC:{value:new THREE.Color(.7,.8,.9)},
 uLay:{value:0},uHT:{value:null},uCol:{value:null},uSt:{value:null},uStC:{value:new THREE.Vector2()},uPl:{value:Array.from({length:6},()=>new THREE.Vector3(1e6,1e6,0))},uId:{value:null},uTint:{value:null},uTB:{value:0},uSelC:{value:-1},uEra:{value:0},uIce:{value:0},uRain:{value:0},uCloud:{value:.5},uGC:{value:new THREE.Vector3()},uFlash:{value:0},uFoc:{value:new THREE.Vector3()},uCut:{value:new THREE.Vector2(8,.84)},uUb:{value:null},uCT:{value:0},uOut:{value:.5},uBig:{value:1},uFA:{value:new THREE.Vector4(0,0,-99,300)},uFB:{value:new THREE.Vector4(1,0,0,10)},uFC:{value:0},uPT:{value:new THREE.Vector4(1,1,1,0)},uPS:{value:new THREE.Vector4(0,0,0,0)},uEst:{value:new THREE.Vector4(0,1,0,0)},uTr:{value:0}};
// nivel del agua de una inundación en cada punto del mundo
const FL_G=`uniform vec4 uFA,uFB;uniform float uFC;float flL(vec2 g){if(uFA.z<-50.)return -9.;vec2 q=g-uFA.xy;float d=length(q),s=dot(q,uFB.xy),b=(s-uFB.z+uFB.w*.9)/9.;return uFA.z-9.*smoothstep(uFA.w*.72,uFA.w,d)-9.*smoothstep(uFB.z-uFB.w,uFB.z+uFB.w,s)+uFC*exp(-b*b);}`;
// corrimiento de las nubes con el viento · frente de tormenta (rumbo, avance, fuerza)
U.uCo={value:new THREE.Vector4()};U.uFre={value:new THREE.Vector4(1,0,-1e5,0)};
const GLSL_COMMON=`
uniform float uT,uSnow,uWet,uAut,uLeaf,uDry,uNight,uWindP,uEra,uCloud,uLuz;uniform sampler2D uNoise;uniform vec2 uWind;uniform vec3 uSkyC,uHorC,uSunC,uSunD;uniform vec4 uPT,uPS,uCo,uFre;
`;
const cloudShade=`
float cloudAt(vec2 p){float a=texture2D(uNoise,p*.0011-uCo.xy).r,b=texture2D(uNoise,p*.0031-uCo.zw).g;return max(smoothstep(.62-.34*uCloud,.86-.2*uCloud,a*.7+b*.4),uFre.w*1.55*smoothstep(-70.,70.,uFre.z-dot(p,uFre.xy)));}
`;
// lo que queda entre la cámara y lo que mirás se vuelve transparente (tramado)
const CUTG=`
uniform vec3 uFoc;uniform vec2 uCut;
void cutNear(vec3 w){vec3 a=w-cameraPosition,b=uFoc-cameraPosition;float L=length(b),d=dot(a,b)/L;if(d>L*uCut.y)return;float r=length(a-b/L*d),k=smoothstep(uCut.x*.55,uCut.x,r);k=min(k,1.);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(k<n)discard;}
`;
// Material base: color por vértice, nieve en superficies altas, ventanas encendidas, viento y borde de luz
function mkMat(o={}){
 const m=new THREE.MeshLambertMaterial({vertexColors:o.vc!==false,side:o.side||THREE.FrontSide,transparent:!!o.tr,flatShading:!!o.flat});m.userData.cut=!!o.cut;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
attribute vec2 aFx;varying vec2 vFx;varying vec3 vWp;varying float vRnd;varying vec3 vOp;${o.leaf?'attribute vec4 aLf;varying float vLf;':''}`)
  .replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vFx=aFx;vRnd=0.;
#ifdef USE_INSTANCING
 vec3 ip=instanceMatrix[3].xyz;vRnd=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5);
#else
 vec3 ip=modelMatrix[3].xyz;
#endif
${o.leaf?`vLf=aLf.w;float dec=step(1.5,aLf.w);float lk=mix(1.,mix(.0,1.,uLeaf),dec);if(aLf.w>.5){transformed=aLf.xyz+(transformed-aLf.xyz)*lk;}
 float sw=sin(uT*1.7+ip.x*.09+ip.z*.07+vRnd*3.)*.5+sin(uT*3.9+ip.x*.2)*.22;float hy=max(0.,transformed.y);transformed.xz+=uWind*sw*uWindP*hy*hy*.0052;
 if(aLf.w>.5)transformed+=vec3(sin(uT*4.+position.y*3.+ip.x),cos(uT*3.3+position.x*2.),sin(uT*3.7+position.z*2.))*.045*uWindP;`:''}`)
  .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 wpp=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wpp=instanceMatrix*wpp;
#endif
 vWp=(modelMatrix*wpp).xyz;vOp=position;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
varying vec2 vFx;varying vec3 vWp;varying float vRnd;varying vec3 vOp;${o.leaf?'varying float vLf;':''}
${cloudShade}${o.cut?CUTG:''}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
${o.leaf?`if(vLf>.5){vec3 au=mix(vec3(.62,.2,.03),vec3(.75,.46,.05),fract(vRnd*7.));float g=dot(diffuseColor.rgb,vec3(.3,.6,.1));
 if(vLf>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,au*(g*3.4+.25),uAut*.92);diffuseColor.rgb*=.82+.36*vRnd;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.05,.6),uDry*.4);}`:''}
 ${o.cut?'cutNear(vWp);':''}
 ${o.tex?`{float g1=texture2D(uNoise,vec2(vOp.x+vOp.z*.8,vOp.y*1.3)*.045).r,g2=texture2D(uNoise,vec2(vOp.x-vOp.z,vOp.y)*.23).g;diffuseColor.rgb*=.8+.24*g1+.2*g2;diffuseColor.rgb*=.72+.28*smoothstep(-.2,2.4,vOp.y);}`:''}
 diffuseColor.rgb*=1.-.22*uWet;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 ${o.nosnow?'':`float sn=smoothstep(0.,.13,uSnow*1.5-.1-.55*(1.-smoothstep(0.,.25,uSnow))-(1.-wn.y)*.85-(texture2D(uNoise,(vWp.xz+vWp.y*.6)*.052).r-.5)*.75-(texture2D(uNoise,(vWp.xz-vWp.y*.5)*.3).g-.5)*.18)*smoothstep(.12,.38,wn.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.97),sn);`}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float em=max(vFx.x,0.);totalEmissiveRadiance+=diffuseColor.rgb*(em>1.5?(em-1.)*1.6:em*uNight*uLuz*2.6)*(em>.85&&em<1.05?(uEra<5.5?vec3(1.75,1.,.42):uEra<6.5?vec3(1.45,1.05,.62):uEra<7.5?vec3(1.16,1.04,.86):vec3(.92,1.1,1.3)):vec3(1.));`)
  .replace('#include <opaque_fragment>',`
 vec3 vd=normalize(cameraPosition-vWp);float fr=pow(clamp(1.-dot(wn,vd),0.,1.),3.);
 ${o.rim?`outgoingLight+=(uHorC*.5+uSunC*.12)*fr*${(+o.rim).toFixed(2)}*(1.-uNight*.6);`:''}
 if(vFx.y>.01){vec3 rd=reflect(-vd,wn);vec3 sk=mix(uHorC,uSkyC,clamp(rd.y*1.4,0.,1.))+uSunC*pow(max(dot(rd,uSunD),0.),90.)*3.;outgoingLight=mix(outgoingLight,sk,vFx.y*(.18+.7*fr));}
 ${ciMoj(o)}outgoingLight*=1.-.34*cloudAt(vWp.xz)*(1.-uNight);
#include <opaque_fragment>`);
  if(o.patch)o.patch(s)};
 m.customProgramCacheKey=()=>JSON.stringify([o.leaf,o.nosnow,o.rim,o.key,o.flat,o.cut,o.tex]);
 return m}

// ---- posprocesado propio: resplandor, enfoque, color y viñeta ----
const post=(()=>{
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
 let main,b=[],W0=0,H0=0;
 const down=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb;c*=.25;if(!(c.r+c.g+c.b<6e4))c=vec3(0.);c=min(c,vec3(12.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
 const blur=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()}});
 const fin=mk(`varying vec2 v;uniform sampler2D t,b1,b2,sf,dp;uniform float uDof,uF,uNear,uFar,uBloom,uSat,uVig,uT,uFlash,uExp,uCon,uGr;uniform vec3 uLift,uGain;uniform float uCal,uHz;
 vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 v2=v;if(uCal>.01){float z=texture2D(dp,v).r,d=uNear*uFar/(uFar-z*(uFar-uNear));v2+=vec2(sin(v.y*150.-uHz*7.)+sin(v.y*61.+v.x*23.-uHz*4.3),cos(v.x*47.+v.y*90.-uHz*5.))*.0011*uCal*smoothstep(.45,1.5,d/uF);}vec3 c=texture2D(t,v2).rgb;if(!(c.r+c.g+c.b<6e4))c=vec3(0.);
  if(uDof>0.){float z=texture2D(dp,v).r;float d=uNear*uFar/(uFar-z*(uFar-uNear));float co=clamp((abs(d-uF)/uF-.22)*1.7,0.,1.)*uDof*step(z,.999999);c=mix(c,texture2D(sf,v).rgb,co);}
  c+=(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.75)*uBloom;c*=uExp;c+=uFlash*vec3(.5,.55,.7);
  c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,.86);c=aces(c);float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,uSat);c=c*uGain+uLift*(1.-c);
  vec2 q=v-.5;c*=1.-uVig*dot(q,q)*1.5;c=pow(max(c,0.),vec3(1./2.2));c=(c-.46)*uCon+.46;
  c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*(.012+uGr*.14*(1.-l*.55));gl_FragColor=vec4(c,1.);}`,
  {t:{value:null},b1:{value:null},b2:{value:null},sf:{value:null},dp:{value:null},uDof:{value:0},uF:{value:100},uNear:{value:1.5},uFar:{value:1600},uBloom:{value:.6},uSat:{value:1.1},uVig:{value:.5},uT:{value:0},uFlash:{value:0},uExp:{value:1},uCon:{value:1},uGr:{value:0},uLift:{value:new THREE.Color(0,0,0)},uGain:{value:new THREE.Color(1,1,1)},uCal:U.uCal={value:0},uHz:U.uT});
 const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
 function size(w,h){if(w===W0&&h===H0&&main&&main.samples===Q.ms)return;W0=w;H0=h;if(main){main.depthTexture&&main.depthTexture.dispose();main.dispose();b.forEach(x=>x.dispose())}
  main=rt(w,h,{depthBuffer:true,samples:Q.ms,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
  b=[rt(w/2,h/2),rt(w/4,h/4),rt(w/4,h/4),rt(w/8,h/8),rt(w/8,h/8),rt(w/4,h/4),rt(w/4,h/4)]}
 const pass=(m,to)=>{q.material=m;renderer.setRenderTarget(to);renderer.render(sc,cam)};
 function render(sn,cm,o){
  const w=renderer.domElement.width,h=renderer.domElement.height;size(w,h);
  renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(main);renderer.clear();renderer.render(sn,cm);
  const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  down.uniforms.t.value=main.texture;down.uniforms.px.value.set(.5/w,.5/h);down.uniforms.th.value=0;pass(down,b[0]);
  down.uniforms.t.value=b[0].texture;down.uniforms.px.value.set(1/w,1/h);down.uniforms.th.value=0;pass(down,b[5]);
  const bl=(a,c,s)=>{blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(s/a.width,0);pass(blur,c);blur.uniforms.t.value=c.texture;blur.uniforms.d.value.set(0,s/a.height);pass(blur,a)};
  if(o.dof>0)bl(b[5],b[6],1);
  down.uniforms.t.value=b[0].texture;down.uniforms.th.value=o.th||.95;pass(down,b[1]);bl(b[1],b[2],1);
  down.uniforms.t.value=b[1].texture;down.uniforms.px.value.set(2/w,2/h);down.uniforms.th.value=0;pass(down,b[3]);bl(b[3],b[4],1);bl(b[3],b[4],2);
  const u=fin.uniforms;u.t.value=main.texture;u.b1.value=b[1].texture;u.b2.value=b[3].texture;u.sf.value=b[5].texture;u.dp.value=main.depthTexture;u.uDof.value=o.dof||0;u.uCon.value=o.con||1;u.uGr.value=o.gr||0;u.uF.value=o.focus||100;u.uNear.value=cm.near;u.uFar.value=cm.far;u.uBloom.value=o.bloom;u.uSat.value=o.sat;u.uVig.value=o.vig;u.uT.value=(performance.now()%1000)/7;u.uFlash.value=o.flash||0;u.uExp.value=o.exp||1;u.uLift.value.set(...o.lift||[0,0,0]);u.uGain.value.set(...o.gain||[1,1,1]);
  pass(fin,null);renderer.shadowMap.autoUpdate=sa}
 return{render,drop(){W0=0},get main(){return main}}})();
function draw3(sn,cm,o){if(Q.post)post.render(sn,cm,o);else{renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05*(o.exp||1);renderer.setRenderTarget(null);renderer.render(sn,cm)}}

// ---- calidad y tamaño ----
let dynScale=1,fpsAvg=60,fpsT=0,fpsN=0,slowN=0;
function pickAuto(){const m=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;return m>=8&&c>=8?'alta':m<=2?'baja':'media'}
function setQuality(){qName=CFG.gfx==='auto'?(CFG.autoq||pickAuto()):CFG.gfx;if(!QUAL[qName])qName='media';Q={...QUAL[qName]};if(!CFG.shadows)Q.sh=0;if(!CFG.grass)Q.grass=0;
 renderer.shadowMap.enabled=Q.sh>0;dynScale=1;post.drop();resize();if(typeof applyQuality==='function')applyQuality()}
function resize(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,Q.pr)*dynScale;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(typeof gCam!=='undefined'){gCam.aspect=w/h;gCam.updateProjectionMatrix()}}
function fpsWatch(dt){fpsT+=dt;fpsN++;if(fpsT<2)return;const f=fpsN/fpsT;fpsAvg=f;fpsT=fpsN=0;if(document.hidden)return;
 if(CFG.gfx==='auto'){if(f<27){slowN++;if(dynScale>.72){dynScale-=.14;resize()}else if(slowN>2&&qName!=='baja'){slowN=0;CFG.autoq=qName==='ultra'?'alta':qName==='alta'?'media':'baja';saveCfg();setQuality()}}else if(f>55&&dynScale<1){dynScale=Math.min(1,dynScale+.07);resize();slowN=0}}
 else if(f<22&&dynScale>.6){dynScale-=.1;resize()}}
