// Prueba sin gráficos: hace vivir a varios pueblos y revisa que la simulación siga sana.
import fs from 'fs';
let s = +(process.argv[2] || 5); const secs = +(process.argv[3] || 240), many = +(process.argv[4] || 4);
Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const pre = `const localStorage={getItem:()=>null,setItem(){}},document={getElementById:()=>null};const sfx=()=>{},buzz=()=>{},hito=()=>{},renderSoon=()=>{},renderChat=()=>{},uiSpeed=()=>{},renderTabs=()=>{},toast=()=>{};let lastToast='';const NEWS=[];const news=(k,t,s)=>{NEWS.push(k+': '+t+' — '+s)};`;
export const FILES = ['civs', 'world', 'field', 'town', 'nav', 'weather', 'env', 'animals', 'people', 'politics', 'prophet', 'voice', 'powers', 'acts', 'farm', 'oficios', 'trade', 'faith', 'urbe', 'paises', 'actos', 'desastres', 'voz2', 'columns', 'step'];
const src = FILES.map(f => fs.readFileSync(new URL(`../src/sim/${f}.js`, import.meta.url), 'utf8')).join('\n');
const test = `
newWorld();const w=cw();view='scene';w.clk=20;let mal=0;const ok=(c,m)=>{if(!c){mal++;console.log('  FALLA:',m)}};const V=${process.argv.includes('-v')};
for(const c of w.civs.slice(0,${many})){sel=c.id;const ci=c.cities[0].i;const z=buildZ(w,c,c.cities[0]);speed=1;const t0=Date.now();let k=0;
 for(let i=0;i<30*${secs}&&c.alive;i++){w.clk+=1/30;if(i%30===0){tick(w)}if(i===900&&Z&&Z.bld.length){Z=z;const h=Z.bld.find(b=>b.ty==='home'&&b.prog>=1);if(h)prende(h,.05)}if(i===2700){Z=z;const q=w.M.get(z.cid);if(q)inunda(w,q,'lluvia',3)}if(i%6===0)colsStep(w,.2);const o=w.M.get(z.cid);if(o&&o.alive&&o.cities.some(q=>q.i===ci)){Z=z;townStep(1/30,w,o);k++}}
 Z=z;const o=w.M.get(z.cid),L=byId(z.gov.l),m=byId(z.gov.m),cs={};z.graves.forEach(g=>{const q=g.cause.split(' ').slice(0,3).join(' ');cs[q]=(cs[q]||0)+1});
 console.log(z.biome,ERAS[z.e],STN[stage(z)],GOB[gvOf(o).t].n,L?title(L)+' '+L.name:'—',m?title(m)+' '+m.name:'','gente',z.ppl.length+'/'+z.target,'casas',z.bld.length,'comida',z.stock.food|0,'descontento',(z.gov.un||0).toFixed(2),'ms',((Date.now()-t0)/k).toFixed(3),V?JSON.stringify(cs):'');
 ok(!o.alive||z.ppl.length>=z.target*.4,'el pueblo se vació');ok(z.ppl.every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)),'posiciones inválidas')}
Z=null;view='map';for(let i=0;i<900;i++)tick(w);
const js=JSON.stringify(ser()),d=JSON.parse(js),y=w.year,n=w.civs.length;load(d);ok(cw().year===y&&cw().civs.length===n,'guardar y cargar');for(let i=0;i<20;i++)tick(cw());
const GG={};alive(w).forEach(c=>{const t=gvOf(c).t;GG[t]=(GG[t]||0)+1});console.log('año',Math.round(y),'pueblos vivos',alive(w).length,'ciudades',alive(w).reduce((s,c)=>s+c.cities.length,0),'guerras',w.gu.length,'gobiernos',JSON.stringify(GG),'partida KB',js.length/1024|0);
if(V){console.log(NEWS.slice(0,60).join('\\n'))}return mal`;
const mal = new Function(pre + src + '\n' + test)();
console.log(mal ? `${mal} fallas` : 'Todo bien');
process.exit(mal ? 1 : 0);
