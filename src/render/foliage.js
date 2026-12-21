// Follaje realista: racimos de hojas recortadas con normales esféricas, viento y luz a través de la hoja.
const leafTex=(()=>{const n=1024,h=n/2,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),r=rng(41);
 const leaf=(x,y,a,l,w,c)=>{g.save();g.translate(x,y);g.rotate(a);const gr=g.createLinearGradient(0,-w,0,w);gr.addColorStop(0,`rgb(${c+34},${c+34},${c+34})`);gr.addColorStop(.48,`rgb(${c+10},${c+10},${c+10})`);gr.addColorStop(.54,`rgb(${c-18},${c-18},${c-18})`);gr.addColorStop(1,`rgb(${c-34},${c-34},${c-34})`);g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.35,-w,l,0);g.quadraticCurveTo(l*.35,w,0,0);g.fill();g.strokeStyle=`rgba(${c+60},${c+60},${c+60},.5)`;g.lineWidth=1.6;g.beginPath();g.moveTo(l*.05,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
 const cell=(cx,cy,f)=>{g.save();g.beginPath();g.rect(cx*h,cy*h,h,h);g.clip();g.translate(cx*h+h/2,cy*h+h/2);f();g.restore()};
 // 0,0: ramillete de hoja ancha
 cell(0,0,()=>{for(let i=0;i<150;i++){const q=1-i/150,a=r()*6.283,d=Math.sqrt(q)*h*.36+r()*14,x=Math.cos(a)*d,y=Math.sin(a)*d;leaf(x,y,a+(r()-.5)*1.7,40+r()*30,13+r()*7,(120+(1-q)*95+r()*24-12)|0)}});
 // 1,0: rama de pino
 cell(1,0,()=>{const nd=(x,y,a,l,c)=>{g.strokeStyle=`rgb(${c},${c},${c})`;g.lineWidth=3.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()},br=(x,y,a,l,w)=>{g.strokeStyle='rgb(88,84,80)';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();for(let i=0;i<l/2.6;i++){const t=i/(l/2.6),px=x+Math.cos(a)*l*t,py=y+Math.sin(a)*l*t;for(const s of[-1,1])nd(px,py,a+s*(.62+r()*.4),20+r()*15-t*6,(105+t*80+r()*50)|0)}nd(x+Math.cos(a)*l,y+Math.sin(a)*l,a,18,210)};
  g.lineCap='round';for(let i=0;i<8;i++){const t=i/8,y=h*.44-t*h*.74,l=(1-t*.72)*h*.34;for(const s of[-1,1])br(0,y,-1.5708+s*(1.02-t*.2),l,5)}br(0,h*.46,-1.5708,h*.84,8)});
 // 0,1: hojas grandes de selva
 cell(0,1,()=>{for(let i=0;i<46;i++){const q=1-i/46,a=r()*6.283,d=Math.sqrt(q)*h*.26+r()*12;leaf(Math.cos(a)*d,Math.sin(a)*d,a+(r()-.5)*1.2,78+r()*48,24+r()*12,(112+(1-q)*98+r()*20)|0)}});
 // 1,1: hoja de palmera a lo largo del eje x
 cell(1,1,()=>{g.lineCap='round';for(let i=0;i<64;i++){const t=i/63,x=-h*.47+t*h*.92,l=Math.sin(Math.min(1,t*1.15+.12)*2.9)*h*.33+16;for(const s of[-1,1]){const c=(120+r()*70)|0,a=s*(1.18-t*.55);g.strokeStyle=`rgb(${c},${c},${c})`;g.lineWidth=6.5-t*2;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+Math.cos(a)*l*.6,Math.sin(a)*l*.72,x+Math.cos(a)*l*1.05,Math.sin(a)*l+6*s);g.stroke()}}g.strokeStyle='rgb(200,196,160)';g.lineWidth=6;g.beginPath();g.moveTo(-h*.48,0);g.lineTo(h*.46,0);g.stroke()});
 // rellena el color bajo lo transparente para que el borde no se oscurezca
 const im=g.getImageData(0,0,n,n),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=d[i+1]=d[i+2]=135}else if(d[i+3]<255){const k=255/d[i+3];void k}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)),n,n,THREE.RGBAFormat);t.flipY=false;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
U.uLeafT={value:leafTex};
const LEAFV=`attribute vec4 aLf;attribute vec2 aUv;varying float vLf;varying vec2 vUl;`;
const leafAlpha=`float leafA(vec2 uv){vec4 t=texture2D(uLeafT,uv);vec2 dx=dFdx(uv)*1024.,dy=dFdy(uv)*1024.;float l=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));return t.a*(1.+l*.3);}`;
const leafMove=`vLf=aLf.w;vUl=aUv;vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
#endif
 float dec=step(1.5,aLf.w);if(aLf.w>.5)transformed=aLf.xyz+(transformed-aLf.xyz)*mix(1.,uLeaf,dec);
 float sw=sin(uT*1.7+ip.x*.09+ip.z*.07)*.5+sin(uT*3.9+ip.x*.2)*.22;float hy=max(0.,transformed.y);transformed.xz+=uWind*sw*uWindP*hy*hy*.0052;
 if(aLf.w>.5)transformed+=vec3(sin(uT*3.1+aLf.y*2.+ip.x),cos(uT*2.7+aLf.x*2.),sin(uT*2.9+aLf.z*2.))*.09*uWindP;`;
const matLeaf=(()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
${LEAFV}varying vec3 vWp;varying float vRnd;varying vec3 vWn;`).replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
${leafMove}
vRnd=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5);`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 wpp=vec4(transformed,1.);vec3 wnn=objectNormal;
#ifdef USE_INSTANCING
 wpp=instanceMatrix*wpp;wnn=mat3(instanceMatrix)*wnn;
#endif
 vWp=(modelMatrix*wpp).xyz;vWn=normalize(wnn);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${GLSL_COMMON}
uniform sampler2D uLeafT;varying float vLf;varying vec2 vUl;varying vec3 vWp;varying float vRnd;varying vec3 vWn;
${cloudShade}${leafAlpha}${CUTG}`).replace('#include <color_fragment>',`#include <color_fragment>
 cutNear(vWp);float isL=step(.5,vLf);
 if(isL>.5){if(leafA(vUl)<.42)discard;float tx=texture2D(uLeafT,vUl).r;diffuseColor.rgb*=.2+tx*1.22;
  float g=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 au=mix(vec3(.66,.2,.03),vec3(.8,.5,.05),fract(vRnd*7.));if(vLf>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,au*(g*3.6+.15),uAut*.92);
  diffuseColor.rgb*=mix(vec3(.86,.9,.8),vec3(1.16,1.06,.86),vRnd);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.3,1.05,.6),uDry*.4);}
 else{float bk=texture2D(uNoise,vec2(atan(vWp.x-floor(vWp.x),1.)*.3+vWp.x*.22+vWp.z*.22,vWp.y*.05)).g;diffuseColor.rgb*=.62+bk*.75;}
 diffuseColor.rgb*=1.-.2*uWet;`).replace('#include <normal_fragment_maps>',`normal=normalize(vNormal);
 vec3 wn=normalize(vWn);float sn=smoothstep(.15,.7,wn.y+(texture2D(uNoise,vWp.xz*.08+vWp.y*.03).r-.5)*.9)*smoothstep(.05,.45,uSnow);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.98),sn);`)
  .replace('#include <opaque_fragment>',`vec3 vd=normalize(cameraPosition-vWp);
 if(isL>.5){float bk=pow(max(dot(-vd,uSunD),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.1,1.15,.5)*uSunC*(bk*.5+.035)*(1.-sn);}
 outgoingLight*=1.-.3*cloudAt(vWp.xz)*(1.-uNight);
#include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'hoja';return m})();
const depF=(()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uT,uLeaf,uWindP;uniform vec2 uWind;${LEAFV}`).replace('#include <begin_vertex>',`vec3 transformed=vec3(position);${leafMove}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uLeafT;varying float vLf;varying vec2 vUl;`).replace('#include <map_fragment>','if(vLf>.5&&texture2D(uLeafT,vUl).a<.4)discard;')};return m})();

// geometría: tronco con ramas + tarjetas de hojas
class Leafy extends Kit{
 constructor(){super();this.lf=[];this.uv=[];this.r=rng(9)}
 fillUv(){while(this.uv.length/2<this.nv)this.uv.push(0,0)}
 // tarjeta centrada en p, normal n (para la luz), orientación libre, celda del atlas
 card(p,n,w,h,cell,col,kind,o={}){this.leafMark(this.nv,0,0,0,0);this.fillUv();const r=this.r;let X=o.x,Y=o.y;
  if(!X){const a=new THREE.Vector3(r()-.5,r()-.5,r()-.5).normalize(),b=new THREE.Vector3(...n).multiplyScalar(.75).add(a.multiplyScalar(.7)).normalize(),t=new THREE.Vector3(r()-.5,r()-.5,r()-.5).cross(b).normalize(),q=b.clone().cross(t);X=[t.x,t.y,t.z];Y=[q.x,q.y,q.z]}
  const P=(u,v)=>[p[0]+X[0]*u*w+Y[0]*v*h,p[1]+X[1]*u*w+Y[1]*v*h,p[2]+X[2]*u*w+Y[2]*v*h],A=P(-.5,-.5),B=P(.5,-.5),C=P(.5,.5),D=P(-.5,.5),f=this.nv,L=typeof col==='string'?lin(col):col;this.quad(A,B,C,D,L);
  const u0=cell[0]*.5+.004,v0=cell[1]*.5+.004,k=.492,uv=[[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]];for(const q of uv)this.uv.push(u0+q[0]*k,v0+q[1]*k);
  for(let i=f;i<this.nv;i++){this.n[i*3]=n[0];this.n[i*3+1]=n[1];this.n[i*3+2]=n[2]}this.leafMark(f,...p,kind)}
 // copa: tarjetas repartidas en una esfera
 crown(cx,cy,cz,rx,ry,n,size,cell,col,kind,C0){const L=lin(col);for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.75,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996+cx*3,k=.78+this.r()*.24,p=[cx+Math.cos(a)*q*rx*k,cy+y*ry*k,cz+Math.sin(a)*q*rx*k],N=new THREE.Vector3(p[0]-C0[0],(p[1]-C0[1])*1.1+.8,p[2]-C0[2]).normalize(),sh=.52+.62*clamp(N.y*.5+.5,0,1)+(this.r()-.5)*.16,s=size*(.85+this.r()*.4);this.card(p,[N.x,N.y,N.z],s,s,cell,L.map(v=>v*sh),kind)}}
 geo(){this.leafMark(this.nv,0,0,0,0);this.fillUv();const g=super.geo();g.setAttribute('aUv',new THREE.Float32BufferAttribute(this.uv,2));return g}}
const TREELO={};
{const bark='#6b5138';
 const oak=(lo,v)=>{const K=new Leafy();K.ao=2;K.cyl(0,-.7,0,.82,2.2,7,bark,{r2:.55,nc:1});K.cyl(0,1.5,0,.55,4.2,7,bark,{r2:.36,lx:.25,nc:1});if(!lo)for(const[x,z,y,h]of[[2,.8,3.6,3.2],[-1.9,-.6,3.3,3.4],[.3,-1.9,4,3],[-.4,1.9,3.9,3]])K.cyl(.1,y,0,.26,h,5,bark,{lx:x,lz:z,r2:.09,nc:1});K.ao=0;const C=[0,6.2,0],c='#688a44',c2='#5a7c3b';
  if(lo){K.crown(0,7.3,0,3.4,2.9,10,4.3,[0,0],c,2,C);K.crown(0,6.1,0,1.7,1.1,4,4.4,[0,0],c2,2,C)}else{K.crown(.1,8.5,0,2.5,1.9,13,2.7,[0,0],c,2,C);K.crown(2.2,6.9,.9,1.9,1.6,10,2.5,[0,0],c2,2,C);K.crown(-2.1,6.7,-.7,2,1.6,10,2.5,[0,0],c,2,C);K.crown(.3,6.9,-2.1,1.9,1.6,9,2.5,[0,0],c2,2,C);K.crown(-.4,6.6,2.2,1.9,1.5,9,2.5,[0,0],c,2,C)}return K.geo()};
 TREEG.oak=oak(0);TREELO.oak=oak(1);
 const pine=lo=>{const K=new Leafy();K.ao=2;K.cyl(0,-.7,0,.6,13.2,6,'#5d4531',{r2:.08,nc:1});K.ao=0;const R=lo?5:9;for(let j=0;j<R;j++){const t=j/(R-1),y=2.1+t*9.8,r=lerp(3.6,.75,Math.pow(t,.85)),n=lo?4:t>.8?4:6;for(let i=0;i<n;i++){const a=i/n*6.2832+j*.83,ca=Math.cos(a),sa=Math.sin(a),dn=-.34+t*.55,l=Math.hypot(1,dn),Y=[ca/l,dn/l,sa/l],X=[-sa,0,ca],q=r*(lo?1.3:1.12),sh=.62+t*.38+(i%2)*.08,N=new THREE.Vector3(ca*.8,.75,sa*.8).normalize();K.card([ca*r*.52,y+dn*r*.52+.3,sa*r*.52],[N.x,N.y,N.z],q*(lo?1.35:.98),q*1.12,[1,0],lin('#4d7a4a').map(v=>v*sh),1,{x:X,y:Y})}}
  K.card([0,12.2,0],[0,1,0],1.3,2.4,[1,0],'#5d8a54',1,{x:[1,0,0],y:[0,1,0]});K.card([0,12.2,0],[0,1,0],1.3,2.4,[1,0],'#5d8a54',1,{x:[0,0,1],y:[0,1,0]});return K.geo()};
 TREEG.pine=TREEG.snow=pine(0);TREELO.pine=TREELO.snow=pine(1);
 const palm=lo=>{const K=new Leafy();let x=0,y=-.6;const n=lo?3:8,st=lo?4.1:1.55;for(let i=0;i<n;i++){const dx=(lo?.42:.14)+i*(lo?.12:.045);K.cyl(x,y,0,.5-i*(.18/n),st+.06,lo?5:8,i%2?'#96795a':'#88694a',{lx:dx,r2:.4-i*(.18/n),nc:1});x+=dx;y+=st}
  const F=lo?7:13;for(let i=0;i<F;i++){const a=i/F*6.2832+.2,up=i%2?.55:.12,ca=Math.cos(a),sa=Math.sin(a),L=4.9,X=-sa,Zd=ca;const P=t=>[x+ca*t*L*(1-up*.12),y+.1+up*t*2.3-t*t*(2.5+up*.6),sa*t*L*(1-up*.12)],seg=lo?2:4;K.leafMark(K.nv,0,0,0,0);K.fillUv();const f=K.nv,c=lin(i%2?'#7f9e4a':'#6c8f40');for(let k=0;k<seg;k++){const t0=k/seg,t1=(k+1)/seg,A=P(t0),B=P(t1),w=1.35;for(const s of[-1,1]){const dr=.42,q=[A,B,[B[0]+X*w*s,B[1]-dr,B[2]+Zd*w*s],[A[0]+X*w*s,A[1]-dr,A[2]+Zd*w*s]],f2=K.nv;K.quad(q[0],q[1],q[2],q[3],c);const u=t=>.504+t*.49,vm=.75,ve=.75+s*.243,uv=[[u(t0),vm],[u(t1),vm],[u(t1),ve],[u(t0),vm],[u(t1),ve],[u(t0),ve]];for(const e of uv)K.uv.push(e[0],e[1]);const N=new THREE.Vector3(ca*.35+X*s*.3,1,sa*.35+Zd*s*.3).normalize();for(let i2=f2;i2<K.nv;i2++){K.n[i2*3]=N.x;K.n[i2*3+1]=N.y;K.n[i2*3+2]=N.z}}}K.leafMark(f,x,y,0,1)}
  if(!lo)for(const[a,b]of[[.4,.4],[-.35,.35],[.1,-.45]])K.blob(x+a,y-.45,b,.42,.46,.42,'#6b4a2c',0,.03);return K.geo()};
 TREEG.palm=palm(0);TREELO.palm=palm(1);
 const jungle=lo=>{const K=new Leafy();K.ao=2.5;if(!lo)for(let i=0;i<5;i++){const a=i*1.256+.4;K.cyl(Math.cos(a)*1.7,-.6,Math.sin(a)*1.7,.34,3.6,4,'#6a5640',{lx:-Math.cos(a)*1.35,lz:-Math.sin(a)*1.35,r2:.2,nc:1})}K.cyl(0,-.6,0,.85,12.5,8,'#77634b',{r2:.45,nc:1});K.ao=0;const C=[0,9,0];if(lo){K.crown(0,12.6,0,4.7,2.1,10,5.2,[0,1],'#4c8a38',1,C);K.crown(0,11.4,0,2.4,.9,4,5,[0,1],'#437a31',1,C)}else{K.cyl(0,8,0,.3,3.4,5,'#77634b',{lx:2.6,lz:1.2,r2:.12,nc:1});K.cyl(0,7.6,0,.3,3.2,5,'#77634b',{lx:-2.6,lz:-.8,r2:.12,nc:1});K.crown(0,13.3,0,3.6,1.7,15,3.5,[0,1],'#5a9a40',1,C);K.crown(2.9,11.5,1.4,2.4,1.3,10,3.1,[0,1],'#4c8a38',1,C);K.crown(-2.9,11,-1,2.5,1.3,10,3.1,[0,1],'#64a548',1,C);K.crown(.5,10.8,-3,2.2,1.2,9,3,[0,1],'#4c8a38',1,C);for(let i=0;i<6;i++){const a=i*1.1,X=Math.cos(a)*3,Zz=Math.sin(a)*3;K.leafMark(K.nv,0,0,0,0);K.fillUv();const f=K.nv;K.cyl(X,5.6,Zz,.07,5.6,3,'#4f7a38',{nc:1});K.fillUv();for(let k=f;k<K.nv;k++){K.uv[k*2]=.25;K.uv[k*2+1]=.75}K.leafMark(f,X,11,Zz,1)}}return K.geo()};
 TREEG.jungle=jungle(0);TREELO.jungle=jungle(1);
 {const K=new Leafy();const C=[0,-.4,0];K.crown(0,1.15,0,1.4,1.15,13,1.7,[0,0],'#668f3f',2,C);K.crown(1.15,.85,.4,.95,.85,7,1.45,[0,0],'#5b8438',2,C);K.crown(-1,.8,-.5,1,.85,7,1.45,[0,0],'#6f9845',2,C);K.leafMark(K.nv,0,0,0,0);K.fillUv();for(let i=0;i<11;i++){const a=i*2.4,q=.72+.4*((i*7)%3)/3;K.blob(Math.cos(a)*1.7*q,1.1+Math.sin(i*1.7)*.75,Math.sin(a)*1.55*q,.17,.17,.17,'#d83a4c',0,0)}TREEG.bush=K.geo();const B=new Leafy();B.crown(0,1,0,1.7,1.1,6,2.3,[0,0],'#668f3f',2,C);TREELO.bush=B.geo()}
 TREELO.cactus=TREEG.cactus;TREELO.rock=TREEG.rock}
