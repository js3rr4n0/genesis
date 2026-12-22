// Lo que se ve de la vida diaria: posturas propias, manos que se encuentran de verdad (cada brazo se calcula hasta el punto que toca), objetos de cada suceso y lo que ofrece la tarjeta.
//@exp ddQ,ddIK,ddPt,ddLib,ddCorta_,ddApto,birth,solAt
const ddS=Math.sin,ddC=Math.cos;
// ---------- posturas ----------
Object.assign(PMAP,{ddhab:'chat',dddis:'discute',ddllo:'llora',ddche:'cheer',ddser:'cocina',ddvde:'vende',ddfot:'foto',ddagc:'forage',ddmar:'build',ddpnt:'art',ddenj:'ddpar'});
const ddKn=(P,d=1.5)=>{P[15]=d;P[11]=P[13]=.15;P[12]=P[14]=1.75},ddSu=(P,id)=>{P[15]=2.28;if(id%3===1){P[11]=1.52;P[12]=.14;P[13]=1.44;P[14]=.1;P[0]=-.2;P[5]=P[8]=-.55;P[6]=P[9]=.25;P[7]=P[10]=.1}else{P[11]=2.05;P[12]=2.2;P[13]=id%3?1.95:1.5;P[14]=id%3?2.1:.2;P[0]=.12;P[5]=1.05;P[8]=1;P[7]=P[10]=.75;P[6]=P[9]=-.16}};
// (P: articulaciones, a: persona, t: tiempo propio, x: segundos desde que empezó el gesto, q: su lugar en el suceso)
const DDPO={
 ddpar(P,a){if(a.job==='ddenj'){P[5]=P[8]=-.42;P[6]=P[9]=.7;P[7]=P[10]=1.5;P[3]=-.03}},
 ddfil(P,a,t){P[2]=ddS(t*.7)*.03;P[4]=ddS(t*.43)*.5},
 ddrie(P,a,t){const q=Math.abs(ddS(t*7.4));P[17]=q*.07;if(a.id%2){P[0]=.3+q*.12;P[3]=.05;P[5]=P[8]=.72;P[7]=P[10]=1.75;P[6]=P[9]=-.34}else{P[0]=-.14-q*.08;P[3]=-.3;P[5]=.75;P[7]=1.8;P[6]=-.34;P[8]=.35;P[9]=.25;P[10]=.5}P[4]=0},
 ddsir(P,a,t){ddSu(P,0);const q=Math.abs(ddS(t*7.4));P[0]=-.1+q*.1;P[3]=-.25;P[5]=P[8]=.7;P[7]=P[10]=1.7;P[6]=P[9]=-.3},
 ddsit(P,a,t){ddSu(P,a.id);P[4]=ddS(t*.6)*.35},ddsih(P,a,t){ddSu(P,0);P[8]=1.15+ddS(t*3.1)*.4;P[10]=.9+ddS(t*4)*.35;P[9]=.15;P[5]=.9+ddS(t*2.3)*.2;P[4]=0},
 ddmea(P,a,t){ddSu(P,0);const k=Math.max(0,ddS(t*2.3));P[8]=.95+k*.75;P[10]=1.05+k*.98;P[9]=-.12-k*.14;P[5]=.72;P[7]=1.25;P[6]=-.16;P[3]=.2-k*.16;P[4]=0},
 ddban(P,a,t){P[15]=1.22;P[11]=1.46;P[12]=1.42;P[13]=1.4;P[14]=1.34;P[0]=.04;P[5]=.6;P[8]=.6;P[7]=P[10]=.72;P[6]=P[9]=-.06;P[4]=ddS(t*.5)*.55},
 ddapl(P,a,t){const c=Math.abs(ddS(t*9));P[5]=P[8]=1.32;P[7]=P[10]=.82;P[6]=P[9]=-.08-c*.3;P[17]=c*.06;P[3]=-.06},
 ddjmp(P,a,t){const c=Math.max(0,ddS(t*7.2));P[17]=c*1.05;P[15]=(1-c)*.22;P[11]=P[13]=.22*(1-c)+.1;P[12]=P[14]=.4*(1-c)+.2+c*.35;P[5]=P[8]=1.2+c*1.3;P[6]=P[9]=.55;P[7]=P[10]=.4},
 ddasu(P,a,t,x){const k=1-sst(.0,.25,x)*.0;P[0]=-.13;P[3]=-.05;P[17]=x<.24?ddS(x*13)*.45:0;if(a.id%2){P[5]=P[8]=1.95*k;P[7]=P[10]=2.1;P[6]=P[9]=.1}else{P[5]=P[8]=.7;P[6]=P[9]=.75;P[7]=P[10]=1.35}P[11]=.14;P[13]=-.16;P[4]=0},
 ddgri(P,a,t){P[5]=P[8]=1.5;P[7]=P[10]=1.95;P[6]=P[9]=.02;P[0]=.16;P[3]=-.2;P[11]=.2;P[13]=-.2;P[4]=0},
 ddbus(P,a,t){const q=ddS(t*1.25);P[8]=1.95;P[10]=2.05;P[9]=.14;P[4]=q*.95;P[1]=q*.45;P[0]=.1;P[3]=-.04},
 ddsen(P,a,t){P[4]=0;P[1]=.12;P[5]=-.42;P[6]=.7;P[7]=1.5},
 ddagb(P,a,t){P[15]=1.52;P[11]=1.5;P[12]=2.1;P[13]=1.4;P[14]=2.05;P[0]=.22;P[5]=P[8]=1.25+ddS(t*3)*.08;P[6]=P[9]=.5;P[7]=P[10]=.25;P[3]=0;P[4]=0},
 ddbrz(P,a,t){P[0]=.1;P[4]=.4;P[3]=.12;P[2]=ddS(t*1.7)*.025;P[5]=P[8]=1.2;P[7]=P[10]=.7},
 ddman(P){P[0]=.1;P[4]=0;P[3]=.04},ddcin(P,a,t,x){P[4]=0;P[0]=.06;P[17]=x>.25&&x<.6?ddS((x-.25)/.35*3.14)*.22:0;P[1]=.15},
 ddsal(P,a,t){P[8]=2.55;P[9]=.22+ddS(t*8.5)*.36;P[10]=.3;P[4]=0;P[3]=-.04},ddcon(P,a,t){P[0]=.14;P[3]=.2;P[4]=0},
 ddbri(P,a,t,x){P[3]=-.12;P[4]=0;P[17]=x<.5?ddS(x*6.28)*.1:0},
 ddpro(P,a,t){P[15]=1.3;P[11]=1.5;P[12]=1.5;P[13]=.05;P[14]=1.6;P[8]=1.42+ddS(t*2)*.03;P[10]=.3;P[9]=-.12;P[5]=.75;P[7]=2;P[6]=-.36;P[3]=-.42;P[4]=0;P[0]=.04},
 ddsue(P,a,t){P[15]=2.26;P[11]=1.52;P[12]=.12;P[13]=1.44;P[14]=.06;P[0]=-.42+ddS(t*1.1)*.03;P[3]=.6;P[5]=P[8]=.62;P[7]=P[10]=1.5;P[6]=P[9]=-.36;P[4]=.2},
 ddpie(P,a,t){P[0]=.16+ddS(t*.9)*.05;P[2]=ddS(t*.7)*.07;P[3]=.62;P[4]=.15;P[5]=P[8]=.05;P[7]=P[10]=.1},
 ddtro(P,a,t,x){if(x<1.25){P[16]=1.42;P[15]=3.2;P[5]=P[8]=2.65;P[6]=P[9]=.35;P[7]=P[10]=.25;P[3]=-.6;P[11]=-.05;P[13]=.15;P[12]=.5+ddS(t*9)*.3;P[14]=.3;P[4]=0}else{ddSu(P,0);P[8]=1.8;P[10]=2.1;P[9]=.1;P[3]=.12;P[2]=ddS(t*2)*.04}},
 ddcae(P){P[16]=-1.46;P[15]=3.24;P[5]=P[8]=.2;P[6]=1.1;P[9]=.9;P[7]=P[10]=.3;P[11]=.05;P[12]=.1;P[13]=.3;P[14]=.6;P[3]=.1;P[4]=.5},
 ddsop(P,a,t){const c=(t*.8)%1,k=c<.6?sst(0,.6,c):1-sst(.6,.75,c);const de=ddQ(a)&&ddQ(a).s.k==='cumple';if(de){P[0]=.42+k*.1;P[5]=P[8]=.5;P[7]=P[10]=.5;P[6]=P[9]=.2;P[3]=.05-k*.2;P[11]=.16;P[13]=-.16}else{ddKn(P);P[0]=.72+k*.1;P[3]=-.12;P[5]=P[8]=1.15;P[7]=P[10]=.55;P[6]=P[9]=.1}P[4]=0},
 ddtir(P,a,t,x){const c=x%1.3,k=sst(0,.24,c)*(1-sst(.26,.42,c)),f=sst(.26,.42,c)*(1-sst(.6,.95,c));P[8]=.3+k*2.5+f*1.3;P[9]=.25+k*.3;P[10]=.4+k*1.5;P[5]=.4+k*1;P[7]=.6;P[1]=-k*.6+f*.45;P[0]=-k*.12+f*.32;P[11]=.12+f*.4;P[13]=-.12-f*.35;P[14]=.15+f*.3;P[4]=0},
 ddbos(P,a,t,x){const k=sst(0,.5,x)*(1-sst(1.15,1.55,x));P[5]=P[8]=2.75*k;P[6]=P[9]=.12+.3*k;P[7]=P[10]=.18+.5*k;P[0]=-.16*k;P[3]=-.42*k;P[17]=.1*k;P[4]=0},
 ddest(P,a,t,x){const k=sst(0,.34,x)*(1-sst(.36,.44,x)),f=sst(.36,.44,x)*(1-sst(.8,1.3,x));P[0]=-.2*k+.62*f;P[3]=-.4*k+.4*f;P[5]=P[8]=.6+1.1*f;P[7]=P[10]=1.2+.9*f;P[6]=P[9]=-.2;P[17]=f*.15;P[4]=0},
 ddpul(P,a,t){P[15]=.42;P[11]=.62;P[12]=.8;P[13]=-.42;P[14]=.35;P[0]=.34;P[5]=.95;P[7]=.75;P[6]=.1;P[3]=-.1+ddS(t*19)*.015;P[4]=0},
 ddval(P,a,t){const w=U.uT.value*4.4+(a.id%2)*3.14;P[11]=ddS(w)*.3;P[13]=-P[11];P[12]=.1+Math.max(0,ddC(w))*.55;P[14]=.1+Math.max(0,-ddC(w))*.55;P[2]=ddS(w*.5)*.05;P[17]=Math.abs(ddS(w))*.08;P[4]=.2;P[3]=-.05},
 ddmir(P,a,t){P[3]=-.8;P[0]=-.13;P[4]=ddS(t*.7)*.3;if(a.id%3===0){P[8]=2.35;P[10]=.15;P[9]=.1}else if(a.id%3===1){P[5]=P[8]=-.42;P[6]=P[9]=.7;P[7]=P[10]=1.5}},
 ddgol(P){P[0]=.08;P[4]=.15},ddtre(P,a,t){const c=ddS(t*5.4);P[5]=2.35+c*.45;P[8]=2.35-c*.45;P[7]=.7-c*.5;P[10]=.7+c*.5;P[6]=P[9]=0;P[11]=.75-c*.6;P[13]=.75+c*.6;P[12]=1.25-c*.7;P[14]=1.25+c*.7;P[0]=.02;P[3]=-.4;P[4]=0},
 ddsos(P,a,t){P[5]=P[8]=1.75+ddS(t*1.4)*.03;P[7]=P[10]=.35;P[6]=P[9]=-.08;P[3]=-.7;P[11]=.25;P[13]=-.25;P[4]=0},
 ddupa(P,a,t,x,q){const c=q&&q.h>3;P[11]=1.5;P[13]=1.44;P[12]=c?1.55:.9;P[14]=c?1.5:.8;P[15]=1.45;const k=Math.max(0,ddS(t*2.2));if(c){P[5]=2.2+k*.5;P[8]=2.2+k*.4;P[6]=P[9]=.55;P[7]=P[10]=.3}else{P[5]=.8;P[8]=1.4+k;P[6]=.3;P[9]=.3}P[2]=ddS(t*3.4)*.05},
 ddbeb(P,a,t){P[16]=-1.35;P[15]=3.1;P[11]=P[13]=.7+ddS(t*2)*.1;P[12]=P[14]=.9;P[5]=1.2+ddS(t*2.3)*.4;P[8]=1.2-ddS(t*1.9)*.4;P[4]=0},
 ddemj(P,a,t){const k=ddS(t*21)*.02;P[0]=.62+k;P[5]=P[8]=1.62;P[7]=P[10]=.28;P[6]=P[9]=.04;P[11]=.62;P[12]=.75;P[13]=-.62;P[14]=.12;P[3]=.1;P[15]=.35;P[4]=0},
 ddtij(P,a,t){const c=ddS(U.uT.value*3.1);P[0]=-.3-c*.1;P[11]=.62+c*.08;P[12]=.3;P[13]=.2;P[14]=.75;P[15]=.5;P[5]=1.3-c*.12;P[8]=1.2-c*.12;P[7]=.5+c*.3;P[10]=.6+c*.3;P[6]=P[9]=-.2;P[4]=0},
 ddtap(P,a,t){P[5]=P[8]=1.74;P[7]=P[10]=2.1;P[6]=P[9]=-.38;P[3]=.3;P[0]=.12+ddS(t*3)*.02;P[4]=0},
 ddsec(P,a,t){P[0]=.3;P[3]=-.08;P[4]=0;if(a.bub){P[8]=1.55;P[10]=2.05;P[9]=.1}},
 ddaga(P,a,t){P[15]=1.05;P[11]=1.05;P[12]=1.55;P[13]=.95;P[14]=1.6;P[0]=.5;P[5]=P[8]=.9;P[7]=P[10]=1.1;P[3]=-.4;P[4]=ddS(t*1.6)*.6},
 ddcan(P,a,t){const q=ddS(t*5.2)*.05;P[0]=.82+q;P[3]=-.1;P[5]=P[8]=1.16;P[7]=P[10]=.1;P[6]=P[9]=.03;P[11]=P[13]=.32;P[12]=P[14]=.5;P[15]=.16;P[4]=0},
 ddcan2(P,a,t){P[8]=1.5+ddS(t*1.5)*.55;P[9]=.55;P[10]=.35;P[5]=.8;P[7]=2;P[6]=-.36;P[3]=-.38+ddS(t*3)*.06;P[0]=-.08;P[1]=ddS(t*.9)*.22},
 ddpat(P,a,t){P[17]=Math.abs(ddS(t*6.4))*.55;P[13]=1.25;P[14]=1.9;P[5]=P[8]=.85;P[7]=P[10]=.6;P[6]=P[9]=-.15;P[0]=.2;P[3]=-.15},
 ddata(P,a,t){const c=ddS(t*3.4);P[5]=P[8]=.75;P[6]=P[9]=1.15;P[7]=P[10]=.25;P[15]=.42;P[11]=.45+c*.1;P[13]=.3-c*.1;P[12]=.85;P[14]=.8;P[0]=.18;P[2]=c*.07;P[4]=0},
 ddaba(P,a,t){ddKn(P);P[0]=.3;P[8]=1.15;P[9]=ddS(t*13)*.45;P[10]=.5;P[5]=.7;P[7]=.6;P[3]=.3;P[4]=0},
 ddlee(P,a,t){P[5]=P[8]=.95;P[7]=P[10]=1.25;P[6]=P[9]=-.2;P[3]=.32;P[4]=ddS(t*1.1)*.1},
 ddfro(P,a,t){ddKn(P);P[0]=.62;const c=ddS(t*17)*.13;P[5]=1.05+c;P[8]=1.05-c;P[7]=P[10]=.6;P[6]=P[9]=-.32;P[3]=.2;P[4]=0},
 ddpgu(P,a,t){P[8]=.72;P[10]=.78;P[9]=-.06;P[3]=0},ddtem(P,a,t){P[5]=P[8]=.8;P[7]=P[10]=1.75;P[6]=P[9]=-.46;P[0]=.2;P[3]=.15;P[2]=ddS(t*37)*.02;P[4]=0}};
const DDSO=new Set(['ddrie','ddche','ddapl','ddasu','ddllo','ddtir','ddbus','ddgri','dddis','ddenj','ddsal','ddmir','ddpro','ddtap','ddsec','ddcan','ddcan2','ddpat','ddata','ddtij','ddemj','ddbos','ddest','ddtre','ddsos','ddlee','ddjmp','ddser','ddsop','ddsen','ddaba','ddpnt','ddagb','ddmar','ddagc']),DDQU=new Set(['ddpar','ddesc','ddfil','ddman','ddcin','ddcon']);
for(const k of['ddsue','ddpie','ddcae'])ojosC.add(k);for(const k of['ddllo','ddsue','ddpie','ddtap','ddsop'])SINB.add(k);
const ddDd=a=>a.job&&a.job.charCodeAt(0)===100&&a.job.charCodeAt(1)===100&&Z.dR&&Z.dR.size?Z.dR.get(a.id):null;
{const poseOf1=poseOf;poseOf=function(a,R0,t,walk,wet){const P=poseOf1(a,R0,t,walk,wet);
  // los que se sientan a la fogata o a comer apoyan en el suelo, no en el aire
  if(P[15]===1.75&&!walk&&!wet&&a.st==='work'){const h=[P[5],P[6],P[7],P[8],P[9],P[10],P[3],P[4]];ddSu(P,a.id%3===1?0:a.id);P[0]=.14;P[5]=h[0]+.1;P[6]=h[1];P[7]=h[2];P[8]=h[3]+.1;P[9]=h[4];P[10]=h[5];P[3]=h[6];P[4]=h[7]}
  const q=ddDd(a);if(!q||wet||a.held)return P;const x=q.s.t-(q.tj||0);
  if(walk){if(a.job==='ddman2'){P[5]=2.5+ddS(t*15)*.4;P[8]=2.5-ddS(t*13)*.4;P[6]=P[9]=.5}else if(a.job==='ddaga'){P[15]=.55;P[0]=.5;P[3]=-.3;P[5]=P[8]=.8;P[7]=P[10]=1.3}else if(a.job==='ddbam'){P[5]=P[8]=1.5;P[6]=P[9]=.75;P[2]=ddS(R0.wp)*.13;P[0]=.1}else if(a.job==='ddemp')P[0]=.26;else if(a.job==='ddpgu')DDPO.ddpgu(P,a,t);else if(a.job==='ddupa')DDPO.ddupa(P,a,t,x,q);else if(a.job==='ddbeb')DDPO.ddbeb(P,a,t);if(a.carry){P[5]=P[8]=1.15;P[7]=P[10]=.55;P[6]=P[9]=-.02}return P}
  const f=DDPO[PMAP[a.job]==='ddpar'?'ddpar':a.job];if(f){const c=a.carry&&!a.carry.startsWith('tor');f(P,a,t,x,q);if(c){P[5]=P[8]=1.15;P[7]=P[10]=.55;P[6]=P[9]=-.02}}return P};
 const F_c={ddrie:2,ddsir:2,ddche:2,ddapl:2,ddasu:5,dddis:4,ddenj:4,ddllo:3,ddsal:2,ddbrz:2,ddupa:2,ddval:2,ddcan2:2,ddcor:0,ddman2:5,ddtro:3,ddcan:3,ddemj:4,ddtij:4,ddpul:4,ddgri:7,ddcin:2,ddbri:2,ddjmp:2,ddsue:1,ddpie:1,ddcae:1,ddagb:2,ddbam:2,ddpro:2,ddpat:3,ddbos:1};
 const faceOf1=faceOf;faceOf=function(a,t){const q=ddDd(a);if(q){const k=F_c[a.job];if(k===1)return 1;if(k!=null&&!a.emo){if(a.bub&&((t*7+a.id)|0)%2)return 7;return((t+a.id*.37)%3.7)<.11?1:k}}return faceOf1(a,t)};
 const toolOf1=toolOf;toolOf=function(a){const q=Z.dR&&Z.dR.size?Z.dR.get(a.id):null;if(q){if(q.tl!==undefined)return a.carry?null:q.tl;if(a.job==='ddser')return'cuchara';if(a.job==='ddmar')return Z.e<2?'martillo0':'martillo1';if(a.job==='ddpnt')return'pincel';return a.job==='musica'||a.carry||a.age<Z.lifespan-12||q.m||a.job!=='ddpar'&&a.job!=='ddesc'&&a.job!=='ddfil'?null:'baston'}return toolOf1(a)}}

// ---------- la mano llega al punto justo ----------
const DK=mNew(),dkO=[0,0,0];
// punto (x,y,z del mundo) → ángulos de hombro y codo del brazo s (0 izquierdo, 1 derecho), con peso w
function ddIK(a,R0,p,X,L,G,s,tx,ty,tz,w){const kid=G.kid,ky=G.ky,kl=G.kl,sc=G.sc,wd=L.an,sg=s?-1:1,m=G.m,i=s?8:5,L1=1.02*kl,L2=1.2*kl,vx=(tx-m[9])/sc,vy=(ty-m[10])/sc,vz=(tz-m[11])/sc;const lx=vx*m[0]+vy*m[1]+vz*m[2]-sg*SHX*wd*(1+L.mo[3]*.9),lz=vx*m[6]+vy*m[7]+vz*m[8];let ly=vx*m[3]+vy*m[4]+vz*m[5]-(SHY+(X[8]||0))*ky;if(ly>-.3)ly-=.1*ky;void kid;
 let d=Math.hypot(lx,ly,lz);const D=clamp(d,Math.abs(L1-L2)+.12,L1+L2-.03),f=D/(d||1),x=lx*f,y=ly*f,z=lz*f,co=clamp((D*D-L1*L1-L2*L2)/(2*L1*L2),-1,1),re=Math.acos(co),y0=L1+L2*co,z0=L2*Math.sin(re),sf=clamp(x/y0,-.98,.98),ph=Math.asin(sf),y1=-y0*Math.cos(ph);let al=Math.atan2(z0,y1)-Math.atan2(z,y);if(al<-2.2)al+=6.2832;if(al>4)al-=6.2832;
 p[i]=lerp(p[i],al,w);p[i+1]=lerp(p[i+1],sg*ph,w);p[i+2]=lerp(p[i+2],re,w);X[16+s]*=1-w;X[11+s]=lerp(X[11+s],.35,w)}
const ddHo=(b,s,o)=>{const R=b._r,k=(b.age<14?.82:1)*(R&&R.dsc||.76),h=R?R.hd:0,y=R&&R.dhy!=null?R.dhy:standH(b.x,b.y)+(2.9+SHY)*k;o[0]=X3(b.x)+ddC(h)*s*SHX*k;o[1]=y;o[2]=Z3(b.y)-ddS(h)*s*SHX*k;return o};
const dkA=[0,0,0],dkB=[0,0,0];
function ddMano(a,R0,p,X,q,w,G,L,t){const o=q.o,ax=X3(a.x),az=Z3(a.y),hd=R0.hd,fx=ddS(hd),fz=ddC(hd),sx=ddC(hd),sz=-ddS(hd),sy=R0.dhy,x=q.s.t-(q.tj||0),b=o&&o._r?o:null,I=(s,x,y,z,k=w)=>ddIK(a,R0,p,X,L,G,s,x,y,z,k),lado=(X_,Z_)=>(X_-ax)*sx+(Z_-az)*sz>0?0:1;
 const m=q.m;if((m==='mano'||m==='brz'||m==='man'||m==='cin'||m==='con'||m==='val'||m==='soga')&&!b&&!(m==='soga'&&(o||q.p)))return;
 if(m==='mano')for(const c of[o,q.o2]){if(!c||!c._r||c.in||Math.hypot(c.x-a.x,c.y-a.y)>4.2)continue;const s=lado(X3(c.x),Z3(c.y));ddHo(a,s?-1:1,dkA);const cl=(X3(a.x)-X3(c.x))*ddC(c._r.hd)-(Z3(a.y)-Z3(c.y))*ddS(c._r.hd)>0?1:-1;ddHo(c,cl,dkB);const la=2.2*G.sc*G.kl,lb=2.2*(c._r.dsc||.7)*(c._r.dkl||1),k=la/(la+lb),lo=Math.min(dkA[1],dkB[1]),hi=Math.max(dkA[1],dkB[1]),y=Math.max(lo-Math.min(la,lb)*.86,hi-Math.max(la,lb)*.93);I(s,lerp(dkA[0],dkB[0],k),y+ddS(R0.wp)*.05*(a.st==='walk'?1:0),lerp(dkA[2],dkB[2],k))}
 else if(m==='brz'){const dx=X3(o.x)-ax,dz=Z3(o.y)-az,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,k=(o._r.dsc||.76)/.76,hy=(o._r.dhy||sy),ch=o.age<14&&a.age>=14;for(let s=0;s<2;s++){const la=(s?-1:1)*.34*k,y=ch?hy-.3:(a.id<o.id)===(s===0)?hy-.12:hy-.85*k;I(s,ax+dx+ux*.42*k+sx*la,y+ddS(t*5+s)*.04,az+dz+uz*.42*k+sz*la)}}
 else if(m==='man'){const y=(sy+(o._r.dhy||sy))/2-.78+ddS(U.uT.value*9)*.12*(1-sst(1,1.6,x));I(1,(ax+X3(o.x))/2,y,(az+Z3(o.y))/2)}
 else if(m==='cin'){const k=x<.28?sst(0,.28,x):1,sep=x<.28?.7:x<.42?0:sst(.42,.9,x)*.6,y=Math.min(sy,o._r.dhy||sy)+1.05,dx=X3(o.x)-ax,dz=Z3(o.y)-az,d=Math.hypot(dx,dz)||1;I(1,ax+dx/2-dx/d*sep,y,az+dz/2-dz/d*sep,w*k*(1-sst(.95,1.4,x)))}
 else if(m==='con'){const l=(ax-X3(o.x))*ddC(o._r.hd)-(az-Z3(o.y))*ddS(o._r.hd)>0?1:-1;ddHo(o,l*.8,dkB);I(lado(X3(o.x),Z3(o.y)),dkB[0],dkB[1]+.14+Math.max(0,ddS(t*5))*.12,dkB[2])}
 else if(m==='bri'){const P=q.p,X_=X3(P[0]),Z_=Z3(P[1]),d=Math.hypot(X_-ax,Z_-az)||1,k=x<.35?sst(0,.35,x):1,b=sst(1.3,1.7,x);I(1,X_-(X_-ax)/d*lerp(.42,d*.8,b),standH(a.x,a.y)+P[2]-b*.15,Z_-(Z_-az)/d*lerp(.42,d*.8,b),w*k)}
 else if(m==='sen'){const P=q.p,X_=X3(P[0])-ax,Z_=Z3(P[1])-az,d=Math.hypot(X_,Z_)||1,la=1.62*G.sc/.76;I(1,ax+X_/d*la,sy+clamp((standH(P[0],P[1])+P[2]-sy)/d,-.5,.8)*la,az+Z_/d*la)}
 else if(m==='gol'){const c=Math.max(0,ddS(t*8.6));I(1,ax+fx*(.85+c*.28)-sx*.15,sy-.05,az+fz*(.85+c*.28)-sz*.15)}
 else if(m==='car'){for(let s=0;s<2;s++)I(s,ax+fx*1.12+sx*(s?-.5:.5),standH(a.x,a.y)+2.25,az+fz*1.12+sz*(s?-.5:.5))}
 else if(m==='coco'){for(let s=0;s<2;s++)I(s,ax+fx*.55+sx*(s?-.3:.3),sy-.12,az+fz*.55+sz*(s?-.3:.3))}
 else if(m==='upa'||m==='bebe'){const u=m==='upa';for(let s=0;s<2;s++)I(s,ax+fx*(u?.78:.58)+sx*(s?-.16:.22),sy-(u?1.0:.85)+(s?.1:0),az+fz*(u?.78:.58)+sz*(s?-.16:.22))}
 else if(m==='soga'){const T_=o||q.p,X_=X3(T_.x!=null?T_.x:T_[0])-ax,Z_=Z3(T_.y!=null?T_.y:T_[1])-az,d=Math.hypot(X_,Z_)||1,j=a.job==='ddtij'?ddS(U.uT.value*3.1)*.12:0,h=(T_.x!=null?2.1:T_[2])+standH(a.x,a.y);for(let s=0;s<2;s++){const r=(s?.78:1.18)+j,k=r/d;I(s,ax+X_*k,lerp(sy-.85,h,k),az+Z_*k)}R0.sog=[X_/d,Z_/d,d,h]}
 else if(m==='pul'){const P=q.p;I(1,X3(P[0]),standH(a.x,a.y)+P[2],Z3(P[1]),w*sst(0,.4,x))}
 else if(m==='val'){const c=a.id<o.id?1:-1,dx=(X3(o.x)-ax)*c,dz=(Z3(o.y)-az)*c,d=Math.hypot(dx,dz)||1,px=-dz/d,pz=dx/d,cx=(ax+X3(o.x))/2,cz=(az+Z3(o.y))/2,s=lado(ax+px,az+pz);I(s,cx+px*1.15,Math.min(sy,o._r.dhy||sy)-.18,cz+pz*1.15);const e=s?0:1;I(e,X3(o.x)-px*.42+(X3(o.x)-ax)*.12,(o._r.dhy||sy)-(a.id<o.id?.75:.12),Z3(o.y)-pz*.42+(Z3(o.y)-az)*.12)}}
// un paso: el pie de apoyo va parejo hacia atrás (queda clavado en el suelo) y el otro vuelve con un arco
function ddPaso(f){f=((f-Math.PI/2)%6.2832+6.2832)%6.2832;return f<Math.PI?1-2*f/Math.PI:-Math.cos(f-Math.PI)}
// el paso acompaña a la velocidad y al largo de pierna de cada uno: así los pies no patinan
{const gtPose0=gtPose;gtPose=function(a,R0,p,t,walk,wet,dead,kid,old,rd,L){const ag=a.age,sc=(ag<4?.42+ag*.035:ag<14?.55+(ag-4)*.026:ag<18?.82+(ag-14)*.045:1)*(1+(a.ht?.07:0)-(a.sex==='f'?.035:0))*PS,kl=kid?lerp(.74,.95,clamp((ag-3)/11,0,1)):1+L.alt;
  if(walk&&!dead&&R0.wq!=null){const md=clamp((R0.wp-R0.wq)/1.02,0,5),lg=2.7*kl*sc,v=md/Math.max(rd,.004);if(md>0){R0.vs=R0.vs==null?v:R0.vs+(v-R0.vs)*Math.min(1,rd*7);const r=R0.wr||0,s=clamp(R0.vs*Math.PI/(2*lg*lerp(12.5,15,r)),.3,lerp(.72,.86,r));R0.zA=Math.asin(s);R0.wp=R0.wq+Math.min(md*Math.PI/(2*s*lg)*.97,rd*21)}}R0.wq=R0.wp;
  const q=Z.dR&&Z.dR.size?Z.dR.get(a.id):null,j=a.job,bb=a.bub;if(q&&!dead){if(DDSO.has(j))a.bub=null;else if(DDQU.has(j)&&!q.m)a.job='listen'}const X=gtPose0(a,R0,p,t,walk,wet,dead,kid,old,rd,L);a.job=j;a.bub=bb;
  R0.dsc=sc;R0.dkl=kl;const w0=R0.dkw||0;if(!q&&!w0){R0.dhy=null;return X}
  if(q&&(j==='ddenj'||j==='ddsen'||j==='ddmir'&&a.id%3===1)&&a.st==='work'&&!a.carry){X[16]=lerp(X[16],1.15,Math.min(1,rd*8));if(j!=='ddsen')X[17]=lerp(X[17],1.15,Math.min(1,rd*8))}
  if(q&&q.tl==='parag'){p[8]=.72;p[10]=.78;p[9]=-.06}
  const m=q&&q.m&&!wet&&!a.held&&!dead?q.m:null,w=R0.dkw=clamp(w0+(m&&(q.ok||m==='mano'||m==='car'||m==='coco'||m==='upa'||m==='bebe'||m==='soga')?rd*5.5:-rd*7),0,1);R0.sog=null;
  // cuerpo hasta el hombro, igual que al dibujarlo
  const G=R0.dG||(R0.dG={m:mNew()}),M=G.m,ky=kid?.9:1+L.alt*.5,drop=p[15];G.kid=kid;G.ky=ky;G.kl=kl;G.sc=sc;M.fill(0);M[0]=M[4]=M[8]=1;let hip;if(p[16])hip=2.9-drop+(kl-1)*2.7;else{const h1=1.44*ddC(p[11])+1.26*ddC(p[11]-p[12]),h2=1.44*ddC(p[13])+1.26*ddC(p[13]-p[14]);hip=lerp(.2+(2.7-drop)*kl,.2+Math.max(h1,h2)*kl,1-clamp(drop*2.5,0,1))}M[9]=X3(a.x);M[10]=R0.sy+(hip+p[17])*sc;M[11]=Z3(a.y);mY(M,R0.hd);if(p[2])mZ(M,p[2]);if(X[2])mT(M,X[2]*.6*sc,0,0);mX(M,p[0]*.55);mY(M,p[1]);mX(M,p[0]*.45);if(X[1])mZ(M,-X[1]*.6);R0.dhy=M[10]+M[4]*(SHY+X[8])*ky*sc;
  if(m&&w>0)ddMano(a,R0,p,X,q,w,G,L,t);return X}}
// alturas: escalera, hombros de alguien, brazos de la madre
{const drawPerson1=drawPerson;drawPerson=function(a,rd,dead){const q=!dead&&Z.dR&&Z.dR.size?Z.dR.get(a.id):null,R=a._r;if(!q){if(R&&R.dh)R.dh=0;return drawPerson1(a,rd,dead)}
  const h=q.h||0,f=q.f;if(h&&f&&f._r&&f.name){const y=a.yo,d=a.hd0;a.yo=(f._r.sy||standH(f.x,f.y))+h*(f._r.dsc||.76)/.76-(a.job==='ddupa'?.35:0)*1;a.hd0=f._r.hd+(a.job==='ddbeb'?1.45:h>3?0:Math.PI);drawPerson1(a,rd,dead);a.yo=y;a.hd0=d;return}
  if(h||R&&R.dh>.02){const c=R.dh||0,k=c+clamp(h-c,-rd*8,rd*3.6),v=a.fh;R.dh=k;a.fh=k;R.h=k;drawPerson1(a,rd,dead);a.fh=v;return}
  drawPerson1(a,rd,dead)}}

// ---------- objetos ----------
// palo entre dos puntos, en cualquier dirección
function ddPalo(K,a,b,r,q,c,n=6){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,w=d.map(v=>v/l),h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],u=[w[1]*h[2]-w[2]*h[1],w[2]*h[0]-w[0]*h[2],w[0]*h[1]-w[1]*h[0]],m=Math.hypot(...u)||1;for(let i=0;i<3;i++)u[i]/=m;const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],P=(p,g,R)=>[0,1,2].map(i=>p[i]+(u[i]*Math.cos(g)+v[i]*Math.sin(g))*R);for(let i=0;i<n;i++){const g=i/n*6.2832,k=(i+1)/n*6.2832;K.quad(P(a,g,r),P(a,k,r),P(b,k,q),P(b,g,q),c);K.tri(b,P(b,g,q),P(b,k,q),c);K.tri(a,P(a,k,r),P(a,g,r),c)}}
{const g=(k,f,n=4,m=matN,o)=>{const K=new Kit();f(K);PI_[k]=inst(igSuave(K.geo()),m,n,{cast:false,...o})},B=(K,x,y,z,a,b,c,co,o={},d=1)=>igBola(K,x,y,z,a,b,c,co,o,d),bar=(K,a,b,r,q,c)=>ddPalo(K,a,b,r,q,c);
 g('ddman',K=>{const c=['#c8503e','#f1e6cd'];for(let i=0;i<6;i++)for(let j=0;j<5;j++)K.quad([-2.1+i*.7,.07,-1.4+j*.62+.62],[-1.4+i*.7,.07,-1.4+j*.62+.62],[-1.4+i*.7,.07,-1.4+j*.62],[-2.1+i*.7,.07,-1.4+j*.62],c[(i+j)%2]);K.cyl(-.9,.08,.1,.42,.16,10,'#b0623a',{r2:.6});B(K,-.9,.26,.1,.46,.14,.46,'#e0b04a');K.cyl(.8,.08,-.5,.24,.7,9,'#7a8a5a',{r2:.16});B(K,.5,.2,.6,.5,.22,.28,'#c98a4a');B(K,.62,.34,.6,.36,.12,.2,'#e0ab68');K.cyl(1.4,.08,.5,.2,.3,8,'#b0623a',{r2:.26});K.cyl(-1.6,.08,.8,.2,.3,8,'#b0623a',{r2:.26})},7);
 g('ddban',K=>{for(const x of[-2,2]){K.box(x,0,0,.26,1.02,1.1,'#5a3b22');K.box(x,1,-.5,.22,1.3,.2,'#5a3b22',{tw:.8})}for(let i=0;i<3;i++)K.box(0,1.02,-.32+i*.38,5,.14,.32,i%2?'#94693f':'#a5794f');for(let i=0;i<2;i++)K.box(0,1.45+i*.45,-.6,5,.3,.12,i?'#94693f':'#a5794f')},4,matN,{cast:true});
 g('ddtro',K=>{K.cyl(-2.4,.62,0,.62,.01,10,'#c9a26a',{nc:1});for(let i=0;i<10;i++){const a=i*.628,b=a+.628,q=.62;K.quad([-2.4,.55+ddS(a)*q,ddC(a)*q],[2.4,.55+ddS(a)*q*.92,ddC(a)*q*.92],[2.4,.55+ddS(b)*q*.92,ddC(b)*q*.92],[-2.4,.55+ddS(b)*q,ddC(b)*q],i%2?'#6b4a2c':'#7a5534');for(const s of[-1,1])K.tri([s*2.4,.55,0],[s*2.4,.55+ddS(s>0?b:a)*q,ddC(s>0?b:a)*q],[s*2.4,.55+ddS(s>0?a:b)*q,ddC(s>0?a:b)*q],'#cfa86e')}},4,matN,{cast:true});
 g('ddtoc',K=>{K.cyl(0,0,0,1,1.05,12,'#6b4a2c',{r2:.86,alt:'#7a5534',top:'#cfa86e'});K.cyl(0,1.055,0,.5,.01,12,'#b98f58',{nc:0,top:'#b98f58'})},5,matN,{cast:true});
 g('ddmes',K=>{K.cyl(0,2.05,0,1.05,.16,14,'#94693f',{top:'#a5794f'});K.cyl(0,0,0,.16,2.05,7,'#6b4a2c');K.cyl(0,0,0,.6,.14,9,'#6b4a2c',{r2:.2})},4,matN,{cast:true});
 g('ddfue',K=>{for(let i=0;i<5;i++){const a=i*1.257;bar(K,[Math.cos(a)*.9,.1,Math.sin(a)*.9],[0,.35,0],.13,.1,'#4a3220')}for(let i=0;i<4;i++){const a=i*1.571+.4;K.cyl(Math.cos(a)*.22,.25,Math.sin(a)*.22,.24,.95,6,'#ff9a3a',{r2:.01,em:2.2})}K.cyl(0,.25,0,.18,1.25,6,'#ffd76a',{r2:.01,em:3})},3);
 g('ddfog',K=>{for(let i=0;i<9;i++){const a=i*.698;B(K,Math.cos(a)*1.35,.16,Math.sin(a)*1.35,.3,.24,.3,i%2?'#8d877c':'#7a746a',{},0)}for(let i=0;i<6;i++){const a=i*1.047;bar(K,[Math.cos(a)*1.05,.12,Math.sin(a)*1.05],[Math.cos(a)*.1,.75,Math.sin(a)*.1],.14,.1,'#4a3220')}for(let i=0;i<5;i++){const a=i*1.257;K.cyl(Math.cos(a)*.32,.3,Math.sin(a)*.32,.32,1.3+(i%2)*.4,6,'#ff8a2a',{r2:.01,em:2.2})}K.cyl(0,.3,0,.26,2.1,6,'#ffd76a',{r2:.01,em:3})},2);
 g('ddlam',K=>{K.cyl(0,0,0,.7,.12,14,'#3a3f46');K.cyl(0,.12,0,.42,1.1,12,'#ffe2a0',{em:2.4,r2:.36});K.cyl(0,1.2,0,.5,.14,12,'#3a3f46')},2);
 g('ddtor',K=>{K.cyl(0,1.9,0,1.7,.12,16,'#f4ecd8');K.cyl(0,0,0,.14,1.9,7,'#8a6240');K.cyl(0,0,0,.7,.12,10,'#8a6240',{r2:.3});K.cyl(0,2.02,0,1.12,.62,18,'#e8a8b8',{top:'#fbf3e4'});K.cyl(0,2.64,0,.7,.46,16,'#fbf3e4',{top:'#e8a8b8'});for(let i=0;i<14;i++){const a=i*.449;B(K,Math.cos(a)*1.1,2.66,Math.sin(a)*1.1,.13,.12,.13,'#fbf3e4',{},0)}},2,matN,{cast:true});g('ddvel',K=>{K.cyl(0,0,0,.055,.42,5,'#7fc0d8');K.cyl(0,.42,0,.075,.24,5,'#ffd76a',{r2:.01,em:3.4})},18);
 g('ddcar',K=>{K.box(0,1.25,.4,2.9,.16,3.9,'#94693f');for(const s of[-1,1]){K.box(s*1.45,1.35,.4,.12,.75,3.9,'#7a5534');for(let i=0;i<12;i++){const a=i*.5236,b=a+.5236;K.quad([s*1.62,.95+ddS(a)*.95,.5+ddC(a)*.95],[s*1.62,.95+ddS(b)*.95,.5+ddC(b)*.95],[s*1.62,.95+ddS(b)*.72,.5+ddC(b)*.72],[s*1.62,.95+ddS(a)*.72,.5+ddC(a)*.72],'#5a3b22');if(i%2)bar(K,[s*1.62,.95,.5],[s*1.62,.95+ddS(a)*.8,.5+ddC(a)*.8],.06,.05,'#6b4a2c')}bar(K,[s*.6,1.5,-1.4],[s*.6,2.25,-2.9],.1,.09,'#6b4a2c')}bar(K,[-.8,2.25,-2.9],[.8,2.25,-2.9],.09,.09,'#6b4a2c');K.box(-.5,1.4,.9,1.4,1.5,1.5,'#b98a54',{top:'#c99a64'});K.box(.75,1.4,-.4,1.1,1,1.1,'#7a8a5a');B(K,-.55,3.15,.8,.75,.35,.6,'#e8dcc4');B(K,.7,1.9,1.4,.6,.6,.6,'#b0623a');K.cyl(.7,2.3,1.4,.3,.4,9,'#b0623a',{r2:.4});K.box(-.6,1.4,-.7,1,.7,.9,'#a5794f')},2,matN,{cast:true});
 g('ddsil',K=>{for(const x of[-.5,.5])for(const z of[-.5,.5])K.box(x,0,z,.14,1.1,.14,'#6b4a2c');K.box(0,1.1,0,1.3,.14,1.3,'#a5794f');K.box(0,1.2,-.55,1.2,1.3,.12,'#94693f')},2);
 g('ddcaj',K=>{K.box(0,0,0,2.4,1.5,1.4,'#a5794f',{top:'#6b4a2c'});for(let i=0;i<3;i++)K.box(0,.16+i*.46,.72,2.46,.1,.05,'#7a5534');for(let i=0;i<11;i++)B(K,-.95+(i%4)*.62+(i%2)*.1,1.56,-.42+(i%3)*.42,.27,.25,.27,['#d8452e','#e8a83a','#7fae4a','#c8304a'][i%4],{},0)},4,matN,{cast:true});
 g('ddfru',K=>{B(K,0,.24,0,.3,.28,.3,'#ffffff');K.box(0,.48,0,.06,.14,.06,'#4a6a2a')},14,matN,{color:1});
 g('ddpel',K=>{B(K,0,0,0,.6,.6,.6,'#e8e2d4',{},2);for(let i=0;i<6;i++){const a=i*1.047;B(K,Math.cos(a)*.42,(i%2?.3:-.3),Math.sin(a)*.42,.2,.2,.2,'#a8402e',{},0)}},2);
 g('ddpal',K=>{bar(K,[-.9,.12,0],[.8,.12,0],.09,.06,'#7a5534');bar(K,[.3,.12,0],[.7,.4,.1],.05,.03,'#7a5534')},2);
 g('ddcha',K=>{for(let i=0;i<14;i++){const a=i*.449,b=a+.449,r=j=>2.6+ddS(j*2.3)*.5;K.tri([0,.1,0],[Math.cos(b)*r(b)*1.25,.08,Math.sin(b)*r(b)*.85],[Math.cos(a)*r(a)*1.25,.08,Math.sin(a)*r(a)*.85],'#5a7f96',0,.8)}},2);
 g('ddesc',K=>{for(const s of[-1,1])bar(K,[s*.55,0,.6],[s*.42,13,-1.7],.11,.09,'#8a6240');for(let i=0;i<11;i++){const y=1.1+i*1.08,k=y/13;bar(K,[-.55+.13*k,y,.6-2.3*k],[.55-.13*k,y,.6-2.3*k],.07,.07,'#a5794f')}},2,matN,{cast:true});
 g('ddbal',K=>{K.cyl(0,0,0,.42,.8,10,'#8a6a40',{r2:.55,nc:1});K.cyl(0,.6,0,.5,.04,10,'#5f93b4',{gl:.8});K.cyl(0,.3,0,.51,.1,10,'#3a3f46',{r2:.53,nc:1})},2);
 g('ddarc',K=>{for(const s of[-1,1])K.cyl(s*2.5,0,0,.16,4.8,6,'#8a6240');for(let i=0;i<13;i++){const a=i/12*3.1416,x=Math.cos(a)*2.5,y=4.8+ddS(a)*1.7;B(K,x,y,0,.42,.38,.36,'#5a8a3f',{},0);B(K,x*.99,y+.14,.26,.2,.2,.16,['#ffffff','#f7a8bd','#ffe08a'][i%3],{},0)}for(const s of[-1,1])for(let i=0;i<5;i++){B(K,s*2.5,.6+i*.9,.08,.3,.3,.28,'#5a8a3f',{},0);if(i%2)B(K,s*2.44,.7+i*.9,.3,.17,.17,.14,'#f7a8bd',{},0)}},1,matN,{cast:true});
 g('ddpos',K=>{K.cyl(0,0,0,.2,6.2,7,'#8a6240',{r2:.16});for(let i=0;i<9;i++)K.box(.02,1.6+i*.42,.17,.3,.05,.05,i%3?'#5a3b22':'#c8452e')},1,matN,{cast:true});
 g('ddrat',K=>{B(K,0,.2,0,.2,.18,.36,'#8a8078');B(K,0,.24,.36,.13,.12,.18,'#9a9088');for(const s of[-1,1])B(K,s*.1,.37,.3,.07,.08,.03,'#d8a8a0',{},0);bar(K,[0,.16,-.34],[.1,.1,-.9],.03,.015,'#c89a94')},1);
 g('ddbar',K=>{K.quad([0,1.3,0],[-.9,0,0],[0,-1.5,0],[.9,0,0],'#d8452e');K.quad([0,1.3,.02],[-.45,.65,.02],[0,0,.02],[.45,.65,.02],'#ffd76a');for(let i=0;i<5;i++)K.tri([(i%2)*.24-.1,-1.6-i*.42,0],[(i%2)*.24+.26,-1.7-i*.42,.05],[(i%2)*.24+.08,-1.98-i*.42,0],i%2?'#3f8ab0':'#ffd76a')},1);
 g('ddpaq',K=>{K.box(0,0,0,1.5,1.05,1.2,'#c39a62',{top:'#cfa870'});K.box(0,1.05,0,1.52,.02,.24,'#e8dcc0');K.box(.35,.5,.61,.5,.34,.02,'#f4f0e4')},2,matN,{cast:true});
 g('ddnie',K=>{B(K,0,0,0,.32,.32,.32,'#ffffff',{},1)},4);g('ddmur',K=>{for(let i=0;i<9;i++)B(K,-2.6+i*.65,.32,0,.52,.46,.42,'#f4f8fc',{},1);for(let i=0;i<6;i++)B(K,-1.7+i*.68,.86,0,.46,.4,.38,'#ffffff',{},1)},3);
 g('ddsom',K=>{K.cyl(0,0,0,1.05,.08,16,'#4a3324');K.cyl(0,.06,0,.58,.62,14,'#5a3f2c',{r2:.52});K.cyl(0,.1,0,.6,.14,14,'#c8452e',{nc:1})},1);
 g('ddhue',K=>{const c='#5a4632';K.cyl(0,.05,0,.95,.03,12,c);for(let i=0;i<3;i++)K.cyl(-.75+i*.75,.05,1.25-(i===1?-.15:0),.34,.03,8,c)},6);
 g('ddabe',K=>{for(let i=0;i<13;i++){const a=i*2.4,r=.35+(i%5)*.16;B(K,Math.cos(a)*r,ddS(i*1.9)*.55,Math.sin(a)*r,.09,.075,.12,i%2?'#f2c83a':'#2a2118',{},0)}},2);
 g('ddpie',K=>{B(K,0,0,0,2,1.85,1.75,'#8d877c',{},2);B(K,.7,.7,.7,.9,.8,.8,'#989287',{},1);B(K,-.8,-.5,.8,.8,.7,.6,'#7d776c',{},1);B(K,.2,-.6,-1,.9,.8,.6,'#857f74',{},1)},1,matN,{cast:true});
 g('ddsog',K=>{K.box(0,-.05,.5,.1,.1,1,'#c9a872')},8);
 const ti=(k,f)=>{const K=new Kit();f(K);pI['T'+k]=inst(igSuave(K.geo()),matN,14,{cast:false})};ti('jarra',K=>{K.cyl(0,.1,0,.26,.56,10,'#b9803e',{r2:.29});K.cyl(0,.66,0,.27,.12,10,'#fbf3e0');bar(K,[.27,.2,0],[.27,.56,0],.05,.05,'#8a5a2a')});ti('parag',K=>{ddPalo(K,[0,-.35,0],[0,4.3,0],.05,.05,'#5a3b22');for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283,c=i%2?'#c8452e':'#f1e6cd',r=[0,1.25,2.05],y=[4.4,4.1,3.5];for(let j=0;j<2;j++)K.quad([ddC(a)*r[j+1],y[j+1],ddS(a)*r[j+1]],[ddC(b)*r[j+1],y[j+1],ddS(b)*r[j+1]],[ddC(b)*r[j],y[j],ddS(b)*r[j]],[ddC(a)*r[j],y[j],ddS(a)*r[j]],c)}});ti('papel',K=>{K.box(0,.1,.1,.95,1.15,.03,'#f7efda');for(let i=0;i<5;i++)K.box(0,.3+i*.17,.125,.7-(i===0?.3:0),.03,.01,'#6a5a48')});
 // dibujos de tiza y ocre en la pared, que aparecen de a poco
 g('ddpin',K=>{const c=['#c8452e','#f2e6c8','#3f6a8a','#e0a83a'],L=(x0,y0,x1,y1,k,r=.09)=>bar(K,[x0,y0,0],[x1,y1,0],r,r,c[k]);L(-1.3,1.6,.3,1.6,0,.16);L(-1.3,1.6,-1.3,.8,0);L(-.9,1.6,-.95,.8,0);L(0,1.6,0,.8,0);L(.3,1.6,.35,.8,0);L(.3,1.7,.75,2.1,0,.13);L(.7,2.1,.6,2.5,0,.06);L(.8,2.1,1,2.45,0,.06);L(-1.3,1.7,-1.65,1.2,0,.06);for(let i=0;i<8;i++){const a=i*.785;L(1.7+Math.cos(a)*.42,2.7+ddS(a)*.42,1.7+Math.cos(a)*.75,2.7+ddS(a)*.75,3,.05)}B(K,1.7,2.7,0,.36,.36,.05,c[3]);for(let i=0;i<2;i++){const x=1.5+i*.75;B(K,x,1.95,0,.17,.17,.05,c[2]);L(x,1.8,x,1.2,2,.07);L(x,1.2,x-.18,.8,2,.05);L(x,1.2,x+.18,.8,2,.05);L(x-.26,1.7,x+.26,1.6,2,.05)}},2)}
const DDFC=['#d8452e','#e8a83a','#7fae4a','#c8304a','#d8a060','#b0623a'].map(c=>new THREE.Color(c));
function ddProps(rd){const t=U.uT.value;if(Z.dS)for(const s of Z.dS)for(const o of s.o){if(!PI_[o.k])continue;const y=Math.max(0,standH(o.x,o.y))+(o.h||0),x=X3(o.x),z=Z3(o.y);let sc=o.s||1,rx=o.rx||0,rz=o.rz||0,ry=o.r||0;
  if(o.k==='ddfru'){const i=add3('ddfru',x,y,z,o.gz||0,1,0,o.v?o.gz:0);if(i>=0)PI_.ddfru.setColorAt(i,DDFC[(o.c||0)%6]);continue}if(o.k==='ddfue'||o.k==='ddfog'){sc=1+ddS(t*11)*.05;ry=ddS(t*7)*.12;if(rnd()<.12&&speed)smoke(x,y+2,z,{s:.5,gs:1,l:1.6,a:.18,c:'#9a948a',vy:3});if(U.uNight.value>.2)lsrc(x,y+2.4,z,95*U.uNight.value*(.9+ddS(t*13)*.1),'#ffb060',34)}else if(o.k==='ddlam'&&U.uNight.value>.2)lsrc(x,y+2,z,80*U.uNight.value,'#ffe2a0',30);
  if(o.k==='ddbar'){ry=.4+ddS(t*1.7)*.4;rz=ddS(t*2.3)*.25}if(o.k==='ddabe'){ry=t*6;sc=.9+ddS(t*17)*.12}if(o.k==='ddsom'||o.k==='ddpel'||o.k==='ddpal'){rx=o.v?(o.gz||0):o.h>.6?t*3:0}if(o.k==='ddpin'){if(o.n<=0)continue;add3('ddpin',x,y+1.2,z,0,.82,0,0,.82*o.n);continue}if(o.k==='ddpie'){add3('ddpie',x,y+1.75,z,0,1,0,rz);continue}
  add3(o.k,x,y,z,ry,sc,rx,rz);if(o.k==='ddtor')for(let i=0;i<(o.n||0);i++){const a=i/(o.n||1)*6.283+.4,r=o.n<2?0:.45;add3('ddvel',x+Math.cos(a)*r,y+3.1,z+Math.sin(a)*r,0,1)}
  // la soga del perro ladrón y la sombra del dron quedan afuera: no se notan
 }}
// sogas: de las manos a lo que tiran
function ddSoga(x0,y0,z0,x1,y1,z1){const i=pc.ddsog,dx=x1-x0,dy=y1-y0,dz=z1-z0,h=Math.hypot(dx,dz),l=Math.hypot(h,dy);if(i>=8||l<.4)return;pc.ddsog=i+1;_e.set(-Math.atan2(dy,h),Math.atan2(dx,dz),0,'YXZ');_q.setFromEuler(_e);_m.compose(_p.set(x0,y0,z0),_q,_s.set(1,1,l));PI_.ddsog.setMatrixAt(i,_m)}
function ddSogas(){for(const s of Z.dS){let n=null,f=null;for(const a of s.r){const q=ddQ(a),R=a._r;if(!q||q.m!=='soga'||!R||!R.sog||a.in)continue;const[ux,uz,d,h]=R.sog,x=X3(a.x)+ux*.78,z=Z3(a.y)+uz*.78,y=R.dhy-.86,k={x,y,z,d,X:X3(a.x)+ux*d,Z:Z3(a.y)+uz*d,h};if(q.o)ddSoga(x,y,z,k.X,h,k.Z);else{if(!n||d<n.d)n=k;if(!f||d>f.d)f=k}}
  // varios tirando de la misma: una sola soga que pasa por todas las manos
  if(n){ddSoga(n.x,n.y,n.z,n.X,n.h,n.Z);if(f!==n)ddSoga(f.x,f.y,f.z,n.x,n.y,n.z)}}}
{const huellaProps3=huellaProps;huellaProps=function(z,w,c,dd,liv){huellaProps3(z,w,c,dd,liv);if(!liv||z!==Z||!z.live||cam.dist>380||!Z.dS||!Z.dS.length)return;try{ddProps();ddSogas()}catch(er){if(!ddProps.er){ddProps.er=1;console.error(er)}}};
 // apagón: se van las luces de la calle y de las ventanas
 const lighting0=lighting;lighting=function(rd){lighting0(rd);const v=Z&&Z.apag&&Z.dS&&Z.dS.some(s=>s.k==='apagon')?Z.apag:0;U.uLuz.value+=((1-v)-U.uLuz.value)*Math.min(1,rd*(v>.6?14:9))};
 const syncProps2=syncProps;syncProps=function(w){syncProps2(w);if(U.uLuz.value<.5)LAMPS.length=0}}

// ---------- la tarjeta: qué le pasa y qué podés hacer ----------
function ddUI(){document.head.insertAdjacentHTML('beforeend','<style>#card .ddp{grid-column:1/-1;margin-top:5px;padding:8px 9px 9px;border-radius:14px;background:var(--pan2)}#card .ddp p{color:var(--ink,#fff);font-size:.875rem;line-height:1.3;margin:0 2px 7px}#card .ddp p:last-child{margin-bottom:1px}#card .ddp div{display:flex;gap:6px}#card .ddp button{background:var(--pan3);border-radius:12px;flex:1 1 0;min-height:42px;padding:5px 8px;font-size:.8125rem;line-height:1.15;display:flex;gap:6px;align-items:center;justify-content:center}#card .ddp button svg{width:18px;height:18px;flex:none}</style>');
 const uiCard0=uiCard;uiCard=function(){uiCard0();const c=$('card');let e=c.querySelector('.ddp');const q=!c.hidden&&selP&&Z&&view==='scene'&&Z.dR?Z.dR.get(selP.id):null;if(!q||!q.s.q){if(e)e.remove();return}const s=q.s,O=!s.uso&&s.D.ops||[],h=`<p>${esc(mayus(s.q))}.</p>${O.length?`<div>${O.map((o,i)=>`<button data-dd="${i}">${ic(o[1])}<span>${o[0]}</span></button>`).join('')}</div>`:''}`;if(!e){e=document.createElement('div');e.className='ddp';const a=c.querySelector('.ac');c.insertBefore(e,a);e._h=''}if(e._h!==h){e._h=h;e.innerHTML=h}};
 $('card').addEventListener('click',ev=>{const b=ev.target.closest('[data-dd]');if(!b||!selP||!Z.dR)return;ev.stopPropagation();const q=Z.dR.get(selP.id);if(q&&ddUsa(q.s,+b.dataset.dd))uiCard()},true)}
if(typeof addEventListener==='function')setTimeout(()=>{try{ddUI()}catch(er){console.error(er)}},0);
