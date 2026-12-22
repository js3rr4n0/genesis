// Voz de dios: intérprete de lenguaje natural en español (local, sin conexión).
const norm=s=>' '+s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¡!¿,.;:«»"()]/g,' ').replace(/\s+/g,' ').trim()+' ';
const TSYN={0:['fuego','llama'],1:['herramienta','hacha de piedra','cuchillo'],2:['lenguaje','idioma'],3:['caceria','caza organizada'],4:['ropa','abrigo','vestimenta'],5:['ceramica','vasija','arcilla'],6:['agricultura','semilla','sembrar','cosecha'],7:['domestic','ganado','criar animales'],8:['escritura','escribir','leer'],9:['rueda','carreta','carro'],10:['bronce','cobre'],11:['matematica','numeros'],12:['bote','barco','vela','navegar'],13:['hierro','acero'],14:['logica','filosofia'],15:['alquimia'],16:['arquitectura','arcos'],17:['medicina','remedio'],18:['imprenta','libros'],19:['polvora','explosivo'],20:['brujula','navegacion oceanica'],21:['metodo cientifico','ciencia','experimento'],22:['quimica'],23:['vapor'],24:['electricidad','bombilla','luz electrica'],25:['industria'],26:['volar','avion','vuelo'],27:['computadora','computacion','ordenador'],28:['nuclear','atomo'],29:['internet'],30:['inteligencia artificial',' ia ','robot'],31:['cohete','viaje espacial','ir al espacio'],32:['fusion'],33:['colonia','marte'],34:['interestelar','otras estrellas'],35:['simulacion'],36:['contactarme','contacto con el creador'],37:['trascend']};
const BSYN={temple:['templo','iglesia','santuario','altar','catedral'],hospital:['hospital','clinica'],escuela:['escuela','colegio'],taller:['carpinteria','taller'],taberna:['taberna','restaurante','bar ','cafe'],cuartel:['cuartel','comisaria'],library:['biblioteca','universidad'],forge:['forja','herreria'],factory:['fabrica'],market:['mercado','tienda'],well:['pozo'],jail:['carcel','prision'],field:['campo','cultivo','granja','huerto'],pen:['corral','establo'],home:['casa','casas','hogar','vivienda','choza']};
const JSYN=[['fish',/pes(c|qu)/],['hunt',/\bca(z|c)(a|e|en|ar)\b/],['farm',/cultiv|siembr|cosech|al campo/],['pray',/\b(rez|ore|oren|orar)/],['study',/estudi|\blee\b|\blean\b|leer/],['gather',/lena|recolect/],['build',/\b(constru(i|yan|ir|ye)|a construir)\b/],['art',/cant|pint|arte|music/],['rest',/descans|dormi|duerm/],['play',/jueg|jugar/],['wander',/pase(a|en|ar)/]];
let vlog=[];
function vsay(who,t,cls){vlog.push({who,t,cls});if(vlog.length>40)vlog.shift();renderChat()}
const G=()=>S.god;
function findTech(t){for(const k in TSYN)if(TSYN[k].some(s=>t.includes(s)))return+k;return null}
function findB(t){for(const k in BSYN)if(BSYN[k].some(s=>t.includes(' '+s)))return k;return null}
function findPeople(t){if(!Z)return[];const out=[];for(const a of Z.ppl){const n0=norm(a.name).trim(),n=' '+n0+' ';if(t.includes(n)&&!out.includes(a)&&!(VOC.has(n0)&&new RegExp(' (cada|la|el|las|los|una|un|del|al|toda|en) '+n0+' ').test(t)))out.push(a)}
 const L=Z.gov&&Z.gov.l!=null&&byId(Z.gov.l);if(L&&/\b(el|la|al|del) (jefe|jefa|cacique|rey|reina|emperador|emperatriz|consul|canciller|primer ministro|primera ministra|presidente|presidenta|dictador|dictadora|tirano|tirana|gobernante|lider)\b/.test(t)&&!out.includes(L))out.push(L);const M2=Z.gov&&Z.gov.m!=null&&byId(Z.gov.m)||(L&&/alcald/.test(title(L))?L:null);if(M2&&/\b(alcalde|alcaldesa)\b/.test(t)&&!out.includes(M2))out.push(M2);
 const inv=Z.inv&&byId(Z.inv);if(inv&&/inventor/.test(t)&&!out.includes(inv))out.push(inv);return out}
function findGroup(t){if(!Z)return null;
 if(/guardias/.test(t))return Z.ppl.filter(a=>a.role==='guardia');if(/\b(ninos|nenes|chicos|criaturas pequenas)\b/.test(t))return Z.ppl.filter(a=>a.age<14);
 if(/\b(viejos|ancianos|abuel)/.test(t))return Z.ppl.filter(a=>a.age>Z.lifespan-12);if(/\blocos?\b|\blocas?\b/.test(t))return Z.ppl.filter(a=>a.role==='loco');
 if(/enfermos/.test(t))return Z.ppl.filter(a=>a.sick);if(/\b(todos|todas|pueblo|ustedes|gente|humanos|hijos mios|vosotros)\b/.test(t))return Z.ppl.slice();return null}
function obeys(a,c){if(has(c,36))return rnd()<.25;return rnd()<.35+c.faith*.5+(a.tr.k>0?.1:0)-(a.tr.amb>.7?.12:0)+(a.age<14?.2:0)}
function tone(a){if(a.role==='loco')return'loco';if(a.age<14)return'kid';if(a.tr.brave<.25)return'fear';if(a.tr.k<-.3)return'rude';return'nice'}
function reply(a,kind){const g=G(),t=tone(a);if(t==='loco'){const r=pick(RAVE);return typeof r==='function'?r():r}
 const P={obey:{nice:[`Sí, ${g}. Así será.`,`Lo que vos digas, ${g}.`,'¡Enseguida!','Con gusto.'],kid:['¡Bueno!','¡Sí, señor voz del cielo!'],fear:['¡S-sí! ¡No me castigues!','Ya voy, ya voy…'],rude:['Está bien… pero no me gusta.',`Bah. Lo hago porque sos ${g}.`]},
  refuse:{nice:[`Perdón, ${g}, pero no puedo hacer eso.`,'Mi corazón me dice que no.'],kid:['¡No quiero!','Mi mamá no me deja.'],fear:['N-no puedo… tengo miedo.'],rude:['¿Y por qué debería obedecerte?','No. Hacelo vos.','Ni aunque me lo pida un dios.']}};
 return pick(P[kind][t])}
function speakerFor(tg){return tg&&tg.length===1?tg[0]:null}
function firstContact(a,c){if(c.faith<.1&&!a.heard){a.heard=1;return pick(['¿Quién habla? ¿Una voz del cielo?','¡Estoy escuchando voces!','¿Hay alguien ahí?'])+' '}return''}
function townSpeaker(){const L=Z.gov&&byId(Z.gov.l);return L&&!L.in?L:pick(Z.ppl.filter(a=>a.age>=16&&!a.in))||Z.ppl[0]}
function answer(a,t,c){const g=G(),pt=partnerOf(a),cr=a.crush!=null&&byId(a.crush),foes=a.foes.map(byId).filter(Boolean),L=Z.gov&&byId(Z.gov.l),rn=roleName(a),kids=Z.ppl.filter(k=>k.par.includes(a.id));
 if(a.role==='loco'&&rnd()<.6){const r=pick(RAVE);return typeof r==='function'?r():r}
 {const v=answerVida(a,t,c);if(v)return v}
 if(/quien (sos|eres|es usted)|como te llamas|tu nombre/.test(t))return`Soy ${a.name} ${a.fam}, tengo ${a.age} años${rn?' y soy '+rn:''}.`;
 if(/cuantos anos|tu edad|que edad/.test(t))return`Tengo ${a.age} años.`;
 if(/(mataste|asesin|secreto|algo malo|culpable|robaste|planeas|vas a matar)/.test(t)){
  if(a.plan&&a.plan.t==='kill'){const v=byId(a.plan.v);if(a.tr.k<-.3&&c.faith<.7)return'¿Yo? Nada. No planeo nada… ¿por qué preguntás?';if(v){a.plan=null;bio(a,`le confesó a ${g} que quería matar a ${v.name}`);return`Sí… quería matar a ${v.name}. Perdoname, ${g}. Ya no lo haré.`}}
  if(a.kills>0){if(a.tr.k<-.3&&c.faith<.6)return'¿Yo? Nunca hice nada malo. Pregúntale a otro.';bio(a,`le confesó sus crímenes a ${g}`);return`Sí… le quité la vida a alguien. Cargo con eso todos los días, ${g}.`}
  if(a.aff)return a.tr.k<0?'¿Secretos? No tengo ninguno…':`Tengo un amorío con ${(byId(a.aff)||{}).name}. Nadie lo sabe.`;
  return'No tengo nada que esconder.'}
 if(/(que estas haciendo|que haces|que hacen)/.test(t)){if(a.role==='inventor'&&c.goal!=null){const f=Math.min(.999,c.rp/cost(c));return`Estoy trabajando en ${T[c.goal][0]}. Ahora toca ${STEPS[c.goal][f*3|0]}.`}return`Estoy ${jobTxt(a)||'pensando qué hacer'}.`}
 if(/(como (estas|te sentis|te sientes|andas|te va)|feliz|triste)/.test(t)){if(a.mourn>0)return'Estoy de luto. Perdí a alguien hace poco.';if(a.sick)return'Me siento enfermo… ¿podrías curarme?';if(a.mood>.3)return pick(['¡Muy bien! La vida es buena.',`Feliz, ${g}. Gracias por preguntar.`]);
  if(foes.length&&a.tr.tmp>.5)return`Estaría mejor si ${foes[0].name} no existiera.`;if(Z.gov&&Z.gov.tyr)return'Con miedo. Las cosas no están bien aquí.';if(a.mood<-.3)return'Triste. Nada me sale bien.';return'Tranquil'+gx(a,'o','a')+'. Un día más.'}
 if(/(a quien amas|enamorad|pareja|esposa|esposo|novi[oa]|amor|casad)/.test(t)){if(pt)return`Amo a ${pt.name}${kids.length?` y a nuestros hijos`:''}.`;if(cr)return`Hay alguien… ${cr.name}. Pero no se lo digas a nadie.`;return a.age<14?'¡Iuuu! ¡Soy un niño!':'No tengo a nadie todavía.'}
 if(/(odias|enemig|te cae mal|rencor)/.test(t)){if(!foes.length)return'No odio a nadie.';if(a.tr.k>.3)return`No me gusta guardar rencor, pero ${foes[0].name} me hizo daño.`;return`Odio a ${foes.slice(0,3).map(f=>f.name).join(', ')}.`}
 if(/(crees en mi|me conoces|sabes quien soy|existo|soy real|soy tu dios|quien soy)/.test(t)){if(has(c,35))return`Sabemos que esto es una simulación, ${g}. Y que vos la manejás.`;if(c.harm>2)return`Creo en vos, ${g}… pero te temo.`;if(c.faith>.5)return`Sos ${g}, quien nos creó. Siempre creí en vos.`;if(c.faith>.15)return`Creo que sos ${g}… ¿verdad?`;return'No sé quién sos… ¿esto es real?'}
 if(/(jefe|jefa|cacique|rey|reina|emperador|presidente|dictador|alcalde|tirano|tirana|gobierna|gobierno|lider)/.test(t)){if(!L)return'Nadie nos gobierna ahora mismo.';if(L===a)return Z.gov.tyr?'Gobierno como se debe: con mano firme.':'Gobierno lo mejor que puedo.';
  if(Z.gov.tyr)return a.tr.brave<.35?'Shh… no puedo hablar de eso.':a.role==='guardia'?`${L.name} es nuestro gran líder.`:`${L.name} es ${gx(L,'un tirano','una tirana')}. Algún día va a caer.`;return a.foes.includes(L.id)?`No soporto a ${L.name}.`:`${L.name} es buen${gx(L,'','a')} gobernante.`}
 if(/(hijos|familia|padres|mama|papa)/.test(t)){const ps=a.par.map(byId).filter(Boolean);return`${kids.length?`Tengo ${kids.length} hijo${kids.length>1?'s':''}: ${kids.map(k=>k.name).join(', ')}.`:'No tengo hijos.'} ${ps.length?`Mis padres: ${ps.map(p=>p.name).join(' y ')}.`:''}`.trim()}
 if(/(que saben|que sabes|invent|descubr|ciencia)/.test(t))return`Sabemos ${c.tech.length} cosas. Lo último fue ${c.tech.length?T[c.tech[c.tech.length-1]][0]:'nada'}.${c.goal!=null?` Ahora intentamos ${T[c.goal][0]}.`:''}`;
 if(/(que queres|que quieres|que deseas|que necesitas|tu sueno)/.test(t)){if(a.tr.amb>.7&&!title(a))return'Poder. Algún día voy a gobernar este pueblo.';if(cr)return`Que ${cr.name} me ame.`;if(a.role==='inventor'&&c.goal!=null)return`Terminar ${T[c.goal][0]}.`;if(a.tr.k>.5)return'Que todos estén bien.';return pick(['Comida. Siempre más comida.','Una casa más grande.','Paz.','Que mis hijos tengan una vida mejor.'])}
 if(/(que paso|novedades|que hay de nuevo|chisme)/.test(t))return Z.news&&Z.news.length?`¿No te enteraste? ${Z.news[0]}.`:'Nada interesante últimamente.';
 if(/por que/.test(t))return pick(['Porque así son las cosas.',`Eso solo lo sabés vos, ${g}.`,'No lo sé.']);
 return Z.e>=6?'No entendí bien. ¿Podés decirlo de otra forma?':`No entiendo, ${g}. Somos gente sencilla.`}
function townAnswer(t,c){const n=Z.ppl.length,L=Z.gov&&byId(Z.gov.l),sp=townSpeaker();let r;
 if(/(cuantos son|cuanta gente|cuantos hay|cuantas personas)/.test(t))r=`Somos ${n} en ${Z.city.n}.`;
 else if(/(quien gobierna|quien manda|jefe|rey|presidente|tirano)/.test(t))r=L===sp?'Gobierno yo, y hago lo que puedo.':L?`Nos gobierna ${L.name} ${L.fam}${Z.gov.tyr?', y no todos están contentos':''}.`:'Nadie nos gobierna ahora.';
 else if(/(que paso|novedades|chisme|noticias)/.test(t))r=Z.news&&Z.news.length?Z.news.slice(0,2).join('. ')+'.':'Todo tranquilo.';
 else if(/(como estan|como andan|estan bien|felices)/.test(t)){const m=Z.ppl.reduce((s,a)=>s+a.mood,0)/Math.max(1,n);r=m>.2?'¡Estamos bien!':m<-.2||(Z.gov&&Z.gov.tyr)?'Hay tristeza y miedo en el pueblo.':'Vamos tirando.'}
 else if(/(creen en mi|me conocen|quien soy)/.test(t)){const f=c.faith;r=f>.5?`¡Sos ${G()}! ¡Te adoramos!`:f>.15?'Algunos creen en vos. Otros no.':'¿Una voz del cielo? Nadie sabe quién sos.'}
 else r=answer(sp,t,c);
 return{sp,r}}
function heard(c,v){addFaith(cw(),c,v)}
function act(raw){
 const w=cw(),c=sel!=null&&w.M.get(sel);
 if(!raw.trim())return;vsay(G(),raw,'me');
 if(!c||!c.alive){toast('Elegí un pueblo para hablarle.');vsay('Nadie','Primero bajá a una ciudad o elegí un pueblo en el mapa.');return}
 const t=arregla(norm(raw.replace(/\?/g,' '))),isQ=/\?/.test(raw)||/^ (quien|como|cuant|donde|cuando|por que|sos|eres|estas|crees|tenes|tienes|sabes|me conoces|en que |a que |con quien |para que |que (pasa|paso|siembr|cultiv|animal|crian|compr|vend|neces|pedis|te gust|me ped|hac|sab|quer|opin|es|tal|piens|sient))/.test(t);
 const named=findPeople(t),grp=findGroup(t),addr=selP&&Z&&Z.ppl.includes(selP)?selP:null;
 const tg=named.length?named:(grp&&grp.length?grp:null);
 const say=(a,s)=>{if(!a)return;a.bub={t:s,l:4.5};vsay(a.name,s)};
 const sceneOnly=()=>{if(!Z||view!=='scene'){vsay('Nadie','Para eso bajá a una ciudad.');return false}return true};
 // nombre de dios
 let m=t.match(/ (llamame|llamenme|mi nombre es|me llamo|soy (el|la) dios(a)? llamad[oa]) (.+) $/);
 if(m&&!isQ){S.god=raw.trim().split(/llamame|llámame|llamenme|llámenme|mi nombre es|me llamo/i).pop().trim().replace(/[.!¡]/g,'').slice(0,40)||S.god;renderTabs();renderPanel(true);save();vsay('Todos',`¡${S.god}! ¡Ese es tu nombre!`);if(Z)Z.ppl.filter(a=>!a.in).slice(0,5).forEach(a=>a.bub={t:`¡${S.god}!`,l:3});return}
 if(/ (pausa|deten(e|é)? el tiempo|congela) /.test(t)){speed=0;uiSpeed();vsay('Mundo','El tiempo se detuvo.');return}
 if(/ (mas rapido|acelera|apura) /.test(t)){speed=Math.min(3,speed+1);uiSpeed();vsay('Mundo','El tiempo corre más rápido.');return}
 if(isQ){if(!sceneOnly())return;const a=named[0]||addr;{const y=vozPorque(t,c,w,a,named,addr);if(y){say(y[1]||a||townSpeaker(),y[0]);heard(c,.01);return}}if(a){const s=firstContact(a,c)+answer(a,t,c);say(a,s);heard(c,.01);emo(a,'!')}else{const am=answerMundo(t,c,w);if(am){say(townSpeaker(),am);return}const{sp,r}=townAnswer(t,c);say(sp,r)}return}
 if(!sceneOnly())return;
 heard(c,.02);
 const targets=tg||(addr?[addr]:null),all=Z.ppl.filter(a=>!a.in);
 const respond=(list,kind)=>{const sp=list[0];if(sp)say(sp,firstContact(sp,c)+reply(sp,kind))};
 if(vozSit(t,c,w))return;
 if(vozLey(raw,t,c,w,{named,all,say,respond}))return;
 if(vozMundo(t,c,w,{named,addr,targets,all,say,respond}))return;if(vozSuelta(t,c,w,{named,addr,targets,all,say,respond}))return;
 if(/(saquen|saca|echen|echa|quiten|quitale|destituy|fuera).*( rey | reina | president| gobern| jef[ea] | caci[cq]| emperador| emperatriz| dictador| consul | primer ministro| lider| poder | tirano)/.test(t)){const L=byId(Z.gov.l),q=Z.ppl.filter(a=>a!==L&&a.age>=22&&a.age<62&&!a.jail&&!a.ac).sort((a,b)=>lead(b)-lead(a))[0];if(!L){vsay('Mundo','Nadie gobierna ahora.');return}if(!q){vsay('Mundo','No hay quién lo reemplace.');return}makeLeader(w,c,q);vsay('Mundo',`Sacan del poder a ${L.name} ${L.fam}. Ahora manda ${q.name} ${q.fam}.`);return}
 if(/(hagan|hacele|quiero|que haya).*(funeral|entierro|despedida)/.test(t)){const g=Z.graves[Z.graves.length-1];if(!g){vsay('Mundo','Todavía no murió nadie acá.');return}if(acto('funeral',{n:g.name,a:g.age,cause:g.cause,lid:0,fam:Z.ppl.filter(a=>a.par.includes(g.id)).map(a=>a.id),g})){vsay('Mundo',`Se juntan para despedir a ${g.name}.`)}else vsay('Mundo','Ahora no pueden.');return}
 if(vozVida(t,c,w,{named,addr,targets,all,say,respond}))return;
 // clima y tiempo
 if(/(baj(e|en|a) (el agua|las aguas)|se vaya el agua|retir(a|e|en) (el agua|las aguas)|(par[ae]|basta|termin).*inunda|sequen la ciudad)/.test(t)){if(Z.fl){Z.fl.ya=1;vsay('Mundo','El agua empieza a bajar.');for(const a of Z.ppl)if(!a.in&&rnd()<.4)a.bub={t:pick([`¡Gracias, ${S.god}!`,'¡Está bajando!']),l:3}}else vsay('Mundo','No hay ninguna inundación.');return}
 if(/(tsunami|maremoto|ola gigante)/.test(t)){if(shielded(c))return;c.harm++;if(!inunda(w,c,'mar'))vsay('Mundo',Z.fl?'La ciudad ya está bajo el agua.':'Ahora no se puede.');return}
 if(/(inund|diluvio|desbord|crecida)/.test(t)){if(shielded(c))return;c.harm++;if(!inunda(w,c,Z.shore.length?'rio':'lluvia',3.6))vsay('Mundo',Z.fl?'La ciudad ya está bajo el agua.':'Ahora no se puede.');return}
 if(/ (para|deten|basta|que pare|dejar? de) (de )?(llover|lluvia) /.test(t)){Z.rain=null;Z.wx='clear';vsay('Mundo','Dejó de llover.');return}
 if(/ (llov|lluvia|llueva) /.test(t)||/llov|lluvia|llueva/.test(t)){Z.rain={x:PX,y:PY,t:12};Z.wx='rain';Z.wxT=40;c.bless=Math.max(c.bless,20);respond(all.filter(a=>a.age>=6),'obey');vsay('Mundo','Empieza a llover.');return}
 if(/tormenta|truenos|relampag/.test(t)){Z.wx='storm';Z.wxT=40;vsay('Mundo','Se desata una tormenta.');all.slice(0,3).forEach(a=>a.bub={t:'¡A casa, rápido!',l:3});return}
 if(/nieve|nieva|nevar/.test(t)){Z.wx='snow';Z.wxT=40;vsay('Mundo','Empieza a nevar.');return}
 if(/ sol |despej|buen tiempo|cielo claro/.test(t)){Z.wx='clear';Z.rain=null;vsay('Mundo','Sale el sol.');return}
 if(/(sea|hag[ae]se|que se haga) de noche|anochezca/.test(t)){Z.t=cw().clk=Math.floor(Z.t/100)*100+60;vsay('Mundo','Cae la noche.');return}
 if(/(sea|hag[ae]se|que se haga) de dia|amanezca|que haya luz/.test(t)){Z.t=cw().clk=Math.floor(Z.t/100)*100+102;vsay('Mundo','Amanece.');return}
 const AW={gato:'cat',lobo:'wolf',oso:'bear',jaguar:'jaguar',serpiente:'snake',vibora:'snake',venado:'deer',ciervo:'deer',conejo:'rabbit',jabali:'boar',cabra:'goat',camello:'camel',mono:'monkey',reno:'reindeer',cocodrilo:'croc',tiburon:'shark',cangrejo:'crab',oveja:'sheep',vaca:'cow',gallina:'chick',perro:'dog',caballo:'horse',cerdo:'pig',chancho:'pig',pato:'duck'};
 const aw=Object.keys(AW).find(k=>t.includes(' '+k));
 if(aw&&/(mat[ae]n|maten|elimin|extermin|acab|fulmin|mata a|mata los)/.test(t)){const k=AW[aw],L=Z.an.filter(q=>q.k===k&&!q.dead);L.forEach(q=>{Z.bolts.push({x:q.x,y:q.y-3,t:.4});q.hp=0;q.dead=20;q.st='dead'});vsay('Mundo',L.length?`${L.length} ${AN[k].n}${L.length>1?'s':''} fulminad${L.length>1?'os':'o'}.`:`No hay ${AN[k].n}s cerca.`);return}
 if(aw&&/(mand|aparezc|traig|cre[ae]|suelt|que veng|quiero|pon|agreg)/.test(t)){const k=AW[aw],A=AN[k];if(A.pred&&shielded(c))return;let n=0;for(let i=0;i<3;i++){const pt=A.dom?[PX+(rnd()-.5)*40,PY+12]:spawnPt(A);if(pt){Z.an.push(mkAnimal(k,pt));n++}}Z.extraAn=Z.extraAn||{};Z.extraAn[k]=(Z.extraAn[k]||0)+n;
  vsay('Mundo',n?`Aparecieron ${n} ${A.n}${n>1?'s':''}.`:`Aquí no puede vivir un ${A.n}.`);if(n&&A.pred)all.slice(0,3).forEach(a=>a.bub={t:`¡${A.n[0].toUpperCase()+A.n.slice(1)}s! ¡Cuidado!`,l:3});return}
 if(/(incendi|prend(an|e|anle)? fuego|que arda|quem[ae]n?|fuego en)/.test(t)){if(shielded(c))return;const bt2=findB(t),b=bt2&&Z.bld.find(q=>q.ty===bt2);if(b)prende(b,.09);else igniteAt(PX+(rnd()-.5)*120,PY+(rnd()-.5)*80,.2);c.harm++;vsay('Mundo','Empieza un incendio. El viento lo empuja.');return}
 if(/(congel|hiel[oa]|helad|que haga frio|invierno)/.test(t)){Z.freeze=60;Z.melt=0;vsay('Mundo','El agua empieza a congelarse.');all.slice(0,3).forEach(a=>a.bub={t:'¡Brrr! ¡Se congela todo!',l:3});return}
 if(/(derrit|deshiel|que haga calor|calor|verano)/.test(t)){Z.melt=60;Z.freeze=0;vsay('Mundo','El hielo se derrite.');return}
 // nombre de cosas que regalar / castigos grandes
 if(/meteor/.test(t)){give(w,c,GIFTS[14]);vsay('Mundo',lastToast);return}
 if(/plaga|peste|epidemia/.test(t)){give(w,c,GIFTS[15]);vsay('Mundo',lastToast);return}
 if(/terremoto|temblor|sacud/.test(t)){quake(w,c);return}
 if(/tornado|huracan|ciclon|torbellino/.test(t)){tornado(w,c,20,40+rnd()*150);return}
 if(/ (comida|pan|frutas|alimento|banquete|de comer) /.test(t)&&/ (les doy|te doy|regalo|toma|tomen|aqui|coman|manda|envio|den|denles|dales|doy) /.test(t)){Z.stock.food=Math.min(200,Z.stock.food+10);Z.food.push({x:PX+(rnd()-.5)*40,y:PY+12,n:14});c.pop*=1.03;respond(all,'obey');vsay('Mundo','Cae comida del cielo.');return}
 // fiesta
 if(/fiesta|festival|celebr|bail|danc/.test(t)&&!named.length){Z.fest=20;all.forEach(a=>{a.st='idle'});evt(w,c,`Por orden de ${G()}, ¡hay fiesta en ${Z.city.n}!`);respond(all,'obey');return}
 if(!/ lena /.test(t)&&/ (vengan|reunanse|reunan|junten|junt[ea]nse|vengan todos|a la plaza|escuchenme|escuchen) /.test(t)){Z.gather=15;all.forEach(a=>a.st='idle');respond(all,'obey');vsay('Mundo','El pueblo se reúne en la plaza.');return}
 if(/ (adorenme|recen|rezen|oren|alab|veneren|adoren) /.test(t)){addFaith(w,c,.1);(targets||all).forEach(a=>{a.forceJob='pray';a.forceT=20;a.st='idle'});respond(targets||all,'obey');return}
 if(/multipli|tengan (mas )?hijos|reproduz|hagan bebes/.test(t)){Z.ppl.filter(a=>a.sex==='f'&&a.age>=18&&a.age<=42&&partnerOf(a)).forEach(a=>a.want=1);respond(all.filter(a=>a.age>=18),'obey');return}
 // política y guerra
 {const oc=w.civs.find(o=>o!==c&&o.alive&&t.includes(' '+norm(o.name).trim()+' '));
  if(!/(termin|basta|paren|pare |dejen|fin de|fin a|acaben|corten|sin guerra|no )/.test(t)&&/(guerra|invad|conquist|ataquen a los|atacar a los)/.test(t)&&!named.length){const o=oc||c.cont.map(i=>w.M.get(i)).filter(o=>o&&o.alive&&o.cities.length&&!atWar(w,c.id,o.id)).sort((a,b)=>dist(a.cities[0].i,c.cities[0].i)-dist(b.cities[0].i,c.cities[0].i))[0];if(!o){vsay('Mundo','Todavía no conocen a ningún otro pueblo.');return}const sp=townSpeaker();if(atWar(w,c.id,o.id)){say(sp,`Ya estamos en guerra con los ${o.name}.`);return}if(c.tr.co>.75&&c.faith<.4){say(sp,`No vamos a pelear con los ${o.name} porque una voz lo pida.`);return}declareWar(w,c,o,`por orden de ${G()}`);say(sp,`¡A las armas! ¡Contra los ${o.name}!`);return}
  if(/(paz con|firmen la paz|(termin|basta|paren|pare |dejen|fin de|fin a|acaben|corten).*(guerra|batalla)|alto el fuego)/.test(t)){const L=(w.gu||[]).filter(g=>(g.a===c.id||g.b===c.id)&&(!oc||g.a===oc.id||g.b===oc.id));if(L.length){L.forEach(g=>peace(w,g));respond(all,'obey')}else vsay('Mundo','No están en guerra.');return}
  if(/(elecciones|voten|que voten|a votar|urnas)/.test(t)){if(Z.el){vsay('Mundo','Ya hay elecciones en marcha.');return}const g=gvOf(c);if(!ELIGE[g.t]){if(Z.e<3){say(townSpeaker(),'¿Votar? Aquí siempre mandó el más respetado.');return}if(g.t==='dictadura'&&rnd()>.3+c.faith*.6){say(townSpeaker(),'Shh… acá nadie vota.');return}setGov(w,c,Z.e>=5?'democracia':'republica','reforma')}elStart(w,c,isCap(c,Z.ci)?'nacional':'alcalde',named[0]&&named[0].age>=24?named[0]:null);respond(all.filter(a=>a.age>=16),'obey');return}
  if(/(protest|manifest|marchen|salgan a la calle)/.test(t)){if(!riotStart(w,c,'protesta',addr&&addr.age>=16?addr:null))vsay('Mundo','Nadie quiere protestar ahora.');return}
  if(/(golpe de estado)/.test(t)){const ge=addr||named[0]||Z.ppl.filter(a=>a.role==='guardia')[0],L=byId(Z.gov.l);if(ge&&L&&ge!==L&&ge.age>=18){vsay('Mundo','Hay soldados en la plaza.');coup(w,c,ge,L)}else vsay('Mundo','No hay quien lo encabece.');return}
  if(/(asust|aterr)/.test(t)&&(named.length||addr)){const a=named[0]||addr;personAct('asustar',a);vsay('Mundo',`${a.name} sale corriendo.`);return}
  if(/(fund(en|a|ar)|colonic|nueva ciudad|otra ciudad)/.test(t)){const a=addr||named[0]||pick(all.filter(a=>a.age>=20&&a.age<50&&a.id!==Z.gov.l));if(a)giveIdea('fundar',a);return}}
 // relaciones
 if(/(casa(te|ense|r(se)?)|cas[ae]n|enamor|amense|ama a|novi[oa]s|besa|sean pareja|juntense)/.test(t)){
  let ps=named.slice();if(addr&&!ps.includes(addr))ps.unshift(addr);if(ps.length<2){vsay('Mundo','Decime los nombres de las dos personas (por ejemplo: «Kalu y Mina, cásense»).');return}
  const[a,b]=ps;if(a.age<18||b.age<18){vsay('Mundo','Son muy jóvenes para eso.');return}if(isFam(a,b)){vsay('Mundo','Son familia.');return}
  if(!obeys(a,c)&&!obeys(b,c)){say(a,`No amo a ${b.name}, ${G()}. No puedo obligar a mi corazón.`);return}
  pairUp(a,b);say(a,`¡${b.name}! Ahora lo veo claro…`);b.bub={t:'¡Te amo!',l:3};if(a.sex!==b.sex)(a.sex==='f'?a:b).want=1;clog(w,c,`${G()} unió a ${a.name} y ${b.name}`);return}
 if(/(perdon|paz|reconcil|dejen de pelear|deja de pelear|no peleen|sean amigos|hagan las paces)/.test(t)&&!/perdoname|perdonen? me/.test(t)){const L=targets||all;L.forEach(a=>{a.foes=a.foes.filter(id=>!L.some(x=>x.id===id));if(!targets)a.foes=[];if(a.plan&&a.plan.t!=='steal')a.plan=null;a.tr.k=Math.min(1,a.tr.k+.1)});
  if(Z.reb){Z.reb=null;Z.ppl.forEach(a=>{if(a.carry==='torch')a.carry=null;a.st='idle'})}respond(L,'obey');evt(w,c,`${G()} pidió paz y ${L.length>2?'el pueblo':'ellos'} hicieron las paces`);return}
 if(/(odi[ae]n|odia a|pele(en|a con)|ataca|sean enemigos)/.test(t)&&named.length>=1){let ps=named.slice();if(addr&&!ps.includes(addr))ps.unshift(addr);if(ps.length<2){vsay('Mundo','¿Quién contra quién?');return}const[a,b]=ps;a.foes.push(b.id);b.foes.push(a.id);a.plan={t:'fight',v:b.id};say(a,`¡${b.name} me las va a pagar!`);return}
 // muerte y castigos
 if(/(\bmat(a|e|en|ar|al[oa]s?|enl[oa]s?|ad)\b|muera|mueran|fulmin|elimin|asesin)/.test(t)){
  const vic=named.find(x=>x!==addr)||(named[0]);if(!vic){vsay('Mundo','¿A quién?');return}if(vic.age<14){vsay('Mundo',`${vic.name} es apenas un niño. El cielo no obedece.`);return}
  if(addr&&addr!==vic){if(obeys(addr,c)&&addr.tr.k<.5){addr.plan={t:'kill',v:vic.id};say(addr,addr.tr.k<0?`Con gusto, ${G()}.`:`Si es tu voluntad… lo haré.`);bio(addr,`recibió la orden de ${G()} de matar a ${vic.name}`)}else say(addr,`¡No! No voy a matar a ${vic.name}, ni aunque me lo pidas.`);return}
  if(shielded(c))return;Z.bolts.push({x:vic.x,y:vic.y-4,t:.4});c.harm++;clog(w,c,`${G()} fulminó a ${vic.name} ${vic.fam}`);die(vic,`fulminad${gx(vic,'o','a')} por ${G()}`);vsay('Mundo',`${vic.name} cae fulminad${gx(vic,'o','a')}.`);all.slice(0,4).forEach(a=>a.bub={t:pick([`¡${G()} está enojado!`,'¡Aaah!','¿Qué hicimos mal?']),l:3});return}
 if(/(libera|liberen|suelt[ae]n?|saquen de la carcel)/.test(t)){const L=named.length?named:Z.ppl.filter(a=>a.jail);L.forEach(a=>{if(a.jail){a.jail=0;a.in=0;a.st='idle';bio(a,`fue liberad${gx(a,'o','a')} por orden de ${G()}`);a.bub={t:`¡Gracias, ${G()}!`,l:3}}});vsay('Mundo',L.length?'Liberados.':'No hay presos.');return}
 if(/(encarcel|a la carcel|arrest|preso|presa|castig)/.test(t)&&named.length){named.forEach(a=>{if(Z.e<2){a.job='leave';a.st='walk';go(a,exitX(a),RY+3,0);bio(a,`fue desterrad${gx(a,'o','a')} por ${G()}`)}else{a.jail=8;Z.needJail=1;a.st='idle';bio(a,`fue encarcelad${gx(a,'o','a')} por orden de ${G()}`)}a.bub={t:'¿¡Por qué yo!?',l:3}});evt(w,c,`${G()} castigó a ${named.map(a=>a.name).join(', ')}`);return}
 if(/(destierr|ech(a|en|alo|ala)|expuls|que se vaya|fuera de)/.test(t)&&named.length){named.forEach(a=>{a.job='leave';a.st='walk';go(a,exitX(a),RY+3,0);bio(a,`fue expulsad${gx(a,'o','a')} por ${G()}`);a.bub={t:'Está bien… me voy.',l:3}});return}
 // gobierno
 if(/(derroc|derroqu|rebel|revoluc|levant[ae]nse|abajo (el|la|con))/.test(t)){const L=byId(Z.gov.l);if(!L){vsay('Mundo','No hay nadie a quien derrocar.');return}const reb=Z.ppl.filter(a=>a.age>=16&&a!==L&&a.role!=='guardia'&&!a.jail&&(obeys(a,c)||a.foes.includes(L.id))).slice(0,12);if(reb.length<2){vsay('Mundo','Nadie se anima a rebelarse.');return}Z.gov.un=1;startReb(w,c,reb,L);vsay('Mundo',`¡${reb.length} personas se levantan contra ${L.name}!`);return}
 if(/(sea|sera|hagan|nombr|coron|elij|vote|pongan)\b.*(jefe|jefa|cacique|rey|reina|emperador|emperatriz|presidente|presidenta|alcalde|alcaldesa|dictador|lider|gobern)/.test(t)){const a=named.find(x=>x!==byId(Z.gov.l))||named[0];if(!a){vsay('Mundo','¿Quién querés que gobierne?');return}if(a.age<16){vsay('Mundo','Es un niño.');return}makeLeader(w,c,a);respond([a],'obey');return}
 // sanar, locura, carácter
 if(/(\bcur[aeo]|\bsan(a|en|ar)\b|bendi|salv[ae])/.test(t)){const L=targets||Z.ppl.filter(a=>a.sick||a.role==='loco');L.forEach(a=>{a.bless=30;a.sick=0;a.mood+=.4;if(a.role==='loco'){a.role=null;bio(a,`recuperó la razón gracias a ${G()}`)}a.tr.san=Math.max(a.tr.san,.85);puff(a.x,a.y,'#fff3a0',10,10)});addFaith(w,c,.05);respond(L.length?L:all,'obey');vsay('Mundo',L.length?`${L.length} bendecid${L.length>1?'os':'o'}.`:'Nadie estaba enfermo.');return}
 if(/(enloquec|volve(te|r)?(se)? loc|pierd[ae] la razon)/.test(t)&&targets){targets.forEach(a=>{a.tr.san=.1;a.role='loco';bio(a,`perdió la razón por voluntad de ${G()}`)});respond(targets,'obey');return}
 const tr=(re,k,v,msg)=>{if(re.test(t)){const L=targets||all;L.forEach(a=>{a.tr[k]=clamp(a.tr[k]+v,k==='k'?-1:0,1)});respond(L,'obey');vsay('Mundo',msg);return true}return false};
 if(tr(/ (se[ae]n? (mas )?(buen[oa]s?|amables?|bondados[oa]s?)|bondad|no sean malos) /,'k',.35,'Sus corazones se ablandan.'))return;
 if(tr(/ (se[ae]n? (mas )?(mal[oa]s?|malvad[oa]s?|cruel(es)?))/,'k',-.35,'Sus corazones se endurecen.'))return;
 if(tr(/valient|coraje|no tengan miedo/,'brave',.3,'Se sienten más valientes.'))return;
 if(tr(/inteligent|sabi[oa]s?|list[oa]s?|piensen/,'iq',.25,'Sus mentes se aclaran.'))return;
 if(!targets&&/^ (no|nunca|jamas|prohibido) /.test(t)&&t.trim().split(' ').length>2){const q=dgLee(t,1);if(q){decreto(w,c,raw,q);respond(all.filter(a=>a.age>=14),'obey');vsay('Mundo','Queda como ley. Sus nietos la van a recordar a su manera.');return}}
 // construir
 const bt=findB(t);
 if(bt&&/(constru|edific|levant|hag(an|a|e)|haz|hace|quiero un|necesitan un)/.test(t)){if(bt==='jail'&&Z.e<2){vsay('Mundo','Todavía no saben construir una cárcel.');return}
  const s=freeSlot(bt);if(!s){vsay('Mundo','No queda espacio para construir.');return}Z.bld.push(newBld(bt,s,Z.e,{extra:1}));clearTrees(s.x,s.y);navBuild();if(bt==='jail')Z.needJail=1;if(bt==='temple')addFaith(w,c,.15);
  Z.ppl.filter(a=>a.age>=16&&!a.in).slice(0,5).forEach(a=>{a.forceJob='build';a.forceT=15;a.st='idle'});respond(all.filter(a=>a.age>=16),'obey');evt(w,c,`Por orden de ${G()} empezaron a construir: ${bName({ty:bt,e:Z.e}).toLowerCase()}`);return}
 // inventar / regalar saberes
 const k=findTech(t);
 if(k!=null&&/(les doy|te doy|regalo|toma|tomen|reciban|aqui tienen|les dejo|les mando|les envio|denles|dales|\bden\b|doy)/.test(t)){give(w,c,{n:T[k][0],k});vsay('Mundo',lastToast);return}
 if(k!=null){const inv=byId(Z.inv)||townSpeaker();
  if(has(c,k)){say(inv,`¡Ya sabemos ${T[k][0]}, ${G()}!`);return}
  if(!avail(c,k)){const miss=T[k][2].filter(p=>!has(c,p)).map(p=>T[p][0]);say(inv,`Queremos aprender ${T[k][0]}, pero primero necesitamos ${miss.join(' y ')}.`);const first=T[k][2].find(p=>!has(c,p)&&avail(c,p));if(first!=null){c.goal=first}return}
  c.goal=k;c.rp+=cost(c)*.2;say(inv,`¡Entendido! Voy a empezar con ${T[k][0]}: primero hay que ${STEPS[k][0]}.`);clog(w,c,`${G()} les sugirió investigar ${T[k][0]}`);return}
 // trabajos
 for(const[j,re]of JSYN)if(re.test(t)){const L=targets||(addr?[addr]:all.filter(a=>a.age>=14));let ok=0;L.forEach(a=>{if(obeys(a,c)){a.forceJob=j;a.forceT=25;a.st='idle';ok++}});respond(L,ok?'obey':'refuse');return}
 if(vozVaga(t,c,named,addr,say))return;
 {const q=!targets&&dgLee(t,1);if(q){decreto(w,c,raw,q);respond(all.filter(a=>a.age>=14),'obey');vsay('Mundo','Queda como ley. Sus nietos la van a recordar a su manera.');return}}
 // si no entendieron: palabras sagradas
 const a=addr||named[0]||townSpeaker();if(a){prophet(w,c,a,raw.trim().slice(0,140));vsay(a.name,`«${raw.trim().slice(0,60)}» — así habló ${G()}.`)}}
// chismes entre vecinos
function gossip(a,b,c){const g=G(),L=Z.gov&&byId(Z.gov.l),fo=a.foes.map(byId).filter(Boolean)[0],cr=a.crush!=null&&byId(a.crush);
 const o=[];if(Z.news&&Z.news.length)o.push(`¿Supiste? ${Z.news[rnd()*Math.min(3,Z.news.length)|0]}`);
 if(L&&Z.gov.tyr&&a.tr.brave>.4&&a.role!=='guardia')o.push(`${L.name} cada día está peor…`);if(L&&!Z.gov.tyr)o.push(`Dicen que ${L.name} gobierna bien.`);
 if(fo)o.push(`No soporto a ${fo.name}.`);if(cr)o.push(`¿Viste a ${cr.name}? Hoy estaba hermos${gx(cr,'o','a')}…`);
 if(c.goal!=null)o.push(`${(byId(Z.inv)||{}).name||'Alguien'} sigue con eso de ${T[c.goal][0]}…`);
 if(Z.wx==='rain')o.push('Qué lluvia, ¿no?');if(Z.season===3)o.push('Qué frío hace…');if(Z.season===0)o.push('Ya llegó la primavera.');
 if(c.faith>.3)o.push(`Anoche soñé con ${g}.`);if(c.fe&&(a.cr||0)>.4)o.push('¿Ya llevaste tu ofrenda?');if(Z.e>=2&&a.cls===0)o.push('Todo está carísimo.','Los ricos cada vez tienen más.');if(Z.e>=2&&a.cls===2)o.push('Acabo de agrandar la casa.','El negocio va de maravilla.');if(a.of&&PROF[a.of]&&a.of!=='recolector')o.push(...({campesino:['La tierra está buena este año.'],ganadero:['Nació una cría esta mañana.'],pescador:['Hoy picaron poco.'],carpintero:['Me encargaron otra mesa.'],medico:['Tengo muchos pacientes.'],maestro:['Los chicos aprenden rápido.'],musico:['Estoy componiendo algo nuevo.'],vendedor:['Llegó mercadería nueva.'],cocinero:['Vení a probar el guiso.'],herrero:['Me duelen los brazos de tanto martillar.']}[a.of]||[]));if(a.hob&&a.hob[0]&&HOB[a.hob[0]])o.push(`Mañana voy a ${HOB[a.hob[0]].n.replace(' su ',' mi ')}. ¿Venís?`);if(a.mood<-.3)o.push('Ando triste estos días.');o.push(pick(['¿Cómo está tu familia?','Hoy hace buen día.','¿Qué vas a comer hoy?']));
 return pick(o)}
function gossipReply(b,a){if(b.foes.includes(a.id))return pick(['No me hables.','¿Y a vos qué te importa?']);if(b.role==='loco'){const r=pick(RAVE);return typeof r==='function'?r():r}
 return pick(['¡No me digas!','Ya lo sabía.','Mmm… puede ser.','¡Qué barbaridad!','Tenés razón.','Bien, gracias.','Shh, no tan fuerte.'])}
