/* Kayıp Albüm – ada bitkileri ve kayaları: yol yakınında ayrıntılı palmiye, uzakta sade palmiye, orman, muz yaprağı, çalı, çiçek, ot öbeği, bazalt kayalar
   adaBitki(G,P,Z,dolu,ara) → {tik(dt,cam)}   dolu: [[x,z,r]..] bitki dikilmeyecek yerler. Bitkinin dibi araziye işlenir (Z.golge), bu yüzden arazi örgüsünden önce çağrılır */
import {T,PI,U,clamp,lerp,sst,mal} from './cekirdek.js';
import {Yigin,renk} from './sehir.js';
import {bitkiAl} from './esya.js';
import {kume} from './dunya-ada-yapi.js';
import {KX,KZ,SU,YD,LG,kiyi,falez,gur} from './dunya-ada-zemin.js';
const sin=Math.sin,cos=Math.cos,hyp=Math.hypot;
let s0=1;const rn=()=>(s0=s0*16807%2147483647)/2147483647,rr=(a,b)=>a+rn()*(b-a),sec=a=>a[Math.floor(rn()*a.length)];
/* uzak palmiye: aynı boy ve taç, elli kadar üçgen */
function uzakPalm(){const g=new Yigin(),v=new Yigin(),c=renk('#8f7d68');for(let i=0;i<2;i++){const e=t=>[.55*t*t,8.7*t],[a,b]=e(i/2),[d,f]=e((i+1)/2),r0=[.24,.18,.13][i],r1=[.24,.18,.13][i+1];for(let k=0;k<4;k++){const t0=k*PI/2,t1=t0+PI/2,p=(x,y,r,t)=>[x+cos(t)*r,y,sin(t)*r],n0=[cos(t0),.1,sin(t0)],n1=[cos(t1),.1,sin(t1)],A=p(a,b,r0,t0),B=p(a,b,r0,t1),C=p(d,f,r1,t1),D=p(d,f,r1,t0);for(const [q,n] of[[B,n1],[A,n0],[D,n0],[B,n1],[D,n0],[C,n1]])v.uc(...q,n,0,0,c)}}
  for(let k=0;k<11;k++){const us=k%2,a=k*2.4,L=3.8,m=3,up=us?.35:1.05,dr=us?1.5:.75,ca=cos(a),sa=sin(a),pr=[];for(let i=0;i<=m;i++){const t=i/m;pr.push([t*L*.92,up*L*.38*sin(t*2)-dr*t*t*L*.42,t])}for(let i=0;i<m;i++){const [r,y,t]=pr[i],[R,Y,t2]=pr[i+1],w=.62,p=(r,y,s)=>[.55+ca*r-sa*s*w,8.62+y-Math.abs(s)*.1,sa*r+ca*s*w];g.dort(p(r,y,-1),p(R,Y,-1),p(R,Y,1),p(r,y,1),[ca*.3,.9,sa*.3],[.95+.2*((k*7)%5)/5,1,.85],null,[0,t,0,t2,1,t2,1,t])}}
  return{govde:v.yapGeo(),yaprak:g.yapGeo()}}
/* yakın palmiyenin gövdesi: halkalı, eğri */
function govde(){const v=new Yigin(),e=t=>[.55*t*t,8.6*t],n=11,m=7,ha=renk('#a08c74'),hk=renk('#776553');for(let i=0;i<n;i++){const [a,b]=e(i/n),[c,d]=e((i+1)/n),w=i/n,r0=lerp(.25,.15,w)*1.1+(i?0:.12),r1=lerp(.25,.15,(i+1)/n)*.95;for(let k=0;k<m;k++){const t0=k/m*2*PI,t1=(k+1)/m*2*PI,p=(x,y,r,t)=>[x+cos(t)*r,y,sin(t)*r],n0=[cos(t0),.15,sin(t0)],n1=[cos(t1),.15,sin(t1)],A=p(a,b,r0,t0),B=p(a,b,r0,t1),C=p(c,d,r1,t1),D=p(c,d,r1,t0);for(const [q,o,h] of[[B,n1,hk],[A,n0,hk],[D,n0,ha],[B,n1,hk],[D,n0,ha],[C,n1,ha]])v.uc(...q,o,0,0,h)}}return v.yapGeo()}
/* muz yaprağı / fil kulağı öbeği */
function genisYaprak(){const g=new Yigin();for(let k=0;k<8;k++){const a=k*2.4,L=1.5+.45*(k%3),up=1.35-.1*k,ca=cos(a),sa=sin(a),m=4,pr=[];for(let i=0;i<=m;i++){const t=i/m;pr.push([.08+t*L*.8,.25+up*sin(t*1.9)*L*.62-t*t*.55*L,.34*sin(PI*clamp(t*.9+.1,0,1))*(1.05-.25*t)])}const yk=[.075+.03*(k%3),.2+.05*(k%2),.035];for(let i=0;i<m;i++){const [r,y,w]=pr[i],[R,Y,W]=pr[i+1];for(const s of[-1,1]){const n=[ca*.3-sa*s*.45,.85,sa*.3+ca*s*.45],p=[[ca*r,y,sa*r],[ca*R,Y,sa*R],[ca*R-sa*s*W,Y+.07,sa*R+ca*s*W],[ca*r-sa*s*w,y+.07,sa*r+ca*s*w]],q=[.55+.35*i/m,.65+.35*i/m];for(const [t,v] of[[0,q[0]],[1,q[1]],[2,q[1]*1.2],[0,q[0]],[2,q[1]*1.2],[3,q[0]*1.2]])g.uc(...p[t],n,0,0,yk.map(c=>c*v))}}}return g.yapGeo()}
/* begonvil / ebegümeci öbeği: yeşil taban, üstünde renkli çiçekler (çiçek rengi örnek renginden) */
function cicekOb(){const g=new Yigin();for(let i=0;i<26;i++){const a=i*2.4,r=.12*Math.sqrt(i)*1.25,X=cos(a)*r,Z=sin(a)*r,h=.62-.55*r*r+.1*((i*5)%4)/4,cik=i%4!==3,w=cik?.105:.16;for(let k=0;k<(cik?4:2);k++){const t=k*(cik?PI/2:PI)+a,u=t+(cik?1.1:1.4),n=[X*.9+cos(t)*.25,.9,Z*.9+sin(t)*.25];for(const [p,v] of[[[X,h,Z],.55],[[X+cos(u)*w,h+.05,Z+sin(u)*w],1],[[X+cos(t)*w,h+.05,Z+sin(t)*w],1]])g.uc(...p,n,cik?1:0,0,cik?[v,v,v]:[.05*v,.13*v,.03*v])}}
  for(let i=0;i<20;i++){const a=i*1.7,r=.75*Math.sqrt((i+.5)/20),X=cos(a)*r,Z=sin(a)*r,n=[X,.8,Z],e=.13;for(const [p,v] of[[[X-sin(a)*e,0,Z+cos(a)*e],.4],[[X+sin(a)*e,0,Z-cos(a)*e],.4],[[X*1.1,.64-.5*r*r,Z*1.1],1.1]])g.uc(...p,n,0,0,[.06*v,.15*v,.032*v])}return g.yapGeo()}
function otOb(){const g=new Yigin();for(let i=0;i<11;i++){const a=i*2.4,r=.05*Math.sqrt(i)*1.6,X=cos(a)*r,Z=sin(a)*r,l=.12+.05*(i%4),h=.42+.12*((i*3)%4),e=.022,n=[cos(a)*.3,.9,sin(a)*.3];for(const [p,v] of[[[X+sin(a)*e,-.05,Z-cos(a)*e],.45],[[X-sin(a)*e,-.05,Z+cos(a)*e],.45],[[X+cos(a)*l,h,Z+sin(a)*l],1.25]])g.uc(...p,n,0,0,[v,v,v])}return g.yapGeo()}
function kaya(t){const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.55*(gur(v.x*1.3+t*7+20,v.z*1.3+v.y*1.1+9)-.5)+.28*(gur(v.x*3.1+v.y*2+t,v.z*3.1+30)-.5);v.multiplyScalar(n);/* düz kırık yüzler */const d=v.dot(new T.Vector3(.5,.6,.3+t*.2).normalize());if(d>.72)v.addScaledVector(new T.Vector3(.5,.6,.3+t*.2).normalize(),.72-d);v.y*=.72;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}

let M=null;const malz=()=>{if(M)return M;const b=bitkiAl(),ruz=(k,y)=>`#ifdef USE_INSTANCING
vec3 ip=instanceMatrix[3].xyz;
#else
vec3 ip=vec3(0.);
#endif
{float wy=max(position.y-${y},0.);transformed.x+=(sin(uT*1.4+ip.x*.4+ip.z*.3)*.05+sin(uT*3.1+position.z*3.+ip.x)*.018)*wy*${k};transformed.z+=sin(uT*1.9+ip.z*.5)*.03*wy*${k};}`,li='reflectedLight.indirectSpecular*=.25;reflectedLight.directSpecular*=.5;{float g=max(dot(wV,uSunD),0.),ar=max(dot(-nW,uSunD),0.);reflectedLight.directDiffuse+=uSunC*diffuseColor.rgb*(pow(g,4.)*.8+ar*.4)*(1.-uNight*.85);}',dik='normal=normalize(vNormal);';/* iki yüz de yukarıdan aydınlanır */
  return M={kabuk:b.kabukM,palm:b.palM,cali:b.caliM,genis:mal({vertexColors:true,roughness:.42,side:T.DoubleSide},{no:dik,v:ruz('1.6','.3'),li}),
    cicek:mal({roughness:.8,side:T.DoubleSide,color:'#fff',vertexColors:true},{vh:'varying float vCi;varying vec3 vHm;',v:'vCi=uv.x;vHm=color;\n'+ruz('1.','.1'),fh:'varying float vCi;varying vec3 vHm;',alb:'if(vCi<.5)diffuseColor.rgb=vHm;',no:dik,li}),
    ot:mal({vertexColors:true,roughness:.9,side:T.DoubleSide},{no:dik,v:ruz('2.4','.05'),li}),
    kaya:mal({roughness:.93},{alb:`{vec3 aw=abs(nW);vec2 yu=aw.y>.6?wP.xz:aw.x>aw.z?wP.zy:wP.xy;vec4 a=texture2D(uNz,yu*.33),b=texture2D(uNz,yu*vec2(.11,.29));float uz=1.-smoothstep(15.,80.,wL);diffuseColor.rgb*=mix(vec3(.1,.092,.088),vec3(.25,.225,.2),b.g*.6+a.g*.4)*(.55+.8*a.r)*(1.-.55*smoothstep(.6,.95,b.b)*uz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.165,.055),smoothstep(.55,.8,nW.y*.6+b.a*.45)*.55*smoothstep(1.2,2.5,wP.y));diffuseColor.rgb*=mix(1.,.5,smoothstep(.1,-.7,wP.y));}`,ro:'roughnessFactor=mix(roughnessFactor,.25,max(uWet*.7,smoothstep(.1,-.7,wP.y)));'})}};

export async function adaBitki(G,P,Z,dolu,ara){const m=malz(),b=bitkiAl(),{kare,egim,uzak,WL,WR,golge}=Z,{N,PX,PZ,PH,PY,D,W}=P,J=i=>((i%N)+N)%N;s0=P.id==='ada'?40127:77213;
  const HU={};for(const d of dolu){const k=Math.floor(d[0]/14)+','+Math.floor(d[1]/14);(HU[k]??=[]).push(d)}
  const bos=(x,z,r=0)=>{const a=Math.floor(x/14),c=Math.floor(z/14);for(let i=a-1;i<=a+1;i++)for(let j=c-1;j<=c+1;j++)for(const d of HU[i+','+j]||[])if(hyp(d[0]-x,d[1]-z)<d[2]+r)return 0;return 1},ekle=(x,z,r)=>(HU[Math.floor(x/14)+','+Math.floor(z/14)]??=[]).push([x,z,r]);
  const q={},duv=(x,z)=>{const u=uzak(x,z);if(u>44)return u-D;P.yakin(x,z,q);return q.u-(q.yan>0?WR:WL)[q.i]};/* bariyerin ne kadar dışında */
  const PY1=[],PU=[],GN=[],CL=[],CK=[],OT=[],KY=[],OR=[];
  const palm=(x,z,o={})=>{const d=duv(x,z);if(d<(o.d??3.2)||!bos(x,z,.8))return 0;const y=kare(x,z);if(y<-.75||egim(x,z)>.75)return 0;const eg=o.eg??Math.pow(rn(),2)*.34,a=[x,y-.15,z,o.h??rn()*7,(o.s??1)*rr(.78,1.22),0,0,0];/* yatık palmiye denize doğru uzanır */const h=o.h??rn()*7;a[3]=h;a[7]=-eg;((d<20&&o.uz!==1)?PY1:PU).push(a);golge(x,z,3.4,.4);ekle(x,z,1.1);return 1};
  const cali=(x,z,s,r)=>{const y=kare(x,z);CL.push([x,y-.12*s,z,rn()*7,[s,s*rr(.75,1.05),s],r||sec(['#d8e0c4','#bdd0a4','#dccfa6','#a9c49a','#c6dcb4'])]);golge(x,z,.9*s+1,.42)};
  /* kumsal boyunca denize eğilen palmiyeler, düzlükte seyrek */
  for(let i=0;i<N;i+=1){const h=PH[i],nx=-cos(h),nz=sin(h);if(i%6===0&&rn()<.8){const o=WL[i]+rr(4.5,10),x=PX[i]-nx*o,z=PZ[i]-nz*o;if(kiyi(x,z)<46&&falez(x,z)<.4)palm(x,z,{eg:rr(.05,.42),h:Math.atan2(-nz*-1,-nx)+rr(-.7,.7),s:.95})}}
  /* palmiye kümeleri */
  for(let k=0,n=0;k<900&&n<(P.id==='ada'?104:128);k++){const a=rn()*7,r=Math.sqrt(rn())*214,x=KX+cos(a)*r,z=KZ+sin(a)*r,d=duv(x,z);if(kiyi(x,z)<9||d<4||hyp(x-YD.x,z-YD.z)<34)continue;if(gur(x*.02+40,z*.02)<.42)continue;n++;const M1=3+Math.floor(rn()*6);for(let j=0;j<M1;j++){const t=rn()*7,e=Math.sqrt(rn())*9.5,X=x+cos(t)*e,Zz=z+sin(t)*e;if(!palm(X,Zz))continue;if(rn()<.8){const g=rn()*7,o=rr(1,2.4),A=X+cos(g)*o,B=Zz+sin(g)*o;if(duv(A,B)>2&&kare(A,B)>.6)if(rn()<.45)GN.push([A,kare(A,B)-.05,B,rn()*7,rr(.8,1.5)]);else cali(A,B,rr(.9,1.9))}}}
  await ara();
  /* yanardağın eteğinde ve tepelerde orman: iri yaprak kümeleri */
  for(let k=0;k<4200&&OR.length<620;k++){const a=rn()*7,r=k%2?rr(24,92):Math.sqrt(rn())*212,x=k%2?YD.x+cos(a)*r:KX+cos(a)*r,z=k%2?YD.z+sin(a)*r:KZ+sin(a)*r,d=duv(x,z);if(d<7||kiyi(x,z)<20||!bos(x,z,2))continue;const y=kare(x,z),e=egim(x,z);if(y<2.4||y>30||e>.95)continue;if(gur(x*.024+11,z*.024+70)<(k%2?.43:.55))continue;const s=rr(2.6,4.6)*(d<14?.62:1);OR.push([x,y+s*.05,z,rn()*7,[s*1.15,s*rr(.9,1.35),s*1.15],sec(['#a9c391','#8fb37c','#b7c795','#7ea877','#c2be8c','#93b98a'])]);golge(x,z,s*1.25,.62);ekle(x,z,s*.45);if(rn()<.2)palm(x+rr(-4,4),z+rr(-4,4),{uz:1,s:1.1})}
  /* bariyer dibi: çalı, geniş yaprak, çiçek, ot */
  for(let i=0;i<N;i++)for(const s of[-1,1]){const h=PH[i],nx=-cos(h)*s,nz=sin(h)*s,DW=s>0?WR:WL,yog=gur(i*.045+s*9,3.3);if(yog>.36&&rn()<.75){const o=DW[i]+rr(2.6,6.5),x=PX[i]+nx*o,z=PZ[i]+nz*o,y=kare(x,z);if(y>1.6&&bos(x,z,.2)&&duv(x,z)>1.9){const t=rn();if(t<.5)cali(x,z,rr(.7,1.5));else if(t<.72)GN.push([x,y-.05,z,rn()*7,rr(.6,1.15)]),golge(x,z,1.6,.4);else CK.push([x,y-.03,z,rn()*7,rr(1,1.7),sec(['#ff2f7e','#ff5a36','#ffd23a','#ff8ad0','#ffffff','#e0318c'])])}}
    if(rn()<.85){const o=DW[i]+rr(1.6,9),x=PX[i]+nx*o,z=PZ[i]+nz*o,y=kare(x,z);if(y>.9&&duv(x,z)>1.2&&bos(x,z,-1))OT.push([x,y,z,rn()*7,rr(.7,1.5),y<2.6?sec(['#5b6a2a','#7d7c3a']):sec(['#2f5a17','#46701f','#6a7f2c'])])}}
  /* kumul otları */
  for(let k=0;k<1500&&OT.length<1500;k++){const a=rn()*7,r=rr(150,214),x=KX+cos(a)*r,z=KZ+sin(a)*r,c=kiyi(x,z);if(c<15||c>46||duv(x,z)<2.5||gur(x*.09,z*.09)<.5)continue;const y=kare(x,z);if(y<.6||y>4)continue;OT.push([x,y-.03,z,rn()*7,rr(.9,1.9),sec(['#7d7c3a','#8d8a48','#5b6a2a'])])}
  /* kayalar: falez dibi, burunlar, lagün kıyısı, yanardağ yamacı */
  for(let k=0;k<4000&&KY.length<250;k++){const t=k%4,a=t===2?rn()*7:t===3?rn()*7:(t?rn()*7:rr(-1.6,.6)),r=t===2?rr(20,60):t===3?rr(LG.r-4,LG.r+13):rr(180,240),o=t===2?YD:t===3?LG:{x:KX,z:KZ},x=o.x+cos(a)*r,z=o.z+sin(a)*r,c=kiyi(x,z),y=kare(x,z);if(duv(x,z)<4||!bos(x,z,.4))continue;if(t<2){if(c<-9||c>15)continue;if(falez(x,z)<.35&&gur(x*.03,z*.03+50)<.6)continue}if(t===2&&y<12)continue;if(t===3&&gur(x*.08,z*.08)<.52)continue;const s=(t===2?rr(.5,1.9):t===3?rr(.4,1.3):rr(.7,3.4)*(falez(x,z)<.35?.55:1));KY.push([x,y-s*.12,z,rn()*7,[s*rr(.8,1.35),s*rr(.75,1.2),s*rr(.8,1.3)],t===2?sec(['#ffffff','#d9b8a8']):'#ffffff',rr(-.3,.3),rr(-.3,.3)]);golge(x,z,s*1.2,.35);ekle(x,z,s)}
  await ara();
  const uz=uzakPalm(),Q=[];kume(G,govde(),m.kabuk,PY1,{par:300});kume(G,b.yaprak,m.palm,PY1,{par:300});kume(G,uz.govde,m.kabuk,PU,{par:420,kat:3,golge:0});kume(G,uz.yaprak,m.palm,PU,{par:420,kat:3});await ara();
  kume(G,b.cali.clone(),m.cali,OR,{par:300,golge:1,kat:3});Q.push(...kume(G,b.cali,m.cali,CL,{par:170,golge:0,kat:3}).map(o=>[o,190]),...kume(G,genisYaprak(),m.genis,GN,{par:200,golge:0,kat:3}).map(o=>[o,180]),...kume(G,cicekOb(),m.cicek,CK,{par:200,golge:0,kat:3}).map(o=>[o,170]),...kume(G,otOb(),m.ot,OT,{par:140,golge:0,kat:3}).map(o=>[o,130]));
  kume(G,kaya(0),m.kaya,KY.filter((_,i)=>i%2),{par:700,kat:3,golge:0});kume(G,kaya(1.7),m.kaya,KY.filter((_,i)=>!(i%2)),{par:700,kat:3,golge:0});let t=0;
  return{say:{palm:PY1.length,uzak:PU.length,orman:OR.length,cali:CL.length,genis:GN.length,cicek:CK.length,ot:OT.length,kaya:KY.length},
    /* küçük bitkiler uzakta çizilmez */tik(dt,cam){t-=dt;if(t>0)return;t=.2;const p=cam.position;for(const [o,r] of Q)o.visible=hyp(o.userData.o[0]-p.x,o.userData.o[1]-p.z)<r}}}
