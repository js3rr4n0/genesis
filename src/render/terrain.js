// Terreno 3D de la ciudad: alturas, colores, agua, hielo y pasto.
const X3=x=>x-SW/2,Z3=y=>y-SH/2; // juego -> escena
const TR={H:new Float32Array(EXT.nx*EXT.ny),ty:new Uint8Array(EXT.nx*EXT.ny),key:'',ver:0};
function boxBlur(a,nx,ny,r,tmp){const n=2*r+1;for(let y=0;y<ny;y++){let s=0,o=y*nx;for(let x=-r;x<=r;x++)s+=a[o+clamp(x,0,nx-1)];for(let x=0;x<nx;x++){tmp[o+x]=s/n;s+=a[o+Math.min(nx-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
 for(let x=0;x<nx;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[clamp(y,0,ny-1)*nx+x];for(let y=0;y<ny;y++){a[y*nx+x]=s/n;s+=tmp[Math.min(ny-1,y+r+1)*nx+x]-tmp[Math.max(0,y-r)*nx+x]}}}
const HB=[.8,.8,1.2,2.6,3,2.2,8,19,2.8,3.4],AMP=[.2,.2,.5,1.5,1.6,1.7,3.4,8,1.3,1];
const TCOL3={0:'#b9a77c',1:'#cdbb8b',2:'#dfc793',3:'#748f45',4:'#50733a',5:'#dbb271',6:'#83913f',7:'#837b70',8:'#93a286',9:'#e9f0f4'};
const VEG=[0,0,.06,1,1,.05,.72,.05,.34,0];
function groundH(x,y){const fx=clamp((x-EXT.x0)/2-.5,0,EXT.nx-1.01),fy=clamp((y-EXT.y0)/2-.5,0,EXT.ny-1.01),ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,i=iy*EXT.nx+ix,H=TR.H;const a=H[i]+(H[i+1]-H[i])*tx,b=H[i+EXT.nx]+(H[i+EXT.nx+1]-H[i+EXT.nx])*tx;return a+(b-a)*ty}
// altura donde se pisa: suelo, puente, hielo o superficie del agua
function standH(x,y){const h=groundH(x,y);if(Z.e>=2&&y>=RY&&y<=RY+11)return Math.max(h+.08,1.55);if(h<0&&(Z.iceAmt||0)>=.6)return .06;return h}

const ground={mesh:null,geo:null};
function buildTerrain(w,city){
 const{nx,ny,x0,y0}=EXT,ty=TR.ty,n=nx*ny,r=rng((city.i*31+w.seed)|0),jn1=noise(r,14,nx,ny),jn2=noise(r,14,nx,ny),hn=noise(r,17,nx,ny),hn2=noise(r,6,nx,ny),rn=noise(r,9,nx,ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*2+1,y=y0+j*2+1;let t;
  if(x>=0&&y>=0&&x<SW&&y<SH)t=Z.TP[(y|0)*SW+(x|0)];else t=worldType(w,city,x/8,y/8,(jn1(i,j)-.5)*1.7,(jn2(i,j)-.5)*1.7);ty[j*nx+i]=t}
 const tmp=new Float32Array(n),wm=new Float32Array(n),lb=new Float32Array(n),am=new Float32Array(n),deep=new Float32Array(n),H=TR.H;
 for(let i=0;i<n;i++){const t=ty[i];wm[i]=t<2?1:0;lb[i]=HB[t];am[i]=AMP[t]}
 deep.set(wm);boxBlur(wm,nx,ny,1,tmp);boxBlur(wm,nx,ny,1,tmp);boxBlur(lb,nx,ny,5,tmp);boxBlur(lb,nx,ny,4,tmp);boxBlur(am,nx,ny,5,tmp);boxBlur(deep,nx,ny,7,tmp);boxBlur(deep,nx,ny,6,tmp);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,s=(.5-wm[k])*2,x=x0+i*2+1,y=y0+j*2+1;let h;
  if(s>0){const a=am[k];let nz=(hn(i,j)-.5)*a*1.5+(hn2(i,j)-.5)*a*.45;if(a>3)nz+=Math.abs(rn(i,j)-.5)*a*.9;
   const pd=Math.hypot((x-PX)/25,(y-PY-2)/18),pf=1-sst(1,1.9,pd),rf=1-sst(5.5,12,Math.abs(y-RY-5.5));let L=lb[k]+nz;const flat=Math.max(pf,rf*(x>-190&&x<570?1:0));L=lerp(L,2.4,flat);
   h=s*.55+sst(0,1,s)*L}
  else h=s*1.5-sst(0,1,-s)*(1.2+deep[k]*7);
  H[k]=h}
 for(const e of Z.edits)if(e.k==='crater')for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const d=Math.hypot(x0+i*2+1-e.x,y0+j*2+1-e.y)/e.r;if(d<1.5){const k=j*nx+i,bowl=d<1?-(1-d*d)*3.4:0,rim=Math.exp(-((d-1.05)**2)*22)*1.1;H[k]+=(bowl+rim)}}
 // terrazas para construir
 for(const s of Z.slots){const c0=groundH(s.x,s.y-6);if(c0<.3)continue;const hh=Math.max(1.2,c0);
  for(let j=Math.floor((s.y-22-y0)/2);j<=(s.y+8-y0)/2;j++)for(let i=Math.floor((s.x-17-x0)/2);i<=(s.x+17-x0)/2;i++){const x=x0+i*2+1,y=y0+j*2+1,dx=Math.max(0,Math.abs(x-s.x)-10),dy=Math.max(0,y-(s.y+2),(s.y-15)-y),f=1-sst(0,6.5,Math.hypot(dx,dy));const k=j*nx+i;if(H[k]>.15)H[k]=lerp(H[k],hh,f)}}
 // texturas de altura y color
 if(!TR.htex){TR.hd=new Uint16Array(n*4);TR.htex=new THREE.DataTexture(TR.hd,nx,ny,THREE.RGBAFormat,THREE.HalfFloatType);TR.htex.magFilter=TR.htex.minFilter=THREE.LinearFilter;
  TR.cd=new Uint8Array(n*4);TR.ctex=new THREE.DataTexture(TR.cd,nx,ny,THREE.RGBAFormat);TR.ctex.colorSpace=THREE.SRGBColorSpace;TR.ctex.magFilter=THREE.LinearFilter;TR.ctex.minFilter=THREE.LinearFilter;U.uHT.value=TR.htex;U.uCol.value=TR.ctex}
 const bt={selva:{3:'#5f8a3a',4:'#3f6b30'},tundra:{3:'#7d9468',4:'#5f8052'},desierto:{3:'#a3a552'},bosque:{3:'#6a8b41',4:'#4b6f36'},colinas:{3:'#7f9148'}}[Z.biome]||{};
 const cr=[new Float32Array(n),new Float32Array(n),new Float32Array(n),new Float32Array(n)],P={};for(let t=0;t<10;t++){const h=(bt[t]||TCOL3[t]);P[t]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
 for(let i=0;i<n;i++){const c=P[ty[i]];cr[0][i]=c[0];cr[1][i]=c[1];cr[2][i]=c[2];cr[3][i]=VEG[ty[i]]*255}
 cr.forEach(a=>{boxBlur(a,nx,ny,1,tmp);boxBlur(a,nx,ny,1,tmp)});
 const hf=THREE.DataUtils.toHalfFloat;
 for(let i=0;i<n;i++){let v=cr[3][i];if(H[i]<.8)v*=sst(.25,.8,H[i]);TR.hd[i*4]=hf(H[i]);TR.hd[i*4+1]=hf(v/255);TR.hd[i*4+2]=0;TR.hd[i*4+3]=hf(1);TR.cd[i*4]=cr[0][i];TR.cd[i*4+1]=cr[1][i];TR.cd[i*4+2]=cr[2][i];TR.cd[i*4+3]=v}
 for(const e of Z.edits)if(e.k==='crater')for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const d=Math.hypot(x0+i*2+1-e.x,y0+j*2+1-e.y)/e.r;if(d<1.6){const k=(j*nx+i)*4,f=1-sst(.7,1.6,d);for(let c=0;c<3;c++)TR.cd[k+c]=lerp(TR.cd[k+c],[62,52,46][c],f*.85);TR.cd[k+3]*=1-f;TR.hd[k+1]=hf(TR.cd[k+3]/255)}}
 TR.htex.needsUpdate=TR.ctex.needsUpdate=true;
 // malla con más detalle en el centro
 if(!ground.geo){const xs=[],ys=[];for(let x=EXT.x0;x<0;x+=12)xs.push(x);for(let x=0;x<=SW;x+=3)xs.push(x);for(let x=SW+12;x<=EXT.x0+EXT.w;x+=12)xs.push(x);
  for(let y=EXT.y0;y<0;y+=12)ys.push(y);for(let y=0;y<SH;y+=3)ys.push(y);ys.push(SH);for(let y=SH+12;y<=EXT.y0+EXT.h;y+=12)ys.push(y);ground.xs=xs;ground.ys=ys;
  const g=ground.geo=new THREE.BufferGeometry(),pos=new Float32Array(xs.length*ys.length*3),ix=[];for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+1,c=a+xs.length,d=c+1;ix.push(a,c,b,b,c,d)}
  g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length),3));
  ground.mesh=new THREE.Mesh(g,groundMat());ground.mesh.receiveShadow=true;ground.mesh.frustumCulled=false;scene.add(ground.mesh)}
 const{xs,ys}=ground,p=ground.geo.attributes.position.array,no=ground.geo.attributes.normal.array;let k=0;
 for(const y of ys)for(const x of xs){p[k]=X3(x);p[k+1]=groundH(x,y);p[k+2]=Z3(y);const e=1.6,dx=groundH(x+e,y)-groundH(x-e,y),dy=groundH(x,y+e)-groundH(x,y-e),l=1/Math.hypot(dx,2*e,dy);no[k]=-dx*l;no[k+1]=2*e*l;no[k+2]=-dy*l;k+=3}
 ground.geo.attributes.position.needsUpdate=ground.geo.attributes.normal.needsUpdate=true;
 TR.key=Z.key;TR.ver=Z.ver;buildRoad()}

function groundMat(){
 const m=new THREE.MeshLambertMaterial();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vWn=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
varying vec3 vWp;varying vec3 vWn;uniform sampler2D uCol,uSt,uTr;uniform float uIce;vec3 gEm;float gN;
${cloudShade}`)
  .replace('#include <color_fragment>',`
 vec2 g=vWp.xz;vec2 gp=g+vec2(${SW/2}.,${SH/2}.);vec2 cu=(gp-vec2(${EXT.x0}.,${EXT.y0}.))/vec2(${EXT.w}.,${EXT.h}.);
 vec4 cs=texture2D(uCol,cu);vec4 n1=texture2D(uNoise,g*.0105),n2=texture2D(uNoise,g*.047),n3=texture2D(uNoise,g*.21);
 vec3 c=cs.rgb;float veg=cs.a;gN=n3.r;
 float pat=n1.r*.5+n2.g*.35+n3.b*.3;c*=.66+pat*.62;
 vec3 dry=vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.45,1.08,.42);c=mix(c,c*vec3(.78,1.02,.68),veg*smoothstep(.45,.75,n2.r)*.6);
 c=mix(c,dry,veg*(uAut*.55+uDry*.35)*smoothstep(.2,.7,n1.g+.15));
 vec3 wn0=normalize(vWn);float st=smoothstep(.72,.9,wn0.y);
 vec3 rock=mix(vec3(.21,.19,.17),vec3(.36,.33,.3),n2.b*.6+n3.g*.5);c=mix(rock,c,mix(st,1.,step(vWp.y,1.)));veg*=st;
 float inn=step(0.,gp.x)*step(0.,gp.y)*step(gp.x,${SW}.)*step(gp.y,${SH}.);
 vec4 tr=texture2D(uTr,gp/vec2(${SW}.,${SH}.));float wear=tr.r*inn;
 vec3 dirt=mix(vec3(.3,.2,.11),vec3(.42,.3,.17),n3.r);c=mix(c,dirt,smoothstep(.12,.6,wear+(n3.g-.5)*.25)*.85);
 // plaza y alrededores
 vec2 pq=(gp-vec2(${PX}.,${PY+2}.))/vec2(24.,17.);float pd=length(pq)+(n2.r-.5)*.25*step(uEra,3.5);float pz=1.-smoothstep(.93,1.03,pd);
 vec3 pl=mix(vec3(.36,.255,.15),vec3(.47,.35,.21),n3.g);
 if(uEra>3.5){vec2 tq=gp*(uEra>6.5?.42:.62);if(uEra<6.5)tq.x+=.5*mod(floor(tq.y),2.);vec2 f=abs(fract(tq)-.5);float jn=smoothstep(.41,.48,max(f.x,f.y));float id=fract(sin(dot(floor(tq),vec2(12.9,78.2)))*437.5);
  vec3 stn=uEra>6.5?mix(vec3(.5,.49,.47),vec3(.6,.59,.57),id):mix(vec3(.3,.28,.25),vec3(.44,.41,.37),id);pl=mix(stn*(.85+n3.r*.3),vec3(.17,.15,.12),jn*.8);}
 c=mix(c,pl,pz);veg*=1.-pz;
 vec4 stt=texture2D(uSt,gp/vec2(${SW}.,${SH}.))*inn;float bu=smoothstep(.1,.75,stt.r+(n2.g-.5)*.5);c=mix(c,vec3(.035,.03,.028)*(1.+n3.r),bu*.92);
 float ember=smoothstep(.35,.9,stt.g)*smoothstep(.55,.8,n3.r+.15*sin(uT*3.+g.x));gEm=vec3(2.6,.55,.08)*ember;
 // orilla mojada y fondo
 float hh=vWp.y+(n3.r-.5)*.25;c*=mix(.62,1.,smoothstep(.05,.75,hh));
 if(vWp.y<0.){float ca=pow(1.-abs(texture2D(uNoise,g*.035+uT*.012).r-texture2D(uNoise,g*.041-uT*.015).g),9.);c=c*mix(vec3(1.),vec3(.28,.52,.55),clamp(-vWp.y*.42,0.,1.))+ca*.16*exp(vWp.y*.7)*(1.-uNight);}
 c*=1.-.3*uWet;
 diffuseColor.rgb=c;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 e=vec2(.0039,0.);vec2 q=g*.16;float a=texture2D(uNoise,q).g;vec3 bn=vec3(a-texture2D(uNoise,q+e).g,0.,a-texture2D(uNoise,q+e.yx).g)*3.2;normal=normalize(normal+(viewMatrix*vec4(bn,0.)).xyz);}
 float sn=smoothstep(1.02-uSnow,1.3-uSnow,n1.r*.5+n2.r*.45+.28)*step(.02,vWp.y)*smoothstep(.55,.85,wn0.y);sn*=1.-.75*smoothstep(.2,.7,wear)-.0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.95)*(.92+n3.r*.12),clamp(sn,0.,1.)*(1.-bu));`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;')
  .replace('#include <opaque_fragment>',`outgoingLight*=1.-.34*cloudAt(g)*(1.-uNight);
 if(uWet>.05){vec3 vd=normalize(cameraPosition-vWp);float pu=smoothstep(.52,.62,n1.b*.6+n2.a*.45)*uWet*step(.3,vWp.y)*(1.-.7*veg);float fr=pow(1.-max(vd.y,0.),2.);outgoingLight=mix(outgoingLight,mix(uHorC,uSkyC,.4)*.9,pu*(.25+.6*fr));}
#include <opaque_fragment>`)};
 return m}

// ---- agua ----
const water=(()=>{
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,fogC:{value:new THREE.Color()},fogN:{value:200},fogF:{value:700}},
 vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 w;uniform sampler2D uHT;uniform float uIce,uRain;uniform vec3 fogC;uniform float fogN,fogF;
${GLSL_COMMON}
${cloudShade}
 float wv(vec2 p){return texture2D(uNoise,p*.021+uT*vec2(.011,.006)).r*.5+texture2D(uNoise,p*.052-uT*vec2(.013,.017)).g*.32+texture2D(uNoise,p*.13+uT*vec2(-.02,.03)).b*.18;}
 void main(){vec2 g=w.xz,gp=g+vec2(${SW/2}.,${SH/2}.);vec2 u=(gp-vec2(${EXT.x0}.,${EXT.y0}.))/vec2(${EXT.w}.,${EXT.h}.);
  float h=texture2D(uHT,u).r;float d=-h;if(d<-.35)discard;
  float a=wv(g),e=.7;vec3 n=normalize(vec3((a-wv(g+vec2(e,0.)))*2.6,1.,(a-wv(g+vec2(0.,e)))*2.6));
  if(uRain>.05){vec2 c=g*.7;vec2 id=floor(c);float rn=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);float tt=fract(uT*1.3+rn);float rr=length(fract(c)-.5);n.x+=sin((rr-tt*.5)*40.)*smoothstep(.5,.0,abs(rr-tt*.5)*8.)*.25*uRain*(1.-tt);n=normalize(n);}
  vec3 v=normalize(cameraPosition-w);float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.5);
  vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sk=mix(uHorC,uSkyC,clamp(r.y*1.5,0.,1.));
  vec3 lt=(uSunC*max(uSunD.y,.0)*.28+uSkyC*.35+.02);
  vec3 dc=mix(vec3(.12,.52,.5),vec3(.01,.1,.2),smoothstep(.2,5.,d));
  vec3 c=dc*lt*1.25;float al=smoothstep(-.02,.5,d)*.5+smoothstep(.3,4.,d)*.42;
  c=mix(c,sk,fr);al=max(al,fr*smoothstep(-.05,.3,d));
  float sp=pow(max(dot(r,uSunD),0.),220.);c+=uSunC*sp*2.4;
  float band=sin((d*5.5-uT*1.05)+texture2D(uNoise,g*.05).r*6.);float fo=smoothstep(.55,1.,band)*smoothstep(1.15,.0,d)*smoothstep(.35,.65,texture2D(uNoise,g*.17+uT*.01).g)+smoothstep(.16,.0,d)*.55*smoothstep(-.3,.02,d);
  c=mix(c,vec3(.95)*(uSunC*.22+uSkyC*.45+.05),clamp(fo,0.,1.)*.8);al=max(al,clamp(fo,0.,1.)*.75);
  if(uIce>.01){float k=texture2D(uNoise,g*.019).r*.6+texture2D(uNoise,g*.09).g*.4;float ic=smoothstep(1.05-uIce*1.05,1.18-uIce*1.05,k+.12-smoothstep(0.,6.,d)*.12);
   float cr=1.-smoothstep(.0,.022,abs(texture2D(uNoise,g*.031).b-.5))*1.;float cr2=1.-smoothstep(.0,.03,abs(texture2D(uNoise,g*.075).a-.5));
   vec3 icc=mix(vec3(.55,.74,.84),vec3(.86,.93,.97),texture2D(uNoise,g*.06).r*.8+uSnow*.5)-vec3(.22,.12,.06)*max(cr,cr2*.6);icc*=(uSunC*max(uSunD.y,.0)*.3+uSkyC*.5+.03);
   float fi=.04+.5*pow(1.-max(v.y,0.),3.);icc=mix(icc,sk,fi);c=mix(c,icc,ic);al=mix(al,smoothstep(-.2,.05,d)*.97,ic);}
  c*=1.-.25*cloudAt(g)*(1.-uNight);
  float fd=length(cameraPosition-w);c=mix(c,fogC,smoothstep(fogN,fogF,fd));
  gl_FragColor=vec4(c,clamp(al,0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const g=new THREE.PlaneGeometry(EXT.w,EXT.h);g.rotateX(-Math.PI/2);g.translate(EXT.x0+EXT.w/2-SW/2,0,EXT.y0+EXT.h/2-SH/2);
 const me=new THREE.Mesh(g,m);me.renderOrder=2;me.frustumCulled=false;scene.add(me);
 // horizonte lejano
 const far=new THREE.Mesh(new THREE.RingGeometry(300,1500,48),new THREE.MeshBasicMaterial({color:'#335',fog:true}));far.rotation.x=-Math.PI/2;far.position.y=-1.5;scene.add(far);
 return{m,me,far}})();

// ---- camino y puentes ----
const road={};
function buildRoad(){const e=Z.e;if(road.mesh){scene.remove(road.mesh);road.mesh.geometry.dispose();road.mesh=null}road.e=e;if(e<2)return;
 const K=new Kit(),y0=RY,y1=RY+11,asp=e>=6,ce=e>=4&&e<6,neo=e>=8;
 const cA=neo?'#3a4250':asp?'#3c3e44':ce?'#8d8475':'#8e6c42',cB=neo?'#454e5e':asp?'#424449':ce?'#7e7567':'#7f5f38';
 for(let x=EXT.x0;x<EXT.x0+EXT.w;x+=4){const h0=Math.max(groundH(x,y0+5.5)+.1,1.55),h1=Math.max(groundH(x+4,y0+5.5)+.1,1.55),br=groundH(x+2,y0+5.5)<.3;
  const X0=X3(x),X1=X3(x+4),za=Z3(y0),zb=Z3(y1),c=((x/4)|0)%2?cA:cB;
  K.quad([X0,h0,zb],[X1,h1,zb],[X1,h1,za],[X0,h0,za],br&&e<6?(((x/4)|0)%2?'#8a6640':'#7a5834'):c);
  if(asp){if(((x/4)|0)%3===0)K.quad([X0,h0+.03,Z3(y0+5.7)],[X1,h1+.03,Z3(y0+5.7)],[X1,h1+.03,Z3(y0+5.3)],[X0,h0+.03,Z3(y0+5.3)],neo?'#7fe8ff':'#e8d36a',neo?2:0);
   for(const zz of[y0-.1,y1-.8])K.box(X3(x+2),h0-1.2,Z3(zz+.45),4,1.38,.9,'#a7a59f')}
  if(br){for(const zz of[y0+.3,y1-.3]){K.box(X3(x+2),h0+1.15,Z3(zz),4.05,.28,.28,e>=6?'#c9ccd0':'#6b4a2a');if(((x/4)|0)%2)K.box(X3(x+2),h0-6,Z3(zz),.55,7.3,.55,e>=6?'#9a9da2':e>=4?'#8a8378':'#5a3d22')}}
  else if(ce&&((x/4)|0)%2)for(const zz of[y0,y1])K.box(X3(x+2),h0-.8,Z3(zz),3.8,1,.6,'#9a9286')}
 road.mesh=new THREE.Mesh(K.geo(),matB);road.mesh.receiveShadow=true;road.mesh.castShadow=false;road.mesh.frustumCulled=false;scene.add(road.mesh)}

// ---- texturas de estado: quemado, fuego y senderos ----
const stT=new THREE.DataTexture(new Uint8Array(GW*GH*4),GW,GH,THREE.RGBAFormat);stT.magFilter=stT.minFilter=THREE.LinearFilter;U.uSt.value=stT;
const TW=96,TH=64,trT=new THREE.DataTexture(new Uint8Array(TW*TH*4),TW,TH,THREE.RGBAFormat);trT.magFilter=trT.minFilter=THREE.LinearFilter;U.uTr.value=trT;
let stTimer=0,trTimer=9,wear=new Float32Array(TW*TH),wearKey='';
function stateTex(rd){
 if(wearKey!==Z.key){wearKey=Z.key;wear.fill(0);for(const b of Z.bld)if(!FLAT[b.ty]){const n=40;for(let k=0;k<n;k++){const x=lerp(b.x,PX,k/n),y=lerp(b.y+3,PY+4,k/n)+Math.sin(k*.4+b.x)*2.5,i=(y/4|0)*TW+(x/4|0);if(i>=0&&i<wear.length)wear[i]=Math.min(130,wear[i]+60)}}trTimer=9}
 for(const a of Z.ppl){if(a.in||a.st!=='walk'||a.fly||a.held)continue;const i=(a.y/4|0)*TW+(a.x/4|0);if(i>=0&&i<wear.length)wear[i]=Math.min(255,wear[i]+rd*42)}
 trTimer+=rd;if(trTimer>2.5){trTimer=0;const d=trT.image.data;for(let i=0;i<wear.length;i++){wear[i]*=.988;d[i*4]=wear[i]}trT.needsUpdate=true}
 stTimer+=rd;if(stTimer>.12&&Z.fg){stTimer=0;const d=stT.image.data;for(let i=0;i<GW*GH;i++){d[i*4]=Math.min(255,Math.max(Z.burnt[i],Z.fg[i]*.8)*255);d[i*4+1]=Z.fg[i]*255}stT.needsUpdate=true}}

// ---- pasto que sigue a la cámara ----
const grass={mesh:null};
function buildGrass(){for(const k of['mesh','flor'])if(grass[k]){scene.remove(grass[k]);grass[k].geometry.dispose();grass[k]=null}if(!Q.grass)return;
 const n=Q.grass,g=new THREE.InstancedBufferGeometry(),P=[],UVy=[],r=rng(3);
 const hi=Q.grass>8000,bn=5;for(let b=0;b<bn;b++){const a=b*2.4+r()*.9,q=.12+r()*.42,cx=Math.cos(a)*q,cz=Math.sin(a)*q,w=.085+r()*.05,wx=Math.cos(a+1.4)*w,wz=Math.sin(a+1.4)*w,h=.5+r()*.5,lx=Math.cos(a)*(q*.9+.1),lz=Math.sin(a)*(q*.9+.1);
  if(!hi){P.push(cx-wx*1.2,0,cz-wz*1.2,cx+wx*1.2,0,cz+wz*1.2,cx+lx,h,cz+lz);UVy.push(0,0,1);continue}
  P.push(cx-wx,0,cz-wz,cx+wx,0,cz+wz,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6, cx-wx,0,cz-wz,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6,cx+lx*.35-wx*.6,h*.6,cz+lz*.35-wz*.6, cx+lx*.35-wx*.6,h*.6,cz+lz*.35-wz*.6,cx+lx*.35+wx*.6,h*.6,cz+lz*.35+wz*.6,cx+lx,h,cz+lz);UVy.push(0,0,.6,0,.6,.6,.6,.6,1)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('tyA',new THREE.Float32BufferAttribute(UVy,1));
 const o=new Float32Array(n*4);for(let i=0;i<n;i++){o[i*4]=r();o[i*4+1]=r();o[i*4+2]=r();o[i*4+3]=r()}g.setAttribute('of',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=n;
 const m=grass.mat||(grass.mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...water.m.uniforms},
  vertexShader:`attribute float tyA;attribute vec4 of;uniform sampler2D uHT,uCol,uSt,uTr;uniform vec2 uGC;uniform float uGR,uFlash;varying vec3 vC;varying float vF;varying vec3 vW;
${GLSL_COMMON}
${cloudShade}
  void main(){vec2 L=vec2(uGR*2.);vec2 p=mod(of.xy*L-uGC+uGR,L)-uGR+uGC;vec2 gp=p+vec2(${SW/2}.,${SH/2}.);vec2 u=(gp-vec2(${EXT.x0}.,${EXT.y0}.))/vec2(${EXT.w}.,${EXT.h}.);
   vec4 h=texture2D(uHT,u);float veg=h.g;float edge=1.-smoothstep(.72,1.,length(p-uGC)/uGR);vec4 n1=texture2D(uNoise,p*.0105),n2=texture2D(uNoise,p*.047);
   float inn=step(0.,gp.x)*step(0.,gp.y)*step(gp.x,${SW}.)*step(gp.y,${SH}.);vec4 st=texture2D(uSt,gp/vec2(${SW}.,${SH}.))*inn;float we=texture2D(uTr,gp/vec2(${SW}.,${SH}.)).r*inn;
   float pz=length((gp-vec2(${PX}.,${PY+2}.))/vec2(25.,18.));float rd=step(${RY-1}.,gp.y)*step(gp.y,${RY+12}.)*step(1.5,uEra);
   float s=step(of.z*.85+.1,veg)*edge*step(1.03,pz)*(1.-rd)*(1.-smoothstep(.15,.5,st.r+st.g))*(1.-smoothstep(.1,.35,we))*(1.-smoothstep(.35,.75,uSnow)*.8);
   s*=(.65+.8*n2.r)*(.8+.5*of.w);float a=of.w*6.28;vec3 q=position;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;float ty0=tyA;float fh=step(1.5,ty0),fl=step(.94,of.z)*(1.-uAut)*(1.-smoothstep(.1,.4,uSnow));q*=s*mix(1.32,1.5*fl,fh);float ty=min(ty0,1.);
   float sw=sin(uT*2.1+p.x*.13+p.y*.09)*.5+sin(uT*4.3+p.x*.31)*.25+.25;float gust=texture2D(uNoise,p*.006-uWind*uT*.03).r;q.xz+=uWind*(sw*.5+gust*1.3)*uWindP*.5*ty*s;
   vec3 w=vec3(p.x+q.x,h.r+q.y-.05,p.y+q.z);if(s<.05)w.y=-50.;vW=w;
   vec3 c=texture2D(uCol,u).rgb;float pat=n1.r*.5+n2.g*.35+.15;c*=.66+pat*.62;vec3 dry=vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.45,1.08,.42);c=mix(c,dry,uAut*.6+uDry*.4*of.z);
   c*=mix(.5,1.36,ty)*(.85+of.z*.3);vec3 fc=of.w<.3?vec3(.95,.8,.2):of.w<.55?vec3(.9,.35,.5):of.w<.8?vec3(.95,.95,.95):vec3(.55,.4,.9);c=mix(c,fc,fh);if(ty0>2.5)c=vec3(.95,.72,.12);
   c=mix(c,vec3(.8,.86,.95),smoothstep(.1,.5,uSnow)*ty*.7);
   vec3 L2=uSunC*max(uSunD.y*.75+.25,0.)*(1.-.34*cloudAt(p)*(1.-uNight))*.318*.92+uSkyC*.42+uHorC*.1;vC=c*L2;
   vec4 mv=viewMatrix*vec4(w,1.);vF=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vC;varying float vF;uniform vec3 fogC;uniform float fogN,fogF;void main(){gl_FragColor=vec4(mix(vC,fogC,smoothstep(fogN,fogF,vF)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));
 grass.mesh=new THREE.Mesh(g,m);grass.mesh.frustumCulled=false;scene.add(grass.mesh);
 // florcitas en algunas matas
 const g2=new THREE.InstancedBufferGeometry(),P2=[],U2=[],nf=Math.round(n*.055);for(let b=0;b<3;b++){const a=b*2.1,x=Math.cos(a)*.34,z=Math.sin(a)*.34,h=.62+b*.12;for(let k=0;k<5;k++){const u=k*1.2566,v=u+1;P2.push(x,h,z,x+Math.cos(v)*.115,h+.035,z+Math.sin(v)*.115,x+Math.cos(u)*.115,h+.035,z+Math.sin(u)*.115);U2.push(3,2,2)}}
 g2.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g2.setAttribute('tyA',new THREE.Float32BufferAttribute(U2,1));const o2=new Float32Array(nf*4);for(let i=0;i<nf;i++){o2[i*4]=r();o2[i*4+1]=r();o2[i*4+2]=.945+r()*.05;o2[i*4+3]=r()}g2.setAttribute('of',new THREE.InstancedBufferAttribute(o2,4));g2.instanceCount=nf;grass.flor=new THREE.Mesh(g2,m);grass.flor.frustumCulled=false;scene.add(grass.flor)}
