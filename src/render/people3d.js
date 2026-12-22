// Personas 3D: cuerpo articulado por piezas instanciadas, caras con expresiones, ropa por época y bioma.
const MAXP=260,PS=.76;
const matS=mkMat({vc:false,nosnow:1,rim:.6,key:'s'}); // piel, ropa lisa y pelo (color por instancia)
// ---- caras ----
const FX_={neutral:0,blink:1,happy:2,sad:3,angry:4,scared:5,crazy:6,talk:7};
const faceTex=(()=>{const S1=128,c=document.createElement('canvas');c.width=S1*8;c.height=S1*2;const g=c.getContext('2d');
 for(let row=0;row<2;row++)for(let k=0;k<8;k++){g.save();g.translate(k*S1+64,row*S1+64);g.lineCap='round';g.lineJoin='round';const f=row===1;
  const eye=(x)=>{const s=x<0?-1:1;if(k===1){g.strokeStyle='#20140e';g.lineWidth=4;g.beginPath();g.moveTo(x-10,-6);g.quadraticCurveTo(x,0,x+10,-6);g.stroke();return}
   const h=k===5?14:k===2?9:k===4?8:k===6?(s>0?14:9):11;g.fillStyle='#fdfaf4';g.beginPath();g.ellipse(x,-7,11.5,h,0,0,7);g.fill();
   const px=k===6?s*3:0,py=k===3?2:0;g.fillStyle='#4a2c18';g.beginPath();g.ellipse(x+px,-6+py,k===5||k===6?4.6:7,Math.min(h-.5,k===5||k===6?4.6:8),0,0,7);g.fill();g.fillStyle='#130b07';g.beginPath();g.ellipse(x+px,-6+py,k===5?2.4:4.2,Math.min(h-1,k===5?2.4:5),0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+px+2.4,-9+py,2.1,0,7);g.fill();
   g.strokeStyle='#1c110b';g.lineWidth=f?4.4:3;g.beginPath();g.ellipse(x,-7,11.8,h+.6,0,Math.PI*1.08,Math.PI*1.92);g.stroke();if(f){g.lineWidth=2.6;g.beginPath();g.moveTo(x+s*10,-13);g.lineTo(x+s*15.5,-17.5);g.moveTo(x+s*7,-16);g.lineTo(x+s*11,-21);g.stroke()}
   if(k===2){g.fillStyle='rgba(0,0,0,0)';g.strokeStyle='#1c110b';g.lineWidth=2;g.beginPath();g.moveTo(x-9,0);g.quadraticCurveTo(x,-4,x+9,0);g.stroke()}};
  eye(-21);eye(21);
  g.strokeStyle='#2a1a10';g.lineWidth=f?4.4:6.4;const br=(s)=>{const x=s*21;let a=0,y=-27;if(k===4){a=7;y=-22}else if(k===3){a=-6;y=-26}else if(k===5){a=-4;y=-33}else if(k===6){a=s>0?-5:5;y=-29}else if(k===2)y=-29;g.beginPath();g.moveTo(x-s*10,y+a);g.quadraticCurveTo(x,y-4,x+s*11,y-a*.5+1);g.stroke()};br(-1);br(1);
  const lip=f?'#b03f4c':'#8d4436';g.strokeStyle=lip;g.fillStyle='#5a1a1a';g.lineWidth=f?5:4;g.beginPath();
  if(k===2){g.moveTo(-15,26);g.quadraticCurveTo(0,44,15,26);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-10,27,20,4.5);g.stroke()}else if(k===3){g.moveTo(-11,36);g.quadraticCurveTo(0,26,11,36);g.stroke();g.fillStyle='rgba(120,190,255,.9)';g.beginPath();g.ellipse(27,10,3,5.5,0,0,7);g.fill()}else if(k===4){g.moveTo(-12,34);g.lineTo(-4,30);g.lineTo(4,33);g.lineTo(12,30);g.stroke()}else if(k===5){g.ellipse(0,33,8,11,0,0,7);g.fill();g.stroke()}else if(k===6){g.moveTo(-17,28);g.quadraticCurveTo(0,48,19,24);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-9,29,17,4);g.stroke()}else if(k===7){g.ellipse(0,32,9,7,0,0,7);g.fill();g.stroke()}else{g.moveTo(-10,31);g.quadraticCurveTo(0,35,10,31);g.stroke()}
  g.fillStyle='rgba(235,110,100,'+(f?.3:.16)+')';for(const s of[-1,1]){g.beginPath();g.ellipse(s*36,14,10,6.5,0,0,7);g.fill()}g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;return{t,c}})();
const matF=(()=>{const m=new THREE.MeshLambertMaterial({map:faceTex.t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aF;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(uv+aF)*vec2(.125,.5);')};return m})();
// ---- piezas ----
const PT=(()=>{const G={},tr=(g,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));return g};
 const merge=l=>{const P=[],N=[],I=[];let o=0;for(const g0 of l){const g=g0;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(i+o);o+=p.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g};
 const sph=(r,w=10,h=8,...a)=>new THREE.SphereGeometry(r,w,h,...a);
 const lathe=(p,n=11,zs=.7)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n);g.scale(1,1,zs);g.computeVertexNormals();return g};
 G.torM=lathe([[.0,-.1],[.6,-.08],[.63,.25],[.62,.8],[.74,1.35],[.82,1.8],[.72,2.12],[.4,2.32],[.24,2.42],[0,2.44]]);
 G.torF=lathe([[.0,-.1],[.64,-.08],[.66,.2],[.53,.85],[.66,1.35],[.7,1.75],[.62,2.08],[.34,2.3],[.2,2.42],[0,2.44]]);
 const limb=(r0,r1,l)=>{const g=new THREE.CapsuleGeometry(1,1,3,8);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=clamp(.5-y,0,1),r=lerp(r0,r1,t);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);let yy;if(y>.5)yy=(y-.5)*r0;else if(y<-.5)yy=-l+(y+.5)*r1;else yy=-l*t;p.setY(i,yy)}g.computeVertexNormals();return g};
 G.uarm=limb(.29,.22,1.05);G.farm=limb(.22,.17,.95);G.thigh=limb(.37,.27,1.5);G.shin=limb(.27,.19,1.35);
 G.hand=merge([tr(sph(.24,8,6),0,-.12,0,.85,1.15,.7),tr(sph(.1,6,5),.16,-.02,.1)]);
 G.foot=tr(sph(1,9,6),0,-.02,.2,.27,.2,.5);
 G.head=merge([tr(sph(.9,16,12),0,0,0,.95,1.02,.95),tr(sph(.6,12,8),0,-.42,.16,.98,.72,.92),tr(sph(.13,7,6),0,-.12,.92,.9,1.15,1),tr(sph(.17,7,6),.86,-.05,-.02,.5,1.1,.9),tr(sph(.17,7,6),-.86,-.05,-.02,.5,1.1,.9),tr(new THREE.CylinderGeometry(.24,.3,.7,8),0,-1.05,-.06)]);
 {const g=new THREE.PlaneGeometry(1,1,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),a=u*1.72,b=v*1.62-.13;let x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b);let rx=.875,ry=.94,rz=.875;let X=x*rx,Y=y*ry,Zz=z*rz;if(y<-.15){const k=clamp((-.15-y)/.5,0,1);Zz+=k*.05}p.setXYZ(i,X*1.012,Y*1.012,Zz*1.012+.012)}g.computeVertexNormals();G.face=g}
 const cap=(th=1.3,r=1)=>tr(sph(r,14,8,0,6.2832,0,th),0,.03,-.05,.95,1.03,.98,-.42);
 G.h_short=merge([cap(1.42),tr(sph(.5,8,6),0,.55,.52,1.15,.42,.5)]);
 G.h_long=merge([cap(1.5),tr(sph(1,12,10),0,-.62,-.46,.88,1.25,.46),tr(sph(.3,7,8),.8,-.35,.05,.6,2.2,.9),tr(sph(.3,7,8),-.8,-.35,.05,.6,2.2,.9)]);
 G.h_bun=merge([cap(1.45),tr(sph(.44,9,8),0,.92,-.52)]);
 G.h_pony=merge([cap(1.45),tr(sph(.27,8,6),0,.35,-1.02),tr(sph(.34,8,8),0,-.4,-1.18,.8,2.2,.75,.12)]);
 {const l=[cap(1.3,.97)];for(let i=0;i<16;i++){const a=i*2.4,b=1.35-Math.sqrt(i/16)*1.5;const x=Math.cos(a)*Math.cos(b)*.86,z=Math.sin(a)*Math.cos(b)*.86-.12,y=Math.sin(b)*.9+.12;if(z>.55&&y<.3)continue;l.push(tr(sph(.33,7,5),x,y,z))}G.h_curly=merge(l)}
 {const l=[cap(1.05,.945)];for(let i=0;i<7;i++){const a=-.55+i*.42;l.push(tr(new THREE.ConeGeometry(.2,.62,5),0,Math.cos(a)*1.12+.05,-Math.sin(a)*1.05+.02,.8,1,1,-a))}G.h_mohawk=merge(l)}
 G.h_bald=tr(sph(.97,14,6,Math.PI*.98,Math.PI*1.04,1.25,.75),0,0,0,.98,1,1);
 G.beard=merge([tr(sph(.72,12,8),0,-.52,.3,1.02,.78,.86),tr(sph(.2,8,5),.24,-.33,.86,1.4,.5,.6,0,.25,-.2),tr(sph(.2,8,5),-.24,-.33,.86,1.4,.5,.6,0,-.25,.2)]);
 const fr=(r0,r1,h,n=11,zs=.74)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n,2,true);g.translate(0,-h/2,0);g.scale(1,1,zs);return g};
 G.skirtS=fr(.68,.86,1.25);G.skirtL=fr(.66,1.08,2.35);G.robe=fr(.7,1.02,2.85);
 G.belt=(()=>{const g=new THREE.CylinderGeometry(.68,.7,.24,11,1,true);g.scale(1,1,.76);return g})();
 G.cape=(()=>{const g=new THREE.CylinderGeometry(.86,1.2,3.6,9,3,true,Math.PI*.62,Math.PI*.76);g.translate(0,-1.8,-.06);g.scale(1,1,.8);return g})();
 G.strip=(()=>{const g=new THREE.BoxGeometry(.26,1.5,.1);g.translate(0,1.35,.52);g.rotateX(-.05);return g})();
 return G})();
// sombreros, herramientas y cargas
const HT={},TL={},CR={},INS={};
{const mk=(o,k,f)=>{const K=new Kit();f(K);o[k]=K.geo()};
 mk(HT,'plumas',K=>{K.cyl(0,.35,0,.98,.3,12,'#8b3a24',{nc:1});for(let i=0;i<9;i++){const a=-1.25+i*.3125,c=['#e2532e','#f2c23a','#3f8a4a','#2f6fb0','#f0e6d2'][i%5];K.at(Math.sin(a)*.92,.6,-Math.cos(a)*.86+.1,a);K.quad([-.16,0,0],[.16,0,0],[.1,1.5-Math.abs(a)*.35,-.35],[-.1,1.5-Math.abs(a)*.35,-.35],c);K.quad([.16,0,-.02],[-.16,0,-.02],[-.1,1.5-Math.abs(a)*.35,-.37],[.1,1.5-Math.abs(a)*.35,-.37],c);K.off()}});
 mk(HT,'corona',K=>{K.cyl(0,.45,0,.86,.4,12,'#e6b832',{r2:.92,nc:1,gl:.5});K.cyl(0,.5,0,.8,.3,12,'#8a1f2a',{r2:.6});for(let i=0;i<6;i++){const a=i/6*6.28;K.cyl(Math.cos(a)*.9,.85,Math.sin(a)*.9,.17,.5,4,'#e6b832',{r2:0,gl:.5});K.blob(Math.cos(a)*.93,.68,Math.sin(a)*.93,.09,.09,.09,i%2?'#e0304a':'#3a8ae0',0,0,{em:.6,gl:.6})}});
 mk(HT,'turbante',K=>{K.cyl(0,.28,-.05,1.02,.42,12,'#f0e6d2',{r2:1.05,nc:1});K.cyl(0,.64,-.08,1.04,.42,12,'#e2d5b8',{r2:.86,nc:1});K.dome(0,1.02,-.08,.86,.42,12,3,'#f0e6d2');K.quad([-.8,.5,-.8],[.8,.5,-.8],[.75,-1.5,-1],[-.75,-1.5,-1],'#e2d5b8');K.quad([.8,.5,-.82],[-.8,.5,-.82],[-.75,-1.5,-1.02],[.75,-1.5,-1.02],'#e2d5b8');K.blob(0,.72,.95,.14,.14,.1,'#d9483a',0,0)});
 mk(HT,'capucha',K=>{const n=12;for(let i=0;i<n;i++){const a=i/n*6.2832;if(Math.sin(a)>.72)continue;const b=(i+1)/n*6.2832;for(let j=0;j<4;j++){const p0=-.75+j*.58,p1=p0+.58,P=(an,p)=>[Math.cos(an)*Math.cos(p)*1.1,Math.sin(p)*1.16+.05,Math.sin(an)*Math.cos(p)*1.08-.1];if(Math.sin(a)>.35&&p0<.35)continue;K.quad(P(b,p0),P(a,p0),P(a,p1),P(b,p1),'#8a6a4a')}}for(let i=0;i<11;i++){const a=-.9+i*.494;K.blob(Math.sin(a+Math.PI*.0)*0+Math.cos(a+.6)*.98,Math.sin(a+.6)*1.05+.02,.52,.24,.24,.24,'#efe8da',0,.2,{s:i})}});
 mk(HT,'casco',K=>{K.dome(0,.18,-.03,1.03,1,12,4,'#9aa1a8',{gl:.5});K.cyl(0,.1,-.03,1.1,.2,12,'#7a8087',{nc:1,gl:.4});K.box(0,-.35,1.0,.16,.6,.1,'#7a8087',{gl:.4});K.cyl(0,1.15,-.03,.1,.5,6,'#c8372d',{r2:.02})});
 mk(HT,'gorra',K=>{K.cyl(0,.4,-.05,.97,.35,12,'#22304a',{nc:1});K.cyl(0,.72,-.05,1.12,.28,12,'#22304a',{r2:1.02});K.box(0,.36,1.02,1.2,.1,.6,'#141c2a');K.blob(0,.72,1.0,.15,.17,.08,'#ffd76a',0,0,{gl:.5})});
 mk(HT,'copa',K=>{K.cyl(0,.48,-.05,1.35,.1,14,'#1d1c20');K.cyl(0,.55,-.05,.86,1.15,14,'#1d1c20',{r2:.92});K.cyl(0,.6,-.05,.89,.2,14,'#7a2a2e',{nc:1})});
 mk(HT,'paja',K=>{K.cyl(0,.42,-.03,1.6,.12,14,'#d8b45c',{r2:1.5});K.cyl(0,.5,-.03,.88,.6,14,'#d8b45c',{r2:.72});K.cyl(0,.52,-.03,.9,.16,14,'#a8432e',{nc:1})});
 mk(HT,'vincha',K=>{K.cyl(0,.28,-.03,.965,.2,12,'#c8452e',{nc:1});K.quad([-.5,.5,-.82],[-.2,.5,-.9],[-.25,1.7,-1.1],[-.4,1.7,-1.1],'#2f6fb0');K.quad([-.2,.5,-.92],[-.5,.5,-.84],[-.4,1.7,-1.12],[-.25,1.7,-1.12],'#2f6fb0')});
 mk(HT,'gafas',K=>{K.cyl(0,.32,-.03,.95,.16,12,'#5a3b22',{nc:1});for(const s of[-1,1]){K.at(s*.34,.42,.86,s*.3);K.box(0,-.2,0,.46,.42,.18,'#a9763a');K.box(0,-.12,.08,.32,.27,.1,'#8fe0ff',{gl:.9,em:.7});K.off()}});
 mk(HT,'visor',K=>{K.cyl(0,.12,.1,.94,.3,12,'#5fe8ff',{nc:1,em:1.8});K.cyl(0,.42,-.02,.95,.12,12,'#eef2f4',{nc:1})});
 mk(HT,'halo',K=>{for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;K.quad([Math.cos(b)*.95,1.55,Math.sin(b)*.95],[Math.cos(a)*.95,1.55,Math.sin(a)*.95],[Math.cos(a)*.72,1.55,Math.sin(a)*.72],[Math.cos(b)*.72,1.55,Math.sin(b)*.72],'#ffe08a',2.6)}});
 mk(HT,'laurel',K=>{for(let i=0;i<14;i++){const a=.5+i*.41;K.blob(Math.cos(a)*.98,.42+Math.sin(i*2)*.05,Math.sin(a)*.98-.04,.2,.1,.13,i%2?'#d9b13a':'#c49a2a',0,.1,{gl:.4,s:i})}});
 // herramientas: el mango pasa por la mano, apuntando hacia arriba
 const pole=(K,h,b=-.8,c='#7a5534',r=.09)=>K.cyl(0,b,0,r,h,5,c);
 mk(TL,'hacha0',K=>{pole(K,2.6);K.blob(0,1.65,.3,.22,.34,.5,'#8a847a',0,.15)});mk(TL,'hacha1',K=>{pole(K,2.8);K.box(0,1.45,.35,.14,.7,.8,'#b9bfc5',{gl:.5,td:1,tw:1})});
 mk(TL,'martillo0',K=>{pole(K,1.8,-.5);K.blob(0,1.35,.1,.28,.26,.46,'#7f796f',0,.12)});mk(TL,'martillo1',K=>{pole(K,1.9,-.5);K.box(0,1.2,0,.34,.36,.95,'#6d7379',{gl:.4})});
 mk(TL,'azada',K=>{pole(K,4,-1.6);K.box(0,2.2,.4,.6,.12,.85,'#8a8f95',{gl:.3})});
 mk(TL,'lanza0',K=>{pole(K,5.2,-2.2,'#7a5534',.08);K.cyl(0,3,0,.2,.8,4,'#8a847a',{r2:0})});mk(TL,'lanza1',K=>{pole(K,5.8,-2.5,'#6b4a2c',.08);K.cyl(0,3.3,0,.2,.95,4,'#c9ced3',{r2:0,gl:.6});K.box(0,3,0,.3,.2,.1,'#c8372d')});
 mk(TL,'arco',K=>{const pts=[];for(let i=0;i<=8;i++){const t=i/8*2-1;pts.push([0,t*1.9,.75*(1-t*t)])}for(let i=0;i<8;i++){const a=pts[i],b=pts[i+1];K.cyl(a[0],a[1],a[2],.09,b[1]-a[1],4,'#7a4a26',{lz:b[2]-a[2],nc:1})}K.box(0,-1.9,0,.03,3.8,.03,'#efe8da')});
 mk(TL,'rifle',K=>{K.box(0,-.3,.5,.18,.3,1.6,'#6b4526');K.box(0,-.02,1.6,.12,.14,3,'#3a3f45',{gl:.4});K.box(0,-.7,-.4,.18,.5,.7,'#6b4526')});
 mk(TL,'cana',K=>{K.cyl(0,-.6,0,.08,3.2,5,'#8b6a43',{lz:1.6,r2:.05});K.cyl(0,2.6,1.6,.05,1.6,4,'#8b6a43',{lz:1.4,r2:.02});K.box(0,.4,3,.025,3.8,.025,'#eeeeee')});
 mk(TL,'baston',K=>{pole(K,3.6,-3,'#6b4a2c',.1);K.blob(0,.7,.08,.16,.16,.2,'#6b4a2c',0,0)});
 mk(TL,'antorcha',K=>{pole(K,2.2,-.7,'#6b4a2c',.11);K.cyl(0,1.4,0,.2,.45,6,'#3a2414',{r2:.26})});
 mk(TL,'cartel',K=>{pole(K,3.4,-.6,'#a57e4e',.08);K.box(0,2,.02,2.3,1.5,.1,'#f4ecd8');K.box(0,2.95,.1,1.7,.18,.04,'#b03a2a');K.box(-.2,2.55,.1,1.3,.18,.04,'#2a2a2a');K.box(.15,2.2,.1,1.4,.14,.04,'#2a2a2a')});mk(TL,'espada',K=>{K.box(0,-.25,0,.12,.6,.12,'#5a3b22');K.box(0,.3,0,.7,.12,.16,'#b9912e');K.box(0,.4,0,.18,2.3,.06,'#d5dadf',{gl:.6,tw:.5,td:1})});mk(TL,'fusil',K=>{K.box(0,-.4,.2,.2,.34,1.5,'#22262a');K.box(0,-.15,1.4,.12,.12,1.8,'#1a1d20',{gl:.3});K.box(0,-.85,.5,.16,.5,.25,'#1a1d20')});
 mk(TL,'pincel',K=>{pole(K,1.3,-.3,'#c9a06a',.05);K.blob(0,1.05,0,.09,.18,.09,'#d9483a',0,0)});mk(TL,'libro',K=>{K.at(0,.1,.3);K.quad([-.8,0,.4],[0,-.12,.4],[0,-.12,-.6],[-.8,0,-.6],'#f4ead0');K.quad([0,-.12,.4],[.8,0,.4],[.8,0,-.6],[0,-.12,-.6],'#efe2c2');K.box(0,-.22,-.1,1.7,.1,1.1,'#8a2f2a');K.off()});
 // cargas, a la altura del pecho
 mk(CR,'wood',K=>{for(let i=0;i<5;i++){K.at(0,(i>2?.45:0),(i%3-1)*.42+(i>2?.2:0),0);for(let j=0;j<6;j++){const a=j*1.047,b=a+1.047;K.quad([-1.5,Math.sin(b)*.22,Math.cos(b)*.22],[1.5,Math.sin(b)*.22,Math.cos(b)*.22],[1.5,Math.sin(a)*.22,Math.cos(a)*.22],[-1.5,Math.sin(a)*.22,Math.cos(a)*.22],j%2?'#7a5534':'#6b4a2c')}K.box(1.5,-.2,0,.04,.4,.4,'#c9a06a');K.box(-1.5,-.2,0,.04,.4,.4,'#c9a06a');K.off()}});
 const bask=(K,cs,r=.3)=>{K.cyl(0,-.5,0,.62,.8,9,'#a5794f',{r2:.85,alt:'#94693f'});for(let i=0;i<9;i++){const a=i*2.4,d=Math.sqrt(i/9)*.6;K.blob(Math.cos(a)*d,.4,Math.sin(a)*d,r,r,r,cs[i%cs.length],0,.05)}};
 mk(CR,'food',K=>bask(K,['#e0b83a','#d99a2e','#e8c85a']));mk(CR,'berry',K=>bask(K,['#c8304a','#8a3a8a','#d8506a'],.22));mk(CR,'tool',K=>{K.box(0,-.4,0,1.5,.8,1,'#7a5534');for(let i=0;i<4;i++)K.cyl(-.5+i*.33,.3,0,.07,1,5,'#c0c6cc',{gl:.5})});
 mk(CR,'meat',K=>{K.blob(0,0,0,.95,.5,.6,'#b5483a',1,.08);K.blob(-.3,.2,.1,.5,.3,.5,'#d98a78',0,.05);K.cyl(.8,-.1,0,.1,.3,5,'#efe6d2',{lx:.7})});mk(CR,'fish',K=>{for(const s of[-.3,.3]){K.blob(0,s*.3,s,.9,.28,.24,'#8fb8cc',1,.02,{gl:.5});K.tri([-.8,s*.3,s],[-1.35,s*.3+.4,s],[-1.35,s*.3-.35,s],'#6f9ab0')}});
 mk(CR,'water',K=>{K.cyl(0,-.7,0,.5,1.3,9,'#b0623a',{r2:.7});K.cyl(0,.5,0,.62,.08,9,'#4fa8d0',{gl:.8})});mk(CR,'bulto',K=>{K.blob(0,.1,-.2,.85,.8,.75,'#b08a5a',1,.08);K.cyl(0,.75,-.2,.22,.35,6,'#7a5534');K.box(0,-.2,.35,1.1,.14,.1,'#7a5534')});moreGear(mk,HT,TL,CR,INS);mk(CR,'mat',K=>{K.blob(0,-.05,0,.6,.5,.55,'#a39a8a',0,.2);K.blob(.55,-.1,.2,.35,.3,.35,'#8d8577',0,.2);K.blob(-.5,-.1,-.1,.36,.32,.34,'#b5774a',0,.2)})}
const pI={};
{const im=(k,g,n=MAXP,m=matS,o={})=>pI[k]=inst(g,m,n,{color:m===matS,...o});
 for(const k of['torM','torF','head','skirtS','skirtL','robe','belt','cape','strip','beard','h_short','h_long','h_bun','h_pony','h_curly','h_mohawk','h_bald'])im(k,PT[k]);for(const k of['uarm','farm','hand','thigh','shin','foot'])im(k,PT[k],MAXP*2);
 pI.face=inst(PT.face,matF,MAXP,{cast:false,recv:false});pI.face.geometry.setAttribute('aF',new THREE.InstancedBufferAttribute(new Float32Array(MAXP*2),2));pI.face.renderOrder=1;pI.skirtS.material=pI.skirtL.material=pI.robe.material=pI.cape.material=mkMat({vc:false,nosnow:1,rim:.4,key:'s2',side:THREE.DoubleSide});
 for(const k in HT)pI['H'+k]=inst(HT[k],matN,k==='halo'?30:MAXP);for(const k in TL)pI['T'+k]=inst(TL[k],matN,MAXP);for(const k in CR)pI['C'+k]=inst(CR[k],matN,MAXP);for(const k in INS)pI['I'+k]=inst(INS[k],matN,60)}
const pN={};
// ---- matrices rápidas: [xx,xy,xz, yx,yy,yz, zx,zy,zz, tx,ty,tz] ----
const mNew=()=>new Float32Array(12),mCp=(o,a)=>{o.set(a);return o};
function mT(m,x,y,z){m[9]+=m[0]*x+m[3]*y+m[6]*z;m[10]+=m[1]*x+m[4]*y+m[7]*z;m[11]+=m[2]*x+m[5]*y+m[8]*z;return m}
function mX(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<3;i++){const y=m[3+i],z=m[6+i];m[3+i]=y*c+z*s;m[6+i]=z*c-y*s}return m}
function mY(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<3;i++){const x=m[i],z=m[6+i];m[i]=x*c-z*s;m[6+i]=z*c+x*s}return m}
function mZ(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<3;i++){const x=m[i],y=m[3+i];m[i]=x*c+y*s;m[3+i]=y*c-x*s}return m}
function pPut(k,m,sx=1,sy=sx,sz=sx,col){const im=pI[k],i=pN[k]||0;if(i>=im.instanceMatrix.count)return i;pN[k]=i+1;const A=im.instanceMatrix.array,o=i*16;A[o]=m[0]*sx;A[o+1]=m[1]*sx;A[o+2]=m[2]*sx;A[o+3]=0;A[o+4]=m[3]*sy;A[o+5]=m[4]*sy;A[o+6]=m[5]*sy;A[o+7]=0;A[o+8]=m[6]*sz;A[o+9]=m[7]*sz;A[o+10]=m[8]*sz;A[o+11]=0;A[o+12]=m[9];A[o+13]=m[10];A[o+14]=m[11];A[o+15]=1;if(col){const C=im.instanceColor.array;C[i*3]=col[0];C[i*3+1]=col[1];C[i*3+2]=col[2]}return i}
const linC=new Map(),LC=h=>{let v=linC.get(h);if(!v){v=lin(h);linC.set(h,v)}return v},mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],SHOE=lin('#3a281a'),SHOE7=lin('#d8d8d4');
// índices de pose
const PO={lean:0,yaw:1,roll:2,hp:3,hy:4,la:5,laz:6,le:7,ra:8,raz:9,re:10,ll:11,lk:12,rl:13,rk:14,drop:15,lie:16,hop:17};
const _po=new Float32Array(18);
// los trabajos nuevos y los pasatiempos reutilizan y suman posturas
const PMAP={falsa:'preach',misa:'pray',sermon:'speech',avatar:'worship',repara:'build',ensenar:'speech',pregon:'chat',vender:'vende',compra:'chat',curar:'help',consulta:'help',ofrenda:'forage',taberna:'banco',clase:'banco',mar:'barca',limosna:'pide'},HMAP={habla:'speech',agacha:'forage',baila:'cheer',pinta:'art',lucha:'lucha',tira:'tira',pesca:'fish',cocina:'cocina',mesa:'mesa',teje:'teje',lee:'lee',toca:'musica',cometa:'cometa',foto:'foto',yoga:'yoga',cielo:'cielo',sentado:'teje',pelota:'escuchar'};
const poseKey=a=>{const j=a.job;if(j==='hobby'){const D=HOB[a.hb];return D&&HMAP[D.p]||j}if(j==='entrena'){const m=armOf(a);return a.par2?'lucha':m==='arco'||m==='rifle'||m==='fusil'?'tira':Z.e>=6?'gym':'lucha'}if(j==='culto')return a.id&1?'pray':'worship';return PMAP[j]||j};
function poseOf(a,R0,t,walk,wet){const P=_po;P.fill(0);const j=poseKey(a),work=a.st==='work',old=a.age>=Z.lifespan-12,s=Math.sin,id=a.id*1.7;
 P[6]=.12;P[9]=.12;P[7]=.18;P[10]=.18;P[0]=s(t*1.3+id)*.02;P[4]=s(t*.5+id)*.25;P[5]=s(t*1.3+id)*.03;P[8]=-s(t*1.3+id)*.03;
 const kneel=()=>{P[15]=1.5;P[11]=.15;P[12]=1.75;P[13]=.15;P[14]=1.75},sit=(d=1.75)=>{P[15]=d;P[11]=1.45;P[12]=1.3;P[13]=1.35;P[14]=1.2;P[0]=.1};
 if(a.held){P[5]=2.7+s(t*9+id)*.4;P[8]=2.7+s(t*8+id)*.4;P[6]=.5;P[9]=.5;P[11]=s(t*8)*.7;P[13]=-s(t*8)*.7;P[12]=.6;P[14]=.6;P[2]=s(t*3)*.18;P[0]=0;return P}
 if(a.fly>0){P[5]=2.2+s(t*11)*.6;P[8]=2.2-s(t*11)*.6;P[6]=1;P[9]=1;P[11]=s(t*9)*.8;P[13]=-s(t*9)*.8;P[16]=t*5;return P}
 if(a.st==='ascend'){P[6]=1.1;P[9]=1.1;P[5]=.3;P[8]=.3;P[3]=-.4;return P}
 if(wet){P[16]=walk?1.15:.35;P[5]=walk?1.6+s(t*5+id)*1.5:.9;P[8]=walk?1.6-s(t*5+id)*1.5:.9;P[6]=.4;P[9]=.4;P[11]=s(t*9)*.35;P[13]=-s(t*9)*.35;P[3]=walk?-.9:-.2;return P}
 if(walk){const run=a.run||j==='flee'||j==='play',ph=R0.wp,A=(run?.85:.58)*(old?.6:1),w=s(ph),c=Math.cos(ph);P[11]=w*A;P[13]=-w*A;P[12]=Math.max(0,c)*(run?1.5:.95)+.08;P[14]=Math.max(0,-c)*(run?1.5:.95)+.08;P[5]=-w*A*.85;P[8]=w*A*.85;P[7]=run?1.35:.4;P[10]=run?1.35:.4;P[0]=run?.24:.06;P[1]=w*.12;P[17]=Math.abs(c)*(run?.3:.12);P[4]=0;
  if(a.job==='hobby'&&a.hb==='bici'){const q=t*7+id;P[11]=.95+s(q)*.45;P[13]=.95-s(q)*.45;P[12]=.9-Math.cos(q)*.45;P[14]=.9+Math.cos(q)*.45;P[5]=P[8]=1.25;P[7]=P[10]=.15;P[6]=P[9]=-.05;P[0]=.42;P[1]=0;P[3]=-.3;P[15]=-.55;P[17]=0;return P}
  if(j==='flee'){const q=a.id%4;if(q===0){P[5]=P[8]=2.15;P[7]=P[10]=2.1;P[6]=P[9]=.35;P[0]=.34;P[3]=.2}else if(q===1){P[4]=(s(t*1.7+id)>0?1:-1)*1.05;P[8]=1.2}else if(q===3){P[5]=2.6+s(t*14)*.3;P[8]=2.6-s(t*14)*.3}}
  if(j==='stalk'){P[0]=.55;P[15]=.35;P[3]=-.3}if(a.ac){if(a.job==='carga'){const q=a.x<(Z.acto?Z.acto.cx:0);P[q?8:5]=2.75;P[q?10:7]=.35;P[q?9:6]=.1;P[q?5:8]=.15;P[3]=.12}else if(a.job==='esposado'){P[5]=P[8]=-.65;P[7]=P[10]=.75;P[6]=P[9]=-.32;P[3]=.55;P[0]=.16}else if(a.job==='luto'){P[5]=P[8]=.75;P[7]=P[10]=.95;P[6]=P[9]=-.42;P[3]=.42}else if(a.job==='defend'&&Z.acto&&Z.acto.k==='caida'&&Z.acto.gu.indexOf(a.id)<2){const q=Z.acto.gu.indexOf(a.id);P[q?5:8]=.95;P[q?7:10]=.35;P[q?6:9]=-.35}}else if(celu(a)){P[8]=1.05;P[10]=1.3;P[9]=-.3;P[3]=.38}}
 else if(work)switch(j){
  case'gather':case'water':{if(j==='water'){const c=s(t*4);P[5]=P[8]=1.2+c*.4;P[7]=P[10]=.5;P[0]=.2;break}const c=(t*.95+id)%1,k=c<.55?sst(0,.55,c):1-sst(.55,.72,c);P[8]=.75+k*2;P[5]=.75+k*1.8;P[10]=.55+k*.5;P[7]=.6+k*.4;P[6]=-.28;P[9]=-.12;P[0]=.42-k*.55;P[1]=-.25+k*.35;P[11]=.3;P[13]=-.25;P[12]=.15;P[14]=.15;break}
  case'build':case'craft':{const c=(t*1.7+id)%1,k=c<.5?sst(0,.5,c):1-sst(.5,.64,c);P[8]=.9+k*1.25;P[10]=.5+k*1;P[5]=.95;P[7]=.75;P[0]=.26-k*.12;P[3]=.22;P[11]=.12;P[13]=-.12;break}
  case'farm':{const c=(t*.7+id)%1,k=c<.5?sst(0,.5,c):1-sst(.5,.68,c);P[8]=.7+k*1.3;P[5]=.9+k*1.2;P[7]=.5;P[10]=.6;P[6]=-.25;P[0]=.55-k*.4;P[11]=.35;P[12]=.3;P[13]=-.25;P[14]=.25;break}
  case'carp':{const c=s(t*5.2+id);P[8]=.95+c*.35;P[10]=1.05-c*.55;P[9]=.02;P[5]=.8;P[7]=.55;P[6]=-.2;P[0]=.42+c*.05;P[3]=.2;P[11]=.35;P[13]=-.3;P[12]=.25;P[4]=0;break}
  case'cocina':{const c=t*2.6+id;P[8]=.95+s(c)*.16;P[9]=.12+Math.cos(c)*.16;P[10]=.75;P[5]=.35;P[7]=1.1;P[0]=.2;P[3]=.25;P[4]=s(t*.5+id)*.15;break}
  case'banco':P[15]=1.35;P[11]=1.45;P[12]=1.4;P[13]=1.4;P[14]=1.35;P[5]=.7;P[7]=.9;{const k=Math.max(0,s(t*.9+id));P[8]=.7+k*(a.job==='clase'?(a.id%3?0:1.7):.8);P[10]=.9+(a.job==='clase'?-k*.7:k*.8)}P[4]=s(t*.7+id)*.3;break;
  case'mesa':P[15]=1.5;P[11]=1.45;P[12]=1.4;P[13]=1.4;P[14]=1.4;P[0]=.2;P[3]=.3;P[5]=1;P[7]=1.5;{const k=sst(.55,.75,s(t*.45+id));P[8]=.75+k*.5;P[10]=.9-k*.6}P[4]=0;break;
  case'teje':sit();{const c=s(t*4.4+id);P[5]=.85+c*.06;P[8]=.85-c*.06;P[7]=1.15;P[10]=1.15+c*.12;P[6]=P[9]=-.22;P[3]=.35;P[4]=0}break;
  case'lee':sit();P[5]=P[8]=.95;P[7]=P[10]=1.05;P[6]=P[9]=-.2;P[3]=.32;P[4]=s(t*.4+id)*.14;break;
  case'cielo':P[15]=1.95;P[11]=1.35;P[12]=.5;P[13]=1.25;P[14]=.35;P[0]=-.62;P[3]=-.5;P[5]=P[8]=-.75;P[6]=P[9]=.25;P[7]=P[10]=.1;break;
  case'barca':P[15]=1.3;P[11]=1.4;P[12]=1.2;P[13]=1.3;P[14]=1.1;P[8]=1.15+s(t*1.1+id)*.06;P[10]=.35;P[5]=1;P[7]=.75;P[6]=-.35;P[0]=.05;P[4]=s(t*.5+id)*.2;break;
  case'pide':sit();P[8]=1.35+s(t*1.2)*.08;P[10]=.35;P[9]=.1;P[3]=.2;P[5]=.5;P[7]=1.1;break;
  case'vende':{const c=a.bub?1:0;P[8]=.7+c*(1+s(t*4)*.3);P[10]=.9-c*.4;P[5]=.75;P[7]=.8;P[6]=-.05;P[4]=s(t*.6+id)*.4;break}
  case'cometa':P[8]=2.3+s(t*1.4+id)*.16;P[10]=.3;P[5]=1.7+s(t*1.1)*.2;P[7]=.9;P[3]=-.5;P[0]=-.12;P[11]=.2;P[13]=-.2;break;
  case'foto':P[5]=P[8]=1.5;P[7]=P[10]=1.35;P[6]=P[9]=-.38;P[0]=.08;P[11]=.15;P[13]=-.15;P[4]=0;break;
  case'yoga':{const k=.5+.5*s(t*.5+id);if(a.id%2){P[5]=P[8]=2.75;P[6]=P[9]=.12+k*.1;P[7]=P[10]=.2;P[11]=.75;P[12]=1.9;P[2]=s(t*.9)*.03}else{P[6]=1.45;P[9]=1.45;P[5]=P[8]=.05;P[11]=.8;P[12]=.9;P[13]=-.7;P[14]=.05;P[15]=.45}P[4]=0;break}
  case'gym':{const c=s(t*3.4+id),k=Math.max(0,c);P[15]=k*1.1;P[11]=P[13]=k*1.1;P[12]=P[14]=k*1.9;P[5]=P[8]=.2+k*1.2;P[7]=P[10]=.2;P[17]=Math.max(0,-c)*.25;P[0]=k*.2;break}
  case'musica':{const I=insOf(a),c=s(t*(I==='tambor'?9:6)+id);if(I==='tambor'){P[5]=.75+Math.max(0,c)*.7;P[8]=.75+Math.max(0,-c)*.7;P[7]=P[10]=.75;P[6]=P[9]=-.12;P[0]=.12}else if(I==='flauta'){P[5]=1.5;P[8]=1.45;P[7]=1.65;P[10]=1.7;P[6]=-.15;P[9]=-.62;P[3]=.1;P[1]=s(t*1.3)*.15}else if(I==='violin'){P[5]=1.55;P[7]=1.35;P[6]=.35;P[8]=1.25;P[10]=1.2+c*.4;P[9]=.1;P[2]=s(t*1.5)*.06;P[3]=.1;P[4]=.35}else if(I==='teclado'){P[5]=.85+c*.05;P[8]=.85-c*.05;P[7]=P[10]=.75;P[6]=-.05+s(t*2.1)*.12;P[9]=-.05-s(t*1.7)*.12;P[0]=.15;P[3]=.2}else{P[5]=1.02;P[6]=.3;P[7]=1.25+s(t*1.1)*.1;P[8]=.52+c*.05;P[9]=.02;P[10]=1.55+c*.16;P[4]=.2+s(t*.8)*.2}P[17]=Math.abs(s(t*3+id))*.06;P[11]=.06;P[13]=-.08;break}
  case'escuchar':P[2]=s(t*2.4+id)*.05;P[1]=s(t*1.2+id)*.12;P[5]=.15;P[8]=.15;P[3]=s(t*4.8+id)*.05;break;
  case'discute':{const c=s(t*4.6+id),q=s(t*1.1+id);P[8]=1.35+Math.max(0,c)*.55;P[10]=.25+Math.max(0,-c)*.5;P[9]=.02;if(q>.1){P[5]=1.1+c*.3;P[6]=.55;P[7]=.9}else{P[5]=-.1;P[6]=.5;P[7]=1.7}P[0]=.16+c*.05;P[3]=s(t*5.3+id)*.1-.05;P[1]=s(t*1.9+id)*.22;P[11]=.24;P[13]=-.24;P[4]=0;break}
  case'martillea':{const c=(t*1.5+id)%1,k=c<.5?sst(0,.5,c):1-sst(.5,.6,c);P[8]=.8+k*2.1;P[10]=.4+k*.8;P[5]=.8+k*1.9;P[7]=.5;P[6]=-.2;P[0]=.38-k*.5;P[3]=.2;P[11]=.35;P[13]=-.3;P[12]=.3;break}
  case'presente':{const m=a.prm;P[4]=0;if(m==='arrodilla'){kneel();const k=.5+.5*s(t*1.1+id);P[5]=P[8]=1.5+k*.7;P[6]=P[9]=.55;P[7]=P[10]=.4;P[3]=-.75}else if(m==='puno'){P[8]=2.5+Math.max(0,s(t*6+id))*.4;P[10]=.35;P[9]=.12;P[5]=.2;P[6]=.35;P[7]=1.2;P[3]=-.75;P[0]=-.08}else if(m==='saluda'){P[8]=2.6;P[9]=.15+s(t*8+id)*.4;P[10]=.2;P[3]=-.7;P[17]=Math.abs(s(t*4+id))*.35}else{P[8]=1.95;P[10]=2.05;P[9]=.12;P[3]=-.62;P[0]=-.1;P[5]=.1}break}
  case'clamar':kneel();{const k=.5+.5*s(t*1.5+id);P[5]=P[8]=1.7+k*.9;P[7]=P[10]=.55-k*.3;P[6]=P[9]=.28;P[3]=-.45;P[0]=-.05;P[4]=0}break;
  case'invent':{if(a.ph===0){P[0]=.95;P[5]=1.2+s(t*3)*.3;P[8]=1.3-s(t*3)*.3;P[11]=.3;P[12]=.5;P[14]=.4;P[15]=.3;break}const c=s(t*7+id);P[5]=1.15+c*.12;P[8]=1.25-c*.3;P[7]=.9;P[10]=.8+c*.2;P[6]=-.15;P[9]=-.15;P[0]=.3;P[3]=.3;P[4]=s(t*.7)*.15;break}
  case'fish':P[8]=1.1+s(t*1.1+id)*.06;P[10]=.35;P[5]=1;P[7]=.75;P[6]=-.35;P[0]=.05;P[11]=.12;P[13]=-.12;break;
  case'hunt':case'fightA':{const c=clamp(1-a.t,0,1),k=c<.7?sst(0,.7,c):1-sst(.7,.86,c)*1.3;P[8]=.9+k*1.7;P[10]=.3+k*1.1;P[5]=1.5;P[7]=.1;P[1]=-k*.5;P[0]=.18-k*.25;P[11]=.45;P[12]=.35;P[13]=-.45;P[14]=.1;break}
  case'pray':case'listen':case'worship':case'mourn':kneel();P[5]=P[8]=1.05;P[7]=P[10]=1.15;P[6]=P[9]=-.42;P[3]=j==='listen'?-.25:.42;P[0]=j==='worship'?.35+s(t*1.2+id)*.3:.12;if(j==='worship'){P[5]=P[8]=1.9+s(t*1.2+id)*.6;P[7]=P[10]=.2;P[6]=P[9]=.1}P[4]=0;break;
  case'rest':case'fire':sit();P[5]=.75;P[8]=.75+(j==='fire'?Math.max(0,s(t*1.1+id))*.7:0);P[7]=P[10]=.7;P[4]=s(t*.6+id)*.5;break;
  case'meal':sit();{const k=Math.max(0,s(t*3+id));P[8]=.9+k*.75;P[10]=1.1+k*.85;P[5]=.8;P[7]=1.1;P[3]=.15-k*.1}break;
  case'drink':kneel();P[0]=.65;{const k=Math.max(0,s(t*2.4));P[5]=P[8]=.9+k*.8;P[7]=P[10]=.5+k*1.4;P[6]=P[9]=-.3}break;
  case'warm':P[5]=P[8]=1.15+s(t*2)*.05;P[7]=P[10]=.35;P[6]=P[9]=-.1;P[0]=.12;break;
  case'forage':case'eat':P[0]=.7+s(t*.9+id)*.12;P[8]=1.2+s(t*3+id)*.45;P[5]=1;P[7]=.6;P[10]=.4;P[11]=.35;P[12]=.55;P[13]=-.05;P[14]=.45;P[15]=.22;break;
  case'preach':P[5]=1.7+s(t*1.6)*.45;P[8]=1.9+s(t*1.9+1)*.5;P[6]=.85;P[9]=.85;P[7]=.3;P[10]=.3;P[3]=-.2;P[1]=s(t*.8)*.3;break;
  case'speech':P[8]=1.9+s(t*2.3)*.7;P[10]=.5+s(t*2.9)*.35;P[9]=.35;P[5]=.9+s(t*1.7+1)*.4;P[7]=1.1;P[6]=.25;P[3]=-.12;P[1]=s(t*.9)*.35;P[0]=.06;break;
  case'vote':P[0]=.3;P[8]=1.3+s(t*2.2)*.25;P[10]=.5;P[5]=.9;P[7]=.7;P[3]=.25;break;
  case'protest':P[8]=2.5+s(t*4+id)*.22;P[10]=.3;P[5]=1.9+s(t*5+id)*.7;P[7]=.6;P[6]=.35;P[17]=Math.max(0,s(t*4+id))*.2;break;
  case'riot':{const c=(t*1.5+id)%1,k=c<.5?sst(0,.5,c):1-sst(.5,.62,c);P[8]=.8+k*2;P[10]=.5+k*.8;P[5]=1.2;P[7]=.5;P[0]=.2-k*.25;P[1]=-k*.4;P[11]=.4;P[13]=-.35;P[12]=.25;break}
  case'lucha':{const c=(t*1.35+id)%1,k=c<.55?sst(0,.55,c):1-sst(.55,.68,c);P[8]=.9+k*1.6;P[10]=.4+k*.8;P[9]=.2;P[5]=1.35;P[7]=1.1;P[6]=-.1;P[0]=.22-k*.2;P[1]=.25-k*.6;P[11]=.45;P[12]=.35;P[13]=-.4;P[14]=.15;P[17]=k*.1;break}
  case'tira':P[8]=1.5;P[10]=.1;P[5]=1.45;P[7]=.25;P[6]=-.35;P[1]=-.12;P[0]=.08+Math.max(0,s(t*5+id))*-.05;P[11]=.35;P[13]=-.35;break;
  case'rebel':P[8]=2.6+s(t*6+id)*.3;P[10]=.25;P[5]=2.1+s(t*7+id)*.6;P[7]=.5;P[6]=.35;P[17]=Math.max(0,s(t*6+id))*.35;P[0]=-.05;break;
  case'cheer':{const b=t*5.2+id;P[5]=2.5+s(b)*.5;P[8]=2.5-s(b)*.5;P[6]=.5;P[9]=.5;P[7]=.4;P[10]=.4;P[17]=Math.abs(s(b))*.7;P[11]=s(b)*.4;P[13]=-s(b)*.4;P[12]=.3;P[14]=.3;P[1]=s(b*.5)*.5;P[2]=s(b)*.12;break}
  case'fight':{const c=s(t*11+id);P[5]=1.45+Math.max(0,c)*.25;P[7]=1.7*(1-Math.max(0,c));P[8]=1.45+Math.max(0,-c)*.25;P[10]=1.7*(1-Math.max(0,-c));P[1]=c*.45;P[0]=.18;P[11]=.35;P[12]=.3;P[13]=-.35;P[14]=.3;P[17]=Math.abs(c)*.1;break}
  case'help':P[0]=.3;P[5]=1.1;P[8]=1.15+s(t*3)*.12;P[7]=P[10]=.5;break;
  case'art':P[8]=1.4+s(t*2.6+id)*.35;P[9]=.1+s(t*1.9)*.3;P[10]=.6;P[5]=.9;P[7]=1.3;P[4]=s(t*1.1)*.2;break;
  case'chat':case'date':case'trade':{const tk=!!a.bub;P[8]=tk?.9+s(t*3.1+id)*.35:.1;P[10]=tk?.95+s(t*4)*.3:.2;P[5]=tk?.4+Math.max(0,s(t*2.3))*.5:.08;P[7]=tk?.9:.2;P[3]=s(t*2.2+id)*.08;P[4]=0;break}
  case'rave':P[5]=s(t*7+id)*2;P[8]=s(t*6.1+id*2)*2;P[6]=.6;P[9]=.6;P[1]=s(t*2.7)*.8;P[2]=s(t*3.3)*.25;P[3]=s(t*4.4)*.4;break;
  case'techo':{const q=id%7;if(q<2.6){P[5]=2.6+s(t*4+id)*.35;P[8]=2.6-s(t*4+id)*.35;P[6]=.35+s(t*4+id)*.2;P[9]=.35-s(t*4+id)*.2}else if(q<5){P[15]=1.35;P[11]=P[13]=1.45;P[12]=P[14]=1.4;P[5]=P[8]=1;P[7]=P[10]=1.2;P[6]=P[9]=-.3;P[3]=.15}else{P[8]=2.4+s(t*3+id)*.3;P[9]=.3}P[4]=s(t*.7+id)*.5;break}
  case'bote':P[15]=1.35;P[11]=1.45;P[12]=1.4;P[13]=1.4;P[14]=1.35;P[5]=P[8]=.8;P[7]=P[10]=1.1;P[6]=P[9]=-.25;P[4]=s(t*.6+id)*.4;break;
  case'remo':{const q=s(t*2.1);P[15]=1.3;P[11]=1.4;P[12]=1.2;P[13]=1.3;P[14]=1.1;P[0]=.15+q*.25;P[5]=P[8]=1.1-q*.35;P[7]=P[10]=.5+q*.45;break}
  case'luto':P[5]=P[8]=.72;P[7]=P[10]=1;P[6]=P[9]=-.44;P[3]=.44+s(t*.8+id)*.03;P[4]=0;break;
  case'llora':{const q=s(t*7+id)*.04;P[5]=P[8]=1.75;P[7]=P[10]=2.05;P[6]=P[9]=-.42;P[3]=.5;P[0]=.22+q;P[17]=Math.abs(q)*.8;break}
  case'carga':P[8]=2.7;P[10]=.35;P[5]=.2;break;
  case'esposado':P[5]=P[8]=-.65;P[7]=P[10]=.75;P[6]=P[9]=-.32;P[3]=.5;P[0]=.12;P[4]=s(t*.9)*.25;break;
  case'jura':P[8]=2.35;P[10]=.5;P[9]=.25;P[5]=.75;P[7]=1;P[6]=-.25;P[4]=0;break;
  case'corona':P[5]=P[8]=1.95+s(t*1.1)*.1;P[7]=P[10]=.35;P[6]=P[9]=-.14;P[3]=.1;break;
  case'firma':P[0]=.42;P[8]=1.05+s(t*8)*.05;P[10]=.75;P[9]=-.12+s(t*3.4)*.08;P[5]=.95;P[7]=.8;P[3]=.42;P[4]=0;break;
  case'mano':P[8]=1.15+s(t*6)*.1;P[10]=.35;P[9]=-.1;P[5]=.1;P[4]=0;P[0]=.08;break;
  case'saludo':P[8]=2.15;P[10]=2.05;P[9]=.5;P[5]=.02;P[4]=0;P[0]=-.03;break;
  case'iza':{const c=s(t*3.2);P[5]=2.3+c*.5;P[8]=2.3-c*.5;P[7]=.6-c*.3;P[10]=.6+c*.3;P[6]=P[9]=-.12;P[3]=-.5;break}
  case'asombro':P[5]=P[8]=1.95;P[7]=P[10]=2.1;P[6]=P[9]=.1;P[3]=-.05;P[4]=s(t*.8+id)*.3;break;
  case'filma':P[8]=1.75;P[10]=1.75;P[9]=-.1;P[5]=1.5;P[7]=1.5;P[6]=-.25;P[4]=0;P[11]=.15;P[13]=-.15;break;
  case'doomed':kneel();P[3]=.55;P[5]=P[8]=-.6;P[7]=P[10]=.8;P[6]=P[9]=-.35;P[4]=0;break;
  case'defend':P[8]=.55;P[10]=.9;P[9]=.35;P[4]=s(t*.7+id)*.6;break;
  case'herd':P[8]=1+s(t*2+id)*.2;P[10]=.4;P[0]=.2;break;
  case'play':P[17]=Math.abs(s(t*6+id))*.5;P[5]=1.8+s(t*6+id);P[8]=1.8-s(t*6+id);break}
 if(!walk&&j!=='presente'&&j!=='sleep'&&!a.ac&&teMira(a)){const q=Math.atan2(camera.position.x-X3(a.x),camera.position.z-Z3(a.y))-R0.hd,d=Math.atan2(Math.sin(q),Math.cos(q));P[4]=clamp(d,-1.15,1.15);P[1]+=clamp(d-P[4],-.7,.7);P[3]=-.5}
 if(work&&!a.carry&&celu(a)){const f=a.ac;P[8]=f?1.9:1.05;P[10]=f?.75:1.3;P[9]=-.24;P[3]=f?-.05:.38;if(f){P[5]=.15;P[7]=.2;P[17]=0}}
 if(a.carry==='cartel'){if(!(work&&j==='protest')){P[8]=2.35;P[10]=.35}}
 else if(a.carry&&a.carry!=='torch'&&!(work&&j==='water')){P[5]=P[8]=1.15;P[7]=P[10]=.55;P[6]=P[9]=-.02}
 else if(a.carry==='torch'&&!(work&&j==='rebel')){P[8]=1.5;P[10]=.7}
 else if(a.temp<.45&&!['fight','flee'].includes(j)){P[5]=P[8]=.85;P[7]=P[10]=1.75;P[6]=P[9]=-.5;P[0]+=.15;P[2]+=s(t*38)*.025}
 if(old&&!P[15]&&a.st!=='ascend'){P[0]+=.24;P[3]-=.15;if(j!=='cheer'){P[8]=.62+(walk?s(R0.wp)*.15:0);P[10]=.35;P[9]=.12}}
 return P}
function faceOf(a,t){const bl=((t+a.id*.37)%3.7)<.11;if(a.held||a.fly>0||['flee','swim'].includes(a.job)||(a.emo&&a.emo.k==='!'&&a.job!=='cheer'))return 5;if(a.role==='loco')return bl?1:6;if(a.job==='fight'||a.job==='rebel'||a.job==='protest'||a.job==='riot'||a.job==='lucha'||a.job==='discute'||a.job==='martillea'||a.job==='presente'&&a.prm==='puno'||a.job==='stalk'||(a.emo&&a.emo.k==='anger'))return bl?1:4;if(['pray','worship','misa'].includes(a.job)||a.hb==='yoga'&&a.job==='hobby')return 1;if(a.job==='clamar')return bl?1:a.bub&&((t*7+a.id)|0)%2?7:3;
 if(a.bub&&a.job!=='mourn'&&((t*7+a.id)|0)%2)return 7;if(bl)return 1;if(a.job==='mourn'||a.job==='luto'||a.job==='llora'||a.job==='esposado'||a.job==='techo'&&a.id%2||a.sick||a.mood<-.35||(a.emo&&a.emo.k==='sad'))return 3;if(a.job==='cheer'||a.mood>.3||['hobby','musica','escuchar','taberna'].includes(a.job)||a.age<14&&a.job==='play'||(a.emo&&a.emo.k==='heart'))return 2;return 0}
// con celulares, mucha gente camina mirándolo; en los actos, filman
const celu=a=>!Z.fl&&Z.e>=7&&!a.carry&&a.age>=11&&!a.run&&!a.in&&(a.ac?['escuchar','cheer','asombro','saludo'].includes(a.job)&&a.id%5<2:((a.id*13+(U.uT.value/9|0))%10)<3.4&&(a.st==='walk'?!['hunt','fightA','stalk','flee','leave'].includes(a.job):['wander','rest','chat','listen','escuchar'].includes(a.job)));
function toolOf(a){if(a.tool!==undefined)return a.tool;if(a.ac&&a.job==='filma')return'camara';if(Z.e>=7&&celu(a))return'cel';if(a.carry==='cartel')return'cartel';const j=a.job,e=Z.e,w=a.st==='work',hunt=j==='hunt'||j==='fightA';if(a.carry==='torch')return'antorcha';if(a.carry)return null;
 if(hunt)return e>=4&&has(curZC(),19)?'rifle':e>=2?'arco':'lanza0';if(j==='gather')return e<2?'hacha0':'hacha1';if(j==='build'||j==='craft'||j==='martillea')return e<2?'martillo0':'martillo1';if(j==='farm')return'azada';if(j==='carp')return w?e<1?'hacha0':'sierra':null;if(j==='repara')return e<2?'martillo0':'martillo1';if(j==='cocina')return w?'cuchara':null;if(j==='mar')return'cana';if(j==='ensenar'&&e>=3)return'libro';if(j==='entrena'&&w)return armOf(a);if(j==='hobby'){const D=HOB[a.hb];if(D&&w&&D.t)return D.t;if(a.hb==='tejer'&&w)return'agujas';if(a.hb==='cocina'&&w)return'cuchara';return null}if(j==='fish')return w?'cana':null;if(j==='invent'&&a.ph===1&&w)return e<2?'martillo0':'martillo1';if(j==='art'&&w)return'pincel';if(a.role==='guardia'){if(['taberna','compra','ofrenda','misa','pray','rest','fire','meal','chat'].includes(j))return null;return e>=6&&(Z.siege||Z.riot&&e>=7)?(e>=7?'fusil':'rifle'):armOf(a)}if(a.age>=Z.lifespan-12&&!['cheer','rest','fire','pray','meal'].includes(j))return'baston';return null}
const SASH={parlamento:'#2f4a8a',democracia:'#c8a02e',planeta:'#4fc8d8',republica:'#a83a3a'};
const isLead=a=>Z.gov&&Z.gov.l===a.id;
function hatsOf(a){const o=[];if(a.hat!==undefined){if(a.hat)o.push(a.hat);return o}const e=Z.e,b=Z.biome,c=curZC(),g=c?gvOf(c).t:'tribu',cap=c&&isCap(c,Z.ci);
 if(isLead(a)&&a.cor!==2){if(e<2||g==='tribu'||g==='cacicazgo')o.push('plumas');else if(cap&&['monarquia','feudal','absoluta','imperio'].includes(g))o.push('corona');else if(cap&&g==='dictadura')o.push(e>=6?'gorra':'casco');else if(cap&&g==='teocracia')o.push('turbante');else if(cap&&g==='republica')o.push('laurel');else if(e===6)o.push('copa')}
 else if(a.role==='guardia')o.push(e<2?(a.id%2?'vincha':'plumas'):e<6?'casco':'gorra');else if(a.of==='sacerdote'&&e>=2&&a.age>=16)o.push('mitra');else if(e>=3&&(a.job==='cocina'||a.of==='cocinero')&&a.age>=16)o.push('chef');else if(e>=4&&a.of==='medico'&&(a.job==='curar'||a.job==='consulta'))o.push('cofia');else if(e>=6&&(a.job==='build'||a.job==='repara'||a.of==='obrero'&&a.job==='factory'))o.push('obra');else if(a.cls===2&&e>=2&&e<6&&a.age>=18&&(a.sex==='m'?e>=4:1))o.push(a.sex==='m'?'noble':'tiara');else if(a.of==='musico'&&e>=4&&e<8&&a.job==='musica')o.push('boina');else if(a.role==='inventor'&&e>0)o.push('gafas');else if(b==='desierto'&&e<6)o.push('turbante');else if((b==='tundra'||(Z.snowAmt>.3&&a.id%2))&&e<7&&a.ce!=null)o.push('capucha');else if(e===6&&a.sex==='m'&&a.cls===2&&a.age>18)o.push('copa');else if((a.job==='farm'||a.job==='herd')&&e>=1&&e<8)o.push('paja');else if(b==='selva'&&e<2&&a.id%2)o.push('vincha');else if(e>=8&&a.id%3===0)o.push('visor');
 if(a.md&&e<8&&!o.length)o.push('capucha');if(a.prophet>0||a.bless>0||a.role==='santo')o.push('halo');return o}
const M0=mNew(),M1=mNew(),M2=mNew(),M3=mNew(),M4=mNew(),MH=mNew();
function drawPerson(a,rd,dead){
 const t=U.uT.value,R0=a._r||(Object.defineProperty(a,'_r',{value:{p:new Float32Array(18),hd:a.dir<0?-1.2:1.2,wp:a.id,x:a.x,y:a.y,h:0,sc:1},writable:true,configurable:true,enumerable:false}),a._r);
 if(a.mir>0)a.mir-=rd;const mx=a.x-R0.x,my=a.y-R0.y,md=Math.hypot(mx,my);if(md>30){R0.x=a.x;R0.y=a.y}else{R0.x=a.x;R0.y=a.y;R0.wp+=md*1.02}
 const walk=a.st==='walk'&&speed>0&&!dead,wet=!dead&&a.yo==null&&a.hd0==null&&onWater(a)&&!a.held&&!(a.fly>0);
 let th=R0.hd;if(walk&&md>.002)th=Math.atan2(mx,my);else if(a.look&&a.st==='work')th=Math.atan2(a.look[0]-a.x,a.look[1]-a.y);else if(a.dk&&Z.dock)th=Math.atan2(Z.dock.ux,Z.dock.uy)+(a.dk%2?.5:-.5);else if(a.job==='musica'||a.job==='hobby'&&a.st==='work')th=.25+(a.id%5-2)*.2;else if(a.obj&&a.obj.x!=null&&a.st==='work'&&!['forage'].includes(a.job))th=Math.atan2(a.obj.x-a.x,(a.obj.ty&&!FLAT[a.obj.ty]?a.obj.y-6:a.obj.y)-a.y);else if(a.st==='work'){if(['pray','study','trade'].includes(a.job))th=Math.PI;else if(a.job==='fire'||a.job==='warm')th=Math.atan2(PX-10-a.x,PY+2-a.y);else if(['listen','cheer','worship','rebel','protest'].includes(a.job))th=Math.atan2(PX+(a.job==='worship'?17:0)-a.x,PY+2-a.y);else if(a.job==='invent'&&a.ph===1)th=Math.atan2(WX-a.x,WY-2-a.y);else if(a.job==='fish'){const s=Z.shore&&nearest(Z.shore,a);if(s)th=Math.atan2(s.wx-a.x,s.wy-a.y)}else if(a.job==='mourn'&&Z.cem)th=Math.atan2(Z.cem.x-a.x,Z.cem.y-8-a.y);else if(a.job==='preach'||a.job==='speech')th=.3;else if(a.job==='vote')th=Math.atan2(PX-14-a.x,PY-12-a.y)}if(a.hd0!=null)th=a.hd0;
 let dh=th-R0.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));R0.hd+=dh*Math.min(1,rd*9);
 const P=poseOf(a,R0,t+a.id,walk,wet),p=R0.p,k=Math.min(1,rd*(walk?22:11));for(let i=0;i<18;i++)p[i]=i===16&&a.fly>0?P[i]:p[i]+(P[i]-p[i])*k;
 const kid=a.age<14,ag=a.age,sc=(ag<4?.42+ag*.035:ag<14?.55+(ag-4)*.026:ag<18?.82+(ag-14)*.045:1)*(1+(a.ht?.07:0)-(a.sex==='f'?.035:0))*PS,hs=ag<4?1.5:kid?1.32-(ag-4)*.016:1.02;
 const old=ag>=Z.lifespan-12,e=a.ce==null?Z.e:a.ce,bio=Z.biome,cold=a.temp<.35;
 const dk=R0.dk||0;R0.dk=dk+((a.dk&&!dead?1:0)-dk)*Math.min(1,rd*2.2);const D_=Z.dock,dq=dk>.02&&D_?[D_.ux*dk*(4+(a.dk||1)*2.7)-D_.uy*dk*((a.dk||1)%2?1:-1)*1.1,D_.uy*dk*(4+(a.dk||1)*2.7)+D_.ux*dk*((a.dk||1)%2?1:-1)*1.1]:null,bk_=a.job==='hobby'&&a.hb==='bici'&&a.st==='walk'&&!dead;let y=a.yo!=null?a.yo:dq?lerp(standH(a.x,a.y),1.36,Math.min(1,dk*3)):standH(a.x,a.y);if(a.tc)y=a.tc.b?(a.tc.b._y||0)+a.tc.h:boteY(a.tc.v)+.35;if(wet)y=(Z.fl?Math.max(0,flL(Z,a.x,a.y)):0)-1.9*sc*1.2+Math.sin(t*2+a.id)*.15;let hh=a.held?14:a.fh||0;R0.h+=(hh-R0.h)*Math.min(1,rd*8);y+=R0.h;_sp.center.set(X3(a.x),y+2,Z3(a.y));_sp.radius=9;if(!_pf.intersectsSphere(_sp)){R0.sy=y;R0.top=y+5.2*sc;R0.sc=sc;R0.hx=X3(a.x);R0.hy=y+4*sc;R0.hz=Z3(a.y);return}
 const skin=mul(LC(a.sk),cold?.9:1);if(cold){skin[2]*=1.25;skin[0]*=.88}if(a.sick){skin[0]*=.86;skin[1]*=1.05;skin[2]*=.8}
 const cl=LC(a.negro?a.id%3?'#1c1b21':'#2a2630':a.cl),pa=LC(a.negro?'#17161b':a.pa),hr=old?[.62,.62,.62]:LC(a.hr);
 const legL=2.9,m=M0;m.fill(0);m[0]=m[4]=m[8]=sc;m[9]=X3(a.x)+(dq?dq[0]:0);m[10]=y;m[11]=Z3(a.y)+(dq?dq[1]:0);if(bk_)add3('bici',m[9],y,m[11],R0.hd,.72*sc/PS);mY(m,R0.hd);
 if(dead){const f=clamp((1.6-dead)*2.2,0,1);mX(m,-f*1.5);m[10]+=.3-clamp((.5-dead)*3,0,1.6)}
 R0.sy=y;R0.top=y+(7.2+hs*.2)*sc;
 const drop=p[15];mT(m,0,legL-drop+p[17],0);if(p[16]){mT(m,0,1,0);mX(m,p[16]);mT(m,0,-1,0)}if(p[2])mZ(m,p[2]);
 if(GT_.on){gteBody(a,rd,dead,R0,p,m,sc,hs,walk,wet,e,kid,old,drop);return}
 // piernas
 const robe=bio==='desierto'&&e<6&&!kid?'robe':a.sex==='f'&&e<7?(e<1?'skirtS':'skirtL'):e<4?'skirtS':null,bare=e<4&&bio!=='tundra',legc=e<4?(bare?skin:pa):a.sex==='f'&&e<7?skin:pa,shoe=e<1?skin:e===7?SHOE7:SHOE,kl=kid?.8:1;
 for(let s=0;s<2;s++){const g=mCp(M1,m);mT(g,s?-.36:.36,.05,0);mX(g,-p[s?13:11]);pPut('thigh',g,1,kl,1,legc);mT(g,0,-1.5*kl,0);mX(g,p[s?14:12]);pPut('shin',g,1,kl,1,e<4&&!bare?SHOE:legc);mT(g,0,-1.36*kl,0);mX(g,p[s?13:11]-p[s?14:12]);pPut('foot',g,1,1,1,shoe)}
 // torso
 const T=mCp(M2,m);mX(T,p[0]*.55);if(robe){const sq=drop>.8?.55:1;const g=mCp(M3,T);mT(g,0,.3,0);if(drop>.8)mX(g,-.5);pPut(robe,g,(a.wd?1.14:1),sq*kl,1+(walk?Math.abs(p[11])*.35:0),robe==='robe'?cl:e<1?cl:pa)}
 mY(T,p[1]);mX(T,p[0]*.45);const wd=a.wd?1.16:1,br=1+Math.sin(t*1.6+a.id)*.012;pPut(a.sex==='f'&&!kid?'torF':'torM',T,wd*br,kid?.92:1,wd*br*(bio==='tundra'&&e<6?1.2:1),cl);
 if(e>0&&!kid){const g=mCp(M3,T);mT(g,0,.32,0);pPut('belt',g,wd*1.02,1,wd*1.04,e>=8?LC(a.acc||'#5fe0ff'):e>=4?SHOE:LC('#c9a26a'))}
 if(e>=6&&!kid&&a.sex==='m'||e>=8){pPut('strip',T,e>=8?.7:1,1,1,e>=8?[1.2,2.4,2.8]:e===6?LC(a.id%2?'#8a2a2e':'#e8e4da'):LC(sh(a.cl,40)))}
 const chief=isLead(a),gt=chief&&curZC()?gvOf(curZC()).t:'';if(chief&&SASH[gt]&&e>=5&&a.age>=16)pPut('strip',T,1.5,1.05,1.12,LC(SASH[gt]));if(chief&&(e<6||gt==='absoluta'||gt==='monarquia')||a.prophet>0||a.falso||a.role==='santo'){const g=mCp(M3,T);mT(g,0,2.15,0);mX(g,walk?.22:.06);pPut('cape',g,1,1,1,chief?LC(a.role==='santo'&&!chief?'#efe8da':Z.gov.tyr?'#5a1420':gt==='imperio'?'#6a2a86':gt==='teocracia'?'#efe8da':'#a8283a'):LC('#efe8da'))}
 // brazos
 const slv=e<1?skin:cl,tl=toolOf(a);for(let s=0;s<2;s++){const g=mCp(M1,T),sg=s?-1:1;mT(g,sg*.86*wd,2.0*(kid?.92:1),0);mX(g,-p[s?8:5]);mZ(g,sg*p[s?9:6]);pPut('uarm',g,1,kl,1,slv);mT(g,0,-1.02*kl,0);mX(g,-p[s?10:7]);pPut('farm',g,1,kl,1,e<4&&bio!=='tundra'?skin:slv);mT(g,0,-1*kl,0);pPut('hand',g,1,1,1,skin);
  if(s&&tl&&!wet&&!dead){mT(g,0,-.12,.05);mX(g,tl==='rifle'?-.05:tl==='baston'?p[8]+p[10]+.0:tl==='arco'?1.35:tl==='cana'?1.1:tl.startsWith('lanza')?(a.role==='guardia'&&a.job!=='fightA'?p[8]+p[10]:1.2):tl==='antorcha'?p[8]+p[10]-.1:1.45);if(tl==='rifle')mX(g,-.0);pPut('T'+tl,g,1);if(tl==='antorcha'){mT(g,0,2,0);TORCH.push([g[9],g[10],g[11]])}}}
 const ins=(a.job==='musica'||a.job==='hobby'&&a.hb==='tocar')&&a.st==='work'&&!dead?insOf(a):null;if(ins){const g=mCp(M1,T),vi=ins==='violin';mT(g,vi?.55:ins==='flauta'?-.1:.05,vi?2.15:ins==='flauta'?1.5:1.12,vi?.75:.72);if(ins==='guitarra'||ins==='laud')mZ(g,.3);if(vi){mY(g,-.7);mZ(g,.1)}pPut('I'+ins,g,.92)}
 if(e>=2&&e<8&&!kid&&a.st==='work'&&['cocina','carp','craft','vender'].includes(a.job)){pPut('strip',T,4.1,1.15,1.16,LC(a.job==='cocina'?'#f2ede0':a.job==='vender'?'#3f7a5a':'#6b4526'))}if(a.lx&&e>=2&&!kid){const g=mCp(M3,T);mT(g,0,.34,0);pPut('belt',g,wd*1.05,.8,wd*1.07,LC('#e0b23a'));if(a.sex==='m'&&e>=3&&e<6){const g2=mCp(M3,T);mT(g2,0,2.15,0);mX(g2,walk?.2:.05);pPut('cape',g2,.92,.72,.95,LC(sh(a.cl,-26)))}}if(a.of==='sacerdote'&&e>=2&&!kid)pPut('strip',T,1.3,1.1,1.12,LC('#d8a83a'));if(a.of==='medico'&&e>=6&&!kid&&e<8)pPut('strip',T,1,1,1.12,[.95,.95,.95]);
 if(a.carry&&CR[a.carry]&&!dead){const g=mCp(M1,T);mT(g,0,1.35,1.35);pPut('C'+a.carry,g,.95)}
 // cabeza
 const h=mCp(MH,T);mT(h,0,2.42*(kid?.92:1),0);mX(h,p[3]*.6-p[0]*.4);mY(h,p[4]);mT(h,0,.98*hs,.04);mX(h,p[3]*.4);
 pPut('head',h,hs,hs,hs,skin);const fi=pPut('face',h,hs);const F=pI.face.geometry.attributes.aF;F.array[fi*2]=dead?1:faceOf(a,t);F.array[fi*2+1]=a.sex==='f'&&!kid?0:1;
 const hat=hatsOf(a),cov=hat.some(x=>x==='turbante'||x==='capucha'||x==='casco');const hst=hat.length&&['mohawk','curly','bun'].includes(a.hs)&&hat.some(x=>['noble','mitra','chef','cofia','obra','boina','copa','gorra','paja'].includes(x))?'short':a.hs==='curly'||PT['h_'+a.hs]?a.hs:'short';if(!cov)pPut(a.bald&&ag>45?'h_bald':'h_'+(ag<3?'short':hst),h,hs,ag<3?hs*.96:hs,hs,hr);else if(a.hs==='long'&&a.sex==='f')pPut('h_long',h,hs*.95,hs*.95,hs*.95,hr);
 if(a.beard&&ag>20)pPut('beard',h,hs*(old?1.06:1),hs*(old?1.25:1),hs,hr);for(const x of hat)pPut('H'+x,h,hs);
 R0.hx=h[9];R0.hy=h[10];R0.hz=h[11]}
const TORCH=[],_pf=new THREE.Frustum();
// de lejos se usan piezas más simples
const PLO=(()=>{const G={},lb=(r0,r1,l)=>{const g=new THREE.CapsuleGeometry(1,1,1,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=clamp(.5-y,0,1),r=lerp(r0,r1,t);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);p.setY(i,y>.5?(y-.5)*r0:y<-.5?-l+(y+.5)*r1:-(.5-y)*l)}g.computeVertexNormals();return g};
 const sq=(r,w,h,x,y,z,a,b,c)=>{const g=new THREE.SphereGeometry(r,w,h);g.scale(a,b,c);g.translate(x,y,z);return g};
 G.uarm=lb(.29,.22,1.05);G.farm=lb(.22,.17,.95);G.thigh=lb(.37,.27,1.5);G.shin=lb(.27,.19,1.35);G.hand=sq(.25,5,3,0,-.12,0,.85,1.15,.7);G.foot=sq(1,5,3,0,-.02,.2,.27,.2,.5);G.head=sq(.92,10,7,0,-.06,0,.95,1.06,.95);return G})();
let pLo=null;
function peopleBegin(){_pf.setFromProjectionMatrix(_mv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const lo=cam.dist>(Q.lod<50?55:105)?1:0,sm=Q.lod<100;if(pLo!==lo+sm*2){pLo=lo+sm*2;for(const k in PLO)pI[k].geometry=lo?PLO[k]:PT[k];for(const k of['hand','foot','belt','strip','beard','uarm','farm','shin'])pI[k].castShadow=!lo&&!sm&&!['hand','foot','belt','strip'].includes(k)||k==='shin'&&!sm}
 for(const k in pI)pN[k]=0;TORCH.length=0}
function peopleZone(rd){for(const a of Z.ppl){if(a.in){if(a._r){a._r.x=a.x;a._r.y=a.y}continue}drawPerson(a,rd,0)}
 if(Z.dying)for(const d of Z.dying)drawPerson(d.a,rd,d.t)}
function peopleEnd(){pI.face.geometry.attributes.aF.needsUpdate=true;for(const k in pI)done(pI[k],pN[k])}
