// Semillas: el mismo código da el mismo mundo y la misma historia; otro código, otra.
// node test/semillas.mjs [pasos]
import fs from 'fs';import{FILES,PRE}from'./comun.mjs';
const src=FILES.map(f=>fs.readFileSync(new URL(`../src/sim/${f}.js`,import.meta.url),'utf8')).join('\n');
const mal=new Function(PRE+`const camTo=()=>{},cam={td:100},dropZone=z=>zones.delete(z.ci);`+src+`
const err=[],falla=t=>err.push(t);console.error=(...a)=>falla(String(a[0]&&a[0].stack||a[0]).split('\\n').slice(0,3).join(' '));view='map';
const foto=w=>JSON.stringify(ser().worlds[S.worlds.indexOf(w)],(k,v)=>k==='name'&&v===w.name||k==='clk'?0:v),dif=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(Math.max(0,i-90),i+60)+'  ≠  '+b.slice(Math.max(0,i-10),i+60)};
const corre=(o,n,ruido)=>{S.worlds=[];S.cur=0;zones.clear();const w=newWorld(o);const L=[foto(w)];for(let t=0;t<n;t++){if(ruido)for(let i=0;i<(Math.random()*4|0);i++)Math.random();tick(w);if(t===199||t===n-1)L.push(foto(w))}return[w,L]};
const N1=${+process.argv[2]||1600};for(const o of[{type:'continentes',n:16},{type:'islas',n:24},{type:'pangea',n:6}]){const[w,A]=corre(o,N1),k=sdCod(w),q=sdLee(k.toLowerCase());if(!q||q.seed!==w.seed||q.type!==o.type||q.n!==o.n){falla('el código no vuelve: '+k+' '+JSON.stringify(q));continue}const[,B]=corre(q,N1,1);['al nacer','a los 200 pasos','al final'].forEach((t,i)=>{if(A[i]!==B[i])falla(o.type+' '+t+' es distinto: '+dif(A[i],B[i]))});const[,C]=corre({...o},200);if(C[0]===A[0])falla('dos mundos sin semilla salieron iguales');console.log(k,o.type,o.n,'año',w.year|0,'pueblos',alive(w).length,(A[2].length/1024|0)+' KB')}
// un código mal copiado se nota
let pasa=0;for(let i=0;i<4000;i++){const k=sdCod({seed:1+i*7919,opt:{type:'islas',n:12}}).replace('-',''),j=i%8,x=SDA[(SDA.indexOf(k[j])+1+i%30)%32],m=k.slice(0,j)+x+k.slice(j+1);if(m!==k&&sdLee(m))pasa++;if(!sdLee(k))falla('código propio rechazado '+k)}console.log('códigos con una letra cambiada que igual pasan:',(pasa/40).toFixed(1)+'%');if(pasa>400)falla('no se da cuenta de los errores');
if(sdPal('Luna')!==sdPal(' luna ')||sdPal('luna')===sdPal('sol'))falla('las palabras no sirven de semilla');if(sdLee('hola')||sdLee('AAAAAAAA'+'B'))falla('lee cualquier cosa');
const t0=process.hrtime.bigint();const[w3]=corre({n:16},900);console.log('por paso',(Number(process.hrtime.bigint()-t0)/9e8).toFixed(2)+' ms');
if(err.length)console.log('ERRORES',err.length+'\\n'+[...new Set(err)].slice(0,12).join('\\n'));return err.length?1:0`)();
console.log(mal?'Hay problemas':'Todo bien');process.exit(mal);
