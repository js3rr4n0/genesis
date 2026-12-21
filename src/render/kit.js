// Kit de construcción: genera geometría con color, sombra de contacto y ventanas que se encienden.
class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.f=[];this.ao=0;this.m=null;this.jit=0;this.rs=1}
 rnd(){this.rs=(this.rs*16807)%2147483647;return this.rs/2147483647}
 // transformación local: mover y girar
 at(x,y,z,ry=0,s=1){this.m=[x,y,z,Math.cos(ry),Math.sin(ry),s];return this}
 off(){this.m=null;return this}
 tri(a,b,c,col,em=0,gl=0){
  const T=this.m,tf=v=>T?[T[0]+(v[0]*T[3]+v[2]*T[4])*T[5],T[1]+v[1]*T[5],T[2]+(-v[0]*T[4]+v[2]*T[3])*T[5]]:v;a=tf(a);b=tf(b);c=tf(c);
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const L=typeof col==='string'?lin(col):col,j=this.jit?1+(this.rnd()-.5)*this.jit:1;
  for(const v of[a,b,c]){this.p.push(v[0],v[1],v[2]);this.n.push(nx,ny,nz);const k=(this.ao?.62+.38*clamp(v[1]/this.ao,0,1):1)*j;this.c.push(L[0]*k,L[1]*k,L[2]*k);this.f.push(em,gl)}}
 quad(a,b,c,d,col,em=0,gl=0){const j=this.jit;const L=typeof col==='string'?lin(col):col,k=j?1+(this.rnd()-.5)*j:1,C=[L[0]*k,L[1]*k,L[2]*k];this.jit=0;this.tri(a,b,c,C,em,gl);this.tri(a,c,d,C,em,gl);this.jit=j}
 // caja: centro en x,z y base en y. o: top,em,gl,tw/td (estrechar arriba),nb
 box(x,y,z,w,h,d,c,o={}){const a=w/2,b=d/2,ta=a*(o.tw==null?1:o.tw),tb=b*(o.td==null?(o.tw==null?1:o.tw):o.td),em=o.em||0,gl=o.gl||0,Y=y+h,
  A=[x-a,y,z+b],B=[x+a,y,z+b],C=[x+a,y,z-b],D=[x-a,y,z-b],E=[x-ta,Y,z+tb],F=[x+ta,Y,z+tb],G=[x+ta,Y,z-tb],H=[x-ta,Y,z-tb];
  this.quad(A,B,F,E,c,em,gl);this.quad(B,C,G,F,c,em,gl);this.quad(C,D,H,G,c,em,gl);this.quad(D,A,E,H,c,em,gl);this.quad(E,F,G,H,o.top||c,em,gl);if(o.bot)this.quad(D,C,B,A,c,em,gl);return this}
 // techo a dos aguas con cumbrera en x
 gable(x,y,z,w,h,d,c,g,o=.7){const a=w/2,b=d/2,Y=y+h,oa=a+o*.8,ob=b+o,yo=y-h*o/b;
  this.quad([x-oa,yo,z+ob],[x+oa,yo,z+ob],[x+oa,Y,z],[x-oa,Y,z],c);this.quad([x+oa,yo,z-ob],[x-oa,yo,z-ob],[x-oa,Y,z],[x+oa,Y,z],c);
  const u=lin(c).map(v=>v*.45);this.quad([x+oa,yo,z+ob],[x-oa,yo,z+ob],[x-oa,Y-.28,z],[x+oa,Y-.28,z],u);this.quad([x-oa,yo,z-ob],[x+oa,yo,z-ob],[x+oa,Y-.28,z],[x-oa,Y-.28,z],u);
  if(g){this.tri([x+a,y,z+b],[x+a,y,z-b],[x+a,Y-.1,z],g);this.tri([x-a,y,z-b],[x-a,y,z+b],[x-a,Y-.1,z],g)}return this}
 // cumbrera en z (frente triangular)
 gableZ(x,y,z,w,h,d,c,g,o=.7){const a=w/2,b=d/2,Y=y+h,oa=a+o,ob=b+o*.8,yo=y-h*o/a;
  this.quad([x+oa,yo,z+ob],[x+oa,yo,z-ob],[x,Y,z-ob],[x,Y,z+ob],c);this.quad([x-oa,yo,z-ob],[x-oa,yo,z+ob],[x,Y,z+ob],[x,Y,z-ob],c);const u=lin(c).map(v=>v*.45);this.quad([x+oa,yo,z-ob],[x+oa,yo,z+ob],[x,Y-.28,z+ob],[x,Y-.28,z-ob],u);this.quad([x-oa,yo,z+ob],[x-oa,yo,z-ob],[x,Y-.28,z-ob],[x,Y-.28,z+ob],u);
  if(g){this.tri([x-a,y,z+b],[x+a,y,z+b],[x,Y-.1,z+b],g);this.tri([x+a,y,z-b],[x-a,y,z-b],[x,Y-.1,z-b],g)}return this}
 hip(x,y,z,w,h,d,c,o=.8){const a=w/2+o,b=d/2+o,r=Math.max(0,a-b),Y=y+h;this.quad([x-a,y,z+b],[x+a,y,z+b],[x+r,Y,z],[x-r,Y,z],c);this.quad([x+a,y,z-b],[x-a,y,z-b],[x-r,Y,z],[x+r,Y,z],c);this.tri([x+a,y,z+b],[x+a,y,z-b],[x+r,Y,z],c);this.tri([x-a,y,z-b],[x-a,y,z+b],[x-r,Y,z],c);return this}
 cyl(x,y,z,r,h,n,c,o={}){const r2=o.r2==null?r:o.r2,Y=y+h,lx=o.lx||0,lz=o.lz||0;for(let i=0;i<n;i++){const a=i/n*6.2832+(o.a||0),b=(i+1)/n*6.2832+(o.a||0),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),A=[x+ca*r,y,z+sa*r],B=[x+cb*r,y,z+sb*r],C=[x+lx+cb*r2,Y,z+lz+sb*r2],D=[x+lx+ca*r2,Y,z+lz+sa*r2],cc=o.alt&&i%2?o.alt:c;
  if(r2<.001)this.tri(B,A,D,cc,o.em||0,o.gl||0);else this.quad(B,A,D,C,cc,o.em||0,o.gl||0);if(!o.nc&&r2>.001)this.tri(C,D,[x+lx,Y,z+lz],o.top||cc,o.em||0,o.gl||0)}return this}
 dome(x,y,z,r,h,n,rg,c,o={}){for(let j=0;j<rg;j++){const p0=j/rg*1.5708,p1=(j+1)/rg*1.5708,r0=Math.cos(p0)*r,r1=Math.cos(p1)*r,y0=y+Math.sin(p0)*h,y1=y+Math.sin(p1)*h;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[x+Math.cos(a)*r0,y0,z+Math.sin(a)*r0],B=[x+Math.cos(b)*r0,y0,z+Math.sin(b)*r0],C=[x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1],D=[x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1],cc=o.alt&&(i+j)%2?o.alt:c;if(j===rg-1)this.tri(B,A,[x,y+h,z],cc,o.em||0,o.gl||0);else this.quad(B,A,D,C,cc,o.em||0,o.gl||0)}}return this}
 // bola irregular (copas de árboles, rocas, arbustos)
 blob(x,y,z,rx,ry,rz,c,det=0,jt=.12,o={}){const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,L=lin(c),hs=(a,b,e)=>{const s=Math.sin(a*91.7+b*57.3+e*37.1+(o.s||0)*13.7)*43758.5;return s-Math.floor(s)};
  const V=i=>{const a=P.getX(i),b=P.getY(i),e=P.getZ(i),k=1+(hs(Math.round(a*50),Math.round(b*50),Math.round(e*50))-.5)*2*jt;let yy=b*k*ry;if(o.flat&&yy<0)yy*=o.flat;return[x+a*k*rx,y+yy,z+e*k*rz,b]};
  for(let i=0;i<P.count;i+=3){const a=V(i),b=V(i+1),e=V(i+2),m=(a[3]+b[3]+e[3])/3,sh=.7+.36*clamp(m*.5+.5,0,1),C=L.map(v=>v*sh);this.tri(a,b,e,C,o.em||0,o.gl||0)}g.dispose();return this}
 win(x,y,z,w,h,dir='z',fr='#e8dcc4',on=1){const t=.12,g='#8fa6b4';if(dir==='z'){this.box(x,y-.15,z,w+.4,h+.35,t,fr);this.box(x,y,z+t*.7,w,h,t,g,{em:on,gl:.5});this.box(x,y+h/2-.06,z+t*1.1,w,.12,t,fr);this.box(x,y,z+t*1.1,.12,h,t,fr)}
  else{const s=dir==='x'?1:-1;this.box(x,y-.15,z,t,h+.35,w+.4,fr);this.box(x+s*t*.7,y,z,t,h,w,g,{em:on,gl:.5});this.box(x+s*t*1.1,y+h/2-.06,z,t,.12,w,fr)}return this}
 door(x,z,w,h,c='#5a3820',fr){if(fr)this.box(x,0,z,w+.6,h+.3,.2,fr);this.box(x,0,z+.1,w,h,.2,c);this.box(x+w*.3,h*.45,z+.24,.18,.18,.1,'#e0c060');return this}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aFx',new THREE.Float32BufferAttribute(this.f,2));if(this.lf)g.setAttribute('aLf',new THREE.Float32BufferAttribute(this.lf,4));return g}
 // marca los vértices nuevos como hoja: centro de encogimiento y tipo (1 perenne, 2 caduca)
 leafMark(from,cx,cy,cz,kind){this.lf=this.lf||[];while(this.lf.length/4<from)this.lf.push(0,0,0,0);while(this.lf.length/4<this.p.length/3)this.lf.push(cx,cy,cz,kind)}
 get nv(){return this.p.length/3}
}
const matB=mkMat({tex:1,cut:1});            // edificios
const matN=mkMat({nosnow:1,key:'n',side:THREE.DoubleSide}); // objetos sin nieve
const matR=mkMat({nosnow:1,rim:.55,key:'r'});
