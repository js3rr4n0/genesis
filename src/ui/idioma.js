// Idioma: se elige en Opciones o en la portada. Cambiarlo guarda la partida y vuelve a abrir el juego.
CFG.lang=EN?'en':'es';document.documentElement.lang=CFG.lang;
{const T1=[['#c','aria-label','World of Génesis'],['#bk','aria-label','Back to the planet'],['#spd','aria-label','Speed of time'],['#shx','aria-label','Close'],['#cnX','','Skip'],['#phX','','Exit'],['#phO','','Settings'],['#phS','','Save photo'],['#tin p','','Peoples starting from nothing. You are the sky.'],['#say button','','Say'],['#dlgX','','Cancel'],['#dlgOk','','Done']];if(EN)for(const[q,a,t]of T1){const e=document.querySelector(q);if(e)a?e.setAttribute(a,t):e.textContent=t}
 const p=$('sayI');if(p&&EN){p.setAttribute('aria-label','Talk to them')}}
function idiomaPon(l){if((l==='en')===EN)return;CFG.lang=l;saveCfg();const ok=save();let v=null;try{v=JSON.parse(localStorage.getItem(CFG_KEY)||'{}').lang}catch(e){}if(v!==l||!ok){CFG.lang=EN?'en':'es';toast(EN?"This browser won't let me save the change.":'Este navegador no me deja guardar el cambio.');return}location.reload()}
// el nombre de fábrica del dios y lo que ya estaba guardado
{const l0=load;load=function(d){l0(d);if(EN&&S.god==='el Creador')S.god='the Creator';else if(!EN&&S.god==='the Creator')S.god='el Creador'}}
{const r0=renderSheet;renderSheet=function(force){r0(force);if(sheetK!=='opciones')return;const b=$('shb');if(b.querySelector('[data-idi]'))return;b.insertAdjacentHTML('afterbegin',`<h3>Idioma · Language</h3><div class="sg">${[['es','Español'],['en','English']].map(([v,n])=>`<button data-idi="${v}" class="${(v==='en')===EN?'on':''}">${n}</button>`).join('')}</div>`)}}
{const s0=showTitle;showTitle=function(){s0();const b=$('tbt');if(b&&!b.querySelector('[data-idi]'))b.insertAdjacentHTML('beforeend',`<button data-idi="${EN?'es':'en'}" lang="${EN?'es':'en'}" style="background:none;color:var(--mut);justify-self:center">${EN?'Español':'English'}</button>`)}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.idi)idiomaPon(b.dataset.idi)});
//@exp idiomaPon,EN
