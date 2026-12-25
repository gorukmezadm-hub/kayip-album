/* Kayıp Albüm – sürüş: Formula 1 fiziği, çarpışma, şehir trafiği, kamera */
import {T,PI,clamp,lerp,sst,U,cam,son} from './cekirdek.js';
import {RD,HW,ISKELE,zeminY,KY,DN} from './sehir.js';
import {Cisim,ekle,tasi,uyut,kinKoy,uyandir,fizikTik,dinle,ekKutu,kutuHucre,daireHucre,GV,OY} from './fizik.js';
import {yesil,duraklar} from './esya.js';
import {KIR,kirda,P1,kirYol,gecit} from './kir.js';
import {f1Yap,trafikKur,trafik,ARAC} from './araba.js';
import {OLCU} from './arabageo.js';
import {ARACLAR,dinamik,durumYeni} from './dinamik.js';
import {kivilcim,duman,toz,su,iz} from './efekt.js';

export const aci=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ileri = (sin h, cos h); sağa dönünce h azalır */
export const A={x:-176.95,y:0,z:104,h:PI,v:0,vx:0,vz:0,vy:0,ky:0,hava:0,dir:0,gaz:0,fren:0,ers:1,turbo:0,vites:1,devir:.3,kayma:0,yer:'yol',sars:0,egim:0,yat:0,mesh:null,kilit:0,yarisYon:null,yolYon:null,sav:0,geriT:0,geriS:0,geriY:0,hizala:0,/* yarış bölümü: durK bitişten sonraki fren gücü, yarisV kolay sürüşün güvenli hızı, yarisIz izleyeceği yön */durK:0,yarisV:null,yarisIz:0};
export const giris={dir:0,gaz:0,fren:0,turbo:0,korna:0,el:0};
export const ayar={kolay:0,arac:'f1',renk:0};
export const VM=44,VT=57,KMH=6.5;
export const olaylar=[];const olay=(ad,o)=>{if(ad==='carp')yalpala(o.nx||0,o.nz||0,o.g*(o.k??1));for(const f of olaylar)f(ad,o)};
/* çarpınca gövdenin yaylanması: r yana yatma, p burnun dalması (radyan) */
export const yal={r:0,p:0,vr:0,vp:0};
function yalpala(nx,nz,g){if(g<2)return;const s=Math.sin(A.h),c=Math.cos(A.h),q=Math.min(g,34);yal.vr+=(nx*c-nz*s)*q*.16;yal.vp-=(nx*s+nz*c)*q*.1}
function yalTik(dt){const y=yal;if(!(y.r||y.p||y.vr||y.vp))return;const n=Math.ceil(dt/.008),h=dt/n;for(let i=0;i<n;i++){y.vr+=(-150*y.r-6.5*y.vr)*h;y.vp+=(-190*y.p-8*y.vp)*h;y.r=clamp(y.r+y.vr*h,-.2,.2);y.p=clamp(y.p+y.vp*h,-.16,.3)}if(Math.abs(y.r)+Math.abs(y.p)+Math.abs(y.vr)*.1+Math.abs(y.vp)*.1<.002)y.r=y.p=y.vr=y.vp=0}
export function arabaKur(renk,ad,no){A.f1=A.mesh=f1Yap(renk,ad,no,1);return A.mesh}
/* ---------- garaj: oyuncunun seçtiği araç ----------
   F1'in kendi modeli vardır; ötekiler trafikteki biçimlerle çizilir (trafik.oyn). VEK, F1 modelinin yerini tutan boş gövdedir. */
const VEK=new T.Group;VEK.b=new T.Group;VEK.tik=()=>{};const GV0=GV.map(g=>[...g]);
export const OYN={oyn:1,gizli:1,tip:'drift',x:0,y:0,z:0,h:0,q:[0,0,0,1],renk:new T.Color('#fff'),jrk:new T.Color('#c9ccd1'),toh:.37,jr:.3,tek:0,tekA:0,yon:0,fren:0,sin:0,kop:0,camk:0,lam:0,ic:0,sus:[0,0,0,0]};
OYN.c={o:OYN,m:1300,uyku:0,R:new Float64Array(9),x:0,y:0,z:0,vx:0,vy:0,vz:0,qx:0,qy:0,qz:0,qw:1,arac:{cy:.7,kopuk:0,yon:0}};trafik.oyn=OYN;
const SV=durumYeni(),DI={};let eskiY=1;export const aracDinle=[];
export function aracSec(ad,renk){const P=ARACLAR[ad]||ARACLAR.f1,f1=!P.tip,a=f1?null:ARAC[P.tip];A.ad=P.ad;A.P=P;A.f1.visible=f1;A.mesh=f1?A.f1:VEK;OYN.gizli=f1?1:0;eskiY=1;A.vites=1;
  OY.m=P.m;OY.im=1/P.m;OY.iy=f1?1/1700:1/P.Iz;OY.H=f1?1.05:(a.cy+a.hy)*.86;GV.length=0;
  if(f1){GV.push(...GV0.map(g=>[...g]));A.hz=2.3;A.yb=1.9;A.OL=null}else{const o=A.OL=OLCU[P.tip],r=o.W+.02,n=Math.max(4,Math.ceil(a.hz*2/1.3)),s0=o.zf-r*.86,s1=o.zr+r*.86;for(let i=0;i<n;i++)GV.push([lerp(s0,s1,i/(n-1)),i?r:r*.95]);A.hz=a.hz;A.yb=Math.max(1.35,a.hz-.75);OYN.tip=P.tip;OYN.c.m=P.m;OYN.c.arac.cy=a.cy*.86;if(renk)OYN.renk.set(renk)}
  for(const f of aracDinle)f(P);kam.yk=1}
/* gerçek araç hesabı: iki akslı model (dinamik.js). Çarpmanın verdiği dönüş hızı doğrudan araca eklenir, lastikler toplar */
/* parmak kalkınca burnun döneceği yön: şehirde dört ana yön, kırda yolun kendisi */
function duzYon(){if(DN.y||!kirda(A.x,A.z))return aci(Math.round(A.h/(PI/2))*PI/2-A.h);const h=kirYol(A.x,A.z).q.h,e=aci(h-A.h);return Math.abs(e)>PI/2?aci(e+PI):e}
function yeniSurus(dt,hd,gaz,fren,yk){const P=A.P,g=giris,u=A.vx*Math.sin(A.h)+A.vz*Math.cos(A.h),yol=A.yer==='yol',ar=P.arazi||0;if(eskiY){Object.assign(SV,durumYeni());SV.yr=-(A.donus||0);SV.wf=SV.wr=u;eskiY=0}
  SV.vx=A.vx;SV.vz=A.vz;SV.h=A.h;SV.yr=clamp(SV.yr+(A.sav||0),-4,4);A.sav=0;
  if(A.hava){A.h+=SV.yr*dt;SV.yr*=Math.exp(-dt*.5);SV.wf=SV.wr=u;A.ivme=0;A.kayma=0;A.donus=-SV.yr;return}
  // parmak kalkınca yola paralel kalmaya yardım: direksiyonla, arabayı çevirerek değil
  if(Math.abs(hd)<.06&&u>5&&yol&&!g.el&&SV.kr<P.ap){const e=A.yolYon!==null?aci(A.yolYon-A.h):duzYon();if(Math.abs(e)<(A.yolYon!==null?ayar.kolay?1:.6:.27))hd=-clamp((e*1.9-SV.yr*.25)*u/(P.mu*12.5),-.45,.45)}
  if(ayar.kolay&&A.geriT<=0&&Math.abs(hd)>.5&&u>P.vm*.46){gaz=0;fren=.7}
  DI.hd=hd;DI.gaz=gaz;DI.fren=fren;DI.el=g.el?1:0;DI.turbo=A.turbo;DI.tut=(yol?1:lerp(yk.tut,1,.8*ar))*(1-U.uWet.value*(yol?.14:.05));DI.vm=yol?0:yk.vm*(A.yer==='su'?1:1+.4*ar);DI.esc=ayar.kolay?P.ad==='drift'?.5:1:P.ad==='drift'?0:P.ad==='f1'?.6:.3;DI.egim=A.egim;DI.dur=0;
  dinamik(SV,P,DI,dt);A.vx=SV.vx;A.vz=SV.vz;A.h=SV.h;A.donus=-SV.yr;A.ivme=SV.ax;A.dir=clamp(-SV.dl/.5,-1.6,1.6);const k=SV.kr*Math.max(Math.abs(u),6);A.kayma=SV.kr>P.ap*(P.ad==='drift'||g.el||Math.abs(SV.bt)>.16?1.15:2.2)?Math.min(11,k):Math.min(2.3,k*.5)}
/* gövdenin yaylar üstünde yatması: virajda dışa, frende öne; tekerler yerde kalır */
const YS={r:0,p:0,vr:0,vp:0},qE=new T.Euler,qQ=new T.Quaternion,qM=new T.Matrix4;
function oynCiz(dt){const P=A.P,o=OYN,a=ARAC[P.tip],c=o.c,m=VEK,w=P.yay,n=Math.ceil(dt/.01),h=dt/n,yk=eskiY?0:SV.ay,ik=eskiY?A.ivme||0:SV.ax,r1=clamp(yk*P.yatK,-.15,.15),p1=clamp(-ik*P.dalK,-.1,.1);
  for(let i=0;i<n;i++){YS.vr+=((r1-YS.r)*w*w-YS.vr*w*.9)*h;YS.vp+=((p1-YS.p)*w*w-YS.vp*w*.9)*h;YS.r+=YS.vr*h;YS.p+=YS.vp*h}if(!(Math.abs(YS.r)+Math.abs(YS.p)<1))YS.r=YS.p=YS.vr=YS.vp=0;
  const r=YS.r+yal.r*.6,p=YS.p+yal.p*.55;m.position.set(A.x,A.y,A.z);m.rotation.set(A.egim+p,A.h,r,'YXZ');qQ.setFromEuler(m.rotation);o.x=A.x;o.y=A.y;o.z=A.z;o.h=A.h;o.q[0]=c.qx=qQ.x;o.q[1]=c.qy=qQ.y;o.q[2]=c.qz=qQ.z;o.q[3]=c.qw=qQ.w;
  for(let i=0;i<4;i++)o.sus[i]=clamp(a.w[i<2?0:1]*p-(i%2?-1:1)*a.iz*r,-.16,.16);
  const e=qM.makeRotationFromQuaternion(qQ).elements,R=c.R,cy=c.arac.cy;R[0]=e[0];R[1]=e[4];R[2]=e[8];R[3]=e[1];R[4]=e[5];R[5]=e[9];R[6]=e[2];R[7]=e[6];R[8]=e[10];c.x=A.x+e[4]*cy;c.y=A.y+e[5]*cy;c.z=A.z+e[6]*cy;c.vx=A.vx;c.vz=A.vz;
  o.tek=(o.tek+(eskiY?A.v:SV.wf)*dt/a.r)%(PI*200);o.tekA=(o.tekA+(eskiY?A.v:SV.wr)*dt/a.r)%(PI*200);o.yon=eskiY?-A.dir*.3:SV.dl;o.fren=A.fren&&A.v>-.5?1:0;o.ic=kam.mod===2&&!kam.sinema?1:0}
export function koy(x,z,h){Object.assign(A,{x,z,h,geriT:0,geriS:0,sav:0,v:0,vx:0,vz:0,vy:0,hava:0,dir:0,kayma:0,egim:0,v:0,y:zeminY(x,z)});sonGy=A.y;A.gy0=A.y;A.yv=0;kam.yon=h;kam.y=A.y;kam.yk=1;kam.bx=kam.by=0;yal.r=yal.p=yal.vr=yal.vp=0;eskiY=1;A.donus=0;YS.r=YS.p=YS.vr=YS.vp=0;bosalt(x,z)}
/* bir yerin çevresinde gezen arabaları şehrin uzak bir köşesine gönder; kaza yapmış olanlar onarılıp yeniden yola çıkar */
export function bosalt(x,z,r=26){for(const o of gez)if((o.x-x)**2+(o.z-z)**2<=r*r)uzaga(o,x,z,r);for(const o of trafik.liste)if(o.park&&o.oynak&&(o.x-x)**2+(o.z-z)**2<=r*r*4)geriKoy(o)}
/* (x0,z0)-(x1,z1) yolunun g yakınındaki enkazı, savrulmuş arabayı ve devrilmiş eşyayı kaldırır (rampa yolu, görev hedefi) */
export function yolAc(x0,z0,x1,z1,g=4.5){const L2=(x1-x0)**2+(z1-z0)**2||1,yak=(x,z,r)=>{const t=clamp(((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/L2,0,1);return Math.hypot(x0+(x1-x0)*t-x,z0+(z1-z0)*t-z)<g+r};for(const o of trafik.liste)if((o.durum||o.oynak)&&!o.gizli&&yak(o.x,o.z,1.5)){if(o.park)geriKoy(o);else uzaga(o,x0,z0)}for(const f of yolAcDinle)f(yak)}
export const yolAcDinle=[];
/* kamera başka yerdeyken (anı bulununca, finalde) dağılan şehri toplar; arabanın hemen çevresine dokunmaz */
export function tazele(r=9){const uz=(x,z)=>Math.hypot(x-A.x,z-A.z)>r;for(const o of trafik.liste)if((o.durum||o.oynak)&&!o.gizli&&uz(o.x,o.z)&&(!o.park||uz(o.ilk[0],o.ilk[1]))){if(o.park)geriKoy(o);else uzaga(o,A.x,A.z)}for(const f of yolAcDinle)f(uz,1)}
function uzaga(o,x,z,r=26){if(o.kir){for(let k=0;k<40;k++){const s=30+Math.random()*(P1.UZ-60),p=P1.cizgi(s);if(Math.hypot(p.x-A.x,p.z-A.z)<150||Math.hypot(p.x-x,p.z-z)<r+60||gez.some(q=>q!==o&&q.kir&&Math.abs(q.s2-s)<14))continue;onar(o);Object.assign(o,{don:null,plan:null,kd:Math.random()<.5?1:-1,s2:s,v:11,ky:0,dur:0,kor:0,bek:0,on:99,durum:0});o.h=p.h+(o.kd>0?0:PI);kirYer(o,0);return 1}return 0}for(let k=0;k<60;k++){const i=Math.floor(Math.random()*6),j=Math.floor(Math.random()*6),d=Math.floor(Math.random()*4);if(!var2(i+DV[d][0],j+DV[d][1])||rampaV&&rampaD(i,j,d))continue;const s=15+Math.random()*38,[X,Z]=nokta(i,j,d,s);if(Math.hypot(X-x,Z-z)<r+70||trafik.liste.some(q=>q!==o&&Math.hypot(q.x-X,q.z-Z)<9))continue;onar(o);Object.assign(o,{i,j,d,s,don:null,x:X,z:Z,v:7,ox:0,oz:0,oh:0,kay:0,kayH:0,dur:0,kor:0,bek:0,bekE:0,plan:null,duran:0,on:99,durum:0,h:Math.atan2(DV[d][0],DV[d][1])});serit(o,0);return 1}return 0}

/* ---------- duvarlar ---------- */
export {izgaraKur,ekKutu} from './fizik.js';
export const icinde=(x,z,y=0,p=0)=>{for(const b of kutuHucre(x,z))if(b[4]>y&&x>b[0]-p&&x<b[2]+p&&z>b[1]-p&&z<b[3]+p)return b;return null};
export const bosMu=(x,z,r=1.6)=>{if(icinde(x,z,0,r))return false;for(const d of daireHucre(x,z))if(Math.hypot(d[0]-x,d[1]-z)<d[2]+r)return false;return true};
/* arabanın önü, ortası ve arkası birer daire gibi düşünülür (GV) */
let degdi=0,degX=0,degZ=0,degS=0;function vur(nx,nz,d,s,sert,ad){if(ad!=='araba'){degdi=1;degX=nx;degZ=nz;degS=s>0?1:0}A.x+=nx*d;A.z+=nz*d;if(!eskiY&&ad!=='araba')return vurY(nx,nz,s,sert,ad);A.h+=clamp((nx*Math.cos(A.h)-nz*Math.sin(A.h))*d/(s||1)*.8,-.09,.09);const vn=A.vx*nx+A.vz*nz;if(vn<0){const g=-vn;A.vx-=vn*nx*(1+sert);A.vz-=vn*nz*(1+sert);
    // sürtünme kaybı çarpmanın gücü kadardır (yalayıp geçmek az, dik vurmak çok yavaşlatır); burun duvar boyunca döner
    const t=A.vx*nz-A.vz*nx,k=Math.min(Math.abs(t),.3*g*(1+sert))*Math.sign(t);A.vx-=k*nz;A.vz+=k*nx;const e=-(Math.sin(A.h)*nx+Math.cos(A.h)*nz);if(ad==='duvar'&&s>0&&e>0&&e<.58&&A.v>5)A.h+=Math.sign(Math.cos(A.h)*nx-Math.sin(A.h)*nz)*e*.2;if(g>2.2){A.sars=Math.max(A.sars,Math.min(1,g/20));const q=.9;const x=A.x+Math.sin(A.h)*s-nx*q,z=A.z+Math.cos(A.h)*s-nz*q;if(g>4)kivilcim(x,A.y+.35,z,Math.min(26,g*1.4),Math.min(1.3,.5+g/26));olay('carp',{g,ad,x,y:A.y+.4,z,nx,nz})}}}
function vurY(nx,nz,s,sert,ad){const P=A.P,fx=Math.sin(A.h),fz=Math.cos(A.h),r=GV[0][1],kx=fx*s-nx*r,kz=fz*s-nz*r,rn=kz*nx-kx*nz,vn=A.vx*nx+A.vz*nz+SV.yr*rn;if(vn>=0)return;const g=-vn,q=P.m/P.Iz,jn=(1+sert)*g/(1+rn*rn*q);
  const tx=nz,tz=-nx,rt=kz*tx-kx*tz,vt=A.vx*tx+A.vz*tz+SV.yr*rt,jt=-Math.sign(vt)*Math.min(Math.abs(vt)/(1+rt*rt*q),(ad==='duvar'?.22:.3)*jn);A.vx+=nx*jn+tx*jt;A.vz+=nz*jn+tz*jt;SV.yr=clamp(SV.yr+(rn*jn+rt*jt)*q,-3.2,3.2);
  if(g>2.2){A.sars=Math.max(A.sars,Math.min(1,g/20));const x=A.x+kx,z=A.z+kz;if(g>4)kivilcim(x,A.y+.4,z,Math.min(26,g*1.4),Math.min(1.3,.5+g/26));olay('carp',{g,ad,x,y:A.y+.5,z,nx,nz})}}
function duvarlar(){for(const [s,r] of GV){const x=A.x+Math.sin(A.h)*s,z=A.z+Math.cos(A.h)*s;if(DN.duvar){const q=DN.duvar(x,z,r);if(q)vur(q.nx,q.nz,q.d,s,.1,'duvar');if(!ekKutu.length)continue}
    for(const L of[kutuHucre(x,z),ekKutu])for(const b of L){if(b[4]<A.y+.1)continue;const px=clamp(x,b[0],b[2]),pz=clamp(z,b[1],b[3]);let dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d>r)continue;if(d<1e-4){const e=[x-b[0],b[2]-x,z-b[1],b[3]-z],m=e.indexOf(Math.min(...e));dx=[-1,1,0,0][m];dz=[0,0,-1,1][m];vur(dx,dz,e[m]+r,s,.12,'duvar');return duvarlar2()}vur(dx/d,dz/d,r-d,s,.12,'duvar')}
    for(const q of daireHucre(x,z)){const dx=x-q[0],dz=z-q[1],d=Math.hypot(dx,dz),R=r+q[2]-.18;if(d<R&&d>1e-4&&(A.y<3||DN.y||A.x>200))vur(dx/d,dz/d,R-d,s,.06,'direk')}}}
const duvarlar2=()=>{};
/* iki dairelik başka araç; o: {x,z,h,v}. Çarpmanın gücünü iki arabanın hız farkı belirler, itme eşit ağırlıktaki iki araba arasında bölüşülür; dönen: en büyük yaklaşma hızı (m/s) */
export function carpArac(o,boy,kutle=1){
  let vurdu=0;for(const [s,r] of GV)for(const k of[boy,-boy]){const x=A.x+Math.sin(A.h)*s,z=A.z+Math.cos(A.h)*s,ox=o.x+Math.sin(o.h)*k,oz=o.z+Math.cos(o.h)*k,dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz),R=r+.98;if(d<R&&d>1e-4&&Math.abs(A.y-(o.y||0))<1.4){const fx=Math.sin(o.h),fz=Math.cos(o.h),v=o.v||0,x0=A.vx,z0=A.vz;A.vx-=fx*v;A.vz-=fz*v;vurdu=Math.max(vurdu,.01-(A.vx*dx+A.vz*dz)/d);vur(dx/d,dz/d,(R-d)*kutle,s,.15,'araba');const ix=(A.vx+fx*v-x0)*.5,iz=(A.vz+fz*v-z0)*.5;A.vx=x0+ix;A.vz=z0+iz;o.v=Math.max(0,v-ix*fx-iz*fz)}}
  return vurdu}

/* ---------- oyuncu ---------- */
const izS=[{},{},{},{}];let sonGy=0,ilkVy=0,dumanS=0,savrul=0;
/* yer türüne göre en yüksek hız ve tutuş; yarış kendi lastiğini takabilir: yerAyar({kum:{vm:36,tut:.85}}), yarış bitince yerAyar() */
const YER0={yol:{vm:VM,tut:1},kum:{vm:27,tut:.72},su:{vm:6,tut:1},cim:{vm:25,tut:.66},kar:{vm:41,tut:.76},toprak:{vm:46,tut:.8}};export const YERK={};export const yerAyar=o=>{for(const k in YER0)YERK[k]={...YER0[k],...(o?.[k]||{})}};yerAyar();
export const zemin=(x,z)=>{if(DN.y)return DN.zemin(x,z);if(x>186&&kirda(x,z))return KIR.zemin(x,z);if(x<-197.5&&!(x>ISKELE.x1&&Math.abs(z-ISKELE.z)<(x<-286?16:ISKELE.h)))return x<-233.5?'su':'kum';return'yol'};
/* yarış dünyalarının inişli çıkışlı yolunda düşey hareket (oyuncu ve rakipler): araba yere yapışıktır, inişte kendiliğinden havalanmaz, dipte gömülmez;
   yalnız tepenin arkasında yer, yerçekimi + hızla artan yere basma gücünden daha çabuk alçalırsa havalanır. o: {y,vy,hava}; dönen: >0 iniş hızı, −1 havalandı, 0 */
export function yereBas(o,gy,v,dt){const dy=(gy-(o.gy0??gy))/dt;o.gy0=gy;if(Math.abs(dy)>60){o.y=gy;o.yv=o.vy=o.hava=0;return 0}
  if(o.hava){o.vy-=17.5*dt;o.y+=o.vy*dt;o.hava+=dt;if(o.y>gy)return 0;const g=dy-o.vy;o.y=gy;o.hava=0;o.vy=0;o.yv=dy;return Math.max(0,g)}
  const y0=o.yv??dy;if(v>16&&y0>1&&(dy-y0)/.06<-(17.5+.012*v*v)){o.hava=.001;o.vy=y0*.8;o.y+=o.vy*dt;return -1}
  o.yv=y0+(dy-y0)*Math.min(1,dt/.06);o.y+=dy*dt;o.y+=(gy-o.y)*Math.min(1,dt*26);return 0}
/* hesap bir gün bozulursa araba son sağlam yerinden sürsün */
let iyX=-176.95,iyZ=104,iyH=PI;const v0x=()=>A.vx*Math.sin(A.h)+A.vz*Math.cos(A.h);
/* hesap bozulursa (sayı olmayan değer) yalnız yer değil, biriken bütün değerler de temizlenir; yoksa araba ya da görüntü bir daha geri gelmez */
const sayiOnar=()=>{const b=A.mesh?.b;A.ivme=A.donus=A.turbo=A.sars=0;A.devir=.3;A.ers=1;savrul=ilkVy=dumanS=0;gosF=60;kam.k=1;kam.bx=kam.by=0;if(b){b.rotation.set(0,0,0);b.position.y=0}koy(iyX,iyZ,iyH)};
export function surusTik(dt){if(!Number.isFinite(A.x+A.y+A.z+A.h+A.v+A.vx+A.vy+A.vz+A.egim+A.dir+A.sav+A.ers+A.devir+A.sars+(A.ivme||0)+(A.donus||0)+kam.yon+kam.y+kam.k+kam.bx+kam.by+gosF))sayiOnar();else if(!A.hava){iyX=A.x;iyZ=A.z;iyH=A.h}
  const g=giris,kil=A.kilit;let hd=clamp(g.dir||0,-1,1),gaz=kil?0:g.gaz,fren=kil?A.durK||1:g.fren||(g.el&&eskiY?1:0);
  if(ayar.kolay&&!kil&&!fren)gaz=1;const yk=YERK[A.yer]||YERK.yol,vm0=yk.vm;
  // duvara, ağaca burnundan dayanıp kalan araba kendiliğinden geri çıkıp burnunu yola çevirir (oyun.js: sikisti)
  if(A.geriT>0){if(kil||g.fren)A.geriT=A.geriS=0;else{A.geriT-=dt;A.geriG=(A.geriG||0)+dt;gaz=0;fren=1;g.turbo=g.turbo===2?0:g.turbo;hd=clamp(aci(A.geriY-A.h)*2.4,-1,1);if(A.geriG>.55&&A.v>-.5||A.geriG>.75&&Math.abs(aci(A.geriY-A.h))<.3)A.geriT=0;if(A.geriT<=0)A.geriS=1.1}}
  else{A.geriG=0;if(A.geriS>0){A.geriS-=dt;if(!kil&&!fren&&Math.abs(hd)<.3)hd=clamp(aci(A.geriY-A.h)*1.8,-1,1)}}
  if(A.hizala===2&&A.yarisYon!==null)hd=clamp(aci(A.h-A.yarisYon)*3,-1,1);// yarış bitti: araba çizgiyi kendi izleyerek durur
  else if(A.hizala&&A.yarisYon!==null&&!kil&&A.geriT<=0)hd=clamp(hd*.25-aci(A.yarisYon-A.h)*4,-1,1);// yardım: direksiyon çizgiye çeker
  else if(ayar.kolay&&A.yarisV&&!kil&&A.geriT<=0&&v0x()>3)hd=clamp(hd*.8+aci(A.h-A.yarisIz)*(Math.abs(hd)<.15?2:.9),-1,1);// kolay sürüş, yarış bölümü: araba virajı kendi de döner, çocuk yerini seçer
  const yeniH=!(DN.y||kil||A.yarisYon!==null||A.yarisV!==null||A.hizala);if(!yeniH&&!eskiY){eskiY=1;A.dir=clamp(A.dir,-1,1)}if(!yeniH)A.dir+=(hd-A.dir)*Math.min(1,dt*(Math.abs(hd)>Math.abs(A.dir)||hd*A.dir<0?6:9));
  A.turbo=g.turbo&&!kil&&A.ers>.015&&gaz>.1&&A.v>3?1:0;A.ers=clamp(A.ers+dt*(A.turbo?-.2:fren&&A.v>5?.16:.055),0,1);if(!A.turbo&&A.ers<.03&&g.turbo)g.turbo=g.turbo===2?0:g.turbo;
  let w;const fx0=Math.sin(A.h),fz0=Math.cos(A.h);if(yeniH){yeniSurus(dt,hd,gaz,fren,yk);w=A.donus}else{const vm=A.turbo&&A.yer!=='su'&&A.yer!=='cim'?vm0*(A.yer==='yol'?VT/VM:1.18):vm0;let v=A.vx*fx0+A.vz*fz0;
  if(!A.hava){let a=0;if(gaz>0){a=v<vm?gaz*(A.turbo?33:23)*Math.pow(clamp(1-Math.pow(Math.max(v,0)/vm,2.2),0,1),.8):-(v-vm)*1.4;if(v<0)a=30}else if(!fren)a=v>0?-(2.2+v*.17+(ayar.kolay?0:0)):4*(v<-.2?1:0);
    if(fren)a=v>.4?-36*fren:v>-9?-10*fren:0;if(kil&&Math.abs(v)<.5){a=0;v=0}
    // sert virajda kolay sürüş kendiliğinden yavaşlar
    if(ayar.kolay&&A.yarisV){if(v>A.yarisV)a=-Math.min(28,(v-A.yarisV)*9)}else if(ayar.kolay&&Math.abs(hd)>.5&&v>21)a=-26;if(DN.y&&(v>1.5||v<-1.5))a+=12.5*Math.sin(A.egim);/* yarış dünyasında yokuş yavaşlatır, iniş hızlandırır */v+=a*dt;A.ivme=lerp(A.ivme||0,a,Math.min(1,dt*7))}else A.ivme=0;
  const sav=fren&&Math.abs(A.dir)>.35&&v>13;savrul=lerp(savrul,sav?1:0,Math.min(1,dt*(sav?5:2.2)));
  const tut=yk.tut*(A.yer==='yol'?1-U.uWet.value*.1:1),av=Math.abs(v);w=A.dir*Math.min(av/6.1,27*tut/Math.max(av,1))*(1+savrul*.42)*(A.hava?.3:1)*(v<0?-1:1);A.h-=w*dt;A.donus=w;if(A.sav){A.h+=A.sav*dt;A.sav*=Math.exp(-dt*(A.hava?.6:3));if(Math.abs(A.sav)<.02)A.sav=0}// çarpmanın verdiği dönüş
  // yola paralel kalmaya yardım
  if(Math.abs(hd)<.06&&v>5&&!A.hava&&!A.sav&&(A.yer==='yol'||A.yarisYon!==null)){const e=A.yarisYon!==null?aci(A.yarisYon-A.h):A.yolYon!==null?aci(A.yolYon-A.h):duzYon();/* görev yolundayken parmak kalkınca burun okların yönüne döner (yolYon: gorev.js) */if(Math.abs(e)<(A.yarisYon!==null?ayar.kolay?.6:.42:A.yolYon!==null?ayar.kolay?1:.6:.27))A.h+=e*Math.min(1,dt*2.1)}
  const fx=Math.sin(A.h),fz=Math.cos(A.h);let ys=A.vx*fz-A.vz*fx;// yan hız
  const vi=A.vx*fx+A.vz*fz,yeni=v+(vi-(A.vx*fx0+A.vz*fz0))*.35;if(!A.hava){const tg=(A.yer==='kum'||A.yer==='cim'?3.2*yk.tut/.72:lerp(8.5,2.1,Math.max(savrul,Math.min(1,Math.abs(A.sav)*.7))))*(1-U.uWet.value*.25);ys*=Math.exp(-tg*dt);A.vx=fx*yeni+fz*ys;A.vz=fz*yeni-fx*ys}A.kayma=Math.abs(ys)}
  const fx=Math.sin(A.h),fz=Math.cos(A.h);
  degdi=0;A.x+=A.vx*dt;A.z+=A.vz*dt;duvarlar();
  // yarış bölümünde bariyere takılan yavaş arabanın burnu yola doğru döner: gaza basan çocuk köşede kalmaz
  if(degdi&&A.yarisV!==null&&!kil&&gaz&&A.geriT<=0&&A.v<15){let y=A.yarisIz;if(degS&&Math.sin(y)*degX+Math.cos(y)*degZ<.1){/* yolu da engel kapatıyor: engelin yanından, yola yakın olan yöne */const t=Math.atan2(degZ,-degX),q=Math.abs(aci(t-y))<PI/2?t:t+PI;y=q+clamp(aci(Math.atan2(degX,degZ)-q),-.35,.35)}A.h+=clamp(aci(y-A.h)*2,-1,1)*dt*(ayar.kolay?3:2.2)}
  // dünyanın sınırları
  if(!DN.y){if(A.x<-239&&zemin(A.x,A.z)==='su'){A.x=-239;A.vx=Math.max(0,A.vx)}if(kirda(A.x,A.z)){const x0=A.x,z0=A.z;A.x=Math.min(A.x,960);A.z=clamp(A.z,-372,372);if(A.x<216.5&&!gecit(Math.min(A.x,215.9),A.z))A.x=216.5;/* kırın ucu: araba yavaşça durur */if(A.x!==x0)A.vx*=.2;if(A.z!==z0)A.vz*=.2}else{A.z=clamp(A.z,-218,218);A.x=Math.min(A.x,196)}}
  A.yer=zemin(A.x,A.z);A.v=A.vx*Math.sin(A.h)+A.vz*Math.cos(A.h);
  // yükseklik ve zıplama
  const wO=A.OL?A.OL.w[0]:1.75,wA=A.OL?-A.OL.w[1]:1.85,f2=zeminY(A.x+fx*wO,A.z+fz*wO),r2=zeminY(A.x-fx*wA,A.z-fz*wA),gy=Math.max((f2+r2)/2,Math.min(f2,r2));
  if(DN.y||kirda(A.x,A.z)){if(!DN.y&&!eskiY&&!A.hava&&Math.abs(A.v)>1.5){const e=8.5*Math.sin(A.egim)*dt;A.vx+=fx*e;A.vz+=fz*e}const g2=yereBas(A,gy,A.v,dt);if(A.hava)A.egim+=(clamp(-A.vy*.018,-.24,.26)-A.egim)*Math.min(1,dt*3);else A.egim+=(-Math.atan2(f2-r2,3.6)-A.egim)*Math.min(1,dt*(g2?9:16));if(g2<0)olay('zipla',{v:A.v});else if(g2>2.5){A.sars=Math.min(.8,g2/11);olay('in',{g:g2});for(let i=0;i<7;i++)duman(A.x,A.y+.2,A.z,(i-3)*1.1,(i%3-1)*3,'#d8c9b6',1,.3);kivilcim(A.x-fx*1.8,A.y+.12,A.z-fz*1.8,14,.8)}}
  else if(A.gy0=gy,A.hava){if(kil&&A.durK){/* iskele yarışının bitişindeki rampa: çizgiyi geçen araba havada da yavaşlar, dönme dolaba varmadan iner */const q=1-Math.min(.5,24*A.durK*dt/Math.max(A.v,12));A.v*=q;A.vx*=q;A.vz*=q;A.vy-=7*dt}A.vy-=17.5*dt;A.y+=A.vy*dt;A.egim+=(clamp(-A.vy*.018,-.24,.26)-A.egim)*Math.min(1,dt*3);A.hava+=dt;if(A.y<=gy){A.y=gy;const g2=-A.vy;A.hava=0;A.vy=0;if(g2>2.5){A.sars=Math.min(1,g2/11);olay('in',{g:g2});for(let i=0;i<9;i++)duman(A.x,A.y+.2,A.z,(i-4)*1.1,(i%3-1)*3,'#d8c9b6',1.1,.4);kivilcim(A.x-fx*1.8,A.y+.12,A.z-fz*1.8,18,.9)}}}
  else{const dy=(gy-sonGy)/Math.max(dt,.001);if(gy<A.y-.14&&A.v>9){A.hava=.001;A.vy=clamp(ilkVy,0,13);if(A.vy>3)olay('zipla',{v:A.v})}else{A.y+=(gy-A.y)*Math.min(1,dt*26);A.egim+=(-Math.atan2(f2-r2,wO+wA)-A.egim)*Math.min(1,dt*16)}if(dy>.5)ilkVy=lerp(ilkVy,dy,.5);else ilkVy*=Math.exp(-dt*7)}sonGy=gy;
  // izler, duman, kum, su, taban kıvılcımı
  const hiz=Math.abs(A.v),kay=!A.hava&&(eskiY?hiz>5&&(A.kayma>3.3||fren&&A.v>17||gaz&&A.v<9&&A.v>1&&A.yer==='yol'&&(A.ivme||0)>18):A.kayma>2.4&&(hiz>1||SV.wr>3)),aL=A.OL,izX=aL?aL.W-.13:.8;
  if(!A.hava&&A.yer==='yol'&&kay){const al=clamp(A.kayma/9+(fren?.32:.2),.12,.62)*(1-U.uWet.value*.5);(aL?[[-izX,aL.w[1],aL.cift?.42:.25],[izX,aL.w[1],aL.cift?.42:.25],[-izX,aL.w[0],.22],[izX,aL.w[0],.22]]:[[-.8,-1.85,.36],[.8,-1.85,.36],[-.84,1.75,.26],[.84,1.75,.26]]).forEach(([a,b,e],i)=>{if(i>1&&(eskiY?!fren:SV.kf<A.P.ap*1.3))return void(izS[i].v=0);iz(izS[i],A.x+fz*a+fx*b,zeminY(A.x+fz*a+fx*b,A.z-fx*a+fz*b),A.z-fx*a+fz*b,A.h,e,al)});dumanS+=dt*60;while(dumanS>2){dumanS-=2;for(const a of[-izX,izX])duman(A.x+fz*a-fx*wA,A.y+.2,A.z-fx*a-fz*wA,A.vx*.25,A.vz*.25,U.uNight.value>.6?'#8d8aa0':'#e6e2de',.75,clamp(A.kayma*.035+.1,.1,.34))}}else for(const q of izS)q.v=0;
  if((A.yer==='kum'||A.yer==='toprak')&&hiz>3){dumanS+=dt*60;while(dumanS>1.5){dumanS-=1.5;toz(A.x-fx*1.9,A.z-fz*1.9,A.y,A.vx,A.vz,2)}}if(A.yer==='su'&&hiz>1)su(A.x-fx,A.z-fz);
  if(U.uWet.value>.4&&A.yer==='yol'&&hiz>14&&!A.hava&&Math.random()<dt*26)for(const a of[-.8,.8])duman(A.x+fz*a-fx*2.1,A.y+.15,A.z-fx*a-fz*2.1,A.vx*.45,A.vz*.45,'#aab4d0',.7,.13,.7);
  if(hiz>42&&!A.OL&&!A.hava&&A.yer==='yol'&&Math.random()<dt*(A.turbo?16:5))for(let i=0;i<5;i++)kivilcim(A.x-fx*1.6,A.y+.05,A.z-fz*1.6,3,.55);
  // vites ve devir
  const VS=A.OL?A.P.vites:8,o=clamp(hiz/(A.OL?A.P.vm*1.25:VT),0,1)*(VS+.15),vt=Math.min(VS,Math.floor(o)+1);if(vt!==A.vites){if(vt>A.vites)olay('vites',{});A.vites=vt}const hd2=A.v<-.3?.5:clamp((o-vt+1)*.6+.42-(vt===1?.12:0),.28,1);A.devir+=(Math.max(hd2,kil&&g.gaz?.55+.4*g.gaz:0)-A.devir)*Math.min(1,dt*14);
  A.gaz=gaz;A.fren=fren;A.sars*=Math.exp(-dt*4.2);const m=A.mesh;yalTik(dt);if(A.OL)oynCiz(dt);else{m.position.set(A.x,A.y+Math.abs(yal.r)*.82+Math.max(yal.p*1.75,-yal.p*1.85),A.z);m.rotation.set(A.egim+yal.p,A.h,yal.r,'YXZ');
  const b=m.b,t=performance.now()*.001,gz=hiz/VT;b.rotation.x=lerp(b.rotation.x,-(A.ivme||0)*.0009,dt*8);b.rotation.z=lerp(b.rotation.z,-w*hiz*.0011,dt*8);b.position.y=Math.sin(t*61)*.004*gz+Math.sin(t*37)*.004*gz-.012*gz;m.tik(dt,A.v,-A.dir,fren&&A.v>1,A.turbo)}U.uCar.value.set(A.x,A.y,A.z);U.uFar.value.set(Math.sin(A.h),Math.cos(A.h),sst(.25,.8,U.uNight.value)*(DN.y?.85:.85+1.15*sst(205,250,A.x)))}

/* ---------- trafik ---------- */
const DV=[[1,0],[0,1],[-1,0],[0,-1]],gez=[];export const gezen=gez;
const nokta=(i,j,d,s)=>{const [dx,dz]=DV[d];return[RD[i]+dx*s-dz*3.05,RD[j]+dz*s+dx*3.05]};
const var2=(i,j)=>i>=0&&i<6&&j>=0&&j<6;
export function trafikBaslat(n=54,m=104,yasak=[]){let s=91;const r=()=>(s=(s*16807)%2147483647)/2147483647,dolu=new Set;
  for(let k=0;k<n*8&&gez.length<n;k++){const i=Math.floor(r()*6),j=Math.floor(r()*6),d=Math.floor(r()*4),[dx,dz]=DV[d];if(!var2(i+dx,j+dz))continue;const q=Math.floor(r()*4),an=[i,j,d,q].join();if(dolu.has(an))continue;dolu.add(an);gez.push({gez:1,i,j,d,s:16+q*10.5,v:8,hv:8.5+r()*3.6,h:Math.atan2(dx,dz),x:0,z:0,y:0,itX:0,itZ:0,ox:0,oz:0,dur:0,kor:0,r:r()})}
  if(KIR.y)for(let k=0;k<9;k++){const s=60+k*(P1.UZ-120)/9;gez.push({gez:1,kir:1,kd:k%2?1:-1,s2:s,ky:0,i:5,j:1,d:0,s:59,v:9,hv:9+r()*3.2,h:0,x:0,z:0,y:0,itX:0,itZ:0,ox:0,oz:0,dur:0,kor:0,r:r()})}
  const park=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(const d of[0,1])for(const y of[-1,1])for(let b=21;b<53;b+=6){const [dx,dz]=DV[d];if(!var2(i+dx,j+dz)||r()>.3)continue;const x=RD[i]+dx*b+dz*y*7.32,z=RD[j]+dz*b+dx*y*7.32;if(yasak.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2])||duraklar.some(q=>Math.hypot(q[0]-x,q[1]-z)<9))continue;park.push({x,z,y:0,h:Math.atan2(dx,dz)+(y*(dx?1:-1)>0?0:PI)+(r()-.5)*.04,itX:0,itZ:0})}
  while(park.length>m)park.splice(Math.floor(r()*park.length),1);trafikKur(gez,park);for(const o of park){o.park=1;o.ilk=[o.x,o.z,o.h]}for(const o of trafik.liste)govde(o);trafikTik(.001)}
export let trafikKapali=0;export const trafikAc=v=>{trafikKapali=v?0:1;for(const o of gez){o.gizli=!v;o.c.yok=!v}toparla()};
/* rampa görevi: iskeleye inen cadde (x -180..-108, z 36) boşaltılır, yeni araba girmez; oyuncu koşarken kavşaktan da geçilmez */
let rampaV=0;const rampaD=(i,j,d)=>j===3&&(i===0&&d===0||i===1&&d===2),kosuyor=()=>A.x>-190&&A.x<-84&&Math.abs(A.z-36)<8&&Math.sin(A.h)<-.7;
export function rampaYolu(v){if(v&&!rampaV)for(const o of gez){const p=o.don||o;if(!o.gizli&&(rampaD(p.i,p.j,p.d)||Math.abs(o.z-36)<9&&o.x<-104))uzaga(o,-140,36)}rampaV=v}
/* q arabası (x,z) noktasının r yakınında mı (gövdesi kapsül gibi düşünülür) */
const ekB=q=>q.c?.arac&&ARAC[q.tip]?Math.max(0,ARAC[q.tip].hz-2.3):0;/* uzun aracın yarı boy fazlası */
const dolu=(q,x,z,r,b=q===A?A.yb||1.9:Math.max(1.35,1.35+ekB(q)))=>{const dx=x-q.x,dz=z-q.z;if(dx>8||dx<-8||dz>8||dz<-8)return false;const s=Math.sin(q.h),c=Math.cos(q.h),a=dx*s+dz*c,e=a-clamp(a,-b,b),y=dx*c-dz*s;return e*e+y*y<r*r};
/* o kavşağa bu yoldan girebilir mi: başka arabanın yolu, enkaz, oyuncu, çıkışta birikmiş araba */
const yolN=(D,t)=>{const u=1-t,{p0,p1,p2}=D;if(u<0)return[p2[0]-DV[D.d][0]*u*D.L,p2[1]-DV[D.d][1]*u*D.L];return[u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]},PN=[0,.17,.34,.5,.67,.84,1];
const kavT=(o,D,t)=>o.don===D?(t-D.t)*D.L/Math.max(o.v,4):Math.max(0,59-o.s)/Math.max(o.v,4)+(o.v<4?.6:0)+t*D.L/(D.d===o.d?8:6.2);// yolun t noktasına kaç saniyede varır
function kavsakDolu(o,D){const N=PN.map(t=>yolN(D,t));
  for(const q of gez){if(q===o||q.gizli||q.durum)continue;const Q=q.don||q.plan,kk=Q&&Q.h0!==undefined;if(Q&&(kk?(q.x-N[3][0])**2+(q.z-N[3][1])**2<400:1)){if(!kk&&(Q.i!==D.i||Q.j!==D.j||q.d===o.d))continue;const t0=q.don?Q.t:0,dur=kk||q.don&&q.v<2;for(const t of PN){if(t<t0-.12)continue;const [x,z]=yolN(Q,t),tq=kavT(q,Q,t);for(let k=0;k<7;k++)if((N[k][0]-x)**2+(N[k][1]-z)**2<6.2&&(dur||Math.abs(kavT(o,D,PN[k])-tq)<1.7))return 1}}
    else if(!q.don&&q.i===D.i&&q.j===D.j&&q.d===D.d&&q.s<20&&q.v<1.5)return 1}
  N.push(yolN(D,1+2.6/D.L),yolN(D,1+5.2/D.L));for(const [x,z] of N){if(dolu(A,x,z,2.1))return 1;for(const q of engelL)if(dolu(q,x,z,2))return 1}return 0}
/* kavşaktan sonra gideceği yönü seçer ve yolunu ayırır; yol doluysa 0 */
/* şehir trafiğinden kıra çıkış: iki geçidin kavşağında doğuya dönen araba kır yoluna girer */
const kirSay=()=>{let n=0;for(const q of gez)if(q.kir)n++;return n};
function cik(o){const [dx,dz]=DV[o.d],i=o.kir?5:o.i+dx,j=o.kir?o.j:o.j+dz,sec=[[o.d,.54],[(o.d+1)%4,.27],[(o.d+3)%4,.19]].filter(([d])=>var2(i+DV[d][0],j+DV[d][1])&&!(rampaV&&rampaD(i,j,d)));if(!o.kir&&KIR.y&&i===5&&(j===1||j===4)&&o.d!==2&&kirSay()<13)sec.push([0,.55]);let t=sec.reduce((a,b)=>a+b[1],0)*Math.random(),n=sec[0][0];for(const [d,k] of sec){t-=k;if(t<=0){n=d;break}}
  const p0=o.kir?[o.x,o.z]:nokta(o.i,o.j,o.d,59),p2=nokta(i,j,n,13),k=(p2[0]-p0[0])*dx+(p2[1]-p0[1])*dz,p1=n===o.d?[(p0[0]+p2[0])/2,(p0[1]+p2[1])/2]:[p0[0]+dx*k,p0[1]+dz*k];if(o.kay){p0[0]+=dz*o.kay;p0[1]-=dx*o.kay}const L=n===o.d?Math.hypot(p2[0]-p0[0],p2[1]-p0[1]):(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])+Math.hypot(p2[0]-p1[0],p2[1]-p1[1]))*.82,D={p0,p1,p2,L,t:0,i,j,d:n};if(kavsakDolu(o,D))return 0;o.plan=D;return 1}
/* ---------- arabaların gövdesi ---------- */
/* durum: 0 şeridinde gidiyor, 1 çarpıldı (fizik), 2 enkaz: olduğu yerde kaldı */
function govde(o){const a=ARAC[o.tip],m=a.cy*.86,{hx,hy,hz}=a,u=a.cy+hy-m,g=u*.45,t=.2-m;
  const c=o.c=new Cisim({x:o.x,y:m,z:o.z,h:o.h,hx,hy,hz,my:a.cy-m,m:a.m,sek:.14,sur:.5,ds:.25,hs:.03,o,ciz:arabaCiz,uyudu:c=>{c.o.v=0},nok:[-hx,t,-hz,hx,t,-hz,-hx,t,hz,hx,t,hz,-hx,g-.15,-hz,hx,g-.15,-hz,-hx,g-.15,hz,hx,g-.15,hz,-hx*.72,u,-hz*.55,hx*.72,u,-hz*.55,-hx*.72,u,hz*.25,hx*.72,u,hz*.25],arac:{iz:a.iz,on:a.w[0],ar:a.w[1],cy:m,r:a.r,fren:.75,yon:0,kopuk:0,el:o.park?1:0}});if(o.gez)c.kin=1;ekle(c);o.tek=0;return c}
let dtK=.016;const gp=new T.Vector3;
/* fizikteki gövdenin yerini çizime aktar */
function arabaCiz(c){const o=c.o;c.yer(0,-c.arac.cy,0,gp);o.x=gp.x;o.y=gp.y;o.z=gp.z;(o.q=o.q||[0,0,0,1])[0]=c.qx;o.q[1]=c.qy;o.q[2]=c.qz;o.q[3]=c.qw;o.h=Math.atan2(c.R[2],c.R[8]);o.v=c.vx*c.R[2]+c.vz*c.R[8];{const k=o.v*dtK/c.arac.r;if(o.park){o.tekA=o.tekA??o.tek;o.tek+=k}else o.tek+=k*(c.arac.fren>.6?.15:1)}if(!o.oynak){o.oynak=1;if(o.park)engelL.push(o)}}
/* şeridinde giden arabanın gövdesini yanında götür */
const serit=(o,dt)=>{const c=o.c,vx=dt?(o.x-c.x)/dt:0,vz=dt?(o.z-c.z)/dt:0,q=vx*vx+vz*vz<900;kinKoy(c,o.x,(o.y||0)+c.arac.cy,o.z,o.h,q?vx:0,q?vz:0,0)};
export {serit as govdeKoy};
/* hasarı sil */
export const onar=o=>{o.q=undefined;o.has?.fill(0);o.kop=o.camk=o.lam=o.sin=o.fren=o.alarm=o.duman=0;o.oynak=0;o.y=0;o.c.arac.kopuk=0;o.c.arac.yon=0;o.yon=0;for(const f of onarDinle)f(o)};
export const onarDinle=[];
export function geriKoy(o){onar(o);[o.x,o.z,o.h]=o.ilk;o.y=DN.y?zeminY(o.x,o.z):0;tasi(o.c,o.x,o.y+o.c.arac.cy,o.z,o.h);o.q=undefined;o.oynak=0;o.v=0}
/* yerinden oynamış bütün arabaları onar ve yerine koy (yeni görev, yarış) */
export function toparla(){for(const o of trafik.liste){if(!o.oynak&&!o.durum)continue;if(o.park)geriKoy(o);else uzaga(o,A.x,A.z)}for(const f of toparlaDinle)f()}
export const toparlaDinle=[];

/* ---------- trafik ---------- */
let sira=0,sup=0;const engelL=[];
const dogru=(a,b,s)=>a+clamp(b-a,-s,s);
/* o arabasının şeridinde a metre ileride, kay kadar solda duran bir şey var mı */
function yanDolu(o,a,kay){const [dx,dz]=DV[o.d],[X,Z]=nokta(o.i,o.j,o.d,o.s+a),x=X+dz*kay,z=Z-dx*kay;for(const q of engelL)if(q!==o&&dolu(q,x,z,2.05))return 1;return dolu(A,x,z,2.1)?1:0}
/* çarpılan araba durunca: hafif hasarlıysa kıvrılıp şeridine döner, ağır hasarlıysa enkaz olarak kalır */
function kalk(o){if(o.kir)return kirKalk(o);const c=o.c,top=o.has?Math.max(o.has[0]*1.25,o.has[1]*.8,o.has[2]*.8,o.has[3]*.8,o.has[4]):0;if(c.R[4]<.95||top>.78||o.kop&3840||o.y>.6||Math.max(Math.abs(o.x),Math.abs(o.z))>187)return 0;
  let en=1e9,sec=null;for(let d=0;d<4;d++){const [dx,dz]=DV[d],e=Math.abs(aci(Math.atan2(dx,dz)-o.h));if(e>1.75)continue;for(let k=0;k<6;k++){const yan=dx?(o.z-RD[k])/dx-3.05:-(o.x-RD[k])/dz-3.05;if(Math.abs(yan)>7.5)continue;const t=(dx?o.x:o.z)*(dx||dz)+180,i0=Math.floor(t/72),s=t-i0*72,a=(dx||dz)>0?i0:5-i0;if(a<0||a>4)continue;let i=dx?a:k,j=dx?k:a,s1=s+9+e*4;if(s1<13)s1=13;if(s1>58.5){const I=i+dx,J=j+dz;if(!var2(I+dx,J+dz))continue;i=I;j=J;s1=Math.max(13,s1-72)}const w=Math.abs(yan)+e*3.5;if(w<en){en=w;sec={i,j,d,s1}}}}
  if(!sec)return 0;const {i,j,d,s1}=sec,p2=nokta(i,j,d,s1),p0=[o.x,o.z],L0=Math.hypot(p2[0]-p0[0],p2[1]-p0[1]);
  const D={p0,p1:[(p2[0]-DV[d][0]*L0*.45+o.x+Math.sin(o.h)*L0*.45)/2,(p2[1]-DV[d][1]*L0*.45+o.z+Math.cos(o.h)*L0*.45)/2],p2,L:L0*1.08,t:0,i,j,d,s1,h0:o.h};
  // yolunda bina, ağaç varsa kalkamaz; araba varsa bekler
  for(let k=1;k<=8;k++){let [x,z]=yolN(D,Math.min(1,k/7));if(k>7){x+=DV[d][0]*2.4;z+=DV[d][1]*2.4}if(!bosMu(x,z,.95))return 0;if(dolu(A,x,z,2.1))return -1;for(const q of trafik.liste)if(q!==o&&!q.gizli&&dolu(q,x,z,2))return -1}
  o.don=D;o.plan=null;o.durum=0;o.v=0;o.ox=o.oz=o.oh=o.kay=o.kayH=0;o.d=d;o.fren=0;o.sin=0;serit(o,0);o.q=undefined;return 1}
/* şeridinde önüne çıkana kalan yol; yoksa 99 (dur=1: enkaz) */
function onde(o,fx,fz,q,dur){const dx=q.x-o.x,dz=q.z-o.z;if(dx>24||dx<-24||dz>24||dz<-24)return 99;const il=dx*fx+dz*fz,yn=Math.abs(dx*fz-dz*fx);if(il<.5||yn>3.3)return 99;const ay=Math.sin(q.h)*fx+Math.cos(q.h)*fz;let e;
        if(dur){const p=Math.sqrt(Math.max(0,1-ay*ay));if(il>17||yn>1.95+p*1.3||o.s+il>62)return 99;e=il-9.5}// enkazın gerisinde, çevresinden dolaşacak kadar uzakta durur
        else if(ay<-.25){if(!(q.kay>1.5)||yn>1.95)return 99;e=il-14}// karşıdan şeridine girmiş, enkazın çevresinden dolaşıyor: yol ver
        else{if(il>14||yn>1.95||o.don&&ay<.2&&il>5)return 99;e=il-5.2}return e-ekB(o)-ekB(q)}
const sil=o=>{const dx=o.x-A.x,dz=o.z-A.z,d=dx*dx+dz*dz;return d>21000||d>8100&&dx*Math.sin(kam.yon)+dz*Math.cos(kam.yon)<0};
/* ---------- kır yolunun trafiği ---------- s2: yol boyunca metre, kd: yönü (1: P1'in yönü), ky: şeridinden sapma */
function kirYer(o,dt){const p=P1.cizgi(o.s2),h=o.kd>0?p.h:p.h+PI,e=3.05+(o.ky||0),h1=o.h;o.x=p.x-Math.cos(h)*e;o.z=p.z+Math.sin(h)*e;o.h=dt?h1+aci(h-h1)*Math.min(1,dt*7):h;o.y=zeminY(o.x,o.z);const f=Math.sin(o.h)*1.4,g=Math.cos(o.h)*1.4;o.yun=-Math.atan2(zeminY(o.x+f,o.z+g)-zeminY(o.x-f,o.z-g),2.8);o.yon=dt?lerp(o.yon||0,clamp(aci(o.h-h1)/dt*2.8/Math.max(o.v,2),-.5,.5),Math.min(1,dt*7)):0;serit(o,dt)}
function kirTik(o,dt,k){const ileri=a=>{const p=P1.cizgi(o.s2+a*o.kd),h=o.kd>0?p.h:p.h+PI;return[p.x-Math.cos(h)*3.05,p.z+Math.sin(h)*3.05]};
  if((k+sira)%3===0){o.on=99;for(const a of[5.5,8.5,12,16,21]){const [x,z]=ileri(a+ekB(o));if(dolu(A,x,z,2.2)||engelL.some(q=>q!==o&&dolu(q,x,z,2))||gez.some(q=>q!==o&&q.kir&&!q.durum&&q.kd===o.kd&&dolu(q,x,z,2))){o.on=a-5.5;break}}if(o.on<4&&o.v<1&&Math.hypot(A.x-o.x,A.z-o.z)<14){o.kor+=dt*3;if(o.kor>1.8&&o.r>.35){o.kor=-3-o.r*5;olay('korna',{x:o.x,z:o.z})}}}
  const kal=o.kd>0?P1.UZ-o.s2:o.s2,vm=P1.al(P1.PV,o.s2+o.kd*14);let hv=Math.min(o.hv*1.55,vm*.55);if(kal<40)hv=Math.min(hv,9);if(o.on<17)hv=Math.min(hv,Math.max(0,o.on*1.05));
  /* şehrin kavşağı: ışıkta bekler, yolu boşsa şehir trafiğine katılır */
  if(kal<9.4){o.i=5;o.j=o.kd>0?4:1;o.d=2;o.s=59;hv=0;if(!o.plan&&yesil(1)&&(o.pt=(o.pt||0)-dt)<=0){o.pt=.3;cik(o)}if(o.plan){o.don=o.plan;o.plan=null;o.kir=0;o.yun=0;o.kay=o.kayH=0;o.bek=0;return}}else if(kal<30)hv=Math.min(hv,Math.max(1.6,(kal-9)*.75));
  if(o.v<.3&&hv<.5){o.bek=(o.bek||0)+dt;if(o.bek>16&&sil(o)){o.bek=0;uzaga(o,A.x,A.z);return}}else o.bek=0;
  const v0=o.v;o.v+=clamp(hv-o.v,-14*dt,4*dt);if(o.v<0)o.v=0;o.fren=o.v<v0-1.5*dt||o.v<.2?1:0;o.s2+=o.v*o.kd*dt;o.ky=(o.ky||0)*Math.exp(-dt*Math.min(1.2,o.v*.25));o.tek+=o.v*dt/o.c.arac.r;kirYer(o,dt)}
/* kırda çarpılan araba: hafif hasarlıysa ve yola yakınsa şeridine döner */
function kirKalk(o){const c=o.c,top=o.has?Math.max(o.has[0]*1.25,o.has[1]*.8,o.has[2]*.8,o.has[3]*.8,o.has[4]):0;if(c.R[4]<.95||top>.78||o.kop&3840)return 0;const q=P1.yakin(o.x,o.z),e=aci(q.h-o.h),kd=Math.abs(e)<PI/2?1:-1,sap=Math.abs(kd>0?e:aci(e+PI));if(q.u>9||sap>1||q.s<20||q.s>P1.UZ-20)return 0;const s=q.s,ky=q.yan*kd-3.05;if(dolu(A,o.x,o.z,2.4))return -1;Object.assign(o,{kd,s2:s,ky,v:0,durum:0,don:null,plan:null,fren:0,sin:0,oynak:0});kirYer(o,0);o.q=undefined;return 1}
export function trafikTik(dt){dtK=dt;sup+=dt;if(sup>1){// uzakta kalan enkazı kaldır, oynamış park arabasını yerine koy
    sup=0;engelL.length=0;for(const o of trafik.liste){if(o.gizli||!(o.durum||o.oynak))continue;if(sil(o)&&(o.uz=(o.uz||0)+1)>(o.park?14:7)){o.uz=0;if(o.park)geriKoy(o);else uzaga(o,A.x,A.z);continue}if(!sil(o))o.uz=0;if(o.durum||o.park&&Math.hypot(o.x-o.ilk[0],o.z-o.ilk[1])>.4)engelL.push(o)}}
  if(trafikKapali)return;sira++;
  gez.forEach((o,k)=>{const c=o.c;if(o.kir&&!o.durum&&c.kin){kirTik(o,dt,k);return}if(o.durum||!c.kin){// çarpıldı: sürücü frene basar
      if(!o.durum){o.durum=1;o.dt=0;o.don=o.plan=null;engelL.push(o)}o.dt+=dt;o.fren=1;c.arac.fren=Math.min(1,o.dt*5);if(o.durum===2)return;
      if(c.uyku||o.dt>9||c.vx*c.vx+c.vz*c.vz<.15&&o.dt>1){o.dur+=dt;if(o.dur>1.1+o.r*1.8){const q=kalk(o);if(q>0){const e=engelL.indexOf(o);if(e>=0)engelL.splice(e,1);o.dur=0}else if(!q||o.dur>14){o.durum=2;o.sin=3;olay('enkaz',{o})}}}else o.dur=0;return}
    const fx=Math.sin(o.h),fz=Math.cos(o.h);
    if((k+sira)%3===0){let en=99,duran=0;
      for(const q of gez)if(q!==o&&!q.durum){const e=onde(o,fx,fz,q,0);if(e<en){en=e;duran=0}}
      if(o.don){// kavşakta ya da kalkışta: kendi eğrisinin üstünü yoklar
        const D=o.don;for(const a of[2.6,4.6,7]){const [x,z]=yolN(D,D.t+a/D.L);for(const q of engelL)if(q!==o&&a-2.4<en&&dolu(q,x,z,1.95)){en=a-2.4;duran=1}if(D.h0!==undefined&&a<5)for(const q of gez)if(q!==o&&!q.durum&&!q.gizli&&a-2.4<en&&dolu(q,x,z,1.9))en=a-2.4}if(en<1)en=0}
      else for(const q of engelL){const e=onde(o,fx,fz,q,1);if(e<en){en=e;duran=1}}o.duran=duran;
      const dx=A.x-o.x,dz=A.z-o.z,il=dx*fx+dz*fz;if(il>0&&il<24&&Math.abs(dx*fz-dz*fx)<2.3){const uz=ekB(o)+(A.hz||2.3)-2.3,e=Math.max(il<9+uz?il-7.6-uz:-1,il-14.6-uz);if(e<en){en=e;if(Math.abs(A.v)<1)o.duran=1}// yolda duran oyuncunun da çevresinden dolaşılır
       if(il<17&&o.v<1){o.kor+=dt*3;if(o.kor>1.8&&o.r>.35){o.kor=-3-o.r*5;olay('korna',{x:o.x,z:o.z})}}}o.on=en}
    let hv=o.hv;if(o.don&&o.don.d!==o.d)hv=6.2;if(o.don?.h0!==undefined)hv=4.5;if(o.on<9)hv=Math.min(hv,Math.max(0,o.on*1.15));
    if(!o.don&&o.s>36){const kal=57.5-o.s-ekB(o),ye=yesil(o.d%2?0:1)&&!(rampaV&&o.j+DV[o.d][1]===3&&o.i+DV[o.d][0]<2&&kosuyor());if(!ye&&kal>-1.2){hv=Math.min(hv,Math.max(0,kal*.75));o.plan=null}else{if(ye&&o.s>50)hv=Math.min(hv,8);if(o.s>46){if(o.plan&&o.bek>3){o.plan=null;o.pt=1.5}if(!o.plan&&(o.pt=(o.pt||0)-dt)<=0){o.pt=.3;cik(o)}if(!o.plan)hv=Math.min(hv,Math.max(0,(58.7-o.s)*.9))}}}
    // yolunu kapatan enkazın çevresinden dolaş
    if(!o.don){const [dx,dz]=DV[o.d];if(o.duran&&o.on<6&&o.v<1.5&&!o.kayH){o.bekE=(o.bekE||0)+dt;if(o.bekE>1.6){const gir=k=>{for(let a=1;a<22;a+=1.5)if(yanDolu(o,a,dogru(0,k,a*.55)))return 0;return 1};if(o.s<46&&gir(-1.25)){o.kayH=-1.25;o.kayS=o.s+13;o.bekE=0}/* sağından az kayarak sığıyorsa */else{let bos=1;for(const q of trafik.liste){if(q===o||q.gizli)continue;const a=(q.x-o.x)*dx+(q.z-o.z)*dz,b=(q.x-o.x)*dz-(q.z-o.z)*dx;if(a>-7&&a<30&&b>2.2&&b<8.4)bos=0}const a=(A.x-o.x)*dx+(A.z-o.z)*dz,b=(A.x-o.x)*dz-(A.z-o.z)*dx;if(a>-9&&a<34&&b>2&&b<9)bos=0;if(bos&&o.s<46&&gir(4.9)){o.kayH=4.9;o.kayS=o.s+13;o.bekE=0}else if(o.bekE>9&&sil(o)){o.bekE=0;uzaga(o,A.x,A.z);return}}}}else if(o.kayH&&o.s>o.kayS){let b=1;for(let a=-2;a<13&&b;a+=1.5)if(yanDolu(o,a,dogru(o.kay,0,Math.max(0,a)*.55)))b=0;if(b||o.s>56)o.kayH=0;else o.kayS=o.s+1}}
    else if(o.duran&&o.bek>9&&sil(o)){uzaga(o,A.x,A.z);return}
    if(o.bek>6&&o.duran&&o.on<-3&&engelL.some(q=>dolu(q,o.x,o.z,1.95)||dolu(q,o.x+Math.sin(o.h)*1.4,o.z+Math.cos(o.h)*1.4,1.9))){uyandir(c);return}// üstüne savrulan arabayla iç içe kaldı: fizik ayırsın
    if(o.kayH&&!o.don)hv=yanDolu(o,3.2,dogru(o.kay||0,o.kayH,.6))||yanDolu(o,5,dogru(o.kay||0,o.kayH,1.6))?0:Math.min(Math.max(hv,o.duran&&o.s<54?3.4:0),6.5);
    if(o.dur>0){o.dur-=dt;hv=0}if(o.v<.3&&hv<.5){o.bek=(o.bek||0)+dt;if(o.bek>16&&o.on<4&&!o.duran){o.on=99;hv=5;if(o.bek>18)o.bek=0}}else o.bek=0;
    const v0=o.v;o.v+=clamp(hv-o.v,-15*dt,4.4*dt);o.fren=o.v<v0-1.5*dt||o.v<.2?1:0;const kay0=o.kay||0;o.kay=kay0+clamp((o.kayH||0)-kay0,-dt*Math.min(2.6,o.v*.6),dt*Math.min(2.6,o.v*.6));
    if(o.don){const D=o.don;D.t+=o.v*dt/D.L;const f=Math.sign(aci(Math.atan2(DV[D.d][0],DV[D.d][1])-Math.atan2(DV[o.d][0],DV[o.d][1])));o.sin=D.d===o.d?0:f>0?1:2;if(D.t>=1){o.kay=o.kayH=0;o.i=D.i;o.j=D.j;o.d=D.d;o.s=(D.s1||13)+(D.t-1)*D.L;o.don=null;o.sin=0;o.y=0;if(o.i===5&&o.d===0){o.kir=1;o.kd=o.j===1?1:-1;o.s2=o.j===1?9:P1.UZ-9;o.ky=0;kirYer(o,dt);return}}}else{o.s+=o.v*dt;if(o.s>=59){if(o.plan||cik(o)){o.don=o.plan;o.plan=null;o.kayH=0}else{o.s=59;o.v=0}}}
    let x,z,h;const h1=o.h;if(o.don){const {p0,p1,p2,t,h0}=o.don,u=1-t;x=u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0];z=u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1];h=Math.atan2(u*(p1[0]-p0[0])+t*(p2[0]-p1[0]),u*(p1[1]-p0[1])+t*(p2[1]-p1[1]));if(h0!==undefined){h=h0+aci(h-h0)*Math.min(1,t*4);o.y=zeminY(x,z)}}else{const [dx,dz]=DV[o.d];[x,z]=nokta(o.i,o.j,o.d,o.s);if(o.kay){x+=dz*o.kay;z-=dx*o.kay}h=Math.atan2(dx,dz)+clamp((o.kay-kay0)/Math.max(.02,o.v*dt),-.5,.5)}
    o.x=x;o.z=z;o.h=o.don||o.v<.1?h:h1+aci(h-h1)*Math.min(1,dt*7);const dn=aci(o.h-h1)/Math.max(dt,.001);o.yon=lerp(o.yon||0,clamp(dn*2.8/Math.max(o.v,2),-.55,.55),Math.min(1,dt*7));o.tek+=o.v*dt/c.arac.r;serit(o,dt)})}
/* oyuncunun çarpışması ve bütün katı cisimler */
export function trafikCarp(dt=1/60){OY.acik=1;const s0=A.sav;fizikTik(dt,A);if(A.sav!==s0)A.sav=clamp(s0+(A.sav-s0)*(ayar.kolay?.5:1),-3.4,3.4)}// savrulma çocuğu ters yöne çevirecek kadar büyümez
/* oyuncunun çarpma haberi: sarsıntı ve olay */
dinle.push((a,b,g,x,y,z,nx,ny,nz)=>{if(a!==OY)return;const k=b?.arac?1:Math.min(1,(b?.m||0)/160+.12);if(g>1.6)A.sars=Math.max(A.sars,Math.min(1,g*k/20));olay('carp',{g,ad:b?.arac?'araba':b?.ad||'esya',c:b,x,y,z,nx,ny,nz,k});if(b?.o?.gez&&b.o.r>.3&&!(b.o.vt>performance.now())){b.o.vt=performance.now()+2500;olay('korna',{x:b.o.x,z:b.o.z})}});

/* ---------- kamera ---------- */
export const kam={mod:0,yon:PI,bx:0,by:0,bek:0,sinema:null,karis:0,y:0,k:1,yk:1};
const kp=new T.Vector3,kh=new T.Vector3,ks=new T.Vector3,kq=new T.Vector3,eskiP=new T.Vector3,eskiH=new T.Vector3;let gosF=60,eskiF=60;
function araba(dt){const v=Math.max(0,A.v),g=v/VT,fx=Math.sin(A.h),fz=Math.cos(A.h);let f;
  if(kam.mod===0){const hh=eskiY||A.v<4?A.h:A.h-clamp(SV.bt,-.9,.9)*.42;/* savrulurken kamera arabanın gittiği yöne de bakar */kam.yon+=aci(hh-kam.yon)*(1-Math.exp(-dt*(4.6+g*2.4)/(1+Math.abs(A.sav)*.7)));const y=kam.yon+kam.bx,o=A.OL,uz=o?o.zf-o.zr-4.4:0,yk=o?o.kam||o.A[2]:0,D=(o?6.7+uz*1.15+(yk-1.3)*.9:6.5)+g*1.5+A.turbo*.7,H=(o?1.15+yk*.98:2.1)+g*.25+kam.by*4,hY=o?.5+yk*.5:1.05;kam.y+=((A.y)-kam.y)*(1-Math.exp(-dt*(A.hava?5:12)));let k=1;for(let i=3;i<=10;i++){const t=i/10;const X=A.x-Math.sin(y)*D*t,Z=A.z-Math.cos(y)*D*t;if(icinde(X,Z,H*.9+.4,.35)||DN.kam?.(X,Z)||v<9&&t>.35&&daireHucre(X,Z).some(q=>q[2]>.12&&(q[0]-X)**2+(q[1]-Z)**2<(q[2]+.3)**2)){k=Math.max(.3,t-.12);break}}k=kam.k=kam.yk?k:kam.k+(k-kam.k)*(1-Math.exp(-dt*(k<kam.k?15:3)));kam.yk=0;
    kp.set(A.x-Math.sin(y)*D*k,kam.y+Math.max(.45,H*(1+.1*Math.min(1,(1-k)*5))),A.z-Math.cos(y)*D*k);const il=lerp(3.4,.2,clamp(Math.abs(kam.bx),0,1));kh.set(A.x+fx*il,kam.y+hY-kam.by*.4,A.z+fz*il);f=59+15*Math.pow(g,1.25)+A.turbo*5;cam.near=.25}
  else{const L=kam.mod===1?[1.5,-.95,1.12,14]:[.915,-.1,.84,14],m=A.mesh,o=A.OL,kx=o&&kam.mod===2?o.W*.4:0;if(o){const Q=o.A;if(kam.mod===1){L[0]=Q[2]-.1;L[1]=Q[0]+.12;L[2]=Q[2]-.55}else{L[0]=Q[2]-.21;L[1]=Q[3]-.34;L[2]=Q[2]-.5}}kp.set(kx,L[0],L[1]).applyEuler(m.rotation).add(m.position);kh.set(kx-Math.sin(kam.bx)*-14,L[2]-(kam.mod===2?.35:.2)+kam.by*-6,Math.cos(kam.bx)*L[3]).applyEuler(m.rotation).add(m.position);f=(kam.mod===1?70:76)+9*g+A.turbo*4;cam.near=.11;kam.yon=A.h;kam.y=A.y}
  gosF+=(f-gosF)*Math.min(1,dt*5);return gosF}
export function kameraTik(dt,ham){const v=Math.max(0,A.v);if(kam.bek>0){kam.bek-=dt}else if(v>4){kam.bx*=Math.exp(-dt*3);kam.by*=Math.exp(-dt*3)}
  let f=araba(dt);const S=kam.sinema;if(S){S.t+=ham;const t=clamp(S.t/S.sure,0,1),e=S.duz?t:t*t*(3-2*t);if(S.fn)S.fn(t,ks,kq,ham);else{ks.fromArray(S.p0).lerp(kq.fromArray(S.p1||S.p0),e);const a=S.h0,b=S.h1||S.h0;kq.set(lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e))}kp.copy(ks);kh.copy(kq);f=lerp(S.f0||50,S.f1||S.f0||50,e);cam.near=.25;gosF=f;if(S.t>=S.sure&&!S.bit){S.bit=1;S.son?.()}}
  if(kam.karis>0){kam.karis=Math.max(0,kam.karis-ham/(kam.karisS||1.1));const k=kam.karis*kam.karis*(3-2*kam.karis);kp.lerp(eskiP,k);kh.lerp(eskiH,k);f=lerp(f,eskiF,k)}
  const sr=(kam.mod?.4:1)*(A.sars*.34+(S?0:Math.pow(v/VT,2)*.028)),t=performance.now()*.001;cam.position.set(kp.x+Math.sin(t*47)*sr*.6,kp.y+Math.sin(t*59+1)*sr,kp.z+Math.sin(t*53+2)*sr*.6);cam.lookAt(kh);if(!S)cam.rotateZ(clamp((A.donus||0)*v*.0011,-.05,.05)*(kam.mod?.6:1));if(Math.abs(cam.fov-f)>.01){cam.fov=f}cam.updateProjectionMatrix();
  son.hiz.value=S?0:clamp((v-24)/30,0,1)*.62+A.turbo*.42}
/* kameranın şimdiki yerinden yeni yerine yumuşak geçiş */
export function kamKaris(sure=1.1){eskiP.copy(cam.position);cam.getWorldDirection(eskiH).multiplyScalar(12).add(cam.position);eskiF=cam.fov;kam.karis=1;kam.karisS=sure}
/* yakın yol ekseninde güvenli yer: "arabayı yola koy" */
export function yolaKoy(){if(DN.y){const p=DN.koy(A.x,A.z);koy(p.x,p.z,p.h);return}if(A.x>214.6){const {P,q}=kirYol(A.x,A.z),p=P.cizgi(clamp(q.s,14,P.UZ-14)),h=Math.cos(aci(p.h-A.h))>=0?p.h:p.h+PI,e=P===P1?3.05:0;koy(p.x-Math.cos(h)*e,p.z+Math.sin(h)*e,h);return}const ax=clamp(A.x,-186,186),az=clamp(A.z,-186,186);let en=1e9,x=ax,z=az,h=A.h;for(const r of RD){
  if(Math.abs(ax-r)<en&&(Math.abs(A.z)<186||Math.abs(A.x)>=186)){en=Math.abs(ax-r);h=Math.abs(az)>170?(az>0?PI:0):Math.cos(A.h)>=0?0:PI;x=r+(h?3.05:-3.05);z=clamp(az,-176,176)}
  if(Math.abs(az-r)<en&&Math.abs(A.x)<186){en=Math.abs(az-r);h=Math.abs(ax)>170?(ax>0?-PI/2:PI/2):Math.sin(A.h)>=0?PI/2:-PI/2;z=r+(h>0?3.05:-3.05);x=clamp(ax,-176,176)}}koy(x,z,h)}
