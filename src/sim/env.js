// Entorno: biomas, incendios, hielo, frío, sed, hambre y ahogamiento.
const BIOMES={pradera:'pradera',bosque:'bosque',selva:'selva',desierto:'desierto',tundra:'tundra',costa:'costa',colinas:'colinas'};
const FUEL={0:0,1:0,2:.1,3:.8,4:1,5:.15,6:.6,7:.05,8:.3,9:0};
const BTHINK={desierto:['Qué calor…','Necesito agua.','El sol quema hoy.','Ojalá llueva algún día.','Cuidado con las serpientes.'],selva:['Este calor húmedo…','Escuché un jaguar anoche.','Los mosquitos me comen vivo.','Cuidado con las serpientes.','Hay frutas por todos lados.'],
 tundra:['Brrr…','Qué frío.','Hay lobos cerca.','Abrigate bien.','El hielo cruje.'],costa:['El mar está bravo.','Hoy hay buena pesca.','Huele a sal.','No te metas muy adentro, hay tiburones.'],bosque:['Escuché un oso.','El bosque está tranquilo.','Hay buena leña por aquí.'],
 pradera:['Qué lindo día en la pradera.','Vi venados al amanecer.','Anoche aullaban los lobos.'],colinas:['Las cabras se escaparon otra vez.','Desde la colina se ve todo.']};
function setBiome(w,city,base){const lat=Math.abs((city.i/W|0)/(H-1)-.5)*2;
 let near=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=city.i%W+dx,y=(city.i/W|0)+dy;if(x>=0&&y>=0&&x<W&&y<H&&w.terr[y*W+x]<2)near++}
 return base===8||base===9?'tundra':base===5?'desierto':base===4?(lat<.42?'selva':'bosque'):base===6?'colinas':(base===2||near>12)?'costa':'pradera'}
function carveOasis(TP,cx,cy,rx,ry){for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){if(x<0||y<0||x>=SW||y>=SH)continue;const d=((x-cx)/rx)**2+((y-cy)/ry)**2+(Math.sin(x*.7+y)*.08);if(d<1)TP[y*SW+x]=d<.5?0:1}}
function initEnv(){Z.fg=new Float32Array(GW*GH);Z.fuel=new Float32Array(GW*GH);Z.burnt=new Float32Array(GW*GH);for(let i=0;i<GW*GH;i++)Z.fuel[i]=FUEL[Z.cell[i]]*(Z.biome==='selva'?1.2:1);
 Z.iceAmt=0;Z.wind={x:rnd()<.5?1:-1,y:(rnd()-.5)*.6};}
const onWater=a=>Z&&!a.boat&&wat(a.x,a.y)&&(Z.iceAmt||0)<.6;
const deepAt=(x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<SW&&y<SH&&Z.DP[y*SW+x]>=2};
function cellOf(x,y){const gx=x>>3,gy=y>>3;return gx<0||gy<0||gx>=GW||gy>=GH?-1:gy*GW+gx}
function igniteAt(x,y,v){const i=cellOf(x|0,y|0);if(i>=0&&Z.fuel[i]>.05&&Z.fg[i]===0)Z.fg[i]=v||.1;return i}
function coldNow(){const b=Z.biome,s=Z.season;let v=b==='tundra'?(s===1?.4:1):(s===3&&!Z.warm)?.7:0;if(Z.wx==='snow')v+=.5;if(Z.dark>.3)v*=1.3;if(Z.e>=6)v*=.1;return v}
function dryness(){let d=Z.season===1?1.6:Z.season===3?.4:1;if(Z.biome==='desierto')d*=1.3;if(Z.biome==='selva')d*=.6;if(Z.wx==='rain'||Z.wx==='storm')d*=.08;if(Z.wx==='snow'||(Z.iceAmt||0)>.5)d*=.05;return d}
function envStep(sd,w,c){if(!Z.fg)initEnv();
 // hielo
 const iceT=(Z.biome==='tundra'&&Z.season!==1)||(Z.season===3&&!Z.warm)||Z.wx==='snow'||Z.freeze>0?1:0;if(Z.freeze>0)Z.freeze-=sd;if(Z.melt>0){Z.melt-=sd}
 Z.iceAmt+=((Z.melt>0?0:iceT)-Z.iceAmt)*Math.min(1,sd*.04);
 // fuego en celdas
 const dr=dryness(),wd=Z.wind;let nb=0;
 if(rnd()<sd*.03){Z.wind={x:Math.cos(Z.t*.01)*1,y:Math.sin(Z.t*.013)*.6}}
 for(let i=0;i<GW*GH;i++){const v=Z.fg[i];if(v<=0){if(Z.burnt[i]>0){Z.burnt[i]=Math.max(0,Z.burnt[i]-sd*.006);Z.fuel[i]=Math.min(FUEL[Z.cell[i]],Z.fuel[i]+sd*.004)}continue}nb++;
  Z.fg[i]=Math.min(1,v+sd*.25);Z.fuel[i]-=sd*.07;if(dr<.2)Z.fg[i]-=sd*.4;
  if(Z.fuel[i]<=0||Z.fg[i]<=0){Z.fg[i]=0;Z.fuel[i]=0;Z.burnt[i]=1;continue}
  const x=i%GW,y=i/GW|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const j=ny*GW+nx;if(Z.fg[j]>0||Z.fuel[j]<.08)continue;
   const wf=1+Math.max(0,dx*wd.x+dy*wd.y)*1.5;if(rnd()<sd*.18*Z.fuel[j]*dr*wf*(dx&&dy?.6:1))Z.fg[j]=.05}
  const cx=x*8+4,cy=y*8+4;
  if(rnd()<sd*.5){for(const t of Z.trees)if(t.hp>0&&t.hp<99&&!t.burn&&Math.abs(t.x-cx)<6&&Math.abs(t.y-cy)<6)t.burn=.15;for(const b of Z.bld)if(!FLAT[b.ty]&&b.prog>=.3&&!b.burn&&Math.abs(b.x-cx)<10&&b.y-cy<8&&b.y-cy>-6)b.burn=.15;
   for(const b of Z.bld)if(b.ty==='field'&&Math.abs(b.x-cx)<12&&Math.abs(b.y-6-cy)<8)b.g=0}}
 if(nb&&!Z.fireN)sfx('fuego');Z.fireN=nb;
 for(const t of Z.trees)if(t.burn>0&&rnd()<sd*.3)igniteAt(t.x,t.y-2,.05);
 for(const b of Z.bld)if(b.burn>.3){if(rnd()<sd*.2)igniteAt(b.x+(rnd()-.5)*12,b.y+2,.05);if(b.ty==='home')Z.ppl.forEach(a=>{if(a.in&&homeOf(a)===b&&!a.jail){a.in=0;a.st='idle';a.bub={t:'¡Fuego! ¡Salgan todos!',l:3};a.mood-=.2}})}
 if(Z.rain){const rn=Z.rain;for(let i=0;i<GW*GH;i++)if(Z.fg[i]>0&&Math.hypot((i%GW)*8+4-rn.x,(i/GW|0)*8+4-rn.y)<75)Z.fg[i]=Math.max(0,Z.fg[i]-sd*.8)}
 // personas
 const RU=CFG.needs,cn=coldNow(),fireSpot=has(c,0)&&Z.e<6?{x:PX-10,y:PY+2}:null;
 for(const a of Z.ppl){if(a.hp==null){a.hp=1;a.temp=1;a.hyd=1;a.swim=rnd()<.45+Z.e*.05}
  a.hp=Math.min(1,a.hp+sd*.01);if(a.in||a.held){a.temp=Math.min(1,a.temp+sd*.1);continue}
  const ci=cellOf(a.x|0,a.y|0);
  if(ci>=0&&Z.fg[ci]>.2){a.hp-=sd*.45*Z.fg[ci];if(!a.bub)a.bub={t:pick(['¡Me quemo!','¡Fuego!','¡Auxilio!']),l:1.5};if(a.job!=='water'&&a.job!=='flee'){a.job='flee';const q=landPt();go(a,q[0],q[1],.3)}if(a.hp<=0){die(a,`quemad${gx(a,'o','a')} en un incendio`);continue}}
  if(cn>.4){const warm=fireSpot&&Math.hypot(a.x-fireSpot.x,a.y-fireSpot.y)<26;if(warm)a.temp=Math.min(1,a.temp+sd*.15);else a.temp-=sd*.012*cn*(has(c,4)?.4:1)*(Z.biome==='tundra'?.7:1)*(a.age<10||a.age>Z.lifespan-12?1.4:1)}
  else a.temp=Math.min(1,a.temp+sd*.08);
  if(a.temp<=0){a.temp=0;if(RU){a.hp-=sd*.06;if(a.hp<=0){die(a,'de frío');continue}}}
  // hambre
  if(a.eat==null)a.eat=.6+rnd()*.4;if(Z.e<6)a.eat=Math.max(0,a.eat-sd*.006*(a.age<14?.7:1));else a.eat=1;if(a.eat<=0&&RU){a.hp-=sd*.018;a.mood-=sd*.02;if(a.hp<=0){die(a,'de hambre');continue}}
  const hot=Z.biome==='desierto'&&Z.dark<.2&&Z.e<6?(Z.season===1?2:1):0;a.hyd-=sd*(hot?.008*hot:.0015);if(a.hyd<=0&&!RU)a.hyd=.2;if(a.hyd<=0){a.hp-=sd*.04;a.hyd=0;if(a.hp<=0){die(a,'de sed');continue}}
  if(onWater(a)){a.wet=(a.wet||0)+sd;if(deepAt(a.x,a.y)&&a.danger&&(!a.swim||a.age<8)){if(!a.bub)a.bub={t:'¡Auxilio! ¡Me ahogo!',l:2};if(a.wet>3&&rnd()<sd*.15){die(a,`ahogad${gx(a,'o','a')}`);continue}}
   if(!['swim','fish','water','leave','flee'].includes(a.job)&&a.st!=='walk'){a.job='swim';const s=nearest(Z.shore,a);if(s)go(a,s.x,s.y,.3)}}
  else{a.wet=0;a.danger=0}
  if(wat(a.x,a.y)&&Z.iceAmt>.35&&Z.iceAmt<.6&&a.st==='walk'&&rnd()<sd*.03&&deepAt(a.x,a.y)){a.danger=1;a.bub={t:'¡El hielo se rompió!',l:2.5};emo(a,'!')}}
 if(Z.biome==='selva'&&!has(c,17)&&rnd()<sd*.004){const a=pick(Z.ppl.filter(x=>!x.sick&&!x.in));if(a){a.sick=1;a.bub={t:'Me picó un mosquito… me siento mal.',l:3}}}}
