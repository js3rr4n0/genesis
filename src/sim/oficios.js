// Oficios, clases sociales y tiempo libre: en qué trabaja cada uno, cuánto tiene y qué hace cuando descansa.
// w: cuánta gente hace falta por época (parte de los adultos) · s: práctica que suma · i: ingreso
const PROF={
 campesino:{n:['agricultor','agricultora'],w:[0,.27,.28,.27,.28,.24,.17,.08,.05,.04],s:'farm',i:.85},
 ganadero:{n:['ganadero','ganadera'],w:[0,.1,.1,.09,.09,.08,.06,.04,.03,.02],s:'herd',i:1},
 cazador:{n:['cazador','cazadora'],w:[.32,.13,.06,.04,.03,.02,0,0,0,0],s:'hunt',i:.9},
 recolector:{n:['recolector','recolectora'],w:[.24,.09,.03,0,0,0,0,0,0,0],s:'forage',i:.7},
 pescador:{n:['pescador','pescadora'],w:[.1,.09,.08,.07,.07,.06,.05,.04,.03,.03],s:'fish',i:.95},
 lenador:{n:['leñador','leñadora'],w:[.12,.1,.09,.08,.07,.06,.03,0,0,0],s:'gather',i:.8},
 carpintero:{n:['carpintero','carpintera'],w:[0,.06,.07,.07,.07,.07,.05,.03,.02,.02],s:'carp',i:1.35},
 albanil:{n:['albañil','albañila'],w:[.08,.08,.08,.08,.08,.08,.08,.07,.06,.06],s:'build',i:1.05},
 herrero:{n:['herrero','herrera'],w:[0,0,.05,.05,.06,.05,.03,0,0,0],s:'craft',i:1.55},
 vendedor:{n:['mercader','mercadera'],w:[0,.03,.09,.1,.1,.12,.12,.12,.1,.1],s:'trade',i:1.8},
 medico:{n:['médico','médica'],w:[.04,.04,.04,.04,.04,.05,.06,.07,.07,.07],s:'cura',i:2.2,min:1},
 maestro:{n:['maestro','maestra'],w:[0,0,.03,.04,.04,.05,.06,.06,.06,.06],s:'ense',i:1.25},
 sacerdote:{n:['sacerdote','sacerdotisa'],w:[.04,.04,.05,.05,.06,.05,.03,.02,.02,.02],s:'pray',i:1.5,min:1},
 musico:{n:['músico','música'],w:[.05,.05,.05,.05,.05,.05,.05,.05,.05,.05],s:'mus',i:.95,min:1},
 cocinero:{n:['cocinero','cocinera'],w:[0,.03,.04,.04,.05,.05,.05,.06,.06,.06],s:'coci',i:1.1},
 obrero:{n:['obrero','obrera'],w:[0,0,0,0,0,0,.24,.13,.05,.03],s:'fabr',i:.9},
 cientifico:{n:['sabio','sabia'],w:[0,0,.02,.03,.03,.05,.07,.09,.13,.16],s:'study',i:1.6},
 oficinista:{n:['oficinista','oficinista'],w:[0,0,0,0,0,0,.05,.16,.2,.2],s:'ofic',i:1.7}};
const OFSK={gather:'lenador',build:'albanil',farm:'campesino',hunt:'cazador',fish:'pescador',craft:'herrero',study:'cientifico',herd:'ganadero',trade:'vendedor',forage:'recolector'};
Object.assign(OFICIO,{carp:['carpintero','carpintera'],cura:['médico','médica'],ense:['maestro','maestra'],pray:['rezador','rezadora'],mus:['músico','música'],coci:['cocinero','cocinera'],fabr:['obrero','obrera'],ofic:['oficinista','oficinista'],arma:['guerrero','guerrera']});
Object.assign(JOBS,{carp:'trabajando la madera',vender:'atendiendo su puesto',pregon:'vendiendo por la calle',curar:'atendiendo a un enfermo',consulta:'atendiendo en el hospital',internado:'curándose en el hospital',clase:'en clase',ensenar:'dando clase',culto:'cuidando el templo',misa:'rezando con todos',ofrenda:'llevándote una ofrenda',clamar:'llamándote',musica:'tocando música',escuchar:'escuchando música',cocina:'cocinando',taberna:'comiendo y charlando',oficina:'trabajando en la oficina',entrena:'entrenando',patrulla:'patrullando',mar:'pescando en su barca',repara:'haciendo arreglos',hobby:'disfrutando su tiempo libre',limosna:'pidiendo limosna',compra:'comprando en el mercado',avatar:'mirándote con asombro'});
Object.assign(BN,{taller:'Carpintería',hospital:'Hospital',escuela:'Escuela',cuartel:'Cuartel',taberna:'Taberna'});
Object.assign(BHG,{taller:10,hospital:[8,9,10,10,12,14,17,22,26,28],escuela:[8,8,9,9,12,13,15,14,14,14],cuartel:[9,9,11,13,17,17,14,15,20,22],taberna:[7,7,9,10,12,13,13,12,12,13]});
const TEMN=['Círculo sagrado','Círculo sagrado','Zigurat','Templo','Catedral','Catedral','Basílica','Basílica','Santuario de luz','Santuario de luz'];
function bName(b){const e=b.e;return{temple:TEMN[e],hospital:e<2?'Choza de curación':e<5?'Casa de curación':'Hospital',cuartel:e<2?'Campo de guerreros':e<6?'Cuartel':e<8?'Comisaría':'Central de seguridad',taberna:e<6?'Taberna':e<8?'Café y restaurante':'Comedor',escuela:e<6?'Escuela':e<8?'Colegio':'Aula abierta',taller:e<8?'Carpintería':'Taller de diseño'}[b.ty]||(b.ty==='home'?(e>=2?['Casa humilde','Casa','Casa rica'][b.cls==null?1:b.cls]:'Casa'):BN[b.ty])}
const jobTxt=a=>a.ac&&a.at&&a.at.l?a.at.l:a.jl&&a.jl[0]===a.job?a.jl[1]:JOBS[a.job];
const lab=(a,j,t)=>{a.job=j;a.jl=t?[j,t]:null};
// nombre del oficio según la época
function profN(a){const e=Z.e,c=curZC(),f=a.sex==='f'?1:0;let n=(PROF[a.of]||{n:['','']}).n;
 if(a.of==='medico')n=e<2?['curandero','curandera']:has(c,17)?n:['sanador','sanadora'];else if(a.of==='sacerdote')n=e<2?['chamán','chamana']:e>=8?['guía espiritual','guía espiritual']:n;else if(a.of==='cientifico'&&e>=5)n=['científico','científica'];else if(a.of==='vendedor'&&e>=6)n=['comerciante','comerciante'];else if(a.of==='oficinista'&&e>=8)n=['programador','programadora'];else if(a.of==='carpintero'&&e>=8)n=['diseñador','diseñadora'];else if(a.of==='obrero'&&e>=7)n=['técnico','técnica'];else if(a.of==='cocinero'&&e<2)n=['cocinero de la tribu','cocinera de la tribu'];return n[f]}
oficio=function(a){if(a.age<14)return'';if(!a.of)return'';const v=a.sks&&a.sks[PROF[a.of]&&PROF[a.of].s]||0;return(a.age<18&&v<8?gx(a,'aprendiz de ','aprendiza de '):'')+profN(a)+(v>22?gx(a,' maestro',' maestra').replace(/ maestr[oa]$/,m=>a.of==='maestro'?' de renombre':m):'')};
// ---- guerreros y policías ----
const ARMN=[['guerrero','guerrera'],['guerrero','guerrera'],['lancero','lancera'],['espadachín','espadachina'],['espadachín','espadachina'],['espadachín','espadachina'],['policía','policía'],['policía','policía'],['agente','agente'],['guardián','guardiana']];
// qué arma lleva: lanza, espada, arco o fusil según la época
function armOf(a){const e=Z.e,r=a.id%5;if(e<1)return r===4?'arco':'lanza0';if(e<2)return r>=3?'arco':'lanza0';if(e<6)return r===4?(has(curZC(),19)?'rifle':'arco'):r===3||e===2&&r%2?'lanza1':'espada';return atWarAny(Z.w,curZC())&&r%2?(e>=7?'fusil':'rifle'):e>=8?null:'porra'}
function guardN(a){const e=Z.e,m=armOf(a),f=a.sex==='f'?1:0;return(e>=6?(m==='rifle'||m==='fusil'?['soldado','soldada']:ARMN[e]):m==='arco'?['arquero','arquera']:m==='rifle'?['mosquetero','mosquetera']:m==='lanza1'?['lancero','lancera']:e>=2?['espadachín','espadachina']:ARMN[e])[f]}
const roleName0=roleName;roleName=function(a){const t=title(a);if(!t&&!a.jail&&a.role==='guardia')return guardN(a);return roleName0(a)};

// ---- reparto de oficios ----
function profWant(c,k){const e=Z.e,P=PROF[k];let v=P.w[e];if(!v)return 0;const h=t=>Z.bld.some(b=>b.ty===t&&b.prog>=1);
 if(k==='campesino'&&!h('field')||k==='ganadero'&&!h('pen')||k==='herrero'&&!h('forge')||k==='obrero'&&!h('factory')||k==='maestro'&&!has(c,8)||k==='cientifico'&&!h('library')||k==='carpintero'&&!has(c,1)||k==='sacerdote'&&!c.rel)return 0;
 if(k==='pescador')v*=!Z.shore.length?0:Z.biome==='costa'?2.2:1;if(k==='cazador')v*=['desierto','costa'].includes(Z.biome)?.6:Z.biome==='tundra'?1.4:1;if(k==='lenador'&&Z.biome==='desierto')v*=.6;if(k==='sacerdote')v*=.6+c.faith;if(k==='vendedor')v*=1+Math.min(.5,(c.trn||0)*.12);return v}
function profFit(a,k){const P=PROF[k],t=a.tr,s=a.sks||{};let v=(s[P.s]||0)*.12+rnd()*.5;const pa=a.par.map(byId).filter(Boolean);if(pa.some(p=>p.of===k))v+=Z.e<6?1.1:.45;
 v+={medico:t.k*.8+t.iq*.9,maestro:t.k*.6+t.iq*.8,cientifico:t.iq*1.5,sacerdote:(a.cr||0)*1.4+t.k*.4,musico:(1-t.tmp)*.5+t.iq*.3,vendedor:t.amb*.9,herrero:t.brave*.4,cazador:t.brave*.9,cocinero:t.k*.4,oficinista:t.iq*.7,obrero:.1,campesino:.3}[k]||.15;if((k==='medico'||k==='cientifico'||k==='oficinista'||k==='maestro')&&Z.e>=2)v+=((a.cls==null?1:a.cls)-1)*.5;return v}
const adultsOf=()=>Z.ppl.filter(a=>a.age>=14&&a.age<Z.lifespan-8&&!a.jail&&!a.role&&Z.gov.l!==a.id&&Z.gov.m!==a.id);
function profGive(a,c,quiet){const A=adultsOf(),n=Math.max(6,A.length),cnt={};for(const b of A)if(b.of)cnt[b.of]=(cnt[b.of]||0)+1;let best=null,bs=-9;for(const k in PROF){const w=profWant(c,k);if(!w)continue;const want=Math.max(PROF[k].min||0,w*n),d=(want-(cnt[k]||0))/Math.max(1,want),s=d*2.4+profFit(a,k)*(d>0?1:.3)+(PROF[k].min&&!cnt[k]?1.6:0);if(s>bs){bs=s;best=k}}
 if(best&&best!==a.of){const o=a.of;if(o&&!quiet)bio(a,`dejó de ser ${profN(a)} y se hizo ${profN({...a,of:best})}`);a.of=best;if(!o&&!quiet&&a.age<20)bio(a,`empezó como aprendi${gx(a,'z','za')} de ${profN(a)}`);if(quiet){a.sks=a.sks||{};a.sks[PROF[best].s]=Math.min(26,Math.max(0,a.age-15)*.55*(.6+rnd()*.7))}}}
function profYear(w,c){for(const a of Z.ppl){if(a.age<14||a.role||a.jail)continue;if(!a.of||!PROF[a.of]||!profWant(c,a.of)&&rnd()<.5)profGive(a,c)}
 // si falta algo esencial, alguien cambia de trabajo
 const A=adultsOf(),n=A.length;if(n>=6)for(const k in PROF){const wt=Math.max(PROF[k].min||0,profWant(c,k)?Math.floor(profWant(c,k)*n):0);if(wt&&profWant(c,k)&&A.filter(a=>a.of===k).length<wt*.6){const over=A.filter(a=>a.of&&a.of!==k&&A.filter(b=>b.of===a.of).length>Math.max(PROF[a.of].min||1,profWant(c,a.of)*n*1.25)).sort((p,q)=>profFit(q,k)-profFit(p,k))[0];if(over){const o=profN(over);over.of=k;bio(over,`dejó de ser ${o} y se hizo ${profN(over)}`);break}}}}

// ---- dinero y clases ----
const CLN=['clase baja','clase media','clase alta'];
function clsWord(a){const e=Z.e,g=gvOf(curZC()).t,k=a.cls==null?1:a.cls;if(e<2)return'';return k===2?(['feudal','absoluta','monarquia','imperio'].includes(g)&&e<6?'noble':gx(a,'rico','rica')):k===0?(g==='feudal'&&a.of==='campesino'?gx(a,'siervo','sierva'):'pobre'):'clase media'}
// cuánto cobra el gobierno y cuánto devuelve: [impuesto, parte que vuelve a la gente, ventaja de los ricos]
const TAXG={tribu:[.5,1,0],cacicazgo:[.2,.6,.02],consejo:[.2,.8,.01],monarquia:[.2,.2,.05],teocracia:[.2,.3,.04],republica:[.14,.35,.05],imperio:[.24,.2,.06],feudal:[.3,.08,.07],absoluta:[.3,.08,.08],parlamento:[.2,.45,.05],democracia:[.28,.75,.04],dictadura:[.34,.1,.08],planeta:[.32,.95,.03]};
function wealthOf(a){return a.w==null?(a.w=1+rnd()*2):a.w}
function incomeOf(a,c){if(a.age<14||a.jail)return 0;if(Z.gov.l===a.id)return Z.gov.tyr?6:3.4;if(Z.gov.m===a.id)return 2.7;let v=a.role==='guardia'?1.25:a.role==='inventor'?1.9:a.role==='artista'?.85:a.role==='loco'?.2:a.of&&PROF[a.of]?PROF[a.of].i:.6;if(a.of==='vendedor')v*=1+Math.min(.6,(c.trn||0)*.12);const s=a.of&&a.sks&&a.sks[PROF[a.of].s]||0;return v*(1+s*.022)*(.65+a.tr.iq*.5+a.tr.amb*.25)*(.85+rnd()*.3)*(a.sick?.4:1)*(a.age>Z.lifespan-12?.5:1)}
function econYear(w,c){const P=Z.ppl,G=TAXG[gvOf(c).t]||TAXG.monarquia,money=Z.e>=2;let pot=0;
 for(const a of P){wealthOf(a);const old=a.w,inc=incomeOf(a,c),kids=a.age>=18?P.filter(k=>k.age<14&&k.par.includes(a.id)).length:0,cap=a.w*G[2],tax=(inc+cap)*G[0]*(a.w>6?1.25:1);pot+=tax;a.w=Math.max(0,a.w+inc+cap-tax-(a.age<14?0:.58+kids*.1)-a.w*.045);if(rnd()<.007&&a.w>5&&a.age>20){a.w*=.35;bio(a,pick(['perdió casi todo en un mal negocio','perdió su fortuna en el juego','le robaron sus ahorros']))}else if(rnd()<.008&&a.age>18&&a.of){a.w+=9;bio(a,pick(['hizo una fortuna con su trabajo','encontró un tesoro enterrado','heredó de un pariente lejano']))}void old}
 // lo que vuelve a la gente, más a los que menos tienen
 const back=pot*G[1],nd=P.filter(a=>a.age>=14).sort((a,b)=>a.w-b.w),h=nd.slice(0,Math.ceil(nd.length*.6));for(const a of h)a.w+=back/Math.max(1,h.length);const L=byId(Z.gov.l);if(L)L.w+=Math.min(6,(pot-back)*.12);
 // si no hay moneda se comparte casi todo
 if(!money){const m=P.reduce((s,a)=>s+a.w,0)/Math.max(1,P.length);for(const a of P){a.w+=(m-a.w)*.55;a.cls=1}}
 else{const F=famWealth(),V=[...F.values()].map(q=>q.w).sort((a,b)=>a-b),md=Math.max(1.2,V[V.length>>1]||1);Z.med=md;
  for(const q of F.values()){const k=q.w>md*1.55?2:q.w<md*.62?0:1;for(const a of q.p){const o=a.cls;a.cls=o==null?k:o===k?k:o<k?(q.w>md*(k===2?1.68:.72)?o+1:o):(q.w<md*(k===0?.55:1.35)?o-1:o);if(o!=null&&o!==a.cls&&a.age>=20){const up=a.cls>o;bio(a,up?(a.cls===2?`se hizo ${clsWord(a)}`:'salió de la pobreza'):(a.cls===0?'cayó en la pobreza':'perdió su fortuna'));a.mood+=up?.35:-.35;a.ce=-1}}}
  const n=nd.length||1,po=nd.filter(a=>a.cls===0).length/n,ri=nd.filter(a=>a.cls===2).length/n;Z.des=po*.9+ri*.5;if(po>.34&&ri>.03&&CFG.drama){Z.gov.un=clamp((Z.gov.un||0)+.035,0,1);if(!Z.gov.why||rnd()<.2)Z.gov.why='la desigualdad'}}
 homeYear(c)}
// el dinero se comparte entre los que viven juntos
function famWealth(){const F=new Map(),nh=Math.max(1,homes().length);for(const a of Z.ppl){const k=a.home%nh;let q=F.get(k);if(!q)F.set(k,q={w:0,n:0,p:[]});q.p.push(a);if(a.age>=14){q.w+=a.w;q.n++}}for(const q of F.values())q.w/=Math.max(1,q.n);return F}
// mudanzas: los hijos que forman pareja se van a una casa vacía y los ricos buscan el centro
function homeYear(c){const H_=homes(),nh=H_.length;if(!nh)return;for(const a of Z.ppl)if(a.home>=nh)a.home%=nh;const cnt=new Array(nh).fill(0),mw=new Array(nh).fill(1);for(const a of Z.ppl)cnt[a.home]++;
 const free=H_.map((b,i)=>i).filter(i=>!cnt[i]&&H_[i].prog>=1);if(free.length){const L=Z.ppl.filter(a=>a.age>=18&&a.age<45&&partnerOf(a)&&cnt[a.home]>=5&&Z.ppl.some(p=>p.home===a.home&&p!==a&&p.id!==a.partner&&p.age>=18));const a=L[0]&&pick(L);if(a){const pt=partnerOf(a),i=free[0];for(const q of Z.ppl)if(q===a||q===pt||q.age<18&&(q.par.includes(a.id)||q.par.includes(pt.id)))q.home=i;bio(a,'se mudó con su familia a una casa propia')}}
 if(Z.e>=2){const cl=i=>{let m=null;for(const a of Z.ppl)if(a.home===i&&a.age>=14)m=m==null?a.cls:Math.max(m,a.cls);return m==null?1:m};for(let i=0;i<nh;i++)mw[i]=cl(i);let r=-1,p=-1;for(let i=nh-1;i>=0;i--)if(mw[i]===2){r=i;break}for(let i=0;i<nh;i++)if(mw[i]===0){p=i;break}if(r>=0&&p>=0&&p<r){for(const a of Z.ppl)a.home=a.home===r?p:a.home===p?r:a.home;const t=mw[r];mw[r]=mw[p];mw[p]=t}
  for(let i=0;i<nh;i++)if(H_[i].cls!==mw[i]){H_[i].cls=mw[i];if(typeof bDirty!=='undefined')bDirty=1}}else for(const b of H_)b.cls=1}
function inherit(a){if(!(a.w>0))return;const L=relatives(a).filter(k=>k.partner===a.id||k.par.includes(a.id));if(!L.length)return;const v=a.w*.9/L.length;for(const k of L){k.w=(k.w||0)+v;if(v>8&&k.age>=16)bio(k,`heredó la fortuna de ${a.name}`)}a.w=0}

// ---- pasatiempos ----
// p: pose · l: lugar · g: se hace en grupo · t: lo que tiene en la mano
const HOB={
 tallar:{n:'tallar figuras',d:'tallando una figura',e:[0,6],p:'sentado',l:'casa',t:'martillo0'},cuentos:{n:'contar historias',d:'contando una historia',e:[0,9],p:'habla',l:'plaza',g:1},conchas:{n:'juntar conchas',d:'juntando conchas',e:[0,4],p:'agacha',l:'orilla',b:'costa'},
 bailar:{n:'bailar',d:'bailando',e:[0,9],p:'baila',l:'plaza',g:1},pintar:{n:'pintar',d:'pintando un cuadro',e:[0,9],p:'pinta',l:'paseo',t:'pincel',o:'caballete'},lucha:{n:'luchar por deporte',d:'luchando por deporte',e:[0,3],p:'lucha',l:'plaza',g:2},
 blanco:{n:'tirar al blanco',d:'tirando al blanco',e:[1,6],p:'tira',l:'paseo',t:'arco',o:'blanco'},tejer:{n:'tejer',d:'tejiendo',e:[1,7],p:'teje',l:'casa'},cocina:{n:'cocinar para los vecinos',d:'cocinando para los vecinos',e:[1,9],p:'cocina',l:'casa',o:'olla'},
 jardin:{n:'cuidar su jardín',d:'cuidando su jardín',e:[2,9],p:'agacha',l:'casa',o:'flow'},dados:{n:'jugar a los dados',d:'jugando a los dados',e:[1,4],p:'mesa',l:'plaza',g:2,o:'mesa'},ajedrez:{n:'jugar al ajedrez',d:'jugando al ajedrez',e:[4,9],p:'mesa',l:'plaza',g:2,o:'mesa'},
 pelota:{n:'jugar a la pelota',d:'jugando a la pelota',e:[2,5],p:'pelota',l:'cancha',g:1},futbol:{n:'jugar al fútbol',d:'jugando al fútbol',e:[6,9],p:'pelota',l:'cancha',g:1},cometa:{n:'remontar barriletes',d:'remontando un barrilete',e:[3,8],p:'cometa',l:'paseo',o:'cometa'},
 leer:{n:'leer',d:'leyendo',e:[4,9],p:'lee',l:'paseo',t:'libro'},esgrima:{n:'practicar esgrima',d:'practicando esgrima',e:[3,5],p:'lucha',l:'plaza',g:2,t:'espada'},tocar:{n:'tocar un instrumento',d:'practicando música',e:[0,9],p:'toca',l:'casa'},pescar:{n:'pescar por gusto',d:'pescando por gusto',e:[4,9],p:'pesca',l:'orilla',t:'cana'},
 correr:{n:'salir a correr',d:'corriendo',e:[6,9],p:'corre',l:'corre'},bici:{n:'andar en bicicleta',d:'andando en bicicleta',e:[6,9],p:'bici',l:'corre'},foto:{n:'sacar fotos',d:'sacando fotos',e:[6,9],p:'foto',l:'paseo',t:'camara'},yoga:{n:'hacer yoga',d:'haciendo yoga',e:[7,9],p:'yoga',l:'paseo'},
 juegos:{n:'jugar videojuegos',d:'jugando videojuegos',e:[7,9],l:'adentro'},tele:{n:'mirar televisión',d:'mirando la tele',e:[7,8],l:'adentro'},dron:{n:'volar drones',d:'volando un dron',e:[8,9],p:'cometa',l:'paseo',o:'dron'},estrellas:{n:'mirar las estrellas',d:'mirando el cielo',e:[0,9],p:'cielo',l:'paseo'}};
const hobOk=(k,e)=>{const H1=HOB[k];return H1&&e>=H1.e[0]&&e<=H1.e[1]&&(!H1.b||H1.b===Z.biome)&&(k!=='pescar'&&k!=='conchas'||Z.shore.length>0)};
function hobPick(a){const e=Z.e,L=Object.keys(HOB).filter(k=>hobOk(k,e)&&!(a.hob||[]).includes(k)),t=a.tr,F={leer:t.iq*2,ajedrez:t.iq*2,estrellas:t.iq*1.5,pintar:t.iq+.5,futbol:1.8+t.brave,pelota:1.6+t.brave,lucha:t.brave*2,esgrima:t.brave*2,blanco:t.brave*1.4,cocina:t.k+1,jardin:t.k+1+(a.age>40?1:0),tejer:a.age>35?1.6:.7,correr:t.amb*1.5,bailar:1.4,cuentos:a.age>45?2:.8,bici:1.6,tele:1.2,juegos:a.age<35?1.8:.4};
 let s=0;const W2=L.map(k=>{const v=Math.max(.15,F[k]==null?1:F[k]);s+=v;return v});let r=rnd()*s;for(let i=0;i<L.length;i++){r-=W2[i];if(r<=0)return L[i]}return L[0]}
function hobFix(a){a.hob=(a.hob||[]).filter(k=>hobOk(k,Z.e));while(a.hob.length<2){const k=hobPick(a);if(!k)break;a.hob.push(k)}}
// completa a quien viene de una partida vieja o recién aparece
function lifeInit(c){for(const a of Z.ppl){if(a.cr==null)a.cr=clamp(c.faith+(((a.id*37)%100)/100-.5)*.62,0,1);wealthOf(a)}for(const a of Z.ppl.filter(a=>a.age>=14&&!a.of&&!a.role))profGive(a,c,1);for(const a of Z.ppl)if(a.age>=6&&!a.hob)hobFix(a);if(Z.ppl.length&&Z.ppl[0].cls==null)for(let i=0;i<9;i++){const b=Z.ppl.map(a=>a.bio.length);econYear(Z.w,c);Z.ppl.forEach((a,k)=>{if(a.bio.length>b[k])a.bio.splice(0,a.bio.length-b[k]);a.mood=clamp(a.mood,-.3,.3)})}homeYear(c)}

// ---- lo que hacen cada día ----
const bOf=ty=>Z.bld.filter(b=>b.ty===ty&&b.prog>=1&&!(b.burn>0)),restDay=()=>Math.floor(Z.t/100)%6===5&&Z.e>=1;
const STALL=[[-8,-1],[0,1.5],[8,-1]]; // puestos del mercado
// frente a la puerta de un edificio, con lugar para varios
const front=(b,i,n=6,dy=6)=>[b.x+((i%n)-(n-1)/2)*3.4,b.y+dy+((i/n|0)*3.2)];
function vidaJob(a,c){const e=Z.e,ph=Z.ph,rest=restDay(),low=e<6&&Z.stock.food<Z.ppl.length*.55;
 if(a.sick&&a.age>=4&&rnd()<.8){const h=bOf('hospital')[0];if(h){lab(a,'internado');a.gi=1;go(a,h.x,h.y+1,7);return true}}
 if(faithJob(a,c))return true;
 if(a.age<14)return kidJob(a,c);
 const libre=rest?ph>.02&&ph<.6:ph>.33&&ph<.62;if(libre&&!low&&rnd()<(rest?.86:.78))if(ocio(a,c))return true;
 if(a.role==='guardia')return guardJob(a,c);if(a.role&&a.role!=='santo')return false;
 if(low&&rnd()<.55)return false;return ofJob(a,c)}
function kidJob(a,c){const m=Z.ppl.find(x=>x.job==='ensenar'&&x.st==='work'&&x.obj),b=m&&m.obj||bOf('escuela')[0];if(a.age>=6&&b&&!restDay()&&Z.ph>.03&&Z.ph<.27&&Z.wx!=='storm'&&rnd()<.9){const n=Z.ppl.filter(x=>x.job==='clase').length,p=front(b,n,5,7.5);lab(a,'clase');a.obj=null;a.look=[b.x,b.y+2];go(a,p[0],p[1],9);return true}
 if(a.age>=6&&Z.ph>.3&&hobOk(Z.e>=6?'futbol':'pelota',Z.e)&&rnd()<.5){hobGo(a,Z.e>=6?'futbol':'pelota');return true}return false}
function guardJob(a,c){const b=bOf('cuartel')[0],war=atWarAny(Z.w,c),r=rnd();if(r<(war?.75:.42)){const x=b?b.x:PX-46,y=b?b.y+9:PY+8,o=Z.ppl.find(q=>q!==a&&q.role==='guardia'&&q.job==='entrena'&&!q.par2&&q.st==='work'&&!q.in);lab(a,'entrena',armOf(a)==='arco'?'practicando con el arco':armOf(a)==='espada'?'practicando con la espada':Z.e>=6?'haciendo ejercicios':'entrenando');a.par2=0;if(o&&armOf(a)!=='arco'&&armOf(a)!=='rifle'){a.par2=o.id;o.par2=a.id;a.look=[o.x,o.y];o.look=[o.x+4.4,o.y];o.t=Math.max(o.t,7);go(a,o.x+4.4,o.y,7)}else{a.look=[x,y-6];go(a,x-6+(a.id%4)*4,y+(a.id%2)*3,7)}return true}
 if(r<.86){lab(a,'patrulla');const q=Z.e>=2&&rnd()<.5?[clamp(PX+(rnd()-.5)*260,Z.rx0+20,Z.rx1-20),RY-1]:landPt();const k=Math.min(1,95/Math.max(1,Math.hypot(q[0]-PX,q[1]-PY)));go(a,PX+(q[0]-PX)*k,PY+(q[1]-PY)*k,1.5);return true}return false}
function ofJob(a,c){const e=Z.e,o=a.of;if(!o)return false;const sites=Z.bld.filter(b=>b.prog<1&&!(b.burn>0)),tz=Z.trees.filter(t=>t.hp>0&&t.hp<99&&!t.burn);
 if(o==='campesino'){const F=bOf('field');if(!F.length)return false;const b=F.slice().sort((p,q)=>(q.g>=.92?1:0)-(p.g>=.92?1:0)+(rnd()-.5)*.8)[0];a.obj=b;lab(a,'farm',farmTxt(b));if(e>=6)a.gi=1;go(a,b.x+rnd()*16-8,b.y-4,e>=6?6:4);return true}
 if(o==='ganadero'){const q=herdPick(a);if(!q)return false;a.obj=q;lab(a,'herd',herdTxt(a,q));go(a,q.x-4,q.y,3.4);return true}
 if(o==='cazador'){const L=Z.an.filter(q=>!q.dead&&!isDom(q)&&!AN[q.k].swim&&(!AN[q.k].pred||a.tr.brave>.4));if(!L.length)return false;const d=nearest(L,a);a.obj=d;lab(a,'hunt',`cazando ${anArt(d.k)}`);go(a,d.x,d.y,.5);return true}
 if(o==='recolector'){const by=Z.trees.filter(t=>t.k==='bush'&&t.hp>0);if(!by.length||rnd()<.3)return false;const b=pick(by.sort((p,q)=>Math.hypot(p.x-PX,p.y-PY)-Math.hypot(q.x-PX,q.y-PY)).slice(0,14));a.obj=b;lab(a,'forage');go(a,b.x-3,b.y+1,3);return true}
 if(o==='pescador'){if(!Z.shore.length)return false;const f=pick(FISHN[Z.biome]||['peces']);if(Z.dock&&has(c,12)&&Z.boats.length&&(Z.iceAmt||0)<.4&&Z.wx!=='storm'&&rnd()<.5&&Z.boats.some(b=>!b.p||!byId(b.p))){lab(a,'mar',`pescando ${f} en su barca`);go(a,Z.dock.x-Z.dock.ux*2,Z.dock.y-Z.dock.uy*2,18);return true}
  if(Z.dock&&rnd()<.7){const n=Z.ppl.filter(x=>x!==a&&x.dk).length;lab(a,'fish',`pescando ${f} en el muelle`);a.dkw=1+n%4;go(a,Z.dock.x-Z.dock.ux*1.5,Z.dock.y-Z.dock.uy*1.5,6);return true}const q=pick(Z.shore.slice(0,12));lab(a,'fish',`pescando ${f}`);go(a,q.x,q.y,5);return true}
 if(o==='lenador'){if(!tz.length)return false;const t=nearest(tz,{x:a.x+(rnd()-.5)*30,y:a.y+(rnd()-.5)*30});a.obj=t;lab(a,'gather','cortando leña');go(a,t.x-4,t.y,3);return true}
 if((o==='albanil'||o==='carpintero'&&rnd()<.5)&&sites.length&&(e>=6||Z.stock.wood>=2)){const b=pick(sites);a.obj=b;lab(a,'build',`construyendo: ${bName(b).toLowerCase()}`);go(a,b.x+rnd()*16-8,b.y+3,3);return true}
 if(o==='carpintero'){const b=bOf('taller')[0];if(!b||e<6&&Z.stock.wood<3)return false;lab(a,'carp',pick(['haciendo una mesa','haciendo una puerta','serruchando tablas','haciendo un carro','tallando una silla']));a.obj=null;a.look=[b.x,b.y+1];go(a,b.x-5+(a.id%3)*4.5,b.y+5,6);return true}
 if(o==='albanil'){const L=Z.bld.filter(b=>!FLAT[b.ty]&&b.prog>=1);if(!L.length||rnd()<.35)return false;const b=pick(L);lab(a,'repara',`arreglando ${b.ty==='home'?'una casa':bName(b).toLowerCase()}`);a.look=[b.x,b.y-6];go(a,b.x+rnd()*12-6,b.y+3,4);return true}
 const at=(j,ty,wt,gi,dx=0,dy=3,t)=>{const L=bOf(ty);if(!L.length)return false;const b=pick(L);a.obj=b;lab(a,j,t);if(gi)a.gi=1;go(a,b.x+dx,b.y+dy,wt);return true};
 if(o==='herrero')return at('craft','forge',4,0,-7,3,e>=2?pick(['forjando una espada','forjando herramientas','forjando un arado','herrando un caballo']):0);
 if(o==='obrero')return at('factory','factory',8,1);if(o==='cientifico')return at('study','library',6,1,0,3,e>=5?'haciendo un experimento':'leyendo y anotando');
 if(o==='oficinista'){const L=Z.bld.filter(b=>b.prog>=1&&(b.ty==='library'||b.ty==='home'&&b.e>=6));if(!L.length)return false;const b=L[(a.id*7)%L.length];lab(a,'oficina',e>=8?'programando':'');a.gi=1;go(a,b.x,b.y+2,9);return true}
 if(o==='vendedor'){const m=bOf('market')[0];a.wr=wareOf(a,c);if(m&&e>=1){const k=a.id%3;for(let i=0;i<3;i++){const s=(k+i)%3;if(!Z.ppl.some(x=>x!==a&&x.job==='vender'&&x.pst===s)){a.pst=s;lab(a,'vender',`vendiendo ${a.wr}`);a.look=[m.x+STALL[s][0],m.y+8];go(a,m.x+STALL[s][0]+(rnd()-.5)*2,m.y-6+STALL[s][1]-2.4,12);return true}}}lab(a,'pregon',`vendiendo ${a.wr} por la calle`);const q=[PX+(rnd()-.5)*110,PY+(rnd()-.5)*60];a.cst=1;go(a,q[0],q[1],3);return true}
 if(o==='medico'){const s=Z.ppl.find(x=>x!==a&&!x.in&&!x.jail&&(x.sick||x.hp<.55)&&!Z.ppl.some(y=>y!==a&&y.job==='curar'&&y.obj===x));if(s){a.obj=s;lab(a,'curar',`curando a ${s.name}`);go(a,s.x+3,s.y,3);return true}const h=bOf('hospital')[0];if(!h)return false;if(rnd()<.45){lab(a,'consulta',e<2?'preparando hierbas':'revisando pacientes');a.look=[h.x,h.y];go(a,h.x+rnd()*8-4,h.y+4,5);return true}return at('consulta','hospital',6,1)}
 if(o==='maestro'){if(restDay()||Z.ph>.29)return false;const b=bOf('escuela').concat(bOf('library'))[0];if(!b)return false;a.obj=b;lab(a,'ensenar',`enseñando a ${pick(['leer','contar','escribir'].concat(e>=5?['historia','ciencias','geografía']:[]))}`);a.look=[b.x,b.y+20];go(a,b.x,b.y+4,12);return true}
 if(o==='sacerdote'){const t=bOf('temple')[0];if(rnd()<.3&&Z.ppl.some(x=>x.mourn>0)&&Z.cem){lab(a,'culto','rezando por los muertos');a.look=[Z.cem.x,Z.cem.y-8];go(a,Z.cem.x,Z.cem.y+3,5);return true}lab(a,'culto',t?'cuidando el templo':'cuidando el altar');const p=t&&rnd()<.6?[t.x+rnd()*6-3,t.y+4]:[ALT.x+3,ALT.y+3];a.look=t?[t.x,t.y]:[ALT.x,ALT.y];go(a,p[0],p[1],6);return true}
 if(o==='musico'){musGo(a);return true}
 if(o==='cocinero'){const b=bOf('taberna')[0];lab(a,'cocina',pick(['cocinando un guiso','horneando pan','asando carne','cocinando sopa']));if(b){a.look=[b.x,b.y-4];go(a,b.x+5.4,b.y+4.5,7)}else{a.look=[PX-10,PY+2];go(a,PX-10+5,PY+4,6)}return true}
 return false}
function musGo(a){const b=bOf('taberna')[0],n=Z.ppl.filter(x=>x!==a&&x.job==='musica').length;lab(a,'musica',`tocando ${INSN[insOf(a)]}`);const p=b&&Z.ph>.3&&rnd()<.45?[b.x-7,b.y+7]:[PX+(n%4)*3.2-16,PY+9+(n>>2)*3];a.hdm=1;go(a,p[0],p[1],9)}
// instrumento según la época
const INSN={tambor:'el tambor',flauta:'la flauta',lira:'la lira',laud:'el laúd',violin:'el violín',guitarra:'la guitarra',teclado:'el teclado'};
function insOf(a){const e=Z.e,L=e<2?['tambor','flauta']:e<4?['lira','flauta','tambor']:e<6?['laud','flauta','violin']:e<8?['guitarra','violin','tambor']:['teclado','guitarra','violin'];return L[a.id%L.length]}
// qué vende: lo que hay en la ciudad y lo que llegó por los tratados
function wareOf(a,c){const e=Z.e,L=[];for(const b of Z.bld)if(b.ty==='field'&&b.cr&&CROPS[b.cr])L.push(CROPS[b.cr].g||CROPS[b.cr].n);if(Z.shore.length)L.push('pescado fresco');if(herd().length)L.push('queso','leche');if(has(c,5))L.push('vasijas');if(has(c,4)&&e>=1)L.push('telas');if(e>=2)L.push('pan caliente');if(e>=7)L.push('teléfonos','libros');for(const g of importsOf(Z.w,c))L.push(g,g);return L.length?L[(a.id*13+Math.floor(Z.t/100))%L.length]:'frutas'}

// ---- tiempo libre ----
function ocio(a,c){const e=Z.e,r=rnd(),tb=bOf('taberna')[0],mu=Z.ppl.find(x=>x.job==='musica'&&x.st==='work'),mk=bOf('market')[0];
 if(a.of==='musico'&&r<.6){musGo(a);return true}
 if(mu&&r<.2){const an=.4+rnd()*2.4,d=8+rnd()*7;lab(a,rnd()<.4?'cheer':'escuchar',null);if(a.job==='cheer')a.jl=['cheer','bailando con la música'];a.look=[mu.x,mu.y];go(a,mu.x+Math.cos(an)*d,mu.y+Math.sin(an)*d*.7,7);return true}
 if(tb&&r<.36&&(a.cls!==0||rnd()<.4)&&Z.ppl.filter(x=>x.job==='taberna').length<8){const n=Z.ppl.filter(x=>x.job==='taberna'&&x!==a).length,T_=TBL[n%8];lab(a,'taberna',e>=6?'tomando algo con amigos':'comiendo en la taberna');a.look=[tb.x+T_[2],tb.y+T_[1]];go(a,tb.x+T_[0],tb.y+T_[1],8);return true}
 if(mk&&r<.44&&Z.ppl.some(x=>x.job==='vender')){const v=Z.ppl.find(x=>x.job==='vender');lab(a,'compra',`comprando ${v.wr||'comida'}`);a.obj=v;a.look=[v.x,v.y];go(a,mk.x+STALL[v.pst||0][0]+(rnd()-.5)*4,mk.y-6+STALL[v.pst||0][1]+5,3);return true}
 if(!partnerOf(a)&&a.age>=18&&r<.54)return false; // sale a buscar pareja o a charlar
 if(!a.hob||!a.hob.length||!a.hob.every(k=>hobOk(k,e)))hobFix(a);if(!a.hob.length)return false;hobGo(a,pick(a.hob));return true}
const TBL=[[-6.8,6.6,-4.6],[-2.4,6.6,-4.6],[2.4,6.6,4.6],[6.8,6.6,4.6],[-6.8,10,-4.6],[-2.4,10,-4.6],[2.4,10,4.6],[6.8,10,4.6]]; // lugares en las mesas de la taberna
const CANCHA=()=>Z.can||(Z.can=(()=>{for(const[x,y]of[[PX+44,PY+22],[PX-46,PY+22],[PX+48,PY-34],[PX-50,PY-34],[PX+60,PY+4],[PX,PY+48]])if(land(x,y)&&land(x-14,y)&&land(x+14,y)&&land(x,y+8)&&!Z.bld.some(b=>Math.abs(b.x-x)<24&&y<b.y+12&&y>b.y-22))return{x,y};return{x:PX+22,y:PY+16}})());
function hobGo(a,k){const D=HOB[k];a.hb=k;a.look=null;a.par2=0;lab(a,'hobby',D.d);const h=homeOf(a),hx=h?h.x:PX,hy=h?h.y:PY;
 const mate=D.g===2&&Z.ppl.find(o=>o!==a&&o.job==='hobby'&&o.hb===k&&!o.par2&&o.st==='work');if(mate){a.par2=mate.id;mate.par2=a.id;const s=D.p==='mesa'?5:4.2;mate.look=[mate.x+s,mate.y];a.look=[mate.x,mate.y];mate.t=12;go(a,mate.x+s,mate.y,12);if(!a.amig.includes(mate.id)&&!a.foes.includes(mate.id)&&a.amig.length<6&&rnd()<.4){a.amig.push(mate.id);if(!mate.amig.includes(a.id))mate.amig.push(a.id)}return}
 if(D.l==='casa'){go(a,hx+(a.id%2?6:-6)+rnd()*2,hy+4+rnd()*2,11);return}if(D.l==='adentro'){a.gi=1;go(a,hx,hy+1,12);return}if(D.l==='orilla'&&Z.shore.length){const q=pick(Z.shore.slice(0,30));go(a,q.x,q.y,9);return}
 if(D.l==='cancha'){const C=CANCHA();if(!Z.ball||Math.hypot(Z.ball.x-C.x,Z.ball.y-C.y)>30)Z.ball={x:C.x,y:C.y,vx:0,vy:0,h:0,vh:0};Z.ball.l=20;go(a,C.x+(rnd()-.5)*24,C.y+(rnd()-.5)*13,1);return}
 if(D.l==='corre'){a.wpts=5+rnd()*4|0;const q=landPt();go(a,q[0],q[1],.2);return}
 for(let i=0;i<8;i++){const x=PX+(rnd()-.5)*130,y=PY+(rnd()-.5)*70;if(land(x,y)&&!Z.bld.some(b=>Math.abs(b.x-x)<11&&y<b.y+4&&y>b.y-15)&&(D.l!=='plaza'||Math.hypot(x-PX,(y-PY)*1.3)<34&&Math.hypot(x-PX+10,y-PY-2)>9&&Math.hypot(x-PX+6,y-PY-1)>8.5&&Math.hypot(x-ALT.x,y-ALT.y)>9)){go(a,x,y,D.g===2?16:10);return}}go(a,PX+(rnd()-.5)*40,PY+12+rnd()*8,9)}
// lo que pasa al llegar; devuelve true si ya se ocupó
function vidaArr(a){a.dk=0;if(a.job==='fish'&&a.dkw&&Z.dock)a.dk=a.dkw;a.dkw=0;if(a.job==='mar'){if(!boatGo(a)){a.job='fish';a.t=5}else a.t=16+rnd()*12}}
// lo que pasa al terminar; devuelve true si ya se ocupó
function vidaFin(a,c,w){const j=a.job,o=a.obj;a.par2=0;a.cst=0;const sk=(k,n=1)=>{a.sks=a.sks||{};a.sks[k]=Math.min(30,(a.sks[k]||0)+n)},end=()=>{a.obj=null;a.dk=0;a.st='idle';return true},home=k=>{a.obj=null;a.dk=0;a.carry=k;const h=homeOf(a);a.job='deliver';go(a,h?h.x:PX,h?h.y+2:PY+4,.3);return true};
 if(faithFin(a,c,w))return true;
 if(j==='farm'){if(o){farmDone(a,o,c);sk('farm')}return a.carry?home(a.carry):end()}
 if(j==='herd'){herdDone(a,o,c);sk('herd');return a.carry?home(a.carry):end()}
 if(j==='mar'){boatOff(a);sk('fish',2);a.fy=2.2;return home('fish')}
 if(j==='fish'){sk('fish');a.fy=1+(a.sks.fish||0)*.02;return home('fish')}
 if(j==='carp'){sk('carp');if(Z.e<6)Z.stock.wood=Math.max(0,Z.stock.wood-1);Z.muebles=(Z.muebles||0)+1;return rnd()<.4?home('wood2'):end()}
 if(j==='repara'){sk('build',.5);return end()}
 if(j==='curar'){if(o&&Z.ppl.includes(o)){sk('cura');const ok=rnd()<(has(c,17)?.85:.4)+(a.sks.cura||0)*.01;if(ok){o.sick=0;o.hp=Math.min(1,(o.hp||1)+.5);if(!o.bub)o.bub={t:pick([`Gracias, ${a.name}.`,'Ya me siento mejor.']),l:3};o.mood+=.15}else if(!a.bub)a.bub={t:pick(['Hice lo que pude.','Necesita descansar.']),l:3}}return end()}
 if(j==='consulta'){sk('cura',.6);return end()}
 if(j==='internado'){a.in=0;const d=Z.ppl.some(x=>x.of==='medico');if(rnd()<(has(c,17)?.8:.4)+(d?.12:0)){a.sick=0;a.hp=1;a.bub={t:pick(['¡Me curaron!','Ya estoy bien.']),l:3};bio(a,`se curó en ${Z.e<5?'la casa de curación':'el hospital'}`)}return end()}
 if(j==='ensenar'){sk('ense');return end()}if(j==='clase'){a.tr.iq=Math.min(1,a.tr.iq+.004);sk('study',.5);return end()}
 if(j==='vender'||j==='pregon'){sk('trade');a.w=(a.w||0)+.12;return end()}
 if(j==='compra'){if(o&&o.w!=null&&a.w>.4){a.w-=.1;o.w+=.1;a.mood+=.05}return rnd()<.6?home('bolsa'):end()}
 if(j==='musica'){sk('mus');a.w=(a.w||0)+.05;for(const x of Z.ppl)if(x.job==='escuchar'||x.job==='cheer')x.mood=Math.min(1,x.mood+.05);return end()}
 if(j==='escuchar'||j==='taberna'){a.mood=Math.min(1,a.mood+.08);a.eat=Math.min(1,(a.eat||1)+.3);return end()}
 if(j==='cocina'){sk('coci');if(Z.e<6&&Z.stock.food>2)Z.stock.food+=1;return end()}
 if(j==='oficina'||j==='factory'){if(j==='oficina')sk('ofic');else sk('fabr');a.obj=null;a.st='idle';return true}
 if(j==='entrena'){sk('arma');a.tr.brave=Math.min(1,a.tr.brave+.004);return end()}if(j==='patrulla'){return end()}
 if(j==='limosna'){return end()}
 if(j==='hobby'){const D=HOB[a.hb];if(D&&D.l==='corre'&&--a.wpts>0){const q=landPt();go(a,q[0],q[1],.1);return true}if(D&&D.l==='cancha'&&Z.ball&&Z.ph>.02&&Z.ph<.6&&rnd()<.93){const B=Z.ball;B.l=20;if(Math.hypot(B.x-a.x,B.y-a.y)<4.5){const C=CANCHA(),s=a.id%2?1:-1,an=Math.atan2(C.y+(rnd()-.5)*12-a.y,C.x+s*16-a.x),v=13+rnd()*13;B.vx=Math.cos(an)*v;B.vy=Math.sin(an)*v;B.vh=4+rnd()*7;sfx('soltar',near01(a)*.5);if(rnd()<.12)a.bub={t:pick(['¡Pasala!','¡Gol!','¡Mía, mía!','¡Dale!']),l:1.6}}const lead_=rnd()*.6;go(a,B.x+B.vx*lead_+(rnd()-.5)*(rnd()<.45?2:16),B.y+B.vy*lead_+(rnd()-.5)*(rnd()<.45?2:10),.15);a.job='hobby';return true}a.mood=Math.min(1,a.mood+.12);a.hbx=(a.hbx||0)+1;if(a.hbx===12&&D)bio(a,`se hizo conocid${gx(a,'o','a')} por ${D.n}`);return end()}
 return false}
// lo que van diciendo y haciendo mientras trabajan
const PREG=w=>[`¡Hay ${w} a buen precio!`,`¡Lleve ${w}!`,`¡${w[0].toUpperCase()+w.slice(1)}!`,'¡Dos por uno, vecina!','¡Pase, pase, sin compromiso!'];
function vidaTalk(a,dt){const j=a.job,nb_=!a.bub;
 if(j==='musica'){if(rnd()<dt*1.6)Z.parts.push({x:a.x,y:a.y,h:7,vx:(rnd()-.5)*6,vy:-7,l:1.3,c:'#ffd76a',s:1,g:0,note:1});if(typeof tocar==='function')tocar(a,dt)}
 else if(j==='vender'||j==='pregon'){if(nb_&&rnd()<dt*.16)a.bub={t:pick(PREG(a.wr||'fruta')),l:2.6}}
 else if(j==='ensenar'){if(nb_&&rnd()<dt*.2)a.bub={t:pick(['Repitan conmigo.','¿Quién sabe la respuesta?','Muy bien.','Dos y dos son cuatro.','Abran bien los ojos.','Esto lo descubrieron sus abuelos.']),l:2.8}}
 else if(j==='clase'){if(nb_&&rnd()<dt*.03)a.bub={t:pick(['¡Yo sé, yo sé!','¿Falta mucho?','¿Por qué?','¡Terminé!']),l:2}}
 else if(j==='carp'){if(rnd()<dt*1.4)sfx('sierra',near01(a));if(rnd()<dt*5)Z.parts.push({x:a.x+a.dir*2,y:a.y-1,h:4,vx:(rnd()-.5)*12,vy:-6,l:.6,c:'#e0b878',s:1,g:26})}
 else if(j==='repara'){if(rnd()<dt*1.5)sfx('martillo',near01(a))}
 else if(j==='entrena'){if(armOf(a)==='espada'&&rnd()<dt*1.6){sfx('espada',near01(a));Z.parts.push({x:a.x+a.dir*2.4,y:a.y,h:6,vx:(rnd()-.5)*18,vy:-rnd()*10,l:.25,c:'#fff3c0',s:1,g:20})}if(nb_&&rnd()<dt*.06)a.bub={t:pick(['¡En guardia!','¡Otra vez!','¡Más rápido!','¡Firmes!']),l:2}}
 else if(j==='consulta'||j==='curar'){if(nb_&&rnd()<dt*.1)a.bub={t:pick(Z.e<2?['Esta hierba baja la fiebre.','Espíritus, ayúdenme.']:['Respire hondo.','Va a estar bien.','Abra la boca.','Reposo y mucha agua.']),l:2.6}}
 else if(j==='cocina'){if(typeof smoke==='function'&&!bgSim&&rnd()<dt*1.2)Z.parts.push({x:a.look?a.look[0]*.3+a.x*.7:a.x,y:a.y-1.5,h:5,vx:(rnd()-.5)*3,vy:-6,l:1.4,c:'#e8e4dc',s:1,g:0});if(nb_&&rnd()<dt*.05)a.bub={t:pick(['¡Está quedando rico!','Le falta sal.','¡A comer!']),l:2.4}}
 else if(j==='taberna'){if(nb_&&rnd()<dt*.07)a.bub={t:pick(['¡Salud!','Otra ronda.','¿Te conté lo de ayer?','¡Jajaja!','Qué buena está la comida.']),l:2.4}}
 else if(j==='hobby'){const D=HOB[a.hb];if(!D)return;if(nb_&&rnd()<dt*.045){const L={ajedrez:['Jaque.','Mmm, dejame pensar.','¡Jaque mate!'],dados:['¡Doble seis!','Otra, otra.'],pintar:['Le falta más azul.'],leer:['Qué buen libro…'],cometa:['¡Vuela, vuela!'],estrellas:['¿Habrá alguien ahí arriba?','Qué grande es todo.'],jardin:['Ya brotaron.'],esgrima:['¡Tocado!'],foto:['¡Sonrían!'],cuentos:['Había una vez un gigante…',`Dicen que ${S.god} hizo las montañas en un día.`],pescar:['Hoy pican.'],cocina:['¡Prueben esto!'],tejer:['Una abrigada para el invierno.']}[a.hb];if(L)a.bub={t:pick(L),l:2.6}}if(D.p==='toca'&&typeof tocar==='function')tocar(a,dt*.7)}}
// pelota: rueda, rebota y se frena
function ballStep(sd){const B=Z.ball;if(!B)return;B.l-=sd;if(B.l<0){Z.ball=null;return}B.x+=B.vx*sd;B.y+=B.vy*sd;B.h+=B.vh*sd;B.vh-=26*sd;if(B.h<0){B.h=0;B.vh=Math.abs(B.vh)>4?-B.vh*.5:0}const f=Math.exp(-sd*(B.h>.2?.25:1.3));B.vx*=f;B.vy*=f;const C=CANCHA();if(Math.abs(B.x-C.x)>20){B.vx*=-.6;B.x=clamp(B.x,C.x-20,C.x+20)}if(Math.abs(B.y-C.y)>11){B.vy*=-.6;B.y=clamp(B.y,C.y-11,C.y+11)}}
