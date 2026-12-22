// Paso de simulación de la ciudad visible (lo que ocurre en cada cuadro).

function townStep(rd,w,c){
 const sd=rd*smul();
 if(c.trans){if(!Z.asc){Z.asc=1;Z.banner={t:`Los ${c.name} trascendieron. Se van de tu mundo.`,l:14,k:'era'};sfx('coro');hito('trasciende');Z.ppl.forEach(a=>{a.st='ascend';a.in=0;a.fh=0;a.al=2+Math.random()*3;a.bub=Math.random()<.4?{t:pick([`Adiós, ${S.god}`,'Somos libres','Gracias','Nos vemos afuera']),l:4}:null})}
  Z.ppl.forEach(a=>{a.fh=(a.fh||0)+rd*9;a.al-=rd*.35;if(a.bub&&(a.bub.l-=rd)<=0)a.bub=null});Z.ppl=Z.ppl.filter(a=>a.al>0)}
 else{
  Z.acc+=rd;if(Z.acc>1){Z.acc=0;sync(w,c,0)}
  Z.lifeT+=sd;if(Z.lifeT>8){Z.lifeT=0;lifeYear(w,c)}
  if(sd>0){for(const a of Z.ppl.slice())upd(a,sd,c,w);actoStep(sd);separate(sd);flyStep(sd);fuegoEv(sd,w,c);floodStep(sd,w,c);aguaStep(sd,w,c);ballStep(sd);faithStep(sd,w,c);legStep(sd,w,c);envStep(sd,w,c);animalsStep(sd,w,c)}
  projStep(rd,w,c);
  if(sd>0){elStep(sd,w,c);riotStep(sd,w,c);if(Z.siege&&((Z.siege.t-=sd)<=-2)){const s=siegePt();for(let i=0;i<3;i++)marca('armas',s[0]+(i-1)*9,s[1]-4+rnd()*8,.9);Z.siege=null}if(Z.elR&&(Z.elR.t-=rd)<=0)Z.elR=null}
  if(Z.reb){Z.reb.t-=sd;if(Z.reb.t<=0)resolveReb(w,c)}}
 Z.t=w.clk;if(sd>0)wxStep(sd);
 const ph=(Z.t%100)/100,sun=Math.sin(ph*Math.PI*2);Z.dark=sun<0?Math.min(.68,-sun*1.2):0;Z.sun=sun;Z.ph=ph;
 const T_=Z.trees;for(let i=0;i<T_.length;i++){const t=T_[i];if(t.sh>0)t.sh-=sd;if(t.hp<=0&&(t.rg-=sd)<=0){t.hp=3;t.fall=0;t.grow=.05}if(t.burn>0)burnStep(t,sd)}
 for(let i=0;i<Z.bld.length;i++)if(Z.bld[i].burn>0)burnStep(Z.bld[i],sd);
 if(Z.rain){Z.rain.t-=rd;const rn=Z.rain;Z.bld.concat(Z.trees).forEach(o=>{if(o.burn>0&&Math.hypot(o.x-rn.x,o.y-rn.y)<70)o.burn=Math.max(0,o.burn-rd*.6)});Z.bld.forEach(b=>{if(b.ty==='field'&&Math.hypot(b.x-rn.x,b.y-rn.y)<70)b.g=Math.min(1,b.g+rd*.12)});if(rn.t<=0)Z.rain=null}
 Z.bld.forEach(b=>{if(b.ty==='field'&&b.prog>=1)cropGrow(b,sd,c);if(b.ty==='pad'){b.rk+=sd;if(b.rk>34)b.rk=0}});
 vehicles(sd,c);
 for(const q of Z.parts){q.x+=q.vx*rd;q.y+=(q.vz||0)*rd;q.h-=q.vy*rd;q.vy+=q.g*rd;q.l-=rd;if(q.h<0){q.h=0;q.vx*=.5;q.vz=(q.vz||0)*.5;q.vy=0}}
 Z.parts=Z.parts.filter(q=>q.l>0);if(Z.parts.length>420)Z.parts.splice(0,Z.parts.length-420);
 Z.bolts.forEach(b=>b.t-=rd);Z.bolts=Z.bolts.filter(b=>b.t>0);
 if(Z.fest>0&&rnd()<rd*6)confettiOne();
 fxStep(rd,c);
 if(Z.banner&&(Z.banner.l-=rd)<=0)Z.banner=Z.bq.shift()||null}
function confettiOne(){Z.parts.push({x:PX+(rnd()-.5)*60,y:PY+(rnd()-.5)*40,h:26,vx:(rnd()-.5)*10,vz:(rnd()-.5)*10,vy:4,l:3,c:pick(['#ff6fa0','#ffd76a','#7fe0ff','#7fff9f','#ff8a3a']),s:1,g:3,cf:1})}
function vehicles(sd,c){
 Z.nv-=sd;if(Z.nv<=0&&Z.veh.length<26&&!Z.fl){Z.nv=2.5+Math.random()*5;const d=Math.random()<.5?1:-1,e=Z.e;
  if(e===6&&rnd()<.24)Z.veh.push({k:'tranvia',x:d>0?Z.rx0+5:Z.rx1-5,y:d>0?RY+8:RY+3,v:d*15});else if(e>=6)Z.veh.push(e>=7&&Math.random()<.2?{k:'bus',x:d>0?Z.rx0+5:Z.rx1-5,y:d>0?RY+8:RY+3,v:d*24,c:'#e8b020'}:{k:'car',x:d>0?Z.rx0+5:Z.rx1-5,y:d>0?RY+8:RY+3,v:d*(30+rnd()*12),c:pick(['#c8372d','#2f6fb0','#e6e6e6','#e8b83a','#3a8a4a','#222428'])});
  else if(has(c,9)&&e>=2&&rnd()<.7)Z.veh.push({k:'cart',x:d>0?Z.rx0+5:Z.rx1-5,y:RY+6,v:d*9});
  if(has(c,26)&&Math.random()<.3)Z.veh.push({k:'plane',x:-300,y:Math.random()*SH,v:62,h:95+rnd()*25});
  if(e>=8&&Math.random()<.7)Z.veh.push({k:'fly',x:d>0?-200:SW+200,y:20+Math.random()*(SH-40),v:d*34,ph:Math.random()*6,h:34+rnd()*26,c:pick(['#e84a4a','#f2c83a','#3ac8f2','#f2f2f2'])});
  if(e<=7&&Z.wx!=='storm'&&Math.random()<.6){const n=3+rnd()*5|0,y=rnd()*SH,h=34+rnd()*26;for(let i=0;i<n;i++)Z.veh.push({k:'bird',x:-120-Math.abs(i-(n>>1))*7,y:y+(i-(n>>1))*6,v:19,h:h+rnd()*2,ph:rnd()*6})}}
 for(const v of Z.veh){const tierra=RODA.has(v.k);if(!tierra){v.x+=v.v*sd;continue}if(!v.r)vehRuta(v);vehPaso(v,sd)}
 Z.veh=Z.veh.filter(v=>RODA.has(v.k)?!v.fin||v.s>.03:v.x>-360&&v.x<SW+360);
 Z.boats.forEach(b=>{const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),sp=(Z.e>=6?9:4.5)*sd*(Z.iceAmt>.5?0:1);if(d<2||Math.random()<sd*.02){const q=pick(Z.waves);if(q){b.tx=q[0];b.ty=q[1]}return}const nx=b.x+dx/d*sp,ny=b.y+dy/d*sp;if(wat(nx,ny)){b.x=nx;b.y=ny;b.hd=Math.atan2(dx,dy)}else{const q=pick(Z.waves);if(q){b.tx=q[0];b.ty=q[1]}}})}

// ---- carros y autos: siguen la calle, doblan al llegar al borde, pegan la vuelta donde termina y frenan si alguien cruza ----
const RODA=new Set(['car','bus','cart','tranvia','rover']);
function vehRuta(v){const d=v.v>0?1:-1,ln=k=>v.k==='cart'?RY+5.5+k*1.6:k>0?RY+8:RY+3,A=rutaFuera(-d,ln(d)).slice(0,5).reverse(),L=A.length?A.slice():[[d>0?Z.rx0+6:Z.rx1-6,ln(d)]],sale=s=>rutaFuera(s,ln(s)).slice(0,6);
 v.x=L[0][0];v.y=L[0][1];v.s=A.length?1:.05;L.shift();const B=sale(d);if(B.length)L.push(...B);else{const x=d>0?Z.rx1-7:Z.rx0+7;L.push([x-d*6,ln(d)],[x,RY+5.5],[x-d*6,ln(-d)]);const C=sale(-d);if(C.length)L.push(...C);else L.push([d>0?Z.rx0+9:Z.rx1-9,ln(-d)])}
 v.r=L;v.a=d>0?0:Math.PI;v.v=Math.abs(v.v)}
function vehPaso(v,sd){if(sd<=0)return;if(v.fin){v.s-=sd*1.4;return}if(v.s<1)v.s=Math.min(1,v.s+sd*.9);if(Z.fl&&floodD(v.x,v.y)>.9)return;const q=v.r[0];if(!q){v.fin=1;return}
 const dx=q[0]-v.x,dy=q[1]-v.y,D=Math.hypot(dx,dy)||.01,ux=dx/D,uy=dy/D;let f=1;for(const a of Z.ppl){if(a.in||a.fly>0)continue;const ax=a.x-v.x,ay=a.y-v.y,al=ax*ux+ay*uy;if(al>1&&al<9&&Math.abs(ax*uy-ay*ux)<2.3){f=.06;break}}
 if(f>.5)for(const o of Z.veh){if(o===v||!RODA.has(o.k))continue;const ax=o.x-v.x,ay=o.y-v.y,al=ax*ux+ay*uy;if(al>1&&al<11&&Math.abs(ax*uy-ay*ux)<2.2&&Math.cos((o.a||0)-(v.a||0))>.3){f=.15;break}}
 v.pc=f<.5?(v.pc||0)+sd:0;if(v.pc>7)f=.6;v.f=(v.f==null?1:v.f)+(f-(v.f==null?1:v.f))*Math.min(1,sd*4);const sp=v.v*v.f*sd*(D<8&&v.r.length>1?.7:1);if(D<=sp+.4){v.r.shift();if(typeof enVista==='function'&&!enVista(v)&&(v.x<-20||v.x>SW+20))v.r.length=0}else{v.x+=ux*sp;v.y+=uy*sp}
 const w=Math.atan2(-uy,ux);let da=w-v.a;da=Math.atan2(Math.sin(da),Math.cos(da));v.a+=da*Math.min(1,sd*7)}
