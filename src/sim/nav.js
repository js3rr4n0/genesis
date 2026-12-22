// Caminos: búsqueda de rutas (A*) para que la gente rodee casas, agua e incendios.
const NC=4,NW=SW/NC,NH=SH/NC;
const NAV={cost:new Float32Array(NW*NH),g:new Float32Array(NW*NH),from:new Int16Array(NW*NH),stamp:new Int32Array(NW*NH),closed:new Int32Array(NW*NH),id:0,heap:[]};
// ---- suelo ocupado: paredes y troncos, en pasos de 2, para que nadie los atraviese ----
const SOW=SW>>1,SOH=SH>>1,HUE={home:7.2,temple:9.4,escuela:9.4,cuartel:9,taberna:8.6,hospital:9.4,taller:8.4,market:12,factory:11,emp:9.2};
// terreno del casco sin edificio propio: si el barrio ya está construido, lo ocupa la casa de un vecino. Devuelve la casilla + 1
const loteVec=(z,s)=>{if(s.u||z.e<1||!z.w.ub)return 0;const i=tileAt(s.x+z.ox,s.y-6+z.oy);return i>=0&&z.w.ub[i]>=2?i+1:0};
function solBuild(){const S=Z.sol||(Z.sol=new Uint8Array(SOW*SOH));S.fill(0);
 const caja=(x0,y0,x1,y1)=>{for(let y=Math.max(0,Math.ceil(y0/2));y<=Math.min(SOH-1,Math.floor(y1/2));y++)for(let x=Math.max(0,Math.ceil(x0/2));x<=Math.min(SOW-1,Math.floor(x1/2));x++)S[y*SOW+x]=1};
 for(const t of Z.trees)if(t.hp>0&&t.k!=='bush'&&!(t.grow<.5)){const i=(t.y>>1)*SOW+(t.x>>1);if(i>=0&&i<S.length)S[i]=2}
 for(const b of Z.bld){if(FLAT[b.ty]||b.prog<.12)continue;if(b.ty==='well')caja(b.x-2.4,b.y-8.4,b.x+2.4,b.y-3.6);else if(b.ty==='pad')caja(b.x-11,b.y-17,b.x+11,b.y+4);else{const h=HUE[b.ty]||7.6;caja(b.x-h,b.y-12.4,b.x+h,b.y-1.6)}}
 for(const s of Z.slots){const q=loteVec(Z,s);if(!q)continue;const h=Z.w.ub[q-1]<4||Z.w.ue[q-1]<6?6.8:9.2;caja(s.x-h,s.y-12.4,s.x+h,s.y-1.6)}}
const solAt=(x,y)=>{if(!Z.sol||x<0||y<0)return 0;x=x>>1;y=y>>1;return x>=SOW||y>=SOH?0:Z.sol[y*SOW+x]};
// un paso sin atravesar nada: si hay una pared o un tronco adelante, lo bordea
function muev(a,ux,uy,sp){const de=solAt(a.x,a.y),cerca=Math.abs(a.tx-a.x)+Math.abs(a.ty-a.y)<5,lib=(x,y)=>{const v=solAt(x,y);return!v||v===de||v===1&&cerca};
 if(a.gh>0){a.gh-=sp;a.x+=ux*sp;a.y+=uy*sp;return}
 if(lib(a.x+ux*(sp+1),a.y+uy*(sp+1))){a.x+=ux*sp;a.y+=uy*sp;if(a.atT>0)a.atT-=sp*.3;return}
 a.atT=(a.atT||0)+sp;if(a.atT>30&&!a.at2){a.at2=1;a.path=undefined}if(a.atT>70){a.atT=0;a.at2=0;a.gh=16}
 const s0=a.ld||(a.ld=a.id%2?1:-1);for(const s of[s0,-s0])for(const g of[.7,1.3,1.9]){const c=Math.cos(g),n=Math.sin(g)*s,vx=ux*c-uy*n,vy=ux*n+uy*c;if(lib(a.x+vx*(sp+1),a.y+vy*(sp+1))){a.x+=vx*sp;a.y+=vy*sp;a.ld=s;return}}
 a.x+=ux*sp;a.y+=uy*sp}
// ---- salir y llegar por la calle, sin esfumarse ni aparecer de la nada ----
const secoEn=(x,y)=>{const q=fieldH(x+Z.ox,y+Z.oy);return q>1};
// camino que sigue la calle principal, dobla en la que bordea el casco y se aleja. s: -1 oeste, 1 este
function rutaFuera(s,y=RY+3){const L=[];if(!(s<0?Z.rx0<0:Z.rx1>SW))return L;fieldUse(Z.w);const X=PX+s*193,yb=PY+30;for(const p of[[X,y],[X,yb],[PX+s*256,yb],[PX+s*320,yb],[PX+s*384,yb],[PX+s*448,yb],[PX+s*512,yb]]){if(!secoEn(p[0],p[1]))break;L.push(p)}return L.length>1?L:[]}
function irsePrep(a){let L=rutaFuera(a.x<PX?-1:1);if(!L.length)L=rutaFuera(a.x<PX?1:-1);if(!L.length){const h=homes(),q=h.length?h[(a.id*7+3)%h.length]:null;L=[q?[q.x,q.y+1]:[PX,PY-10]]}a.sal=L;const q=a.sal.shift();a.tx=q[0];a.ty=q[1];a.path=undefined}
// ¿sigue de largo? Solo se lo saca del pueblo cuando ya nadie lo está mirando, o cuando entra a una casa
const irseSigue=a=>{if(!a.sal||!a.sal.length||typeof enVista!=='function'||!enVista(a))return false;const q=a.sal.shift();a.tx=q[0];a.ty=q[1];a.st='walk';a.path=undefined;return true};
// llega caminando desde afuera (k: lugar en la fila); si el pueblo no tiene salida por tierra, sale de una casa
function entraPor(a,s,k=0){let L=rutaFuera(s);if(!L.length)L=rutaFuera(-s);if(!L.length){const h=homeOf(a);if(h){a.x=h.x;a.y=h.y+1}a.st='idle';return}L=L.slice(0,5);const p=L.pop();a.x=p[0]+(k%2?1.6:-1.6);a.y=p[1]+k*1.9;L.reverse();L.push([PX+(rnd()-.5)*44,PY+4+rnd()*8]);a.ent=L;const q=a.ent.shift();go(a,q[0],q[1],.05);a.job='llega'}
function navBuild(){const C=NAV.cost;solBuild();
 for(let y=0;y<NH;y++)for(let x=0;x<NW;x++){const i=(y*NC+2)*SW+x*NC+2,t=onRoad(x*NC+2,y*NC+2)?3:Z.TP[i];C[y*NW+x]=t<2?(Z.DP[i]>=2?45:9):t===7?6:t===9?2:1}
 for(const b of Z.bld)if(b.ty==='pen')for(let y=Math.floor((b.y-13)/NC);y<=Math.floor((b.y-1.5)/NC);y++)for(let x=Math.floor((b.x-10)/NC);x<=Math.floor((b.x+9)/NC);x++)if(x>=0&&y>=0&&x<NW&&y<NH)C[y*NW+x]=60;
 for(let y=0;y<SOH;y++)for(let x=0;x<SOW;x++){const v=Z.sol[y*SOW+x];if(!v)continue;const i=(y>>1)*NW+(x>>1);if(v===1)C[i]=60;else if(C[i]<4.5)C[i]=4.5}
 for(const t of Z.trees)if(t.k==='rock'){const i=(t.y/NC|0)*NW+(t.x/NC|0);if(C[i]<4)C[i]=4}}
function navCost(i,wade){let c=NAV.cost[i];if(c>=7&&c<60&&(Z.iceAmt>.6||wade))c=1.4;
 if(Z.fireN){const x=(i%NW)>>1,y=(i/NW|0)>>1,j=y*GW+x;if(Z.fg[j]>.1)c+=40}return c}
function losClear(x0,y0,x1,y1,wade){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/2.5);for(let k=1;k<n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n,gx=x/NC|0,gy=y/NC|0;if(gx<0||gy<0||gx>=NW||gy>=NH)continue;if(k/n*d<4||(1-k/n)*d<4)continue;if(navCost(gy*NW+gx,wade)>3.5)return false}return true}
function route(x0,y0,x1,y1,wade){
 if(losClear(x0,y0,x1,y1,wade))return null;
 const sx=Math.max(0,Math.min(NW-1,x0/NC|0)),sy=Math.max(0,Math.min(NH-1,y0/NC|0)),ex=Math.max(0,Math.min(NW-1,x1/NC|0)),ey=Math.max(0,Math.min(NH-1,y1/NC|0)),S0=sy*NW+sx,E=ey*NW+ex;
 if(S0===E)return null;const{g,from,stamp,closed}=NAV,id=++NAV.id,heap=[];
 const push=(f,i)=>{let k=heap.length;heap.push([f,i]);while(k>0){const p=(k-1)>>1;if(heap[p][0]<=f)break;heap[k]=heap[p];k=p}heap[k]=[f,i]};
 const pop=()=>{const top=heap[0],l=heap.pop();if(heap.length){let k=0;for(;;){let c=2*k+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[k]=heap[c];k=c}heap[k]=l}return top};
 g[S0]=0;stamp[S0]=id;from[S0]=-1;push(0,S0);let n=0;
 while(heap.length&&n++<5000){const i=pop()[1];if(i===E)break;if(closed[i]===id)continue;closed[i]=id;const x=i%NW,y=i/NW|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=NW||ny>=NH)continue;const j=ny*NW+nx;if(closed[j]===id)continue;
   const c=(j===E?1:navCost(j,wade))*(dx&&dy?1.414:1),ng=g[i]+c;if(stamp[j]===id&&g[j]<=ng)continue;stamp[j]=id;g[j]=ng;from[j]=i;push(ng+Math.hypot(nx-ex,ny-ey),j)}}
 if(stamp[E]!==id)return null;
 const raw=[];for(let i=from[E];i>=0&&i!==S0;i=from[i])raw.push([(i%NW)*NC+2,(i/NW|0)*NC+2]);raw.reverse();
 const out=[];let ax=x0,ay=y0,k=0;while(k<raw.length){let far=k;for(let m=Math.min(raw.length-1,k+14);m>k;m--)if(losClear(ax,ay,raw[m][0],raw[m][1],wade)){far=m;break}out.push(raw[far]);[ax,ay]=raw[far];k=far+1}
 return out}
// trabajos que sí se hacen en el agua
const MOJA=new Set(['swim','fish','water','hobby','flee','rescate']);
const secoDe=(x,y)=>{for(let r=6;r<90;r+=6)for(let k=0;k<12;k++){const X=x+Math.cos(k*.5236)*r,Y=y+Math.sin(k*.5236)*r;if(X>3&&Y>12&&X<SW-3&&Y<SH-3&&land(X,Y)&&!solAt(X,Y))return[X,Y]}return null};
// punto hacia el que caminar ahora
function wayOf(a){
 if(a.path===undefined&&!MOJA.has(a.job)&&!(Z.iceAmt>.6)&&wat(a.tx,a.ty)){const q=secoDe(a.tx,a.ty);if(q){a.tx=q[0];a.ty=q[1]}}
 if(a.path===undefined||(a.pT||0)<=0&&Math.hypot((a.pX||0)-a.tx,(a.pY||0)-a.ty)>10){a.path=route(a.x,a.y,a.tx,a.ty,a.job==='swim'||a.job==='fish');a.pX=a.tx;a.pY=a.ty;a.pT=.6}
 if(a.path&&a.path.length){const q=a.path[0];if(Math.hypot(q[0]-a.x,q[1]-a.y)<2.2){a.path.shift();return wayOf(a)}return q}
 return null}
// evitar que se encimen
function separate(sd){const P=Z.ppl;for(let i=0;i<P.length;i++){const a=P[i];if(a.in||a.held||a.fly)continue;for(let j=i+1;j<P.length;j++){const b=P[j];if(b.in||b.held||b.fly)continue;const dx=b.x-a.x,dy=b.y-a.y;if(dx>3||dx<-3||dy>3||dy<-3)continue;const d=Math.hypot(dx,dy)||.01;if(d<2.6){const f=(2.6-d)*Math.min(1,sd*4)*.5,ux=dx/d,uy=dy/d;if(a.st==='walk'||b.st!=='walk'){a.x-=ux*f;a.y-=uy*f}if(b.st==='walk'||a.st!=='walk'){b.x+=ux*f;b.y+=uy*f}}}}}
