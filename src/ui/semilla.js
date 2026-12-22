// El código de cada mundo: se copia, se comparte y se escribe al crear otro.
let sdTx='';
const SDURL='https://js3rr4n0.github.io/genesis/';
const sdHtml=w=>{const k=sdCod(w);return k?`<div class="vec" style="margin:0 0 10px"><u style="background:var(--gold)"></u><div>Semilla <b style="letter-spacing:.06em">${k}</b><small>Quien la escriba empieza con este mismo planeta y estos mismos pueblos</small></div><button data-sdc="${k}">Compartir</button></div>`:w.seed&&!w.padre&&!w.col?'<p class="mut">Este mundo nació antes de que hubiera semillas, así que no se puede repetir.</p>':''};
{const m0=mundosHtml;mundosHtml=function(w){return sdHtml(w)+m0(w)}}
async function sdDa(k){const u=SDURL+'?s='+k;try{if(navigator.share&&!window.claude){await navigator.share({title:'Génesis',text:`Probá este mundo en Génesis. Semilla ${k}`,url:u});return}}catch(e){if(e&&e.name==='AbortError')return}
 let ok=false;try{await navigator.clipboard.writeText(k);ok=true}catch(e){const i=document.createElement('textarea');i.value=k;i.style.cssText='position:fixed;opacity:0';document.body.append(i);i.select();try{ok=document.execCommand('copy')}catch(e2){}i.remove()}toast(ok?`Copiada: ${k}`:`Anotala: ${k}`)}
// en «Nuevo mundo»: vacío es al azar, un código repite un mundo y cualquier otra cosa sirve de semilla
const sdDice=t=>{t=t.trim();if(!t)return'Vacío: sale uno que nadie vio.';const q=sdLee(t);return q?`Es un mundo compartido: ${WORLD_TYPES[q.type].toLowerCase()}, ${q.n} pueblos.`:/^[0-9a-z]{4}-?[0-9a-z]{4}$/i.test(t)&&/\d/.test(t)?'Ese código no existe. Fijate si quedó bien copiado.':`Con «${esc(t)}» sale siempre el mismo mundo.`};
{const r0=renderSheet;renderSheet=function(force){r0(force);if(sheetK!=='nuevo')return;const n=$('nwn');if(!n||$('nws'))return;n.insertAdjacentHTML('afterend',`<h3>Semilla</h3><input class="fld" id="nws" maxlength="40" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Un código o una palabra" value="${esc(sdTx)}"><p class="mut" id="nwx" style="margin:6px 0 0">${sdDice(sdTx)}</p>`)}}
document.addEventListener('input',e=>{if(e.target.id!=='nws')return;sdTx=e.target.value;$('nwx').innerHTML=sdDice(sdTx)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sdc)sdDa(b.dataset.sdc);else if(b.dataset.mk){const t=sdTx.trim(),q=sdLee(t);sdTx='';if(q)Object.assign(nw,q);else if(t)nw.seed=sdPal(t);else delete nw.seed}},true);
// un enlace con semilla abre la pantalla para crearlo
{const s0=showTitle;showTitle=function(){s0();let q=null;try{q=new URLSearchParams(location.search).get('s')}catch(e){}const v=q&&sdLee(q);if(!v||showTitle.v)return;showTitle.v=1;sdTx=q.toUpperCase();nw.type=v.type;nw.n=v.n;setTimeout(()=>{if(S.worlds.length>=4){toast('Ya tenés 4 mundos. Borrá uno para abrir este.');return}openSheet('nuevo')},600)}}
//@exp sdDice,sdHtml
