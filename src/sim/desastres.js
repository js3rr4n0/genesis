// Desastres que avanzan de a poco: incendios por etapas e inundaciones con agua que sube, corre y se retira.

// ---------- fuego ----------
// qué tan fácil prende cada construcción según la época: cuero y paja, adobe, madera, ladrillo, hormigón y vidrio
const FLAM=[1,.95,.75,.7,.65,.6,.45,.28,.14,.1];
const flam=o=>o.ty?FLAM[o.e]||.5:.85;
const secoF=()=>clamp(dryness(),.05,1.6);
// prende algo desde una chispa. v: qué tan avanzado empieza (0 a 1)
function prende(o,v){if(!o||o.ty&&(FLAT[o.ty]||o.prog<.3)||!o.ty&&!(o.hp>0&&o.hp<99)||floodD(o.x,o.y)>.6)return false;const n=!(o.burn>0);o.burn=clamp((o.burn||0)+(v||.03),0,.7);if(n)o.bt=0;return n}
// una casa o un árbol en llamas. De la chispa al incendio completo pasa cerca de un minuto; después se consume y puede contagiar
function burnStep(o,sd){const dr=secoF(),f=flam(o),moja=Z.wx==='rain'||Z.wx==='storm';o.bt=(o.bt||0)+sd;
 if(!moja)o.burn=Math.min(1,o.burn+sd*(.007+.032*o.burn)*(.5+.5*f)*(.55+.45*dr)*(o.ty?1:1.35));
 if(o.ty){if(o.burn>.5){o.prog=Math.max(.02,o.prog-sd*.021*(o.burn-.3));o.ch=Math.min(1,(o.ch||0)+sd*.03)}if(o.prog<=.02){o.burn=0;o.ruin=1;o.hu=26;puff(o.x,o.y-6,'#555555',20,3);marca('ruinas',o.x,o.y-1,.8);tizna(o.x,o.y-4,13);if(Z.fev)Z.fev.r++}}
 else if(o.burn>=1&&(o.bq=(o.bq||0)+sd)>16){o.hp=0;o.rg=110;o.burn=0;o.fall=0;o.char=1;o.bq=0;if((Z.mk||[]).filter(m=>m.k==='tronco').length<14)marca('tronco',o.x,o.y,.85);tizna(o.x,o.y,8)}
 // el viento lleva brasas a lo que está cerca
 if(o.burn>.5&&!moja&&Math.random()<sd*.052*(o.burn-.15)*dr){const R=o.ty?30:15,wd=Z.wind;let tot=0;const L=[];for(const t of Z.bld.concat(Z.trees)){if(t===o||t.burn>0||(t.ty?t.prog<.3||FLAT[t.ty]:!(t.hp>0&&t.hp<99)))continue;const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy);if(d>R)continue;const q=flam(t)*(1+1.8*Math.max(0,(dx*wd.x+dy*wd.y)/(d||1)))/(1+d*.05);tot+=q;L.push([t,q])}
  if(L.length){let r=Math.random()*tot,t=L[0][0];for(const q of L){r-=q[1];if(r<=0){t=q[0];break}}if(Math.random()<.25+.75*flam(t))prende(t,.03)}}
 if(o.burn>.3&&rnd()<sd*1.6*o.burn)Z.parts.push({x:o.x+(rnd()-.5)*8,y:o.y-4,h:8+rnd()*8,vx:Z.wind.x*(8+rnd()*9)+(rnd()-.5)*5,vz:Z.wind.y*9+(rnd()-.5)*5,vy:-7-rnd()*6,l:2+rnd()*1.4,c:'#ffa040',s:.55,g:3.2,gl:1});
 if(o.burn>.08&&rnd()<sd*.5)Z.ppl.forEach(a=>{if(!a.in&&!a.bub&&!a.ac&&Math.hypot(a.x-o.x,a.y-o.y)<18&&Math.random()<.35)a.bub={t:pick(o.burn<.25?['¿Sienten ese olor?','¡Sale humo de ahí!','¡Fuego! ¡Todavía es chico!']:['¡Fuego!','¡Traigan agua!','¡Se quema!','¡Va a pasar a la otra casa!']),l:2.2}})}
// pasto y arbustos: la llama crece, se consume y pasa despacio a lo que tiene al lado, sobre todo a favor del viento
function pastoStep(sd){const dr=secoF(),wd=Z.wind;let nb=0;
 for(let i=0;i<GW*GH;i++){const v=Z.fg[i];if(v<=0){if(Z.burnt[i]>0){Z.burnt[i]=Math.max(0,Z.burnt[i]-sd*.0021);Z.fuel[i]=Math.min(FUEL[Z.cell[i]],Z.fuel[i]+sd*.004)}continue}nb++;
  Z.fg[i]=Math.min(1,v+sd*(v<.25?.028:.055)*(.5+.5*dr));Z.fuel[i]-=sd*(.004+.024*v);if(dr<.2)Z.fg[i]-=sd*.12;else if(v<.22&&rnd()<sd*.03/dr)Z.fg[i]=0;
  if(Z.fuel[i]<=0||Z.fg[i]<=0){if(v>.3)Z.burnt[i]=1;Z.fg[i]=0;if(v>.3)Z.fuel[i]=0;continue}
  const x=i%GW,y=i/GW|0;if(v>.4)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const j=ny*GW+nx;if(Z.fg[j]>0||Z.fuel[j]<.12)continue;
   const wf=.55+Math.max(0,dx*wd.x+dy*wd.y)*1.7;if(rnd()<sd*.05*v*Z.fuel[j]*dr*wf*(dx&&dy?.6:1))Z.fg[j]=.04}
  if(v>.5&&rnd()<sd*.16){const cx=x*8+4,cy=y*8+4;for(const t of Z.trees)if(!(t.burn>0)&&Math.abs(t.x-cx)<6&&Math.abs(t.y-cy)<6&&rnd()<.5)prende(t,.03);for(const b of Z.bld){if(!FLAT[b.ty]&&!(b.burn>0)&&Math.abs(b.x-cx)<10&&b.y-cy<8&&b.y-cy>-6&&rnd()<flam(b)*.4)prende(b,.03);if(b.ty==='field'&&Math.abs(b.x-cx)<12&&Math.abs(b.y-6-cy)<8)b.g=Math.max(0,b.g-.3)}}}
 if(nb&&!Z.fireN)sfx('fuego');Z.fireN=nb;
 for(const t of Z.trees)if(t.burn>.35&&rnd()<sd*.05)igniteAt(t.x,t.y-2,.04);
 for(const b of Z.bld){if(b.hu>0)b.hu-=sd;if(b.burn>.55&&rnd()<sd*.03)igniteAt(b.x+(rnd()-.5)*12,b.y+2,.04);if(b.burn>.1&&b.ty==='home')Z.ppl.forEach(a=>{if(a.in&&homeOf(a)===b&&!a.jail){a.in=0;a.st='idle';a.bub={t:'¡Fuego! ¡Salgan todos!',l:3};a.mood-=.2}})}}
// el incendio como noticia, y los bomberos
function fuegoEv(sd,w,c){const L=Z.bld.filter(b=>b.burn>.06),E=Z.fev;
 if(!E&&L.length){const b=L[0];Z.fev={t:0,r:0,m:L.length,q:0};let n=bName(b).toLowerCase();if(b.ty==='home'){const d=Z.ppl.find(a=>a.age>20&&homeOf(a)===b);n=d?`la casa de los ${d.fam}`:'una casa'}else n=/^(el|la|los|las) /.test(n)?n:(/(a|ad|ión)$/.test(n.split(' ')[0])?'la ':'el ')+n;evt(w,c,`Se incendia ${n}`);sfx('campana',.5)}
 else if(E){E.t+=sd;E.m=Math.max(E.m,L.length);if(L.length>=4&&!E.g){E.g=1;news_('incendio',`Gran incendio en ${Z.city.n}`,`Las llamas ya tomaron ${L.length} construcciones y el viento las empuja`,{w,ci:Z.ci,c,x:Z.ox+L[0].x,y:Z.oy+L[0].y})}
  if(!L.length&&!(Z.fireN>2)){E.q+=sd;if(E.q>4){if(E.t>12)evt(w,c,E.r?`Se apagó el incendio. Se perdi${E.r>1?`eron ${E.r} construcciones`:'ó una construcción'}`:'Apagaron el incendio a tiempo');Z.fev=null}}else E.q=0}
 bomberos(sd,L)}
function bomberos(sd,L){let B=Z.bomb;if(!B){if(Z.e<6||!L.length||Z.fl||(Z.bombT=(Z.bombT||0)+sd)<5)return;Z.bombT=0;const b=L[0],s=b.x>PX?1:-1,x0=s>0?Z.rx1-6:Z.rx0+6;B=Z.bomb={x:x0,y:RY+5.5,rp:ruta_(x0,RY+5.5,b.x,b.y+9),s:0,ph:0,o:b,hd:s>0?-1:1,sx:x0,t:0};B.len=largo_(B.rp);sfx('alarma',.6)}
 B.t+=sd;if(B.ph===0||B.ph===2){B.s+=sd*30*Math.min(1,.25+B.t*.6)*Math.min(1,.25+(B.len-B.s)/22);const q=enRuta(B.rp,B.s);B.x=q[0];B.y=q[1];B.a=Math.atan2(q[2],q[3]);if(B.s>=B.len-.6){if(B.ph===2){Z.bomb=null;return}B.ph=1;B.t=0}}
 else{const o=B.o;if(!(o.burn>0)||!Z.bld.includes(o)&&!Z.trees.includes(o)||o.burn>0&&Math.hypot(o.x-B.x,o.y-B.y)>46){const n=Z.bld.concat(Z.trees).filter(q=>q.burn>0&&(q.ty||q.burn>.15));const m=n.length?nearest(n,B):null;if(!m){B.w=(B.w||0)+sd;if(B.w>4){B.ph=2;B.s=0;B.t=0;B.rp=ruta_(B.x,B.y,B.sx,RY+5.5);B.len=largo_(B.rp)}return}B.w=0;B.o=m;if(Math.hypot(m.x-B.x,m.y-B.y)>34){B.ph=0;B.s=0;B.t=0;B.rp=ruta_(B.x,B.y,m.x,m.y+9);B.len=largo_(B.rp)}return}
  o.burn=Math.max(0,o.burn-sd*(Z.e>=8?.085:.058));for(let k=0;k<2;k++)if(rnd()<sd*26){const t=.75+rnd()*.12,h1=hgt(o)*.6,dx=o.x-B.x+(rnd()-.5)*3,dy=(o.ty?o.y-6:o.y)-B.y+(rnd()-.5)*3;Z.parts.push({x:B.x,y:B.y,h:5,vx:dx/t,vz:dy/t,vy:-(h1-5+.5*30*t*t)/t,l:t,c:'#bfe4ff',s:.8,g:30})}
  const ci=cellOf(B.o.x|0,B.o.y|0);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const j=ci+y*GW+x;if(j>=0&&j<Z.fg.length&&Z.fg[j]>0)Z.fg[j]=Math.max(0,Z.fg[j]-sd*.12)}}}

// ---------- inundación ----------
// Z.fl: lv nivel del agua, top hasta dónde llega, u dirección de la corriente, fr avance del frente, k: 'rio' | 'lluvia' | 'mar'
const altZ=(x,y)=>typeof groundH==='function'?groundH(x,y):fieldH(x+Z.ox,y+Z.oy);
const FLR=300,sua_=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function flL(z,x,y){const F=z.fl;if(!F)return-9;const dx=x-PX,dy=y-PY,d=Math.hypot(dx,dy),s=dx*F.u[0]+dy*F.u[1],q=(s-F.fr+F.sf*.9)/9;return F.lv-9*sua_(FLR*.72,FLR,d)-9*sua_(F.fr-F.sf,F.fr+F.sf,s)+F.ola*Math.exp(-q*q)}
// profundidad del agua de la crecida en un punto de la ciudad activa
function floodD(x,y){const F=Z.fl;if(!F||F.lv<-5)return 0;const l=flL(Z,x,y);return l<=0?0:Math.max(0,l-altZ(x,y))}
function inunda(w,c,k,dep){if(!Z||Z.fl||(Z.iceAmt||0)>.5||Z.asc)return false;const L=[];for(let y=PY-70;y<=PY+90;y+=16)for(let x=PX-150;x<=PX+150;x+=20){const h=altZ(x,y);if(h>.3)L.push(h)}if(L.length<20)return false;L.sort((a,b)=>a-b);const base=L[L.length>>1];
 let ux=Z.wind.x,uy=Z.wind.y;const ws=Z.waves.length?Z.waves:null;if(ws){let sx=0,sy=0;for(const q of ws){sx+=q[0];sy+=q[1]}ux=PX-sx/ws.length;uy=PY-sy/ws.length}const m=Math.hypot(ux,uy)||1;ux/=m;uy/=m;
 const mar=k==='mar',T=dep||(mar?4.4:k==='rio'?2.5:2);Z.fl={k,base,top:base+T,lv:mar?base+T:base-2.6,u:[ux,uy],fr:mar?-FLR-20:-FLR*.8,sf:mar?15:70,ola:mar?4.2:0,ph:0,t:0,m:0,mx:new Float32Array(24*16),bo:[],de:[],dead:0};
 if(!mar){Z.wx='storm';Z.wxT=Math.max(Z.wxT,60)}Z.warnFl=0;if(Z.acto)actoEnd(Z.acto,1);Z.aq=null;Z.riot=null;Z.fest=0;
 const T1=mar?`Una ola gigante entra en ${Z.city.n}`:k==='rio'?`Se desbordó el agua en ${Z.city.n}`:`No para de llover en ${Z.city.n}`;evt(w,c,mar?'Una ola gigante viene hacia la ciudad':k==='rio'?'El agua se desborda y entra en la ciudad':'Llueve sin parar y las calles se inundan',1);news_('inundacion',T1,mar?'Todos corren hacia arriba':'El agua sube y la gente busca techo',{w,ci:Z.ci,c});
 say(Z.ppl.filter(a=>!a.in),mar?['¡El mar! ¡Corran!','¡Suban! ¡Suban!','¡Una ola!']:['¡Sube el agua!','¡A los techos!','¡Agarren a los chicos!'],3.2,.5);for(const a of Z.ppl)if(a.bub)a.bub.f=1;sfx(mar?'sismo':'agua',.9);if(mar)sfx('alarma',.6);
 for(let i=0;i<14;i++)Z.fl.de.push({x:PX+(rnd()-.5)*220,y:PY+(rnd()-.5)*140,k:i%3,a:rnd()*6,s:.7+rnd()*.5});return true}
// a dónde va cada uno: techo de una casa, piso alto o terreno que queda seco
function refugio(a){const F=Z.fl;if(!F.alto){F.alto=[];for(let y=12;y<SH-8;y+=12)for(let x=12;x<SW-8;x+=12)if(altZ(x,y)>F.top+.3&&land(x,y)&&!bldAt(x,y,3))F.alto.push([x,y])}
 const H=Z.bld.filter(b=>!FLAT[b.ty]&&b.prog>=.8&&!(b.burn>0)&&b.e>=1&&hgt(b)>7&&hgt(b)<(Z.e>=6?80:34)&&(b.rn||0)<(b.ty==='home'?4:6));const h=H.length?nearest(H,a):null,p=F.alto.length?F.alto.reduce((m,q)=>Math.hypot(q[0]-a.x,q[1]-a.y)<Math.hypot(m[0]-a.x,m[1]-a.y)?q:m):null;
 const dh=h?Math.hypot(h.x-a.x,h.y-a.y):1e9,dp=p?Math.hypot(p[0]-a.x,p[1]-a.y):1e9;if(p&&dp<dh*1.3)return{x:p[0]+(rnd()-.5)*9,y:p[1]+(rnd()-.5)*9};
 if(h){h.rn=(h.rn||0)+1;const dentro=Z.e>=6&&a.id%3>0;return{b:h,in:dentro?1:0,k:h.rn-1,x:h.x+(rnd()-.5)*4,y:h.y+1.5}}
 // sin techos firmes: lo más alto que haya
 if(!F.max){let m=-9;for(let y=20;y<SH-12;y+=10)for(let x=20;x<SW-12;x+=10){const q=altZ(x,y);if(q>m&&land(x,y)&&!bldAt(x,y,3)){m=q;F.max=[x,y]}}}const q=F.max||[PX,PY];return{x:q[0]+(rnd()-.5)*26,y:q[1]+(rnd()-.5)*20}}
function sueltaRef(a){if(a.rf&&a.rf.b)a.rf.b.rn=Math.max(0,(a.rf.b.rn||0)-1);if(a.rf&&a.rf.in)a.in=0;a.rf=null;a.tc=null;a.fw=0}
// una persona durante la crecida. true: el agua manda y no hace otra cosa
function flPers(a,dt,c,w){const F=Z.fl;if(!F){if(a.rf||a.tc)sueltaRef(a);return false}if(a.rf&&a.bub&&!a.bub.f)a.bub=null;if(a.tc&&a.tc.v)return true;
 const D=floodD(a.x,a.y),seco=F.ph===2&&F.lv<F.base+.25;
 if(seco&&D<.45){if(a.rf){const b=a.rf.b;if(a.tc&&b){a.x=b.x+(rnd()-.5)*5;a.y=b.y+3}sueltaRef(a);a.st='idle';a.job=null;if(rnd()<.3)a.bub={f:1,t:pick(['Ya bajó.','Cuánto barro…','Se llevó todo.','Hay que empezar a limpiar.','Estamos vivos.']),l:3}}return false}
 if(a.jail&&a.in)return true;
 if(!a.rf&&D<.25&&F.k!=='mar'&&F.lv<F.base-1.1+((a.id*37)%10)*.22)return false;
 if(!a.rf){if(a.in&&!a.jail){const h=homeOf(a);if(h&&floodD(h.x,h.y)<.5&&F.k!=='mar')return true;if(h){a.x=h.x;a.y=h.y+2}a.in=0}if(a.boat)boatOff(a);a.gi=0;a.dk=0;a.carry=null;a.obj=null;a.path=null;a.rf=refugio(a);a.st='walk';a.job='flee'}
 const r=a.rf;if(r.ok){a.st='work';if(r.b){a.job=r.in?'rest':'techo';if(!Z.bld.includes(r.b)||r.b.prog<.4){sueltaRef(a);return true}}else a.job='techo';if(!a.bub&&!a.in&&rnd()<dt*.05)a.bub={f:1,t:pick(F.ph<2?['¡Auxilio!','¡Acá arriba!','Sigue subiendo…','¿Dónde está mamá?','¡Manden un bote!',`¡${S.god}, que pare!`]:['Está bajando.','Ya falta poco.','Miren la calle…']),l:2.6};return true}
 const dx=r.x-a.x,dy=r.y-a.y,d=Math.hypot(dx,dy),alt=a.age<13?1.9:2.9,sp=(D<.3?14:D<alt?8.5-D:a.swim?4.6:2.6)*(a.age>60?.75:1);
 if(d<1.4){r.ok=1;if(r.b){const q=typeof techoPts==='function'?(L=>L[r.k%L.length])(techoPts(r.b)):{dx:0,dz:0,y:hgt(r.b)};a.tc=r.in?null:{b:r.b,h:q.y};a.x=r.b.x+q.dx;a.y=r.b.y-6+q.dz;if(r.in){a.in=1;a.st='idle'}}a.fw=0;return true}
 let p=null;if(d>14){if((a.pT=(a.pT||0)-dt)<=0||a.path===undefined){a.path=route(a.x,a.y,r.x,r.y,1);a.pT=2}while(a.path&&a.path.length&&Math.hypot(a.path[0][0]-a.x,a.path[0][1]-a.y)<2.4)a.path.shift();p=a.path&&a.path[0]}
 const tx_=p?p[0]:r.x,ty_=p?p[1]:r.y,m=Math.hypot(tx_-a.x,ty_-a.y)||1;a.x+=(tx_-a.x)/m*sp*dt;a.y+=(ty_-a.y)/m*sp*dt;a.st='walk';a.job='flee';a.run=D<.3;if(Math.abs(tx_-a.x)>.4)a.dir=tx_<a.x?-1:1;
 if(D>.8){a.x+=F.u[0]*dt*Math.min(3,D*.7);a.y+=F.u[1]*dt*Math.min(3,D*.7);a.wet=1}
 if(D>alt){a.fw=(a.fw||0)+dt;if(!a.bub&&rnd()<dt*.4)a.bub={f:1,t:pick(['¡Me lleva el agua!','¡Ayuda!','¡No hago pie!']),l:2};if(a.fw>(a.swim?16:6)/(F.k==='mar'?1+Math.max(0,(F.km||1)-.9)*1.6:1)&&rnd()<dt*(a.swim?.02:.075)*(F.k==='mar'?1.5+Math.max(0,(F.km||1)-.9)*4.5:1)){F.dead++;die(a,'por la inundación')}}else a.fw=Math.max(0,(a.fw||0)-dt);return true}
function floodStep(sd,w,c){if(Z.tsu>0&&(Z.tsu-=sd)<=0){Z.tsu=0;inunda(w,c,'mar')}
 const F=Z.fl;if(!F)return;F.t+=sd;const mar=F.k==='mar';
 if(F.ph===0){if(mar){F.fr+=sd*34;F.ola=4.2*(1-sua_(120,260,F.fr));if(F.fr>FLR+30){F.ph=1;F.t=0;F.ola=0}}else{F.fr=Math.min(FLR+90,F.fr+sd*26);F.lv+=sd*(F.top-F.base+2.6)/30;if(F.lv>=F.top){F.lv=F.top;F.ph=1;F.t=0}}}
 else if(F.ph===1){F.lv=F.top+Math.sin(F.t*.4)*.12;if(!mar&&F.t>4&&Z.wx==='storm'&&!F.ll){F.ll=1;Z.wx='rain';Z.wxT=40}if(F.t>(mar?14:26)||F.ya){F.ph=2;F.t=0;if(!mar){Z.wx='rain';Z.wxT=9}evt(w,c,'El agua empieza a bajar')}}
 else{F.lv-=sd*(F.ya?.26:mar?.12:.085);if(F.lv<F.base-3.2){finFlood(w,c);return}}
 F.ck=(F.ck||0)+sd;if(F.ck>1){const dt=F.ck;F.ck=0;for(let j=0;j<16;j++)for(let i=0;i<24;i++){const d=floodD(i*16+8,j*16+8),k=j*24+i;if(d>F.mx[k])F.mx[k]=d}
  for(const b of Z.bld){const d=floodD(b.x,b.y);if(d>.8){if(b.burn>0)b.burn=Math.max(0,b.burn-dt*.4);if(b.ty==='field'){b.g=Math.max(0,b.g-dt*.08)}else if(!FLAT[b.ty])b.fd=(b.fd||0)+dt*d*(mar?2.4:1)}}
  if(Z.fireN)for(let i=0;i<Z.fg.length;i++)if(Z.fg[i]>0&&floodD((i%GW)*8+4,(i/GW|0)*8+4)>.3)Z.fg[i]=0;if(F.lv>F.base+1)Z.stock.food=Math.max(0,Z.stock.food-dt*.35);Z.wet=1}
 for(const q of F.de){q.x+=F.u[0]*sd*(F.ph===0?5:1.8)+Math.sin(Z.t*.5+q.a)*sd*.6;q.y+=F.u[1]*sd*(F.ph===0?5:1.8);q.a+=sd*.2;if(Math.hypot(q.x-PX,q.y-PY)>190){q.x=PX-F.u[0]*150+(rnd()-.5)*160;q.y=PY-F.u[1]*110+(rnd()-.5)*110}}
 botes(sd,F)}
// botes que van techo por techo y llevan gente a un lugar seco
function botes(sd,F){const n=Z.e<1?0:Z.e<4?1:Z.e<7?2:3;if(F.ph>0||F.lv>F.base+1.2)while(F.bo.length<n){const P=Z.ppl.filter(a=>a.age>=17&&a.age<60&&!a.held&&!a.jail&&!(a.tc&&a.tc.v)&&a.id!==Z.gov.l),a=P.find(q=>q.role==='guardia')||P.find(q=>q.of==='pescador')||P[0];if(!a)break;sueltaRef(a);const b={x:PX-F.u[0]*90+(rnd()-.5)*60,y:PY-F.u[1]*60+(rnd()-.5)*40,hd:0,r:a.id,p:[],t:0};a.in=0;a.tc={v:b};a.rf={x:b.x,y:b.y,ok:1};F.bo.push(b)}
 for(const b of F.bo){b.t-=sd;const R=byId(b.r);if(!R){b.x=b.y=-999;continue}let T=null;const lleno=b.p.length>=3;if(!lleno){const H=Z.bld.filter(q=>q.rn>0&&Z.ppl.some(a=>a.tc&&a.tc.b===q)&&!F.bo.some(o=>o!==b&&o.h===q));if(H.length)T=nearest(H,b);b.h=T}if(!T){const d=F.sd||(F.sd=F.alto&&F.alto.length?F.alto[0]:(Z.bld.find(q=>['temple','hospital','cuartel','store'].includes(q.ty)&&q.prog>=1)?(q=>[q.x,q.y])(Z.bld.find(q=>['temple','hospital','cuartel','store'].includes(q.ty)&&q.prog>=1)):[PX,PY-30]));T=b.p.length?{x:d[0],y:d[1]-9,fin:1}:{x:PX+Math.sin(Z.t*.13+b.r)*70,y:PY+Math.cos(Z.t*.1+b.r)*42}}
  const dx=T.x-b.x,dy=(T.fin?T.y+16:T.ty?T.y+7:T.y)-b.y,d=Math.hypot(dx,dy),sp=Z.e>=6?15:9;if(d>3){b.x+=dx/d*sp*sd;b.y+=dy/d*sp*sd;const th=Math.atan2(dx,dy);let q=th-b.hd;q=Math.atan2(Math.sin(q),Math.cos(q));b.hd+=q*Math.min(1,sd*2.4)}
  else if(T.fin){for(const id of b.p){const a=byId(id);if(a){sueltaRef(a);a.x=T.x+(rnd()-.5)*8;a.y=T.y+12+rnd()*3;a.rf={x:a.x,y:a.y,ok:1,in:1};a.in=1;a.st='idle'}}b.p=[]}
  else if(T.ty&&b.t<=0){const a=Z.ppl.filter(q=>q.tc&&q.tc.b===T).sort((p,q)=>p.age-q.age)[0];if(a){T.rn=Math.max(0,T.rn-1);a.rf={x:b.x,y:b.y,ok:1};a.tc={v:b};b.p.push(a.id);b.t=2.2;R.bub={f:1,t:pick(['¡Dame la mano!','¡Subí, dale!','¡Primero los chicos!','¡Hay lugar para uno más!']),l:2.4};if(!a.bub)a.bub={f:1,t:'¡Gracias!',l:2}}}
  const fx=Math.sin(b.hd),fy=Math.cos(b.hd),pon=(a,k)=>{if(!a)return;a.x=b.x+fx*k;a.y=b.y+fy*k;a.st='work';a.job=k<-1.5?'remo':'bote';a.in=0;a.look=[a.x+fx*9,a.y+fy*9]};pon(R,-2.4);b.p.forEach((id,i)=>pon(byId(id),-.7+i*1.5))}}
function finFlood(w,c){const F=Z.fl;Z.fl=null;for(const a of Z.ppl){if(a.rf||a.tc){sueltaRef(a);if(a.job==='techo'||a.job==='bote'||a.job==='remo'||a.job==='flee'){a.st='idle';a.job=null}}}let R=0;for(const b of Z.bld){b.rn=0;const f=b.fd||0;b.fd=0;if(f<20||b.prog<1)continue;const q=f*(b.e<2?.0042:b.e<4?.0026:b.e<6?.0012:.0004);if(rnd()<q*.8){b.prog=.12+rnd()*.25;b.ruin=1;b.hu=0;R++}else if(rnd()<q*2.4)b.prog=.72+rnd()*.2}Z.flCd=260;Z.agua=0;
 if(Z.wear)for(let y=0;y<64;y++)for(let x=0;x<96;x++){const d=F.mx[Math.min(15,y>>2)*24+Math.min(23,x>>2)];if(d>.4)Z.wear[y*96+x]=Math.max(Z.wear[y*96+x],120+Math.min(110,d*40)*(.6+rnd()*.4))}
 evt(w,c,F.dead?`Bajó el agua. Murieron ${F.dead} ${F.dead>1?'personas':'persona'} y el agua se llevó ${R?R+(R>1?' casas':' casa'):'muchas cosas'}`:R?`Bajó el agua. Se llevó ${R} ${R>1?'casas':'casa'}, pero están vivos`:'Bajó el agua. Quedó barro por todos lados, pero están vivos',1);c.pop*=1-Math.min(.12,F.dead*.012)}
// cuándo pasa sola: mucha lluvia seguida, más fácil cerca del agua
function aguaStep(sd,w,c){if(Z.flCd>0)Z.flCd-=sd;const r=Z.wx==='storm'?1:Z.wx==='rain'?.45:-.4;Z.agua=clamp((Z.agua||0)+sd*r,0,60);if(!Z.fl&&!(Z.flCd>0)&&Z.agua>24&&Z.wx==='storm'&&!Z.siege&&rnd()<sd*.011*(Z.shore.length?1.4:.45)*(Z.biome==='desierto'?.15:Z.biome==='selva'?1.5:1)*DRM())inunda(w,c,Z.shore.length?'rio':'lluvia')}
// un terremoto cerca del mar puede traer una ola
function tsunami(w,c){if(Z.fl||Z.tsu>0||Z.waves.length<40)return false;Z.tsu=9;evt(w,c,'El mar se retira de la orilla…',1);say(Z.ppl.filter(a=>!a.in),['¿A dónde se fue el agua?','¡Corran, corran!','El mar se fue…'],3.4,.5);return true}
