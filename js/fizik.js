/* Kayıp Albüm – fizik: kütlesi, hızı ve dönmesi olan katı cisimler
   Birimler: metre, saniye, kilogram. y yukarı. Cismin yeri ağırlık merkezidir, yönü dördeydir (qx,qy,qz,qw).
   - Durağan dünya: zemin yüksekliği (zeminY), bina kutuları (kutular), ağaç gövdeleri (daireler), geçici engeller (ekKutu).
   - Uyuyan cisimler hiç hesaplanmaz; bir şey çarpınca uyanır, durunca yeniden uyur.
   - Oyuncunun arabası "OY": kendi sürüş hesabı surus.js'te kalır, burada yalnızca çarpışmanın itmesini alır ve verir.

   new Cisim({x,y,z,h, hx,hy,hz, m, sekil:'kutu'|'silindir'|'kure', ...}) → ekle(c)
     hx,hy,hz  yarı ölçüler; kx,kz  çarpışmada kullanılan yarı en/boy farklıysa (şemsiye direği gibi); my kutu ortasının ağırlık merkezine göre yüksekliği (kutu ortası - ağırlık merkezi)
     sek sekme 0..1, sur sürtünme, hs havadaki yavaşlama (1/s), ds dönmenin yavaşlaması (1/s), yuz suda yüzme (>1 yüzer)
     bag  yerine bağlıysa kopması için gereken itme (kg·m/s); bağlıyken duvar gibidir, kopunca c.kop?.(b) çağrılır
     vur(b)  ilk temasta çağrılır: 'gec' dönerse temas yok sayılır, 'kati' dönerse kıpırdamaz, başka değer: olağan çarpışma
             b={c,nx,ny,nz (cisimden vurana), px,py,pz, g kapanma hızı m/s, vx,vy,vz vuranın hızı, m vuranın kütlesi, oyuncu 0/1, a vuran cisim}
     ciz(c)  yeri değişen cisim için her karede bir kez çağrılır (çizim matrisini güncelle)
     uyudu(c), uyandi(c)  isteğe bağlı haberler
     kin:1  yolu başkası tarafından çizilen cisim (şeridinde giden araba): kinKoy ile taşınır, çarpılınca serbest kalıp fizikle hareket eder
     kin:2  yolundan hiç çıkmayan cisim (yarıştaki rakip): çarptığını iter; oyuncusuz:1 ise oyuncuyla çarpışması burada hesaplanmaz
     yok:1  geçici olarak dünyada değil
   dinle.push(f): f(a,b,g,px,py,pz,nx,ny,nz) her yeni çarpışmada bir kez (b null ise durağan dünya); g kapanma hızı */
import {kirda} from './kir.js';
import {clamp} from './cekirdek.js';
import {kutular,daireler,zeminY,ISKELE,DN} from './sehir.js';

export const YER=12.5;
const {abs,sqrt,max,min,exp,floor,PI,sin,cos}=Math,hypot=(a,b,c=0)=>sqrt(a*a+b*b+c*c);// Math.hypot çok yavaştır

/* ---------- durağan dünya ızgarası ---------- */
const HU=24,kI=new Map,dI=new Map,koy=(M,x0,z0,x1,z1,o)=>{for(let i=floor(x0/HU);i<=floor(x1/HU);i++)for(let j=floor(z0/HU);j<=floor(z1/HU);j++){const k=i*1000+j;(M.get(k)||M.set(k,[]).get(k)).push(o)}},BOS=[];
export function izgaraKur(){kI.clear();dI.clear();for(const b of kutular)koy(kI,b[0]-3,b[1]-3,b[2]+3,b[3]+3,b);for(const d of daireler)koy(dI,d[0]-3,d[1]-3,d[0]+3,d[1]+3,d)}
const hucre=(M,x,z)=>M.get(floor(x/HU)*1000+floor(z/HU))||BOS;
export const kutuHucre=(x,z)=>hucre(kI,x,z),daireHucre=(x,z)=>hucre(dI,x,z);
export const ekKutu=[];// yarış bariyerleri gibi geçici engeller

/* ---------- cisim ---------- */
let sayi=0;
export class Cisim{
  constructor(o){this.no=++sayi;this.x=this.y=this.z=0;this.qx=this.qy=this.qz=0;this.qw=1;this.vx=this.vy=this.vz=this.wx=this.wy=this.wz=0;this.hx=this.hy=this.hz=.3;this.my=0;this.m=10;this.sek=.25;this.sur=.6;this.hs=.05;this.ds=.35;this.yuz=1.3;this.uyku=1;this.ut=0;this.bag=0;this.arac=null;this.sekil='kutu';this.son=0;this.hc=null;this.var=0;this.deg=0;this.et=0;this.e0=this.e1=this.e2=this.e3=this.e4=this.e5=0;Object.assign(this,o);
    if(o.h!==undefined){this.qy=sin(o.h/2);this.qw=cos(o.h/2)}const {hx,hy,hz}=this;let m=this.m;this.im=1/m;
    if(this.sekil==='kure'){const i=1/(.4*m*hx*hx);this.ix=this.iy=this.iz=i}
    else if(this.sekil==='silindir'){const r=max(hx,hz);this.iy=1/(.5*m*r*r+1e-4);this.ix=this.iz=1/(m*(3*r*r+4*hy*hy)/12+1e-4)}
    else{this.ix=3/(m*(hy*hy+hz*hz));this.iy=3/(m*(hx*hx+hz*hz));this.iz=3/(m*(hx*hx+hy*hy))}
    if(this.kx===undefined)this.kx=hx;if(this.kz===undefined)this.kz=hz;this.R=new Float64Array(9);
    this.bir=max(.02,sqrt(hx*hx+hy*hy+hz*hz));
    // yere ve duvara değen noktalar (ağırlık merkezine göre)
    if(!this.nok){const n=[],y=this.my;if(this.sekil==='silindir')for(const s of[-1,1])for(let i=0;i<6;i++){const a=i*PI/3;n.push(cos(a)*hx,s*hy+y,sin(a)*hz)}else if(this.sekil==='kutu')for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])n.push(a*hx,b*hy+y,c*hz);this.nok=n}
    donme(this);prizma(this)}
  /* model uzayındaki orijinin (genelde ayak noktası) dünyadaki yeri: çizim için. ox,oy,oz ağırlık merkezinden orijine */
  yer(ox,oy,oz,v){const R=this.R;v.x=this.x+R[0]*ox+R[1]*oy+R[2]*oz;v.y=this.y+R[3]*ox+R[4]*oy+R[5]*oz;v.z=this.z+R[6]*ox+R[7]*oy+R[8]*oz;return v}
}
function donme(c){const {qx:x,qy:y,qz:z,qw:w,R}=c;c.et=0;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y)}
/* cismi saran dik prizma: yatayda yönlü dikdörtgen (fx,fz ileri; L yarı boy, W yarı en), düşeyde H yarı yükseklik */
function prizma(c){const R=c.R,{kx,hy,kz,my}=c;if(c.sekil==='kure'){c.fx=0;c.fz=1;c.L=c.W=c.H=c.hx;c.px=c.x;c.py=c.y;c.pz=c.z;return}
  let fx=R[2],fz=R[8],l=hypot(fx,fz);if(l<.55){fx=R[0];fz=R[6];l=hypot(fx,fz);const t=hypot(R[1],R[7]);if(t>l){fx=R[1];fz=R[7];l=t}}fx/=l;fz/=l;c.fx=fx;c.fz=fz;const sx=fz,sz=-fx;
  c.L=abs(kx*(R[0]*fx+R[6]*fz))+abs(hy*(R[1]*fx+R[7]*fz))+abs(kz*(R[2]*fx+R[8]*fz));c.W=abs(kx*(R[0]*sx+R[6]*sz))+abs(hy*(R[1]*sx+R[7]*sz))+abs(kz*(R[2]*sx+R[8]*sz));c.H=abs(kx*R[3])+abs(hy*R[4])+abs(kz*R[5]);
  c.px=c.x+R[1]*my;c.py=c.y+R[4]*my;c.pz=c.z+R[7]*my}

/* ---------- liste ve uyuyanlar ızgarası ---------- */
export const aktif=[],kinler=[];const UH=12,uI=new Map,ua=(x,z)=>floor(x/UH)*4096+floor(z/UH);
const yatir=c=>{const k=ua(c.x,c.z);c.hc=k;(uI.get(k)||uI.set(k,new Set).get(k)).add(c)},kaldir=c=>{if(c.hc!==null){uI.get(c.hc)?.delete(c);c.hc=null}};
/* dünyaya koy: uyku:1 ise çarpılana kadar durur */
export function ekle(c){if(c.var)return c;c.var=1;donme(c);prizma(c);if(c.kin===2)c.im=c.ix=c.iy=c.iz=c.et=0;if(c.kin){c.uyku=1;kinler.push(c)}else if(c.uyku)yatir(c);else{c.ut=0;aktif.push(c)}return c}
/* çözülmekte olan temaslardan cismi çıkar (çarpma haberi sırasında silinen, taşınan cisim için) */
const birak=c=>{for(let i=0;i<tn;i++){const k=T[i];if(k.a===c||k.b===c)k.mn=k.mu=k.d=k.jn=0}};
/* c yerinden alınınca üstünde uyuyan şeyler havada kalmasın */
const uL=[];function ustuUyansin(c){if(c.kin||c.m<4)return;yakindakiler(c.x,c.z,3.5,q=>{if(q!==c&&!q.bag&&q.m<c.m&&q.py-q.H>c.py-c.H+.2&&q.py-q.H<c.py+c.H+.15&&abs(q.px-c.px)<c.L+q.L&&abs(q.pz-c.pz)<c.L+q.L)uL.push(q)});for(const q of uL)uyandir(q);uL.length=0}
export function cikar(c){if(!c.var)return;ustuUyansin(c);birak(c);c.var=0;c.deg=0;kaldir(c);const k=kinler.indexOf(c);if(k>=0)kinler.splice(k,1);const i=aktif.indexOf(c);if(i>=0)aktif.splice(i,1)}
export function uyandir(c){c.ut=0;if(!c.uyku||!c.var||c.kin===2)return;if(c.kin){c.kin=0;const k=kinler.indexOf(c);if(k>=0)kinler.splice(k,1)}else kaldir(c);c.uyku=0;aktif.push(c);c.uyandi?.(c)}
export function uyut(c){c.vx=c.vy=c.vz=c.wx=c.wy=c.wz=0;if(c.uyku||!c.var)return;c.uyku=1;const i=aktif.indexOf(c);if(i>=0)aktif.splice(i,1);yatir(c);c.deg=1;degisen.push(c);c.uyudu?.(c)}
/* yolu çizilen cismi bu karedeki yerine koy (ağırlık merkezi); gerekirse yeniden yola bağlar */
export function kinKoy(c,x,y,z,h,vx=0,vz=0,wy=0){if(!c.kin){if(c.var){ustuUyansin(c);birak(c)}kaldir(c);const i=aktif.indexOf(c);if(i>=0)aktif.splice(i,1);c.kin=1;c.uyku=1;if(c.var)kinler.push(c)}c.x=x;c.y=y;c.z=z;c.qx=c.qz=0;c.qy=sin(h/2);c.qw=cos(h/2);c.vx=vx;c.vy=0;c.vz=vz;c.wx=c.wz=0;c.wy=wy;donme(c);prizma(c)}
/* cismi elle taşı (eski yerine koyma gibi) */
export function tasi(c,x,y,z,h=0){if(c.var){ustuUyansin(c);birak(c)}if(c.kin){c.kin=0;const k=kinler.indexOf(c);if(k>=0)kinler.splice(k,1)}kaldir(c);const i=aktif.indexOf(c);if(i>=0)aktif.splice(i,1);Object.assign(c,{x,y,z,qx:0,qz:0,qy:sin(h/2),qw:cos(h/2),vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,uyku:1,ut:0});donme(c);prizma(c);if(c.var){yatir(c);c.deg=1;degisen.push(c)}}
const degisen=[];
/* yakındaki uyuyan cisimler */
export function yakindakiler(x,z,r,f){const a=floor((x-r)/UH),b=floor((x+r)/UH),d=floor((z-r)/UH),e=floor((z+r)/UH);for(let i=a;i<=b;i++)for(let j=d;j<=e;j++){const s=uI.get(i*4096+j);if(s)for(const c of s)f(c)}}
export const dinle=[];

/* ---------- itme ---------- */
let gx=0,gy=0,gz=0;// geçici: ters eylemsizlik çarpımı
/* dünya eksenlerindeki ters eylemsizlik, cisim dönmedikçe yeniden hesaplanmaz */
function eylem(c){const R=c.R,{ix,iy,iz}=c,a=R[0]*ix,b=R[1]*iy,d=R[2]*iz,p=R[3]*ix,q=R[4]*iy,s=R[5]*iz;c.e0=R[0]*a+R[1]*b+R[2]*d;c.e1=R[3]*a+R[4]*b+R[5]*d;c.e2=R[6]*a+R[7]*b+R[8]*d;c.e3=R[3]*p+R[4]*q+R[5]*s;c.e4=R[6]*p+R[7]*q+R[8]*s;c.e5=R[6]*R[6]*ix+R[7]*R[7]*iy+R[8]*R[8]*iz;c.et=1}
function tersE(c,x,y,z){if(c.oy){gx=gz=0;gy=y*c.iy;return}if(!c.et)eylem(c);gx=c.e0*x+c.e1*y+c.e2*z;gy=c.e1*x+c.e3*y+c.e4*z;gz=c.e2*x+c.e4*y+c.e5*z}
/* c'ye (x,y,z: merkeze göre kol) noktasından j itmesi ver */
export function it(c,jx,jy,jz,rx=0,ry=0,rz=0){c.vx+=jx*c.im;c.vy+=jy*c.im;c.vz+=jz*c.im;tersE(c,ry*jz-rz*jy,rz*jx-rx*jz,rx*jy-ry*jx);c.wx+=gx;c.wy+=gy;c.wz+=gz}
function etkin(c,rx,ry,rz,nx,ny,nz){const a=ry*nz-rz*ny,b=rz*nx-rx*nz,d=rx*ny-ry*nx;tersE(c,a,b,d);return c.im+(gy*rz-gz*ry)*nx+(gz*rx-gx*rz)*ny+(gx*ry-gy*rx)*nz}

/* ---------- temaslar ---------- */
const T=[];let tn=0;
function temas(a,b,px,py,pz,nx,ny,nz,d,mu,e){let k=T[tn];if(!k)k=T[tn]={};tn++;k.a=a;k.b=b;k.nx=nx;k.ny=ny;k.nz=nz;k.d=d;k.mu=mu;k.ax=px-a.x;k.ay=py-a.y;k.az=pz-a.z;let m=etkin(a,k.ax,k.ay,k.az,nx,ny,nz);if(b){k.bx=px-b.x;k.by=py-b.y;k.bz=pz-b.z;m+=etkin(b,k.bx,k.by,k.bz,nx,ny,nz)}k.mn=1/m;k.jn=k.jt=0;const v=bagil(k);k.vb=v<-1.2?-v*e:0;return v}
let ux=0,uy=0,uz=0;
function bagil(k){const {a,b,ax,ay,az}=k;ux=a.vx+a.wy*az-a.wz*ay;uy=a.vy+a.wz*ax-a.wx*az;uz=a.vz+a.wx*ay-a.wy*ax;if(b){const {bx,by,bz}=k;ux-=b.vx+b.wy*bz-b.wz*by;uy-=b.vy+b.wz*bx-b.wx*bz;uz-=b.vz+b.wx*by-b.wy*bx}return ux*k.nx+uy*k.ny+uz*k.nz}
function coz(k){const {a,b,nx,ny,nz}=k;let v=bagil(k),j=(k.vb-v)*k.mn;const o=k.jn;k.jn=max(0,o+j);j=k.jn-o;if(j){it(a,nx*j,ny*j,nz*j,k.ax,k.ay,k.az);if(b)it(b,-nx*j,-ny*j,-nz*j,k.bx,k.by,k.bz)}
  const but=k.mu*k.jn-k.jt;if(but<=0)return;v=bagil(k);let tx=ux-nx*v,ty=uy-ny*v,tz=uz-nz*v;const l=sqrt(tx*tx+ty*ty+tz*tz);if(l<1e-4)return;tx/=-l;ty/=-l;tz/=-l;let m=etkin(a,k.ax,k.ay,k.az,tx,ty,tz);if(b)m+=etkin(b,k.bx,k.by,k.bz,tx,ty,tz);const q=min(l/m,but);k.jt+=q;it(a,tx*q,ty*q,tz*q,k.ax,k.ay,k.az);if(b)it(b,-tx*q,-ty*q,-tz*q,k.bx,k.by,k.bz)}

/* ---------- oyuncunun arabası ---------- */
export const GV=[[2.35,.82],[1.1,.9],[-.4,.95],[-2,.95]];// önden arkaya daireler: [ileri, yarıçap]
export const OY={oy:1,no:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,m:900,im:1/900,iy:1/1700,h:0,y0:0,acik:0,dx:0,dz:0,uyku:0,arac:null,son:0};

/* ---------- çarpışma bulucular ---------- */
function koseler(p,X,Z){const ax=p.fx*p.L,az=p.fz*p.L,bx=p.fz*p.W,bz=-p.fx*p.W;X[0]=p.px+ax+bx;Z[0]=p.pz+az+bz;X[1]=p.px+ax-bx;Z[1]=p.pz+az-bz;X[2]=p.px-ax-bx;Z[2]=p.pz-az-bz;X[3]=p.px-ax+bx;Z[3]=p.pz-az+bz}
const qX=[0,0,0,0],qZ=[0,0,0,0];
const icKose=(p,q)=>{koseler(p,qX,qZ);for(let i=0;i<4;i++){const u=qX[i]-q.px,w=qZ[i]-q.pz;if(S.n<8&&abs(u*q.fx+w*q.fz)<=q.L+.02&&abs(u*q.fz-w*q.fx)<=q.W+.02){S.X[S.n]=qX[i];S.Z[S.n++]=qZ[i]}}};
/* iki prizma: en az iç içe geçen eksen; normal b'den a'ya. Sonuç S'de */
const S={nx:0,ny:0,nz:0,d:0,n:0,X:[0,0,0,0,0,0,0,0],Z:[0,0,0,0,0,0,0,0],y:0};
function prizmaCift(a,b){const dx=a.px-b.px,dz=a.pz-b.pz,dy=a.py-b.py,ov=a.H+b.H-abs(dy);if(ov<=0)return 0;let en=1e9,ex=0,ez=0;
  for(let i=0;i<4;i++){const p=i<2?a:b,x=i%2?p.fz:p.fx,z=i%2?-p.fx:p.fz,u=dx*x+dz*z,r=a.L*abs(a.fx*x+a.fz*z)+a.W*abs(a.fz*x-a.fx*z)+b.L*abs(b.fx*x+b.fz*z)+b.W*abs(b.fz*x-b.fx*z),o=r-abs(u);if(o<=0)return 0;if(o<en-.001){en=o;const s=u<0?-1:1;ex=x*s;ez=z*s}}
  const ust=ov<en&&ov<.5;S.n=0;icKose(a,b);icKose(b,a);
  if(!S.n){// kenarlar kesişiyor: iki merkezin arasındaki nokta
    const t=(b.L+b.W)/(a.L+a.W+b.L+b.W);S.X[0]=b.px+dx*t;S.Z[0]=b.pz+dz*t;S.n=1}
  if(ust){S.nx=S.nz=0;S.ny=dy<0?-1:1;S.d=ov;S.y=dy<0?a.py+a.H:b.py+b.H}else{S.nx=ex;S.ny=0;S.nz=ez;S.d=en;const alt=max(a.py-a.H,b.py-b.H),us=min(a.py+a.H,b.py+b.H);S.y=min((alt+us)/2,alt+.62)}return 1}
/* daire (x,z,r) ile prizma: normal prizmadan daireye */
function daireP(x,z,r,p){const u=x-p.px,w=z-p.pz,a=u*p.fx+w*p.fz,b=u*p.fz-w*p.fx,ca=clamp(a,-p.L,p.L),cb=clamp(b,-p.W,p.W);let na=a-ca,nb=b-cb,l=hypot(na,nb);if(l>=r)return 0;if(l<1e-4){const ea=p.L-abs(a),eb=p.W-abs(b);if(ea<eb){na=a<0?-1:1;nb=0;S.d=r+ea}else{na=0;nb=b<0?-1:1;S.d=r+eb}}else{na/=l;nb/=l;S.d=r-l}S.nx=na*p.fx+nb*p.fz;S.nz=na*p.fz-nb*p.fx;S.ny=0;S.X[0]=p.px+ca*p.fx+cb*p.fz;S.Z[0]=p.pz+ca*p.fz-cb*p.fx;S.n=1;return 1}

let zaman=0;
const haber=(a,b,g,x,y,z,nx,ny,nz)=>{if(g<1)return;const s=b&&b.son>a.son?b:a;if(zaman-s.son<.09&&g<(s.sonG||0)*1.4&&!(b&&b.arac&&(a.arac||a.oy)&&s.es!==(s===a?b:a)))return;/* az önce başkasına çarpan arabanın ikinci arabaya vuruşu da sayılır */a.son=zaman;a.sonG=g;a.es=b;if(b){b.son=zaman;b.sonG=g;b.es=a}for(const f of dinle)f(a,b,g,x,y,z,nx,ny,nz)};
const BI={};
/* a vuran (uyanık), c vurulan (uyuyor olabilir): çarpışma sürecek mi? 0: yok say, 1: c hareketli, 2: c duvar gibi */
function karar(a,c,nx,ny,nz,px,py,pz,s){// n: c'den a'ya
  const vx=a.vx-c.vx,vy=a.vy-c.vy,vz=a.vz-c.vz,g=-(vx*nx+vy*ny+vz*nz);
  if(c.vur&&!(c.vt>zaman)){Object.assign(BI,{c,a,nx,ny,nz,px,py,pz,g,vx:a.vx,vy:a.vy,vz:a.vz,m:a.m,oyuncu:a.oy||0,s});const r=c.vur(BI);if(r==='gec')return 0;if(r==='kati')return 2}
  if(c.bag){const M=1/(a.im+c.im),J=g*M*(a.oy?2:1);if(J<c.bag)return 2;const b=c.bag;c.bag=0;const k=min(.5,b*.6/max(1,a.m*max(1,hypot(a.vx,a.vz))));a.vx*=1-k;a.vz*=1-k;Object.assign(BI,{c,a,nx,ny,nz,px,py,pz,g,vx:a.vx,vy:a.vy,vz:a.vz,m:a.m,oyuncu:a.oy||0,s});c.kop?.(BI)}
  if(a.kin===1&&c.m>200&&(g>1.5||S.d>.12))uyandir(a);
  if(c.uyku&&c.kin!==2){const k=a.m/(a.m+c.m);if(a.oy&&(g>.06||a.vx*a.vx+a.vz*a.vz>.01)||g*k>.17||k>.15&&vx*vx+vy*vy+vz*vz>.16)uyandir(c);else return 2}return 1}

function oyuncuCarp(c){if(!c.var||c.py-c.H>OY.y0+(OY.H||1.05)||c.py+c.H<OY.y0+.04)return;const fx=sin(OY.h),fz=cos(OY.h),R=c.L+c.W+4;if(abs(c.px-OY.x)>R||abs(c.pz-OY.z)>R)return;
  for(let i=0;i<GV.length;i++){const s=GV[i][0],r=GV[i][1],x=OY.x+fx*s,z=OY.z+fz*s;if(!daireP(x,z,r,c))continue;let nx=S.nx,nz=S.nz,ny=0,d=S.d,py=clamp(i?.46:.3,c.py-c.H-OY.y0,c.py+c.H-OY.y0)+OY.y0,px=S.X[0],pz=S.Z[0];
    // alçak ve eğimli burun, hafif şeyleri yukarı savurur
    const hz=hypot(OY.vx,OY.vz),k=c.arac?(i<2?.1:.03)*min(1,hz/30):c.sekil==='kure'?.5:c.m<90?.34*min(1,hz/14):.12;if(k&&hz>4&&(OY.vx*nx+OY.vz*nz)<-2){ny=-k;const l=1/sqrt(1+k*k);nx*=l;nz*=l;ny*=l}
    const q=karar(OY,c,nx,ny,nz,px,py,pz,s);if(!q)return;const v=temas(OY,q===2?null:c,px,py,pz,nx,ny,nz,d,.32,c.arac?.12:min(.45,c.sek));if(v<-.8)haber(OY,c,-v,px,py,pz,nx,ny,nz)}}
function ciftCarp(a,b){if(!a.var||!b.var||a.m<6&&b.m<6&&a.arac===b.arac&&a.no%3)return;if(abs(a.px-b.px)>a.L+a.W+b.L+b.W||abs(a.pz-b.pz)>a.L+a.W+b.L+b.W)return;if(!prizmaCift(a,b))return;const n=S.n,nx=S.nx,ny=S.ny,nz=S.nz,d=S.d,y=S.y;let mx=0,mz=0;for(let i=0;i<n;i++){mx+=S.X[i]/n;mz+=S.Z[i]/n}
  const q=karar(a,b,nx,ny,nz,mx,y,mz,0);if(!q||q===2&&!a.im)return;/* sonsuz ağır cisim yerinden oynamayana çarptı: itilecek kimse yok, bölme sıfıra düşerdi */const X=S.X,Z=S.Z,e=min(a.sek,b.sek)*(a.arac&&b.arac?.5:1);let v=0;const nn=min(n,4);for(let i=0;i<nn;i++)v=min(v,temas(a,q===2?null:b,X[i],y,Z[i],nx,ny,nz,d,.35,e));if(v<-.8)haber(a,b,-v,mx,y,mz,nx,ny,nz)}

const DUV={fx:0,fz:1,L:0,W:0,H:0,px:0,py:0,pz:0};
function dunya(c,h){const R=c.R,n=c.nok;let en=0;
  if(c.sekil==='kure'){const g=zeminY(c.x,c.z),d=g+c.hx-c.y;if(d>-.005){const v=temas(c,null,c.x,g,c.z,0,1,0,d,c.sur,c.sek);en=min(en,v);const l=hypot(c.vx,c.vz);if(l>0&&v>-.5){const q=max(0,1-(c.x<-197.5?.09:.035)*YER*h/l);c.vx*=q;c.vz*=q;c.wx*=q;c.wy*=q;c.wz*=q}/* yuvarlanma direnci */}}
  else if(c.y-c.bir-abs(c.my)<zeminY(c.x,c.z)+.6)for(let i=0;i<n.length;i+=3){const x=c.x+R[0]*n[i]+R[1]*n[i+1]+R[2]*n[i+2],y=c.y+R[3]*n[i]+R[4]*n[i+1]+R[5]*n[i+2],z=c.z+R[6]*n[i]+R[7]*n[i+1]+R[8]*n[i+2],g=zeminY(x,z);if(y>g+.004)continue;let nx=0,ny=1,nz=0;const e=.3,ex=(zeminY(x+e,z)-zeminY(x-e,z))/(2*e),ez=(zeminY(x,z+e)-zeminY(x,z-e))/(2*e);if(ex||ez){const l=1/hypot(ex,1,ez);nx=-ex*l;ny=l;nz=-ez*l}
      const kum=x<-197.5&&g<.1;en=min(en,temas(c,null,x,g,z,nx,ny,nz,min(.4,g-y),kum?c.sur*1.35:c.sur,kum?c.sek*.25:c.sek))}
  if(en<-1.4)haber(c,null,-en,c.x,c.y-c.H,c.z,0,1,0);
  // binalar ve ağaçlar
  let e2=0;for(let t=0;t<2;t++)for(const b of t?ekKutu:hucre(kI,c.x,c.z)){if(b[4]<c.py-c.H)continue;DUV.W=(b[2]-b[0])/2;DUV.L=(b[3]-b[1])/2;DUV.px=(b[0]+b[2])/2;DUV.pz=(b[1]+b[3])/2;if(abs(c.px-DUV.px)>DUV.W+c.L+c.W||abs(c.pz-DUV.pz)>DUV.L+c.L+c.W)continue;DUV.H=b[4]/2;DUV.py=b[4]/2;if(!prizmaCift(c,DUV))continue;const {n:k,nx,ny,nz,d,y}=S;for(let i=0;i<min(k,4);i++)e2=min(e2,temas(c,null,S.X[i],y,S.Z[i],nx,ny,nz,d,c.egri?.06:.4,c.sek*.6));if(e2<-1.5)haber(c,null,-e2,S.X[0],y,S.Z[0],nx,ny,nz)}
  if(c.py-c.H<3)for(const q of hucre(dI,c.x,c.z)){if(abs(q[0]-c.px)>c.L+c.W+q[2]||abs(q[1]-c.pz)>c.L+c.W+q[2]||!daireP(q[0],q[1],q[2],c))continue;const nx=-S.nx,nz=-S.nz,y=clamp(c.py,c.py-c.H,c.py+c.H),v=temas(c,null,S.X[0],min(y,.7),S.Z[0],nx,0,nz,S.d,.4,c.sek*.6);if(v<-1.5)haber(c,null,-v,S.X[0],min(y,.7),S.Z[0],nx,0,nz)}}

/* ---------- arabaların tekerleri: yay, amortisör, yönlü sürtünme ---------- */
/* c.arac={iz,on,ar,cy (merkez yüksekliği),r,fren 0..1,yon,sag (patlak/kopuk teker biti), tut, el (el freni: arkalar kilitli, önler döner)} */
const SAG=.075;
function tekerler(c,h){const R=c.R,a=c.arac;if(R[4]<.3){a.yerde=0;return}const k=c.m*YER/(4*SAG),cd=2*.32*sqrt(k*c.m/4);let yer=0;
  for(let i=0;i<4;i++){const on=i<2,lx=i%2?-a.iz:a.iz,lz=on?a.on:a.ar,ly=-a.cy,kop=a.kopuk&(1<<i)?-.16:0,x=c.x+R[0]*lx+R[1]*ly+R[2]*lz,y=c.y+R[3]*lx+R[4]*ly+R[5]*lz,z=c.z+R[6]*lx+R[7]*ly+R[8]*lz,g=zeminY(x,z),s=g-y+SAG+kop;if(s<=0)continue;yer++;
    const rx=x-c.x,ry=g-c.y,rz=z-c.z,vy=c.vy+c.wz*rx-c.wx*rz,N=clamp(k*min(s,.2)-cd*vy,0,c.m*YER*2.2)*h;it(c,0,N,0,rx,ry,rz);
    // tekerin yönü
    let fx=R[2],fz=R[8];const l=hypot(fx,fz)||1;fx/=l;fz/=l;if(on&&a.yon){const q=cos(a.yon),w=sin(a.yon),t=fx*q+fz*w;fz=fz*q-fx*w;fx=t}const sx=fz,sz=-fx;
    const vx=c.vx+c.wy*rz-c.wz*ry,vz=c.vz+c.wx*ry-c.wy*rx,vi=vx*fx+vz*fz,vs=vx*sx+vz*sz,kum=x<-197.5&&g<.1;
    const fr=a.el?on?.03:1:a.fren,mu=(abs(vs)>2.5||fr>.5&&abs(vi)>2.5?.68:.92)*(a.tut||1)*(kum?.9:1),B=mu*N,ms=.3/etkin(c,rx,ry,rz,sx,0,sz),mi=.3/etkin(c,rx,ry,rz,fx,0,fz);let js=-vs*ms,ji=-vi*mi*(kop?.8:fr>.05?fr:.012+(kum?.05:0));const t=hypot(js,ji);if(t>B){js*=B/t;ji*=B/t}
    it(c,fx*ji+sx*js,0,fz*ji+sz*js,rx,ry,rz)}
  a.yerde=yer}

/* ---------- su ---------- */
const suda=(x,z)=>DN.y?DN.zemin(x,z)==='su':x<-233&&!(x>ISKELE.x1&&abs(z-ISKELE.z)<(x<-286?16:ISKELE.h));

/* ---------- adım ---------- */
function adim(h,ilk){zaman+=h;tn=0;OY.vy=0;
  for(const c of aktif){c.vy-=YER*h;const k=exp(-c.hs*h),q=exp(-c.ds*h);c.vx*=k;c.vy*=k;c.vz*=k;c.wx*=q;c.wy*=q;c.wz*=q;
    if(c.y<-.6&&suda(c.x,c.z)){const b=clamp((-1.28-(c.y-c.H))/(2*c.H),0,1);if(b>0){c.vy+=YER*c.yuz*b*h;const s=exp(-2.4*b*h);c.vx*=s;c.vy*=s;c.vz*=s;c.wx*=s;c.wy*=s;c.wz*=s}}
    if(c.ozel)c.ozel(c,h);prizma(c);if(c.arac)tekerler(c,h)}
  if(OY.acik){yakindakiler(OY.x,OY.z,6,oyuncuTopla);for(let i=0;i<ot.length;i++)oyuncuCarp(ot[i]);ot.length=0;for(let i=0,n=aktif.length;i<n;i++){const c=aktif[i];if(c&&!c.yok)oyuncuCarp(c)}for(let i=kinler.length-1;i>=0;i--){const c=kinler[i];if(c&&!c.yok&&!c.oyuncusuz)oyuncuCarp(c)}}
  for(let i=0,n=aktif.length;i<n;i++){const a=aktif[i];if(!a||a.yok)continue;for(let j=i+1;j<n;j++){const b=aktif[j];if(!b||b.yok)continue;const u=a.bir+b.bir+.6;if(abs(a.x-b.x)>u||abs(a.z-b.z)>u)continue;if(b.m>a.m)ciftCarp(b,a);else ciftCarp(a,b)}
    if(a.m>25&&(a.vx*a.vx+a.vz*a.vz>.2)){vuran=a;yakindakiler(a.x,a.z,a.L+3,uykuCarp);for(let k=0;k<uyL.length;k++)ciftCarp(a,uyL[k]);uyL.length=0}
    if(a.m>4)for(let j=kinler.length-1;j>=0;j--){const b=kinler[j];if(b&&!b.yok&&abs(b.x-a.x)<8&&abs(b.z-a.z)<8)ciftCarp(b.m>a.m?b:a,b.m>a.m?a:b)}}
  // şeridinde giden araba ve yarıştaki rakip, yolunun üstünde duran eşyayı iter, duran arabaya çarpar
  if(ilk)for(let j=kinler.length-1;j>=0;j--){const k=kinler[j];if(!k||k.yok||k.vx*k.vx+k.vz*k.vz<2||k.kin===1&&(abs(k.x-OY.x)>75||abs(k.z-OY.z)>75))continue;vuran=k;yakindakiler(k.x,k.z,k.L+1.5,uykuCarp);for(let i=0;i<uyL.length;i++)ciftCarp(k,uyL[i]);uyL.length=0}
  for(let i=0,n=aktif.length;i<n;i++)if(aktif[i])dunya(aktif[i],h);
  for(let t=tn>150?3:tn>80?4:5;t>0;t--)for(let i=0;i<tn;i++)coz(T[i]);
  // iç içe geçmeyi yavaşça ayır
  for(let i=0;i<tn;i++){const k=T[i],d=k.d-.008;if(d<=0)continue;const {a,b}=k,p=min(.12,d*(a.oy||b?.45:.3)),s=a.im+(b?b.im:0),u=p*a.im/s;a.x+=k.nx*u;a.y+=k.ny*u;a.z+=k.nz*u;if(b){const w=p*b.im/s;b.x-=k.nx*w;b.y-=k.ny*w;b.z-=k.nz*w}k.d-=p}
  for(let i=aktif.length-1;i>=0;i--){const c=aktif[i];if(!c)continue;const v2=c.vx*c.vx+c.vy*c.vy+c.vz*c.vz,w2=c.wx*c.wx+c.wy*c.wy+c.wz*c.wz;if(!(v2+w2<4e4)){// taşma: güvenli duruma dön
      c.vx=c.vy=c.vz=c.wx=c.wy=c.wz=0;if(!Number.isFinite(c.x+c.y+c.z+c.qw+c.qx+c.qy+c.qz)){tasi(c,c.gx??0,c.gy??-20,c.gz??0);continue}}
    c.x+=c.vx*h;c.y+=c.vy*h;c.z+=c.vz*h;const {qx,qy,qz,qw,wx,wy,wz}=c,u=.5*h;let x=qx+u*(wx*qw+wy*qz-wz*qy),y=qy+u*(wy*qw+wz*qx-wx*qz),z=qz+u*(wz*qw+wx*qy-wy*qx),w=qw-u*(wx*qx+wy*qy+wz*qz);const l=1/sqrt(x*x+y*y+z*z+w*w);c.qx=x*l;c.qy=y*l;c.qz=z*l;c.qw=w*l;donme(c);c.gx=c.x;c.gy=c.y;c.gz=c.z;
    const g=zeminY(c.x,c.z);if(c.y<g-.5&&!suda(c.x,c.z)){if(!DN.y&&c.x<-233&&c.y<-.3){if(c.x<ISKELE.x1+2)c.x=ISKELE.x1-.05;else c.z=ISKELE.z+(c.z<ISKELE.z?-1:1)*((c.x<-286?16:ISKELE.h)+.05)}/* yüzen şey iskelenin altına girmesin */else{c.y=g+c.H;c.vy=max(0,c.vy)}}if(!DN.y&&(c.x>212&&!kirda(c.x,c.z)||c.x<-420||abs(c.z)>(c.x>212?390:236)||c.x>990)||c.y<-6){uyut(c);continue}
    if(c.arac&&v2<2.5&&w2<2.5)dengele(c,h);
    if(v2<(c.arac?.02:.012)&&w2<(c.arac?.012:.05)&&!(c.arac&&c.egri)){c.ut+=h;if(c.ut>.5){uyut(c);continue}}else c.ut=0;if(v2<2&&w2<3)yerinde(c,h);else c.yt=0;
    if(v2<.02&&w2<.09){c.ua=(c.ua||0)+h;if(c.ua>4){c.ua=0;uyut(c)}}else c.ua=0}}/* dört saniyedir sürünen de durur */
/* temasların arasında titreyen ama yerinden oynamayan cisim de uyur: 0,6 sn'de 1,2 cm'den az gittiyse, iki kez üst üste */
function yerinde(c,h){if(!c.yt){c.yt=h;c.yn=0;c.ya=c.x;c.yb=c.y;c.yc=c.z;c.yd=c.qx;c.ye=c.qy;c.yf=c.qz;return}c.yt+=h;if(c.yt<.6)return;const d=abs(c.x-c.ya)+abs(c.y-c.yb)+abs(c.z-c.yc),q=abs(c.qx-c.yd)+abs(c.qy-c.ye)+abs(c.qz-c.yf);c.yt=h;c.uy=d>.15||q>.15?0:(c.uy||0)+.6;const e=.012+.005*max(0,c.uy-3);/* uzadıkça hoşgörü artar */c.yn=d<e&&q<e?c.yn+1:0;c.ya=c.x;c.yb=c.y;c.yc=c.z;c.yd=c.qx;c.ye=c.qy;c.yf=c.qz;if(c.yn>1&&!(c.arac&&c.egri)){c.yt=c.uy=0;uyut(c)}}
/* araba burnunun, kuyruğunun üstünde ya da duvara yaslı kalamaz: ağırlığı onu en yakın dengeli duruşa (teker, tavan, yan) çeker */
function dengele(c,h){const R=c.R,u=R[4],s=abs(R[3]);c.egri=0;if(u>.93||u<-.9||s>.84&&u<.3&&u>-.52){c.eg=0;return}const k=zeminY(c.x,c.z);if(u>.8&&c.y-k<c.arac.cy+.35&&c.arac.yerde>2)return;c.egri=1;c.eg=(c.eg||0)+h;if(c.eg>8){c.egri=0;return}
  // hedef: dünyada yukarı bakacak yerel eksen
  let x,z;if(u>.25||abs(R[5])>.6&&u>-.35){x=R[1];z=R[7]}else if(u<-.55){x=-R[1];z=-R[7]}else{const q=R[3]<0?-1:1;x=R[0]*q;z=R[6]*q}
  const a=(4+min(4,c.eg)*5)*h;c.wx-=z*a;c.wz+=x*a;c.vy+=.25*h*YER*(1-abs(u))}
let vuran=null;const ot=[],oyuncuTopla=c=>{if(!c.yok)ot.push(c)};
const uykuCarp=c=>{if(!c.yok&&c!==vuran)uyL.push(c)},uyL=[];

/* bir kare: dt en çok ~1/60 s; A oyuncunun durumu */
export function fizikTik(dt,A){OY.x=A.x;OY.z=A.z;OY.y0=A.y;OY.y=A.y+.4;OY.h=A.h;OY.vx=A.vx;OY.vz=A.vz;OY.vy=0;const w0=(A.sav||0)-(A.donus||0);OY.wy=w0;const n=max(1,Math.ceil(dt/.0088)),h=dt/n;
  for(let i=0;i<n;i++)adim(h,!i);// oyuncu bu karede zaten taşındı: burada yalnızca itmesi ve iç içe geçmesi düzeltilir
  A.x=OY.x;A.z=OY.z;A.vx=OY.vx;A.vz=OY.vz;const dw=OY.wy-w0;if(dw)A.sav=clamp((A.sav||0)+dw,-5,5);if(OY.vy>1.4&&!A.hava){A.hava=.001;A.vy=min(5,OY.vy)}
  for(const c of aktif)c.ciz?.(c);if(degisen.length){for(const c of degisen)if(c.deg){c.deg=0;c.ciz?.(c)}degisen.length=0}}
export const sayac=()=>({aktif:aktif.length,temas:tn});
