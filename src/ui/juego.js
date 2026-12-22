// Comodidad y ayudas durante el juego: una sola cola de avisos, «llevame a donde pasa algo», cámara despejada, poderes a mano, los primeros minutos y la vuelta.
document.head.insertAdjacentHTML('beforeend',`<style>
#pill{touch-action:none;overflow:hidden;box-shadow:0 4px 18px #0006;transition:transform .2s,opacity .2s;animation:jqin .28s}@keyframes jqin{from{opacity:0;transform:translate(-50%,-14px)}}
#pill b,#pill small{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#pill b{font-size:.9375rem}#pill em.jx{background:none;color:var(--mut);padding:8px 10px}#pill em{min-height:44px;display:grid;place-items:center;padding:0 14px}
#pill .jqb{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--gold);opacity:.75;transform-origin:left;animation:jqb linear forwards}@keyframes jqb{to{transform:scaleX(0)}}#pill.jp .jqb{animation-play-state:paused}
#toast{top:calc(98px + var(--st))!important}#banner{top:calc(98px + var(--st))!important}body:has(#toast.show) #pill,body:has(#toast.show) #sit,body:has(#toast.show) #banner{visibility:hidden}
#sit{display:flex;gap:6px;max-width:calc(100vw - 20px)}#sit button{min-height:44px}#sit .jn{font-size:.8125rem;color:var(--mut);font-weight:600}#sit .jqn{box-shadow:none;padding:5px 12px;flex:none}#sit .jqn b{font-size:.8125rem}
#jqC{position:absolute;right:calc(10px + var(--sr));bottom:calc(var(--nav) + 12px + var(--sb));display:flex;gap:8px;align-items:flex-end;pointer-events:none!important;z-index:1}#jqC>*{pointer-events:auto}#jqC[hidden]{display:none}
#jqC button{position:relative;width:50px;height:50px;min-height:50px;border-radius:50%;padding:0;display:grid;place-items:center;background:#04161dcc}#jqC button svg{width:25px;height:25px}#jqC .bad svg{color:var(--bad)}#jqC button.on{background:var(--gold);color:#2b1d00}#jqC button.on svg{color:inherit}#jqC button em{position:absolute;right:-3px;bottom:-3px;font:600 .6875rem/17px Inter,sans-serif;background:var(--pan3);color:var(--gold);border-radius:9px;padding:0 5px}
#jqC .jqf{width:auto;min-width:60px;height:60px;border-radius:30px;background:var(--gold);color:#2b1d00;box-shadow:0 3px 14px #0007;display:flex;align-items:center;justify-content:center;gap:9px;max-width:min(64vw,250px)}#jqC .jqf svg{width:30px;height:30px}#jqC .jqf span{font-size:.875rem;font-weight:600;line-height:1.2;text-align:left;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#jqC .jqf.l{padding:0 18px 0 15px;animation:jqp 1.6s ease-in-out 3}#jqC:has(.jqf.l) button:not(.jqf){display:none}@keyframes jqp{50%{box-shadow:0 0 0 9px #ffd27633}}
#jqD{position:absolute;left:calc(10px + var(--sl));bottom:calc(var(--nav) + 12px + var(--sb));width:56px;height:56px;min-height:56px;padding:0;border-radius:50%;background:var(--pan3);box-shadow:0 0 0 3px var(--gold),0 3px 12px #0007;z-index:1}#jqD canvas{width:56px;height:56px;border-radius:50%;display:block}#ui:has(#ll:not([hidden]):not(.x)) #jqD{bottom:calc(var(--nav) + 82px + var(--sb))}
#jqM{position:absolute;left:0;top:0;width:52px;height:62px;margin:-62px 0 0 -26px;pointer-events:none!important;z-index:3;color:var(--gold);filter:drop-shadow(0 2px 5px #000a)}#jqM svg{width:52px;height:62px;animation:jqm .8s ease-in-out infinite alternate}@keyframes jqm{to{transform:translateY(-10px)}}
#elp,#mm:not(.g){bottom:calc(var(--nav) + 84px + var(--sb))}
#ui.jqt #card,#ui.jqt #res,#ui.jqt #spd,#ui.jqt #jqD,#ui.jqt #pill,#ui.jqt #sit{display:none!important}#ui.jqt #nav,#ui.jqt #bk{visibility:hidden}
#ui.jqt #tut{top:auto;bottom:calc(20px + var(--sb));width:min(94vw,420px);animation:jqt .3s}@keyframes jqt{from{opacity:0;transform:translate(-50%,16px)}}#ui.jqt.j3 #tut{bottom:calc(100px + var(--sb))}#ui.jqt #jqC{bottom:calc(22px + var(--sb))}#tut button{min-height:44px}#tut .jo{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#tut .jo button{display:grid;justify-items:center;gap:3px;padding:10px 4px;font-weight:600;font-size:.9375rem;line-height:1.15}#tut .jo svg{width:30px;height:30px;color:var(--gold)}#tut .jo .bad svg{color:var(--bad)}
#card .jqh{position:absolute;left:44px;top:46px;width:44px;height:44px;min-height:44px;background:none;color:#ffffffc0}#card .jqh svg{width:27px;height:27px;fill:#04161dcc;stroke-width:2}#card .jqh.on{background:none;color:#ff86ad}#card .jqh.on svg{fill:#ff86ad}
#aim div b em{font-style:normal;font:600 .75rem/1 Inter,sans-serif;background:#2b1d0024;border-radius:8px;padding:3px 7px;margin-left:7px;vertical-align:2px;white-space:nowrap}#aim{flex-wrap:wrap}#aim>div{flex:1 1 9.5rem}#aim>button{margin-left:auto}#aim>.jqu+button{margin-left:0}#res{flex-wrap:nowrap;max-width:calc(100vw - 24px)}#res span{flex:none;white-space:nowrap}#res .low{order:-1}#aim .jqu{background:#2b1d0026;color:#2b1d00;padding:8px 10px}
#spd button{width:46px;height:44px;min-height:44px}#shtabs button,.ch button,.sg button,.vec button,#mm .sg button,#card .ac button,#ll .ac button,.plg .ac button{min-height:44px}#card>.ib:not(.jqh){width:44px;height:44px;min-height:44px}.llm{width:46px;height:46px;min-height:46px}
#title p.jv{font-size:1rem;line-height:1.45;text-wrap:balance}
@media(max-width:374px){#spd button{width:42px}#jqC button{width:46px;height:46px;min-height:46px}#jqC{gap:6px}}
@media(orientation:landscape) and (max-height:560px){#pill{animation:none;transition:none}#banner{top:calc(10px + var(--st))!important}#toast{top:calc(64px + var(--st))!important}#jqC{right:calc(96px + var(--sr))}#jqD{bottom:12px}#ui.jqt #tut{bottom:12px;left:12px;transform:none;animation:none;width:min(52vw,420px)}#elp,#mm:not(.g){bottom:calc(84px + var(--sb))}}
</style>`);
{const u=$('ui'),mk=(t,id)=>{const e=document.createElement(t);e.id=id;e.hidden=true;u.insertBefore(e,$('sheet'));return e};mk('div','jqC');mk('button','jqD').innerHTML='<canvas></canvas>';mk('div','jqM').innerHTML='<svg viewBox="0 0 52 62"><path d="M26 58 L10 36 H20 V6 H32 V36 H42 Z" fill="currentColor" stroke="#2b1d00" stroke-width="2.5" stroke-linejoin="round"/></svg>'}
const jqCalmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- una sola cola de avisos ----------
// on: el que se ve · q: los que esperan. Lo que no entra queda en «Lo último», así no se pierde
const JA={q:[],on:null,t:0,T:0,gap:0,low:0,rec:new Map(),n:0,qt:0,lab:null,pend:null,sw:0,hold:0,ult:{}};
const jaK=s=>norm(String(s||'')).replace(/^ (hito|en [a-z]+) /,' ').trim();
const jaOcupa=()=>!!(sheetK||CINE.on||held||!$('dlg').hidden||menuOpen==='title'||tutI>=0||phoOn());
function jqPon(o){if(!o||!o.t||menuOpen==='title')return;const n=Date.now(),J=jqE();o.k=jaK(o.t);o.at=n;o.pr=o.pr||3;
 const du=[JA.on,...JA.q].find(q=>q&&q.k&&(q.k===o.k||q.k.length>9&&o.k.length>9&&(q.k.includes(o.k)||o.k.includes(q.k))));if(du){if(o.it&&!du.it&&du!==JA.on)Object.assign(du,o);return}
 if(!o.now){if(JA.rec.get(o.k)>n-3e4)return;JA.rec.set(o.k,n);if(JA.rec.size>60)JA.rec.delete(JA.rec.keys().next().value)}
 if(!o.now&&(o.pr>=5||o.it)){J.av.unshift({t:String(o.t),s:o.s?String(o.s):'',i:o.i,pr:o.pr,x:o.x==null?null:Math.round(o.x),y:o.y==null?null:Math.round(o.y),ci:o.ci,w:cw().seed,yr:Math.round(cw().year),ts:n+(JA.n++%900)/1000,per:o.per?1:0});if(J.av.length>14)J.av.length=14;o.ts=J.av[0].ts}
 if(o.now){if(JA.on)jaCierra();jaMuestra(o);return}
 if(o.pr<(speed===3?6:speed===2?4:0))return;if(o.pr<5&&!o.hito){if(n-JA.low<9000)return;JA.low=n}
 JA.q.push(o);JA.q.sort((a,b)=>b.pr-a.pr);if(JA.q.length>3)JA.q.length=3}
function jaMuestra(o){JA.on=o;JA.t=0;JA.qt=0;JA.lab=null;const va=o.it||o.fn||o.per||o.x!=null;JA.T=o.T||(va?6.5:clamp(2.2+(o.t.length+(o.s||'').length)*.042,3,6));$('sit').hidden=true;
 if(o.era){bann0(o.t,'era');JA.T=4.6;return}
 const e=$('pill');pillO=o.it||null;pillT=performance.now();e.style.transform='';e.style.opacity='';e.classList.remove('jp');
 e.innerHTML=`${ic(o.i||'star')}<span><b>${esc(o.t)}</b>${o.s?`<small>${esc(o.s)}</small>`:''}${o.eco?`<small class="eco">${ic('hand')}${esc(o.eco)}</small>`:''}</span>${va?`<em>${o.btn||'Ver'}</em>`:'<em class="jx" aria-hidden="true">✕</em>'}<i class="jqb" style="animation-duration:${JA.T}s"></i>`;e.hidden=true;void e.offsetWidth;e.hidden=false;jqHud()}
function jaCierra(){const o=JA.on;JA.on=null;JA.gap=4;$('pill').hidden=true;if(o&&o.era)$('banner').classList.remove('show');uiSit();jqHud()}
pill=function(it){if(!it)return;const P=it.P;if(it.pr>=7&&!JA.on&&!jaOcupa())sfx(it.sfx,.5);jqPon({t:it.t,s:it.s,i:it.ic,pr:it.pr,it,eco:it.o&&it.o.eco,x:P?P[0]:null,y:P?P[1]:null,ci:it.o&&it.o.ci})};
const bann0=banner;banner=function(t,k){if(!t)return;t=String(t);if(Z&&view==='scene')t=t.replace(`En ${Z.city.n}: `,'');t=t[0].toUpperCase()+t.slice(1);if(k==='era')jqPon({t,era:1,pr:8});else if(k==='hito'){const T0=t.replace(/^Hito: /,'');const h=HITOS.find(h=>h[1]===T0);if(h&&!h[3])jqRec(`«${T0}», por primera vez.`,'star');jqPon({t:T0,s:h?h[2]:'',i:'star',pr:4,hito:1})}else jqPon({t,i:'talk',pr:3})};
{const t0=toast;toast=function(m){if(JA.mudo){lastToast=String(m);return}t0(m)}}
{const pg0=pillGo;pillGo=function(){if(JA.sw>performance.now())return;const o=JA.on;if(!o)return pg0();jaCierra();JA.gap=1.6;if(o.ts){const a=jqE().av.find(a=>a.ts===o.ts);if(a)a.v=1}if(o.it){pillO=o.it;pg0()}else if(o.fn)o.fn();else if(o.per)jqIrP();else if(o.x!=null)jqIrA(o)}}
// descartar con el dedo: para arriba o para los costados
{const e=$('pill');let x0=0,y0=0,on=0;const mv=(x,y)=>{e.style.transform=`translate(calc(-50% + ${x}px),${Math.min(6,y)}px)`;e.style.opacity=String(clamp(1-Math.max(Math.abs(x)/190,-y/90),.15,1))};
 e.addEventListener('pointerdown',v=>{x0=v.clientX;y0=v.clientY;on=1;JA.hold=1;e.classList.add('jp');try{e.setPointerCapture(v.pointerId)}catch(_){}});e.addEventListener('pointermove',v=>{if(on&&Math.hypot(v.clientX-x0,v.clientY-y0)>7){e.style.transition='none';mv(v.clientX-x0,v.clientY-y0)}});
 const up=v=>{if(!on)return;on=0;JA.hold=0;e.style.transition='';e.classList.remove('jp');const dx=v.clientX-x0,dy=v.clientY-y0;if(Math.abs(dx)>44||dy<-20){JA.sw=performance.now()+400;e.style.opacity=0;jaCierra();sfx('cerrar',.5);buzz(8)}else{if(Math.hypot(dx,dy)>12)JA.sw=performance.now()+400;e.style.transform='';e.style.opacity=''}};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
// situaciones y avisos sin leer, en un renglón
const jaNuevos=()=>{const J=jqE(),w=cw();return J.av.filter(a=>a.ts>(J.avs||0)&&!a.v&&a.pr>=7&&a.w===w.seed).length};
uiSit=function(){const e=$('sit'),w=cw();if(!w)return;const L=(w.sit||[]).filter(s=>w.M.get(s.c)),un=jaNuevos(),on=(L.length||un)&&menuOpen!=='title'&&!sheetK&&!tool&&!spawnMode&&tutI<0&&!CINE.on&&!JA.on&&!phoOn();if(!on){e.hidden=true;return}e.hidden=false;e.classList.toggle('g',view!=='scene');const s=sitPrio(w,L)[0],D=s&&SIT[s.k];
 put_(e,`${s?`<button data-go="sucesos" class="${D.mal?'m':''}${s.mano||s.cl?' h':''}">${ic(D.i)}<span>${esc(D.t(s,w.M.get(s.c),s.o!=null?w.M.get(s.o):null))}</span>${L.length>1?`<b class="jn">+${L.length-1}</b>`:''}</button>`:''}${un?`<button data-go="sucesos" class="jqn" aria-label="${un} avisos sin leer">${ic('mail')}<b>${un}</b></button>`:''}`)};
{const suc0=sucHtml;sucHtml=function(w){const J=jqE(),L=J.av.filter(a=>a.w===w.seed),h=suc0(w);if(!L.length)return h;const x=`<h3>Lo último</h3><div class="rw">${L.map(a=>`<button data-jr="${a.ts}">${ic(a.i||'star')}<span><b>${esc(a.t)}</b><small>${a.s?esc(a.s)+' · ':''}${yr(a.yr)}</small></span><span class="r">${a.x!=null||a.per?'Ver':''}</span></button>`).join('')}</div>`,i=h.indexOf('<h3>Cómo terminaron</h3>');J.avs=Date.now()+1;return i<0?h+x:h.slice(0,i)+x+h.slice(i)}}

// ---------- ir a un lugar, a tu persona o a donde pasa algo ----------
const jqNada=()=>{selP=selB=selG=selA=selQ=selC=selU=null;follow=false};
function jqIrA(r,cb){const w=cw();if(r.w!=null&&r.w!==w.seed)return;closeSheet(1);if(CINE.on)cineEnd();tool=null;jqNada();const d=r.d||100;if(view==='scene'&&Z)flyTo(r.x,r.y,d,()=>{if(cb)cb();renderHud()});else enterAt(r.x,r.y,d,r.ci,cb);renderHud()}
function jqElige(a,d=46){if(!a||!Z.ppl.includes(a))return false;jqNada();selP=a;follow=true;cam.td=d;renderHud();return true}
function jqIrP(){const p=jqE().p;if(!p)return;const w=cw();if(p.ws!==w.seed){if(S.worlds.some(x=>x.seed===p.ws))irMundo(p.ws,()=>jqIrP());return}sfx('toque');buzz(10);const a=jqP();if(a&&view==='scene'){closeSheet(1);tool=null;jqElige(a);cam.fly=1.2;return}JA.pend={t:performance.now()+9000};jqIrA({x:tileX(p.ci),y:tileY(p.ci)+8,d:90,ci:p.ci})}
let jqU1=0;
function jqLleva(q0){const w=cw(),sc=view==='scene'&&Z;if(CINE.on)cineEnd();closeSheet(1);tool=null;JA.lab=null;JA.qt=0;let L=jqInteres(w,sc?cam.x:0,sc?cam.y:0);
 if(!sc)L.forEach(q=>q.sc+=8);const A=nearCities(w,sc?cam.x:tileX(gcTile()),sc?cam.y:tileY(gcTile()),1e9).filter(e=>!sc||e.q.i!==Z.ci).slice(0,sc?5:7);for(const e of A){const k='k'+e.q.i;if(!(JQV.v.get(k)>Date.now()-2e5))L.push({k,ty:'ciudad',sc:(sc?31:36)-Math.min(12,e.d/500),x:tileX(e.q.i),y:tileY(e.q.i)+10,t:`Así viven los ${e.c.name}`,d:105,ci:e.q.i})}
 L.sort((a,b)=>b.sc-a.sc);const q=q0&&(!q0.p||q0.p!==selP)?q0:L.find(q=>!(q.p&&q.p===selP)&&!(q.col&&q.col===selQ));if(!q){toast('Está todo en calma.');return}
 jqVisto(q);jqE().u.lleva=(jqE().u.lleva||0)+1;sfx('abrir',.7);buzz(14);if(q.ty==='noticia'){const a=jqE().av.find(a=>'n'+a.ts===q.k);if(a)a.v=1}
 const fin=()=>{if(q.z&&q.z!==Z&&q.z.live)setActive(q.z);if(q.p)jqElige(q.p,q.d);else if(q.col&&w.cols.includes(q.col)){selQ=q.col;follow=true}else if(q.an&&Z.an.includes(q.an))selA=q.an;
  if(q.ty!=='vida')jqPon({t:q.t,s:q.s,i:q.ty==='sit'?'alert':'eye',pr:6,now:1,T:q.ty==='sit'?6:3.4,...(q.ty==='sit'?{btn:'Decidir',fn:()=>openSheet('sucesos')}:{})});renderHud();tutStep('lleva')};
 jqIrA({x:q.x,y:q.y,d:q.d,ci:q.ci},fin)}
const gcTile=()=>{const x=clamp(((gc.lon+Math.PI)/6.2832%1+1)%1*W|0,0,W-1),y=clamp((.5-gc.lat/Math.PI)*H|0,0,H-1);return y*W+x};
function jqPlaza(){jqNada();sfx('toque');flyTo(X3(PX),Z3(PY+8),125);renderHud()}

// ---------- los botones del pulgar ----------
const jqVe=e=>!e.hidden&&getComputedStyle(e).display!=='none';
function jqHud(){const C=$('jqC'),D=$('jqD'),w=cw(),J=jqE(),sc=view==='scene'&&Z,ll=$('ll');$('ui').classList.toggle('jqt',tutI>=0);$('ui').classList.toggle('j3',tutI===3);
 if(!w||menuOpen==='title'||sheetK||phoOn()||CINE.on||spawnMode||tutI>=0&&tutI!==3){C.hidden=D.hidden=true;return}
 const ap=innerWidth>innerHeight&&innerHeight<=560,lx=!ll.hidden&&ll.classList.contains('x'),card=(!$('card').hidden||lx)&&tutI<0,aim=!$('aim').hidden,tk=!$('tick').hidden,b=card?lx?ll:$('card'):aim?$('aim'):tk?$('tick'):null,lejos=sc&&(cam.dist>430||Math.hypot(cam.x-X3(PX),cam.y-Z3(PY))>170),lab=JA.lab&&!aim?JA.lab:null;
 C.style.bottom=b&&!ap?Math.round(innerHeight-b.getBoundingClientRect().top+10)+'px':'';C.hidden=false;
 put_(C,`${sc&&!card&&tutI<0&&cam.dist<=430?J.fav.slice(lejos&&!aim?1:0,3).map(id=>{const P=POWERS.find(p=>p.id===id);return P?`<button data-jf="${id}" class="${P.bad?'bad':''}${tool===id?' on':''}" aria-label="${P.n}: ${P.d}">${ic(P.i)}${P.cost?`<em>${costoM(P)}</em>`:''}</button>`:''}).join(''):''}${lejos&&!card&&!aim&&tutI<0?`<button data-jz="1" aria-label="Volver a la plaza">${ic('home')}</button>`:''}${aim?'':`<button class="jqf${lab?' l':''}" data-jl="1" aria-label="Llevame a donde pasa algo">${ic('eye')}${lab?`<span>${esc(lab.t)}</span>`:''}</button>`}`);
 const p=J.p&&J.p.ws===w.seed?J.p:null;D.hidden=!p||!sc||card||aim||tutI>=0;if(p&&!D.hidden){D.setAttribute('aria-label','Ir con '+p.n);const a=jqP();if(a&&!((D._t||0)>performance.now()&&D._p===a.id)){D._t=performance.now()+4000;D._p=a.id;portrait(D.firstChild,a)}else if(!a&&D._p!==p.id)D.hidden=true}}
{const r0=renderHud;renderHud=function(){r0();jqHud()};const us0=uiSel;uiSel=function(){us0();jqHud()}}
// un corazón en la ficha: esa persona es de las tuyas
{const uc0=uiCard;uiCard=function(){uc0();const c=$('card');if(c.hidden||!selP)return;let h=c.querySelector('.jqh');if(!h){h=document.createElement('button');h.className='ib jqh';h.dataset.jh=1;h.innerHTML=ic('heart');c.appendChild(h)}const on=jqEs(selP);h.classList.toggle('on',on);h.setAttribute('aria-label',on?'Dejar de seguir su vida':'Seguir su vida')}}
// el poder elegido: qué hace, cuánto cuesta y cómo volver atrás
const jqPrecio=P=>P.cost?`${costoM(P)} de devoción, tenés ${S.dev||0}`:P.bad?'No se lo olvidan':'Gratis';
let jqU=null;
{const ua0=uiAim;uiAim=function(){const a=$('aim'),P=view==='scene'&&tool&&POWERS.find(p=>p.id===tool),un=P&&jqU&&jqU.z===Z&&jqU.t>performance.now()?'<button class="jqu" data-ju="1">Deshacer</button>':'';if(!P||P.id==='animales'||P.id==='emparejar'){ua0();const u=a.querySelector('.jqu');if(u&&!un)u.remove();else if(un&&!u&&P)a.lastElementChild.insertAdjacentHTML('beforebegin',un);return}
 a.hidden=false;put_(a,`${ic(P.i)}<div><b>${P.n}<em>${jqPrecio(P)}</em></b>${P.d}. Tocá donde quieras.</div>${un}<button data-notool="1">Listo</button>`)}}
function jqUsa(id){const J=jqE();J.u[id]=(J.u[id]||0)+1;JA.ult[id]=Date.now();if(J.fav.includes(id)||!POWERS.some(p=>p.id===id))return;let k=0;J.fav.forEach((f,i)=>{if((JA.ult[f]||0)<(JA.ult[J.fav[k]]||0)||(JA.ult[f]||0)===(JA.ult[J.fav[k]]||0)&&(J.u[f]||0)<(J.u[J.fav[k]]||0))k=i});J.fav[k]=id}
let jqMano=0;{const st0=sceneTap;sceneTap=function(x,y){jqMano=1;try{return st0(x,y)}finally{jqMano=0}}}
// foto de lo que un poder puede cambiar, para volver atrás
function jqAntes(id,z,w,c){if(id==='arbol'||id==='animales'){const k=id==='arbol'?'trees':'an',A=new Set(z[k]);return()=>{const N=new Set(z[k].filter(t=>!A.has(t)));return N.size?()=>{z[k]=z[k].filter(t=>!N.has(t));z.treeVer++}:null}}
 if(id==='lluvia'){const r=z.rain,b=c.bless;return()=>()=>{z.rain=r;c.bless=b}}
 if(id==='fuego'){const F=new Set([...z.bld,...z.trees].filter(o=>o.burn>0)),g=z.fg&&z.fg.slice(),h=c.harm;return()=>c.harm>h?()=>{for(const o of[...z.bld,...z.trees])if(o.burn>0&&!F.has(o))o.burn=0;if(g&&z.fg)for(let i=0;i<g.length;i++)if(!(g[i]>0))z.fg[i]=0;c.harm=Math.max(0,c.harm-1)}:null}return null}
{const ut0=useTool;useTool=function(id,x,y){const z=Z,c=z&&z.w.M.get(z.cid);if(!jqMano||!c)return ut0(id,x,y);const b=jqAntes(id,z,z.w,c),r=ut0(id,x,y),f=b&&b();jqUsa(id);jqU=f?{z,t:performance.now()+7000,fn:f}:null;return r};
 const JQN1=['wx','wxT','rain','freeze','melt','t'],N1=new Set(['sol','tormenta','nieve','niebla','helar','calor','hora']),un0=useNow;useNow=function(id){const z=Z,w=cw();if(!z||!N1.has(id)){un0(id);jqUsa(id);return}const s=JQN1.map(k=>z[k]),ck=w.clk,ya=z.fl&&z.fl.ya;lastToast='';JA.mudo=1;try{un0(id)}finally{JA.mudo=0}jqUsa(id);if(lastToast)jqPon({t:lastToast,i:POWERS.find(p=>p.id===id).i,now:1,pr:7,T:5,btn:'Deshacer',fn:()=>{JQN1.forEach((k,i)=>z[k]=s[i]);w.clk=ck;if(z.fl)z.fl.ya=ya;sfx('cerrar');toast('Como si nada.')}})}}
function jqPoder(id){const P=POWERS.find(p=>p.id===id);if(!P)return;if(tool===id){tool=null;pairA=null;sfx('cerrar',.6);renderHud();return}jqNada();jqU=null;buzz(10);if(P.now){tool=null;useNow(id)}else{tool=id;pairA=null;sfx('toque')}renderHud()}
// una línea arriba de cada grupo: qué cuestan
{const rs0=renderSheet;renderSheet=function(f){rs0(f);if(sheetK!=='poderes'||!$('shb').firstElementChild)return;const t={vida:'Son gratis. Si les resolvés todo, dejan de inventar.',clima:'Son gratis y se pueden deshacer.',tierra:'Son gratis. La plaza no se toca.',castigo:'No cuestan nada, pero no se los olvidan.',mundo:'Son gratis. Los que pierden se acuerdan.'}[sheetTab],b=$('shb');if(t&&!b.querySelector('.jqg'))b.insertAdjacentHTML('afterbegin',`<p class="mut jqg" style="margin:0 0 9px">${t}</p>`)}}
// pausa que se prende y se apaga; tocar la velocidad encendida vuelve a la normal
let jqVel=1;uiSpeed=function(){if(speed)jqVel=speed;$('spd').innerHTML=[[speed?0:jqVel,speed?'M7 5h3v14H7zM14 5h3v14h-3z':'M8 5l11 7-11 7z',speed?'Pausa':'Seguir',!speed],[speed===2?1:2,'M4 6l8 6-8 6zM12 6l8 6-8 6z','Rápido',speed===2],[speed===3?1:3,'M2 7l6 5-6 5zM9 7l6 5-6 5zM16 7l6 5-6 5z','Muy rápido',speed===3]].map(([v,d,l,on])=>`<button data-s="${v}" class="${on?'on':''}" aria-pressed="${on}" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('')};

// ---------- cámara despejada ----------
// si algo grande tapa lo que mirás, la cámara se levanta o gira un poco sola. Al arrastrar, ese ajuste pasa a ser tuyo
const JC={y:0,p:0,ty:0,tp:0,t:0,ok:0,B:[],k:1,li:0};
// con la vista libre, el recorte se achica: así no llena de puntitos los techos de adelante
const jcLibre=()=>JC.li;U.uCut.value.set=function(a,b){this.x=a*JC.k;this.y=b;return this};
const jcPt=(d,p)=>clamp(lerp(.5,1.02,sst(20,260,d))+.38*sst(300,1500,d)+p*(1-sst(700,1900,d)*.8),.12,1.47);
function jcJunta(){const L=JC.B;L.length=0;const R=cam.dist+16;for(const z of zones.values()){if(!z.live||z.ghost)continue;for(const b of z.bld){if(FLAT[b.ty]||b._y==null||!(b.prog>.25))continue;const x=b.x+z.ox,y=b.y-6+z.oy;if(Math.abs(x-cam.x)>R||Math.abs(y-cam.y)>R)continue;const w=b.ty==='factory'?11.5:7.8;L.push([x-w,b._y,y-6.6,x+w,b._y+hgt(b)*Math.min(1,b.prog)*.96,y+6.6,1])}
  for(const t of z.trees){if(!(t.hp>0)||t.k==='rock'||t.k==='bush'||t.k==='cactus')continue;const x=t.x+z.ox,y=t.y+z.oy;if(Math.abs(x-cam.x)>R||Math.abs(y-cam.y)>R)continue;const h=gH(x,y);L.push([x-2.4,h+3,y-2.4,x+2.4,h+11,y+2.4,.35])}}}
function jcTapa(yw,p){const d=cam.dist,pt=jcPt(d,p),f0=cam.h==null?Math.max(0,gH(cam.x,cam.y))+3:cam.h,o=[cam.x,f0+.8,cam.y],D=[Math.sin(yw)*Math.cos(pt)*d,Math.sin(pt)*d,Math.cos(yw)*Math.cos(pt)*d];let s=0;for(const b of JC.B){let a=0,e=1,ad=1;for(let i=0;i<3;i++){if(o[i]<b[i]||o[i]>b[i+3])ad=0;const v=1/(D[i]||1e-6),u=(b[i]-o[i])*v,q=(b[i+3]-o[i])*v;a=Math.max(a,Math.min(u,q));e=Math.min(e,Math.max(u,q))}if(a<e&&!ad)s+=b[6]*(e-a>.02?1:.5)}return s}
function jcStep(rd){const sg=follow&&(selP||selQ||selC||selA),lib=cam.dist>170||view!=='scene'||!Z;if(lib){JC.ty=JC.tp=0}else if(!ptr.size&&(JC.t-=rd)<=0){JC.t=.3;jcJunta();const y0=cam.tyaw,p0=cam.tp,c0=jcTapa(y0,p0);if(c0<.5){if(++JC.ok>3)JC.ty=JC.tp=0}else{JC.ok=0;let b=1e9,by=0,bp=0;const Y=sg||CINE.on?[0,.35,-.35,.7,-.7,1.1,-1.1,1.5,-1.5]:[0];for(const y of Y)for(const p of[0,.18,.36,.55]){const same=Math.abs(y-JC.ty)+Math.abs(p-JC.tp)<.01,v=jcTapa(y0+y,p0+p)*4+Math.abs(y)*1.1+p*1.5-(same?.5:0);if(v<b){b=v;by=y;bp=p}}if(by||bp||c0){JC.ty=by;JC.tp=bp}}JC.li=jcTapa(y0+JC.y,p0+JC.p)<.3?1:0}
 const lb=!lib&&jcLibre();JC.k+=((lb?.4:1)-JC.k)*Math.min(1,rd*3);const k=1-Math.exp(-rd*(jqCalmo?9:2.6));JC.y+=(JC.ty-JC.y)*k;JC.p+=(JC.tp-JC.p)*k}
{const cp0=camPlace;camPlace=function(rd){const y=cam.yaw,p=cam.pitch;cam.yaw+=JC.y;cam.pitch+=JC.p;if(jqCalmo&&Z)Z.shake=0;try{cp0(rd)}finally{cam.yaw=y;cam.pitch=p}U.uJc.value.copy(camera.position)}}
canvas.addEventListener('pointerdown',()=>{JA.qt=0;if(view==='scene'&&(JC.y||JC.p)){cam.yaw+=JC.y;cam.tyaw+=JC.y;cam.pitch+=JC.p;cam.tp=clamp(cam.tp+JC.p,-.45,.5);JC.y=JC.p=JC.ty=JC.tp=0;JC.ok=0}},true);
// doble toque: siempre acerca, también sobre una persona (el primer toque ya la había acercado); de muy cerca, vuelve a la vista de la plaza
let jqD0=125,jqDT=0,jqDb=0;canvas.addEventListener('pointerdown',()=>{const n=performance.now();jqDb=n-jqDT<=340;if(!jqDb)jqD0=cam.td;jqDT=n},true);
canvas.addEventListener('pointerup',e=>{if(view!=='scene'||tool||moved||!jqDb||tapT!==0||!Z)return;cam.td=jqD0>300?jqD0*.42:jqD0>74?52:jqD0>36?28:125;cam.fly=.6;buzz(8)});
// Lo que se vuelve transparente cerca de la cámara tampoco deja sombra: antes la casa desaparecía y quedaba su mancha negra en el piso
U.uJc={value:new THREE.Vector3()};
const jqDep=(()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.uFoc=U.uFoc;s.uniforms.uCut=U.uCut;s.uniforms.uJc=U.uJc;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vJw;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 jw=vec4(transformed,1.);
#ifdef USE_INSTANCING
 jw=instanceMatrix*jw;
#endif
 vJw=(modelMatrix*jw).xyz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vJw;uniform vec3 uFoc,uJc;uniform vec2 uCut;`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 {vec3 a=vJw-uJc,b=uFoc-uJc;float L=length(b),d=dot(a,b)/L;if(d>0.&&d<L*uCut.y){float r=length(a-b/L*d);if(smoothstep(uCut.x*.55,uCut.x,r)<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}`)};m.customProgramCacheKey=()=>'jqS';return m})();
let jqST=0;function jqSombra(rd){if(!Q.sh||(jqST-=rd)>0)return;jqST=1;scene.traverse(o=>{if(o.isMesh&&o.castShadow&&!o.customDepthMaterial&&o.material.userData&&o.material.userData.cut)o.customDepthMaterial=jqDep})}

// ---------- los primeros minutos: se aprende tocando ----------
const JT={p:null,x:null};
const jtA=()=>{const a=selP&&Z.ppl.includes(selP)?selP:JT.p;return a&&Z&&Z.ppl.includes(a)?a:null};
TUT.splice(0,TUT.length,['Tocá a alguien','','conocer'],['','','jqpoder'],['',''],['Siempre está pasando algo','','lleva'],['El resto es de ellos','']);
const jtBusca=()=>{const L=Z.ppl.filter(a=>!a.in&&!a.held&&a.age>15&&a.age<50&&a.job!=='sleep').sort((a,b)=>Math.hypot(a.x-PX,a.y-PY-8)-Math.hypot(b.x-PX,b.y-PY-8));return L.find(a=>a.y>PY)||L[0]||Z.ppl.find(a=>!a.in)||null};
tutShow=function(){const el=$('tut');if(tutI>=TUT.length){tutEnd();return}if(tutI<0)return;const a=Z&&view==='scene'?jtA():null,q='<button class="q" data-tq="1">Saltar</button>';let h='';
 if(tutI===0)h=`<b>Tocá a alguien</b>Viven acá abajo y no saben que existís.<div>${q}<span></span></div>`;
 else if(tutI===1&&a){const d=doing(a);h=`<b>${esc(a.name)}, ${a.age} años</b>${mayus(moodWord(a))}, ${esc(d)}. No tiene idea de que estás mirando. ¿Qué le mandás?<div class="jo"><button data-jt="lluvia">${ic('rain')}Lluvia</button><button data-jt="comida">${ic('food')}Comida</button><button data-jt="rayo" class="bad">${ic('bolt')}Un rayo</button></div>`}
 else if(tutI===1){tutI=0;return tutShow()}
 else if(tutI===2)h=`<b>${esc(JT.t||'Te sintieron')}</b>${esc(JT.x||'')}<div>${q}<button data-tn="1">Seguir</button></div>`;
 else if(tutI===3)h=`<b>Siempre está pasando algo</b>Tocá el ojo y te llevo a verlo.<div>${q}<span></span></div>`;
 else h=`<b>El resto es de ellos</b>${JT.n?`${esc(JT.n)} ya es de los tuyos: te aviso cuando le pase algo. `:''}Con dos dedos te alejás, hasta ver el planeta entero. Se guarda solo.<div><span></span><button data-tn="1">¡A jugar!</button></div>`;
 el.innerHTML=h;el.hidden=true;void el.offsetWidth;el.hidden=false;jqHud()};
tutStart=function(){const go_=()=>{tutI=0;JT.p=jtBusca();JT.t=JT.x=JT.n=JT.a=null;jqNada();tool=null;if(JT.p){camTo(JT.p.x,JT.p.y);cam.td=58}tutShow();renderHud()};if(view==='scene'&&Z&&Z.live&&Z.ppl.length){go_();return}const w=cw(),L=alive(w).filter(c=>c.cities.length).sort((a,b)=>b.pop-a.pop).slice(0,4),c=sel!=null&&w.M.get(sel)&&w.M.get(sel).cities.length?w.M.get(sel):pick(L);if(!c)return;tutI=0;$('ui').classList.add('jqt');$('tut').hidden=true;const q=c.cities[0];sel=c.id;enterAt(tileX(q.i),tileY(q.i)+8,70,q.i,go_)};
tutNext=function(){tutI++;tutShow();renderHud()};
{const te0=tutEnd;tutEnd=function(){const was=tutI>=0,a=was&&Z&&view==='scene'?JT.a&&Z.ppl.includes(JT.a)?JT.a:jtA():null;te0();$('ui').classList.remove('jqt','j3');$('jqM').hidden=true;if(was&&a&&!jqE().p)jqQuiere(a,1);if(was)renderHud()}}
function jtManda(k){const a=jtA();if(!a||JT.on)return;JT.on=1;JT.a=a;jqMano=0;selP=a;follow=true;const n=a.name,r=around(a.x,a.y,34).filter(x=>x!==a);buzz(30);
 if(k==='lluvia'){useTool('lluvia',a.x,a.y);a.bub={t:'¿Quién tiró agua?',l:4};JT.t=`${n} mira para arriba`;JT.x='No ve a nadie. Igual dijo gracias, por las dudas.'}
 else if(k==='comida'){let x=a.x+5,y=a.y+3;if(!land(x,y)){x=a.x;y=a.y+1}useTool('comida',x,y);a.bub={t:'¡Cayó comida del cielo!',l:4};JT.t='Cayó comida del cielo';JT.x=`${n} ya la está repartiendo. Se quedó con el pedazo más grande.`}
 else{let b=null;for(let i=0;i<24&&!b;i++){const an=i*2.4,d=15+i*.7,x=a.x+Math.cos(an)*d,y=a.y-Math.abs(Math.sin(an))*d;if(x>8&&x<SW-8&&y>12&&land(x,y)&&!bldAt(x,y,4)&&!personAt(x,y,10)&&!Z.trees.some(t=>t.hp>0&&Math.hypot(t.x-x,t.y-y)<7))b=[x,y]}if(b)useTool('rayo',b[0],b[1]);else{Z.flash=.25;sfx('trueno',1)}a.bub={t:'¡¿Qué hicimos?!',l:4};JT.t='Nadie salió lastimado';JT.x=`${n} acaba de prometer que nunca más va a mentir.`}
 a.look=null;emo(a,'!',4);for(const x of r.slice(0,4))if(!x.bub)x.bub={t:pick(['¿Viste eso?','¡Miren arriba!','¿Fuiste vos?']),l:3};JT.n=n;ecoP(a,k==='lluvia'?'le mandaste lluvia el primer día':k==='comida'?'le mandaste comida del cielo':'le tiraste un rayo cerca');$('tut').hidden=true;setTimeout(()=>{JT.on=0;if(tutI===1){tutStep('jqpoder')}},2100)}
function jtStep(){const M=$('jqM');if(tutI===0&&view==='scene'&&Z){let a=JT.p;if(!a||a.in||!Z.ppl.includes(a))a=JT.p=jtBusca();if(a&&a._r&&!ptr.size&&!moved0())camTo(a.x,a.y+1);const r=a&&a._r;if(r){const p=project(r.hx,r.top+.6,r.hz);M.hidden=p.z>1;M.style.transform=`translate(${p.x.toFixed(1)}px,${(p.y-4).toFixed(1)}px)`;return}}
 else if(tutI===3){const f=$('jqC').querySelector('.jqf');if(f){const b=f.getBoundingClientRect();M.hidden=false;M.style.transform=`translate(${(b.x+b.width/2).toFixed(1)}px,${(b.y-6).toFixed(1)}px)`;return}}M.hidden=true}
let jtMv=0;const moved0=()=>performance.now()-jtMv<4000;canvas.addEventListener('pointermove',()=>{if(ptr.size)jtMv=performance.now()});

// ---------- volver al juego ----------
let jvR=null,jvYa=0;
{const st0=showTitle;showTitle=function(){const J=jqE();if(!jvYa){jvYa=1;try{jvR=J.ts?jqVuelve(Date.now()-J.ts):null}catch(e){console.error(e)}}st0();const p=$('title').querySelector('p'),w=cw();if(!w||!p)return;const u=J.rec.find(r=>r.w===w.seed);let t='';if(jvR&&jvR.an>0)t=`${jvR.an===1?'Pasó un año':`Pasaron ${jvR.an} años`} sin vos. ${jvR.L.map(pto).join(' ')} ${jvR.f}`;else if(w.year>0&&u)t=`${yr(u.y)}. ${u.t}`;p.classList.toggle('jv',!!t);p.textContent=t||'Pueblos que empiezan de cero. Vos sos el cielo.';if(jvR&&jvR.ci!=null&&$('tbt').firstElementChild)$('tbt').firstElementChild.insertAdjacentHTML('afterend','<button data-jv="1">Ver qué pasó</button>')};
 const sv0=save;save=function(){const J=jqE();J.ts=Date.now();if(menuOpen!=='title')J.lug=view==='scene'&&Z&&Z.live?{w:cw().seed,ci:Z.ci,x:Math.round(cam.x),y:Math.round(cam.y),d:Math.round(clamp(cam.td,40,600))}:null;return sv0()}}
function jqSigue(){const J=jqE(),l=J.lug,w=cw();if(!l||l.w!==w.seed||view==='scene'||!alive(w).some(c=>c.cities.some(q=>q.i===l.ci)))return;enterAt(l.x,l.y,l.d,l.ci)}

// ---------- tus recuerdos, en la Crónica ----------
{const ch0=cronicaHtml;cronicaHtml=function(w,c){if(crT!=='vos')return ch0(w,c);S.crn=0;const J=jqE(),p=J.p,L=J.rec.filter(r=>r.w===w.seed);return`${p&&p.ws===w.seed?`<div class="rw"><button data-jp="1"><span style="color:#ff86ad">${ic('heart')}</span><span><b>${esc(p.n)} ${esc(p.f)}</b><small>${p.g?`Sigue la historia de ${esc(p.de)}`:'De los tuyos'} desde el ${yr(p.y).toLowerCase()}</small></span><span class="r">Ir</span></button></div>`:'<p class="mut">Tocá a alguien y después el corazón de su ficha: vas a saber qué le pasa, y cuando muera, a los que deja.</p>'}<ul class="lg cr" style="margin-top:8px">${L.map(r=>`<li>${ic(r.i)}<div><em>${yr(r.y)}</em>${esc(r.t)}</div></li>`).join('')||'<li>Todavía no hiciste nada que valga la pena recordar.</li>'}</ul>`};
 const rs0=renderSheet;renderSheet=function(f){rs0(f);if(sheetK!=='cronica')return;const T0=$('shtabs');let b=T0.querySelector('[data-crt="vos"]');if(!b){T0.insertAdjacentHTML('beforeend','<button data-crt="vos">Tus recuerdos</button>');b=T0.lastElementChild}b.classList.toggle('on',crT==='vos')}}

// ---------- en cada cuadro ----------
function jqStep(rd){const oc=jaOcupa(),n=Date.now();if($('banner').classList.contains('show')&&!(JA.on&&JA.on.era))$('banner').classList.remove('show');
 if(JA.on){pillT=performance.now();const o=JA.on,era_=o.era,to=$('toast').classList.contains('show');if(!oc&&!to&&!JA.hold)JA.t+=rd;$('pill').classList.toggle('jp',oc||to||!!JA.hold);if(!era_&&$('pill').hidden)jaCierra();else if(JA.t>JA.T&&!JA.hold)jaCierra();else if(JA.t>2.6&&!JA.hold&&JA.q[0]&&JA.q[0].pr>o.pr+1&&!o.now)jaCierra()}
 else{if(JA.gap>0)JA.gap-=rd;JA.q=JA.q.filter(o=>n-o.at<(o.pr<5?1e4:3e4));if(JA.q.length&&JA.gap<(JA.q[0].pr>=8?3.2:0)+.01&&!oc&&!$('toast').classList.contains('show')&&(!tool||JA.q[0].pr>=7))jaMuestra(JA.q.shift())}
 // rato quieto: el botón cuenta lo que se está perdiendo
 if(view==='scene'&&Z&&speed&&!oc&&!JA.on&&!tool&&!ptr.size){JA.qt+=rd;if(JA.lab&&JA.qt>9){JA.lab=null;JA.qt=0;jqHud()}else if(!JA.lab&&JA.qt>(jqE().u.lleva?38:15)){JA.qt=0;const q=jqInteres(cw(),cam.x,cam.y).find(q=>q.p!==selP);if(q&&q.sc>28){JA.lab=q;jqHud()}}}
 if(JA.pend){const a=jqP();if(a&&view==='scene'){JA.pend=null;jqElige(a)}else if(performance.now()>JA.pend.t){JA.pend=null;if(view==='scene')toast('No está por acá ahora.')}}
 if(view==='scene')jqSombra(rd);jcStep(rd);jtStep()}
{const ps0=preStep;preStep=function(rd){ps0(rd);try{jqStep(rd)}catch(e){console.error(e)}}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.jl)jqLleva(JA.lab);else if(d.jz)jqPlaza();else if(d.jf)jqPoder(d.jf);else if(b.id==='jqD'||d.jp)jqIrP();
 else if(d.jh){if(jqEs(selP)){jqSuelta();toast(`Ya no seguís a ${selP.name}.`)}else{jqQuiere(selP);sfx('amor');buzz(16)}uiCard()}
 else if(d.ju){if(jqU&&jqU.t>performance.now()){jqU.fn();sfx('cerrar');buzz(10);toast('Como si nada.')}jqU=null;uiAim()}
 else if(d.jr){const a=jqE().av.find(a=>a.ts===+d.jr);if(a){a.v=1;if(a.per)jqIrP();else if(a.x!=null)jqIrA(a)}}
 else if(d.jt)jtManda(d.jt);else if(d.jv){hideTitle();const q=jvR;if(q&&q.ci!=null)enterAt(tileX(q.ci),tileY(q.ci)+8,125,q.ci)}
 else if(d.play&&CFG.tut)jqSigue()});
//@exp jqPon,JA,JC,jcTapa,jqHud,jqLleva,jqIrP,jqPoder,jqStep,jqSigue,jqAntes
