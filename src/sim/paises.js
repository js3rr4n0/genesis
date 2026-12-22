// Países: banderas, alianzas, independencias, uniones y dominio del mundo.
// ---- banderas: figuras simples que se dibujan igual en la interfaz y en el mástil ----
const FLP=9,FLS=8;
function flagOf(c){if(!c.fl){const h=hsh(c.id*13+1,c.name.length),h2=(c.h+[150,180,210,40,320,95][hsh(c.id,4)*6|0])%360;c.fl={p:hsh(c.id,1)*FLP|0,h:Math.round(h2),s:hsh(c.id,2)*FLS|0,l:h<.5?1:0}}return c.fl}
const flKey=c=>{const f=flagOf(c);return[Math.round(c.h),f.p,f.h,f.s,f.l,f.u||''].join('_')};
// medidas en una bandera de 60×40
function flagShapes(c){const f=flagOf(c),A=hsl(c.h,72,46),B=hsl(f.h,68,f.l?62:34),W1=f.l?'#fbf4e2':'#f4e9c9',L=[],r=(x,y,w,h,q)=>L.push({k:'r',x,y,w,h,c:q}),p=(pts,q)=>L.push({k:'p',p:pts,c:q}),o=(x,y,R,q)=>L.push({k:'c',x,y,r:R,c:q});
 r(0,0,60,40,A);let sx=30,sy=20;
 if(f.p===0){r(0,13.3,60,13.4,W1);r(0,26.7,60,13.3,B)}else if(f.p===1){r(20,0,20,40,W1);r(40,0,20,40,B)}else if(f.p===2){r(0,15,60,10,W1);r(17,0,10,40,W1);r(0,17.5,60,5,B);r(19.5,0,5,40,B);sx=48;sy=8}
 else if(f.p===3){p([[0,0],[26,20],[0,40]],B);r(24,18,36,4,W1);p([[24,18],[27,20],[24,22]],B);sx=9}else if(f.p===4){r(0,20,60,20,W1);r(0,0,26,20,B);sx=13;sy=10}else if(f.p===5){p([[0,40],[60,0],[60,40]],B);p([[0,40],[0,34],[52,0],[60,0],[60,6],[8,40]],W1);sx=15;sy=12}
 else if(f.p===6){for(let i=1;i<7;i+=2)r(0,i*5.72,60,5.72,W1);r(0,0,25,22.9,B);sx=12.5;sy=11.4}else if(f.p===7){o(30,20,12.5,W1);if(!f.s)o(30,20,8,B)}else{r(0,0,30,20,B);r(30,20,30,20,B);r(28,0,4,40,W1);r(0,18,60,4,W1);sx=45;sy=10}
 const q=f.p===7?B:W1,z=f.p===7?8:7;if(f.s===1||f.s===2){const n=f.s===1?5:8,P=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*6.2832-1.5708,R=i%2?z*(n===5?.42:.55):z;P.push([sx+Math.cos(a)*R,sy+Math.sin(a)*R])}p(P,q)}else if(f.s===3)o(sx,sy,z*.75,q);else if(f.s===4){o(sx,sy,z*.85,q);o(sx+z*.38,sy-z*.12,z*.68,f.p===7?W1:A)}else if(f.s===5)p([[sx-z,sy+z*.7],[sx-z*.2,sy-z*.8],[sx+z*.25,sy],[sx+z*.5,sy-z*.35],[sx+z,sy+z*.7]],q);else if(f.s===6)p([[sx,sy-z],[sx+z*.75,sy],[sx,sy+z],[sx-z*.75,sy]],q);
 // un país nacido de una unión lleva la franja del otro
 if(f.u!=null){r(0,34,60,6,hsl(f.u,72,50))}
 return L}
function flagSvg(c,cl='fl'){return`<svg class="${cl}" viewBox="0 0 60 40" aria-hidden="true">${flagShapes(c).map(s=>s.k==='r'?`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${s.c}"/>`:s.k==='c'?`<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.c}"/>`:`<path d="M${s.p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${s.c}"/>`).join('')}</svg>`}

// ---- alianzas ----
const alOf=(w,id)=>(w.al||[]).find(a=>a.m.includes(id))||null;
const allied=(w,a,b)=>a!==b&&(w.al||[]).some(q=>q.m.includes(a)&&q.m.includes(b));
const alliesOf=(w,c)=>{const a=alOf(w,c.id);return a?a.m.filter(i=>i!==c.id).map(i=>w.M.get(i)).filter(o=>o&&o.alive):[]};
const capD=(a,b)=>a.cities[0]&&b.cities[0]?dist(a.cities[0].i,b.cities[0].i):99;
function alName(w,A,B){const e=Math.max(era(A),era(B)),q=A.cities[0]?A.cities[0].n:A.name;return pick(e<2?[`la Hermandad de ${q}`,'el Pacto del Fuego','la Alianza de los Ríos']:e<5?[`la Liga de ${q}`,`el Pacto de ${q}`,'la Alianza de las Coronas']:e<8?[`el Tratado de ${q}`,'la Alianza del Norte','la Liga de Naciones Libres',`la Coalición de ${q}`]:['la Unión del Cielo','la Alianza Orbital',`la Unión de ${q}`,'el Consejo de los Mundos'])}
function sealAlly(w,A,B,why){if(A===B||!A.alive||!B.alive||!A.cities.length||!B.cities.length||allied(w,A.id,B.id))return null;w.al=w.al||[];const g=atWar(w,A.id,B.id);if(g)peace(w,g,'paz');if(!A.cities.length||!B.cities.length)return null;const a=alOf(w,A.id),b=alOf(w,B.id);let q;
 if(a&&b){if(a.m.length+b.m.length>7)return null;for(const i of b.m)a.m.push(i);w.al.splice(w.al.indexOf(b),1);q=a}else if(a){a.m.push(B.id);q=a}else if(b){b.m.push(A.id);q=b}else{w.nal=(w.nal||0)+1;q={id:w.nal,n:(()=>{let n=alName(w,A,B);for(let i=0;i<12&&w.al.some(o=>o.n===n);i++)n=alName(w,A,B);return w.al.some(o=>o.n===n)?`la Liga de ${A.name} y ${B.name}`:n})(),m:[A.id,B.id],y:Math.round(w.year),h:Math.round((A.h+137*w.nal)%360),t:0};w.al.push(q)}
 // dentro de una alianza no hay guerras
 for(const i of q.m)for(const j of q.m)if(i<j){const g2=atWar(w,i,j);if(g2)peace(w,g2,'paz')}
 contact(w,A,B);const nu=!a&&!b,N=nu?`Nace ${q.n}: los ${A.name} y los ${B.name} son aliados${why?' '+why:''}`:`Los ${(a?B:A).name} se suman a ${q.n}`;wlog(w,N,A);clog(w,A,`Se aliaron con los ${B.name}${why?' '+why:''}`);clog(w,B,`Se aliaron con los ${A.name}${why?' '+why:''}`);lazoV++;
 news_('alianza',nu?`Nace ${q.n}`:`Crece ${q.n}`,nu?`Los ${A.name} y los ${B.name} prometen defenderse juntos`:`Los ${(a?B:A).name} se suman: ya son ${q.m.length} países`,{w,ci:A.cities[0].i,c:A,o:B});firmaEn(w,A,B,'alianza');return q}
let lazoV=0; // cambia cada vez que hay que redibujar los lazos entre países
function leaveAlly(w,c,why){const q=alOf(w,c.id);if(!q)return false;q.m=q.m.filter(i=>i!==c.id);lazoV++;const N=`Los ${c.name} dejaron ${q.n}${why?' '+why:''}`;wlog(w,N,c);clog(w,c,N);if(q.m.length<2){w.al=w.al.filter(x=>x!==q);const o=w.M.get(q.m[0]);if(o)clog(w,o,`Se disolvió ${q.n}`)}news_('ruptura','Se rompe la alianza',N,{w,ci:c.cities[0]&&c.cities[0].i,c,min:1});return true}
// los aliados entran a la guerra
function alCall(w,A,B){for(const o of alliesOf(w,B))if(!allied(w,o.id,A.id)&&!atWar(w,o.id,A.id)&&Math.random()<.45+o.tr.co*.4)declareWar(w,o,A,`para defender a sus aliados, los ${B.name}`);for(const o of alliesOf(w,A))if(!allied(w,o.id,B.id)&&!atWar(w,o.id,B.id)&&Math.random()<.2+o.tr.ag*.35)declareWar(w,o,B,`junto a sus aliados, los ${A.name}`)}

// ---- países nuevos ----
const REG=['del Norte','del Sur','del Este','del Oeste'];
function dirOf(c,q){const a=c.cities[0];if(!a)return REG[0];const dx=q.i%W-a.i%W,dy=(q.i/W|0)-(a.i/W|0);return Math.abs(dx)>Math.abs(dy)?dx>0?REG[2]:REG[3]:dy>0?REG[1]:REG[0]}
// una ciudad y su región se separan. how: natural, pedido (del jugador), rebelion
function separa(w,c,city,how){if(!c.alive||c.cities.length<2||!c.cities.includes(city))return null;const k=c.cities.indexOf(city),take=c.t.filter(i=>{let b=0,bd=1e9;c.cities.forEach((q,qi)=>{const d=dist(i,q.i);if(d<bd){bd=d;b=qi}});return b===k});if(!take.length)return null;
 const p0=c.pop,z=zones.get(city.i),nc=newCiv(w,c);take.forEach(i=>claim(w,nc,i,1));nc.pop=Math.max(5,p0-c.pop);nc.cont=[c.id,...c.cont.slice(0,6)];c.cont.push(nc.id);nc.ux=c.ux||0;nc.sep={de:c.name,y:Math.round(w.year)};flagOf(nc);nc.gv={t:how==='rebelion'&&era(c)>=5?'democracia':gvOf(c).t,y:w.year,n:0,l:null,h:[]};
 // la persona que ya gobernaba esa ciudad pasa a ser su primer líder
 if(z&&z.w===w){z.cid=nc.id;if(z===Z)sel=nc.id;if(z.live){const P0=Z;Z=z;const L=byId(Z.gov.l);if(L)nc.gv.l=lDe(L);Z.gov.un=0;Z.fest=Math.max(Z.fest||0,10);Z=P0}}
 const e=era(c),ci_=how==='cisma',N=ci_?`Cisma: los ${nc.name} rompen con la fe de los ${c.name} y forman su propio pueblo`:e<2?`Los ${nc.name} se separaron de los ${c.name} y forman un pueblo nuevo`:`Nace un país: los ${nc.name} se independizaron de los ${c.name}`;clog(w,nc,`Se independizaron de los ${c.name}. Hablan otra lengua y tienen otras costumbres.`);clog(w,c,`Los ${nc.name} se independizaron`);wlog(w,N,nc);w.uv=(w.uv||0)+1;w._hb=null;lazoV++;if(typeof ownT!=='undefined')ownT=9;PFL.set(nc.id,8);
 if(!ci_)news_('pais',e<2?`Nacen los ${nc.name}`:`Independencia en ${city.n}`,`${e<2?'Se separaron de':'Dejan de ser parte de'} los ${c.name}. ${city.n} es su capital`,{w,ci:city.i,c:nc,o:c});if(!ci_&&z&&z.w===w)actoCola(z,'bandera',{o:c});
 if(how==='rebelion'||how==='natural'&&(gvOf(c).t==='dictadura'||c.tr.ag>.75)&&Math.random()<.5)declareWar(w,c,nc,'para recuperar la tierra que se separó');return nc}
const PFL=new Map(); // países que brillan un rato en el mapa
function pflStep(rd){for(const[k,v]of PFL)if(v-rd<=0)PFL.delete(k);else PFL.set(k,v-rd)}
const mezcla=(a,b)=>{a=a.toLowerCase();b=b.toLowerCase();const s=a.slice(0,Math.ceil(a.length*.55))+b.slice(Math.floor(b.length*.45));return s[0].toUpperCase()+s.slice(1)};
// dos países se vuelven uno: nombre, bandera y tierra en común
function fusiona(w,A,B,how){if(A===B||!A.alive||!B.alive||!A.cities.length||!B.cities.length)return null;const g=atWar(w,A.id,B.id);if(g)peace(w,g,'paz');if(how!=='anexion'&&B.pop>A.pop*1.5)[A,B]=[B,A];const an=A.name,bn=B.name,e=Math.max(era(A),era(B));flagOf(A);
 const cs=B.cities.map(q=>q.i);for(const i of B.t.slice())claim(w,A,i,1);A.pop+=B.pop;B.pop=0;for(const k of B.tech)if(!A.tech.includes(k)&&T[k][2].every(p=>A.tech.includes(p)))A.tech.push(k);for(const i of B.cont)if(i!==A.id&&!A.cont.includes(i))A.cont.push(i);A.ux=Math.max(A.ux||0,B.ux||0);
 B.alive=0;B.t=[];B.cities=[];B.uni=A.id;if(alOf(w,B.id)){const q=alOf(w,B.id);q.m=q.m.filter(i=>i!==B.id);if(q.m.length<2)w.al=w.al.filter(x=>x!==q)}
 for(const t of (w.trt||[]).slice())if(t.a===B.id||t.b===B.id)w.trt.splice(w.trt.indexOf(t),1);for(const q of (w.gu||[]).slice())if(q.a===B.id||q.b===B.id)w.gu.splice(w.gu.indexOf(q),1);trdCalc(w);
 for(const z of zones.values())if(z.w===w&&z.cid===B.id)z.cid=A.id;if(sel===B.id)sel=A.id;
 let N;if(how==='anexion'){N=`Los ${bn} pasaron a ser parte de los ${an}`}else{let n=mezcla(an,bn);if(w.civs.some(c=>c.name===n))n=mezcla(bn,an);A.name=n;A.fl={...A.fl,u:Math.round(B.h),s:(A.fl.s+1)%FLS};A.nac=[an,bn];N=`Los ${an} y los ${bn} se unieron en un solo país: los ${n}`}
 clog(w,A,N);clog(w,B,N);wlog(w,N,A);w.uv=(w.uv||0)+1;w._hb=null;lazoV++;if(typeof ownT!=='undefined')ownT=9;PFL.set(A.id,8);
 news_(how==='anexion'?'conquista':'union',how==='anexion'?`Los ${an} anexan a los ${bn}`:`Nace la unión de los ${A.name}`,how==='anexion'?`${cs.length>1?`${cs.length} ciudades cambian`:'Su ciudad cambia'} de bandera`:`Los ${an} y los ${bn} ahora comparten gobierno, bandera y tierra`,{w,ci:A.cities[0].i,c:A,o:B});if(how!=='anexion'){const z=zones.get(A.cities[0].i);if(z&&z.w===w)actoCola(z,'firma',{o:B,t:'union'})}return A}

// ---- dominio del mundo ----
const parte=(w,c)=>{let n=0;for(const o of w.civs)if(o.alive)n+=o.t.length;return n?c.t.length/n:0};
function domina(w){const al=alive(w).filter(c=>c.cities.length);if(!al.length||PLA(w))return;const c=al.sort((a,b)=>b.t.length-a.t.length)[0],p=parte(w,c),l=al.length===1?3:p>.75?2:p>.5?1:0,D=w.dom||(w.dom={id:-1,l:0});if(D.id===c.id&&l<=D.l){D.l=l;return}if(l<1){D.id=c.id;D.l=0;return}
 const e=era(c);D.id=c.id;D.l=l;const N=l===3?`Los ${c.name} gobiernan el mundo entero`:l===2?`Los ${c.name} dominan tres cuartas partes del mundo`:`Los ${c.name} dominan la mitad del mundo`;wlog(w,N,c);clog(w,c,N);news_('dominio',l===3?'Un solo país en todo el mundo':`Los ${c.name}, dueños de medio mundo`,l===3?`${N}. Ya no quedan fronteras`:`${N}${e>=5?'. Los demás países se preguntan quién sigue':''}`,{w,ci:c.cities[0].i,c});if(l===3){hito('mundo');c.dom=0}
 // los que quedan se asustan y se unen
 if(l<3&&e>=2){const L=al.slice(1).filter(o=>!allied(w,o.id,c.id)&&era(o)>=1).sort((a,b)=>b.pop-a.pop).slice(0,3);if(L.length>1&&Math.random()<.7)for(const o of L.slice(1))sealAlly(w,L[0],o,`contra los ${c.name}`)}}
// un imperio grande y agresivo puede querer todo por su cuenta
function ambTick(w){if(w.tk%40!==7||alive(w).filter(c=>c.cities.length).length<2)return;const c=alive(w).filter(c=>c.cities.length>3&&era(c)>=3&&!c.dom).sort((a,b)=>b.t.length-a.t.length)[0];if(c&&!w.civs.some(o=>o.alive&&o.dom)&&parte(w,c)>.1&&(c.tr.ag>.6||['imperio','dictadura'].includes(gvOf(c).t))&&Math.random()<.035)ambicion(w,c)}
// cada paso del mundo
function paisTick(w){w.al=w.al||[];ambTick(w);herederos(w);if(w.tk%10===3){sinTecho(w);colapso(w)}if(w.tk%12===5)domina(w);if(w.tk%9)return;
 for(const q of w.al.slice()){q.t++;q.m=q.m.filter(i=>{const o=w.M.get(i);return o&&o.alive});if(q.m.length<2){w.al.splice(w.al.indexOf(q),1);lazoV++;continue}
  if(q.t>30&&Math.random()<.006){const o=w.M.get(pick(q.m));if(o&&!o.dom)leaveAlly(w,o,pick(['por viejas diferencias','porque se sentían usados','después de una discusión por las fronteras']));continue}
  // algunas alianzas terminan en un solo país
  if(q.t>26&&Math.random()<.014){const A=w.M.get(pick(q.m)),o=A&&alliesOf(w,A).filter(b=>era(b)>=3&&era(A)>=3&&capD(A,b)<34).sort((x,y)=>capD(A,x)-capD(A,y))[0];if(o&&A.tr.co+o.tr.co>.9)fusiona(w,A,o)}}
 for(const c of w.civs){if(!c.alive||era(c)<1||!c.cities.length||c.dom||Math.random()>.05+c.tr.co*.05)continue;const mine=alOf(w,c.id);if(mine&&mine.m.length>=5)continue;const en=(w.gu||[]).filter(g=>g.a===c.id||g.b===c.id).map(g=>g.a===c.id?g.b:g.a),
   L=c.cont.map(i=>w.M.get(i)).filter(o=>o&&o.alive&&o.cities.length&&era(o)>=1&&!o.dom&&!atWar(w,c.id,o.id)&&!allied(w,c.id,o.id)&&capD(c,o)<48&&!(alOf(w,o.id)&&alOf(w,o.id).m.length>=5));if(!L.length)continue;
   const sc=o=>(treatyWith(w,c.id,o.id)?.35:0)+(en.some(i=>atWar(w,i,o.id))?.6:0)+(o.tr.co-.5)*.5+(c.rel&&o.fe&&c.fe&&o.fe.s===c.fe.s?.2:0)+rel(w,c,o)*.4-capD(c,o)*.008,o=L.sort((a,b)=>sc(b)-sc(a))[0];if(Math.random()<sc(o))sealAlly(w,c,o,en.some(i=>atWar(w,i,o.id))?'frente a un enemigo común':'')}}
// quien gana de sobra se queda con lo poco que le queda al otro
function anexa(w,A,B){if(!A.alive||!B.alive||!B.cities.length)return false;if(B.cities.length>(A.dom?4:1)||Math.random()>(A.dom?.95:.4))return false;fusiona(w,A,B,'anexion');return true}
// el jugador (o su propia ambición) los lanza a conquistarlo todo
function ambicion(w,c,on=1){c.dom=on?1:0;if(!on)return;if(alOf(w,c.id))leaveAlly(w,c,'para gobernar solos');clog(w,c,'Juraron que el mundo entero va a ser suyo');wlog(w,`Los ${c.name} quieren conquistar el mundo`,c);const o=c.cont.map(i=>w.M.get(i)).filter(o=>o&&o.alive&&o.cities.length&&!atWar(w,c.id,o.id)).sort((a,b)=>capD(c,a)-capD(c,b))[0];if(o)declareWar(w,c,o,'para conquistar el mundo')}
function domTick(w){for(const c of w.civs){if(!c.alive||!c.dom||w.tk%8!==c.id%8)continue;const n=(w.gu||[]).filter(g=>g.a===c.id||g.b===c.id).length;if(n>=3)continue;const o=alive(w).filter(o=>o!==c&&o.cities.length&&!atWar(w,c.id,o.id)).sort((a,b)=>capD(c,a)-capD(c,b))[0];if(o){contact(w,c,o);if(w.tru)delete w.tru[pk(c.id,o.id)];declareWar(w,c,o,'para conquistar el mundo')}}}
// un pueblo sin ciudades funda otra o se suma al vecino
function sinTecho(w){for(const c of w.civs){if(!c.alive||c.cities.length||!c.t.length)continue;const j=c.t.find(i=>canUrb(w,i)&&siteFree(w,i));if(j!=null&&c.pop>8&&Math.random()<.5&&found(w,c,j))continue;const m=new Map();for(const i of c.t)for(const k of nb(i)){const o=w.own[k];if(o>=0&&o!==c.id)m.set(o,(m.get(o)||0)+1)}const b=[...m].sort((x,y)=>y[1]-x[1])[0],o=b&&w.M.get(b[0]);if(o&&o.alive&&o.cities.length){for(const i of c.t.slice())claim(w,o,i,1);o.pop+=c.pop;wlog(w,`Los últimos ${c.name} se fueron a vivir con los ${o.name}`,o)}else for(const i of c.t)w.own[i]=-1;c.t=[];c.pop=0;c.alive=0;w._hb=null}}
// cuando un pueblo que lo tenía todo trasciende, algunos eligen quedarse y la historia vuelve a empezar
function herederos(w){const H0=w.hed;
 // la tierra de los que se fueron queda libre: sus ciudades son ruinas que otros pueden volver a poblar
 if(w.tk%20===0&&!H0)for(const c of w.civs)if(c.trans&&(c.t.length||c.cities.length)){c.tt=c.tt||w.tk;if(w.tk-c.tt<150)continue;for(let i=0;i<N;i++)if(w.own[i]===c.id)w.own[i]=-1;c.t=[];w.ru=w.ru||[];for(const q of c.cities)if(!w.ru.some(k=>k.i===q.i))w.ru.push({i:q.i,c:c.id,n:q.n});if(w.ru.length>40)w.ru.splice(0,w.ru.length-40);c.cities=[];w._hb=null;if(typeof ownT!=='undefined')ownT=9}
 if(!H0){const c=w.civs.find(c=>c.trans&&!c.hed&&c.cities.length);if(c&&alive(w).filter(o=>o.cities.length).length<4){c.hed=1;w.hed={c:c.id,t:w.tk+70}}return}if(w.tk<H0.t)return;w.hed=null;const c=w.M.get(H0.c);if(!c||!c.cities.length)return;const L=c.cities.slice().sort(()=>Math.random()-.5).slice(0,9),N0=[];
 for(const q of L){const nc=newCiv(w,c);nc.tech=c.tech.filter(k=>T[k][1]<=2);nc.goal=null;nc.rel='';nc.faith=.3;nc.pop=60+Math.random()*140;nc.gv={t:'cacicazgo',y:w.year,n:0,l:null,h:[]};nc.cities=[q];N0.push(nc);for(const i of c.t.slice())if(dist(i,q.i)<=5&&w.own[i]===c.id)claim(w,nc,i,1);if(w.own[q.i]!==nc.id)claim(w,nc,q.i,1);for(const i of nc.t)if(w.ub[i]){w.ub[i]=Math.random()<.55?0:Math.min(2,w.ub[i]);w.ue[i]=2}clog(w,nc,`Eligieron quedarse cuando los ${c.name} se fueron. Olvidaron casi todo y vuelven a empezar.`);
  const z=zones.get(q.i);if(z&&z.w===w){z.cid=nc.id;z.ghost=0;z.asc=0;z.fest=0;if(S.sc)delete S.sc[z.key];if(z.live){const P0=Z;Z=z;z.ppl=[];z.bld=[];for(const s of z.slots)s.u=0;sync(w,nc,1);initPeople(nc);lifeInit(nc);z.gov={l:null,tyr:0,un:0,since:0};govEnter(w,nc);navBuild();Z=P0;if(z===Z)sel=nc.id}else dropZone(z)}else if(S.sc)delete S.sc[zKey(w,q.i)]}
 for(const i of c.t)if(w.own[i]===c.id)w.own[i]=-1;c.t=[];w.ru=w.ru||[];for(const q of c.cities)if(!L.includes(q)&&!w.ru.some(k=>k.i===q.i))w.ru.push({i:q.i,c:c.id,n:q.n});if(w.ru.length>40)w.ru.splice(0,w.ru.length-40);c.cities=[];w._hb=null;lazoV++;if(typeof ownT!=='undefined')ownT=9;w.dom=null;wlog(w,`Los que no quisieron irse con los ${c.name} vuelven a empezar: nacen ${N0.length} pueblos entre las ruinas`,N0[0]);news_('pais','La historia vuelve a empezar',`Nacen ${N0.length} pueblos entre las ruinas de los ${c.name}`,{w,ci:N0[0].cities[0].i,c:N0[0]})}
// los imperios enormes a veces se parten en varios países de golpe
function colapso(w){const c=alive(w).filter(c=>!c.dom&&c.cities.length>7).sort((a,b)=>b.t.length-a.t.length)[0];if(!c||parte(w,c)<.45||Math.random()>({dictadura:.022,imperio:.02,absoluta:.016,planeta:.003}[gvOf(c).t]||.008)*(1+(c.cor||0)*2.6))return;const n=Math.min(6,3+(c.cities.length/14|0)),L=c.cities.slice(1).sort(()=>Math.random()-.5).slice(0,n);let k=0;const N0=c.name;for(const q of L)if(separa(w,c,q,'caida'))k++;if(k){const t=`Se parte el país de los ${N0}: nacen ${k} países nuevos`;wlog(w,t,c);news_('pais',`Cae el dominio de los ${N0}`,`${k} regiones se declaran independientes el mismo día`,{w,ci:c.cities[0].i,c})}}
// ---- órdenes habladas sobre el mundo ----
const vecCerca=(w,c,f)=>c.cont.map(i=>w.M.get(i)).filter(o=>o&&o.alive&&o.cities.length&&(!f||f(o))).sort((a,b)=>capD(c,a)-capD(c,b));
function vozMundo(t,c,w,q){const{all,say,respond}=q,oc=w.civs.find(o=>o!==c&&o.alive&&t.includes(' '+norm(o.name).trim()+' ')),sp=townSpeaker();
 if(/(conquist|domin|goberna|tomen|tomar|duen).*(todo el mundo|el mundo entero|el planeta|al mundo|el mundo|todo el planeta)/.test(t)){ambicion(w,c);respond(all.filter(a=>a.age>=14),'obey');return true}
 if(/(no conquist|dejen de conquist|basta de conquist|ya no conquist)/.test(t)){c.dom=0;respond(all,'obey');return true}
 if(/(rompan|rompe|terminen|dejen|salgan|abandonen).*(alianza|liga|pacto|union)/.test(t)){if(leaveAlly(w,c,`por voluntad de ${S.god}`))respond(all,'obey');else say(sp,'No estamos en ninguna alianza.');return true}
 if(/(alianza|aliense|aliate|alien se|aliad)/.test(t)){const o=oc||vecCerca(w,c,o=>!allied(w,c.id,o.id))[0];if(!o){say(sp,'No conocemos a nadie más con quien aliarnos.');return true}if(allied(w,c.id,o.id)){say(sp,`Ya somos aliados de los ${o.name}.`);return true}if(sealAlly(w,c,o,`por voluntad de ${S.god}`))say(sp,`Mandamos a decirles a los ${o.name} que desde hoy pelean con nosotros.`);else say(sp,'La alianza ya es demasiado grande.');return true}
 if(/( unanse|fusion|un solo pais|una sola nacion|un mismo pais|sean uno)/.test(t)&&!/unanse a la fiesta/.test(t)){const o=oc||alliesOf(w,c).sort((a,b)=>capD(c,a)-capD(c,b))[0]||vecCerca(w,c)[0];if(!o){say(sp,'No hay con quién unirse.');return true}const a=c.name,r=fusiona(w,c,o,'pedido');if(r){sel=r.id;say(townSpeaker()||sp,`Los ${a} y los ${o.uni===r.id&&o!==r?o.name:'vecinos'} ahora somos los ${r.name}.`)}return true}
 if(/(independ|nuevo pais|pais nuevo|otro pais|separense|separ[ae]te|que se separe)/.test(t)){const ct=c.cities.find(k=>t.includes(' '+norm(k.n).trim()+' '))||(!isCap(c,Z.ci)?c.cities.find(k=>k.i===Z.ci):null)||c.cities.slice(1).sort((a,b)=>habQ(w,c,b)-habQ(w,c,a))[0];if(!ct){say(sp,'Tenemos una sola ciudad. No hay de quién separarse.');return true}const old=c.name,n=separa(w,c,ct,'pedido');if(n)say(townSpeaker()||sp,`${ct.n} ya no es de los ${old}. Nacen los ${n.name}.`);return true}
 if(/(agrand|expand|crezca|extiend|mas (barrios|casas|edificios)|construyan mas|llenen (todo|el mundo|la tierra)|ciudad(es)? mas grande)/.test(t)){const todo=/(todo|mundo|sin parar|infinit)/.test(t);if(todo)c.ux=1;const g=urbBoost(w,c,Z.ci,todo?60:22);respond(all.filter(a=>a.age>=14),'obey');vsay('Mundo',g.length?`${Z.city.n} crece: ${g.length} manzanas nuevas.`:'Ya no queda lugar cerca para construir.');return true}
 return false}
// preguntas sobre el mundo
function answerMundo(t,c,w){if(/(quien|quienes).*(murio|murieron|fallecio)/.test(t)){const G=Z.graves.slice(-3).reverse();return G.length?`${G[0].name}, ${/^(vejez|enfermedad)$/.test(G[0].cause)?'de '+G[0].cause:G[0].cause}. Tenía ${G[0].age} años.${G[1]?` Antes, ${G.slice(1).map(g=>g.name).join(' y ')}.`:''}`:'Nadie, por suerte.'}if(/(aliad|alianza)/.test(t)){const q=alOf(w,c.id),A=alliesOf(w,c);return q?`Somos parte de ${q.n}, con los ${A.map(o=>o.name).join(', los ')}.`:'No tenemos aliados.'}
 if(/(cuantos (son|somos|viven|hay)|cuanta gente|poblacion|habitantes)/.test(t))return`En ${Z.city.n} vivimos ${nf_(habQ(w,c,Z.city))}. En todo el país somos ${nf_(habC(w,c))}.`;
 if(/(cuanto del mundo|que parte del mundo|dominamos|quien domina)/.test(t)){const b=alive(w).sort((x,y)=>y.t.length-x.t.length)[0];return`Tenemos el ${Math.round(parte(w,c)*100)}% de la tierra.${b&&b!==c?` Los ${b.name} tienen el ${Math.round(parte(w,b)*100)}%.`:' Nadie tiene más.'}`}return null}
function paisPoder(id,w,c){const G=`por voluntad de ${S.god}`;if(id==='alianza'){const o=vecCerca(w,c,o=>!allied(w,c.id,o.id))[0];if(!o||!sealAlly(w,c,o,G))toast('No hay con quién aliarse.');return true}
 if(id==='union'){const o=alliesOf(w,c).sort((a,b)=>capD(c,a)-capD(c,b))[0]||vecCerca(w,c)[0];const r=o&&fusiona(w,c,o,'pedido');if(r)sel=r.id;else toast('No hay con quién unirse.');return true}
 if(id==='independencia'){const q=c.cities.find(q=>q.i===Z.ci&&q!==c.cities[0])||c.cities[1];if(!q||!separa(w,c,q,'pedido'))toast('Tienen una sola ciudad.');return true}
 if(id==='conquista'){ambicion(w,c);toast(`Los ${c.name} van por todo.`);return true}return false}
