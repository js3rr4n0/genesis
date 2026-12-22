// Poderes de dios: qué hace cada uno al tocar el mapa y los desastres que provocan.
const POWERS=[
 {id:'comida',g:'vida',n:'Comida',d:'Hace caer alimento',i:'food'},
 {id:'bendecir',g:'vida',n:'Bendecir',d:'Cura, repara y da paz',i:'halo'},
 {id:'emparejar',g:'vida',n:'Emparejar',d:'Unir a dos adultos',i:'heart'},
 {id:'arbol',g:'vida',n:'Árboles',d:'Plantar un bosquecito',i:'tree'},
 {id:'animales',g:'vida',n:'Animales',d:'Elegí una especie',i:'paw'},
 {id:'gente',g:'vida',n:'Más gente',d:'Nacen niños',i:'baby',now:1},
 {id:'inspirar',g:'vida',n:'Inspirar',d:'Una idea a quien toques',i:'bulb'},
 {id:'senal',g:'vida',n:'Señal',d:'Que te vean en el cielo',i:'eye',now:1},
 {id:'lluvia',g:'clima',n:'Lluvia',d:'Riega y apaga incendios',i:'rain'},
 {id:'sol',g:'clima',n:'Sol',d:'Despeja el cielo',i:'sun',now:1},
 {id:'tormenta',g:'clima',n:'Tormenta',d:'Truenos y relámpagos',i:'storm',now:1},
 {id:'nieve',g:'clima',n:'Nieve',d:'Cubre todo de blanco',i:'snow',now:1},
 {id:'niebla',g:'clima',n:'Niebla',d:'Nadie ve lejos',i:'fog',now:1},
 {id:'helar',g:'clima',n:'Helar agua',d:'Se puede caminar encima',i:'ice',now:1},
 {id:'calor',g:'clima',n:'Calor',d:'Derrite hielo y nieve',i:'heat',now:1},
 {id:'hora',g:'clima',n:'Día o noche',d:'Mueve el sol',i:'moon',now:1},
 {id:'agua',g:'tierra',n:'Crear agua',d:'Lagos y ríos',i:'drop'},
 {id:'tierra',g:'tierra',n:'Crear tierra',d:'Rellena el agua',i:'land'},
 {id:'monte',g:'tierra',n:'Montaña',d:'Levanta roca',i:'peak'},
 {id:'rayo',g:'castigo',n:'Rayo',d:'Fulmina e incendia',i:'bolt',bad:1},
 {id:'fuego',g:'castigo',n:'Fuego',d:'El viento lo propaga',i:'fire',bad:1},
 {id:'meteorito',g:'castigo',n:'Meteorito',d:'Deja un cráter',i:'meteor',bad:1},
 {id:'tornado',g:'castigo',n:'Tornado',d:'Levanta gente y árboles',i:'tornado',bad:1},
 {id:'inundacion',g:'castigo',n:'Inundación',d:'El agua sube y corre',i:'wave',bad:1,now:1},
 {id:'terremoto',g:'castigo',n:'Terremoto',d:'Derrumba casas',i:'quake',bad:1,now:1},
 {id:'plaga',g:'castigo',n:'Plaga',d:'Enferma al pueblo',i:'virus',bad:1,now:1}];
POWERS.push({id:'expandir',g:'mundo',n:'Agrandar',d:'Barrios nuevos donde toques',i:'home'},{id:'alianza',g:'mundo',n:'Alianza',d:'Con el país más cercano',i:'shield',now:1},{id:'union',g:'mundo',n:'Unir países',d:'Dos aliados se vuelven uno',i:'heart',now:1},{id:'independencia',g:'mundo',n:'País nuevo',d:'Se separa una ciudad',i:'flag',now:1},{id:'conquista',g:'mundo',n:'Conquista total',d:'Van por todo el mundo',i:'crown',now:1,bad:1});
const PGROUPS=[['vida','Vida'],['mundo','Países'],['clima','Clima'],['tierra','Terreno'],['castigo','Castigos'],['regalos','Saberes']];
let tool=null,species='deer';
const curCiv=()=>{const w=cw();return sel!=null?w.M.get(sel):null};
function shielded(c){if(has(c,36)){c.harm++;FX={cid:c.id,ci:Z.ci,g:{f:'shield'},t:0};toast(`Los ${c.name} ya no pueden ser dañados por ${S.god}.`);sfx('escudo');return true}return false}
function say(l,t,life=3,prob=1){l.forEach(a=>{if(!a.in&&rnd()<prob)a.bub={t:Array.isArray(t)?pick(t):t,l:life}})}
const around=(x,y,r)=>Z.ppl.filter(a=>!a.in&&Math.hypot(a.x-x,a.y-y)<r);
function bldAt(x,y,pad=0){return Z.bld.find(b=>Math.abs(b.x-x)<9+pad&&y<b.y+2+pad&&y>b.y-14-pad)}
function quake(w,c){if(shielded(c))return;Z.shake=2.4;sfx('sismo');buzz(200);c.harm++;Z.bld.forEach(b=>{if(rnd()<.35&&!FLAT[b.ty]){b.prog=Math.min(b.prog,.3);b.ruin=1;puff(b.x,b.y-6,'#a89a80',14,4)}});say(Z.ppl,['¡La tierra se mueve!','¡Aaah!','¡Corran!'],3);evt(w,c,'Un terremoto sacudió la ciudad',1);for(let i=0;i<4;i++){const q=landPt();marca('grieta',q[0],q[1],.8+rnd()*.5)}hito('sismo')}
function tornado(w,c,x,y){if(shielded(c))return;const an=Math.atan2(PY-y,PX-x);Z.tor={x,y,vx:Math.cos(an)*17,vy:Math.sin(an)*17,t:16};c.harm++;sfx('tornado');say(Z.ppl,['¡Un tornado!','¡A cubierto!','¡Corran!'],3,.7);evt(w,c,'Un tornado cruza la ciudad',1);hito('tornado')}
function useNow(id){const w=cw(),c=curCiv();if(!Z||!c||Z.asc)return;if(miracle(id))return;buzz(18);if(paisPoder(id,w,c))return;
 const G2=f=>{give(w,c,GIFTS.find(g=>g.f===f))};
 if(id==='gente')G2('pop');else if(id==='senal')G2('sign');else if(id==='plaga'){G2('plague');sfx('plaga')}
 else if(id==='sol'){if(Z.fl)Z.fl.ya=1;Z.wx='clear';Z.rain=null;Z.wxT=70;toast('Sale el sol.')}
 else if(id==='tormenta'){Z.wx='storm';Z.wxT=45;toast('Se desata una tormenta.');say(Z.ppl,'¡A casa, rápido!',3,.25)}
 else if(id==='nieve'){Z.wx='snow';Z.wxT=50;Z.melt=0;toast('Empieza a nevar.')}
 else if(id==='niebla'){Z.wx='fog';Z.wxT=45;toast('Baja la niebla.')}
 else if(id==='helar'){Z.freeze=70;Z.melt=0;toast('El agua empieza a congelarse.');say(Z.ppl,'¡Brrr! ¡Se congela todo!',3,.2)}
 else if(id==='calor'){Z.melt=70;Z.freeze=0;if(Z.wx==='snow')Z.wx='clear';toast('El hielo se derrite.')}
 else if(id==='hora'){const night=(Z.t%100)>48;Z.t=cw().clk=Math.floor(Z.t/100)*100+(night?104:58);toast(night?'Amanece.':'Cae la noche.')}
 else if(id==='terremoto'){quake(w,c);if(!shielded(c))tsunami(w,c)}else if(id==='inundacion'){if(shielded(c))return;if((Z.iceAmt||0)>.5){toast('Está todo helado. Primero mandá calor.');return}if(Z.fl){toast('Ya están bajo el agua.');return}c.harm++;if(!inunda(w,c,Z.shore.length?'rio':'lluvia',3.6))toast('Acá no se puede inundar.')}
 renderSoon()}
function useTool(id,x,y){const w=cw(),c=curCiv();if(!Z||!c||Z.asc)return;if(miracle(id,x,y))return;x=clamp(x,2,SW-2);y=clamp(y,6,SH-2);
 const hit=personAt(x,y,7);buzz(14);
 if(id==='emparejar'){const a=personAt(x,y,10);if(!a)return;
  if(a.age<18){toast(`${a.name} tiene ${a.age} años. Solo se puede emparejar a adultos.`);return}
  if(!pairA||!Z.ppl.includes(pairA)){pairA=a;toast(`Elegiste a ${a.name}. Ahora tocá a la otra persona.`);sfx('toque');return}
  if(a===pairA){pairA=null;return}
  if(isFam(a,pairA)){toast('Son familia. Elegí a otra persona.');return}
  const b=pairA;pairA=null;pairUp(b,a);b.bub={t:`¡${a.name}! ¿Dónde estuviste toda mi vida?`,l:3.5};a.bub={t:'¡Te amo!',l:3};
  if(a.sex!==b.sex)(a.sex==='f'?a:b).want=1;const t=Z.bld.find(q=>q.ty==='temple'&&q.prog>=1);
  [a,b].forEach((q,i)=>{q.job='date';q.obj=null;go(q,(t?t.x:PX)+(i?3:-3),(t?t.y:PY)+4,4)});addFaith(w,c,.03);sfx('amor');hito('amor');
  clog(w,c,`${S.god} unió a ${b.name} ${b.fam} y ${a.name} ${a.fam}`);toast(`${b.name} y ${a.name} ahora son pareja.`);return}
 if(id==='bendecir'){sfx('bendicion');const a=personAt(x,y,9);if(a){a.bless=30;a.sick=0;a.hp=1;a.temp=1;a.hyd=1;a.eat=1;a.mood+=.5;if(a.role==='loco'){a.role=null;bio(a,`recuperó la razón gracias a ${S.god}`)}a.tr.san=Math.max(a.tr.san,.9);if(a.plan&&a.plan.t==='kill'&&rnd()<.5){a.plan=null;a.tr.k=Math.min(1,a.tr.k+.4);bio(a,'se arrepintió de un crimen que planeaba')}a.bub={t:pick(['¡Me siento bendecido!','¡Una luz me tocó!',`Gracias, ${S.god}`]),l:3};puff(a.x,a.y,'#fff3a0',20,8);Z.beam={x:a.x,y:a.y,t:1.4};c.rp+=cost(c)*.03;addFaith(w,c,.04);return}
  const b=bldAt(x,y,2);if(b){if(b.ty==='field')b.g=1;else{b.prog=1;b.ruin=0;b.burn=0;toast(`${bName(b)}: como nuevo gracias a ${S.god}.`)}puff(b.x,b.y-6,'#fff3a0',22,8);Z.beam={x:b.x,y:b.y-6,t:1.4}}return}
 if(id==='comida'){if(!land(x,y)){toast('La comida cayó al agua.');return}Z.food.push({x,y,n:10,h:60});Z.stock.food=Math.min(200,Z.stock.food+8);sfx('regalo');c.pop*=1.02;addFaith(w,c,.03);
  say(around(x,y,60),['¡Comida del cielo!','¡Milagro!',`¡Gracias, ${S.god}!`],3,.5);return}
 if(id==='arbol'){sfx('planta');const b=Z.biome,k=b==='desierto'||b==='costa'?'palm':b==='tundra'?'snow':b==='selva'?'jungle':null;let n=0;for(let i=0;i<9;i++){const an=rnd()*6.28,d=Math.sqrt(rnd())*13,tx=x+Math.cos(an)*d,ty=y+Math.sin(an)*d;if(!land(tx,ty)||bldAt(tx,ty,3)||(ty>RY-3&&ty<RY+13)||(Math.abs(tx-PX)<26&&Math.abs(ty-PY)<18))continue;const t=mkTree(k||pick(['oak','pine','oak','bush']),tx,ty,rnd());t.grow=.05;Z.trees.push(t);const ci=cellOf(tx|0,ty|0);if(ci>=0){Z.burnt[ci]=0;Z.fuel[ci]=Math.max(Z.fuel[ci],.8)}n++}Z.treeVer++;if(!n)toast('Ahí no pueden crecer árboles.');return}
 if(id==='animales'){const A=AN[species];if(A.pred&&shielded(c))return;let n=0;for(let i=0;i<3;i++){let px=x+(rnd()-.5)*12,py=y+(rnd()-.5)*12;if(A.swim){if(!deepAt(px,py))continue}else if(!A.shore&&!land(px,py))continue;Z.an.push(mkAnimal(species,[px,py]));n++}
  if(!n){toast(A.swim?'Necesita agua profunda.':'Ahí no puede vivir.');return}Z.extraAn=Z.extraAn||{};Z.extraAn[species]=Math.min(8,(Z.extraAn[species]||0)+n);sfx('regalo');if(A.pred)say(around(x,y,90),`¡${A.n[0].toUpperCase()+A.n.slice(1)}! ¡Cuidado!`,3,.5);return}
 if(id==='inspirar'){const a=personAt(x,y,10);if(!a){toast('Tocá a una persona.');return}Z.beam={x:a.x,y:a.y,t:1.4};sfx('bendicion');a.bub={t:'¡Eureka! ¡Tengo una idea!',l:4};emo(a,'!',4);puff(a.x,a.y,'#fff3a0',18,9);c.rp+=cost(c)*(a.role==='inventor'?.3:.12);a.tr.iq=Math.min(1,a.tr.iq+.1);bio(a,`tuvo una idea enviada por ${S.god}`);addFaith(w,c,.04);return}
 if(id==='lluvia'){Z.rain={x,y,t:10};c.bless=Math.max(c.bless,20);sfx('lluvia');return}
 if(id==='agua'||id==='tierra'||id==='monte'){if(id!=='tierra'&&Math.hypot(x-PX,(y-PY)*1.4)<34){toast('Dejá libre la plaza del pueblo.');return}applyEdit({x,y,r:id==='agua'?13:id==='monte'?14:12,k:id});sfx(id==='agua'?'agua':'sismo2');Z.shake=Math.max(Z.shake||0,.35);say(around(x,y,80),id==='agua'?['¡Brota agua!','¡Un lago!','¡Milagro!']:['¡La tierra crece!','¿Quién hizo eso?',`¡Es obra de ${S.god}!`],3,.6);addFaith(w,c,.04);hito('terreno');return}
 if(id==='rayo'){if(shielded(c))return;Z.bolts.push({x,y,t:.45});Z.flash=.25;Z.shake=Math.max(Z.shake||0,.5);sfx('trueno',1);buzz(60);addFaith(w,c,.03);if(!bldAt(x,y)&&land(x,y))marca('rayo',x,y,.8);tizna(x,y,9);
  if(hit&&hit!==held&&hit.age<14){hit.sick=1;hit.bub={t:'¡Casi me da!',l:3}}else if(hit&&hit!==held){c.harm++;clog(w,c,`Un rayo de ${S.god} mató a ${hit.name} ${hit.fam}`);die(hit,`por un rayo de ${S.god}`)}
  const b=bldAt(x,y);if(b)prende(b,.08);
  const t=Z.trees.find(t=>Math.hypot(t.x-x,t.y-y)<6&&t.hp>0&&t.hp<99);if(t)prende(t,.1);else if(!b)igniteAt(x,y,.1);
  if(!hit&&!b&&land(x,y)&&Z.e<1&&!has(c,0)&&rnd()<.5){learn(w,c,0,'');toast('El rayo les mostró el fuego.')}
  say(around(x,y,70),[`¡${S.god} está enojado!`,'¡Aaah!','¿Qué hicimos mal?','¡Perdón!'],2.5,.6);return}
 if(id==='fuego'){if(shielded(c))return;const b=bldAt(x,y),i=igniteAt(x,y,.18);if(b&&!FLAT[b.ty])prende(b,.09);else if(i<0||Z.fg[i]===0){toast('Eso no se puede quemar.');return}c.harm++;sfx('fuego');say(around(x,y,60),['¡Sale humo!','¡Fuego! ¡Todavía es chico!','¡Agua, rápido!'],2.5,.4);return}
 if(id==='meteorito'){if(shielded(c))return;give(w,c,GIFTS.find(g=>g.f==='met'));if(FX){FX.tx=x;FX.ty=y}sfx('meteoro');hito('meteoro');return}
 if(id==='tornado'){tornado(w,c,x,y);return}}
// ---- línea de tiempo de los efectos especiales ----
function fxStep(dt,c){
 if(Z.beam&&(Z.beam.t-=dt)<=0)Z.beam=null;
 for(const f of Z.food)if(f.h>0){f.v=(f.v||0)+dt*70;f.h=Math.max(0,f.h-f.v*dt);if(f.h===0)puff(f.x,f.y,'#d8c090',10,1)}
 if(Z.dying){Z.dying.forEach(d=>d.t-=dt);Z.dying=Z.dying.filter(d=>d.t>0)}
 Z.trees.forEach(t=>{if(t.grow!=null&&t.grow<1){t.grow=Math.min(1,t.grow+dt*.5);if(t.grow>=1)delete t.grow}});
 if(Z.tor)torStep(dt,c);
 if(!FX||FX.cid!==Z.cid||FX.ci!=null&&FX.ci!==Z.ci||bgSim)return;FX.t+=dt;const g=FX.g,t=FX.t,end=s=>{if(t>s)FX=null};
 const once=()=>{if(FX.done)return false;FX.done=1;return true};
 if(g.f==='shield'){if(once())say(Z.ppl,['Ya no podés tocarnos','Nuestro escudo funciona','Intentalo otra vez'],3,.4);return end(2.5)}
 if(g.k!=null){if(t>2&&once()){sfx('regalo');puff(PX,PY,'#fff6c8',26,3);say(Z.ppl.filter(a=>a.age>=4).slice(0,6),['¿Qué es esto?','¡Un regalo del cielo!','¡Miren!',`¡Es de ${S.god}!`],3)}return end(3.5)}
 if(g.f==='met'){if(FX.tx==null){const b=Z.bld.length?pick(Z.bld):{x:PX,y:PY};FX.tx=b.x;FX.ty=b.y-6}
  if(t>=1.5&&once()){const{tx,ty}=FX;sfx('impacto');buzz(300);Z.shake=2;Z.flash=.35;puff(tx,ty,'#ff9b2e',60,3);puff(tx,ty,'#554a40',40,3);applyEdit({x:tx,y:ty,r:11,k:'crater'});tizna(tx,ty,26);for(let i=0;i<4;i++){const a=i*1.57+rnd();marca('rayo',tx+Math.cos(a)*17,ty+Math.sin(a)*13,.9)}
   Z.bld.forEach(b=>{if(Math.hypot(b.x-tx,b.y-6-ty)<30){b.prog=Math.min(b.prog,.05);b.ruin=1;if(rnd()<.6)prende(b,.3)}});for(let i=0;i<8;i++)igniteAt(tx+(rnd()-.5)*40,ty+(rnd()-.5)*40,.3);
   Z.ppl.slice().forEach(a=>{const d=Math.hypot(a.x-tx,a.y-ty);if(a!==held&&(d<15||d<36&&rnd()<(a.in?.72:.5)))die(a,'por un meteorito');else if(!a.in){if(d<45){a.hp=(a.hp||1)-.3;a.job='flee';const q=landPt();go(a,q[0],q[1],.5)}a.bub={t:pick(['¡Aaah!','¡Fuego del cielo!','¡Corran!']),l:2.5}}})}
  return end(5)}
 if(g.f==='plague'){if(once()){Z.ppl.forEach(a=>{if(rnd()<.5)a.sick=1});say(Z.ppl.filter(a=>a.sick).slice(0,5),'cof, cof…',3)}if(t<6)Z.ppl.forEach(a=>{if(a.sick&&!a.in&&rnd()<dt*2)Z.parts.push({x:a.x,y:a.y,h:7,vx:0,vy:-4,l:1.4,c:'#8fdf6a',s:1,g:0})});return end(6)}
 if(g.f==='rain'){if(once()){Z.rain={x:PX,y:PY,t:10};say(Z.ppl.slice(0,4),'¡Lluvia!',3)}return end(1)}
 if(g.f==='sign'){if(once()){sfx('coro');say(Z.ppl,['¡Miren el cielo!','¿Quién nos mira?',`¡Es ${S.god}!`],3.5)}return end(6)}
 if(g.f==='insp'){if(once()){const a=visible();if(a){a.bub={t:'¡Eureka! ¡Tengo una idea!',l:4};puff(a.x,a.y,'#fff3a0',18,9)}}return end(2)}
 if(g.f==='pop'){if(once())Z.ppl.filter(a=>a.sex==='f'&&a.age>=18&&a.age<=42&&partnerOf(a)).forEach(a=>a.want=1);return end(2)}
 FX=null}
function torStep(dt,c){const T=Z.tor;T.t-=dt;T.x+=(T.vx+Math.sin(Z.t*1.3)*9)*dt;T.y+=(T.vy+Math.cos(Z.t*1.7)*9)*dt;if(T.t<=0||T.x<-40||T.x>SW+40||T.y<-40||T.y>SH+40){Z.tor=null}
 if(rnd()<dt*14)Z.parts.push({x:T.x+(rnd()-.5)*10,y:T.y+(rnd()-.5)*10,h:rnd()*6,vx:(rnd()-.5)*30,vz:(rnd()-.5)*30,vy:-22,l:1.2,c:pick(['#8a7a60','#6a8a4a','#a08a68']),s:1,g:0});
 for(const a of Z.ppl){if(a.in||a.held||a.fly>0)continue;if(Math.hypot(a.x-T.x,a.y-T.y)<9){a.fly=2.6+rnd();a.fv=0;a.fan=rnd()*6;a.bub={t:pick(['¡Aaaaah!','¡Estoy volando!','¡Socorro!']),l:2.5};bio(a,'salió volando en un tornado')}}
 for(const t of Z.trees)if(t.hp>0&&t.hp<99&&Math.hypot(t.x-T.x,t.y-T.y)<8&&rnd()<dt*3){t.hp=0;t.rg=80;t.fall=1;t.fd=rnd()<.5?1:-1}
 for(const b of Z.bld)if(!FLAT[b.ty]&&b.prog>.1&&Math.hypot(b.x-T.x,b.y-6-T.y)<12){b.prog=Math.max(.05,b.prog-dt*.5);b.ruin=1;if(rnd()<dt*8)puff(b.x,b.y-6,'#a07850',3,8)}}
function flyStep(dt){for(const a of Z.ppl){if(!(a.fly>0))continue;a.fly-=dt;const T=Z.tor;a.fan+=dt*6;if(T){a.x=T.x+Math.cos(a.fan)*6;a.y=T.y+Math.sin(a.fan)*6}a.fh=Math.min(26,(a.fh||0)+dt*16);
  if(a.fly<=0){a.fly=0;a.fh=0;a.x=clamp(a.x,4,SW-4);a.y=clamp(a.y,14,SH-3);a.hp=(a.hp||1)-.25-rnd()*.3;puff(a.x,a.y,'#c8b890',10,1);if(a.hp<=0){die(a,'por un tornado');return}a.st='idle';a.path=undefined;emo(a,'sad',3)}}}
function personAt(x,y,r){let b=null,bd=r||7;for(const a of Z.ppl){if(a.in)continue;const d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;b=a}}return b}
// ---- agarrar personas ----
function grabStart(a){const c=curCiv();if(!a||(c&&shielded(c)))return false;bio(a,`fue levantad${gx(a,'o','a')} por los aires por ${S.god}`);held=a;a.held=1;a.in=0;a.st='idle';a.job=null;a.carry=null;a.path=undefined;a.bub={t:pick(['¡Ahhh!','¿¡Qué pasa!?','¡Estoy volando!','¡Bajame!']),l:2};selP=a;follow=false;sfx('levantar');buzz(30);hito('agarrar');return true}
function grabEnd(){if(!held)return;const a=held;held=null;a.held=0;const w=cw(),c=curCiv();sfx('soltar');buzz(15);a.x=clamp(a.x,3,SW-3);a.y=clamp(a.y,12,SH-2);
 if(wat(a.x,a.y)&&(Z.iceAmt||0)<.6){a.bub={t:'¡Glu glu! ¡Está helada!',l:3};a.danger=deepAt(a.x,a.y)?1:0;const s=nearest(Z.shore,a);a.job='swim';if(s)go(a,s.x,s.y,.5);puff(a.x,a.y,'#bfe6ff',16,1)}
 else{const ci=cellOf(a.x|0,a.y|0);a.bub={t:Z.fg[ci]>.1?'¡Me quemo!':pick(['¿Qué fue eso?',`¡${S.god} me levantó!`,'Me mareé…','¡Otra vez!']),l:3};a.st='idle';puff(a.x,a.y,'#d8c8a0',8,.5)}
 if(c)addFaith(w,c,.02)}
