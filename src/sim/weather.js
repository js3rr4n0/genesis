// Clima y estaciones.
const SEAS=['primavera','verano','otoño','invierno'],WXN={clear:'despejado',rain:'lluvia',storm:'tormenta',snow:'nieve',fog:'niebla',arena:'tormenta de arena',monzon:'monzón',granizo:'granizo',calor:'ola de calor'};
function initWeather(){Z.wx='clear';Z.wxT=20+Math.random()*20;Z.snowAmt=Z.biome==='tundra'?.5:0;Z.season=Math.floor(Z.t/200)%4;Z.wet=0;Z.wxs={rain:0,snow:0,fog:0,gray:0}}
// el mismo tiempo se ve distinto según el lugar y la estación. No cambia lo que hace, solo cómo es
function wxV(){const b=Z.biome,x=Z.wx,q=Z.wxq||0;if(PLA(Z.w))return x;return x==='fog'&&b==='desierto'?'arena':(x==='rain'||x==='storm')&&b==='selva'?'monzon':x==='storm'&&(Z.season===0||Z.season===2)&&q<5?'granizo':x==='clear'&&!Z.warm&&Z.season===1&&b!=='tundra'&&(b==='desierto'||q<4)?'calor':x}
function wxStep(sd){Z.season=Math.floor(Z.t/200)%4;Z.wxT-=sd;
 // el tiempo que viene se decide un rato antes: así el viento y las nubes lo anuncian
 if(Z.wxT>=9||PLA(Z.w))Z.wxn=null;
 if(Z.wxT<9&&!Z.wxn&&!PLA(Z.w)||Z.wxT<=0){const cold=Z.biome==='tundra',win=Z.season===3&&!Z.warm;const o=cold||win?['clear','clear','snow','snow','fog']:Z.biome==='desierto'?['clear','clear','clear','fog']:['clear','clear','clear','rain','rain','fog','storm'];
  if(!Z.wxn){Z.wxn=pick(o);const ar=Z.biome==='desierto',m=Z.wxn===Z.wx?0:{rain:'Parece que va a llover…',storm:'¡Se viene una tormenta!',snow:'Va a nevar.',fog:ar?'¡Miren allá! ¡Arena!':0}[Z.wxn];if(m){const a=visible();if(a)a.bub={t:m,l:3}}}
  if(Z.wxT<=0){Z.wx=Z.wxn;Z.wxn=null;Z.wxq=(Z.t|0)%10;Z.wxT=25+rnd()*45;const m={rain:'Ya empezó a llover.',storm:'¡Adentro, todos!',snow:'¡Está nevando!',fog:wxV()==='arena'?'¡Tápense la cara!':'Qué neblina…'}[Z.wx];if(m){const a=visible();if(a)a.bub={t:m,l:3}}}}
 const k=Math.min(1,sd*.35),X=Z.wxs,lr=(a,v)=>{X[a]+=(v-X[a])*k};
 lr('rain',Z.wx==='storm'?1:Z.wx==='rain'||Z.rain?.6:0);lr('snow',Z.wx==='snow'?1:0);lr('fog',Z.wx==='fog'?1:0);lr('gray',Z.wx==='storm'?1:Z.wx==='rain'?.7:Z.wx==='snow'?.55:Z.wx==='fog'?.45:0);
 Z.wet+=((X.rain>.2?1:0)-Z.wet)*Math.min(1,sd*(X.rain>.2?.2:.03));
 const cold=Z.biome==='tundra',want=Z.wx==='snow'?.85:cold?(Z.season===1?.12:.6):(Z.season===3&&!Z.warm)?.45:0;Z.snowAmt+=((Z.melt>0?0:want)-Z.snowAmt)*Math.min(1,sd*.05);
 if(Z.wx==='rain'||Z.wx==='storm'){Z.bld.concat(Z.trees).forEach(o=>{if(o.burn>0)o.burn=Math.max(0,o.burn-sd*(Z.wx==='storm'?.05:.032))});Z.bld.forEach(b=>{if(b.ty==='field')b.g=Math.min(1,b.g+sd*.01)})}
 if(Z.wx==='storm'&&rnd()<sd*.13){const far=rnd()<.7;Z.flash=.35;Z.bolts.push({x:far?(rnd()*SW):PX+(rnd()-.5)*200,y:far?-60-rnd()*60:20+rnd()*200,t:.35,amb:1});sfx('trueno',far?.5:1);if(rnd()<.12){const t=pick(Z.trees.filter(t=>t.hp>0&&t.hp<99));if(t&&rnd()<.3){prende(t,.05);Z.bolts.push({x:t.x,y:t.y,t:.35,amb:1})}}}
 if(Z.flash>0)Z.flash-=sd;if(Z.fest>0)Z.fest-=sd;if(Z.gather>0)Z.gather-=sd;if(Z.shake>0)Z.shake-=sd*1.2}
