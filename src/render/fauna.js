// Animales: cada especie se modela con volúmenes que se funden entre sí y se mueve en la tarjeta gráfica (cuello, cabeza, cola, alas y patas con rodilla).
// Un animal son 16 números por cuadro; el pelaje sale de un tinte y un dibujo (manchas, rosetas, rayas) distinto en cada individuo.
//@exp FA,FAD,faGet,faLibre,faDib,AVES,SALT,faSusto,FAX
const FA={},FAD={}; // FA: especies ya armadas · FAD: cómo se arma cada una
// ---- movimiento, en GLSL: lo usan el material y su sombra ----
// aB: parte (0 cuerpo, 1 cuello y cabeza, 2 pata, 3 cola, 4 ala, 6 onda, 7 pata de cangrejo) + 10 × rasgo, y sus pesos · aP: ejes de giro
// iA: fase, amplitud, marcha, echado(+)/sentado(-) · iB: cuello, giro, cabeza, cadera · iC: cola x, cola y, onda, ala o estirón · iD: semilla, dibujo×64+rasgos, cría, grosor
const FAGL=`
attribute vec4 aB,aP,iA,iB,iC,iD;
vec2 faR(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c+v.y*s,v.y*c-v.x*s);}
void faG(inout vec3 p,inout vec3 n,vec2 o,float a){p.yz=o+faR(p.yz-o,a);n.yz=faR(n.yz,a);}
void faY(inout vec3 p,inout vec3 n,float z,float a){float c=cos(a),s=sin(a);p.z-=z;p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);p.z+=z;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}
void faZ(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);vec2 v=p.xy-o;p.xy=o+vec2(v.x*c-v.y*s,v.x*s+v.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void fauna(inout vec3 p,inout vec3 n){
 float rg=floor(aB.x*.1+.01),ty=floor(aB.x-rg*10.+.5),mk=mod(iD.y,64.);
 if(rg>.5&&mod(floor(mk/exp2(rg-1.)+.01),2.)<.5){p=vec3(0.,aP.x,aP.y);return;}
 float li=max(iA.w,0.),si=max(-iA.w,0.),lado=p.x<0.?-1.:1.;
 if(ty<.5)p+=n*iD.w*aB.y;
 else if(ty<1.5){float t=aB.y,h=aB.z;vec2 N=aP.xy,H=aP.zw;
  vec3 c=vec3(0.,H);p=mix(p,c+(p-c)*(1.+.42*iD.z),h);
  faG(p,n,H,iB.z*h);faY(p,n,H.y,iB.y*.5*h);
  p.yz=N+(p.yz-N)*(1.+iC.w*t);
  faG(p,n,mix(N,H,.5),iB.x*.42*smoothstep(.25,.75,t));faG(p,n,N,iB.x*.58*smoothstep(-.05,.42,t));faY(p,n,N.y,iB.y*.5*t);
  if(aB.w>.5){float e=sin(uT*1.7+iD.x*40.+lado*1.3)*sin(uT*.61+iD.x*17.);p.y+=.12*smoothstep(.75,.95,e)*(aB.w-.5);}}
 else if(ty<2.5){float k=aB.w,g1=clamp(iA.z,0.,1.),g2=clamp(iA.z-1.,0.,1.),g3=clamp(iA.z-2.,0.,1.);bool del=k<1.5;
  vec4 f4=mix(mix(mix(vec4(.25,.75,0.,.5),vec4(.5,1.,0.,.5),g1),vec4(.45,.57,0.,.12),g2),vec4(.55,.5,0.,.05),g3);
  float o=k<.5?f4.x:k<1.5?f4.y:k<2.5?f4.z:f4.w,D=mix(mix(.62,.5,g1),.38,g2),t=fract(iA.x+o),a,kn=0.;
  if(t<D)a=iA.y*(1.-2.*t/D);else{float s=3.14159*(t-D)/(1.-D);a=-iA.y*cos(s);kn=sin(s)*iA.y*mix(1.7,2.3,g2)*(del?1.:.75);}
  float w=lado*(del?1.:-1.);
  a=mix(a,del?1.3:1.12,li);kn=mix(kn,del?2.62:2.35,li);
  if(del){a=mix(a,-.62+iB.w*.35,si);kn=mix(kn,0.,si);a+=iB.w*(.7+.3*sin(uT*9.+k*2.));kn+=iB.w*1.1;}else{a=mix(a,.72,si);kn=mix(kn,-.62,si);a-=iB.w;}
  faG(p,n,aP.zw,-kn*aB.z);faG(p,n,aP.xy,a*aB.y);p.x+=lado*li*.16*aB.y*aP.x*.3;}
 else if(ty<3.5){float w=aB.y;faG(p,n,aP.xy,iC.y*w);faY(p,n,aP.y,iC.x*w*w+iC.x*.35*w);p.x+=iC.z*w*w*sin(uT*2.1-w*3.+iD.x*9.);}
 else if(ty<4.5){float s=aB.y,fo=li;
  faZ(p,n,vec2(lado*(aP.x+aP.w),aP.y),lado*iC.w*.62*smoothstep(.42,.62,s));faZ(p,n,vec2(lado*aP.x,aP.y),lado*(iC.w-.18*fo));
  if(fo>0.){float q=p.x*lado-aP.x;p.x=lado*(aP.x+q*(1.-.5*fo));vec3 r=p;p.x-=lado*aP.x;p.z-=aP.z;float an=lado*1.42*fo,c=cos(an),S=sin(an);p.xz=vec2(p.x*c+p.z*S,p.z*c-p.x*S);n.xz=vec2(n.x*c+n.z*S,n.z*c-n.x*S);
   // plegada, el ala cuelga pegada al costado
   float k=p.x*lado;p.x=lado*mix(k,k*.28+.1,fo);p.y-=fo*(k*.8+.04+.2*s*aP.w);float a2=-lado*1.15*fo,c2=cos(a2),s2=sin(a2);n.xy=vec2(n.x*c2-n.y*s2,n.x*s2+n.y*c2);p.x+=lado*aP.x;p.z+=aP.z;}}
 else if(ty<6.5){float f=p.z*aP.x-iA.x*6.2832,d=iC.z*aB.y;if(aB.w>.5){p.y+=d*sin(f);n.z-=n.y*d*aP.x*cos(f);}else{p.x+=d*sin(f);n.z-=n.x*d*aP.x*cos(f);}n=normalize(n);if(aB.z>0.){faG(p,n,aP.zw,iB.x*aB.z);faY(p,n,aP.w,iB.y*aB.z);}}
 else{float f=(iA.x+aB.w*.29+(lado>0.?.5:0.))*6.2832;p.y+=max(0.,sin(f))*.3*aB.y*iA.y*2.;p.x+=cos(f)*.3*aB.y*iA.y*lado;}
}
`;
// ---- pelaje, en GLSL: dibujos sobre el cuerpo en reposo, así no se corren al moverse ----
const FAPE=`
{float cm=clamp(-vFx.x,0.,1.);if(cm>.02){float sd=vFa.x,kd=vFa.y,lx=vOp.x<0.?-1.:1.,s=vOp.x+lx*max(0.,uFa.x-vOp.y),as=abs(s);vec2 u=vec2(vOp.z,s);vec3 c=diffuseColor.rgb,c0=c;
 float g=texture2D(uNoise,u*vec2(.09,.16)+sd).g,g2=texture2D(uNoise,u*vec2(.32,.6)+sd).b;c*=(.86+.16*g+.14*g2)*(.9+.2*texture2D(uNoise,vec2(u.x*.55,u.y*2.6)+sd).a);
 if(kd<.5){}
 else if(kd<1.5||kd>5.5&&kd<6.5){float n=texture2D(uNoise,u*uFa.y*.05+vec2(sd*3.1,sd*7.7)).r;float k=smoothstep(.485,.51,n);c=mix(c,kd<2.?uFc*(.9+.3*g):vec3(.86,.83,.77),k);}
 else if(kd<5.5&&kd>4.5){float n=texture2D(uNoise,u*.11+sd).r;float k=smoothstep(.1,.55,sin(vOp.z*uFa.z+n*5.+as*.6))*smoothstep(.1,.5,as+.35);c*=mix(1.,.5,k*.85);}
 else if(kd<4.5&&kd>3.5){float k=smoothstep(.1,.6,sin(as*uFa.z+1.))*smoothstep(uFa.w,uFa.w-.5,as);c=mix(c,c*1.9+.08,k*(1.-.0*sd));}
 else if(kd>7.5&&kd<8.5){c=mix(c,uFc,smoothstep(uFa.w+.25,uFa.w-.2,as+(g-.5)*.7));}
 else if(kd>8.5&&kd<9.5){float z=fract(vOp.z*uFa.z)-.5;float k=smoothstep(.06,.0,abs(z)*.62+as*.55-.24);c=mix(c,uFc,k);c=mix(c,c0*1.5,smoothstep(.05,.0,abs(abs(z)*.62+as*.55-.27))*.8);}
 else{vec2 q=u*uFa.z,b=floor(q),f=q-b;float F=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(b+o,vec2(127.1,311.7)),dot(b+o,vec2(269.5,183.3)))+sd*60.)*43758.5453);float d=length(o+.2+h*.6-f);if(d<F){F=d;id=h.x;}}
  if(kd<2.5){float br=texture2D(uNoise,u*.6+sd).a,so=step(id,.3),an=mix(smoothstep(.45,.4,F)*smoothstep(.2,.27,F)*smoothstep(.34,.42,br+.06),smoothstep(.27,.21,F),so);c=mix(c,c0*.76,smoothstep(.4,.28,F)*(1.-so));c=mix(c,uFc,an);}
  else if(kd<3.5)c=mix(c,vec3(.88,.82,.7),smoothstep(.24,.15,F)*smoothstep(uFa.w,uFa.w-.4,as));
  else if(kd<7.5)c=mix(c,uFc,smoothstep(.3+.12*id,.2+.1*id,F));
  else c*=mix(1.,.62,smoothstep(.36,.5,F));}
 diffuseColor.rgb=mix(diffuseColor.rgb,c,cm);}}
`;
const faSh=(s,sombra)=>{s.vertexShader=s.vertexShader.replace('void main() {',`${sombra?'uniform float uT;':'varying vec2 vFa;'}${FAGL}void main() {`);if(sombra){s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,faN=normal;fauna(transformed,faN);')}};
const faDep=(()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>faSh(s,1);m.customProgramCacheKey=()=>'faunaS';return m})();
// uFa: altura del lomo, escala de manchas, escala del dibujo, hasta dónde baja · uFc: color del dibujo
const faMat=(v,c)=>{const a={value:new THREE.Vector4(...v)},b={value:new THREE.Color(...LC(c))};return mkMat({nosnow:1,rim:.34,key:'fauna',patch:s=>{s.uniforms.uFa=a;s.uniforms.uFc=b;faSh(s);
 s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color*mix(vec3(1.),instanceColor.xyz,clamp(-aFx.x,0.,1.));vFa=vec2(iD.x,floor(iD.y/64.+.01));').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal);vec3 faP=position;fauna(faP,objectNormal);').replace('vec3 transformed=vec3(position);','vec3 transformed=faP;');
 s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec2 vFa;uniform vec4 uFa;uniform vec3 uFc;\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>'+FAPE)}})};

// ---- modelado: volúmenes que se funden (piel) y piezas sueltas (patas, orejas, cuernos, ojos) ----
const faRot=(y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return[y*c+z*s,z*c-y*s]};
const T_=0,N_=1,H_=2,A_=3,B_=4;
class Bicho{
 constructor(lo,h,k){this.lo=lo;this.h=h*(lo?1.75:1);this.k=k;this.L=[];this.P=[];this.N=[];this.C=[];this.F=[];this.B=[];this.J=[];this.I=[];this.n=[1,1,2,1];this.a=this.b=this.q=null;this.bel=null;this.ond=null}
 // volumen ovalado y volumen alargado; los que tienen x>0 salen de a pares
 o(g,x,y,z,rx,ry,rz,c,o={}){this.L.push({t:0,g,x,y,z,rx,ry,rz,c:LC(c),m:o.m==null?1:o.m,k:o.k||this.k,ca:Math.cos(o.a||0),sa:Math.sin(o.a||0)});return this}
 l(g,a,ra,b,rb,c,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];this.L.push({t:1,g,x:a[0],y:a[1],z:a[2],dx,dy,dz,q:1/(dx*dx+dy*dy+dz*dz),ra,rb,fx:o.fx||1,c:LC(c),m:o.m==null?1:o.m,k:o.k||this.k});return this}
 d1(p,x,y,z){if(p.t){x=(x-p.x)/p.fx;y-=p.y;z-=p.z;const t=clamp((x*p.dx+y*p.dy+z*p.dz)*p.q,0,1),X=x-p.dx*t,Y=y-p.dy*t,Q_=z-p.dz*t;return(Math.sqrt(X*X+Y*Y+Q_*Q_)-p.ra-(p.rb-p.ra)*t)*(p.fx<1?.5+.5*p.fx:1)}
  x-=p.x;y-=p.y;z-=p.z;const Y=y*p.ca-z*p.sa,W=z*p.ca+y*p.sa,a=x/p.rx,b=Y/p.ry,c=W/p.rz,k0=Math.sqrt(a*a+b*b+c*c),A=a/p.rx,B=b/p.ry,C=c/p.rz,k1=Math.sqrt(A*A+B*B+C*C);return k1<1e-6?-Math.min(p.rx,p.ry,p.rz):k0*(k0-1)/k1}
 d(x,y,z){x=Math.abs(x);let d=1e9;const L=this.L;for(let i=0;i<L.length;i++){const p=L[i],e=this.d1(p,x,y,z),h=p.k-Math.abs(d-e);d=h>0?(d<e?d:e)-h*h/(4*p.k):d<e?d:e}return d}
 // de volúmenes a malla: red de superficie en una grilla, corregida sobre la forma exacta
 piel(){const L=this.L,h=this.h;if(!L.length)return;let y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,xm=0;for(const p of L){const r=p.t?Math.max(p.ra,p.rb):0,ex=p.t?[p.x,p.x+p.dx].map(v=>v+r*p.fx):[p.x+p.rx],R=Math.max(p.ry||0,p.rz||0),ey=p.t?[p.y-r,p.y+p.dy-r,p.y+r,p.y+p.dy+r]:[p.y-R,p.y+R],ez=p.t?[p.z-r,p.z+p.dz-r,p.z+r,p.z+p.dz+r]:[p.z-R,p.z+R];xm=Math.max(xm,...ex);y0=Math.min(y0,...ey);y1=Math.max(y1,...ey);z0=Math.min(z0,...ez);z1=Math.max(z1,...ez)}
  const m=h*1.6;y0-=m;y1+=m;z0-=m;z1+=m;const nx=Math.ceil((xm+m)/h),ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1,V=new Float32Array((nx+1)*ny*nz);
  // lejos de la piel no hace falta mirar punto por punto
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let q=0,i=(k*ny+j)*(nx+1);q<=nx;){const f=this.d(q*h,y0+j*h,z0+k*h);let n=1+Math.max(0,Math.floor(Math.abs(f)*.6/h-.6));while(n-->0&&q<=nx){V[i++]=f;q++}}
  const val=(i,j,k)=>V[(k*ny+j)*(nx+1)+Math.abs(i-nx)],W=2*nx,id=new Int32Array(W*ny*nz).fill(-1),ci=(i,j,k)=>(k*ny+j)*W+i,e=h*.2;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=nx;i<W;i++){let n=0,x=0,y=0,z=0,any=0;const v=[];for(let c=0;c<8;c++){const f=val(i+(c&1),j+(c>>1&1),k+(c>>2));v.push(f);if(f<0)any++}if(!any||any===8)continue;
   for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const f=v[a],g=v[a|b];if(f<0===g<0)continue;const t=f/(f-g);x+=(a&1)+(b===1?t:0);y+=(a>>1&1)+(b===2?t:0);z+=(a>>2)+(b===4?t:0);n++}
   x=(i-nx+x/n)*h;y=y0+(j+y/n)*h;z=z0+(k+z/n)*h;let gx,gy,gz;for(let r=0;r<3;r++){const f=this.d(x,y,z);gx=this.d(x+e,y,z)-this.d(x-e,y,z);gy=this.d(x,y+e,z)-this.d(x,y-e,z);gz=this.d(x,y,z+e)-this.d(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(r<2){const s=clamp(f,-h*.6,h*.6);x=Math.max(0,x-gx*s);y-=gy*s;z-=gz*s}}
   id[ci(i,j,k)]=this.vp(x,y,z,gx,gy,gz);id[ci(W-1-i,j,k)]=this.vp(-x,y,z,-gx,gy,gz)}
  const Q4=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?this.I.push(a,b,c,a,c,d):this.I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<W;i++){const f=val(i,j,k)<0;if(f!==val(i+1,j,k)<0)Q4(id[ci(i,j-1,k-1)],id[ci(i,j,k-1)],id[ci(i,j,k)],id[ci(i,j-1,k)],f);if(f!==val(i,j+1,k)<0)Q4(id[ci(i-1,j,k-1)],id[ci(i-1,j,k)],id[ci(i,j,k)],id[ci(i,j,k-1)],f);if(f!==val(i,j,k+1)<0)Q4(id[ci(i-1,j-1,k)],id[ci(i,j-1,k)],id[ci(i,j,k)],id[ci(i-1,j,k)],f)}}
 // vértice de la piel: color mezclado de los volúmenes que tiene cerca y a qué hueso pertenece
 vp(x,y,z,nx,ny,nz){const c=[0,0,0],G=[0,0,0,0,0],D=[];let s=0,m=0,dm=1e9;for(const p of this.L){const d=this.d1(p,Math.abs(x),y,z);D.push(d);if(d<dm)dm=d}
  for(let i=0;i<D.length;i++){const p=this.L[i],w=Math.exp((dm-D[i])/(this.k*.16)),g=Math.exp((dm-D[i])/(this.k*.42));c[0]+=p.c[0]*w;c[1]+=p.c[1]*w;c[2]+=p.c[2]*w;m+=p.m*w;s+=w;G[p.g]+=g}
  m/=s;for(let i=0;i<3;i++)c[i]/=s;const gs=G[0]+G[1]+G[2]+G[3]+G[4];for(let i=0;i<5;i++)G[i]/=gs;
  if(this.bel){const[bc,a,b,yt]=this.bel,k=sst(a,b,ny)*sst(yt,yt-this.k*1.2,y)*m,q=LC(bc);for(let i=0;i<3;i++)c[i]+=(q[i]-c[i])*k;m*=1-k}
  if(this.pin){const r=this.pin(x,y,z,nx,ny,nz,c,m,G);if(r!=null)m=r}
  let b=[0,this.th?this.th(G,y):1,0,0],j=[0,0,0,0];const NH=G[1]+G[2],ab=G[3]>G[4]?this.a:this.b,L=Math.max(G[3],G[4]);
  if(this.ond){b=[6,this.ond.w(z),this.ond.c?this.ond.c(z):0,this.ond.v||0];j=[this.ond.k,0,this.ond.y||0,this.ond.z||0]}
  else if(NH>.3&&NH>L){const N=this.n,dy=N[2]-N[0],dz=N[3]-N[1],t=clamp(((y-N[0])*dy+(z-N[1])*dz)/(dy*dy+dz*dz),0,1);b=[1,Math.max(t,sst(.45,.8,G[2]))*sst(.3,.62,NH),sst(.3,.75,G[2]),0];j=N}
  else if(L>.35&&ab){b=[2,sst(ab[0]+this.k*.4,ab[4],y)*sst(.35,.68,L),0,(ab===this.a?0:2)+(x<0?1:0)];j=ab}
  return this.v(x,y,z,nx,ny,nz,c,m,0,b,j)}
 v(x,y,z,nx,ny,nz,c,m,gl,b,j){const ao=.8+.2*sst(-1,.25,ny);this.P.push(x,y,z);this.N.push(nx,ny,nz);this.C.push(c[0]*ao,c[1]*ao,c[2]*ao);this.F.push(m>0?-m:m===0?0:-m,gl);this.B.push(b[0],b[1],b[2],b[3]);this.J.push(j[0],j[1],j[2],j[3]);return this.P.length/3-1}
 // huesos para las piezas sueltas
 bh(f=0){return[[1+10*f,1,1,0],this.n]} bn(t,f=0){return[[1+10*f,t,0,0],this.n]} ba(w,k=0){return[[2,1,w,k],this.a]} bb(w,k=0){return[[2,1,w,2+k],this.b]} bt(f=0,w=1){return[[10*f,w,0,0],f?[this.n[0],this.n[1],0,0]:[0,0,0,0]]}
 bq(t){return[[3,t,0,0],[this.q[0],this.q[1],0,0]]}
 // tubo por una lista de puntos [x,y,z,radio,radio2,color]; o: s lados, r eje ancho, m espejo, c0 y c1 tapas, k pelaje, gl brillo
 t(pts,c,hue,o={}){if(o.cr&&!this.lo){const q=[],n=o.cr,H=hue,N1=pts.length;for(let i=0;i<N1-1;i++)for(let j=0;j<n;j++){const t=j/n,P=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(N1-1,i+2)]],v=[];for(let d=0;d<5;d++){const f=P.map(p=>d===4&&p[4]==null?p[3]:p[d]);v.push(.5*(2*f[1]+(f[2]-f[0])*t+(2*f[0]-5*f[1]+4*f[2]-f[3])*t*t+(3*f[1]-f[0]-3*f[2]+f[3])*t*t*t))}v[3]=Math.max(.004,v[3]);v[4]=Math.max(.004,v[4]);if(pts[i][5])v[5]=pts[i][5];q.push(v)}q.push(pts[N1-1]);pts=q}const L=pts.length,s=o.s||(this.lo?5:8),rf=o.r||[1,0,0],H=typeof hue==='function'?hue:()=>hue,cl=pts.map(p=>LC(p[5]||c)),K=o.k==null?1:o.k;
  for(const e of o.m?[1,-1]:[1]){const R=[];for(let i=0;i<L;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(L-1,i+1)];let T=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const tl=Math.hypot(...T)||1;T=T.map(v=>v/tl);let dt=rf[0]*T[0]+rf[1]*T[1]+rf[2]*T[2],X=[rf[0]-T[0]*dt,rf[1]-T[1]*dt,rf[2]-T[2]*dt];const xl=Math.hypot(...X)||1;X=X.map(v=>v/xl);const Y=[T[1]*X[2]-T[2]*X[1],T[2]*X[0]-T[0]*X[2],T[0]*X[1]-T[1]*X[0]],ra=Math.max(.004,p[3]),rb=Math.max(.004,p[4]==null?p[3]:p[4]),sl=-(b[3]-a[3])/tl,q=H(i/(L-1),i,e<0?1:0),r=[];
    for(let j=0;j<s;j++){const an=(j+(o.g||0))/s*6.2832,cs=Math.cos(an),sn=Math.sin(an);let n0=[0,1,2].map(d=>X[d]*cs/ra+Y[d]*sn/rb);const nl=Math.hypot(...n0)||1;n0=n0.map((v,d)=>v/nl+T[d]*sl);const n2=Math.hypot(...n0)||1;r.push(this.v((p[0]+X[0]*cs*ra+Y[0]*sn*rb)*e,p[1]+X[1]*cs*ra+Y[1]*sn*rb,p[2]+X[2]*cs*ra+Y[2]*sn*rb,n0[0]/n2*e,n0[1]/n2,n0[2]/n2,cl[i],K,o.gl||0,q[0],q[1]))}
    R.push(r);if(i&&!o.sep)for(let j=0;j<s;j++){const a0=R[i-1][j],b0=R[i-1][(j+1)%s],c0=R[i][(j+1)%s],d0=r[j];e>0?this.I.push(a0,b0,d0,b0,c0,d0):this.I.push(a0,d0,b0,b0,d0,c0)}
    if(i===0&&o.c0||i===L-1&&o.c1){const g=i?1:-1,cc=this.v(p[0]*e,p[1],p[2],T[0]*g*e,T[1]*g,T[2]*g,cl[i],K,o.gl||0,q[0],q[1]),r2=r.map(v=>{const w=v*3,vc=this.v(this.P[w],this.P[w+1],this.P[w+2],T[0]*g*e,T[1]*g,T[2]*g,cl[i],K,o.gl||0,q[0],q[1]);return vc});for(let j=0;j<s;j++){const x=r2[j],y=r2[(j+1)%s];(g>0)===(e>0)?this.I.push(cc,x,y):this.I.push(cc,y,x)}}}}return this}
 // bola ovalada
 e(x,y,z,rx,ry,rz,c,hue,o={}){const w=this.lo?5:o.w||9,h=this.lo?3:o.h||6,C=LC(c),K=o.k==null?0:o.k,ca=Math.cos(o.a||0),sa=Math.sin(o.a||0),cz=Math.cos(o.z||0),sz=Math.sin(o.z||0);for(const e of o.m?[1,-1]:[1]){const q=typeof hue==='function'?hue(0,0,e<0?1:0):hue,R=[];for(let j=0;j<=h;j++){const p=j/h*Math.PI,r=[];for(let i=0;i<w;i++){const a=i/w*6.2832,nx=Math.sin(p)*Math.cos(a),ny=Math.cos(p),nz=Math.sin(p)*Math.sin(a);let X=nx*rx,Y=ny*ry,Q_=nz*rz,mx=nx/rx,my=ny/ry,mz=nz/rz;[X,Y]=[X*cz-Y*sz,X*sz+Y*cz];[mx,my]=[mx*cz-my*sz,mx*sz+my*cz];[Y,Q_]=[Y*ca+Q_*sa,Q_*ca-Y*sa];[my,mz]=[my*ca+mz*sa,mz*ca-my*sa];const l=Math.hypot(mx,my,mz);r.push(this.v((x+X)*e,y+Y,z+Q_,mx/l*e,my/l,mz/l,C,K,o.gl||0,q[0],q[1]))}R.push(r);if(j)for(let i=0;i<w;i++){const a=R[j-1][i],b=R[j-1][(i+1)%w],c=r[(i+1)%w],d=r[i];e>0?this.I.push(a,b,d,b,c,d):this.I.push(a,d,b,b,d,c)}}}return this}
 // ojos: globo oscuro con brillo; con iris para los que cazan. Párpado escondido que tapa al dormir
 ojo(x,y,z,r,c='#8a6a48',iris){const h=this.bh(),l=Math.hypot(.8,.18,.56),d=[.8/l,.18/l,.56/l];this.e(x,y,z,r,r*1.08,r,iris||'#140c08',h,{m:1,gl:iris?.25:.5,w:this.lo?5:8,h:this.lo?4:6});if(this.lo)return this;
  if(iris)this.e(x+d[0]*r*.5,y+d[1]*r*.4,z+d[2]*r*.5,r*.62,r*.72,r*.62,'#0c0806',h,{m:1,gl:.4,w:7,h:5});const f=iris?.92:.72;this.e(x+d[0]*r*f*.92,y+d[1]*r*f+r*.42,z+d[2]*r*f+r*.16,r*.24,r*.24,r*.24,'#ffffff',h,{m:1,w:5,h:4});
  this.e(x,y,z,r*1.13,r*1.2,r*1.13,c,this.bh(5),{m:1,k:1,w:7,h:5});return this}
 // oreja: hoja gruesa con el interior de otro color. b base, p punta, w ancho, f hacia dónde mira
 oreja(b,p,w,c,ci,o={}){const h=this.bh();h[0][3]=o.mv==null?1:o.mv;const f=o.f||[.35,0,1],q=t=>[b[0]+(p[0]-b[0])*t,b[1]+(p[1]-b[1])*t+(o.cv||0)*Math.sin(t*3.14),b[2]+(p[2]-b[2])*t],W=[[0,.6],[.3,.98],[.62,.92],[.86,.56],[1,.08]],l=[p[0]-b[0],p[1]-b[1],p[2]-b[2]],ax=[l[1]*f[2]-l[2]*f[1],l[2]*f[0]-l[0]*f[2],l[0]*f[1]-l[1]*f[0]];
  this.t(W.map(([t,k])=>[...q(t),w*k,w*k*.3]),c,h,{m:1,r:ax,s:this.lo?4:7});if(!this.lo&&ci)this.t(W.map(([t,k])=>{const v=q(.08+t*.84);return[v[0]+f[0]*w*.2,v[1]+f[1]*w*.2,v[2]+f[2]*w*.2,w*k*.66,w*k*.14]}),ci,h,{m:1,r:ax,s:5,k:0});return this}
 // pata: lista de puntos de arriba a abajo, ki = cuál es la rodilla o el corvejón. pie: 'casco', 'pezuña', 'garra'
 pata(del,pts,ki,c,pie,o={}){const w=i=>i<ki?0:i===ki?.5:1,hu=(t,i,k)=>del?this.ba(w(i),k):this.bb(w(i),k),P=this.lo?pts.filter((p,i)=>i===0||i===ki||i===pts.length-1):pts,K0=this.lo?i=>w([0,ki,pts.length-1][i]):w;if(!o.suelta){const a=pts[0],b=pts[1];this.l(del?A_:B_,[a[0],a[1],a[2]],a[3]*1.1,[b[0],b[1],b[2]],b[3]*1.02,c,{m:o.k==null?1:o.k})}this.t(P.map((q,i)=>i?q:[q[0],q[1],q[2],q[3]*.7]),c,(t,i,k)=>del?this.ba(K0(i),k):this.bb(K0(i),k),{m:1,s:this.lo?5:8,k:o.k});
  const u=pts[pts.length-1],f=(t,i,k)=>del?this.ba(1,k):this.bb(1,k),r=u[3],y=u[1],z=u[2],x=u[0],pc=o.pc||'#2e2520';
  if(pie==='casco')this.t([[x,y+.06,z,r*1.12],[x,y*.5,z+.05,r*1.3],[x,0,z+.1,r*1.5]],pc,f,{m:1,k:0,gl:.12,c1:1,s:this.lo?5:8});
  else if(pie==='pezuña'){if(this.lo)this.t([[x,y+.04,z,r*1.1],[x,0,z+.1,r*1.35]],pc,f,{m:1,k:0,s:5});else for(const s of[-1,1])this.t([[x+s*r*.48,y+.06,z,r*.62,r*.8],[x+s*r*.58,y*.45,z+.07,r*.62,r*.95],[x+s*r*.5,0,z+.14,r*.5,r*1.05]],pc,f,{m:1,k:0,gl:.12,c1:1,s:6})}
  else if(pie==='garra'){const R=o.R||r*1.5;this.e(x,R*.52,z+R*.42,R*.95,R*.56,R*1.25,o.fc||c,f,{m:1,k:o.fk==null?1:o.fk,w:this.lo?6:9,h:this.lo?4:6});if(!this.lo)for(let i=-1;i<2;i++)this.e(x+i*R*.52,R*.34,z+R*1.3-Math.abs(i)*R*.14,R*.32,R*.32,R*.42,o.fc||c,f,{m:1,k:o.fk==null?1:o.fk,w:6,h:4});if(!this.lo&&o.un)for(let i=-1;i<2;i++)this.t([[x+i*R*.52,R*.3,z+R*1.55,R*.11],[x+i*R*.52,R*.1,z+R*(1.75+o.un),.01]],o.un>.3?'#e8dcc4':'#2a221c',f,{m:1,k:0,s:4})}return this}
 geo(){this.piel();const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));A('position',this.P,3);A('normal',this.N,3);A('color',this.C,3);A('aFx',this.F,2);A('aB',this.B,4);A('aP',this.J,4);g.setIndex(this.I);return g}}

// ---- especies ----
// cada una: arma(S) modela, y los datos de cómo se mueve y qué pelajes tiene
// h tamaño de grilla · k cuánto se funden · yt lomo · man/dib/baj escalas del dibujo · pc color del dibujo · pel: [tinte, dibujo, peso]
// l alto de pata · z largo · ca bajada al echarse · tr/ga velocidad en que trota y galopa · cola [reposo, vaivén]
const FAN=['deer','reindeer','rabbit','boar','goat','camel','monkey','wolf','bear','jaguar','snake','croc','shark','crab','sheep','cow','chick','dog','horse','pig','llama','duck','bufalo','cat'];
Object.assign(FAD,{
 horse:{h:.25,k:.55,yt:5.2,man:.8,cap:30,pel:[['#8a5128',0,3],['#5b3118',0,2],['#2c2320',0,1.4],['#c98f52',0,1.4],['#efe9dd',0,.9],['#9a9691',0,1],['#a4622f',6,1.2]],l:3.75,z:3.1,ca:2.55,cola:[.7,.35],voz:'relincho',arma(S){const c='#ffffff',o='#8d8580';S.n=[4,1.55,6.55,2.62];S.a=[3.75,1.3,1.85,1.42,2.75];S.b=[4.05,-1.5,1.85,-2.02,2.85];S.q=[4.75,-2.25];
  S.o(T_,0,4.1,.1,.98,1.06,1.65,c).o(T_,0,4.3,-1.35,.96,1,1,c).o(T_,0,4.05,1.35,.8,1,.8,c).o(T_,0,4.75,.8,.42,.5,.9,c).o(A_,.46,3.75,1.3,.46,1,.62,c).o(B_,.5,3.75,-1.55,.5,1.12,.78,c,{a:.12}).l(N_,[0,4.4,1.55],.86,[0,6.4,2.5],.43,c,{fx:.62}).o(H_,0,6.82,2.72,.35,.34,.44,c).o(H_,0,6.5,2.84,.3,.46,.42,c,{k:.3}).l(H_,[0,6.7,2.98],.34,[0,5.78,3.95],.265,c,{k:.3}).o(H_,0,5.62,4.08,.285,.25,.29,o,{k:.2});
  S.pata(1,[[.52,3.1,1.35,.36],[.5,2.4,1.42,.26],[.5,1.85,1.45,.24],[.5,1.2,1.42,.155],[.5,.62,1.42,.2],[.5,.4,1.5,.19]],2,c,'casco').pata(0,[[.55,3.1,-1.6,.42],[.54,2.4,-1.9,.27],[.53,1.85,-2.04,.23],[.52,1.2,-1.92,.165],[.52,.62,-1.82,.2],[.52,.4,-1.72,.19]],2,c,'casco');
  const cr='#30241e',M=[[7.18,2.72,.1,.2],[7.02,2.36,.13,.42],[6.6,2.02,.15,.55],[6.05,1.72,.15,.58],[5.5,1.34,.14,.5],[5.05,.9,.1,.25],[4.95,.6,.03,.05]];S.t(M.map(m=>[.1,m[0]-.12,m[1],m[2]*1.3,m[3]]),cr,(t)=>t<.05?S.bh():S.bn(clamp(1.05-t*1.15,0,1)),{k:.55,s:S.lo?4:7}).t([[0,7.2,2.75,.16,.16],[.03,6.95,3.22,.2,.1],[.05,6.45,3.4,.04]],cr,S.bh(),{k:.55,s:5});
  S.t([[0,4.75,-2.2,.17],[0,4.62,-2.62,.24],[0,4,-2.98,.36],[0,2.9,-3.06,.4],[0,1.9,-2.96,.3],[0,1.25,-2.85,.03]],cr,t=>S.bq(t),{cr:2,k:.55});
  S.oreja([.2,7.05,2.6],[.27,7.72,2.66],.17,c,'#6a5048').ojo(.315,6.74,3.08,.125,c);if(!S.lo)S.e(.17,5.66,4.33,.06,.08,.055,'#1c1512',S.bh(),{m:1,w:5,h:4});montura(S,[0,5.02,.1,1.04,.95],'#a8432e')}},
 cow:{h:.27,k:.6,yt:4.85,man:1,pc:'#2b201b',cap:40,pel:[['#f6f2ea',1,3],['#a9683c',0,1.6],['#5a3826',6,1],['#e3c79c',0,1],['#f2ece0',1,1.2]],l:3.5,z:3,ca:2.35,cola:[0,.35],voz:'mugido',arma(S){const c='#ffffff',r='#f2b3a6';S.n=[3.75,1.6,4.75,2.95];S.a=[3.35,1.3,1.55,1.36,2.5];S.b=[3.6,-1.55,1.65,-1.95,2.5];S.q=[4.55,-2.35];
  S.o(T_,0,3.5,-.1,1.2,1.2,1.95,c).o(T_,0,3.8,-1.55,1.04,.98,.95,c).o(T_,0,3.35,1.4,.95,1.15,.9,c).o(T_,0,4.3,.9,.5,.45,1.1,c).o(T_,.55,4.42,-1.65,.3,.26,.36,c).o(A_,.6,3.2,1.35,.46,.95,.6,c).o(B_,.62,3.25,-1.6,.5,1.1,.75,c).l(N_,[0,3.95,1.8],.86,[0,4.6,2.8],.62,c,{fx:.74}).o(N_,0,3.1,2.15,.2,.62,.55,c).o(H_,0,4.85,3.12,.56,.5,.55,c).l(H_,[0,4.65,3.25],.48,[0,4.02,4.05],.4,c).o(H_,0,3.88,4.28,.5,.38,.36,r,{m:0,k:.25});
  S.pata(1,[[.62,2.75,1.35,.42],[.6,2,1.4,.3],[.6,1.55,1.42,.3],[.6,1,1.38,.21],[.6,.55,1.38,.26],[.6,.34,1.42,.25]],2,c,'pezuña').pata(0,[[.66,2.8,-1.65,.5],[.64,2.1,-1.88,.32],[.63,1.62,-2,.29],[.62,1.05,-1.88,.22],[.62,.55,-1.8,.26],[.62,.34,-1.74,.25]],2,c,'pezuña');
  S.t([[0,4.55,-2.3,.13],[0,4.35,-2.62,.1],[0,3.3,-2.72,.08],[0,2.3,-2.7,.08],[0,2,-2.7,.2,.2,'#33261f'],[0,1.55,-2.68,.17,.17,'#33261f'],[0,1.3,-2.68,.02,.02,'#33261f']],c,t=>S.bq(t),{cr:2,s:S.lo?4:6});
  S.oreja([.48,4.98,3],[1.28,4.86,2.86],.24,c,'#e8a89a',{f:[.1,-.15,1]}).t([[.36,5.2,3,.13],[.72,5.42,3.06,.11],[.98,5.72,3.16,.075],[1.02,6,3.24,.01]],'#e9dfc8',S.bh(2),{m:1,k:0,cr:2,gl:.2,s:S.lo?4:6}).ojo(.5,4.72,3.55,.14,c);if(!S.lo){S.e(.22,3.95,4.58,.08,.06,.05,'#5a2f2a',S.bh(),{m:1,w:5,h:4});S.o(H_,0,5.26,3.18,.26,.2,.24,'#ffffff')}
  S.e(0,2.28,-1.15,.46,.4,.52,r,[[60,0,0,0],[2.6,-1.15,0,0]]);if(!S.lo)for(const z of[-1.35,-.95])S.t([[.2,2.05,z,.09],[.2,1.72,z,.05]],r,[[60,0,0,0],[2.6,-1.15,0,0]],{m:1,k:0,s:5});cencerro(S,[3.35,2.35],.62,.74)}},
 bufalo:{h:.27,k:.6,yt:4.6,cap:24,pel:[['#4d443d',0,3],['#5e5248',0,1],['#3b332e',0,2]],l:2.9,z:3,ca:1.95,cola:[0,.3],voz:'mugido',arma(S){const c='#ffffff',d='#8a817a';S.n=[3.2,1.6,3.75,2.9];S.a=[2.8,1.25,1.3,1.3,2.05];S.b=[3,-1.5,1.4,-1.8,2.05];S.q=[3.9,-2.3];
  S.o(T_,0,3.05,-.15,1.38,1.28,2,c).o(T_,0,3.6,.8,.95,.95,1.15,c).o(T_,0,3.2,-1.55,1.12,1,.9,c).o(A_,.72,2.8,1.25,.5,.95,.65,c).o(B_,.7,2.8,-1.55,.55,1.05,.78,c).l(N_,[0,3.3,1.7],1,[0,3.6,2.7],.72,c,{fx:.8}).o(H_,0,3.85,3,.62,.56,.6,c).l(H_,[0,3.65,3.1],.54,[0,3.05,3.95],.42,c).o(H_,0,2.92,4.12,.5,.38,.36,'#38302b',{m:0,k:.25});
  S.pata(1,[[.74,2.3,1.25,.5],[.72,1.7,1.3,.36],[.72,1.3,1.32,.35],[.72,.85,1.28,.27],[.72,.36,1.32,.31]],2,d,'pezuña').pata(0,[[.76,2.3,-1.55,.55],[.74,1.75,-1.75,.38],[.72,1.38,-1.84,.34],[.72,.9,-1.72,.28],[.72,.36,-1.62,.31]],2,d,'pezuña');
  S.t([[0,3.9,-2.25,.14],[0,3.6,-2.55,.1],[0,2.4,-2.6,.08],[0,1.8,-2.58,.2],[0,1.3,-2.56,.03]],d,t=>S.bq(t),{cr:2,s:S.lo?4:6});
  const cu='#b9ae97';S.t([[.32,4.2,2.95,.27,.2],[.95,4.28,2.75,.27,.17],[1.6,4.2,2.35,.23,.14],[2,4.35,1.85,.16,.1],[1.95,4.62,1.4,.02]],cu,S.bh(2),{m:1,k:0,cr:2,gl:.18,r:[0,1,0]});
  S.oreja([.52,3.7,2.85],[1.2,3.4,2.72],.2,c,'#6d5a50',{f:[.1,-.2,1]}).ojo(.565,3.78,3.4,.15,c);S.o(H_,0,4.28,2.98,.4,.22,.35,d);cencerro(S,[2.75,2.2],.8,.95)}},
 sheep:{h:.21,k:.36,yt:3.2,cap:40,pel:[['#f6f1e4',0,6],['#e2d5bd',0,1.5],['#574a41',0,.8]],l:1.75,z:1.9,ca:1.05,cola:[.2,.25],voz:'balido',lana:1,arma(S){const w='#ffffff',f='#40362f';S.n=[2.2,.95,2.7,1.45];S.a=[1.75,.7,.82,.72,1.3];S.b=[1.8,-.75,.88,-.92,1.3];S.q=[2.5,-1.3];
  S.o(T_,0,2.15,-.05,.92,.86,1.3,w);const r=rng(9);for(let i=0;i<30;i++){const u=(i+.5)/30,z=1.02-u*2.12,a=(i*2.4)%3.1416*.86,s=Math.sqrt(1-Math.pow(z/1.72,2)),q=.3+r()*.13;S.o(T_,Math.sin(a)*.74*s,2.16+Math.cos(a)*.7*s,z,q,q,q,i%3?'#fff8ea':w,{k:.07})}
  S.l(N_,[0,2.5,1],.5,[0,2.85,1.4],.42,w,{fx:.9}).o(H_,0,3.08,1.42,.36,.28,.32,w,{k:.08}).o(H_,.16,3.14,1.62,.2,.18,.2,w,{k:.06}).o(H_,0,2.82,1.72,.33,.36,.34,f,{m:0,k:.1}).l(H_,[0,2.74,1.86],.27,[0,2.36,2.3],.2,f,{m:0,k:.2});
  S.pata(1,[[.42,1.6,.72,.2],[.42,.85,.74,.15],[.42,.28,.74,.13]],1,f,'pezuña',{k:0,pc:'#1d1815'}).pata(0,[[.44,1.6,-.78,.22],[.44,.92,-.94,.16],[.44,.28,-.82,.13]],1,f,'pezuña',{k:0,pc:'#1d1815'});
  S.t([[0,2.55,-1.35,.22],[0,2.3,-1.62,.2],[0,1.95,-1.68,.12],[0,1.8,-1.66,.02]],w,t=>S.bq(t));S.oreja([.3,2.85,1.55],[.85,2.66,1.5],.15,f,'#7a5f55',{f:[.1,-.2,1]});S.ojo(.29,2.82,1.88,.095,f);
  S.t([[.28,3.02,1.4,.13],[.6,3.1,1.12,.13],[.78,2.8,.98,.12],[.72,2.52,1.2,.1],[.66,2.55,1.5,.07],[.78,2.68,1.68,.015]],'#d8c9a4',S.bh(1),{m:1,k:0,cr:2,s:S.lo?4:7});S.th=(G,y)=>sst(1.3,1.9,y)*8}},
 goat:{h:.2,k:.34,yt:3,man:1.4,cap:34,pel:[['#f3ede0',0,3],['#8a5c3a',0,1.4],['#6d625a',0,1],['#a87b4f',6,2],['#3b322d',6,1]],l:2.05,z:1.8,ca:1.3,cola:[0,.3],voz:'balido',arma(S){const c='#ffffff';S.n=[2.3,.95,3.3,1.5];S.a=[2,.78,1,.82,1.55];S.b=[2.1,-.8,1.05,-1.05,1.55];S.q=[2.75,-1.25];
  S.o(T_,0,2.25,-.05,.62,.68,1.2,c).o(T_,0,2.4,-.85,.58,.56,.55,c).o(T_,0,2.25,.8,.52,.68,.5,c).o(A_,.3,2,.8,.28,.62,.36,c).o(B_,.32,2.05,-.85,.3,.66,.46,c).l(N_,[0,2.6,1],.48,[0,3.3,1.45],.32,c,{fx:.72}).o(H_,0,3.45,1.58,.3,.3,.36,c).l(H_,[0,3.35,1.7],.27,[0,2.98,2.2],.18,c);
  S.pata(1,[[.33,1.65,.8,.2],[.33,1,.84,.15],[.33,.6,.82,.11],[.33,.26,.84,.12]],1,c,'pezuña').pata(0,[[.35,1.7,-.88,.25],[.35,1.1,-1.08,.15],[.35,.6,-.98,.11],[.35,.26,-.92,.12]],1,c,'pezuña');
  S.t([[0,2.72,-1.2,.13],[0,2.98,-1.42,.15],[0,3.2,-1.5,.03]],c,t=>S.bq(t),{s:5}).oreja([.24,3.52,1.5],[.78,3.3,1.42],.14,c,'#d8a498',{f:[.1,-.1,1]}).ojo(.255,3.5,1.8,.085,c,'#d8a83a');
  S.t([[.13,3.68,1.52,.11],[.2,4.15,1.36,.1],[.3,4.5,.98,.08],[.4,4.55,.55,.05],[.46,4.4,.25,.01]],'#a8977a',S.bh(2),{m:1,k:0,cr:2,gl:.12,s:S.lo?4:6}).t([[0,2.9,2,.1],[0,2.62,2.02,.1],[0,2.32,1.95,.015]],c,S.bh(2),{s:5});cencerro(S,[2.45,1.25],.42,.5)}},
 camel:{h:.27,k:.52,yt:7.6,cap:24,pel:[['#cf9f60',0,3],['#b98449',0,1.5],['#e2c08c',0,1.2]],l:4.7,z:3,ca:3.5,cola:[0,.3],voz:'gruñido',arma(S){const c='#ffffff',d='#cbb59a',p='#a58463';S.n=[4.9,1.7,7.7,3.55];S.a=[4.6,1.35,2.35,1.42,3.6];S.b=[4.8,-1.45,2.4,-1.75,3.7];S.q=[5.4,-2];
  S.o(T_,0,5.05,0,1.05,1.1,1.95,c).o(T_,0,5,-1.45,.88,.95,.75,c).o(T_,0,4.9,1.35,.85,1.05,.8,c).o(T_,0,6.4,-.72,.55,1.05,.62,c,{k:.35}).o(T_,0,6.35,.75,.55,.95,.58,c,{k:.35}).o(T_,0,7.25,-.72,.26,.24,.28,p,{k:.2}).o(T_,0,7.1,.75,.26,.24,.28,p,{k:.2}).o(A_,.48,4.5,1.3,.42,1.05,.55,c).o(B_,.5,4.5,-1.5,.46,1.15,.62,c)
   .l(N_,[0,4.9,1.7],.72,[0,5,2.75],.52,c,{fx:.8}).l(N_,[0,5,2.75],.52,[0,7.3,3.4],.36,c,{fx:.85}).o(N_,0,4.35,2.35,.18,.5,.5,p).o(H_,0,7.72,3.62,.36,.38,.46,c).l(H_,[0,7.68,3.75],.33,[0,7.32,4.55],.25,c).o(H_,0,7.2,4.68,.27,.25,.25,d,{k:.2}).o(H_,0,8.02,3.5,.24,.2,.26,p,{k:.2});
  S.pata(1,[[.52,3.9,1.35,.34],[.52,2.9,1.42,.25],[.52,2.35,1.46,.31],[.52,1.5,1.42,.18],[.52,.6,1.42,.2],[.52,.3,1.46,.22]],2,c,'garra',{R:.36}).pata(0,[[.55,3.9,-1.5,.42],[.54,3,-1.68,.26],[.54,2.4,-1.78,.29],[.54,1.5,-1.66,.18],[.54,.6,-1.6,.2],[.54,.3,-1.55,.22]],2,c,'garra',{R:.36});
  S.t([[0,5.45,-1.95,.14],[0,5.1,-2.25,.1],[0,3.9,-2.32,.08],[0,3.5,-2.3,.16],[0,3,-2.28,.02]],c,t=>S.bq(t),{s:5}).oreja([.24,8,3.4],[.42,8.35,3.32],.13,c,'#8a6a50').ojo(.34,7.82,3.92,.125,c);if(!S.lo)S.t([[0,7.42,3.62,.44,.5],[0,7.4,3.68,.44,.5]],'#a8432e',S.bh(3),{k:0,c0:0});fardos(S,5.35,.02,1.12,'#b5533a','#d8a23a')}},
 llama:{h:.23,k:.4,yt:3.9,cap:30,man:1.2,pel:[['#f1e7d2',0,3],['#a8764a',0,1.3],['#e6d3b0',6,1.4],['#5b4636',0,.8],['#c9b092',0,1]],l:2.35,z:1.9,ca:1.5,cola:[.2,.25],voz:'balido',lana:.6,arma(S){const w='#ffffff',d='#d8c9b2';S.n=[3,1,5,1.7];S.a=[2.3,.75,1.15,.8,1.75];S.b=[2.4,-.8,1.2,-1,1.75];S.q=[3.3,-1.35];
  S.o(T_,0,2.85,-.05,.84,.84,1.3,w).o(T_,.32,3.2,-.65,.5,.48,.55,w,{k:.18}).o(T_,.32,3.2,.35,.5,.48,.55,w,{k:.18}).o(T_,.4,2.6,-.2,.46,.48,.8,w,{k:.18}).o(A_,.36,2.35,.8,.34,.7,.42,w).o(B_,.38,2.35,-.85,.38,.72,.5,w).l(N_,[0,3.1,.95],.6,[0,4.9,1.6],.36,w).o(N_,0,3.95,1.38,.44,.42,.42,w,{k:.18}).o(N_,0,4.5,1.52,.4,.36,.38,w,{k:.18}).o(H_,0,5.2,1.75,.33,.34,.36,w).o(H_,0,5.48,1.7,.27,.22,.28,w,{k:.12}).l(H_,[0,5.12,1.9],.26,[0,4.92,2.32],.215,d);
  S.pata(1,[[.4,1.9,.78,.27],[.4,1.15,.8,.2],[.4,.6,.78,.15],[.4,.28,.8,.15]],1,w,'pezuña').pata(0,[[.42,1.9,-.88,.32],[.42,1.22,-1.02,.21],[.42,.6,-.92,.15],[.42,.28,-.88,.15]],1,w,'pezuña');
  S.t([[0,3.25,-1.25,.24],[0,3.4,-1.6,.26],[0,3.1,-1.85,.2],[0,2.8,-1.9,.03]],w,t=>S.bq(t)).t([[.17,5.45,1.62,.09,.08],[.27,5.85,1.6,.12,.09],[.27,6.12,1.68,.02]],w,S.bh(),{m:1,s:S.lo?4:6}).ojo(.28,5.28,1.95,.1,w);fardos(S,3.35,-.1,.82,'#c8402f','#2f7fa8')}},
 deer:{h:.22,k:.42,yt:4.4,cap:40,dib:1.9,baj:1.35,pel:[['#b8733e',0,3],['#a5642f',0,2],['#c9854c',3,1.6]],l:3,z:2,ca:2,cola:[1.7,.25],voz:null,arma(S){const c='#ffffff',b='#fbeedb';S.n=[3.3,1.05,5.3,1.95];S.a=[2.95,.95,1.5,1.02,2.35];S.b=[3.15,-1.05,1.6,-1.45,2.4];S.q=[3.95,-1.6];S.bel=[b,-.35,-.8,3.1];
  S.o(T_,0,3.35,0,.7,.76,1.35,c).o(T_,0,3.55,-1,.66,.7,.7,c).o(T_,0,3.35,.95,.56,.76,.55,c).o(T_,0,3.55,-1.62,.34,.4,.22,b,{m:0,k:.18}).o(A_,.32,3,.95,.28,.75,.4,c).o(B_,.36,3.05,-1.08,.33,.85,.55,c).l(N_,[0,3.65,1.15],.54,[0,5.1,1.85],.32,c,{fx:.76}).o(N_,0,4.5,1.95,.16,.42,.16,b,{m:0,k:.2}).o(H_,0,5.38,2.05,.36,.36,.42,c).l(H_,[0,5.28,2.2],.29,[0,4.95,2.85],.175,c).o(H_,0,5.02,2.72,.17,.13,.24,b,{m:0,k:.15}).o(H_,0,4.96,3,.12,.1,.1,'#2a1c16',{m:0,k:.06});
  S.pata(1,[[.35,2.5,.98,.25],[.34,1.85,1.02,.16],[.34,1.5,1.04,.155],[.34,.95,1,.1],[.34,.5,1,.13],[.34,.28,1.04,.11]],2,c,'pezuña').pata(0,[[.38,2.5,-1.12,.33],[.36,1.95,-1.36,.18],[.36,1.62,-1.48,.15],[.35,1,-1.36,.1],[.35,.5,-1.26,.13],[.35,.28,-1.2,.11]],2,c,'pezuña');
  S.t([[0,3.98,-1.55,.14,.12],[0,3.95,-1.85,.2,.13],[0,3.6,-2.05,.14,.1],[0,3.4,-2.08,.02]],b,t=>S.bq(t),{k:0,s:6}).oreja([.27,5.6,1.9],[.92,5.92,1.72],.2,c,'#f0c8b0',{f:[.25,-.1,1],cv:.08}).ojo(.315,5.42,2.38,.125,c);
  const cu='#d9c39a',M=S.bh(1),g={m:1,k:0,cr:2,s:S.lo?4:6};S.t([[.16,5.68,1.95,.1],[.42,6.3,1.72,.09],[.85,6.95,1.62,.08],[1.05,7.6,1.85,.06],[.95,8.05,2.15,.01]],cu,M,g).t([[.34,6.12,1.8,.07],[.38,6.45,2.2,.055],[.42,6.85,2.38,.01]],cu,M,g).t([[.8,6.88,1.62,.065],[1.3,7.35,1.45,.05],[1.45,7.8,1.5,.01]],cu,M,g)}},
 reindeer:{h:.24,k:.48,yt:4.3,cap:40,pel:[['#8b7660',0,3],['#a08b74',0,2],['#6d5b4b',0,1.5]],l:2.75,z:2.2,ca:1.8,cola:[.9,.2],voz:'gruñido',arma(S){const c='#ffffff',b='#efe7d8',d='#a89a8c';S.n=[3.2,1.2,4.5,2.35];S.a=[2.8,1,1.35,1.08,2.1];S.b=[2.95,-1.15,1.45,-1.5,2.15];S.q=[3.7,-1.75];S.bel=[b,-.4,-.85,2.8];
  S.o(T_,0,3.2,0,.86,.9,1.5,c).o(T_,0,3.3,-1.1,.8,.82,.75,c).o(T_,0,3.3,1,.76,.92,.65,c).o(A_,.42,2.8,1,.34,.75,.46,c).o(B_,.46,2.85,-1.2,.4,.85,.6,c).l(N_,[0,3.6,1.35],.7,[0,4.4,2.2],.45,b,{fx:.75,m:0}).o(N_,0,3.05,1.85,.22,.62,.42,b,{m:0}).o(H_,0,4.62,2.45,.4,.4,.45,c).l(H_,[0,4.5,2.6],.35,[0,4.05,3.3],.26,c).o(H_,0,3.95,3.45,.25,.22,.2,'#5a4a40',{m:0,k:.16});
  S.pata(1,[[.44,2.3,1.02,.3],[.43,1.7,1.08,.2],[.43,1.35,1.1,.19],[.43,.85,1.05,.14],[.43,.3,1.1,.16]],2,d,'pezuña').pata(0,[[.48,2.3,-1.22,.38],[.46,1.8,-1.42,.22],[.46,1.45,-1.52,.19],[.45,.9,-1.4,.14],[.45,.3,-1.28,.16]],2,d,'pezuña');
  S.t([[0,3.75,-1.7,.16],[0,3.6,-1.98,.18],[0,3.25,-2.08,.02]],b,t=>S.bq(t),{k:0,s:5}).oreja([.32,4.85,2.3],[.88,4.95,2.1],.17,c,'#d8b8a0',{f:[.2,0,1]}).ojo(.36,4.65,2.8,.12,c);
  const cu='#cdb58c',g={m:1,k:0,cr:2,s:S.lo?4:6},M=S.bh(2);S.t([[.18,4.95,2.35,.12],[.55,5.6,1.85,.11],[1.1,6.4,1.55,.1],[1.45,7.3,1.85,.085],[1.4,8,2.45,.06],[1.25,8.3,2.8,.01]],cu,M,g).t([[.25,5.05,2.4,.08],[.28,5.35,2.95,.08],[.2,5.65,3.4,.1,.05],[.14,5.9,3.55,.01]],cu,M,g).t([[1.4,7.05,1.75,.07],[1.8,7.5,1.5,.055],[1.95,7.95,1.55,.01]],cu,M,g).t([[1.42,7.75,2.25,.06],[1.8,8.25,2.2,.05],[1.9,8.6,2.35,.01]],cu,M,g);fardos(S,3.75,-.1,.86,'#a8283a','#3a5f8a')}},
 rabbit:{h:.115,k:.17,yt:1.3,man:2.4,cap:36,pel:[['#b59a7c',0,3],['#8d7a68',0,2],['#f4efe6',0,1],['#c98f58',0,1],['#6a5a50',6,1]],l:.62,z:.9,ca:.28,cola:[.2,.2],salta:1,arma(S){const c='#ffffff',b='#fdf6ea';S.n=[.85,.42,1.12,.62];S.a=[.62,.42,.3,.46,.4];S.b=[.7,-.38,.34,-.6,.42];S.q=[.8,-.88];S.bel=[b,-.4,-.85,.7];
  S.o(T_,0,.78,-.32,.46,.5,.58,c).o(T_,0,.72,.22,.36,.42,.42,c).o(B_,.27,.55,-.42,.2,.36,.4,c).o(H_,0,1.18,.62,.31,.31,.37,c).o(H_,.12,1.04,.86,.15,.13,.15,b,{m:0,k:.08}).o(H_,0,1.15,.99,.055,.045,.05,'#d88a80',{m:0,k:.04});
  S.pata(1,[[.17,.5,.46,.12],[.17,.28,.48,.09],[.17,.1,.5,.08]],1,c,'garra',{R:.115}).pata(0,[[.27,.45,-.45,.16],[.27,.26,-.58,.12],[.27,.12,-.42,.1]],1,c,'garra',{R:.15});
  S.e(0,.86,-.95,.19,.19,.17,b,S.bq(.6)).oreja([.1,1.42,.5],[.22,2.22,.3],.13,c,'#eab0a4',{f:[.25,.2,1]}).ojo(.27,1.24,.74,.082,c)}},
 pig:{h:.2,k:.36,yt:2.6,man:1.3,pc:'#3a302c',cap:36,pel:[['#f2ada0',0,4],['#eeb7aa',1,1.6],['#5b4a44',0,.8],['#d98f74',0,1]],l:1.35,z:1.9,ca:.7,cola:[0,.4],voz:'oinc',arma(S){const c='#ffffff',o='#f0a89c';S.n=[1.75,.95,1.85,1.35];S.a=[1.3,.78,.65,.8,1];S.b=[1.35,-.8,.7,-.92,1];S.q=[2.05,-1.4];
  S.o(T_,0,1.65,-.05,.86,.85,1.4,c).o(T_,0,1.72,-.85,.8,.78,.65,c).o(A_,.44,1.35,.78,.3,.55,.4,c).o(B_,.46,1.4,-.85,.34,.6,.5,c).l(N_,[0,1.75,.9],.74,[0,1.85,1.35],.6,c).o(H_,0,1.88,1.5,.52,.5,.5,c).o(H_,.3,1.62,1.5,.26,.28,.32,c).l(H_,[0,1.75,1.75],.34,[0,1.62,2.1],.27,c);
  S.pata(1,[[.46,1.1,.8,.25],[.46,.65,.82,.18],[.46,.24,.82,.16]],1,c,'pezuña',{pc:'#8a5f55'}).pata(0,[[.48,1.1,-.86,.28],[.48,.7,-.95,.18],[.48,.24,-.86,.16]],1,c,'pezuña',{pc:'#8a5f55'});
  S.t([[0,1.62,2.05,.27,.25],[0,1.61,2.26,.3,.27],[0,1.6,2.34,.27,.24]],o,S.bh(),{k:.5,c1:1});if(!S.lo)S.e(.1,1.61,2.35,.055,.075,.03,'#8a4a44',S.bh(),{m:1,w:6,h:4});
  S.t([[0,2.05,-1.38,.08],[.12,2.2,-1.55,.07],[.1,2.38,-1.62,.06],[-.08,2.36,-1.7,.055],[-.1,2.18,-1.78,.05],[.05,2.12,-1.86,.02]],o,t=>S.bq(t),{s:5,k:.7}).oreja([.28,2.25,1.45],[.46,2.32,1.98],.24,c,o,{f:[.15,-1,.3],cv:.18}).ojo(.41,2.02,1.8,.1,c)}},
 boar:{h:.22,k:.38,yt:2.9,cap:34,dib:4.6,baj:1.5,pel:[['#5a4536',0,3],['#6e5542',0,1.6],['#473830',0,1.6]],l:1.6,z:2,ca:.9,cola:[0,.4],voz:'oinc',arma(S){const c='#ffffff',d='#6f625a',o='#9a8274';S.n=[2,1.05,1.95,1.55];S.a=[1.55,.95,.78,1,1.2];S.b=[1.55,-.95,.8,-1.12,1.15];S.q=[2.1,-1.45];
  S.o(T_,0,1.95,-.1,.78,.86,1.45,c).o(T_,0,2.2,.75,.74,.95,.85,c).o(T_,0,1.85,-.95,.66,.72,.6,c).o(A_,.42,1.6,.95,.3,.68,.44,c).o(B_,.42,1.6,-.98,.32,.66,.5,c).l(N_,[0,2.05,1.1],.8,[0,1.95,1.6],.58,c,{fx:.85}).o(H_,0,1.95,1.8,.46,.48,.5,c).l(H_,[0,1.85,2],.38,[0,1.42,2.75],.22,o);
  S.pata(1,[[.44,1.25,.98,.24],[.43,.78,1.02,.16],[.43,.28,1.02,.13]],1,d,'pezuña').pata(0,[[.45,1.25,-1,.27],[.44,.82,-1.14,.16],[.44,.28,-1.04,.13]],1,d,'pezuña');
  const M=[[2.42,2,.05,.1],[2.62,1.5,.12,.3],[2.98,1,.16,.42],[2.98,.4,.16,.38],[2.72,-.3,.12,.3],[2.45,-.85,.05,.08]];S.t(M.map(m=>[0,m[0],m[1],m[2],m[3]]),'#3a302a',t=>t<.2?S.bh():t<.4?S.bn(.4):S.bt(),{k:.8,s:S.lo?4:6});
  S.t([[0,1.4,2.72,.21,.2],[0,1.36,2.88,.24,.22],[0,1.35,2.94,.2,.18]],'#b08e80',S.bh(),{k:0,c1:1});if(!S.lo)S.e(.09,1.36,2.95,.05,.06,.03,'#3a2620',S.bh(),{m:1,w:5,h:4});
  S.t([[.2,1.35,2.5,.075],[.36,1.42,2.66,.07],[.4,1.72,2.72,.05],[.36,1.92,2.68,.01]],'#f4ecda',S.bh(2),{m:1,k:0,gl:.3,s:5}).t([[0,2.1,-1.42,.08],[0,1.85,-1.72,.06],[0,1.35,-1.78,.1],[0,1.15,-1.78,.02]],d,t=>S.bq(t),{s:5}).oreja([.26,2.32,1.65],[.46,2.85,1.55],.18,c,'#8a6a5c').ojo(.39,2.12,2.04,.1,c)}},
 bear:{h:.27,k:.62,yt:4.4,cap:20,pel:[['#6a4429',0,3],['#4a3222',0,2],['#7f5735',0,1.4]],l:2.4,z:3,ca:1.5,cola:[0,.1],voz:'rugido',arma(S){const c='#ffffff',o='#d8b48c',d='#dccfc4';S.n=[3.4,1.4,3.55,2.45];S.a=[2.6,1.35,1.2,1.45,1.8];S.b=[2.6,-1.45,1.2,-1.65,1.7];S.q=[3.2,-2.2];
  S.o(T_,0,2.95,-.2,1.32,1.3,2,c).o(T_,0,3.45,1,1.15,1.15,1.05,c).o(T_,0,2.95,-1.5,1.2,1.15,.95,c).o(A_,.8,2.5,1.35,.55,1.05,.65,c).o(B_,.78,2.4,-1.5,.6,1.05,.8,c).l(N_,[0,3.4,1.4],1,[0,3.6,2.3],.7,c).o(H_,0,3.8,2.7,.84,.8,.74,c,{k:.35}).o(H_,.5,3.45,2.8,.42,.42,.42,c,{k:.35}).l(H_,[0,3.5,3.2],.42,[0,3.32,3.85],.3,o,{m:.1,k:.25}).o(H_,0,3.5,4.1,.19,.14,.13,'#1c1310',{m:0,k:.06});
  S.pata(1,[[.86,1.9,1.4,.55],[.86,1.2,1.48,.46],[.86,.42,1.48,.44]],1,c,'garra',{R:.52,un:.35,fc:d}).pata(0,[[.84,1.8,-1.55,.6],[.84,1.2,-1.66,.46],[.84,.42,-1.5,.43]],1,c,'garra',{R:.52,un:.25,fc:d});
  S.e(0,3.35,-2.35,.28,.28,.3,c,S.bq(.5),{k:1}).e(.6,4.38,2.5,.3,.32,.17,c,S.bh(),{m:1,k:1}).e(.62,4.38,2.62,.18,.19,.1,'#a88468',S.bh(),{m:1}).ojo(.35,3.92,3.36,.12,c)}},
 wolf:{h:.2,k:.36,yt:2.95,cap:34,dib:1,baj:.75,pc:'#4d5058',pel:[['#a5a8ae',8,3],['#8d8a88',8,1.6],['#c4bdb2',8,1.2]],pt:[['#eef1f4',0,1],['#d5dae0',0,1]],l:1.95,z:1.9,ca:1.15,cola:[.55,.25],voz:'gruñido',senta:1,arma(S){const c='#ffffff',b='#f1efea';S.n=[2.35,.95,2.8,1.6];S.a=[1.9,.8,.95,.86,1.45];S.b=[1.95,-.9,1,-1.22,1.45];S.q=[2.45,-1.35];S.bel=[b,-.35,-.8,2.2];
  S.o(T_,0,2.05,-.2,.56,.62,1.15,c).o(T_,0,2.2,.65,.62,.76,.72,c).o(T_,0,2.1,-.95,.52,.56,.52,c).o(A_,.34,1.85,.8,.26,.58,.36,c).o(B_,.34,1.8,-.95,.28,.62,.45,c).l(N_,[0,2.45,1],.66,[0,2.75,1.5],.5,c).o(N_,0,2.05,1.25,.42,.5,.4,b,{m:.2}).o(H_,0,2.92,1.75,.44,.4,.42,c).o(H_,.28,2.72,1.78,.24,.26,.28,b,{m:.1,k:.2}).l(H_,[0,2.76,2.05],.25,[0,2.6,2.62],.16,b,{m:.25}).o(H_,0,2.86,2.3,.14,.1,.3,c,{k:.12}).o(H_,0,2.7,2.76,.1,.085,.08,'#15100e',{m:0,k:.04});
  S.pata(1,[[.33,1.5,.84,.2],[.33,.95,.88,.15],[.33,.3,.88,.13]],1,b,'garra',{R:.19,k:.3,fk:.2,un:.1}).pata(0,[[.35,1.55,-1,.27],[.34,1.05,-1.24,.15],[.34,.3,-1.08,.12]],1,b,'garra',{R:.19,k:.3,fk:.2,un:.1});
  S.t([[0,2.4,-1.32,.14],[0,2.25,-1.7,.24],[0,1.9,-2.15,.29],[0,1.5,-2.5,.24],[0,1.25,-2.7,.03,.03,'#4a4c52']],c,t=>S.bq(t)).oreja([.24,3.18,1.62],[.33,3.72,1.58],.2,c,'#8d7f78').ojo(.25,2.98,2.1,.085,c,'#f0b93a')}},
 dog:{h:.155,k:.27,yt:2.2,man:2,dib:3,baj:.55,pc:'#231d1b',cap:30,pel:[['#c68a4c',0,2],['#e2b878',0,1.6],['#f4eee2',1,1.6],['#8a5a34',8,1.6],['#f7f4ee',7,1],['#3a302b',6,1.4]],l:1.45,z:1.35,ca:.85,cola:[0,.4],voz:'ladrido',senta:1,arma(S){const c='#ffffff',b='#fff3dc';S.n=[1.75,.6,2.25,1.02];S.a=[1.4,.55,.7,.6,1.05];S.b=[1.42,-.6,.75,-.82,1.05];S.q=[1.85,-.88];S.bel=[b,-.4,-.85,1.6];
  S.o(T_,0,1.5,-.1,.42,.44,.78,c).o(T_,0,1.55,.45,.44,.52,.45,c).o(A_,.26,1.35,.55,.18,.42,.25,c).o(B_,.27,1.35,-.62,.21,.45,.33,c).l(N_,[0,1.75,.62],.4,[0,2.15,.95],.32,c).o(H_,0,2.38,1.12,.4,.39,.38,c).o(H_,.2,2.2,1.2,.2,.2,.22,c).l(H_,[0,2.24,1.38],.23,[0,2.16,1.72],.17,b,{m:.3}).o(H_,0,2.27,1.9,.1,.08,.075,'#15100e',{m:0,k:.04});
  S.pata(1,[[.26,1.1,.58,.15],[.26,.7,.62,.12],[.26,.24,.62,.105]],1,c,'garra',{R:.155,fc:b,fk:.4}).pata(0,[[.28,1.1,-.66,.2],[.28,.78,-.84,.12],[.28,.24,-.74,.1]],1,c,'garra',{R:.155,fc:b,fk:.4});
  S.t([[0,1.82,-.84,.1],[0,1.95,-1.08,.11],[0,2.2,-1.3,.12],[0,2.5,-1.34,.1],[0,2.68,-1.24,.02,.02,'#fff6e6']],c,t=>S.bq(t),{cr:2,s:S.lo?4:7}).t([[.27,2.68,1.02,.08,.14],[.44,2.6,1.04,.08,.18],[.5,2.32,1.1,.07,.19],[.47,2.05,1.14,.03,.06]],'#a89890',S.bh(),{m:1,r:[.8,.5,0],s:S.lo?4:7}).ojo(.215,2.46,1.42,.088,c);
  collar(S,[1.95,.8],.37,.37,-.55);if(!S.lo)S.t([[0,2.06,1.66,.07,.03],[0,1.96,1.8,.08,.03],[0,1.84,1.86,.06,.02]],'#e8788a',S.bh(6),{k:0,s:5})}},
 cat:{h:.12,k:.2,yt:1.5,man:3,dib:24,pc:'#201a18',cap:20,pel:[['#d98a45',5,2],['#8f8a86',5,2],['#2a2523',0,1.3],['#f4efe6',1,1.4],['#efe6d6',0,.8],['#c9a27c',5,1]],l:.95,z:.95,ca:.52,cola:[-.6,.5],voz:'maullido',senta:1,arma(S){const c='#ffffff',b='#fffaf0';S.n=[1.15,.42,1.42,.7];S.a=[.95,.4,.48,.44,.7];S.b=[.98,-.46,.5,-.62,.72];S.q=[1.2,-.7];S.bel=[b,-.45,-.9,1];
  S.o(T_,0,1,-.12,.28,.3,.62,c).o(T_,0,1.05,.32,.28,.33,.32,c).o(A_,.17,.9,.4,.12,.28,.17,c).o(B_,.18,.9,-.48,.15,.3,.25,c).l(N_,[0,1.18,.45],.25,[0,1.38,.66],.23,c).o(H_,0,1.55,.8,.33,.29,.29,c).o(H_,.09,1.45,1.05,.1,.085,.09,b,{m:.1,k:.08}).o(H_,0,1.52,1.12,.04,.03,.035,'#e08a88',{m:0,k:.02});
  S.pata(1,[[.17,.75,.42,.1],[.17,.48,.45,.078],[.17,.16,.45,.07]],1,c,'garra',{R:.1,fc:b,fk:.4}).pata(0,[[.18,.75,-.5,.13],[.18,.52,-.63,.08],[.18,.16,-.55,.068]],1,c,'garra',{R:.1,fc:b,fk:.4});
  S.t([[0,1.18,-.66,.08],[0,1.25,-.92,.08],[0,1.5,-1.18,.082],[0,1.85,-1.28,.08],[.06,2.15,-1.18,.07],[.1,2.25,-1.05,.015]],c,t=>S.bq(t),{cr:2,s:S.lo?4:7}).oreja([.18,1.76,.76],[.27,2.1,.74],.14,c,'#e8a8a0').ojo(.155,1.58,1.03,.074,c,'#a8c84a');if(!S.lo)for(const y of[1.47,1.42])S.t([[.16,y,1.06,.008],[.5,y+(y-1.44)*2.2,.98,.004]],'#ffffff',S.bh(),{m:1,k:0,s:3});collar(S,[1.27,.56],.25,.25,-.6)}},
 jaguar:{h:.2,k:.38,yt:2.75,dib:2.1,pc:'#2c1a10',cap:20,pel:[['#e2a548',2,4],['#d8943a',2,2],['#2b2422',2,.7]],l:1.75,z:2.1,ca:1.05,cola:[.3,.5],voz:'rugido',senta:1,arma(S){const c='#ffffff',b='#fdf0d4';S.n=[2.1,1.05,2.4,1.7];S.a=[1.75,.95,.85,1.02,1.3];S.b=[1.8,-1.05,.9,-1.35,1.3];S.q=[2.25,-1.6];S.bel=[b,-.35,-.8,1.95];
  S.o(T_,0,1.9,-.2,.6,.6,1.4,c).o(T_,0,2.05,.75,.62,.68,.7,c).o(T_,0,2,-1.1,.56,.6,.6,c).o(A_,.36,1.7,.95,.28,.58,.38,c).o(B_,.36,1.65,-1.1,.32,.62,.52,c).l(N_,[0,2.2,1.15],.56,[0,2.35,1.6],.48,c).o(H_,0,2.5,1.85,.5,.44,.45,c).o(H_,.16,2.3,2.22,.17,.15,.17,b,{m:.1,k:.14}).o(H_,0,2.12,2.15,.2,.13,.18,b,{m:0,k:.14}).o(H_,0,2.42,2.38,.085,.06,.06,'#c0665a',{m:0,k:.04});
  S.pata(1,[[.36,1.35,.98,.25],[.36,.85,1.04,.2],[.36,.3,1.04,.17]],1,c,'garra',{R:.25,un:.12}).pata(0,[[.38,1.35,-1.15,.32],[.38,.95,-1.36,.19],[.38,.3,-1.2,.17]],1,c,'garra',{R:.25,un:.12});
  S.t([[0,2.2,-1.55,.17],[0,2,-2,.15],[0,1.55,-2.5,.145],[0,1.25,-3,.14],[0,1.35,-3.45,.14,.14,'#3a2a20'],[0,1.6,-3.7,.03,.03,'#2a1c14']],c,t=>S.bq(t),{cr:2,s:S.lo?5:7}).e(.34,2.9,1.72,.15,.17,.08,c,S.bh(),{m:1,k:1}).e(.35,2.89,1.78,.09,.1,.05,'#3a2a22',S.bh(),{m:1}).ojo(.245,2.56,2.18,.092,c,'#dbe04a')}},
 monkey:{h:.165,k:.27,yt:2.05,cap:30,pel:[['#7a5433',0,3],['#5a3c28',0,2],['#a8763f',0,1]],l:1.35,z:1,ca:.7,cola:[-.4,.4],voz:'chillido',senta:1,arma(S){const c='#ffffff',b='#e2b48c';S.n=[1.6,.5,1.95,.85];S.a=[1.35,.5,.72,.62,1];S.b=[1.25,-.5,.62,-.42,.85];S.q=[1.45,-.75];
  S.o(T_,0,1.35,-.1,.4,.4,.72,c).o(T_,0,1.5,.38,.42,.42,.4,c).o(T_,0,1.2,.15,.28,.3,.45,'#dcbfa0',{m:.2}).o(B_,.24,1.15,-.5,.2,.4,.28,c).o(A_,.28,1.35,.5,.16,.36,.2,c).l(N_,[0,1.6,.5],.32,[0,1.9,.8],.28,c).o(H_,0,2.15,.92,.46,.44,.42,c).o(H_,.15,2.2,1.2,.19,.2,.14,b,{m:0,k:.12}).o(H_,0,1.98,1.24,.24,.18,.18,b,{m:0,k:.12});
  S.pata(1,[[.33,1.1,.52,.14],[.34,.7,.62,.115],[.34,.22,.58,.1]],1,c,'garra',{R:.14,fc:b,fk:0}).pata(0,[[.28,.95,-.48,.18],[.3,.62,-.38,.13],[.3,.22,-.52,.1]],1,c,'garra',{R:.15,fc:b,fk:0});
  S.t([[0,1.42,-.72,.1],[0,1.5,-1.05,.085],[0,1.85,-1.35,.08],[0,2.4,-1.42,.075],[0,2.8,-1.2,.07],[0,2.85,-.88,.065],[0,2.62,-.78,.06],[0,2.5,-.95,.02]],c,t=>S.bq(t),{cr:2,s:S.lo?4:6}).e(.47,2.15,.92,.08,.17,.15,b,S.bh(),{m:1}).ojo(.155,2.22,1.31,.078,b);if(!S.lo)S.e(.05,2.03,1.42,.022,.022,.02,'#4a2a20',S.bh(),{m:1,w:4,h:3}).t([[-.13,1.92,1.4,.012],[0,1.88,1.425,.018],[.13,1.92,1.4,.012]],'#8a4a3a',S.bh(),{k:0,s:4})}},
 snake:{h:.2,k:.2,yt:.52,dib:1.15,pc:'#3b2a18',cap:20,pel:[['#6f9a42',9,2],['#b98a4a',9,2],['#c8b04a',9,1]],l:.4,z:2.6,ca:0,ondea:1,arma(S){const c='#ffffff',b='#f0e8c4',w=t=>.35+t*.65,H=(t,i)=>{const z=2.2-t*5;return[[6,sst(2.4,.6,z),sst(1.1,2,z),0],[1.55,0,.3,1.35]]};
  const P=[];const n=S.lo?14:26;for(let i=0;i<=n;i++){const t=i/n,z=2.1-t*5,r=.25*Math.pow(Math.sin(Math.min(1,.18+t*1.05)*Math.PI*.98+.02),.42)*(t>.82?1-(t-.82)*4.6:1);P.push([0,.24+sst(1.1,2.1,z)*.34,z,Math.max(.02,r),Math.max(.02,r*.86)])}S.t(P,c,H,{s:S.lo?5:8});
  const h=[[6,0,1,0],[1.55,0,.3,1.35]];S.e(0,.62,2.35,.27,.17,.42,c,h,{k:1}).e(0,.56,2.4,.22,.12,.38,b,h).e(.17,.72,2.5,.065,.07,.065,'#f0c832',h,{m:1,gl:.4}).e(.2,.72,2.53,.045,.055,.045,'#100a06',h,{m:1,gl:.5});if(!S.lo)S.t([[0,.6,2.75,.018],[0,.6,3.05,.014],[.06,.62,3.2,.004]],'#d83040',h,{k:0,s:3}).t([[0,.6,3.02,.014],[-.06,.62,3.2,.004]],'#d83040',h,{k:0,s:3})}},
 croc:{h:.24,k:.42,yt:1.35,dib:2.1,cap:16,pel:[['#6f8a4c',10,3],['#5a7340',10,2],['#837a4c',10,1]],l:.8,z:3,ca:.3,cola:[0,.5],voz:'gruñido',arma(S){const c='#ffffff',b='#efe7bf';S.n=[.85,1.3,.85,1.75];S.a=[.8,1,.42,1.05,.55];S.b=[.8,-1.1,.42,-1.2,.55];S.q=[.75,-1.9];S.bel=[b,-.25,-.7,.8];
  S.o(T_,0,.78,-.2,.86,.5,1.75,c).o(T_,0,.8,-1.5,.6,.44,.9,c).o(A_,.72,.7,1,.32,.26,.32,c).o(B_,.72,.7,-1.15,.38,.3,.42,c).l(N_,[0,.82,1.2],.56,[0,.85,1.8],.46,c).o(H_,0,.88,2.05,.5,.32,.45,c).l(H_,[0,.84,2.3],.35,[0,.76,3.6],.23,c,{fx:1.15}).o(H_,0,.88,3.75,.27,.17,.2,c,{k:.15}).o(H_,.22,1.14,2.2,.15,.15,.17,c,{k:.1});
  for(const[d,z]of[[1,1],[0,-1.15]])S.pata(d,[[.82,.72,z,.24],[1.12,.45,z+.05,.19],[1.12,.16,z+.1,.15]],1,c,'garra',{R:.2,un:.25});
  const T=[];for(let i=0;i<=7;i++){const t=i/7;T.push([0,.78-t*.42,-1.9-t*3.1,.52*(1-t)+.05,.42*(1-t)+.06])}S.t(T,c,t=>S.bq(t),{s:S.lo?5:9});const n=S.lo?5:11;for(let i=0;i<n;i++){const t=i/n,z=1-t*5.4,q=z<-1.9,y=q?.78+.38*(1-(-1.9-z)/3.1)-(-1.9-z)/3.1*.42:1.16-Math.abs(z+.3)*.06,s=q?.24*(1-(-1.9-z)/3.4)+.07:.24,bo=q?S.bq((-1.9-z)/3.1):S.bt();S.t([[q?.12:.3,y-.06,z+.16,.1,s],[q?.12:.3,y+s,z-.05,.01,.02]],'#c8cfae',bo,{m:1,s:4})}
  S.e(.24,1.2,2.3,.1,.1,.1,'#e8c23a',S.bh(),{m:1,gl:.4});if(!S.lo){S.e(.3,1.21,2.33,.045,.085,.07,'#0c0806',S.bh(),{m:1,w:5,h:4});for(let i=0;i<7;i++)S.t([[.36-i*.018,.76,2.5+i*.17,.045],[.38-i*.018,.58,2.52+i*.17,.006]],'#fffbea',S.bh(),{m:1,k:0,s:4})}}},
 shark:{h:.26,k:.4,yt:.6,cap:12,pel:[['#6f8496',0,3],['#5b6d7c',0,2]],l:1,z:3.4,ca:0,ondea:1,nada:1,arma(S){const c='#ffffff',b='#eef3f5',W=z=>sst(1.4,-3.4,z);S.ond={w:W,k:.75};S.bel=[b,-.05,-.4,.1];
  S.o(T_,0,-.1,.4,.72,.76,2.1,c).l(T_,[0,-.1,-.8],.62,[0,.05,-3.2],.16,c).l(H_,[0,-.05,1.8],.6,[0,.02,3],.26,c);const w=z=>[[6,W(z),0,0],[.75,0,0,0]];
  S.t([[0,.45,.3,.16,.75],[0,1.1,-.05,.1,.5],[0,1.6,-.45,.03,.12]],c,w(0),{r:[1,0,0],s:6}).t([[0,.1,-3,.1,.45],[0,.75,-3.5,.07,.34],[0,1.45,-4,.02,.08]],c,w(-3.4),{r:[1,0,0],s:6}).t([[0,.05,-3,.09,.4],[0,-.45,-3.35,.06,.26],[0,-.8,-3.65,.02,.06]],c,w(-3.4),{r:[1,0,0],s:6}).t([[.5,-.4,1.1,.5,.12],[1.2,-.65,.75,.34,.08],[1.75,-.8,.35,.08,.03]],c,w(.8),{m:1,r:[0,0,1],s:6});
  S.e(.42,.12,2.45,.08,.08,.08,'#0a0a0c',w(2.4),{m:1,gl:.5});if(!S.lo){for(let i=0;i<4;i++)S.t([[.62,.15,1.5-i*.2,.02,.2],[.66,-.15,1.44-i*.2,.02,.05]],'#3c4a56',w(1.3),{m:1,k:0,s:3});S.t([[.34,-.32,2.35,.03],[.22,-.36,2.72,.03],[0,-.36,2.88,.03]],'#8a3a3a',w(2.5),{m:1,k:0,s:4})}}},
 crab:{h:.13,k:.18,yt:.8,cap:24,pel:[['#e0583a',0,3],['#c8432e',0,2],['#d8783a',0,1],['#4f7f9a',0,.7]],l:.4,z:.6,ca:.2,lado:1,arma(S){const c='#ffffff',b='#ffe2cc';S.n=[.5,.3,.55,.6];S.bel=[b,-.3,-.7,.5];S.o(T_,0,.52,0,.72,.3,.5,c).o(T_,0,.62,.1,.5,.24,.36,c);const L=(w,k)=>[[7,w,0,k],[0,0,0,0]];
  for(let i=0;i<4;i++){const z=.12-i*.17,x=.6-Math.abs(i-1.2)*.05;S.t([[x-.1,.48,z,.085],[x+.42,.72,z*1.7-.04,.075],[x+.68,.32,z*2.3-.08,.055],[x+.78,0,z*2.5-.1,.012]],c,(t,j,k)=>L(t,i),{m:1,s:S.lo?4:6})}
  S.t([[.5,.5,.3,.11],[.85,.52,.55,.12],[.92,.58,.82,.1]],c,S.bn(.6),{m:1,s:S.lo?4:6}).e(.84,.62,1.02,.2,.17,.24,c,S.bn(1),{m:1,k:1}).t([[.74,.62,1.18,.11,.09],[.62,.62,1.42,.07,.06],[.72,.62,1.6,.01]],c,S.bn(1),{m:1,s:5}).t([[.94,.62,1.18,.07],[.92,.64,1.4,.05],[.84,.64,1.52,.01]],b,S.bn(1),{m:1,s:5}).t([[.16,.7,.42,.045],[.19,1,.5,.045]],c,S.bh(),{m:1,s:4}).e(.19,1.06,.52,.09,.1,.09,'#120c08',S.bh(),{m:1,gl:.5}).e(.23,1.1,.59,.025,.025,.025,'#ffffff',S.bh(),{m:1,w:4,h:3})}},
 chick:{h:.12,k:.2,yt:1.5,dib:5,pc:'#3a2a22',cap:40,pel:[['#f8f2e6',0,2.4],['#b8622e',0,2],['#3a302c',0,.8],['#e0b070',7,1.2],['#f4ead8',7,1]],l:.5,z:.7,ca:.36,dos:1,cola:[0,.1],voz:'cacareo',ave:1,arma(S){const c='#ffffff',pa='#eaa22e',ro='#d8302a';S.n=[.95,.28,1.35,.42];S.a=S.b=[.55,0,.3,.02,.4];S.q=[1,-.42];
  S.o(T_,0,.82,-.02,.38,.38,.52,c).o(T_,0,.86,.24,.3,.34,.3,c).o(T_,0,1.02,-.4,.2,.26,.28,c,{a:-.5}).l(N_,[0,1,.3],.23,[0,1.35,.42],.155,c).o(H_,0,1.46,.46,.175,.18,.19,c);
  S.t([[.16,.55,.02,.1],[.16,.36,.03,.045,.045,pa],[.16,.05,.03,.04,.04,pa]],c,(t,i,k)=>[[2,1,i===2?1:0,k],S.a],{m:1,k:.0,s:S.lo?4:6});if(!S.lo)for(const[dx,dz]of[[-.08,.18],[0,.22],[.08,.18],[0,-.12]])S.t([[.16,.05,.03,.03],[.16+dx,.02,.03+dz,.01]],pa,(t,i,k)=>[[2,1,1,k],S.a],{m:1,k:0,s:3});
  S.t([[0,1.42,.62,.065,.055],[0,1.38,.8,.008]],pa,S.bh(),{k:0,s:5}).e(.35,.86,-.08,.075,.24,.4,c,[[4,.2,0,0],[.3,1,.1,.5]],{m:1,k:1,a:-.25});if(!S.lo)S.e(.38,.76,-.28,.05,.15,.26,'#d8cbb8',[[4,.3,0,0],[.3,1,.1,.5]],{m:1,k:1,a:-.35});
  for(let i=0;i<4;i++)S.e(0,1.2-i*.02,-.52-i*.04,.05+(3-i)*.035,.26-i*.02,.12,i%2?'#e6dac6':c,S.bq(.3),{k:1,a:-.45-i*.12,w:S.lo?5:7,h:4});
  for(const[y,z,r]of[[1.66,.55,.07],[1.7,.45,.085],[1.66,.35,.065]])S.e(0,y,z,.03,r,r*.8,ro,S.bh(2),{w:5,h:4});S.e(0,1.3,.6,.045,.08,.045,ro,S.bh(2),{w:5,h:4}).ojo(.135,1.5,.54,.04,c);
  // el gallo: cresta alta y cola en arco
  for(let i=0;i<5;i++){const a=.2+i*.2;S.t([[0,1.05,-.45,.05,.07],[(i-2)*.05,1.55+i*.1,-.72-i*.04,.045,.13],[(i-2)*.08,1.72+i*.06-a*.1,-1.02-i*.06,.04,.12],[(i-2)*.1,1.45+i*.03,-1.32-i*.04,.01]],['#1f4a44','#243a5a','#1a5a4a','#3a2a5a','#1f5a5a'][i],[[3+10,.4,0,0],[1,-.42,0,0]],{k:0,cr:2,gl:.35,s:S.lo?4:5})}
  for(const[y,z,r]of[[1.7,.63,.12],[1.8,.52,.17],[1.8,.4,.17],[1.72,.28,.13]])S.e(0,y,z,.04,r,r*.72,ro,S.bh(1),{w:7,h:5});S.e(0,1.22,.6,.05,.13,.055,ro,S.bh(1),{w:5,h:4})}},
 duck:{h:.12,k:.2,yt:1.1,cap:30,pel:[['#f6f2e6',0,3],['#a8917a',0,2]],l:.42,z:.8,ca:.32,dos:1,cola:[0,.35],voz:'cuac',ave:1,arma(S){const c='#ffffff',na='#ee9a2a',v='#2f7a4a';S.n=[.75,.4,1.25,.55];S.a=S.b=[.45,0,.22,.02,.35];S.q=[.8,-.6];
  S.o(T_,0,.66,-.05,.4,.34,.64,c).o(T_,0,.68,.34,.3,.3,.3,c).l(T_,[0,.78,-.5],.2,[0,.98,-.86],.05,c).l(N_,[0,.8,.42],.2,[0,1.25,.52],.145,c).o(H_,0,1.38,.58,.2,.195,.22,c);
  S.t([[.17,.45,0,.08],[.17,.22,.02,.045],[.17,.04,.02,.04]],na,(t,i,k)=>[[2,1,i===2?1:0,k],S.a],{m:1,k:0,s:S.lo?4:5}).e(.17,.04,.13,.12,.03,.16,na,(a,b,k)=>[[2,1,1,k],S.a],{m:1,w:5,h:3});
  S.t([[0,1.36,.74,.1,.07],[0,1.32,.92,.11,.035],[0,1.3,1.04,.07,.02]],na,S.bh(),{k:0,c1:1,s:6}).e(.36,.72,-.12,.075,.2,.46,c,[[4,.2,0,0],[.3,.85,.1,.5]],{m:1,k:1,a:.08}).ojo(.165,1.44,.66,.042,c);
  // el macho: cabeza verde y collar blanco
  S.e(0,1.39,.58,.235,.235,.255,v,S.bh(1),{gl:.3}).t([[0,1.3,.54,.2],[0,1.08,.49,.235]],v,S.bn(.9,1),{k:0,gl:.3}).t([[0,1.09,.49,.25],[0,1,.46,.27]],'#ffffff',S.bn(.7,1),{k:0,c0:0})}},
 // aves de vuelo: una sola forma que abre y cierra las alas
 ave:{h:.1,k:.16,yt:.5,cap:96,pel:[['#ffffff',0,1]],l:.3,z:.8,arma(S){const c='#ffffff';S.n=[.42,.34,.52,.5];S.a=S.b=[.22,0,.1,0,.2];S.q=[.36,-.5];
  S.o(T_,0,.36,-.02,.2,.2,.46,c).l(N_,[0,.42,.32],.15,[0,.5,.46],.13,c).o(H_,0,.54,.52,.15,.15,.17,c).t([[0,.52,.66,.05,.045],[0,.48,.86,.006]],'#e8a53a',S.bh(),{k:0,s:4}).e(.12,.57,.6,.03,.035,.03,'#120c08',S.bh(),{m:1,gl:.5,w:4,h:3});
  S.t([[0,.4,-.38,.1,.05],[0,.4,-.72,.17,.03],[0,.38,-.98,.2,.015]],'#d8dade',t=>S.bq(t),{c1:1,s:5});const w=s=>[[4,s,0,0],[.12,.44,.1,.68]],W=[[.1,.44,.1,.05,.2,c],[.42,.48,.14,.045,.3,c],[.78,.47,.1,.035,.29,'#e4e6ea'],[1.15,.45,-.06,.025,.22,'#8d9298'],[1.5,.43,-.28,.008,.05,'#3f444a']];
  S.t(W,c,t=>w([0,.24,.5,.75,1][Math.round(t*4)]),{m:1,r:[0,1,0],s:S.lo?4:6,c0:0});if(!S.lo)S.t([[.07,.2,.02,.02],[.07,.02,.06,.015]],'#e8853a',(t,i,k)=>[[2,1,0,k],S.a],{m:1,k:0,s:3})}},
 pez:{h:.14,k:.2,yt:.3,cap:10,pel:[['#7fb0d0',0,2],['#f08a3a',0,1],['#e8c84a',0,1]],l:.3,z:1,arma(S){const c='#ffffff',W=z=>sst(.5,-1,z);S.ond={w:W,k:1.8};S.bel=['#fbf7ec',-.1,-.5,.1];S.o(T_,0,0,.1,.2,.32,.72,c).l(T_,[0,0,-.4],.2,[0,0,-.85],.07,c);const w=z=>[[6,W(z),0,0],[1.8,0,0,0]];S.t([[0,0,-.8,.04,.1],[0,.0,-1.25,.02,.42]],c,w(-1),{r:[1,0,0],s:5}).t([[0,.25,.15,.03,.3],[0,.5,-.1,.01,.12]],c,w(0),{r:[1,0,0],s:4}).e(.16,.08,.55,.05,.06,.05,'#0c0a0a',w(.5),{m:1,gl:.5,w:5,h:4})}},
 delfin:{h:.24,k:.4,yt:.8,cap:8,pel:[['#4a7ea6',0,2],['#5f8fb0',0,1]],l:1,z:2.6,arma(S){const c='#ffffff',b='#eef4f7',W=z=>sst(1,-2.6,z);S.ond={w:W,k:.8,v:1};S.bel=[b,-.05,-.45,.1];S.o(T_,0,0,.3,.6,.62,1.5,c).l(T_,[0,0,-.7],.5,[0,.02,-2.4],.14,c).o(H_,0,.12,1.5,.46,.46,.5,c).l(H_,[0,-.06,1.8],.2,[0,-.1,2.45],.1,c);const w=z=>[[6,W(z),0,1],[.8,0,0,0]];
  S.t([[0,.5,.2,.1,.5],[0,1,-.25,.06,.3],[0,1.3,-.65,.02,.06]],c,w(0),{r:[1,0,0],s:6}).t([[.05,.02,-2.35,.3,.07],[.5,.02,-2.7,.24,.05],[.95,.02,-3.05,.05,.02]],c,w(-2.6),{m:1,r:[0,0,1],s:5}).t([[.42,-.3,.95,.3,.08],[.85,-.55,.65,.2,.06],[1.15,-.75,.35,.05,.02]],c,w(.8),{m:1,r:[0,0,1],s:5}).e(.4,.12,1.62,.06,.07,.06,'#0a0c10',w(1.6),{m:1,gl:.5})}},
 mariposa:{h:.1,k:.1,yt:.2,cap:24,pel:[['#f2a83a',0,2],['#7fb2f0',0,2],['#f4f0e4',0,2],['#e86a8a',0,1],['#f0e04a',0,1]],l:.1,z:.4,arma(S){S.a=S.b=[0,0,0,0,0];const w=[[4,.2,0,0],[0,.1,0,.6]],q=(P,c)=>{for(const e of[1,-1]){const v=P.map(p=>S.v(p[0]*e,.1,p[1],0,1,0,LC(c),1,0,w[0],w[1]));for(let i=1;i<P.length-1;i++)S.I.push(v[0],v[i],v[i+1],v[0],v[i+1],v[i])}};q([[.03,.06],[.18,.38],[.42,.44],[.46,.2],[.3,.02]],'#ffffff');q([[.03,0],[.3,-.02],[.36,-.22],[.2,-.36],[.06,-.2]],'#dcd6cc');S.t([[0,.1,.22,.02],[0,.1,0,.03],[0,.1,-.24,.01]],'#2a2220',[[0,0,0,0],[0,0,0,0]],{k:0,s:4})}}
});
// arreos: montura, fardos, cencerro y collar
function montura(S,[x,y,z,w,l],c){const b=S.bt(3,0),r=[];for(let i=0;i<=6;i++){const a=-1.25+i*.417;r.push([x+Math.sin(a)*w*1.02,y-1.02+Math.cos(a)*1.06,z,l*.62,.07])}S.t(r,c,b,{k:0,r:[0,0,1],s:4});if(S.lo)return;S.e(x,y+.12,z,.42,.16,.55,'#6b3f22',b).e(x,y+.3,z+.5,.16,.2,.12,'#6b3f22',b).e(x,y+.28,z-.5,.32,.2,.12,'#6b3f22',b).t([[w*.98,y-1,z,.05],[w*.98,y-1.9,z+.02,.05]],'#4a2c18',b,{m:1,k:0,s:4}).e(w*.98,y-2,z+.05,.06,.12,.16,'#c9a24a',b,{m:1,w:6,h:4})}
function fardos(S,y,z,w,c,c2){const b=S.bt(3,0);S.e(w*1.02,y-.2,z,.42,.6,.78,c,b,{m:1,w:S.lo?6:8,h:S.lo?4:6}).e(0,y+(S.lo?.6:.55)*(w>1?.6:1),z,w*.8,.22,.8,c2,b,{w:S.lo?6:8,h:4});if(!S.lo)for(const dz of[-.35,.35])S.t([[w*.35,y+.52,z+dz,.05],[w*1.3,y+.2,z+dz,.05],[w*1.5,y-.25,z+dz,.05],[w*1.2,y-.8,z+dz,.05]],'#e8d8b0',b,{m:1,k:0,s:4})}
function cencerro(S,[y,z],w,h){if(S.lo)return;const b=S.bn(.35,4),P=[];for(let i=0;i<=12;i++){const a=i/12*6.2832;P.push([Math.sin(a)*w,y+.35+Math.cos(a)*h,z+Math.cos(a)*-.32,.05])}S.t(P,'#8a3f2a',b,{k:0,s:4,r:[0,0,1]}).t([[0,y-h+.3,z+.36,.1],[0,y-h+.02,z+.38,.19],[0,y-h-.1,z+.38,.2]],'#d8a83a',b,{k:0,gl:.4,c1:1,s:7})}
function collar(S,[y,z],w,h,a){const b=S.bn(.55,4),P=[],n=S.lo?6:12;for(let i=0;i<=n;i++){const t=i/n*6.2832,c=Math.cos(t)*h;P.push([Math.sin(t)*w,y+c*Math.cos(a),z+c*Math.sin(a),.05])}S.t(P,'#d8402f',b,{k:0,s:4,r:[0,.5,1]});if(!S.lo)S.e(0,y-h*Math.cos(a)-.05,z-h*Math.sin(a)+.05,.07,.08,.04,'#e8b83a',b,{gl:.5,w:6,h:4})}

// ---- instancias ----
// se modela la primera vez que hace falta, de a una por cuadro para que no se trabe
let faBuilt=0;const faLibre=()=>{faBuilt=0};
function faGet(k,lo){const D=FAD[k];if(!D)return null;const F=FA[k]||(FA[k]={k,D,g:[null,null],n:[0,0]});if(F.g[lo])return F.g[lo];if(faBuilt)return null;faBuilt=1;const S=new Bicho(lo,D.h,D.k);D.arma(S);const geo=S.geo(),n=D.cap||24;
 if(!F.m){F.m=faMat([D.yt||1,D.man||1,D.dib||1,D.baj||1],D.pc||'#2a1e18');F.S={n:S.n,a:S.a,b:S.b};F.boca=[S.n[0],S.n[1]];if(S.L.length&&D.l){let y=1e9,z=0;for(const p of S.L)if(p.g===H_){const r=p.t?p.rb:Math.min(p.ry,p.rz),yy=p.y+(p.dy||0)-r*.55,zz=p.z+(p.dz||0)+r*.5;if(zz>z){z=zz;y=yy}}F.boca=[y,z]}faPasto(F)}
 for(const a of['iA','iB','iC','iD'])geo.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));
 const im=inst(geo,F.m,n,{color:1,cast:!['ave','pez','mariposa'].includes(k)});im.customDepthMaterial=faDep;im.name='fauna '+k;im.count=0;im.visible=false;F.g[lo]=im;return im}
// cuánto hay que bajar el cuello para que la boca llegue al pasto (y si hace falta estirarlo un poco)
function faPasto(F){const[N0,N1,H0,H1]=F.S.n,B0=F.boca,m0=(N0+H0)/2,m1=(N1+H1)/2,at=(th,et,st)=>{let y=H0,z=H1,r=faRot(B0[0]-H0,B0[1]-H1,et);y+=r[0];z+=r[1];y=N0+(y-N0)*(1+st);z=N1+(z-N1)*(1+st);r=faRot(y-m0,z-m1,th*.42);y=m0+r[0];z=m1+r[1];r=faRot(y-N0,z-N1,th*.58);return N0+r[0]},hd=Math.atan2(B0[0]-H0,B0[1]-H1);let best=[0,0,0,1e9];
 for(let st=0;st<=.4&&best[3]>.16;st+=.05)for(let th=0;th>-2.7;th-=.06){const et=clamp(-1.15-hd-th,-1.1,1.4),y=at(th,et,st),e=Math.abs(y-.1);if(y>-.05&&e<best[3])best=[th,et,st,e];if(y<.1)break}F.pasto=best}
const FAX={v:0,vis:0};
// coloca un animal: M = matriz 3×4, v = los 16 números, tinte
function faPon(k,lo,m,v,c){let im=faGet(k,lo);const F=FA[k];if(!im){lo=1-lo;im=F&&F.g[lo];if(!im)return}const i=F.n[lo];if(i>=im.instanceMatrix.count)return;F.n[lo]=i+1;wr(im,i,m);const A=im.geometry.attributes,o=i*4;for(let j=0;j<4;j++){A.iA.array[o+j]=v[j];A.iB.array[o+j]=v[4+j];A.iC.array[o+j]=v[8+j];A.iD.array[o+j]=v[12+j]}const C=im.instanceColor.array;C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
function wr(im,i,m){const A=im.instanceMatrix.array,o=i*16;for(let j=0;j<3;j++){A[o+j]=m[j];A[o+4+j]=m[3+j];A[o+8+j]=m[6+j];A[o+12+j]=m[9+j]}A[o+3]=A[o+7]=A[o+11]=0;A[o+15]=1}

// ---- cada animal: de lo que hace a los 16 números ----
const _fm=mNew(),_fv=new Float32Array(16),_ft=new Float32Array(15),faSem=q=>((q.ph||0)*7.77)%1;
const faPel=(L,r)=>{let s=0;for(const p of L)s+=p[2];r*=s;for(const p of L)if((r-=p[2])<=0)return p;return L[0]};
function faNace(q){const D=FAD[q.k],s=faSem(q),cr=q.g!=null&&q.g<.6,L=q.k==='wolf'&&Z.biome==='tundra'?D.pt:D.pel,p=faPel(L,(s*13.7)%1),b=.93+((s*31.3)%1)*.14,c=LC(p[0]);
 const mac=q.sx?q.sx==='m':q.k==='chick'?!Z.an.some(o=>o!==q&&o.k==='chick'&&o._r&&o._r.mac):(s*5.3)%1<.42;
 const R={x:q.x,y:q.y,hd:rnd()*6,ph:s,v:0,g:0,f:0,p:new Float32Array(15),s,c:[c[0]*b,c[1]*b,c[2]*b],kd:p[1],mac,sy:0,top:2,h:null,voz:0,cr,t:0};Object.defineProperty(q,'_r',{value:R,writable:true,configurable:true,enumerable:false});return R}
// índices de la postura
const FP={amp:0,mar:1,ech:2,cue:3,gir:4,cab:5,cad:6,cx:7,cy:8,ond:9,ala:10,pit:11,rol:12,alt:13,aga:14};
const faLados=q=>(q.ph*3|0)%2?1:-1;
function faDib(q,rd){const D=FAD[q.k];if(!D)return;const A=AN[q.k],t=U.uT.value,R=q._r||faNace(q),mx=q.x-R.x,my=q.y-R.y,md=Math.hypot(mx,my),dead=q.dead>0,cr=q.g!=null&&q.g<1,ad=!cr||q.g>.75,s=R.s;R.x=q.x;R.y=q.y;
 // rumbo y velocidad real, para que las patas pisen y no patinen
 const v=rd>0&&md<20?md/rd:0;R.v+=(v-R.v)*Math.min(1,rd*9);if(speed<1&&!md)R.v*=.8;let th=R.hd;if(md>.004&&md<20)th=Math.atan2(mx,my)+(D.lado?1.5708:0);else if(q.st==='attack'&&q.tgt)th=Math.atan2(q.tgt.x-q.x,q.tgt.y-q.y);else if(q.mi!=null)th=q.mi;
 const dh=Math.atan2(Math.sin(th-R.hd),Math.cos(th-R.hd)),gi=dh*Math.min(1,rd*(D.nada?2.5:6));if(!dead)R.hd+=gi;
 const esc=(.88+((q.ph*7)%1)*.2)*(cr?.4+.6*q.g:1)*(D.esc||1)*(R.mac&&ad?1.05:1),L=Math.max(.2,D.l*esc),vr=R.v/L,mv=R.v>.12&&!dead,run=q.st==='chase'||q.st==='flee';
 let g=D.salta?3:clamp((vr-1.7)/1.2,0,1)+clamp((vr-3.6)/1.4,0,1),am=mv?(g<1?lerp(clamp(.17+vr*.17,.19,.46),.5,g):lerp(.5,.8,Math.min(1,g-1))):0;if(D.salta)am=mv?.75:0;
 R.g+=(g-R.g)*Math.min(1,rd*5);const du=g<1?lerp(.62,.5,g):lerp(.5,.38,Math.min(1,g-1)),fr=mv?Math.min(D.salta?R.v/(L*5.5):R.v/(2*L*Math.sin(am)/du),3.1/Math.sqrt(Math.max(.18,L/2.6))):0;R.ph=(R.ph+fr*rd)%1;R.f+=((dead?1:0)-R.f)*Math.min(1,rd*5);
 // dónde está parado
 let y=standH(q.x,q.y),agua=0;const hielo=(Z.iceAmt||0)>=.6;if(A.swim)y=(run?-.25:-.62)+Math.sin(t+q.ph)*.12;else if(y<-.1&&!hielo){agua=1;const fl=Z.fl?Math.max(0,flL(Z,q.x,q.y)):0;y=q.k==='duck'?fl-.3*esc+Math.sin(t*2+q.ph)*.04:q.k==='croc'?-.62:q.k==='crab'?Math.max(y,-1.4):Math.max(y,fl-L*.86)}
 if(q.tc){R.tch=R.tch==null?faTecho(q.tc):R.tch;y=R.tch}else R.tch=null;if(R.h==null||Math.abs(R.h-y)>60)R.h=y;const sube=y-R.h;R.h+=sube*Math.min(1,rd*(Math.abs(sube)>1.5?5:14));y=R.h;
 R.sy=y;R.top=y+(D.yt||2)*esc*1.15;
 const X=X3(q.x),Q_=Z3(q.y);_sp.center.set(X,y+2,Q_);_sp.radius=7+D.z;if(!_pf.intersectsSphere(_sp))return;
 const dc=Math.hypot(camera.position.x-X,camera.position.y-y,camera.position.z-Q_);if(dc>D.yt*140+120)return;
 const lo=dc>FAX.hd||FAX.fuerza?1:0,F=FA[q.k];if(!F||!F.pasto&&!F.g[0]&&!F.g[1]){faGet(q.k,lo);if(!FA[q.k].m)return}
 const G=FA[q.k].pasto||[0,0,0],T=_ft,p=R.p;T.fill(0);T[0]=am;T[2]=0;
 // qué está haciendo
 const ac=dead?0:q.howl>0?'aulla':q.st==='wander'?(mv?0:q.ac):q.ac==='acecha'?'acecha':0,w=Math.sin(t*.9+s*30),lad=faLados(q);let cer=dead?1:0,exP=0,exR=0,exA=0,exC=0,resp=.012,len=0,meneo=Math.sin(t*1.5+s*30);
 T[7]=D.cola?D.cola[1]*meneo*(.35+.65*Math.max(0,Math.sin(t*.37+s*50))):0;T[4]=w*.22;T[5]=Math.sin(t*.7+s*11)*.07;
 if(mv){T[4]=clamp(-gi*4/(rd*60+.01),-.5,.5);const c=R.ph*6.2832;if(R.g<1.2){exC=Math.sin(c*2)*.05*(1+R.g);exA=Math.abs(Math.sin(c*(R.g>.5?1:2)))*L*am*(R.g>.5?.16:.06)}else if(R.g<2.5){exP=Math.cos(c+.6)*.1;exA=Math.max(0,Math.sin(c))*L*.2;exC=-Math.cos(c+.6)*.12}if(D.cola)T[8]=-D.cola[0]*clamp(R.g,0,1);
  if(D.salta){exA=Math.abs(Math.sin(R.ph*3.1416))*(.35+vr*.05)*esc;exP=Math.cos(R.ph*3.1416)*.32}if(D.dos)exC+=Math.sin(c*2)*.22;if(q.st==='flee'){T[3]=.1;T[5]=.08}if(q.st==='chase'){T[3]=-.3;T[5]=.22}}
 else if(q.st==='attack'){const c=Math.sin(t*9);T[3]=-.35+c*.25;T[5]=.35-c*.3;if(q.k==='bear')T[6]=1.02+c*.08;else if(D.senta||q.k==='croc'){T[11]=.12;exA=Math.max(0,c)*.25*L}}
 else if(ac==='pasta'||ac==='bebe'||ac==='escarba'){const al=ac==='pasta'&&Math.sin(t*.29+s*50)>.8;if(!al){T[3]=G[0]*(q.mi!=null?.8:1);T[5]=G[1];T[10]=G[2];T[4]=Math.sin(t*(ac==='escarba'?1.7:.45)+s*9)*(ac==='bebe'?.04:.3);exC=Math.sin(t*(ac==='bebe'?3.4:7.5)+s*9)*(ac==='bebe'?.03:.045)}else exC=Math.sin(t*7+s)*.03}
 else if(ac==='pica'){const c=(t*1.35+s*9)%1.7;if(c<1){T[3]=G[0]*.9;T[5]=G[1];T[10]=G[2];exC=Math.sin(t*15)*.16}else T[4]=lad*.7}
 else if(ac==='echado'){T[2]=1;if(q.k==='dog'||q.k==='cat')T[8]=.9;T[4]=Math.sin(t*.3+s*20)*.45;exC=D.senta?0:Math.sin(t*5+s*9)*.03}
 else if(ac==='duerme'){T[2]=1;cer=1;resp=.02;T[3]=G[0]*(D.senta?.42:.34);T[4]=lad*(D.senta||q.k==='deer'?1.5:.7);T[5]=D.senta?-.1:.1;T[7]=D.cola?lad*.9:0;if(q.k==='dog'||q.k==='cat'||q.k==='monkey')T[8]=1.05}
 else if(ac==='sienta'){if(D.senta){T[2]=-1;T[3]=-.42;T[5]=-.12}T[4]=w*.6}
 else if(ac==='rasca'){T[4]=lad*2;T[3]=-.45;T[5]=-.35;exC=Math.sin(t*13)*.09}
 else if(ac==='sacude'){exR=Math.sin(t*27)*.15}
 else if(ac==='juega'){const c=t*6.5+s*9;exA=Math.abs(Math.sin(c))*L*.42;exP=Math.sin(c*2)*.16;T[0]=.45;T[1]=3;R.ph=(c/3.1416)%1;if(D.cola)T[8]=-.6;T[4]=Math.sin(c*.5)*.5;R.hd+=rd*lad*1.6}
 else if(ac==='mira'){T[3]=.14;T[4]=Math.sin(t*1.1+s*20)*1.2}
 else if(ac==='aulla'){T[3]=D.senta?.25:.4;T[5]=.7;if(D.senta)T[2]=-1}
 if(q.st==='wander'||q.ac==='acecha')if(q.ac==='acecha'){T[14]=.24*D.l;T[3]=-.45;T[5]=.35;T[8]=.1}
 if(R.voz>0){R.voz-=rd;T[3]=Math.max(T[3],-.05);T[5]=.42;T[10]=0}
 if(q.k==='dog'&&!dead){const fe=q.ct>0||ac==='juega'||ac==='sienta';if(fe)T[7]=Math.sin(t*15+s)*.75;len=mv&&vr>2||ac==='echado'||ac==='sienta'}if(q.k==='cat'&&ac!=='duerme'&&ac!=='echado')T[8]=Math.sin(t*.8+s*7)*.3;
 if(q.ct>0){q.ct-=rd;exA+=Math.abs(Math.sin(q.ct*9))*.35*L}
 if(D.ondea)T[9]=q.k==='snake'?(mv?.46:.4):mv||A.swim?.55:.1;if(q.k==='croc'&&(mv||agua))T[7]=Math.sin(R.ph*6.28+t*2)*.55;
 if(D.ave){T[10]=T[3]?T[10]:0;const al=q.st==='flee'||q.su>0;R.al=(R.al||0)+((al?1:0)-(R.al||0))*Math.min(1,rd*8);if(al)exA+=Math.abs(Math.sin(t*9))*.5*esc}
 if(q.k==='duck'&&agua){T[0]=0;if(!mv&&Math.sin(t*.5+s*40)>.7){T[3]=-1.6;T[5]=-.6;exP=-.5}}
 // suavizado
 for(let i=0;i<15;i++)p[i]+=(T[i]-p[i])*Math.min(1,rd*(i<2?10:i===2||i===6?4:i===7&&q.k==='dog'?22:5.5));
 if(dead){p[2]*=.9;p[0]*=.8}
 // cuerpo
 const m=_fm,ec=p[2],hb=FA[q.k].S.b||[1,0],ha=FA[q.k].S.a||hb;m.fill(0);m[0]=m[4]=m[8]=esc;m[9]=X;m[10]=y+exA;m[11]=Q_;mY(m,R.hd);
 if(!lo&&D.l>1&&!agua&&!q.tc&&!A.swim){const e=D.z*.36*esc,sx=Math.sin(R.hd)*e,sz=Math.cos(R.hd)*e;mX(m,-clamp(Math.atan2(groundH(q.x+sx,q.y+sz)-groundH(q.x-sx,q.y-sz),2*e),-.5,.5))}
 if(R.f>.01){mT(m,0,(D.yt*.2)*R.f,0);mZ(m,1.5*R.f*lad);if(q.dead<2.5)m[10]-=(2.5-q.dead)*.5}
 if(ec>.01)mT(m,0,-D.ca*ec,0);if(p[14]>.01)mT(m,0,-p[14],0);
 if(ec<-.01){const sg=.62*-ec,ny=hb[0]+(ha[0]-hb[0])*Math.cos(sg)+(ha[1]-hb[1])*Math.sin(sg);mT(m,0,hb[0]-(ny-ha[0]),hb[1]);mX(m,-sg);mT(m,0,-hb[0],-hb[1])}
 if(p[6]>.01){mT(m,0,hb[0],hb[1]);mX(m,-p[6]);mT(m,0,-hb[0],-hb[1])}
 if(exP||p[11])mX(m,-(exP+p[11]));if(exR||p[12])mZ(m,exR+p[12]);if(sube>1.5||sube<-1.5)mX(m,-clamp(sube*.12,-.7,.7));
 // rasgos: macho, adulto, carga, collar, ojos cerrados, lengua o ubre
 const e=Z.e,dom=A.dom||q.fm,cg=q.cg||q.fm&&ad&&e>=1&&e<6&&(q.k==='camel'||q.k==='llama'||q.k==='horse'||q.k==='reindeer')&&(s*17)%1<.55;if(!cer&&(t*.21+s*9)%1<.022)cer=1;
 const fx=(R.mac&&ad?1:0)|(ad?2:0)|(cg?4:0)|(dom&&(e>=1&&(q.k==='dog'||q.k==='cat')||e>=2&&(s*23)%1<.6)?8:0)|(cer?16:0)|(len||q.k==='cow'&&ad&&!R.mac?32:0),kd=cr&&q.g<.6&&q.k==='deer'?3:cr&&q.g<.7&&q.k==='boar'?4:R.kd,V=_fv;
 V[0]=R.ph;V[1]=p[0];V[2]=D.salta||p[1]>1?3:R.g;V[3]=ec+(p[14]>.01?.22*p[14]/(.24*D.l):0);V[4]=p[3]+exC;V[5]=p[4];V[6]=p[5]+exC*.6;V[7]=p[6];V[8]=p[7];V[9]=p[8];V[10]=p[9];V[11]=D.ave?(R.al>.05?Math.sin(t*26)*.8*R.al+.5*R.al:0):p[10];V[12]=s;V[13]=kd*64+fx;V[14]=cr?clamp(1.15-q.g*1.2,0,1):0;V[15]=Math.sin(t*(cer?1.3:2.3)+s*20)*resp*(D.lana===1?.25:1)-(D.lana&&q.esq>0?.034*sst(0,25,q.esq):0);
 if(q.k==='snake')V[0]=R.ph*.5+t*.02;else if(D.ondea||D.nada)V[0]=(t*(run?1.6:.7)+s)%1;
 faPon(q.k,lo,m,V,R.c);FAX.vis++;
 if(run&&mv&&!lo&&!agua&&L>1&&rnd()<rd*5&&typeof smoke==='function')smoke(X-Math.sin(R.hd)*D.z*.4,y+.3,Q_-Math.cos(R.hd)*D.z*.4,{s:.35,gs:1.3,l:1.1,a:.26,c:'#b3a385',vy:1.1})
 // voces, de a una y solo cerca
 if(!dead&&D.voz&&dc<85&&FAX.voz<=0&&rnd()<rd*(q.k==='chick'?.09:.035)&&ac!=='duerme'&&speed&&U.uNight.value<.6)faHabla(q)}
function faHabla(q,v=1){const D=FAD[q.k],R=q._r;if(!D||!D.voz)return;FAX.voz=3+rnd()*5;if(R)R.voz=1.1;sfx(D.voz,v*.55*camNear(q.x,q.y))}
// altura del techo donde se echa el gato: se mide una vez sobre la forma de la casa
const faRy=new THREE.Raycaster();
function faTecho(b){let h=null;try{const g=bldGeo(b.ty,b.e,bVar(b),Z.biome,b.cls);if(g){const M=new THREE.Mesh(g);faRy.set(new THREE.Vector3(1.5,90,0),new THREE.Vector3(0,-1,0));const r=faRy.intersectObject(M);if(r.length)h=r[0].point.y}}catch(e){}return(b._y||0)+(h==null||h>40?hgt(b)*.8:h)}

// ---- aves de paso y de plaza, mariposas, peces y delfines: solo se ven, no pesan en la simulación ----
// n cuántas · c colores · e tamaño · m: suelo (picotea y sale volando) o cielo (planea en círculos) · f aleteos por segundo
const AVK={paloma:{n:9,c:['#8f97a6','#a5abb5','#6d7482','#d8d6d0','#9a8478'],e:.82,m:'suelo',f:4.6},gorrion:{n:8,c:['#a5794f','#8a6440','#c49a6a'],e:.56,m:'suelo',f:7},gaviota:{n:7,c:['#fbfaf5','#f2f1ec','#e6e6e4'],e:1.12,m:'cielo',f:2.3,h:13},guacamayo:{n:6,c:['#e0392c','#2f78d8','#f0b428','#2fa05a'],e:1.05,m:'cielo',f:3.2,h:15},rapaz:{n:3,c:['#5a4030','#3f3128','#7a5a3c'],e:1.75,m:'cielo',f:1.3,h:30},cuervo:{n:6,c:['#2a2b33','#34343c'],e:.86,m:'suelo',f:3.4},ganso:{n:0,c:['#a59a8c','#c8c0b2'],e:1.7,m:'cielo',f:2.4,h:30}};
const AVB={pradera:['gorrion','rapaz'],bosque:['cuervo','gorrion'],selva:['guacamayo'],desierto:['rapaz'],tundra:['cuervo'],costa:['gaviota'],colinas:['rapaz','cuervo']};
const AVES=[];let avZ=null,avT=0;
const avSitio=()=>{for(let i=0;i<12;i++){const x=PX+(rnd()-.5)*90,y=PY+2+(rnd()-.5)*46;if(land(x,y)&&!onRoad(x,y)&&!Z.bld.some(b=>Math.abs(b.x-x)<10&&y<b.y+2&&y>b.y-15))return[x,y]}return[PX+14,PY+8]};
function avArma(){AVES.length=0;avZ=Z;if(PLA(Z.w)&&!conAire(Z.w))return;const L=(AVB[Z.biome]||AVB.pradera).slice();if(Z.e>=2&&Z.biome!=='selva')L[0]=Z.biome==='costa'?'gaviota':'paloma';if(Z.e>=2&&Z.biome==='costa')L.push('paloma');if(Z.e>=8&&PLA(Z.w))L.length=1;
 for(const k of L.slice(0,Q.lod?2:1)){const D=AVK[k],s=avSitio(),n=Q.lod<50?Math.ceil(D.n*.6):D.n,B={k,D,cx:s[0],cy:s[1],a:rnd()*6,T:4+rnd()*8,st:D.m==='suelo'?'suelo':'vuela',L:[]};for(let i=0;i<n;i++){const x=B.cx+(rnd()-.5)*9,y=B.cy+(rnd()-.5)*7,h=D.m==='suelo'?standH(x,y):D.h+rnd()*4;B.L.push({x,y,h,vx:0,vy:0,vh:0,tx:x,ty:y,t:rnd()*3,hd:rnd()*6,s:rnd(),fo:D.m==='suelo'?1:0,c:LC(D.c[i%D.c.length]),wa:rnd()*6,pk:0,ro:0})}AVES.push(B)}}
const avVuela=(B,x,y)=>{if(B.D.m!=='suelo'||B.st==='vuela')return;B.st='vuela';B.T=5+rnd()*5;B.a=rnd()*6;const s=avSitio();B.cx=s[0];B.cy=s[1];for(const o of B.L){o.t=rnd()*.35;o.vh=5+rnd()*4;const d=Math.hypot(o.x-x,o.y-y)||1;o.vx=(o.x-x)/d*7;o.vy=(o.y-y)/d*7}if(cam.dist<120)sfx('aleteo',.5*camNear(x,y))};
function faAve(X,y,Y,hd,pit,ro,e,fo,al,cue,s,c,lo,am,ph){const m=_fm,V=_fv;m.fill(0);m[0]=m[4]=m[8]=e;m[9]=X;m[10]=y;m[11]=Y;mY(m,hd);if(ro)mZ(m,ro);if(pit)mX(m,-pit);V.fill(0);V[0]=ph||0;V[1]=am||0;V[3]=fo;V[4]=cue;V[6]=cue*.4;V[11]=al;V[12]=s;faPon('ave',lo,m,V,c)}
function avPaso(rd){const t=U.uT.value,sd=speed?rd:0,lo=cam.dist>FAX.hd*.8?1:0,nx=U.uNight.value>.55||Z.wxs.rain>.35||Z.wxs.snow>.5;if(avZ!==Z||AVES.length&&(avT-=rd)<0){avT=40;if(avZ!==Z||!nx&&AVES.e!==Z.e){avArma();AVES.e=Z.e}}
 for(const B of AVES){const D=B.D;
  if(B.st==='suelo'){B.ck=(B.ck||0)-sd;if(B.ck<0){B.ck=.25;for(const a of Z.ppl)if(!a.in&&a.st==='walk'&&Math.abs(a.x-B.cx)<12&&Math.abs(a.y-B.cy)<10){const o=B.L.find(o=>Math.hypot(a.x-o.x,a.y-o.y)<3.2);if(o){avVuela(B,a.x,a.y);break}}if(nx||Z.bolts.length||Z.fireN>3)avVuela(B,B.cx,B.cy)}}
  else{B.T-=sd;B.a+=sd*(D.m==='suelo'?.75:.2+.1*Math.sin(t*.1));if(D.m==='suelo'&&B.T<0&&!nx)B.st='suelo'}
  const R0=D.m==='suelo'?15:26+Math.sin(t*.07+B.a)*9,H0=D.m==='suelo'?(nx?46:13):nx?60:D.h;
  for(let i=0;i<B.L.length;i++){const o=B.L[i];
   if(B.st==='suelo'){const gy=standH(o.tx,o.ty),dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);
    if(o.fo<.5){if(d>14||o.lj!==B.T){o.lj=B.T;o.tx=B.cx+(rnd()-.5)*9;o.ty=B.cy+(rnd()-.5)*7}const sp=Math.min(13,3+d*.9);o.vx+=(dx/(d||1)*sp-o.vx)*Math.min(1,sd*2.4);o.vy+=(dy/(d||1)*sp-o.vy)*Math.min(1,sd*2.4);const hh=gy+Math.min(11,d*.42);o.vh=(hh-o.h)*2.2;if(d<.9&&o.h-gy<.5){o.fo=1;o.vx=o.vy=o.vh=0;o.h=gy;o.t=rnd()*2}}
    else{o.t-=sd;if(o.t<0){o.t=.7+rnd()*2.6;if(rnd()<.5){o.tx=B.cx+(rnd()-.5)*10;o.ty=B.cy+(rnd()-.5)*8}else o.pk=1.1}const q=d>.15&&sd;o.pk-=sd;const v=q?2.2:0;o.vx=q?dx/d*v:0;o.vy=q?dy/d*v:0;o.vh=0;o.h=standH(o.x,o.y);o.wa+=v*sd*2.6}}
   else{o.t-=sd;if(o.t>0&&o.fo>.5)continue;o.fo=0;const a=B.a+i*.23+Math.sin(t*.4+i*2)*.25,r=R0*(1+.22*Math.sin(i*2.1+t*.2)),X=B.cx+Math.cos(a)*r,Y=B.cy+Math.sin(a)*r*.8,H1=H0+Math.sin(t*.5+i)*1.6+(i%3)*1.1,dx=X-o.x,dy=Y-o.y,d=Math.hypot(dx,dy)||1,sp=D.m==='suelo'?14:clamp(d*.8,6,15);o.vx+=(dx/d*sp-o.vx)*Math.min(1,sd*1.7);o.vy+=(dy/d*sp-o.vy)*Math.min(1,sd*1.7);o.vh+=((H1+Math.max(0,groundH(X,Y))-o.h)*.9-o.vh)*Math.min(1,sd*2)}
   o.x+=o.vx*sd;o.y+=o.vy*sd;o.h+=o.vh*sd;if(nx&&o.h>40)continue;const sv=Math.hypot(o.vx,o.vy);if(sv>.3){const th=Math.atan2(o.vx,o.vy),dh=Math.atan2(Math.sin(th-o.hd),Math.cos(th-o.hd));o.hd+=dh*Math.min(1,sd*7);o.ro+=(clamp(-dh*2.2,-.7,.7)-o.ro)*Math.min(1,sd*4)}
   const wx=X3(o.x),wy=Z3(o.y);_sp.center.set(wx,o.h,wy);_sp.radius=3;if(!_pf.intersectsSphere(_sp))continue;let al=0;if(o.fo<.5){const pl=D.m==='cielo'&&Math.sin(t*.5+o.s*30)<(B.k==='rapaz'?.75:.1)||o.vh<-2;o.wa+=sd*6.2832*D.f*(o.vh>1?1.25:1);o.al=(o.al||0)+((pl?0:1)-(o.al||0))*Math.min(1,sd*3);al=lerp(.14+Math.sin(t*1.3+o.s*9)*.05,Math.sin(o.wa)*.85+.12,o.al)}
   const q=o.fo>.5;faAve(wx,o.h,wy,o.hd,q?0:clamp(o.vh*.05,-.4,.5),q?0:o.ro,D.e*(.92+o.s*.16),q?1:0,al,q?(o.pk>0?-1.5-Math.sin(t*17)*.5:Math.sin(o.wa*2)*.25):0,o.s,o.c,lo,q&&sv>.3?.5:0,o.wa*.5)}}
 // bandadas que cruzan el cielo
 const cv=LC(Z.biome==='costa'?'#f2f1ec':Z.biome==='selva'?'#d8402f':Z.season===2||Z.biome==='tundra'?'#a59a8c':'#4a4a52');for(const v of Z.veh)if(v.k==='bird')faAve(X3(v.x),v.h+Math.sin(t*1.1+v.ph)*.4,Z3(v.y),v.v>0?1.5708:-1.5708,0,Math.sin(t*.7+v.ph)*.08,1.5,0,Math.sin(t*(2.2+v.ph*.05)*6.2832+v.ph)*.62+.14,0,.3,cv,1,0,0)}
// mariposas: cada una con su rincón, cerca de donde mirás
const MARI=[];
function mariPaso(rd){const X=Z.wxs;if(cam.dist>78||U.uNight.value>.2||X.rain>.15||X.snow>.1||Z.season===3&&!Z.warm||Z.biome==='tundra'||Z.biome==='desierto'||PLA(Z.w)||!Q.lod)return;const t=U.uT.value,D=FAD.mariposa.pel;while(MARI.length<11)MARI.push({x:1e6,y:0,s:rnd(),i:MARI.length});
 for(const o of MARI){if(Math.hypot(o.x-cam.x,o.y-cam.y)>42){for(let i=0;i<4;i++){const a=rnd()*6.28,r=8+rnd()*28;o.x=cam.x+Math.cos(a)*r;o.y=cam.y+Math.sin(a)*r;if(gH(o.x,o.y)>.5)break}o.g=gH(o.x,o.y)}if(o.g<.4)continue;const a=t*.55+o.s*50,x=o.x+Math.sin(a)*3.2+Math.sin(a*2.3)*1.1,y=o.y+Math.cos(a*.83)*3+Math.sin(a*3.1)*.6,po=Math.sin(a*.7)>.75,h=o.g+(po?1.1:1.9+Math.sin(a*1.9)*.8+Math.abs(Math.sin(t*7+o.s*9))*.22),m=_fm,V=_fv,hd=a*1.3+Math.sin(a*2)*.8;m.fill(0);m[0]=m[4]=m[8]=.95;m[9]=x;m[10]=h;m[11]=y;mY(m,hd);V.fill(0);V[11]=po?.9+Math.sin(t*2.5)*.4:.35+Math.sin(t*23+o.s*30)*1.05;V[12]=o.s;faPon('mariposa',0,m,V,LC(D[o.i%D.length][0]))}}
// saltos en el agua: peces en cualquier lado, delfines en la costa
const SALT=[];let salT=2;const salpica=(x,y,n,f)=>{for(let i=0;i<n;i++)Z.parts.push({x:x+(rnd()-.5)*f,y:y+(rnd()-.5)*f,h:.1,vx:(rnd()-.5)*7*f,vz:(rnd()-.5)*7*f,vy:-5-rnd()*5*f,l:.6+rnd()*.3,c:'#9dbccb',s:.8,g:22})};
function saltPaso(rd){if(cam.dist<210&&speed&&(Z.iceAmt||0)<.4&&!Z.fl&&!(PLA(Z.w)&&!(terE(Z.w)>=4))&&Z.waves.length>12&&(salT-=rd)<0){salT=2.2+rnd()*4.5;const cx=cam.x-Z.ox,cy=cam.y-Z.oy;for(let i=0;i<14;i++){const w=pick(Z.waves);if(Math.hypot(w[0]-cx,w[1]-cy)>cam.dist*.7+20)continue;const de=Z.biome==='costa'&&deepAt(w[0],w[1])&&rnd()<.45,a=rnd()*6.28;if(de)for(let j=0;j<3;j++)SALT.push({k:'delfin',x:w[0]+(j-1)*5,y:w[1]+(j%2)*4,a,t:-j*.35,T:1.5,h:3.4,d:11,n:2,s:rnd()});else SALT.push({k:'pez',x:w[0],y:w[1],a,t:0,T:.75,h:1.9+rnd(),d:3.4,n:1,s:rnd()});break}}
 for(let i=SALT.length-1;i>=0;i--){const o=SALT[i],D=FAD[o.k],t0=o.t;o.t+=rd;if(o.t<0)continue;if(t0<=0)salpica(o.x,o.y,o.k==='pez'?5:9,o.k==='pez'?.7:1.6);const u=o.t/o.T;if(u>=1){const ex=o.x+Math.sin(o.a)*o.d,ey=o.y+Math.cos(o.a)*o.d;salpica(ex,ey,o.k==='pez'?6:12,o.k==='pez'?.8:1.8);if(--o.n>0&&wat(ex+Math.sin(o.a)*o.d*1.6|0,ey+Math.cos(o.a)*o.d*1.6|0)){o.x=ex+Math.sin(o.a)*2;o.y=ey+Math.cos(o.a)*2;o.t=-.5}else SALT.splice(i,1);continue}
  const m=_fm,V=_fv,e=o.k==='pez'?1:.9;m.fill(0);m[0]=m[4]=m[8]=e;m[9]=X3(o.x+Math.sin(o.a)*o.d*u);m[10]=-.9+o.h*4*u*(1-u);m[11]=Z3(o.y+Math.cos(o.a)*o.d*u);mY(m,o.a);mX(m,-Math.atan2(o.h*4*(1-2*u),o.d));V.fill(0);V[0]=o.t*2;V[10]=o.k==='pez'?.16:.3;V[12]=o.s;faPon(o.k,cam.dist>90?1:0,m,V,LC(D.pel[o.s*D.pel.length|0][0]))}}
// carretas: el carro sin la caja que hacía de caballo, tirado por un animal de verdad según la región
{const K=new Kit();K.box(0,1.5,0,6,.4,3.4,'#8d6a42');for(const z of[-1.7,1.7]){K.box(0,1.9,z,6,.5,.2,'#a07c4e');K.box(0,2.6,z,6,.5,.2,'#a07c4e');for(const x of[-2.6,0,2.6])K.box(x,1.7,z*1.03,.25,1.7,.16,'#7a5534')}for(const x of[-3,3])K.box(x,1.9,0,.2,1.2,3.4,'#a07c4e');K.blob(-1.3,2.6,0,1.5,1,1.25,'#d8b04a',1,.1);K.blob(1.4,2.5,-.5,.8,.95,.75,'#c9a27a',1,.06);K.blob(1.5,2.5,.75,.75,.85,.7,'#b88a5c',1,.06);K.cyl(1.4,3.3,-.5,.24,.3,6,'#8a6240');K.cyl(1.5,3.2,.75,.22,.3,6,'#7a5534');
 for(const z of[-2.05,2.05]){K.at(-.4,1.55,z);const n=14,r=1.55;for(let i=0;i<n;i++){const p=i/n*6.283,q=(i+1)/n*6.283,c=Math.cos,s=Math.sin;for(const e of[1,-1]){const A=[c(p)*r,s(p)*r,.13*e],B=[c(q)*r,s(q)*r,.13*e],C=[c(q)*r*.8,s(q)*r*.8,.13*e],D=[c(p)*r*.8,s(p)*r*.8,.13*e];e>0?K.quad(A,B,C,D,'#6b4526'):K.quad(D,C,B,A,'#6b4526')}K.quad([c(q)*r,s(q)*r,-.13],[c(q)*r,s(q)*r,.13],[c(p)*r,s(p)*r,.13],[c(p)*r,s(p)*r,-.13],'#3f3a38')}for(let i=0;i<4;i++){const p=i*.785,c=Math.cos(p),s=Math.sin(p);for(const e of[1,-1]){const A=[c*1.3-s*.09,s*1.3+c*.09,.05*e],B=[-c*1.3-s*.09,-s*1.3+c*.09,.05*e],C=[-c*1.3+s*.09,-s*1.3-c*.09,.05*e],D=[c*1.3+s*.09,s*1.3-c*.09,.05*e];e>0?K.quad(A,B,C,D,'#8a6240'):K.quad(D,C,B,A,'#8a6240')}}K.off();K.box(-.4,1.35,z,.5,.5,.42,'#4a3220')}
 for(const z of[-1.25,1.25]){K.box(4.4,1.7,z,3.2,.2,.18,'#6b4a2c');K.at(6,1.75,z);K.quad([-.2,0,.09],[2.8,.9,.09],[2.8,1.1,.09],[-.2,.2,.09],'#6b4a2c');K.quad([2.8,.9,-.09],[-.2,0,-.09],[-.2,.2,-.09],[2.8,1.1,-.09],'#6b4a2c');K.quad([-.2,.2,.09],[2.8,1.1,.09],[2.8,1.1,-.09],[-.2,.2,-.09],'#7a5534');K.off()}PI_.cart.geometry=K.geo()}
const FAC=[];
function faCarros(rd){const im=PI_.cart,n=Math.min(pc.cart||0,14),A=im.instanceMatrix.array,by=Z.biome,K=by==='desierto'?['camel']:by==='tundra'?['reindeer']:by==='selva'?['bufalo']:by==='colinas'?['horse','llama']:['horse','bufalo','horse'];for(let i=0;i<n;i++){const o=i*16,s=Math.hypot(A[o],A[o+1],A[o+2]);if(s<.2)continue;const k=K[i%K.length],D=FAD[k],m=_fm,V=_fv,P=FAC[i]||(FAC[i]={x:0,z:0,v:0,ph:0}),e=(k==='llama'?1.15:k==='camel'?.72:k==='reindeer'?.95:.84);for(let j=0;j<3;j++){m[j]=A[o+j];m[3+j]=A[o+4+j];m[6+j]=A[o+8+j];m[9+j]=A[o+12+j]}
  mT(m,7.9,0,0);const d=Math.hypot(m[9]-P.x,m[11]-P.z);P.x=m[9];P.z=m[11];const v=d<6&&rd>0?d/rd:0;P.v+=(v-P.v)*Math.min(1,rd*6);_sp.center.set(m[9],m[10]+2,m[11]);_sp.radius=6;if(!_pf.intersectsSphere(_sp))continue;const am=P.v>.3?.4:0;P.ph=(P.ph+Math.min(2.2,P.v/(2*D.l*e*.39/.62))*rd)%1;mY(m,1.5708);for(let j=0;j<9;j++)m[j]*=e/.8;V.fill(0);V[0]=P.ph;V[1]=am;V[4]=Math.sin(P.ph*12.566)*.05-.06;V[8]=Math.sin(U.uT.value*1.4+i)*.2;V[12]=(i*.37+.21)%1;V[13]=2|(k==='horse'?0:k==='bufalo'?8:0);const p=D.pel[i%D.pel.length];faPon(k,Math.hypot(camera.position.x-m[9],camera.position.y-m[10],camera.position.z-m[11])>FAX.hd?1:0,m,V,LC(p[0]))}}

// ---- ciclo ----
function faIni(){faBuilt=0;FAX.vis=0;FAX.hd=Q.lod<50?28:Q.lod*.72;FAX.voz=(FAX.voz||0)-R3.dt;for(const k in FA)FA[k].n[0]=FA[k].n[1]=0}
function faZona(rd){for(const q of Z.an)faDib(q,rd);if(Z===ACT()&&cam.dist<330)pollPaso(rd)}
function faFin(){const rd=R3.dt;if(Z&&Z.live){if(cam.dist<330){avPaso(rd);mariPaso(rd);saltPaso(rd)}if(cam.dist<300)faCarros(rd)}pc.bird=0;
 for(const k in FA){const F=FA[k];for(let i=0;i<2;i++){const im=F.g[i];if(!im)continue;const n=F.n[i];done(im,n);if(n)for(const a of['iA','iB','iC','iD']){const b=im.geometry.attributes[a];b.clearUpdateRanges();b.addUpdateRange(0,n*4);b.needsUpdate=true}}}}
// pollitos y patitos en fila detrás de la madre
function pollPaso(rd){let m=0;for(const q of Z.an){if(q.k!=='chick'&&q.k!=='duck'||q.dead||!q._r||q._r.mac||(q.g!=null&&q.g<1))continue;if(++m>2)break;const R=q._r,n=3+(R.s*20|0)%3,L=R.po||(R.po=Array.from({length:n},(_,i)=>({x:q.x-i,y:q.y,hd:0,ph:rnd(),v:0,s:rnd()})));let ax=q.x-Math.sin(R.hd)*1.1,ay=q.y-Math.cos(R.hd)*1.1;const t=U.uT.value;
  for(let i=0;i<n;i++){const o=L[i],qx=mvP(q)?0:Math.sin(i*2.4+R.s*9)*1.1,qy=mvP(q)?0:Math.cos(i*2.4+R.s*9)*1.1,dx=ax+qx-o.x,dy=ay+qy-o.y,d=Math.hypot(dx,dy);let v=0;if(d>30){o.x=ax;o.y=ay}else if(d>.35&&rd>0){v=Math.min(9,2+d*2.2);const s=Math.min(d,v*rd);o.x+=dx/d*s;o.y+=dy/d*s;const dh=Math.atan2(Math.sin(Math.atan2(dx,dy)-o.hd),Math.cos(Math.atan2(dx,dy)-o.hd));o.hd+=dh*Math.min(1,rd*9)}o.v+=(v-o.v)*Math.min(1,rd*8);o.ph=(o.ph+Math.min(7,o.v*2)*rd)%1;ax=o.x-Math.sin(o.hd)*.75;ay=o.y-Math.cos(o.hd)*.75;
   const X=X3(o.x),Y=Z3(o.y);let y=standH(o.x,o.y);const ag=y<-.1;if(ag)y=-.14+Math.sin(t*2.2+i)*.03;_sp.center.set(X,y,Y);_sp.radius=2;if(cam.dist>150||!_pf.intersectsSphere(_sp))continue;const M=_fm,V=_fv,dm=q.ac==='duerme';M.fill(0);M[0]=M[4]=M[8]=.44;M[9]=X;M[10]=y+(o.v>.5?Math.abs(Math.sin(o.ph*6.28))*.06:0);M[11]=Y;mY(M,o.hd);if(dm)mT(M,0,-.34,0);V.fill(0);V[0]=o.ph;V[1]=o.v>.4&&!ag?.55:0;V[3]=dm?1:0;const pk=!dm&&o.v<.4&&(t*1.1+o.s*9)%2<.8;V[4]=pk?-1.5+Math.sin(t*16)*.3:0;V[11]=o.v>5?Math.sin(t*28)*.5+.3:0;V[12]=o.s;V[13]=dm?16:0;V[14]=1;faPon(q.k,cam.dist>FAX.hd*.7?1:0,M,V,LC(q.k==='chick'?'#f7d24a':i%2?'#f2d65a':'#c9a44a'))}}}
const mvP=q=>q._r&&q._r.v>.4;

// ---- toques, sustos y voces ----
function faSusto(x,y,r=14){for(const q of Z.an){if(q.dead||q.tc||AN[q.k].pred||q.st==='chase')continue;const d=Math.hypot(q.x-x,q.y-y);if(d<r&&(!isDom(q)||q.k==='chick'||q.k==='duck')){q.su=1.4+rnd();q.sux=x;q.suy=y}}for(const B of AVES)if(B.st==='suelo'&&Math.hypot(B.cx-x,B.cy-y)<r+6)avVuela(B,x,y)}
{const s0=sceneTap;sceneTap=function(px,py){const tl=tool;s0(px,py);if(tl||view!=='scene'||!Z||!Z.live||selP||selC)return;
 if(selA&&!selA.dead){const q=selA,A=AN[q.k];faHabla(q,1.6);if(isDom(q)&&!A.pred){q.ct=.7;if(q.ac==='duerme')q.ac='mira';for(let i=0;i<4;i++)Z.parts.push({x:q.x+(rnd()-.5)*2,y:q.y,h:(FAD[q.k]?FAD[q.k].yt:2)*1.1+rnd(),vx:(rnd()-.5)*3,vy:-5-rnd()*3,l:.9,c:'#ff7aa0',s:.8,g:-1,gl:1});if(q.k==='chick'||q.k==='duck')faSusto(q.x,q.y+1,5)}else if(!A.pred){q.su=1.8;q.sux=q.x+(rnd()-.5);q.suy=q.y+1}return}
 const g=cam.dist<200&&pickGround(px,py);if(g)faSusto(g.x,g.y)}}
// se toca al animal donde se lo ve: del lomo a las patas, también arriba de un techo
{const p0=pickAnimal;pickAnimal=function(px,py){let b=null,bz=null,bd=22;if(cam.dist>320)return null;eachLive(z=>{for(const q of z.an){if(q.dead||!q._r)continue;const R=q._r,p=project(X3(q.x),(R.sy+R.top)/2,Z3(q.y));if(p.z>1)continue;const u=project(X3(q.x),R.top,Z3(q.y)),r=Math.abs(u.y-p.y),d=Math.max(0,Math.hypot(px-p.x,py-p.y)-r*.9);if(d<bd){bd=d;b=q;bz=z}}});if(bz&&bz!==Z)setActive(bz);return b||p0(px,py)}}
// la ficha dice qué está haciendo
{const u0=uiCard;uiCard=function(){u0();const q=selA;if(q&&!q.dead&&view==='scene'){const p=$('card').querySelector('p');if(p){const h=p.textContent.replace(/ · tranquilo$/,` · ${anHace(q)}`).replace(/^Salvaje/,q.g!=null&&q.g<.6?'Cría salvaje':'Salvaje');if(h!==p.textContent)p.textContent=h}}}}
Object.assign(SFX,{mugido:v=>{tn(156,'sawtooth',.14,.95,.05*v,0,116);tn(158,'triangle',.14,1.05,.12*v,0,118)},balido:v=>{for(let i=0;i<7;i++)tn(430-i*9+(i%2)*26,'sawtooth',.012,.085,.036*v,i*.07,410)},relincho:v=>{for(let i=0;i<11;i++)tn(980-i*46+(i%2)*90,'sawtooth',.01,.075,.034*v,i*.062,900-i*46)},'oinc':v=>{for(const d of[0,.19]){nz('bandpass',380,2.5,.02,.12,.34*v,d);tn(120,'sawtooth',.02,.12,.05*v,d,92)}},ladrido:v=>{for(const d of[0,.24]){tn(430,'square',.004,.1,.045*v,d,210);nz('bandpass',900,1.4,.004,.08,.26*v,d)}},maullido:v=>{tn(640,'triangle',.09,.42,.09*v,0,820);tn(1280,'sine',.09,.36,.02*v,0,1500)},cacareo:v=>{for(let i=0;i<4;i++)tn(690+(i===3?240:i*18),'square',.008,i===3?.17:.055,.026*v,i*.12,560)},cuac:v=>{for(const d of[0,.17,.33])tn(310,'sawtooth',.008,.11,.045*v,d,215)},rugido:v=>{nz('lowpass',330,1.2,.09,.7,.55*v);tn(92,'sawtooth',.1,.75,.12*v,0,58)},'gruñido':v=>{tn(112,'sawtooth',.04,.4,.07*v,0,84);nz('lowpass',420,1,.04,.3,.16*v)},chillido:v=>{for(let i=0;i<3;i++)tn(1250,'triangle',.02,.12,.05*v,i*.15,1750)},aleteo:v=>{for(let i=0;i<6;i++)nz('bandpass',700+i*60,1.2,.008,.05,.2*v*(1-i*.12),i*.075)}});
