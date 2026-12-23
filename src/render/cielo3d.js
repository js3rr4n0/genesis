// El cielo y los elementos: nubes con volumen y su sombra, frente de tormenta, luna y estrellas, aurora, arcoíris, neblina baja,
// charcos, mar que rompe en la orilla, hielo, llamas, humo, tornado, granizo y tormenta de arena. Los otros planetas conservan su propio cielo.
//@exp nubes,setBiome,U,ST,SM,CI,NUL,wxV,PLA,LS
const CI={fr:1,fk:0,fs:-1e5,wp:0,iris:0,mem:0,ar:0,cal:0,gr:0,nie:0,D:[0,0],E:[0,0],ds:0,dt:9,n:0,cn:0,k:'',pk:'',vis:0,vj:0};
const N3=n=>new THREE.Vector3(...n);
Object.assign(U,{uSol:{value:new THREE.Vector4(0,1,0,0)},uLun:{value:new THREE.Vector4(0,.4,-.9,0)},uVia:{value:0},uAur:{value:0},
 uNie:{value:new THREE.Vector4(0,0,.3,140)},uNis:{value:new THREE.Vector4(0,0,3,0)},uNieC:{value:new THREE.Color()},uNieL:{value:new THREE.Color()},uSis:{value:new THREE.Vector4(0,0,0,0)},uNieN:{value:noiseTex}});
Object.assign(water.m.uniforms,{uSol:U.uSol,uLun:U.uLun,uAur:U.uAur,uNie:U.uNie,uNis:U.uNis,uNieL:U.uNieL,uNieN:U.uNieN,uFlash:U.uFlash});

// ---------- neblina baja ----------
// se mete en la niebla de todos los materiales: así tapa parejo suelo, casas, gente y árboles, y solo lo que está bajo
const NIE_G=`uniform vec4 uNie,uNis;uniform sampler2D uNieN;
float nieA(vec3 w,float z){if(uNie.y<.004)return 0.;float b=texture2D(uNieN,w.xz*.0042-uNis.xy).r*.65+texture2D(uNieN,w.xz*.015-uNis.xy*2.6).g*.35;
 float y=w.y-uNie.x-(b-.5)*uNis.z;return clamp(exp(-max(y,0.)*uNie.z)*uNie.y*(.25+3.*b*b),0.,.96)*smoothstep(uNie.w*.2,uNie.w,z);}
`;
{const C=THREE.ShaderChunk;
 C.fog_pars_vertex=C.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;');
 C.fog_vertex=C.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth = - mvPosition.z;vFogW=cameraPosition+mvPosition.xyz*mat3(viewMatrix);');
 C.fog_pars_fragment=C.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;uniform vec3 uNieC;\n'+NIE_G);
 C.fog_fragment=C.fog_fragment.replace('gl_FragColor.rgb = mix(','gl_FragColor.rgb=mix(gl_FragColor.rgb,uNieC,nieA(vFogW,vFogDepth));\n\tgl_FragColor.rgb = mix(')}
{const f=()=>{for(const o of grass.L){const m=o.me.material;if(m._ci)continue;m._ci=1;m.uniforms.uNieL=U.uNieL;m.vertexShader=m.vertexShader.replace('varying float vF;','varying float vF;varying vec3 vW;').replace('vF=length(mv.xyz);','vF=length(mv.xyz);vW=w;');
  m.fragmentShader=NIE_G+m.fragmentShader.replace('varying float vF;','varying float vF;varying vec3 vW;uniform vec3 uNieL;').replace('vec4(mix(vC,fogC,smoothstep(fogN,fogF,vF)),1.)','vec4(mix(mix(vC,uNieL,nieA(vW,vF)),fogC,smoothstep(fogN,fogF,vF)),1.)');m.needsUpdate=true}};
 const b0=buildGrass;buildGrass=function(){b0();f()};f()}

// ---------- techos mojados (se llama desde el shader común) ----------
function ciMoj(o){return o.nosnow||o.leaf?'':`if(uWet>.02){vec3 r2=reflect(-vd,wn);float wt=uWet*smoothstep(.15,.75,wn.y)*(.45+.8*texture2D(uNoise,vWp.xz*.13).r);outgoingLight=mix(outgoingLight,mix(uHorC,uSkyC,clamp(r2.y*1.3,0.,1.))*.9,wt*(.05+.6*fr));}
 `}

// ---------- suelo: charcos que reflejan y se secan, y grano fino de cerca ----------
{const b0=gMatG.onBeforeCompile;gMatG.onBeforeCompile=s=>{b0(s);let f=s.fragmentShader;const i=f.indexOf(' if(uWet>.05){vec3 vd='),j=f.indexOf('\n',i);
 f=f.slice(0,i)+` if(uWet>.03){vec3 vd=normalize(cameraPosition-vWp);float pz2=n1.b*.55+n2.a*.45+(n3.r-.5)*.07,lv=mix(.74,.585,uWet),ab=step(.3,vWp.y)*(1.-.8*veg)*st*(1.-smoothstep(130.,520.,length(cameraPosition-vWp)));
  float pu=smoothstep(lv,lv+.012,pz2)*ab,bar=smoothstep(lv-.05,lv,pz2)*ab;vec3 pn=vec3((n3.r-n3.g)*.03,1.,(n3.b-n3.r)*.03);
  if(uRain>.05){for(int k=0;k<2;k++){vec2 q=g*(k==0?.55:.83)+float(k)*7.3;vec2 id=floor(q);float rn=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),tt=fract(uT*1.2+rn);vec2 o=fract(q)-.5;float rr=length(o),ri=smoothstep(.09,.0,abs(rr-tt*.45))*(1.-tt)*uRain;pn.xz+=o/max(rr,.02)*ri*.35;}}
  pn=normalize(pn);float fr=.08+.92*pow(1.-max(dot(vd,pn),0.),3.2);vec3 r=reflect(-vd,pn);r.y=abs(r.y);vec3 sk=mix(uHorC,uSkyC,clamp(r.y*1.2,0.,1.));
  float nb=texture2D(uNoise,r.xz/(r.y+.3)*.12+g*.002).r;sk=mix(sk,(uHorC*.6+uSunC*.14),smoothstep(.5,.75,nb)*.6)+uSunC*pow(max(dot(r,uSunD),0.),260.)*2.;
  outgoingLight*=1.-.3*bar;outgoingLight=mix(outgoingLight,outgoingLight*vec3(.42,.44,.5)+sk*fr*1.05,pu);}`+f.slice(j);
 f=f.replace('uniform float uIce,uTB','uniform vec4 uSis;uniform float uRain,uIce,uTB');
 f=f.replace(' diffuseColor.rgb=c;',` {float ne=1.-smoothstep(40.,170.,length(cameraPosition-vWp));if(ne>.01&&vWp.y>0.){vec4 n4=texture2D(uNoise,vec2(g.x*.8+g.y*.6,g.y*.8-g.x*.6)*.31),n5=texture2D(uNoise,vec2(g.x*.71+g.y*.13,g.y*.27-g.x*.09));float ld=(1.-pz)*(1.-urb);
  c*=1.+ne*((n4.r-.5)*.34*(.5+n2.a)+(n5.g-.5)*.55*veg);float pb=smoothstep(.66,.74,n4.b)*(1.-veg)*ld*ne;c=mix(c,c*1.5+.03,pb*.6);c*=1.-smoothstep(.36,.28,n4.a)*(1.-veg)*ld*ne*.35;}}
 // sismo: la tierra se abre desde el centro y después se cierra de a poco
 if(uSis.w>.01&&vWp.y>.1){vec2 sq=(g-uSis.xy)*vec2(1.,1.2)+(vec2(n2.r,n2.g)-.5)*4.6+(vec2(n1.b,n1.a)-.5)*9.;float ds=length(sq);if(ds<uSis.z){float th=atan(sq.y,sq.x)*.1591549+uSis.x*.013,cr=0.,bo=0.;
  for(int i=0;i<2;i++){float fi=float(i),m=i==0?5.:9.,t=th*m+(texture2D(uNoise,vec2(ds*.0042,.21+fi*.4)).r-.5)*2.6+(texture2D(uNoise,vec2(ds*.021,.63+fi*.2)).g-.5)*.7*min(1.,24./(ds+1.)*2.),f=abs(t-floor(t+.5))*6.2832/m*ds,h=fract(sin((mod(floor(t+.5),m)+fi*17.)*12.9898)*43758.5),w=(i==0?1.7:.85)*uSis.w*(.45+.9*h)*(1.-smoothstep(uSis.z*(.45+.5*h),uSis.z*(.5+.5*h),ds))*smoothstep(i==0?3.:46.,i==0?16.:64.,ds)*(.6+.8*n2.b);
   cr=max(cr,(1.-smoothstep(w*.62,w,f))*step(.05,w));bo=max(bo,(1.-smoothstep(w,w*2.1+.5,f))*step(.05,w));}
  c=mix(c,vec3(.4,.3,.19)*(.65+n3.r*.8),bo*.7);c=mix(c,vec3(.02,.013,.008),cr);}}
 diffuseColor.rgb=c;`);
 s.fragmentShader=f}}

// ---------- mar, lagos y hielo ----------
water.m.vertexShader=`varying vec3 w;varying float dp,vB,vS;varying vec2 vPe,vOl;uniform float uT,uWindP,uIce;uniform vec2 uWind;${FL_G}
void main(){vec2 p=position.xz;float l0=flL(p),l=max(0.,l0);vS=dot(p-uFA.xy,uFB.xy)-uFB.z;vB=smoothstep(0.,1.2,l);dp=l-position.y;vPe=normal.xz/max(normal.y,.25);vOl=vec2(0.);
 if(uFA.z>-50.&&l0>0.)vOl=vec2(flL(p+vec2(2.,0.))-l0,flL(p+vec2(0.,2.))-l0)*.5;
 vec2 dr=normalize(uWind+.001);float s=dot(p,dr),sw=(sin(s*.085-uT*1.15+p.x*.02)+.6*sin(s*.16-uT*1.7+p.y*.05))*(.1+.07*uWindP)*smoothstep(.8,3.6,dp)*(1.-uIce)*(1.-vB);
 w=vec3(p.x,l+sw,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
water.m.fragmentShader=`varying vec3 w;varying float dp,vB,vS;varying vec2 vPe,vOl;uniform vec4 uFB,uSol,uLun;uniform float uFC,uIce,uRain,uAur;uniform vec3 fogC,uNieL;uniform float fogN,fogF;
${GLSL_COMMON}
${cloudShade}
${NIE_G}
 float wv(vec2 p){return texture2D(uNoise,p*.021+uT*vec2(.011,.006)).r*.5+texture2D(uNoise,p*.052-uT*vec2(.013,.017)).g*.32+texture2D(uNoise,p*.13+uT*vec2(-.02,.03)).b*.18;}
 void main(){vec2 g=w.xz-uFB.xy*uT*2.6*vB;float d=dp;if(d<-.35||vB>.02&&d<-.04)discard;float fd=length(cameraPosition-w),far=smoothstep(180.,1100.,fd),nr=1.-far,bv=smoothstep(1.4,3.2,uWindP),lb=1.-vB;
  float nz=texture2D(uNoise,g*.021).r,l1=texture2D(uNoise,g*.16+uT*vec2(.012,.008)).g,l2=texture2D(uNoise,g*.37-uT*vec2(.016,.011)).b;
  d-=.11*(.5+.5*sin(uT*.9+nz*9.))*smoothstep(1.2,0.,d)*lb*(1.-uIce);
  float a=wv(g),e=.7,am=(2.5+2.4*bv)*(1.-smoothstep(70.,520.,fd)*.82)*(1.-.45*vB);vec2 dn=vec2(a-wv(g+vec2(e,0.)),a-wv(g+vec2(0.,e)))*am;
  // olas que vienen hacia la orilla: cresta fina y encaje de espuma que queda atrás
  float ph=d*2.1+uT*.85+nz*7.,sf=fract(ph*.159155),zo=smoothstep(3.4,1.2,d)*smoothstep(-.05,.25,d)*lb*nr,cre=smoothstep(.10,.0,sf)+smoothstep(.93,1.,sf);vec2 pe=vPe/max(length(vPe),.05);
  dn+=pe*(smoothstep(.0,.12,sf)*smoothstep(.45,.12,sf)-smoothstep(.8,1.,sf)*1.4)*zo*.34;
  float en=min(abs(l1-.5),abs(l2-.5)*1.2),enc=smoothstep(.11,.0,en);
  float fo=zo*(cre*smoothstep(2.6,.9,d)*(.45+.55*l1)+exp(-sf*4.6)*enc*.95*smoothstep(2.4,.5,d)*(.55+.45*bv));
  fo=max(fo,smoothstep(.3,.02,d)*smoothstep(-.3,.0,d)*(.35+.55*enc)*lb);
  // borregos con viento fuerte
  if(bv>.01)fo=max(fo,bv*smoothstep(2.,5.,d)*smoothstep(.63,.74,texture2D(uNoise,g*vec2(.034,.052)+uT*vec2(.02,.012)).r*.6+l1*.4)*(.35+.65*enc)*(1.-far*.7)*lb);
  if(uRain>.05&&far<.5){vec2 c=g*.7;vec2 id=floor(c);float rn=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),tt=fract(uT*1.3+rn);vec2 o=fract(c)-.5;float rr=length(o);dn+=o/max(rr,.02)*smoothstep(.1,.0,abs(rr-tt*.45))*.5*uRain*(1.-tt);}
  vec3 n=normalize(vec3(dn.x-vOl.x*1.6*vB,1.,dn.y-vOl.y*1.6*vB)),v=normalize(cameraPosition-w);float fr=(.025+.975*pow(1.-max(dot(n,v),0.),4.6))*(1.-.2*vB)+.07*vB;
  vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sk=mix(uHorC,uSkyC,clamp(r.y*1.9+.1,0.,1.));
  {float nb=texture2D(uNoise,r.xz/(r.y+.22)*.09+uT*.0012).r;sk=mix(sk,uHorC*.55+uSunC*.13+.02,smoothstep(.72-.42*uCloud,.95-.3*uCloud,nb+.12)*.7);if(uAur>.01)sk+=vec3(.06,.5,.28)*uAur*smoothstep(.45,.75,texture2D(uNoise,r.xz*.3+uT*.01).g)*.8;}
  vec3 lt=(uSunC*max(uSunD.y,.0)*.28+uSkyC*.35+.02);
  vec3 dc=mix(vec3(.15,.6,.52),vec3(.02,.25,.38),smoothstep(.3,3.,d));dc=mix(dc,vec3(.008,.085,.19),smoothstep(2.6,8.5,d));dc*=1.+(texture2D(uNoise,g*.0021+uT*.0006).r-.5)*.5*far;dc+=vec3(.05,.2,.16)*zo*smoothstep(.35,.0,sf)*.6;
  if(vB>.01)dc=mix(dc,mix(vec3(.66,.45,.25),vec3(.38,.25,.13),texture2D(uNoise,g*.013).r)*(.5+.5*l1),vB*(uFB.w<20.?.62:.92));
  vec3 c=dc*lt*1.25;float al=smoothstep(-.02,.45,d)*.36+smoothstep(.35,4.2,d)*.58;al=mix(al,smoothstep(-.04,.4,d)*.8+smoothstep(.4,2.,d)*.18,vB);
  c=mix(c,sk,fr);al=max(al,fr*smoothstep(-.05,.3,d));
  vec3 ld=uNight>.5?normalize(uLun.xyz):uSunD;float sp=pow(max(dot(r,ld),0.),uNight>.5?90.:220.);c+=uSunC*sp*(uNight>.5?.9:2.6)*(1.-far*.6);
  // la ola grande: cresta blanca, cara oscura con vetas que caen y borde de espuma que avanza
  if(uFC>.05){float kf=min(1.,uFC*.5)*vB,z1=vS+uFB.w*.9,fn=texture2D(uNoise,w.xz*.09+uT*vec2(.05,.03)).g*.6+texture2D(uNoise,w.xz*.23-uT*vec2(.04,.07)).b*.4,cw=smoothstep(6.5,1.5,abs(z1+3.)+(fn-.5)*9.),bw=smoothstep(8.,1.,abs(vS+2.)+(fn-.5)*11.),ca=smoothstep(-2.,3.,z1)*smoothstep(15.,9.,z1);
   vec2 u=vec2(dot(w.xz,uFB.xy)*.02-uT*.12,dot(w.xz,vec2(-uFB.y,uFB.x))*.11);c=mix(c,vec3(.03,.2,.22)*lt*1.5+vec3(.05,.2,.18)*lt*smoothstep(3.,-1.,z1),ca*kf*.8);fo=max(fo*(1.-ca*kf),kf*max(max(cw,bw),ca*smoothstep(.52,.72,texture2D(uNoise,u).r)*.7));}
  // la crecida arrastra espuma en vetas a favor de la corriente
  if(vB>.05){vec2 u=vec2(dot(w.xz,uFB.xy)-uT*5.,dot(w.xz,vec2(-uFB.y,uFB.x)));fo=max(fo,vB*smoothstep(.62,.8,texture2D(uNoise,u*vec2(.009,.034)).g*.75+l1*.25)*.36*nr);}
  fo=clamp(fo,0.,1.);c=mix(c,vec3(.96)*(uSunC*.23+uSkyC*.45+.05),fo*.86);al=max(al,fo*.86);
  if(uIce>.01){float k=nz*.6+texture2D(uNoise,g*.09).g*.4,ic=smoothstep(1.05-uIce*1.05,1.18-uIce*1.05,k+.12-smoothstep(0.,6.,d)*.12);
   float q1=abs(texture2D(uNoise,g*.031).b-.5),q2=abs(texture2D(uNoise,g*.067+.3).a-.5),q3=abs(texture2D(uNoise,g*.16+.6).r-.5),gr=max(smoothstep(.026,.008,q1),smoothstep(.02,.006,q2)*.6*nr),hl=max(smoothstep(.075,.02,q1),max(smoothstep(.055,.015,q2)*.7,smoothstep(.03,.004,q3)*.4*nr));
   float bu=smoothstep(.62,.72,texture2D(uNoise,g*.5).g)*nr*.25;vec3 icc=mix(vec3(.36,.62,.76),vec3(.74,.88,.95),smoothstep(.3,.7,texture2D(uNoise,g*.045).r)*.8+uSnow*.3);icc=mix(icc,vec3(.93,.97,1.),clamp(hl*.7+bu,0.,1.));icc=mix(icc,vec3(.05,.2,.32),gr*(1.-far)*.85);
   float nv=smoothstep(.5,.72,texture2D(uNoise,g*.024+.2).g+uSnow*.12);icc=mix(icc,vec3(.88,.93,.99),nv*.8);icc*=(uSunC*max(uSunD.y,.0)*.3+uSkyC*.5+.03);
   float fi=(.05+.6*pow(1.-max(v.y,0.),3.))*(1.-nv*.8);icc=mix(icc,sk,fi)+uSunC*pow(max(dot(reflect(-v,normalize(vec3(l1*.06-.03,1.,l2*.06-.03))),ld),0.),160.)*(1.-nv)*nr;c=mix(c,icc,ic);al=mix(al,smoothstep(-.2,.05,d)*.97,ic);}
  c*=1.-.3*cloudAt(g)*(1.-uNight);c=mix(c,uNieL,nieA(w,fd));
  c=mix(c,fogC,smoothstep(fogN,fogF,fd));
  gl_FragColor=vec4(c,clamp(al,0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;

// ---------- bóveda del cielo ----------
sky.material.fragmentShader=sky.material.fragmentShader.replace('void main(){','uniform vec4 uSol,uLun;uniform float uVia,uAur,uFlash;\nvoid cieloPl(){')+`
 float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float estr(vec3 v,float k,float um,float z){vec3 a=abs(v);vec2 q=a.y>a.x&&a.y>a.z?v.xz/a.y:a.x>a.z?v.zy/a.x+3.:v.xy/a.z+7.;q*=k;vec2 id=floor(q);float r=h21(id);if(r<um)return 0.;vec2 o=fract(q)-.5-vec2(fract(r*91.)-.5,fract(r*57.)-.5)*.6;float s=(r-um)/(1.-um);return smoothstep(z,.0,length(o))*(.25+.75*s*s)*(.75+.25*sin(uT*(1.5+s*3.)+r*90.));}
 void main(){if(uPS.z>.5){cieloPl();return;}
  vec3 v=normalize(d);float h=max(v.y,0.),n=uNight,lo=uSol.w;vec2 sz=normalize(uSol.xz+1e-4);float az=clamp(dot(normalize(v.xz+1e-4),sz)*.5+.5,0.,1.);
  vec3 c=mix(uHorC,uSkyC,pow(h,.5));
  c+=lo*(vec3(1.25,.42,.1)*pow(az,2.5)*exp(-h*6.5)+vec3(.5,.14,.22)*(.25+.75*az)*exp(-abs(h-.17)*7.)*.5+vec3(.34,.15,.3)*pow(1.-az,1.5)*exp(-abs(h-.1)*9.));
  float s=max(dot(v,uSol.xyz),0.),di=1.-smoothstep(-.02,.12,-uSol.y);c+=uSunC*(pow(s,1100.)*9.+pow(s,60.)*.22+pow(s,9.)*.1)*(1.-n)*step(-.08,uSol.y)*(1.-.75*max(uCloud-.4,0.));
  float cie=clamp(1.25-uCloud*1.1,0.,1.);
  if(n>.05&&v.y>-.05){float ca=cos(uVia),sa=sin(uVia);vec3 u=vec3(v.x*ca-v.y*sa,v.x*sa+v.y*ca,v.z);float ho=smoothstep(-.02,.22,v.y);
   float dv=dot(u,normalize(vec3(.35,.55,.62)))*2.9,vl=exp(-dv*dv),po=texture2D(uNoise,u.xy*.55+u.z*.3).r,p2=texture2D(uNoise,u.zy*1.6+.3).g;float ba=vl*smoothstep(.2,.75,po*.65+p2*.45);
   vec3 e=vec3(.9,.95,1.)*estr(u,26.,.8,.17)*2.8+vec3(1.,.86,.7)*estr(u,11.,.88,.11)*4.5+vec3(.8,.88,1.)*estr(u,64.,.78,.26)*(.5+1.9*vl);
   c+=(e+mix(vec3(.1,.11,.24),vec3(.32,.24,.3),p2)*ba*.8)*n*cie*ho;c+=vec3(1.,.97,.9)*smoothstep(.0055,.001,distance(v,normalize(uEst.xyz)))*uEst.w*n*2.;
   if(uAur>.01){float an=atan(v.x,-v.z)*.1591549;vec3 au=vec3(0.);for(int i=0;i<3;i++){float f=float(i),b=.1+.09*f+(texture2D(uNoise,vec2(an*2.+uT*.004+f*.31,f*.37)).r-.5)*.2,t=(v.y-b)/.26;float ry=.35+.9*texture2D(uNoise,vec2(an*(9.+f*4.)+uT*.011,f*.21+uT*.004)).g;ry*=.35+1.1*texture2D(uNoise,vec2(an*3.-uT*.007,.6+f*.1)).b;ry=pow(ry,1.7);au+=mix(vec3(.08,1.,.45),vec3(.62,.2,.95),smoothstep(.1,.75,t))*smoothstep(-.03,.05,t)*exp(-max(t,0.)*3.)*ry*ry;}c+=au*uAur*n*cie*.8;}
   // luna con fases
   vec3 l=normalize(uLun.xyz),lx=normalize(cross(vec3(0.,1.,0.),l)),ly=cross(l,lx);vec2 q=vec2(dot(v,lx),dot(v,ly))/.05;float dd=length(q);if(dot(v,l)>0.){c+=vec3(.3,.38,.55)*exp(-dd*.62)*.5*n*cie;if(dd<1.){vec3 m=vec3(q,sqrt(1.-dd*dd));float f=uLun.w*6.28318,li=smoothstep(-.08,.22,dot(m,vec3(sin(f),0.,-cos(f))));float ma=texture2D(uNoise,m.xy*.3+.2).r*.6+texture2D(uNoise,m.xy*.9+.5).g*.4;vec3 mc=mix(vec3(.6,.62,.68),vec3(1.25,1.22,1.12),smoothstep(.36,.6,ma));c=mix(c,mc*(li*1.25+.035)+uSkyC*.3,smoothstep(1.,.95,dd)*n*mix(.25,1.,cie));}}}
  if(v.y>.005){vec2 p=v.xz/(v.y+.16)*.085,dl=(n>.5?normalize(uLun.xz):sz)*.02;vec2 o=uCo.xy*.5;float k=texture2D(uNoise,p-o).r*.58+texture2D(uNoise,p*2.6-o*3.).g*.3+texture2D(uNoise,p*7.-o*5.).b*.16,k2=texture2D(uNoise,p+dl-o).r*.58+texture2D(uNoise,(p+dl)*2.6-o*3.).g*.3+.08;
   float cl=smoothstep(.7-.42*uCloud,.92-.36*uCloud,k)*smoothstep(.005,.16,v.y),gr=smoothstep(.6,1.,uCloud);vec3 lu=uHorC*.5+uSunC*mix(.2,.12,gr)+lo*vec3(.75,.24,.16)*(.35+.65*az)+.02,so=uSkyC*.42+uHorC*.22+lo*vec3(.16,.04,.12);
   vec3 cc=mix(so,lu,clamp((k-k2)*4.+.55-cl*.18,0.,1.));cc*=mix(1.,.62,gr*smoothstep(.45,.8,k));cc+=uSunC*pow(s,24.)*.3*(1.-cl*.7)*(1.-gr);cc+=vec3(.7,.75,1.)*uFlash*smoothstep(.35,.7,texture2D(uNoise,p*1.4+floor(uT*3.)*.37).g)*2.2;c=mix(c,cc,cl*.92);}
  gl_FragColor=vec4(c,1.);${TAIL}}`;

// ---------- nubes con volumen ----------
// salen de la misma cuenta que la sombra del suelo (cloudAt): donde hay nube arriba, hay sombra abajo
const nzD=noiseTex.image.data,nzA=(c,u,v)=>{u=(u-Math.floor(u))*256;v=(v-Math.floor(v))*256;const x=u|0,y=v|0,X=(x+1)&255,Y=(y+1)&255,a=u-x,b=v-y,q=(i,j)=>nzD[(j*256+i)*4+c];return((q(x,y)*(1-a)+q(X,y)*a)*(1-b)+(q(x,Y)*(1-a)+q(X,Y)*a)*b)/255};
const nubeC=(x,z)=>{const o=U.uCo.value,k=U.uCloud.value;return sst(.62-.34*k,.86-.2*k,nzA(0,x*.0011-o.x,z*.0011-o.y)*.7+nzA(1,x*.0031-o.z,z*.0031-o.w)*.4)};
const NUM=360,nuG=qInst(NUM,{iP:4,iC:4}),nuM=new THREE.Mesh(nuG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uDs:{value:new THREE.Vector3()},uVi:{value:0},uSa:{value:new THREE.Color('#c79a5c')}},
 vertexShader:`attribute vec4 iP,iC;uniform vec3 uDs,uFoc;uniform float uVi;varying vec2 v;varying vec4 c;varying vec3 R,Up,Fw;varying float al;void main(){${bill}v=vec2(position.x,position.y-.5)*2.;c=iC;R=rgt;Up=up;Fw=cross(rgt,up);
  vec3 o=iP.xyz+(iC.z>1.5?vec3(0.):uDs),a=o-cameraPosition,ax=normalize(uFoc-cameraPosition);float t=dot(a,ax),L=length(a),of=length(a-ax*t)/max(t,1.);al=iC.w;
  if(iC.z<1.5)al*=uVi*smoothstep(90.,250.,L)*mix(.04,1.,smoothstep(.08,.33,of));else if(iC.z<2.5)al*=smoothstep(12.,70.,L);
  vec3 w=o+(rgt*v.x*.62+up*v.y*.44)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(al<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec2 v;varying vec4 c;varying vec3 R,Up,Fw;varying float al;uniform vec4 uSol;uniform float uFlash;uniform vec3 uSa;${GLSL_COMMON}
 void main(){float sd=c.y,n=texture2D(uNoise,v*.13+sd).r*.55+texture2D(uNoise,v*.34+sd*1.7+uT*.0025).g*.32+texture2D(uNoise,v*.8-sd).b*.16;vec2 q=v*vec2(1.,1.08);q.y+=.16*(1.-step(0.,v.y))*abs(v.x);float d=length(q),m=1.-d+(n-.52)*1.25*smoothstep(.1,.7,d);vec2 bo=smoothstep(vec2(1.),vec2(.72),abs(v));float a=smoothstep(.02,.42,m)*al*bo.x*bo.y;if(a<.012)discard;
  float g1=texture2D(uNoise,(v+vec2(.09,0.))*.34+sd*1.7+uT*.0025).g-texture2D(uNoise,(v-vec2(.09,0.))*.34+sd*1.7+uT*.0025).g,g2=texture2D(uNoise,(v+vec2(0.,.09))*.34+sd*1.7+uT*.0025).g-texture2D(uNoise,(v-vec2(0.,.09))*.34+sd*1.7+uT*.0025).g;
  vec3 nv=normalize(vec3(q-vec2(g1,g2)*1.7,sqrt(max(1.05-d*d,.08)))),wn=R*nv.x+Up*nv.y+Fw*nv.z;float l=clamp(dot(wn,uSunD)*.62+.42,0.,1.),up=clamp(wn.y*.5+.5,0.,1.);
  vec3 so=uSkyC*.38+uHorC*.24+uSol.w*vec3(.13,.03,.1),lu=uSunC*.235+uHorC*.3+uSol.w*vec3(.34,.1,.06);vec3 k=mix(so,lu,l*(.55+.45*up)+.1*up);
  if(c.z>1.5&&c.z<2.5)k=uSa*(uSunC*.16*(.4+.9*l)+uSkyC*.12+uHorC*.18)*1.5;else k*=mix(vec3(1.),vec3(.15,.17,.21),min(c.z>2.5?1.:c.z,1.));k+=vec3(.55,.62,.95)*uFlash*step(.55,fract(sd*7.3+floor(uT*4.)*.31))*1.3;gl_FragColor=vec4(k,a);${TAIL}}`}));
nuM.frustumCulled=false;nuM.renderOrder=11;nuM.visible=false;scene.add(nuM);
const NUL=[],CEL=90.909,h2_=(i,j,k)=>{const q=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return q-Math.floor(q)};
function nubes(rd,vi){const m=nuM.material.uniforms;m.uVi.value=vi;m.uDs.value.set(CI.D[0]-CI.E[0],0,CI.D[1]-CI.E[1]);if((CI.dt-=rd)>0)return;CI.dt=.22;CI.E[0]=CI.D[0];CI.E[1]=CI.D[1];m.uDs.value.set(0,0,0);NUL.length=0;
 const mx=Q.tn<30?110:Q.tn<40?290:NUM,S1=U.uSunD.value,H=178,cx=camera.position.x,cz=camera.position.z,f=_v1.set(0,0,-1).applyQuaternion(camera.quaternion);
 if(vi>.01){const R=clamp(cam.dist*.85,420,1150),ox=cam.x-Math.sin(cam.yaw)*R*.22,oz=cam.y-Math.cos(cam.yaw)*R*.22,kx=S1.x/Math.max(.45,S1.y)*H*.6,kz=S1.z/Math.max(.45,S1.y)*H*.6,i0=Math.floor((ox-R-CI.D[0])/CEL),i1=Math.ceil((ox+R-CI.D[0])/CEL),j0=Math.floor((oz-R-CI.D[1])/CEL),j1=Math.ceil((oz+R-CI.D[1])/CEL),np=Q.tn<30?2:3,gr=sst(.6,1,U.uCloud.value);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=(i+.5)*CEL+CI.D[0],Y=(j+.5)*CEL+CI.D[1],c0=nubeC(X,Y),fr=CI.fk>.02?CI.fk*sst(-150,60,CI.fs-(X*CI.dx+Y*CI.dy)):0,c=Math.max(c0,fr*(.5+.5*h2_(i,j,9)));if(c<.22+gr*.28)continue;
   // solo lo que puede entrar en cuadro
   const ax=X+kx-camera.position.x,ay=H-camera.position.y,az=Y+kz-camera.position.z,tt=ax*f.x+ay*f.y+az*f.z;if(tt<60)continue;const l2=ax*ax+ay*ay+az*az-tt*tt;if(l2>(tt*.42+90)**2)continue;
   for(let k=0;k<np;k++){const r1=h2_(i,j,k),r2=h2_(j,i,k+3),big=k===0?1.25:.62+.5*r2;NUL.push([X+kx+(r1-.5)*96,H+(k?r2*26:-4),Y+kz+(r2-.5)*82,(52+92*c)*big,c,r1*9.7+i*.13,Math.max(gr*.85,fr),Math.min(1,(c-.1)*2.2)*.68])}}}
 // pared de arena · nube madre del tornado
 if(CI.ar>.02){const a=CI.ar,px=-CI.dy,py=CI.dx,s0=CI.fs-(cam.x*CI.dx+cam.y*CI.dy);if(s0<520)for(let k=0;k<(Q.tn<30?26:54);k++){const r1=h2_(k,3,1),r2=h2_(k,5,2),l=(r1-.5)*760,s=CI.fs-20-r2*110,X=cam.x*1+px*l+CI.dx*(s-(cam.x*CI.dx+cam.y*CI.dy)),Y=cam.y+py*l+CI.dy*(s-(cam.x*CI.dx+cam.y*CI.dy)),h=(k%3)*24;NUL.push([X,Math.max(0,gH(X,Y))+14+h+r1*10,Y,78+r2*46-h*.4,1,k*.37+U.uT.value*.01,2,.8*a])}}
 if(Z.tor){const T=Z.tor,k=Math.min(1,T.t,17-T.t),X=X3(T.x),Y=Z3(T.y);for(let i=0;i<14;i++){const a=i*.45*2+U.uT.value*.5,r=i<4?8:20+(i%5)*7;NUL.push([X+Math.cos(a)*r,Math.max(0,groundH(T.x,T.y))+78+(i%3)*6,Y+Math.sin(a)*r,50+(i%4)*9,1,i*.73,3,.85*k])}}
 const P=nuG.attributes.iP,C=nuG.attributes.iC;for(const q of NUL)q.z=(q[0]-cx)**2+(q[2]-cz)**2+(q[1]-camera.position.y)**2;NUL.sort((a,b)=>b.z-a.z);const n=Math.min(mx,NUL.length),o=NUL.length-n;for(let i=0;i<n;i++){const q=NUL[o+i];P.setXYZW(i,q[0],q[1],q[2],q[3]);C.setXYZW(i,q[4],q[5],q[6],q[7])}
 nuG.instanceCount=n;nuM.visible=n>0;P.needsUpdate=C.needsUpdate=true}

// ---------- cortinas de lluvia que se ven de lejos ----------
const COM=34,coG=qInst(COM,{iP:4}),coM=new THREE.Mesh(coG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U,uK:{value:0}},
 vertexShader:`attribute vec4 iP;uniform vec2 uWind;varying vec2 v;varying float al,sd;void main(){vec2 r=normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]));v=vec2(position.x+.5,position.y);sd=iP.w;vec3 w=vec3(iP.x+r.x*position.x*iP.z,position.y*186.,iP.y+r.y*position.x*iP.z);w.xz+=uWind*(position.y-1.)*-26.;float L=length(vec3(iP.x,60.,iP.y)-cameraPosition);al=smoothstep(110.,300.,L);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec2 v;varying float al,sd;uniform float uK;${GLSL_COMMON}void main(){float a=texture2D(uNoise,vec2(v.x*.9+sd,v.y*.05+uT*.05)).r,b=texture2D(uNoise,vec2(v.x*3.3-sd,v.y*.09+uT*.22)).g,c=texture2D(uNoise,vec2(v.x*9.+sd,v.y*.16+uT*.42)).b;float e=smoothstep(0.,.28,v.x)*smoothstep(1.,.72,v.x);float k=smoothstep(.34,.72,a*.45+b*.35+c*.3)*e*smoothstep(0.,.07,v.y)*(.4+.6*v.y)*uK*al;gl_FragColor=vec4((uHorC*.3+uSkyC*.22)*(.7+.35*c),k*.6);${TAIL}}`}));
coM.frustumCulled=false;coM.renderOrder=10;coM.visible=false;scene.add(coM);
function cortinas(k){coM.visible=k>.03&&cam.dist>70;if(!coM.visible)return;coM.material.uniforms.uK.value=k;const R=clamp(cam.dist*1.1,330,1100),n=Q.tn<30?12:COM,P=coG.attributes.iP,c=130,x0=cam.x-Math.sin(cam.yaw)*R*.35,z0=cam.y-Math.cos(cam.yaw)*R*.35;let m=0;
 for(let i=0;i<n;i++){const a=i*2.39996,r=R*Math.sqrt((i+.6)/n);let X=x0+Math.cos(a)*r,Y=z0+Math.sin(a)*r;X=Math.round(X/c)*c+(h2_(Math.round(X/c),Math.round(Y/c),1)-.5)*90;Y=Math.round(Y/c)*c+(h2_(Math.round(Y/c),Math.round(X/c),2)-.5)*90;if(X*CI.dx+Y*CI.dy>CI.fs-30)continue;P.setXYZW(m++,X,Y,120+h2_(i,4,4)*90,h2_(Math.round(X/40),Math.round(Y/40),5)*9)}
 coG.instanceCount=m;P.needsUpdate=true}

// ---------- arcoíris ----------
const irM=new THREE.Mesh(new THREE.PlaneGeometry(2,1.2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uK:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=vec2(position.x,position.y+.6);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float uK;void main(){float r=length(v),t=(r-.8)/.13,t2=(1.07-r)/.09;vec3 c=vec3(0.);if(t>0.&&t<1.){c=clamp(abs(mod((1.-t)*4.6+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(vec3(.5),c,.85)*sin(t*3.1416);}if(r>.98&&t2>0.&&t2<1.)c=clamp(abs(mod((1.-t2)*4.6+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*sin(t2*3.1416)*.28;float a=uK*smoothstep(0.,.22,v.y);gl_FragColor=vec4(c*a*.55,1.);${TAIL}}`}));
irM.frustumCulled=false;irM.renderOrder=12;irM.visible=false;scene.add(irM);

// ---------- tornado ----------
{const p=[];for(let i=0;i<=26;i++){const t=i/26;p.push(new THREE.Vector2(2.3+Math.pow(t,1.9)*24+Math.exp(-t*13)*5.5,t*82))}torM.geometry=new THREE.LatheGeometry(p,34);torM.remove(torM2);const V=(r)=>`varying vec2 v;varying vec3 n,w;varying float hh;uniform float uT;uniform sampler2D uNoise;void main(){v=uv;hh=position.y/82.;float a=atan(position.z,position.x),q=length(position.xz)*${r};q*=1.+(texture2D(uNoise,vec2(a*.159155+uT*.35,hh*1.7-uT*.2)).r-.5)*(.5+.4*hh);
  vec2 b=vec2(sin(hh*4.2+uT*1.3),cos(hh*3.4+uT*.95))*(hh*hh*9.+hh*5.)+vec2(sin(uT*.6),cos(uT*.47))*hh*7.;vec3 o=vec3(cos(a),0.,sin(a));n=normalize(o-vec3(0.,.35*hh,0.));w=modelMatrix[3].xyz+vec3(o.x*q+b.x,position.y,o.z*q+b.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 F1=(k,al)=>`varying vec2 v;varying vec3 n,w;varying float hh;uniform float uT,k;uniform sampler2D uNoise;uniform vec3 uSunC,uSkyC,uHorC,uSunD;void main(){float s1=texture2D(uNoise,vec2(v.x*2.-uT*.9+hh*2.4,hh*.55-uT*.1)).r,s2=texture2D(uNoise,vec2(v.x*5.-uT*1.7+hh*5.,hh*1.3-uT*.22)).g,s3=texture2D(uNoise,vec2(v.x*11.-uT*2.6+hh*9.,hh*2.6)).b;float st=s1*.5+s2*.34+s3*.22;float f=abs(dot(normalize(cameraPosition-w),n));float a=smoothstep(.2,.52,st)*smoothstep(0.,.45,f)*(1.-smoothstep(.8,1.,hh))*k*${al};float l=.55+.45*dot(n,uSunD);vec3 c=mix(vec3(.5,.36,.22),vec3(.44,.41,.4),smoothstep(.05,.8,hh))*(.4+1.05*s2);gl_FragColor=vec4(c*(uSkyC*.45+uHorC*.3+uSunC*.13*l),a);${TAIL}}`;
 const mk=(r,al)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U,k:{value:0}},vertexShader:V(r),fragmentShader:F1(0,al)});torM.material=mk('1.','.95');const t2=new THREE.Mesh(torM.geometry,mk('.55','1.'));t2.frustumCulled=false;t2.renderOrder=9;torM.add(t2);torM.material.uniforms.k=t2.material.uniforms.k}
const torD=inst((()=>{const K=new Kit();K.box(0,-.2,0,2.2,.24,.7,'#8a6a44');K.box(.9,-.1,.6,.5,.9,.3,'#6b4a2c');return K.geo()})(),matN,30,{recv:false});

// ---------- granizo ----------
const grM=(()=>{const m=dropMesh(700,true),s=m.material;s.vertexShader=s.vertexShader.replace('mix(5.,9.,of.w)','mix(62.,84.,of.w)').replace('uT*4.','uT*9.').replace('mix(.32,.7,of.x)','mix(.2,.46,of.x)').replace('p.x+=sin(uT*1.3+of.w*40.)*2.;p.z+=cos(uT*1.1+of.x*40.)*2.;','');s.fragmentShader=s.fragmentShader.replace('vec3(1.05)','vec3(1.15,1.2,1.3)').replace('*.9;','*.95;');return m})();

// ---------- llamas y humo ----------
flM.material.vertexShader=`attribute vec4 iP;attribute vec2 iS;varying vec2 v;varying float r,hh;uniform vec2 uWind;uniform float uWindP,uT;void main(){${bill}v=vec2(position.x+.5,position.y);r=iS.x;hh=iS.y;float y=position.y;vec3 w=iP.xyz+rgt*position.x*iP.w*1.5+vec3(0.,1.,0.)*(y*1.7*iS.y-.06)*iP.w;w.xz+=uWind*y*y*iP.w*(.1+.13*uWindP)*(.8+.3*sin(uT*3.+r*20.));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
flM.material.fragmentShader=`varying vec2 v;varying float r,hh;uniform float uT;uniform sampler2D uNoise;void main(){float t=uT+r*13.,y=v.y;float n=texture2D(uNoise,vec2(v.x*.2+r*3.1,y*.17-t*.36)).r-.5,n2=texture2D(uNoise,vec2(v.x*.55+r*1.7,y*.42-t*.8)).g-.5,n3=texture2D(uNoise,vec2(v.x*1.25-r,y*.85-t*1.35)).b-.5;
  float x=(v.x-.5)*2.+(n*1.5+n2*.7)*y*1.1;
  // tres lenguas: la del medio es la más alta
  float l0=1.-abs(x)/(.52*pow(max(1.-y,0.),.62)+.001),l1=1.-abs(x+.42-y*.16)/(.34*pow(max(1.-y*1.55,0.),.6)+.001),l2=1.-abs(x-.4+y*.2)/(.36*pow(max(1.-y*1.35,0.),.6)+.001);float s=max(l0,max(l1,l2)*.92);
  s=min(s,1.)*smoothstep(-.02,.13,y);s-=max(0.,(n3*1.25+n2*.9+.2)*(.18+y*1.25));float a=smoothstep(.02,.2,s),k=clamp(s*1.35-y*.42+.1,0.,1.);
  vec3 c=mix(vec3(.7,.05,.01),vec3(1.7,.36,.03),smoothstep(.0,.3,k));c=mix(c,vec3(2.05,.9,.14),smoothstep(.28,.6,k));c=mix(c,vec3(2.2,1.65,.72),smoothstep(.62,1.,k));c+=vec3(.05,.12,.5)*smoothstep(.12,.0,y)*.5*a;gl_FragColor=vec4(c*a,a*.72);${TAIL}}`;
smM.material.vertexShader=`attribute vec4 iP;attribute vec4 iC;varying vec2 v,q0;varying vec4 c;varying float sd;varying vec3 R,Up,Fw;void main(){${bill}v=vec2(position.x,position.y-.5)*2.;c=iC;sd=fract(iC.r*7.+iC.g*3.);R=rgt;Up=up;Fw=cross(rgt,up);float a=iP.x*.21+iP.z*.17;q0=mat2(cos(a),-sin(a),sin(a),cos(a))*v;vec3 w=iP.xyz+(rgt*v.x+up*v.y)*iP.w*.5;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
smM.material.fragmentShader=`varying vec2 v,q0;varying vec4 c;varying float sd;varying vec3 R,Up,Fw;uniform sampler2D uNoise;uniform vec3 uSunC,uSkyC,uSunD,uHorC;uniform float uT;void main(){float d=length(v);if(d>1.)discard;vec2 q=q0*.2+sd;float n=texture2D(uNoise,q+uT*.004).r*.6+texture2D(uNoise,q*2.7-uT*.006).g*.4,m=1.-d+(n-.5)*1.15*smoothstep(0.,.6,d);float a=smoothstep(.04,.62,m)*c.a*smoothstep(1.,.86,d);if(a<.01)discard;
  float e=.03,gx=texture2D(uNoise,q*2.7+vec2(e,0.)-uT*.006).g-texture2D(uNoise,q*2.7-uT*.006).g,gy=texture2D(uNoise,q*2.7+vec2(0.,e)-uT*.006).g-texture2D(uNoise,q*2.7-uT*.006).g;vec3 nv=normalize(vec3(v-vec2(gx,gy)*3.,sqrt(max(1.02-d*d,.06)))),wn=R*nv.x+Up*nv.y+Fw*nv.z;
  vec3 L=uSunC*(max(dot(wn,uSunD),0.)*.25+.05)+uSkyC*(.3+.24*wn.y)+uHorC*.12+.03;gl_FragColor=vec4(c.rgb*L,a);${TAIL}}`;
// el humo también se va de costado con el viento, no solo a lo largo
{const s0=smoke;smoke=function(x,y,z,o){s0(x,y,z,o);if(o&&o.vx&&!o.vz&&Z){const q=SM[SM.length-1];q.vz+=Z.wind.y*Math.abs(o.vx)*.9}else if(o&&o.vz)SM[SM.length-1].vz+=o.vz}}

// ---------- la luz y el tiempo, cuadro a cuadro ----------
const LK9={gold:['#5a87c8','#ffd9ae','#ffd096',3.4,1.22],dusk:['#6a78c4','#ffb26c','#ffb27a',3.3,1.62],tarde:['#454f9e','#e08c84','#d8a8ba',1.75,1.4]},LK8={};for(const k in LK9){LK8[k]=LK[k];LK9[k]=LK9[k].map(v=>typeof v==='string'?col3(v):v)}
const MHU={desierto:0,selva:1.15,bosque:1,pradera:.75,costa:.8,colinas:1.05,tundra:.55},ARC=col3('#c08a4a'),AUC=col3('#6fe0b0'),ROS=col3('#ffb59c'),ALB=col3('#f4b7c3'),ALZ=col3('#7898e0'),ALL=col3('#ffe2cc'),_nc=new THREE.Color();
{const l0=lighting;lighting=function(rd){const pl=!!PLA(Z.w);Object.assign(LK,pl?LK8:LK9);l0(rd);const fo=PHO.luz>=0&&phoOn(),ph=fo?PHO.luz:Z.ph,s=fo?Math.sin(ph*6.2832):Z.sun,X=Z.wxs,n=U.uNight.value,sm=R3.dt||0;
 if(pl){for(const m of[nuM,coM,irM,grM])m.visible=false;U.uNie.value.y=0;U.uAur.value=0;U.uFre.value.w=0;U.uCal.value=0;U.uFlash.value=0;torD.count=0;torD.visible=false;return}
 U.uCloud.value=lerp(.42+.1*Math.sin(Z.t*.021+Z.ci),1,X.gray);const an=ph*6.2832,V=wxV(),up=Math.cos(an)>0;
 // el amanecer es rosado y fresco; el atardecer, naranja
 if(up){const q=Math.exp(-(((s-.14)/.26)**2))*(1-X.gray);ST.h.lerp(ALB,q*.75);ST.z.lerp(ALZ,q*.7);U.uHorC.value.copy(ST.h);U.uSkyC.value.copy(ST.z);sunL.color.lerp(ALL,q*.55);U.uSunC.value.lerp(_nc.copy(ALL).multiplyScalar(ST.li),q*.5);scene.fog.color.lerp(_nc.copy(ST.h).lerp(ST.z,.18),q*.8);water.m.uniforms.fogC.value.copy(scene.fog.color)}
 const lo=Math.exp(-(((s-.09)/.19)**2))*(1-X.gray*.75);
 U.uSol.value.set(Math.cos(an)*.95,s*.92+.02,.42,lo);{const v=U.uSol.value,k=Math.hypot(v.x,v.y,v.z);v.x/=k;v.y/=k;v.z/=k}
 // luna: ocho noches por vuelta, y se la ve de frente
 const a2=an+Math.PI;U.uLun.value.set(Math.cos(a2)*.42,.03+Math.max(0,Math.sin(a2))*.1,-.9,((Z.t/100+.25|0)%8)/8+.5);U.uVia.value=(ph-.75)*1.7;U.uFlash.value=Z.flash>0?Math.min(1,Z.flash*3):0;
 // atardecer: la luz entra más alta y el aire se llena de color, así no queda todo negro
 const D3=U.uSunD.value;if(lo>.02&&s>-.06){D3.y=Math.max(D3.y,lerp(D3.y,.42,lo));D3.normalize();hemi.color.lerp(ROS,lo*.14);hemi.intensity*=1+lo*.3;sunL.intensity*=1+lo*.35;grade.exp*=1+lo*.14}
 const sz=Q.sh?sunL.shadow.camera.right:0;sunL.position.copy(D3).multiplyScalar(300+sz).add(sunL.target.position);
 // ---- anuncio y frente: el viento levanta, la línea oscura avanza y recién ahí llega
 const nx=Z.wxn,mal=x=>x==='rain'||x==='storm'||x==='fog'&&Z.biome==='desierto'||x==='snow',key=(Z.wx||'')+'|'+(nx||'');
 if(CI.k!==key||CI.z!==Z.ci){const ig=CI.z!==Z.ci,vie=(CI.k||'').split('|');CI.k=key;CI.z=Z.ci;if(ig){CI.fr=mal(Z.wx)?1:0;CI.fv=0;if(X.rain<.05)CI.mem=CI.iris=0}
  if(mal(nx)&&!mal(Z.wx)&&CI.fv!==1){CI.fr=0;CI.fv=1;CI.vf=1/8.6;fren()}
  else if(mal(Z.wx)&&!mal(vie[0])&&CI.fv!==1&&!ig){CI.fr=0;CI.fv=1;CI.vf=1/3.2;fren()}
  else if(!mal(Z.wx)&&!mal(nx))CI.fv=0}
 if(CI.fv===1)CI.fr=Math.min(1,CI.fr+sm*CI.vf);else if(!mal(Z.wx))CI.fr=Math.max(0,CI.fr-sm*.12);
 const c0=Z.st?Z.st.cx*CI.dx+Z.st.cy*CI.dy:0,vivo=CI.fv===1||mal(Z.wx)?1:0,dk=nx==='storm'||Z.wx==='storm'?1:nx==='rain'||Z.wx==='rain'?.8:.35;CI.fs=CI.fv===1&&CI.fr<1?c0+lerp(-900,240,CI.fr):vivo?c0+4000:CI.fr>0?c0+4000:-1e5;
 CI.fk+=((CI.fv===1&&CI.fr<1?dk:vivo?dk*(1-sst(.3,.8,X.gray)):0)-CI.fk)*Math.min(1,sm*1.6);U.uFre.value.set(CI.dx,CI.dy,CI.fs,CI.fk*(1-n*.6));
 // antes de la tormenta: más viento y menos luz
 const pre=CI.fv===1&&CI.fr<1?sst(.05,.7,CI.fr):0;CI.wp+=((pre*(dk>.9?3:2)+(V==='arena'?X.fog*3.4:0)+(V==='monzon'?X.rain*1.2:0)-CI.wp))*Math.min(1,rd*1.4);U.uWindP.value=Math.max(U.uWindP.value,Math.min(3.6,CI.wp));
 if(pre>0){const q=pre*(1-X.gray)*dk;sunL.intensity*=1-.38*q;hemi.intensity*=1-.14*q;U.uSunC.value.multiplyScalar(1-.3*q)}
 // las nubes corren con el viento
 const vz=(3.2+U.uWindP.value*3.4)*sm;CI.D[0]+=Z.wind.x*vz;CI.D[1]+=Z.wind.y*vz;const f1=q=>q-Math.floor(q);U.uCo.value.set(f1(CI.D[0]*.0011),f1(CI.D[1]*.0011),f1(CI.D[0]*.0031*1.25),f1(CI.D[1]*.0031*1.25));
 CI.ar+=((V==='arena'?1:nx==='fog'&&Z.biome==='desierto'?sst(0,.3,CI.fr):0)-CI.ar)*Math.min(1,sm*.7);
 // ---- neblina: a la mañana en lo bajo, con niebla en todos lados; en el desierto es arena
 const man=up?sst(-.22,.02,s)*(1-sst(.36,.68,s)):0,hu=(MHU[Z.biome]||0)*(1-X.rain)*(1-X.snow*.7)*(.72+.45*Z.wet),are=V==='arena'?X.fog:0,ni=Math.max(man*hu*.6,(1-are)*X.fog*.95*(V==='arena'?0:1));
 CI.nie+=(ni-CI.nie)*Math.min(1,rd*1.5);const N1=U.uNie.value,N2=U.uNis.value,base=Math.max(0,Z.st&&Z.st.lv!=null?Z.st.lv-1.2:1);if(are>.03){N1.set(base,are*.62,.011,clamp(cam.dist*1.1,70,420));N2.z=14}else{N1.set(base,CI.nie*.86,lerp(.26,.1,X.fog),clamp(cam.dist*.95,60,520));N2.z=5}
 const wv=sm*(are>.03?.085:.0022);N2.x=f1(N2.x+Z.wind.x*wv);N2.y=f1(N2.y+Z.wind.y*wv);
 _nc.copy(ST.h).lerp(ST.z,.34).multiplyScalar(.98).lerp(U.uSunC.value,.05*(1-n));if(are>.03)_nc.lerp(ARC,.72*are).multiplyScalar(lerp(1,.4,n));U.uNieL.value.copy(_nc);U.uNieC.value.copy(_nc);if(!Q.post)U.uNieC.value.convertLinearToSRGB();
 if(are>.03){scene.fog.color.lerp(ARC,.62*are*(1-n*.6));water.m.uniforms.fogC.value.copy(scene.fog.color);sunL.color.lerp(ARC,.5*are);sunL.intensity*=1-.3*are;hemi.color.lerp(ARC,.4*are);U.uHorC.value.lerp(ARC,.6*are*(1-n))}
 // ---- aurora, arcoíris, granizo y calor
 const au=n>.6&&X.gray<.45&&(Z.biome==='tundra'||Z.season===3&&!Z.warm)?1:0;U.uAur.value+=(au-U.uAur.value)*Math.min(1,rd*.5);if(U.uAur.value>.02)hemi.color.lerp(AUC,U.uAur.value*(.2+.08*Math.sin(U.uT.value*.7)));
 if(X.rain>.34)CI.mem=1;else CI.mem=Math.max(0,CI.mem-sm/30);const ir=CI.mem*(1-sst(.05,.4,X.rain))*sst(.1,.3,s)*(1-n)*(Z.wx==='clear'?1:0)*Math.min(1,CI.mem*3);CI.iris+=(ir-CI.iris)*Math.min(1,rd*.8);
 irM.visible=CI.iris>.02;if(irM.visible){const L1=Math.max(130,cam.dist*.9),q=-D3.x*.22,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),hx=-sy+cy*q,hz=-cy-sy*q,e=(L1+cam.dist)*.17;irM.position.set(cam.x+hx*L1,gH(cam.x,cam.y)+e*.52,cam.y+hz*L1);irM.rotation.set(0,cam.yaw,0);irM.scale.setScalar(e);irM.material.uniforms.uK.value=CI.iris*(Q.post?1.3:.4)}
 const gz=V==='granizo'?X.rain:0;CI.gr+=(gz-CI.gr)*Math.min(1,sm*(gz>CI.gr?.5:.05));if(CI.gr>.02&&U.uSnow.value<.3)U.uSnow.value=Math.max(U.uSnow.value,CI.gr*.17);grM.visible=gz>.06;if(grM.visible){const g=grM.material.uniforms,b=clamp(cam.dist*.5,40,105);g.uAm.value=gz;g.uB.value.set(b,b*.8,b);g.uC.value.set(cam.x,b*.75,cam.y)}
 const cl=V==='calor'?sst(.2,.6,s):Z.biome==='desierto'&&Z.wx==='clear'?.6*sst(.35,.8,s):0;CI.cal+=(cl*(1-X.gray)-CI.cal)*Math.min(1,rd*.7);U.uCal.value=CI.cal*(1-sst(260,600,cam.dist));if(CI.cal>.02&&V==='calor'){sunL.color.lerp(ROS,.16*CI.cal);grade.gain[0]+=.03*CI.cal;grade.exp*=1+.04*CI.cal}
 grade.gain[0]+=lo*.05;grade.gain[2]+=lo*.015;grade.sat+=lo*.05;grade.lift[2]+=lo*.012;
 // ---- sismo
 if(Z.shake>2&&!(CI.sis>.96)){CI.sis=1;CI.sr=8;U.uSis.value.x=Z.st.cx;U.uSis.value.y=Z.st.cy}if(CI.sis>0){CI.sr=Math.min(210,CI.sr+sm*120);if(!(Z.shake>.2))CI.sis=Math.max(0,CI.sis-sm/55);U.uSis.value.z=CI.sr;U.uSis.value.w=Math.min(1,CI.sis*2.2);if(Z.shake>.3&&sm>0){U.uWindP.value=Math.max(U.uWindP.value,2.6);for(let i=0;i<2;i++)if(rnd()<.45){const a=rnd()*6.28,q=rnd()*Math.min(CI.sr,130),x=Z.st.cx+Math.cos(a)*q,y=Z.st.cy+Math.sin(a)*q*.8,h=gH(x,y);if(h>.3)smoke(x,h+.6,y,{s:1.8,gs:3.4,l:2.6,a:.42,c:'#a08c6c',vy:3.4,sp:4})}}}else U.uSis.value.w=0;
 // ---- lo que se dibuja
 const vis=sst(190,430,camera.position.y-gH(cam.x,cam.y))*(1-.65*U.uLay.value)*(view==='scene'?1:0);nubes(rd,vis*(1-.35*n));cortinas(Z.biome==='desierto'?0:Math.max(X.rain*(V==='monzon'?1:.85),CI.fv===1&&CI.fr<1&&(nx==='rain'||nx==='storm'||Z.wx==='rain'||Z.wx==='storm')?sst(0,.2,CI.fr):0)*(X.snow>.3?0:1));
 let nd=0;if(Z.tor){const T=Z.tor,t=U.uT.value,gx=X3(T.x),gz=Z3(T.y),gy=Math.max(0,groundH(T.x,T.y)),k=Math.min(1,T.t,17-T.t);for(let i=0;i<26;i++){const f=((t*(.05+(i%5)*.012)+i*.137)%1),a=t*(4.6-f*2)+i*2.4,r=(5+f*17+Math.sin(i*3+t)*3),y=2+f*46;_e.set(t*3+i,t*2.3+i*2,t*1.7);_m.compose(_p.set(gx+Math.cos(a)*r,gy+y,gz+Math.sin(a)*r),_q.setFromEuler(_e),_s.setScalar((.5+(i%4)*.28)*k));torD.setMatrixAt(nd++,_m)}}done(torD,nd)}}
CI.dx=1;CI.dy=0;
// de dónde viene el frente: de donde sopla el viento
function fren(){const l=Math.hypot(Z.wind.x,Z.wind.y)||1;CI.dx=Z.wind.x/l;CI.dy=Z.wind.y/l}
// la luz del fuego tiembla
{const f0=fxEnd;fxEnd=function(rd){const t=U.uT.value;for(const l of LS)if(l.c==='#ff7a30'||l.c==='#ff9a4a'){const h=l.x*.7+l.z*.31;l.i*=.86+.16*Math.sin(t*11+h)*Math.sin(t*6.7+h*1.9)+.1*Math.sin(t*23+h*3);l.y+=Math.sin(t*9+h)*.25}f0(rd);if(rainM.visible&&CI.fv===1&&CI.fr<.62)rainM.visible=false}}
