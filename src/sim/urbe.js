// Ciudades que crecen casilla por casilla: campos, caseríos, barrios, centros y torres.
// Cada casilla guarda su nivel (w.ub) y la época de sus edificios (w.ue). La población que se muestra
// es la que vive en esas casas: nadie se cuenta sin tener dónde vivir.
const UBN=['tierra libre','campos','caserío','barrio','centro','torres'];
const URBF=[0,.006,.02,.04,.07,.11,.24,.5,.82,1],CAMF=[0,.05,.11,.17,.22,.24,.24,.16,.08,0]; // parte del territorio edificada y cultivada, por época
const URBL=[2,2,3,3,3,4,4,5,5,5];
const URBP=[0,2,18,46,130,260];
// qué tan adentro de su época está un pueblo (0 a 1) y qué época le toca a cada rincón: lo nuevo llega de a poco
const ERN=T.reduce((m,t)=>{m[t[1]]=(m[t[1]]||0)+1;return m},{});
const evoF=c=>{const e=era(c);let n=0;for(const k of c.tech)if(T[k][1]===e)n++;return n/(ERN[e]||1)};
const eraLoc=(c,s)=>{const e=era(c);return e>0&&hsh(s,31)>evoF(c)*1.35+.12?e-1:e};
const hsh=(i,k=0)=>{let h=Math.imul(i+1,374761393)+Math.imul(k+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// casillas especiales: parques, estadios, energía
const cellK=(w,i)=>{const l=w.ub[i],e=w.ue[i],h=hsh(i,21);if(l>=3&&h<.055)return'pk';if(l>=4&&e>=6&&h<.075)return'est';if(l===2&&e>=7&&h<.06)return h<.03?'eol':'sol';return''};
// habitantes de una casilla
const cellN=(w,i)=>{const l=w.ub[i];return l?cellK(w,i)?0:l===1?2:Math.round(URBP[l]*(.72+hsh(i,3)*.56)):0};
const canUrb=(w,j)=>{const t=w.terr[j];return t>=2&&t!==7&&t!==9};
// ¿el centro de esta casilla cae dentro del casco de alguna ciudad?
const cascoOf=(w,j)=>{const x=j%W,y=j/W|0;for(const c of w.civs)if(c.alive)for(const q of c.cities)if(Math.abs(q.i%W-x)<=2&&y-(q.i/W|0)>=-1&&y-(q.i/W|0)<=2)return q;return null};
function urbInit(w){if(w.ub&&w.ub.length===N)return;w.ub=new Uint8Array(N);w.ue=new Uint8Array(N);for(const c of w.civs)if(c.alive&&c.cities.length)for(let k=0;k<90;k++)if(!urbGrow(w,c,null,1))break;w.uv=(w.uv||0)+1;w._hb=null}
// cuánto quiere crecer un pueblo
function urbWant(w,c){const e=era(c),n=c.t.length,f=clamp(c.pop/Math.max(1,c.cap),.35,1);return{u:Math.min(n,Math.max(URBF[e]*f,(c.ux||0)*(e>=1?1:.2))*n+(e>=1?c.cities.length*(1+e*.8):0)),f:has(c,6)?CAMF[e]*n:0}}
// agrega casillas construidas a un pueblo. Devuelve cuántas cambió
function urbGrow(w,c,L,fast){const e=era(c);if(e<1&&!c.ux)return 0;if(!L){L=[];for(const i of c.t)if(w.ub[i])L.push(i)}const U=w.ub,W0=urbWant(w,c);let nu=0,nf=0,ch=0;for(const i of L)if(U[i]>1)nu++;else nf++;
 const urb=L.filter(i=>U[i]>1),near=i=>{let d=99;for(const q of c.cities)d=Math.min(d,dist(q.i,i));return d};
 const grow=(want,have,lv,rate)=>{let def=want-have;if(def<1)return;let n=Math.ceil(fast?Math.max(2,def*.12):def*rate),tr=0;while(n>0&&tr++<n*6+10){const s=urb.length&&Math.random()<.68?urb[Math.random()*urb.length|0]:Math.random()<.45?c.cities[0].i:c.cities[Math.random()*c.cities.length|0].i,ns=nb(s),j=ns[Math.random()*ns.length|0];if(w.own[j]!==c.id||!canUrb(w,j))continue;
   if(lv===1){if(U[j])continue;U[j]=1}else{if(U[j]>1)continue;const d=near(j);if(d>3&&Math.random()>1.25/(1+d*d*.004*(e>=7?.3:1)))continue;if(U[j]===1)nf--;U[j]=2;w.ue[j]=e;urb.push(j)}n--;ch++}};
 grow(W0.u,nu,2,.03);
 // el casco: el centro de cada ciudad siempre está construido
 if(e>=2)for(const q of c.cities){const n=fast?9:Math.random()<.5?1:0;for(let k=0;k<n;k++){const an=e>=4?7:5,x=q.i%W+(Math.random()*an|0)-(an>>1),y=(q.i/W|0)+(Math.random()*4|0)-1,j=y*W+x;if(x<0||y<0||x>=W||y>=H||w.own[j]!==c.id||!canUrb(w,j)||U[j]>1&&U[j]>=URBL[e])continue;U[j]=Math.max(2,U[j]+(U[j]>1?1:0));w.ue[j]=e;ch++}}
 // los huecos que quedan rodeados de casas también se construyen
 if(e>=2)for(let k=fast?urb.length:Math.min(5,urb.length);k>0;k--){const i=urb[Math.random()*urb.length|0];for(const j of nb(i))if(U[j]<2&&w.own[j]===c.id&&canUrb(w,j)&&nb(j).reduce((s,q)=>s+(U[q]>1||!canUrb(w,q)&&w.terr[q]>1?1:0),0)>=(e>=5?3:4)){U[j]=2;w.ue[j]=e;ch++;break}}
 // los campos rodean a la ciudad
 {const def=W0.f-nf;if(def>=1){let n=Math.ceil(fast?def*.2:Math.max(1,def*.05)),tr=0;while(n>0&&tr++<n*7+10){const s=L.length&&Math.random()<.75?L[Math.random()*L.length|0]:c.cities[Math.random()*c.cities.length|0].i,ns=nb(s),j=ns[Math.random()*ns.length|0];if(w.own[j]!==c.id||!canUrb(w,j)||U[j]||w.terr[j]===8&&Math.random()<.7||w.terr[j]===5&&Math.random()<.6)continue;U[j]=1;w.ue[j]=e;L.push(j);n--;ch++}}}
 // se densifica del centro hacia afuera y se renueva
 const m=fast?urb.length:Math.ceil(urb.length*.03)+1,LM=URBL[e];for(let k=0;k<m&&urb.length;k++){const i=fast?urb[k]:urb[Math.random()*urb.length|0],d=near(i),big=Math.sqrt(urb.length/Math.max(1,c.cities.length)),t=clamp(Math.round(LM+.6-d*(e>=8?1.6:2.2)/(2+big)+(hsh(i,9)-.5)),2,LM);if(U[i]<t&&Math.random()<(fast?.6:.35)){U[i]++;w.ue[i]=e;ch++}else if(w.ue[i]<e&&Math.random()<(fast?.9:.22)){w.ue[i]=e;ch++}}
 return ch}
// un paso del mundo: crecen las que tienen dueño, se vacían las que quedaron solas
function urbTick(w){urbInit(w);const M1=new Map();for(let i=0;i<N;i++)if(w.ub[i]){const o=w.own[i];if(o<0){if(Math.random()<.012){w.ub[i]--;w.uv++}continue}let l=M1.get(o);if(!l)M1.set(o,l=[]);l.push(i)}
 for(const c of w.civs){if(!c.alive||!c.cities.length)continue;if((w.tk+c.id)%2)continue;if(urbGrow(w,c,M1.get(c.id)||[]))w.uv++}
 if(w.tk%6===0)w._hb=null}
// población: casco de cada ciudad más sus barrios
function urbCount(w){if(w._hb&&w._hbt>performance.now()-1500)return w._hb;urbInit(w);const R={c:new Map(),q:new Map(),n:new Map(),tot:0};
 for(const c of w.civs){if(!c.alive)continue;const Q0=c.cities;let s=0;for(const q of Q0)R.q.set(q.i,0);if(Q0.length)for(const i of c.t){const l=w.ub[i];if(!l)continue;const n=cellN(w,i);let b=Q0[0],bd=1e9;const x=i%W,y=i/W|0;for(const q of Q0){const dx=q.i%W-x,dy=(q.i/W|0)-y,d=dx*dx+dy*dy;if(d<bd){bd=d;b=q}}R.q.set(b.i,R.q.get(b.i)+n);s+=n;if(l>1)R.n.set(b.i,(R.n.get(b.i)||0)+1)}R.c.set(c.id,s);R.tot+=s}
 Object.defineProperties(w,{_hb:{value:R,writable:true,configurable:true,enumerable:false},_hbt:{value:performance.now(),writable:true,configurable:true,enumerable:false}});return R}
// vecinos del casco: los que tienen vida propia
function cascoN(w,c,q){const z=zones.get(q.i);if(z&&z.w===w&&z.lived&&!z.ghost)return z.ppl.length;const s=S.sc&&S.sc[zKey(w,q.i)];if(s&&s.ppl)return s.ppl.length;return Math.max(6,Math.min(60,Math.round(6+Math.sqrt(cityPop(c,q))*.8)))}
const habQ=(w,c,q)=>(urbCount(w).q.get(q.i)||0)+cascoN(w,c,q);
const habC=(w,c)=>c.alive?(urbCount(w).c.get(c.id)||0)+c.cities.reduce((s,q)=>s+cascoN(w,c,q),0):0;
const habW=w=>alive(w).reduce((s,c)=>s+habC(w,c),0);
const nf_=n=>Math.round(n).toLocaleString('es').replace(/^(\d)(\d{3})$/,'$1.$2');
const gente=n=>n===1?'1 habitante':nf_(n)+' habitantes';
// tamaño de una ciudad en palabras
const urbWord=n=>n<40?'aldea':n<250?'pueblo':n<1500?'ciudad':n<8000?'gran ciudad':n<30000?'metrópoli':'megalópolis';
// el jugador hace crecer una ciudad de golpe
function urbBoost(w,c,at,n){urbInit(w);const e=Math.max(era(c),0),U=w.ub;let k=0;const Q1=[at],seen=new Set(Q1),got=[];while(Q1.length&&k<n){const i=Q1.shift();if(w.own[i]<0&&canUrb(w,i))claim(w,c,i,1);if(w.own[i]===c.id&&canUrb(w,i)){if(U[i]<2){U[i]=2;w.ue[i]=e;k++;got.push(i)}else if(U[i]<URBL[e]&&Math.random()<.35){U[i]++;w.ue[i]=e;k++;got.push(i)}}const ns=nb(i).sort(()=>Math.random()-.5);for(const j of ns)if(!seen.has(j)&&canUrb(w,j)&&(w.own[j]===c.id||w.own[j]<0)&&dist(j,at)<34){seen.add(j);Q1.push(j)}}
 c.ux=Math.min(1,Math.max(c.ux||0,(got.length+0)/Math.max(20,c.t.length))+.02);w.uv++;w._hb=null;if(typeof ownT!=='undefined')ownT=9;return got}

// ---------- la gente de los barrios: cada una tiene nombre, casa y oficio, siempre los mismos ----------
const vecId=(i,k)=>i*1024+k;
const CIL=['ka','lu','ri','to','ma','ne','sha','zo','ul','an','ki','mo','ra','te','yu','xi','na','go','be','or','tla','qu','ze','ha','mi','do','wa','el','is','ok','yan','ti','se','pa','li','ru'].filter(q=>q!=='qu');
const cilN=(i,k,n)=>{let s='';for(let q=0;q<n;q++)s+=CIL[hsh(i,k+q*31)*CIL.length|0];return s[0].toUpperCase()+s.slice(1)};
// quién es la persona k de la casilla i
function vecino(w,i,k){const c=w.M.get(w.own[i]),e=w.ue[i],l=w.ub[i],g=(w.vx&&w.vx[vecId(i,k)]||{}).g||0,s=i*31+g*7919,h=q=>hsh(s,k*13+q),hogar=k/(3+hsh(i,5)*2|0)|0,ag=h(1),age=ag<.22?4+h(2)*10|0:ag<.86?16+h(2)*42|0:58+h(2)*24|0,sex=h(3)<.5?'f':'m',r=h(4);
 const O=e<2?['agricultor','pescador','cazador','alfarero','pastor']:e<6?['herrero','panadero','costurero','vendedor','agricultor','albañil','carpintero','zapatero']:e<8?['obrero','enfermero','maestro','cocinero','chofer','programador','electricista','vendedor','mecánico','periodista']:['ingeniero','técnico de robots','médico','piloto de drones','programador','biólogo','diseñador','terapeuta'];
 let of=age<6?'':age<18?'estudiante':age>66?'jubilado':O[r*O.length|0];if(l===1)of='agricultor';if(e<6&&of==='jubilado')of='anciano';if(e<2&&of==='estudiante')of=age<12?'':'aprendiz';if(sex==='f')of=of.replace(/(ador|tor|or)$/,'$1a').replace(/o( de.*)?$/,'a$1').replace('chofera','chofer').replace('albañila','albañil');
 return{i,k,c,name:cilN(s,k*5+1,2),fam:cilN(i,hogar*17+900,2),age,sex,of,e,l,b:(w.vx||{})[vecId(i,k)]||null}}
const VDI=e=>e<2?['El cielo está cerca hoy.','¿Viste cuántas estrellas?','Ayer nació mi sobrino.','Hay que juntar leña.']:e<6?['Subió el precio del pan.','Mi casa es la del fondo.','El barrio crece cada año.','Anoche soñé con vos.','Dicen que hay guerra lejos.']:e<8?['Llego tarde al trabajo.','El tránsito está terrible.','¿Tenés señal?','Antes acá era todo campo.','Pagué el alquiler ayer.']:['Mi robot aprendió a cocinar.','Trabajo desde casa.','Mañana viajo a la órbita.','La ciudad ya no termina nunca.','El aire está limpio hoy.'];
function vecFrase(v){const c=v.c;if(v.b&&v.b.b)return pick(['¡Me pasó algo increíble!','Desde aquel día todo me sale bien.','Sé que fuiste vos. Gracias.']);if(c&&c.faith>.5&&Math.random()<.35)return pick([`¿${S.god}? ¿Sos vos?`,'Siento que alguien me mira.','Hoy recé por mi familia.']);if(c&&atWarAny(cw(),c)&&Math.random()<.35)return pick(['Mi hermano está en el frente.','Que termine la guerra.']);return pick(VDI(v.e))}
// marca a un vecino de barrio: bendecido, muerto (nace otro), conocido
function vecMark(w,i,k,o){w.vx=w.vx||{};const id=vecId(i,k);w.vx[id]={...(w.vx[id]||{}),...o};const ks=Object.keys(w.vx);if(ks.length>240)for(const q of ks.slice(0,ks.length-240))delete w.vx[q]}
