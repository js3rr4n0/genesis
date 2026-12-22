// Ritmo y objetivos del juego: la persona que te importa, tus recuerdos, qué es lo más interesante ahora y qué pasó mientras no estabas.
// S.jq: p persona (clave de ciudad e id) · rec recuerdos · av avisos recientes · u poderes usados · fav los que quedan a mano · lug dónde estabas · ts cuándo te fuiste
const jqE=()=>S.jq||(S.jq={p:null,rec:[],av:[],u:{},fav:['lluvia','comida','rayo'],lug:null,ts:0,avs:0});
{const ser0=ser;ser=function(){const d=ser0();d.jq=S.jq||null;return d};
 const load0=load;load=function(d){load0(d);const q=d.jq;S.jq=null;if(q&&typeof q==='object'){const e=jqE();for(const k in e)if(q[k]!=null)e[k]=q[k];for(const k of['rec','av','fav'])if(!Array.isArray(e[k]))e[k]=[]}}}
// ---------- tu persona ----------
// está si vive en la ciudad activa
const jqP=()=>{const p=jqE().p;return p&&Z&&Z.key===p.k&&Z.ppl?Z.ppl.find(a=>a.id===p.id)||null:null};
const jqEs=a=>{const p=jqE().p;return!!(a&&p&&Z&&Z.key===p.k&&p.id===a.id)};
function jqRec(t,i,o={}){const L=jqE().rec,w=cw();if(!w||L[0]&&L[0].t===t)return;L.unshift({y:Math.round(w.year),t,i:i||'star',w:w.seed,...o});if(L.length>60)L.length=60}
const jqAv_=(o)=>{if(typeof jqPon==='function')jqPon(o)};
function jqQuiere(a,q){if(!a||!Z||!Z.ppl.includes(a))return;const J=jqE(),p=J.p;if(p&&p.k===Z.key&&p.id===a.id)return;const c=curZC();J.p={k:Z.key,ci:Z.ci,id:a.id,n:a.name,f:a.fam,s:a.sex,g:0,ws:Z.w.seed,y:Math.round(Z.w.year)};jqRec(`Conociste a ${a.name} ${a.fam}, de los ${c?c.name:'de antes'}. Tenía ${a.age} años.`,'heart');if(!q)jqAv_({t:`${a.name} ya es de los tuyos`,s:'Te aviso cuando le pase algo',i:'heart',pr:4,per:1})}
function jqSuelta(){jqE().p=null}
const JQB=[[/^tuvo a (.+)/,(a,m)=>[`${a.name} tuvo ${/ y /.test(m[1])?'hijos':'un bebé'}`,`Se llama ${m[1]}`,'baby',7]],[/(se cas|se junt|ahora son pareja|formó pareja|se enamor)/,(a,m,t)=>[`${a.name} está de novi${gx(a,'o','a')}`,t,'heart',6]],[/(invent|descubr|gan[óo] |fue elegid|coronad|es quien gobierna|lider|jefe)/,(a,m,t)=>[`Buena noticia de ${a.name}`,t,'star',7]],[/(cárcel|desterrad|condenad|mat[óo] |rob[óo]|traicion)/,(a,m,t)=>[`${a.name} se metió en un lío`,t,'alert',7]],[/^perdió a (.+)/,(a,m)=>[`${a.name} está de luto`,`Perdió a ${m[1]}`,'heart',6]]];
{const bio0=bio;bio=function(a,t){bio0(a,t);if(!jqEs(a)||/ por \S*Creador|enviad|levantad/.test(t))return;for(const[r,f]of JQB){const m=r.exec(t);if(!m)continue;const[T0,s,i,pr]=f(a,m,t),S1=s[0].toUpperCase()+s.slice(1);jqRec(`${T0}. ${S1}.`,i);jqAv_({t:T0,s:S1,i,pr,per:1});return}}}
// cuando muere, seguís con quien queda
{const die0=die;die=function(a,cause){if(!Z||!Z.ppl.includes(a)||!jqEs(a))return die0(a,cause);const J=jqE(),p=J.p,hi=Z.ppl.filter(x=>x.par&&x.par.includes(a.id)).sort((x,y)=>y.age-x.age),pt=partnerOf(a),he=Z.ppl.filter(x=>x!==a&&x.fam===a.fam&&x.par&&x.par.some(q=>q>=0&&a.par.includes(q))).sort((x,y)=>x.age-y.age),h=hi.find(x=>x.age<50)||hi[0]||he[0]||(pt&&pt.age<a.age+4?pt:null);die0(a,cause);if(Z.ppl.includes(a))return;
 const r=h&&Z.ppl.includes(h)?hi.includes(h)?gx(h,'su hijo','su hija'):he.includes(h)?gx(h,'su hermano','su hermana'):gx(h,'su pareja','su pareja'):'';jqRec(`Murió ${a.name} ${a.fam}, a los ${a.age} (${cause}).${r?` Quedó ${h.name}, ${r}.`:' No dejó a nadie.'}`,'skull');
 if(r)J.p={...p,id:h.id,n:h.name,f:h.fam,s:h.sex,g:(p.g||0)+1,de:a.name,y:Math.round(Z.w.year)};else J.p=null;
 jqAv_({t:`Murió ${a.name} ${a.fam}`,s:r?`Queda ${h.name}, ${r}`:'Le dejaron flores. No quedaba nadie más',i:'skull',pr:9,per:r?1:0,x:Z.ox+a.x,y:Z.oy+a.y,ci:Z.ci})}}
// lo que hacés con alguien también lo vuelve tuyo, si todavía no tenés a nadie
let jqAct=0;
{const ecoC0=ecoC;ecoC=function(w,c,g,t){ecoC0(w,c,g,t);const n=Date.now();if(!c||w!==cw()||n-jqAct<25000||/^(peleaste|rompiste)/.test(t))return;jqAct=n;jqRec(`${t[0].toUpperCase()+t.slice(1)}. Eran los ${c.name}.`,'hand')}}
{const pa0=personAct;personAct=function(id,a){const r=pa0(id,a);if(a&&!jqE().p&&Z&&Z.ppl.includes(a)&&!['matar','rayo'].includes(id))jqQuiere(a);return r}}

// ---------- qué es lo más interesante ahora ----------
// [puntaje, frase]. @ es quien lo hace
const JQJ={fight:[74,'@ se agarra a las piñas'],stalk:[86,'@ sigue a alguien. No es por amor'],doomed:[88,'A @ lo llevan a la plaza'],date:[56,'@ tiene una cita'],swim:[70,'@ se cayó al agua'],flee:[48,'@ sale corriendo'],speech:[52,'@ le habla a la gente'],preach:[56,'@ predica en tu nombre'],leave:[62,'@ se va del pueblo'],estafa:[72,'@ vende algo que no funciona'],huelga:[60,'Hoy nadie trabaja'],cola:[58,'Todos quieren sacar la plata del banco'],clamar:[73,'@ te está llamando'],avatar:[60,'@ te vio y se quedó sin palabras'],cheer:[47,'Hay fiesta'],sermon:[45,'@ da el sermón'],hunt:[46,'@ salió a cazar'],water:[66,'@ corre a apagar el fuego'],chi:[44,'@ cuenta un chiste'],curar:[46,'@ cuida a un enfermo'],consejo:[48,'Se juntaron a discutir quién manda'],worship:[40,'@ le reza a tu estatua'],play:[27,'@ está jugando'],build:[25,'@ levanta una pared'],craft:[24,'@ le pega al metal'],herd:[24,'@ lleva los animales'],baile:[32,'@ baila']};
const JQA={funeral:'Hay un funeral en la plaza',caida:'Echan a quien mandaba',jura:'Alguien jura el cargo',firma:'Están firmando un acuerdo',bandera:'Estrenan bandera',disputa:'Se pelean por la fe'},JQC={guerra:[56,'Un ejército está en marcha'],escaramuza:[54,'Hay una escaramuza en el camino'],colonos:[45,'Buscan dónde fundar una ciudad'],refugiados:[60,'Una familia huye con lo puesto'],peregrinos:[40,'Van a pie a la ciudad santa'],embajada:[36,'Una embajada va de visita'],caravana:[28,'Pasa una caravana']};
const JQV={v:new Map(),t:[]}; // visitados, para no repetir
function jqInteres(w,cx,cy,o={}){const L=[],now=Date.now(),add=(k,ty,sc,x,y,t,q={})=>{if(!isFinite(x)||!isFinite(y))return;const d=Math.hypot(x-cx,y-cy),v=now-(JQV.v.get(k)||-1e9);sc-=Math.min(24,d/110)+(v<7e4?70:v<2e5?26:0);if(ty===JQV.t[0])sc-=16;else if(ty===JQV.t[1])sc-=8;L.push({k,ty,sc,x,y,t,...q})};
 const P0=Z,mia=jqE().p;try{for(const z of zones.values()){if(!z.live||z.ghost||z.w!==w)continue;Z=z;const c=curZC();if(!c)continue;const K=z.key,X=x=>x+z.ox,Y=y=>y+z.oy,ct=(k,sc,x,y,t,d)=>add(K+k,k,sc,X(x),Y(y),t,{d:d||95,ci:z.ci});
  if(z.tor)ct('tornado',97,z.tor.x,z.tor.y,'Un tornado cruza la ciudad',150);if(z.siege)ct('asalto',96,PX,PY,'Están asaltando la ciudad',130);if(z.tsu>0)ct('ola',95,PX,PY,'Viene una ola enorme',160);if(z.reb)ct('rebelion',93,PX,PY,'Quieren echar a quien manda');if(z.fl)ct('agua',88,PX,PY,'Las calles están bajo el agua',110);if(z.riot)ct('protesta',84,PX,PY,z.riot.k==='protesta'?'Protestan en la plaza':'Hay disturbios en la plaza');
  if(z.acto&&JQA[z.acto.k]){const q=actoPos(z.acto);ct('acto',86,q[0],q[1],JQA[z.acto.k],60)}if(z.el)ct('voto',58,PX,PY,'Están eligiendo quién manda');const bq=z.bld.find(b=>b.burn>.05);if(bq)ct('fuego',91,bq.x,bq.y-4,'Se quema una casa',80);
  if((z.of||[]).length>3)ct('ofrenda',43,ALT.x,ALT.y,'Te dejaron ofrendas en el altar',46);
  for(const q of z.an)if(!q.dead&&(q.st==='chase'||q.st==='attack')&&AN[q.k])add(K+'an'+(q.id||q.k),'fiera',q.tgt&&q.tgt.name?80:50,X(q.x),Y(q.y),q.tgt&&q.tgt.name?`${mayus(AN[q.k].n)} persigue a ${q.tgt.name}`:`${mayus(AN[q.k].n)} sale a cazar`,{d:58,an:q,ci:z.ci});
  for(const a of z.ppl){if(a.in||a.held||a.jail)continue;const J=JQJ[a.job],mi=mia&&mia.k===K&&(mia.id===a.id||a.fam===mia.f&&a.par.includes(mia.id)),n=a.name;let sc=J?J[0]:15,t=J?J[1].replace('@',n):'',ty=J?a.job:'vida';
   if(a.fly>0){sc=94;t=`${n} vuela por el aire`;ty='vuela'}else if(a.plan&&a.plan.t==='kill'){sc=82;t=`${n} está planeando algo feo`;ty='stalk'}else if(a.falso){sc=78;t=`${n} dice que habla por vos`;ty='falso'}else if(a.age<1){sc=50;t=`Acaba de nacer ${n}`;ty='bebe'}else if(a.hp<.35){sc=61;t=`${n} está muy mal`;ty='mal'}else if(!t){const j=jobTxt(a);if(!j||a.job==='sleep')continue;t=`${n}: ${j}`}
   if(a.bub)sc+=7;if(mi)sc+=mia.id===a.id?9:6;if(z.gov&&z.gov.l===a.id)sc+=6;if(a.emo&&a.emo.k==='anger')sc+=8;if(!a.st||a.st==='walk'&&!J)sc-=4;add(K+'p'+a.id,ty,sc,X(a.x),Y(a.y),t,{d:J&&J[0]>50?52:44,p:a,z,ci:z.ci})}}}finally{Z=P0}
 for(const s of w.sit||[]){const D=SIT[s.k],c=w.M.get(s.c);if(D&&c&&!s.mano&&!s.cl)add('s'+s.id,'sit',D.mal?77:66,tileX(s.ci),tileY(s.ci)+6,D.t(s,c,s.o!=null?w.M.get(s.o):null),{d:110,ci:s.ci})}
 for(const q of w.cols||[]){const p=colPos(w,q),c=w.M.get(q.c);if(!p||!c)continue;const b=q.st==='batalla',J=JQC[q.k];if(b||J)add('c'+q.id,b?'batalla':q.k,b?83:J[0],p.x,p.y,b?`Los ${c.name} pelean en el camino`:J[1],{d:b?95:110,col:q})}
 for(const r of jqE().av)if(!r.v&&r.x!=null&&r.w===w.seed&&now-r.ts<9e4)add('n'+r.ts,'noticia',26+(r.pr||4)*3,r.x,r.y,r.t,{d:100,ci:r.ci,s:r.s});
 return L.sort((a,b)=>b.sc-a.sc)}
function jqVisto(q){const n=Date.now();JQV.v.set(q.k,n);JQV.t.unshift(q.ty);JQV.t.length=Math.min(3,JQV.t.length);if(JQV.v.size>80)for(const[k,t]of JQV.v)if(n-t>2e5)JQV.v.delete(k)}

// ---------- qué pasó mientras no estabas ----------
const JQN=[[/(bomba|dominan el mundo|gobiern\w+ todo el planeta)/,9],[/(conquist|desaparecieron|cay[óo] la ciudad|revoluci)/,8],[/(guerra|golpe|independ|se separ|se unieron|nuevo país)/,7],[/(aprend|descubr|invent|encendieron|primera? )/,6],[/(fund|peste|hambre|paz|alianza|relig|rey|reina|murió)/,5]];
const JQF=['Nadie dejó una nota.','Alguien te nombró. No quedó claro si para bien.','Hubo quien miró para arriba, por las dudas.','Las cabras, igual que siempre.','Dicen que fue el clima.','Preguntaron por vos una sola vez.','Se arreglaron. Más o menos.'];
// el mundo sigue un poco sin vos: un paso por minuto, con tope, y sin trabar el teléfono
function jqVuelve(ms,mx=70){const w=cw(),J=jqE();if(!w||!(ms>9e4)||!(w.year>0))return null;const y0=w.year,n=Math.min(mx,ms/6e4|0),T0=Date.now(),l0=w.log[0],c0=(w.cr||[]).length;for(let i=0;i<n&&Date.now()-T0<450;i++)S.worlds.forEach(x=>tick(x));
 const i0=w.log.indexOf(l0),N=(w.cr||[]).slice(c0).map(q=>({t:q.t,c:q.c,y:q.y,p:7.5})).concat(w.log.slice(0,i0<0?6:i0).map(q=>({t:q.t,c:q.c,y:q.y,p:(JQN.find(r=>r[0].test(q.t))||[0,2])[1]}))).sort((a,b)=>b.p-a.p),M=[];for(const q of N){if(M.length>1)break;if(!M.some(x=>x.c===q.c||x.t.slice(0,18)===q.t.slice(0,18)))M.push(q)}
 const an=Math.round(w.year-y0),c=M[0]&&w.M.get(M[0].c),ci=c&&c.alive&&c.cities[0]?c.cities[0].i:null;return{an,L:M.map(q=>q.t),f:pick(JQF),ci,c:c?c.id:null,p:J.p&&J.p.ws===w.seed?J.p:null}}
//@exp jqE,jqP,jqQuiere,jqInteres,jqVuelve,JQV
// los pueblos que ya no están guardan solo lo que sirve para recordarlos: así la partida no engorda con los siglos
function aligera(w){for(const c of w.civs){if(c.alive||c.trans)continue;if(c.log&&c.log.length>8)c.log.length=8;if(c.gab)delete c.gab;if(c.gv&&c.gv.h&&c.gv.h.length>4)c.gv.h=c.gv.h.slice(-4)}}
{const tk0=tick;tick=function(w){const r=tk0(w);if(w.tk%60===0)aligera(w);return r}}
// de cada ciudad guardada se quita lo pasajero (adónde iba cada uno) y se recortan los decimales que nadie nota
const PASA=['tx','ty','pX','pY','pT','atT','at2','ld','gh','sal','ent','ft','fr','rT','rTxt','run','obj','path','bub','emo'],corta4=v=>typeof v==='number'&&v%1?Math.round(v*1e4)/1e4:v;
{const sn0=snapZ;snapZ=function(z=Z){sn0(z);const q=z&&S.sc&&S.sc[z.key];if(!q||q.rec===q.ts)return;q.rec=q.ts;if(q.ppl)for(const a of q.ppl){for(const k of PASA)delete a[k];for(const k in a)a[k]=corta4(a[k]);if(a.tr){const t={};for(const k in a.tr)t[k]=corta4(a.tr[k]);a.tr=t}}if(q.bld)q.bld=q.bld.map(b=>{const o={};for(const k in b)o[k]=corta4(b[k]);return o})}}
