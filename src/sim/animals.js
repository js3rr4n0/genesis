// Animales: presas, depredadores y domésticos.
const AN={deer:{n:'venado',hp:1,sp:5,run:15,food:1},reindeer:{n:'reno',hp:1.2,sp:5,run:14,food:1.2},rabbit:{n:'conejo',hp:.4,sp:4,run:16,food:.4},boar:{n:'jabalí',hp:2,sp:5,run:12,food:1.5,angry:1,dmg:.35},
 goat:{n:'cabra',hp:.8,sp:4,run:13,food:.8},camel:{n:'camello',hp:2,sp:4,run:10,food:2},monkey:{n:'mono',hp:.6,sp:6,run:16,food:.5},crab:{n:'cangrejo',hp:.3,sp:3,run:6,food:.3,shore:1},
 wolf:{n:'lobo',hp:1.6,sp:6,run:17,pred:1,dmg:.4,night:1,food:.8},bear:{n:'oso',hp:4.5,sp:4,run:14,pred:1,dmg:.75,food:3},jaguar:{n:'jaguar',hp:2.6,sp:6,run:19,pred:1,dmg:.65,food:1},
 snake:{n:'serpiente',hp:.4,sp:2,run:7,pred:1,dmg:.25,poison:1,food:.2,short:1},croc:{n:'cocodrilo',hp:4,sp:2,run:11,pred:1,dmg:.8,shore:1,food:2},shark:{n:'tiburón',hp:4,sp:6,run:15,pred:1,dmg:.9,swim:1},
 sheep:{n:'oveja',hp:.8,sp:3,run:8,dom:1,food:1},cow:{n:'vaca',hp:2,sp:2.5,run:6,dom:1,food:2},chick:{n:'gallina',hp:.2,sp:6,run:9,dom:1,food:.2},dog:{n:'perro',hp:1.2,sp:13,run:18,dom:1,dog:1,dmg:.5},cat:{n:'gato',hp:.6,sp:5,run:17,dom:1,food:.2}};
const BIO={pradera:{deer:3,rabbit:3,wolf:2,snake:1},bosque:{deer:3,rabbit:2,boar:2,wolf:2,bear:1},selva:{monkey:3,boar:2,jaguar:2,snake:2,croc:1},desierto:{camel:2,snake:3,rabbit:1},
 tundra:{reindeer:3,rabbit:2,wolf:3,bear:1},costa:{crab:4,deer:1,shark:1,snake:1},colinas:{goat:3,deer:2,wolf:1,bear:1}};
const NAMEART=k=>({snake:'una serpiente',shark:'un tiburón',crab:'un cangrejo',goat:'una cabra',sheep:'una oveja',cow:'una vaca',chick:'una gallina'}[k]||'un '+AN[k].n);
function spawnPt(A){if(A.swim){const d=Z.waves.filter(q=>deepAt(q[0],q[1]));if(!d.length)return null;const q=pick(d);return[q[0],q[1]]}
 if(A.shore){if(!Z.shore.length)return null;const s=pick(Z.shore);return[s.x,s.y]}
 for(let i=0;i<40;i++){const e=rnd()*4|0,x=e===0?4:e===1?SW-4:rnd()*SW,y=e===2?14:e===3?SH-4:14+rnd()*(SH-18);if(land(x,y))return[x,y]}return landPt()}
function mkAnimal(k,pt){const A=AN[k];return{k,x:pt[0],y:pt[1],tx:pt[0],ty:pt[1],t:rnd()*3,dir:1,ph:rnd()*4,hp:A.hp,hpMax:A.hp,h:rnd(),st:'wander',tgt:null,cd:0,dead:0}}
function animalTargets(c){const e=Z.e,T={},b=BIO[Z.biome]||BIO.pradera;
 for(const k in b){const A=AN[k];let n=b[k];if(A.pred&&k!=='snake'&&k!=='shark')n=Math.round((e>=7?0:e>=6?Math.min(1,n):n)*[0,1,1.7][CFG.pred]);if(!A.pred&&e>=7)n=Math.ceil(n/2);if(Z.extinct&&Z.extinct[k])n=0;T[k]=n+(Z.extraAn&&Z.extraAn[k]||0)}
 T.chick=e>=1&&e<=6?5:0;T.dog=e>=6?4:e>=1?2:0;T.cat=e>=6?3:e>=2?1:0;return T}
function animalsSync(c){farmSync(c);const T=animalTargets(c);
 for(const k in T){const have=Z.an.filter(a=>a.k===k&&!a.dead&&!a.fm).length;
  if(have<T[k]&&(AN[k].dom||rnd()<.35||!Z.an.some(a=>a.k===k))){const pt=AN[k].dom?[PX+(rnd()-.5)*30,PY+10]:spawnPt(AN[k]);if(pt){const q=mkAnimal(k,pt),m=CRIAN.has(k)&&rnd()<.3&&Z.an.find(o=>o.k===k&&!o.dead&&!(o.g<1));if(m){q.g=.15+rnd()*.3;q.mom=m;q.x=m.x+2;q.y=m.y+1}Z.an.push(q)}}
  if(have>T[k]+1){const i=Z.an.findIndex(a=>a.k===k&&!a.dead&&!a.fm&&a.st==='wander');if(i>=0)Z.an.splice(i,1)}}}
// ---- la vida tranquila: qué hace un animal cuando nadie lo corre ----
// ac: lo que está haciendo ahora · al: lo que va a hacer al llegar · du: su dueño · su: segundos de susto
const CRIAN=new Set(['deer','reindeer','goat','camel','boar','monkey','rabbit','wolf']),PACEN=new Set(['deer','reindeer','rabbit','goat','camel','sheep','cow','horse','llama','bufalo']);
const ANAC={pasta:'pastando',bebe:'tomando agua',echado:'descansando',duerme:'durmiendo',sienta:'mirando pasar la vida',rasca:'limpiándose',sacude:'sacudiéndose',juega:'jugando',mira:'atento a todo',pica:'picoteando',escarba:'revolviendo la tierra',nada:'nadando',acecha:'al acecho'};
const anHace=q=>{const m=q.du!=null&&byId(q.du);return q.tc?'arriba de un techo':ANAC[q.ac]||(m?`con ${m.name}`:'tranquilo')};
const anQuieto=(q,ac,t,mi)=>{q.ac=ac;q.t=t;q.tx=q.x;q.ty=q.y;q.al=null;q.mi=mi};
function anVa(q,x,y,al,t,mi){q.mi=null;q.m2=mi;q.tx=x;q.ty=y;q.al=al||null;q.ac=null;q.t=t||Math.hypot(x-q.x,y-q.y)/(AN[q.k].sp*.75)+1}
function anRumbo(q,A,c){const k=q.k,r=rnd(),nt=Z.dark>.35,malo=Z.wx==='storm',pas=PACEN.has(k),cria=q.g!=null&&q.g<.6,come=pas?'pasta':k==='boar'||k==='pig'?'escarba':k==='chick'||k==='duck'?'pica':'mira';
 if(q.tc){const b=q.tc;q.tc=null;q.x=b.x;q.y=b.y+3}
 if(q.mom&&(!cria||q.mom.dead||!Z.an.includes(q.mom)))q.mom=null;
 if(q.mom){const m=q.mom;if(Math.hypot(m.x-q.x,m.y-q.y)>5.5||r<.25)return anVa(q,m.x+(rnd()-.5)*5,m.y+1+(rnd()-.5)*3,nt?'duerme':r<.12?'juega':'mira',2.5+rnd()*2);return nt?anQuieto(q,'duerme',5+rnd()*5):anQuieto(q,m.ac==='echado'?'echado':r<.62?'juega':come,1.6+rnd()*2.6)}
 // el perro anda con su dueño y lo espera en la puerta
 if(A.dog){let m=q.du!=null&&byId(q.du);if(!m){const L=Z.ppl.filter(a=>!a.in&&a.age>=5);if(L.length){m=nearest(L,q);q.du=m.id}}if(!m)return anQuieto(q,'echado',3);
  if(m.in||m.jail){const h=homeOf(m);if(h&&Math.hypot(h.x+4-q.x,h.y+2-q.y)>3)return anVa(q,h.x+4,h.y+2,nt?'duerme':'echado');return anQuieto(q,nt?'duerme':'echado',4+rnd()*4)}
  if(Math.hypot(m.x-q.x,m.y-q.y)>7||m.st==='walk')return anVa(q,m.x+(q.ph-2)*1.7,m.y+1.4+q.ph*.3,'mira',.45);return anQuieto(q,r<.4?'sienta':r<.6?'mira':r<.72?'rasca':r<.9?'juega':'echado',1.8+rnd()*3)}
 // el gato va a lo suyo: techos, sol y paseos de noche
 if(k==='cat'){if(r<.34){const L=Z.bld.filter(b=>b.ty==='home'&&b.prog>=1&&!b.ruin&&!(b.burn>0)&&b.e<7&&Math.hypot(b.x-q.x,b.y-q.y)<90);if(L.length){const b=pick(L);q.tb=b;return anVa(q,b.x,b.y+2,'sube')}}if(r<.62)return anVa(q,q.x+(rnd()-.5)*50,Math.max(PY-30,Math.min(PY+50,q.y+(rnd()-.5)*30)),'sienta');return anQuieto(q,r<.8&&!nt?'duerme':r<.9?'rasca':'sienta',5+rnd()*9)}
 if(q.pen){const p=q.pen;if(nt&&r<.8||malo)return anQuieto(q,'duerme',7+rnd()*8);if(r<.1)return anVa(q,p.x-7.6+rnd()*3.4,p.y-7.6,'bebe',0,Math.PI);if(r<.2)return anVa(q,p.x+4.6+rnd()*2.8,p.y-6.6,come,0,Math.PI);if(r<.5)return anVa(q,p.x-7.6+rnd()*15.2,p.y-7.4+rnd()*5.8,come);return anQuieto(q,r<.72?come:r<.86?'echado':r<.92?'rasca':r<.96&&k==='horse'?'juega':'mira',4+rnd()*6)}
 if(k==='chick'||k==='duck'){if(nt&&r<.85)return anQuieto(q,'duerme',7+rnd()*7);if(k==='duck'&&r<.3&&Z.shore.length){const s=nearest(Z.shore,q);if(Math.hypot(s.x-q.x,s.y-q.y)<80)return anVa(q,s.wx+(s.wx-s.x),s.wy+(s.wy-s.y),'nada')}if(r<.62)return anVa(q,q.x+(rnd()-.5)*20,q.y+(rnd()-.5)*10,'pica');return anQuieto(q,r<.9?'pica':'mira',2+rnd()*3)}
 // salvajes: cada especie anda junta, detrás del primero
 const G=Z.an.find(o=>o.k===k&&!o.fm&&!o.dead&&!(o.g<.6))||q,noct=A.night||k==='bear'&&!nt,lej=(x,y)=>!Z.bld.some(b=>FLAT[b.ty]&&Math.abs(b.x-x)<15&&Math.abs(b.y-6-y)<13);
 if(!A.swim&&!A.shore&&!A.short){if(nt&&!noct&&r<.7&&lej(q.x,q.y))return anQuieto(q,'duerme',8+rnd()*9);if(malo&&r<.7){const L=Z.trees.filter(t=>t.k!=='rock'&&t.hp>0&&Math.abs(t.x-q.x)<45&&Math.abs(t.y-q.y)<45);if(L.length){const s=nearest(L,q);if(Math.hypot(s.x-q.x,s.y-q.y)>5)return anVa(q,s.x+(rnd()-.5)*5,s.y+2.5,'echado')}return anQuieto(q,'echado',5)}
  if(r<.13&&Z.shore.length){const s=nearest(Z.shore,q);if(Math.hypot(s.x-q.x,s.y-q.y)<80)return anVa(q,s.x,s.y,'bebe')}
  if(r<.5&&lej(q.x,q.y))return anQuieto(q,r<.36?(A.pred||k==='monkey'?(r<.25?'echado':'sienta'):come):r<.42?'echado':r<.46?'rasca':k==='monkey'||r>.48?'juega':'mira',3.5+rnd()*5.5)}
 else if(A.shore&&k==='croc'&&r<.7)return anQuieto(q,'echado',8+rnd()*8);else if(k==='snake'&&r<.4)return anQuieto(q,'echado',5+rnd()*5);
 const al=A.swim||A.shore&&k!=='croc'?null:A.pred||k==='monkey'?'mira':come,ju=q!==G&&!A.shore&&!A.swim&&!A.short&&k!=='bear'&&k!=='jaguar',gx0=ju?G.tx:q.x,gy0=ju?G.ty:q.y,ax=ju?(A.pred?34:19):70,ay=ju?(A.pred?26:13):50;
 for(let i=0;i<10;i++){const tx=gx0+(rnd()-.5)*ax,ty=gy0+(rnd()-.5)*ay;if(okPos(A,tx,ty)&&(i>6||A.swim||A.shore||lej(tx,ty)))return anVa(q,tx,ty,al)}q.t=1}
function okPos(A,x,y){if(A.swim)return wat(x,y)&&deepAt(x,y);if(A.shore)return true;return land(x,y)||(Z.iceAmt>.6&&wat(x,y))}
function hurtPerson(w,c,a,q,dmg){a.hp-=dmg*(.6+rnd()*.6);a.mood-=.2;for(let i=0;i<6;i++)Z.parts.push({x:a.x,y:a.y,h:6,vx:(rnd()-.5)*18,vy:-rnd()*12,l:.5,c:'#b01818',s:1,g:30});
 sfx('mordida');emo(a,'!');a.bub={t:pick(['¡Auxilio!','¡Me muerde!','¡Aaay!']),l:2};if(AN[q.k].poison&&rnd()<.6)a.sick=1;
 if(a.hp<=0){const cause=`atacad${gx(a,'o','a')} por ${NAMEART(q.k)}`;bio(a,cause);die(a,cause);evt(w,c,`${a.name} ${a.fam} murió ${cause}`);q.h=0;q.st='wander';q.tgt=null;q.full=12;
  Z.ppl.forEach(o=>{if(!o.in&&Math.hypot(o.x-q.x,o.y-q.y)<90){o.mood-=.3;if(!o.bub)o.bub={t:pick([`¡${AN[q.k].n[0].toUpperCase()+AN[q.k].n.slice(1)}! ¡Corran!`,'¡Lo mató!','¡Cuidado!']),l:3}}})}}
function damageAnimal(w,c,q,dmg,by){q.hp-=dmg;for(let i=0;i<5;i++)Z.parts.push({x:q.x,y:q.y,h:5,vx:(rnd()-.5)*16,vy:-rnd()*10,l:.4,c:'#b01818',s:1,g:30});
 if(q.hp<=0){q.dead=25;q.st='dead';const A=AN[q.k];if(by){if(A.pred){bio(by,`mató ${NAMEART(q.k)}`);by.mood+=.4;by.bub={t:pick([`¡Maté al ${A.n}!`,'¡Lo logré!','¡Ya no nos va a molestar!']),l:3};if(q.k==='bear'||q.k==='jaguar')evt(w,c,`${by.name} ${by.fam} mató ${NAMEART(q.k)}`)}}
  Z.hunted=(Z.hunted||{});Z.hunted[q.k]=(Z.hunted[q.k]||0)+1}
 else if(by&&(A2(q).pred||A2(q).angry||A2(q).dog===undefined&&false)){q.tgt=by;q.st='chase'}
 else if(!A2(q).pred){q.st='flee';q.t=3}}
const A2=q=>AN[q.k];
function shoot(w,c,a,q){const gun=Z.e>=4&&has(c,19),bow=Z.e>=2;Z.proj=Z.proj||[];
 const hit=rnd()<(gun?.75:bow?.6:.5)+a.tr.iq*.15,dmg=gun?2.2:Z.e>=3?1.2:.8;Z.proj.push({x:a.x,y:a.y-8,tx:q.x,ty:q.y-4,t:0,T:gun?.12:.35,k:gun?'b':bow?'a':'s',hit,q,dmg,by:a});
 if(gun){for(let i=0;i<5;i++)Z.parts.push({x:a.x+a.dir*5,y:a.y,h:8,vx:a.dir*6+(rnd()-.5)*4,vy:-3,l:1,c:'#cfcfcf',s:2,g:0,sm:1})}}
function projStep(rd,w,c){if(!Z.proj)return;for(const pr of Z.proj){pr.t+=rd;if(pr.t>=pr.T&&!pr.done){pr.done=1;if(pr.hit&&!pr.q.dead)damageAnimal(w,c,pr.q,pr.dmg,pr.by)}}Z.proj=Z.proj.filter(pr=>pr.t<pr.T+.15)}
function animalsStep(sd,w,c){
 for(const b of Z.bolts)if(!b.an){b.an=1;for(const q of Z.an)if(!q.dead&&Math.hypot(q.x-b.x,q.y-b.y)<55){q.su=1.2+rnd();q.sux=b.x;q.suy=b.y}}
 for(const q of Z.an.slice()){const A=AN[q.k];
  if(q.dead>0){q.dead-=sd;if(q.dead<=0)Z.an.splice(Z.an.indexOf(q),1);continue}
  q.t-=sd;q.cd-=sd;if(q.full>0)q.full-=sd;q.h+=sd*.012;
  if(q.esq>0)q.esq-=sd;if(q.g<1&&!q.fm)q.g=Math.min(1,q.g+sd*.003);
  const ci=cellOf(q.x|0,q.y|0);if(ci>=0&&Z.fg[ci]>.2&&!A.swim){q.hp-=sd*.5;q.su=1.6;q.sux=q.x-(rnd()-.5)*8;q.suy=q.y-(rnd()-.5)*8;if(q.hp<=0){q.dead=20;q.st='dead';continue}}
  // susto: un rayo, el fuego o tu dedo. Corre para el otro lado
  if(q.su>0){q.su-=sd;q.t=0;q.ac=q.al=null;q.tc=null;q.st='flee';const d=Math.hypot(q.x-q.sux,q.y-q.suy)||1,nx=q.x+(q.x-q.sux)/d*A.run*sd,ny=q.y+(q.y-q.suy)/d*A.run*sd;if(q.pen?Math.abs(nx-q.pen.x)<8.5&&ny>q.pen.y-8.5&&ny<q.pen.y-1.2:okPos(A,nx,ny)){q.x=nx;q.y=ny}else{q.sux=q.x-(q.suy-q.y)*.7+(rnd()-.5);q.suy=q.y+(q.sux-q.x)*.7}continue}
  // perros: defienden
  if(q.k==='wolf'&&Z.dark>.35&&q.st==='wander'&&rnd()<sd*.02){q.howl=2.5;sfx('aullido')}if(q.howl>0)q.howl-=sd;
  if(A.dog){const pr=Z.an.find(o=>AN[o.k].pred&&!o.dead&&!AN[o.k].swim&&Math.hypot(o.x-q.x,o.y-q.y)<60);if(pr){q.st='chase';q.tgt=pr;q.ac=q.al=null;q.t=0}else if(q.st==='chase'&&(!q.tgt||q.tgt.dead)){q.st='wander';q.tgt=null}}
  // depredadores eligen presa
  if(A.pred&&CFG.pred>0&&q.st!=='chase'&&q.st!=='attack'&&!(q.full>0)&&q.h>1.3&&(!A.night||Z.dark>.15||q.h>2.2)){
   let best=null,bd=A.short?30:A.swim?70:95;for(const a of Z.ppl){if(a.in||a.held||a.jail)continue;if(A.swim&&!onWater(a))continue;if(A.shore&&!wat(a.x,a.y)&&!Z.shore.some(s=>Math.hypot(s.x-a.x,s.y-a.y)<6))continue;
    const d=Math.hypot(a.x-q.x,a.y-q.y)*(a.age<14||a.age>Z.lifespan-12?.7:1);if(d<bd){bd=d;best=a}}
   if(!best&&!A.swim){for(const o of Z.an){if(o===q||o.dead||AN[o.k].pred||AN[o.k].dog)continue;const d=Math.hypot(o.x-q.x,o.y-q.y);if(d<bd*.8){bd=d;best=o}}}
   if(best){q.tgt=best;q.st='chase';q.ac=q.al=null;q.sig=A.swim||A.short||A.night?0:2.4}}
  if((q.st==='chase'||q.st==='attack')&&q.tgt){const g=q.tgt,isP=!!g.name,gone=isP?(!Z.ppl.includes(g)||g.in||g.jail):(g.dead||!Z.an.includes(g));
   if(gone||(isP&&A.swim&&!onWater(g))){q.tgt=null;q.st='wander'}
   else{const dx=g.x-q.x,dy=g.y-q.y,d=Math.hypot(dx,dy);q.dir=dx<0?-1:1;
    if(d>5){const aca=q.sig>0&&d>45;if(aca)q.sig-=sd;q.ac=aca?'acecha':null;const sp=A.run*sd*(aca?.4:1),nx=q.x+dx/d*sp,ny=q.y+dy/d*sp;if(okPos(A,nx,ny)||A.shore){q.x=nx;q.y=ny}else{q.tgt=null;q.st='wander'}q.st='chase';
     if(isP&&d<45&&!g.alarm){g.alarm=1;emo(g,'!');if(!g.bub)g.bub={t:`¡${A.n[0].toUpperCase()+A.n.slice(1)}!`,l:2}}}
    else{q.st='attack';if(q.cd<=0){q.cd=1.3;if(isP){hurtPerson(w,c,g,q,(A.dmg||.3)*.7);if(rnd()<.3&&Z.ppl.includes(g)){q.st='wander';q.tgt=null;q.full=6;q.t=0}}else{damageAnimal(w,c,g,A.dmg||.5,null);if(g.dead){q.full=15;q.h=0;q.st='wander';q.tgt=null}}}}}
   continue}
  // presas huyen
  if(!A.pred&&!A.dom&&!q.fm){const thr=Z.ppl.find(a=>!a.in&&(a.job==='hunt'||a.st==='walk')&&Math.hypot(a.x-q.x,a.y-q.y)<(a.job==='hunt'?26:12))||Z.an.find(o=>AN[o.k].pred&&!o.dead&&Math.hypot(o.x-q.x,o.y-q.y)<35);
   if(thr){const d=Math.hypot(q.x-thr.x,q.y-thr.y)||1,nx=q.x+(q.x-thr.x)/d*A.run*sd,ny=q.y+(q.y-thr.y)/d*A.run*sd;if(okPos(A,nx,ny)){q.x=nx;q.y=ny}q.dir=q.x>thr.x?1:-1;q.st='flee';q.ac=q.al=null;q.t=0;continue}
   const fld=Z.bld.find(b=>b.ty==='field'&&b.g>.3&&Math.hypot(b.x-q.x,b.y-6-q.y)<14);if(fld&&rnd()<sd*.5){fld.g=Math.max(0,fld.g-.05);if(rnd()<.1){const f=Z.ppl.find(a=>!a.in&&a.age>=14&&Math.hypot(a.x-q.x,a.y-q.y)<80);if(f)f.bub={t:`¡Ese ${A.n} se come la cosecha!`,l:2.5}}}}
  q.st='wander';if(q.cria>0)q.cria-=sd;
  if(q.t<=0)anRumbo(q,A,c);if(q.tc)continue;
  const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy),sp=(A.dog?Math.min(A.sp,3+d*1.1):A.sp)*sd;
  if(d>sp){let nx=q.x+dx/d*sp,ny=q.y+dy/d*sp;if(!q.pen&&!A.swim){const b=anMuro(nx,ny);if(b&&!anMuro(q.x,q.y)){nx=q.x+(q.x<b.x?-1:1)*sp;ny=q.y;if(anMuro(nx,ny)){nx=q.x;ny=q.y+(dy<0?-1:1)*sp}}}if(okPos(A,nx,ny)||A.dom||q.fm){q.x=nx;q.y=ny;q.dir=dx<0?-1:1}else q.t=0}
  else if(q.al){const al=q.al;if(al==='sube'){const b=q.tb;q.tb=null;if(b&&Z.bld.includes(b)&&b.prog>=1){anQuieto(q,rnd()<.55?'duerme':'sienta',14+rnd()*16);q.tc=b;q.x=b.x+1.5;q.y=b.y-6}else q.t=0}else anQuieto(q,al,A.dog?.8:(al==='pasta'?5:3)+rnd()*5,q.m2)}}
 anSepara(sd);Z.ppl.forEach(a=>{if(a.alarm&&rnd()<sd*.3)a.alarm=0})}
// los que andan sueltos rodean las casas en vez de atravesarlas
const anMuro=(x,y)=>Z.bld.find(b=>!FLAT[b.ty]&&b.prog>.2&&x>b.x-7&&x<b.x+7&&y<b.y-.8&&y>b.y-11.5);
// que no se encimen: cada uno corre un poco al de al lado
const anR=q=>Math.min(1.9,.45+AN[q.k].hp*.75)*(q.g<1?.45+.55*q.g:1);
function anSepara(sd){const L=Z.an,mv=(q,x,y)=>{if(q.pen){x=Math.max(q.pen.x-8.2,Math.min(q.pen.x+8.2,x));y=Math.max(q.pen.y-8.4,Math.min(q.pen.y-1.2,y))}else if(!okPos(AN[q.k],x,y)&&!isDom(q))return;q.x=x;q.y=y;if(q.ac){q.tx=x;q.ty=y}};
 for(let i=L.length-1;i>0;i--){const a=L[i];if(a.dead||a.tc||a.st!=='wander')continue;for(let j=i-1;j>=0;j--){const b=L[j],dx=b.x-a.x,dy=b.y-a.y;if(dx>3.8||dx<-3.8||dy>3.8||dy<-3.8||b.dead||b.tc||b.st!=='wander')continue;const d=Math.hypot(dx,dy)||.01,R=(anR(a)+anR(b))*(a.mom===b||b.mom===a?.75:1);if(d>=R)continue;const k=Math.min(.5,sd*1.6)*(R-d)/d,wa=a.ac==='duerme'||a.ac==='echado'?.12:1,wb=b.ac==='duerme'||b.ac==='echado'?.12:1,w=wa+wb;mv(a,a.x-dx*k*wa/w,a.y-dy*k*wa/w);mv(b,b.x+dx*k*wb/w,b.y+dy*k*wb/w)}}}
// reacción de la gente ante peligros (se llama desde think)
function dangerReact(a,c){if(a.age<5)return false;
 const pr=Z.an.find(q=>AN[q.k].pred&&!q.dead&&!AN[q.k].swim&&(q.st==='chase'||q.st==='attack')&&Math.hypot(q.x-a.x,q.y-a.y)<55);
 if(pr){const brave=a.age>=16&&a.age<Z.lifespan-12&&(a.tr.brave>.45||a.role==='guardia'||(has(c,3)&&a.tr.brave>.3));
  if(brave){a.job='fightA';a.obj=pr;go(a,pr.x,pr.y,.6);if(!a.bub)a.bub={t:pick([`¡Fuera de aquí, ${AN[pr.k].n}!`,'¡Yo me encargo!','¡Protejan a los niños!']),l:2.5};return true}
  a.job='flee';const d=Math.hypot(a.x-pr.x,a.y-pr.y)||1,h=homeOf(a);if(h&&Math.hypot(h.x-a.x,h.y-a.y)<120){a.job='shelter';go(a,h.x,h.y+1,4)}else go(a,a.x+(a.x-pr.x)/d*60,a.y+(a.y-pr.y)/d*40,.5);return true}
 const ci=cellOf(a.x|0,a.y|0);let near=false;if(Z.fireN){for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const j=ci+dy*GW+dx;if(j>=0&&j<Z.fg.length&&Z.fg[j]>.15){near=true;break}}}
 if(near){const well=Z.bld.find(b=>b.ty==='well'&&b.prog>=1),src=well?{x:well.x+5,y:well.y+2}:nearest(Z.shore,a);
  if(a.age>=14&&src&&rnd()<.4+a.tr.brave*.5){let bi=-1,bd=1e9;for(let i=0;i<Z.fg.length;i++)if(Z.fg[i]>0){const d=Math.hypot((i%GW)*8+4-a.x,(i/GW|0)*8+4-a.y);if(d<bd){bd=d;bi=i}}
   if(bi>=0){a.job='water';a.obj={x:(bi%GW)*8+4,y:(bi/GW|0)*8+4,cell:bi,burn:1};a.ph=0;go(a,src.x,src.y,1);return true}}
  a.job='flee';const q=landPt();go(a,q[0],q[1],.5);if(!a.bub)a.bub={t:'¡Incendio!',l:2};return true}
 return false}

const rangeOf=c=>Z.e>=4&&has(c,19)?40:Z.e>=2?22:12;
