// La marca de cada casa: una tablilla en la puerta, un escudo con estandarte si tienen plata, un dibujo de luz en el futuro. Tachada si están peleados.
// ---- figuras simples, iguales en la puerta y en el árbol de la familia (en un cuadro de 40×40) ----
const LNG=[(p,d,o)=>{d(20,20,6.4,o);for(let i=0;i<8;i++){const a=i*.7854,c=Math.cos(a),s=Math.sin(a);p([[20+c*8.6-s*1.7,20+s*8.6+c*1.7],[20+c*8.6+s*1.7,20+s*8.6-c*1.7],[20+c*13,20+s*13]],o)}},
 (p,d,o,c)=>{d(19,20,11,o);d(24,17.4,9.4,c)},
 (p,d,o,c)=>{p([[7,20],[13,14],[21,13],[27,18],[33,12.5],[32,20],[33,27.5],[27,22],[21,27],[13,26]],o);d(13.4,18.4,1.5,c)},
 (p,d,o)=>{p([[18.2,20],[21.8,20],[22.6,33],[17.4,33]],o);d(20,13,6.4,o);d(14,18,5,o);d(26,18,5,o)},
 (p,d,o,c)=>{p([[5,31],[16,10],[21,19],[25,14],[35,31]],o);p([[13.4,15],[16,10],[18.6,14.6],[16,17]],c)},
 (p,d,o,c)=>{p([[6,20],[13,13.6],[20,11.6],[27,13.6],[34,20],[27,26.4],[20,28.4],[13,26.4]],o);d(20,20,5.4,c);d(20,20,2.4,o)},
 (p,d,o,c)=>{d(13,20,6.6,o);d(13,20,2.8,c);p([[18,18.4],[34,18.4],[34,26],[31,26],[31,21.6],[28.4,21.6],[28.4,25],[25.6,25],[25.6,21.6],[18,21.6]],o)},
 (p,d,o)=>{p([[19,12],[21,12],[21,34],[19,34]],o);for(let i=0;i<4;i++)for(const s of[-1,1])p([[20,12+i*4.6],[20+s*3.4,8.6+i*4.6],[20+s*6,11+i*4.6],[20+s*3.6,15.4+i*4.6]],o);p([[18.2,11],[20,5],[21.8,11]],o)},
 (p,d,o,c)=>{p([[5,29],[5,23],[11,15],[20,11],[28,13],[32,18],[30,22],[26,19],[21,20],[21,25],[26,29]],o);d(25.4,20.6,3,c)},
 (p,d,o)=>p(Array.from({length:10},(_,i)=>{const a=i*.6283-1.5708,r=i%2?5.6:14;return[20+Math.cos(a)*r,21+Math.sin(a)*r]}),o),
 (p,d,o)=>{p([[13,20],[27,20],[27,29],[24,34],[16,34],[13,29]],o);for(const[x,y]of[[13,10],[16.7,7],[20.4,7.6],[24.1,10]])p([[x,y],[x+2.9,y],[x+2.9,21],[x,21]],o);p([[27,21],[32,17],[34,19.4],[27,28]],o)},
 (p,d,o,c)=>{p([[6,14],[16,17],[20,13],[25,14],[33,8],[28,20],[22,27],[12,26],[17,21]],o);p([[25,12],[30,11],[26,15]],o);d(23.6,15.6,1.1,c)},
 (p,d,o)=>{p([[9,10],[27,10],[31,14],[27,18],[9,18]],o);p([[17,18],[22,18],[22,33],[17,33]],o)},
 (p,d,o,c)=>{p([[9,17],[31,17],[30,27],[26,32],[14,32],[10,27]],o);p([[7,13.4],[33,13.4],[33,16],[7,16]],o);p([[18,10],[22,10],[22,13.4],[18,13.4]],o);d(20,24,2.6,c)},
 (p,d,o,c)=>{p([[12,16],[28,16],[25,30],[20,34],[15,30]],o);p([[12,17],[5,12],[7,6],[11,6],[9.4,10],[16,15]],o);p([[28,17],[35,12],[33,6],[29,6],[30.6,10],[24,15]],o);d(16.6,21,1.4,c);d(23.4,21,1.4,c)},
 (p,d,o,c)=>{p([[5,16],[35,16],[35,28],[30,28],[28,23],[24,21],[16,21],[12,23],[10,28],[5,28]],o);for(const x of[9,15,21,27])p([[x,11],[x+3.4,11],[x+3.4,16],[x,16]],o)}];
// k: cómo viven (el escudo cambia) · v: peleados
function lnEsc(F,k=F.k,v=0){const L=[],h=F.b[1],p=(q,c)=>L.push({k:'p',p:q,c}),d=(x,y,r,c)=>L.push({k:'c',x,y,r,c});let c,o;
 if(k===2){const s=(q,w)=>[[20-17*q,20-18*q],[20+17*q,20-18*q],[20+17*q,20+3*q],[20+10*q,20+14*q],[20,20+20*q],[20-10*q,20+14*q],[20-17*q,20+3*q]];c=hsl(h,56,34);o='#ffe9b8';p(s(1),'#d9a63c');p(s(.87),c)}
 else if(k===1){c=hsl(h,42,36);o='#f8ecd2';d(20,20,19.4,hsl(h,40,22));d(20,20,17.2,c)}
 else{c='#7c5635';o='#e9d3a6';p([[2,5],[37,3],[38,35],[3,37]],'#573a22');p([[4.4,7.2],[34.8,5.4],[35.6,33],[5.2,34.8]],c)}
 (LNG[F.b[0]]||LNG[0])(p,d,o,c);if(v){p([[4,8],[8,4],[36,32],[32,36]],'#c8301f');p([[32,4],[36,8],[8,36],[4,32]],'#c8301f')}return L}
const lnSvg=(F,cl='',k)=>`<svg class="elg ${cl}" viewBox="0 0 40 40" aria-hidden="true">${lnEsc(F,k).map(s=>s.k==='c'?`<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.c}"/>`:`<path d="M${s.p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${s.c}"/>`).join('')}</svg>`;
// ---- una lámina con 16 marcas de 128 ----
const lnCv=document.createElement('canvas');lnCv.width=lnCv.height=512;const lnTx=new THREE.CanvasTexture(lnCv);lnTx.colorSpace=THREE.SRGBColorSpace;lnTx.anisotropy=4;const lnSl=Array.from({length:16},(_,i)=>({k:'',u:-1,x:i%4*128,y:(i>>2)*128}));let lnFr=0;
function lnSlot(F){const v=F.v?1:0,k=F.i+'_'+F.k+'_'+v+'_'+F.b;let b=null;for(const s of lnSl){if(s.k===k){s.u=lnFr;return s}if(!b||s.u<b.u)b=s}if(b.u===lnFr)return null;b.k=k;b.u=lnFr;const x=lnCv.getContext('2d');x.save();x.clearRect(b.x,b.y,128,128);x.translate(b.x+4,b.y+4);x.scale(3,3);emPinta(x,lnEsc(F,F.k,v));x.restore();lnTx.needsUpdate=true;return b}
{const g=new THREE.PlaneGeometry(1,1).toNonIndexed(),n=14;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(18).fill(1),3));g.setAttribute('aFx',new THREE.Float32BufferAttribute(new Float32Array(12),2));g.setAttribute('aSl',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aEm',new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
 PI_.lnMa=inst(g,mkMat({nosnow:1,key:'lnMa',side:THREE.DoubleSide,patch:s=>{s.uniforms.uEm={value:lnTx};s.vertexShader=s.vertexShader.replace('varying vec3 vOp;','varying vec3 vOp;attribute vec4 aSl;attribute float aEm;varying vec4 vSl;').replace('vFx=aFx;','vFx=vec2(aEm,0.);vSl=aSl;');s.fragmentShader=s.fragmentShader.replace('varying vec3 vOp;','varying vec3 vOp;varying vec4 vSl;uniform sampler2D uEm;').replace(' diffuseColor.rgb*=1.-.22*uWet;',' {vec4 tl=texture2D(uEm,mix(vSl.xy,vSl.zw,clamp(vOp.xy+.5,.01,.99)));if(tl.a<.4)discard;diffuseColor.rgb*=tl.rgb;}')}}),n,{cast:false});
 const K0=new Kit();K0.ao=2;K0.cyl(0,-1,0,.24,7.4,6,'#6b4a2c');K0.box(1.5,5.7,0,3.6,.34,.34,'#5a3a22');K0.box(.7,4.9,0,.2,1.1,.2,'#5a3a22',{});PI_.lnP0=inst(K0.geo(),matB,14);
 const K1=new Kit();K1.ao=2;K1.box(0,-1,0,1.3,2,1.3,'#cfc4ae');K1.cyl(0,1,0,.17,8,6,'#2f3338');K1.box(1.7,8.2,0,4,.24,.24,'#2f3338');K1.blob(0,9.3,0,.42,.42,.42,'#d9a63c',0,0,{});PI_.lnP1=inst(K1.geo(),matB,14);
 const K2=new Kit();K2.ao=2;K2.cyl(0,-1,0,1.1,1.6,14,'#e6eef1',{top:'#ffffff'});K2.cyl(0,.6,0,.8,.16,14,'#7fe8ff',{em:1.8});PI_.lnP2=inst(K2.geo(),matB,14)}
function lnPoner(s,x,y,z,ry,w,em,rz=0){const im=PI_.lnMa,i=pc.lnMa;if(!s||i>=im.instanceMatrix.count)return;pc.lnMa=i+1;_e.set(0,ry,rz,'YXZ');_q.setFromEuler(_e);_eM.compose(_p.set(x,y,z),_q,_s.set(w,w,1));im.setMatrixAt(i,_eM);const G1=im.geometry.attributes;G1.aSl.setXYZW(i,s.x/512,1-(s.y+128)/512,(s.x+128)/512,1-s.y/512);G1.aEm.setX(i,em);G1.aSl.needsUpdate=G1.aEm.needsUpdate=true}
// qué casa es de quién, una vez cada tanto
function lnPuertas(z){if(z.lnH&&z.lnHt>U.uT.value-2.5&&z.lnHt<=U.uT.value)return z.lnH;z.lnHt=U.uT.value;const L=[],us=new Set(),P0=Z;Z=z;for(const F of lnAca(z.w,z.ci)){const h=lnJefe(F);let b=h&&homeOf(h);if(b&&us.has(b)){const q=lnVivos(F).map(homeOf).find(q=>q&&!us.has(q));b=q||null}if(!b||b.prog<1||b.ruin)continue;us.add(b);L.push({F,b})}Z=P0;return z.lnH=L}
function lnProps(z,w,c,dd,liv){if(!liv||!z.live||c.trans||dd>330||cam.dist>300||!w.fa)return;const e=z.e,t=U.uT.value;for(const D of lnPuertas(z)){const{F,b}=D;D.p=null;if(b.burn>.3)continue;if(b._y==null)b._y=slotY(b);const sx=b.x+(b.x<PX?7.4:-7.4),sy=b.y+1.6,y=Math.max(b._y-1.2,groundH(sx,sy)),s=lnSlot(F);if(y<.3||!s)continue;const x=X3(sx),zz=Z3(sy),r=F.k===2,m=b.x<PX?-1:1;D.p=[x+(e>=8?0:m*1.9),y+(e>=8?4.2:r&&e>=2?6.2:3.75),zz];
  if(e>=8){add3('lnP2',x,y,zz,0,1);lnPoner(s,x,y+4.2+Math.sin(t*1.1+F.i)*.25,zz,Math.sin(t*.5+F.i)*.35,3.4,1.5)}
  else if(r&&e>=2){add3('lnP1',x,y,zz,m>0?0:Math.PI,1);lnPoner(s,x+m*2,y+6.2,zz+.1,0,3.7,e>=6?.45:.12,Math.sin(t*1.4+F.i)*.05)}
  else{add3('lnP0',x,y,zz,m>0?0:Math.PI,.92);lnPoner(s,x+m*1.7,y+3.75,zz+.12,0,F.k?2.7:2.5,.06,Math.sin(t*1.7+F.i)*.07)}}}
{const h0=huellaProps;huellaProps=function(z,w,c,dd,liv){h0(z,w,c,dd,liv);try{lnProps(z,w,c,dd,liv)}catch(er){if(!lnProps.er){lnProps.er=1;console.error(er)}}};const s0=syncProps;syncProps=function(w){lnFr++;s0(w)}}
//@exp lnProps,lnSlot,lnSvg,lnPuertas
