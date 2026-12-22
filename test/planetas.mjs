// Colonias, estaciones y máquinas: que nazcan, vivan, se separen y se guarden bien.
import fs from 'fs';import{FILES,PRE}from'./comun.mjs';
const src=FILES.map(f=>fs.readFileSync(new URL(`../src/sim/${f}.js`,import.meta.url),'utf8')).join('\n');
const n=+process.argv[2]||4,st=+process.argv[3]||900;
const mal=new Function(PRE+src+`
let seed=1;const err=[];const ce=console.error;console.error=(...a)=>{err.push(String(a[0]&&a[0].stack||a[0]).split('\\n').slice(0,3).join(' '))};Math.random=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const ST={},sit0=sitAbre;sitAbre=function(w,k,...r){const s=sit0(w,k,...r);if(s)ST[k]=(ST[k]||0)+1;return s};let cols=0,lib=0,dif=0,est=0,dios=0;
for(let k=0;k<${n};k++){seed=k*97+5;S.worlds=[];S.cur=0;const w=newWorld({n:6,type:['continentes','islas','pangea'][k%3]});for(let t=0;t<300;t++)tick(w);for(const c of alive(w).slice(0,3)){c.tech=T.map((_,k)=>k).filter(k=>k<=33);c.pop=3000}
 for(let t=0;t<${st};t++){S.worlds.slice().forEach(tick);if(t%7===0)for(const u of S.worlds)for(const s of(u.sit||[]).slice())if(Math.random()<.5){const o=sitOps(u,s).filter(q=>!q.us);if(o.length){sitHace(u,s.id,o[Math.random()*o.length|0].id);dios++}}}
 for(const u of S.worlds){if(u.col){cols++;for(const c of u.civs)if(c.mad&&c.mad.ind)lib++;for(const c of u.civs)if(!(c.pop>=0)||!(c.cap>=0)||c.mad&&!(c.mad.r>=-1&&c.mad.r<=1))err.push('número raro en '+c.name)}for(const c of u.civs)if(c.est)est++}
 if(S.worlds.length>LIMW)err.push('demasiados mundos');const a=JSON.stringify(ser());load(JSON.parse(a));if(JSON.stringify(ser())!==a)dif++;for(let i=0;i<20;i++)S.worlds.slice().forEach(tick);console.log('mundo',k,'planetas',S.worlds.length,'partida',(a.length/1024|0)+' KB')}
console.log('colonias',cols,'libres',lib,'estaciones',est,'decisiones',dios,JSON.stringify(ST));if(err.length)console.log('ERRORES',err.length,[...new Set(err)].slice(0,6).join('\\n'));return err.length||dif||!cols?1:0`)();
console.log(mal?'Hay problemas':'Todo bien');process.exit(mal);
