/* Kayıp Albüm – ada: arazi biçimi, zemin malzemesi, yarış yolu ve adanın çevresindeki sığ deniz
   adaZemin(P) → {kare(x,z) arazi yüksekliği, WL,WR (her yol noktasında sol/sağ bariyere uzaklık), KAC (dış virajdaki kaçış payı), golge(x,z,r,k) yere bitki gölgesi, ag(G), yol(G), su(G), kiyi(x,z) içeri uzaklık (m, denizde eksi), birak()}
   Yükseklik tek formülden gelir: kıyı eğrisi + kumsal ya da falez + yolların ağırlıklı yüksekliği + yanardağ + lagün */
import {T,PI,U,clamp,lerp,sst,mal,tane,dalga} from './cekirdek.js';
import {dk,ORTA} from './sehir.js';
export const KX=-1150,KZ=20,SU=-1.28,BOY=624,YD={x:KX-60,z:KZ-6,r:84,h:56},LG={x:KX+92,z:KZ-52,r:31};
const abs=Math.abs,hyp=Math.hypot,sin=Math.sin,cos=Math.cos;
/* düzgün gürültü (tekrarsız, tohumlu) */
const hs=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v)},fb=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.28+vn(x*4.3+1,z*4.3+9)*.17;
export const gur=fb;
/* kıyı eğrisinden içeri uzaklık (m) */
export function kiyi(x,z){const X=x-KX,Z=z-KZ,an=Math.atan2(Z,X),r=Math.pow(Math.pow(abs(X/(X<0?212:224)),2.8)+Math.pow(abs(Z/(Z<0?216:222)),2.8),1/2.8),l=1+.026*sin(an*3+.8)+.02*sin(an*5+2.1)+.012*sin(an*9+.4)+.007*sin(an*17+1);return(l-r)*214}
/* falez payı: kuzeydoğu ve doğu kıyısı diktir */
export const falez=(x,z)=>sst(.18,.72,cos(Math.atan2(z-KZ,x-KX)+.5));

/* denizin dibi (d<0): kumsalda yavaş, falezde hızlı derinleşir */
const dip=(d,fz)=>Math.max(-10,lerp(SU+d*.062-(d<-34?(-34-d)*.12:0),SU+d*.4,fz));
/* ---------- malzemeler ---------- */
const D2=dk('asfalt','kum');
const WNN=()=>({uGn:{value:tane},uWn:{value:dalga}});
const araziM=()=>mal({roughness:1},{u:{...D2.u,...WNN()},vh:'attribute vec4 aR;varying vec4 vR;',v:'vR=aR;',fh:'varying vec4 vR;uniform sampler2D uGn,uWn;vec2 gN=vec2(0.);float gI=0.,gKy=0.;vec3 gKn=vec3(0.);'+D2.h,
  alb:`{vec2 g=wP.xz;float uz=1.-smoothstep(12.,90.,wL),uz2=1.-smoothstep(4.,30.,wL);vec4 n1=texture2D(uNz,g*.43),n2=texture2D(uNz,g*.057),n3=texture2D(uNz,g*.0115),n4=texture2D(uNz,g*vec2(2.3,1.7));
	// çimen: iri açık-koyu lekeler, sararmış yerler, yakında tel tel
	vec3 ci=mix(vec3(.045,.088,.019),vec3(.104,.146,.038),n2.g*.6+n3.a*.4);ci=mix(ci,vec3(.215,.2,.075),smoothstep(.56,.84,n2.a*.6+n3.g*.45)*.65);
	float lf=texture2D(uNz,vec2(g.x*2.1+g.y*.3,g.y*.55-g.x*.1)).r*.5+texture2D(uNz,vec2(g.y*1.9-g.x*.5,g.x*.6+g.y*.2)).r*.5,ot=mix(.5,n4.r*.3+n1.r*.2+smoothstep(.3,.72,lf)*.55,uz);ci*=.42+1.2*ot;ci=mix(ci,vec3(.15,.105,.062)*(.6+.7*n1.r),smoothstep(.7,.86,texture2D(uNz,g*.17).g*.55+n2.a*.5)*.7);
	// kum: rüzgâr çizgileri, suya yakın ıslak
	float ks=clamp(1.-smoothstep(1.35,2.75,wP.y+(n2.g-.5)*2.2+(n1.g-.5)*.9)+vR.r,0.,1.);ks=smoothstep(.25,.75,ks+(n1.r-.5)*.35);
	vec3 t1=texture2D(tKum,g*.55).rgb/${ORTA.kum},t2=texture2D(tKum,mat2(.8,.6,-.6,.8)*g*.17).rgb/${ORTA.kum};vec3 ku=vec3(.64,.53,.375)*t1*mix(vec3(1.),t2,.7)*(.86+.24*n2.g);
	float ap=g.x*2.2+g.y*5.1+n1.g*3.+n2.a*17.,rp=smoothstep(.42,.6,n2.g+.25*(n3.a-.5));vec2 kN=(texture2D(tKumN,g*.55).xy-.5)*1.1-vec2(.4,.9)*cos(ap)*.26*rp*uz2;
	float su=${SU.toFixed(2)}+.09+.06*sin(uT*.55+g.y*.06+g.x*.04)+.04*sin(g.y*.19-uT*.31+g.x*.13)+.08*(n2.g-.5);float nem=smoothstep(su+1.05,su+.25,wP.y+.16*(n1.g-.5));gI=smoothstep(su+.3,su+.02,wP.y);ku*=mix(1.,.56,nem);ku=mix(ku,vec3(.3,.42,.34),gI*.75);
	{float kp=texture2D(uNz,g*.42+vec2(0.,uT*.006)).g*.55+texture2D(uNz,g*vec2(1.25,1.1)-uT*.009).a*.45,dy=wP.y-su;float kb=max(smoothstep(-.03,-.004,dy)*(1.-smoothstep(.004,.022,dy))*smoothstep(.2,.42,kp),smoothstep(-.2,-.02,dy)*(1.-smoothstep(-.02,.01,dy))*smoothstep(.47,.6,kp)*.85);ku=mix(ku,vec3(.84,.87,.86),kb);gI*=1.-kb;}
	// kaya: tabakalı bazalt; tepede kül ve kızıl cüruf
	vec3 aw=abs(nW);vec2 yu=aw.x>aw.z?wP.zy:wP.xy;vec4 q1=texture2D(uNz,yu*.21),q2=texture2D(uNz,yu*vec2(.035,.17)),q3=texture2D(uNz,yu*vec2(.12,.055));
	vec3 kc=mix(vec3(.085,.078,.074),vec3(.235,.205,.175),q2.g*.65+q1.g*.35)*(.5+.85*q1.r)*(1.-.62*smoothstep(.55,.95,q3.b)*uz)*(1.-.4*smoothstep(.6,.95,q2.b));kc=mix(kc,vec3(.13,.16,.05),smoothstep(.5,.75,q1.g*.5+n2.g*.4)*smoothstep(.45,.75,nW.y)*.75*(1.-vR.g));
	kc=mix(kc,mix(vec3(.1,.082,.075),vec3(.26,.115,.07),smoothstep(.35,.7,n2.g*.6+q2.g*.4))*(.55+.8*n1.r),vR.g);kc=mix(kc,kc*vec3(.5,.55,.55),smoothstep(1.2,-.6,wP.y)*(1.-gI*.3));
	float ka=smoothstep(.86,.68,nW.y+(n2.g-.5)*.2+(n1.g-.5)*.1);ka=max(ka,smoothstep(.3,.7,vR.g+(n2.g-.5)*.5+(n1.r-.5)*.25));gKy=ka;
	float dg=texture2D(uNz,yu*.21+vec2(.02,0.)).g-q1.g,dh=texture2D(uNz,yu*.21+vec2(0.,.02)).g-q1.g;gKn=(aw.x>aw.z?vec3(0.,dh,dg):vec3(dg,dh,0.))*-2.6*uz*ka;
	vec3 c=mix(mix(ci,ku,ks),kc,ka);c*=1.-.72*vR.b*(1.-gI);c*=mix(1.,.86,vR.a*(1.-ks));
	gN=mix(((texture2D(uGn,g*1.7).xy-.5)*2.+(texture2D(uGn,g*.6).xy-.5)*.8)*mix(.2,1.,uz),kN,ks)*(1.-ka)*(1.-gI);diffuseColor.rgb=c*(1.-.32*uWet);}`,
  ro:'roughnessFactor=mix(1.,.14,gI*(1.-gKy));',no:'normal=normalize(normal+(viewMatrix*vec4(vec3(gN.x,0.,gN.y)*.75+gKn,0.)).xyz);',li:'reflectedLight.indirectSpecular*=mix(.15,1.,gI*(1.-gKy));reflectedLight.directSpecular*=mix(.3,1.,gI*(1.-gKy));'});

/* lav tünelinin yeri: x,y = boyuna başı ve sonu (m) */
const uTun={value:new T.Vector2(1e6,1e6)};
/* yol: aY = (yana metre, boyuna metre, kenar taşı, yarış izi), aK = bariyere uzaklık (0: dar kenar, >0 kaçış alanı var) */
const yolM=(W,D)=>mal({roughness:.9},{u:{...D2.u,...WNN(),uYW:{value:new T.Vector2(W,D)},uTun},vh:'attribute vec4 aY;attribute float aK;varying vec4 vY;varying float vKc;',v:'vY=aY;vKc=aK;',
  fh:`varying vec4 vY;varying float vKc;uniform sampler2D uGn,uWn,uRefl;uniform mat4 uReflM;uniform float uReflK;uniform vec2 uYW,uTun;float gR=.9,gP=0.,gY=1.,gTu=0.;vec2 gM=vec2(0.),gRp=vec2(0.);
float kn(float d,float w,float a){return 1.-smoothstep(w-a,w+a,d);}
vec3 yans(vec3 p,float pud){vec4 q=uReflM*vec4(p,1.);vec2 uv=q.xy/q.w,g=p.xz;vec2 s=texture2D(uWn,g*.21).xy-.5+(texture2D(uWn,g*.9).xy-.5)*.5;uv+=s*vec2(.012,.05)*(1.-pud*.75);float lod=mix(3.2,.4,pud),y=mix(.06,.004,pud);vec3 c=vec3(0.);for(int i=0;i<6;i++)c+=min(textureLod(uRefl,uv+vec2(0.,y*(float(i)-2.5)),lod).rgb,vec3(14.));return min(c/6.,vec3(9.));}
`+D2.h,
  alb:`{vec2 g=wP.xz;float W=uYW.x,a=abs(vY.x),w=fwidth(vY.x)+.001,ws=fwidth(vY.y)+.001;vec4 n1=texture2D(uNz,g*.31),n2=texture2D(uNz,g*.047),n3=texture2D(uNz,g*.013),n4=texture2D(uNz,vec2(vY.x*.9,vY.y*.035));
	vec3 t1=texture2D(tAsfalt,g*.36).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g.yx*.113+.4).rgb/${ORTA.asfalt};gM=(texture2D(tAsfaltN,g*.36).xy-.5)*1.1;float uz=smoothstep(14.,80.,wL);
	// asfalt: serim ek yerleri, yarış çizgisinde lastik izi
	vec3 c=vec3(.083,.083,.089)*mix(vec3(1.),t1,.8)*mix(vec3(1.),t2,.6)*(.84+.32*n2.g);float ser=floor((vY.x+W)/(W*.6667));c*=.95+.09*h11(ser+floor(vY.y/46.)*7.);c*=1.-.22*kn(abs(fract((vY.x+W)/(W*.6667)+.5)-.5)*W*.6667,.02,w)*(1.-uz);
	float iz=exp(-pow(abs(vY.x-vY.w)/1.55,2.))*(.62+.5*n4.g);c*=1.-.5*iz;{float fr=texture2D(uNz,vec2(vY.x*1.7,vY.y*.011)).r;c*=1.-.42*smoothstep(.55,.8,fr)*smoothstep(.35,.7,texture2D(uNz,vec2(vY.x*.11,vY.y*.006)).g)*exp(-pow(abs(vY.x-vY.w)/3.2,2.));}/* fren izleri */gR=.9-.2*iz-.05*n1.g;
	// yarış yolunun beyaz çizgisi
	float L=kn(abs(a-(W-.34)),.09,w);vec3 bz=vec3(.74,.73,.7)*(.82+.25*n1.g);c=mix(c,bz,L*.94);
	// kenar taşı: kırmızı beyaz; dışında yeşil boyalı beton
	float kv=smoothstep(.12,.3,vY.z),kb=smoothstep(W-w,W+w,a)*(1.-smoothstep(W+1.1-w,W+1.1+w,a));
	vec3 kt=mix(vec3(.72,.71,.68),vec3(.6,.03,.025),smoothstep(.5-ws,.5+ws,abs(fract(vY.y/3.2)-.5)*2.))*(.82+.3*n1.g)*(1.-.35*smoothstep(.55,.8,n4.g));
	// kenarda biçilmiş çim; kaçış alanında boyalı asfalt, ardında çakıl
	float lf=texture2D(uNz,vec2(g.x*2.1+g.y*.3,g.y*.55-g.x*.1)).r*.5+texture2D(uNz,vec2(g.y*1.9-g.x*.5,g.x*.6+g.y*.2)).r*.5;vec3 om=mix(vec3(.052,.092,.021),vec3(.108,.142,.042),n2.g*.6+n3.a*.4);om=mix(om,vec3(.2,.18,.08),smoothstep(.55,.85,n2.a*.7+n3.g*.35)*.5);om*=(.42+1.1*mix(.5,smoothstep(.3,.72,lf),1.-uz))*(.88+.24*step(.5,fract(vY.y/11.)));
	float kg=smoothstep(.6,2.2,vKc),pb=W+1.1+min(6.,vKc*.55),cak=smoothstep(pb-w-.12,pb+w+.12,a+(n1.g-.5)*.35);
	float bo=smoothstep(.5-ws*.4,.5+ws*.4,abs(fract((vY.y+a*1.1)/7.)-.5)*2.);vec3 bz2=mix(vec3(.028,.12,.36),vec3(.62,.63,.63),bo)*mix(vec3(1.),t1,.55)*(.8+.3*n2.g);bz2=mix(bz2,vec3(.13,.128,.13)*t1,smoothstep(.62,.8,n4.g*.5+n1.g*.42)*.6);
	vec3 tk=texture2D(tKum,g*.9).rgb/${ORTA.kum};vec4 cn=texture2D(uNz,g*1.9);vec3 ck=mix(vec3(.3,.265,.215),vec3(.5,.455,.38),cn.r)*tk*(.7+.6*texture2D(uNz,g*4.7).r)*(.86+.22*n2.g);ck*=1.-.2*smoothstep(.3,.9,abs(fract(a*.55+n1.g*.25)-.5)*2.)*(1.-uz);
	vec3 di=mix(om,mix(bz2,ck,cak),kg);float dis=smoothstep(W-w,W+w+.03,a);
	c=mix(c,di,dis);float cm=dis*(1.-kg)*(1.-kb*kv),kum2=dis*kg*cak;gM=mix(gM,(texture2D(uGn,g*1.7).xy-.5)*2.2*(1.-uz),max(cm,kum2)*.85);gR=mix(gR,mix(.95,.72,kg*(1.-cak)),dis);
	c=mix(c,kt,kb*kv);gR=mix(gR,.55,kb*kv);
	// başlangıç: damalı çizgi ve ızgara yerleri
	float ic=1.-smoothstep(W-.36,W-.34,a);{float bs=kn(abs(vY.y),1.,ws)*ic;if(bs>0.){vec2 k=floor(vec2(vY.x/.5,(vY.y+1.)/.5));c=mix(c,mix(vec3(.025),vec3(.8),mod(k.x+k.y,2.)),bs*(.9+.1*n1.g));}
	 if(vY.y<0.&&vY.y>-52.){float k=floor(-(vY.y-3.4)/8.),ox=mod(k,2.)<.5?-2.7:2.7,q=vY.y+8.*k-2.95,x=abs(vY.x-ox);if(k>.5){float cz=max(kn(abs(q),.07,ws)*kn(x,1.35,w),kn(abs(x-1.3),.06,w)*step(q,0.)*step(-1.9,q));c=mix(c,bz,cz*.95);}}}
	gY=1.-max(cm,kum2);gP=smoothstep(.5,.66,n3.g*.45+n2.a*.45+.07+.1*smoothstep(W*.55,W,a))*uWet*gY;c*=mix(1.,.5,uWet*.85*gY)*mix(1.,.72,uWet*(1.-gY))*mix(1.,.7,gP);gR=mix(gR,.45,uWet*gY);gR=mix(gR,.05,gP);gTu=smoothstep(uTun.x-1.,uTun.x+5.,vY.y)*(1.-smoothstep(uTun.y-5.,uTun.y+1.,vY.y));gM*=(1.-gP)*mix(1.,.5,uWet)*(1.-smoothstep(12.,70.,wL)*.8);
	// yağmur damlalarının halkaları
	if(uWet>.5&&wL<26.&&gTu<.5){for(int i=0;i<2;i++){vec2 q=wP.xz*(i==0?2.3:3.4)+float(i)*7.3,ce=floor(q);float ph=uT*1.7+fract(sin(dot(ce,vec2(12.9,78.2)))*437.5)*9.,z=fract(ph);ce+=floor(ph)*3.7;vec2 o=fract(q)-.5-(fract(sin(vec2(dot(ce,vec2(39.3,11.1)),dot(ce,vec2(73.1,52.2))))*437.5)-.5)*.5;float r=length(o),e=(r-z*.42)*13.;gRp+=o/max(r,.02)*sin(e*2.6)*exp(-e*e)*(1.-z);}gRp*=(1.-smoothstep(9.,26.,wL))*gY*mix(.45,1.,gP);gM+=gRp*.55;}
	diffuseColor.rgb=c;}`,
  ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gM.x,0.,-gM.y,0.)).xyz);',
  li:'reflectedLight.indirectSpecular*=mix(.2,1.,gY);reflectedLight.directDiffuse+=lmap(wP)*vec3(.034,.033,.03)*uWet*gY;/* ıslak yolda direk ışığının parıltısı */if(gTu>0.){float a=1.-gTu;reflectedLight.directDiffuse*=a;reflectedLight.directSpecular*=a;reflectedLight.indirectDiffuse*=mix(1.,.28,gTu);reflectedLight.indirectSpecular*=mix(1.,.3,gTu);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.8,.52)*gTu*(1.5+.9*cos(vY.y*1.2566));}if(uReflK>.5){float f=.025+.975*pow(1.-clamp(-wV.y,0.,1.),5.);f*=mix(.5,1.,gP)*uWet*gY;reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular*(1.-uWet*gY),yans(wP+vec3(gRp.x,0.,gRp.y)*.5,gP),f);}'});

/* sığ deniz: dip derinliği ve kıyıya uzaklık dokudan (uKi: r yükseklik, g içeri uzaklık) */
const SB=760,uKi={value:null},suM=()=>mal({roughness:.1,transparent:true,depthWrite:true},{u:{...WNN(),uKi},fh:'uniform sampler2D uWn,uKi;float dK=0.;vec2 dN=vec2(0.);',
  alb:`{vec2 g=wP.xz,r=g-vec2(${KX}.,${KZ}.);vec4 K=texture2D(uKi,r/${SB}.+.5);float der=max(${SU.toFixed(2)}-K.r,0.),kd=K.g,al=atan(r.y,-r.x)*210.,uz=smoothstep(60.,420.,wL);
	vec4 m1=texture2D(uNz,g*.013+uT*.0012),m2=texture2D(uNz,g*vec2(.31,.27)+uT*vec2(.011,-.006)),m3=texture2D(uNz,g*vec2(1.1,.9)-uT*.014),m4=texture2D(uNz,g*.027);
	float d=der+(m1.g-.5)*1.1*smoothstep(.3,2.,der);vec3 c=mix(vec3(.3,.46,.36),vec3(.075,.4,.37),smoothstep(0.,.75,d));c=mix(c,vec3(.018,.235,.28),smoothstep(.7,2.4,d));c=mix(c,vec3(.008,.095,.16),smoothstep(2.2,5.2,d));c=mix(c,vec3(.006,.045,.078),smoothstep(5.,8.6,d));
	// dipte mercan kayalıkları ve oynak ışık ağı
	c=mix(c,c*vec3(.38,.55,.55),smoothstep(.55,.72,m4.g*.6+m4.a*.4)*smoothstep(.5,1.3,d)*(1.-smoothstep(3.,5.5,d))*.8);
	{vec2 q=g*.16+(texture2D(uWn,g*.03+uT*.01).xy-.5)*.35;float ca=texture2D(uNz,q+uT*.006).b*texture2D(uNz,q*1.31-uT*.007).b;c*=1.+.55*ca*(1.-smoothstep(1.6,4.,d))*(1.-uz);}
	// kıyıya gelen dalgalar
	float gx=-236.5+kd,w=gx+2.6*sin(al*.045)+1.6*sin(al*.11+1.3)+(m1.g-.5)*5.;float f=0.,yz=0.;for(int i=0;i<3;i++){float q=fract(uT*.045+float(i)/3.);float x0=mix(-262.,-236.2,q),e=w-x0,gu=smoothstep(0.,.3,q)*(1.-smoothstep(.9,1.,q));float si=smoothstep(-3.4,0.,e)*(1.-smoothstep(0.,1.1,e));yz+=si*gu*(1.-q*.4);
	 float kr=smoothstep(.36,.7,q)*(1.-smoothstep(.88,1.,q))*smoothstep(.36,.62,texture2D(uNz,vec2(al*.011+float(i)*.3,uT*.004+x0*.004)).g*.7+texture2D(uNz,vec2(al*.05,float(i)*.4)).a*.3);f+=(smoothstep(-.55,0.,e)*(1.-smoothstep(0.,.4,e))*.85+smoothstep(-5.*q-.5,-.3,e)*(1.-smoothstep(-.6,0.,e))*.42)*kr;}
	c+=vec3(.03,.13,.115)*yz;float ag=m2.g*.55+m3.a*.35+m3.r*.12;f=smoothstep(.86-f*.62,1.1-f*.5,ag*.72+.36*texture2D(uNz,g*vec2(2.7,2.2)+uT*vec2(.02,.013)).g+.12)*smoothstep(.02,.2,f);
	float kk=1.-smoothstep(.05,.42,der+.1*sin(al*.31+uT*.5)+.08*sin(al*.12-uT*.27));f=max(f,kk*smoothstep(.46,.6,ag)*.9);
	dK=clamp(f,0.,1.);c=mix(c,vec3(.8,.84,.84)*(.75+.35*m3.g),dK);diffuseColor.rgb=c;diffuseColor.a=(1.-smoothstep(${(SB*.4).toFixed(0)}.,${(SB*.49).toFixed(0)}.,length(r)))*mix(smoothstep(-.06,.13,der),1.,dK*.6);}`,
  ro:'roughnessFactor=mix(.07+.13*smoothstep(80.,600.,wL),.85,dK);',no:'vec2 dn=(texture2D(uWn,wP.xz*.021+vec2(uT*.006,uT*.004)).xy-.5)*.4+(texture2D(uWn,wP.zx*.073-vec2(uT*.011,uT*.003)).xy-.5)*.4+(texture2D(uWn,wP.xz*.31+vec2(uT*.02)).xy-.5)*.3+(texture2D(uWn,wP.zx*.83-vec2(uT*.031,-uT*.02)).xy-.5)*.2*(1.-smoothstep(10.,60.,wL));dn*=mix(1.,.3,smoothstep(90.,900.,wL));vec3 sN=normalize(vec3(dn.x,1.,dn.y)),sV=normalize(cameraPosition-wP),sR=reflect(-sV,sN);sR.y=sqrt(sR.y*sR.y+.002);sN=normalize(sV+normalize(sR));normal=normalize((viewMatrix*vec4(sN,0.)).xyz);',li:'reflectedLight.indirectSpecular*=mix(1.,.22,uNight)*(1.-dK*.8);'});
let zM=null,yM={},sM=null;

export function adaZemin(P){const {PX,PZ,PY,PH,PS,N,W,D}=P,J=i=>((i%N)+N)%N,F=a=>Math.atan2(sin(a),cos(a));
  /* eğrilik (sola +), dış virajda kaçış payı, kenar taşı ve yarış çizgisi */
  const kv=Array.from({length:N},(_,i)=>F(PH[J(i+4)]-PH[J(i-4)])/(8*P.adim)),yay=(a,r,n)=>{for(let q=0;q<n;q++){const b=a.slice();let t=0;for(let k=-r;k<=r;k++)t+=b[J(k)];for(let i=0;i<N;i++){a[i]=t/(2*r+1);t+=b[J(i+r+1)]-b[J(i-r)]}}return a};
  const KAC=[[],[]];for(const y of[0,1]){const s=y?1:-1,e=kv.map(k=>sst(1/95,1/38,k*s)*15),b=e.slice();for(let i=0;i<N;i++)for(let k=-5;k<=11;k++)b[J(i+k)]=Math.max(b[J(i+k)],e[i]);/* sola dönüşte dış taraf sağ */
    for(let i=0;i<N;i++){if(b[i]<.5)b[i]=0;/* başka yol parçasına girmesin */const h=PH[i],nx=-cos(h)*s,nz=sin(h)*s;for(let d=b[i];d>0;d-=1){const x=PX[i]+nx*(D+d),z=PZ[i]+nz*(D+d);let ok=kiyi(x,z)>13;for(let j=0;ok&&j<N;j+=2)if(Math.min(abs(j-i),N-abs(j-i))>22&&(PX[j]-x)**2+(PZ[j]-z)**2<(D+7)**2)ok=0;if(ok){b[i]=d;break}if(d<=1)b[i]=0}}
    yay(b,5,3);KAC[y]=b.map(v=>v<.35?0:v)}
  const WL=KAC[0].map(v=>D+v),WR=KAC[1].map(v=>D+v),kerb=yay(kv.map(k=>sst(1/170,1/80,abs(k))),4,2),izL=yay(kv.map(k=>clamp(-k*150,-1,1)*(W-3.1)),9,3);
  /* lav tüneli: kaçış alanı olmayan bir yerde, çevresinde kaya sırtı */
  const tun=(P.id==='ada'?[992,1046]:[362,414]).map(s=>Math.round(s/P.adim)),tw=b=>sst(tun[0]-9,tun[0]+3,b)*(1-sst(tun[1]-3,tun[1]+9,b));uTun.value.set(PS[tun[0]],PS[tun[1]]);
  /* arazi ızgarası */
  const H=4,n=Math.round(BOY/H),M=n+1,x0=KX-BOY/2,z0=KZ-BOY/2,Y=new Float32Array(M*M),RR=new Float32Array(M*M*4),EN=new Float32Array(M*M);
  const duzAl=[[KX-141,KZ+8,30,132,3.2]];/* pit binasının düz alanı: x,z,en,boy,yükseklik */
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=x0+i*H,z=z0+j*H,q=j*M+i,d=kiyi(x,z);let en=1e12,b=0,sw=0,sy=0;if(d>-46)for(let k=0;k<N;k+=3){const e=(PX[k]-x)**2+(PZ[k]-z)**2,w=1/((e+60)*(e+60));sw+=w;sy+=w*PY[k];if(e<en){en=e;b=k}}else{EN[q]=1e3;Y[q]=dip(d,falez(x,z));continue}
    let yk=PY[b],e2=en;for(let k=b-3;k<=b+3;k++){const o=J(k),e=(PX[o]-x)**2+(PZ[o]-z)**2;if(e<=e2){e2=e;b=o;yk=PY[o]}}en=Math.sqrt(e2);EN[q]=en;const sag=(x-PX[b])*-cos(PH[b])+(z-PZ[b])*sin(PH[b])>0,du=sag?WR[b]:WL[b];
    const fz=falez(x,z),g1=fb(x*.021+3,z*.021),g2=fb(x*.07,z*.07+5);let kara=Math.max(2.9,sy/sw*.96)+(g1-.45)*5*sst(26,70,en)+(g2-.5)*1.3*sst(16,30,en);
    kara-=6.5*fz*sst(8,30,en-du)*sst(9,14,yk);/* tepede yolun dışı alçalır: deniz görünsün */
    const tg=en<60?tw(b):0;if(tg>0){kara+=tg*(10.5+(g2-.5)*7)*(1-sst(17,50,en+(g1-.5)*16));RR[q*4+1]=tg*(1-sst(15,34,en+(g2-.5)*14))}
    for(const p of duzAl){const t=Math.max(abs(x-p[0])-p[2]/2,abs(z-p[1])-p[3]/2);kara=lerp(p[4],kara,sst(0,12,t))}
    /* yanardağ: çentikli yamaç, tepede krater */
    {const X=x-YD.x,Z=z-YD.z,a=Math.atan2(Z,X),r=hyp(X,Z)*(1+.09*sin(a*2+.6)+.05*sin(a*5+1)),t=1-r/YD.r;if(t>0){const cn=1+.34*(fb(a*2.6+20,r*.012)-.5)*sst(0,.3,t)*(1-.8*sst(.5,.86,t))+.1*sin(a*13+fb(x*.05,z*.05)*5)*sst(.02,.25,t)*sst(1,.6,t);let h=YD.h*(Math.pow(t,1.42)*.86+t*.14)*cn;const kr=13;if(r<kr+4)h=lerp(h,YD.h*(.77+.05*sin(a*2+1)),sst(kr+4,kr-1,r));if(r<kr)h-=(kr-r)*1.1;kara+=h;RR[q*4+1]=Math.max(RR[q*4+1],sst(.3,.62,t+(g2-.5)*.3))}}
    /* lagün: ada içinde deniz suyu */
    {const X=x-LG.x,Z=z-LG.z,a=Math.atan2(Z,X),r=hyp(X*.86,Z)/(1+.13*sin(a*2+1)+.07*sin(a*3+2.2)),t=r-LG.r;if(t<34){const h=t<0?SU+t*.13:SU+t*.085;kara=lerp(h,kara,sst(6,34,t));RR[q*4]=Math.max(RR[q*4],1-sst(8,15,t))}}
    let y;const kum=SU+(d<0?d*.062-(d<-34?(-34-d)*.12:0):d*.082),kay=d<0?SU+d*.4:SU-1.4+(g2-.3)*5;y=lerp(lerp(kum,kara,sst(20,42,d+(g2-.5)*6)),lerp(Math.max(kay,-10),kara+(g2-.5)*2,sst(-1,13,d+(g1-.5)*14)),fz);if(y<-10)y=-10;
    const kr=du+2.4,yr=lerp(yk,Math.max(2.9,sy/sw),sst(kr,kr+16,en)),t=sst(kr-1,kr+lerp(lerp(15,9,fz),4.5,tg),en);Y[q]=lerp(yr,y,t)-(en<kr+.8?.42:0);RR[q*4+3]=clamp(1-(en-kr)/12,0,1);RR[q*4]*=1-RR[q*4+3]}
  const kare=(x,z)=>{const a=clamp((x-x0)/H,0,n-.001),b=clamp((z-z0)/H,0,n-.001),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=j*M+i;return lerp(lerp(Y[q],Y[q+1],u),lerp(Y[q+M],Y[q+M+1],u),v)},egim=(x,z)=>hyp(kare(x+2,z)-kare(x-2,z),kare(x,z+2)-kare(x,z-2))/4,uzak=(x,z)=>{const i=clamp(Math.round((x-x0)/H),0,n),j=clamp(Math.round((z-z0)/H),0,n);return EN[j*M+i]};
  /* bitki dibindeki koyuluk */
  const golge=(x,z,r,k)=>{const a=(x-x0)/H,b=(z-z0)/H,R=r/H+.7;for(let j=Math.max(0,Math.ceil(b-R));j<=Math.min(n,b+R);j++)for(let i=Math.max(0,Math.ceil(a-R));i<=Math.min(n,a+R);i++){const t=1-hyp(i-a,j-b)/R,q=(j*M+i)*4+2;if(t>0)RR[q]=Math.min(.85,RR[q]+t*k)}};
  let kiT=null;
  /* arazi karoları; deniz dibinde kalan karolar kurulmaz */
  const ag=G=>{zM??=araziM();const K=3,bn=Math.ceil(n/K);for(let j0=0;j0<n;j0+=bn)for(let i0=0;i0<n;i0+=bn){const w=Math.min(bn,n-i0),h=Math.min(bn,n-j0),p=[],nn=[],r=[],ix=[];let ust=-99;for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const a=i0+i,b=j0+j,q=b*M+a,yL=Y[b*M+Math.max(0,a-1)],yR=Y[b*M+Math.min(n,a+1)],yU=Y[Math.max(0,b-1)*M+a],yD=Y[Math.min(n,b+1)*M+a],vx=(yL-yR)/(2*H),vz=(yU-yD)/(2*H),l=hyp(vx,1,vz);if(Y[q]>ust)ust=Y[q];p.push(x0+a*H,Y[q],z0+b*H);nn.push(vx/l,1/l,vz/l);r.push(RR[q*4],RR[q*4+1],RR[q*4+2],RR[q*4+3])}
      if(ust<-4)continue;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;if(Math.max(p[a*3+1],p[b*3+1],p[c*3+1],p[d*3+1])<-4.2)continue;if(abs(p[a*3+1]-p[d*3+1])<abs(p[b*3+1]-p[c*3+1]))ix.push(a,c,d,a,d,b);else ix.push(a,c,b,b,c,d)}
      if(!ix.length)continue;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aR',new T.Float32BufferAttribute(r,4));g.setIndex(ix);const m=new T.Mesh(g,zM);m.receiveShadow=true;m.layers.set(1);m.matrixAutoUpdate=false;G.add(m)}};
  const yol=G=>{const M=yM[W+'_'+D]??=yolM(W,D),PAR=110;for(let b=0;b<N;b+=PAR){const s=Math.min(PAR,N-b),p=[],nn=[],y=[],kk=[],ix=[];let m=0;for(let k=0;k<=s;k++){const i=(b+k)%N,h=PH[i],nx=-cos(h),nz=sin(h),S=PS[i]+(b+k>=N?P.UZ:0),e=(PY[J(i+1)]-PY[J(i-1)])/(2*P.adim),l=hyp(1,e),fx=sin(h),fz=cos(h),L=WL[i],R=WR[i],kb=.05*sst(.15,.3,kerb[i]);
      const Q=[[-L-2.6,-.32],[-L,0],[-W-1.1-(L-W-1.1)*.5,0],[-W-1.1,0],[-W-.75,kb],[-W,.004],[-W*.5,0],[0,0],[W*.5,0],[W,.004],[W+.75,kb],[W+1.1,0],[W+1.1+(R-W-1.1)*.5,0],[R,0],[R+2.6,-.32]];m=Q.length;
      for(const [q,u] of Q){p.push(PX[i]+nx*q,PY[i]+u,PZ[i]+nz*q);nn.push(-fx*e/l,1/l,-fz*e/l);y.push(q,S>P.UZ-60?S-P.UZ:S,kerb[i],izL[i]);kk.push(q<0?L-D:R-D)}}
      /* şeridin s değeri başlangıçta eksiye döner: dönüş aynı parçaya düşmesin */
      for(let k=0;k<s;k++)for(let e=0;e<m-1;e++){const a=k*m+e,d=a+m;if(abs(y[a*4+1]-y[d*4+1])>9){const f=y[d*4+1]-P.adim;for(let c=0;c<=k;c++)for(let t=0;t<m;t++)y[(c*m+t)*4+1]=f-(k-c)*P.adim}ix.push(a,a+1,d,a+1,d+1,d)}
      const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aY',new T.Float32BufferAttribute(y,4));g.setAttribute('aK',new T.Float32BufferAttribute(kk,1));g.setIndex(ix);const q=new T.Mesh(g,M);q.receiveShadow=true;q.layers.set(1);q.matrixAutoUpdate=false;G.add(q)}};
  const su=G=>{sM??=suM();const K=256,d=new Uint16Array(K*K*2),f=T.DataUtils.toHalfFloat;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const x=KX+((i+.5)/K-.5)*SB,z=KZ+((j+.5)/K-.5)*SB,ic=abs(x-KX)<BOY/2-3&&abs(z-KZ)<BOY/2-3;let kd=kiyi(x,z);const gl=LG.r-hyp((x-LG.x)*.86,z-LG.z);if(gl>-14&&kd>30)kd=-gl;d[(j*K+i)*2]=f(ic?kare(x,z):dip(kiyi(x,z),falez(x,z)));d[(j*K+i)*2+1]=f(clamp(kd,-400,60))}
    kiT=new T.DataTexture(d,K,K,T.RGFormat,T.HalfFloatType);kiT.magFilter=kiT.minFilter=T.LinearFilter;kiT.needsUpdate=true;uKi.value=kiT;const m=new T.Mesh(new T.PlaneGeometry(SB,SB,8,8).rotateX(-PI/2),sM);m.position.set(KX,SU+.05,KZ);m.layers.set(1);m.renderOrder=60;G.add(m)};
  return{tun,kare,egim,uzak,WL,WR,KAC,kv,kerb,golge,ag,yol,su,birak:()=>kiT?.dispose()}}
