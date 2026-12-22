// Lo que cada persona quiere, cuánto le falta y qué piensan los demás de ella. Las metas cambian con la vida: una muerte, un hijo o los años las dan vuelta.
// a.dream: clave de la meta · a.dreamOk: ya la cumplió (en ese año) · a.mv: persona a la que apunta · a.rep: -1..1 · a.rpq: por qué
DREAMS.push({k:'venganza',t:'vengar a los suyos'},{k:'justicia',t:'ver caer a quien abusa del poder'},{k:'fortuna',t:'no ser pobre nunca más'},{k:'legado',t:'que sus hijos vivan mejor'},{k:'fama',t:'que todos recuerden su nombre'},{k:'cielo',t:'que vos le contestes'},{k:'paz',t:'que se terminen las peleas'});
const skMax=a=>a.sks?Math.max(0,...Object.values(a.sks)):0,hijos=a=>Z.ppl.filter(k=>k.par.includes(a.id));
// cuánto le falta (0 a 1)
const META={
 familia:a=>(partnerOf(a)?.55:a.crush!=null?.2:0)+(hijos(a).length?.45:0),
 poder:a=>title(a)?1:Math.min(.9,(Z.el&&Z.el.c.some(q=>q.id===a.id)?.4:0)+lead(a)*.32+Math.max(0,a.rep||0)*.3),
 saber:a=>a.role==='inventor'?1:Math.min(1,((a.sks&&a.sks.study||0)+a.tr.iq*2)/10),
 amigos:a=>Math.min(1,(a.amig||[]).length/3),
 oficio:a=>Math.min(1,skMax(a)/18),
 vejez:a=>Math.min(1,Math.max(0,(a.age-30)/Math.max(1,Z.lifespan-38))),
 venganza:a=>{const v=a.mv!=null&&byId(a.mv);return!v||v.jail||v.doom?1:a.plan&&a.plan.v===a.mv?.7:.3},
 justicia:a=>Z.gov&&Z.gov.tyr?Math.min(.9,.15+(Z.gov.un||0)*.8):1,
 fortuna:a=>Z.e<2?1:Math.min(1,(a.w||0)/((Z.med||8)*2.4)),
 legado:a=>{const h=hijos(a);return h.length?Math.min(1,h.filter(k=>k.age>=16&&(k.cls||0)>=1&&!k.jail).length/Math.min(2,h.length)*.9+(h.some(k=>hijos(k).length)?.4:0)):.05},
 fama:a=>Math.min(1,Math.max(0,a.rep||0)/.62),
 cielo:a=>a.eco&&!a.eco.g?1:Math.min(.8,(a.cr||0)*.8),
 paz:a=>Math.max(0,1-a.foes.length*.25-(atWarAny(Z.w,curZC())?.4:0)-(Z.riot||Z.reb?.3:0))};
const metaP=a=>a.dream&&META[a.dream]?clamp(META[a.dream](a),0,1):0;
// qué querría ahora
function metaElige(a){const t=a.tr,e=Z.e,L=[['familia',a.age<40&&!hijos(a).length?1.5:.05],['poder',t.amb>.55?t.amb*1.6:.1],['saber',t.iq*1.1],['amigos',(a.amig||[]).length<3?.6+Math.max(0,t.k)*.4:.05],['oficio',.7],['vejez',a.age>Z.lifespan*.55?1.4:.08],['justicia',Z.gov&&Z.gov.tyr&&t.brave>.4?2:0],['fortuna',e>=2&&a.cls===0?1.6:e>=2&&t.k<0?.8:.1],['legado',hijos(a).length&&a.age>32?1.2:0],['fama',t.amb*.8],['cielo',(a.cr||0)>.6?(a.cr||0):0],['paz',t.k>.3?a.foes.length?1.1:.5:0]].filter(q=>q[0]!==a.dream&&q[1]>0&&META[q[0]](a)<.95);let r=rnd()*L.reduce((s,q)=>s+q[1],0);for(const q of L){r-=q[1];if(r<=0)return q[0]}return L.length?L[0][0]:'vejez'}
const metaT=k=>(DREAMS.find(d=>d.k===k)||DREAMS[0]).t;
function metaCambia(a,k,por){if(a.dream===k&&!a.dreamOk)return;a.dream=k;a.dreamOk=0;a.dY=Z.yr;bio(a,`${por?mayus(por)+', ':''}ahora quiere ${metaT(k)}`)}
// cada año: cumplir, cambiar, empujar
dreamCheck=function(a,c){if(a.age<16||a.jail)return;if(!a.dream){a.dream=metaElige(a);a.dY=Z.yr}
 if(a.dreamOk){if(Z.yr-(a.dY||0)>4&&rnd()<.4)metaCambia(a,metaElige(a),'');return}
 const p=metaP(a);if(p>=.999){a.dreamOk=1;a.dY=Z.yr;a.mood=Math.min(1,a.mood+.7);bio(a,'cumplió su meta: '+metaT(a.dream));repu(a,.06,'cumplió lo que se propuso');emo(a,'heart',3);if(!a.in&&!a.bub)a.bub={t:pick(['¡Lo logré!','¡Era esto lo que quería!']),l:3};if(a.dream==='venganza')a.mv=null;return}
 if(a.dream==='venganza'&&a.mv!=null&&rnd()<.35&&!a.plan){if(a.tr.k<.15&&a.tr.brave>.35)a.plan={t:a.tr.k<-.35&&rnd()<.4?'kill':'fight',v:a.mv};else if(rnd()<.3){metaCambia(a,'paz','se cansó de odiar');a.foes=a.foes.filter(i=>i!==a.mv);a.mv=null}}
 if(a.dream==='justicia'&&Z.gov&&Z.gov.tyr)Z.gov.un=Math.min(1,(Z.gov.un||0)+.012);
 if(a.dream==='paz'&&a.foes.length&&rnd()<.4){const i=a.foes.pop(),o=byId(i);if(o){o.foes=o.foes.filter(k=>k!==a.id);bio(a,`hizo las paces con ${o.name}`)}}
 if(Z.yr-(a.dY||0)>16&&p<.4&&rnd()<.25)metaCambia(a,metaElige(a),'se cansó de esperar')};
// trabajo que la acerca a lo que quiere
const METJ={saber:['study'],amigos:['chat'],familia:['date'],cielo:['pray','worship'],fama:['art'],legado:['help'],fortuna:['trade','craft','factory'],paz:['chat']};
{const think0=think;think=function(a,c){if(!a.force2&&!(a.forceT>0)&&a.age>=16&&!a.dreamOk&&METJ[a.dream]&&rnd()<.16)a.force2=pick(METJ[a.dream]);think0(a,c)}}
// las grandes cosas de la vida cambian lo que uno quiere
{const murder1=murder;murder=function(w,c,a,v){const fam=relatives(v).map(k=>k.id),n0=Z.graves.length;murder1(w,c,a,v);if(Z.ppl.includes(v))return;const preso=a.jail||a.doom||a.job==='leave';for(const i of fam){const k=byId(i);if(!k||k===a||k.age<14||preso&&rnd()<.7)continue;k.mv=a.id;if(preso||k.foes.includes(a.id))metaCambia(k,'venganza',`desde la muerte de ${v.name}`)}}}
{const birth1=birth;birth=function(c,m){const n=Z.ppl.length;birth1(c,m);const p=partnerOf(m);if(Z.ppl.length>n){const b=Z.ppl[Z.ppl.length-1];b.rep=clamp(((m.rep||0)+(p&&p.rep||0))*.18,-.25,.25);for(const q of[m,p])if(q&&q.dream!=='legado'&&hijos(q).length===1&&rnd()<.4)metaCambia(q,'legado',`desde que nació ${b.name}`)}}}
// un empujón tuyo
function metaAyuda(a){const c=curZC(),w=Z.w,k=a.dream||(a.dream=metaElige(a));if(a.dreamOk)metaCambia(a,metaElige(a),'');const K=a.dream;a.in=0;Z.beam={x:a.x,y:a.y,t:1.3};sfx('bendicion');emo(a,'!',3);let t='Siento que hoy es distinto.';
 if(K==='familia'){if(!partnerOf(a)){const o=Z.ppl.filter(x=>x!==a&&x.sex!==a.sex&&x.age>=18&&x.age<=50&&!partnerOf(x)&&!isFam(a,x)&&!x.jail&&Math.abs(x.age-a.age)<16)[0];if(o){pairUp(a,o);t=`Es ${o.name}. Siempre fue ${o.name}.`}else t='Alguien va a llegar. Lo sé.'}else{a.want=1;const p=partnerOf(a);if(p)p.want=1;t='Vamos a tener un hijo.'}}
 else if(K==='poder'){giveIdea('gobernar',a);return}else if(K==='saber'){a.sks=a.sks||{};a.sks.study=(a.sks.study||0)+5;a.tr.iq=Math.min(1,a.tr.iq+.12);t='¡Ahora entiendo cómo funciona!'}
 else if(K==='amigos'){const L=around(a.x,a.y,150).filter(o=>o!==a&&o.age>=14&&!(a.amig||[]).includes(o.id)).slice(0,2);a.amig=a.amig||[];for(const o of L){a.amig.push(o.id);(o.amig=o.amig||[]).push(a.id);o.bub={t:`¿Te sentás conmigo, ${a.name}?`,l:3.5}}t='Hoy tengo ganas de hablar con todos.'}
 else if(K==='oficio'){const s=Object.entries(a.sks||{}).sort((x,y)=>y[1]-x[1])[0];a.sks=a.sks||{};a.sks[s?s[0]:'craft']=Math.min(30,(s?s[1]:0)+8);t='Mis manos saben solas.'}
 else if(K==='vejez'){a.lv=(a.lv||0)+8;a.hp=1;a.sick=0;t='Me duele menos todo.'}else if(K==='fortuna'){a.w=(a.w||0)+(Z.med||2)*2.5;t='¡Encontré una bolsa enterrada!'}
 else if(K==='venganza'){const v=byId(a.mv);if(v&&!v.jail){punish(w,c,v,'lo que hizo',12);t='El cielo lo vio todo.'}}else if(K==='justicia'){Z.gov.un=Math.min(1,(Z.gov.un||0)+.3);a.tr.brave=Math.min(1,a.tr.brave+.2);t='Ya no le tengo miedo.'}
 else if(K==='legado'){for(const h of hijos(a)){h.w=(h.w||0)+(Z.med||2);h.sick=0;h.tr.iq=Math.min(1,h.tr.iq+.1)}t='A mis hijos les va a ir bien.'}else if(K==='fama'){repu(a,.4,`${S.god} se fijó en ${gx(a,'él','ella')}`);say(around(a.x,a.y,60).filter(o=>o!==a),[`¿Ese no es ${a.name}?`.replace('Ese',gx(a,'Ese','Esa')),'Dicen que el cielo le habla.'],3.5,.5);t='¿Por qué me miran así?'}
 else if(K==='cielo')t=`Me contestaste, ${S.god}.`;else if(K==='paz'){for(const i of a.foes){const o=byId(i);if(o)o.foes=o.foes.filter(k=>k!==a.id)}a.foes=[];t='Ya no tengo cuentas con nadie.'}
 ecoP(a,`lo ayudaste a ${metaT(K)}`.replace('lo ayudaste',gx(a,'lo ayudaste','la ayudaste')));bio(a,`sintió que ${S.god} ${gx(a,'lo','la')} ayudaba a ${metaT(K)}`);a.cr=clamp((a.cr||0)+.15,0,1);a.bub={t,l:4.5};fcSube(c,.02);if(typeof hito==='function')hito('meta')}
PACT.splice(1,0,{id:'meta',n:'Ayudar con su meta',i:'star',d:'Un empujón hacia lo que quiere',min:16});
{const personAct0=personAct;personAct=function(id,a){if(id!=='meta')return personAct0(id,a);if(!Z||!a||!Z.ppl.includes(a)||a.age<16)return;buzz(16);metaAyuda(a)}}

// ================= reputación =================
function repu(a,v,q){if(!a)return;a.rep=clamp((a.rep||0)+v,-1,1);if(Math.abs(v)>=.05&&q)a.rpq=q}
// lo que se comenta sale de lo que le pasa y hace
const REPR=[[/^mató a .* y nadie lo supo/,0],[/^mató a /,-.55,'mató a alguien'],[/^le robó a/,-.12,'roba'],[/^fue a la cárcel|^fue desterrad/,-.28,'tuvo problemas con la ley'],[/^fue acusad.* injustamente/,-.2,'está bajo sospecha'],[/^salió de la cárcel/,.08,'pagó lo que debía'],[/^cerró el parlamento|^se volvió (un|una) tiran/,-.6,'abusa del poder'],[/^encabezó un golpe/,-.2,'intentó tomar el poder'],[/^ganó las elecciones|^fue reelect/,.22,'ganó una elección'],[/^lideró la rebelión/,.3,'se plantó contra el poder'],[/^es conocid.* por su bondad/,.4,'ayuda a todos'],[/^perdonó a sus enemigos|^hizo las paces/,.1,'sabe perdonar'],[/^organizó una fiesta/,.12,'hizo la mejor fiesta'],[/^tiene un amorío|^tuvo un amorío/,0],[/^se volvió (el|la) invent|^tuvo una idea/,.2,'tiene ideas brillantes'],[/^rescató|^salvó/,.35,'salvó a alguien'],[/^curó/,.1,'cura a la gente'],[/^le ganó una pelea/,.02],[/^perdió una pelea/,-.02],[/^se dedicó al arte/,.08,'hace cosas hermosas'],[/^fue descubiert|desenmascar|^mintió/,-.6,'mintió delante de todos'],[/^organizó una protesta/,.05,'dice lo que piensa'],[/^le prendió fuego/,-.4,'le prende fuego a las cosas'],[/^se entregó a la bebida/,-.1,'bebe de más']];
{const bio1=bio;bio=function(a,t){bio1(a,t);for(const r of REPR)if(r[0].test(t)){if(r[1])repu(a,r[1],r[2]);break}}}
const repW=a=>{const v=a.rep||0,g=(m,f)=>gx(a,m,f);return v>.62?`Toda la ciudad ${g('lo','la')} admira`:v>.25?g('Bien visto','Bien vista'):v>-.2?'':v>-.55?g('Mal visto','Mal vista'):`Le tienen miedo o ${g('lo','la')} evitan`};
// de un año a otro: se olvida de a poco, atrae amigos o los aleja
{const socialYear0=socialYear;socialYear=function(w,c){socialYear0(w,c);for(const a of Z.ppl){if(a.age<12||!a.rep)continue;a.rep*=.97;if(a.role==='santo')repu(a,.03,'ayuda a todos');if(a.rep<-.35&&(a.amig||[]).length&&rnd()<.3){const i=a.amig.pop(),o=byId(i);if(o&&o.amig){o.amig=o.amig.filter(k=>k!==a.id);bio(a,`${o.name} dejó de hablarle`)}}if(a.rep<-.4)a.mood-=.05;else if(a.rep>.4){a.mood+=.04;if((a.amig||[]).length<5&&rnd()<.25){const o=pick(Z.ppl);if(o!==a&&o.age>=14&&!o.foes.includes(a.id)&&!(a.amig||[]).includes(o.id)){(a.amig=a.amig||[]).push(o.id);(o.amig=o.amig||[]).push(a.id)}}}}}}

// ¿por qué está así? la razón más fuerte de su ánimo
function porqueP(a){const L=[],add=(v,t)=>L.push([v,t]),last=re=>{const b=a.bio.find(b=>re.test(b.t)&&a.age-b.g<=6);return b&&b.t};let q;if(a.mourn>0&&(q=last(/^perdió a/)))add(-.8,q);if(a.sick)add(-.5,'tiene una enfermedad');if(a.eat<.3&&Z.e<6)add(-.6,'tiene hambre');if(a.temp<.35)add(-.6,'se está congelando');if(a.jail)add(-.7,'está en la cárcel');if(Z.gov&&Z.gov.tyr&&Z.gov.l!==a.id)add(-.35,'vive bajo una tiranía');if(q=last(/^fue abandonad|^se le rompió|^descubrió que/))add(-.6,q);if(a.cls===0&&Z.e>=2)add(-.25,'no le alcanza para vivir');if((a.rep||0)<-.35)add(-.4,a.rpq?`dicen que ${a.rpq}`:'nadie le habla');if(a.foes.length>1)add(-.15,'tiene enemigos');
 if(a.dreamOk&&Z.yr-(a.dY||0)<5)add(.7,`cumplió lo que quería: ${metaT(a.dream)}`);if(q=last(/^se casó/))add(.5,q);if(q=last(/^tuvo a /))add(.4,q);if((a.rep||0)>.4)add(.35,a.rpq?`dicen que ${a.rpq}`:'la gente confía');if((a.amig||[]).length>2)add(.25,'tiene buenos amigos');if(a.cls===2&&Z.e>=2)add(.2,'le sobra de todo');const m=a.mood,s=m<-.15?-1:m>.35?1:0;if(!s)return'';const x=L.filter(q=>q[0]*s>0).sort((p,q)=>Math.abs(q[0])-Math.abs(p[0]))[0];return x?x[1]:''}
