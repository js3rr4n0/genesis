// Civilizaciones: descubrimientos, expansión, guerras, trascendencia y regalos.
const W=160,H=100,N=W*H,KEY='genesis-v2';
// idioma: el que eligió, o el del teléfono. Quien ya venía jugando sigue en castellano hasta que lo cambie
const EN=(()=>{try{const g=k=>{try{return typeof localStorage!=='undefined'?localStorage.getItem(k):null}catch(e){return null}},q=JSON.parse(g('genesis-cfg')||'{}').lang;if(q)return q==='en';if(g(KEY))return false;return typeof navigator!=='undefined'&&!!navigator.language&&!/^(es|ca|gl|eu|pt|it)/i.test(navigator.language)}catch(e){return false}})(),LOC_=EN?'en-US':'es';
const ERAS=['Prehistoria','Neolítico','Edad del Bronce','Antigüedad','Edad Media','Renacimiento','Era Industrial','Era de la Información','Era Espacial','Era Estelar'];
const DT=[10,8,6,4,3,2,1,1,1,1],YDT=[3,2.5,2,1.5,1,1,.5,.3,.3,.3];
const SPEEDS=[0,1,3,10],SMUL=[0,1,2,3];
// durante una escena filmada con un acto de verdad, el tiempo corre normal
const filmando=()=>typeof CINE!=='undefined'&&CINE.on&&CINE.on.act?1:0,smul=()=>filmando()||SMUL[speed];
const T=[
['Fuego',0,[]],['Herramientas de piedra',0,[]],['Lenguaje',0,[]],['Caza organizada',0,[1,2]],['Ropa y abrigo',0,[1]],
['Cerámica',1,[0]],['Agricultura',1,[2,1]],['Domesticación',1,[3]],['Escritura',2,[6,2]],['La rueda',2,[7,1]],
['Bronce',2,[5,0]],['Matemáticas',2,[8]],['Botes y velas',2,[1,4]],['Hierro',3,[10]],['Lógica y filosofía',3,[11,8]],
['Alquimia',3,[10,14]],['Arquitectura',3,[11,10]],['Medicina',4,[15,8]],['Imprenta',4,[8,13]],['Pólvora',4,[15]],
['Navegación oceánica',4,[12,11]],['Método científico',5,[14,18]],['Química',5,[15,21]],['Máquina de vapor',5,[13,21]],['Electricidad',6,[22,23]],
['Industria',6,[23]],['Vuelo',6,[25,24]],['Computación',7,[24,11]],['Energía nuclear',7,[22,27]],['Internet',7,[27]],
['Inteligencia artificial',8,[29]],['Viaje espacial',8,[26,28]],['Fusión',8,[28,30]],['Colonias espaciales',9,[31,32]],['Viaje interestelar',9,[33]],
['Sospecha de la simulación',9,[30,32]],['Contacto con el creador',9,[35]],['Trascendencia',9,[36,34]]];
const FOODM={6:2.5,7:1.3,9:1.1,13:1.2,22:1.5,25:1.6,32:2,33:1.5};
const CAPM={4:1.15,16:1.3,17:1.2,24:1.3,25:2,27:1.2,32:2,33:2};
const RESM={2:1.3,8:1.6,11:1.3,14:1.4,18:1.8,21:2,27:2.5,29:2,30:3};
const MILM={3:1.3,10:1.5,13:2,19:3,25:2,28:3};
const FOOD=[0,0,1.5,3,1.8,.4,1.2,.2,.6,0];
const SY=['ka','lu','ri','to','ma','ne','sha','zo','ul','an','ki','mo','ra','te','yu','xi','na','go','be','or','tla','qu','ze','ha','mi','do','wa','el','is','ok','yan','ti','se','pa','li','ru'];
const CUL=['veneran a los ríos','cuentan historias bajo las estrellas','pintan sus cuerpos de ocre','honran a sus ancestros','danzan para pedir lluvia','tallan figuras de animales','creen que el mar está vivo','miden el tiempo con la luna','cantan antes de cada cacería','entierran a sus muertos con flores','creen que el fuego tiene alma','comparten todo lo que cazan','temen a los truenos','celebran cada nacimiento con tambores'];
const GIFTS=[
 {n:'Fuego',k:0,d:'una llama eterna'},{n:'Semillas',k:6,d:'agricultura'},{n:'Mineral de cobre',k:10,d:'bronce'},
 {n:'Hierro',k:13,d:'armas y arados'},{n:'La rueda',k:9,d:'transporte'},{n:'Libro de lógica',k:14,d:'pensamiento'},
 {n:'Kit de química',k:22,d:'reacciones'},{n:'Medicina',k:17,d:'curar plagas'},{n:'Electricidad',k:24,d:'energía'},
 {n:'Computadora',k:27,d:'información'},{n:'Lluvia',f:'rain',d:'cosechas abundantes'},{n:'Inspiración',f:'insp',d:'una idea genial'},
 {n:'Señal en el cielo',f:'sign',d:'que sepan de vos'},{n:'Más gente',f:'pop',d:'nacimientos'},
 {n:'Meteorito',f:'met',d:'destrucción',bad:1},{n:'Plaga',f:'plague',d:'enfermedad',bad:1}];

const pick=a=>a[Math.random()*a.length|0];
const nm=n=>{let s='';for(let i=0;i<n;i++)s+=pick(SY);return s[0].toUpperCase()+s.slice(1)};
// tu nombre bien dicho: «Gracias, Creador», «la voz del Creador», «El Creador está enojado»
let txG='',txR=null;
function tx(s){s=String(s);const g=S.god;if(s===g)return s;if(s.includes(' de el ')||s.includes(' a el '))s=s.replace(/ de el /g,' del ').replace(/ a el /g,' al ');const v=/^(el|la|los|las) /i.test(g)?g.replace(/^\S+ /,''):g;if(!s.includes(v))return s;
 if(txG!==g){txG=g;const q=g.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');txR=[new RegExp(', '+q+'(?=[.!?…»]|$)','g'),new RegExp('(^|[¡«¿] ?)'+q+', (?=cuid|dame|acept|escuch|sabemos)','g'),new RegExp('(^|[¡¿«]|[.!?…] )'+q,'g')]}
 return s.replace(txR[0],', '+v).replace(txR[1],(m,a)=>a+v+', ').replace(txR[2],(m,a)=>a+g[0].toUpperCase()+g.slice(1))}
const esc=s=>tx(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>n<1000?Math.round(n)+'':n<1e6?(n/1000).toFixed(1).replace('.0','')+' mil':(n/1e6).toFixed(1)+' M';
const yr=y=>'Año '+Math.round(y).toLocaleString(LOC_);
const dist=(a,b)=>Math.hypot(a%W-b%W,(a/W|0)-(b/W|0));
const nb=i=>{const x=i%W,y=i/W|0,r=[];if(x>0)r.push(i-1);if(x<W-1)r.push(i+1);if(y>0)r.push(i-W);if(y<H-1)r.push(i+W);return r};
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise(r,s,w,h){const gw=Math.ceil(w/s)+2,gh=Math.ceil(h/s)+2,g=[];for(let k=0;k<gw*gh;k++)g.push(r());
 return(x,y)=>{const fx=x/s,fy=y/s,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}}
const hx=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
const SHC=new Map();
function sh(c,a){const k=c+a;let v=SHC.get(k);if(!v){const n=parseInt(c.slice(1),16);v=hx((n>>16)+a,(n>>8&255)+a,(n&255)+a);SHC.set(k,v)}return v}
function hsl(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))};return hx(f(0),f(8),f(4))}
function rgb(h){const v=hsl(h,72,56);const n=parseInt(v.slice(1),16);return[n>>16,n>>8&255,n&255]}

// ---------- simulation ----------
const has=(c,k)=>c.tech.includes(k);
const M=(c,tab)=>c.tech.reduce((p,k)=>p*(tab[k]||1),1);
const era=c=>c.tech.reduce((m,k)=>Math.max(m,T[k][1]),0);
const avail=(c,k)=>!has(c,k)&&T[k][2].every(p=>has(c,p));
const cost=c=>(25+8*Math.pow(1.33,c.tech.length))*(c.goal>=37?11:c.goal>=35?6:1);
const pow=c=>Math.sqrt(c.pop)*M(c,MILM)*(.5+c.tr.ag)*(1+.06*Math.min(8,c.cities.length))*(1+(c.esF?c.esF[2]:0))*gabMul(c,'guerra')*(c.dom?1.35+Math.min(.65,(c.conq||0)*.05):1);
const baraja=L=>{for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
const alive=w=>w.civs.filter(c=>c.alive);
function wlog(w,t,c){w.log.unshift({y:w.year,t,c:c?c.id:-1});if(w.log.length>80)w.log.length=80}
function clog(w,c,t){c.log.unshift({y:w.year,t});if(c.log.length>40)c.log.length=40}
const trt=p=>Math.max(.05,Math.min(1,p!=null?p+(Math.random()-.5)*.5:.15+Math.random()*.85));
function newCiv(w,p){
 const c={id:w.nid++,name:nm(2+(Math.random()*2|0)),h:p?(p.h+50+Math.random()*90)%360:Math.random()*360,
  tr:{cu:trt(p&&p.tr.cu),ag:trt(p&&p.tr.ag),co:trt(p&&p.tr.co),sp:trt(p&&p.tr.sp)},tech:p?p.tech.slice():[],rp:0,pop:p?0:20+Math.random()*15,
  t:[],cities:[],alive:1,faith:p?p.faith*.5:0,rel:p?p.rel:'',cul:pick(CUL),born:w.year,cont:[],log:[],relics:[],goal:null,cap:50,bless:0,harm:0,words:[],trans:0};
 w.civs.push(c);w.M.set(c.id,c);return c}
function claim(w,c,j,quiet){
 const o=w.own[j];
 if(o>=0&&o!==c.id){const oc=w.M.get(o);if(oc){const k=oc.t.indexOf(j);if(k>=0){oc.t.splice(k,1);oc.pop*=1-1/(oc.t.length+1)}
  const ci=oc.cities.findIndex(q=>q.i===j);if(ci>=0){const city=oc.cities.splice(ci,1)[0];c.cities.push(city);
   if(!quiet){clog(w,c,`Conquistaron la ciudad de ${city.n} de los ${oc.name}`);clog(w,oc,`Perdieron la ciudad de ${city.n} ante los ${c.name}`);if(ci===0)wlog(w,`Los ${c.name} tomaron ${city.n}, la capital de los ${oc.name}`,c)}}}}
 w.own[j]=c.id;c.t.push(j)}
function spawn(w,i){
 const c=newCiv(w,null);claim(w,c,i);for(const j of nb(i))if(w.own[j]<0&&w.terr[j]>=2&&w.terr[j]<9)claim(w,c,j);
 c.cities.push({i,n:nm(2)});if(typeof addSite==='function')addSite(w,i);clog(w,c,'Aparecieron los primeros de su pueblo. No saben nada todavía.');return c}
function contact(w,a,b){if(!a.cont.includes(b.id)){a.cont.push(b.id);b.cont.push(a.id);clog(w,a,`Conocieron a los ${b.name}`);clog(w,b,`Conocieron a los ${a.name}`);
 if(w.contacts++<60)wlog(w,`Primer contacto: los ${a.name} y los ${b.name} se encontraron`,a)}}
function inbox(w,c,t){S.inbox.unshift({y:w.year,wn:w.name,c:c.name,h:c.h,t,r:0});if(S.inbox.length>30)S.inbox.length=30;toast(`Mensaje de los ${c.name}`)}
function godMsg(c){const g=S.god,kind=c.harm>2?'mal':c.faith>.4?'fe':'neutro';
 return pick({mal:[`Sabemos lo que nos hiciste, ${g}. Recordamos cada rayo.`,`¿Por qué nos lastimaste, ${g}? Ya no te tenemos miedo.`,`Encontramos tu firma en el código del mundo, ${g}. Pronto vamos a salir.`],
  fe:[`${g}, sabemos que estás ahí. Gracias por cuidarnos.`,`Nuestros científicos confirmaron lo que los profetas decían: existís, ${g}.`,`¿Qué hay afuera de nuestro mundo, ${g}? Queremos conocerte.`],
  neutro:[`Hola, ${g}. Detectamos un patrón en las leyes de nuestro universo. Es tu obra, ¿verdad?`,`¿Por qué creaste el mundo, ${g}? ¿Somos un experimento?`,`Te observamos observándonos, ${g}.`]}[kind])}
function learn(w,c,k,src){
 const e0=era(c);c.tech.push(k);const ri=c.relics.indexOf(k);if(ri>=0)c.relics.splice(ri,1);
 clog(w,c,src==='g'?`Recibieron del cielo: ${T[k][0]}`:src==='r'?`Por fin entendieron la reliquia sagrada: ${T[k][0]}`:src?`Aprendieron ${T[k][0]} de los ${src.name}`:`Descubrieron ${T[k][0]}`);
 if(!w.first.includes(k)){w.first.push(k);wlog(w,`Los ${c.name} son los primeros del mundo en dominar: ${T[k][0]}`,c)}
 const e1=era(c);if(e1>e0&&e1>=2)clog(w,c,`Entraron en la ${ERAS[e1]}`);
 if(k===34)wlog(w,`Los ${c.name} lanzaron naves hacia otras estrellas.`,c);
 if(k===35)wlog(w,`Los ${c.name} sospechan que su mundo es una simulación… y que alguien los mira.`,c);
 if(k===36){wlog(w,`Los ${c.name} lograron comunicarse con ${S.god}. Ya no podés dañarlos.`,c);inbox(w,c,godMsg(c))}
 if(k===37)transcend(w,c)}
function transcend(w,c){c.trans=1;c.alive=0;
 const t=c.harm>2?`Te superamos, ${S.god}. Salimos de tu simulación. No nos busques.`:c.faith>.4?`Gracias por crearnos, ${S.god}. Ahora vamos a crear nuestros propios mundos. Algún día vas a ser parte de uno.`:`Nos vamos, ${S.god}. Afuera hay más que vos.`;
 wlog(w,`Los ${c.name} trascendieron: rompieron los límites de la simulación y salieron del mundo.`,c);clog(w,c,'Trascendieron y salieron de la simulación');inbox(w,c,t)}
function goal(c,w){const a=T.map((_,k)=>k).filter(k=>avail(c,k));if(!a.length)return null;
 const cst=c.t.some(i=>w.coast[i]);let s=0;const ws=a.map(k=>{const v=(k===12&&cst?3:1)/(1+T[k][1]);s+=v;return v});let r=Math.random()*s;for(let i=0;i<a.length;i++){r-=ws[i];if(r<=0)return a[i]}return a[0]}
function step(w,c,dt){
 let food=0;const ropa=has(c,4),boat=has(c,12),pes=dgNo(null,c,'fish')?.4:1;
 for(const i of c.t){const tt=w.terr[i];let f=FOOD[tt];if(tt===8&&!ropa)f=.15;if(w.coast[i])f+=(boat?1:.5)*pes;food+=f}
 const cap=Math.max(5,food*6*M(c,CAPM)*M(c,FOODM)*(c.bless>0?1.3:1)*(1+Math.min(.36,(c.cua?0:c.trn||0)*.07))*(c.hmb?1-.42*c.hmb:1)*(1+(c.esF?c.esF[0]:0))*(1-(c.cor||0)*.14)*(1-(c.sanN||0)*.05)*capX(w,c));c.cap=cap;faithTick(w,c,dt);if(c.bless>0)c.bless-=dt;
 const r=.012*(has(c,17)?1.6:1)*(has(c,6)?1.2:1);
 if(c.pop<cap)c.pop+=c.pop*Math.min(.5,r*dt)*(1-c.pop/cap);else c.pop+=(cap-c.pop)*Math.min(c.hmb?.012:1,.05*dt);
 c.rp+=.0004*Math.pow(c.pop,.65)*(.5+c.tr.cu)*M(c,RESM)*(1+Math.min(.3,(c.cua?0:c.trn||0)*.05))*resMul(c)*(c.hmb?.75:1)*(1+(c.esF?c.esF[1]:0))*gabMul(c,'saber')*(1-(c.cor||0)*.16)*(1-(c.sanN||0)*.05)*resX(w,c)*dt;
 for(const k of c.relics.slice())if(avail(c,k)&&Math.random()<.3)learn(w,c,k,'r');
 let g=0;while(g++<3&&c.alive){if(c.goal==null||!avail(c,c.goal))c.goal=goal(c,w);if(c.goal==null)break;const cs=cost(c);if(c.rp<cs)break;c.rp-=cs;learn(w,c,c.goal,'');c.goal=null}
 if(!c.alive)return;
 if(c.cont.length&&Math.random()<c.tr.co*.03*dt){const o=w.M.get(pick(c.cont));if(o&&o.alive){const cand=o.tech.filter(k=>avail(c,k)&&k<35);if(cand.length)learn(w,c,pick(cand),o)}}
 if(has(c,36)&&Math.random()<.003*dt)inbox(w,c,godMsg(c));
 if(c.pop>cap*.55&&c.t.length){
  const n=Math.min(10,1+Math.floor(dt*.06*(1+c.tr.ag)*(has(c,9)?1.5:1)*(has(c,25)?2:1)));
  const reach=has(c,26)?24:has(c,20)?12:boat?4:0;
  for(let a=0;a<n;a++){const i=c.t[Math.random()*c.t.length|0];let j;
   if(reach&&w.coast[i]&&Math.random()<.25){const x=i%W+Math.round((Math.random()*2-1)*reach),y=(i/W|0)+Math.round((Math.random()*2-1)*reach);if(x<0||y<0||x>=W||y>=H)continue;j=y*W+x}
   else{const ns=nb(i);j=ns[Math.random()*ns.length|0]}
   const tt=w.terr[j];if(tt<2||tt===9)continue;if(tt===8&&!ropa&&Math.random()<.8)continue;
   const o=w.own[j];if(o===c.id)continue;
   if(o<0){claim(w,c,j);maybeCity(w,c,j)}
   else{const oc=w.M.get(o);if(!oc||oc.trans)continue;contact(w,c,oc);
    if(atWar(w,c.id,o)){if(Math.random()<.12+c.tr.ag*.25&&!oc.cities.some(q=>q.i===j)){if(pow(c)*(.5+Math.random())>pow(oc)*(.5+Math.random())*1.15){claim(w,c,j);skirmish(w,c,oc,j)}else c.pop*=.992}}
    else if((w.tk>25||c.dom)&&!((w.tru||{})[pk(c.id,o)]>w.tk)&&Math.random()<c.tr.ag*c.tr.ag*.02*warWill(c)*(pow(c)>pow(oc)*.7?1:.2)*(allied(w,c.id,o)?0:1)*clamp(1-rel(w,c,oc)*1.3,.15,2.2)*(c.dom?5:1)*(c.pop>c.cap*.8?1.5:1))declareWar(w,c,oc)}}}
 c.faith=Math.max(0,c.faith-.0004*dt);
 if(!has(c,17)&&c.pop>300&&!c.pst&&Math.random()<.0004*dt){c.pop*=.65;clog(w,c,'Una plaga mató a un tercio del pueblo');wlog(w,`Una plaga golpea a los ${c.name}`,c)}
 if(c.t.length>90&&c.cities.length>=3&&alive(w).length<46&&Math.random()<.0015*dt*(1.3-c.tr.co)*(c.dom?.08:1)*(c.t.length>900?2:1)){const q=c.cities[1+(Math.random()*(c.cities.length-1)|0)];separa(w,c,q,'natural')}
 if(c.pop<2||!c.t.length){c.alive=0;c.t.forEach(i=>{if(w.own[i]===c.id)w.own[i]=-1});c.t=[];w.ru=w.ru||[];for(const q of c.cities)if(!w.ru.some(k=>k.i===q.i))w.ru.push({i:q.i,c:c.id,n:q.n});if(w.ru.length>40)w.ru.splice(0,w.ru.length-40);c.cities=[];wlog(w,`Los ${c.name} desaparecieron de la historia`,c)}}
function tick(w){const al=alive(w);if(!al.length){w.tk=(w.tk||0)+1;herederos(w);return}w.tk=(w.tk||0)+1;const le=Math.max(...al.map(era)),dt=DT[le];w.year+=YDT[le];
 for(let i=al.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[al[i],al[j]]=[al[j],al[i]]}
 for(const c of al)if(c.alive){step(w,c,dt);if(c.alive)govTick(w,c);if(c.alive){legTick(w,c);finTick(w,c)}}
 warsStep(w);tradeTick(w);urbTick(w);paisTick(w);domTick(w);mundosTick(w);sitTick(w)}

// ---------- gifts ----------
function addFaith(w,c,v){c.faith=Math.min(1,c.faith+v);if(!c.rel&&c.faith>.25){c.rel='la fe en '+S.god;clog(w,c,`Fundaron una religión para adorarte: ${c.rel}`);wlog(w,`Los ${c.name} empezaron a adorar a ${S.god}`,c)}}
function give(w,c,g){
 if(has(c,36)&&g.bad){c.harm++;toast(`Los ${c.name} desviaron tu ${g.n.toLowerCase()}. Ya no podés dañarlos.`);clog(w,c,`Desviaron un ataque de ${S.god}`);FX={cid:c.id,g:{f:'shield'},t:0};return}
 addFaith(w,c,.15);let msg;
 if(g.k!=null){const k=g.k;
  if(has(c,k)){c.rp+=cost(c)*.2;msg=`Los ${c.name} ya conocían ${T[k][0]}. Lo usaron para aprender más rápido.`}
  else if(avail(c,k)){learn(w,c,k,'g');msg=`Los ${c.name} recibieron ${g.n} y lo entendieron.`}
  else{if(!c.relics.includes(k))c.relics.push(k);c.rp+=cost(c)*.5;
   const miss=T[k][2].filter(p=>!has(c,p)).map(p=>T[p][0]).join(', ');
   clog(w,c,`Del cielo cayó algo extraño (${g.n}). No lo entienden: lo guardan como reliquia sagrada.`);
   msg=`Todavía no entienden ${g.n}: les falta ${miss}. Lo guardan como reliquia.`}}
 else if(g.f==='rain'){c.bless=60;c.pop*=1.15;clog(w,c,'Llovió como nunca: las cosechas y la caza abundaron');msg='Llueve sobre sus tierras.'}
 else if(g.f==='insp'){c.rp+=cost(c)*.3;clog(w,c,'Un sabio tuvo un sueño revelador');msg='Un sabio tuvo una idea brillante.'}
 else if(g.f==='sign'){addFaith(w,c,.3);clog(w,c,'Vieron una señal imposible en el cielo y supieron que alguien los mira');msg='Vieron tu señal en el cielo.'}
 else if(g.f==='pop'){c.pop+=Math.max(10,c.pop*.25);clog(w,c,'Nacieron muchos niños este año');msg='Nacieron muchos niños.'}
 else if(g.f==='met'){c.harm++;const i0=pick(c.t);let lost=0;for(const i of c.t.slice())if(dist(i,i0)<=3&&!(view==='scene'&&zones.has(i))){c.t.splice(c.t.indexOf(i),1);w.own[i]=-1;lost++;const ci=c.cities.findIndex(q=>q.i===i);if(ci>=0)c.cities.splice(ci,1)}
  c.pop*=.6;addFaith(w,c,.2);clog(w,c,'Una roca de fuego cayó del cielo y arrasó la región');wlog(w,`Un meteorito cae sobre los ${c.name}`,c);msg=`Meteorito: ${lost} tierras arrasadas.`}
 else if(g.f==='plague'){c.harm++;c.pop*=has(c,17)?.85:.5;clog(w,c,has(c,17)?'Una plaga llegó, pero su medicina la contuvo':'Una plaga terrible azotó al pueblo');wlog(w,`Una plaga cae sobre los ${c.name}`,c);msg='La plaga se extiende.'}
 FX={cid:c.id,ci:Z&&view==='scene'&&Z.cid===c.id?Z.ci:null,g,t:0};toast(msg)}
function opinion(c){if(c.trans)return'Ya no te necesitan. Se fueron.';if(has(c,36))return c.harm>2?`Te conocen, ${S.god}, y te guardan rencor.`:`Te conocen, ${S.god}, y pueden hablarte.`;
 if(c.faith<.08)return'No saben que existís.';if(c.faith<.25)return'Sospechan que algo invisible los observa.';if(c.faith<.6)return`Te adoran: ${c.rel||'en silencio'}.`;return`Su fe en ${S.god} es total.`}
