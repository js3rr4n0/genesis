// Detalle de la gente: cuerpos, ropa, caras y movimiento.
// Cada persona es una malla con huesos. Sus matrices, colores y medidas viajan en una fila de una textura y todas se dibujan juntas:
// la ropa, la cara y los estampados los pinta el shader, así cada una es distinta sin sumar llamadas.
//@exp GT_,gentM,gtLook,gtMs,drawPerson,peopleBegin,peopleEnd,gtBarrio,gtRetrato
const GTB=17,GTP=GTB*3,GTW=GTP+21,GTN=300; // huesos, primer dato, ancho y filas
// huesos: 0 cadera 1 pecho 2 cabeza · 3-5 brazo izq (brazo, antebrazo, mano) 6-8 der · 9-11 pierna izq 12-14 der · 15 pelo que cuelga 16 capa
const gtD=new Float32Array(GTW*GTN*4),gtT=new THREE.DataTexture(gtD,GTW,GTN,THREE.RGBAFormat,THREE.FloatType);gtT.minFilter=gtT.magFilter=THREE.NearestFilter;gtT.needsUpdate=true;
const HCY=3.34,SHX=.79,SHY=1.96,ELY=.94,WRY=-.06,HPX=.33,KNY=-1.44,ANY=-2.7; // alturas del cuerpo en reposo
// ---------- modelado ----------
const gx2=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
// curva suave por puntos [x,...valores]
const crvG=(L,x,k)=>{let i=0;while(i<L.length-2&&x>L[i+1][0])i++;const a=L[i],b=L[i+1],t=clamp((x-a[0])/(b[0]-a[0]),0,1),h=b[0]-a[0],p=L[i-1]||a,n=L[i+2]||b,m0=(b[k]-p[k])/(b[0]-p[0]||1)*h,m1=(n[k]-a[k])/(n[0]-a[0]||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1};
class GMod{constructor(){this.p=[];this.b=[];this.m=[];this.c=[];this.i=[];this.pol=[]}
 // malla en anillos: f(u,v) da el punto; a(u,v,p) da [hueso, hueso, peso del segundo, tipo, 4 pesos de forma, 2 coordenadas]
 grid(nu,nv,f,a,o={}){const B=this.p.length/3,cu=nu+(o.open?1:0);
  for(let j=0;j<=nv;j++){let d=0,q0=null;for(let i=0;i<cu;i++){const u=i/nu,v=j/nv,q=f(u,v),w=typeof a==='function'?a(u,v,q):a;if(!q0)q0=q;d=Math.max(d,Math.abs(q[0]-q0[0])+Math.abs(q[1]-q0[1])+Math.abs(q[2]-q0[2]));this.p.push(q[0],q[1],q[2]);this.b.push(w[0],w[1],w[2],w[3]);this.m.push(w[4]||0,w[5]||0,w[6]||0,w[7]||0);this.c.push(w[8]||0,w[9]||0)}if(d<1e-5)this.pol.push([B+j*cu,cu])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a0=B+j*cu+i,b0=B+j*cu+(i+1)%cu,c0=b0+cu,d0=a0+cu;if(o.flip)this.i.push(a0,c0,b0,a0,d0,c0);else this.i.push(a0,b0,c0,a0,c0,d0)}return this}
 // bola estirada
 ball(x,y,z,rx,ry,rz,nu,nv,at){return this.grid(nu,nv,(u,v)=>{const a=u*6.2832,p=(v-.5)*3.1416,c=Math.cos(p);return[x+Math.sin(a)*c*rx,y+Math.sin(p)*ry,z+Math.cos(a)*c*rz]},(u,v,q)=>typeof at==='function'?at(u,v,q):at)}
 // mechón o tubo que sigue una línea de puntos [x,y,z,radio], aplastado hacia afuera de c
 lock(P,nu,nv,at,o={}){const fl=o.fl||1,c=o.c||[0,HCY,0],N=P.length-1;return this.grid(nu,nv,(u,v)=>{const s=v*N,i=Math.min(N-1,s|0),t=s-i,g=k=>{const a=P[Math.max(0,i-1)][k],b=P[i][k],d=P[i+1][k],e=P[Math.min(N,i+2)][k];return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)},h=.01,g2=k=>{const w=clamp(v+h,0,1)*N,ii=Math.min(N-1,w|0),tt=w-ii,a=P[ii][k],b=P[ii+1][k],w0=clamp(v-h,0,1)*N,i0=Math.min(N-1,w0|0),t0=w0-i0;return a+(b-a)*tt-(P[i0][k]+(P[i0+1][k]-P[i0][k])*t0)};
   const X=g(0),Y=g(1),Z0=g(2),R=Math.max(0,g(3));let T=[g2(0),g2(1),g2(2)],l=Math.hypot(...T)||1;T=T.map(q=>q/l);let O=[X-c[0],o.cy?0:Y-c[1],Z0-c[2]];const d=O[0]*T[0]+O[1]*T[1]+O[2]*T[2];O=O.map((q,k)=>q-T[k]*d);l=Math.hypot(...O)||1;O=O.map(q=>q/l);const S=[T[1]*O[2]-T[2]*O[1],T[2]*O[0]-T[0]*O[2],T[0]*O[1]-T[1]*O[0]],a=u*6.2832,ca=Math.cos(a)*R*fl,sa=Math.sin(a)*R;return[X+O[0]*ca+S[0]*sa,Y+O[1]*ca+S[1]*sa,Z0+O[2]*ca+S[2]*sa]},(u,v,q)=>typeof at==='function'?at(u,v,q):at,o)}
 geo(inst=1){const g=new THREE.InstancedBufferGeometry(),t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));t.setIndex(this.i);t.computeVertexNormals();const n=t.attributes.normal;for(const[s,c]of this.pol){let x=0,y=0,z=0;for(let i=s;i<s+c;i++){x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i)}const l=Math.hypot(x,y,z)||1;for(let i=s;i<s+c;i++)n.setXYZ(i,x/l,y/l,z/l)}
  g.setAttribute('position',t.attributes.position);g.setAttribute('normal',n);g.setAttribute('aB',new THREE.Float32BufferAttribute(this.b,4));g.setAttribute('aMo',new THREE.Float32BufferAttribute(this.m,4));g.setAttribute('aTc',new THREE.Float32BufferAttribute(this.c,2));g.setIndex(this.i);
  for(const k of['aI','aJ'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(inst*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g}}
// superficie de la cabeza: ángulo y altura → punto, relativo al centro. q baja = menos relieve
function cabP(th,ph,q=2){const cx=Math.cos(ph),front=Math.cos(th)*cx;let x=Math.sin(th)*cx*.9,y=Math.sin(ph)*.965,z=Math.cos(th)*cx*.9;const dn=sst(.08,-.95,y);x*=1-.27*dn;z*=1-.05*dn;if(z<0)z*=1+.07*sst(-.5,.35,y);if(front>0){const f=sst(0,.35,front),G=(a,b,c,d)=>gx2(x,y,a,b,c,d),G2=(a,b,c,d)=>G(a,b,c,d)+G(-a,b,c,d);
  let d=.07*dn+.028*G(0,-.46,.24,.16)+.055*G(0,-.77,.17,.12)-.012*G(0,-.63,.14,.035);
  if(q>1)d+=.15*G(0,-.185,.08,.075)+.09*G(0,-.06,.05,.17)+.042*G2(.088,-.225,.045,.05)-.062*G2(.31,.01,.15,.125)+.05*G2(.31,-.01,.115,.105)+.03*G2(.3,.215,.18,.06)+.018*G(0,-.415,.12,.028)+.022*G(0,-.515,.1,.032);else d+=.16*G(0,-.17,.12,.15);
  z+=d*f;const ck=.04*G2(.46,-.28,.2,.17)*f;x+=x*ck;z+=ck}return[x,y,z]}
const warpC=(s,k)=>s-k*Math.sin(s*Math.PI)/Math.PI; // junta divisiones en el centro
// línea del pelo: altura según el ángulo desde la frente
const linP=th=>{const a=Math.abs(Math.atan2(Math.sin(th),Math.cos(th)));return a<.8?.5-.05*(a/.8)**2:a<1.12?lerp(.45,-.1,sst(.8,1.12,a)):a<1.36?-.1-.05*sst(1.12,1.36,a):a<1.62?lerp(-.15,.17,sst(1.36,1.62,a)):a<2.02?lerp(.17,-.5,sst(1.66,2.02,a)):-.5-.08*sst(2,3,a)};
function gtCabeza(M,q){const nu=[8,16,36][q],nv=[6,11,28][q];M.grid(nu,nv,(u,v)=>{const s=u<.5?u*2:u*2-2,th=Math.PI*(q>1?warpC(s,.6):q?warpC(s,.25):s),w=v*2-1,ph=Math.PI/2*(q>1?(()=>{const c=-.16,k=.5;return clamp(w-k*Math.sin((w-c)*Math.PI)/Math.PI*(1-w*w)*1.15,-1,1)})():w),p=cabP(th,ph,q);return[p[0],p[1]+HCY,p[2]+.04]},(u,v,p)=>{const y=p[1]-HCY,x=p[0],f=p[2]>.1?1:0;return[2,2,0,0,f*gx2(x,y,0,-.16,.12,.15),sst(-.05,-.8,y),f*(gx2(x,y,.45,-.3,.22,.2)+gx2(x,y,-.45,-.3,.22,.2)),0,0,0]});
 if(q)for(const s of[-1,1]){const L=q>1?[[0,.02,-.012],[.45,.035,-.01],[.78,.075,0],[1,.062,0],[.94,0,0],[.55,-.09,0]]:[[0,.05,0],[1,.05,0],[.6,-.08,0]],nn=L.length-1;M.grid(q>1?11:5,nn,(u,v)=>{const l=L[Math.round(v*nn)],a=u*6.2832,yy=Math.cos(a);return[s*(.875+l[1]*.95+.05*l[0]*(Math.sin(a)<0?1:0)),HCY-.07+yy*.195*l[0]*(yy<0?.92:1),.0+s*Math.sin(a)*s*.125*l[0]*(yy<0?.75:1)-.02]},(u,v)=>[2,2,0,0,0,0,0,.6,2+(q>1?1-v:0),0],{flip:s>0})}}
// torso con cuello
const TORL=[[-.36,.02,.02,0],[-.31,.3,.26,0],[-.16,.545,.41,-.01],[.05,.635,.47,-.02],[.3,.615,.45,0],[.72,.56,.405,.01],[1.08,.6,.43,.02],[1.45,.695,.475,.02],[1.7,.765,.475,0],[1.9,.765,.415,-.02],[2.04,.655,.355,-.03],[2.15,.44,.295,-.03],[2.27,.285,.258,-.02],[2.5,.235,.24,0],[2.7,.22,.23,.02]];
function gtTorso(M,q){const nu=[7,12,26][q],nv=[7,10,24][q];M.grid(nu,nv,(u,v)=>{const y=lerp(-.36,2.7,q>1?v:v),a=u*6.2832,s=Math.sin(a),c=Math.cos(a),e=.88,rx=Math.max(.01,crvG(TORL,y,1)),rz=Math.max(.01,crvG(TORL,y,2)),X=Math.sign(s)*Math.abs(s)**e*rx,Z0=Math.sign(c)*Math.abs(c)**e*rz+crvG(TORL,y,3);return[X,y,Z0]},(u,v,p)=>{const[x,y,z]=p,f=sst(-.05,.25,z),wc=sst(.25,1.05,y),wh=sst(2.3,2.62,y),sh=sst(.45,.78,Math.abs(x))*sst(1.45,1.8,y)*(1-sst(2.02,2.2,y))*.38;return[...(wh>0?[1,2,wh]:sh>.02?[1,x>0?3:6,sh]:[0,1,wc]),1,f*gx2(x,y,0,.7,.62,.52)+(1-f)*.25*gx2(x,y,0,.7,.9,.5),f*(gx2(x,y,.3,1.42,.21,.25)+gx2(x,y,-.3,1.42,.21,.25)),gx2(0,y,0,.0,1,.42),gx2(0,y,0,1.85,1,.42)*(1-sst(2.05,2.2,y)),y,0]})}
const BRZ=[[-.2,.01],[-.19,.07],[-.15,.137],[-.09,.187],[0,.22],[.12,.23],[.28,.215],[.55,.19],[.85,.168],[1.02,.162],[1.2,.172],[1.45,.158],[1.8,.115],[2.02,.105],[2.08,.02]];
const PRN=[[-.2,.02],[-.14,.2],[-.02,.315],[.2,.325],[.6,.275],[1.1,.225],[1.42,.205],[1.62,.205],[1.9,.205],[2.25,.16],[2.55,.128],[2.75,.13],[2.82,.02]];
function gtMiembros(M,q){for(const s of[1,-1]){const b=s>0?3:6,l=s>0?9:12,x0=s*SHX,h0=s*HPX;
  // brazo
  M.grid([5,8,14][q],[4,8,18][q],(u,v)=>{const t=lerp(-.2,2.08,q?Math.pow(v,1.35):v),a=u*6.2832,r=Math.max(.015,crvG(BRZ,t,1)),c=Math.cos(a);return[x0+Math.sin(a)*r*.94,SHY-t,c*r-(t>.9&&t<1.2?.018*(1-Math.abs(t-1.02)/.2)*(c<0?1:0):0)]},(u,v)=>{const t=lerp(-.2,2.08,q?Math.pow(v,1.35):v),e=sst(.8,1.24,t),w=sst(1.93,2.08,t);return[...(w>0?[b+1,b+2,w]:[b,b+1,e]),2,0,0,0,0,t,u]},{flip:1});
  // pierna
  M.grid([5,9,16][q],[5,9,20][q],(u,v)=>{const t=lerp(-.2,2.82,v),a=u*6.2832,c=Math.cos(a),r=Math.max(.015,crvG(PRN,t,1)),k=gx2(0,t,0,1.42,1,.13)*.022*(c>0?1:0),cf=gx2(0,t,0,1.86,1,.3)*.05*(c<0?1:0);return[h0+Math.sin(a)*r*(1-.04*gx2(0,t,0,1.42,1,.2)),-t,c*(r+k+cf)-.02*sst(1.5,2,t)]},(u,v)=>{const t=lerp(-.2,2.82,v),k=sst(1.2,1.66,t),f=sst(2.6,2.82,t),hp=1-sst(-.12,.22,t);return[...(f>0?[l+1,l+2,f]:k>0?[l,l+1,k]:[l,0,hp*.5]),3,0,0,0,0,t,u]},{flip:1});
  // pie: talón, empeine y punta
  const F=[[-.25,.02,.03,.05],[-.22,.1,.12,.1],[-.12,.15,.27,.0],[.02,.158,.31,0],[.18,.165,.24,0],[.34,.19,.17,0],[.5,.185,.13,0],[.6,.13,.1,.01],[.645,.02,.02,.05]];M.grid([6,7,14][q],[3,5,12][q],(u,v)=>{const z=lerp(-.25,.645,q>1?v:v),a=u*6.2832,s1=Math.sin(a),c=Math.cos(a),w=Math.max(.012,crvG(F,z,1)),h=Math.max(.012,crvG(F,z,2)),b0=crvG(F,z,3);return[h0+s1*w+s*.03*sst(.1,.5,z),-2.9+b0+(c>0?c*h:c*.02)+.02,z-.02]},(u,v,p)=>[l+2,l+2,0,5,0,0,0,0,p[2],p[1]+2.9],{flip:1});
  // mano: palma, cuatro dedos y pulgar; la palma mira hacia el cuerpo
  const H=1.22,hy=WRY,mt=(y,cu,k)=>[b+2,b+2,0,4,cu,k,s,0,y,k];
  if(q<1)M.ball(x0,hy-.2,0,.1,.22,.17,5,3,[b+2,b+2,0,4]);
  else if(q<2){M.ball(x0,hy-.13*H,.0,.085*H,.17*H,.15*H,7,4,[b+2,b+2,0,4]);M.ball(x0-s*.01,hy-.33*H,0,.055*H,.13*H,.12*H,6,3,(u,v)=>mt(0,(1-v)*.22,0));M.ball(x0-s*.05,hy-.13*H,.16*H,.045*H,.11*H,.05*H,4,3,[b+2,b+2,0,4])}
  else{M.grid(12,7,(u,v)=>{const a=u*6.2832,y=lerp(.05,-.3,v),k=[.6,.9,1.02,1.08,1.1,1.08,.98,.02][Math.round(v*7)],t=v<.99?.062:.01;return[x0+Math.sin(a)*(t+.014*(1-v))*H*(k>.5?1:.2),hy+y*H+.02,Math.cos(a)*.142*H*k]},()=>[b+2,b+2,0,4],{flip:1});
   [[.106,.2],[.037,.245],[-.034,.228],[-.1,.17]].forEach(([z,L],n)=>M.grid(6,6,(u,v)=>{const a=u*6.2832,r=[.5,1,1,.96,.92,.8,.02][Math.round(v*6)]*.0385*H;return[x0+Math.sin(a)*r,hy-.25*H-v*L*H,(z*(1+v*.12))*H+Math.cos(a)*r]},(u,v)=>mt(0,Math.max(.001,v*L*H),n+1),{flip:1}));
   M.grid(6,6,(u,v)=>{const a=u*6.2832,r=[.6,1.1,1.1,1,.95,.8,.02][Math.round(v*6)]*.043*H;return[x0-s*(.02+v*.05)*H+Math.sin(a)*r,hy+(-.06-v*.2)*H,(.1+Math.sin(v*1.6)*.1)*H+Math.cos(a)*r]},()=>[b+2,b+2,0,4,0,5,s,0,0,5],{flip:1})}}}
// pelo simple para los que están lejos: casquete, melena, rodete y cola, que cada uno agranda o esconde
function gtPeloLejos(M,q){const nu=q?10:7;M.grid(nu,q?4:3,(u,v)=>{const th=u*6.2832,p0=Math.asin(clamp(linP(th)/.965,-1,1)),ph=lerp(p0,Math.PI/2,v),p=cabP(th,ph,0),k=1.02+.1*sst(0,.3,v);return[p[0]*k,HCY+p[1]*k,p[2]*k+.04]},()=>[2,2,0,12,0,0,0,0,0]);
 M.grid(q?7:5,q?3:2,(u,v)=>{const a=lerp(1.25,5.03,u),k=1+.06*Math.sin(v*3);return[Math.sin(a)*.98*k,HCY+.15-v*1,Math.cos(a)*.94*k]},(u,v)=>[2,1,v*.3,12,0,0,0,0,1],{open:1,flip:1});M.ball(0,HCY+1.02,-.3,.36,.32,.36,q?7:5,q?4:3,[2,2,0,12,0,0,0,0,2]);M.ball(0,HCY-.35,-1.06,.24,.72,.2,q?6:4,q?4:3,(u,v)=>[2,15,1-v,12,0,0,0,0,3])}
const gtCuerpo=q=>{const M=new GMod();gtCabeza(M,q);gtTorso(M,q);gtMiembros(M,q);if(q<2)gtPeloLejos(M,q);return M};
// telas: la forma la arma el shader con los datos de cada una (falda 7, manto 8, cuello 9)
const gtTela=(k,nu,nv)=>new GMod().grid(nu,nv,(u,v)=>[(u-.5)*2,v,u],(u,v)=>[0,0,0,k,0,0,0,0,v,(u-.5)*6.2832],{open:1,flip:1});

// ---------- shader ----------
const GT_V=`
attribute vec4 aB,aMo,aI,aJ;attribute vec2 aTc;uniform highp sampler2D uGt;
varying vec3 vL;varying vec2 vTc;flat varying float vK,vRw;flat varying vec4 vJ,vI;
float gS(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec4 gF(int c){return texelFetch(uGt,ivec2(c,int(aI.x+.5)),0);}
vec3 gPos,gNor;float gSd;
vec3 gSur(float k,float t,float th,vec4 b){float len=aI.y,fl=aI.z,of=aJ.z,s=sin(th),c=cos(th),n=floor(aJ.w),am=fract(aJ.w);
 if(k<7.5){float d=t*len,g=gS(0.,.42,d),z0=gS(0.,.05,d),rx=mix(.545,mix(.63,.71,g),z0)*(1.+b.z*g),rz=mix(.39,mix(.475,.54,g),z0),f=fl*pow(t,1.15);rx+=f;rz+=f*.92;float q=1.-gS(0.,1.7,d);if(c>0.)rz+=b.x*.62*q*c;rx+=b.x*.24*q;float pl=(sin(th*n+gSd*6.)*am+sin(th*3.+gSd*17.)*.028)*gS(.0,.55,t);return vec3(s*(rx+of+pl),.47-d,c*(rz+of+pl));}
 if(k<8.5){float a=min(t/.42,1.),e=max(t-.42,0.)/.58,sa=sin(a*1.5708),rx=mix(.27,1.13*(1.+b.w*.8),sa),rz=mix(.27,.66,sa)+(c>0.?b.x*.35+b.y*.2:0.)*e,y=mix(2.36,1.66,1.-cos(a*1.5708))-e*len;rx+=fl*e+of;rz+=fl*e+of;float pl=(sin(th*n+gSd*6.)*am)*gS(.2,.8,t)+sin(th*5.+gSd*9.)*.02*e;return vec3(s*(rx+pl),y,c*(rz+pl)-.02);}
 if(aI.y<.5){float a=-t*6.2832,bk=.5-.5*c,r=fl*(1.+aJ.z*bk*1.5)*(1.+am*sin(th*n)),R=.31+fl*.45;return vec3(s*(R+r*cos(a)),2.24-aJ.z*bk*.22+r*.85*sin(a),c*(R+r*cos(a))-.03-aJ.z*bk*.12);}
 float fr=1.-gS(.25,.95,abs(th)),r,y;if(t<.42){float q=t/.42;r=mix(.32,.29,q);y=mix(2.18,2.42,q);}else if(t<.56){float q=(t-.42)/.14;r=mix(.29,.345,q);y=2.42+.03*sin(q*3.14);}else{float q=(t-.56)/.44;r=mix(.345,.42+fr*.05,q);y=mix(2.42,2.25-fr*.12,q);}return vec3(s*r,y,c*r*.98-.03);}
void gSkin(float inf){vec3 P=position,N=normal;float K=aB.w;gSd=gF(${GTP+13}).w;vec4 b=gF(${GTP+7});mat3x4 R;
 if(K>6.5&&K<9.5){float t=aTc.x,h=aTc.y,e=.012;P=gSur(K,t,h,b);vec3 a=gSur(K,t+e,h,b),c=gSur(K,t,h+.03,b);N=normalize(cross(c-P,P-a));P-=N*inf;}
 else{
  if(K<.5){vec4 h=gF(${GTP+8});P.z+=aMo.x*h.x*.16;P.x*=1.+aMo.x*h.x*.7+aMo.y*h.y;P+=N*aMo.z*h.z*.12;P.x+=sign(P.x)*aMo.w*h.w*.1;P.y+=(P.y-${(HCY-.07).toFixed(2)})*aMo.w*h.w*.6;if(inf==0.){vec3 o=normalize(P-vec3(0.,${HCY},0.));N=normalize(mix(N,o,.42)+vec3(0.,.24,.12*step(0.,o.z)));}}
  else if(K<1.5){P+=N*(aMo.x*b.x*.6+aMo.y*b.y*.24);P.x*=1.+aMo.z*b.z+aMo.w*b.w;vec4 c=gF(${GTP+9});P+=N*.018*gS(2.12,2.,P.y);}
  else if(K<2.5){vec4 c=gF(${GTP+9});float on=step(.04,c.x)*gS(c.x+.03,c.x-.05,aTc.x);P+=N*on*(.018+c.w*.04*(.45+.7*gS(.2,c.x,aTc.x)));}
  else if(K<3.5){vec4 c=gF(${GTP+9});float on=gS(-c.y-.05,-c.y+.04,P.y),bo=gF(${GTP+5}).w;P+=N*on*(.016+c.w*.055);P+=N*.03*gS(bo+.02,bo-.05,P.y+2.9)*step(.3,bo);}
  else if(K<4.5){float cu=aMo.z>0.?gF(${GTP+17}).x:gF(${GTP+17}).y;if(aMo.x>0.){float s=aMo.z,ky=(${(WRY-.25*1.22).toFixed(3)}),x0=s*${SHX},L=.26;vec2 q=vec2((P.x-x0)*-s,P.y-ky);float a=cu*1.05,m=max(0.,aMo.x-L*.42)/L;q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));vec2 k=L*.42*vec2(sin(a),-cos(a));if(m>0.){float a2=cu*1.35;vec2 r=q-k;r=vec2(r.x*cos(a2)-r.y*sin(a2),r.x*sin(a2)+r.y*cos(a2));q=k+r;}P.x=x0-s*q.x;P.y=ky+q.y;}else if(aMo.y>4.5){P.x-=aMo.z*max(0.,-(P.y-(${WRY.toFixed(2)}))-.07)*cu*.5;}}
  else if(K<5.5){float bo=gF(${GTP+5}).w;if(bo>.05)P+=N*.024;}
  else if(K<6.5){if(inf==0.)N=normalize(N+vec3(0.,.15,0.));P.y-=aMo.x*aI.y;P.z+=aMo.x*aI.y*.12;}
  else if(K>11.5){vec4 q=gF(${GTP+18});vec3 C=vec3(0.,${HCY},0.);float id=aTc.x;if(id<.5)P=q.x>0.?C+(P-C)*(.98+q.x*.26):C;else if(id<1.5){P.y=C.y+.15+(P.y-C.y-.15)*q.y;if(q.y<.05)P=C;}else if(id<2.5){if(q.z<.5)P=C;else if(q.z>1.5)P+=vec3(0.,-1.3,-.62);}else if(q.w<.05)P=C;else P.y=C.y+.3+(P.y-C.y-.3)*q.w;}
  P-=N*inf;}
 if(K>6.5&&K<7.5){float g=gS(.02,.8,.47-P.y)*.94,l=gS(-.34,.34,P.x),s=gS(-1.2,-1.8,P.y)*.8;
  R=mat3x4(0.);float w[5];w[0]=1.-g;w[1]=g*l*(1.-s);w[2]=g*l*s;w[3]=g*(1.-l)*(1.-s);w[4]=g*(1.-l)*s;int bo[5];bo[0]=0;bo[1]=27;bo[2]=30;bo[3]=36;bo[4]=39;for(int i=0;i<5;i++)if(w[i]>0.){R[0]+=gF(bo[i])*w[i];R[1]+=gF(bo[i]+1)*w[i];R[2]+=gF(bo[i]+2)*w[i];}}
 else{int A=int(aB.x+.5)*3,Bq=int(aB.y+.5)*3;float w=aB.z;
  if(K>7.5&&K<8.5){A=3;float up=gS(.5,.95,abs(sin(aTc.y)))*gS(.3,.7,aTc.x)*.55,cp=gS(.5,1.,aTc.x)*.95;if(aI.y>1.6){Bq=48;w=cp;}else{Bq=P.x>0.?9:18;w=up;}}else if(K>8.5&&K<9.5){A=Bq=3;}
  R=mat3x4(gF(A),gF(A+1),gF(A+2));if(w>.002){mat3x4 S=mat3x4(gF(Bq),gF(Bq+1),gF(Bq+2));R=R*(1.-w)+S*w;}}
 vec4 p=vec4(P,1.);gPos=vec3(dot(R[0],p),dot(R[1],p),dot(R[2],p));gNor=normalize(vec3(dot(R[0].xyz,N),dot(R[1].xyz,N),dot(R[2].xyz,N)));
 vL=K>6.5&&K<9.5?P:position;vTc=aTc;vK=K;vRw=aI.x;vJ=aJ;vI=aI;}
`;
const GT_F=`
uniform highp sampler2D uGt;varying vec3 vL;varying vec2 vTc;flat varying float vK,vRw;flat varying vec4 vJ,vI;
float gS(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec4 gP(int c){return texelFetch(uGt,ivec2(c+${GTP},int(vRw+.5)),0);}
float gHf=0.,gGl=0.,gEm=0.,px=.01,gSp=0.;
float st(float d){return gS(-px,px,d);}
float ln(float d,float w){return 1.-gS(w-px,w+px,abs(d));}
float h1(float n){return fract(sin(n*91.7)*43758.5);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 p){return texture2D(uNoise,p).r;}
// color de cada tela: 0 arriba 1 abajo 2 adorno 3 camisa 4 cuero 5 blanco 6 pelo
vec3 gCol(float s){if(s>4.5&&s<5.5)return vec3(.8,.78,.73);return gP(s<.5?1:s<1.5?2:s<2.5?3:s<3.5?6:s<4.5?5:4).rgb;}
// estampados. u = medidas sobre la tela
vec3 gPat(float id,vec3 c,vec2 u,float sd){vec3 T=gP(3).rgb;float w=px*3.5;c*=.9+.2*nz(u*.21+sd);
 if(id<.5)return c;
 if(id<1.5){float a=abs(fract(u.y*3.1+sd)-.5);return mix(c,T,gS(.34-w,.34+w,a)*.9);}
 if(id<2.5){float a=abs(fract(u.x*3.6+sd)-.5);return mix(c,T,gS(.36-w,.36+w,a)*.8);}
 if(id<3.5){float a=gS(.27-w,.27+w,abs(fract(u.x*2.4+sd)-.5)),b=gS(.27-w,.27+w,abs(fract(u.y*2.4)-.5));c=mix(c,T,(a+b)*.32);float l=max(ln(fract(u.x*2.4+sd)-.5,.02),ln(fract(u.y*2.4)-.5,.02));return mix(c,vec3(.85),l*.35);}
 if(id<4.5){vec2 q=u*3.4;q.x+=step(1.,mod(q.y,2.))*.5;return mix(c,T,gS(.2+w,.2-w,length(fract(q)-.5)));}
 if(id<5.5){float y=fract(u.y*1.15+sd*.3),z=abs(fract(u.x*3.)-.5)*.3,a=ln(y-.42-z,.05)+ln(y-.62-z,.022)+ln(y-.3-z,.022);return mix(c,T,min(1.,a));}
 if(id<6.5){vec2 q=u*2.5,i=floor(q);vec2 f=fract(q)-.5-(vec2(h2(i),h2(i+7.))-.5)*.3;float r=length(f),a=atan(f.y,f.x),p=.2+.07*cos(a*5.);c=mix(c,mix(T,vec3(.9),.35*h2(i+3.)),gS(p+w,p-w,r)*step(.25,h2(i+1.)));return mix(c,vec3(.85,.62,.2),gS(.07+w,.07-w,r)*step(.25,h2(i+1.)));}
 if(id<7.5){float n=nz(u*vec2(.5,.13)+sd),m=nz(u*.09+sd*3.);c*=.62+.75*n;c=mix(c,c*vec3(.55,.5,.48),gS(.52,.68,m));gHf+=n*.03;return c;}
 if(id<8.5){vec2 q=u*4.2,i=floor(q);vec2 f=fract(q)-.5-(vec2(h2(i),h2(i+5.))-.5)*.35;float r=length(f)*(1.+.5*(h2(i+2.)-.5));c=mix(c,vec3(.55,.33,.13),.4);return mix(c,vec3(.07,.045,.03),gS(.1-w,.13,r)*gS(.32+w,.25,r)*step(.2,nz(u*1.7)));}
 if(id<9.5){float n=nz(u*vec2(1.6,.4));c*=.78+.4*n;return c*(1.+.12*sin((u.x+u.y)*90.)*(1.-gS(.004,.016,px)));}
 if(id<10.5){vec2 q=vec2(u.x*2.2,u.y*1.7);float l=max(ln(fract(q.x)-.5,.018),ln(fract(q.y+floor(q.x)*.5)-.5,.018));c*=1.-.35*l;return c;}
 vec2 q=vec2(u.x+u.y,u.x-u.y)*2.3;vec2 f=abs(fract(q)-.5);c=mix(c,T,gS(.43-w,.43+w,max(f.x,f.y))*.75);return mix(c,T,gS(.07+w,.07-w,length(f))*.9);}
// borde con guarda: d = distancia al borde
vec3 gBor(vec3 c,float d,float u,float s){if(s<.5)return c;vec3 T=gP(3).rgb;float w=s<1.5?.05:.13,b=st(d)*st(w-d);if(b<=0.)return c;vec3 k=T;if(s>1.5){float q=d/w;if(s<2.5)k=mix(T,c,st(.028-abs(d-.065-(abs(fract(u*5.)-.5)-.25)*.12)));else if(s<3.5)k=mix(T,vec3(.8,.62,.25),gS(.25,.2,length(vec2(fract(u*6.)-.5,(q-.5)*.8))));else k=mix(T,c*.5,step(.5,fract(u*4.))*step(.25,q)*step(q,.75));}return mix(c,k,b);}
float tejido(vec2 u){return(sin(u.x*150.)*sin(u.y*150.))*(1.-gS(.003,.009,px));}
// cinturón de cuero, faja, soga o banda
vec3 gCin(vec3 k,float bt,float u,float x,float y,float fr){vec3 T=gP(3).rgb;if(bt>.5){float d=y-.37;if(bt<1.5){float b=st(.055-abs(d));k=mix(k,gP(5).rgb*.9,b);float r=max(abs(x)*.8,abs(d));k=mix(k,vec3(.62,.5,.24),fr*(st(.075-r)-st(.045-r)));if(b>.5)gGl=.08;}else if(bt<2.5){float b=st(.13-abs(d));vec3 t=T*(.85+.3*step(.5,fract(y*13.)));t=mix(t,gP(1).rgb*.6,ln(d+.05*sin(u*16.),.018));k=mix(k,t,b);}else if(bt<3.5)k=mix(k,vec3(.42,.3,.16)*(.7+.6*step(.5,fract((u+d*3.)*11.))),st(.036-abs(d)));else{float b=st(.05-abs(d));k=mix(k,vec3(.12,.14,.17),b);float e=st(.06-abs(x))*st(.028-abs(d))*fr;k=mix(k,T,e);gEm=max(gEm,e*2.4);}}return k;}
vec3 piel(vec3 s,vec3 q){float n=nz(q.xy*.6+q.z*.3)-.5,m=nz(q.zy*.21+q.x*.17)-.5;s*=1.+n*.09;s*=1.+vec3(.1,-.04,-.07)*m*1.6;vec4 x=gP(19);s=mix(s,vec3(.2,.14,.09)*(.6+s),gS(.45,.75,nz(q.xy*.33+vec2(q.z,vRw)*.31))*x.z*.65);gSp=1.;return s;}
float pelLn(vec2 q,float z){float a=abs(atan(q.x,z));return a<.8?.5-.05*(a/.8)*(a/.8):a<1.12?mix(.45,-.1,gS(.8,1.12,a)):a<1.36?-.12:a<1.64?mix(-.15,.17,gS(1.36,1.64,a)):mix(.17,-.52,gS(1.66,2.02,a));}
vec3 cara(vec3 S,vec3 q){vec3 s=piel(S,q);vec4 H=gP(4),ST=gP(14),FX=gP(16),E=gP(13);float age=gP(0).w,fr=gS(.05,.3,q.z);vec2 f=q.xy;float ax=abs(f.x);
 if(vTc.x>1.5){float e=vTc.x-2.;s*=mix(1.,.62,gS(.55,1.,e));s*=vec3(1.05,.95,.93);return s;}
 // cuero cabelludo y pelo rapado
 float hl=q.y-pelLn(q.xz,q.z)-(nz(vec2(atan(q.x,q.z)*1.3,q.y*.4))-.5)*.09,cn=nz(vec2(atan(q.x,q.z)*4.,q.y*3.));if(H.w>0.)s=mix(s,H.rgb*(.75+.6*cn),st(hl)*min(1.,H.w)*(.82+.18*step(.4,cn)));
 if(fr<=0.)return s;
 float ey=-.015,es=ST.x,xe=.3*ST.y;vec4 O=gP(11),B=gP(12);float sg=f.x<0.?-1.:1.,sm=max(B.y,0.);
 // luz y color de la cara
 s*=1.-.16*fr*exp(-pow((ax-xe)/.2,2.)-pow((f.y-.06)/.16,2.));s*=1.-.2*exp(-pow(f.x/.13,2.)-pow((f.y+.36)/.05,2.));
 float ch=exp(-pow((ax-.44)/.17,2.)-pow((f.y+.24)/.13,2.));s=mix(s,s*vec3(1.14,.72,.68)+vec3(.05,.0,.005),ch*(.3+E.z)*fr);s=mix(s,s*vec3(1.1,.8,.78),.55*exp(-pow(f.x/.12,2.)-pow((f.y+.21)/.09,2.)));
 if(FX.x>0.){vec2 g=f*13.,i=floor(g);float r=length(fract(g)-.5-(vec2(h2(i),h2(i+3.))-.5)*.6);s=mix(s,s*vec3(.62,.45,.36),gS(.2,.1,r)*step(.45,h2(i+9.))*FX.x*exp(-pow((ax-.24)/.26,2.)-pow((f.y+.2)/.14,2.)));}
 {vec2 m=vec2((h1(E.w*7.)-.5)*.9,-.15-.4*h1(E.w*3.));if(h1(E.w*11.)>.6&&abs(m.x)>.16)s=mix(s,vec3(.1,.05,.03),st(.016-length(f-m)));}
 // arrugas
 if(age>.02){float a=age*.5,r=0.;for(int i=0;i<3;i++){float y=f.y-.3-float(i)*.062-.02*cos(f.x*6.)-.008*sin(f.x*17.);r+=ln(y,.005)*gS(.34,.12,ax);}r+=ln(ax-.17-(-.3-f.y)*.55-.035*sm,.007)*gS(-.2,-.27,f.y)*gS(-.5,-.4,f.y)*1.3;for(int i=0;i<3;i++)r+=ln(f.y-ey-(float(i)-1.)*.045-(ax-xe-.17)*(float(i)-1.)*.6,.005)*gS(xe+.15,xe+.18,ax)*gS(xe+.29,xe+.2,ax);r+=ln(f.y-ey+.15*es+.05*(1.-pow((ax-xe)/.13,2.)),.006)*step(abs(ax-xe),.12)*1.2;s*=1.-min(1.,r)*a*vec3(.62,.8,.85);}
 // barba crecida
 if(FX.z>0.){float m=gS(-.18,-.34,f.y+.12*gS(.2,.6,ax))*gS(.01,.05,abs(f.y+.47)+max(0.,ax-.17))+gS(.55,.72,ax)*gS(.0,-.2,f.y);s=mix(s,H.rgb*.9,clamp(m,0.,1.)*FX.z*(.55+.45*cn));}
 // pintura de la tribu
 if(FX.y>.5){vec3 T=gP(3).rgb;float k=FX.y,m=0.;if(k<1.5)m=ln(f.y+.2+.12*(ax-.4),.022)*step(.22,ax)*step(ax,.62)+ln(f.y+.29+.12*(ax-.4),.022)*step(.24,ax)*step(ax,.58);else if(k<2.5)m=st(.075-abs(f.y-ey+.02))*step(ax,.7);else if(k<3.5)m=ln(f.x,.028)*st(f.y-.12)+st(.022-length(vec2(mod(ax,.1)-.05,f.y-.27)))*step(.1,ax)*step(ax,.45);else m=ln(f.x,.02)*step(f.y,-.55)+st(.02-length(vec2(ax-.44,mod(f.y,.09)-.045)))*step(f.y,-.1)*step(-.42,f.y);s=mix(s,T,min(1.,m)*.88);}
 // nariz
 s*=1.-.5*st(.019-length(vec2((ax-.048)*.8,(f.y+.272)*1.5)))*fr;s*=1.-.22*ln(length(vec2(ax-.085,f.y+.225))-.048,.006)*step(.09,ax)*step(f.y,-.2);
 // boca
 {float mw=.15*B.z,my=-.47,x=f.x,k=clamp(1.-x*x/(mw*mw),0.,1.),kk=sqrt(k),cy=B.y*.085*(x*x/(mw*mw)-.55),y=f.y-my-cy,op=B.x,oU=op*.035*kk,oL=op*.15*kk,lt=.027*ST.w,mk=max(gP(15).w-1.,0.),in_=step(ax,mw);
  vec3 lc=mix(s*vec3(.86,.48,.45),gP(3).rgb*.35+vec3(.42,.03,.05),mk*.75);float bow=1.+.25*cos(x*38.)*step(ax,.08);
  float up=st(y-oU)*st(oU+lt*bow*pow(k,.55)-y)*in_,lo=st(-oL-y)*st(y+oL+lt*1.45*pow(k,.6))*in_;s=mix(s,lc*(1.+.25*lo*gS(-lt*1.4,-lt*.3,y+oL)),max(up,lo)*(.72+.28*mk));
  if(op>.04){float in2=st(oU-y)*st(y+oL)*in_;vec3 c=vec3(.16,.025,.03);c=mix(c,vec3(.62,.2,.2),st(-oL*.45-y+.02*cos(x*20.)));c=mix(c,vec3(.86,.84,.79)*(.8+.2*kk),st(y-oU+.034+.012*op));s=mix(s,c,in2);}
  else s*=1.-.85*ln(y,.0095)*gS(mw*1.14,mw*.95,ax);
  s*=1.-.3*sm*ln(length(vec2(ax-mw*.72,f.y-my-.012))-mw*.5,.007)*step(mw*.98,ax);s*=1.-.13*exp(-pow(x/.1,2.)-pow((f.y-my+.1)/.03,2.));}
 // ojos
 {vec2 e=vec2(ax-xe,f.y-ey);float o=sg>0.?O.x:O.y,w=.142*es,k=1.-e.x*e.x/(w*w);e.y-=e.x*.13*(ST.z>1.?-.2:1.);float y0=-.045*(1.-min(o,1.))*max(k,0.),up=y0+.108*es*o*pow(max(k,0.),.56),lo=y0-.09*es*min(o,1.1)*(1.-.5*sm)*pow(max(k,0.),.62)+.02*sm*max(k,0.)*(1.-min(1.,o));
  float in_=st(up-e.y)*st(e.y-lo)*step(0.,k)*step(.03,o);vec2 ic=vec2(O.z*sg*.052,O.w*.04-.004),d=e-ic;float r=length(d),R=.088*es;vec3 ir=gP(15).rgb;
  vec3 c=vec3(.84,.83,.8)*(1.-.12*gS(.5,1.,abs(e.x)/w));c=mix(c,c*vec3(1.,.75,.7),.3*B.w*0.);vec3 ic_=mix(ir*.5,ir*1.55,gS(.03,-.06,d.y))*(.85+.3*nz(vec2(atan(d.y,d.x)*.8,r*2.)));c=mix(c,mix(ic_,ir*.18,gS(R*.72,R*.98,r)),st(R-r));c=mix(c,vec3(.012,.01,.01),st(R*.5*(O.x>1.12?.72:1.)-r));c*=1.-.5*gS(-.055,.0,e.y-up);
  c=mix(c,vec3(1.6),st(.025*es-length(e-ic-vec2(.03*sg,.036)*es)));c=mix(c,vec3(.9),.6*st(.012*es-length(e-ic+vec2(.03*sg,.034)*es)));s=mix(s,c,in_);
  float la=gP(15).w,ll=min(la,1.);if(la>1.)s=mix(s,mix(gP(3).rgb,vec3(.25,.12,.2),.5),(1.-in_)*(la-1.)*.7*st(e.y-up)*gS(.07,.0,e.y-up)*step(0.,k));
  s*=1.-.42*ln(e.y-up-.034*min(1.,o)-.008,.006)*gS(0.,.35,k)*step(.2,o);
  float lw=.0095+.0085*ll,td=ln(e.y-up-lw*.5,lw)*step(-.02,k)*gS(1.08,.98,abs(e.x)/w);s=mix(s,vec3(.035,.02,.016),td);s=mix(s,vec3(.12,.06,.05),.45*ln(e.y-lo,.005)*gS(0.,.3,k)*step(.12,o));
  if(ll>.6){float t=(e.x-w*.72)/(w*.5);s=mix(s,vec3(.03,.018,.015),st(.013*(1.-t)-abs(e.y-(up+.012+t*.055)*step(.0,1.)))*step(0.,t)*step(t,1.));}
  // cejas
  vec2 b=vec2(e.x-.012,f.y-ey-.205*es-B.w*.055);float bw=.165*(.9+.2*es),cc=E.x*.42*b.x+.028*(1.-pow(b.x/bw,2.))-.012,th=.019*ST.z*(1.-.62*gS(-.02,bw,b.x))*gS(-bw*1.05,-bw*.7,b.x);vec3 hc=H.rgb*.62;s=mix(s,hc,st(th-abs(b.y-cc))*step(abs(b.x),bw)*(.72+.28*nz(vec2(b.x*7.-b.y*4.,b.y*2.)))*.94);
  // lágrimas
  if(E.y>.05){float y=e.y+.1;vec2 t=vec2(e.x+.03+.012*sin(f.y*20.),0.);float tr=st(.013-abs(t.x))*step(y,0.)*step(-.42*E.y,y);float dr=st(.026-length(vec2(e.x+.03,mod(f.y+uT*.35*sg+sg,.36)-.18+.03)*vec2(1.,.75)))*step(f.y,ey-.1);s=mix(s,vec3(.62,.8,.95),max(tr*.45,dr*.9)*min(1.,E.y));gGl=max(gGl,dr*.6);}
  gGl=max(gGl,in_*.12);}
 return s;}
void gPaint(inout vec3 c){px=max(length(fwidth(vL)),1e-4)*.62;vec3 q=vL;vec4 Cf=gP(9),Cg=gP(10),X=gP(19);vec3 sk=gP(0).rgb;float metal=gP(16).w;
 if(vK<.5){vec3 h=q-vec3(0.,${HCY},.04);c=cara(sk,h);if(metal>.5){c=sk;gGl=.4;gSp=0.;}}
 else if(vK<1.5){float a=atan(q.x,q.z*1.45),u=a*.62,x=q.x,y=q.y,ax=abs(x),fr=step(0.,q.z),n=Cf.z,yN=2.3;vec4 A=gP(1),B=gP(2),T=gP(3);
  if(n<.5)yN=-9.;else if(n<1.5)yN=2.16-.13*gS(.34,.0,ax)*fr;else if(n<2.5)yN=2.24-max(0.,.6-ax*1.75)*fr;else if(n<3.5)yN=1.8+.05*cos(x*4.);else if(n<4.5)yN=2.3-max(0.,.3-ax*1.6)*fr;else if(n<5.5)yN=2.52;else if(n<6.5)yN=2.3-max(0.,.8-ax*2.6)*fr;else if(n<7.5)yN=fr>.5?2.28-max(0.,.62-abs(x+.1)*1.7):2.28;else yN=1.72+x*1.05;
  float cl=st(yN-y);vec3 s=piel(sk,q);
  // piel del torso
  s*=1.-.35*exp(-pow((y-2.45)/.16,2.))*fr;if(cl<1.){s*=1.-.16*fr*(ln(x,.02)*step(.5,y)*step(y,1.75)+ln(y-1.26-.1*ax,.02)*step(ax,.5));s=mix(s,s*vec3(.72,.5,.45),fr*st(.045-length(vec2(ax-.33,y-1.43))));s=mix(s,s*.45,fr*st(.028-length(vec2(x,y-.62))));float ap=gP(17).w;if(ap>.5)s=mix(s,T.rgb,.85*fr*min(1.,ln(y-1.62-.18*abs(sin(ax*5.)),.03)+ln(y-1.5-.18*abs(sin(ax*5.)),.018)+(ap>1.5?ln(y-1.02-ax*.5,.03)*step(ax,.45):0.)));}
  float low=st(.33-y)*Cg.w;vec3 k=gPat(A.w,A.rgb,vec2(u,y),X.w),k2=gPat(B.w,B.rgb,vec2(u,y),X.w+.3);k=mix(k,k2,low);
  float pk=Cg.y;vec3 U_=gP(6).rgb;
  // delantera: botones, cierre, cordones, traje, armadura, chaleco
  if(pk>.5&&fr>.5&&low<.5){if(pk<1.5){k*=1.-.4*ln(x-.03,.006);float by=mod(y,.27)-.13;k=mix(k,T.rgb*1.1,st(.03-length(vec2(x,by)))*step(y,2.05));}
   else if(pk<2.5){k=mix(k,vec3(.4,.41,.43),ln(x,.016)*(.6+.4*step(.5,fract(y*22.))));k*=1.-.3*ln(ax-.04,.006);}
   else if(pk<3.5){float w=.1+.05*(y-.5);k=mix(k,U_,st(w-ax)*step(.5,y));float z=fract(y*3.2),d=min(abs(ax-z*w),abs(ax-(1.-z)*w));k=mix(k,gP(5).rgb,st(.014-d)*step(.5,y)*step(ax,w+.02));}
   else if(pk<4.5){float v=max(0.,(y-1.05)*.36);float in_=st(v-ax)*step(1.05,y);k=mix(k,U_*(.96+.08*step(.5,fract(x*9.))),in_);k=mix(k,T.rgb*(.85+.3*step(.5,fract((x+y)*6.))),st(.05+.035*gS(1.9,1.1,y)-ax)*step(1.05,y)*step(y,2.05));k=mix(k,T.rgb*.8,st(.06-length(vec2(x,y-2.08)*vec2(1.,1.3))));float lp=st(v+.17*gS(1.05,1.6,y)-ax)*(1.-in_)*step(1.05,y);k=mix(k,k*.8,lp);k*=1.-.55*ln(ax-v-.17*gS(1.05,1.6,y),.008)*step(1.1,y);k*=1.-.5*ln(x-.02,.008)*step(y,1.05);k=mix(k,k*.25,st(.03-length(vec2(x-.07,mod(y+.02,.26)-.13)))*step(y,1.02)*step(.45,y));k=mix(k,vec3(.8),st(.05-abs(x-.36))*st(.02-abs(y-1.58)));}
   else if(pk<5.5){k=mix(k,vec3(.42,.43,.45),1.);float d=y-1.18-.09*cos(ax*7.);k*=1.-.4*ln(d,.014);k*=1.-.35*ln(x,.012)*step(1.1,y);k*=1.-.3*ln(y-.92,.01);k*=1.-.3*ln(y-.68,.01);gGl=.45;gHf+=.05*cos(ax*6.-.8)*gS(1.1,1.4,y);k=mix(k,vec3(.62,.45,.15),st(.035-length(vec2(ax-.5,y-1.75))));}
   else if(pk<6.5){float v=.13+.13*gS(.4,2.1,y);k=mix(k,U_,st(v-ax));k*=1.-.45*ln(ax-v,.012);k=mix(k,vec3(.75,.7,.6),st(.022-length(vec2(x,mod(y,.24)-.12)))*step(y,2.));}
   else if(pk<7.5){float g=(x+.24*(y-1.2))*(1.);k*=1.-.5*ln(x-.62*(y-1.15),.012)*step(.5,y);k=mix(k,T.rgb,st(.05-abs(x-.62*(y-1.15)-.055))*step(.5,y));}
   else if(pk<8.5){float r=length((vec2(x,y-1.42))*vec2(1.,1.1)),sd=X.w;vec3 l=T.rgb;if(sd<.25)k=mix(k,l,st(.2-r)-st(.13-r)*.999);else if(sd<.45)k=mix(k,l,st(.2-max(abs(x),abs(y-1.42)))*step(.0,sin((x+y)*28.)));else if(sd<.65)k=mix(k,l,st(.2-abs(x)*1.2-abs(y-1.42)));else if(sd<.85){float yy=(y-1.42)*8.;k=mix(k,l,step(abs(yy),1.6)*step(abs(x),.24+.08*h1(floor(yy)+sd*9.))*step(.35,fract(yy)));}else{float an=atan(x,y-1.42);k=mix(k,l,st(.11+.09*step(.5,fract(an*1.592))-r));}}
   else{float l=ln(ax-.3-.12*gS(1.2,1.9,y),.014)+ln(y-1.62+.4*ax,.014)*step(ax,.45);k*=1.-.35*min(1.,l);vec3 g=T.rgb;float e=ln(ax-.3-.12*gS(1.2,1.9,y),.012)*step(.45,y);k=mix(k,g,e);gEm=max(gEm,e*2.2);}}
  // pechera de delantal, estola y banda
    if(Cg.z>9.5&&fr>.5){float t=Cg.z-10.;if(t<.5){k=mix(k,vec3(.8,.78,.72),st(.36-ax)*step(y,1.6)*step(low,.5));k*=1.-.3*ln(ax-.36,.01)*step(y,1.6);}else if(t<1.5){k=mix(k,gP(5).rgb,st(.38-ax)*step(y,1.55));}else if(t<2.5){float b=st(.09-abs(ax-.2));k=mix(k,T.rgb,b);k=mix(k,vec3(.8,.62,.25),b*st(.03-length(vec2(ax-.2,mod(y,.34)-.17))));}else if(t<3.5){float d=y-1.25-x*1.25;k=mix(k,T.rgb,st(.13-abs(d)));k=mix(k,vec3(.8,.62,.25),ln(abs(d)-.13,.018));}else {k=mix(k,gP(2).rgb,st(.4-ax)*step(y,1.5));k=mix(k,gP(2).rgb,st(.055-abs(ax-.3))*step(1.4,y));k=mix(k,vec3(.8,.65,.25),st(.035-length(vec2(ax-.3,y-1.44))));}}
  k=gBor(k,yN-y,n>2.5&&n<3.5||n>7.5?u:x*1.2,T.w);
  // parches de los que tienen poco
  float pt=gP(6).w;if(pt>.3){for(int i=0;i<3;i++){vec2 o=vec2(h1(X.w+float(i)*3.1)*1.7-.85,.5+h1(X.w*3.+float(i))*1.2);vec2 d=abs(vec2(u,y)-o);float m=max(d.x*1.1,d.y);k=mix(k,k*vec3(.62,.58,.5)+.03,st(.12-m));k*=1.-.5*ln(m-.105,.008)*step(.5,fract((u+y)*14.));}}
  k=gCin(k,Cg.x,u,x,y,fr);
  gHf+=(nz(vec2(u*.13+X.w,y*.05))*.75+nz(vec2(u*.2-y*.09,y*.16+X.w))*.35)*.14*cl*(pk>4.5&&pk<5.5?0.:1.);gHf+=sin(y*24.+sin(a*3.+X.w*9.)*1.6)*.007*exp(-pow((y-.62)/.2,2.))*cl;k*=1.+tejido(vec2(u,y))*.05;
  c=mix(s,k,cl);if(cl>.5)gSp=0.;s=c;c*=1.-.4*st(y-yN)*gS(.09,.0,y-yN)*step(n,8.5);c*=1.-.3*gS(.62,.8,ax)*gS(1.3,1.65,y)*gS(2.05,1.8,y);
  // collar
  float nl=Cg.z;if(nl>.5&&nl<9.5&&fr>.5){float yy=2.12-.3*(1.-gS(0.,.36,ax))*(nl>3.5?1.5:1.)-.02,d=y-yy;if(nl<1.5){float t=fract(x*13.);c=mix(c,vec3(.78,.72,.58),st(.03-length(vec2((t-.5)/13.,d)))*step(ax,.38));}else if(nl<2.5){c=mix(c,vec3(.78,.72,.58),st(.075*(1.-abs(fract(x*9.)-.5)*1.7)-abs(d+.05))*step(d,.0)*step(ax,.33));c*=1.-.6*ln(d,.009)*step(ax,.38);}else if(nl<3.5){float b=ln(d,.024)*step(ax,.38);c=mix(c,vec3(.72,.52,.16),b);gGl=max(gGl,b*.5);float g=st(.055-length(vec2(x,y-yy+.07)));c=mix(c,T.rgb,g);gGl=max(gGl,g*.5);}else{float b=ln(d,.013)*step(ax,.36);c=mix(c,vec3(.6,.6,.62),b);float g=st(.05-length(vec2(x,(y-yy+.05)*.8)));c=mix(c,T.rgb,g);}}
  if(metal>.5){c=gPat(0.,A.rgb,vec2(u,y),0.);float l=max(ln(y-1.15,.018),max(ln(y-.5,.018),ln(ax-.4,.012)*step(1.15,y)));c*=1.-.5*l;float g=st(.09-length(vec2(x,y-1.5)))*fr;c=mix(c,T.rgb,g);gEm=max(gEm,g*2.2);gGl=.28;gHf=0.;gSp=0.;}}
 else if(vK<2.5){float t=vTc.x,sg=q.x<0.?-1.:1.,u=atan(q.z,(q.x-sg*${SHX})*sg)*.15915+.5;vec4 A=gP(1),T=gP(3);vec3 s=piel(sk,q);float ap=gP(17).w,sl=Cf.x;
  if(ap>.5)s=mix(s,T.rgb,.85*min(1.,ln(t-.42,.025)+ln(t-.5,.014)+(ap>1.5?ln(t-1.45-.05*sin(u*25.),.02):0.)));
  if(Cg.z>.5&&Cg.z<3.5||Cg.z>4.5&&Cg.z<9.5){float b=ln(t-1.86,.04);s=mix(s,Cg.z<2.5?vec3(.7,.62,.45):vec3(.72,.52,.16),b);gGl=max(gGl,b*.4);}
  float cl=st(sl-t)*step(.04,sl);bool ch=Cg.y>5.5&&Cg.y<6.5;vec3 k=ch?gP(6).rgb*(.95+.1*nz(vec2(u,t)*.3)):gPat(A.w,A.rgb,vec2(u*1.1,t),X.w);if(Cg.y>4.5&&Cg.y<5.5&&t<.36){k=vec3(.42,.43,.45)*(1.-.4*ln(mod(t,.13)-.065,.012));gGl=.45;}
  k=gBor(k,sl-t,u*1.1,ch?0.:T.w);if(Cg.y>8.5){float e=ln(u-.5,.016);k=mix(k,T.rgb,min(1.,e)*step(t,sl-.12));gEm=max(gEm,min(1.,e)*2.2*step(t,sl-.12)*cl);}
  float cd=exp(-pow((t-1.02)/.2,2.));gHf+=((nz(vec2(u*.22+X.w,t*.06))-.5)*.11+sin(t*30.+sin(u*12.6)*1.5)*.012*(cd+.25*exp(-pow((t-.1)/.2,2.))+.5*exp(-pow((t-sl+.1)/.18,2.))))*cl;k*=1.+tejido(vec2(u*1.1,t))*.05;
  c=mix(s,k,cl);if(cl>.5)gSp=0.;c*=1.-.35*(1.-cl)*step(.04,sl)*gS(.12,.0,t-sl);if(metal>.5){c=mix(A.rgb,vec3(.13,.15,.17),gS(.13,.1,abs(t-1.02))+gS(.06,.03,t+.0)*0.);c*=1.-.4*ln(t-1.7,.014);gGl=.28;gHf=0.;gSp=0.;}}
 else if(vK<3.5){float t=vTc.x,sg=q.x<0.?-1.:1.,u=atan(q.z,(q.x-sg*${HPX})*sg)*.15915+.5,hy=gP(17).z;if(hy>0.&&t<hy-.1)discard;vec4 B=gP(2);vec3 s=piel(sk,q);s*=1.-.12*exp(-pow((t-1.42)/.12,2.));float pn=Cf.y,cl=st(pn-t);vec3 k=gPat(B.w,B.rgb,vec2(u*1.5,-t),X.w+.3);
  k*=1.-.35*ln(u-.5,.005);if(gP(6).w>.3){vec2 d=abs(vec2(u-.02-step(.5,u),t-1.4));k=mix(k,k*.62+.02,st(.13-max(d.x*1.6,d.y)));}
  if(Cg.y>8.5){float e=ln(u-.5,.014);k=mix(k,gP(3).rgb,min(1.,e));gEm=max(gEm,min(1.,e)*2.*cl);}
  gHf+=((nz(vec2(u*.26+X.w,t*.05))-.5)*.12+sin(t*26.+sin(u*12.6)*1.4)*.013*(exp(-pow((t-1.42)/.2,2.))+.7*exp(-pow((t-pn+.12)/.2,2.))+.5*exp(-pow((t-.05)/.2,2.))))*cl;k*=1.+tejido(vec2(u*1.6,t))*.05;k*=1.-.35*ln(pn-t-.05,.007);
  c=mix(s,k,cl);if(cl>.5)gSp=0.;c*=1.-.35*(1.-cl)*gS(.14,.0,t-pn);if(hy>0.)c*=1.-.45*gS(.4,.0,t-hy);
  float bo=gP(5).w,h=2.9-t;if(bo>.3){float b=st(bo-h);vec3 l=gP(5).rgb*(.85+.3*nz(vec2(u*1.2,t*.7)));l=mix(l,l*1.7+.04,st(.07-(bo-h))*step(.6,bo));l*=1.-.45*step(u,.5)*0.;c=mix(c,l,b);if(b>.5){gGl=.1;gHf=sin(t*24.)*.006;gSp=0.;}}else if(bo>.05&&bo<.12){float w=ln(fract(t*3.2+u)-.5,.05)+ln(fract(t*3.2-u)-.5,.05);c=mix(c,gP(5).rgb,min(1.,w)*step(2.2,t));}else if(bo>.2&&pn<2.3)c=mix(c,vec3(.78),st(t-2.36));
  if(metal>.5){c=mix(gP(2).rgb,vec3(.13,.15,.17),gS(.15,.11,abs(t-1.42)));gGl=.28;gHf=0.;gSp=0.;}}
 else if(vK<4.5){c=piel(sk,q);c*=vec3(1.02,.96,.94);float gv=gP(18).x*0.;if(vTc.y>.5&&vTc.y<4.5||vTc.y>4.5)c*=1.-.0;if(metal>.5){c=sk*.7;gGl=.4;gSp=0.;}else if(X.x>.5){c=gP(5).rgb;gSp=0.;}}
 else if(vK<5.5){float bo=gP(5).w,z=vTc.x,y=vTc.y;vec3 s=piel(sk,q);if(bo<.12){float x=abs(q.x)-.33-.03*gS(.1,.5,z),d=1e3;s*=1.-.5*ln(fract((x+.17)*14.)-.5,.09)*step(.43,z)*step(.03,y);s=mix(s,s*1.2+.05,step(.53,z)*step(.06,y)*st(.022-abs(fract((x+.17)*14.+.5)-.5)/14.));if(bo>.05){vec3 l=gP(5).rgb;s=mix(s,l,max(st(.04-y),max(ln(z-.22-abs(x)*.3,.028),ln(z-.0,.026))*step(.03,y)));}c=s;}
  else{vec3 l=gP(5).rgb*(.88+.24*nz(q.xz*.6));float so=st(.055-y);bool za=bo>.2&&bo<.3;l=mix(l,za?vec3(.75):l*.4,so);if(za){l=mix(l,gP(3).rgb,st(.03-abs(y-.14-z*.1))*step(z,.3));l=mix(l,vec3(.8),st(.05-abs(q.x-sign(q.x)*.35))*step(.12,z)*step(z,.38)*step(.5,fract(z*17.))*step(.1,y));}else l*=1.-.4*ln(z-.3,.01)*step(.06,y);c=l;gGl=.1;}if(metal>.5){c=vec3(.13,.15,.17);gGl=.3;gSp=0.;}}
 else if(vK<6.5||vK>11.5){vec3 h=gP(4).rgb;float n,m;if(vK>11.5){float a=atan(q.x,q.z);n=nz(vec2(a*1.6,q.y*.12));m=.5;}else{n=nz(vec2(vTc.x*1.7,vTc.y*.11+vRw*.13));m=nz(vec2(vTc.x*5.,vTc.y*.23));}c=h*(.5+.62*n+.4*m);float bn=exp(-pow((q.y-${(HCY+.62).toFixed(2)}-n*.25)/.13,2.));c+=(h*.9+.03)*bn*.5;gGl=.05;if(vK<6.5&&vTc.y>9.){c=gP(3).rgb;gHf=0.;}}
 else if(vK<9.5){float t=vTc.x,h=vTc.y,gap=vI.w,sl=vJ.x;float K=vK;vec3 k=gCol(sl);vec4 T=gP(3);float r=K<7.5?.75:.8,dl=(1.-t)*vI.y;if(K>8.5)dl=9.;
  if(gap>0.&&abs(h)<gap)discard;if(gap<0.){float g=-gap;if(g>3.){g-=3.;if(min(abs(h),3.1416-abs(h))>g*(1.-.15*t))discard;}else if(abs(h)>g)discard;}
  bool cu=vJ.y>6.5&&vJ.y<8.5||gP(6).w>.6;if(cu&&K<8.5&&(1.-t)<.13*nz(vec2(h*.45+X.w,.3))+.05*abs(fract(h*2.5)-.5))discard;
  k=gPat(vJ.y,k,vec2(h*r,vL.y),X.w+sl*.2);if(K<8.5&&!cu&&vJ.y>=0.)k=gBor(k,dl*.58*(K<7.5?1.7:1.)-.03,h*r,T.w);if(gap>0.&&K<8.5&&T.w>.5)k=mix(k,T.rgb,st(.07-(abs(h)-gap)*.6)*step(sl,.5));
  if(sl>3.5&&sl<4.5)gGl=.06;float am=fract(vJ.w),n=floor(vJ.w);k*=1.-min(.5,am*9.)*(.5-.5*sin(h*n+gP(13).w*6.))*gS(0.,.5,t);
  if(K<7.5&&vJ.z<.036&&sl<4.5)k=gCin(k,Cg.x,h*.62,vL.x,vL.y,step(0.,vL.z));gHf+=(nz(vec2(h*.2+X.w,t*vI.y*.035))-.5)*.2*gS(0.,.4,t);k*=1.+tejido(vec2(h*r,vL.y))*.05;if(!gl_FrontFacing)k*=.5;if(K>8.5&&vI.y<.5&&vJ.y>6.5)gHf+=nz(vec2(h,t)*1.3)*.2;if(vI.z>5.)gEm=1.;
  if(Cg.y>8.5&&K<8.5){float e=ln(dl-.08,.02);k=mix(k,T.rgb,e);gEm=max(gEm,e*2.4);}c=k;}
 else{float sl=vTc.y;c=sl<6.5?gCol(sl):sl<7.5?vec3(.72,.52,.16):sl<8.5?vec3(.05,.055,.06):vec3(.55,.75,.85);gGl=vTc.x;}
 vec4 m=gP(19);if(m.y>0.&&vK>.5)c*=1.-.25*m.y;}
`;
const GT_H=`
 {vec3 sX=dFdx(vWp),sY=dFdy(vWp);sX=(viewMatrix*vec4(sX,0.)).xyz;sY=(viewMatrix*vec4(sY,0.)).xyz;vec2 dH=clamp(vec2(dFdx(gHf),dFdy(gHf))*.76,-px*.7,px*.7);vec3 r1=cross(sY,normal),r2=cross(normal,sX);float dt=dot(sX,r1);float fz=1.-gS(.02,.06,px);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-sign(dt)*fz*(dH.x*r1+dH.y*r2));}`;
const gtMat=(ds)=>mkMat({vc:false,nosnow:1,rim:.2,key:'gt'+(ds?2:1),side:ds?THREE.DoubleSide:THREE.FrontSide,patch(s){s.uniforms.uGt={value:gtT};
 s.vertexShader=s.vertexShader.replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>\n'+GT_V).replace('#include <beginnormal_vertex>','gSkin(0.);vec3 objectNormal=gNor;').replace('vec3 transformed=vec3(position);','vec3 transformed=gPos;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\n worldPosition.xyz+=uSunD*(aB.w<.5||aB.w>5.5&&aB.w<6.5||aB.w>8.5?1.7:aB.w<1.5?.7:.4);\n#endif\n');
 s.fragmentShader=s.fragmentShader.replace('#include <uv_pars_fragment>','#include <uv_pars_fragment>\n'+GT_F).replace('#include <color_fragment>','gPaint(diffuseColor.rgb);').replace(' vec3 wn=inverseTransformDirection',GT_H+'\n vec3 wn=inverseTransformDirection').replace('max(vFx.x,0.)','gEm').replace('if(vFx.y>.01)','if(gGl>.01)').replace('vFx.y*(.18','gGl*(.18')
  .replace('#include <opaque_fragment>','if(gEm<.01){float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(mx>.72)outgoingLight*=(.72+(mx-.72)*.25)/mx;}\n#include <opaque_fragment>').replace('outgoingLight+=(uHorC*.5','if(gSp>.5)outgoingLight+=diffuseColor.rgb*(uSkyC*.2+uHorC*.34)*(1.-uNight*.5);if(gSp>.5)outgoingLight+=diffuseColor.rgb*vec3(.34,.1,.05)*pow(1.-clamp(dot(wn,vd),0.,1.),2.)*(uSunC*.22+uHorC*.3);outgoingLight+=(uHorC*.5')}});
const gtM1=gtMat(0),gtM2=gtMat(1),gtMd=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
gtMd.onBeforeCompile=s=>{s.uniforms.uGt={value:gtT};s.vertexShader=s.vertexShader.replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>\n'+GT_V).replace('#include <begin_vertex>','gSkin(.05);vec3 transformed=gPos;')};
// ---------- mallas ----------
const gtMs={},gtL=[];
const gtMalla=(k,M,n,m=gtM1,cast=0)=>{const g=M.geo(n),q=new THREE.Mesh(g,m);q.frustumCulled=false;q.castShadow=!!cast;q.receiveShadow=true;q.visible=false;if(cast)q.customDepthMaterial=gtMd;scene.add(q);q.gn=0;q.gmax=n;gtMs[k]=q;gtL.push(q);return q};
function gtAdd(k,r,a=0,b=0,c=0,x=0,y=0,z=0,w=0){const q=gtMs[k],i=q.gn;if(i>=q.gmax)return;q.gn=i+1;const A=q.geometry.attributes.aI.array,B=q.geometry.attributes.aJ.array,o=i*4;A[o]=r;A[o+1]=a;A[o+2]=b;A[o+3]=c;B[o]=x;B[o+1]=y;B[o+2]=z;B[o+3]=w}
for(const q of[0,1,2])gtMalla('c'+q,gtCuerpo(q),GTN);
gtMalla('f2',gtTela(7,40,16),60,gtM2);gtMalla('f1',gtTela(7,16,6),GTN*2,gtM2,1);gtMalla('m2',gtTela(8,40,16),30,gtM2);gtMalla('m1',gtTela(8,16,7),160,gtM2,1);gtMalla('k2',gtTela(9,26,10),40,gtM2);
// la sombra la hace un cuerpo simple que no se dibuja en la imagen
{const q=gtMalla('som',gtCuerpo(0),GTN,gtM1,1);q.onBeforeRender=()=>{q.geometry.instanceCount=0};q.onBeforeShadow=()=>{q.geometry.instanceCount=q.gn}}
// ---------- peinados: cada uno con sus mechones ----------
const sPt=(th,y,r=0)=>{const p=cabP(th,Math.asin(clamp(y/.965,-1,1)),0),k=1+r/.93;return[p[0]*k,HCY+p[1]*k,p[2]*k+.04]};
const PEL={};{
 const cas=(M,T,o={})=>M.grid(o.nu||30,o.nv||11,(u,v)=>{const th=u*6.2832,y0=(o.y||linP)(th),p0=Math.asin(clamp(y0/.965,-1,1)),ph=lerp(p0,1.5708,Math.pow(v,.92)),p=cabP(th,ph,0),l=Math.hypot(...p),t=(typeof T==='function'?T(th,v):T)*sst(-.06,.2,v)+(o.l==null?.018:o.l)*Math.sin(th*(o.n||11)+v*(o.w||3))*sst(0,.2,v)*(1-sst(.75,1,v)),k=1+t/l;return[p[0]*k,HCY+p[1]*k,p[2]*k+.04]},(u,v)=>[2,2,0,o.k||6,0,0,0,0,o.k?o.s:u*4,o.k?2:v]);
 let sd=0;const mec=(M,P,r,cola=0,o={})=>{sd++;const n=P.length-1;M.lock(P.map((p,i)=>[p[0],p[1],p[2],(o.r?o.r[i]:[.55,1,.85,.5,.02][Math.round(i/n*4)])*r]),o.nu||6,o.nv||6,(u,v)=>[2,15,typeof cola==='function'?cola(v):cola*v,o.k||6,0,0,0,0,o.k?.02:sd*.37+u*.5,o.k?2:v],{fl:o.fl||.5})};
 // melena: tira de pelo por detrás, de y0 a y1
 const mel=(M,y1,o={})=>{const a0=o.a||1.2,y0=.22;M.grid(o.nu||26,o.nv||9,(u,v)=>{const a=lerp(a0,6.2832-a0,u),e=Math.min(u,1-u)*2,s=v,yy=lerp(y0,y1*(1+.06*Math.sin(u*37)*s-.1*(1-sst(0,.3,e))),s),b=Math.sqrt(Math.max(.05,1-Math.min(0,Math.max(-1,yy/1.35))**2*.25)),r=(1.03+.05*Math.sin(a*8+v*3)*sst(0,.4,s)+(o.f||0)*s*s-(o.c||0)*sst(.6,1,s)*.3)*b;return[Math.sin(a)*r*.96,HCY+yy,Math.cos(a)*r*.93+.02-.05*s*(yy<-1.2?1:0)]},(u,v)=>[2,o.t===0?2:15,o.t===0?0:sst(.25,1,v)*.85,6,0,0,0,0,u*4,v],{open:1,flip:1});M.grid(o.nu||26,2,(u,v)=>{const a=lerp(a0,6.2832-a0,u),e=Math.min(u,1-u)*2,yy=y1*(1+.06*Math.sin(u*37)-.1*(1-sst(0,.3,e))),b=Math.sqrt(Math.max(.05,1-Math.min(0,Math.max(-1,yy/1.35))**2*.25)),r=(1.03+.05*Math.sin(a*8+3)+(o.f||0)-(o.c||0)*.3)*b*(1-v*.35);return[Math.sin(a)*r*.96,HCY+yy+v*.25,Math.cos(a)*r*.93+.02-.05*(yy<-1.2?1:0)]},()=>[2,o.t===0?2:15,o.t===0?0:.85,6,0,0,0,0,1,1],{open:1,flip:1})};
 const fleq=(M,n,a0,a1,y1,t,sw=0,r=.17)=>{for(let i=0;i<n;i++){const k=n<2?.5:i/(n-1),a=lerp(a0,a1,k),y=y1+.035*Math.sin(i*5.3);mec(M,[sPt(a*.35-sw*.9,.88,.05),sPt(a*.7-sw*.5,.74,t),sPt(a-sw*.1,.55,t+.05),sPt(a+sw*.15,lerp(.55,y,.6),t+.035),sPt(a+sw*.35,y,t*.5)],r)}};
 const tre=(M,P,n,r,w0,w1)=>{for(let i=0;i<n;i++){const t=i/(n-1)*(P.length-1),j=Math.min(P.length-2,t|0),f=t-j,q=[0,1,2].map(k=>lerp(P[j][k],P[j+1][k],f)),s=i%2?1:-1,R=r*(1-.35*i/n);M.ball(q[0]+s*R*.38,q[1],q[2],R*.8,R*.88,R*.72,7,5,(u,v)=>[2,15,lerp(w0,w1,i/n),6,0,0,0,0,i*.7+u,v*.5+i*.5])}const e=P[P.length-1];M.ball(e[0],e[1]-r*.5,e[2],r*.5,r*.3,r*.5,7,4,[2,15,w1,6,0,0,0,0,0,10]);mec(M,[[e[0],e[1]-r*.6,e[2]],[e[0],e[1]-r*1.5,e[2]],[e[0],e[1]-r*2.6,e[2]]],r*.55,0,{r:[.6,1,.02],fl:1});};
 const pat=M=>{for(const s of[-1,1])mec(M,[sPt(s*1.02,.4,.05),sPt(s*1.17,.12,.05),sPt(s*1.26,-.12,.035),sPt(s*1.28,-.3,.01)],.09,0,{fl:.4})}; // patillas
 Object.assign(PEL,{
 corto:M=>{cas(M,(a,v)=>.1+.05*sst(.3,.9,v));fleq(M,7,-.62,.72,.44,.09,.38,.19);pat(M)},
 raya:M=>{cas(M,(a,v)=>.1+.05*Math.sin(a+.7)*sst(.2,.8,v),{n:16,l:.012});fleq(M,6,-.2,.95,.47,.1,.75,.2);fleq(M,3,-.95,-.62,.46,.07,-.35,.15);pat(M)},
 flequillo:M=>{cas(M,.13,{n:18,l:.014,y:th=>linP(th)-.03});fleq(M,10,-.86,.86,.25,.09,0,.15);pat(M)},
 desord:M=>{cas(M,.09);for(let i=0;i<30;i++){const a=i*2.4,y=.95-Math.pow(i/30,.8)*(Math.cos(a)>.3?.5:1.15),q=sPt(a,y,.0),q1=sPt(a+.15,y+.04,.17),q2=sPt(a+.38,Math.min(.96,y+.1),.36);mec(M,[q,q1,q2],.17,0,{r:[.95,.75,.02],nv:4,nu:5})}pat(M)},
 largo:M=>{cas(M,(a,v)=>.12-.05*gx2(a>3.14?a-6.283:a,v,0,.75,.12,.6),{n:14,l:.014});mel(M,-1.75);for(const s of[-1,1]){mec(M,[sPt(s*.12,.9,.03),sPt(s*.62,.62,.13),sPt(s*1.02,.16,.13),[s*.9,HCY-.5,.4],[s*.78,HCY-1.05,.42],[s*.66,HCY-1.55,.5]],.2,v=>v*.35,{r:[.4,1,1,.95,.8,.05],nv:10,fl:.45});mec(M,[sPt(s*.3,.88,.05),sPt(s*.9,.5,.12),sPt(s*1.25,.05,.13),[s*.96,HCY-.7,.12],[s*.88,HCY-1.4,.16]],.19,v=>v*.5,{nv:8})}},
 largoF:M=>{cas(M,.12,{n:16,l:.014});mel(M,-1.35,{f:.05});fleq(M,9,-.8,.8,.27,.08,0,.15);for(const s of[-1,1])mec(M,[sPt(s*.75,.6,.08),sPt(s*1.1,.12,.12),[s*.92,HCY-.45,.36],[s*.84,HCY-.98,.36]],.18,v=>v*.3,{r:[.5,1,.9,.05],nv:8})},
 melena:M=>{cas(M,(a,v)=>.13+.04*sst(.3,.9,v),{n:18,l:.012});mel(M,-.66,{a:.98,c:.45,t:0,f:.05});fleq(M,6,-.1,.9,.42,.09,.6,.19);mec(M,[sPt(-.35,.85,.04),sPt(-.8,.55,.11),sPt(-1.05,.1,.13),[-.86,HCY-.5,.4]],.2,0,{r:[.4,1,1,.1]})},
 trenza:M=>{cas(M,.09,{n:22,l:.012});fleq(M,5,-.1,.95,.45,.07,.6,.17);pat(M);tre(M,[[0,HCY-.45,-.98],[0,HCY-1.1,-.86],[0,HCY-1.9,-.72]],10,.2,.1,1)},
 trenzas2:M=>{cas(M,(a,v)=>.1-.07*gx2(Math.min(a,6.283-a),0,0,0,.09,9)*sst(.1,.4,v),{n:20,l:.012});for(const s of[-1,1]){mec(M,[sPt(s*.1,.9,.02),sPt(s*.6,.6,.08),sPt(s*1.05,.15,.09),sPt(s*1.5,-.25,.12)],.18,0,{fl:.4});tre(M,[[s*.96,HCY-.32,.02],[s*.94,HCY-.9,.22],[s*.7,HCY-1.7,.46]],9,.155,.05,.4)}},
 rodete:M=>{cas(M,.075,{n:26,l:.013,w:6});M.ball(0,HCY+1.12,-.2,.37,.33,.37,14,9,(u,v)=>[2,2,0,6,0,0,0,0,u*3+v*4,v]);M.ball(0,HCY+.9,-.17,.3,.09,.3,10,4,[2,2,0,6,0,0,0,0,0,10]);for(const s of[-1,1])mec(M,[sPt(s*.75,.5,.05),sPt(s*1.05,.15,.07),[s*.86,HCY-.3,.42],[s*.8,HCY-.52,.4]],.05,.1)},
 rodeteB:M=>{cas(M,(a,v)=>.09-.05*gx2(Math.min(a,6.283-a),0,0,0,.1,9)*sst(.1,.4,v),{n:22,l:.012});for(const s of[-1,1])mec(M,[sPt(s*.08,.91,.03),sPt(s*.6,.6,.1),sPt(s*1.1,.12,.1),sPt(s*1.7,-.2,.12)],.2,0,{fl:.4});M.ball(0,HCY-.42,-1.05,.36,.33,.3,14,8,(u,v)=>[2,2,0,6,0,0,0,0,u*3+v*4,v])},
 cola:M=>{cas(M,.075,{n:26,l:.013});fleq(M,4,.1,.95,.44,.06,.6,.15);M.ball(0,HCY+.42,-1.0,.17,.17,.14,8,5,[2,2,0,6,0,0,0,0,0,10]);for(let i=0;i<5;i++){const x=(i-2)*.09;mec(M,[[x*.3,HCY+.44,-1.0],[x*.9,HCY+.5,-1.3],[x*1.5,HCY+.05,-1.48],[x*1.7,HCY-.6,-1.36],[x*1.2,HCY-1.15-(i%2)*.14,-1.22]],.2,v=>.15+v*.85,{nv:8,fl:.8})}},
 afro:M=>{cas(M,(a,v)=>.4+.04*Math.sin(a*7+v*9)+.04*Math.sin(a*13-v*17),{nu:34,nv:14,l:.05,n:17,w:11,y:th=>linP(th)-(Math.cos(th)>.2?0:.04)})},
 rizos:M=>{cas(M,.12,{l:.05,n:9});for(let i=0;i<46;i++){const a=i*2.4,y=.93-Math.pow(i/46,.85)*(Math.cos(a)>.35?.46:1.38);if(Math.cos(a)>.05&&y<.3)continue;const p=sPt(a,Math.max(-.52,y),.17),r=.185+.04*Math.sin(i*7);M.ball(p[0],p[1],p[2],r,r,r,6,5,(u,v)=>[2,2,0,6,0,0,0,0,i*.6+u*2,v*2])}},
 cresta:M=>{for(let i=0;i<11;i++){const a=-.62+i*.29,p=k=>[0,HCY+Math.cos(a)*.95*k,-Math.sin(a)*.93*k+.04],h=1.42+.12*Math.sin(i*.45);for(const s of[-1,1]){const q=p(.98),q1=p(1.18),q2=p(h);mec(M,[[s*.09,q[1],q[2]],[s*.07,q1[1],q1[2]-.05],[s*.01,q2[1],q2[2]-.16]],.16,0,{r:[1,.9,.02],nv:4,nu:5,fl:.8})}}},
 calva:M=>{M.grid(24,6,(u,v)=>{const a=lerp(1.02,5.26,u),y0=linP(a),y=lerp(y0,.42-.1*Math.cos(a),v),p=sPt(a,y,.07*Math.sin(v*3.0)+.01);return p},(u,v)=>[2,2,0,6,0,0,0,0,u*4,v],{open:1})},
 bajo:M=>{M.grid(26,6,(u,v)=>{const a=lerp(.98,5.3,u),y=lerp(linP(a),.5,v);return sPt(a,y,.075*sst(0,.4,v))},(u,v)=>[2,2,0,6,0,0,0,0,u*4,v],{open:1});pat(M)},
 rastas:M=>{cas(M,.1,{l:.04,n:13});for(let i=0;i<20;i++){const a=lerp(1.05,5.23,i/19),c=Math.sin(a),z=Math.cos(a),L=1.25+.3*Math.sin(i*4.1);mec(M,[sPt(a,.45,.1),[c*1.04,HCY-.05,z*1.02],[c*1.0,HCY-.6,z*.98],[c*.92,HCY-L,z*.9]],.085,v=>v*.7,{r:[1,1,1,.8],fl:1,nu:5})}for(let i=0;i<6;i++){const a=(i-2.5)*.3;mec(M,[sPt(a*.5,.9,.06),sPt(a*1.6,.7,.14),sPt(a*2.4,.25,.12)],.08,0,{r:[1,1,.7],fl:1,nu:5,nv:4})}},
 colitas:M=>{cas(M,(a,v)=>.075-.06*gx2(Math.min(a,6.283-a),0,0,0,.08,9),{n:24,l:.012});fleq(M,5,-.6,.6,.36,.06,0,.13);for(const s of[-1,1]){M.ball(s*.82,HCY+.52,-.32,.1,.1,.1,7,4,[2,2,0,6,0,0,0,0,0,10]);M.ball(s*1.06,HCY+.56,-.38,.29,.29,.29,10,7,(u,v)=>[2,2,0,6,0,0,0,0,u*4,v*2])}},
 panuelo:M=>{cas(M,.1,{k:10,s:.02,n:7,l:.012,y:th=>linP(th)+(Math.cos(th)>.3?.06:-.03)});M.ball(0,HCY-.35,-.98,.16,.13,.1,8,5,[2,2,0,10,0,0,0,0,.02,2]);for(const s of[-1,1])mec(M,[[0,HCY-.38,-1.0],[s*.12,HCY-.65,-1.12],[s*.2,HCY-1.05,-1.08]],.13,.6,{r:[.5,1,.4],k:10,fl:.3})},
 barba:M=>{const top=a=>{const b=Math.abs(a);return b<.27?-.585:b<.5?lerp(-.585,-.37,sst(.27,.5,b)):lerp(-.37,-.02,sst(.6,1.4,b))};M.grid(28,10,(u,v)=>{const a=lerp(1.42,-1.42,u),y0=top(a),y=lerp(y0,-.93,v),e=Math.min(u,1-u)*2,p=cabP(a,Math.asin(clamp(y/.965,-1,1)),1),t=(.02+.15*Math.sin(Math.min(1,v*1.25)*2.2)*sst(0,.35,e))+.012*Math.sin(a*19+v*4),l=Math.hypot(p[0],p[2])||1;return[p[0]+p[0]/l*t,HCY+y-.1*sst(.5,1,v)*sst(.2,.8,e),p[2]+.04+p[2]/l*t]},(u,v)=>[2,2,0,6,sst(.35,1,v)*sst(0,.7,Math.min(u,1-u)*2),0,0,0,u*3,v],{open:1,flip:1})},
 bigote:M=>{for(const s of[-1,1])mec(M,[[0,HCY-.365,.985],[s*.13,HCY-.375,1.0],[s*.27,HCY-.425,.93],[s*.36,HCY-.4,.83]],.062,0,{r:[.8,1.1,.8,.02],nu:7,nv:7,fl:.9})},
 lentes:M=>{const T=(x)=>M.grid(14,5,(u,v)=>{const a=u*6.2832,b=v*6.2832,r=.2+.017*Math.cos(b);return[x+Math.cos(a)*r*1.05,HCY-.015+Math.sin(a)*r*.92,.985+Math.sin(b)*.017-Math.abs(x)*.12-(Math.abs(x+Math.cos(a)*r)>.42?.05:0)]},()=>[2,2,0,10,0,0,0,0,.3,8]);T(.3);T(-.3);const v=[2,2,0,10,0,0,0,0,.2,8];M.ball(0,HCY+.01,1.03,.11,.02,.02,5,3,v);for(const s of[-1,1])M.lock([[s*.5,HCY+.01,.86,.018],[s*.78,HCY+.02,.55,.018],[s*.92,HCY+.0,.02,.018]],4,4,v)},
 arito:M=>{for(const s of[-1,1]){M.ball(s*.95,HCY-.3,.0,.045,.045,.045,6,4,[2,2,0,10,0,0,0,0,.5,7]);M.ball(s*.95,HCY-.39,.0,.03,.06,.03,5,4,[2,2,0,10,0,0,0,0,.4,2])}},
 flor:M=>{for(let i=0;i<5;i++){const a=i*1.2566;M.ball(.78+Math.cos(a)*.04,HCY+.46+Math.sin(a)*.12,.5+Math.cos(a)*.1,.05,.085,.085,6,4,[2,2,0,10,0,0,0,0,.02,2])}M.ball(.83,HCY+.46,.53,.05,.055,.055,6,4,[2,2,0,10,0,0,0,0,.2,7])},
 mochila:M=>{const e=(c,x,y,z,a,b,d,s)=>M.grid(14,8,(u,v)=>{const A=u*6.2832,p=(v-.5)*3.1416,k=q=>Math.sign(q)*Math.pow(Math.abs(q),.55);return[x+k(Math.sin(A)*Math.cos(p))*a,y+k(Math.sin(p))*b,z+k(Math.cos(A)*Math.cos(p))*d]},[1,1,0,10,0,0,0,0,.03,s]);e(0,0,1.35,-.66,.46,.58,.24,2);e(0,0,1.05,-.88,.32,.24,.12,4);for(const s of[-1,1])M.lock([[s*.38,1.85,-.5,.05],[s*.42,2.12,-.1,.05],[s*.4,1.9,.42,.05],[s*.45,1.35,.52,.05],[s*.55,.9,.1,.05],[s*.45,.85,-.45,.05]],5,10,[1,1,0,10,0,0,0,0,.03,4],{c:[0,1.4,0],fl:.5})}});}
// se arman recién cuando alguien los usa
const gtPel=k=>{if(!gtMs['p_'+k]){const M=new GMod();PEL[k](M);gtMalla('p_'+k,M,24,['calva','bajo','largo','largoF','melena','barba'].includes(k)?gtM2:gtM1)}return'p_'+k};
// mancha suave bajo los pies: apoya a la gente en el suelo aunque no haya sombras
{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,1,1,0,1,1,0,-1,-1,0,-1],3));g.setIndex([0,1,2,0,2,3]);for(const k of['aI','aJ'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(GTN*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
 const q=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,vertexShader:'attribute vec4 aI,aJ;varying vec2 v;varying float a;void main(){v=position.xz;a=aI.w;vec2 p=position.xz*aJ.x;vec4 w=viewMatrix*vec4(aI.x+p.x,aI.y+dot(p,aJ.yz),aI.z+p.y,1.);gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 v;varying float a;void main(){float d=dot(v,v);if(d>1.)discard;gl_FragColor=vec4(.02,.02,.05,a*(1.-d)*(1.-d));}'}));q.frustumCulled=false;q.visible=false;q.renderOrder=1;scene.add(q);q.gn=0;q.gmax=GTN;gtMs.pie=q;gtL.push(q)}
// ---------- cómo se ve cada uno: cuerpo, cara y guardarropa ----------
const gtMez=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const GTT=['#b9a684','#8a6f4d','#6f7a5a','#7a5a4a','#9a8f7a','#5a6470','#a86a3a','#c8bda0'].map(lin);const GTI=['#4a2a14','#3a2010','#6b4020','#2f1a0c','#7a5a2a','#4f6b3a','#3f6a8f','#6f8a96'].map(lin),GTB_=['#d8cfb8','#efe8da','#cfc4a8','#e6dcc6'].map(lin),GTC=['#4a2f1c','#3a2414','#5c3d24','#2a1c12'].map(lin),GTG='#2b2e34,#5a6b7a,#3f5a86,#2f4468,#6d6a58,#403a36,#7a6a50'.split(',').map(lin),GTZ=['#d8d8d4','#2a2c30','#c8402f','#2f6fb0','#e8e2d4','#3a8a5a'].map(lin);
// falda: largo, vuelo, abertura, tela, estampado, separación, pliegues
function gtLook(a,e,su){const h=k=>hsh((a.id|0)*7+3,k),L={sk:[],mt:[],cu:[],ac:[]},ag=a.age,kid=ag<14,beb=ag<4,F=a.sex==='f',old=ag>=Z.lifespan-12,c=a.vc||curZC(),cid=c?c.id:0,hue=c?c.h:0,bio=Z.biome,frio=(bio==='tundra'||Z.snowAmt>.3)&&!Z.warm,cal=bio==='desierto'||bio==='selva'||Z.warm,cls=a.cls==null?1:a.cls,of=kid?null:a.of,gua=a.role==='guardia'&&!kid,sac=of==='sacerdote',med=of==='medico',pick_=(A,k)=>A[h(k)*A.length|0],ch=k=>hsh(cid*13+5,k);
 {const q=LC(a.sk),l=sst(.3,.85,q[1]),o=a.bot?1:1+.5*(1-sst(.03,.22,q[1]));const k=.14*(1-.75*l),g=(q[0]*.3+q[1]*.6+q[2]*.1)*o*k,u=o*(1-k);L.sk_=[q[0]*(1-.1*l)*u+g,q[1]*(1-.24*l)*u+g,q[2]*(1-.34*l)*u+g*.9]}let A=LC(a.cl);if(e>1&&e<6&&!a.lx&&!a.role&&a.of!=='sacerdote'&&h(90)<.36)A=pick_(GTT,91);let B=LC(a.pa),T=lin(hsl((hue+(ch(1)<.5?180:ch(2)<.5?40:-50)+360)%360,ch(3)<.3?22:46,ch(3)<.3?76:e>=6?44:47)),U_=pick_(GTB_,3),S=pick_(GTC,4);
 let pA=0,pB=0,tS=e<1?0:1+(ch(4)*3.99|0)*(cls>0?1:0),boot=0,slv=0,pant=.32,nk=1,loose=.35,belt=0,plk=0,nl=0,tuck=0,patch=cls===0&&e>=1&&e<8?1:0,gl=0,hem=0,ap=0,fp=0,dirt=e<1?.5:cls===0?.6:e<4?.18:0;
 const sk=(...q)=>L.sk.push(q),mt=(...q)=>L.mt.push(q),cu=(...q)=>L.cu.push(q);let robe=0;
 const pt=ch(5)*7|0,PT1=[0,1,5,11,3,4,2][pt],sel=k=>h(k)<(cls===2?.75:.42)?PT1:0; // cada pueblo tiene su estampado
 if(a.bot){L.bot=1;L.A=A;L.B=B;L.T=LC(a.acc||'#5fe0ff');slv=2.1;pant=3;boot=.25;nk=5}
 else if(su){slv=2;pant=2.75;nk=5;loose=1.5;boot=.62;plk=9;belt=4;L.gl=1;S=lin('#8a929a');T=LC(a.acc||'#f2a24a');dirt=0;patch=0}
 else if(beb){nk=1;slv=e<1?0:e<6?.9:1.9;pant=e<6?.32:2.5;loose=.7;pA=e<1?7:e>=6?4*(h(5)<.6):0;if(e<6)sk(e<1?.55:.95,.16,0,0,pA,.02,0);if(e>=6)tS=0}
 else if(e<1){pA=h(6)<.3?8:7;pB=pA;S=GTC[2];const r=h(7);ap=h(8)<.34?1+(h(9)<.5?1:0):0;fp=h(10)<.4?1+(h(11)*4|0):0;nl=h(12)<.55?(h(13)<.5?2:1):0;T=pick_([lin('#b5452e'),lin('#e8e0cc'),lin('#c99a3a'),lin('#2a1c14')],14);
  if(F){nk=r<.45?3:8;sk(kid?.75:1+h(15)*.65,.16+h(16)*.1,0,0,pA,.02,0)}else if(r<.5&&!frio&&!kid){nk=0;sk(.95+h(15)*.3,.05,-3.62,0,pA,.03,0)}else{nk=8;sk(.8+h(15)*.3,.12,0,0,pA,.02,0)}
  belt=h(17)<.7?3:1;boot=frio||h(18)<.25?.75:0}
 else if(e<3){pA=sel(20);if(h(21)<.18)pA=7;S=pick_(GTC,4);boot=frio?.8:h(18)<.6?.08:0;nl=F?(h(12)<.65?(cls===2?3:1):0):h(12)<.3?1:0;fp=h(10)<.16?1+(h(11)*4|0):0;ap=h(8)<.14?1:0;belt=h(17)<.55?2:3;
  if(F){nk=pick_([1,3,7,1],7);slv=nk===3?0:.35+h(22)*.8;sk(kid?1.1:1.7+h(15)*.75,.2+h(16)*.14,0,0,pA,.02,h(23)<.4?9.03:0);if(nk===7)plk=7;if(h(24)<.35)mt(.35+h(25)*.4,.1,h(26)<.5?.5:0,2,h(27)<.5?PT1&&5:0,0,0)}
  else{const r=h(7);if(r<.16&&cal&&!kid){nk=0;sk(1.15,.12,0,0,pA,.02,0)}else{nk=r<.55?1:r<.8?7:8;slv=nk===8?0:.3+h(22)*.55;if(nk===7)plk=7;sk(.85+h(15)*.45,.12,0,0,pA,.02,0)}if(h(24)<.2)mt(.75,.12,0,2,PT1,0,0)}
  if(cls===2&&h(28)<.6)mt(F?2.2:2.4,.1,1.15,2,11,.03,7.04)}
 else if(e<4){S=GTC[2];boot=.08;pA=cls===2?sel(20):0;tS=cls?1+(ch(4)*3.99|0):0;belt=F?2:1;nl=F&&h(12)<.6?(cls===2?3:1):0;
  if(F){nk=pick_([3,1,7],7);if(nk===7)plk=7;slv=nk===3?0:.3+h(22)*.3;sk(2.35+h(15)*.15,.2,0,0,pA,.02,13.045)}else{nk=pick_([1,8,7],7);if(nk===7)plk=7;slv=nk===8?0:.45;const l=old||cls===2||h(15)<.22;sk(l?2.3:1.15+h(16)*.25,l?.16:.14,0,0,pA,.02,11.035);robe=l}
  if((cls===2||old)&&h(28)<.8||h(28)<.18)mt(F?1.6:1.9,.12,.75,h(29)<.6?5:2,0,.03,9.05)}
 else if(e<6){nk=1;slv=1.92;S=pick_(GTC,4);boot=F?.17:.55+h(18)*.75;loose=.5;tS=cls?1+(ch(4)*3.99|0):0;belt=1;nl=cls===2?3:F&&h(12)<.3?1:0;
  if(F){nk=pick_([1,2,1],7);const r=h(21);if(r<.62){plk=3;U_=pick_(GTB_,3)}slv=r<.4?1.92:.75+h(22)*1.1;sk(2.42,.34+h(16)*.16,0,h(24)<.35?1:0,sel(20)*(cls===2?1:.0),.02,12.03);if(cls<2&&h(25)<.45)sk(1.75,.42,-.95,5,0,.1,8.02);if(h(26)<.22)mt(.4,.08,.35,2,0,.0,0);if(cls===2){pA=h(27)<.5?11:0;if(e===5)cu(0,.13,0,5,0,0,18.35)}}
  else{const r=h(7);pant=2.72;pB=h(23)<.2?2:0;sk(.75+h(15)*.4,.14,0,0,pA=cls===2?sel(20)||11*(h(27)<.4):0,.025,6.02);if(r<.3){plk=3;U_=pick_(GTB_,3)}else if(r<.6){plk=6}else if(r<.8)plk=1;if(cls===2&&e===5)cu(0,.12,0,5,0,0,18.35);else if(h(28)<.24)cu(0,.12,0,2,0,.6,3.1);if(h(29)<.16&&!cal)mt(2,.12,.9,4,0,.03,7.04)}}
 else if(e<7){slv=1.94;boot=F?.4:.17;S=h(4)<.6?lin('#1c1815'):GTC[1];loose=.35;tS=0;belt=0;
  if(F){nk=h(7)<.6?5:4;pA=h(20)<.3?2:0;B=h(21)<.6?A:gtMez(A,[.03,.03,.04],.6);plk=1;T=h(22)<.5?U_:gtMez(A,[.7,.65,.55],.5);sk(2.45,.36,0,1,pB=h(23)<.25?3:0,.03,14.035);tS=h(24)<.6?1:0;tuck=1;belt=cls===2?2:1;if(cls===0&&h(25)<.6)sk(1.8,.4,-1,5,0,.1,8.02);if(h(26)<.3)mt(.5,.1,.4,cls===2?2:6,0,.02,0);nl=cls===2?3:0}
  else if(cls===0||h(7)<.45){nk=4;plk=6;U_=gtMez(U_,[.4,.45,.5],h(8)*.6);pB=h(23)<.3?2:0;belt=1;pant=2.62;cu(1,0,.12,3,-1,0,0);tuck=1;if(h(24)<.4)L.cu[0][3]=2}
  else{nk=6;plk=4;U_=pick_(GTB_,3);T=lin(['#7a2a2e','#2a3a5a','#3a4a34','#5a4a2a'][h(9)*4|0]);pB=h(23)<.35?2:0;pA=pB;pant=2.68;sk(cls===2?1.35:.62,.07,cls===2?.42:.16,0,pA,.035,0);cu(1,0,.12,5,-1,0,0)}}
 else if(e<8){const r=h(7);S=pick_(GTZ,4);boot=.26;tS=0;belt=0;tuck=1;T=lin(hsl((hue+h(9)*360)%360,60,58));if(h(10)<.25)T=[.8,.8,.78];
  const cor=cal||Z.season===1,abr=frio||Z.season===3;
  if(F&&r<.42&&!abr){nk=pick_([1,2,3,1],8);slv=nk===3?0:cor?.3+h(22)*.4:h(22)*1.9;pA=[0,6,4,1,2,6][h(20)*6|0];sk(1+h(15)*1.0,.26+h(16)*.22,0,0,pA,.02,h(23)<.4?8.03:0);B=A;pant=h(24)<.3?2.7:.32;if(pant>1)B=[.03,.03,.04];boot=h(18)<.5?.17:.26;if(boot<.2)S=gtMez(A,[.05,.04,.04],.6);nl=h(12)<.4?4:0;tuck=0}
  else if(cls===2&&r<.8&&!kid&&!cor){nk=6;plk=4;slv=1.94;U_=h(8)<.6?[.8,.8,.8]:pick_(GTB_,3);pant=2.7;S=[.02,.018,.018];boot=.17;sk(.6,.06,.16,0,0,.035,0);cu(1,0,.12,5,-1,0,0)}
  else{const q=h(8);if(abr||q<.24){slv=1.95;plk=h(21)<.5?2:h(21)<.7?8:0;loose=.95;nk=1;cu(0,.12,0,0,0,.95,0);sk(.52,.04,0,0,0,.04,0)}else if(q<.42){slv=1.94;plk=6;U_=[[.8,.8,.8],[.03,.03,.04],[.45,.06,.05]][h(21)*3|0];nk=1;pA=h(23)<.4?9:0;cu(1,0,.24,0,pA,0,0);sk(.5,.03,.2,0,pA,.045,0)}else if(q<.6){nk=4;plk=1;slv=cor?.62:1.7;pA=[3,0,2,3][h(23)*4|0];cu(1,0,.12,0,pA,0,0);sk(.48,.05,0,0,pA,.03,0);T=gtMez(A,[.8,.8,.8],.6)}else{nk=h(21)<.75?1:2;slv=.55+h(22)*.16;pA=[0,1,0,0][h(23)*4|0];plk=pA?0:h(24)<.6?8:0;loose=.7;if(h(25)<.5)sk(.42,.03,0,0,pA,.03,0)}
   if(cor&&h(26)<.45||kid&&h(26)<.4&&!abr){if(F&&h(27)<.55){sk(.72+h(28)*.3,.2,0,1,h(29)<.4?3:0,.03,10.03);pant=.32}else pant=1.15+h(28)*.3}else pant=2.62;pB=h(30)<.55&&pant>1?9:0;B=pB?pick_([GTG[2],GTG[3],GTG[1]],31):h(31)<.4?pick_(GTG,32):B;nl=F&&h(12)<.35?4:0;loose=Math.max(loose,.45+(h(33)<.35?.5:0));if(h(34)<.4)belt=1}
  if(!kid&&h(35)<.13||kid&&ag>5&&h(35)<.4)L.ac.push('mochila')}
 else{const g=lin(a.acc||hsl(hue,80,60));T=g;slv=1.97;pant=2.75;boot=.7+h(18)*.5;nk=5;plk=9;belt=4;tS=0;dirt=0;patch=0;loose=.18+h(33)*.4;S=h(4)<.5?lin('#dfe5e8'):lin('#2a3038');const r=h(7);if(h(8)<.42){const q=lin(hsl((hue+h(9)*90-45+360)%360,38,e>8?34:42));L.A=q;L.B=h(10)<.5?q:gtMez(q,[.02,.03,.04],.6)}else if(h(8)<.6){L.A=lin('#2a323c');L.B=lin('#1d232b')}
  if(r<.3)sk(F?1.2+h(15)*1.1:1.5,.12,.5,0,0,.05,0);else if(r<.45)mt(1.75+h(15)*.6,.12,1.1,h(16)<.5?0:1,0,.03,7.03);else if(r<.62)mt(.32,.05,0,h(16)<.5?1:0,0,.02,0);else if(F&&r<.8)sk(.9+h(15)*1.4,.24,0,0,0,.03,9.02);if(h(17)<.5)cu(0,.09,0,h(19)<.5?1:0,0,.5,0)}
 // lo que pide el oficio
 if(!a.bot&&!su&&!kid){if(gua){patch=0;if(e>=2&&e<6){plk=5;slv=.42;nk=1;L.sk=[[.98,.14,0,0,2,.05,14.05]];L.mt=e>3?[[2,.1,1.2,2,0,.03,7.04]]:[];L.cu=[];belt=1;boot=.95;pant=e<4?.32:2.6;S=GTC[1];robe=0}else if(e<2){nl=2;fp=2;ap=2}else if(e<9){L.sk=[[.52,.04,0,0,0,.035,0]];L.mt=[];L.cu=[[1,0,.12,0,-1,0,0]];nk=4;plk=1;slv=1.94;pant=2.7;belt=1;boot=.85;S=lin('#17171a');T=lin('#d8b04a');L.ac=[];tuck=0;B=LC(a.pa);pA=pB=0;L.A=L.B=null}}
  else if(sac&&e>=1){nk=1;plk=0;slv=1.95;L.sk=[[2.5,.22,0,0,0,.03,11.03]];L.mt=[];L.cu=[];nl=12;belt=2;patch=0;pA=0;robe=1;tS=2}
  else if(med&&e===5){sk(1.7,.42,-1.0,5,0,.1,0);nl=10}
  else if(med&&e>=6&&e<9){L.sk=[[1.5,.1,.14,5,0,.05,0]];pant=2.7;boot=.25;L.B=[.28,.33,.36];pB=0;slv=1.95;L.A=[.8,.82,.82];nk=2;plk=1;T=[.35,.4,.42];nl=0;L.mt=[];L.cu=[[1,0,.2,5,-1,0,0]];tuck=0}
  else if(of==='cocinero'&&e>=2&&e<9&&L.sk.length<3){sk(1.5,.36,-1.0,5,0,.11,0);nl=10}
  else if((of==='carpintero'||of==='herrero'||a.job==='craft')&&e>=1&&e<8){sk(1.45,.28,-.95,4,0,.11,0);nl=11}
  else if(e>=6&&e<8&&(of==='campesino'||of==='ganadero'||of==='obrero')&&!L.mt.length){L.sk=[];L.cu=[[1,0,.12,0,-1,0,0]];nl=14;B=GTG[h(31)<.7?3:4];pB=9;pant=2.6;tuck=1;nk=4;plk=0;pA=h(23)<.6?3:0;slv=h(22)<.5?1.0:1.9;belt=0;S=GTC[1];boot=.62;L.A=null;L.B=null}
  if(frio&&!gua&&e<6){slv=Math.max(slv,1.94);if(e<4){boot=Math.max(boot,.95);pant=2.6;if(!L.mt.length)mt(e<2?.75:.6,.14,0,e<2?0:4,7,.05,0)}cu(0,.15,0,6,7,0,0)}else if(frio&&e>=6&&e<8&&!gua&&h(36)<.6)cu(0,.115,0,2,h(37)<.5?1:0,0,0)}
 if(isLead(a)&&!a.bot){patch=0;dirt=0;const g=c?gvOf(c).t:'';if(e<6&&!robe)nl=3;if(SASH[g]&&e>=5&&ag>=16){nl=13;T=LC(SASH[g])}if(e<6||g==='absoluta'||g==='monarquia'){L.mt=[[2.45,.2,.95,2,g==='monarquia'||g==='imperio'?11:0,.04,8.05]];T=LC(Z.gov.tyr?'#5a1420':g==='imperio'?'#6a2a86':g==='teocracia'?'#efe8da':'#a8283a');if(e>1)cu(0,.17,0,5,7,0,0)}}
 else if(a.prophet>0||a.falso||a.role==='santo'){L.mt=[[2.3,.18,.8,5,0,.03,9.05]];dirt=0}
 if(a.negro){L.A=LC(a.id%3?'#1c1b21':'#2a2630');L.B=LC('#17161b');T=[.12,.11,.13];pA=pB=0;L.mt=L.mt.slice(0,1);patch=0;S=LC('#17161b')}
 for(const q of L.sk){const l=q[0]*(1),g=q[2];if(!g&&q[3]!==5)hem=Math.max(hem,l-.44)}if(hem<.25)hem=0;if(pant>1&&hem<1.6)hem=0;
 L.A=L.A||A;L.B=L.B||B;L.T=T;L.S=S;L.U=U_;L.pA=pA;L.pB=pB;L.tS=tS;L.boot=boot;L.slv=slv;L.pant=pant;L.nk=nk;L.loose=loose;L.belt=belt;L.plk=plk;L.nl=nl;L.tuck=tuck;L.patch=patch;L.hem=hem;L.ap=ap;L.fp=kid&&e<1?0:fp;L.dirt=dirt;L.seed=h(40);L.gw=su||gua&&e>=8?1:0;
 // cuerpo
 const g=h(50),adu=clamp((ag-12)/6,0,1),fl=(a.wd?.55+g*.45:g*.28-.06)+(ag>42?.14:0),pre=F&&ag>=18&&ag<42&&(a.enc||h(51)<.075&&a.partner!=null)?1:0;L.pre=pre;
 L.mo=[kid?(beb?.35:.1+g*.15):Math.max(-.08,fl*.55)+pre*.95,F?adu*(.35+h(52)*.55):fl>.5?.12:0,F?adu*(.05+h(53)*.09):kid?-.03:-.035+fl*.06,(F?-.07:.02+h(54)*.1)*adu-(kid?.07:0)-(old?.03:0)];
 L.an=(kid?.95:1)*(F?.96:1.03)+Math.max(0,fl)*.13;L.gm=(F?.9:1.0+h(55)*.14)*(kid?.92:1)*(old?.92:1)+Math.max(0,fl)*.13; // ancho de cadera/pecho y de brazos y piernas
 L.alt=(a.ht?0:h(56)*.05-.03);
 // cara
 const kf=kid?1:0;L.mc=[(h(60)-.42)*1.0-(kf?.45:0)+(F?-.15:.1),(h(61)-.5)*.2+(F?-.09:.03)+(kf?.05:0)+Math.max(0,fl)*.09,(h(62)-.4)*.7+Math.max(0,fl)*.6+(kf?.55:0)-(old?.35:0),h(63)*1.0-.25];
 L.es=(F?1.06:.97)+h(64)*.13+(kf?.17:0);L.ex=.97+h(65)*.09;L.ct=(F?.72:1.15)+h(66)*.5-(kf?.25:0)+(old&&!F?.35:0);L.lp=(F?1.12:.85)+h(67)*.45;L.iris=['#a7642d','#d9b36a','#b5361f','#6b4423'].includes(a.hr)&&LC(a.sk)[1]>.3?pick_(GTI,68):GTI[h(68)*5|0];
 L.ls=F&&ag>13?1+(e>=2&&cls===2&&h(69)<.7||e>=7&&h(69)<.4?.45+h(70)*.4:0):kid&&F?.75:.25;L.rub=(kf?.35:.1)+h(71)*.22;L.pe=h(72)<.16?.8:0;L.ar=clamp((ag-34)/(Math.max(50,Z.lifespan)-34),0,1);
 // pelo
 const cano=old?.86:ag>40?h(73)*(ag-40)/60:0;{let q=LC(a.hr==='#b5361f'?'#8f3b1d':a.hr);if(LC(a.sk)[1]<.17&&(q[1]>.1||q[0]>.25)&&h(82)<(e>6?.72:.93))q=gtMez(q,[.02,.011,.007],.86);L.pelo=gtMez(q,[.56,.56,.55],cano)}if(e>=7&&!old&&ag>13&&h(74)<(e>7?.2:.09))L.pelo=lin(hsl(h(75)*360,46,44));
 const pel=a.bald&&ag>45,hs=a.hs;L.cal=a.bot?1:0;let P;const an=(...q)=>q[h(76)*q.length|0];if(beb)P=h(76)<.5?null:'corto';else if(pel)P='calva';else if(kid&&F)P=an('colitas','trenzas2','flequillo','cola','melena');else if(hs==='long')P=F?e<2?an('largo','trenzas2','rastas','largo'):e<6?an('largo','trenza','trenzas2','largoF','panuelo'):e<7?an('rodeteB','largo','melena','trenza'):an('largo','largoF','melena','largo'):e<4?an('largo','rastas','trenza'):e<6?an('melena','largo'):an('largo','raya','cola');else if(hs==='bun')P=e<2?an('rodete','rastas'):e<6?an('rodete','rodeteB','panuelo'):an('rodete','rodeteB');else if(hs==='pony')P=e<6?an('cola','trenza'):an('cola','cola','trenza');else if(hs==='curly')P=an('rizos','afro','rizos');else if(hs==='mohawk')P=e<3||e>6?'cresta':'desord';else P=F?e<6?an('trenza','rodeteB'):an('melena','flequillo','melena'):e<2?an('desord','rastas','melena'):an('corto','raya','flequillo','desord',e>5?'rapado':'corto');
 if(P==='panuelo'&&(kid||cls===2))P='rodeteB';L.rap=P==='rapado'?1:0;L.P=L.rap?null:P;L.cue=pel?.0:beb&&!P?.35:1;
 L.bar=a.beard&&ag>20&&!a.bot?(e<4||old?1:an(1,2,1,3)):0;L.bl=L.bar===1?(old?.32+h(77)*.5:h(77)*(e<4?.35:.12)):0;L.som=L.bar===3?.75:L.bar?.8:!F&&ag>17&&h(78)<.45?.3:0;
 if(!kid&&!a.bot&&!su){if(e>=5&&e<9&&(old&&h(79)<.6||h(79)<.16))L.ac.push('lentes');if(F&&(cls===2||h(80)<.35)&&e>0)L.ac.push('arito');if(F&&e<7&&h(81)<.12&&P!=='panuelo')L.ac.push('flor')}else if(kid&&F&&h(81)<.2&&!su)L.ac.push('flor');
 const lp={corto:[.7,0,0,0],raya:[.7,0,0,0],flequillo:[.75,0,0,0],desord:[1,0,0,0],largo:[.75,1.7,0,0],largoF:[.75,1.35,0,0],melena:[.85,.8,0,0],trenza:[.6,0,0,1.5],trenzas2:[.65,1.2,0,0],rodete:[.55,0,1,0],rodeteB:[.6,0,2,0],cola:[.55,0,0,1],afro:[1.75,0,0,0],rizos:[1.35,.35,0,0],cresta:[.5,0,.0,0],calva:[0,.4,0,0],rastas:[.8,1.3,0,0],colitas:[.6,.5,0,0],panuelo:[.65,.3,0,0]}[P]||[0,0,0,0];L.lp_=lp;
 return L}
// ---------- movimiento ----------
const GT_={on:1,n0:0,th:44,cap:12},XP=new Float32Array(20),FC=new Float32Array(11);let gtN=0;
const GB1=mNew(),GB2=mNew(),GB3=mNew(),GB4=mNew(),GB5=mNew();
// guarda un hueso: la matriz m puesta en la articulación (x,y,z), con escala propia
function gtBo(r,b,m,x,y,z,sx,sy,sz){const o=(r*GTW+b*3)*4,D=gtD,a0=m[0]*sx,a1=m[1]*sx,a2=m[2]*sx,b0=m[3]*sy,b1=m[4]*sy,b2=m[5]*sy,c0=m[6]*sz,c1=m[7]*sz,c2=m[8]*sz;D[o]=a0;D[o+1]=b0;D[o+2]=c0;D[o+3]=m[9]-a0*x-b0*y-c0*z;D[o+4]=a1;D[o+5]=b1;D[o+6]=c1;D[o+7]=m[10]-a1*x-b1*y-c1*z;D[o+8]=a2;D[o+9]=b2;D[o+10]=c2;D[o+11]=m[11]-a2*x-b2*y-c2*z}
const gtP=(r,i,a,b,c,d)=>{const o=(r*GTW+GTP+i)*4;gtD[o]=a;gtD[o+1]=b;gtD[o+2]=c;gtD[o+3]=d},gtPv=(r,i,v,d)=>gtP(r,i,v[0],v[1],v[2],d);
// ánimo → cara: ojos, sonrisa, boca abierta, ancho, cejas arriba, cejas en ángulo, lágrimas
const GTX=[[1,.18,0,1,0,0,0],[0,.12,0,1,0,-.05,0],[.86,.95,.42,1.22,.25,-.08,0],[.78,-.8,0,.86,.15,-.72,.8],[.8,-.6,.12,1.02,-.55,.95,0],[1.24,-.35,.85,.72,1,-.65,0],[1.2,.95,.55,1.35,.7,.35,0],[1,.2,.5,.95,.15,0,0]];
const ojosC=new Set(['pray','worship','misa','sleep','yoga']),SINB=new Set(['pray','worship','misa','sermon','sleep','clamar','doomed','luto','mourn','llora','firma','lee','swim','esposado']);
// a quién mira cada uno: el que habla cerca, el acto o algo al pasar
function gtMira(a,R0,t){if(t<R0.lt)return;R0.lt=t+.5+((a.id*7+(t*3|0))%5)*.14;let b=null,bd=26*26;R0.lz=0;if(a.job==='sleep')return;for(const q of Z.ppl){if(q===a||q.in)continue;const dx=q.x-a.x,dy=q.y-a.y,d=dx*dx+dy*dy;if(d>bd||d<1)continue;const w=q.bub?.25:q.emo?.5:q===selP?.6:a.partner===q.id?.6:1.5;if(d*w<bd&&(q.bub||q.emo||d<130)){bd=d*w;b=q}}
 const k=((a.id*31+(t*.35|0)*17)%100)/100;if(b&&(b.bub||k<.62)){R0.lb=b;R0.lz=1;return}R0.lb=null;if(k<.5){R0.lz=2;R0.la_=(k*4-1)*1.0;R0.lp_=(k*13%1-.55)*.5}}
function gtPose(a,R0,p,t,walk,wet,dead,kid,old,rd,L){const X=XP,s=Math.sin,c=Math.cos,id=a.id*1.7,j=a.job,run=walk&&(a.run||j==='flee'||j==='play'),bici=walk&&j==='hobby'&&a.hb==='bici';X.fill(0);X[11]=X[12]=.42;
 const lib=!a.held&&!(a.fly>0)&&!wet&&!dead&&a.st!=='ascend',mal=a.mood<-.35||j==='luto'||j==='mourn',fz=L.mo[0];
 R0.ww=(R0.ww||0)+((walk&&lib&&!bici?1:0)-(R0.ww||0))*Math.min(1,rd*8);R0.wr=(R0.wr||0)+((run?1:0)-(R0.wr||0))*Math.min(1,rd*5);
 if(R0.ww>.01){const w=R0.ww,r=R0.wr,ph=R0.wp,A=R0.zA||lerp(.6,.88,r)*(old?.62:1)*(mal?.8:1);for(let q=0;q<2;q++){const f=ph+(q?Math.PI:0),sf=ddPaso(f),th=A*sf+lerp(.05,.26,r),kn=lerp(.13,.3,r)+lerp(.98,1.55,r)*Math.pow(Math.max(0,c(f+.42)),1.5)+(sf>.2&&c(f)<0?.16*(sf-.2):0),ft=.62*Math.pow(Math.max(0,-s(f-.35)),2)-.34*Math.pow(Math.max(0,s(f+.15)),3);p[q?13:11]=lerp(p[q?13:11],th,w);p[q?14:12]=lerp(p[q?14:12],kn,w);X[q?4:3]=ft*w*lerp(1,1.35,r)}
  const sp=s(ph),cp=c(ph),fe=a.sex==='f'&&!kid?1.5:1,al=a.mood>.3?1.25:1;X[0]=-.15*sp*w*(old?.6:1);X[1]=(.045*fe+Math.max(0,fz)*.07)*cp*w;X[2]=-(.055*fe+Math.max(0,fz)*.05)*cp*w;p[1]=lerp(p[1],.17*sp*al,w);X[7]=-.02*cp*w*fe;p[17]=lerp(p[17],r*.34*Math.abs(cp),w);p[0]+=(mal?.12:0)*w;p[3]+=(.03*c(ph*2)+(mal?.2:0))*w;
  if(!a.carry&&!a.ac&&j!=='flee'&&!R0.cel){p[7]=lerp(p[7],lerp(.22,1.45,r)+.42*Math.max(0,-s(ph-.35))*al,w);p[10]=lerp(p[10],lerp(.22,1.45,r)+.42*Math.max(0,s(ph-.35))*al,w);p[6]+=.05*w;p[9]+=.05*w}X[13]=(.12+.1*s(ph*2)+r*.55)*w;X[14]=(.16+.07*s(ph*2)+r*.6)*w;if(r>.5)X[11]=X[12]=1.3}
 const ny=1-R0.ww;if(lib&&ny>.4&&!bici){const work=a.st==='work',par=!p[15]&&Math.abs(p[15])<.2,ne=Math.abs(p[5])<.32&&Math.abs(p[8])<.32&&par&&!a.carry&&!R0.tl,ty=t+id*3;
  // respirar y descansar el peso en una pierna
  X[8]=.012*s(t*1.6+id);if(par&&Math.abs(p[11])<.12){const q=s(ty*.33),k=clamp(q*2.4,-1,1)*ny;X[2]+=.085*k;X[1]+=-.055*k;p[1]+=.04*k;p[k>0?14:12]+=.24*Math.abs(k);p[k>0?13:11]+=.11*Math.abs(k);X[9]=.035;X[10]=.035}
  const hb=a.bub&&!['pray','sleep','meal','worship'].includes(j);
  if(hb&&par&&!a.carry&&!['speech','preach','discute','clamar','presente','protest','rebel','cheer'].includes(j)){const g=GT_.fg!=null?GT_.fg:(a.id+(t*.62|0))%7,f=GT_.fg!=null?.5:t*.62%1,e=Math.pow(Math.sin(f*Math.PI),.55),o=s(t*5+id)*.12,G=(la,laz,le,ra,raz,re,cl,tl=0,tr=0)=>{const q=R0.tl?0:e;X[16]=tl*e;X[17]=tr*q;p[5]=lerp(p[5],la,e);p[6]=lerp(p[6],laz,e);p[7]=lerp(p[7],le,e);p[8]=lerp(p[8],ra,q);p[9]=lerp(p[9],raz,q);p[10]=lerp(p[10],re,q);X[11]=X[12]=cl};X[5]=X[6]=o;
   if(g===0)G(.5+o,.28,1.2,.5-o,.28,1.2,.1,-.25,-.25);else if(g===1)G(.05,.12,.3,1.15+o,.05,.75-o,.25);else if(g===2)G(.1,.15,.3,.5,.1,1.95,.15,0,1.05);else if(g===3){G(.25,.35,1.6,.25,.35,1.6,.05,-.6,-.6);X[8]+=.1*e}else if(g===4)G(.05,.15,.25,2.0,.42+o*1.6,.75,.05);else if(g===5)G(-.4,.7,1.5,.9+o,.12,1.1,.2,1.15,0);else G(.45,.05,1.45+o,.45,.05,1.45-o,.35,.8,.8);p[3]+=.07*s(t*3.3+id);X[7]+=.05*s(t*1.7+id);if(a.mood>.4&&g>4){p[0]+=.035*s(t*19)*e;X[8]+=.03*Math.abs(s(t*19))*e}}
  else if(ne&&!work||ne&&['wander','rest','listen','study','trade','chat','defend'].includes(j)){const g=GT_.fg!=null?GT_.fg+a.id%2*0:(a.id*7+(ty/8|0)*3)%9,f=GT_.fg!=null?.3:ty/8%1,e=sst(0,.1,f)*(1-sst(.88,1,f)),G=(la,laz,le,ra,raz,re,tl=0,tr=tl)=>{X[16]=tl*e;X[17]=tr*e;p[5]=lerp(p[5],la,e);p[6]=lerp(p[6],laz,e);p[7]=lerp(p[7],le,e);p[8]=lerp(p[8],ra,e);p[9]=lerp(p[9],raz,e);p[10]=lerp(p[10],re,e)};
   if(kid){if(g<3){X[2]+=.1*s(t*2.4+id);p[2]+=.05*s(t*2.4+id);p[1]+=.22*s(t*1.2+id)}else if(g<5)G(.3,.6,.4,.3,.6,.4)}
   else if(g===3)G(-.42,.7,1.5,-.42,.7,1.5,1.15);else if(g===4){G(.5,.06,1.6,.62,.06,1.72,1.25);X[11]=X[12]=.7}else if(g===5)G(-.55,.1,1.0,-.55,.1,1.0,2.3);else if(g===6&&f<.45){G(.1,.12,.2,2.35,.35,2.1,0,.5);X[6]=.25*s(t*13)}else if(g===7){G(.42,.06,1.6,.85,.05,2.25,1.2,.75);p[3]+=.1*e}else if(g===8&&!mal){const k=sst(.1,.3,f)*(1-sst(.42,.6,f));p[5]=lerp(p[5],2.75,k);p[8]=lerp(p[8],2.75,k);p[6]=lerp(p[6],.3,k);p[9]=lerp(p[9],.3,k);p[3]-=.25*k;p[0]-=.12*k}}
  if(mal){p[3]+=.16;p[0]+=.07;X[8]-=.03}X[13]=.03*s(t*1.1+id);X[14]=.05+.05*s(t*1.3+id)*U.uWindP.value}
 // manos
 if(['fight','rebel','riot','lucha','protest','martillea'].includes(j)||j==='presente'&&a.prm==='puno'||j==='gym')X[11]=X[12]=1.5;else if(['pray','worship','misa','mourn','clamar','cheer','luto','yoga','help','asombro'].includes(j))X[11]=X[12]=.06;else if(['gather','build','craft','farm','repara','fish','carp','cocina','remo','iza'].includes(j)&&a.st==='work')X[11]=X[12]=1.45;if(a.carry)X[11]=X[12]=.85;if(R0.tl)X[12]=R0.tl==='cel'||R0.tl==='libro'||R0.tl==='camara'?.75:1.5;if(R0.tl==='rifle'||R0.tl==='fusil'||R0.tl==='libro')X[11]=1;if(a.fly>0||a.held||j==='flee')X[11]=X[12]=.0;
 if(p[14]>1.5&&p[15]>1.2&&p[13]<.6)X[3]=X[4]=1.35;
 const xs=R0.xs||(R0.xs=new Float32Array(20)),k=Math.min(1,rd*12);for(let i=0;i<20;i++)xs[i]=i<5&&R0.ww>.5?X[i]:xs[i]+(X[i]-xs[i])*k;return xs}
function gtCara(a,R0,t,dead,rd,L,p){const F=R0.fc||(R0.fc=new Float32Array([1,1,0,0,0,.15,1,0,0,0,0])),s=Math.sin;const tt=((t+a.id*.37)%3.7)<.12?t+.2:t;let k=dead?1:faceOf(a,tt);const cie=ojosC.has(a.job)&&a.st!=='walk'||a.job==='hobby'&&a.hb==='yoga';const ta=!dead&&a.bub&&!cie&&a.job!=='mourn';if(k===7)k=faceOf(a,tt+1/7);if(k===7)k=0;if(k===1&&!dead&&!cie)k=0;const E=GTX[k],m=clamp(a.mood||0,-1,1);let op=E[2],mw=E[3];if(k===2&&a.job!=='cheer'&&!ta)op*=.5+.5*s(t*.4+a.id)>.6?1:.15;
 if(ta){const v=Math.abs(s(t*9.3+a.id)*s(t*5.1+a.id*2)+.35*s(t*17));op=Math.max(op*.5,.12+v*.75);mw=mw*(.82+.3*Math.abs(s(t*3.7+a.id)))}
 // parpadeo
 if(R0.pb==null){R0.pb=t+(a.id%29)*.12;R0.pp=-9}if(t>R0.pb){R0.pb=t+1.6+((a.id*13+(t*7|0))%30)*.11;R0.pp=t}const pq=(t-R0.pp)/.15,pa=pq<1?1-Math.sin(pq*Math.PI):1;
 const q=Math.min(1,rd*9),se=(i,v,r=q)=>F[i]+=(v-F[i])*r;se(0,E[0]);se(1,E[0]*(k===6?.7:1));se(4,op,Math.min(1,rd*18));se(5,E[1]+(k===0?m*.55:0));se(6,mw);se(7,E[4]+(ta?.25*s(t*1.9+a.id):0)+(k===0?.14*s(t*.7+a.id*3):0));se(8,E[5]+(k===0&&m<0?m*.5:0));se(9,E[6]*(a.job==='llora'||a.mourn>0||a.job==='mourn'||a.job==='luto'||a.emo&&a.emo.k==='sad'?1:k===3?0:0));
 // mirada: los ojos llegan antes que la cabeza
 let gx3=0,gy=0;if(!dead&&k!==1){if(R0.lz&&R0.gz!=null){gx3=clamp((R0.gz-(R0.hyv||0))*1.6,-1,1);gy=R0.lz===2?R0.lp_||0:0}else{const u=Math.floor(t*.8+a.id*.7);gx3=(hsh(u,a.id)-.5)*.9;gy=(hsh(u,a.id+9)-.5)*.5}if(k===6){gx3=s(t*4+a.id);gy=s(t*3.1)*.6}}se(2,gx3,Math.min(1,rd*22));se(3,gy,Math.min(1,rd*22));
 return pa}
// ---------- dibujar a una persona ----------
function gteBody(a,rd,dead,R0,p,m,sc,hs0,walk,wet,e,kid,old,drop){
 if(e<0)e=Z.e; // -1: todavía no se cambió de ropa
 const t=U.uT.value,su=!a.bot&&PLA(Z.w)&&!conAire(Z.w)&&a.hat===null&&!a.ascend?1:0;let L=R0.L;
 if(!L||R0.Lc!==a.cl||R0.Lp!==a.pa||R0.Lh!==a.hs||t>R0.Lt||t<R0.Lt-9){const n=!L||R0.Lc!==a.cl||R0.Lp!==a.pa||R0.Lh!==a.hs||R0.La!==a.age||R0.Lr!==a.role||R0.Lo!==a.of||R0.Lz!==Z.e+su*20||R0.Ls!==a.sk||R0.Lb!==a.negro||R0.Lg!==isLead(a)||R0.Ln!==Z.season;R0.Lt=t+1.2+(a.id%7)*.1;if(n){L=R0.L=gtLook(a,e,su);R0.Lc=a.cl;R0.Lp=a.pa;R0.Lh=a.hs;R0.La=a.age;R0.Lr=a.role;R0.Lo=a.of;R0.Lz=Z.e+su*20;R0.Ls=a.sk;R0.Lb=a.negro;R0.Lg=isLead(a);R0.Ln=Z.season}R0.ht=hatsOf(a)}
 if(R0.Lq!==a.hat){R0.Lq=a.hat;R0.ht=hatsOf(a)}const hat=R0.ht;R0.tl=!wet&&!dead?toolOf(a):null;R0.cel=R0.tl==='cel';
 const hs=hs0*(ag_(a)?1:.95),kl=kid?lerp(.74,.95,clamp((a.age-3)/11,0,1)):1+L.alt,ky=kid?.9:1+L.alt*.5,r=gtN;if(r>=GTN)return;gtN=r+1;
 const X=gtPose(a,R0,p,t,walk,wet,dead,kid,old,rd,L);
 // la cadera queda a la altura justa para que el pie de apoyo toque el suelo
 if(!wet&&!p[16]&&!a.held&&!(a.fly>0)){const h1=1.44*Math.cos(p[11])+1.26*Math.cos(p[11]-p[12]),h2=1.44*Math.cos(p[13])+1.26*Math.cos(p[13]-p[14]),st1=(2.9-drop),li=.2+Math.max(h1,h2)*kl,k=1-clamp(drop*2.5,0,1);mT(m,0,(lerp(.2+(2.7-drop)*kl,li,k)-st1),0)}else mT(m,0,(kl-1)*2.7,0);
 const dx=m[9]-camera.position.x,dy=m[10]-camera.position.y,dz=m[11]-camera.position.z,D=Math.sqrt(dx*dx+dy*dy+dz*dz),q=D<GT_.th&&GT_.n0<GT_.cap*1.6||a===selP&&D<GT_.th*1.8?2:D<GT_.th2?1:0;if(q===2)GT_.n0++;
 const wd=L.an,gm=L.gm,br=1+Math.sin(t*1.6+a.id)*.011*(walk&&a.run?2:1);
 const P0=mCp(GB1,m);if(X[2])mT(P0,X[2],0,0);if(X[0])mY(P0,X[0]);if(X[1])mZ(P0,X[1]);gtBo(r,0,P0,0,0,0,wd,1,wd);
 for(let s=0;s<2;s++){const g=mCp(GB2,P0),sg=s?-1:1,b=s?12:9;mT(g,sg*HPX*wd,0,0);mX(g,-p[s?13:11]);if(X[9+s])mZ(g,sg*X[9+s]);gtBo(r,b,g,sg*HPX,0,0,gm,kl,gm);mT(g,0,KNY*kl,0);mX(g,p[s?14:12]);gtBo(r,b+1,g,sg*HPX,KNY,0,gm,kl,gm);mT(g,0,(ANY-KNY)*kl,0);mX(g,p[s?13:11]-p[s?14:12]+X[3+s]);const f=kid?1.05:1;gtBo(r,b+2,g,sg*HPX,ANY,0,f,1,f)}
 const T=mCp(M2,m);if(X[2])mT(T,X[2]*.6,0,0);mX(T,p[0]*.55);mY(T,p[1]);mX(T,p[0]*.45);if(X[1])mZ(T,-X[1]*.6);gtBo(r,1,T,0,0,0,wd*br,ky,wd*br);const sh=1+L.mo[3]*.9;
 for(let s=0;s<2;s++){const g=mCp(GB2,T),sg=s?-1:1,b=s?6:3,al=p[s?8:5];mT(g,sg*SHX*wd*sh,(SHY+X[8]+.13*sst(1.2,2.7,al))*ky,0);mX(g,-al);mZ(g,sg*p[s?9:6]);if(X[16+s])mY(g,-sg*X[16+s]);gtBo(r,b,g,sg*SHX,SHY,0,gm,kl,gm);mT(g,0,(ELY-SHY)*kl,0);mX(g,-p[s?10:7]);gtBo(r,b+1,g,sg*SHX,ELY,0,gm,kl,gm);mT(g,0,(WRY-ELY)*kl,0);
  const tl=R0.tl;if(s&&tl){const h=mCp(GB3,g);mT(h,.075,-.3,.02);mX(h,tl==='rifle'?-.05:tl==='baston'?p[8]+p[10]:tl==='arco'?1.35:tl==='cana'?1.1:tl.startsWith('lanza')?(a.role==='guardia'&&a.job!=='fightA'?p[8]+p[10]:1.2):tl==='antorcha'?p[8]+p[10]-.1:1.45);if(pI['T'+tl])pPut('T'+tl,h,1);if(tl==='antorcha'){mT(h,0,2,0);TORCH.push([h[9],h[10],h[11]])}}
  if(X[5+s])mX(g,X[5+s]);const f=(kid?1.08:F_(a)?.93:1.05);gtBo(r,b+2,g,sg*SHX,WRY,0,f,f,f)}
 {const g=mCp(GB4,T);mT(g,0,1.9*ky,-.3);mX(g,X[14]);gtBo(r,16,g,0,1.9,-.3,1,kl,1)}
 const ins=(a.job==='musica'||a.job==='hobby'&&a.hb==='tocar')&&a.st==='work'&&!dead?insOf(a):null;if(ins){const g=mCp(M1,T),vi=ins==='violin';mT(g,vi?.55:ins==='flauta'?-.1:.05,vi?2.15:ins==='flauta'?1.5:1.12,vi?.75:.72);if(ins==='guitarra'||ins==='laud')mZ(g,.3);if(vi){mY(g,-.7);mZ(g,.1)}pPut('I'+ins,g,.92)}
 if(a.carry&&CR[a.carry]&&!dead){const g=mCp(M1,T);mT(g,0,1.35*ky,1.35);pPut('C'+a.carry,g,.95)}
 // cabeza: gira hacia quien habla; los ojos llegan primero
 if(!dead)gtMira(a,R0,t);let hy=p[4];R0.gz=null;if(R0.lz&&!SINB.has(a.job)&&p[3]<.5&&!R0.cel&&Math.abs(p[4])<.6){let w=R0.la_||0;if(R0.lz===1&&R0.lb){const b=R0.lb,A=Math.atan2(b.x-a.x,b.y-a.y)-R0.hd;w=Math.atan2(Math.sin(A),Math.cos(A))-p[1];if(Math.abs(w)>1.7)w=null}if(w!=null){hy=clamp(w,-1.05,1.05);R0.gz=w}}R0.hyv=(R0.hyv||0)+(hy-(R0.hyv||0))*Math.min(1,rd*6);
 const h=mCp(MH,T);mT(h,0,2.3*ky,0);mX(h,p[3]*.6-p[0]*.4);mY(h,R0.hyv*.92);if(X[7])mZ(h,X[7]);mT(h,0,(HCY-2.3)*hs,.04);mX(h,p[3]*.4);gtBo(r,2,h,0,HCY,.04,hs,hs,hs);{const g=mCp(GB4,h);mT(g,0,.25*hs,-.7*hs);mX(g,-(p[3]+p[0]*.6)*.7+X[13]);gtBo(r,15,g,0,HCY+.25,-.66,hs,hs*(kid?.86:1),hs)}
 pN.head=(pN.head||0)+1;R0.hx=h[9];R0.hy=h[10];R0.hz=h[11];
 // colores
 const sk=L.sk_;let k0=sk[0],k1=sk[1],k2=sk[2];if(a.temp<.35){k0*=.84;k1*=.92;k2*=1.12}if(a.sick){k0*=.86;k1*=1.03;k2*=.8}
 const cov=hat.includes('capucha')||hat.includes('casco')||hat.includes('turbante')||hat.includes('robot')||hat.includes('robotL')||hat.includes('robotM');
 gtP(r,0,k0,k1,k2,L.ar);gtPv(r,1,L.A,L.pA);gtPv(r,2,L.B,L.pB);gtPv(r,3,L.T,L.tS);gtPv(r,4,L.pelo,a.bot?0:L.rap?.95:L.cue);gtPv(r,5,L.S,L.boot);gtPv(r,6,L.U,L.patch);gtP(r,7,L.mo[0],L.mo[1],L.mo[2],L.mo[3]);gtP(r,8,L.mc[0],L.mc[1],L.mc[2],L.mc[3]);gtP(r,9,L.slv,L.pant,L.nk,L.loose);gtP(r,10,L.belt,L.plk,L.nl,L.tuck);
 if(q){const pa=gtCara(a,R0,t,dead,rd,L,p),F=R0.fc;gtP(r,11,F[0]*pa,F[1]*pa,F[2],F[3]);gtP(r,12,F[4],F[5],F[6],F[7]);gtP(r,13,F[8],F[9],L.rub+(a.temp<.45?.45:0)+(a.job==='date'||a.emo&&a.emo.k==='heart'?.4:0),L.seed);gtP(r,16,L.pe,L.fp,L.som,L.bot||0)}else{const f=dead?0:1;gtP(r,11,f,f,0,0);gtP(r,12,0,.2,1,0);gtP(r,13,0,0,L.rub,L.seed);gtP(r,16,0,L.fp,L.som,L.bot||0)}
 gtP(r,14,L.es,L.ex,L.ct,L.lp);gtPv(r,15,L.iris,L.ls);gtP(r,17,X[11],X[12],L.hem*(drop>.8||p[16]?0:1),L.ap);const lp=L.lp_,cq=cov?0:hat.length&&!hat.some(x=>LIBR.has(x))?.18:1;gtP(r,18,cq*lp[0],lp[1],hat.length?0:lp[2],lp[3]);gtP(r,19,L.gw,wet?1:0,L.dirt,L.seed);
 if(!wet&&R0.h<.4&&!(a.fly>0)&&!a.tc&&D<170){const X0=R0.gx=R0.gx||new Float32Array(3);if(Math.abs(X0[0]-m[9])+Math.abs(X0[1]-m[11])>.7){X0[0]=m[9];X0[1]=m[11];const h0=gH(m[9],m[11]);R0.g1=clamp(gH(m[9]+1,m[11])-h0,-.8,.8);R0.g2=clamp(gH(m[9],m[11]+1)-h0,-.8,.8)}gtAdd('pie',m[9],R0.sy+.07,m[11],Q.sh?.34:.62,(kid?.95:1.25)*(p[15]>1?1.35:1)*sc/.76,R0.g1||0,R0.g2||0)}
 gtAdd('c'+q,r);if(Q.sh&&D<240)gtAdd('som',r);
 if(!dead||dead>.3){for(const o of L.sk)gtAdd(q>1?'f2':'f1',r,o[0],o[1],o[2],o[3],o[4],o[5],o[6]);for(const o of L.mt)gtAdd(q>1?'m2':'m1',r,o[0],o[1],o[2],o[3],o[4],o[5],o[6]);if(q>1)for(const o of L.cu)gtAdd('k2',r,o[0],o[1],o[2],o[3],o[4],o[5],o[6])}
 if(q>1&&!a.bot){const P=cov?(a.hs==='long'&&F_(a)?'bajo':null):hat.length&&!hat.some(x=>LIBR.has(x))&&L.P?({trenza:'trenza',trenzas2:'trenzas2',calva:'calva',largo:'largo',largoF:'largo',melena:'melena',panuelo:'panuelo'}[L.P]||'bajo'):hat.includes('cofia')&&['rizos','afro','rodete','cresta','desord','rastas','colitas'].includes(L.P)?'raya':L.P;if(P)gtAdd(gtPel(P),r);if(L.bar===1&&!hat.includes('capucha')){gtAdd(gtPel('barba'),r,L.bl);gtAdd(gtPel('bigote'),r)}else if(L.bar===2)gtAdd(gtPel('bigote'),r);for(const k of L.ac)gtAdd(gtPel(k),r)}
 for(const x of hat)pPut('H'+x,h,hs)}
const LIBR=new Set(['halo','vincha','laurel','tiara','gafas','visor','plumas','corona','cofia']); // los que dejan ver el peinado
const ag_=a=>a.age<14,F_=a=>a.sex==='f';
{const pb0=peopleBegin,pe0=peopleEnd;peopleBegin=function(){if(gtRt.cola.length)gtColaRet();pb0();gtN=0;for(const q of gtL)q.gn=0;const b=Q.lod<50?[30,5,78]:Q.lod<100?[46,9,108]:Q.lod<200?[62,20,170]:[84,34,240];GT_.cap=b[1];GT_.th2=b[2];
  // si hay demasiados de cerca, el detalle se guarda para los más próximos
  GT_.th=clamp((GT_.th||b[0])*(GT_.n0>b[1]?.94:GT_.n0<b[1]*.8?1.03:1),14,b[0]);GT_.n0=0};
 peopleEnd=function(){pe0();gtFin()}}
function gtFin(){if(gtN)gtT.needsUpdate=true;for(const q of gtL){const n=q.gn,g=q.geometry;q.visible=n>0;if(!n)continue;g.instanceCount=n;for(const k of['aI','aJ']){const A=g.attributes[k];A.clearUpdateRanges();A.addUpdateRange(0,n*4);A.needsUpdate=true}}}
// ---------- sombreros redondeados ----------
class GSom{constructor(){this.M=new GMod();this.c=[];this.f=[]}
 col(c,o={}){const n=this.M.p.length/3,L=typeof c==='function'?null:lin(c);for(let i=this.c.length/3;i<n;i++){const q=L||c(this.M.p[i*3],this.M.p[i*3+1],this.M.p[i*3+2],i);this.c.push(q[0],q[1],q[2]);this.f.push(o.em||0,o.gl||0)}return this}
 // perfil girado: [radio, altura]; g deforma cada punto
 lat(L,nu,c,o={}){const n=L.length-1;this.M.grid(nu,n,(u,v)=>{const q=L[Math.round(v*n)],a=u*6.2832,g=o.g?o.g(a,Math.round(v*n)):[0,0];return[Math.sin(a)*(q[0]+g[0])*(o.sx||1)+(o.x||0),q[1]+g[1],Math.cos(a)*(q[0]+g[0])*(o.sz||1)-.03+(o.z||0)]},[0,0,0,0],{flip:o.flip});return this.col(c,o)}
 // aro inclinado
 aro(R1,r,y,c,o={}){const nx=o.nx||0,nz=o.nz||0;this.M.grid(o.nu||20,6,(u,v)=>{const a=u*6.2832,b=-v*6.2832,q=R1+r*Math.cos(b),x=Math.sin(a)*q*(o.sx||1),z=Math.cos(a)*q*(o.sz||1);return[x,y+r*(o.h||1)*Math.sin(b)+x*nx+z*nz,z-.03]},[0,0,0,0]);return this.col(c,o)}
 bol(x,y,z,a,b,c0,c,o={}){this.M.ball(x,y,z,a,b,c0,o.nu||10,o.nv||7,[0,0,0,0]);return this.col(c,o)}
 plu(P,r,c,o={}){const n=P.length-1;this.M.lock(P.map((p,i)=>[p[0],p[1]+HCY,p[2],r*(o.r?o.r[i]:[.35,1,1,.7,.02][Math.round(i/n*4)])]),o.nu||6,o.nv||8,[0,0,0,0],{fl:o.fl||.18});const m=this.M.p;for(let i=this.c.length/3;i<m.length/3;i++)m[i*3+1]-=HCY;return this.col(c,o)}
 geo(){const g=this.M.geo(1),o=new THREE.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setIndex(g.index);o.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));o.setAttribute('aFx',new THREE.Float32BufferAttribute(this.f,2));return o}}
{const ri=(a,b,f)=>(x,y,z)=>{const k=f(x,y,z);return gtMez(lin(a),lin(b),k)},aj=(x,z)=>Math.atan2(x,z),S1=Math.sin;
 const GO={
 paja:K=>{const w=ri('#e2bf66','#b8893a',(x,y,z)=>.5+.5*S1(Math.hypot(x,z)*26+y*26)*(.6+.4*S1(aj(x,z)*20)));K.lat([[.9,.36],[1.3,.31],[1.62,.22],[1.67,.25],[1.62,.29],[1.3,.39],[1.03,.47],[1.0,.7],[.95,.96],[.82,1.1],[.5,1.16],[.02,1.15]],26,w,{g:(a,i)=>i<6?[0,.07*Math.cos(a*2)]:[0,0]});K.lat([[1.045,.46],[1.05,.5],[1.04,.68],[1.0,.71]],22,'#a8432e')},
 copa:K=>{K.lat([[.92,.42],[1.3,.4],[1.42,.47],[1.4,.5],[1.02,.5],[.985,.6],[.95,1.1],[1.0,1.72],[1.0,1.78],[.93,1.8],[.02,1.78]],24,'#1b1a1f',{gl:.14,g:(a,i)=>i<5?[0,.07*Math.cos(a*2+3.14)]:[0,0]});K.lat([[1.03,.5],[1.035,.55],[1.01,.76],[.98,.78]],22,'#7a2a2e')},
 boina:K=>{K.lat([[1.0,.36],[1.03,.4],[1.02,.54],[1.0,.56]],20,'#2a2a34');K.lat([[1.0,.5],[1.25,.62],[1.32,.76],[1.18,.92],[.7,1.03],[.02,1.05]],22,'#8a2a3a',{x:.14,z:-.06,g:(a,i)=>[.03*S1(a*5),0]});K.bol(.14,1.09,-.09,.05,.09,.05,'#8a2a3a',{nu:6,nv:4})},
 noble:K=>{K.lat([[1.0,.36],[1.34,.36],[1.42,.42],[1.34,.48],[1.02,.5]],24,'#33194a',{g:a=>[0,.08*Math.cos(a+.8)]});K.lat([[1.02,.44],[1.05,.48],[1.04,.62],[1.02,.64]],22,'#d8a83a',{gl:.4});K.lat([[1.02,.6],[1.14,.76],[1.08,.98],[.7,1.12],[.02,1.13]],22,'#4e2a68',{g:(a,i)=>[.04*S1(a*7),0]});K.plu([[.98,.55,.25],[1.25,.95,-.1],[1.32,1.4,-.7],[1.1,1.6,-1.3],[.8,1.45,-1.7]],.2,'#f4ecd8')},
 corona:K=>{K.lat([[.93,.36],[1.0,.34],[1.04,.4],[1.02,.62],[1.05,.8],[1.0,.8],[.95,.55],[.94,.4]],32,'#e8b935',{gl:.55,g:(a,i)=>i===4||i===5?[.03,.34*Math.pow(Math.abs(Math.cos(a*4)),2.2)]:[0,0]});K.lat([[.94,.55],[.92,.78],[.72,.98],[.3,1.06],[.02,1.06]],20,'#8a1f2a',{g:(a,i)=>[.03*S1(a*8),0]});K.aro(1.03,.045,.42,'#f6d469',{gl:.6});for(let i=0;i<8;i++){const a=i*.7854;K.bol(S1(a)*1.08,1.2,Math.cos(a)*1.08-.03,.065,.065,.065,'#f6d469',{gl:.6,nu:7,nv:5});K.bol(S1(a+.39)*1.045,.57,Math.cos(a+.39)*1.045-.03,.06,.075,.05,i%2?'#e0304a':'#3a8ae0',{em:.5,gl:.6,nu:7,nv:5})}},
 tiara:K=>{K.lat([[.98,.4],[1.02,.4],[1.03,.5],[1.0,.52]],28,'#eac04a',{gl:.55,g:(a,i)=>i>1?[0,.3*Math.exp(-((Math.atan2(S1(a),Math.cos(a))/.42)**2))]:[0,0]});K.bol(0,.62,1.0,.07,.1,.05,'#e0304a',{em:.5,gl:.6});for(const s of[-1,1])K.bol(s*.32,.53,.96,.05,.06,.04,'#ffffff',{gl:.6,nu:7,nv:5})},
 casco:K=>{const m='#a4abb1';K.lat([[1.04,.06],[1.09,.05],[1.1,.2],[1.09,.42],[1.0,.72],[.8,.97],[.45,1.12],[.02,1.16]],26,m,{gl:.42});K.aro(1.09,.055,.1,'#c89a3e',{gl:.5,nu:26});K.plu([[0,.3,1.03],[0,.05,1.12],[0,-.22,1.13],[0,-.38,1.08]],.1,m,{gl:.42,r:[1,1,.9,.5],nu:6,nv:4,fl:.5});for(const s of[-1,1])K.plu([[s*1.06,.15,.2],[s*1.04,-.2,.34],[s*.94,-.52,.46],[s*.86,-.7,.5]],.24,m,{gl:.42,r:[1,1.1,.8,.1],fl:.16,nv:5});K.M.grid(8,14,(u,v)=>{const a=u*6.2832,t=lerp(-.55,2.35,v),e=Math.sqrt(Math.max(0,Math.sin(v*3.1416))),x=S1(a)*.085,h=1.13+(.08+Math.max(0,Math.cos(a))*.34)*e;return[x,Math.cos(t)*h*1.02+.02,-Math.sin(t)*h*.97-.02]},[0,0,0,0]);K.col('#c0392b')},
 gorra:K=>{const n='#22304a';K.lat([[.99,.3],[1.02,.34],[1.02,.6],[1.0,.62]],24,'#161f30');K.lat([[1.01,.58],[1.22,.8],[1.26,.9],[1.12,.98],[.6,1.03],[.02,1.03]],24,n,{g:(a,i)=>[0,.09*Math.cos(a)]});K.M.grid(16,3,(u,v)=>{const a=lerp(-1.15,1.15,u),r=1.0+v*.42*Math.cos(a*.9);return[S1(a)*r,.36-v*.14-.05*v*v,Math.cos(a)*r-.03]},[0,0,0,0],{open:1});K.col('#0e131c',{gl:.35});K.aro(1.03,.03,.4,'#d8b04a',{gl:.5});K.bol(0,.72,1.17,.13,.15,.05,'#ffd76a',{gl:.55})},
 obra:K=>{const c='#f4b92c';K.lat([[1.0,.26],[1.2,.22],[1.24,.26],[1.08,.34],[1.06,.5],[.98,.78],[.75,1.02],[.4,1.14],[.02,1.17]],26,c,{gl:.28,g:(a,i)=>i<3?[.14*Math.max(0,Math.cos(a)),-.03*Math.cos(a)]:[0,0]});for(const x of[-.26,0,.26])K.plu([[x,.44,1.04],[x,.92,.72],[x*.9,1.2,-.03],[x,.92,-.78],[x,.44,-1.08]],.075,'#e2a31c',{r:[.6,1,1,1,.6],fl:.8,gl:.28})},
 mitra:K=>{const w=ri('#f6eedb','#d8a83a',(x,y,z)=>y<.52||Math.abs(x)<.09&&z>0||Math.abs(y-.98)<.06&&z>0?1:0);K.lat([[.98,.28],[1.03,.3],[1.05,.45],[1.05,.55],[1.06,.8],[1.02,1.0],[.86,1.2],[.5,1.3],[.02,1.2]],28,w,{g:(a,i)=>[0,[0,0,0,0,.1,.2,.42,.55,.25][i]*Math.abs(Math.cos(a))],sx:.98});for(const s of[-1,1])K.plu([[s*.3,.4,-1.05],[s*.34,-.3,-1.12],[s*.36,-1.1,-1.1],[s*.38,-1.5,-1.04]],.15,'#efe6d0',{r:[1,1,1,1],fl:.2})},
 chef:K=>{K.lat([[.99,.3],[1.03,.34],[1.02,.74],[1.0,.78]],22,'#e9e9e4');K.lat([[1.0,.72],[1.26,.98],[1.34,1.24],[1.18,1.5],[.7,1.62],[.02,1.6]],30,'#eeeee9',{g:(a,i)=>[(i>0&&i<5?.06:0)*S1(a*10),0]})},
 cofia:K=>{K.M.grid(18,4,(u,v)=>{const a=lerp(-1.05,1.05,u),h=[.0,.0,.3,.34,.1][Math.round(v*4)]*(.55+.45*Math.cos(a*1.3)),r=[1.0,1.1,1.16,1.1,.98][Math.round(v*4)];return[S1(a)*r*.98,.66+h,Math.cos(a)*r*.86-.05]},[0,0,0,0],{open:1});K.col('#e8ecec');K.bol(0,.82,.93,.12,.036,.03,'#d8402f');K.bol(0,.82,.93,.036,.12,.03,'#d8402f')},
 turbante:K=>{const f=(a,b)=>ri(a,b,(x,y,z)=>.5+.5*S1(aj(x,z)*3+y*16));K.lat([[1.0,.3],[1.06,.5],[.96,.9],[.6,1.14],[.02,1.18]],22,'#d8c9a6');[[1.03,.2,.38,.1,-.12],[1.06,.21,.56,-.16,.02],[1.02,.2,.74,.18,.06],[.92,.19,.9,-.12,-.05]].forEach((q,i)=>K.aro(q[0],q[1],q[2],f(i%2?'#f3e9d3':'#e4d6b4',i%2?'#ddceab':'#cdbd97'),{nx:q[3],nz:q[4],nu:24}));K.bol(0,.66,1.2,.1,.12,.06,'#d9483a',{gl:.5,em:.3});K.plu([[.2,.3,-1.0],[.3,-.3,-1.15],[.26,-.95,-1.1],[.2,-1.45,-1.0]],.34,'#e4d6b4',{r:[.6,1,1,.8],fl:.2})},
 capucha:K=>{K.M.grid(20,10,(u,v)=>{const a=lerp(.62,5.66,u),p=lerp(-.95,1.45,v),fr=Math.max(0,Math.cos(a)),r=1.13+.05*Math.cos(p),k=1+.1*Math.max(0,-Math.cos(a))*sst(.2,1.1,p);return[S1(a)*Math.cos(p)*r*(p<-.6?1.06:1),Math.sin(p)*1.17*k+.02,Math.cos(a)*Math.cos(p)*r*k-.05]},[0,0,0,0],{open:1});K.col(ri('#94704e','#6b4d33',(x,y,z)=>.5+.5*S1(x*7+z*5+y*9)));K.M.grid(30,6,(u,v)=>{const a=u*6.2832,b=v*6.2832,R1=.98+.04*S1(a*9),r=.17+.03*S1(a*13+b*2);return[Math.cos(a)*(R1+Math.cos(b)*r)*.96,S1(a)*(R1+Math.cos(b)*r)*1.06+.02,.45+.16*Math.abs(S1(a))*(S1(a)<0?-.6:.1)+S1(b)*r]},[0,0,0,0]);K.col(ri('#f1eadb','#cbbfa6',(x,y,z)=>.5+.5*S1(x*21+y*17)))},
 vincha:K=>{K.aro(.99,.055,.42,ri('#c8452e','#f0d9a0',(x,y,z)=>S1(aj(x,z)*18)>.2?1:0),{h:1.7,nu:26});for(const[x,c]of[[-.28,'#2f6fb0'],[-.46,'#e8e0cc']])K.plu([[x,.4,-.86],[x-.05,.9,-1.0],[x-.09,1.35,-1.1],[x-.12,1.75,-1.2]],.13,(px,y)=>y>1.45?[.02,.02,.025]:lin(c),{r:[.4,1,1,.03]})},
 plumas:K=>{K.aro(1.0,.07,.45,ri('#8b3a24','#f2c23a',(x,y,z)=>S1(aj(x,z)*14)>.1?1:0),{h:2,nu:28});for(let i=0;i<13;i++){const a=-1.35+i*.225,c=['#e2532e','#f2c23a','#3f8a4a','#2f6fb0','#f0e6d2'][i%5],L=1.5-Math.abs(a)*.42,x=S1(a)*.95,z=-Math.cos(a)*.3-.35;K.plu([[x*.92,.5,z],[x*1.05,.5+L*.35,z-.08],[x*1.22,.5+L*.72,z-.2],[x*1.36,.5+L,z-.36]],.17,(px,y)=>y>.5+L*.8?lin('#2a1a14'):lin(c),{r:[.4,1,1,.05],nv:6})}for(const s of[-1,1])K.bol(s*1.0,.25,.1,.12,.12,.06,'#e8e0cc',{nu:8,nv:5})},
 laurel:K=>{for(let i=0;i<22;i++){const a=.42+i*.26,s=i%2;K.plu([[S1(a)*1.0,.42,Math.cos(a)*1.0-.03],[S1(a+.12)*1.08,.5+(s?.1:-.05),Math.cos(a+.12)*1.08-.03],[S1(a+.27)*1.05,.55+(s?.16:-.08),Math.cos(a+.27)*1.05-.03]],.09,s?'#d9b13a':'#b98f22',{r:[.3,1,.05],gl:.4,nv:4,nu:5})}},
 visor:K=>{K.M.grid(20,5,(u,v)=>{const a=lerp(-1.25,1.25,u),y=lerp(-.17,.2,v),r=1.06+.05*Math.cos(v*3.14+1.57)*0+.05*S1(v*3.14);return[S1(a)*r*.96,y,Math.cos(a)*r-.0]},[0,0,0,0],{open:1});K.col('#58dcf4',{em:1.62,gl:.5});K.aro(1.0,.05,.26,'#e9eef0',{h:1.6})},
 gafas:K=>{K.aro(1.0,.05,.42,'#5a3b22',{h:2});for(const s of[-1,1]){K.M.grid(14,4,(u,v)=>{const a=u*6.2832,q=[[.24,-.06],[.25,.08],[.2,.12],[.19,.05],[.02,.06]][Math.round(v*4)];return[s*.3+Math.cos(a)*q[0],.46+S1(a)*q[0]*.92,.95+q[1]-.1*Math.abs(Math.cos(a)*q[0]+.3)]},[0,0,0,0]);K.col((x,y,z,i)=>lin(Math.hypot(x-s*.3,(y-.46))<.15?'#8fe0ff':'#b07f3e'),{gl:.6})}},
 halo:K=>{K.aro(.86,.045,1.58,'#ffe08a',{em:2.6,nu:30})}};
 for(const k in GO)if(pI['H'+k]){const K=new GSom();GO[k](K);const o=pI['H'+k].geometry;pI['H'+k].geometry=K.geo();HT[k]=pI['H'+k].geometry;o.dispose()}}
// ---------- retrato: la misma persona, en 3D, para las tarjetas ----------
const gtRt={rt:null,cam:null,mem:new Map(),cola:[],cv:null};
function gtRetrato(cv,a){const n=198,G=gtRt;if(!G.rt){G.rt=new THREE.WebGLRenderTarget(n,n,{samples:4,colorSpace:THREE.SRGBColorSpace});G.cam=new THREE.PerspectiveCamera(12.6,1,.5,60);G.cam.layers.set(5);G.px=new Uint8Array(n*n*4);G.cv=document.createElement('canvas');G.cv.width=G.cv.height=n;for(const l of[sunL,hemi,...PL])l.layers.enable(5)}
 for(const k in pI){pN[k]=0;pI[k].layers.enable(5)}for(const q of gtL){q.gn=0;q.layers.enable(5)}
 const q={...a,x:0,y:0,yo:4000,in:0,st:'idle',job:null,hd0:.32,held:0,fly:0,carry:null,bub:null,run:1,tool:null,look:null,dk:0,tc:null,ac:0,mir:0,jail:0,fh:0,temp:Math.max(.5,a.temp==null?1:a.temp)},kid=a.age<14;Object.defineProperty(q,'_r',{value:{p:new Float32Array(18),hd:.32,wp:0,x:0,y:0,h:0,sc:1,lt:1e12,pb:1e12,pp:-9},writable:true,configurable:true,enumerable:false});
 const s0={n:gtN,n0:GT_.n0,fg:GT_.fg,k:MIRA.k,sc:sunL.color.clone(),si:sunL.intensity,sp:sunL.position.clone(),st:sunL.target.position.clone(),hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity,ni:U.uNight.value,cl:U.uCloud.value,wt:U.uWet.value,f:scene.fog.near,ff:scene.fog.far,sd:U.uSunD.value.clone(),uc:U.uSunC.value.clone(),au:renderer.shadowMap.autoUpdate,tm:renderer.toneMapping,cs:new THREE.Color(),ca:renderer.getClearAlpha(),cp:camera.position.clone()};renderer.getClearColor(s0.cs);
 const ox=X3(0),oz=Z3(0),C=G.cam;gtN=0;GT_.n0=0;GT_.fg=0;MIRA.k=0;C.position.set(ox,4004,oz+12);C.lookAt(ox,4003,oz);C.updateMatrixWorld();camera.position.copy(C.position);_pf.setFromProjectionMatrix(_mv.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse));
 try{drawPerson(q,5,0);const r=q._r,h=r.sc*(kid?1.12:1),sun=_v1.set(-.45,.62,.64).normalize();
  C.position.set(r.hx+.0,r.hy+.55*h,r.hz+12.6*h);C.lookAt(r.hx,r.hy-.2*h,r.hz);C.updateMatrixWorld();sunL.color.set('#fff1dd');sunL.intensity=2.5;sunL.target.position.set(r.hx,r.hy,r.hz);sunL.position.copy(sunL.target.position).addScaledVector(sun,90);hemi.color.set('#cfe2f4');hemi.groundColor.set('#8a7458');hemi.intensity=1.5;U.uNight.value=0;U.uCloud.value=-1;U.uWet.value=0;U.uSunD.value.copy(sun);U.uSunC.value.set(2.4,2.2,1.9);scene.fog.near=5e3;scene.fog.far=1e4;
  gtFin();for(const k in pI)done(pI[k],pN[k]);renderer.shadowMap.autoUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(G.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,C);renderer.readRenderTargetPixels(G.rt,0,0,n,n,G.px);
  const g=G.cv.getContext('2d'),I=g.createImageData(n,n),D=I.data,S=G.px;for(let y=0;y<n;y++){const o=(n-1-y)*n*4,p=y*n*4;for(let x=0;x<n*4;x++)D[o+x]=S[p+x]}g.putImageData(I,0,0)}
 finally{renderer.setRenderTarget(null);renderer.setClearColor(s0.cs,s0.ca);renderer.shadowMap.autoUpdate=s0.au;renderer.toneMapping=s0.tm;sunL.color.copy(s0.sc);sunL.intensity=s0.si;sunL.position.copy(s0.sp);sunL.target.position.copy(s0.st);hemi.color.copy(s0.hc);hemi.groundColor.copy(s0.hg);hemi.intensity=s0.hi;U.uNight.value=s0.ni;U.uCloud.value=s0.cl;U.uWet.value=s0.wt;U.uSunD.value.copy(s0.sd);U.uSunC.value.copy(s0.uc);scene.fog.near=s0.f;scene.fog.far=s0.ff;camera.position.copy(s0.cp);gtN=0;GT_.n0=s0.n0;GT_.fg=s0.fg;MIRA.k=s0.k;for(const k in pI)pN[k]=0;for(const m of gtL)m.gn=0}
 if(cv.width!==n)cv.width=cv.height=n;const g=cv.getContext('2d'),b={desierto:['#f0d7a2','#c98f58'],selva:['#8cc476','#2c5c38'],tundra:['#dcebf3','#86a5ba'],costa:['#a5dbe6','#d8c290'],bosque:['#a5c47c','#3b5a34'],pradera:['#c1dd92','#5f9146'],colinas:['#cdd193','#727a48']}[Z.biome]||['#9ab6c8','#46586a'],gr=g.createRadialGradient(n*.5,n*.36,8,n*.5,n*.5,n*.78);gr.addColorStop(0,b[0]);gr.addColorStop(1,b[1]);g.fillStyle=gr;g.fillRect(0,0,n,n);g.drawImage(G.cv,0,0)}
{const po0=portrait;portrait=function(cv,a){if(!Q||!Q.post||!Z||view!=='scene')return po0(cv,a);
  // el vecino de barrio que se tocó es el mismo que camina por la calle
  if(a.id===-1&&selC&&selC.a===a){const k=selC.i*64+selC.k;let e=gtVe.get(k);if(!e){e=gtVecino(cw(),selC.i,selC.k);e.vz=GT_.fr||0;gtVe.set(k,e)}a=e}
  const G=gtRt,k=`${a.name}|${a.fam}|${a.negro?1:0}|${a.ce}|${a.cl}|${a.age/5|0}|${faceOf({...a,bub:null,job:null},1)}|${a.sick>0}|${a.role}|${a.of}|${isLead(a)}|${a.hat}|${Z.e}|${Z.season}`,m=G.mem.get(a.id),put=c=>{if(cv.width!==c.width)cv.width=cv.height=c.width;cv.getContext('2d').drawImage(c,0,0)};
  if(m&&m.k===k){put(m.c);return}
  if(cv.dataset.pt){po0(cv,a);if(!G.cola.some(q=>q[0]===cv))G.cola.push([cv,a,k]);return}
  try{gtRetrato(cv,a);gtGuarda(cv,a,k)}catch(e){console.warn(e);po0(cv,a)}}}
function gtGuarda(cv,a,k){const M=gtRt.mem,c=document.createElement('canvas');c.width=c.height=cv.width;c.getContext('2d').drawImage(cv,0,0);M.delete(a.id);M.set(a.id,{k,c});if(M.size>70)M.delete(M.keys().next().value)}
// los de las listas se dibujan de a poco, para no trabar
function gtColaRet(){const C=gtRt.cola;for(let i=0;i<2&&C.length;i++){const[cv,a,k]=C.shift();if(!cv.isConnected){i--;continue}try{gtRetrato(cv,a);gtGuarda(cv,a,k)}catch(e){console.warn(e);C.length=0}}}
// ---------- la multitud de los barrios ----------
// Los que quedan cerca de la cámara pasan a dibujarse como cualquier persona, y siguen siendo los mismos vecinos de siempre.
U.uGR={value:0};
const gtVe=new Map(),gtBar=(ax,ay,hx,hz,s,o)=>{if(s<2*hx){o[0]=ax-hx+s;o[1]=ay-hz;o[2]=1;o[3]=0}else if(s<2*(hx+hz)){o[0]=ax+hx;o[1]=ay-hz+s-2*hx;o[2]=0;o[3]=1}else if(s<4*hx+2*hz){o[0]=ax+hx-(s-2*(hx+hz));o[1]=ay+hz;o[2]=-1;o[3]=0}else{o[0]=ax-hx;o[1]=ay+hz-(s-4*hx-2*hz);o[2]=0;o[3]=-1}},gtO=[0,0,0,0];
// el mismo vecino que muestra la tarjeta al tocarlo
function gtVecino(w,i,k){const v=vecino(w,i,k),h2=hsh(i,k*11+513),z=.001+h2*.998,r1=z*7.13%1,r3=z*29.3%1,C=cloE(v.e)[hsh(i,k*11+515)*cloE(v.e).length|0],cl='#'+_c.fromArray(C).getHexString(THREE.SRGBColorSpace),f=v.sex==='f';
 return{id:2e6+(i*97+k*13)%9e5,vc:v.c,name:v.name,fam:v.fam,age:v.age,sex:v.sex,sk:r3<.25?'#dba070':r3<.5?'#9e6138':r3<.75?'#5c3620':'#e6b38a',hr:r1<.6?'#1b1210':r1<.8?'#6b4423':'#a7642d',hs:f?['long','bun','pony'][r1*3|0]:['short','curly'][r1*2|0],beard:!f&&r1<.4,bald:r1>.85,cl,pa:v.e>=4&&!f?['#3a3a44','#4a3a2a','#2d2d33','#4a5a7a'][r3*4|0]:sh(cl,-18),ce:v.e,ht:r1<.3?1:0,wd:r3>.78?1:0,cls:hsh(i,k+71)<.3?0:hsh(i,k+71)>.88?2:1,of:null,role:null,mood:.1,sick:0,temp:1,foes:[],amig:[],par:[],bio:[],tr:{brave:.5,k:.3,tmp:.3},st:'idle',job:null,bub:null,emo:null,in:0,hat:v.e<6&&hsh(i,k+77)<.12?'paja':v.e>=6&&v.e<8&&hsh(i,k+77)<.1?'boina':null,partner:null,vz:0}}
function gtBarrio(rd){const R=GT_.gr=GT_.gr||60,on=gentM.visible&&cam.dist<260&&GC.n;U.uGR.value=on?R:0;if(!on)return;const A=gentM.geometry.attributes,a=A.aA.array,b=A.aB.array,cx=camera.position.x,cz=camera.position.z,w=Z.w,out=U.uOut.value,bs=Q.lod<50?[40,8]:Q.lod<100?[66,12]:Q.lod<200?[95,24]:[130,40],t=U.uT.value;let n=0;GT_.fr=(GT_.fr||0)+1;
 for(let j=0;j<GC.n;j++){const o=j*4,hx=a[o+2],hz=a[o+3];if(b[o+3]>out-.02||Math.abs(a[o]-cx)>hx+R||Math.abs(a[o+1]-cz)>hz+R)continue;const L=4*(hx+hz),v=b[o+1],s=(((b[o]*L+GC.ct*v)%L)+L)%L,q=gtO;gtBar(a[o],a[o+1],hx,hz,s,q);if(v<0){q[2]=-q[2];q[3]=-q[3]}const qu=Math.abs(v)<.02;if(qu){const g=b[o+2]*50;q[2]=Math.cos(g);q[3]=Math.sin(g)}const r1=b[o+2]*7.13%1,x=q[0]-q[3]*(r1-.5)*2.4,y=q[1]+q[2]*(r1-.5)*2.4;if((x-cx)**2+(y-cz)**2>R*R)continue;n++;
  const h=gH(x,y);if(h<.2)continue;const key=GC.ids[j]*64+GC.ks[j];let e=gtVe.get(key);if(!e){e=gtVecino(w,GC.ids[j],GC.ks[j]);if(!e.vc)continue;gtVe.set(key,e)}e.vz=GT_.fr;e.x=x-Z.ox;e.y=y-Z.oy;e.yo=h;e.hd0=Math.atan2(q[2],q[3]);e.st=qu?'idle':'walk';if(qu){e.job='chat';const u=(t*.32+e.id*.37)%3;e.bub=u<1?(e.bub||{t:'',l:1}):null}drawPerson(e,rd,0)}
 GT_.gr=clamp(R*(n>bs[1]?.95:n<bs[1]*.7?1.02:1),10,bs[0]);if(gtVe.size>90)for(const[k,e]of gtVe)if(e.vz<GT_.fr-120)gtVe.delete(k)}
// los demás: cuerpo simple pero redondeado, con falda, pelo, sombrero y edad propios
{const M=new GMod(),P=(k)=>[0,0,0,k],pr=(L,nu,k,x=0,z=0,zs=1)=>M.grid(nu,L.length-1,(u,v)=>{const q=L[Math.round(v*(L.length-1))],a=u*6.2832+.5;return[x+(q[3]||0)+Math.sin(a)*q[1],q[0],z+Math.cos(a)*q[2]*zs]},P(k));
 pr([[1.75,.42,.3],[3.15,.55,.33],[3.72,.13,.13]],5,0);pr([[1.0,.72,.62],[2.4,.41,.3]],6,8);for(const s of[-1,1]){pr([[.14,.13,.14],[2.05,.27,.28]],4,s<0?1:2,s*.25);pr([[.0,.17,.36],[.26,.02,.06]],4,s<0?7:7.2,s*.25,.1);pr([[2.02,.11,.11,s*.03],[3.52,.2,.2]],3,s<0?3:4,s*.68);pr([[1.72,.02,.02,s*.03],[1.95,.13,.13,s*.03],[2.06,.02,.02,s*.03]],3,s<0?11:11.2,s*.68)}
 M.grid(6,3,(u,v)=>{const a=u*6.2832,p=(v-.5)*3.1416,c=Math.cos(p);return[Math.sin(a)*c*.62,4.28+Math.sin(p)*.7,Math.cos(a)*c*.62]},P(5));M.grid(6,2,(u,v)=>{const a=u*6.2832+.52,p=lerp(.3-.5*(1-Math.cos(a)),1.5708,v),c=Math.cos(p);return[Math.sin(a)*c*.68,4.34+Math.sin(p)*.72,Math.cos(a)*c*.67-.07]},P(6));
 M.grid(5,1,(u,v)=>{const a=lerp(1.5,4.78,u);return[Math.sin(a)*(.67-v*.05),4.4-v*1.5,Math.cos(a)*.66-.05]},P(9),{open:1,flip:1});M.ball(0,5.02,-.3,.26,.24,.26,4,2,P(12));M.grid(6,2,(u,v)=>{const a=u*6.2832,q=[[4.62,1.12],[4.72,.6],[5.16,.42]][Math.round(v*2)];return[Math.sin(a)*q[1],q[0],Math.cos(a)*q[1]]},P(10));for(const s of[-1,1]){const B=M.p.length/3;for(const[x,y]of[[-.06,-.09],[.06,-.09],[.06,.09],[-.06,.09]]){M.p.push(s*.22+x,4.27+y,.6);M.b.push(0,0,0,7.4);M.m.push(0,0,0,0);M.c.push(0,0)}M.i.push(B,B+1,B+2,B,B+2,B+3)}
 {const d=(a,b)=>Math.hypot(M.p[a*3]-M.p[b*3],M.p[a*3+1]-M.p[b*3+1],M.p[a*3+2]-M.p[b*3+2])<.06,I=[];for(let i=0;i<M.i.length;i+=3){const[a,b,c]=[M.i[i],M.i[i+1],M.i[i+2]];if(!d(a,b)&&!d(b,c)&&!d(a,c))I.push(a,b,c)}M.i=I} // sin triángulos vacíos
 const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(M.p,3));t.setIndex(M.i);t.computeVertexNormals();const g=gentM.geometry,ap=new Float32Array(M.p.length/3);for(let i=0;i<ap.length;i++)ap[i]=M.b[i*4+3];g.setAttribute('position',t.attributes.position);g.setAttribute('normal',t.attributes.normal);g.setAttribute('aP',new THREE.BufferAttribute(ap,1));g.setIndex(M.i);
 gentM.material=cMat(`
 float r1=fract(aB.z*7.13),r2=fract(aB.z*13.7),r3=fract(aB.z*29.3),r4=fract(aB.z*53.1),r5=fract(aB.z*97.7),mv_=step(.02,abs(aB.y));float yo=0.;v=smoothstep(0.,.03,uOut-aB.w)*step(aB.w,uOut);
 float fem=step(1.5,aC.x),kid=step(1.5,aC.y),old=step(1.5,aC.z);vec3 cl=aC-2.*vec3(fem,kid,old);float wk=uCT*abs(aB.y)*.62+aB.z*40.,sw=sin(wk)*.62*mv_,hh=0.;
 float fal=uEra<3.5?1.:uEra<6.5?fem:fem*step(r4,.3),lar=uEra<1.5?.75:uEra<3.5?mix(.78,1.35,fem*step(.3,r5)):uEra<6.5?1.5:.72;
 if(aP>6.5&&aP<7.3&&q.y<1.){float a=aP<7.1?sw:-sw;q.z+=2.*sin(a);q.y+=max(0.,cos(wk+(aP<7.1?0.:3.14)))*.42*mv_;}if(aP>.5&&aP<2.5){float a=aP<1.5?sw:-sw,y=q.y-2.;q.z+=-y*sin(a);q.y=2.+y*cos(a);}
 if(aP>2.5&&aP<4.5||aP>10.9&&aP<11.3){float lf=aP<3.5||aP>10.9&&aP<11.1?1.:0.,a=(lf>.5?-sw:sw)+(1.-mv_)*(lf>.5?.2:.5+.45*sin(uT*2.3+aB.z*20.));float y=q.y-3.5;q.z+=-y*sin(a);q.y=3.5+y*cos(a);}
 if(aP>7.9&&aP<8.1){if(fal<.5)hh=1.;else if(q.y<1.5){q.y=2.4-1.4*lar;q.xz*=.72+.3*lar;q.z+=sin(wk)*.12*mv_;}}
 if(aP>8.9&&aP<9.1&&(fem<.5||r1>.62))hh=1.;if(aP>11.9&&(fem<.5||r1<.62))hh=1.;float som=uEra<5.5?step(.86,r5):uEra<6.5?step(.8,r5):0.;if(aP>9.9&&aP<10.1&&som<.5)hh=1.;if(aP>5.5&&aP<6.5&&fem<.5&&r1>.86)hh=1.;
 float gor=(1.-fem*.4)*(.9+.32*r2);if(aP<.5||aP>7.9&&aP<8.1)q.xz*=gor;if(aP>4.5&&aP<6.5||aP>7.3&&aP<7.5||aP>8.9&&aP<10.1||aP>11.5){float gy=.18*sin(uT*.6+aB.z*60.)*(1.-mv_*.6);q.xz=vec2(q.x*cos(gy)+q.z*sin(gy),q.z*cos(gy)-q.x*sin(gy));q.y+=(q.y-3.75)*kid*.24;q.xz*=1.+kid*.28;}
 q.y+=abs(cos(wk))*.1*mv_;q.x+=cos(wk)*.05*mv_*step(1.,q.y);q.z+=old*max(0.,q.y-2.4)*.14;float k=(.66+.13*r1)*uBig;k*=mix(1.,.56+.2*r2,kid);q*=k*(1.-hh);
 if(mv_<.5){float a=aB.z*50.;d=vec2(cos(a),sin(a));}
 p+=vec2(-d.y,d.x)*(r1-.5)*2.4;v*=step(uGR,length(aA.xy+p-cameraPosition.xz));
 vec3 sk=r3<.25?vec3(.70,.35,.16):r3<.5?vec3(.34,.12,.04):r3<.75?vec3(.107,.037,.014):vec3(.79,.45,.25),hr=r1<.6?vec3(.011,.006,.005):r1<.8?vec3(.147,.058,.017):vec3(.386,.127,.026);hr=mix(hr,vec3(.42),old);vec3 pn=uEra<3.5?mix(sk,cl*.5,.2):uEra<6.5?mix(vec3(.05,.04,.035),vec3(.09,.06,.04),r4):r4<.5?vec3(.05,.09,.2):r4<.75?vec3(.03,.03,.035):vec3(.2,.17,.12);
 col=cl;if(aP>.5&&aP<2.5)col=fal>.5&&uEra<7.5&&lar<1.?sk:pn;else if(aP>2.5&&aP<4.5)col=uEra<3.5||uEra>6.5&&r5<.55?mix(sk,cl,smoothstep(2.3,3.2,position.y)):r4<.3&&uEra<6.5?vec3(.62,.58,.5):cl;else if(aP>4.5&&aP<5.5||aP>10.9&&aP<11.3)col=sk;else if(aP>5.5&&aP<6.5||aP>8.9&&aP<9.1||aP>11.9)col=hr;else if(aP>6.5&&aP<7.3)col=uEra<1.5?sk:uEra>6.5&&r5>.4?vec3(.6):vec3(.05,.03,.02);else if(aP>7.3&&aP<7.5)col=vec3(.02,.015,.012);else if(aP>7.9&&aP<8.1)col=mix(cl,uEra>6.5||r2<.5?cl:pn+.04,.8)*(.8+.2*step(1.6,position.y));else if(aP>9.9&&aP<10.1)col=uEra<5.5?vec3(.6,.42,.15):vec3(.04,.035,.04);
 col*=.86+.2*smoothstep(.0,2.4,position.y);if(uTr>.5){if(aP>7.3&&aP<7.5)col=vec3(.2);else if(aP>4.5&&aP<6.5){q*=1.;col=vec3(.62,.74,.8);}else col=mix(vec3(.82,.8,.76),cl,.16);if(aP>8.9)q*=0.;}
`);gentM.material.vertexShader='uniform float uGR;'+gentM.material.vertexShader}
{const cs0=crowdSync;crowdSync=function(w,rd){const n0=GC.n,t0=GC.t;cs0(w,rd);if(GC.t===0&&GC.n&&gentM.visible){const c=gentM.geometry.attributes.aC.array;for(let j=0;j<GC.n;j++){const i=GC.ids[j],k=GC.ks[j],g=w.vx&&(w.vx[vecId(i,k)]||0).g||0,s=i*31+g*7919,ag=hsh(s,k*13+1);if(hsh(s,k*13+3)<.5)c[j*3]+=2;if(ag<.18)c[j*3+1]+=2;else if(ag>=.86)c[j*3+2]+=2}gentM.geometry.attributes.aC.needsUpdate=true}void n0;void t0}}
{const pe1=peopleEnd;peopleEnd=function(){if(Z)gtBarrio(GT_.rd||0);pe1()};const pz1=peopleZone;peopleZone=function(rd){GT_.rd=rd;pz1(rd)}}
