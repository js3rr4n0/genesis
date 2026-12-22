// Noticias: cuando pasa algo importante se corta a una escena filmada, con el estilo de cada época.
const CINE={on:null,cd:12,q:null};
const CNK={guerra:['swords',9,'cuerno'],batalla:['swords',7,'cuerno'],conquista:['flag',9,'cuerno'],defensa:['shield',6,'cuerno'],paz:['heart',5,'campana'],golpe:['alert',9,'multitud'],revolucion:['people',9,'multitud'],rebelion:['fire',9,'multitud'],disturbio:['fire',7,'multitud'],protesta:['people',4,'multitud'],campana:['vote',7,'campana'],resultado:['vote',8,'campana'],corona:['crown',7,'campana'],luto:['skull',8,'campana'],tirano:['alert',5,'cuerno'],gobierno:['crown',6,'campana'],fundacion:['home',4,'campana'],alianza:['shield',7,'campana'],union:['heart',9,'multitud'],pais:['flag',9,'multitud'],dominio:['crown',10,'cuerno'],ruptura:['alert',4,'cuerno'],tratado:['cart',4,'campana'],fe:['halo',5,'campana'],inundacion:['wave',8,'agua'],incendio:['fire',7,'fuego']};
// noticias que se filman con un acto de verdad: duración y distancia de cámara
const CACT={luto:[13.6,46],golpe:[11.5,54],revolucion:[11.5,56],corona:[10.5,46],resultado:[10.5,48],alianza:[11,42],union:[11,42],tratado:[10,42],paz:[10.5,42],pais:[11,54]};
const cnPos=o=>{if(o.x!=null)return[o.x,o.y];if(o.ci!=null)return[tileX(o.ci),tileY(o.ci)+6];return null};
// k tipo, t título, s bajada, o {w,ci,x,y,c,o,p,min,el,bars}
function news(k,t,s,o={}){if(!ready||menuOpen==='title'||tutI>=0||o.w&&o.w!==cw())return;const P=cnPos(o),D=CNK[k]||['star',4,'campana'],it={k,t,s,o,P,ic:D[0],pr:D[1],sfx:D[2]};if(!P)return;
 const mine=Z&&view==='scene'&&(o.c&&o.c.id===Z.cid||o.o&&o.o.id===Z.cid),near=view==='scene'&&Math.hypot(P[0]-cam.x,P[1]-cam.y)<1100;
 if(!mine&&!near){if(D[1]<9||rnd()>.35)return;pill(it);return}
 const m=CFG.cine||'todas',busy=sheetK||tool||held||ptr.size||!$('dlg').hidden||document.body.classList.contains('ph');
 if(m==='no'||o.min||busy||CINE.on||CINE.cd>0||(m==='pocas'&&D[1]<8)||view!=='scene'||speed===0)return pill(it);
 cinePlay(it)}
let pillT=0,pillO=null;
function pill(it){const e=$('pill');if(pillO&&!e.hidden&&pillO.pr>it.pr&&performance.now()-pillT<5000)return;pillO=it;pillT=performance.now();e.innerHTML=`${ic(it.ic)}<span><b>${esc(it.t)}</b><small>${esc(it.s)}</small></span><em>Ver</em>`;e.hidden=false;if(it.pr>=7)sfx(it.sfx,.5)}
function pillGo(){const it=pillO;$('pill').hidden=true;if(!it)return;closeSheet(1);if(view!=='scene'){enterAt(it.P[0],it.P[1],150,it.o.ci,()=>cinePlay(it))}else cinePlay(it)}
const chName=e=>e<2?'El que cuenta':e<4?'El pregonero anuncia':e<6?'La Gaceta':e<7?'Noticiero mundial':e<8?'Canal 1':'Red planetaria';
function cinePlay(it){if(!Z||view!=='scene')return;const o=it.o,e=o.c?era(o.c):Z.e,sty=e<4?'per':e<6?'gac':e<7?'cin':e<8?'tv':'red',AC2=o.ci!=null&&CACT[it.k],far=!!AC2||Math.hypot(it.P[0]-cam.x,it.P[1]-cam.y)>260;
 const go_=()=>{CINE.on={...it,T:AC2?AC2[0]:it.pr>=8?9.5:7.5,t:0,act:AC2?1:0,e,sty,dir:rnd()<.5?1:-1,sv:{x:cam.tx,y:cam.ty,d:cam.td,yw:cam.tyaw,tp:cam.tp,f:follow,p:selP,z:Z.ci},far};follow=false;cam.vx=cam.vy=0;
  const batt=it.k==='batalla'||it.k==='defensa'||it.k==='conquista',d=AC2?AC2[1]:it.k==='dominio'?900:batt?88:it.k==='fundacion'?120:it.k==='guerra'?105:o.p?58:78;if(far){cam.x=cam.tx=it.P[0];cam.y=cam.ty=it.P[1];cam.td=d;cam.dist=d*(AC2?1.12:1.35);cam.yaw=cam.tyaw=CINE.on.dir*-.5+(rnd()-.5)*.6;cam.h=null;openStep(1,cw(),1);const z=zones.get(o.ci);if(z&&z.live&&z!==Z)setActive(z);if(AC2&&Z.ci===o.ci){if(!actoNews(it))CINE.on.act=0}camPlace(0);updateTerrain(true)}else{cam.tx=it.P[0];cam.ty=it.P[1];cam.td=d;cam.fly=1.6}
  cam.tp=batt?-.18:-.1;document.body.classList.add('cine');const b=$('cine');b.className='c-'+sty;b.hidden=false;$('cnB').innerHTML=sty==='tv'||sty==='red'?`<i></i>${chName(e)}<u>En vivo</u>`:chName(e);
  $('cnL').innerHTML=`${o.p&&Z.ppl.includes(o.p)?'<canvas></canvas>':''}<div><h2>${esc(it.t)}</h2><p>${esc(it.s)}</p></div>`;const cv=$('cnL').querySelector('canvas');if(cv)portrait(cv,o.p);
  const bs=o.bars||null;$('cnE').hidden=!bs;if(bs)$('cnE').innerHTML=bs.map(q=>`<div><b>${esc(q.n)}</b><em>${(q.s*100).toFixed(1).replace('.',',')}%</em><i><s style="background:${q.col}" data-w="${(q.s*100).toFixed(1)}"></s></i></div>`).join('');
  $('cnT').innerHTML=sty==='tv'||sty==='red'?`<span>${cw().log.slice(0,6).map(l=>esc(l.t)).join('&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;')}</span>`:'';
  sfx(sty==='tv'||sty==='red'||sty==='cin'?'tele':it.sfx,.8);if(it.sfx!=='campana')setTimeout(()=>CINE.on&&sfx(it.sfx,.6),700);setTimeout(()=>{for(const s of $('cnE').querySelectorAll('s'))s.style.width=s.dataset.w+'%'},500);selP=selB=selG=selA=null;hito('noticia')};
 if(far)cut(go_);else go_()}
function cut(cb){const f=$('cutf');f.classList.add('on');setTimeout(()=>{cb();requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('on')))},180)}
function cineEnd(){const C=CINE.on;if(!C)return;CINE.on=null;CINE.cd=CFG.cine==='pocas'?70:38;const back=()=>{const s=C.sv;document.body.classList.remove('cine');$('cine').hidden=true;cam.tx=s.x;cam.ty=s.y;cam.td=s.d;cam.tyaw=s.yw;cam.tp=s.tp;if(C.far){cam.x=s.x;cam.y=s.y;cam.dist=s.d;cam.yaw=s.yw;cam.pitch=s.tp;cam.h=null;openStep(1,cw(),1);const z=zones.get(s.z);if(z&&z.live&&z!==Z)setActive(z);camPlace(0);updateTerrain(true)}else cam.fly=1.4;if(s.p&&Z.ppl.includes(s.p)){selP=s.p;follow=s.f}uiSel();renderHud()};if(C.far)cut(back);else back()}
function cineStep(rd){if(!CINE.on){if(CINE.cd>0&&view==='scene')CINE.cd-=rd;if(!$('pill').hidden&&performance.now()-pillT>7500)$('pill').hidden=true;return}CINE.on.t+=rd;if(CINE.on.t>CINE.on.T||view!=='scene')cineEnd()}
// cámara lenta alrededor de la noticia
function cineCam(rd){const C=CINE.on;if(!C)return false;const p=C.o.p;if(C.act&&Z.acto){const q=actoPos(Z.acto);cam.tx=X3(q[0]);cam.ty=Z3(q[1]+2)}else if(p&&Z.ppl.includes(p)&&!p.in){camTo(p.x,p.y)}cam.tyaw+=rd*.075*C.dir;cam.td*=1-rd*.022;cam.vx=cam.vy=0;camStep(rd);return true}
function cineGrade(g){const C=CINE.on;if(C&&C.sty==='cin'){g.sat=.06;g.vig=1.05;g.bloom*=1.3;g.lift=[.03,.026,.018]}else if(C&&C.sty==='red'){g.gain=[.94,1.02,1.07]}return g}
$('cine').addEventListener('click',e=>{e.stopPropagation();cineEnd()});$('pill').addEventListener('click',e=>{e.stopPropagation();audioWake();pillGo()});
