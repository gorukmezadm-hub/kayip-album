/* Kayıp Albüm – hasar: çarpışmanın gücüne ve yerine göre ezilme, kırılan cam ve far, kopup uçan parça, buhar, alarm,
   arabasından inen sürücü, dönüp bakan kalabalık; Formula 1 aracının kanadı ve çizikleri.
   Fiziğin çarpma haberlerini (dinle) kullanır; araba nesnesinin o.has, o.kop, o.camk, o.lam, o.sin alanlarını değiştirir (araba.js çizer).
   hasarKur()      parçaların çizimini hazırlar (trafikBaslat'tan sonra bir kez)
   hasarTik(dt)    her kare
   hasarToparla()  uçan parçaları siler, oyuncunun arabasını yeniler (görev, yarış başı)
   f1Onar()        yalnızca oyuncunun arabası */
import {T,clamp,sc,cam} from './cekirdek.js';
import {zeminY} from './sehir.js';
import {Cisim,ekle,cikar,dinle,OY,aktif} from './fizik.js';
import {A,OYN,aracDinle,olaylar,onarDinle,bosMu,zemin} from './surus.js';
import * as AR from './araba.js';
import * as EF from './efekt.js';
import * as IN from './insan.js';
import * as SES from './ses.js';const {cal}=SES;

const {abs,min,max,exp,random,sign}=Math,hypot=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c),rr=(a,b)=>a+random()*(b-a),v3=new T.Vector3,q4=new T.Quaternion,m4=new T.Matrix4,bir=new T.Vector3(1,1,1);
const uzak=(x,z)=>hypot(x-A.x,z-A.z);
/* uzaklığa göre kısılan ses */
const ses=(ad,g,x,z)=>{const k=g/(1+(uzak(x,z)/16)**2);if(k>.03)cal(ad,min(1,k))};

/* ---------- uçan parçalar ---------- */
const HV={},UC=[],EN=16;
function havuz(k,p){if(!p||!p.geo)return null;if(HV[k])return HV[k];const g=new T.InstancedMesh(p.geo,p.mat,3);g.instanceColor=new T.InstancedBufferAttribute(new Float32Array(9).fill(1),3);g.count=0;g.visible=false;g.castShadow=g.receiveShadow=true;g.frustumCulled=false;g.layers.set(3);if(p.derin)g.customDepthMaterial=p.derin;sc.add(g);return HV[k]={g,p,L:[]}}
export function hasarKur(){for(const t in AR.ARAC)for(let b=0;b<12;b++)try{havuz(t+(1<<b),AR.aracParca?.(t,1<<b))}catch(e){}
  for(const ad of['onkanat','arkakanat','aynaL','aynaR'])try{havuz('f1'+ad,AR.f1Parca?.(ad))}catch(e){}}
function parcaCiz(c){const h=c.hv,i=c.sira;v3.set(c.x,c.y,c.z);q4.set(c.qx,c.qy,c.qz,c.qw);h.g.setMatrixAt(i,m4.compose(v3,q4,bir));h.g.instanceMatrix.needsUpdate=true}
function parcaSil(c){cikar(c);const h=c.hv,i=c.sira,s=h.L.pop();if(s!==c){h.L[i]=s;s.sira=i;parcaCiz(s);h.g.setColorAt(i,s.renk);h.g.instanceColor.needsUpdate=true}h.g.count=h.L.length;h.g.visible=h.L.length>0;const k=UC.indexOf(c);if(k>=0)UC.splice(k,1)}
const beyaz=new T.Color('#fff');
/* gövdeden ayrılan parça: sahibinin hızıyla, dışarı doğru ve dönerek fırlar. dx,dy,dz: araç uzayında itiş yönü */
function firlat(k,p,s,renk,dx,dy,dz,g){const h=havuz(k,p);if(!h)return null;if(h.L.length>=3)parcaSil(h.L[0]);if(UC.length>=EN)parcaSil(UC[0]);
  const R=s.R,[ox,oy,oz]=p.ofs,y=oy-s.cy,x=s.x+R[0]*ox+R[1]*y+R[2]*oz,Y=s.y+R[3]*ox+R[4]*y+R[5]*oz,z=s.z+R[6]*ox+R[7]*y+R[8]*oz,w=1.2+g*.16,X=R[0]*dx+R[1]*dy+R[2]*dz,U=R[3]*dx+R[4]*dy+R[5]*dz,Z=R[6]*dx+R[7]*dy+R[8]*dz,t0=zaman+.45;
  const c=new Cisim({x,y:Y,z,hx:max(.03,p.hx),hy:max(.03,p.hy),hz:max(.03,p.hz),m:p.m||6,sek:.28,sur:.55,ds:.3,hs:.12,yuz:p.m<8?1.25:.6,uyku:0,hv:h,sira:h.L.length,renk:renk||beyaz,dog:zaman,ciz:parcaCiz,ad:p.ses||(p.m>9?'metal':'plastik'),
    vur:b=>zaman<t0&&(b.a===s.kim||b.a?.hv)?'gec':1});c.qx=s.qx;c.qy=s.qy;c.qz=s.qz;c.qw=s.qw;
  c.vx=s.vx*.92+X*w+rr(-.8,.8);c.vy=s.vy*.8+U*w+rr(1.2,2.4)+g*.07;c.vz=s.vz*.92+Z*w+rr(-.8,.8);c.wx=rr(-1,1)*(3+g*.18);c.wy=rr(-1,1)*(3+g*.16);c.wz=rr(-1,1)*(3+g*.18);
  h.L.push(c);UC.push(c);h.g.count=h.L.length;h.g.visible=true;h.g.setColorAt(c.sira,c.renk);h.g.instanceColor.needsUpdate=true;ekle(c);parcaCiz(c);return c}

/* ---------- şehir arabaları ---------- */
let zaman=0;const hasarli=new Set;export const hasarliL=hasarli;
const YON={1:[0,.25,1],2:[0,.25,-1],4:[0,1,.35],8:[0,1,-.4],16:[1,.2,.1],32:[-1,.2,.1],64:[1,.4,-.2],128:[-1,.4,-.2],256:[1,.2,.3],512:[-1,.2,.3],1024:[1,.2,-.3],2048:[-1,.2,-.3]};
function kopar(o,bit,g){if(o.kop&bit)return;o.kop|=bit;const c=o.c,d=YON[bit];if(bit>=256)c.arac.kopuk|=bit>>8;let p=null;try{p=AR.aracParca?.(o.tip,bit)}catch(e){}
  if(p&&uzak(o.x,o.z)<85)firlat(o.tip+bit,p,{R:c.R,cy:c.arac.cy,x:c.x,y:c.y,z:c.z,qx:c.qx,qy:c.qy,qz:c.qz,qw:c.qw,vx:c.vx,vy:c.vy,vz:c.vz,kim:c},o.renk,d[0],d[1],d[2],g)}
const camPatlat=(o,bit,x,y,z,g)=>{if(o.camk&bit)return;o.camk|=bit;const c=o.c;EF.camKir?.(x,y,z,c.vx*.6,c.vy*.4+1,c.vz*.6,bit>2?18:28);ses('cam',.35+g/40,x,z)};
/* araç uzayındaki noktayı dünyaya çevir */
const dun=(c,lx,ly,lz)=>{const R=c.R,y=ly-c.arac.cy;v3.set(c.x+R[0]*lx+R[1]*y+R[2]*lz,c.y+R[3]*lx+R[4]*y+R[5]*lz,c.z+R[6]*lx+R[7]*y+R[8]*lz);return v3};
/* c arabasına (px,py,pz) noktasından n yönünde, hız değişimi dv m/s olan bir darbe geldi */
function darbeAl(c,px,py,pz,nx,ny,nz,dv,g){const o=c.o,R=c.R,a=AR.ARAC[o.tip];if(!a)return;const H=o.has||(o.has=new Float32Array(6));
  const rx=px-c.x,ry=py-c.y,rz=pz-c.z,lx=R[0]*rx+R[3]*ry+R[6]*rz,ly=R[1]*rx+R[4]*ry+R[7]*rz,lz=R[2]*rx+R[5]*ry+R[8]*rz,mx=R[0]*nx+R[3]*ny+R[6]*nz,my=R[1]*nx+R[4]*ny+R[7]*nz,mz=R[2]*nx+R[5]*ny+R[8]*nz;
  if(my>.8){// tabanından yere vurdu: ezilme yok
    if(dv>4){EF.kivilcim(px,py+.05,pz,10,.7);ses('metal',dv/26,px,pz)}return}
  hasarli.add(o);H[5]=min(1,H[5]+dv*.035);if(dv<1.3)return;
  const e=clamp((dv-1.1)/15,0,1),ez=mz*mz,ex=mx*mx,ey=my*my,kose=abs(lz)>a.hz*.72&&ex>.3?.45:0,art=(i,k)=>{if(k>.02)H[i]=min(1,max(H[i],k)+min(H[i],k)*.45)};
  const on=mz<0?ez:lz>0?kose:0,ark=mz>0?ez:lz<0?kose:0,sl=mx<0?ex:0,sg=mx>0?ex:0,ust=my<-.3?ey:0;
  art(0,e*on);art(1,e*ark);art(2,e*sl);art(3,e*sg);art(4,e*ust*.9);
  // farlar
  const sol=lx>-.25,sag=lx<.25;if(on>.3&&dv>2.6){if(sol&&!(o.lam&1)){o.lam|=1;v3.copy(dun(c,a.hx*.7,a.cy*.95,a.hz*.96));EF.camKir?.(v3.x,v3.y,v3.z,c.vx*.5,1,c.vz*.5,9)}if(sag)o.lam|=2}if(ark>.3&&dv>2.6){if(sol)o.lam|=4;if(sag)o.lam|=8;v3.copy(dun(c,lx,a.cy,-a.hz*.96));EF.kiymik?.(v3.x,v3.y,v3.z,c.vx*.5,1.2,c.vz*.5,7,'#b3161c','plastik')}
  // camlar
  if(H[0]>.42||ust>.3&&dv>3||on>.3&&dv>8){dun(c,0,a.cy*1.45,a.hz*.3);camPatlat(o,1,v3.x,v3.y,v3.z,dv)}if(H[1]>.45||ust>.4&&dv>5){dun(c,0,a.cy*1.45,-a.hz*.62);camPatlat(o,2,v3.x,v3.y,v3.z,dv)}
  if(H[2]>.3||ust>.4&&dv>4&&lx>0){dun(c,a.hx*.9,a.cy*1.45,0);camPatlat(o,4,v3.x,v3.y,v3.z,dv)}if(H[3]>.3||ust>.4&&dv>4&&lx<0){dun(c,-a.hx*.9,a.cy*1.45,0);camPatlat(o,8,v3.x,v3.y,v3.z,dv)}
  // kopan parçalar
  const s=random();if(on>.3){if(H[0]>.34&&s<.75)kopar(o,1,g);if(H[0]>.62&&s<.5)kopar(o,4,g)}if(ark>.3){if(H[1]>.34&&s<.75)kopar(o,2,g);if(H[1]>.66&&s<.45)kopar(o,8,g)}
  if(sl>.3){if(dv>2)kopar(o,64,g);if(H[2]>.62&&s<.5)kopar(o,16,g)}if(sg>.3){if(dv>2)kopar(o,128,g);if(H[3]>.62&&s<.5)kopar(o,32,g)}
  if(dv>12&&!o.oyn&&abs(ly)<a.cy)for(const [b,x,z] of[[256,1,a.w[0]],[512,-1,a.w[0]],[1024,1,a.w[1]],[2048,-1,a.w[1]]])if(abs(lz-z)<.7&&lx*x>0&&random()<.6){kopar(o,b,g);break}
  if(on>.3&&H[0]>.4)o.duman=max(o.duman||0,H[0]);
  if(o.park&&!o.alarm&&dv>2&&alarmda()<2){o.alarm=9;o.alT=0}}
const alarmda=()=>{let n=0;for(const o of hasarli)if(o.alarm>0)n++;return n};

/* ---------- çarpma haberleri ---------- */
dinle.push((a,b,g,x,y,z,nx,ny,nz)=>{const ma=a.m,mb=b?b.m:1e9,ca=a.arac&&a.o,cb=b?.arac&&b.o;
  if(ca)darbeAl(a,x,y,z,nx,ny,nz,g*(b?mb/(ma+mb):1),g);if(cb)darbeAl(b,x,y,z,-nx,-ny,-nz,g*ma/(ma+mb),g);
  if(!ca&&!cb)return;const d=uzak(x,z);if(d>95)return;// yalnızca araba çarpışmaları; eşyanın sesi nesne.js'te
  const agir=b?min(1,min(ma,mb)/500):1,k=g*agir;if(k<1.4)return;
  if(!b&&ny>.8){if(g>3){ses('metal',g/30,x,z);EF.duman(x,y+.1,z,0,0,'#cbbfae',.9,.3)}return}
  if(EF.darbe)EF.darbe(x,y,z,nx,ny,nz,k);else{EF.kivilcim(x,y,z,min(26,k*1.4),min(1.3,.5+k/26));if(k>8)EF.duman(x,y,z,0,0,'#8d857d',.9,.4)}
  if(b||a!==OY)ses('metal',clamp(k/26,.12,1),x,z);
  if(k>7)IN.kacir?.(x,z,9+k*.4)});

/* ---------- oyuncunun arabası ---------- */
const F1={on:0,arka:0,sol:0,sag:0,ciz:0,kop:0,t:0,deg:0};export const f1Hasar=F1;
const f1Goster=()=>A.f1?.hasar?.(F1.on,F1.arka,F1.sol,F1.sag,F1.ciz);
export function f1Onar(){Object.assign(F1,{on:0,arka:0,sol:0,sag:0,ciz:0,kop:0,t:0,deg:0});for(const ad of['onkanat','arkakanat','aynaL','aynaR'])A.f1?.parca?.(ad,1);f1Goster();oynOnar()}
/* oyuncunun öteki araçları trafikteki arabalar gibi ezilir; tekeri kopmaz, bir süre sonra toparlanır */
function oynOnar(){OYN.has?.fill(0);OYN.kop=OYN.camk=OYN.lam=OYN.duman=0;OYN.c.arac.kopuk=0;hasarli.delete(OYN)}
aracDinle.push(oynOnar);
function oynTik(dt){const H=OYN.has;if(A.ad==='f1'||!H||!hasarli.has(OYN))return;F1.t+=dt;if(F1.t<13)return;if(OYN.kop||OYN.camk||OYN.lam){OYN.kop=OYN.camk=OYN.lam=OYN.duman=0;EF.kivilcim(A.x,A.y+.8,A.z,14,.5)}let s=0;for(let i=0;i<6;i++){H[i]=max(0,H[i]-dt*.12);s+=H[i]}if(!s)oynOnar()}
function f1Kopar(ad,bit,dx,dy,dz,g){if(F1.kop&bit||!A.mesh?.parca)return;F1.kop|=bit;A.mesh.parca(ad,0);let p=null;try{p=AR.f1Parca?.(ad)}catch(e){}if(!p)return;const m=A.mesh,q=m.quaternion,R=new T.Matrix4().makeRotationFromQuaternion(q).elements;
  firlat('f1'+ad,p,{R:[R[0],R[4],R[8],R[1],R[5],R[9],R[2],R[6],R[10]],cy:0,x:m.position.x,y:m.position.y,z:m.position.z,qx:q.x,qy:q.y,qz:q.z,qw:q.w,vx:A.vx,vy:0,vz:A.vz,kim:OY},null,dx,dy,dz,g);
  EF.kiymik?.(m.position.x+Math.sin(A.h)*2.4*sign(dz||1),A.y+.35,m.position.z+Math.cos(A.h)*2.4*sign(dz||1),A.vx*.7,2,A.vz*.7,16,'#17181c','plastik');ses('plastik',.9,A.x,A.z)}
olaylar.push((ad,o)=>{if(ad==='carp'){const b=o.c,f=o.ad==='araba'?b?b.m/(b.m+OY.m):.45:b?b.m/(b.m+OY.m):1,dv=o.g*f;if(dv<.8)return;if(A.ad!=='f1'){const q=OYN.c,y=o.y??A.y+.6;darbeAl(q,o.x,y,o.z,o.nx||0,0,o.nz||0,dv*(A.P.m>5000?.5:.7),o.g);F1.t=0;if(o.g>9&&!b)IN.kacir?.(o.x,o.z,10);return}const s=Math.sin(A.h),c=Math.cos(A.h),mx=(o.nx||0)*c-(o.nz||0)*s,mz=(o.nx||0)*s+(o.nz||0)*c,dx=o.x-A.x,dz=o.z-A.z,lz=dx*s+dz*c,e=clamp((dv-1)/20,0,1);
    F1.ciz=min(1,F1.ciz+dv*.02);const art=(k,v)=>{F1[k]=min(1,max(F1[k],v)+min(F1[k],v)*.4)};if(mz<-.35||lz>1.9&&mz<-.05)art('on',e*max(.5,-mz));if(mz>.35)art('arka',e*mz);if(mx<-.35)art('sol',e*-mx);if(mx>.35)art('sag',e*mx);
    if((mz<-.45||lz>1.9&&mz<-.12)&&dv>7.5)f1Kopar('onkanat',1,mx*.6,.55,-.35,o.g);if(mz>.5&&dv>9)f1Kopar('arkakanat',2,0,.6,-.6,o.g);if(mx<-.5&&dv>3)f1Kopar('aynaL',4,.8,.5,0,o.g);if(mx>.5&&dv>3)f1Kopar('aynaR',8,-.8,.5,0,o.g);F1.t=0;F1.deg=1;if(o.g>9&&!b)IN.kacir?.(o.x,o.z,10)}
  else if(ad==='enkaz')enkaz(o.o);else if(ad==='in'&&o.g>7){F1.ciz=min(1,F1.ciz+.06);F1.deg=1}});

/* ---------- arabasından inen sürücü ---------- */
const INEN=[];const surucuGit=k=>{IN.surucuSil?.(k.kisi);k.o.inen=0;INEN.splice(INEN.indexOf(k),1)};
function enkaz(o){if(!IN.surucuKoy||o.inen||INEN.length>=3||uzak(o.x,o.z)>70||o.c.R[4]<.8)return;const a=AR.ARAC[o.tip],s=Math.sin(o.h),c=Math.cos(o.h);
  for(const [lx,lz] of[[1.05,.35],[1.15,-1.3],[-1.05,.35],[-1.15,-1.3]]){const X=lx*(a.hx+.75)/1.05,x=o.x+c*X+s*lz,z=o.z-s*X+c*lz;if(!bosMu(x,z,.35)||zemin(x,z)==='su'||hypot(x-A.x,z-A.z)<2.6)continue;const kx=o.x+c*sign(lx)*(a.hx+.1)+s*lz,kz=o.z-s*sign(lx)*(a.hx+.1)+c*lz;
    const kisi=IN.surucuKoy({x,z,h:Math.atan2(A.x-x,A.z-z),x0:kx,z0:kz,y:zeminY(x,z)});if(kisi){o.inen=1;INEN.push({o,kisi})}return}}
onarDinle.push(o=>{hasarli.delete(o);const k=INEN.find(k=>k.o===o);if(k)surucuGit(k)});

/* metal yola sürtünürken: açık renkli kazıma izi ve kıvılcım; döndürdüğü sayı sesin gücü */
const kazi=(s,x,y,z,c,v,en)=>{if(x<-197.5){s.v=0;return}EF.cizikIz?.(s,x,y,z,Math.atan2(c.vx,c.vz),en,clamp(.25+v*.03,.3,.85))};
const METAL={direk:1,metal:1,teneke:.6};
function metalKay(c,dt){const k=METAL[c.n?c.n.tur.ses:c.ad],n=c.nok,v=hypot(c.vx,c.vz);if(!k||c.m<5||v<2.5||c.x<-197.5||uzak(c.x,c.z)>55||!n){if(c.kazL)c.kazL.v=0;return 0}
  // yere değen köşelerden biri
  let q=-1,X,Z,Y;for(let t=0;t<4&&q<0;t++){const i=t?3*(random()*n.length/3|0):c.kazN||0,R=c.R;if(i>=n.length)continue;X=c.x+R[0]*n[i]+R[1]*n[i+1]+R[2]*n[i+2];Z=c.z+R[6]*n[i]+R[7]*n[i+1]+R[8]*n[i+2];Y=zeminY(X,Z);if(c.y+R[3]*n[i]+R[4]*n[i+1]+R[5]*n[i+2]<Y+.05)q=i}
  const s=c.kazL??={};if(q<0){s.v=0;return 0}if(q!==c.kazN){s.v=0;c.kazN=q}kazi(s,X,Y,Z,c,v,c.m>40?.1:.05);if(random()<dt*26*k*min(1,v/9))EF.kivilcim(X,Y+.04,Z,c.m>40?4:2,min(1,v/16));return k*min(1,c.m/60)*min(.7,v/18)}

/* ---------- her kare ---------- */
let st=0;const izL=new Map;
export function hasarTik(dt){zaman+=dt;st+=dt;let sur=0;
  for(const o of hasarli){const c=o.c,d=uzak(o.x,o.z);if(o.gizli||d>90)continue;
    if(o.alarm>0){o.alarm-=dt;o.alT-=dt;o.sin=3;if(o.alT<=0){o.alT=3;ses('alarm',.5,o.x,o.z)}if(o.alarm<=0){o.alarm=-1;o.sin=0}}
    if(o.duman>.35){const p=dun(c,0,AR.ARAC[o.tip].cy*1.25,AR.ARAC[o.tip].hz*.68);if(o.duman>.78)(EF.karaDuman||yedekD)(p.x,p.y,p.z,clamp((o.duman-.6)*1.6,.2,1));else EF.buhar?.(p.x,p.y,p.z,clamp(o.duman*1.2,.3,1));if(o.durum===2||c.uyku)o.duman=max(.3,o.duman-dt*.012)}}
  // savrulan ağır şeylerin önünden insanlar çekilsin
  if(IN.kacin)for(const c of aktif)if(c.m>20&&c.vx*c.vx+c.vz*c.vz>6)IN.kacin(c.x,c.z,c.vx,c.vz,c.bir*.8);
  for(const c of aktif){const o=c.o;if(!c.arac){sur=max(sur,metalKay(c,dt));continue}if(!o)continue;const d=uzak(c.x,c.z);if(d>70)continue;const v=hypot(c.vx,c.vz),R=c.R;
    if(R[4]>.5&&c.arac.yerde>1&&v>2.5){// kayan araba: lastik izi ve dumanı
      const vy=abs(c.vx*R[0]+c.vz*R[6]);let L=izL.get(o);if(!L)izL.set(o,L=[{},{},{},{}]);const kay=vy>2||c.arac.fren>.6&&v>6;for(let i=0;i<4;i++){const s=L[i],ek=o.kop&(256<<i);if(!kay&&!ek){s.v=0;continue}const a=AR.ARAC[o.tip],p=dun(c,(i%2?-1:1)*a.iz,0,i<2?a.w[0]:a.w[1]),y=zeminY(p.x,p.z);if(p.y-y>.25){s.v=0;continue}if(ek){kazi(s,p.x,y,p.z,c,v,.13);if(random()<dt*30)EF.kivilcim(p.x,y+.05,p.z,3,min(1,v/16));sur=max(sur,min(.7,v/20));continue}/* tekeri kopan köşe yola sürtünür */EF.iz(s,p.x,y,p.z,Math.atan2(c.vx,c.vz),.2,clamp(.12+vy*.05+v*.008,.1,.5));if(i>1&&random()<dt*26)(EF.lastikDuman||yedekL)(p.x,y,p.z,c.vx*.2,c.vz*.2,clamp(vy*.06+.12,.1,.6))}}
    else{const L=izL.get(o);if(L)for(const s of L)s.v=0}
    if(R[4]<.55&&v>2&&c.y-zeminY(c.x,c.z)<1.35){sur=max(sur,min(1,v/16)/(1+(d/18)**2));if(random()<dt*34){const p=dun(c,rr(-.7,.7),AR.ARAC[o.tip].cy*(R[4]<-.3?1.9:1),rr(-1.6,1.6));EF.kivilcim(p.x,zeminY(p.x,p.z)+.06,p.z,4,min(1,v/18))}
      const a=AR.ARAC[o.tip],K=c.kazL??=[{},{}],ta=R[4]<-.3;for(let i=0;i<2;i++){const p=dun(c,ta?(i?-.5:.5)*a.hx:(R[3]>0?-1:1)*a.hx,ta?a.cy*1.9:a.cy*(i?.7:1.3),(i?-.4:.35)*a.hz);kazi(K[i],p.x,zeminY(p.x,p.z),p.z,c,v,.16)}}else if(c.kazL)c.kazL[0].v=c.kazL[1].v=0}
  SES.surtme?.(sur);
  oynTik(dt);if(F1.deg){F1.deg=0;f1Goster()}F1.t+=dt;// kanat bir süre sonra yenilenir, çizikler yavaş yavaş silinir
  if(F1.kop&&F1.t>16){F1.kop=0;for(const ad of['onkanat','arkakanat','aynaL','aynaR'])A.f1?.parca?.(ad,1);for(const k of['on','arka','sol','sag'])F1[k]*=.3;f1Goster();EF.kivilcim(A.x+Math.sin(A.h)*2.3,A.y+.4,A.z+Math.cos(A.h)*2.3,10,.4)}else if(F1.t>24&&F1.on+F1.arka+F1.sol+F1.sag>.02&&st>1){for(const k of['on','arka','sol','sag'])F1[k]=max(0,F1[k]-.05);f1Goster()}
  if(st>1){st=0;for(let i=UC.length-1;i>=0;i--){const c=UC[i],d=uzak(c.x,c.z),ar=(c.x-cam.position.x)*Math.sin(A.h)+(c.z-cam.position.z)*Math.cos(A.h)<-2;if(zaman-c.dog>70||d>110||zaman-c.dog>25&&(ar&&d>14||d>60))parcaSil(c)}for(let i=INEN.length-1;i>=0;i--){const k=INEN[i];if(uzak(k.o.x,k.o.z)>100||k.o.durum!==2)surucuGit(k)}for(const o of izL.keys())if(!hasarli.has(o))izL.delete(o)}}
const yedekD=(x,y,z)=>{if(random()<.25)EF.duman(x,y,z,0,0,'#2e2b2a',.7,.4,1.6)},yedekL=(x,y,z,vx,vz,a)=>EF.duman(x,y+.15,z,vx,vz,'#e6e2de',.7,a*.6);
export function hasarToparla(){while(UC.length)parcaSil(UC[0]);for(const k of[...INEN])surucuGit(k);hasarli.clear();izL.clear();f1Onar()}
