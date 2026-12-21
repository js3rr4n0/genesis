// Planeta: relieve, océanos, territorios, luces nocturnas, nubes y atmósfera.
const gScene=new THREE.Scene(),gCam=new THREE.PerspectiveCamera(32,1,.1,300);
const gc={lon:.4,lat:.25,dist:46,td:34,vlon:0,vlat:0,min:13.5,max:52,idle:0,fly:null},GR=10;
const gw=()=>new THREE.Vector2(W,H);
const GU={...U,uTer:{value:null},uLt:{value:null},uSel:{value:-1},uSun:{value:new THREE.Vector3(1,.3,1).normalize()},uZoom:{value:0}};
const dtex=(w,h,f,o={})=>{const n=f===THREE.RGBAFormat?4:1,t=new THREE.DataTexture(new Uint8Array(w*h*n),w,h,f);t.magFilter=t.minFilter=o.near?THREE.NearestFilter:THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;return t};
const gT={ter:dtex(W*4,H*4,THREE.RGBAFormat),id:dtex(W,H,THREE.RGBAFormat,{near:1}),tint:dtex(W,H,THREE.RGBAFormat),lt:dtex(W,H,THREE.RGBAFormat)};gT.ter.colorSpace=THREE.SRGBColorSpace;GU.uTer.value=gT.ter;U.uId.value=gT.id;U.uTint.value=gT.tint;GU.uLt.value=gT.lt;
// fila 0 = norte (arriba)
const tileDir=(x,y,o=new THREE.Vector3())=>{const lo=(x/W)*6.2832-Math.PI,la=(.5-y/H)*Math.PI;return o.set(Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo))};
const gGeo=(()=>{const nx=256,ny=160,g=new THREE.BufferGeometry(),P=new Float32Array((nx+1)*(ny+1)*3),N3=new Float32Array(P.length),uv=new Float32Array((nx+1)*(ny+1)*2),I=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,c,b,b,c,d)}g.setIndex(I);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N3,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.nx=nx;g.ny=ny;return g})();
const gMat=new THREE.ShaderMaterial({uniforms:GU,vertexShader:'varying vec2 v;varying vec3 n,w,d;void main(){v=uv;n=normal;w=position;d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec2 v;varying vec3 n,w,d;uniform sampler2D uTer,uId,uTint,uLt,uNoise;uniform float uT,uSel,uZoom;uniform vec3 uSun;
 float tri(vec3 p,float s){vec3 b=abs(d);b/=b.x+b.y+b.z;return .5+(texture2D(uNoise,p.yz*s).r*b.x+texture2D(uNoise,p.xz*s).r*b.y+texture2D(uNoise,p.xy*s).r*b.z-.5)*.68/length(b);}
 float ida(vec2 u){vec4 t=texture2D(uId,u);return floor(t.r*255.+.5)+floor(t.g*255.+.5)*256.;}
 void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);vec4 te=texture2D(uTer,v);float n1=tri(d*10.,.07),n2=tri(d*10.,.31),n3=tri(d*10.,1.1);
  float land=smoothstep(.47,.53,te.a+(n2-.5)*.06);vec3 c=te.rgb*(.62+n1*.35+n2*.3+n3*.18);
  float pole=smoothstep(.93,.985,abs(d.y)+(n2-.5)*.05);
  vec3 deep=mix(vec3(.008,.05,.13),vec3(.03,.24,.32),smoothstep(.25,.5,te.a));float wv=tri(d*10.+uT*.012,1.6)-tri(d*10.-uT*.01,1.9);
  vec3 No=normalize(d+vec3(wv,-wv,wv*.5)*.05);float ndl=dot(mix(No,N,land),uSun),gd=dot(d,uSun);float dl=smoothstep(-.12,.3,gd);
  vec3 su=vec3(1.9,1.78,1.6)*max(ndl,0.)*dl+vec3(.05,.08,.14)*(.5+.5*dl)+vec3(.22,.3,.42)*dl*.6;su=mix(su,su*vec3(1.4,.8,.55),smoothstep(.3,.0,gd)*smoothstep(-.12,.1,gd)*.6);
  vec3 col=mix(deep,c,land);col=mix(col,vec3(.78,.85,.92)*(.8+n2*.3),pole);
  // territorios con bordes orgánicos
  vec2 px=vec2(1./${W}.,1./${H}.);vec2 q=v+vec2(n2-.5,n3-.5)*px*1.5;float id=ida(q);float own=step(.5,id);vec4 ti=texture2D(uTint,q);float e=0.;vec2 o=px*mix(.24,.1,uZoom);e+=step(.5,abs(ida(q+vec2(o.x,0.))-id));e+=step(.5,abs(ida(q-vec2(o.x,0.))-id));e+=step(.5,abs(ida(q+vec2(0.,o.y))-id));e+=step(.5,abs(ida(q-vec2(0.,o.y))-id));e=min(e,1.);
  vec4 tc=texture2D(uId,q);vec3 cc=vec3(tc.b,tc.a,ti.b);float sel=own*step(abs(id-1.-uSel),.5);float oth=step(-.5,uSel)*(1.-sel);
  col=mix(col,cc*cc*(.65+.6*n1),own*land*(sel>.5?.42+.1*sin(uT*3.):mix(.3,.12,oth)));col=mix(col,cc*cc*1.35,e*land*mix(.95,.4,oth)*step(.5,id));
  vec3 L=col*su;vec3 r=reflect(-V,No);L+=vec3(.75,.66,.52)*pow(max(dot(r,uSun),0.),90.)*(1.-land)*(1.-pole)*dl;
  // ciudades de noche
  float lt=texture2D(uLt,v).r;float ng=smoothstep(.12,-.12,gd);float spk=smoothstep(.45,.8,tri(d*10.,2.6)*.65+tri(d*10.,5.1)*.5);L+=vec3(2.6,1.7,.75)*lt*ng*(spk*1.6+lt*.25)*land;
  // sombra de nubes
  float cl=smoothstep(.52,.75,tri(d*10.+vec3(41.+uT*.02,23.,67.+uT*.014)+uSun*.35,.09)*.65+tri(d*10.+vec3(41.+uT*.03,23.,67.)+uSun*.35,.27)*.4);L*=1.-cl*.35*dl;
  float f=pow(1.-max(dot(V,d),0.),3.);L+=vec3(.16,.42,.95)*f*(dl*.95+.05);gl_FragColor=vec4(L,1.);${TAIL}}`});
const gMesh=new THREE.Mesh(gGeo,gMat);gScene.add(gMesh);
const gCloud=new THREE.Mesh(new THREE.SphereGeometry(GR*1.045,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:GU,vertexShader:'varying vec3 d,w;void main(){d=normalize(position);w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d,w;uniform sampler2D uNoise;uniform float uT,uZoom;uniform vec3 uSun;float tri(vec3 p,float s){vec3 b=abs(d);b/=b.x+b.y+b.z;return .5+(texture2D(uNoise,p.yz*s).r*b.x+texture2D(uNoise,p.xz*s).r*b.y+texture2D(uNoise,p.xy*s).r*b.z-.5)*.68/length(b);}
 void main(){float a=tri(d*10.+vec3(41.+uT*.02,23.,67.+uT*.014),.09)*.65+tri(d*10.+vec3(41.+uT*.03,23.,67.),.27)*.4;float a2=a+(tri(d*10.,.9)-.5)*.16;float c=smoothstep(.52,.78,a2);float g=dot(d,uSun),dl=smoothstep(-.15,.35,g);float sh=clamp(.75+(a2-(tri(d*10.+uSun*.6+vec3(41.+uT*.02,23.,67.+uT*.014),.09)*.65+.2))*1.4,.5,1.15);vec3 L=vec3(1.5,1.45,1.38)*dl*sh+vec3(.02,.03,.06);L=mix(L,L*vec3(1.35,.75,.55),smoothstep(.35,.0,g)*.7);gl_FragColor=vec4(L,c*.82*mix(1.,.35,uZoom));${TAIL}}`}));gScene.add(gCloud);
const gAtm=new THREE.Mesh(new THREE.SphereGeometry(GR*1.17,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:GU,vertexShader:'varying vec3 d,w;void main(){d=normalize(position);w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d,w;uniform vec3 uSun;void main(){vec3 V=normalize(cameraPosition-w);float f=dot(-V,d);float a=pow(clamp(f*2.35,0.,1.),4.5);float s=smoothstep(-.35,.5,dot(d,uSun));vec3 c=mix(vec3(1.1,.45,.2),vec3(.22,.55,1.25),smoothstep(-.1,.4,dot(d,uSun)));gl_FragColor=vec4(c*a*s*1.5,a*s);${TAIL}}`}));gScene.add(gAtm);
const gSky=new THREE.Mesh(new THREE.SphereGeometry(140,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:GU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D uNoise;uniform float uT;uniform vec3 uSun;float st(vec3 v,float s,float th){vec3 p=v*s,i=floor(p),f=fract(p)-.5;float r=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5);vec3 o=vec3(r,fract(r*17.),fract(r*37.))-.5;return smoothstep(.09,.0,length(f-o*.7))*step(th,r)*(.4+.6*fract(r*91.));}
 void main(){vec3 v=normalize(d);float n=texture2D(uNoise,v.xy*.3+v.z*.2).r*texture2D(uNoise,v.yz*.45).g;float band=exp(-pow(dot(v,normalize(vec3(.3,.8,.4)))*3.2,2.));vec3 c=vec3(.004,.006,.014)+vec3(.05,.045,.09)*n*band*2.4+vec3(.06,.025,.05)*band*n*n*3.;c+=vec3(1.,.95,.88)*st(v,55.,.93)*1.6+vec3(.7,.82,1.)*st(v,110.,.95)*.9+vec3(1.)*st(v,24.,.965)*2.2;float s=max(dot(v,uSun),0.);c+=vec3(2.4,2.1,1.6)*(pow(s,1800.)*8.+pow(s,60.)*.12);gl_FragColor=vec4(c,1.);${TAIL}}`}));gScene.add(gSky);
let gKey='';
function globeTerrain(w){const k=w.seed+'_'+((w.opt&&w.opt.type)||'');if(k===gKey)return;gKey=k;const{nx,ny}=gGeo,P=gGeo.attributes.position.array,Nn=gGeo.attributes.normal.array,uv=gGeo.attributes.uv.array;
 const hs=(x,y)=>{x=((x%W)+W)%W;y=clamp(y,0,H-1.01);const ix=x|0,iy=y|0,tx=x-ix,ty=y-iy,x1=(ix+1)%W,y1=Math.min(H-1,iy+1),h=w.hg;return(h[iy*W+ix]*(1-tx)+h[iy*W+x1]*tx)*(1-ty)+(h[y1*W+ix]*(1-tx)+h[y1*W+x1]*tx)*ty},el=(x,y)=>{const h=hs(x-.5,y-.5);return h<.53?0:Math.min(.7,(h-.53)*1.1+Math.max(0,h-.68)*2.1)*sst(1,H*.12,Math.min(y,H-y))};
 let i=0,u=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let j=0;j<=ny;j++)for(let k2=0;k2<=nx;k2++){const x=k2/nx*W,y=j/ny*H,e=el(x,y);tileDir(x,y,a).multiplyScalar(GR+e);P[i]=a.x;P[i+1]=a.y;P[i+2]=a.z;const d=.5;tileDir(x+d,y,b).multiplyScalar(GR+el(x+d,y)*1.6);tileDir(x,Math.min(H-.01,y+d),c).multiplyScalar(GR+el(x,y+d)*1.6);tileDir(x,y,a);const q=a.clone().multiplyScalar(GR+e*1.6);b.sub(q);c.sub(q);const n=c.cross(b).normalize();if(n.dot(a)<0)n.negate();if(!(n.length()>.5)||j<2||j>ny-2)n.copy(a);Nn[i]=n.x;Nn[i+1]=n.y;Nn[i+2]=n.z;uv[u++]=x/W;uv[u++]=y/H;i+=3}
 gGeo.attributes.position.needsUpdate=gGeo.attributes.normal.needsUpdate=gGeo.attributes.uv.needsUpdate=true;gGeo.computeBoundingSphere();
 const D=gT.ter.image.data,TC=['#1a5f7a','#2b8a9a','#d8c088','#6b9a40','#2f6a30','#d6ab66','#8a8a4a','#7d756a','#a3ad9c','#eef3f6'].map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),r=rng(w.seed+1),jn=noise(r,5,W*4,H*4),jn2=noise(r,5,W*4,H*4);
 const S4=[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]];for(let y=0;y<H*4;y++)for(let x=0;x<W*4;x++){let R1=0,G1=0,B1=0;const fx=x/4+(jn(x,y)-.5)*1.6,fy=y/4+(jn2(x,y)-.5)*1.6;for(const[ox,oy]of S4){let t=w.terr[clamp((fy+oy)|0,0,H-1)*W+(((fx+ox)|0)+W)%W];if(t<2)t=2;const q=TC[t];R1+=q[0];G1+=q[1];B1+=q[2]}const o=(y*W*4+x)*4;D[o]=R1/5;D[o+1]=G1/5;D[o+2]=B1/5;const h=hs(x/4-.375,y/4-.375);D[o+3]=clamp((h-.53)*4.2+.5,0,1)*255}
 gT.ter.needsUpdate=true}
let ownT=9;
function globeOwn(w,force,dt){ownT+=dt;if(!force&&ownT<.5)return;ownT=0;const I=gT.id.image.data,TI=gT.tint.image.data,L=gT.lt.image.data;L.fill(0);const cols=new Map();for(const c of w.civs){const v=new THREE.Color(hsl(c.h,72,56));cols.set(c.id,[v.getHexString(THREE.SRGBColorSpace)].map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)])[0])}
 for(let i=0;i<N;i++){const o=w.own[i],k=i*4;if(o<0){I[k]=I[k+1]=I[k+2]=I[k+3]=0;continue}const c=cols.get(o)||[128,128,128];I[k]=(o+1)&255;I[k+1]=(o+1)>>8;I[k+2]=c[0];I[k+3]=c[1];TI[k+2]=c[2]}
 for(const c of w.civs){if(!c.alive)continue;const e=era(c);if(e<1)continue;c.cities.forEach((q,qi)=>{const x=q.i%W,y=q.i/W|0,R1=e>=6?3:e>=4?2:1,p=[0,.12,.2,.28,.36,.44,.7,.95,1,1][e];for(let dy=-R1;dy<=R1;dy++)for(let dx=-R1;dx<=R1;dx++){const yy=y+dy;if(yy<0||yy>=H)continue;const k=(yy*W+((x+dx+W)%W))*4,v=p*Math.max(0,1-Math.hypot(dx,dy)/(R1+.8))*(qi?.8:1.15);L[k]=Math.max(L[k],Math.min(255,v*255))}})}
 gT.id.needsUpdate=gT.tint.needsUpdate=gT.lt.needsUpdate=true}
function gTouch(){gc.idle=0}
let gM=null,gS=null,gMoved=false;
function gDown(e){gTouch();if(ptr.size===1){gM='rot';gMoved=false;gS={x:e.clientX,y:e.clientY};gc.vlon=gc.vlat=0}else if(ptr.size===2){const[a,b]=[...ptr.values()];gM='pinch';gMoved=true;gS={d:Math.hypot(a.x-b.x,a.y-b.y),z:gc.td-GR}}}
function gMove(e,dx,dy){gTouch();if(gM==='rot'){if(!gMoved&&Math.hypot(e.clientX-gS.x,e.clientY-gS.y)<8)return;gMoved=true;gc.fly=null;const s=(gc.dist-GR)/innerHeight*.068;gc.lon-=dx*s;gc.lat=clamp(gc.lat+dy*s,-1.35,1.35);gc.vlon=lerp(gc.vlon,-dx*s*60,.35);gc.vlat=lerp(gc.vlat,dy*s*60,.35)}else if(gM==='pinch'&&ptr.size>=2){const[a,b]=[...ptr.values()];const raw=GR+gS.z*gS.d/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y));gc.td=clamp(raw,gc.min,gc.max);if(raw<gc.min-1.1&&gc.dist<gc.min+.9&&menuOpen!=='title'){ptr.clear();gM=null;enterHere()}}}
function gUp(e){if(gM==='rot'&&!gMoved&&e.type==='pointerup'&&menuOpen!=='title')globeTap(e.clientX,e.clientY);if(ptr.size===1){gM='rot';gMoved=true;gS={x:0,y:0}}else if(!ptr.size)gM=null}
function globePick(px,py){const r=rayAt(px,py,gCam),o=r.origin,d=r.direction,b=o.dot(d),c=o.dot(o)-(GR+.15)**2,q=b*b-c;if(q<0)return-1;const t=-b-Math.sqrt(q),p=_v1.copy(o).addScaledVector(d,t).normalize();const la=Math.asin(p.y),lo=Math.atan2(p.x,p.z);const x=Math.floor((lo+Math.PI)/6.2832*W)%W,y=clamp(Math.floor((.5-la/Math.PI)*H),0,H-1);return y*W+x}
function lookTile(i,td){const lo=((i%W+.5)/W)*6.2832-Math.PI,la=(.5-((i/W|0)+.5)/H)*Math.PI;let d=lo-gc.lon;d=Math.atan2(Math.sin(d),Math.cos(d));gc.fly={lon:gc.lon+d,lat:clamp(la,-1.3,1.3)};if(td)gc.td=td;gc.idle=0}
function globeStep(rd,w){globeTerrain(w);globeOwn(w,false,rd);gc.idle+=rd;
 if(gc.fly){const k=1-Math.exp(-rd*4);gc.lon+=(gc.fly.lon-gc.lon)*k;gc.lat+=(gc.fly.lat-gc.lat)*k;if(Math.abs(gc.fly.lon-gc.lon)<.002)gc.fly=null}
 else if(!ptr.size){gc.lon+=gc.vlon*rd;gc.lat=clamp(gc.lat+gc.vlat*rd,-1.35,1.35);const f=Math.exp(-rd*3);gc.vlon*=f;gc.vlat*=f;if(gc.idle>6||menuOpen==='title')gc.lon+=rd*.045}
 gc.dist+=(gc.td-gc.dist)*(1-Math.exp(-rd*4));const asp=innerWidth/innerHeight,fit=asp<.8?lerp(1.42,1,clamp((asp-.45)/.35,0,1)):1,D=GR+(gc.dist-GR)*fit;
 const off=ui3.sheet*D*.1;gCam.position.set(Math.cos(gc.lat)*Math.sin(gc.lon)*D,Math.sin(gc.lat)*D,Math.cos(gc.lat)*Math.cos(gc.lon)*D);gCam.up.set(0,1,0);gCam.lookAt(0,0,0);if(off)gCam.translateY(-off);gCam.updateMatrixWorld();gSky.position.copy(gCam.position);
 const a=gc.lon+.75+Math.sin(U.uT.value*.02)*.25;GU.uSun.value.set(Math.sin(a),.32,Math.cos(a)).normalize();GU.uSel.value=sel==null?-1:sel;GU.uZoom.value=1-sst(16,30,gc.dist);
 draw3(gScene,gCam,{bloom:.5,sat:1.12,vig:.35,th:1.05,exp:1.08})}
// posición en pantalla de una casilla; null si está del otro lado
function tileScreen(i){const p=tileDir(i%W+.5,(i/W|0)+.5,_v1).multiplyScalar(GR+.35);const f=_v2.copy(gCam.position).sub(p).normalize().dot(_v1.clone().normalize());if(f<.18)return null;p.project(gCam);return{x:(p.x*.5+.5)*innerWidth,y:(-p.y*.5+.5)*innerHeight,f}}
