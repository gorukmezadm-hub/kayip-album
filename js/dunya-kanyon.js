/* Kayıp Albüm – kanyon: çölden dar boğaza giren, şelaleli vadiden köprüyle geçen yarış yolu
   Bu dosya yerleşimi tutar: masa dağların çizgileri, nehir, çöl zemini, yol malzemesi. Kaya: dunya-kanyon-kaya.js · eşya, bitki, su, canlılar: dunya-kanyon-esya.js
   Koordinatlar ortaya (0,-3000) göre yazılır; HAT yolun değişmeyen çizgisidir (yarış ters koşulsa da dünya aynıdır) */
import {T,U,clamp,lerp,sst,mal,tane,dalga,DOKU,ren,sc,cam} from './cekirdek.js';
import {dk,ORTA} from './sehir.js';
import {araziKur} from './arazi.js';
import {HAT} from './pist-kanyon.js';
import {kayaDuvar,kemer,kayaMal,gk,golgeKur2,gunesGolge,gur,gur2,TABAKA} from './dunya-kanyon-kaya.js';
import {esyaKur} from './dunya-kanyon-esya.js';
import {gorunur} from './dunya-kanyon-gor.js';
import {kar} from './efekt.js';
export const CX=0,CZ=-3000;
const HN=HAT.length,hat=i=>HAT[((i%HN)+HN)%HN];
/* (x,z)'ye en yakın çizgi noktası */
export const hatNo=(x,z)=>{let e=1e9,b=0;HAT.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-CZ-z)**2;if(d<e){e=d;b=i}});return b};
/* i noktasından d metre yanda (+ iç taraf) */
export const yanda=(i,d)=>{const p=hat(i),a=hat(i-1),b=hat(i+1),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,fx=(b[0]-a[0])/L,fz=(b[1]-a[1])/L;return[p[0]-fz*d,p[1]-CZ+fx*d,p[2],fx,fz]};

/* ---------- nehir ---------- */
/* dış duvardan dökülen şelale → gölcük → yolun dışından güneye → köprünün altından içerideki vahaya. göl: x,z,yarıçap · şelale: x,z,yükseklik,akış yönü */
export const SU=3.3,GOL=[246,-70,11],VAHA=[104,-10,12],SELALE=[259.5,-78,44,-.89,.45];
export const NEHIR=[[246,-70],[246,-44],[251,-12],[243,24],[217,55],[189,74],[166,68],[154,49],[143,29],[126,6],[104,-10]];
const nehirU=(x,z)=>{let e=Math.max(0,Math.min(Math.hypot(x-GOL[0],z-GOL[1])-GOL[2],Math.hypot(x-VAHA[0],z-VAHA[1])-VAHA[2])+6.4);for(let i=0;i<NEHIR.length-1;i++){const a=NEHIR[i],b=NEHIR[i+1],X=b[0]-a[0],Z=b[1]-a[1],t=clamp(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z),0,1);e=Math.min(e,Math.hypot(a[0]+X*t-x,a[1]+Z*t-z))}return e};
export {nehirU};

/* ---------- masa dağlar ---------- */
/* satır: ['iz',x1,z1,x2,z2,yan]: yolun yanından giden dik duvar; [x,z]: serbest köşe */
const IC={h:42,L:[['iz',-140,-88,106,-104,11.2],[123,-93],[126,-80],[119,-62],[104,-46],[84,-34,.6],[76,-14,.4],[80,6,.6],[90,20],[80,28],[56,27],[30,34],[-10,40],[-50,46],[-96,54],[-140,54],[-170,36],[-181,8],[-176,-24],[-162,-50],[-150,-66]]};
const DIS={h:50,L:[['iz',-150,-82,150,-118,-11.2],[196,-130],[232,-122,.8],[252,-102,0],[262,-82,0],[267,-64,0],[279,-42,.6],[288,0],[304,40],[345,70],[380,40],[380,-300],[-120,-300],[-196,-250],[-214,-190],[-196,-150],[-172,-118]]};
/* tek tek duran kuleler: x,z,yarıçap,yükseklik */
const KULE=[[-318,-70,34,66],[-352,64,20,58],[-292,196,27,50],[-150,276,30,56],[-96,268,8,44],[-80,276,6,36],[36,292,46,48],[232,236,24,62],[296,120,15,40]];
const UZAK=[[-560,-120,70,95],[-640,90,46,120],[-720,300,110,80],[-430,420,60,92],[-190,560,90,110],[-20,690,40,130],[160,560,120,84],[420,470,70,100],[620,300,130,90],[700,20,60,125],[-900,-260,150,110],[-980,520,170,130],[330,880,190,120],[-420,960,160,140],[960,520,180,130],[-520,-460,120,120],[1040,-60,130,120]];
const cr=(p,t)=>{const [a,b,c,d]=p,t2=t*t,t3=t2*t;return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3))};
/* tanımı eşit aralıklı kapalı çizgiye çevirir: yola yakınken sık, uzakta seyrek köşe */
function cizgiYap(M,P){let H=[];for(const q of M.L){if(q[0]==='iz'){const a=hatNo(q[1],q[2]),b=hatNo(q[3],q[4]);for(let i=a;i<=b;i++){const p=yanda(i,q[5]*1);H.push([p[0],p[1],0,1])}}else H.push([q[0],q[1],q[2]??1,0])}
  const n=H.length,D=[];H.forEach((b,i)=>{const c=H[(i+1)%n],a=H[(i+n-1)%n],d=H[(i+2)%n];if(b[3]&&c[3]){D.push([b[0],b[1],0]);return}const L=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(1,Math.round(L/3));for(let k=0;k<m;k++){const p=cr([a,b,c,d],k/m);D.push([p[0],p[1],lerp(b[2],c[2],k/m)])}});/* boğaz ağzındaki dönüşler yumuşar: serbest noktalar komşusuna yaklaşır, yola yapışık duvar yerinde kalır */const N=D.length,sr=D.map(p=>p[2]>.02?1:0);for(let i=0;i<N;i++)if(!D[i][2])for(let k=1;k<5;k++)if(D[(i+k)%N][2]||D[(i+N-k)%N][2]){sr[i]=.8;break}for(let t=0;t<10;t++){const o=D.map(p=>[p[0],p[1]]);for(let i=0;i<N;i++){const a=o[(i+N-1)%N],b=o[(i+1)%N],k=sr[i]*.5;D[i][0]=lerp(o[i][0],(a[0]+b[0])/2,k);D[i][1]=lerp(o[i][1],(a[1]+b[1])/2,k)}}return ornekle(D,P,M)}
function ornekle(D,P,M){let n=D.length;for(let t=0;t<7;t++){const w=D.map(p=>p[2]);for(let i=0;i<n;i++)D[i][2]=(w[(i+n-1)%n]+w[i]*2+w[(i+1)%n])/4}
  let al=0;for(let i=0;i<n;i++){const a=D[i],b=D[(i+1)%n];al+=a[0]*b[1]-b[0]*a[1]}const yon=al>0?1:-1,q={},C=[];let ka=0,u=0;
  for(let i=0;i<n;i++){const a=D[i],b=D[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=ka;while(s<L){const t=s/L,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);P.yakin(x,z+CZ,q);C.push({x,z,dal:M.dal??lerp(a[2],b[2],t),ger:M.ger,uz:q.u,u:u+s});s+=M.sik||clamp(q.u/11,1.15,8)}ka=s-L;u+=L}
  const m=C.length;C.forEach((c,i)=>{const a=C[(i+m-1)%m],b=C[(i+1)%m],X=b.x-a.x,Z=b.z-a.z,l=Math.hypot(X,Z)||1;c.nx=yon*Z/l;c.nz=-yon*X/l});
  /* dışa dönük keskin köşede üst katlar geriye çekilince birbirine geçmesin: çekilme köşenin yarıçapına göre azalır */
  let gr=C.map((c,i)=>{const a=C[(i+m-3)%m],b=C[(i+3)%m],d=Math.hypot(b.x-a.x,b.z-a.z)||1,k=((b.nx-a.nx)*(b.x-a.x)+(b.nz-a.nz)*(b.z-a.z))/d/d;return Math.min(c.ger??c.dal,k<.005?1:clamp((1/k-9)/16,0,1))});for(let t=0;t<14;t++)gr=gr.map((v,i)=>Math.min(t<5?v:9,(gr[(i+m-1)%m]+v*2+gr[(i+1)%m])/4));const u2=C.map((c,i)=>{const a=C[(i+m-3)%m],b=C[(i+3)%m],d=Math.hypot(b.x-a.x,b.z-a.z)||1,k=((b.nx-a.nx)*(b.x-a.x)+(b.nz-a.nz)*(b.z-a.z))/d/d;return k<.02?1:clamp((1/k-2)/12,.06,1)});C.forEach((c,i)=>{c.ger=gr[i];let v=9;for(let k=-3;k<=3;k++)v=Math.min(v,u2[(i+k+m)%m]);c.kap=v});return C}
const daire=(x,z,r,h,t)=>{const n=Math.max(26,Math.round(r*1.5)),L=[];for(let i=0;i<n;i++){const a=i/n*6.2832,k=r*(.72+.62*gur(Math.cos(a)*1.3+t,3,Math.sin(a)*1.3+t));L.push([x+Math.cos(a)*k,z+Math.sin(a)*k*(.8+.3*gur2(t,t)),1])}return L};

/* ---------- zemin ve yol malzemesi ---------- */
const zD=dk('kum','catlak'),yD=dk('asfalt','catlak');
const COL=`vec3 colK(vec2 g,float wL,out vec2 gN){vec4 n1=texture2D(uNz,g*.37),n2=texture2D(uNz,g*.052),n3=texture2D(uNz,g*.0093);float uz=1.-smoothstep(12.,90.,wL);
 vec3 t=texture2D(tKum,g*.31).rgb/${ORTA.kum},t2=texture2D(tKum,g.yx*.083+.3).rgb/${ORTA.kum};vec3 d=mix(vec3(.4,.175,.082),vec3(.56,.3,.155),smoothstep(.25,.75,n3.a*.6+n2.g*.45));d=mix(d,vec3(.33,.115,.055),smoothstep(.52,.72,n3.g)*.6);
 d*=mix(vec3(1.),t,.8)*mix(vec3(1.),t2,.65)*(.74+.5*n1.g);vec4 q=texture2D(tKumN,g*.31);gN=(q.xy-.5)*1.1*uz;
 // çatlamış kil düzlüğü ve rüzgârın çizdiği kum dalgaları
 float kl=smoothstep(.56,.66,n3.g*.5+n2.a*.5)*(1.-smoothstep(40.,120.,wL));if(kl>.01){vec4 k=texture2D(tCatlakN,g*.17);d=mix(d,d*vec3(1.12,1.1,1.08)*mix(.45,1.1,smoothstep(.2,.6,k.a)),kl*.8);gN=mix(gN,(k.xy-.5)*1.7*uz,kl);}
 float rp=sin(dot(g,vec2(1.9,3.1))+n2.g*16.+n1.g*1.5)*smoothstep(.45,.6,n3.a)*(1.-kl);gN+=vec2(.52,.85)*rp*.3*uz;d*=1.+rp*.06*uz;
 // çakıl
 vec4 ca=texture2D(uNz,g*2.1);float ck=smoothstep(.71,.79,ca.g*.8+n1.a*.2+.03)*uz;d=mix(d,mix(vec3(.24,.11,.07),vec3(.5,.36,.26),step(.55,ca.a))*(.7+.6*n1.r),ck*.55);gN+=(texture2D(uNz,g*2.1+.004).g-ca.g)*6.*ck;return d;}`;
const colMal=()=>gk(mal({roughness:1},{u:{...zD.u},vh:'attribute vec4 aR;varying vec4 vR;',v:'vR=aR;',fh:'varying vec4 vR;vec2 gN=vec2(0.);'+zD.h+COL+TABAKA,
  alb:`{vec2 g=wP.xz;vec3 c=colK(g,wL,gN);float dk=smoothstep(.84,.66,nW.y+(texture2D(uNz,g*.11).g-.5)*.2);if(dk>.01){float f0;vec3 k=tabaka(wP.y*1.6,g.x,f0);c=mix(c,k*.9,dk*.8);}c*=vR.rgb;diffuseColor.rgb=c*(1.-.35*uWet);}`,
  no:'normal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz);',li:'reflectedLight.indirectSpecular*=.12;reflectedLight.directSpecular*=.3;'}));
/* güneşte solmuş, kenarlarından kum basmış çöl asfaltı; rüzgârla üstünden ince kum süzülür */
const yolMalK=W=>gk(mal({roughness:.9},{u:{...yD.u,tKum:DOKU.kum,tKumN:DOKU.kumN},vh:'attribute vec3 aY;varying vec3 vY;',v:'vY=aY;',fh:'varying vec3 vY;float gR=.9;vec2 gM=vec2(0.);uniform sampler2D tKum,tKumN;'+yD.h+COL,
  alb:`{const float W=${W.toFixed(1)};vec2 g=wP.xz;float a=abs(vY.x),w=fwidth(vY.x)+.001;vec4 n1=texture2D(uNz,g*.31),n2=texture2D(uNz,g*.047),n3=texture2D(uNz,g*.013);
	vec3 t1=texture2D(tAsfalt,g*.36).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g.yx*.113+.4).rgb/${ORTA.asfalt};gM=(texture2D(tAsfaltN,g*.36).xy-.5)*1.15;
	vec3 c=mix(vec3(.165,.138,.122),vec3(.2,.166,.143),n3.g)*t1*mix(vec3(1.),t2,.7)*(.8+.4*n2.g);
	float ck=smoothstep(.55,.66,n3.a*.55+n2.g*.45);if(ck>.01){vec3 t3=texture2D(tCatlak,g*.27).rgb/${ORTA.catlak};c=mix(c,vec3(.135,.112,.1)*t3,ck*.85);gM=mix(gM,(texture2D(tCatlakN,g*.27).xy-.5)*1.5,ck);}
	// yamalar ve zift dolgulu enine çatlaklar
	float bo=vY.y/17.,bk=floor(bo),bh=h11(bk+3.);c*=mix(.86,1.12,bh);float cz=abs((fract(bo)-.5)*17.+(n2.a-.5)*3.+(n1.g-.5)*.35);c=mix(c,vec3(.03,.026,.025),(1.-smoothstep(.02,.05+w,cz))*step(.35,bh)*.85*(1.-smoothstep(30.,80.,wL)));
	float iz=exp(-pow((a-1.7)/1.3,2.))*(.55+.5*n1.g);c*=1.-.32*iz;gR=.9-.12*iz;
	float L=smoothstep(W-.42-w,W-.42+w,a)*(1.-smoothstep(W-.2-w,W-.2+w,a))*smoothstep(.22,.42,n1.g+.12);c=mix(c,vec3(.66,.62,.55)*(.8+.3*n1.g),L*.85);
	float oc=(1.-smoothstep(.07,.07+w,a))*step(fract(vY.y/9.),.42)*smoothstep(.25,.5,n1.g+.1);c=mix(c,vec3(.6,.36,.07)*(.75+.4*n1.g),oc*.75);
	// kum: kenardan dalga dalga girer, yer yer şerit boyunca birikir, incesi rüzgârla süzülür
	vec2 gN2;vec3 km=colK(g,wL,gN2);float gi=texture2D(uNz,vec2(vY.y*.021,vY.x*.05+.2)).g,ku=smoothstep(.0,1.,(a-W+1.5*gi*1.6+.55*(n1.g-.5))/1.1);ku=max(ku,smoothstep(.6,.76,n2.g*.45+gi*.5+.1*n1.g-.02*(W-a))*.82);
	vec2 rz=vec2(dot(g,vec2(.93,.37)),dot(g,vec2(-.37,.93)));float su=texture2D(uNz,vec2(rz.x*.012-uT*.11,rz.y*.085)).g*.6+texture2D(uNz,vec2(rz.x*.045-uT*.27,rz.y*.31)).a*.4;su=smoothstep(.56,.8,su)*(.3+.3*n3.a)*step(a,W+.6);
	float kb=smoothstep(W-w,W+w,a)*(1.-smoothstep(W+1.05-w,W+1.05+w,a))*smoothstep(.25,.4,vY.z);c=mix(c,km,ku);c=mix(c,mix(mix(vec3(.6,.56,.5),vec3(.46,.035,.025),step(.5,fract(vY.y/2.6)))*(.7+.45*n1.g),km,smoothstep(.45,.75,n2.g+.25*(n1.g-.4))*.75),kb);c=mix(c,km*1.12,su);gR=mix(gR,1.,max(ku,su));gM=mix(gM,gN2,ku);gR=mix(gR,.75,kb);
	float bs=(1.-smoothstep(.95,1.,abs(vY.y)))*(1.-smoothstep(W-.2,W,a));if(bs>0.){vec2 k=floor(vec2(vY.x/.5,(vY.y+1.)/.5));c=mix(c,mix(vec3(.025),vec3(.72,.7,.66),mod(k.x+k.y,2.))*(.75+.4*n1.g),bs*.92);}
	c*=mix(1.,.5,uWet*.85);gR=mix(gR,.42,uWet);gM*=1.-smoothstep(14.,80.,wL)*.8;diffuseColor.rgb=c;}`,
  ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gM.x,0.,-gM.y,0.)).xyz);',li:'reflectedLight.directSpecular*=.6;'}));

/* sahnenin çizim öncesi kancası bir kez eklenir; oradaki eski iş (şehrin sıralaması) sürer */
let onceF=null,onceK=0;const cizimOnce=f=>{onceF=f;if(onceK)return;onceK=1;const e=sc.onBeforeRender;sc.onBeforeRender=(...a)=>{e?.apply(sc,a);if(a[2]===cam)onceF?.()}};
let kM=null,yM=null,zM=null;
export async function kur(P,y,ara){kM??=kayaMal();yM??=yolMalK(P.W);zM??=colMal();const q={},W2=t=>t;
  /* çölün yüksekliği: yola yakınken yolla aynı, uzakta alçak kum tepeleri; nehir yatağı oyulur */
  const dogal=(x,z,u)=>{const X=x-CX,Zr=z-CZ;P.yakin(x,z,q);const g=3.9+(gur2(X*.013+3,Zr*.013)-.5)*3.4,e=Math.max(Math.abs(X),Math.abs(Zr));let h=lerp(q.y,g,sst(18,80,u))+sst(12,30,u)*((gur2(X*.045,Zr*.045)-.42)*2.6+(gur2(X*.13,Zr*.13)-.5)*.7);return lerp(h,.3,sst(285,318,e))};
  const oy=(x,z,h)=>{const d=nehirU(x-CX,z-CZ);return d<10.5?lerp(1.3,h,sst(6.6,10.4,d)):h},vadi=(x,z,h)=>{const d=nehirU(x-CX,z-CZ);return d<34?Math.min(h,Math.max(SU+.75,lerp(SU+.75,h,sst(11,34,d)))):h};
  const A=araziKur(P,{cx:CX,cz:CZ,boy:640,hucre:4,omuz:1.2,sev:3,tepe:(x,z,u)=>oy(x,z,vadi(x,z,dogal(x,z,u))),zeminM:zM,yolM:yM,bariyer:0,yer:()=>'kum',haritaZemin:'#b8713f',haritaCiz:(c,x0,z0)=>{c.fillStyle='#7d3a1f';for(const M of[IC,DIS]){c.beginPath();cizgiYap(M,P).forEach((p,i)=>c[i?'lineTo':'moveTo'](p.x+CX-x0,p.z+CZ-z0));c.closePath();c.fill()}c.strokeStyle='#3fb3b0';c.lineWidth=11;c.lineCap='round';c.beginPath();NEHIR.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]+CX-x0,p[1]+CZ-z0));c.stroke()}});
  const G=A.g;G.children.forEach(m=>{const p=m.geometry.attributes;if(!p.aR)return;let d=0;const s=p.position;for(let i=0;i<s.count;i++){const y0=s.getY(i),y1=oy(s.getX(i),s.getZ(i),y0);if(y1<y0-.01){s.setY(i,y1);d=1}}if(d)m.geometry.computeVertexNormals()});
  await ara();
  const yer=(x,z)=>A.kare(x+CX,z+CZ);
  const ekle=(L,M=kM,o={})=>{for(const g of L){const m=new T.Mesh(g,M);if(M!==kM)m.layers.set(3);/* ufak eşya yansıma küpüne girmez */m.castShadow=o.golge!==0;m.receiveShadow=true;m.position.set(CX,0,CZ);m.updateMatrix();m.matrixAutoUpdate=false;G.add(m)}};
  const golge=[];
  const raf=[];let sel=null;for(const M of[DIS,IC]){const C=cizgiYap(M,P);for(const c of C)c.b=yer(c.x,c.z);const b=C.reduce((a,c)=>Math.min(a,c.b),99);ekle(kayaDuvar(C,{b,h:M.h+b,kapali:1,raf,gorunmez:c=>c.z<-215||c.x>330}));if(M===DIS)sel=C.reduce((a,c)=>Math.hypot(c.x-SELALE[0],c.z-SELALE[1])<Math.hypot(a.x-SELALE[0],a.z-SELALE[1])?c:a);golge.push([C.filter((c,i)=>i%2===0).map(c=>[c.x+CX-c.nx*2.5,c.z+CZ-c.nz*2.5]),M.h*.5+b]);
    golge.push([C.filter((c,i)=>i%2===0).map(c=>[c.x+CX-c.nx*(2.5+c.dal*10),c.z+CZ-c.nz*(2.5+c.dal*10)]),M.h+b]);await ara()}
  /* tek kuleler ve ufuktaki masa dağlar */
  const kule=(L,sik,kaba)=>{const o=[];L.forEach(([x,z,r,h],i)=>{const C=ornekle(daire(x,z,r,h,i*3.1+1),P,{sik,dal:r<12?.3:clamp(r/45,.45,1),ger:r<12?0:clamp((r-12)/45,.12,1)}),b=kaba?0:Math.min(...C.map(c=>yer(clamp(c.x,-310,310),clamp(c.z,-310,310))));for(const c of C)c.b=b;o.push(...kayaDuvar(C,{b,h:b+h,kapali:1,kaba,parca:400,gorunmez:kaba?c=>c.nx*c.x+c.nz*c.z>.35*Math.hypot(c.x,c.z):null}));if(!kaba)golge.push([C.map(c=>[c.x+CX-c.nx*r*.3,c.z+CZ-c.nz*r*.3]),h+b])});return o};
  ekle(kule(KULE,3.2,0));await ara();{const F=kule(UZAK,14,1),S=[[],[],[],[]];F.forEach((g,i)=>{const [x,z]=UZAK[i];S[(x>0?1:0)+(z>250?2:0)].push(g)});ekle(S.filter(q=>q.length).map(birlesik),kM,{golge:0})}
  /* ufka kadar çöl */
  {const g=new T.RingGeometry(290,2450,72,9);g.rotateX(-Math.PI/2);const p=g.attributes.position,a=new Float32Array(p.count*4).fill(1);for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i)),t=(r-290)/2160,k=(290+2160*t*t)/r;p.setXYZ(i,p.getX(i)*k,1+(gur2(p.getX(i)*k*.006,p.getZ(i)*k*.006)-.5)*7*sst(300,480,r*k),p.getZ(i)*k)}g.computeVertexNormals();g.deleteAttribute('uv');g.setAttribute('aR',new T.BufferAttribute(a,4));const m=new T.Mesh(g,zM);m.position.set(CX,0,CZ);m.updateMatrix();m.matrixAutoUpdate=false;m.receiveShadow=true;m.layers.set(1);m.frustumCulled=false;m.userData.hep=1;G.add(m)}
  /* doğal kemerler: biri boğazın içinde iki duvarı bağlar, öteki çölde tek başına durur */
  const ke=(i,o)=>{const p=yanda(i,0),L=yanda(i,0);ekle([kemer({x:L[0],z:L[1],y:p[2],h:Math.atan2(p[3],p[4]),...o})])};
  ke(hatNo(6,-59),{ac:10.9,yuk:15,ust:27,dis:17,kal:7.5});ke(hatNo(74,-82),{ac:10.9,yuk:20,ust:30,dis:17,kal:3.4});ke(hatNo(-215,18),{ac:12.6,yuk:17,ust:25,dis:21,kal:3.6,acik:1,n:60});
  await ara();golgeKur2(golge,CX,CZ);await ara();
  const E=await esyaKur({sel,raf,P,G,A,yer,ekle,kM,zM,gk,ara,hat,hatNo,yanda,HN,y});
  /* ilk karede her şey bir kez çizilsin: yarışın ortasında gölgelendirici derlenmesin, köşe verisi gitmesin */
  {const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),e=ren.getRenderTarget();let p=null;ren.setRenderTarget(rt);try{p=ren.compileAsync(G,cam,sc)}catch(h){console.warn('kanyon ön derleme',h)}ren.setRenderTarget(e);await Promise.race([p,new Promise(r=>setTimeout(r,9000))]).catch(()=>{});rt.dispose()}
  let ilk=3;G.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;o.userData.kirp=1}});const GR=gorunur(G,HAT);
  /* çizimden hemen önce, kameranın o karedeki yerine göre: kamera başka yere atlayınca bir kare bile boş kalmaz */
  const gorTik=()=>{if(!ilk&&G.visible)GR.tik(cam)};cizimOnce(gorTik);
  return{g:G,y:A.y,zemin:A.zemin,duvar:A.duvar,koy:A.koy,harita:A.harita,isik:E.isik,saat(n,v){gunesGolge();/* boğaz erken kararır: fenerler gün batımında da yolu aydınlatır */U.uLmK.value=Math.max(U.uLmK.value,sst(.14,.4,n)*1.6);E.saat?.(n,v)},tik(dt,c2,yon){if(ilk){kar.value=0;/* menüde yağan kar çölde sürmesin */if(!--ilk)G.traverse(o=>{if(o.userData.kirp)o.frustumCulled=true})}E.tik(dt,c2,yon)},birak(){cizimOnce(null);E.birak?.()},GR}}
/* aynı köşe düzenindeki geometrileri tek parçaya toplar */
export function birlesik(L){const g=new T.BufferGeometry,A={};let nv=0,ni=0;for(const q of L){nv+=q.attributes.position.count;ni+=q.index.count}for(const k in L[0].attributes){const s=L[0].attributes[k].itemSize;A[k]=[new Float32Array(nv*s),s]}const I=new Uint32Array(ni);let v=0,i=0;for(const q of L){for(const k in A)A[k][0].set(q.attributes[k].array,v*A[k][1]);const x=q.index.array;for(let j=0;j<x.length;j++)I[i++]=x[j]+v;v+=q.attributes.position.count;q.dispose()}for(const k in A)g.setAttribute(k,new T.BufferAttribute(A[k][0],A[k][1]));g.setIndex(new T.BufferAttribute(I,1));return g}
