// Lo que podés hacerle a una persona en particular, y las ideas que podés ponerle en la cabeza.
const PACT=[
 {id:'idea',n:'Darle una idea',i:'bulb',d:'Elegí qué se le ocurre'},
 {id:'bueno',n:'Que sea bueno',f:'Que sea buena',i:'heart',d:'Ayuda y perdona'},
 {id:'malo',n:'Que sea malo',f:'Que sea mala',i:'anger',d:'Roba, pelea y traiciona',bad:1,min:14},
 {id:'asustar',n:'Asustar',i:'alert',d:'Sale corriendo',min:14},
 {id:'curar',n:'Curar y bendecir',i:'halo',d:'Sana cuerpo y mente'},
 {id:'enriquecer',n:'Dar comida',i:'food',d:'Le cae del cielo'},
 {id:'oficio',n:'Cambiar su oficio',i:'gear',d:'Elegí en qué trabaja',min:14},
 {id:'oro',n:'Hacerlo rico',f:'Hacerla rica',i:'coin',d:'Oro del cielo',min:14},
 {id:'lider',n:'Que gobierne',i:'star',d:'Le das el mando',min:18},
 {id:'emparejar',n:'Buscarle pareja',i:'swap',d:'Elegís con quién',min:18},
 {id:'loco',n:'Que enloquezca',i:'virus',d:'Pierde la razón',bad:1,min:14},
 {id:'arruinar',n:'Que pierda todo',i:'coin',d:'Se queda sin nada',bad:1,min:18},
 {id:'exilio',n:'Que se vaya',i:'back',d:'Deja la ciudad',bad:1,min:18},
 {id:'rayo',n:'Fulminar',i:'bolt',d:'Un rayo desde el cielo',bad:1,min:18},
 {id:'matar',n:'Matar',i:'skull',d:'Su corazón se detiene',bad:1,min:18}];
const IDEAS=[
 {id:'inventar',n:'Inventar algo',i:'bulb',d:'Se pone a investigar',min:14},
 {id:'gobernar',n:'Llegar al poder',i:'star',d:'Se postula o conspira',min:20},
 {id:'protestar',n:'Protestar',i:'people',d:'Saca a la gente a la calle',min:16},
 {id:'fundar',n:'Fundar una ciudad',i:'seed',d:'Parte con otros a tierras nuevas',min:18},
 {id:'fe',n:'Predicar tu palabra',i:'eye',d:'Se vuelve profeta',min:14},
 {id:'arte',n:'Hacer arte',i:'note',d:'Canta y pinta en la plaza',min:8},
 {id:'construir',n:'Construir una casa',i:'home',d:'Empieza hoy mismo',min:16},
 {id:'estudiar',n:'Estudiar',i:'book',d:'Quiere entender el mundo',min:8},
 {id:'perdonar',n:'Perdonar',i:'heart',d:'Hace las paces con todos',min:8},
 {id:'fiesta',n:'Hacer una fiesta',i:'gift',d:'Invita a todo el pueblo',min:14},
 {id:'propia',n:'Otra idea…',i:'talk',d:'Escribila vos',min:8}];
function sway(a,c,p){return has(c,36)?rnd()<.3:rnd()<p}
function personAct(id,a){const w=cw(),c=curCiv();if(!Z||!a||!Z.ppl.includes(a)||!c||Z.asc)return;const near=around(a.x,a.y,60).filter(q=>q!==a);buzz(16);const M=o=>o&&(a.sex==='f'&&o.f||o.n);
 const bad=['matar','rayo','malo','loco','exilio','asustar','arruinar'].includes(id);if(bad&&shielded(c))return;const P=PACT.find(p=>p.id===id);if(P&&P.min&&a.age<P.min)return;
 if(id==='matar'){c.harm++;bio(a,`murió por voluntad de ${S.god}`);clog(w,c,`${a.name} ${a.fam} cayó sin vida de golpe`);sfx('plaga');for(let i=0;i<10;i++)Z.parts.push({x:a.x,y:a.y,h:6,vx:(rnd()-.5)*8,vz:(rnd()-.5)*8,vy:-7,l:1.8,c:'#b9a8d8',s:1,g:0,gl:1});say(near,['¡Se desplomó!','¿Qué le pasó?','¡Un médico!',`¿Fue ${S.god}?`],3.5,.7);die(a,`de repente, por voluntad de ${S.god}`);hito('muerte');return}
 if(id==='rayo'){useTool('rayo',a.x,a.y);return}
 if(id==='asustar'){sfx('trueno',.5);Z.flash=.12;a.mood-=.5;a.tr.san=Math.max(0,a.tr.san-.06);a.tr.brave=Math.max(0,a.tr.brave-.08);a.job='flee';a.in=0;const q=landPt(),d=Math.hypot(q[0]-a.x,q[1]-a.y)||1;go(a,a.x+(q[0]-a.x)/d*70,a.y+(q[1]-a.y)/d*50,.6);a.bub={t:pick(['¡AAAH!','¡Una voz! ¡Una voz horrible!','¡Me persiguen!','¡No me lleves!']),l:3.5};emo(a,'!',4);bio(a,`huyó aterrad${gx(a,'o','a')} por algo que nadie más vio`);say(near,[`¿Qué le pasa a ${a.name}?`,'¿Viste eso?','Yo también oí algo…'],3,.5);addFaith(w,c,.03);near.forEach(o=>{if(rnd()<.3)o.mood-=.1});return}
 if(id==='bueno'){sfx('bendicion');Z.beam={x:a.x,y:a.y,t:1.4};a.tr.k=Math.max(.75,a.tr.k);a.tr.tmp*=.4;a.plan=null;a.aff=null;a.foes=[];if(a.role==='loco')a.role=null;a.tr.san=Math.max(.75,a.tr.san);a.mood+=.4;a.bub={t:pick(['Fui una mala persona… ya no.','Quiero ayudar a todos.','Siento paz por dentro.']),l:4};emo(a,'heart',3);bio(a,`cambió: se volvió ${gx(a,'bueno','buena')} por obra de ${S.god}`);if(Z.gov.l===a.id&&Z.gov.tyr&&gvOf(c).t!=='dictadura'){Z.gov.tyr=0;Z.gov.un*=.4;evt(w,c,`${a.name} pidió perdón y dejó de ser ${gx(a,'un tirano','una tirana')}`,1)}return}
 if(id==='malo'){sfx('plaga');a.tr.k=Math.min(-.75,a.tr.k);a.tr.tmp=Math.max(.75,a.tr.tmp);a.tr.amb=Math.max(.7,a.tr.amb);if(a.role==='santo')a.role=null;const v=pick(Z.ppl.filter(x=>x!==a&&x.age>=16&&!isFam(a,x)));if(v&&a.age>=16){a.foes.push(v.id);a.plan={t:rnd()<.5?'steal':'fight',v:v.id}}a.bub={t:pick(['Se acabó ser amable.','Todos me van a obedecer.','Je, je, je…']),l:4};emo(a,'anger',4);bio(a,`algo oscuro le cambió el corazón`);c.harm+=.3;return}
 if(id==='curar'){useTool('bendecir',a.x,a.y);a.bless=30;a.sick=0;a.hp=a.temp=a.hyd=a.eat=1;return}
 if(id==='enriquecer'){a.eat=1;a.mood+=.3;Z.food.push({x:a.x+3,y:a.y+2,n:6,h:40});Z.stock.food=Math.min(200,Z.stock.food+5);a.bub={t:`¡Gracias, ${S.god}!`,l:3};sfx('regalo');addFaith(w,c,.02);return}
 if(id==='loco'){a.tr.san=.08;a.role='loco';a.bub={t:'¡Los veo a todos ustedes! ¡A TODOS!',l:4};bio(a,'perdió la razón de un día para el otro');sfx('plaga');return}
 if(id==='oro'){a.w=(a.w||0)+(Z.med||2)*4;for(let i=0;i<20;i++)Z.parts.push({x:a.x+(rnd()-.5)*5,y:a.y+(rnd()-.5)*5,h:14+rnd()*10,vx:0,vy:3,l:1.8,c:'#ffd23a',s:1,g:18,gl:1});a.mood+=.4;a.bub={t:pick(['¡Llueve oro!','¡Soy rico!'.replace('rico',gx(a,'rico','rica')),`¡Gracias, ${S.god}!`]),l:4};bio(a,`recibió una fortuna de ${S.god}`);say(near,['¡Oro! ¡Cayó oro!','¿Y por qué a mí no?'],3,.5);sfx('regalo');addFaith(w,c,.02);return}
 if(id==='arruinar'){a.w=0;const p=partnerOf(a);if(p)p.w=(p.w||0)*.2;a.mood-=.6;a.bub={t:pick(['¡Mis ahorros! ¡Desaparecieron!','Lo perdí todo…']),l:4};emo(a,'sad',4);bio(a,`lo perdió todo por voluntad de ${S.god}`);sfx('plaga');c.harm+=.3;return}
 if(id==='exilio'){a.job='leave';a.st='walk';a.in=0;go(a,exitX(a),RY+3,0);a.bub={t:'Algo me dice que tengo que irme…',l:4};bio(a,'dejó la ciudad siguiendo una voz');return}
 if(id==='lider'){makeLeader(w,c,a);return}
 if(id==='emparejar'){tool='emparejar';pairA=a;selP=null;return}}
function makeLeader(w,c,a){const G=Z.gov,o=byId(G.l);if(o===a){toast(`${a.name} ya gobierna.`);return}Z.el=null;if(o){bio(o,`perdió el poder: ${S.god} eligió a ${a.name}`);o.mood-=.6;actoCola(Z,'caida',{L:o,how:'dios'});if(!o.foes.includes(a.id)&&o.tr.k<.2)o.foes.push(a.id)}Z.beam={x:a.x,y:a.y,t:1.4};sfx('bendicion');if(G.m===a.id)G.m=null;crown(w,c,a,'');bio(a,`fue elegid${gx(a,'o','a')} por ${S.god} para gobernar`);G.un=Math.max(0,(G.un||0)-.2);addFaith(w,c,.05)}
function giveIdea(id,a){const w=cw(),c=curCiv();if(!Z||!a||!Z.ppl.includes(a)||!c)return;const D=IDEAS.find(i=>i.id===id);if(!D||a.age<D.min)return;a.in=0;Z.beam={x:a.x,y:a.y,t:1.2};sfx('bendicion');emo(a,'!',3);const go_=(j,t)=>{a.forceJob=j;a.forceT=t||25;a.st='idle'};
 if(id==='inventar'){if(Z.inv!==a.id){const o=byId(Z.inv);if(o&&o.role==='inventor')o.role=null;Z.inv=a.id;a.role='inventor'}a.tr.iq=Math.min(1,a.tr.iq+.15);c.rp+=cost(c)*.22;a.st='idle';a.bub={t:c.goal!=null?`¡Eureka! Ya sé cómo seguir con ${T[c.goal][0].toLowerCase()}.`:'¡Eureka!',l:4};bio(a,`tuvo una idea enviada por ${S.god}`)}
 else if(id==='gobernar'){a.tr.amb=1;const g=gvOf(c);if(Z.gov.l===a.id){a.bub={t:'Pero si ya mando yo.',l:3};return}if(ELIGE[g.t]){if(Z.el){if(!Z.el.c.some(q=>q.id===a.id)&&Z.el.ph==='campaña'&&Z.el.c.length<3){Z.el.c.push({id:a.id,n:a.name+' '+a.fam,v:0,p:rnd()*PLAT.length|0,col:ECOL[Z.el.c.length]})}a.bub={t:'¡Me postulo!',l:4}}else{elStart(w,c,isCap(c,Z.ci)?'nacional':'alcalde',a);a.bub={t:'¡Quiero elecciones y me postulo!',l:4}}}
   else if(Z.gov.un>.35||a.tr.k<-.1){a.bub={t:'Ese trono tendría que ser mío…',l:4};const L=byId(Z.gov.l);if(L){a.foes.push(L.id);Z.gov.un=Math.min(1,(Z.gov.un||0)+.2);if(a.age<60&&rnd()<.5){const reb=Z.ppl.filter(q=>q.age>=16&&q!==L&&q!==a&&q.role!=='guardia'&&!q.jail&&(q.amig&&q.amig.includes(a.id)||q.mood<-.1||rnd()<.25)).slice(0,8);if(reb.length>=2)startReb(w,c,[a,...reb],L)}}}else a.bub={t:'Algún día voy a gobernar. Empiezo hoy.',l:4};bio(a,'decidió que quería gobernar')}
 else if(id==='protestar'){if(!Z.gov.why||!(Z.gov.un>.2))Z.gov.why=Z.stock.food<Z.ppl.length?'el hambre':'la mala vida';if(Z.riot){a.bub={t:'¡Ya estamos en la calle!',l:3};return}a.bub={t:'¡Vecinos, a la plaza!',l:4};if(!riotStart(w,c,'protesta',a))a.bub={t:'Nadie me sigue…',l:3};bio(a,'organizó una protesta')}
 else if(id==='fundar'){const j=freeLand(w,c,Z.ci);if(j<0){a.bub={t:'No queda tierra libre cerca.',l:4};return}const L=[a];const pt=partnerOf(a);if(pt)L.push(pt);Z.ppl.filter(k=>k.par.includes(a.id)&&k.age<18).forEach(k=>L.push(k));Z.ppl.filter(k=>!L.includes(k)&&k.age>=18&&k.age<55&&(a.amig&&a.amig.includes(k.id))&&k.id!==Z.gov.l).slice(0,3).forEach(k=>L.push(k));a.bub={t:'¡Nos vamos a fundar nuestra propia ciudad!',l:5};
   L.forEach(k=>{k.job='leave';k.st='walk';k.in=0;go(k,tileX(j)>Z.st.cx&&Z.rx1>SW?SW+6:exitX(k),RY+4,0);bio(k,'partió a fundar una ciudad')});sendSettlers(w,c,j,`${a.name} ${a.fam}`);evt(w,c,`${a.name} ${a.fam} partió con ${L.length-1} personas a fundar una ciudad`,1)}
 else if(id==='fe')prophet(w,c,a,pick(['Cuídense unos a otros','No están solos','Compartan el pan','Busquen la verdad','Vivan en paz']));
 else if(id==='arte'){if(a.age>=14)a.role='artista';go_('art',40);a.bub={t:'♪ ¡Se me ocurrió una canción! ♪',l:4};bio(a,'descubrió que quería ser artista')}
 else if(id==='construir'){const s=freeSlot('home');if(!s){a.bub={t:'No queda lugar para construir.',l:3};return}Z.bld.push(newBld('home',s,Z.e,{extra:1}));clearTrees(s.x,s.y);navBuild();go_('build',40);a.bub={t:'¡Voy a construir mi propia casa!',l:4};bio(a,'empezó a construir una casa')}
 else if(id==='estudiar'){a.tr.iq=Math.min(1,a.tr.iq+.2);a.dream='saber';go_(Z.bld.some(b=>b.ty==='library'&&b.prog>=1)?'study':'art',40);a.bub={t:'¿Por qué el cielo es azul? Tengo que averiguarlo.',l:4};c.rp+=cost(c)*.05}
 else if(id==='perdonar'){a.foes.forEach(i=>{const o=byId(i);if(o){o.foes=o.foes.filter(k=>k!==a.id);o.bub={t:'Está bien. Olvidémoslo.',l:3}}});a.foes=[];a.plan=null;a.tr.k=Math.min(1,a.tr.k+.25);a.bub={t:'Los perdono a todos.',l:4};emo(a,'heart',3);bio(a,'perdonó a sus enemigos')}
 else if(id==='fiesta'){Z.fest=20;Z.ppl.forEach(q=>{if(!q.jail){q.st='idle';q.in=0}});a.bub={t:'¡Fiesta en la plaza! ¡Vengan todos!',l:4};evt(w,c,`${a.name} organizó una fiesta para todo el pueblo`)}
 hito('idea')}
// tierra libre y buena más cercana para fundar
function freeLand(w,c,from){let b=-1,bs=1e9;for(let i=0;i<N;i++){const t=w.terr[i];if(t<2||t===7||t===9||t===6&&rnd()<.5)continue;const d=dist(i,from);if(d<7||d>34||d>=bs)continue;const o=w.own[i];if(o>=0&&o!==c.id)continue;if(!siteFree(w,i))continue;if(!has(c,12)&&!tilePath(w,from,i,false))continue;bs=d;b=i}return b}
