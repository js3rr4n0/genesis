// Partículas: polvo, gotas, astillas, hojas, chispas, brasas, vapor, papelitos, huellas, ondas y fuegos artificiales.
// Un solo sistema. Cada partícula se escribe una vez en un anillo fijo y la placa de video calcula todo su recorrido;
// cuando el anillo se llena se pisa la más vieja. Por cuadro no se crea ni se borra nada.
//@exp CH,chE,chG,chPoder,chFuegos,chDrones,chImpacto,chDerrumbe,chToque,chM,chCohete,chIdea,chAmor,chCurar,chZona,chSuelda,chYun,chSalp,LAMPS,U,ACT_

// ---------- el dibujo ----------
// formas: 0–19 miran a la cámara · 20–29 se estiran con la velocidad · 30–39 dan vueltas y quedan acostadas al caer · 40–49 van sobre el suelo
// 0 polvo 1 vapor 2 destello 3 corazón 4 nota 5 foco 6 luz 7 panadero 8 holograma 9 arco eléctrico 10 burbuja 11 golpe 12 bicho 13 luciérnaga
// 20 chispa 21 gota 22 flecha 23 estrella · 30 hoja 31 pétalo 32 esquirla 33 astilla 34 papel 35 moneda 36 ceniza 37 cinta 38 terrón 39 pasto
// 40 anillo 41 onda 42 pie 44 sello 45 ola de polvo
const CHN=2200,CHF=24,CHD=300,chB=new THREE.InstancedInterleavedBuffer(new Float32Array(CHN*CHF),CHF,1).setUsage(THREE.DynamicDrawUsage),chGe=new THREE.InstancedBufferGeometry();
chGe.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));chGe.setIndex([0,1,2,0,2,3]);chGe.instanceCount=0;
for(let i=0;i<6;i++)chGe.setAttribute('a'+i,new THREE.InterleavedBufferAttribute(chB,4,i*4));
const chM=new THREE.Mesh(chGe,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 uniforms:{...U,fogC:water.m.uniforms.fogC,fogN:water.m.uniforms.fogN,fogF:water.m.uniforms.fogF},
 // a0 lugar y nacimiento · a1 velocidad y vida (en el suelo: pendiente y giro) · a2 color y forma · a3 tamaño, gravedad y freno · a4 viento, vaivén y azar · a5 cuándo cae, brillo, opacidad y giro
 vertexShader:`attribute vec4 a0,a1,a2,a3,a4,a5;uniform float uT,fogN,fogF;varying vec2 v;varying vec3 vC,vN;varying vec4 vD;varying float vA,vF;
 vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
 void main(){${bill}float t=uT-a0.w,L=a1.w,sh=a2.w,r=a4.w;v=position.xy;vC=a2.rgb;vN=vec3(0.,1.,0.);vA=vF=0.;if(t<0.||t>=L){vD=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);return;}
  float k=t/L,tt=min(t,a5.x),dr=a3.w,ex=dr>.01?exp(-dr*tt):1.,e=dr>.01?(1.-ex)/dr:tt,s=mix(a3.x,a3.y,1.-(1.-k)*(1.-k));vD=vec4(sh,k,r,a5.y);vec3 p=a0.xyz,w;
  if(sh>39.5){vec2 q=rt(position.xy,a1.y)*s;w=p+vec3(q.x,a1.x*q.x+a1.z*q.y,q.y);}
  else{vec3 vl=a1.xyz;p+=vl*e;p.y-=dr>.01?a3.z*(tt-e)/dr:.5*a3.z*tt*tt;p.xz+=a4.xy*(tt-e);vl*=ex;vl.y-=dr>.01?a3.z*(1.-ex)/dr:a3.z*tt;vl.xz+=a4.xy*(1.-ex);
   if(a4.z>0.){float f=sh==12.?5.+4.*r:a4.z>3.?4.4:1.2+1.6*r,q=tt*f+r*43.;p+=vec3(sin(q)+.4*sin(q*2.3),.35*sin(q*1.7+1.),cos(q*.86)-.4*sin(q*1.9))*a4.z*min(1.,tt*1.5);}
   if(sh==0.)p.y+=s*.24;if(sh<19.5){vec2 q=sh<1.5||sh==2.||sh==11.||sh==9.?rt(position.xy,r*6.283+a5.w*t):rt(position.xy,sin(uT*2.+r*20.)*.24);if(sh==1.)q=position.xy*vec2(1.,1.35);if(sh==12.)q.x*=.2+.8*abs(sin(uT*24.+r*30.));w=p+(rgt*q.x+up*q.y)*s;}
   else if(sh<29.5){float sp=length(vl);vec3 d=sp>.05?vl/sp:vec3(0.,1.,0.),sd=normalize(cross(d,cameraPosition-p)+vec3(1e-4,0.,0.));w=p+sd*position.x*s*(sh==22.?.32:1.)+d*position.y*s*(sh==22.?1.:1.+min(sp*(sh==21.?.035:sh==23.?.2:.085),sh==23.?7.:5.));}
   else{float a=r*6.283+a5.w*tt,b=r*17.+a5.w*.73*tt,ld=smoothstep(0.,.15,t-a5.x);b=mix(b,floor(b/3.14159+.5)*3.14159,ld);vec3 X=vec3(cos(a),0.,sin(a));vN=vec3(sin(b)*sin(a),cos(b),-sin(b)*cos(a));vec3 Y=cross(vN,X);w=p+(X*position.x+Y*position.y)*s;w.y+=.09*ld;}}
  float dc=length(w-cameraPosition),q=1.-k;
  vA=a5.z*(sh<1.5?min(1.,k*9.)*q*(.35+.65*q):sh==6.||sh==7.||sh>11.5&&sh<13.5?min(1.,k*6.)*min(1.,q*4.):sh>39.5?(sh==42.||sh==43.?min(1.,q*2.2):sh==44.?min(1.,k*7.)*min(1.,q*2.):q*sqrt(q)):sh==20.||sh==23.?min(1.,q*1.8):min(1.,q*5.));
  vA*=smoothstep(sh<1.5?4.:2.,sh<1.5?13.:5.,dc)*(1.-smoothstep(300.,430.,dc)*step(a3.x,4.));vF=smoothstep(fogN,fogF,dc);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec2 v;varying vec3 vC,vN;varying vec4 vD;varying float vA,vF;uniform float uT;uniform sampler2D uNoise;uniform vec3 uSunC,uSkyC,uHorC,uSunD,fogC;
 float nz(vec2 p){return textureLod(uNoise,p,1.).r;}
 float hea(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;vec2 a=p-vec2(0.,1.);float m=max(p.x+p.y,0.)*.5;vec2 b=p-vec2(m);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
 float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
 void main(){if(vA<.004)discard;int s=int(vD.x+.5);float k=vD.y,r=vD.z,gl=vD.w,a=0.,ad=0.,px=max(fwidth(v.x)+fwidth(v.y),.004),d=length(v)*2.;vec2 p=v;vec3 c=vC,n=vN;
  if(s<20){n=normalize(vec3(uSunD.x*.4,.45+p.y*1.4,uSunD.z*.4));
   if(s==0){float q=nz(p*.24+r*7.3)*.65+nz(p*.6-r*3.1+uT*.01)*.35;a=smoothstep(.0,1.05,(1.-d)*1.15+(q-.5)*.95)*smoothstep(1.,.5,d);c*=.82+.36*q;}
   else if(s==1){float q=nz(vec2(p.y*.35-uT*.12+r*5.,r*3.))-.5;p.x+=q*.7*(p.y+.5);float m=length(p*vec2(3.1-p.y,2.));a=smoothstep(1.,.1,m)*.75;}
   else if(s==2){vec2 q=abs(p)*2.;float f=max(1.-q.x-q.y*7.,0.)+max(1.-q.y-q.x*7.,0.);a=clamp(f*1.3+smoothstep(.34,.0,d),0.,1.)*(.62+.38*sin(uT*13.+r*50.));ad=1.;c=mix(c,vec3(1.),smoothstep(.3,.0,d)*.7);}
   else if(s==3){float h=hea(p*1.3+vec2(0.,.56));a=smoothstep(px,-px,h);c=mix(c*.72,c,smoothstep(0.,-.12,h));c=mix(c,vec3(1.),smoothstep(.13,.06,length(p-vec2(-.17,.16)))*.75);}
   else if(s==4){float h;if(r<.5){vec2 q=p-vec2(-.1,-.27);q=mat2(.93,-.36,.36,.93)*q;h=length(q*vec2(1.,1.45))-.17;h=min(h,box(p-vec2(.05,.07),vec2(.028,.35)));vec2 f=p-vec2(.08,.4);h=min(h,max(abs(f.y+f.x*1.1+f.x*f.x*1.3)-.055,max(-f.x,f.x-.24)));}
     else{for(int i=0;i<2;i++){vec2 q=p-vec2(i==0?-.24:.2,i==0?-.3:-.24);q=mat2(.93,-.36,.36,.93)*q;float m=min(length(q*vec2(1.,1.4))-.135,box(p-vec2(i==0?-.12:.32,i==0?0.:.06),vec2(.024,.32)));h=i==0?m:min(h,m);}h=min(h,box(vec2(p.x-.1,p.y-.32-(p.x-.1)*.14),vec2(.243,.06)));}
     a=smoothstep(px,-px,h);c=mix(c,vec3(1.),smoothstep(0.,-.08,h)*.25);}
   else if(s==5){float h=length(p-vec2(0.,.07))-.2,b=min(box(p-vec2(0.,-.17),vec2(.085,.1)),box(p-vec2(0.,-.29),vec2(.05,.03))),an=atan(p.y-.07,p.x),ry=smoothstep(.09,.05,abs(fract(an*1.2732+.5)-.5)*length(p-vec2(0.,.07)))*step(.27,length(p-vec2(0.,.07)))*step(length(p-vec2(0.,.07)),.4)*step(-.06,p.y);
     float fi=smoothstep(.022,.008,abs(length(p-vec2(0.,.03))-.075)*step(-.01,p.y-.03)+step(p.y,.02));a=max(smoothstep(px,-px,min(h,b)),ry*.95);c=mix(c,vec3(1.,.95,.72),smoothstep(0.,-.14,h));c=mix(c,vec3(.32,.34,.38)*.6,step(b,0.)*step(0.,h));c=mix(c,vec3(1.,.5,.08),fi*.8);a=max(a,smoothstep(1.,.2,d)*.3);}
   else if(s==6||s==13){a=clamp(exp(-d*d*7.)*.75+smoothstep(.3,.08,d),0.,1.);ad=1.;if(s==13)a*=smoothstep(-.1,.7,sin(uT*2.1+r*44.));c=mix(c,vec3(1.),smoothstep(.2,.0,d)*.5);}
   else if(s==7){vec2 q=p-vec2(0.,.12);float an=atan(q.x,q.y),l=length(q);a=smoothstep(.36,.3,l)*smoothstep(-.35,.1,q.y+.1)*(.35+.65*smoothstep(.25,.02,abs(fract(an*2.4)-.5)));a=max(a,smoothstep(.022,.008,abs(p.x+sin(p.y*7.)*.02))*step(p.y,.12)*step(-.4,p.y));if(p.y<-.32)c*=.35;a=max(a,smoothstep(.055,.03,length(p-vec2(0.,-.4))));}
   else if(s==8){vec2 q=abs(p);float hx=max(q.x*.866+q.y*.5,q.y),ed=smoothstep(.03,.0,abs(hx-.4)),ti=r<.4?smoothstep(.03,.0,abs(max(q.x*.866+p.y*.5,-p.y)-.15)):r<.7?smoothstep(.03,.0,abs(length(p)-.2)):smoothstep(.03,.0,abs(q.x+q.y-.24));a=(ed*.9+ti+step(hx,.4)*.13)*(.65+.35*sin(p.y*70.+uT*9.))*step(.08,fract(uT*1.9+r*7.));ad=1.;}
   else if(s==9){float q=nz(vec2(p.y*.55+r*9.,floor(uT*26.)*.137+r))-.5,q2=nz(vec2(p.y*1.7-r*5.,floor(uT*26.)*.21))-.5;a=smoothstep(.055,.01,abs(p.x+q*.75+q2*.22))*smoothstep(.5,.3,abs(p.y))+.13*smoothstep(1.,.0,d);ad=1.;c=mix(c,vec3(1.),.4);}
   else if(s==10){a=smoothstep(.06,.0,abs(d-.84))*.8+smoothstep(.9,.8,d)*.16+smoothstep(.13,.05,length(p-vec2(-.17,.18)))*.9;}
   else if(s==11){float an=atan(p.y,p.x),f=.5+.42*abs(fract(an*1.4324+r)-.5)*2.;a=smoothstep(px*2.,-px*2.,d-f*(.55+.45*min(1.,k*6.)));c=mix(vec3(1.,.97,.85),c,smoothstep(.22,.5,d));}
   else if(s==12){vec2 q=vec2(abs(p.x)-.23,p.y-.08);a=smoothstep(.04,-.04,length(q*vec2(1.,.8))-.2);a=max(a,smoothstep(.04,-.04,length((vec2(abs(p.x)-.17,p.y+.2)))-.13));a=max(a,smoothstep(.02,-.02,box(p,vec2(.035,.25))));}
  }else if(s<30){float x=abs(p.x)*2.,y=p.y+.5;n=vec3(0.,1.,0.);
   if(s==20){a=smoothstep(1.,.1,x/(.25+.75*y))*smoothstep(0.,.75,y)*smoothstep(1.,.88,y);ad=1.;c=mix(c,vec3(1.,.96,.82),smoothstep(.45,1.,y)*smoothstep(.6,.0,x)*(1.-k*.7));}
   else if(s==23){float as=max(1.,fwidth(v.x)/max(fwidth(v.y),1e-4)),h=length(vec2(p.x,(y-1.)*as+.5))*2.;a=clamp(smoothstep(1.,.0,h)*1.25+smoothstep(.34*y+.02,.0,x)*y*y*.85*step(.5,(1.-y)*as),0.,1.);ad=1.;c=mix(c,vec3(1.),smoothstep(.45,.0,h)*(1.-k*.8));a*=k>.6?.55+.45*sin(uT*30.+r*60.):1.;}
   else if(s==21){float w=.8*sqrt(clamp(y*1.1,0.,1.))*smoothstep(1.02,.72,y);a=smoothstep(.12,-.05,x-w)*step(.02,w)*.85;c=mix(c,vec3(1.),smoothstep(.16,.04,length(vec2(p.x+.09,(y-.62)*.7)))*.9);}
   else{float h=box(p-vec2(0.,-.02),vec2(.05,.42));a=smoothstep(.04,-.02,h);vec3 q=vec3(.32,.17,.07);if(y>.82){a=smoothstep(.06,-.03,x*.5-(1.-y)*1.5);q=vec3(.55,.58,.62);}else if(y<.26){a=max(a,smoothstep(.03,-.03,x*.5-.3*smoothstep(.0,.05,y)*smoothstep(.3,.2,y)));if(x>.14)q=vec3(.75,.7,.6);}c=q;}
  }else if(s<40){float si=gl_FrontFacing?1.:-1.;n*=si;
   if(s==30){float y=p.y+.5,w=.27*pow(sin(clamp(y,0.,1.)*3.1416),.75)*(1.15-y*.45);a=smoothstep(px,-px,abs(p.x)-w);float m=smoothstep(.02,.006,abs(p.x))+smoothstep(.12,.02,abs(fract((y-abs(p.x)*.8)*6.)-.5))*.3;c*=(.86+.3*r)*(1.-.3*m)*(si>0.?1.:.78);a=max(a,smoothstep(.022,.01,abs(p.x))*step(p.y,-.3));}
   else if(s==31){float y=p.y+.5,w=.33*pow(sin(clamp(y*.96,0.,1.)*3.1416),.6);a=smoothstep(px,-px,abs(p.x)-w)*smoothstep(-.02,.03,abs(p.x)*1.4+(.93-y));c=mix(c,vec3(1.,.97,.95),smoothstep(.75,.1,y)*.6)*(si>0.?1.:.88);}
   else if(s==32){float h=-1.;for(int i=0;i<5;i++){float q=float(i)*1.2566+r*9.;h=max(h,dot(p,vec2(cos(q),sin(q)))-.2-.17*fract(r*(7.+float(i)*3.7)));}a=smoothstep(px,-px,h);c*=dot(p,vec2(cos(r*31.),sin(r*31.)))>.02?1.18:.74;}
   else if(s==33){a=smoothstep(px,-px,abs(p.x)-.11*(1.-pow(abs(p.y)*2.,3.))-.02);c*=(.72+.5*nz(vec2(p.x*2.+r,p.y*.12)))*(si>0.?1.1:.85);}
   else if(s==34){float q=sin(p.y*3.4+uT*3.+r*20.);a=smoothstep(px,-px,box(p,vec2(.24,.4)));c*=.86+.26*q;if(si<0.)c=mix(c,vec3(1.),.22);}
   else if(s==35){a=smoothstep(px,-px,length(p)-.42);float h=length(p);c*=h>.33?.78:h>.3?.55:1.;c=mix(c,vec3(1.,.97,.75),smoothstep(.09,.0,abs(p.x*.7+p.y*.7-sin(uT*3.+r*20.)*.5))*.7);if(box(p,vec2(.05,.16))<0.||abs(length(p)-.15)<.03)c*=.72;}
   else if(s==36){float h=length(p)-.2-.22*nz(p*.5+r*3.);a=smoothstep(.05,-.03,h);c*=.7+.6*nz(p*.8+r);}
   else if(s==37){float q=p.x-.13*sin(p.y*19.+uT*4.+r*9.);a=smoothstep(px,-px,abs(q)-.085)*step(abs(p.y),.48);c*=.8+.35*cos(p.y*19.+uT*4.+r*9.);}
   else if(s==38){float h=length(p)-.27-.2*(nz(p*.4+r*5.)-.4);a=smoothstep(.04,-.03,h);n=normalize(vec3(p.x,.45+p.y*1.5,.35));c*=.8+.5*nz(p*.9+r);}
   else{float y=p.y+.5,q=p.x-.16*y*y;a=smoothstep(px,-px,abs(q)-.075*(1.-y));c*=.7+.5*y;}
  }else{float an=atan(p.y,p.x);
   if(s==40){float w=.2*(1.-k)+.05;a=smoothstep(w,0.,abs(d-.84))*.9+smoothstep(.84,.2,d)*.1*(1.-k);a*=.8+.2*sin(an*24.+uT*3.);ad=.75;}
   else if(s==41){float w=.10;a=smoothstep(w,0.,abs(d-.9))+.7*smoothstep(w,0.,abs(d-.62))*step(.12,k)+.45*smoothstep(w,0.,abs(d-.34))*step(.25,k);a*=.55+.45*(p.y>0.?1.:.5);}
   else if(s==42){float h=min(length((p-vec2(.02,.17))*vec2(1.4,1.))-.21,min(length((p-vec2(.0,-.27))*vec2(1.2,1.))-.135,box(p-vec2(.03,-.08),vec2(.075,.16))));a=smoothstep(.05,-.03,h);c=mix(c*1.7,c,smoothstep(.02,-.09,h));}
   else if(s==43){float h=max(abs(length(p*vec2(1.25,1.))-.26)-.1,-(p.y+.2)*step(abs(p.x),.09));a=smoothstep(.05,-.03,h)*step(-.3,p.y);}
   else if(s==44){float q=an*.15915,b=q*12.+uT*.12;a=smoothstep(.035,.0,abs(d-.94))+.8*smoothstep(.03,.0,abs(d-.74))+smoothstep(.17,.05,abs(fract(b)-.5))*smoothstep(.73,.6,d)*smoothstep(.26,.45,d)*.75+.7*smoothstep(.03,.0,abs(d-.24))+smoothstep(.2,.1,abs(fract(b*2.)-.5))*step(.77,d)*step(d,.91)*.6+smoothstep(1.,0.,d)*.16;ad=.9;}
   else{float q=nz(vec2(cos(an),sin(an))*.12*(1.+k)+r*3.)*.6+nz(p*.7+r)*.4;a=smoothstep(.34,.0,abs(d-.78))*smoothstep(.2,.7,q);}
  }
  a*=vA;if(a<.006)discard;
  vec3 L=uSunC*(.05+.24*(s>=30&&s<40?abs(dot(n,uSunD)):max(dot(n,uSunD),0.)))+uSkyC*(.33+.2*n.y)+uHorC*.12+.03,co=c*mix(L,vec3(max(gl,1.)*1.9),min(gl,1.));co=mix(co,fogC,vF*(1.-ad*.6));
  gl_FragColor=vec4(co,a);${TAIL} gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-ad*min(gl,1.)));}`}));
chM.frustumCulled=false;chM.renderOrder=8;chM.visible=false;scene.add(chM);

// los copos y el granizo pegados a la cámara se veían como bolas blancas: ahí se achican, y el copo tiene seis puntas
{const f=(m,a,b)=>{const q=m.material;q.vertexShader=q.vertexShader.replace(a,b+'*smoothstep(8.,30.,distance(p,cameraPosition))');q.needsUpdate=true};f(snowM,'mix(.32,.7,of.x)','mix(.34,.68,of.x)');f(grM,'mix(.2,.46,of.x)','mix(.2,.46,of.x)');
 snowM.material.fragmentShader=snowM.material.fragmentShader.replace('float a=smoothstep(.5,.15,length(v-vec2(0.,.5)))*.9;','vec2 q=v-vec2(0.,.5);float l=length(q),a=smoothstep(.5,.1,l*(1.45-.55*abs(cos(atan(q.y,q.x)*3.))))*.95;')}

// ---------- escribir una partícula ----------
const CH={i:0,n:0,p:0,u:0,j:0,jn:0,jp:0,ju:0,cap:1400,q:1,fin:0,f:0,tr:0,vi:1,bm:null,bo:null,to:null,fx:null,met:0,fe:0,no:0,lu:Array.from({length:8},()=>({x:0,y:0,z:0,t:-9,d:1,i:0,c:'#fff',r:80})),li:0,so:[],
 qu:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches};
let CHS=7;const chR=()=>{CHS=CHS*16807%2147483647;return CHS/2147483647},chN=n=>Math.floor(n*CH.q+chR()),chP=a=>a[chR()*a.length|0];
const chH=(X,W)=>Math.max(0,gH(X,W)),chAg=(X,W)=>gH(X,W)<-.05&&(Z.iceAmt||0)<.6;
// c es [r,g,b] lineal (LC) · g gravedad · dr freno del aire · wf cuánto lo lleva el viento · sw vaivén · gl brillo propio · al opacidad · dl demora · sp giro
function chE(sh,x,y,z,vx,vy,vz,L,s0,s1,c,g=0,dr=0,wf=0,sw=0,gl=0,al=1,dl=0,sp=0){
 const A=chB.array,suelo=sh>39,wx=Z.wind.x*wf*CH.vi,wz=Z.wind.y*wf*CH.vi;let tm=1e6;
 if(!suelo&&(g>0||vy<0)&&sh>19){const cae=h=>{if(dr<.01)return g>0?(vy+Math.sqrt(vy*vy+2*g*h))/g:-h/vy;const Y=t=>{const e=(1-Math.exp(-dr*t))/dr;return h+vy*e-g*(t-e)/dr};if(Y(L)>0)return 1e6;let a=0,b=L;for(let i=0;i<9;i++){const m=(a+b)/2;if(Y(m)>0)a=m;else b=m}return b};
  const f0=chH(x,z);tm=y<=f0+.02&&vy<=0?0:cae(Math.max(.01,y-f0));if(tm<1e5&&tm>0){const e=dr<.01?tm:(1-Math.exp(-dr*tm))/dr,f1=chH(x+vx*e+wx*(tm-e),z+vz*e+wz*(tm-e));if(Math.abs(f1-f0)>.25)tm=cae(Math.max(.01,y-f1))}
  if(sh===21)L=Math.min(L,tm);else if(sh===20)L=Math.min(L,tm+.2)}
 let o;if(sh===42||sh===43){o=CH.cap-CHD+CH.j;if(!CH.jp)CH.ju=CH.j;CH.j=(CH.j+1)%CHD;CH.jp++;CH.jn=1}else{const m=CH.cap-CHD;o=CH.i%m;if(!CH.p)CH.u=o;CH.i=(o+1)%m;CH.p++;CH.n=Math.max(CH.n,o+1)}
 o*=CHF;const t0=U.uT.value+dl;A[o]=x;A[o+1]=y;A[o+2]=z;A[o+3]=t0;A[o+4]=vx;A[o+5]=vy;A[o+6]=vz;A[o+7]=L;A[o+8]=c[0];A[o+9]=c[1];A[o+10]=c[2];A[o+11]=sh;A[o+12]=s0;A[o+13]=s1;A[o+14]=g;A[o+15]=dr;A[o+16]=wx;A[o+17]=wz;A[o+18]=sw;A[o+19]=chR();A[o+20]=tm;A[o+21]=gl;A[o+22]=al;A[o+23]=sp;if(t0+L>CH.fin)CH.fin=t0+L}
// marca sobre el suelo, acostada según la pendiente
function chG(sh,X,W,s0,s1,L,c,gl=0,al=1,dl=0,an=0){const g=gH(X,W),ag=g<0,q=Math.max(.7,s1*.3),dx=ag?0:(gH(X+q,W)-gH(X-q,W))/(2*q),dz=ag?0:(gH(X,W+q)-gH(X,W-q))/(2*q);chE(sh,X,(ag?0:g)+(ag?.2:.1)+Math.min(.5,s1*.02),W,clamp(dx,-1,1),an,clamp(dz,-1,1),L,s0,s1,c,0,0,0,0,gl,al,dl)}
// solo se sube a la placa lo que se escribió en este cuadro
function chSube(){const t=U.uT.value;chM.visible=t<CH.fin&&cam.dist<900;if(!CH.p&&!CH.jp)return;const M=CH.cap-CHD,r=(b,u,p,m)=>{if(p>=m)chB.addUpdateRange(b*CHF,m*CHF);else if(u+p<=m)chB.addUpdateRange((b+u)*CHF,p*CHF);else{chB.addUpdateRange((b+u)*CHF,(m-u)*CHF);chB.addUpdateRange(b*CHF,(u+p-m)*CHF)}};
 if(CH.lim){CH.lim=0;chB.clearUpdateRanges();chB.addUpdateRange(0,CHN*CHF)}else{if(chB.updateRanges.length>40)chB.clearUpdateRanges(),chB.addUpdateRange(0,CHN*CHF);if(CH.p)r(0,CH.u,CH.p,M);if(CH.jp)r(M,CH.ju,CH.jp,CHD)}
 CH.p=CH.jp=0;chB.needsUpdate=true;chGe.instanceCount=CH.jn?CH.cap:CH.n}
{const q0=applyQuality;applyQuality=function(){q0();const lo=Q.tn<30;CH.cap=lo?760:Q.tn<40?1700:CHN;CH.q=(lo?.34:Q.tn<40?1:1.25)*(CH.qu?.6:1);chB.array.fill(0);CH.i=CH.n=CH.j=CH.jn=CH.p=CH.jp=0;CH.lim=1}}

// ---------- luz de un instante, temblor y sonido con demora ----------
function chLuz(x,y,z,i,c,d=.4,r=80,dl=0){const l=CH.lu[CH.li=(CH.li+1)%8];l.x=x;l.y=y;l.z=z;l.i=i;l.c=c;l.d=d;l.r=r;l.t=U.uT.value+dl}
function chTiembla(X,W,f){if(CH.qu)return;CH.tr=Math.min(1,Math.max(CH.tr,f*clamp(1.25-Math.hypot(X-cam.x,W-cam.y)/280,0,1)))}
{const c0=camPlace;camPlace=function(rd){const sh=Z&&Z.shake;if(CH.qu&&sh)Z.shake=0;c0(rd);if(CH.qu&&sh)Z.shake=sh;if(CH.tr>.01&&rd>0){CH.tr=Math.max(0,CH.tr-rd*1.5);const t=performance.now()*.001,k=CH.tr*CH.tr*(.35+cam.dist*.011);camera.position.x+=Math.sin(t*41)*k*.6;camera.position.y+=Math.sin(t*53+1)*k;camera.position.z+=Math.sin(t*37+2)*k*.6;camera.rotateZ(Math.sin(t*31)*CH.tr*CH.tr*.012);camera.updateMatrixWorld()}}}
const chVe=(X,W,m=60)=>cam.dist<420&&Math.hypot(X-cam.x,W-cam.y)<cam.dist*1.1+m;

// ---------- ladrillos ----------
const chTie=()=>U.uSnow.value>.4?LC('#eef3fa'):LC(CTSOL[Z.biome]||'#6f5139'),CHV=['#6fae3f','#8cc152','#5a9440','#a3c95a'],CHO=['#c8642a','#d89a34','#b84a24','#c9a83c','#a8461e'],CHPE=['#ffc2d4','#ffe3ea','#ffd1b8','#fff4f0','#f7a8c4'],CHC=['#ff6fa0','#ffd23f','#4fc8ff','#6fe08a','#ff8a3a','#b08aff','#fff3e0'],BLA=[1,1,1],ORO=LC('#ffd873'),BRA=LC('#ff8a2a'),AGU=LC('#bfe4f5');
function chPolvo(X,W,n,c,f=3,s=1.4,h=.3,al=.5,L=1.3){n=chN(n);const y=chH(X,W)+h;for(let i=0;i<n;i++){const a=chR()*6.283,v=f*(.35+chR()*.85);chE(0,X+Math.cos(a)*s*.35,y+chR()*s*.2,W+Math.sin(a)*s*.35,Math.cos(a)*v,.7+chR()*f*.3,Math.sin(a)*v,L*(.7+chR()*.7),s*.5,s*(1.5+chR()),c,0,2,1.4,0,0,al*(.7+chR()*.5),0,(chR()-.5)*1.2)}}
// lo que salta: terrones, esquirlas, astillas, hojas…
function chSalta(sh,X,y,W,n,c,f=6,v=9,s=.6,g=26,L=1.1){n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=f*(.25+chR());chE(sh,X,y,W,Math.cos(a)*q,v*(.45+chR()*.75),Math.sin(a)*q,L*(.8+chR()*.9),s*(.6+chR()*.8),s*.6,Array.isArray(c[0])?chP(c):c,g,.2,0,0,0,1,0,6+chR()*9)}}
function chLluv(X,y,W,n,c,f=7,v=9,s=.3,gl=1.6,L=.6,g=24){n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=f*(.2+chR());chE(20,X,y,W,Math.cos(a)*q,v*(.2+chR()),Math.sin(a)*q,L*(.5+chR()),s*(.6+chR()*.7),s*.3,c,g,.6,0,0,gl)}}
function chBrasa(X,y,W,n,f=2,v=5,L=2.2,dl=0){n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=chR()*f;chE(6,X+Math.cos(a)*q*.4,y,W+Math.sin(a)*q*.4,Math.cos(a)*q,v*(.5+chR()*.8),Math.sin(a)*q,L*(.6+chR()*.8),.3+chR()*.22,.08,chP([BRA,LC('#ffb347'),LC('#ff5a1a')]),0,.5,2.4,.7,1.7,1,dl*chR())}}
function chDest(X,y,W,n,r,c,v=4,L=1.3,s=1,dl=0){n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=Math.sqrt(chR())*r;chE(2,X+Math.cos(a)*q,y+chR()*r*.5,W+Math.sin(a)*q,Math.cos(a)*v*.25,v*(.4+chR()),Math.sin(a)*v*.25,L*(.6+chR()*.8),s*(.7+chR()*.8),s*.2,c,0,1.1,.3,.35,1.35,1,dl*chR(),1.2)}}
function chHojas(X,y,W,n,r,cs,v=2,sh=30,s=.8,dl=0){n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=Math.sqrt(chR())*r;chE(sh,X+Math.cos(a)*q,y+(chR()-.3)*r*.5,W+Math.sin(a)*q,Math.cos(a)*v,(chR()-.2)*v,Math.sin(a)*v,5+chR()*3,s*(.7+chR()*.6),s,LC(chP(cs)),5+chR()*2,2.3,2.2,.7,0,1,dl*chR(),1.5+chR()*2.5)}}
// agua: corona de gotas y ondas que se abren
function chSalp(X,W,f=1){const y=chH(X,W)+.15,n=chN(9*f);for(let i=0;i<n;i++){const a=chR()*6.283,q=(1.6+chR()*3)*Math.sqrt(f);chE(21,X+Math.cos(a)*.2,y,W+Math.sin(a)*.2,Math.cos(a)*q,(4.5+chR()*6)*Math.sqrt(f),Math.sin(a)*q,1.6,.2+chR()*.2*Math.sqrt(f),.16,AGU,24,0,0,0,.06,.95)}
 for(let i=0;i<2;i++)chG(41,X,W,.4,(2.6+i*1.6)*Math.sqrt(f),1.1+i*.5,LC('#e4f4fb'),.15,.5,i*.22)}
const chOnda=(X,W,s=2.2,L=1.4,al=.45,dl=0)=>chG(41,X,W,.3,s,L,LC('#e4f4fb'),.12,al,dl);

// ---------- tocar el suelo ----------
function chToque(X,W,f=1){const h=gH(X,W);if(chAg(X,W)){chSalp(X,W,1.2*f);chG(40,X,W,.6,5*f,.6,ORO,.8,.45);return}
 chG(40,X,W,.5,6.4*f,.55,ORO,1,.85);chG(40,X,W,.3,3.2*f,.42,ORO,1,.7,.07);
 if(U.uSnow.value>.4){chPolvo(X,W,6*f,LC('#f4f8ff'),4,1,.2,.7,.9);chSalta(38,X,h+.2,W,5*f,LC('#ffffff'),3,6,.32)}
 else if(Z.biome==='desierto'||Z.biome==='costa'&&h<1.6){chPolvo(X,W,7*f,LC('#d8b98a'),4.5,1.1,.2,.55,.9);chSalta(38,X,h+.2,W,5*f,LC('#c9a26a'),3,6,.22)}
 else{chPolvo(X,W,4*f,chTie(),4,1,.2,.42,.8);chSalta(39,X,h+.2,W,7*f,[LC('#6fa63f'),LC('#8cbf52'),LC('#557f35')],3.4,8,.95,24,.9);chSalta(31,X,h+.3,W,2*f,[LC('#ffe28a'),LC('#ffffff')],2.4,6,.42,9,1.6)}}
ringPing=function(x,y){chToque(X3(x),Z3(y))};
// un toque que no elige nada igual se siente
{const s0=sceneTap;sceneTap=function(px,py){const tl=tool;s0(px,py);if(tl||!Z||view!=='scene'||selP||selB||selA||selC||selG||cam.dist>330)return;const g=pickW(px,py);if(g)chToque(g.X,g.Y,.75)}}

// ---------- momentos ----------
function chBendi(X,W,y0,f=1){const y=y0==null?chH(X,W):y0;chG(44,X,W,2,11*f,2.1,ORO,1.2,.85);chG(40,X,W,1,17*f,.9,ORO,1,.6);const n=chN(20*f);for(let i=0;i<n;i++){const a=i*2.4,r=1+(i%5)*.8*f;chE(2,X+Math.cos(a)*r,y+.4,W+Math.sin(a)*r,-Math.sin(a)*2.4,3.4+chR()*4,Math.cos(a)*2.4,1.5+chR(),.8+chR()*.8,.2,i%3?ORO:BLA,0,.4,0,0,1.5,1,i/n*.7,1)}chHojas(X,y+9,W,5*f,3,['#fff4d0','#ffe9b0'],.6,31,.55,.6)}
function chCurar(X,W){const y=chH(X,W),v=LC('#8df0a8');chG(44,X,W,1.5,8,1.9,v,1,.75);const n=chN(18);for(let i=0;i<n;i++){const a=i*.9,q=i/n;chE(i%3?6:2,X+Math.cos(a)*2.3,y+.3+q*1.5,W+Math.sin(a)*2.3,-Math.sin(a)*3.4,4+q*2,Math.cos(a)*3.4,1.3+chR()*.6,i%3?.42:.9,.12,i%3?v:BLA,0,.7,0,.3,1.4,1,q*.8)}chHojas(X,y+6,W,5,2.2,['#a8e08a','#d8f5c0'],1,30,.5,.5)}
function chAmor(X,W,f=1){const y=chH(X,W),ro=LC('#ff5f92');chG(40,X,W,1,9*f,.9,LC('#ff9ab8'),1,.7);const n=chN(9*f);for(let i=0;i<n;i++){const a=i/n*6.283+chR()*.4;chE(3,X+Math.cos(a)*1.3,y+4+chR()*3,W+Math.sin(a)*1.3,Math.cos(a)*2.6,2+chR()*3,Math.sin(a)*2.6,1.8+chR()*.9,.5,1.1+chR()*.8,i%3?ro:LC('#ff9ab8'),0,1.1,.3,.35,.42,1,chR()*.5)}chHojas(X,y+10,W,10*f,3.4,CHPE,1.2,31,.6,.5)}
function chIdea(X,y,W){chE(5,X,y+2.2,W,0,1.6,0,2.3,.8,3.6,LC('#ffd84a'),0,1.6,0,0,.95,1);chDest(X,y+2.6,W,9,1.4,ORO,3.4,.9,.8);for(let i=0;i<chN(7);i++){const a=i*.9;chE(20,X,y+2.8,W,Math.cos(a)*8,Math.sin(a)*8,0,.35,.3,.08,ORO,0,3,0,0,1.6)}chLuz(X,y+2,W,160,'#ffe08a',.7,30)}
function chRayo(X,W){const h=gH(X,W),y=chH(X,W);if(!chVe(X,W,140))return;chLuz(X,y+5,W,2600,'#cfdcff',.35,170);chTiembla(X,W,.62);for(let i=0;i<chN(6);i++){const a=chR()*6.283;chE(9,X+Math.cos(a)*1.8,y+1+chR()*1.5,W+Math.sin(a)*1.8,Math.cos(a)*5,1,Math.sin(a)*5,.25+chR()*.3,2.4+chR()*2,1.2,LC('#a9c4ff'),0,2,0,0,2.2,1,chR()*.18)}
 chG(40,X,W,2,19,.45,LC('#cfe0ff'),1.6,.9);if(chAg(X,W)){chSalp(X,W,4);chPolvo(X,W,8,BLA,4,2.6,.4,.5,2);return}chLluv(X,y+.5,W,24,LC('#ffd9a0'),13,15,.42,2.2,.75);chSalta(38,X,y+.3,W,10,chTie(),7,12,.62);chPolvo(X,W,8,LC('#4a4440'),5,2,.5,.62,2.1);chBrasa(X,y+.6,W,8,3,5,2.4,.4)}
function chImpacto(X,W,f=1){const y=chH(X,W);if(!chVe(X,W,220))return;chLuz(X,y+8,W,5200*f,'#ff9a50',.9,260);chTiembla(X,W,f);chG(45,X,W,6,74*f,1.5,LC('#c9b08a'),0,.85);chG(40,X,W,4,56*f,.5,LC('#ffc88a'),1.6,.85);chE(6,X,y+3,W,0,0,0,.32,30*f,44*f,LC('#ffd0a0'),0,0,0,0,2.4,.95);
 chLluv(X,y+1,W,44*f,LC('#ffb050'),26,34,.75,2.2,1.5,24);chSalta(38,X,y+1,W,26*f,chTie(),17,31,1.4,27,2.3);chSalta(32,X,y+1,W,12*f,LC('#8a8378'),15,28,1.1,27,2.3);chBrasa(X,y+2,W,26*f,13,11,4,1.6);const n=chN(16*f);for(let i=0;i<n;i++){const a=i/n*6.283,v=17+chR()*13;chE(0,X+Math.cos(a)*4,y+1,W+Math.sin(a)*4,Math.cos(a)*v,2+chR()*4,Math.sin(a)*v,2.2+chR()*1.2,3,10+chR()*5,LC(i%3?'#a08a6c':'#5a5049'),0,1.9,1,0,0,.72)}
 const m=chN(14*f);for(let i=0;i<m;i++)chE(36,X+(chR()-.5)*30,y+14+chR()*16,W+(chR()-.5)*30,0,0,0,7+chR()*3,.4+chR()*.3,.35,LC(i%2?'#6a6460':'#3a3633'),3,1.7,2,1,0,1,1.5+chR()*3,2)}
function chDerrumbe(X,W,h=8,c='#b8a78c'){if(!chVe(X,W,90))return;const y=chH(X,W),C=LC(c),n=chN(18);chTiembla(X,W,.34);chG(45,X,W,5,28,1.3,C,0,.7);for(let i=0;i<n;i++){const a=i/n*6.283+chR()*.4,v=8+chR()*8;chE(0,X+Math.cos(a)*5,y+.8+chR()*h*.4,W+Math.sin(a)*4,Math.cos(a)*v,.8+chR()*3,Math.sin(a)*v,2+chR()*1.5,3.4,9+chR()*5,C,0,2,1.2,0,0,.72,chR()*.3)}
 const m=chN(18);for(let i=0;i<m;i++){const a=chR()*6.283;chE(i%3?32:33,X+(chR()-.5)*9,y+h*(.3+chR()*.7),W+(chR()-.5)*7,Math.cos(a)*7,chR()*5,Math.sin(a)*7,2.4+chR()*2,.7+chR()*.8,.7,LC(chP(['#a89a80','#8a7a62','#c9b89a','#7a5534'])),27,.2,0,0,0,1,0,5+chR()*7)}}
function chAguaSube(X,W){const y=chH(X,W),n=chN(38);chTiembla(X,W,.25);for(let i=0;i<n;i++){const a=chR()*6.283,q=1+chR()*5.5;chE(21,X+Math.cos(a)*1.4,y+.2,W+Math.sin(a)*1.4,Math.cos(a)*q,13+chR()*13,Math.sin(a)*q,2.6,.34+chR()*.3,.24,AGU,23,0,0,0,.1,.95,chR()*.9)}for(let i=0;i<4;i++)chOnda(X,W,8+i*6,1.8,.55,i*.28);const m=chN(9);for(let i=0;i<m;i++)chE(0,X+(chR()-.5)*6,y+2+chR()*5,W+(chR()-.5)*6,(chR()-.5)*4,2+chR()*3,(chR()-.5)*4,2.2,2,6,LC('#eaf6fb'),0,1.2,1.4,0,0,.3,chR()*.8)}
function chTierraSube(X,W,roca){const y=chH(X,W),c=roca?LC('#8d857a'):chTie();chTiembla(X,W,.5);chG(45,X,W,5,32,1.5,chTie(),0,.8);chSalta(38,X,y+.5,W,16,chTie(),10,15,1);if(roca)chSalta(32,X,y+.5,W,12,c,9,16,1.1);const n=chN(13);for(let i=0;i<n;i++){const a=i/n*6.283;chE(0,X+Math.cos(a)*8,y+.5,W+Math.sin(a)*8,Math.cos(a)*8,1.5+chR()*2,Math.sin(a)*8,2.2,2.2,6.5,chTie(),0,1.9,1,0,0,.6)}}
function chBrota(X,W){const y=chH(X,W),v=LC('#a8e86a');chG(44,X,W,3,22,1.7,v,1,.6);chG(40,X,W,2,28,.9,v,1,.5);const n=chN(26);for(let i=0;i<n;i++){const a=i*.75,q=2+i*.38;chE(i%4?30:31,X+Math.cos(a)*q,y+.3,W+Math.sin(a)*q,-Math.sin(a)*5,6+chR()*5,Math.cos(a)*5,4+chR()*2,.7+chR()*.4,.7,LC(i%4?chP(CHV):chP(CHPE)),6,1.5,1.6,.9,.12,1,i/n*.7,3)}chSalta(38,X,y+.2,W,10,chTie(),7,8,.45);chDest(X,y+.5,W,9,9,v,4,1.4,.9,.8)}
function chNubada(X,W){chG(40,X,W,3,30,1.1,LC('#8fd0ff'),1,.6);const n=chN(40);for(let i=0;i<n;i++){const a=chR()*6.283,q=Math.sqrt(chR())*14,x=X+Math.cos(a)*q,z=W+Math.sin(a)*q,dl=chR()*1.5,h=26+chR()*8,y=chH(x,z);chE(21,x,y+h,z,0,-26,0,3,.34,.3,AGU,10,0,0,0,.1,.95,dl);if(i%3===0)chOnda(x,z,1.9,.7,.5,dl+h/31)}}
function chMiasma(X,W){const c=LC('#8fd64f');chG(45,X,W,4,48,2,c,.12,.6);const n=chN(18);for(let i=0;i<n;i++){const a=chR()*6.283,v=5+chR()*13;chE(i%3?0:10,X+Math.cos(a)*3,chH(X,W)+1+chR()*2,W+Math.sin(a)*3,Math.cos(a)*v,1+chR()*3,Math.sin(a)*v,2.4+chR()*1.6,i%3?1.8:.4,i%3?5:1.1,c,0,1.5,1,.5,.12,i%3?.4:.8,chR()*.5)}}
function chComida(X,W){const y=chH(X,W);chG(44,X,W,2,9,1.6,ORO,1,.7);for(let i=0;i<chN(16);i++)chE(2,X+(chR()-.5)*5,y+4+i*3,W+(chR()-.5)*5,0,-3-chR()*4,0,1+chR()*.5,.9,.2,ORO,0,.6,0,.4,1.4,1,(1-i/16)*.4)}
function chOlaMundo(c,sh,cs){const X=cam.x,W=cam.y,R=clamp(cam.dist*.7,26,90);chG(40,X,W,4,R*2,1.3,c,1,.42);const n=chN(34);for(let i=0;i<n;i++){const a=i*2.4,q=R*Math.sqrt((i+.5)/n),x=X+Math.cos(a)*q,z=W+Math.sin(a)*q;chE(sh,x,chH(x,z)+1+chR()*7,z,0,sh===2?1.6:.4,0,1.6+chR(),sh===2?1.1:.6,.25,cs||c,0,.8,1,.5,1.3,1,q/R*1,1)}}
function chMotas(X,W,r,dur,c=ORO){for(let i=0;i<chN(46);i++){const a=chR()*6.283,q=Math.sqrt(chR())*r,x=X+Math.cos(a)*q,z=W+Math.sin(a)*q;chE(i%3?6:2,x,chH(x,z)+12+chR()*22,z,0,-2.4-chR()*2,0,4+chR()*2,i%3?.4:.95,i%3?.3:.5,c,0,0,.5,1.1,1.3,1,chR()*dur)}}

// fuegos artificiales: el cohete sube y, con la misma escritura, ya queda agendado el estallido
const CHFU=['#ff5a6a','#ffd23f','#5fd0ff','#8dff8a','#d59aff','#ffffff','#ff9a3a'];
// un lugar del cielo que se vea: se busca sobre un rayo de la cámara y se tira desde el suelo de abajo
const chCie=[0,0,0];function chCielo(u=(chR()-.5)*1.2,v=.2+chR()*.5){_v1.set(u,v,.5).unproject(camera).sub(camera.position).normalize();for(let k=1.9;k>.5;k-=.14){const d=cam.dist*k,x=camera.position.x+_v1.x*d,y=camera.position.y+_v1.y*d,z=camera.position.z+_v1.z*d,h=y-chH(x,z);if(h>19||k<.65){chCie[0]=x;chCie[1]=Math.max(14,h);chCie[2]=z;break}}return chCie}
function chFuegos(X,W,H,ti=chR()*5|0){const y0=chH(X,W),t1=.85+chR()*.35,es=clamp(Math.hypot(X-camera.position.x,W-camera.position.z)/135,.6,2.4),dr=1.3,vy=H*dr/(1-Math.exp(-dr*t1)),dx=0,C=LC(chP(CHFU)),D=LC(chP(CHFU)),e=(1-Math.exp(-dr*t1))/dr,x=X+dx*e,z=W+dx*.5*e,y=y0+vy*e;chE(23,X,y0+1,W,dx,vy,dx*.5,t1,.7*es,.45*es,LC('#ffd9a0'),0,dr,0,0,1.6);for(let i=0;i<chN(5);i++)chE(6,X+dx*e*i/6,y0+(y-y0)*(1-Math.exp(-i*.5)),W,0,-1,0,.7,.4,.1,ORO,0,0,1,0,1.2,.8,t1*i/7);
 const n=Math.max(18,chN(ti===4?46:72)),V=(20+chR()*8)*es,g=(ti===2?9:4.5)*es,L=ti===2?2.5:1.75;chE(6,x,y,z,0,0,0,.3,5*es,15*es,C,0,0,0,0,1.2,.55,t1);
 for(let i=0;i<n;i++){let a=i*2.39996,b=1-2*(i+.5)/n,q=Math.sqrt(1-b*b),vx=Math.cos(a)*q*V,vyy=b*V,vz=Math.sin(a)*q*V,c=C;if(ti===1){const u=i/n*6.283;vx=Math.cos(u)*V*1.1;vyy=Math.sin(u)*V*.35;vz=Math.sin(u)*V*1.02;if(i%4===0){vx*=.25;vyy*=.25;vz*=.25;c=D}}else if(ti===3){const k=i%3?1:.5;vx*=k;vyy*=k;vz*=k;c=i%3?C:D}else if(ti===4){const u=i/n*6.283,s=Math.sin(u),hx=16*s*s*s,hy=13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u),cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw);vx=hx/16*V*cy;vz=-hx/16*V*sy;vyy=hy/16*V;c=LC('#ff6a92')}
  const k=ti===4?1:.86+chR()*.28;chE(23,x,y,z,vx*k,vyy*k,vz*k,L*(.8+chR()*.45),1.15*es,.45*es,c,g,1.9,.4,0,1.7,1,t1);if(i%5===0){const s=.75,E=(1-Math.exp(-1.9*s))/1.9;chE(2,x+vx*k*E,y+vyy*k*E-g*(s-E)/1.9,z+vz*k*E,(chR()-.5)*4,-3,(chR()-.5)*4,.55+chR()*.5,1.4*es,.3,BLA,3,1,.4,0,1.6,1,t1+s+chR()*.3,2)}}
 const h='#'+new THREE.Color(...C).getHexString();chLuz(x,y,z,420*es,h,.8,170,t1);CH.so.push(U.uT.value+t1)}
// era espacial: puntos de luz que suben y arman una figura
function chDrones(X,W,H){const ti=chR()*4|0,n=Math.max(18,chN(54)),dr=1.6,L=6.4,es=clamp(cam.dist/95,.5,2.4)*13,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),C=LC(chP(['#5fe8ff','#ff8ad0','#8dffb0','#ffd873'])),e=1/dr,y0=chH(X,W);for(let i=0;i<n;i++){const u=i/n*6.283,s=Math.sin(u);let hx,hy;if(ti===0){hx=s*s*s;hy=(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/16}else if(ti===1){const q=u*5/6.283,f=q%1,k=(q|0),A=[Math.sin(k*2.5133),Math.cos(k*2.5133)],B=[Math.sin((k+1)*2.5133),Math.cos((k+1)*2.5133)];hx=lerp(A[0],B[0],f);hy=lerp(A[1],B[1],f)}else if(ti===2){const u2=(i%2?i-1:i)/n*6.283;if(i%2){hx=Math.cos(u2)*.66;hy=Math.sin(u2)*.66}else{hx=Math.cos(u2)*1.35;hy=Math.sin(u2)*.26+Math.cos(u2)*.34}}else{const f=i/n*2-1;hx=f*1.2;hy=Math.sin(f*6)*.3+(i%2?.35:-.35)}
  const x=X+(i%9-4)*1.6,z=W+((i/9|0)%6-3)*1.6;chE(6,x,y0+1,z,(X+hx*es*cy-x)/e,(H+hy*es)/e,(W-hx*es*sy-z)/e,L+chR()*.8,es*.085,es*.1,i%5?C:BLA,0,dr,0,.12,1.4)}}
function chCohete(X,W,y){chTiembla(X,W,.55);chG(45,X,W,6,52,2.4,LC('#d8d4ce'),0,.9);chG(45,X,W,4,34,1.6,LC('#d8d4ce'),0,.8,.5);chLluv(X,y+1,W,30,LC('#ffc070'),20,8,.6,2.2,1.1);const n=chN(20);for(let i=0;i<n;i++){const a=i/n*6.283,v=16+chR()*12;chE(0,X+Math.cos(a)*3,y+1,W+Math.sin(a)*3,Math.cos(a)*v,1+chR()*2,Math.sin(a)*v,2.6+chR(),4,15,LC('#d3cdc2'),0,1.6,.8,0,0,.7,chR()*1.4)}}
// papelitos: pétalos y cintas de flores al principio, papel de colores después, luces al final
function chPapel(X,y,W,n,f,vy,dl=0){const e=Z.e;n=chN(n);for(let i=0;i<n;i++){const a=chR()*6.283,q=f*(.3+chR()),sh=e<3?chR()<.8?31:30:chR()<.16?37:34,c=e<3?LC(sh===30?chP(CHV):chP(CHPE)):LC(chP(CHC));chE(sh,X,y,W,Math.cos(a)*q,vy*(.4+chR()*.8),Math.sin(a)*q,4.5+chR()*3,sh===37?2.1:.8+chR()*.35,sh===37?2.1:.9,c,8,1.7,1.1,.6,e>=8&&i%3===0?.5:0,1,dl*chR(),4+chR()*5)}}

// ---------- lo que la simulación ya tiraba al aire, ahora con forma ----------
const CHK={};{const p=(k,s)=>s.split(' ').forEach(c=>CHK['#'+c]=k);p('luz','fff3a0 fff6c8 ffe28a ffeaa8 ffe9a0 ffe9b0 fff3b0');p('polvo','d8c090 c8b890 d8c8a0 e8e0d0 8a7a60 a08a68 a89a80 555555 554a40 5a5652 a07850');p('piedra','b8ab95 cfc6b4 8a8378 a59d8d');p('madera','e0b878 cbb894');p('chispa','ffb347 fff3c0 ff9b2e 9fd3ff');p('brasa','ffa040 ffb050');p('agua','8fd0ff bfe6ff 9dbccb bfe4ff 9fd6ec bfe6f4');p('oro','ffd23a');p('peste','8fdf6a');p('alma','b9a8d8');p('vapor','e8e4dc');p('sangre','b01818 a01818');p('amor','ff6fa0 ff7aa0');p('hoja','6a8a4a 7fae4a');p('paja','e6c873');p('grano','e8cf7a');p('bicho','3e3f16 5c4c1c')}
function chDe(q){const X=X3(q.x),W=Z3(q.y),y=chH(X,W)+(q.h||0),vx=q.vx||0,vy=-(q.vy||0),vz=q.vz||0,c=LC(q.c),L=q.l,k=q.heart?'amor':q.note?'nota':q.plus?'mas':q.cf?'cf':q.sm?'humo':CHK[q.c];
 if(q.cf){const ho=CHO.includes(q.c),e=Z.e;chE(ho?30:e<3?31:34,X,y,W,vx,vy*.5,vz,L+3.5,ho?.95:.7,ho?.95:.7,ho||e>=3?c:LC(chP(CHPE)),ho?4.5:7,1.9,1.6,.7,0,1,0,2+chR()*4);return}
 switch(k){
  case'luz':chE(chR()<.6?2:6,X,y,W,vx*.4,vy*.6,vz*.4,L*1.15,1,.2,chR()<.7?ORO:BLA,0,1,.3,.4,1.35,1,0,1);break;
  case'polvo':if(chR()<.62)chE(0,X,y+.3,W,vx*.45,Math.max(.6,vy*.2),vz*.45,L*1.5,1,3+chR()*1.4,c,0,2.2,1.4,0,0,.5);else chE(38,X,y+.2,W,vx*.7,Math.max(3,vy),vz*.7,L*1.4,.5,.45,c,24,.2,0,0,0,1,0,8);break;
  case'piedra':chE(32,X,y,W,vx,vy,vz,L*1.8,.55,.5,c,q.g||26,0,0,0,0,1,0,9);if(chR()<.4)chE(0,X,y,W,vx*.2,.6,vz*.2,.9,.5,1.8,c,0,2,1.2,0,0,.4);break;
  case'madera':chE(33,X,y,W,vx,Math.max(3,vy),vz,L*2,.85,.8,c,q.g||26,0,0,0,0,1,0,10);if(chR()<.25)chE(0,X,y,W,vx*.2,.4,vz*.2,.9,.4,1.5,LC('#e8cf9a'),0,2,1.2,0,0,.35);break;
  case'chispa':chE(20,X,y,W,vx*.8,vy*.7,vz*.8+(chR()-.5)*8,L*1.6,.42,.12,c,q.g||22,.4,0,0,2);break;
  case'brasa':chE(6,X,y,W,vx*.7,Math.max(3,vy*.7),vz*.7,L*1.7,.42,.1,chR()<.6?BRA:c,0,.5,2.2,.8,1.7);break;
  case'agua':chE(21,X,y+.1,W,vx,vy,vz,L*1.6,.34*(q.s||1)+.08,.2,AGU,q.g||24,0,0,0,.08,.95);if(chR()<.12)chOnda(X,W,1.6,.8,.4,.15);break;
  case'oro':chE(35,X,y,W,vx,vy,vz,L+2.2,1,1,c,q.g||18,0,0,0,.35,1,0,9);break;
  case'peste':chE(chR()<.6?0:10,X,y,W,vx,vy*.6,vz,L*1.4,.5,1.7,c,0,1,1,.4,.15,.6);break;
  case'alma':chE(1,X,y,W,vx*.3,vy*.7,vz*.3,L*1.3,1.2,2.8,LC('#d8c8ff'),0,.8,.6,.5,.8,.7);break;
  case'vapor':chE(1,X,y,W,vx*.2,Math.min(3,vy*.4),vz*.2,L*1.4,.7,2.4,BLA,0,.5,1.5,.2,0,.42);if(Z.e>0&&chR()<.3)chPolvo(X,W,3,LC('#fffaf0'),1.6,.5,q.h||4,.6,1);break;
  case'sangre':chE(21,X,y,W,vx*.5,vy*.6,vz+(chR()-.5)*5,L*1.5,.26,.2,LC('#a02020'),q.g||28);break;
  case'amor':chE(3,X,y+(q.heart?6:0),W,vx*.4,vy*.45,vz*.4,L*1.2,.4,1.3,LC(chR()<.7?'#ff5f92':'#ff9ab8'),0,1,.4,.35,.42);break;
  case'nota':chE(4,X,y,W,vx*.35,vy*.45,vz*.35,L*1.4,.7,1.5,LC(chP(['#ffd76a','#ff9ab8','#8fd8ff','#fff3e0'])),0,1,.6,.5,.5);break;
  case'mas':chDest(X,y-6,W,3,1.2,ORO,3,.9,.7);break;
  case'humo':chE(0,X,y,W,vx,1.4,vz,L*1.2,.8,3.4,c,0,1.6,1.6,0,0,.5);break;
  case'hoja':chE(q.g>10?39:30,X,y,W,vx*.6,vy*.6,vz*.6,L+2.5,.8,.8,c,8,1.6,1.4,.4,0,1,0,5);break;
  case'paja':chE(33,X,y,W,vx,vy,vz,L+1.6,.9,.85,c,14,1,1,.2,0,1,0,7);if(chR()<.3)chE(0,X,y,W,vx*.2,.8,vz*.2,1.3,.6,2.2,LC('#e8d39a'),0,1.6,1.6,0,0,.34);break;
  case'grano':chE(38,X,y,W,vx,vy,vz,L+.6,.3,.28,c,24);break;
  case'bicho':chE(12,X,y,W,vx,vy,vz,L*1.3,.8,.8,c,0,.3,1,.9);break;
  default:if(q.c==='#fff'||q.c==='#c84040'){if(chR()<.35)chE(11,X+(chR()-.5)*1.6,y+(chR()-.5)*1.6,W+.5,0,0,0,.24,1,2.4,LC('#ffd23f'),0,0,0,0,.6);else if(chR()<.5)chPolvo(X,W,2,chTie(),3,.8,.3,.4,.8)}
   else if(q.gl)chE(6,X,y,W,vx,vy,vz,L,.7,.2,c,q.g>0?q.g:0,.3,.3,0,1.3);else if(q.g>5)chE(38,X,y,W,vx,vy,vz,L*1.5,.55*(q.s||1),.5*(q.s||1),c,q.g,0,0,0,0,1,0,8);else chE(0,X,y,W,vx*.5,vy*.4,vz*.5,L*1.3,.6,2,c,0,1.4,1.2,0,0,.45)}}
const CHVA=[],CHPR=new WeakSet();
{const z0=fxZone2;fxZone2=function(rd){const P=Z.parts,J=Z.proj,ce=cam.dist<360;if(P.length){if(ce){const k=Math.min(1,95/cam.dist);for(const q of P){_sp.center.set(X3(q.x),Math.max(0,q.h||0)+4,Z3(q.y));_sp.radius=9;if((k>=1||chR()<k||q.cf||q.heart||q.note)&&_pf.intersectsSphere(_sp))chDe(q)}}P.length=0}
  if(J&&J.length)for(const o of J)if(!CHPR.has(o)){CHPR.add(o);if(!ce)continue;const x=X3(o.x),z=Z3(o.y+8),X=X3(o.tx),W=Z3(o.ty+4),y=chH(X3(o.x),Z3(o.y))+4.4,T1=Math.max(.08,o.T),y1=chH(X,W)+3.4;if(o.k==='b'){chE(20,x,y,z,(X-x)/T1,(y1-y)/T1,(W-z)/T1,T1,.35,.3,LC('#ffe08a'),0,0,0,0,2);chE(11,x,y,z,0,0,0,.1,1.4,2.2,LC('#ffc04a'),0,0,0,0,1.6)}else{const g=o.k==='a'?26:30;chE(o.k==='s'?32:22,x,y,z,(X-x)/T1,(y1-y)/T1+.5*g*T1,(W-z)/T1,T1+(o.k==='a'?.5:0),o.k==='s'?.6:2.8,o.k==='s'?.6:2.8,LC('#8a8378'),g)}}
  Z.parts=CHVA;Z.proj=null;z0(rd);Z.parts=P;Z.proj=J;chZona(rd)}}
// las explosiones de puntos se piden de una vez
{const p0=puff;puff=function(x,y,c,n,h=0){if(bgSim||!Z||view!=='scene')return p0(x,y,c,n,h);const X=X3(x),W=Z3(y);if(!chVe(X,W))return;const k=CHK[c],y0=chH(X,W)+h;
  if(k==='luz'){if(n===18&&h===9)chIdea(X,chH(X,W)+7.4,W);else if(n>=30&&h===10){chIdea(X,y0-2,W);chDest(X,y0-6,W,16,5,ORO,6,1.6,1.1)}else chDest(X,chH(X,W)+1,W,n*.7,3.2,ORO,5,1.4,1)}
  else if(k==='agua')chSalp(X,W,Math.min(3,n/7));else if(k==='chispa'){chLluv(X,y0,W,n*.7,LC(c),12,15,.45,2.1,.8);chE(6,X,y0,W,0,0,0,.22,5,11,LC('#ffd08a'),0,0,0,0,2);chLuz(X,y0+2,W,700,'#ffb060',.35,70);chTiembla(X,W,.3)}
  else if((k==='polvo'||k==='piedra')&&n>=14&&n<40)chDerrumbe(X,W,Math.max(5,h+4),c);
  else if(k==='polvo'||k==='piedra'){const f=Math.min(2,n/9);chPolvo(X,W,n*.6,LC(c),4.5*f,1.5*f,.3+h,.55,1.4);chSalta(k==='piedra'?32:38,X,y0+.3,W,n*.5,LC(c),6,8,.5)}
  else p0(x,y,c,n,h)}}
confetti=function(x,y){if(bgSim)return;const X=X3(x),W=Z3(y);if(!chVe(X,W))return;const h=chH(X,W);for(const s of[-1,1])chPapel(X+s*2,h+2,W,22,11,24);if(Z.e>=3)chLluv(X,h+2,W,10,ORO,6,20,.35,1.8,.6)};
confettiOne=function(){if(bgSim)return;const X=X3(PX)+(chR()-.5)*62,W=Z3(PY)+(chR()-.5)*42;if(chVe(X,W))chPapel(X,chH(X,W)+17+chR()*11,W,5,2.4,1,.2)};

// ---------- cada poder deja su marca ----------
function chPoder(id,X,W){const y=chH(X,W);
 if(id==='comida')chComida(X,W);else if(id==='arbol')chBrota(X,W);else if(id==='agua')chAguaSube(X,W);else if(id==='tierra'||id==='monte')chTierraSube(X,W,id==='monte');else if(id==='lluvia')chNubada(X,W);
 else if(id==='fuego'){chG(40,X,W,1,12,.6,LC('#ff9a3a'),1.4,.8);chLluv(X,y+.5,W,16,LC('#ffb050'),7,13,.4,2,.8);chBrasa(X,y+.5,W,16,3,8,2.4,.6);chLuz(X,y+3,W,700,'#ff8a3a',.8,60)}
 else if(id==='tornado'){chG(45,X,W,4,40,1.6,chTie(),0,.8);chHojas(X,y+3,W,16,8,CHV,9,30,.8);chTiembla(X,W,.3)}
 else if(id==='animales'){chG(40,X,W,1,12,.7,LC('#ffe0a0'),1,.6);chDest(X,y+.6,W,10,4,ORO,5,1.2,1);chPolvo(X,W,6,chTie(),4,1.6,.3,.45,1.2)}
 else if(id==='amor'||id==='emparejar')chAmor(X,W);else if(id==='curar')chCurar(X,W);else if(id==='bendecir')chBendi(X,W);else if(id==='rayo')chRayo(X,W);else if(id==='meteorito')chImpacto(X,W);
 else if(id==='expandir'){chG(44,X,W,4,30,1.8,ORO,1,.6);chDest(X,y+.5,W,14,11,ORO,5,1.5,1.1,.5)}
 else if(id==='plaga')chMiasma(X,W);else if(id==='senal'){chMotas(X,W,46,5);chG(44,X,W,6,44,4,ORO,1.1,.6)}
 else if(id==='gente'){chAmor(X,W,.7);chDest(X,y+1,W,12,8,LC('#ffd0a8'),5,1.6,1,.6)}
 else if(id==='sol')chOlaMundo(LC('#ffd27a'),2);else if(id==='nieve'||id==='helar')chOlaMundo(LC('#bfe6ff'),2,BLA);else if(id==='calor')chOlaMundo(LC('#ff9a5a'),6);else if(id==='hora')chOlaMundo(LC('#b9a8ff'),2,ORO);
 else if(id==='tormenta'||id==='niebla')chOlaMundo(LC('#a8c0e0'),6);else if(id==='terremoto'){for(let i=0;i<5;i++){const a=i*1.3,q=12+i*9,x=X+Math.cos(a)*q,z=W+Math.sin(a)*q;chSalta(38,x,chH(x,z)+.3,z,7,chTie(),6,11,.8);chPolvo(x,z,4,chTie(),5,2.4,.3,.55,1.8)}chTiembla(X,W,.9)}
 else{chG(44,X,W,5,38,2.4,ORO,1.1,.65);chDest(X,y+1,W,24,14,ORO,7,1.8,1.2,.9)}}
{const u0=useTool;useTool=function(id,x,y){const z=Z;if(!z)return u0(id,x,y);const a=[z.treeVer,z.food.length,z.an.length,z.rain,z.tor,z.fireN||0,z.t],pa=pairA,ed=(z.w.ed||[]).length+(z.shake||0),dv=S.dev,q=id==='fuego'?z.fg&&z.fg.reduce((s,v)=>s+(v>0),0)+z.bld.reduce((s,b)=>s+(b.burn>0),0):0,fx=FX;u0(id,x,y);if(Z!==z||FX!==fx&&FX&&FX.g.f==='shield')return;const X=X3(x),W=Z3(y),P=POWERS.find(p=>p.id===id);
  const ok=id==='arbol'?a[0]!==z.treeVer:id==='comida'?z.food.length>a[1]:id==='animales'?z.an.length>a[2]:id==='lluvia'?z.rain!==a[3]:id==='tornado'?z.tor!==a[4]:id==='agua'||id==='tierra'||id==='monte'?(z.w.ed||[]).length+(z.shake||0)!==ed:id==='fuego'?z.fg.reduce((s,v)=>s+(v>0),0)+z.bld.reduce((s,b)=>s+(b.burn>0),0)>q:id==='emparejar'?!!pa&&!pairA:P&&P.cost?S.dev!==dv:0;if(ok)chPoder(id,X,W)}}
{const n0=useNow;useNow=function(id){const z=Z,dv=S.dev,s0=z&&z.shake||0,fx=FX;n0(id);if(!z||Z!==z||z.asc||FX!==fx&&FX&&FX.g.f==='shield')return;const P=POWERS.find(p=>p.id===id);if(P&&P.cost?S.dev===dv:id==='terremoto'?!(z.shake>s0):['inundacion','alianza','union','independencia','conquista'].includes(id))return;chPoder(id,X3(PX),Z3(PY))}}
{const w0=wildTool;wildTool=function(id,X,W){const n=(cw().ed||[]).length;w0(id,X,W);chToque(X,W);if(['agua','tierra','monte','meteorito'].includes(id)&&(cw().ed||[]).length>n)chPoder(id,X,W)}}
{const p0=personAct;personAct=function(id,a){p0(id,a);if(!Z||!a||!Z.ppl.includes(a))return;const X=X3(a.x),W=Z3(a.y);if(id==='curar'||id==='bueno')chCurar(X,W);else if(id==='enriquecer')chComida(X,W);else if(id==='oro'){chG(40,X,W,1,9,.8,ORO,1,.7);for(let i=0;i<chN(14);i++)chE(35,X+(chR()-.5)*5,chH(X,W)+14+chR()*14,W+(chR()-.5)*5,0,-3,0,4,1,1,LC('#ffc93a'),18,0,0,0,.35,1,chR()*.7,9)}else if(id==='lider')chBendi(X,W,null,.8)}}

// ---------- lo que pasa en la ciudad, de a poco y solo cerca ----------
const CHH=new WeakMap(),CHRU=new WeakMap(),CHFA=new WeakSet(),chTo={gather:[.95,.72],build:[1.7,.64],craft:[1.7,.64],martillea:[1.5,.6],farm:[.7,.68]};
const chDa=(a,f,h,dt)=>{const c=((U.uT.value+a.id)*f+a.id*1.7)%1;return c>=h&&c-dt*f<h};
function chZona(rd){if(!speed||rd<=0)return;const ac=Z===ACT_,t=U.uT.value,ce=cam.dist<190,R=Math.min(110,cam.dist*.75+22),nv=U.uSnow.value,wet=Z.wet>.35||Z.wxs.rain>.3,ari=Z.biome==='desierto',noche=U.uNight.value,fri=nv>.3||Z.biome==='tundra'||Z.season===3&&!Z.warm;
 // rayo, haz de luz y tornado, vengan de donde vengan
 for(const b of Z.bolts)if(!CHFA.has(b)){CHFA.add(b);chRayo(X3(b.x),Z3(b.y))}
 if(Z.beam&&Z.beam!==CH.bm){CH.bm=Z.beam;const X=X3(Z.beam.x),W=Z3(Z.beam.y);if(chVe(X,W))chBendi(X,W)}
 if(Z.tor&&cam.dist<420){const T1=Z.tor,X=X3(T1.x),W=Z3(T1.y),y=chH(X,W);if(chR()<rd*26*CH.q){const h=chR();chE(chP([30,30,33,38,36]),X,y+1+h*16,W,0,7+chR()*9,0,1.8+chR(),.9,1.1,LC(chP(['#6a8a4a','#8a7a60','#b89a68','#7a5534'])),0,.2,0,5+h*13,0,1,0,9)}if(chR()<rd*9*CH.q)chE(0,X+(chR()-.5)*8,y+1,W+(chR()-.5)*8,(chR()-.5)*24,3,(chR()-.5)*24,1.6,2.5,8,chTie(),0,1.5,1,0,0,.5)}
 if(!ce)return;const P=Z.ppl,d3=rd*3,cf=CH.q;
 for(let i=CH.f%3;i<P.length;i+=3){const a=P[i];if(a.in||a.held||!a._r)continue;const X=X3(a.x),W=Z3(a.y),dd=Math.hypot(X-cam.x,W-cam.y);if(dd>R)continue;const y=a._r.sy,hd=a._r.hd,sx=Math.sin(hd),sz=Math.cos(hd),ku=(a._r.top-y)/7.4;
  if(a.fly>0)continue;const agua=onWater(a);
  if(a.st==='walk'){const run=a.run||a.job==='flee';
   if(agua){if(chR()<d3*2.2*cf)chOnda(X,W,2.6,1.2,.5);if(run&&chR()<d3*3*cf)chSalp(X,W,.6)}
   else if(cam.dist<100&&(nv>.32||ari||Z.biome==='costa'&&y<1.7)&&!wet){let o=CHH.get(a);if(!o)CHH.set(a,o=[a.x,a.y,0]);if(Math.hypot(a.x-o[0],a.y-o[1])>1.55&&!onRoad(a.x,a.y)){o[0]=a.x;o[1]=a.y;o[2]^=1;const s=(o[2]?.42:-.42)*ku;chG(42,X+sz*s,W-sx*s,1.15*ku,1.15*ku,nv>.32?17:11,LC(nv>.32?'#7f93b4':'#8a6a46'),0,nv>.32?.62:.42,0,Math.PI-hd);if(chR()<(run?.8:.22)*cf)chPolvo(X,W,1.5,nv>.32?LC('#ffffff'):LC('#d8b98a'),1.4,.7,.2,.45,.8)}}
   else if(wet&&!agua){if(chR()<d3*(run?3:1.1)*cf){chOnda(X,W,1.5,.6,.5);for(let k=0;k<(run?4:2);k++)chE(21,X,y+.1,W,(chR()-.5)*5,2+chR()*4,(chR()-.5)*5,1,.17,.12,AGU,24,0,0,0,.08,.9)}}
   else if(Z.e<6||!onRoad(a.x,a.y)){if(chR()<d3*(run?6:Z.biome==='selva'?.5:1.7)*(Z.e<6?1:.4)*cf)chE(0,X-sx*.5,y+.25,W-sz*.5,-sx*1.4+(chR()-.5),.5+chR()*.7,-sz*1.4+(chR()-.5),.9+chR()*.4,.45,run?2.4:1.5,chTie(),0,2,1.4,0,0,run?.5:.34)}}
  if(fri&&cam.dist<75&&!agua&&chR()<d3*.5){const h=a._r.top-1.5*ku;for(let k=0;k<2;k++)chE(1,X+sx*1.1*ku,h,W+sz*1.1*ku,sx*1.5,.5,sz*1.5,1.2+k*.35,.35,1.5+k*.5,BLA,0,1.4,1.6,0,0,.5,k*.1)}
  if(a.st!=='work')continue;const j=a.job==='hobby'?a.hb:a.job,g=chTo[j];
  if(g&&chDa(a,g[0],g[1],d3)){const o=a.obj;
   if(j==='gather'&&o&&o.x!=null){const x=lerp(X,X3(o.x),.62),z=lerp(W,Z3(o.y),.62);if(o.k==='rock'){chSalta(32,x,y+1.6,z,5,LC('#a39b8e'),5,8,.45);chLluv(x,y+1.6,z,4,LC('#ffd9a0'),6,6,.25,1.8,.3)}else{chSalta(33,x,y+3,z,7,[LC('#e8c48a'),LC('#c99a5e'),LC('#8a6240')],6,8,.85,26,1.2);if(U.uLeaf.value>.3&&o.k!=='palm'&&o.k!=='cactus')chHojas(X3(o.x),y+8*(o.s||1),Z3(o.y),1.6,3,U.uAut.value>.4&&o.k!=='pine'?CHO:CHV,1,30,.8);else if(nv>.35)chPolvo(X3(o.x),Z3(o.y),3,BLA,2,1,7,.7,1.4)}}
   else if(j==='craft')chYun(a,X+sx*2.4*ku,y+2.6,W+sz*2.4*ku);
   else if(j==='build'){const x=X+sx*2.2*ku,z=W+sz*2.2*ku;if(Z.e>=7&&a.id%2)chSuelda(x,y+3.4,z);else{chPolvo(x,z,1.6,LC('#d8cbb0'),1.8,.7,3,.45,.9);chSalta(Z.e<6?33:32,x,y+3.2,z,2,LC(Z.e<6?'#d8b078':'#b8b0a4'),4,5,.5)}}
   else if(j==='martillea')chSalta(32,X+sx*2.4,y+3,W+sz*2.4,5,LC('#b8ab95'),6,8,.5);
   else if(j==='farm')chSalta(38,X+sx*2.2,y+.2,W+sz*2.2,3,LC(CTSOL[Z.biome]||'#6f5139'),3,6,.42)}
  if(j==='fish'||j==='pesca'){const l=5.4*ku,x=X+sx*l,z=W+sz*l;if(chAg(x,z)){if(chR()<d3*.7)chOnda(x,z,2.6,1.7,.55);if(chR()<d3*.07*cf)chSalp(x,z,1.3)}}
  else if(j==='meal'||j==='mesa'||j==='cocina'){if(chR()<d3*1.1*cf)chE(1,X+sx*1.4*ku,y+(j==='cocina'?4.4:2.8)*ku,W+sz*1.4*ku,0,1.5,0,1.5,.5,1.9,BLA,0,.5,1.2,.15,0,.36);if(j==='cocina'&&Z.e>0&&chR()<d3*.35*cf)chPolvo(X+sx*1.6,W+sz*1.6,4,LC('#fffaf0'),1.8,.6,3.4*ku,.6,1.1)}
  else if(j==='water'){if(chR()<d3*2.4*cf)for(let k=0;k<3;k++)chE(21,X+sx*1.4,y+2.4,W+sz*1.4,(chR()-.5)*3,1+chR()*2,(chR()-.5)*3,1.2,.2,.14,AGU,22,0,0,0,.08)}
  else if((j==='date'||a.emo&&a.emo.k==='heart')&&chR()<d3*.35)chE(3,X,a._r.top+.6,W,(chR()-.5),1.7,0,1.7,.35,1,LC('#ff6f9c'),0,.6,.4,.3,.42);
  else if((j==='fight'||j==='riot'||j==='lucha')&&chR()<d3*3*cf)chE(0,X,y+.3,W,(chR()-.5)*5,1,(chR()-.5)*5,1.1,.8,2.8,chTie(),0,2,1.2,0,0,.5);
  else if(j==='repara'&&Z.e>=7&&chR()<d3*1.2)chSuelda(X+sx*2,y+3.2,W+sz*2)}
 // animales: polvo al correr, ondas al nadar, aliento en el frío
 for(let i=CH.f%4;i<Z.an.length;i+=4){const q=Z.an[i];if(q.dead||!q._r||AN[q.k].fly)continue;const X=X3(q.x),W=Z3(q.y);if(Math.hypot(X-cam.x,W-cam.y)>R)continue;const v=q._r.v||0,h=gH(X,W),d4=rd*4;if(h<-.05){if(v>.5&&chR()<d4*1.6*cf&&(Z.iceAmt||0)<.6)chOnda(X,W,3.2,1.3,.45)}else if(v>5&&chR()<d4*8*cf){wet?chSalp(X,W,.35):chE(0,X,h+.3,W,(chR()-.5)*3,1+chR(),(chR()-.5)*3,1.2,.8,2.8,chTie(),0,1.8,1.2,0,0,.5)}
  else if(fri&&cam.dist<75&&chR()<d4*.3){const D=FAD[q.k],yt=D?D.yt:3,s=q._r.hd||0;if(yt>2)chE(1,X+Math.sin(s)*yt*.7,h+yt*.95,W+Math.cos(s)*yt*.7,Math.sin(s)*1.6,.4,Math.cos(s)*1.6,1.5,.5,2,BLA,0,1.2,1.5,0,0,.42)}}
 for(const v of Z.veh){if(v.h>20||v.k==='bird'||v.k==='plane'||v.k==='fly')continue;const X=X3(v.x),W=Z3(v.y);if(Math.hypot(X-cam.x,W-cam.y)>R)continue;const s=Math.sign(v.v),y=standH(v.x,v.y);if(wet&&Z.e>=6){if(chR()<rd*12*cf)chE(21,X-s*2.5,y+.3,W+(chR()<.5?-1.6:1.6),-s*4,3+chR()*4,(chR()-.5)*8,1,.24,.18,AGU,22,0,0,0,.08)}else if(Z.e<6&&chR()<rd*4*cf)chE(0,X-s*3.5,y+.3,W+(chR()-.5)*2.4,-s*2,.8,0,1.4,.9,2.8,chTie(),0,1.8,1.2,0,0,.45)}
 if(ac&&typeof JIN!=='undefined')for(const o of JIN){if(o.z!==Z.ci||o.v<10||chR()>rd*o.v*.8*cf)continue;const X=X3(o.x)-o.d*3,W=Z3(o.y);if(Math.hypot(X-cam.x,W-cam.y)>R)continue;const y=standH(o.x,o.y);if(wet)chSalp(X,W,.4);else{chE(0,X,y+.4,W+(chR()-.5)*2,-o.d*3,1.2+chR()*1.6,(chR()-.5)*3,1.4,1,3.6,chTie(),0,1.8,1.2,0,0,.55);if(chR()<.3)chSalta(38,X,y+.2,W,2,chTie(),3,6,.35)}}
 for(const b of Z.boats)if(b.hd!=null&&chR()<rd*1.6*cf){const X=X3(b.x),W=Z3(b.y);if(Math.hypot(X-cam.x,W-cam.y)<R)chOnda(X+(chR()-.5)*4,W+(chR()-.5)*4,5,2,.35)}
 // edificios: de a uno por cuadro, con el tiempo que le toca
 const B=Z.bld,n=B.length;if(n){const m=Math.min(n,4);for(let k=0;k<m;k++){const b=B[(CH.f*4+k)%n],dt=rd*n/4,X=X3(b.x),W=Z3(b.y-6),y=b._y||0;if(Math.hypot(X-cam.x,W-cam.y)>R+16)continue;const r0=CHRU.get(b);if(r0!==(b.ruin?1:0)){CHRU.set(b,b.ruin?1:0);if(b.ruin&&r0===0)chDerrumbe(X,W,hgt(b)*.6)}
   if(b.burn>.08){const h=hgt(b)*Math.max(.3,b.prog);if(chR()<dt*(4+b.burn*14)*cf)chBrasa(X+(chR()-.5)*9,y+h*(.4+chR()*.5),W+(chR()-.5)*8,2,3,9,2.6);if(chR()<dt*3*b.burn*cf)chE(36,X+(chR()-.5)*12,y+h+3+chR()*6,W+(chR()-.5)*10,0,2,0,6,.5,.4,LC('#4a4541'),3.4,1.6,2.6,1,0,1,0,2);continue}
   if(b.hu>0&&chR()<dt*1.6*cf)chE(36,X+(chR()-.5)*14,y+4+chR()*8,W+(chR()-.5)*12,0,.6,0,6,.36,.3,LC(chP(['#8a8580','#5a5551','#b8b2ac'])),2.6,1.8,1.8,1.1,0,1,0,2);if(b.prog<1||b.ruin)continue;
   if(b.ty==='forge'){if(chR()<dt*.9)chYun(null,X-2.4,y+3,W+1.4);if(chR()<dt*2*cf)chBrasa(X-2.4,y+12,W-2.8,1,.8,4,2)}
   else if(b.ty==='home'&&Z.e<=6&&!fri&&Z.fg&&((t*.013+b.v*7)%1)<.34){if(chR()<dt*1.1*cf){const c=chimDe(b);if(c)chE(1,X+c[0],y+c[1]+.4,W+c[2],0,2.1,0,4,.7,4.2,LC('#cfccc6'),0,.3,1.7,.25,0,.34)}}
   else if(b.ty==='factory'&&Z.e>=6&&Z.e<8){if(chR()<dt*.35)chSuelda(X+(chR()-.5)*12,y+2.5,W+8.6)}
   else if((b.ty==='taberna'||b.ty==='market')&&Z.e<8){if(chR()<dt*.8*cf)chE(1,X+(chR()-.5)*6,y+4,W+6.4,0,1.6,0,2,.6,2.4,BLA,0,.5,1.4,.2,0,.32)}
   else if(Z.e>=8&&['temple','market','library','lab','escuela','hospital','pad'].includes(b.ty)&&chR()<dt*.5*cf)chE(8,X+(chR()-.5)*10,y+Math.min(16,hgt(b))*(.4+chR()*.6)+2,W+9,0,1.2,0,3.2,1.6,3,LC(chP(['#5fe8ff','#8affd0','#c79aff'])),0,.3,0,.15,1.1,.8);
   if(b.ty==='pad'){const r=CHRU.get(b.city||b),q=b.rk>20&&b.rk<30?1:0;if(q&&b.rk<21.2&&!CHFA.has(b)){CHFA.add(b);chCohete(X,W,y)}else if(!q)CHFA.delete(b)}}}
 // árbol que cae: polvo y hojas cuando pega contra el suelo
 if(CH.f%5===0)for(const o of Z.trees){if(o.fall===1&&o._f>.93&&!CHFA.has(o)){CHFA.add(o);const X=X3(o.x)+(o.fd||1)*5,W=Z3(o.y);if(Math.hypot(X-cam.x,W-cam.y)<R+20){chPolvo(X,W,8,chTie(),6,1.9,.3,.55,1.5);if(U.uLeaf.value>.3)chHojas(X,chH(X,W)+2.5,W,14,4,U.uAut.value>.4?CHO:CHV,5,30,.85);chTiembla(X,W,.16)}}else if(o.fall!==1&&o.hp>0&&CHFA.has(o))CHFA.delete(o)}
 // ceniza sobre lo quemado
 if(Z.burnt&&chR()<rd*9*cf){const X=cam.x+(chR()-.5)*R*1.4,W=cam.y+(chR()-.5)*R*1.4,i=cellOf(X-Z.ox|0,W-Z.oy|0);if(i>=0&&Z.burnt[i]>.25)chE(36,X,chH(X,W)+.6+chR()*4,W,0,1.3,0,5,.34,.28,LC(chP(['#8a8580','#4a4541'])),1.6,1.4,2.2,1.2,0,1,0,2)}
 if(ac)chAire(rd,t,noche,nv,wet,ari)}
// yunque: chispas en abanico y un golpe de luz · soldadura: arco azul que chorrea
function chYun(a,x,y,z){chLluv(x,y,z,11,LC('#ffc061'),7,8,.36,2.1,.6);chE(6,x,y,z,0,0,0,.14,1.4,2.4,LC('#ffd9a0'),0,0,0,0,2);chLuz(x,y+1,z,110,'#ffb060',.18,24)}
function chSuelda(x,y,z){for(let k=0;k<3;k++)chE(20,x,y,z,(chR()-.5)*7,chR()*3,(chR()-.5)*7,.8,.28,.1,LC('#ffe0b0'),24,.3,0,0,2.2,1,k*.12);chLluv(x,y,z,8,LC('#cfe6ff'),5,4,.26,2.4,.7);chE(9,x,y,z,0,0,0,.34,1.4,1.2,LC('#9fd0ff'),0,0,0,0,2.4);chE(6,x,y,z,0,0,0,.34,1.6,2.2,LC('#bfe0ff'),0,0,0,0,2.2);chLuz(x,y+1,z,190,'#a8d4ff',.34,34)}

// ---------- el aire ----------
function chAire(rd,t,noche,nv,wet,ari){const cf=CH.q,X0=cam.x,W0=cam.y,Rm=Math.min(70,cam.dist*.55+12),lej=1-sst(90,190,cam.dist);if(lej<=0||PLA(Z.w)&&!conAire(Z.w))return;const dia=noche<.4,cl=Z.wxs.rain<.15&&Z.wxs.snow<.15,T1=Z.trees,al=()=>(chR()-.5)*2*Rm;
 // árboles: pétalos en primavera, hojas verdes sueltas en verano, nieve que se desprende en invierno
 if(T1.length&&!CH.qu)for(let k=0;k<3;k++){const o=T1[chR()*T1.length|0];if(!(o.hp>0)||o.burn>0||chR()>rd*7*cf*lej)continue;const X=X3(o.x),W=Z3(o.y);if(Math.hypot(X-X0,W-W0)>Rm+18)continue;const y=chH(X,W),s=(o.s||1),pr=Z.season===0&&!Z.warm;
  if(nv>.42&&['oak','pine','snow'].includes(o.k)){chPolvo(X+(chR()-.5)*4,W+(chR()-.5)*4,3,BLA,1.2,.8,7*s,.75,1.6);chE(38,X+(chR()-.5)*4,y+7*s,W+(chR()-.5)*4,0,0,0,1.6,.6,.5,BLA,20)}
  else if(o.k==='jungle')chHojas(X,y+11*s,W,1.4,4,['#4f8f3a','#79b04a','#c9c24a'],.8,30,1.15);
  else if(o.k==='oak'||o.k==='bush'){if(pr&&(o.x*7+o.y*3|0)%5<3)chHojas(X,y+7*s,W,2.4,4,CHPE,1,31,.6);else if(U.uAut.value>.3&&U.uLeaf.value>.25)chHojas(X,y+7*s,W,1.6,4,CHO,1,30,.95);else if(U.uLeaf.value>.6&&chR()<.3)chHojas(X,y+7*s,W,1,4,CHV,.8,30,.8)}}
 const po=(sh,h0,h1,L,s0,s1,c,vy,wf,sw,gl,a)=>{const X=X0+al(),W=W0+al(),h=gH(X,W);if(h>.2)chE(sh,X,h+h0+chR()*(h1-h0),W,0,vy,0,L*(.7+chR()*.6),s0,s1,c,0,.4,wf,sw,gl,a)};
 // panaderos con el viento
 if(dia&&cl&&Z.season<2&&['pradera','bosque','colinas'].includes(Z.biome)&&chR()<rd*1.3*cf)po(7,1.5,6,8,1.05,1.05,LC('#fffdf4'),.35,3,.8,.12,.95);
 // polvo a contraluz: donde hay sombra de árboles o el sol está bajo
 {const D=U.uSunD.value,co=Math.max(0,-(Math.sin(cam.yaw)*D.x+Math.cos(cam.yaw)*D.z)),lo=Z.sun>.02&&Z.sun<.45?1:0,k=(Z.biome==='selva'?1:Z.biome==='bosque'?.55:.12)+lo*.8;if(dia&&cl&&!wet&&chR()<rd*13*cf*k*(.35+co))po(6,1,9,5,.13,.13,LC('#ffe9b8'),.15,.7,.7,.62,.85)}
 // luciérnagas; insectos y polillas alrededor de los faroles
 if(noche>.55&&cl&&(Z.season<2&&!Z.warm&&!ari&&Z.biome!=='tundra'||Z.biome==='selva')&&chR()<rd*6.5*cf)po(13,.8,4.4,6,.75,.75,LC('#c8ff5a'),.12,.2,1.6,1.6,1);
 if(noche>.45&&cl&&nv<.2&&LAMPS.length&&cam.dist<130)for(let k=CH.f%4;k<LAMPS.length;k+=4){const L=LAMPS[k];if(chR()>rd*4.4*cf||Math.hypot(L[0]-X0,L[2]-W0)>Rm+16)continue;const q=L[4];chE(12,L[0],L[1]+(q<3?6.6:q<6?6.6:8.8)+chR(),L[2]+(q<3?0:q<6?.6:q<8?2.4:1),0,0,0,4.5+chR()*2,.42,.42,LC('#fff0c8'),0,0,0,1.1+chR()*.7,.55,.95)}
 // arena baja que corre en el desierto · polvillo de nieve con viento
 if((ari&&cl||nv>.5&&Z.wxs.snow<.4)&&chR()<rd*(ari?5:3)*cf*Math.min(2,U.uWindP.value)){const X=X0+al(),W=W0+al();if(gH(X,W)>.2)chE(0,X,chH(X,W)+.35,W,Z.wind.x*5,.15,Z.wind.y*5,2,1,4.2,LC(ari?'#e0c090':'#ffffff'),0,.3,6,0,0,.3)}
 // fogata: brasas que suben
 if(has(curZC(),0)&&Z.e<6&&!Z.fl&&chR()<rd*4*cf){const X=X3(PX-10),W=Z3(PY+2);if(chVe(X,W,0))chBrasa(X,chH(X,W)+2.4,W,1,.9,5.5,2.8)}
 // fiesta: de noche, fuegos si ya hay pólvora; en la era espacial, figuras de luz; antes, brasas y flores
 if(Z.fest>0&&(CH.fe-=rd)<=0){CH.fe=.8+chR()*1.2;if(noche>.3&&(Z.e>=5||has(curZC(),19))){if(Z.e>=8&&chR()<.3){const q=chCielo((chR()-.5)*.5,.45);chDrones(q[0],q[2],q[1]);CH.fe=3.4}else{const q=chCielo();chFuegos(q[0],q[2],q[1])}}else{chHojas(X3(PX)+(chR()-.5)*30,chH(X3(PX),Z3(PY))+17,Z3(PY)+(chR()-.5)*24,9,6,CHPE,2,31,.62,.8);if(Z.e<5&&noche>.3)chBrasa(X3(PX-10),chH(X3(PX-10),Z3(PY+2))+3,Z3(PY+2),12,2,11,3,.6)}}}
// batallas a campo abierto y asaltos: polvo, golpes y fogonazos
function chGuerra(rd){if(!speed||cam.dist>330)return;const w=cw();for(const q of w.cols||[]){if(q.st!=='batalla')continue;const p=colPos(w,q);if(!p||!chVe(p.x,p.y,0))continue;const o=w.M.get(q.c),e=o?era(o):3,n=chN(rd*22);for(let i=0;i<n;i++){const a=chR()*6.283,r=Math.sqrt(chR())*(e>=5?17:8),X=p.x+Math.cos(a)*r,W=p.y+Math.sin(a)*r,y=chH(X,W),k=chR();
  if(k<.5)chE(0,X,y+.4,W,(chR()-.5)*4,.9,(chR()-.5)*4,1.7,1.2,4.6,chTie(),0,1.6,1.2,0,0,.42);else if(k<.72){if(e<5){chE(11,X,y+4+chR()*3,W,0,0,0,.22,.9,2.4,LC('#ffe08a'),0,0,0,0,.7);chLluv(X,y+5,W,5,LC('#ffe6b0'),7,6,.28,2,.35)}else{chE(6,X,y+5,W,0,0,0,.1,1.6,3,LC('#ffc060'),0,0,0,0,2.4);chE(0,X,y+5,W,(chR()-.5)*5,1,(chR()-.5)*5,2,1,3.6,LC('#c9c6c0'),0,1.6,1.4,0,0,.5)}}else if(k<.86)chSalta(38,X,y+.2,W,4,chTie(),4,8,.5);else if(e>=6&&k>.965){chLluv(X,y+.5,W,16,LC('#ffb050'),12,14,.4,2,.7);chSalta(38,X,y+.4,W,12,chTie(),8,17,.9);chPolvo(X,W,8,LC('#5a5049'),7,2.8,.6,.7,2.2);chLuz(X,y+4,W,1400,'#ff9a50',.4,90);chTiembla(X,W,.3)}}}}
{const f0=fxAct;fxAct=function(rd){CH.f++;CH.vi=clamp(U.uWindP.value,.6,3);f0(rd);chGuerra(rd);const t=U.uT.value;
  // el meteorito cae dejando chispas y, al tocar tierra, estalla
  const F=FX&&FX.cid===Z.cid?FX:null;if(F&&F.g.f==='met'&&F.tx!=null){if(F.done&&CH.fx!==F){CH.fx=F;chImpacto(X3(F.tx),Z3(F.ty))}else if(!F.done&&F.t<1.5&&speed){const k=F.t/1.5,x=X3(lerp(F.tx+190,F.tx,k)),z=Z3(lerp(F.ty-120,F.ty,k)),h=lerp(210,groundH(F.tx,F.ty),k);for(let i=0;i<chN(4);i++)chE(20,x+(chR()-.5)*4,h,z+(chR()-.5)*4,34+(chR()-.5)*16,26+(chR()-.5)*14,-22+(chR()-.5)*14,.9+chR()*.6,.9,.2,LC(chP(['#ffb050','#ff7a2a','#ffe0a0'])),12,1.2,0,0,2)}}
  for(const l of CH.lu){const k=(t-l.t)/l.d;if(k>=0&&k<1)lsrc(l.x,l.y,l.z,l.i*(1-k)*(1-k),l.c,l.r)}
  for(let i=CH.so.length-1;i>=0;i--)if(t>=CH.so[i]){CH.so.splice(i,1);sfx('impacto',.16)}}}
{const e0=fxEnd;fxEnd=function(rd){e0(rd);chSube()}}
