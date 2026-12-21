// Caminos: búsqueda de rutas (A*) para que la gente rodee casas, agua e incendios.
const NC=4,NW=SW/NC,NH=SH/NC;
const NAV={cost:new Float32Array(NW*NH),g:new Float32Array(NW*NH),from:new Int16Array(NW*NH),stamp:new Int32Array(NW*NH),closed:new Int32Array(NW*NH),id:0,heap:[]};
function navBuild(){const C=NAV.cost;
 for(let y=0;y<NH;y++)for(let x=0;x<NW;x++){const i=(y*NC+2)*SW+x*NC+2,t=onRoad(x*NC+2,y*NC+2)?3:Z.TP[i];C[y*NW+x]=t<2?(Z.DP[i]>=2?16:7):t===7?6:t===9?2:1}
 for(const b of Z.bld){if(FLAT[b.ty]&&b.ty!=='pen')continue;const w=b.ty==='factory'||b.ty==='pad'?11:b.ty==='pen'?10:8,d=b.ty==='pen'?13:12;
  for(let y=Math.floor((b.y-d)/NC);y<=Math.floor((b.y-1.5)/NC);y++)for(let x=Math.floor((b.x-w)/NC);x<=Math.floor((b.x+w-1)/NC);x++)if(x>=0&&y>=0&&x<NW&&y<NH)C[y*NW+x]=60}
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
// punto hacia el que caminar ahora
function wayOf(a){
 if(a.path===undefined||(a.pT||0)<=0&&Math.hypot((a.pX||0)-a.tx,(a.pY||0)-a.ty)>10){a.path=route(a.x,a.y,a.tx,a.ty,a.job==='swim'||a.job==='fish');a.pX=a.tx;a.pY=a.ty;a.pT=.6}
 if(a.path&&a.path.length){const q=a.path[0];if(Math.hypot(q[0]-a.x,q[1]-a.y)<2.2){a.path.shift();return wayOf(a)}return q}
 return null}
// evitar que se encimen
function separate(sd){const P=Z.ppl;for(let i=0;i<P.length;i++){const a=P[i];if(a.in||a.held||a.fly)continue;for(let j=i+1;j<P.length;j++){const b=P[j];if(b.in||b.held||b.fly)continue;const dx=b.x-a.x,dy=b.y-a.y;if(dx>3||dx<-3||dy>3||dy<-3)continue;const d=Math.hypot(dx,dy)||.01;if(d<2.6){const f=(2.6-d)*Math.min(1,sd*4)*.5,ux=dx/d,uy=dy/d;if(a.st==='walk'||b.st!=='walk'){a.x-=ux*f;a.y-=uy*f}if(b.st==='walk'||a.st!=='walk'){b.x+=ux*f;b.y+=uy*f}}}}}
