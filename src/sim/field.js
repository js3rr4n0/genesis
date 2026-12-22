// Terreno continuo: altura, tipo y color de cualquier punto del mundo, sin límites entre ciudades.
// Todo se calcula con funciones puras, así cada trozo encaja con el de al lado.
const CS=64,WX0=-W*CS/2,WY0=-H*CS/2;                       // una casilla del planeta mide 64 pasos
const tileX=i=>(i%W+.5)*CS+WX0,tileY=i=>((i/W|0)+.5)*CS+WY0;
const tileAt=(x,y)=>{const a=Math.floor((x-WX0)/CS),b=Math.floor((y-WY0)/CS);return a<0||b<0||a>=W||b>=H?-1:b*W+a};
const LAT=(()=>{const r=rng(4242),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})();
function vn(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),x0=ix&255,y0=(iy&255)<<8,x1=(ix+1)&255,y1=((iy+1)&255)<<8,a=LAT[y0+x0],b=LAT[y0+x1],c=LAT[y1+x0],d=LAT[y1+x1];return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}
const ss_=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
const HB=[2.2,2.2,1.5,2.7,3.1,2.3,8,19,2.9,3.4],AMP=[.4,.4,.5,1.5,1.7,1.8,3.6,8,1.4,1];
const TCOL={0:[214,193,144],1:[214,193,144],2:[220,197,146],3:[114,141,68],4:[76,111,56],5:[219,178,113],6:[128,142,70],7:[131,123,112],8:[162,176,158],9:[233,240,244]};
const TVEG=[0,0,.06,1,1,.05,.72,.05,.3,0];
let FW=null,NS=[],NE=[];
const F={f:0,h:0,t:0,r:0,g:0,b:0,v:0};
function fieldUse(w){if(FW&&FW.w===w&&FW.terr===w.terr)return FW;
 const q=w._f&&w._f.terr===w.terr?w._f:{w,terr:w.terr,so:(w.seed%997)*.37+11,H:new Float32Array(N),A:new Float32Array(N),R:new Float32Array(N),G:new Float32Array(N),B:new Float32Array(N),V:new Float32Array(N),sites:new Map()};
 if(w._f!==q){Object.defineProperty(w,'_f',{value:q,writable:true,configurable:true,enumerable:false});
  for(let i=0;i<N;i++){const t=w.terr[i],lat=Math.abs((i/W|0)/(H-1)-.5)*2,c=TCOL[t];q.H[i]=HB[t];q.A[i]=AMP[t];q.R[i]=c[0];q.G[i]=c[1];q.B[i]=c[2];q.V[i]=TVEG[t];if(t===4&&lat<.42){q.R[i]=64;q.G[i]=108;q.B[i]=47}if(t===3&&lat>.58){q.R[i]=122;q.G[i]=143;q.B[i]=92}}plColor(q,w);
  w.st=w.st||[];for(const c of w.civs)for(const k of c.cities)if(!w.st.includes(k.i))w.st.push(k.i);w.ed=w.ed||[]}
 FW=q;NS=[];NE=[];CTX.k='';for(const i of w.st)if(!q.sites.has(i))q.sites.set(i,{i,cx:tileX(i),cy:tileY(i),lv:null,slots:null,o:q.sites.size});
 for(const s of q.sites.values())if(s.lv==null)siteLevel(s);return q}
const CTX={k:''};
// sitios y cambios del terreno que afectan a una zona
function fctx(x0,y0,x1,y1){NS=[];for(const s of FW.sites.values())if(s.cx>x0-215&&s.cx<x1+215&&s.cy>y0-160&&s.cy<y1+160)NS.push(s);NE=FW.w.ed.filter(e=>e.x>x0-e.r*1.6&&e.x<x1+e.r*1.6&&e.y>y0-e.r*1.6&&e.y<y1+e.r*1.6);CTX.k=''}
function fpt(x,y){const k=(x>>8)+':'+(y>>8);if(CTX.k!==k){const a=(x>>8)*256,b=(y>>8)*256;fctx(a,b,a+256,b+256);CTX.k=k}}
function fieldAt(x,y){const q=FW,so=q.so,w=q.w;
 let e=9,near=null;for(const s of NS){const d=Math.hypot((x-s.cx)/104,(y-s.cy)/76);if(d<e){e=d;near=s}}
 const wk=.25+.75*ss_(.5,1.5,e),n3=vn(x*.047+so,y*.047+9.1),n4=vn(x*.047+41.7,y*.047-so);
 let u=(x-WX0)/CS-.5+((vn(x*.013+so,y*.013)-.5)*1.15+(n3-.5)*.34)*wk,v=(y-WY0)/CS-.5+((vn(x*.013-so,y*.013+77.3)-.5)*1.15+(n4-.5)*.34)*wk;
 u=u<0?0:u>W-1.001?W-1.001:u;v=v<0?0:v>H-1.001?H-1.001:v;
 const ix=u|0,iy=v|0,tx=u-ix,ty=v-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),i0=iy*W+ix,i1=i0+1,i2=i0+W,i3=i2+1,a=(1-sx)*(1-sy),b=sx*(1-sy),c=(1-sx)*sy,d=sx*sy,hg=w.hg;
 let f=hg[i0]*a+hg[i1]*b+hg[i2]*c+hg[i3]*d+(vn(x*.09+so,y*.09)-.5)*.015+(n4-.5)*.012;
 if(e<1.4)f=Math.max(f,.562-ss_(.86,1.4,e)*.2);
 let bump=0,rock=0;for(const E of NE){if(E.k==='crater')continue;const k=(Math.hypot(x-E.x,y-E.y)+Math.sin(x*.6+y*.4)*1.2)/E.r;if(k>1.25)continue;if(E.k==='agua')f=Math.min(f,.5+ss_(.6,1.15,k)*.5);else if(E.k==='tierra')f=Math.max(f,.556-ss_(.85,1.2,k)*.2);else if(E.k==='monte'){const z=1-Math.min(1,k);bump=Math.max(bump,13*z*Math.sqrt(z));if(k<.75)rock=1;f=Math.max(f,.55-ss_(.8,1.1,k)*.2)}}
 const D=f-.53;F.f=f;
 let tt=w.terr[(sy>.5?iy+1:iy)*W+(sx>.5?ix+1:ix)];const cold=tt===8||tt===9;
 if(D>=0){if(tt<2||(D<.0055&&!cold&&tt!==7))tt=2;if(rock)tt=7}else tt=D<-.012?0:1;F.t=tt;
 let L=q.H[i0]*a+q.H[i1]*b+q.H[i2]*c+q.H[i3]*d;const A=q.A[i0]*a+q.A[i1]*b+q.A[i2]*c+q.A[i3]*d;
 if(D>=0){L+=(vn(x*.03+so*2,y*.03)-.5)*A*1.5+(vn(x*.085,y*.085+so)-.5)*A*.45;if(A>3)L+=Math.abs(vn(x*.055+so,y*.055-so)-.5)*A*.9;
  if(near&&near.lv!=null&&e<2.1){const X=x-near.cx,Y=y-near.cy,pf=1-ss_(1,1.9,Math.hypot(X/25,Y/18)),rf=X>-196&&X<196?1-ss_(5.5,12,Math.abs(Y-17.5)):0,fl=pf>rf?pf:rf;L+=(near.lv-L)*fl}
  const k=D/.014,s=k>1?1:k;F.h=s*.55+s*s*(3-2*s)*L+bump}
 else{const k=-D/.012,s=k>1?1:k;F.h=-s*1.5-s*s*(3-2*s)*1.2-Math.min(1,Math.max(0,-D-.012)/.05)*7}
 for(const E of NE)if(E.k==='crater'){const k=Math.hypot(x-E.x,y-E.y)/E.r;if(k<1.6)F.h+=((k<1?-(1-k*k)*3.4:0)+Math.exp(-((k-1.05)**2)*22)*1.1)*(E.d||1)}
 F.cs=1;if(q.cg&&D>=0)F.h=Math.max(F.h,.7);if(q.cg&&D>=0&&e>1.3){const g=q.cg,cx=Math.floor(x/g),cy=Math.floor(y/g),z=e>1.8?1:(e-1.3)*2;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=cx+i,b=cy+j,r1=LAT[((b*7&255)<<8)+(a*13+b&255)];if(r1<q.ct)continue;const r2=LAT[((b&255)<<8)+(a&255)],r3=LAT[((a*3+b&255)<<8)+(b*5&255)],R0=g*(.09+.27*r2*r2),k=Math.hypot(x-(a+.25+.5*r3)*g,y-(b+.25+.5*r2)*g)/R0;if(k>1.7)continue;const d=R0*.17*z;F.h+=(k<1?-(1-k*k)*d:0)+Math.exp(-((k-1.05)**2)*20)*d*.42;F.cs*=1+(k<.9?-.2:k<1.15?.13:.05*(1.7-k))*z}F.h=Math.max(F.h,.7)}
 return F}
const SA0=[214,193,144],RO0=[131,123,112],CR0=[62,52,46];
function fieldRGB(x,y){const q=FW;// color y vegetación en el último punto pedido a fieldAt
 const so=q.so,n3=vn(x*.047+so,y*.047+9.1),n4=vn(x*.047+41.7,y*.047-so);let e=9;for(const s of NS){const d=Math.hypot((x-s.cx)/104,(y-s.cy)/76);if(d<e)e=d}const wk=.25+.75*ss_(.5,1.5,e);
 let u=(x-WX0)/CS-.5+((vn(x*.013+so,y*.013)-.5)*1.15+(n3-.5)*.5)*wk,v=(y-WY0)/CS-.5+((vn(x*.013-so,y*.013+77.3)-.5)*1.15+(n4-.5)*.5)*wk;
 u=u<0?0:u>W-1.001?W-1.001:u;v=v<0?0:v>H-1.001?H-1.001:v;const ix=u|0,iy=v|0,sx=ss_(.2,.8,u-ix),sy=ss_(.2,.8,v-iy),i0=iy*W+ix,i1=i0+1,i2=i0+W,i3=i2+1,a=(1-sx)*(1-sy),b=sx*(1-sy),c=(1-sx)*sy,d=sx*sy;
 let r=q.R[i0]*a+q.R[i1]*b+q.R[i2]*c+q.R[i3]*d,g=q.G[i0]*a+q.G[i1]*b+q.G[i2]*c+q.G[i3]*d,bl=q.B[i0]*a+q.B[i1]*b+q.B[i2]*c+q.B[i3]*d,ve=q.V[i0]*a+q.V[i1]*b+q.V[i2]*c+q.V[i3]*d;
 const D=F.f-.53,k=ss_(.003,.012,D);const SA=q.SA||SA0,RO=q.RO||RO0,CR=q.CR||CR0;r=SA[0]+(r-SA[0])*k;g=SA[1]+(g-SA[1])*k;bl=SA[2]+(bl-SA[2])*k;ve*=k;if(F.t===7){r+=(RO[0]-r)*.7;g+=(RO[1]-g)*.7;bl+=(RO[2]-bl)*.7;ve*=.2}
 for(const E of NE)if(E.k==='crater'){const z=Math.hypot(x-E.x,y-E.y)/E.r;if(z<1.6){const m=(1-ss_(.7,1.6,z))*.85;r+=(CR[0]-r)*m;g+=(CR[1]-g)*m;bl+=(CR[2]-bl)*m;ve*=1-m}}
 if(q.cg){const c=F.cs;r=Math.min(255,r*c);g=Math.min(255,g*c);bl=Math.min(255,bl*c)}F.r=r;F.g=g;F.b=bl;F.v=ve;return F}
const fieldH=(x,y)=>{fpt(x,y);return fieldAt(x,y).h};
function siteLevel(s){s.lv=null;fctx(s.cx-1,s.cy-1,s.cx+1,s.cy+1);let m=0;for(const[a,b]of[[0,0],[40,0],[-40,0],[0,30],[0,-30]])m+=fieldAt(s.cx+a,s.cy+b).h;s.lv=Math.max(1.9,Math.min(7,m/5));CTX.k=''}
// terrenos para construir, ordenados del centro hacia afuera
function siteSlots(s){if(s.slots)return s.slots;fctx(s.cx-200,s.cy-130,s.cx+200,s.cy+140);const r=rng(s.i*7919+FW.w.seed|0),L=[],oth=NS.filter(o=>o!==s);
 for(const y of[30,54,78,102,160,184,208,232,254])for(let x=16;x<SW-8;x+=26){const xx=x+((y/24|0)%2)*6,k=r()*20;if(Math.abs(xx-PX)<38&&Math.abs(y-PY)<26)continue;const gx=xx-PX+s.cx,gy=y-PY-2+s.cy;
  if(oth.some(o=>{const a=Math.hypot(gx-o.cx,(gy-o.cy)*1.5),b=Math.hypot(gx-s.cx,(gy-s.cy)*1.5);return a<b||a===b&&o.o<s.o}))continue;
  if(![[-9,-1],[0,-1],[9,-1],[0,-8],[-9,-14],[9,-14]].every(([dx,dy])=>{const t=fieldAt(gx+dx,gy+dy).t;return t>=2&&t!==9&&t!==7}))continue;
  L.push({x:xx,y,d:Math.hypot(xx-PX,(y-PY)*1.5)+k,hh:Math.max(1.2,fieldAt(gx,gy-6).h)})}
 CTX.k='';return s.slots=L.sort((a,b)=>a.d-b.d)}
// ¿se puede fundar una ciudad en esta casilla?
const cityAt=(w,i)=>{for(const c of w.civs)if(c.alive||c.trans)for(const q of c.cities)if(q.i===i)return q;return null};
function siteFree(w,j){const x=j%W,y=j/W|0;for(const i of w.st||[]){if(Math.abs(i%W-x)<7&&Math.abs((i/W|0)-y)<5){if(i===j&&!cityAt(w,i))continue;if(cityAt(w,i)||i!==j&&!w.st.includes(j))return false}}return true}
// ruinas cercanas que se pueden volver a poblar
const ruinSite=(w,j)=>{const x=j%W,y=j/W|0;for(const i of w.st||[])if(Math.abs(i%W-x)<7&&Math.abs((i/W|0)-y)<5&&!cityAt(w,i)&&siteFree(w,i))return i;return null};
function addSite(w,i){w.st=w.st||[];if(w.st.includes(i))return;w.st.push(i);if(w._f){const q=w._f,s={i,cx:tileX(i),cy:tileY(i),lv:null,slots:null,o:q.sites.size};q.sites.set(i,s);if(FW===q){siteLevel(s);for(const o of q.sites.values())if(o!==s&&Math.abs(o.cx-s.cx)<400&&Math.abs(o.cy-s.cy)<280)o.slots=null}if(typeof dirtyRect==='function'&&w===cw())dirtyRect(s.cx-260,s.cy-190,s.cx+260,s.cy+190)}}

// ---- caminos entre ciudades ----
function tilePath(w,a,b,sea){const g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),hp=[],bx=b%W,by=b/W|0;
 const push=(f,i)=>{let k=hp.length;hp.push([f,i]);while(k>0){const p=(k-1)>>1;if(hp[p][0]<=f)break;hp[k]=hp[p];k=p}hp[k]=[f,i]},pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){let k=0;for(;;){let c=2*k+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=l[0])break;hp[k]=hp[c];k=c}hp[k]=l}return t};
 g[a]=0;push(0,a);let n=0;while(hp.length&&n++<9000){const i=pop()[1];if(i===b)break;if(done[i])continue;done[i]=1;const x=i%W,y=i/W|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(done[j])continue;const t=w.terr[j],c=t<2?(sea?1.6:0):t===7?5:t===6?2:t===4?1.25:t===9?3:1;if(!c)continue;const ng=g[i]+c*(dx&&dy?1.414:1);if(ng<g[j]){g[j]=ng;from[j]=i;push(ng+Math.hypot(X-bx,Y-by),j)}}}
 if(from[b]<0)return null;const o=[];for(let i=b;i>=0;i=from[i])o.push(i);return o.reverse()}
// puntos suaves (con marca de agua) entre dos ciudades
function pathPts(w,a,b,sea){const T0=tilePath(w,a,b,sea);if(!T0)return null;const A=[tileX(a),tileY(a)],B=[tileX(b),tileY(b)],P=[];fieldUse(w);const sa=B[0]>A[0]?1:-1,gate=(C,s)=>{const o=[[C[0]+s*60,C[1]+17.5]];if(sea!==2&&fieldH(C[0]+s*105,C[1]+17.5)>.3&&fieldH(C[0]+s*150,C[1]+17.5)>.3)o.push([C[0]+s*150,C[1]+17.5]);return o};P.push(...gate(A,sa));
 P.unshift([A[0],A[1]+17.5]);for(let k=2;k<T0.length-2;k++){const i=T0[k];P.push([tileX(i)+(vn(i*.71,3.3)-.5)*30,tileY(i)+(vn(i*.53,8.1)-.5)*30])}P.push(...gate(B,-sa).reverse(),[B[0],B[1]+17.5]);
 const O=[];for(let k=0;k<P.length-1;k++){const p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)],n=Math.max(1,Math.round(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/12));for(let s=0;s<n;s++){const t=s/n,t2=t*t,t3=t2*t,q=d=>.5*(2*p1[d]+(p2[d]-p0[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*t3);O.push([q(0),q(1)])}}O.push(P[P.length-1]);
 fieldUse(w);let L=0;for(let i=0;i<O.length;i++){const p=O[i];if(i)L+=Math.hypot(p[0]-O[i-1][0],p[1]-O[i-1][1]);p[2]=fieldH(p[0],p[1])<.25?1:0;p[3]=L}return O}
function posOn(P,d){if(d<=0)return{x:P[0][0],y:P[0][1],a:Math.atan2(P[1][0]-P[0][0],P[1][1]-P[0][1]),w:P[0][2]};let a=0,b=P.length-1;if(d>=P[b][3])return{x:P[b][0],y:P[b][1],a:Math.atan2(P[b][0]-P[b-1][0],P[b][1]-P[b-1][1]),w:P[b][2]};while(b-a>1){const m=(a+b)>>1;if(P[m][3]<=d)a=m;else b=m}const p=P[a],q=P[b],k=(d-p[3])/((q[3]-p[3])||1);return{x:p[0]+(q[0]-p[0])*k,y:p[1]+(q[1]-p[1])*k,a:Math.atan2(q[0]-p[0],q[1]-p[1]),w:p[2]&&q[2]}}
const ROADS={w:null,m:new Map(),t:0};
function roadsStep(w){if(ROADS.w!==w){ROADS.w=w;ROADS.m.clear();ROADS.no=new Set()}
 for(const c of w.civs){if(!c.alive||era(c)<1||c.cities.length<2)continue;for(let k=1;k<c.cities.length;k++){const j=c.cities[k].i;let b=-1,bd=24;for(let m=0;m<k;m++){const d=dist(c.cities[m].i,j);if(d<bd){bd=d;b=c.cities[m].i}}if(b<0)continue;const key=Math.min(b,j)+'-'+Math.max(b,j);if(ROADS.m.has(key)||ROADS.no.has(key))continue;const P=pathPts(w,Math.min(b,j),Math.max(b,j),false);if(!P){ROADS.no.add(key);continue}
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}ROADS.m.set(key,{P,x0,y0,x1,y1,c:c.id});if(typeof dirtyPath==='function'&&w===cw())dirtyPath(P);return}}}

// ---- un trozo de terreno: alturas (con margen) y colores ----
function chunkData(x0,y0,size,n){const g=size/n,m=n+3,HH=new Float32Array(m*m),C=new Uint8Array((n+1)*(n+1)*4);fctx(x0-g,y0-g,x0+size+g,y0+size+g);let lo=1e9,hi=-1e9;
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=x0+(i-1)*g,y=y0+(j-1)*g,q=fieldAt(x,y);HH[j*m+i]=q.h;if(i>0&&j>0&&i<m-1&&j<m-1){if(q.h<lo)lo=q.h;if(q.h>hi)hi=q.h;const k=(j-1)*(n+1)+i-1,k4=k*4;fieldRGB(x,y);let v=q.v;if(q.h<.8)v*=ss_(.25,.8,q.h);
   for(const s of NS){const X=x-s.cx,Y=y-s.cy;if(Math.hypot(X/25,Y/18)<1.06)v=0;else if(s.rd&&Math.abs(Y-17.5)<7&&Math.abs(X)<194)v=0}
   C[k4]=q.r;C[k4+1]=q.g;C[k4+2]=q.b;C[k4+3]=v*255}}
 if(g<7)for(const s of NS){for(const q of siteSlots(s)){const sx=q.x-PX+s.cx,sy=q.y-PY-2+s.cy;if(sx<x0-26||sx>x0+size+26||sy<y0-26||sy>y0+size+30)continue;
  const i0=Math.max(0,Math.floor((sx-17-x0)/g)),i1=Math.min(m-1,Math.ceil((sx+17-x0)/g)+2),j0=Math.max(0,Math.floor((sy-22-y0)/g)),j1=Math.min(m-1,Math.ceil((sy+9-y0)/g)+2);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+(i-1)*g,y=y0+(j-1)*g,dx=Math.max(0,Math.abs(x-sx)-10),dy=Math.max(0,y-(sy+2),(sy-15)-y),k=j*m+i,f=1-ss_(0,6.5,Math.hypot(dx,dy));if(f>0&&HH[k]>.15)HH[k]+=(q.hh-HH[k])*f}}fctx(x0-g,y0-g,x0+size+g,y0+size+g)}
 if(g<13)for(const R of ROADS.m.values()){if(R.x1<x0-5||R.x0>x0+size+5||R.y1<y0-5||R.y0>y0+size+5)continue;const rad=Math.max(3.1,g*.62);for(let k=0;k<R.P.length-1;k++){const p=R.P[k],q=R.P[k+1];if(p[2]||Math.max(p[0],q[0])<x0-5||Math.min(p[0],q[0])>x0+size+5||Math.max(p[1],q[1])<y0-5||Math.min(p[1],q[1])>y0+size+5)continue;const st=Math.max(1,Math.ceil((q[3]-p[3])/(g*.7)));for(let z=0;z<st;z++){const X=p[0]+(q[0]-p[0])*z/st,Y=p[1]+(q[1]-p[1])*z/st;for(let j=Math.max(0,Math.ceil((Y-rad-y0)/g));j<=Math.min(n,(Y+rad-y0)/g);j++)for(let i=Math.max(0,Math.ceil((X-rad-x0)/g));i<=Math.min(n,(X+rad-x0)/g);i++){const k4=(j*(n+1)+i)*4,f=.8*(1-ss_(rad*.45,rad,Math.hypot(x0+i*g-X,y0+j*g-Y)));C[k4]+=(142-C[k4])*f*.6;C[k4+1]+=(112-C[k4+1])*f*.6;C[k4+2]+=(74-C[k4+2])*f*.6;if(f>.25)C[k4+3]*=.12}}}}
 CTX.k='';return{HH,C,lo,hi,m,g}}
// árboles de un trozo de 128 pasos: siempre los mismos para el mismo lugar
function chunkTrees(cx,cy){const r=rng((cx*92821+cy*68917+FW.w.seed)|0),X0=WX0+cx*128,Y0=WY0+cy*128,o=[];fctx(X0,Y0,X0+128,Y0+128);
 for(let gy=0;gy<16;gy++)for(let gx=0;gx<16;gx++){const a=r(),b=r(),c=r(),d=r(),q=fieldAt(X0+gx*8+4,Y0+gy*8+4),t=q.t;if(q.h<.5)continue;const lat=Math.abs((Y0+gy*8-WY0)/(H*CS)-.5)*2,sel=t===4&&lat<.42;
  const n=t===4?(sel?(a<.55?2:1):a<.72?1:a<.86?2:0):t===3?(a<.085?1:0):t===6?(a<.2?1:0):t===8?(a<.16?1:0):t===5?(a<.05?1:0):t===7?(a<.6?2:1):t===2?(a<.04?1:0):0;
  for(let i=0;i<n;i++){const x=X0+gx*8+(i?d:b)*8,y=Y0+gy*8+(i?b:c)*8,s=i?(c+d)%1:(b+d*3)%1,z=(a*7+i*.37)%1;let bad=0;for(const S2 of NS){const X=x-S2.cx,Y=y-S2.cy;if(Math.abs(X)<34&&Math.abs(Y)<26||Y>9&&Y<27&&Math.abs(X)<196)bad=1}if(bad)continue;
   const k=t===7?'rock':t===8?'snow':t===5?'cactus':t===2?'palm':t===4?(sel?(z<.22?'bush':'jungle'):z<.46?'pine':z<.56?'bush':'oak'):t===6?(z<.35?'rock':z<.62?'bush':'oak'):z<.3?'bush':'oak';o.push({k,x,y,s})}}
 CTX.k='';return o}
