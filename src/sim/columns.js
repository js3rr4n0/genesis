// Lo que se mueve entre ciudades: ejércitos, colonos, caravanas y embajadas. También las guerras y sus batallas.
const COLN={guerra:'Ejército',colonos:'Colonos',caravana:'Caravana',embajada:'Embajada',peregrinos:'Peregrinos',refugiados:'Refugiados',escaramuza:'Combate en la frontera'};
const COLSP={guerra:21,colonos:14,caravana:13,embajada:17,peregrinos:12,refugiados:12};
const colSave=w=>(w.cols||[]).filter(q=>q.k!=='escaramuza').map(({P,ps,...q})=>q);
const news_=(k,t,s,o={})=>{if(o.w){if(!o.eco)o.eco=ecoDe(k,o);cronNews(k,t,s,o)}if(typeof news==='function')news(k,t,s,o)};
const curW=w=>w===cw()&&view==='scene';
function atWar(w,a,b){return(w.gu||[]).find(g=>g.a===a&&g.b===b||g.a===b&&g.b===a)}
const pk=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
function addCol(w,o){w.cols=w.cols||[];w.cid_=(w.cid_||0)+1;const q={id:w.cid_,d:0,st:'marcha',t:0,...o};w.cols.push(q);return q}
function colPath(w,q){if(q.P)return q.P;const P=pathPts(w,q.a,q.b,!!q.sea);if(P)Object.defineProperty(q,'P',{value:P,enumerable:false,writable:true});return P}
const colPos=(w,q)=>{if(q.k==='escaramuza')return{x:q.x,y:q.y,a:q.id,w:0};const P=colPath(w,q);return P?posOn(P,q.d):null};
// fundación de ciudades: los colonos salen de la ciudad más cercana y caminan hasta el lugar
function maybeCity(w,c,j){if(Math.random()<.4){const r=ruinSite(w,j);if(r!=null&&(w.own[r]<0||w.own[r]===c.id))j=r}if((w.st||[]).length>240&&!w.st.includes(j)||Math.random()>.3||w.terr[j]===7||w.terr[j]===9||!siteFree(w,j)||(w.cols||[]).some(q=>q.k==='colonos'&&dist(q.b,j)<8))return;sendSettlers(w,c,j)}
function sendSettlers(w,c,j,who){let b=null,bd=1e9;for(const q of c.cities){const d=dist(q.i,j);if(d<bd){bd=d;b=q}}if(!b||!curW(w)||bd>40||(w.cols||[]).filter(q=>q.k==='colonos').length>7)return found(w,c,j);
 const q=addCol(w,{k:'colonos',c:c.id,o:c.id,a:b.i,b:j,n:5+Math.random()*4|0,sea:has(c,12)?1:0,who:who||null});if(!colPath(w,q)){w.cols.pop();return found(w,c,j)}clog(w,c,`Un grupo de colonos salió de ${b.n} a buscar tierras nuevas`);return q}
function found(w,c,j,who){if(!c.alive||!siteFree(w,j)||w.own[j]>=0&&w.own[j]!==c.id)return false;if(w.own[j]<0)claim(w,c,j,1);for(const k of nb(j))if(w.own[k]<0&&w.terr[k]>=2&&w.terr[k]<9)claim(w,c,k,1);
 const n=nm(2);c.cities.push({i:j,n,y:Math.round(w.year)});if((w.ru||[]).some(q=>q.i===j)||zones.has(j)){w.ru=(w.ru||[]).filter(q=>q.i!==j);if(S.sc)delete S.sc[zKey(w,j)];const z=zones.get(j);if(z&&z.w===w&&z!==Z){z.live=z.lived=false;dropZone(z)}}addSite(w,j);clog(w,c,`Fundaron la ciudad de ${n}`+(who?`, guiados por ${who}`:''));if(curW(w)&&typeof globeOwn==='function')ownT=9;
 news_('fundacion',`Nace ${n}`,`Colonos de los ${c.name} fundan una ciudad nueva`,{w,ci:j,c,min:1});return true}

// ---- guerras ----
const WWHY=(w,a,b)=>{const g=a.gv||{t:'tribu'};if(g.t==='dictadura'||g.t==='imperio')return'para agrandar sus dominios';if(a.rel&&!b.rel&&a.tr.sp>.55)return'para imponer su fe';if(a.pop>a.cap*.9)return'porque ya no les alcanza la tierra';return pick(['por las tierras de la frontera','por una vieja ofensa','por el control de los caminos','por la comida y la madera'])};
function warWill(c){const t=c.gv?c.gv.t:'tribu';return{democracia:.3,planeta:.05,parlamento:.45,republica:.8,consejo:.5,imperio:1.8,dictadura:2,junta:2,absoluta:1.3,teocracia:1.1}[t]||1}
function declareWar(w,a,b,why){w.gu=w.gu||[];if(a===b||!a.alive||!b.alive||atWar(w,a.id,b.id)||w.gu.length>(a.dom?16:11))return null;if(allied(w,a.id,b.id))leaveAlly(w,a,`para atacar a los ${b.name}`);w.tru=w.tru||{};delete w.tru[pk(a.id,b.id)];
 {const t=treatyWith(w,a.id,b.id);if(t)breakTreaty(w,t,'por la guerra')}why=why||WWHY(w,a,b);const g={a:a.id,b:b.id,n:0,ex:0,why,la:0,wa:0,wb:0};w.gu.push(g);wlog(w,`Guerra: los ${a.name} atacan a los ${b.name} ${why}`,a);clog(w,a,`Le declararon la guerra a los ${b.name} ${why}`);clog(w,b,`Los ${a.name} les declararon la guerra ${why}`);
 const ci=a.cities[0]&&a.cities[0].i;news_('guerra',`Los ${a.name} van a la guerra`,`Atacan a los ${b.name} ${why}`,{w,ci,c:a,o:b});
 for(const z of zones.values())if(z.live&&(z.cid===a.id||z.cid===b.id))z.warT=1;lazoV++;if(!/aliados/.test(why))alCall(w,a,b);return g}
function peace(w,g,how){lazoV++;const a=w.M.get(g.a),b=w.M.get(g.b);w.gu.splice(w.gu.indexOf(g),1);w.tru=w.tru||{};w.tru[pk(g.a,g.b)]=(w.tk||0)+110;w.cols=(w.cols||[]).filter(q=>!(q.k==='guerra'&&(q.c===g.a&&q.o===g.b||q.c===g.b&&q.o===g.a)));
 if(!a||!b||!a.alive||!b.alive)return;const win=g.wa>g.wb?a:g.wb>g.wa?b:null;if(win&&how!=='paz'&&Math.abs(g.wa-g.wb)>=1.5&&anexa(w,win,win===a?b:a))return;const t=win?`Los ${win.name} ganaron la guerra contra los ${(win===a?b:a).name}`:`Los ${a.name} y los ${b.name} firmaron la paz`;wlog(w,t,win||a);clog(w,a,t);clog(w,b,t);
 news_('paz',win?`Victoria de los ${win.name}`:'Se firma la paz',t,{w,ci:(win||a).cities[0]&&(win||a).cities[0].i,c:win||a,o:win===b?a:b,min:1});{const z=zones.get((win||a).cities[0]&&(win||a).cities[0].i);if(z&&z.w===w)actoCola(z,'firma',{o:win===b?a:b,t:'paz'})}const lose=win&&(win===a?b:a);if(lose)for(const z of zones.values())if(z.live&&z.cid===lose.id&&z.gov){z.gov.un=Math.min(1,(z.gov.un||0)+.28);z.gov.why='perdieron la guerra'}}
function launch(w,A,B){let best=null,bd=60;for(const p of A.cities)for(const q of B.cities){const d=dist(p.i,q.i);if(d<bd){bd=d;best=[p,q]}}if(!best)return null;const sea=has(A,12)?1:0,e=era(A),n=Math.min(18,7+e+Math.log2(1+A.pop/200)|0);
 if(!curW(w)){siege(w,A,B,best[1],pow(A),null);return null}
 const q=addCol(w,{k:'guerra',c:A.id,o:B.id,a:best[0].i,b:best[1].i,n,m:0,s:pow(A),sea,to:best[1].n});if(!colPath(w,q)){w.cols.pop();return null}A.pop*=.985;clog(w,A,`Un ejército salió de ${best[0].n} hacia ${best[1].n}`);return q}
// resultado de un asalto
function siege(w,A,B,city,str,q){if(!A.alive||!B.alive||!B.cities.includes(city))return false;const def=pow(B)*(city===B.cities[0]?1.35:1.05)*(.6+Math.random()*.8),win=str*(.6+Math.random()*.8)>def,g=atWar(w,A.id,B.id);
 if(g){g.ex+=.13;if(win){if(g.a===A.id)g.wa++;else g.wb++}else{if(g.a===A.id)g.wb+=.6;else g.wa+=.6}}
 if(win){takeCity(w,A,B,city)}else{A.pop*=.94;B.pop*=.98;clog(w,A,`Fueron rechazados en ${city.n} por los ${B.name}`);clog(w,B,`Defendieron ${city.n} del ataque de los ${A.name}`);wlog(w,`Los ${B.name} defendieron ${city.n} de los ${A.name}`,B)}
 return win}
function takeCity(w,A,B,city){const cap=city===B.cities[0];if(cap)relToma(w,A,B);const near=B.t.filter(i=>dist(i,city.i)<=(A.dom?7:4)&&B.cities.every(k=>k===city||dist(i,k.i)>=dist(i,city.i)));claim(w,A,city.i,1);for(const i of near)if(i!==city.i&&w.own[i]===B.id)claim(w,A,i,1);
 A.conq=(A.conq||0)+1;clog(w,A,`Conquistaron ${city.n}, ${cap?'la capital':'ciudad'} de los ${B.name}`);clog(w,B,`Perdieron ${city.n} ante los ${A.name}`);wlog(w,`Los ${A.name} tomaron ${city.n}, ${cap?'la capital':'una ciudad'} de los ${B.name}`,A);
 if(cap&&B.cities.length)clog(w,B,`Mudaron su capital a ${B.cities[0].n}`);if(typeof ownT!=='undefined')ownT=9;
 if(!B.cities.length&&B.t.length<4){B.alive=0;B.t.slice().forEach(i=>claim(w,A,i,1));wlog(w,`Los ${B.name} fueron conquistados por los ${A.name}`,A);clog(w,B,`Fueron conquistados por los ${A.name}`)}
 const z=zones.get(city.i);if(z&&z.w===w)onConquest(w,z,A,B)}
function onConquest(w,z,A,B){const pz=Z;z.cid=A.id;z.conqT=30;if(sel===B.id&&pz===z)sel=A.id;if(!z.live)return;Z=z;const G=Z.gov,L=byId(G.l);
 Z.ppl.forEach(a=>{a.mood-=.6;if(!a.in&&rnd()<.5)a.bub={t:pick([`Ahora mandan los ${A.name}…`,'¿Qué va a ser de nosotros?','¡Nunca nos rendiremos!','Al menos terminó la guerra']),l:4}});
 for(const b of Z.bld)if(!FLAT[b.ty]&&b.prog>=1&&rnd()<.16)prende(b,.12);
 if(L){bio(L,`perdió ${Z.city.n} ante los ${A.name}`);if(rnd()<.4)die(L,`ejecutad${gx(L,'o','a')} por los ${A.name}`);else{G.l=null;L.mood-=1}}
 G.l=null;G.m=null;G.tyr=0;G.un=.35;G.why=`los gobiernan los ${A.name}`;Z.reb=null;Z.riot=null;Z.el=null;evt(w,A,`Los ${A.name} conquistaron la ciudad`,0);Z=pz}
function warsStep(w){w.gu=w.gu||[];for(const g of w.gu.slice()){const a=w.M.get(g.a),b=w.M.get(g.b);if(!a||!b||!a.alive||!b.alive){w.gu.splice(w.gu.indexOf(g),1);continue}const dm=a.dom||b.dom;g.n++;g.ex+=dm?.002:.006;const act=(w.cols||[]).filter(q=>q.k==='guerra'&&(q.c===g.a&&q.o===g.b||q.c===g.b&&q.o===g.a)).length;
  if(g.ex>=(dm?1.9:1)&&!act||g.n>400){peace(w,g);continue}
  if(g.n===2||g.n-g.la>(dm?11:26)&&act<(dm?3:2)){g.la=g.n;const pa=pow(a),pb=pow(b),A=a.dom&&Math.random()<.8?a:b.dom&&Math.random()<.8?b:Math.random()<pa/(pa+pb+.01)*.9+(g.n===2?.5:0)?a:b;launch(w,A,A===a?b:a)}}}
// combate chico en la frontera cuando cambia de dueño una casilla
function skirmish(w,A,B,j){if(!curW(w)||(w.cols||[]).filter(q=>q.k==='escaramuza').length>3||Math.random()>.3)return;const x=tileX(j)+(Math.random()-.5)*20,y=tileY(j)+(Math.random()-.5)*20;if(fieldH(x,y)<.4)return;addCol(w,{k:'escaramuza',c:A.id,o:B.id,x,y,n:3+Math.random()*3|0,m:3,t:9,st:'batalla',T:9})}

// ---- avance ----
function colsStep(w,sd){if(!w.cols)w.cols=[];if(!(sd>0)||!w.cols.length)return;fieldUse(w);
 for(const q of w.cols.slice()){const A=w.M.get(q.c),B=w.M.get(q.o);if(!A||!A.alive||(q.k==='guerra'&&(!B||!B.alive))){w.cols.splice(w.cols.indexOf(q),1);continue}
  if(q.st==='batalla'){q.t-=sd;if(q.k==='guerra'&&!q.vs){const z=zones.get(q.b);if(z&&z.live&&!z.siege&&q.t>2)z.siege={id:q.id,t:q.t}}q.hit=(q.hit||0)+sd;if(q.hit>1.6&&q.n+q.m>3){q.hit=0;if(Math.random()<.5){if(q.n>1)q.n--}else if(q.m>1)q.m--}
   if(q.t<=0){w.cols.splice(w.cols.indexOf(q),1);if(q.k==='escaramuza')continue;
    if(q.vs){const v=w.cols.find(x=>x.id===q.vs);if(v){const a=q.s*(.6+Math.random()*.8)>v.s*(.6+Math.random()*.8),W1=a?q:v,L1=a?v:q;W1.n=Math.max(3,W1.n);W1.s*=.7;W1.st='marcha';W1.vs=0;if(W1===q)w.cols.push(q);w.cols=w.cols.filter(x=>x!==L1);const cw1=w.M.get(W1.c),cl=w.M.get(L1.c),g=atWar(w,W1.c,L1.c);if(g){g.ex+=.12;if(g.a===W1.c)g.wa++;else g.wb++}cl.pop*=.95;wlog(w,`Los ${cw1.name} vencieron a los ${cl.name} en campo abierto`,cw1)}continue}
    const city=B&&B.cities.find(k=>k.i===q.b);if(!city)continue;const win=siege(w,A,B,city,q.s,q);news_(win?'conquista':'defensa',win?`Cayó ${city.n}`:`${city.n} resiste`,win?`Los ${A.name} tomaron la ciudad de los ${B.name}`:`Los ${B.name} rechazaron al ejército de los ${A.name}`,{w,ci:city.i,c:win?A:B})}
   continue}
  const P=colPath(w,q);if(!P){w.cols.splice(w.cols.indexOf(q),1);continue}const L=P[P.length-1][3],end=q.k==='guerra'?L-64:q.k==='colonos'?L-12:L-60,p=posOn(P,q.d);q.d+=COLSP[q.k]*sd*(p.w?1.7:1);
  if(q.k==='guerra'){for(const v of w.cols)if(v!==q&&v.k==='guerra'&&v.st==='marcha'&&v.c===q.o&&v.o===q.c){const r=colPos(w,v);if(r&&Math.hypot(r.x-p.x,r.y-p.y)<60){q.st='batalla';q.t=11;q.T=11;q.m=v.n;q.vs=v.id;v.st='choque';v.t=99;news_('batalla','Choque de ejércitos',`Los ${A.name} y los ${B.name} se enfrentan en campo abierto`,{w,x:p.x,y:p.y,c:A,o:B});break}}}
  if(q.st==='choque'){q.d-=COLSP[q.k]*sd;q.t-=sd;if(!w.cols.some(x=>x.vs===q.id))q.st='marcha';continue}
  if(q.d>=end){
   if(q.k==='colonos'){w.cols.splice(w.cols.indexOf(q),1);if(!found(w,A,q.b,q.who))clog(w,A,'Los colonos no encontraron dónde quedarse y volvieron')}
   else if(q.k==='guerra'){const city=B.cities.find(k=>k.i===q.b);if(!city||!atWar(w,q.c,q.o)){w.cols.splice(w.cols.indexOf(q),1);continue}q.st='batalla';q.t=q.T=15;q.m=Math.max(4,Math.min(16,5+era(B)+Math.log2(1+B.pop/250)|0));const z=zones.get(q.b);if(z&&z.live){z.siege={id:q.id,t:15}}news_('batalla',`Asalto a ${city.n}`,`El ejército de los ${A.name} llegó a las puertas de la ciudad`,{w,x:p.x,y:p.y,ci:q.b,c:A,o:B})}
   else{w.cols.splice(w.cols.indexOf(q),1);if(q.k==='peregrinos')pereLlegan(w,q,A,B);else if(q.k==='refugiados')void 0;else if(q.k==='caravana'){const z=zones.get(q.b);if(z&&z.live){z.stock.food=Math.min(60+z.ppl.length*6,z.stock.food+10);z.stock.wood=Math.min(120,z.stock.wood+4);const P0=Z;Z=z;for(const a of z.ppl)if(a.of==='vendedor'){a.w=(a.w||0)+.6;if(q.ga&&!a.in&&!a.bub)a.bub={t:`¡Llegó ${q.ga} de los ${A.name}!`,l:3.5}}Z=P0}if(B&&B!==A){contact(w,A,B);const cd=A.tech.filter(k=>avail(B,k)&&k<35);if(cd.length&&Math.random()<.18)learn(w,B,pick(cd),A)}}
    else if(q.k==='embajada'&&B){w.tru=w.tru||{};w.tru[pk(q.c,q.o)]=(w.tk||0)+160;if(!q.jue)embPon(w,A,B);opiDos(A,B,.08);if(!sealTreaty(w,A,B))clog(w,A,`Firmaron amistad con los ${B.name}`);clog(w,B,`Recibieron a los embajadores de los ${A.name}`)}}}}}
let trT_=0;
// comercio y embajadas cerca de donde mirás
function tradeStep(w,sd,cx,cy){trT_-=sd;if(trT_>0)return;trT_=5+Math.random()*6;if((w.cols||[]).filter(q=>q.k==='caravana').length>=5)return;const L=[];for(const c of w.civs)if(c.alive&&era(c)>=1)for(const q of c.cities)if(Math.hypot(tileX(q.i)-cx,tileY(q.i)-cy)<1100)L.push([c,q]);if(!L.length)return;
 const[c,q]=pick(L),O=[];for(const o of w.civs)if(o.alive&&(o===c||c.cont.includes(o.id)&&!atWar(w,c.id,o.id)&&!sanEntre(w,c.id,o.id)&&!c.cua&&!o.cua))for(const k of o.cities)if(k!==q&&dist(k.i,q.i)<26)O.push([o,k]);if(!O.length)return;const TO=O.filter(q=>q[0]!==c&&treatyWith(w,c.id,q[0].id)),[o,k]=pick(TO.length&&Math.random()<.72?TO:O),tr=o!==c&&treatyWith(w,c.id,o.id),emb=o!==c&&!tr&&Math.random()<.3;
 const r=addCol(w,{k:emb?'embajada':'caravana',c:c.id,o:o.id,a:q.i,b:k.i,n:emb?4:3+Math.random()*3|0,sea:has(c,12)?1:0,...(tr?{ga:tr.a===c.id?tr.ga:tr.gb,gb:tr.a===c.id?tr.gb:tr.ga}:emb?{}:{ga:pick(goodsOf(w,c))||'comida'})});if(!colPath(w,r))w.cols.pop()}
