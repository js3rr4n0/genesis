// Personas: personalidad, familia, gobierno, crimen, amor y rutina diaria.
const JOBS={gather:'recolectando leña',build:'construyendo',farm:'cultivando el campo',hunt:'cazando',fish:'pescando',craft:'forjando metal',study:'estudiando',pray:'rezando en el templo',factory:'trabajando en la fábrica',herd:'cuidando el rebaño',wander:'paseando',sleep:'durmiendo',fire:'conversando junto al fuego',deliver:'llevando cosas a casa',play:'jugando',toddle:'siguiendo a su mamá',rest:'descansando',water:'apagando un incendio',eat:'juntando comida',meal:'comiendo',forage:'recolectando frutos',preach:'predicando tus palabras',listen:'escuchando al profeta',trade:'en el mercado',date:'en una cita',swim:'nadando a la orilla',leave:'yéndose del pueblo',worship:'adorando tu estatua',
 invent:'trabajando en su invento',stalk:'merodeando en las sombras',fight:'peleando',rebel:'en la rebelión',defend:'defendiendo al gobernante',rave:'diciendo cosas sin sentido',help:'ayudando a los demás',art:'haciendo arte en la plaza',steal:'robando',jailed:'en la cárcel',doomed:'llevado a la plaza para ser castigado',mourn:'llorando en el cementerio',cheer:'bailando en la fiesta',shelter:'refugiándose',warm:'buscando calor',drink:'yendo a tomar agua',fightA:'enfrentando a un animal',chat:'charlando con un vecino',flee:'huyendo',techo:'a salvo del agua',bote:'en un bote de rescate',remo:'rescatando gente en bote',vote:'votando',speech:'dando un discurso',protest:'protestando',riot:'en los disturbios'};
const STEPS=[['juntar ramas secas y yesca','frotar dos palos sin parar','soplar la brasa con cuidado'],['buscar piedras duras','golpear piedra contra piedra','afilar el borde'],['imitar sonidos','ponerle nombre a las cosas','contar historias'],['estudiar las huellas','planear la emboscada','cazar en grupo'],['curtir pieles','coser con hueso y tendón','probarse la ropa'],
 ['buscar arcilla en el río','moldear vasijas','cocerlas en el fuego'],['juntar semillas','remover la tierra','regar y esperar la cosecha'],['dar de comer a animales salvajes','construir un corral','criar a las crías'],['dibujar símbolos en barro','acordar qué significa cada uno','escribir la primera historia'],['cortar un tronco redondo','tallar el eje','armar el primer carro'],
 ['buscar mineral verde de cobre','fundir cobre con estaño','verter en moldes'],['contar con piedritas','inventar los números','medir los campos'],['ahuecar un tronco','tejer una vela','probarlo en el agua'],['construir un horno más caliente','fundir el mineral rojo','martillar el hierro al rojo vivo'],['hacerse preguntas','discutir en la plaza','escribir las reglas del pensamiento'],
 ['mezclar polvos raros','calentar y destilar','anotar cada resultado'],['dibujar planos','cortar bloques exactos','levantar arcos'],['estudiar hierbas','hervir agua y lavar heridas','curar al primer enfermo'],['tallar letras sueltas','preparar la tinta','prensar la primera página'],['mezclar salitre, carbón y azufre','encenderlo con cuidado','¡explosión!'],
 ['estudiar las estrellas','fabricar una brújula','cruzar el mar abierto'],['observar','plantear hipótesis','experimentar y repetir'],['separar los elementos','ordenarlos en una tabla','crear reacciones nuevas'],['hervir agua en un tanque','conectar un pistón','hacer girar la rueda'],['atrapar chispas frotando ámbar','enrollar cables de cobre','encender la primera bombilla'],
 ['montar máquinas en fila','dividir el trabajo','producir en masa'],['estudiar a los pájaros','construir alas','despegar'],['diseñar circuitos','programar con tarjetas','encender la primera computadora'],['dividir el átomo','controlar la reacción','construir el reactor'],['conectar dos computadoras','tender cables por el mundo','enviar el primer mensaje'],
 ['entrenar redes neuronales','enseñarle a hablar','la máquina responde'],['construir el cohete','calcular la órbita','¡despegue!'],['confinar el plasma','calentarlo a millones de grados','encender un sol artificial'],['enviar robots','construir domos','llevar a los primeros colonos'],['diseñar la nave generacional','reunir voluntarios','partir hacia otra estrella'],
 ['notar errores en la física','medir los límites del mundo','sospechar de un creador'],['buscar la firma del creador','enviar un mensaje hacia afuera','recibir una respuesta'],['copiar sus mentes','abrir una puerta hacia afuera','salir de la simulación']];
const MAT={0:'wood',9:'wood',12:'wood',26:'wood',1:'stone',10:'stone',13:'stone',16:'stone',19:'stone',23:'stone',5:'water',15:'water',22:'water',6:'plant',7:'plant',17:'plant'};
const WX=PX-30,WY=PY+12;
const rnd=()=>Math.random(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gx=EN?(a,m,f)=>/^(|[oae]s?|[óo]n|[oó]na|ora?|í?n|ina)$/.test(m)&&/^(|[oae]s?|[oó]na|ora|ina)$/.test(f)?'':a.sex==='f'?f:m:(a,m,f)=>a.sex==='f'?f:m;
const RAVE=['¡Los árboles me hablan!','¡El verdadero dios es una rana gigante!',()=>`¡${S.god} no existe!`,'¡Mañana se cae el cielo!','Las piedras me miran…','¡Soy el rey de las nubes!','¿Quién me robó la sombra?','¡Todos ustedes son sueños míos!'];
function traits(p1,p2){const r=rnd,m=(k,d)=>p1&&p2?(p1.tr[k]+p2.tr[k])/2+(r()-.5)*.6:d();
 return{k:clamp(m('k',()=>(r()+r()+r())/1.5-1),-1,1),amb:clamp(m('amb',r),0,1),brave:clamp(m('brave',r),0,1),san:clamp(.55+r()*.45,0,1),iq:clamp(m('iq',r),0,1),tmp:clamp(m('tmp',r),0,1)}}
function bio(a,t){a.bio.unshift({g:a.age,t});if(a.bio.length>16)a.bio.length=16}
function emo(a,k,l){a.emo={k,l:l||2.5}}
// después de dos puntos va minúscula, salvo que empiece con un nombre propio
function tras2p(t,w){const p=t.split(/[ ,:.]/)[0];if(!/^[A-ZÁÉÍÓÚ]/.test(p)||Z.ppl.some(a=>a.name===p||a.fam===p)||Z.city.n===p||w.civs.some(q=>q.name===p||q.cities.some(k=>k.n===p)))return t;return t[0].toLowerCase()+t.slice(1)}
function evt(w,c,t,major){Z.news=Z.news||[];Z.news.unshift(t);if(Z.news.length>8)Z.news.length=8;const e={t,l:6};if(Z.banner)(Z.bq=Z.bq||[]).push(e);else Z.banner=e;const tm=tras2p(t,w);clog(w,c,`En ${Z.city.n}: ${tm}`);if(major)wlog(w,`En ${Z.city.n} (los ${c.name}): ${tm}`,c)}
let roleName=roleName_;function roleName_(a){const t=title(a);if(t)return t;if(a.jail)return gx(a,'preso','presa');
 return{guardia:'guardia',inventor:gx(a,'inventor','inventora'),loco:gx(a,'loco','loca'),santo:gx(a,'santo','santa'),artista:'artista'}[a.role]||''}
function mkP(c,o){const r=rnd,sex=o.sex||(r()<.5?'f':'m');
 const a={id:Z.nid++,name:nm(2),fam:o.fam||nm(2),sex,age:o.age||0,partner:null,par:o.par||[],home:o.home!=null?o.home:(r()*99|0),x:o.x!=null?o.x:PX,y:o.y!=null?o.y:PY+8,
  st:'idle',job:null,obj:null,tx:0,ty:0,wt:0,t:0,fr:0,ft:0,dir:1,carry:null,in:0,bub:null,sick:0,bless:0,prophet:0,want:0,
  tr:traits(o.p1,o.p2),foes:[],role:null,bio:[],jail:0,mood:0,mourn:0,plan:null,crush:null,emo:null,kills:0,amig:[],sks:{},eat:1,dream:null,
  sk:SKIN[(Z.skinBase+(r()*3|0))%8],hr:HAIR[(Z.skinBase+(r()*4|0))%8],hs:sex==='f'?pick(['long','long','bun','pony','short','curly']):pick(['short','short','curly','mohawk','long','short']),
  beard:sex==='m'&&r()<.45,ht:r()<.35?1:0,wd:r()<.25?1:0,neck:r()<.15,bald:sex==='m'&&r()<.4,of:null,w:null,cls:o.p1&&o.p1.cls!=null?o.p1.cls:null,cr:null,hob:null};
 if(o.p1&&rnd()<.5)a.sk=o.p1.sk;if(o.p2&&rnd()<.5)a.sk=o.p2.sk;if(o.p1&&rnd()<.5)a.hr=pick([o.p1.hr,o.p2?o.p2.hr:o.p1.hr]);
 dress(a,c,Z.e);return a}
function dress(a,c,e){const r=Math.random;a.ce=e;a.acc=null;
 if(e<1){a.cl=pick(['#8a5a35','#7a4e2e','#9a6a40','#6e4a2a']);a.pa=sh(a.cl,-25);return}
 if(e<=3){a.cl=hsl((c.h+r()*60-30+360)%360,30+r()*30,36+r()*22);a.pa=a.sex==='f'?a.cl:sh(a.cl,-30);return}
 if(e<=5){a.cl=hsl((c.h+r()*100-50+360)%360,40+r()*30,28+r()*26);a.pa=a.sex==='f'?sh(a.cl,-15):pick(['#4a3a2a','#3a3a44','#5a4a3a']);return}
 if(e===6){a.cl=a.sex==='f'?hsl(r()*360,35,30+r()*18):pick(['#2d3440','#4a3c30','#3a3a3a','#5a5f6a']);a.pa=a.sex==='f'?sh(a.cl,-10):sh(a.cl,-15);return}
 if(e===7){a.cl=hsl(r()*360,55,42+r()*20);a.pa=pick(['#3a5a8a','#2d2d33','#6a6a5a','#3a4f7a']);return}
 a.cl=pick(['#e8eef2','#dde6ec','#cfd8de']);a.pa='#b9c4cc';a.acc=hsl(c.h,80,60)}
// la ropa muestra cuánto tiene cada uno
function dressCls(a,c,e){dress(a,c,e);a.lx=0;if(e>=2&&a.of==='sacerdote'){a.cl=c.fe?mix_(symCol[c.fe.s],'#f2ead8',.55):'#efe8da';a.pa=sh(a.cl,-14);return}if(e>=6&&e<9&&a.of==='medico'){a.cl='#f0f4f4';a.pa='#cfe0e2';return}if(e>=6&&e<9&&a.role==='guardia'){a.cl=e>=8?'#2a3a4a':'#24395e';a.pa='#1a2438';return}if(e>=2&&e<6&&a.role==='guardia'){a.cl=hsl(c.h,52,34);a.pa=sh(a.cl,-26);return}if(e<2||a.cls==null)return;const r=Math.random;if(a.cls===0){const g=.3+r()*.3,m=(h,k)=>{const n=parseInt(h.slice(1),16),R=n>>16,G_=n>>8&255,B=n&255,l=(R*.4+G_*.4+B*.2)*.82;return hx(lerp_(R,l*1.12,k),lerp_(G_,l,k),lerp_(B,l*.82,k))};if(e<8){a.cl=m(a.cl,.55+g*.4);a.pa=m(a.pa,.6+g*.3)}}
 else if(a.cls===2){a.lx=1;if(e<8){const h=[285,345,220,160,42][r()*5|0];a.cl=hsl(h,e>=6?38:62,e>=6?24+r()*10:30+r()*14);a.pa=a.sex==='f'?sh(a.cl,-8):e>=6?'#1e2026':sh(a.cl,-22)}}}
const lerp_=(a,b,k)=>a+(b-a)*k,mix_=(p,q,k)=>{const A=parseInt(p.slice(1),16),B=parseInt(q.slice(1),16);return hx(lerp_(A>>16,B>>16,k),lerp_(A>>8&255,B>>8&255,k),lerp_(A&255,B&255,k))};
function pairUp(a,b,quiet){const oa=partnerOf(a),ob=partnerOf(b);
 for(const[o,x]of[[oa,b],[ob,a]])if(o&&o!==x){o.partner=null;o.bub={t:'¿Me dejaste?',l:3};emo(o,'sad');if(!o.foes.includes(x.id))o.foes.push(x.id);o.mood-=.5;bio(o,`fue abandonad${gx(o,'o','a')} por ${x===b?a.name:b.name}`)}
 Z.ppl.forEach(q=>{if(q.crush===a.id&&q!==b){q.crush=null;if(!q.foes.includes(b.id))q.foes.push(b.id);q.mood-=.4;emo(q,'sad');bio(q,`se le rompió el corazón cuando ${a.name} eligió a ${b.name}`)}
  else if(q.crush===b.id&&q!==a){q.crush=null;if(!q.foes.includes(a.id))q.foes.push(a.id);q.mood-=.4;emo(q,'sad');bio(q,`se le rompió el corazón cuando ${b.name} eligió a ${a.name}`)}});
 a.partner=b.id;b.partner=a.id;b.home=a.home;a.crush=b.crush=null;a.mood+=.5;b.mood+=.5;emo(a,'heart',3);emo(b,'heart',3);hearts(a.x,a.y-12);hearts(b.x,b.y-12);
 if(!quiet){bio(a,`se casó con ${b.name} ${b.fam}`);bio(b,`se casó con ${a.name} ${a.fam}`)}}
function hearts(x,y){for(let i=0;i<4;i++)Z.parts.push({x:x+(Math.random()-.5)*8,y,vx:(Math.random()-.5)*6,vy:-8-Math.random()*6,l:1.6,c:'#ff6fa0',s:1,g:0,heart:1})}
function initPeople(c){const n=Z.target,h=Math.max(1,homes().length);let hi=0;
 while(Z.ppl.length<n){const fam=nm(2),home=hi++%h,hb=homes()[home],x=hb?hb.x:PX,y=hb?hb.y+2:PY+6;
  const dad=mkP(c,{sex:'m',fam,age:20+(Math.random()*28|0),home,x:x-3,y}),mom=mkP(c,{sex:'f',fam:nm(2),age:19+(Math.random()*25|0),home,x:x+3,y});
  Z.ppl.push(dad,mom);pairUp(dad,mom,1);Z.parts.length=0;dad.emo=mom.emo=null;
  const kids=Math.random()*4|0;for(let i=0;i<kids&&Z.ppl.length<n;i++)Z.ppl.push(mkP(c,{fam,age:Math.random()*Math.min(17,mom.age-17)|0,par:[dad.id,mom.id],p1:dad,p2:mom,home,x:x+(Math.random()-.5)*10,y:y+2}));
  if(Math.random()<.25&&Z.ppl.length<n)Z.ppl.push(mkP(c,{fam,age:Z.lifespan-10+(Math.random()*8|0),home,x,y:y+3}))}
 Z.ppl.forEach(a=>{a.bio=[{g:a.age,t:'vive en '+Z.city.n}];if(a.age>=14)a.dream=pick(DREAMS).k})}
function relatives(a){return Z.ppl.filter(x=>x!==a&&(x.partner===a.id||x.par.includes(a.id)||a.par.includes(x.id)))}
function die(a,cause){const i=Z.ppl.indexOf(a);if(i<0)return;Z.ppl.splice(i,1);
 const pt=partnerOf(a);if(pt){pt.partner=null;pt.bub={t:`Adiós, ${a.name}…`,l:4}}
 relatives(a).forEach(k=>{k.mourn=3;k.mood-=.6;k.tr.san-=.12;emo(k,'sad',4);if(!k.bub)k.bub={t:pick(['Te voy a extrañar','Adiós…','¿Por qué?']),l:3.5};bio(k,`perdió a ${a.name} (${cause})`)});
 Z.ppl.forEach(k=>{if(k.amig&&k.amig.includes(a.id)){k.amig=k.amig.filter(i=>i!==a.id);k.mood-=.3;emo(k,'sad',3)}});if(!a.in){Z.dying=(Z.dying||[]).concat({a,t:7});let n=0;for(const k of relatives(a).concat(Z.ppl))if(n<4&&!k.in&&!k.ac&&!(Z.dR&&Z.dR.has(k.id))&&!k.held&&!k.jail&&k.job!=='leave'&&k.age>5&&!(k.rf||k.boat)&&Math.hypot(k.x-a.x,k.y-a.y)<60){k.obj=null;go(k,a.x+Math.cos(n*1.7+a.id)*3.4,a.y+Math.sin(n*1.7+a.id)*3.4,3.5);k.job='mourn';n++}}sfx('muerte');
 if(!Z.cem){const s=freeSlot('cem');Z.cem=s?{x:s.x,y:s.y}:{x:PX+60,y:PY+40};clearTrees(Z.cem.x,Z.cem.y,'cem')}
 const n=Z.graves.length%18,gx2=Z.cem.x-12+(n%6)*5,gy=Z.cem.y-13+((n/6|0))*6;
 if(a.boat)boatOff(a);inherit(a);const lid_=!!(Z.gov&&(Z.gov.l===a.id||Z.gov.m===a.id)),fam_=relatives(a).map(k=>k.id);if(Z.graves.length>=18)Z.graves.shift();Z.graves.push({x:gx2,y:gy,name:a.name+' '+a.fam,age:a.age,cause,e:Z.e,fl:Math.random()<.5,bio:a.bio.slice(0,6),id:a.id,par:a.par,pt:a.partner,a0:{...a,obj:null,bub:null,emo:null,path:null,boat:null,_r:undefined}});if(Z.graves.length>9)delete Z.graves[Z.graves.length-10].a0;
 {const g=Z.graves[Z.graves.length-1],viol=!/^(vejez|enfermedad)/.test(cause);if(!Z.siege&&!Z.reb&&!Z.riot&&!Z.fl&&(lid_||selP===a||['inventor','santo'].includes(a.role)||a.prophet>0||!(Z.t-(Z.acT||-99)<75)&&rnd()<(viol?.4:.16))&&!(Z.aq||[]).some(q=>q.k==='funeral')&&!actoOn('funeral')){g.fn=1;Z.dead_={...(a.eco?{eco:a.eco,s:a.sex}:{}),n:a.name+' '+a.fam,a:a.age,cause,lid:lid_?1:0,fam:fam_,g};actoCola(Z,'funeral',Z.dead_)}else Z.dead_=null}
 if(Z.gov&&Z.gov.l===a.id){Z.gov.old={id:a.id,par:a.par,pt:a.partner,name:a.name,fam:a.fam};Z.gov.l=null;Z.gov.tyr=0;leaderDied(a,cause)}if(Z.gov&&Z.gov.m===a.id)Z.gov.m=null;if(Z.inv===a.id)Z.inv=null;
 if(selP===a){selP=null;follow=false;toast(`${a.name} ${a.fam} murió (${cause}).`)}if(held===a)held=null;if(pairA===a)pairA=null}
function birth(c,m){const pt=partnerOf(m);const b=mkP(c,{age:0,fam:pt&&pt.sex==='m'?pt.fam:m.fam,par:[m.id,pt?pt.id:-1],p1:m,p2:pt,home:m.home,x:m.x+2,y:m.y+1});
 Z.ppl.push(b);b.bio=[{g:0,t:`nació, hij${gx(b,'o','a')} de ${m.name}${pt?' y '+pt.name:''}`}];bio(m,`tuvo a ${b.name}`);if(pt)bio(pt,`tuvo a ${b.name}`);
 sfx('bebe');m.bub={t:`¡${b.sex==='f'?'Una niña':'Un niño'}! Se llama ${b.name}`,l:4};hearts(m.x,m.y-12);m.want=0;m.mood+=.4}
function punish(w,c,a,why,yrs){a.plan=null;if(a.role==='guardia')a.role=null;
 if(Z.gov.tyr&&rnd()<.5&&Z.gov.l!==a.id){const L=byId(Z.gov.l);a.doom=`ejecutad${gx(a,'o','a')} por orden de ${L?L.name:'el tirano'}`;bio(a,`fue condenad${gx(a,'o','a')} a muerte por ${why}`);evt(w,c,`${a.name} ${a.fam} fue condenad${gx(a,'o','a')} a muerte por ${why}`);return}
 if(Z.e<2){a.job='leave';a.st='walk';go(a,exitX(a),RY+3,0);bio(a,`fue desterrad${gx(a,'o','a')} por ${why}`);evt(w,c,`${a.name} ${a.fam} fue desterrad${gx(a,'o','a')} por ${why}`);return}
 a.jail=yrs||(8+rnd()*8|0);Z.needJail=1;a.st='idle';bio(a,`fue a la cárcel por ${why}`);evt(w,c,`${a.name} ${a.fam} fue a la cárcel por ${why}`)}
function murder(w,c,a,v){
 const wit=Z.ppl.filter(x=>x!==a&&x!==v&&!x.in&&x.age>=6&&Math.hypot(x.x-v.x,x.y-v.y)<50);
 const imp=Z.gov.tyr&&(a.role==='guardia'||a.id===Z.gov.l),caught=!imp&&rnd()<.2+.25*Math.min(3,wit.length);
 for(let i=0;i<12;i++)Z.parts.push({x:v.x,y:v.y,h:5,vx:(rnd()-.5)*20,vy:-rnd()*15,l:.6,c:'#a01818',s:1,g:30});
 wit.forEach(x=>{emo(x,'!');x.bub={t:pick(['¡Asesino!','¡Lo mató!','¡Auxilio!']),l:3};x.tr.san-=.05;x.mood-=.3});
 const fam=relatives(v);a.kills++;a.tr.san-=.04;a.plan=null;bio(a,`mató a ${v.name} ${v.fam}${caught?'':' y nadie lo supo'}`);
 die(v,caught?`asesinad${gx(v,'o','a')} por ${a.name} ${a.fam}`:`asesinad${gx(v,'o','a')}`);
 if(caught){fam.forEach(f=>{if(!f.foes.includes(a.id))f.foes.push(a.id)});evt(w,c,`${a.name} ${a.fam} asesinó a ${v.name} ${v.fam}${imp?', pero el tirano lo protege':''}`,1);if(!imp)punish(w,c,a,`el asesinato de ${v.name}`)}
 else{evt(w,c,`Encontraron muert${gx(v,'o','a')} a ${v.name} ${v.fam}. Nadie sabe quién fue.`);Z.mys=(Z.mys||0)+1;
  if(rnd()<.45){const acc=pick(Z.ppl.filter(x=>x!==a&&x.age>=16&&!x.jail&&!fam.includes(x)&&!x.doom));if(acc){bio(acc,`fue acusad${gx(acc,'o','a')} injustamente de matar a ${v.name}`);fam.forEach(f=>{if(!f.foes.includes(acc.id))f.foes.push(acc.id)});punish(w,c,acc,`un crimen que no cometió (matar a ${v.name})`)}}}
 a.job='flee';const q=landPt();go(a,q[0],q[1],.5)}
function fight(w,c,a,v){
 for(let i=0;i<10;i++)Z.parts.push({x:(a.x+v.x)/2,y:(a.y+v.y)/2,h:6,vx:(rnd()-.5)*24,vy:-rnd()*18,l:.5,c:pick(['#fff','#ffd76a','#c84040']),s:1,g:30});
 const pa=(a.tr.brave+a.tr.tmp)*rnd(),pv=(v.tr.brave+v.tr.tmp)*rnd(),lo=pa>pv?v:a,wi=lo===a?v:a;
 if(!a.foes.includes(v.id))a.foes.push(v.id);if(!v.foes.includes(a.id))v.foes.push(a.id);a.plan=null;
 if(rnd()<.06){bio(wi,`mató a ${lo.name} en una pelea`);relatives(lo).forEach(f=>{if(!f.foes.includes(wi.id))f.foes.push(wi.id)});die(lo,`en una pelea con ${wi.name} ${wi.fam}`);evt(w,c,`${wi.name} ${wi.fam} mató a ${lo.name} ${lo.fam} en una pelea`);if(rnd()<.6)punish(w,c,wi,`matar a ${lo.name}`,6)}
 else{lo.sick=1;lo.mood-=.4;emo(lo,'sad');emo(wi,'anger');wi.bub={t:pick(['¡Y no vuelvas!','¡Te lo advertí!','¡Gané!']),l:2.5};bio(wi,`le ganó una pelea a ${lo.name}`);bio(lo,`perdió una pelea contra ${wi.name}`)}}
function execute(w,c,v,L,why){v.doom=`ejecutad${gx(v,'o','a')} por orden de ${L.name}`;v.plan=null;bio(v,`fue condenad${gx(v,'o','a')} por criticar a ${L.name}`);relatives(v).forEach(f=>{if(!f.foes.includes(L.id))f.foes.push(L.id)});evt(w,c,`${L.name} mandó ejecutar a ${v.name} ${v.fam} por ${why||'criticarl'+gx(L,'o','a')}`,1)}
function startReb(w,c,reb,L){const chief=reb.slice().sort((a,b)=>(b.tr.brave+b.tr.amb)-(a.tr.brave+a.tr.amb))[0];Z.reb={t:16,ids:reb.map(a=>a.id),chief:chief.id};chief.role=null;
 reb.forEach(a=>{a.st='idle';a.plan=null});Z.ppl.forEach(a=>{if(a.role==='guardia'||a.id===L.id)a.st='idle'});
 chief.bub={t:`¡Abajo ${gx(L,'el tirano','la tirana')} ${L.name}!`,l:4};evt(w,c,`¡Rebelión! ${chief.name} ${chief.fam} levanta al pueblo contra ${L.name}`,1);news_('rebelion',`¡Rebelión en ${Z.city.n}!`,`${chief.name} ${chief.fam} levanta al pueblo contra ${L.name}`,{w,ci:Z.ci,c,p:chief})}
function resolveReb(w,c){const R0=Z.reb;Z.reb=null;const reb=R0.ids.map(byId).filter(Boolean),chief=byId(R0.chief),L=byId(Z.gov.l),gu=Z.ppl.filter(a=>a.role==='guardia');
 const rp=reb.reduce((s,a)=>s+a.tr.brave+.5,0)*(.6+rnd()*.8),gp=gu.length*1.7+(L?1.2:0)+rnd()*2;
 Z.ppl.forEach(a=>{if(a.carry==='torch')a.carry=null;a.st='idle'});
 if(rp>gp){gu.forEach(g=>{if(rnd()<.35)die(g,'en la rebelión');else{g.role=null;bio(g,'se rindió ante los rebeldes')}});
  if(L){if(rnd()<.5){bio(L,'fue derrocad'+gx(L,'o','a'));die(L,`derrocad${gx(L,'o','a')} por los rebeldes`)}else{actoCola(Z,'caida',{L,how:'rebelion'})}}
  Z.gov={l:chief?chief.id:null,m:Z.gov.m,ms:Z.gov.ms,tyr:0,un:.1,since:Z.yr};const cap=isCap(c,Z.ci);if(cap&&Z.e>=5)setGov(w,c,chief&&chief.tr.k<-.2&&chief.tr.amb>.6?'dictadura':'democracia','revolucion',L);else if(L)news_('revolucion',`Cayó ${L.name} ${L.fam}`,`El pueblo de ${Z.city.n} lo sacó del poder`.replace('lo sacó',gx(L,'lo sacó','la sacó')),{w,ci:Z.ci,c,old:L});if(chief){bio(chief,`lideró la rebelión y se convirtió en ${title(chief)}`);emo(chief,'!',4);if(cap)gvOf(c).l={n:chief.name,f:chief.fam,s:chief.sex,a:chief.age};if(cap&&gvOf(c).t==='dictadura')Z.gov.tyr=1}
  reb.forEach(a=>{a.mood+=.5;emo(a,'note')});evt(w,c,`¡Los rebeldes ganaron! ${L?L.name+' cayó. ':''}${chief?chief.name+' gobierna ahora':''}`,1);c.tr.co=Math.min(1,c.tr.co+.05)}
 else{reb.slice(0,2).forEach(a=>{if(rnd()<.5)die(a,'en la rebelión')});if(chief&&Z.ppl.includes(chief))execute(w,c,chief,L||{name:'el gobierno'},'liderar la rebelión');Z.gov.un=.35;
  reb.forEach(a=>{a.mood-=.5;emo(a,'sad')});evt(w,c,`La rebelión fracasó. ${L?L.name:'El gobierno'} sigue en el poder.`,1)}}
const DRM=()=>[0,1,1.8][CFG.drama];
function leaderDied(a,cause){const c=curZC(),w=Z.w;if(!c)return;const g=gvOf(c);if(isCap(c,Z.ci)&&Z.e>=2)news_('luto',`Murió ${a.name} ${a.fam}`,`Gobernaba a los ${c.name}. Causa: ${cause}`,{w,ci:Z.ci,c,dead:Z.dead_||{n:a.name+' '+a.fam,a:a.age,cause,lid:1,fam:[]}})}
function socialYear(w,c){
 govYear(w,c);const G=Z.gov,adults=Z.ppl.filter(a=>a.age>=16&&!a.jail&&!a.doom);
 // crimen, amor, locura
 for(const a of adults){
  const foe=a.foes.map(byId).find(x=>x&&!x.jail&&!x.doom);
  if(!a.plan){
   if(((a.tr.k<-.5&&foe)||(a.tr.san<.18&&a.tr.k<0))&&rnd()<.07*DRM()){const v=foe||pick(adults.filter(x=>x!==a));if(v)a.plan={t:'kill',v:v.id}}
   else if(foe&&a.tr.tmp>.55&&rnd()<.25*DRM())a.plan={t:'fight',v:foe.id};
   else if(a.tr.k<-.2&&rnd()<.06*DRM()){const v=pick(adults.filter(x=>x!==a&&x.home!==a.home));if(v)a.plan={t:'steal',v:v.id}}}
  if(!partnerOf(a)&&a.age>=18&&a.age<=50&&!a.crush&&rnd()<.3){const o=adults.find(x=>x!==a&&x.age>=18&&x.sex!==a.sex&&!isFam(a,x)&&Math.abs(x.age-a.age)<14&&rnd()<.3);if(o){a.crush=o.id;bio(a,`se enamoró de ${o.name}`)}}
  const pt=partnerOf(a);
  if(pt&&a.tr.k<0&&rnd()<.04*DRM()&&!a.aff){const o=adults.find(x=>x!==a&&x!==pt&&x.age>=18&&x.sex!==a.sex&&!isFam(a,x)&&rnd()<.2);if(o){a.aff=o.id;bio(a,`tiene un amorío secreto con ${o.name}`)}}
  if(a.aff&&pt&&rnd()<.4){const o=byId(a.aff);a.aff=null;if(o){pt.foes.push(o.id,a.id);pt.mood-=.7;emo(pt,'anger',4);pt.bub={t:pick(['¡Me engañaste!','¡Con razón llegabas tarde!','¡Fuera de mi casa!']),l:4};bio(pt,`descubrió que ${a.name} l${gx(pt,'o','a')} engañaba con ${o.name}`);pt.partner=null;a.partner=null;evt(w,c,`Escándalo: ${pt.name} descubrió que ${a.name} l${gx(pt,'o','a')} engañaba con ${o.name}`);if(!partnerOf(o)&&rnd()<.5)pairUp(a,o)}}
  a.tr.san=clamp(a.tr.san-rnd()*.012+(a.mood>.3?.01:0),0,1);a.mood*=.8;if(a.mourn>0)a.mourn--;
  if(a.tr.san<.2&&a.role!=='loco'){a.role='loco';bio(a,'perdió la razón');evt(w,c,`${a.name} ${a.fam} perdió la razón`)}
  if(a.role==='loco'&&a.tr.k<-.1&&rnd()<.12*DRM()){const b=pick(Z.bld.filter(b=>b.prog>=.5&&!FLAT[b.ty]));if(b){prende(b,.05);a.bub={t:'¡Que arda todo!',l:3};bio(a,`le prendió fuego a ${BN[b.ty].toLowerCase()}`);evt(w,c,`${a.name}, ${gx(a,'el loco','la loca')}, incendió ${BN[b.ty].toLowerCase()==='casa'?'una casa':'un edificio'}`)}}
  if(!a.role&&a.tr.k>.8&&a.age>=25&&Z.ppl.filter(x=>x.role==='santo').length<2){a.role='santo';bio(a,`es conocid${gx(a,'o','a')} por su bondad`)}
  if(!a.role&&a.tr.iq>.6&&a.tr.tmp<.6&&rnd()<.03&&Z.ppl.filter(x=>x.role==='artista').length<adults.length*.06){a.role='artista';bio(a,'se dedicó al arte')}}
 if(!Z.inv||!byId(Z.inv)){const i=adults.filter(a=>a.tr.san>.3&&a.id!==G.l&&a.role!=='guardia').sort((a,b)=>b.tr.iq-a.tr.iq)[0];if(i){Z.inv=i.id;i.role='inventor';bio(i,`se volvió ${gx(i,'el inventor','la inventora')} del pueblo`)}}
 Z.ppl.forEach(a=>{if(a.jail>0&&--a.jail<=0){a.jail=0;a.in=0;bio(a,'salió de la cárcel');a.st='idle'}})}
function lifeYear(w,c){
 const L0=Z.lifespan;Z.yr=(Z.yr||0)+1;
 for(const a of Z.ppl.slice()){a.age++;if(a.ce!==Z.e&&Math.random()<(a.ce===-1?.7:.25))dressCls(a,c,Z.e);const L=L0+(a.lv||0);
  if(a.age===14){bio(a,'dejó de ser niñ'+gx(a,'o','a'));a.dream=pick(DREAMS).k;if(!a.of)profGive(a,c)}if(a.age===7&&!a.hob)hobFix(a);
  dreamCheck(a,c);
  if(a.sick){if(a.bless>0)a.sick=0;else if(Math.random()<.15)die(a,'enfermedad');else if(Math.random()<.4)a.sick=0}
  else if(a.age>L-12&&Math.random()<(a.age-(L-12))/26)die(a,'vejez')}
 const singles=Z.ppl.filter(a=>a.age>=18&&a.age<=50&&!partnerOf(a)&&!a.jail);
 if(singles.length>=2&&Math.random()<.55){const a=pick(singles),b=(a.crush!=null&&singles.find(x=>x.id===a.crush&&x.sex!==a.sex))||singles.find(x=>x!==a&&x.sex!==a.sex&&!isFam(a,x)&&Math.abs(x.age-a.age)<14);if(b){pairUp(a,b);a.bub={t:`Me caso con ${b.name}`,l:3}}}
 for(const f of Z.ppl.slice()){if(f.sex!=='f'||f.age<18||f.age>42||f.jail)continue;const m=partnerOf(f);if(!m||m.sex!=='m')continue;
  if(f.want||(Z.ppl.length<Z.target+2&&Math.random()<.25))birth(c,f)}
 if(Z.ppl.length<Z.target-4){const fam=nm(2),side=Math.random()<.5,x=side?2:SW-2,y=RY+3;
  const a=mkP(c,{sex:'m',fam,age:22+(Math.random()*15|0),x,y}),b=mkP(c,{sex:'f',fam:nm(2),age:20+(Math.random()*15|0),x,y:y+2});
  a.home=b.home=Math.random()*99|0;Z.ppl.push(a,b);pairUp(a,b);entraPor(a,side?-1:1,0);entraPor(b,side?-1:1,1);a.bub={t:'¡Llegamos a vivir aquí!',l:3.5};bio(a,`llegó a ${Z.city.n} desde lejos`);bio(b,`llegó a ${Z.city.n} desde lejos`)}
 if(Z.ppl.length>Z.target+8){const a=pick(Z.ppl.filter(x=>x.age>=16&&x!==selP&&!x.jail));if(a){a.job='leave';a.bub={t:'Me voy a buscar suerte lejos',l:3};go(a,exitX(a),RY+3,0)}}
 socialYear(w,c);profYear(w,c);econYear(w,c);farmYear(w,c);faithYear(w,c);legYear(w,c)}
// ---- comportamiento ----
function think(a,c){
 if(a.held)return;if(a.job==='leave'){a.sal=null;a.st='walk';return}if(a.boat)boatOff(a);a.gi=0;a.dk=0;a.jl=null;a.look=null;a.hdm=0;a.par2=0;
 const e=Z.e,old=a.age>Z.lifespan-12;a.obj=null;
 if(a.jail){const j=Z.bld.find(b=>b.ty==='jail'&&b.prog>=1);a.job='jailed';go(a,j?j.x:PX+80,j?j.y+1:PY,999);return}
 if(a.doom){a.job='doomed';Z.ppl.filter(g=>g.role==='guardia'&&!g.in).forEach(g=>{g.job='defend';go(g,PX+8,PY-6,3)});go(a,PX,PY-6,1.5);return}
 if(Z.reb&&Z.reb.ids.includes(a.id)){a.job='rebel';a.carry='torch';const an=rnd()*6.28;go(a,PX+Math.cos(an)*22,PY+4+Math.sin(an)*10,2);return}
 if(Z.reb&&(a.role==='guardia'||a.id===Z.gov.l)){a.job='defend';go(a,PX+(rnd()-.5)*12,PY-2+(rnd()-.5)*6,2);return}
 if(dangerReact(a,c))return;
 if(a.clq&&clamJob(a,c))return;
 if(civicJob(a,c))return;if(legJob(a,c))return;
 if(a.temp<.4&&coldNow()>.4&&a.age>=2){const fire=has(c,0)&&Z.e<6,h=homeOf(a);a.job='warm';if(fire&&(!h||rnd()<.6))go(a,PX-10+(rnd()-.5)*16,PY+2+(rnd()-.5)*8,5);else go(a,h?h.x:PX,h?h.y+1:PY+4,5);if(!a.bub)a.bub={t:'¡Qué frío! Necesito calentarme.',l:2.5};return}
 if(a.hyd<.35&&a.age>=4){const well=Z.bld.find(b=>b.ty==='well'&&b.prog>=1),src=well?{x:well.x+5,y:well.y+2}:nearest(Z.shore,a);if(src){a.job='drink';go(a,src.x,src.y,1.2);if(!a.bub)a.bub={t:'Tengo mucha sed…',l:2.5};return}}
 if(a.eat!=null&&a.eat<.4&&a.age>=3&&Z.e<6){if(Z.stock.food>=1){const st=Z.bld.find(b=>b.ty==='store'&&b.prog>=1)||homeOf(a);a.job='meal';go(a,st?st.x+(rnd()-.5)*6:PX,st?st.y+2:PY+4,2.2);return}
  if(a.age>=10&&rnd()<.8){const b=nearest(Z.trees.filter(t=>t.k==='bush'&&t.hp>0||t.k==='palm'&&t.hp>0||t.k==='jungle'&&t.hp>0),a);if(b&&rnd()<.6){a.job='forage';a.obj=b;go(a,b.x-3,b.y+1,3);if(!a.bub&&rnd()<.3)a.bub={t:'Tengo hambre… busco qué comer.',l:2.5};return}if(Z.shore.length){const q=pick(Z.shore.slice(0,12));a.job='fish';go(a,q.x,q.y,4);return}}}
 const P=a.plan;if(P&&a.age>=16){const v=byId(P.v);if(!v||v.jail||v.doom)a.plan=null;else{
  if(P.t==='kill'&&Z.dark>.04&&Z.dark<.33&&!v.in){a.job='stalk';a.obj=v;go(a,v.x,v.y,.4);return}
  if(P.t==='steal'&&Z.dark>.35){const h=homeOf(v);a.job='steal';a.obj=v;go(a,h?h.x:PX,h?h.y+2:PY,1.5);return}
  if(P.t==='fight'&&Z.dark<.2&&!v.in&&!v.held&&v.st!=='work'){a.job='fight';a.obj=v;go(a,v.x-5,v.y,1.5);return}}}
 if(a.role==='loco'&&rnd()<.6){a.job='rave';const q=landPt();go(a,a.x+(q[0]-a.x)*.3,a.y+(q[1]-a.y)*.3,1);if(rnd()<.5){const r=pick(RAVE);a.bub={t:typeof r==='function'?r():r,l:3}}return}
 if(Z.dark>.3){const fire=has(c,0)&&e<6,ad=Z.ppl.filter(x=>x.age>=16&&!x.jail),i=ad.indexOf(a);
  if(fire&&i>=0&&i<5){a.job='fire';const an=i*1.3+.4;go(a,PX-10+Math.cos(an)*10,PY+2+Math.sin(an)*6,999);return}
  const h=homeOf(a);a.job='sleep';go(a,h?h.x:PX,h?h.y+1:PY+4,999);return}
 if(Z.fest>0&&a.age>=3){a.job='cheer';go(a,PX+(rnd()-.5)*44,PY+4+(rnd()-.5)*20,2+rnd()*2);return}
 if(Z.gather>0&&a.age>=5){const an=rnd()*6.28;a.job='listen';go(a,PX+Math.cos(an)*(14+rnd()*14),PY+4+Math.sin(an)*(8+rnd()*7),3);return}
 if(Z.wx==='storm'){const h=homeOf(a);a.job='shelter';go(a,h?h.x:PX,h?h.y+1:PY+4,5);return}
 if(a.forceJob&&a.forceT>0&&a.age>=6){const f=a.forceJob;if(f==='rest'){const h=homeOf(a);a.job='rest';go(a,h?h.x:PX,(h?h.y:PY)+3,5);return}if(f==='play'){a.job='play';go(a,PX+(rnd()-.5)*70,PY+(rnd()-.5)*30,1);return}if(f==='art'){a.job='art';go(a,PX+(rnd()-.5)*30,PY+10,5);return}if(f==='pray'&&!Z.bld.some(b=>b.ty==='temple'&&b.prog>=1)){a.job='worship';go(a,PX+(rnd()-.5)*30,PY+8,5);return}a.force2=f}
 if(a.age<4){const m=byId(a.par[0]);a.job='toddle';go(a,(m?m.x:PX)+(rnd()-.5)*8,(m?m.y:PY)+2+rnd()*3,1);return}
 if(a.age<14){if(vidaJob(a,c))return;a.job='play';go(a,PX+(rnd()-.5)*70,PY+(rnd()-.5)*30,.3+rnd());return}
 if(a.mourn>0&&Z.cem&&rnd()<.3){a.job='mourn';go(a,Z.cem.x+(rnd()-.5)*20,Z.cem.y+2,5);return}
 if(Z.e>=2&&a.cls===0&&(a.w||0)<.25&&a.age>=16&&rnd()<.3){const m=Z.bld.find(b=>b.ty==='market'&&b.prog>=1)||Z.bld.find(b=>b.ty==='temple'&&b.prog>=1);lab(a,'limosna');go(a,(m?m.x:PX)+(rnd()-.5)*16,(m?m.y:PY)+7,8);if(!a.bub)a.bub={t:pick(['Una moneda, por favor.','Tengo hambre, señor.','Que el cielo se lo pague.']),l:3};return}
 if(old&&rnd()<.45){const h=homeOf(a);a.job='rest';go(a,(h?h.x:PX)+(rnd()-.5)*10,(h?h.y:PY)+3,5);return}
 if(a.prophet>0){a.job='preach';go(a,PX+12,PY+6,3);return}
 if(a.role==='inventor'&&c.goal!=null&&rnd()<.75){a.job='invent';
  if(!a.carry){a.ph=0;const m=MAT[c.goal];let s=null;
   if(m==='wood')s=nearest(Z.trees.filter(t=>t.hp>0&&t.hp<99),a);else if(m==='stone')s=nearest(Z.trees.filter(t=>t.k==='rock'),a);else if(m==='water')s=nearest(Z.shore,a);else if(m==='plant')s=nearest(Z.trees.filter(t=>t.k==='bush'||t.k==='oak'),a);
   if(s){go(a,s.x-3,s.y,2.5);return}}
  a.ph=1;go(a,WX+5,WY+2,6);return}
 if(a.role==='santo'&&rnd()<.5){const t=Z.ppl.find(x=>x!==a&&!x.in&&(x.sick||x.mood<-.4||x.mourn>0));if(t){a.job='help';a.obj=t;go(a,t.x+4,t.y,2.5);return}}
 if(a.role==='artista'&&rnd()<.4){a.job='art';go(a,PX+(rnd()-.5)*30,PY+10+(rnd()-.5)*6,5);return}
 if(a.role==='guardia'&&rnd()<(Z.gov.tyr?.5:.16)){const L=byId(Z.gov.l);a.job='defend';go(a,(L?L.x:PX)+(rnd()-.5)*14,(L?L.y:PY)+(rnd()-.5)*6,3);return}
 const pr=Z.ppl.find(x=>x.prophet>0&&x.job==='preach'&&x.st==='work');
 if(pr&&rnd()<.55){const an=rnd()*6.28;a.job='listen';go(a,pr.x+Math.cos(an)*12,pr.y+Math.sin(an)*6+2,4);return}
 const burning=Z.bld.filter(o=>o.burn>.1).concat(Z.trees.filter(o=>o.burn>.18));
 if(burning.length&&!Z.fl&&rnd()<(a.tr.brave*.5+.4)&&Z.ppl.reduce((n,q)=>n+(q.job==='water'?1:0),0)<Math.min(18,5+burning.length*3)){const well=Z.bld.find(b=>b.ty==='well'&&b.prog>=1),src=well?{x:well.x+5,y:well.y+2}:nearest(Z.shore,a);
  if(src){a.job='water';a.obj=nearest(burning,a);a.ph=0;go(a,src.x,src.y,1);return}}
 if(Z.food.length&&rnd()<.6){const f=nearest(Z.food,a);a.job='eat';a.obj=f;go(a,f.x+(rnd()-.5)*6,f.y+2,1);return}
 if(vidaJob(a,c))return;
 const alto=e>=3&&(a.id===Z.gov.l||a.id===Z.gov.m)?.04:1,MANO={build:1,gather:1,forage:1,farm:1,herd:1,fish:1,factory:1,craft:1},opts=[],add=(j,wt)=>{if(MANO[j])wt*=alto;if(wt>0&&c.dg){const d=dgNo(a,c,j);if(d&&dgCree(a,d))wt*=j==='gather'||e<1?.12:0}if(wt>0)opts.push([j,wt])}; // los que mandan casi no hacen trabajo manual
 const sites=Z.bld.filter(b=>b.prog<1&&!(b.burn>0)&&!(b.hu>12)),tz=Z.trees.filter(t=>t.hp>0&&t.hp<99&&!t.burn),of=ty=>Z.bld.filter(b=>b.ty===ty&&b.prog>=1);
 const hun=Z.stock.food<Z.ppl.length?2.2:Z.stock.food<Z.ppl.length*2?1.3:.7,wd=e<6&&Z.stock.wood<8;const by=Z.trees.filter(t=>t.k==='bush'&&t.hp>0);
 add('build',sites.length&&!wd?6:0);add('gather',tz.length?(wd?7:e<1?1.6:e<6?1.1:.2):0);add('forage',e<6&&by.length&&a.age>=8?1.1*hun:0);
 const hz=Z.an.filter(q=>!q.dead&&!isDom(q)&&!AN[q.k].swim&&(!AN[q.k].pred||a.tr.brave>.5)&&Math.hypot(q.x-a.x,q.y-a.y)<200);add('hunt',hz.length&&a.age>=14?(has(c,3)?2.2:.9)*hun*(1+(a.sks&&a.sks.hunt||0)*.05):0);add('farm',of('field').length?3.6*hun*(1+(a.sks&&a.sks.farm||0)*.05):0);
 add('herd',Z.an.some(x=>x.fm&&!x.dead)?.6:0);add('fish',Z.shore.length?(has(c,12)?1.5:.9)*hun*(1+(a.sks&&a.sks.fish||0)*.05):0);
 add('craft',of('forge').length?1.5:0);add('study',of('library').length?1.5*(.5+a.tr.iq):0);add('pray',of('temple').length?.3+c.tr.sp*2*(a.tr.k+1)/2:0);add('factory',of('factory').length?3:0);
 add('trade',of('market').length?1.5:0);add('worship',Z.stat?c.faith*2:0);add('wander',1.2);
 if(!partnerOf(a)&&a.age>=18&&a.age<Z.lifespan-10)add('date',a.crush?1:.4);
 const nb2=Z.ppl.find(o=>o!==a&&o.age>=12&&!o.in&&o.st!=='work'&&o.job!=='chat'&&Math.hypot(o.x-a.x,o.y-a.y)<70);add('chat',nb2?2.6:0);
 if(a.force2){const f=opts.find(o=>o[0]===a.force2);a.force2=null;if(f){opts.length=0;opts.push(f)}}
 let s=opts.reduce((x,o)=>x+o[1],0)*rnd(),j='wander';for(const o of opts){s-=o[1];if(s<=0){j=o[0];break}}
 a.job=j;
 if(j==='build'){const b=pick(sites);a.obj=b;go(a,b.x+rnd()*16-8,b.y+3,3)}
 else if(j==='gather'){const t=nearest(tz,a);a.obj=t;go(a,t.x-4,t.y,3)}
 else if(j==='forage'){const b=nearest(by,{x:a.x+(rnd()-.5)*60,y:a.y+(rnd()-.5)*60});a.obj=b;go(a,b.x-3,b.y+1,3)}
 else if(j==='hunt'){const d=nearest(hz,a);a.obj=d;go(a,d.x,d.y,.5)}
 else if(j==='farm'){const f=pick(of('field'));a.obj=f;a.jl=['farm',farmTxt(f)];go(a,f.x+rnd()*16-8,f.y-4,4)}
 else if(j==='herd'){const q=herdPick(a)||pick(Z.an.filter(x=>x.fm));a.obj=q;a.jl=['herd',herdTxt(a,q)];go(a,q.x-5,q.y,3)}
 else if(j==='fish'){const q=pick(Z.shore.slice(0,12));go(a,q.x,q.y,5)}
 else if(['craft','study','pray','factory','trade'].includes(j)){const b=pick(of({craft:'forge',study:'library',pray:'temple',factory:'factory',trade:'market'}[j]));a.obj=b;go(a,b.x+(j==='craft'?-7:j==='trade'?rnd()*14-7:0),b.y+3,j==='factory'?8:j==='study'?6:4)}
 else if(j==='chat'){a.obj=nb2;go(a,nb2.x+(a.x<nb2.x?-5:5),nb2.y,3)}
 else if(j==='worship'){go(a,PX+14+(rnd()-.5)*12,PY+8,4)}
 else if(j==='date'){const o=(a.crush!=null&&byId(a.crush))||Z.ppl.find(x=>x!==a&&x.age>=18&&!partnerOf(x)&&x.sex!==a.sex&&!isFam(a,x));if(o&&!o.in){a.obj=o;go(a,o.x+4,o.y,2)}else{a.job='wander';const q=landPt();go(a,q[0],q[1],2)}}
 else{const q=landPt();go(a,a.x+(q[0]-a.x)*.5,a.y+(q[1]-a.y)*.5,1.5+rnd()*2);
  const f=a.foes.map(byId).find(x=>x&&!x.in&&Math.hypot(x.x-a.x,x.y-a.y)<40);if(f&&rnd()<.4){a.bub={t:pick([`Ahí va ${f.name}… lo odio`,`${f.name} me las va a pagar`,`No soporto a ${f.name}`]),l:3};emo(a,'anger')}
  else if(BTHINK[Z.biome]&&rnd()<.15){a.bub={t:pick(BTHINK[Z.biome]),l:3}}
  else if(a.mood<-.4&&rnd()<.3){emo(a,'sad');a.bub={t:pick(['Qué vida tan dura…','Extraño los viejos tiempos','Nadie me entiende']),l:3}}
  else if(a.crush!=null&&rnd()<.3){const o=byId(a.crush);if(o){emo(a,'heart');a.bub={t:`Ojalá ${o.name} me mire…`,l:3}}}}}
function finish(a,c,w){
 const j=a.job,o=a.obj;a.in=0;
 if(j==='llega'){if(a.ent&&a.ent.length){const q=a.ent.shift();go(a,q[0],q[1],.05);a.job='llega'}else{a.ent=null;a.job=null;a.st='idle'}return}
 if(j==='leave'){if(irseSigue(a))return;const i=Z.ppl.indexOf(a);if(i>=0)Z.ppl.splice(i,1);if(selP===a)selP=null;if(Z.gov&&Z.gov.l===a.id)Z.gov.l=null;return}
 if(j==='doomed'){die(a,a.doom);return}
 if(civicFinish(a,c,w))return;if(legFin(a,c))return;
 if(vidaFin(a,c,w))return;
 if(j==='jailed'){a.in=1;a.t=999;return}
 if(j==='deliver'){const FV={food:6,meat:7,fish:4,berry:3,leche:4,huevos:3}[a.carry];if(FV){const so=Z.stock.food>Z.ppl.length*3.6;if(so)a.w=(a.w||0)+.12;Z.stock.food=Math.min(60+Z.ppl.length*6,Z.stock.food+FV*(a.fy||1)*(so?.3:.9))}a.fy=0;if(a.carry==='wood')Z.stock.wood=Math.min(120,Z.stock.wood+4);if(a.carry==='tool')Z.stock.wood=Math.min(120,Z.stock.wood+1);a.carry=null;Z.parts.push({x:a.x,y:a.y,h:12,vx:0,vy:-12,l:.8,c:'#fff3a0',s:1,g:0,plus:1});a.st='idle';return}
 if(j==='stalk'){if(o&&Z.ppl.includes(o)&&!o.in&&Math.hypot(o.x-a.x,o.y-a.y)<7)murder(w,c,a,o);else a.st='idle';return}
 if(j==='fight'){if(o&&Z.ppl.includes(o)&&Math.hypot(o.x-a.x,o.y-a.y)<9)fight(w,c,a,o);a.st='idle';return}
 if(j==='steal'){const v=o;a.plan=null;a.carry='food';if(v){bio(a,`le robó a ${v.name}`);if(rnd()<.35){if(!v.foes.includes(a.id))v.foes.push(a.id);punish(w,c,a,`robarle a ${v.name}`,3);a.carry=null;return}}}
 if(j==='water'){if(a.ph===0){a.carry='water';a.ph=1;if(o)go(a,o.x+(o.ty?-8:-4),o.y+2,.7);else a.st='idle';return}
  if(o&&o.cell!=null){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j2=o.cell+dy*GW+dx;if(j2>=0&&j2<Z.fg.length)Z.fg[j2]=Math.max(0,Z.fg[j2]-.4)}for(let i=0;i<8;i++)Z.parts.push({x:o.x,y:o.y,h:4,vx:(rnd()-.5)*20,vy:-10-rnd()*10,l:.5,c:'#8fd0ff',s:1,g:40})}
  else if(o&&o.burn>0){o.burn=Math.max(0,o.burn-(Z.e<2?.055:Z.e<5?.07:.09)*(1.3-o.burn));for(let i=0;i<8;i++)Z.parts.push({x:o.x,y:o.y,h:6,vx:(rnd()-.5)*20,vy:-10-rnd()*10,l:.5,c:'#8fd0ff',s:1,g:40});if(o.burn<=0)Z.parts.push({x:o.x,y:o.y,h:10,vx:0,vy:-6,l:2,c:'#bbbbbb',s:2,g:0,sm:1})}
  a.carry=null;a.st='idle';return}
 if(j==='invent'){if(a.ph===0){a.carry='mat';a.ph=1;go(a,WX+5,WY+2,6);return}a.carry=null;c.rp+=cost(c)*.004;puff(WX,WY,'#fff3a0',6,8);a.st='idle';return}
 if(j==='help'&&o&&Z.ppl.includes(o)){o.mood+=.4;if(o.sick&&rnd()<.4)o.sick=0;o.bub={t:'Gracias…',l:2.5};a.bub={t:pick(['Todo va a estar bien','No estás solo','Tomá, comé algo']),l:2.5};emo(o,'heart')}
 const SKJ={gather:'gather',build:'build',farm:'farm',hunt:'hunt',fish:'fish',craft:'craft',study:'study',herd:'herd',trade:'trade',forage:'forage'}[j];if(SKJ){a.sks=a.sks||{};a.sks[SKJ]=Math.min(30,(a.sks[SKJ]||0)+(j==='build'?.34:1))}
 if(j==='meal'){if(Z.stock.food>=1){Z.stock.food-=1;a.eat=1;a.mood+=.06}a.st='idle';a.obj=null;return}
 if(j==='forage'){if(a.eat<.5){a.eat=Math.min(1,a.eat+.6)}else a.carry='berry'}
 if(j==='gather'&&o&&o.hp>0&&o.hp<99){o.hp--;if(o.hp<=0){o.rg=70;o.fall=1;o.fd=a.x<o.x?1:-1;sfx('arbol')}a.carry='wood'}
 if(j==='build'&&o&&o.prog<1){if(Z.e<6){if(Z.stock.wood<1){a.st='idle';a.obj=null;return}Z.stock.wood-=1}o.prog=Math.min(1,o.prog+.1+Math.min(.08,(a.sks.build||0)*.004));if(o.prog>=1){o.ruin=0;o.burn=0;sfx('listo');puff(o.x,o.y-5,'#fff6c8',20,8)}else{a.t=2.5;return}}
 if(j==='farm'&&o){o.g+=.25;if(o.g>=1){o.g=0;a.carry='food'}}
 if(j==='hunt'||j==='fightA'){if(!o||!Z.an.includes(o)){a.st='idle';return}
  if(o.dead>0){if(j==='fightA'){a.st='idle';return}if(Math.hypot(o.x-a.x,o.y-a.y)<8){a.carry='meat';o.dead=.01;a.mood+=.2}else{go(a,o.x-3,o.y,.3);return}}
  else{if(Math.hypot(o.x-a.x,o.y-a.y)>rangeOf(c)+4){go(a,o.x,o.y,.4);return}shoot(w,c,a,o);a.t=Z.e>=4&&has(c,19)?1.3:1;return}}
 if(j==='drink'){a.hyd=1;if(rnd()<.5)a.bub={t:'Ahh, agua fresca.',l:2}}
 if(j==='warm'){a.temp=Math.max(a.temp,.9)}
 if(j==='fish')a.carry='fish';
 if(j==='craft')a.carry='tool';
 if(j==='eat'&&o){o.n--;if(o.n<=0)Z.food.splice(Z.food.indexOf(o),1);a.carry='food'}
 if(j==='trade'&&rnd()<.4)a.bub={t:pick(['¡Pan fresco!','¿Cuánto cuesta?','¡Buen precio!','Te lo cambio por esto','¡Eso es un robo!']),l:2};
 if(j==='date'&&o&&!partnerOf(o)&&!partnerOf(a)){if(rnd()<.3){pairUp(a,o);a.bub={t:`¿Querés casarte conmigo, ${o.name}?`,l:3.5};o.bub={t:'¡Sí!',l:3}}else if(rnd()<.3){a.bub={t:'¿Querés pasear conmigo?',l:2.5};o.bub={t:pick(['No, gracias','Quizás otro día','¡No me molestes!']),l:2.5};a.mood-=.2;emo(a,'sad')}}
 if(j==='preach')a.prophet--;
 if(j==='worship'&&rnd()<.4)a.bub={t:`Gracias, ${S.god}`,l:2.5};
 if(j==='pray'&&rnd()<.25)a.bub={t:pick([`${S.god}, cuidá a mi familia`,`Perdón, ${S.god}`,`${S.god}, dame fuerzas`]),l:2.5};
 a.obj=null;
 if(a.carry&&a.carry!=='torch'){const h=homeOf(a);a.job='deliver';go(a,h?h.x:PX,h?h.y+2:PY+4,.3)}else a.st='idle'}
function upd(a,dt,c,w){
 if(a.fly>0)return;
 if(a.forceT>0)a.forceT-=dt;if(a.rT>0&&(a.rT-=dt)<=0)a.bub={t:a.rTxt,l:2.6};if(a.bub&&(a.bub.l-=dt)<=0)a.bub=null;if(a.emo&&(a.emo.l-=dt)<=0)a.emo=null;if(a.bless>0)a.bless-=dt;
 if(a.held)return;if(a.ac){actoUpd(a,dt);return}if((Z.fl||a.rf||a.tc)&&flPers(a,dt,c,w))return;
 if(a.st==='idle')return think(a,c);
 if(a.st==='walk'){if(a.job==='leave'&&!a.sal)irsePrep(a);
  if((a.job==='hunt'||a.job==='fightA')&&a.obj&&Z.an.includes(a.obj)){const o=a.obj;a.tx=o.x;a.ty=o.y;if(!o.dead&&Math.hypot(o.x-a.x,o.y-a.y)<rangeOf(c)){a.st='work';a.t=.4;a.dir=o.x<a.x?-1:1;return}}
  if((a.job==='stalk'||a.job==='help')&&a.obj){a.tx=a.obj.x-(a.job==='help'?4:0);a.ty=a.obj.y}
  if(a.job==='curar'&&a.obj){a.tx=a.obj.x+3;a.ty=a.obj.y}if((a.job==='date'||a.job==='fight'||a.job==='chat')&&a.obj){a.tx=a.obj.x+(a.x<a.obj.x?-5:5);a.ty=a.obj.y}
  if(a.job==='stalk'&&(Z.dark<.02||Z.dark>.4)){a.st='idle';return}
  if(a.pT>0)a.pT-=dt;const wp=wayOf(a),gx0=wp?wp[0]:a.tx,gy0=wp?wp[1]:a.ty,dx=gx0-a.x,dy=gy0-a.y,d=Math.hypot(dx,dy)||.001,old=a.age>Z.lifespan-12,spd=a.job==='corre'?19:a.job==='leave'||a.job==='flee'?15:a.job==='stalk'?11:a.job==='hobby'&&HOB[a.hb]&&['cancha','corre'].includes(HOB[a.hb].l)?(a.hb==='bici'?22:a.age>50?13:17):a.job==='patrulla'?8:a.cst?7:a.age<14?(a.job==='play'?17:9):old?6:(Z.e>=6?14:12),sp=spd*dt*(wat(a.x,a.y)?.5:1)*(a.ht?1.05:1);
  a.run=spd>=15;if(!wp&&d<=sp+.6){a.x=a.tx;a.y=a.ty;a.st='work';a.t=a.wt*(a.sks&&a.sks[a.job]?1-Math.min(.35,a.sks[a.job]*.015):1);vidaArr(a);if(a.gi||a.job==='sleep'||a.job==='study'||a.job==='factory'||a.job==='jailed'||a.job==='shelter'||(a.job==='warm'&&Math.hypot(a.x-PX+10,a.y-PY-2)>20))a.in=1;
   if(a.job==='chat'&&a.obj&&Z.ppl.includes(a.obj)){const o=a.obj;if(!o.in&&!o.jail&&(o.st!=='work'||['wander','rest','play','trade','art'].includes(o.job))){o.st='work';o.job='chat';o.obj=a;o.t=a.wt+.5;o.dir=o.x<a.x?1:-1;a.dir=-o.dir;a.bub={t:gossip(a,o,c),l:3};o.rTxt=gossipReply(o,a);o.rT=1.6;a.amig=a.amig||[];o.amig=o.amig||[];if(!a.foes.includes(o.id)&&!o.foes.includes(a.id)&&rnd()<.45&&!a.amig.includes(o.id)&&a.amig.length<6){a.amig.push(o.id);if(!o.amig.includes(a.id))o.amig.push(a.id);a.mood+=.15;o.mood+=.15;if(rnd()<.4)bio(a,`se hizo amig${gx(a,'o','a')} de ${o.name}`)}}else a.t=0}if(a.job==='leave')finish(a,c,w);
   if(a.job==='fight'&&a.obj){const v=a.obj;v.st='work';v.job='fight';v.obj=a;v.t=a.wt+.2;v.dir=v.x<a.x?1:-1;a.dir=-v.dir;a.bub={t:pick([`¡${v.name}, te voy a enseñar!`,'¡Ya me cansaste!','¡Pelea conmigo!']),l:2};v.bub={t:pick(['¡Atrevete!','¿¡Qué te pasa!?','¡Socorro!']),l:2};emo(a,'anger');emo(v,'anger')}}
  else{muev(a,dx/d,dy/d,sp);if(Math.abs(dx)>.3)a.dir=dx<0?-1:1;a.ft+=dt;if(a.ft>.14){a.ft=0;a.fr^=1}}
  return}
 if(a.job==='jailed')return;
 if(a.job==='sleep'||a.job==='fire'){if(Z.dark<.2){a.in=0;a.st='idle'}else if(a.job==='fire'&&rnd()<dt*.05)a.bub={t:pick(['…y entonces el venado corrió','Dicen que alguien nos cuida','Mañana va a llover','¿Vieron las estrellas?',`Gloria a ${S.god}`,'¿Supieron lo que pasó con los vecinos?']),l:3};if(a.job==='fire'&&rnd()<dt*.04){const o=pick(Z.ppl.filter(x=>x!==a&&x.job==='fire'&&!a.foes.includes(x.id)));a.amig=a.amig||[];if(o&&!a.amig.includes(o.id)&&a.amig.length<6){o.amig=o.amig||[];a.amig.push(o.id);if(!o.amig.includes(a.id))o.amig.push(a.id);a.mood+=.15;o.mood+=.15}}return}
 if(a.job==='cheer'){a.fr^=(rnd()<dt*6?1:0);if(rnd()<dt*1.5)Z.parts.push({x:a.x,y:a.y,h:14,vx:(rnd()-.5)*6,vy:-8,l:1,c:'#ffd76a',s:1,g:0,note:1});if(!a.bub&&rnd()<dt*.2)a.bub={t:pick(['¡Viva!','♪ ¡A bailar! ♪',`¡Gloria a ${S.god}!`,'¡Qué fiesta!']),l:2}}
 if(Z.dark>.3&&!['deliver','water','preach','steal','rebel','defend','doomed','rave','protest','riot','vote','flee','fightA','warm','hunt','swim','clamar','ofrenda','avatar'].includes(a.job)){if(a.boat)boatOff(a);a.in=0;a.obj=null;if(a.carry!=='torch')a.carry=null;a.st='idle';return}
 a.t-=dt;if(a.boat){const b=a.boat;a.x=b.x;a.y=b.y;a.yo=1.15;a.hd0=(b.hd||0)+1.57}
 vidaTalk(a,dt);faithTalk(a,dt);fpHabla(a,dt);
 if(a.job==='fight'){a.fr^=1;if(rnd()<dt*8)Z.parts.push({x:a.x+a.dir*3,y:a.y,h:7,vx:(rnd()-.5)*20,vy:-rnd()*15,l:.3,c:'#fff',s:1,g:20})}
 if(a.job==='gather'&&a.obj){a.obj.sh=.15;if(rnd()<dt*1.6)sfx('hacha',near01(a))}
 if(a.job==='build'&&rnd()<dt*1.8)sfx('martillo',near01(a));if(a.job==='craft'&&rnd()<dt*1.6)sfx('yunque',near01(a));
 if(a.job==='craft'&&rnd()<dt*6)Z.parts.push({x:a.x-3,y:a.y,h:6,vx:(rnd()-.5)*25,vy:-rnd()*25,l:.4,c:'#ffb347',s:1,g:40});
 if(a.job==='invent'&&a.ph===1){if(rnd()<dt*4)Z.parts.push({x:WX+(rnd()-.5)*8,y:WY,h:6,vx:(rnd()-.5)*14,vy:-rnd()*14,l:.4,c:pick(['#fff3a0','#ffb347','#9fd3ff']),s:1,g:30});
  if((!a.bub||a.bub.l<.3)&&c.goal!=null){const f=Math.min(.999,c.rp/cost(c)),i=f*3|0;a.bub={t:`${T[c.goal][0]}, paso ${i+1}/3: ${STEPS[c.goal][i]}`,l:3.5}}}
 if(a.job==='build'&&rnd()<dt*2)Z.parts.push({x:a.x+3,y:a.y,h:4,vx:(rnd()-.5)*10,vy:-6,l:.5,c:'#cbb894',s:1,g:10});
 if(a.job==='preach'&&(!a.bub||a.bub.l<.3))a.bub={t:'«'+(a.word||'')+'»',l:3};
 if(a.job==='art'&&rnd()<dt*2){Z.parts.push({x:a.x,y:a.y,h:12,vx:(rnd()-.5)*6,vy:-8,l:1.2,c:'#ffd76a',s:1,g:0,note:1});if(!a.bub&&rnd()<dt*.3)a.bub={t:pick(['♪ la la la ♪','Miren mi pintura','♪ Canto a mi pueblo ♪']),l:2.5}}
 if(a.job==='rebel'){if(!a.bub&&rnd()<dt*.5)a.bub={t:pick(['¡Libertad!','¡Abajo el tirano!','¡Por el pueblo!']),l:2};if(rnd()<dt*3)Z.parts.push({x:PX+(rnd()-.5)*20,y:PY,h:4,vx:(rnd()-.5)*20,vy:-rnd()*14,l:.4,c:'#ffb347',s:1,g:20})}
 if(a.job==='defend'&&Z.reb&&!a.bub&&rnd()<dt*.4)a.bub={t:pick(['¡Orden!','¡Atrás!','¡Dispérsense!']),l:2};
 if(a.job==='mourn'&&!a.bub&&rnd()<dt*.3){a.bub={t:'Te extraño…',l:2.5};emo(a,'sad')}
 civicTalk(a,dt);
 if(a.job==='play'&&rnd()<dt*.2)a.bub={t:pick(['¡Te atrapé!','¡Jaja!','¡Mirá!']),l:1.5};
 if(a.job==='rave'&&rnd()<dt*.3){a.dir*=-1}
 if(a.t<=0)finish(a,c,w)}

// ---- sueños, oficios y amistades ----
const DREAMS=[{k:'familia',t:'formar una familia'},{k:'poder',t:'gobernar algún día'},{k:'saber',t:'entender el mundo'},{k:'amigos',t:'tener buenos amigos'},{k:'oficio',t:'ser el mejor en su oficio'},{k:'vejez',t:'llegar a viejo en paz'}];
const OFICIO={gather:['leñador','leñadora'],build:['constructor','constructora'],farm:['agricultor','agricultora'],hunt:['cazador','cazadora'],fish:['pescador','pescadora'],craft:['herrero','herrera'],study:['sabio','sabia'],herd:['pastor','pastora'],trade:['comerciante','comerciante'],forage:['recolector','recolectora']};
let oficio=oficio_;function oficio_(a){if(!a.sks||a.age<14)return'';let b='',m=2.9;for(const k in a.sks)if(a.sks[k]>m&&OFICIO[k]){m=a.sks[k];b=k}return b?gx(a,OFICIO[b][0],OFICIO[b][1])+(m>14?' expert'+gx(a,'o','a'):''):''}
function dreamCheck(a,c){if(!a.dream||a.dreamOk||a.age<16)return;const D=a.dream;let ok=false;
 if(D==='familia')ok=partnerOf(a)&&Z.ppl.some(k=>k.par.includes(a.id));else if(D==='poder')ok=Z.gov&&Z.gov.l===a.id;else if(D==='saber')ok=(a.sks&&a.sks.study>8)||a.role==='inventor';else if(D==='amigos')ok=a.amig&&a.amig.length>=3;else if(D==='oficio')ok=a.sks&&Object.values(a.sks).some(v=>v>=14);else if(D==='vejez')ok=a.age>=Z.lifespan-8;
 if(ok){a.dreamOk=1;a.mood+=.8;bio(a,'cumplió su sueño: '+DREAMS.find(d=>d.k===D).t);emo(a,'heart',3);if(!a.in&&!a.bub)a.bub={t:'¡Cumplí mi sueño!',l:3}}}
// cercanía a la cámara (0..1) para el volumen de los sonidos
function near01(a){return typeof camNear==='function'?camNear(a.x,a.y):.5}
