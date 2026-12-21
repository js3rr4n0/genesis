// Prueba sin gráficos: hace vivir a varios pueblos y revisa que la simulación siga sana.
import fs from 'fs';
let s = +(process.argv[2] || 5);
Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const pre = `const localStorage={getItem:()=>null,setItem(){}},document={getElementById:()=>null};const sfx=()=>{},buzz=()=>{},hito=()=>{},renderSoon=()=>{},renderChat=()=>{},uiSpeed=()=>{},renderTabs=()=>{},toast=()=>{};let lastToast='';`;
const src = ['civs', 'world', 'town', 'nav', 'weather', 'env', 'animals', 'people', 'prophet', 'voice', 'powers', 'step'].map(f => fs.readFileSync(new URL(`../src/sim/${f}.js`, import.meta.url), 'utf8')).join('\n');
const test = `
newWorld();const w=cw();view='scene';let mal=0;const ok=(c,m)=>{if(!c){mal++;console.log('  FALLA:',m)}};
for(const c of w.civs.slice(0,4)){sel=c.id;Z=null;buildZ(w,c,curCity(c));speed=1;
 for(let i=0;i<30*240&&c.alive;i++){if(i%60===0)tick(w);townStep(1/30,w,c)}
 console.log(Z.biome,ERAS[Z.e],'gente',Z.ppl.length+'/'+Z.target,'comida',Z.stock.food|0);
 ok(!c.alive||Z.ppl.length>=Z.target*.5,'el pueblo se vació');ok(Z.ppl.every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)),'posiciones inválidas')}
Z=null;view='map';for(let i=0;i<1200;i++)tick(w);
const d=JSON.parse(JSON.stringify(ser())),y=w.year,n=w.civs.length;load(d);ok(cw().year===y&&cw().civs.length===n,'guardar y cargar');
console.log('año',Math.round(y),'pueblos vivos',alive(cw()).length);return mal`;
const mal = new Function(pre + src + '\n' + test)();
console.log(mal ? `${mal} fallas` : 'Todo bien');
process.exit(mal ? 1 : 0);
