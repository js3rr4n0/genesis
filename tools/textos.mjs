// Encuentra cada texto que se lee en el juego. Al armar, a cada uno se le pone al lado su versión en inglés (src/en/textos.json).
// node tools/textos.mjs  → cuántos hay y cuántos faltan traducir
import {parse} from 'acorn';import fs from 'fs';
const L2=/[a-záéíóúñü]{2}/i;
// funciones que reciben una clave, no un texto
const CLAVE1=new Set('$ sfx hito ic marca getElementById querySelector querySelectorAll createElement setAttribute getAttribute removeAttribute addEventListener removeEventListener getContext add3 seg sw openSheet setProperty getPropertyValue insertAdjacentElement add remove toggle contains closest matches setItem getItem removeItem execCommand matchMedia LC lin sh hsl zonas get'.split(' '));
const GL=/\b(vec[234]|gl_\w+|uniform|varying|attribute|precision|void|mat[34]|sampler2D|texture2D|diffuseColor|smoothstep|float|highp|mediump)\b|#include|\baMo\b/;
const noTexto=s=>/^(#[0-9a-f]{3,8}|(?=.*\d)[MLHVCSQTAZmlhvcsqtaz0-9 .,-]+|[\d.]+(px|em|rem|%|s|ms|deg)?|https?:.*|data:.*|[a-z]+\/[a-z0-9.+-]+|\W*|[a-z]+(-[a-z0-9]+)+|(rgba?|hsla?|url|translate|scale|rotate)\(.*)$/i.test(s)||GL.test(s)||/^[.#]?[a-z][\w-]*(\s*[>,+~]?\s*[.#[][\w="\]-]+)+$/i.test(s)||/^\d+ \d+px |^(bold|italic|\d+) ?\d*px|sans-serif|Georgia/.test(s)||!/<[a-z]/.test(s)&&/[{;]\s*[a-z-]+\s*:\s*[^;{}]+[;}]/.test(s)&&!/[¿¡áéíóúñ]/.test(s)||/^(position|width|height|color|background|display|left|top|transform|flex|margin|padding|border|grid|opacity|font)[a-z-]*\s*:/.test(s)||/^<style>/.test(s);
// lo que queda para leer después de sacar etiquetas y atributos
const leer=s=>(s.match(/(?:placeholder|aria-label|title|alt)="[^"]*/g)||[]).map(x=>x.slice(x.indexOf('"')+1)).join(' ')+' '+s.replace(/<[^>]*>/g,' ').replace(/<[^>]*$/,' ').replace(/^[^<>]*"[^<>]*>/,' ').replace(/^[^<>"]*">/,' ').replace(/&\w+;/g,' ');
const RX=new URL('../src/en/regex.json',import.meta.url),RXD=fs.existsSync(RX)?JSON.parse(fs.readFileSync(RX,'utf8')):{};
// acá adentro toda palabra se lee
const SIEMPRE=new Set('RAW goodsOf MOCO MOPR SEAS WXN BIOMES ANAC anPl JOBS roleName_ OFICIO JEFE localJob title elTitle APROD ARMN guardN wareOf UBN urbWord vecino ZOF rubG profN clsWord traitWords CONQ IGIN IGPR IGI IGAP BOTW LNF lnOrd pariente_ REPR OFK'.split(' '));
// signos sueltos y uniones entre dos nombres: salen solos
const PU=/^(?=[^]*([¡¿«»]|^ (y|o|de) $|^, y $))[^a-záéíóúñ<>]*( ?(y|o|de) ?)?[^a-záéíóúñ<>]*$/i,puEN=s=>s.replace(/[¡¿]/g,'').replace(/«/g,'“').replace(/»/g,'”').replace(/ y /g,' and ').replace(/ o /g,' or ').replace(/ de /g,' of ');
export function textos(code,render){
 const ast=parse(code,{ecmaVersion:'latest',sourceType:'script'}),out=[];
 const add=(n,k,src)=>out.push({k,src,a:n.start,b:n.end});
 const siempre=P=>P.some(n=>n.type==='VariableDeclarator'&&SIEMPRE.has(n.id.name)||n.type==='FunctionDeclaration'&&SIEMPRE.has(n.id.name));
 // una palabra suelta es texto solo si está en un lugar donde se lee
 const lee=(n,P)=>{const s=n.value;if(siempre(P))return true;let i=P.length-1,p=P[i],hijo=n;while(p&&(p.type==='ConditionalExpression'&&hijo!==p.test||p.type==='LogicalExpression'&&p.operator!=='&&'||p.type==='LogicalExpression'&&hijo===p.right)){hijo=p;p=P[--i]}if(!p)return false;const cad=n=>n.type==='ConditionalExpression'?[...cad(n.consequent),...cad(n.alternate)]:n.type==='Literal'&&typeof n.value==='string'?[n.value]:[];if(hijo.type==='ConditionalExpression'&&cad(hijo).some(x=>/ [a-z]|[áéíóúñ]/.test(x)&&!/[;:<{]/.test(x)))return true;const May=/^[A-ZÁÉÍÓÚÑ]/.test(s),ac=/[áéíóúñü]/.test(s);
  if(p.type==='TemplateLiteral'){return !/(data-\w+|class|id|style)="[^"]*$/.test((p.quasis[p.expressions.indexOf(hijo)]||{value:{raw:''}}).value.raw)}
  if(p.type==='BinaryExpression'&&p.operator==='+')return true;if(p.type==='BinaryExpression')return ac&&/^(===|!==)$/.test(p.operator);
  if(p.type==='Property'&&hijo===p.value){const k=p.key.name||String(p.key.value);return/^(n|d|sl|pl|nom|txt|u|w|l0|l3)$/.test(k)||k==='g'&&P.some(n=>n.type==='VariableDeclarator'&&n.id.name==='CROPS')||May||ac||/(ando|iendo|yendo)$/.test(s)}
  if(p.type==='CallExpression'){const c=p.callee.name||p.callee.property&&p.callee.property.name,j=p.arguments.indexOf(hijo);if(c==='gx')return j>0;if(c==='die')return j===1;if(c==='add'&&p.arguments.length===3)return j===1;if(c==='g'&&p.arguments.length===2)return true;return/^(toast|evt|clog|wlog|bio|esc|mayus|put_|ask|R|lnH|say|vsay)$/.test(c)&&(May||ac)||May&&!CLAVE1.has(c)}
  if(p.type==='ArrayExpression'){if(P.some(n=>n.type==='VariableDeclarator'&&n.id.name==='PROF')&&P.some(n=>n.type==='Property'&&n.key.name==='n'))return true;const g=P[i-1]||{};if(g.type==='CallExpression'&&(g.callee.name==='pick'||g.callee.name==='emP'||g.callee.name==='igP'))return true;return May||ac}
  return May||ac};
 const ver=(n,P,key)=>{if(!n||typeof n.type!=='string')return;const p=P[P.length-1];
  if(n.type==='Literal'){if(n.regex){const s=code.slice(n.start,n.end);if(RXD[s])add(n,'r',s);return}if(typeof n.value!=='string')return;const s=n.value;if(PU.test(s)&&!(p&&p.type==='Property'&&key==='key')&&!(p&&p.type==='MemberExpression')){add(n,'p',code.slice(n.start,n.end));return}if(!L2.test(s)||noTexto(s)||/^[a-z]+_$/.test(s)||s==='NFD')return;if(p&&p.type==='Property'&&key==='key')return;
   if(p&&p.type==='CallExpression'&&key==='arguments'){const c=p.callee,nm=c.name||c.property&&c.property.name;if(CLAVE1.has(nm)&&p.arguments[0]===n&&!siempre(P))return}
   if(p&&p.type==='MemberExpression'&&key==='object'&&p.property.name==='split')return;
   const una=/^[^\s¿¡!?.,;:<>()]+$/.test(s);if(una&&(render||!lee(n,P)))return;if(render&&/^[\w ,-]+$/.test(s)&&!/ /.test(s))return;
   add(n,una?'w':'s',code.slice(n.start,n.end));return}
  if(n.type==='TemplateLiteral'){const src=code.slice(n.start,n.end),q=n.quasis.map(q=>q.value.cooked).join('\u0001');if(GL.test(q)&&!/[¿¡áéíóúñ]/.test(q))return;
   const t=leer(q.replace(/\u0001/g,'7'));if(src.length<=420&&!/=>|function/.test(src)){if(/(^|[^\w#./="-])[a-záéíóúñü]{2,}/i.test(t)&&!noTexto(q)){add(n,'t',src);return}n.quasis.forEach(e=>{if(PU.test(e.value.raw))add(e,'P',e.value.raw)})}
   else n.quasis.forEach(e=>{const s=e.value.raw;if(PU.test(s)){add(e,'P',s);return}if(/[a-záéíóúñü]{2,}/i.test(leer(s))&&!noTexto(s))add(e,'q',s)});
   for(const e of n.expressions)ver(e,[...P,n],'expressions');return}
  for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))for(const x of v)ver(x,[...P,n],k);else if(v&&typeof v.type==='string')ver(v,[...P,n],k)}};
 ver(ast,[],'');return out}
export const FUERA=new Set(['sim/ingles','ui/idioma','sim/entiende','ui/icons','render/engine','render/kit']);
const DIC=new URL('../src/en/textos.json',import.meta.url);
export const leeDic=()=>fs.existsSync(DIC)?JSON.parse(fs.readFileSync(DIC,'utf8')):{};
// cada texto queda como (EN?inglés:español)
export function traduce(f,code,dic,falta){if(FUERA.has(f))return code;let o='',i=0;const L=textos(code,f.startsWith('render/')).sort((a,b)=>a.a-b.a);for(const u of L){const e=u.k==='r'?RXD[u.src]:u.k==='p'||u.k==='P'?puEN(u.src):dic[u.src];if(e==null){falta&&falta.push({f,...u});continue}if(e==='='||e===u.src)continue;o+=code.slice(i,u.a)+(u.k==='q'||u.k==='P'?'${EN?`'+e+'`:`'+u.src+'`}':'(EN?'+e+':'+u.src+')');i=u.b}return o+code.slice(i)}
if(process.argv[1]&&process.argv[1].endsWith('textos.mjs')){const b=fs.readFileSync(new URL('../build.mjs',import.meta.url),'utf8'),F=eval(b.match(/const FILES=(\[[^\]]+\])/)[1]),dic=leeDic(),m=new Map();let n=0;const F2=[];for(const f of F){const c=fs.readFileSync(new URL(`../src/${f}.js`,import.meta.url),'utf8'),q=[];traduce(f,c,dic,q);n+=FUERA.has(f)?0:textos(c,f.startsWith('render/')).length;for(const u of q)if(!m.has(u.src)){m.set(u.src,u);F2.push({f,k:u.k,src:u.src,ctx:u.k==='s'||u.k==='t'?'':c.slice(Math.max(0,u.a-46),u.a)+'⟦⟧'+c.slice(u.b,u.b+34)})}}console.log(n,'textos ·',m.size,'sin traducir ·',F2.reduce((s,u)=>s+u.src.length,0),'letras');fs.mkdirSync(new URL('../dist',import.meta.url),{recursive:true});fs.writeFileSync(new URL('../dist/faltan.json',import.meta.url),JSON.stringify(F2))}
