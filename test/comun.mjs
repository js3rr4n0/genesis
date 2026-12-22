// Lo que la simulación espera de la interfaz, vacío.
export const FILES=['civs','world','field','town','nav','weather','env','animals','people','politics','prophet','voice','powers','acts','farm','oficios','trade','faith','urbe','paises','actos','desastres','voz2','entiende','columns','cronica','legado','final','mundos','sucesos','metas','causas','barrios','gabinete','diplo','planetas','maquinas','empresas','ingenio','juego','step'];
export const PRE=`const localStorage={getItem:()=>null,setItem(){}},document={getElementById:()=>null};const sfx=()=>{},buzz=()=>{},hito=()=>{},renderSoon=()=>{},renderChat=()=>{},uiSpeed=()=>{},renderTabs=()=>{},renderPanel=()=>{},toast=t=>{lastToast=t};let lastToast='';const NEWS=[];const news=(k,t,s,o)=>{NEWS.push({k,t,s,o})};const DICHO=[];
`;
