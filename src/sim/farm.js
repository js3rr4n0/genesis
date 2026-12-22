// El campo: cultivos según la región y la época, ganado que se cría, pesca con muelle y barcas.
// k: forma de la planta · c0/c1: color tierno y maduro · fr: color del fruto · e: época en que se empieza a sembrar · y: rinde · g: lo que se vende
const CROPS={
 trigo:{n:'trigo',k:'cereal',c1:'#dcae45',e:0,y:1.1,b:['pradera','bosque','colinas','costa']},cebada:{n:'cebada',k:'cereal',c1:'#cdbb62',e:0,y:1,b:['bosque','pradera','colinas','tundra']},
 centeno:{n:'centeno',k:'cereal',c1:'#b99a58',e:0,y:.9,b:['tundra','bosque']},sorgo:{n:'sorgo',k:'cereal',c1:'#b5532e',e:0,y:.95,b:['desierto','pradera']},
 arroz:{n:'arroz',k:'arroz',c1:'#d9c25a',e:0,y:1.3,b:['costa','selva','pradera']},quinua:{n:'quinua',k:'cereal',c1:'#c0476a',e:0,y:1,b:['colinas','desierto']},
 maiz:{n:'maíz',k:'maiz',c1:'#b8a348',fr:'#f3c22e',e:1,y:1.25,b:['pradera','selva','costa','colinas']},yuca:{n:'yuca',k:'maiz',c1:'#5f8a35',fr:'#9a6a44',e:0,y:1.1,b:['selva','costa']},
 papa:{n:'papa',k:'mata',c1:'#6c8f3c',fr:'#e9e2f5',e:1,y:1.2,b:['colinas','bosque','tundra','pradera']},repollo:{n:'repollo',k:'mata',c1:'#8fb86a',fr:'#c9e0a0',e:2,y:1,b:['bosque','tundra','pradera']},
 tomate:{n:'tomate',k:'mata',c1:'#5f8a35',fr:'#e0412c',e:4,y:1,b:['costa','pradera','colinas']},arandano:{n:'arándanos',k:'mata',c1:'#4f7a3a',fr:'#4a55a8',e:1,y:.8,b:['tundra','bosque'],g:'arándanos'},
 algodon:{n:'algodón',k:'mata',c1:'#7a8a48',fr:'#ffffff',e:2,y:.4,b:['pradera','desierto'],g:'algodón'},lino:{n:'lino',k:'mata',c1:'#7f9a4a',fr:'#7f9fe8',e:2,y:.4,b:['bosque','tundra'],g:'lino'},
 girasol:{n:'girasol',k:'girasol',c1:'#6d8c3a',fr:'#f6c02a',e:3,y:.9,b:['pradera'],g:'aceite de girasol'},manzana:{n:'manzanos',k:'arbol',c1:'#5d8a3a',fr:'#d8322c',e:2,y:1,b:['bosque','pradera'],g:'manzanas'},
 oliva:{n:'olivos',k:'arbol',c1:'#8a9a6a',fr:'#4a4a2e',e:2,y:.8,b:['colinas','costa'],g:'aceite de oliva'},vid:{n:'viñas',k:'vid',c1:'#6d8a3a',fr:'#6a2a78',e:2,y:.6,b:['colinas','costa'],g:'vino'},
 te:{n:'té',k:'mata',c1:'#3f7a3a',fr:'#5aa04a',e:3,y:.3,b:['colinas','selva'],g:'té'},cafe:{n:'café',k:'arbol',c1:'#35692f',fr:'#c8322a',e:4,y:.3,b:['selva','colinas'],g:'café'},
 cacao:{n:'cacao',k:'arbol',c1:'#4a7a35',fr:'#a8562a',e:2,y:.5,b:['selva'],g:'cacao'},cana:{n:'caña de azúcar',k:'maiz',c1:'#a8b04a',fr:'#c8b45a',e:3,y:.7,b:['selva','costa'],g:'azúcar'},
 platano:{n:'plátanos',k:'palma',c1:'#5f9a3a',fr:'#f0c832',e:1,y:1.2,b:['selva','costa'],g:'plátanos'},datil:{n:'palmeras datileras',k:'palma',c1:'#7a8f45',fr:'#a8602a',e:1,y:1.1,b:['desierto'],g:'dátiles'},
 coco:{n:'cocoteros',k:'palma',c1:'#6a9a45',fr:'#7a5230',e:1,y:.9,b:['costa'],g:'cocos'},sesamo:{n:'sésamo',k:'cereal',c1:'#e0d6b0',e:2,y:.6,b:['desierto'],g:'especias'}};
const REGC={pradera:['trigo','maiz','papa','algodon','girasol'],bosque:['cebada','papa','manzana','repollo','lino'],selva:['yuca','platano','cacao','cana','cafe'],desierto:['sorgo','datil','sesamo','algodon'],tundra:['centeno','papa','arandano','repollo'],costa:['arroz','coco','vid','tomate','cana'],colinas:['quinua','vid','papa','oliva','te']};
// qué saben sembrar hoy: lo de su región y lo que trajeron los tratados
function cropsOf(c,bio,e){const L=(REGC[bio]||REGC.pradera).filter(k=>CROPS[k].e<=e);for(const k of c&&c.xc||[])if(!L.includes(k)&&CROPS[k]&&CROPS[k].b.includes(bio))L.push(k);return L.length?L:[(REGC[bio]||REGC.pradera)[0]]}
function cropPick(b,c){const L=cropsOf(c,Z.biome,Z.e),n={};for(const q of Z.bld)if(q.ty==='field'&&q!==b&&q.cr)n[q.cr]=(n[q.cr]||0)+1;
 // primero lo que da de comer; después se diversifica
 const s=k=>(n[k]||0)*2-(CROPS[k].y>.85?1.4:0)+(Z.stock.food<Z.ppl.length?(1-CROPS[k].y)*3:0)+rnd()*.5+(b.cr===k?1:0);return L.slice().sort((p,q)=>s(p)-s(q))[0]}
const cropOf=b=>CROPS[b.cr]||CROPS.trigo;
function cropGrow(b,sd,c){if(!b.cr||!CROPS[b.cr])b.cr=cropPick(b,c);const s=Z.warm?1:[1.15,1.25,.9,.22][Z.season]||1,seco=Z.biome==='desierto'&&Z.e<2?.65:1;b.g=Math.min(1,b.g+sd*.0042*s*seco*(1+(Z.wet||0)*.7)*(has(c,22)?1.6:has(c,23)?1.35:has(c,13)?1.15:1));if(b.wk>0)b.wk-=sd}
const farmTxt=b=>{if(!CROPS[b.cr])b.cr=cropPick(b,Z.w.M.get(Z.cid));const C=cropOf(b);return b.g<.16?`sembrando ${C.n}`:b.g>=.92?`cosechando ${C.n}`:b.g<.55?`regando ${C.n}`:`cuidando ${C.n}`};
// una visita al campo: sembrar, regar, cuidar o cosechar en varios viajes. pr: lo último que se cosechó (deja su rastrojo) · nc: cosechas seguidas de lo mismo (los frutales quedan grandes) · cq: qué lleva en brazos
function farmDone(a,b,c){b.wk=6;const C=cropOf(b);if(b.g<.92){b.g=Math.min(.95,b.g+.13+(Z.e>=6?.12:0));return}
 a.carry=C.fr&&C.y<.85?'berry':'food';a.cq=b.cr;a.fy=C.y*(1+Math.min(.5,(a.sks&&a.sks.farm||0)*.02))*(Z.e>=6?2:Z.e>=3?1.25:1);b.hs=(b.hs==null?3:b.hs)-1;if(b.hs<=0){b.g=0;b.hs=3;b.pr=b.cr;b.nc=(b.nc||0)+1;b.hv=(b.hv||0)+1;if(b.hv>=3&&(Z.e>=4||rnd()<.3)){b.hv=0;const n=cropPick(b,c);if(n!==b.cr){b.cr=n;b.hv=b.nc=0;if(!a.bub)a.bub={t:`Este año sembramos ${CROPS[n].n}.`,l:3}}}
   if(rnd()<.25&&!a.bub)a.bub={t:pick([`¡Qué buena cosecha de ${C.n}!`,`Este año el ${Z.season===2?'otoño':'tiempo'} ayudó.`,`Gracias por la lluvia, ${S.god}.`]),l:3}}}

// ---- ganado ----
Object.assign(AN,{horse:{n:'caballo',hp:2,sp:5,run:19,food:1.6},pig:{n:'cerdo',hp:1.2,sp:3,run:8,food:1.6,dom:1},llama:{n:'llama',hp:1.2,sp:3.6,run:11,food:1.1},duck:{n:'pato',hp:.3,sp:4,run:8,food:.4,dom:1},bufalo:{n:'búfalo',hp:3.4,sp:3,run:8,food:2.6}});
const REGA={pradera:['cow','horse','sheep'],bosque:['pig','cow'],selva:['pig','bufalo'],desierto:['camel','goat'],tundra:['reindeer','sheep'],costa:['sheep','duck','goat'],colinas:['llama','goat','sheep']};
const APROD={cow:'leche',goat:'leche',camel:'leche',reindeer:'leche',bufalo:'leche',sheep:'lana',llama:'lana',duck:'huevos',chick:'huevos',pig:'meat',horse:null},PRODN={leche:'ordeñando',lana:'esquilando',huevos:'juntando huevos de',meat:'dando de comer a'};
const anArt=k=>({sheep:'una oveja',cow:'una vaca',goat:'una cabra',llama:'una llama',chick:'una gallina'}[k]||'un '+AN[k].n);
const anPl=k=>({cow:'vacas',sheep:'ovejas',goat:'cabras',llama:'llamas',horse:'caballos',pig:'cerdos',camel:'camellos',reindeer:'renos',duck:'patos',bufalo:'búfalos',chick:'gallinas'}[k]||AN[k].n+'s');
const isDom=q=>AN[q.k].dom||q.fm;
const pens=()=>Z.bld.filter(b=>b.ty==='pen'&&b.prog>=1);
const herd=()=>Z.an.filter(q=>q.fm&&!q.dead);
const penCap=()=>pens().length*8;
function farmKinds(c){const L=(REGA[Z.biome]||REGA.pradera).slice(0,Z.e<2?2:3);for(const k of c.xa||[])if(!L.includes(k)&&AN[k])L.push(k);return L}
function addFarm(k,o={}){const P=pens();if(!P.length)return null;const p=o.pen||P.slice().sort((a,b)=>Z.an.filter(q=>q.pen===a).length-Z.an.filter(q=>q.pen===b).length)[0],q=mkAnimal(k,[p.x-7+rnd()*14,p.y-7.4+rnd()*5.6]);q.fm=1;q.pen=p;q.sx=o.sx||(rnd()<.5?'f':'m');q.g=o.g==null?1:o.g;q.hp=AN[k].hp*(.4+.6*q.g);Z.an.push(q);return q}
// arma el rebaño: de una partida guardada o domesticando a los primeros
function farmSync(c){const P=pens();for(const q of Z.an)if(q.pen&&!P.includes(q.pen)){if(P.length)q.pen=pick(P);else{q.pen=null}}if(!P.length)return;
 if(Z.hd0){const L=Z.hd0;Z.hd0=null;for(const[k,sx,g]of L.slice(0,26))if(AN[k])addFarm(k,{sx,g})}
 const H=herd(),ks=farmKinds(c);for(const q of Z.an)if((q.k==='sheep'||q.k==='cow'||q.k==='pig')&&!q.fm){q.fm=1;q.pen=q.pen||pick(P);q.sx=q.sx||(rnd()<.5?'f':'m');if(q.g==null)q.g=1}
 if(!Z.hdi){Z.hdi=1;if(!H.length)for(const k of ks.slice(0,Z.e<2?1:2)){addFarm(k,{sx:'m'});addFarm(k,{sx:'f'});addFarm(k,{sx:'f'})}}}
// un año en el corral: crecen, tienen cría o se compran nuevos
function farmYear(w,c){const H=herd();if(!pens().length)return;const cap=penCap();for(const q of H)q.g=Math.min(1,(q.g||0)+.34);
 for(const k of new Set(H.map(q=>q.k))){const L=H.filter(q=>q.k===k),m=L.some(q=>q.sx==='m'&&q.g>=.95);if(!m)continue;for(const f of L)if(f.sx==='f'&&f.g>=.95&&herd().length<cap&&rnd()<(k==='pig'||k==='duck'?.6:.34)){const n=k==='pig'||k==='duck'?2:1;for(let i=0;i<n;i++){const b=addFarm(k,{g:.05,pen:f.pen});if(b){b.x=f.x+1;b.y=f.y+1;b.mom=f}}f.cria=6;const g=Z.ppl.find(a=>a.of==='ganadero'&&!a.in);if(g&&!g.bub)g.bub={t:pick([`¡Nació una cría de ${AN[k].n}!`,`¡${n>1?'Dos crías':'Una cría'} de ${AN[k].n}!`,'¡Mirá qué chiquito!']),l:3};Z.births=(Z.births||0)+n}}
 const ks=farmKinds(c),have=new Set(herd().map(q=>q.k)),mi=ks.find(k=>!have.has(k)||herd().filter(q=>q.k===k).length<2);if(mi&&herd().length<cap-1&&rnd()<(Z.e<2?.3:.5)){const L=herd().filter(q=>q.k===mi),nw=!L.length;addFarm(mi,{sx:L.some(q=>q.sx==='m')?'f':'m'});if(nw){addFarm(mi,{sx:'f'});evt(w,c,Z.e<2?`Domesticaron ${anPl(mi)}`:`Empezaron a criar ${anPl(mi)}`)}}}
// cuidar animales: ordeñar, esquilar, juntar huevos o elegir uno para comer
function herdPick(a){const H=herd().filter(q=>q.g>=.95),gal=Z.an.filter(q=>q.k==='chick'&&!q.dead);if(!H.length&&!gal.length)return null;const full=herd().length>=penCap()*.7;a.ph=0;
 if(H.length&&full&&rnd()<.5||H.length&&Z.stock.food<Z.ppl.length*.7&&herd().length>4){const k=H.filter(q=>q.k!=='horse'&&(q.sx==='m'||H.filter(o=>o.k===q.k&&o.sx==='f').length>2)&&H.filter(o=>o.k===q.k).length>2);if(k.length){a.ph=9;return pick(k)}}
 return pick(H.length&&(rnd()<.8||!gal.length)?H:gal)}
const herdTxt=(a,q)=>a.ph===9?`llevando ${anArt(q.k)} al matadero`:q.k==='horse'?'domando un caballo':`${PRODN[APROD[q.k]]||'cuidando a'} ${anArt(q.k)}`;
function herdDone(a,q,c){if(!q||!Z.an.includes(q)||q.dead)return;if(a.ph===9){q.dead=9;q.st='dead';a.carry='meat';a.fy=AN[q.k].food*.9;return}const p=APROD[q.k];if(q.k==='horse'){a.mood+=.05;if(rnd()<.3&&!a.bub)a.bub={t:pick(['¡Quieto, quieto!','Ya casi se deja montar.','¡Qué rápido corre!']),l:2.5};return}if(p==='meat'){return}if(p==='lana')q.esq=60;a.carry=p}

// ---- pesca ----
const FISHN={costa:['sardinas','atunes','pargos'],selva:['bagres','pirañas'],tundra:['salmones','bacalaos'],desierto:['tilapias'],bosque:['truchas','percas'],pradera:['carpas','bagres'],colinas:['truchas']};
// lugar del muelle: la orilla más cercana con agua honda enfrente
function dockFind(){Z.dock=null;if(!Z.shore.length)return;let b=null,bs=1e9;for(const s of Z.shore.slice(0,80)){if(Math.abs(s.y-RY-5)<12)continue;const dx=s.wx-s.x,dy=s.wy-s.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;let ok=true;for(let i=4;i<=17;i+=3)if(!wat(s.x+ux*i,s.y+uy*i)){ok=false;break}if(!ok||!deepAt(s.x+ux*15,s.y+uy*15))continue;if(Z.bld.some(q=>Math.hypot(q.x-s.x,q.y-6-s.y)<15))continue;const v=s.d;if(v<bs){bs=v;b={x:s.x,y:s.y,ux,uy}}}Z.dock=b}
const DOCKL=14;
// una barca con su pescador adentro
function boatGo(a){if(!Z.dock||Z.boats.length<1||(Z.iceAmt||0)>.4)return false;const b=Z.boats.find(b=>!b.p||!byId(b.p));if(!b)return false;b.p=a.id;a.boat=b;b.x=Z.dock.x+Z.dock.ux*17;b.y=Z.dock.y+Z.dock.uy*17;const q=pick(Z.waves);if(q){b.tx=q[0];b.ty=q[1]}return true}
function boatOff(a){const b=a.boat;if(!b)return;b.p=null;a.boat=null;delete a.yo;delete a.hd0;const d=Z.dock;if(d){a.x=d.x-d.ux*2;a.y=d.y-d.uy*2}else{const s=nearest(Z.shore,a);if(s){a.x=s.x;a.y=s.y}}a.wet=0;a.danger=0}
