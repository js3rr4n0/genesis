// Mundo abierto: qué ciudades existen a tu alrededor, cuáles están vivas y qué se mueve entre ellas.
const OP={t:9,sw:0,i:0,near:[]};
let ACT_=null;const ACT=()=>ACT_||Z; // ciudad activa mientras Z recorre las demás
// ciudades (y ruinas) cerca de un punto, de la más próxima a la más lejana
function nearCities(w,x,y,r,ru){const L=[],add=(c,q,g)=>{const d=Math.hypot(tileX(q.i)-x,tileY(q.i)-y);if(d<r)L.push({c,q,d,g})};for(const c of w.civs)if(c.alive||ru&&c.trans)for(const q of c.cities)add(c,q,c.alive?0:1);if(ru&&w.ru)for(const q of w.ru){const c=w.M.get(q.c);if(c)add(c,q,2)}return L.sort((a,b)=>a.d-b.d)}
let _nz=[],_nk=-1;
// zonas ya creadas a menos de r pasos (con su distancia en d_)
function nearZ(r){if(_nk!==TR.frame){_nk=TR.frame;_nz=[...zones.values()];for(const z of _nz)z.d_=Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y);_nz.sort((a,b)=>a.d_-b.d_)}const lim=r+cam.dist*.5;return _nz.filter(z=>z.d_<lim).slice(0,24)}
function zoneAt(X,Y){for(const z of zones.values())if(z.live&&X>=z.ox&&X<=z.ox+SW&&Y>=z.oy&&Y<=z.oy+SH)return z;return null}
function setActive(z){if(!z||z===Z)return;if(held){held.held=0;held=null}Z=z;sel=z.cid;const c=z.w.M.get(z.cid);cityIx=Math.max(0,c?c.cities.findIndex(q=>q.i===z.ci):0);
 if(selP&&!z.ppl.includes(selP))selP=null;if(selB&&!z.bld.includes(selB))selB=null;if(selA&&!z.an.includes(selA))selA=null;if(pairA&&!z.ppl.includes(pairA))pairA=null;selG=null;OP.sw=4;(OP.vis=OP.vis||new Set()).add(z.ci);if(OP.vis.size>=5)hito('camino');ringM.visible=false;lastBan=z.banner;if(!sheetK)renderSoon();else if(['ficha','tumba'].includes(sheetK)&&!selP)closeSheet(1)}
function sleepZone(z){if(!z.live)return;z.acto=null;z.aq=null;if(z.fl){z.fl=null;for(const a of z.ppl){a.rf=null;a.tc=null;a.in=0}for(const b of z.bld)b.rn=0}z.bomb=null;z.tsu=0;for(const g of z.graves)g.fn=0;for(const a of z.ppl){a.ac=0;a.negro=0}z.ppl=z.ppl.filter(a=>!a.tmp);z.live=false;snapZ(z);z.Zn=0}
function dropZone(z){if(z.live||z.lived)snapZ(z);dropRoad(z);zones.delete(z.ci);if(ruinM.has(z))ruinM.delete(z)}
function closeWorld(){for(const z of [...zones.values()])dropZone(z);zones.clear();Z=null}
const ruinM=new Map();
function newZone(w,e){const z=mkZone(w,e.c,e.q);zones.set(e.q.i,z);if(e.g){z.ghost=1;if(e.g===2)for(const b of z.bld){b.prog=.22+((b.x*7+b.y*3)%10)*.045;b.ruin=1}}bDirty=1;return z}
function wake(z){const w=z.w,c=w.M.get(z.cid),P0=Z;Z=z;const a=P0&&P0!==z&&P0.wxs&&P0.warm===z.warm?P0:null;goLive(w,c);if(a&&!z.wxd){z.wx=a.wx;z.wxT=a.wxT;z.wxs={...a.wxs};z.wet=a.wet;z.snowAmt=a.snowAmt;z.iceAmt=a.iceAmt;z.season=a.season}else if(!z.wxd&&z.season===3&&!z.warm)z.snowAmt=Math.max(z.snowAmt,.55);z.wxd=1;const ph=(z.t%100)/100;z.sun=Math.sin(ph*Math.PI*2);z.ph=ph;z.dark=z.sun<0?Math.min(.68,-z.sun*1.2):0;for(const b of z.bld)b._y=slotY(b);Z=P0||z;bDirty=1;cropT=9}
// crea, despierta, duerme y descarta ciudades según dónde mirás
function openStep(rd,w,full){OP.t+=rd;if(!full&&OP.t<.22)return;OP.t=0;
 // ¿cambió de dueño o desapareció alguna?
 for(const z of [...zones.values()]){if(z.w!==w){dropZone(z);continue}if(z.ghost)continue;const c=w.M.get(z.cid);if(c&&c.alive&&c.cities.some(q=>q.i===z.ci))continue;if(c&&c.trans){if(!z.live)z.ghost=1;continue}
  const o=w.own[z.ci]>=0&&w.M.get(w.own[z.ci]);if(o&&o.alive&&o.cities.some(q=>q.i===z.ci)){z.cid=o.id;if(z===Z)sel=o.id;if(z.live){const P0=Z;Z=z;z.gov.l=null;z.gov.m=null;z.gov.tyr=0;govEnter(w,o);evt(w,o,`${z.city.n} ahora pertenece a los ${o.name}`);Z=P0}}
  else{w.ru=w.ru||[];if(!w.ru.some(q=>q.i===z.ci)){w.ru.push({i:z.ci,c:z.cid,n:z.city.n});if(w.ru.length>40)w.ru.shift()}if(z.live){z.live=false;z.ppl=[];z.an=[]}z.ghost=1;for(const b of z.bld)if(!FLAT[b.ty]){b.prog=Math.min(b.prog,.3+rnd()*.4);b.ruin=1}bDirty=1}}
 const lo=Q.tn<30,R=clamp(620+cam.dist*1.05,760,lo?1200:2300),L=nearCities(w,cam.x,cam.y,R,1),mx=lo?10:Q.tn<40?16:26;OP.near=L;
 let made=0;for(const e of L){if(zones.has(e.q.i))continue;if(zones.size>=mx&&!e.g){const f=[...zones.values()].filter(z=>z!==Z&&!z.live).map(z=>[Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y),z]).sort((a,b)=>b[0]-a[0])[0];if(!f||f[0]<=e.d+120)break;dropZone(f[1])}else if(zones.size>=mx)break;newZone(w,e);if(++made>=(full?mx:1))break}
 for(const z of [...zones.values()]){if(z===Z)continue;const d=Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y);if(d>R+420)dropZone(z)}
 // vivas: las más cercanas; la activa siempre
 if(cam.dist<620||full){const C=[...zones.values()].filter(z=>!z.ghost).map(z=>[Math.max(Math.abs(z.st.cx-cam.x)*.8,Math.abs(z.st.cy-cam.y)),z]).sort((a,b)=>a[0]-b[0]);const keep=held||selP&&follow?Z:null,want=C.filter(q=>q[0]<400).slice(0,Q.zl).map(q=>q[1]);if(keep&&!want.includes(keep))want[want.length>=Q.zl?want.length-1:want.length]=keep;
  let one=0;for(const z of want)if(!z.live&&!one){wake(z);one=full?0:1}
  const best=want.find(z=>z.live);if(!keep&&best&&best!==Z){const d0=Z&&zones.has(Z.ci)&&!Z.ghost?Math.hypot((Z.st.cx-cam.x)*.8,Z.st.cy-cam.y):1e9,d1=Math.hypot((best.st.cx-cam.x)*.8,best.st.cy-cam.y);if(d1<d0*.74||!Z.live)setActive(best)}
  for(const[d,z]of C)if(z.live&&z!==Z&&!want.includes(z)&&(d>470||C.filter(q=>q[1].live).length>Q.zl))sleepZone(z)}
 // las cercanas se preparan de antes
 if(!full&&cam.dist<700)for(const e of L){const z=zones.get(e.q.i);if(z&&!z.live&&!z.ghost&&e.d<900&&(z.stp||0)<3){prepZone(z);break}}
 // las dormidas crecen de a poco
 const D=[...zones.values()].filter(z=>!z.live&&!z.ghost);if(D.length&&!full){const z=D[OP.i++%D.length],c=w.M.get(z.cid);if(c&&c.alive&&(z.sy=(z.sy||0)+1)%2){const P0=Z,n=z.bld.length;Z=z;sync(w,c,2);Z=P0;bDirty=1;void n}}
 const near=[...zones.values()].map(z=>[Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y),z]).sort((a,b)=>a[0]-b[0]).slice(0,6);U.uPl.value.forEach((v,i)=>{const z=near[i]&&near[i][1];if(z)v.set(z.st.cx,z.st.cy,z.e);else v.set(1e6,1e6,0)});
 for(const z of zones.values()){const d=Math.hypot(z.st.cx-cam.x,z.st.cy-cam.y);if(d<900+cam.dist*.6){if(z._re!==roadKey(z)&&(d<520||z._re==null)){const P0=Z;Z=z;buildRoad();Z=P0;if(!full)break}}else if(z._road){dropRoad(z);z._re=null}}}
// baja a un punto del mundo desde el planeta
function enterAt(x,y,d,ci,cb){const w=cw(),L=nearCities(w,x,y,1e9);if(!L.length){toast('No queda ninguna ciudad en este mundo.');return}let e=ci!=null&&L.find(q=>q.q.i===ci)||L[0];closeSheet(1);audioWake();
 flash(()=>{if(Z&&Z.w!==w||[...zones.values()].some(z=>z.w!==w))closeWorld();terrainUse(w);selP=selB=selG=selA=selQ=pairA=null;tool=null;follow=false;let z=zones.get(e.q.i);if(z&&z.ghost){dropZone(z);z=null}if(!z)z=newZone(w,e);Z=z;sel=z.cid=e.c.id;if(!z.live)wake(z);Z=z;OP.sw=0;OP.vis=new Set([e.q.i]);lastBan=z.banner;cityIx=Math.max(0,e.c.cities.indexOf(e.q));
  view='scene';cam.x=cam.tx=x;cam.y=cam.ty=y;cam.td=d;cam.dist=d*1.9;cam.yaw=.5;cam.tyaw=0;cam.pitch=cam.tp=0;cam.vx=cam.vy=0;cam.h=null;camClamp();for(let i=0;i<8;i++)roadsStep(w);stTimer=9;veg.cp=null;veg.sg=-1;cropT=9;bDirty=1;OP.t=9;openStep(1,w,1);const t0=cam.dist;cam.dist=d;camPlace(0);updateTerrain(true);cam.dist=t0;camPlace(0);updateTerrain(true);for(const q of zones.values())for(const b of q.bld)b._y=null;uiNav();renderHud();if(cb)cb()})}
// con dos dedos desde el planeta: baja donde estás mirando
function enterHere(){if(OP.go>performance.now()-1200)return;OP.go=performance.now();const w=cw(),x=((gc.lon+Math.PI)/6.2832%1+1)%1*W,y=(.5-gc.lat/Math.PI)*H,X=x*CS+WX0,Y=y*CS+WY0,L=nearCities(w,X,Y,900);if(L.length)enterAt(X,Y,1300,L[0].q.i);else{const A=nearCities(w,X,Y,1e9);if(!A.length)return;toast('Ahí no hay nadie. Te llevo a la ciudad más cercana.');enterAt(tileX(A[0].q.i),tileY(A[0].q.i)+20,700,A[0].q.i)}hito('bajar')}
// poderes en tierra salvaje, lejos de toda ciudad
function wildTool(id,X,Y){const w=cw(),ex=X-Z.ox,ey=Y-Z.oy,hit=(r,f)=>{for(const q of w.cols||[]){const p=colPos(w,q);if(p&&Math.hypot(p.x-X,p.y-Y)<r)f(q,p)}};buzz(14);
 if(id==='agua'||id==='tierra'||id==='monte'||id==='meteorito'){if((w.st||[]).some(i=>Math.hypot(tileX(i)-X,(tileY(i)-Y)*1.3)<40)){toast('Dejá libre la plaza de esa ciudad.');return}const r=id==='agua'?18:id==='monte'?22:id==='tierra'?17:14;w.ed.push({x:Math.round(X),y:Math.round(Y),r,k:id==='meteorito'?'crater':id});if(w.ed.length>240)w.ed.shift();CTX.k='';for(const z of zones.values())if(!z.live&&z.stp&&Math.abs(z.st.cx-X)<230&&Math.abs(z.st.cy-Y)<170)z.stp=0;dirtyRect(X-r*1.7,Y-r*1.7,X+r*1.7,Y+r*1.7);
  if(id==='meteorito'){sfx('impacto');buzz(300);Z.shake=1.6;Z.flash=.35;for(let i=0;i<16;i++)smoke(X+(rnd()-.5)*18,gH(X,Y)+2,Y+(rnd()-.5)*18,{s:6,gs:7,l:5,a:.75,c:i%3?'#5a524a':'#c06a2a',sp:30,vy:10});hit(60,q=>{colHurt(w,q,.8)});hito('meteoro')}else{sfx(id==='agua'?'agua':'sismo2');Z.shake=Math.max(Z.shake||0,.35);hito('terreno')}return}
 if(id==='rayo'){Z.bolts.push({x:ex,y:ey,t:.45});Z.flash=.25;sfx('trueno',1);buzz(60);hit(22,q=>colHurt(w,q,.3));return}
 if(id==='tornado'){for(let i=0;i<20;i++)smoke(X+(rnd()-.5)*20,gH(X,Y)+i*2,Y+(rnd()-.5)*20,{s:4,gs:4,l:4,a:.5,c:'#8a7a62',sp:18,vy:6});sfx('tornado');hit(50,q=>colHurt(w,q,.5));hito('tornado');return}
 if(id==='bendecir'||id==='comida'){let n=0;hit(40,q=>{n++;if(q.k!=='guerra')q.d+=8;for(const a of q.ps||[])if(rnd()<.4)a.bub={t:pick([`¡Gracias, ${S.god}!`,'¡Comida del cielo!','¡Un milagro!']),l:3}});sfx('bendicion');if(!n)toast('Aquí no hay nadie que lo reciba.');return}
 toast('Acercate a una ciudad para usar ese poder.')}
// un ejército o caravana golpeado por el cielo
function colHurt(w,q,k){const n0=q.n;q.n=Math.floor(q.n*(1-k));if(q.s)q.s*=1-k;const A=w.M.get(q.c);for(const a of q.ps||[])a.bub={t:pick(['¡El cielo nos castiga!','¡Corran!',`¡Es ${S.god}!`]),l:3};if(q.n<2){w.cols=w.cols.filter(x=>x!==q);if(selQ===q)selQ=null;if(A)clog(w,A,`${S.god} destruyó ${q.k==='guerra'?'un ejército':'un grupo'} en el camino`)}if(A){A.harm++;A.pop=Math.max(3,A.pop-(n0-q.n))}}

// ---- lo que camina entre ciudades ----
const pegB=new IL((()=>{const K=new Kit();K.cyl(0,0,0,.62,3.4,6,'#ffffff',{r2:.5});K.cyl(.7,.6,.2,.07,4.8,4,'#ffffff');return K.geo()})(),matN,{color:1,cap:240}),pegH=new IL((()=>{const K=new Kit();K.blob(0,4.1,0,.72,.8,.72,'#c98d5e',0,0);return K.geo()})(),matN,{cap:240});
const _pm=new Float32Array(16);
function peg(x,y,z,s,col){_pm.fill(0);_pm[0]=_pm[5]=_pm[10]=s;_pm[12]=x;_pm[13]=y;_pm[14]=z;_pm[15]=1;const i=pegB.add(_pm);pegB.im.instanceColor.array[i*3]=col.r;pegB.im.instanceColor.array[i*3+1]=col.g;pegB.im.instanceColor.array[i*3+2]=col.b;pegH.add(_pm)}
const WEAP=e=>e<1?'lanza0':e<4?'lanza1':e<7?'rifle':'fusil',MELEE=e=>e<1?'lanza0':e<2?'hacha0':e<5?'espada':e<7?'rifle':'fusil';
function mkSold(c,k,i,id){const e=era(c),r=rnd,kid=k==='colonos'&&i>2&&i%3===0,sx=k==='guerra'?(r()<.82?'m':'f'):r()<.5?'f':'m',b=(c.id*3)%8,a={id,name:'',fam:'',sex:sx,age:kid?7+r()*6|0:20+r()*24|0,x:0,y:0,dir:1,st:'walk',job:'march',carry:null,bub:null,in:0,mood:0,foes:[],tr:{k:0},temp:1,sk:SKIN[(b+(r()*3|0))%8],hr:HAIR[(b+(r()*4|0))%8],hs:sx==='f'?pick(['long','bun','pony']):pick(['short','short','curly']),beard:sx==='m'&&r()<.45,ht:r()<.3?1:0,wd:r()<.25?1:0,hat:null,tool:null};
 dress(a,c,e);if(k==='guerra'){const h=c.h;a.cl=e<1?hsl(h,45,36):hsl(h,58,e>=7?26:38);a.pa=e>=6?hsl(h,30,22):sh(a.cl,-30);a.role='guardia';a.hat=e<1?(i%3?'vincha':null):e<6?'casco':'gorra';a.tool=e>=6?(e>=7?'fusil':'rifle'):i%4===1&&e>=2&&e<6?'arco':i%2&&e>=2?'espada':WEAP(e)}
 else if(k==='colonos'){a.carry=kid||i%3===1?null:'bulto';a.hat=e>=1&&e<8&&i%2?'paja':null}else if(k==='peregrinos'){a.cl=['#efe4cc','#d8c39a','#b98a5a',hsl(c.h,30,62)][i%4];a.pa=sh(a.cl,-34);a.hat=e<8&&i%2?'capucha':null;a.tool=i%3===0?'baston':i===1&&e<8?'antorcha':null;a.carry=i%3===2?'flores':null}else if(k==='refugiados'){a.cl=['#6a5a48','#7a6a58','#5a5048','#84705a'][i%4];a.pa=sh(a.cl,-22);a.carry=i%3===1?null:'bulto';a.hat=i%4===2&&e<8?'capucha':null;if(i%3===2)a.age=6+r()*6|0}else if(k==='embajada')a.hat=i===1?(e<2?'plumas':e>=6?'copa':'corona'):null;return a}
function colFolk(w,q){const c=w.M.get(q.c),o=w.M.get(q.o);if(!q.ps)Object.defineProperties(q,{ps:{value:[],writable:true,enumerable:false},ds:{value:[],writable:true,enumerable:false},fa:{value:[],writable:true,enumerable:false}});
 if(q.ps.length!==q.n&&c){while(q.ps.length<q.n)q.ps.push(mkSold(c,q.k==='escaramuza'?'guerra':q.k,q.ps.length,9e5+q.id*64+q.ps.length));while(q.ps.length>q.n){const a=q.ps.pop();if(q.st==='batalla')q.fa.push(a)}}
 const m=q.st==='batalla'?q.m||0:0;if(q.ds.length!==m&&o){while(q.ds.length<m)q.ds.push(mkSold(o,'guerra',q.ds.length,9e5+q.id*64+32+q.ds.length));while(q.ds.length>m){const a=q.ds.pop();if(q.st==='batalla')q.fa.push(a)}}if(q.st!=='batalla'&&q.fa.length)q.fa.length=0}
const hWalk=(x,y)=>Math.max(gH(x,y),0);
function drawColumns(rd,w){pegB.n=pegH.n=0;const L=[],big=1+sst(170,900,cam.dist)*3.4,sd=rd*smul();let bud=Q.lod>100?70:Q.lod>50?46:26;
 for(const q of w.cols||[]){if(q.st==='choque')continue;const p=colPos(w,q);if(!p)continue;const d=Math.hypot(p.x-cam.x,p.y-cam.y);if(d>cam.dist*2+420)continue;_sp.center.set(p.x,6,p.y);_sp.radius=60;if(!_pf.intersectsSphere(_sp))continue;L.push([d,q,p])}
 L.sort((a,b)=>a[0]-b[0]);
 for(const[d,q,p]of L){const c=w.M.get(q.c),o=w.M.get(q.o);if(!c)continue;colFolk(w,q);const e=era(c),near=d<250&&cam.dist<230&&bud>0,col=colOf(c),P=q.P;q.near=near;
  const man=(a,x,y,hd,job,h,cl)=>{if(near&&bud>0){bud--;a.x=x-Z.ox;a.y=y-Z.oy;a.job=job;a.st=job==='march'?'walk':'work';a.hd0=hd;a.yo=h;if(a.bub&&(a.bub.l-=rd)<=0)a.bub=null;drawPerson(a,rd,0)}else peg(x,h==null?hWalk(x,y):h,y,.72*big,cl||col)};
  if(q.st==='batalla'){const gun=e>=5&&o&&era(o)>=5,dx=Math.sin(p.a),dz=Math.cos(p.a),t=U.uT.value,gap=gun?15:1.9;
   const side=(A,sg,cl,ee)=>A.forEach((a,i)=>{const cols=gun?7:5,row=i/cols|0,k=i%cols,lat=(k-(Math.min(cols,A.length-row*cols)-1)/2)*(gun?3.4:2.7)*Math.sqrt(big)+Math.sin(i*7.1+q.id)*.8,back=(gap+row*3.2+Math.sin(t*.8+i*2.1)*.7)*Math.sqrt(big),x=p.x-dx*sg*back+dz*lat,y=p.y-dz*sg*back-dx*lat;man(a,x,y,Math.atan2(dx*sg,dz*sg),row||gun||a.tool==='arco'?'tira':'lucha',null,cl);
    if(gun&&sd>0&&rnd()<sd*.5){smoke(x+dx*sg*2,hWalk(x,y)+4,y+dz*sg*2,{s:.7,gs:2,l:1.1,a:.6,c:'#d8d4ce',vx:dx*sg*4,vy:.8});if(near)lsrc(x+dx*sg*2.4,hWalk(x,y)+4,y+dz*sg*2.4,160,'#ffd890',26)}});
   side(q.ps,1,col,e);side(q.ds,-1,o?colOf(o):col,o?era(o):0);if(near)q.fa.slice(-10).forEach((a,i)=>{a.x=p.x-Z.ox+Math.sin(i*2.4+q.id)*(5+i);a.y=p.y-Z.oy+Math.cos(i*2.4+q.id)*(4+i*.8);a.job='march';a.st='idle';a.hd0=i*1.9;a.yo=null;drawPerson(a,rd,.8)});
   if(q.k==='guerra'&&q.b!=null&&!q.vs&&e>=2&&e<5)add3('cata',p.x-dx*24+dz*9,hWalk(p.x-dx*24+dz*9,p.y-dz*24-dx*9),p.y-dz*24-dx*9,p.a-Math.PI/2,.9*Math.sqrt(big));
   if(sd>0&&rnd()<sd*5)smoke(p.x+(rnd()-.5)*16,hWalk(p.x,p.y)+.6,p.y+(rnd()-.5)*16,{s:2.2,gs:2.6,l:2.6,a:.34,c:'#a08a66',vy:1.6,sp:5});
   if(near&&sd>0&&rnd()<sd*(gun?4:3))sfx(gun?'disparo':rnd()<.5?'yunque':'hacha',clamp(1.1-d/200,.05,1)*.7);if(q.ps[0])flagAt(p.x-dx*(gap+8),hWalk(p.x-dx*(gap+8),p.y-dz*(gap+8)),p.y-dz*(gap+8),.62*big,c);continue}
  if(!P)continue;const lead=q.k==='caravana'||q.k==='colonos'?14:0;
  if(q.k==='caravana'||q.k==='colonos'){const h=posOn(P,q.d);if(!h.w){const kd=e>=7?'bus':e>=6?'car':'cart',n=q.k==='caravana'?(e>=6?2:Math.min(3,1+(q.n>>1))):1;if(e>=1||q.k==='colonos')for(let i=0;i<n;i++){const g=posOn(P,Math.max(0,q.d-i*17));if(g.w)continue;const k=add3(e<1?'cart':kd,g.x,hWalk(g.x,g.y)+.1,g.y,g.a-Math.PI/2,.8*Math.sqrt(big));if(k>=0&&kd!=='cart'&&e>=6)PI_[kd].setColorAt(k,col)}}if(q.k==='caravana'&&e>=6&&!h.w)continue}
  // barcos en los tramos de agua: de a seis por barco
  const bk='b'+(e<2?0:e<6?1:e<8?2:3),per=e<2?3:6,nb_=Math.ceil(q.n/per);const onb=[];for(let i=0;i<nb_;i++){const g=posOn(P,Math.max(0,q.d-lead-i*per*1.2-2));onb.push(g.w?g:null);if(g.w){const s=.85*Math.sqrt(big);add3(bk,g.x,.1+Math.sin(U.uT.value*1.3+i)*.14,g.y,g.a-Math.PI/2,s);if(!i)flagAt(g.x,1.4*s,g.y,.42*s,c)}}
  q.ps.forEach((a,i)=>{const g=onb[i/per|0];if(g){const k=i%per,u=(k/per-.42)*7*Math.sqrt(big),s=(k%2?1:-1)*.8;man(a,g.x+Math.sin(g.a)*u+Math.cos(g.a)*s,g.y+Math.cos(g.a)*u-Math.sin(g.a)*s,g.a,'idle_',1.25);return}
   const war=q.k==='guerra',row=war?i/3|0:i,k=war?i%3-1:Math.sin(i*2.7+q.id)*1.1,h=posOn(P,Math.max(0,q.d-lead-row*(war?3.4:3.9)*Math.sqrt(big))),lt=k*(war?2.5:2)*Math.sqrt(big),x=h.x+Math.cos(h.a)*lt,y=h.y-Math.sin(h.a)*lt;if(h.w){return}man(a,x,y,h.a,'march',null);if(!i&&(war||q.k==='embajada'))flagAt(x+Math.cos(h.a)*1.2,hWalk(x,y),y-Math.sin(h.a)*1.2,.6*big,c)});
  if(near&&sd>0&&!posOn(P,q.d).w&&rnd()<sd*2.4){const h=posOn(P,Math.max(0,q.d-8));smoke(h.x,hWalk(h.x,h.y)+.4,h.y,{s:1.1,gs:1.4,l:1.8,a:.2,c:'#b09a74',vy:.8})}
  if(near&&sd>0&&rnd()<sd*.12&&q.ps.length){const a=pick(q.ps);if(!a.bub)a.bub={t:pick(q.k==='guerra'?['¡Uno, dos! ¡Uno, dos!','¡Por nuestra gente!','¿Falta mucho?','Mantengan la fila.']:q.k==='colonos'?['Detrás de esas colinas hay tierra buena.','¿Ya llegamos?','Allá vamos a empezar de nuevo.']:q.k==='refugiados'?['¿Falta mucho, mamá?','No mires atrás.','Ojalá nos dejen entrar.','Dejamos todo.']:q.k==='caravana'?['Traemos telas y sal.','Mejor no viajar de noche.']:['Venimos en son de paz.']),l:3}}}
 pegB.end();pegH.end()}
