/* Kayıp Albüm – yayalar (gerçek insan modelleri): davranış, iskelet duruşu ve çizim.
   Duruşlar işlemcide hesaplanır (hareketler arası yumuşak geçiş, araca bakan baş, yere basan ayak), köşeler ekran kartında bükülür.
   Araba yaklaşınca herkes kenara kaçar, kimseye çarpılmaz. */
import {T,PI,clamp,tohum,rnd,rr,pick,sc,cam,U,kalite} from './cekirdek.js';
import {BC,KY,OZEL,ISKELE,zeminY,daireler,isiklar} from './sehir.js';
import {bank} from './esya.js';
import {turler,oynayan} from './nesne.js';
import {KS,ATA,NK,SG,klip,HQ,HP,govde,KM,malY,malU,derin,uzakGeo,yukle} from './insan-veri.js';
const {sin,cos,abs,min,max,atan2,sqrt,random:R0}=Math,hypot=(a,b)=>sqrt(a*a+b*b),aci=a=>a>-3.14159&&a<3.14159?a:atan2(sin(a),cos(a)),ye=(a,b,t)=>a+(b-a)*t;

/* ---------- kişiler ---------- */
// 0 takım elbiseli, 1 bej kazak, 2 yaşlı/blazer, 3 kırmızı kazak, 4 mavi gömlek, 5 kot ceket, 6 süveter, 7 sarışın pembe gömlek, 8 pembe ceket, 9 başörtülü, 10 kahve ceket, 11 bej hırka, 12 oğlan, 13 kız
const ERK=[4,1,3,5,6,2,4,3,1,0,5,6],KAD=[7,10,8,11,7,9,8,10,11],RENK=[ // giysi renkleri: [üst seçenekleri, alt seçenekleri] (0 = kendi rengi)
 [[0,'#26314a','#4c4f55','#3d3128'],'es'],[[0,0,'#7c8da0','#6f7a5a','#8f4a3e','#c9c4b6'],[0,'#3b4252','#5d5242']],[[0,0,'#4f5866','#5f4c3a'],[0]],[[0,'#3a6390','#4a7357','#77808c','#8a3d52'],[0]],[[0,0,'#e6e2d8','#dcb0a6','#9cb898','#8b93a6'],[0,'#6b6350']],[[0,0,'#40434a','#5b4c3a'],[0]],[[0,0,'#7a6a58','#5c6f86'],[0]],
 [[0,'#dcd8ce','#5f9aa6','#8593c8','#cf9f55','#a8424a'],[0,0,'#5a6072']],[[0,'#ccd4da','#d8caa4','#9ab3a4'],[0]],[[0,'#75637c','#58747c','#85584a'],[0,'#e2c9c0','#aebfcd','#cbb88e']],[[0,'#35435a','#5a3038','#3c4f38'],[0]],[[0,'#8a96a4','#a56a6c','#7d8866'],[0]],[[0,0,'#b03f36','#3f8150','#d08a38'],[0]],[[0,'#d96a86','#3f98a2','#8765bd','#e0b548'],[0]]];
export const yayalar=[];const GR=[],TE=[];let GZ=[],cE=0,cK=0,YR=null;const cl=new T.Color;
/* giysi boyası: kumaşın aydınlığı korunur, rengi hedefe çekilir (3×3) */
const boyaM=(h,o)=>{if(!h||!o)return[1,0,0,0,1,0,0,0,1];cl.set(h);const L=[.2126,.7152,.0722],m=o[0]*L[0]+o[1]*L[1]+o[2]*L[2],y=cl.r*L[0]+cl.g*L[1]+cl.b*L[2],k=min(y/m,2.6)/y,q=.9,r=[];for(const c of[cl.r,cl.g,cl.b])for(let i=0;i<3;i++)r.push(c*k*L[i]*q);const e=min(y/m,2.6)*(1-q);r[0]+=e;r[4]+=e;r[8]+=e;return r};
const kisi=o=>{const cocuk=o.cocuk??rnd()<.15,kadin=o.uz??rnd()<.5;let tip=o.tip??(cocuk?(kadin?13:12):kadin?(o.sac?(cl.set(o.sac).g>.25?7:11):KAD[cK++%KAD.length]):(o.sac?1:ERK[cE++%ERK.length]));if(o.yok){/* yanındakiyle aynı kişi olmasın */for(let k=0;o.yok.includes(tip)&&k<9;k++)tip=k?cocuk?25-tip:kadin?KAD[cK++%KAD.length]:ERK[cE++%ERK.length]:cocuk?25-tip:tip;o.yok.push(tip);if(o.yok.length>4)o.yok.shift()}const G=govde[tip],bo=o.bo??rr(.95,1.055),c=G.c;
  const p={ox:0,oz:0,s:0,hiz:0,poz:0,r:rnd(),sev:0,...o,cocuk,tip,c,bo:cocuk&&o.bo&&o.bo<.8?rr(.94,1.02):bo,du:0,dt:0,vx:0,vz:0,sog:rr(2,14),by:0,bp:0,yb:0,pb:0,sat:-1,yak:0,kr:0,gec:1,gs:.3,rt:1,t:0,k:null,uk:null,ut:0,uw:0,uh:0,ik:null,iw:0,ih:0,ikol:0,aw:0,at:0,ey:0,er:0,zip:0,son:new Float32Array(99),sn:new Float32Array(99),sk:0,sy:1,X:0,Z:0,Y:0,ay:[0,0,0,0,0,0],tel:0};
  const RE=RENK[tip],u=o.ust??pick(RE[0]),a=o.alt??(RE[1]==='es'?u:pick(RE[1]));p.ren=[...boyaM(u,G.ust),...boyaM(a,G.alt)];p.ton=o.ton??rr(.9,1.06);
  p.yur=o.yur?klip[o.yur]:c==='m'?klip[cocuk?'my':pick(['my','my','mg','mc'])]:klip[cocuk?'fy':pick(['fy','fy','fg','ff'])];p.dog=G.hz[p.yur.ad]*p.bo;if(p.yol)p.hiz=(p.hiz<0?-1:1)*p.dog*rr(.96,1.16);
  if(p.yol&&!cocuk&&rnd()<.13){p.uk=klip.mtel;p.uh=1;p.ut=rnd()*9;p.tel=1}
  yayalar.push(p);return p};
export const kisiKoy=o=>kisi(o);
/* yarış seyircileri: L=[[x,z,h],..] başka bir başlangıca taşır (yeri olmayan görünmez), boşsa Grand Prix'deki yerlerine döner */
export function seyirciKoy(L){let i=0;for(const p of yayalar){if(!p.ys)continue;p.ilk??=[p.x,p.z,p.h];const q=L?L[i++]:p.ilk;p.ysY=q?0:1;if(q)[p.x,p.z,p.h]=q;p.ox=p.oz=p.du=p.X=0;p.dh=undefined}}
/* bir noktada duran grup: yüzleri merkeze ya da verilen yöne bakar; aralarında konuşup dinlerler */
export function grup(x,z,n,r,o={}){const L=[],yok=[];for(let i=0;i<n;i++){const a=o.a0!==undefined?o.a0+(i-(n-1)/2)*(o.ar||.5):i/n*2*PI+rr(-.2,.2),q=r*rr(.85,1.12),X=x+sin(a)*q,Z=z+cos(a)*q;L.push(kisi({x:X,z:Z,h:o.h??atan2(x-X,z-Z),yok,...(o.k||{})}))}if(o.h===undefined&&n>1){const g={L,t:0,ko:0,x,z,gul:0};for(const p of L)p.g=g;GR.push(g)}return L}
/* banka oturan kişi (b: esya.js bank dizisinden [x,y,z,ry], yan: -.5…+.5 m) */
export function otur(b,o={}){const y=o.yan??0,s=sin(b[3]),c=cos(b[3]);return kisi({x:b[0]+c*y-s*.11,z:b[2]-s*y-c*.11,h:b[3],poz:4,oy:b[1]+.4825,cocuk:false,...o})}
/* kazadan sonra arabasının yanında duran sürücü */
export function surucuKoy(o){const p=kisi({cocuk:false,poz:7,...o});p.dh=p.h;if(o.x0!==undefined){p.ox=o.x0-p.x;p.oz=o.z0-p.z;p.dh=atan2(-p.ox,-p.oz)}return p}
export function surucuSil(p){const i=yayalar.indexOf(p);if(i>=0)yayalar.splice(i,1);birak(p)}
export function kacir(x,z,r=14){for(const p of yayalar){if(p.gizli||p.du===1)continue;const d=hypot(p.X-x,p.Z-z);if(d>r||!p.X)continue;p.du=4;p.dt=rr2(5,9);p.px=x;p.pz=z;p.ge=d<r*.75?rr2(.8,1.5):.2;p.ki=R0()}}
export function kacin(x,z,vx,vz,r=1){if(TE.length<32)TE.push([x,z,vx,vz,r])}
const rr2=(a,b)=>a+R0()*(b-a);
/* köşeleri yuvarlak kare yol */
const kare=(X,Z,r,k=3)=>{const d=2*(r-k),q=PI/2*k,L=4*(d+q),D=[[1,0,0,-1],[0,1,1,0],[-1,0,0,1],[0,-1,-1,0]];return Object.assign(s=>{s=((s%L)+L)%L;const i=Math.floor(s/(d+q)),u=s-i*(d+q),[dx,dz,nx,nz]=D[i],n2=D[(i+1)%4];if(u<d){const a=-r+k+u;return[X+dx*a+nx*r,Z+dz*a+nz*r,atan2(dx,dz)]}const t=(u-d)/k,cx=X+dx*(r-k)+nx*(r-k),cz=Z+dz*(r-k)+nz*(r-k);return[cx+nx*k*cos(t)+n2[2]*k*sin(t),cz+nz*k*cos(t)+n2[3]*k*sin(t),atan2(dx*cos(t)+n2[0]*sin(t),dz*cos(t)+n2[1]*sin(t))]},{L})};
const halka=(X,Z,r)=>Object.assign(s=>{const a=s/r;return[X+cos(a)*r,Z+sin(a)*r,atan2(-sin(a),cos(a))]},{L:2*PI*r});
/* gidiş dönüş hattı: uçlarda küçük yarım daireyle döner */
const hat=(eks,c,a0,a1)=>{const e=.45,L=a1-a0,Y=PI*e,P=2*(L+Y);return Object.assign(s=>{s=((s%P)+P)%P;let u,v,h;if(s<L){u=a0+s;v=c-e;h=0}else if(s<L+Y){const t=(s-L)/e;u=a1+sin(t)*e;v=c-cos(t)*e;h=t}else if(s<2*L+Y){u=a1-(s-L-Y);v=c+e;h=PI}else{const t=(s-2*L-Y)/e;u=a0-sin(t)*e;v=c+cos(t)*e;h=PI+t}return eks?[u,v,PI/2-h]:[v,u,h]},{L:P})};
const YB={},yolB=(i,j,ic)=>YB[i+','+j+','+ic]??=kare(BC[i],BC[j],ic?23.55:24.3);
/* yanında yürüyen eş, arkadaş ya da çocuk */
function yanda(l){const c=rnd()<.4,q=kisi({es:l,cocuk:c,uz:c?rnd()<.5:l.c==='m',yanO:(c?.62:.68)*(rnd()<.5?1:-1),hiz:0,yol:l.yol,mrk:l.mrk,blok:l.blok});q.tel=0;q.uk=null;q.uh=0;if(l.tel){l.tel=0;l.uk=null;l.uh=0}l.ya=q;return q}
/* kameradan bu noktaya bakışı bir bina kesiyor mu? (yalnızca yer seviyesindeki kamera için) */
const BI=21.7,kapali=(K,x,z)=>{if(K.y>9)return 0;const a=x-K.x,b=z-K.z,n=Math.ceil(hypot(a,b)/5);for(let k=1;k<n;k++){const X=K.x+a*k/n,Z=K.z+b*k/n,i=Math.round(X/72)+2,j=Math.round(Z/72)+2;if(i>=0&&j>=0&&i<5&&j<5&&abs(X-BC[i])<BI&&abs(Z-BC[j])<BI&&!OZEL[i+','+j])return 1}return 0};
let tasT=0,eK=[1e9,0];function tasi(K,yon){const sic=hypot(K.x-eK[0],K.z-eK[1])>25;eK=[K.x,K.z];if(sic)tasT=0;if(!sic&&sayac%3)return;for(let k=0;k<(sic?GZ.length*3:3);k++){const P=GZ[tasT++%GZ.length];if(!P||P.du||P.gizli)continue;const d=hypot(P.X-K.x,P.Z-K.z);if(!sic&&P.X&&(d<46||d<84&&P.go&&!P.ka))continue;if(sic&&k>=GZ.length&&P.X&&d<80)continue;
  for(let u=sic?9:2;u--;){const i=clamp(Math.round(K.x/72+2+rr2(-1.2,1.2)),0,4),j=clamp(Math.round(K.z/72+2+rr2(-1.2,1.2)),0,4);if(i===3&&j===4)continue;const y=yolB(i,j,P.i3),s=R0()*y.L,q=y(s),e=hypot(q[0]-K.x,q[1]-K.z);if(e<(sic?9:26)||e>(sic&&R0()<.6?55:90))continue;kr.center.set(q[0],1.1,q[1]);const kp=kapali(K,q[0],q[1]),gr=fr.intersectsSphere(kr);if(sic?kp&&R0()<.85:kp?e>52:gr&&e<64)continue;if((q[0]-K.x)*yon.x+(q[1]-K.z)*yon.z<(R0()<.65?.72*e:e>45?0:-20))continue;if(yayalar.some(o=>o.X&&o!==P&&hypot(o.X-q[0],o.Z-q[1])<(o.tip===P.tip?11:3)))continue;
  P.yol=y;P.s=s;P.blok=OZEL[i+','+j]?null:[BC[i],BC[j]];P.mrk=[BC[i],BC[j]];P.ox=P.oz=0;P.X=q[0];P.Z=q[1];P.dh=undefined;birak(P);if(P.ya){Object.assign(P.ya,{yol:y,blok:P.blok,mrk:P.mrk,ox:0,oz:0,X:0,dh:undefined});birak(P.ya)}break}}}
function yerlestir(){tohum(3131);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const oz=OZEL[i+','+j],n=2;for(let k=0;k<n;k++){const r=k%2?23.55:24.25,y=kare(BC[i],BC[j],r);kisi({yol:y,s:rnd()*y.L,hiz:k%2?-1:1,blok:oz?null:[BC[i],BC[j]],mrk:[BC[i],BC[j]]})}}
  // arabanın çevresinde dolaşan kalabalık: uzakta kalan, görünmeden yakındaki bir kaldırıma geçer (tasi)
  for(let k=0;k<46;k++){const i=k%5,j=(k*2)%5,y=yolB(i,j,k%2);const p=kisi({yol:y,s:rnd()*y.L,hiz:k%2?-1:1,blok:OZEL[i+','+j]?null:[BC[i],BC[j]],mrk:[BC[i],BC[j]],gez:1,i3:k%2});if(k%4===0)yanda(p)}
  for(let k=0;k<11;k++){const y=halka(0,0,k%2?12.1:13.4);kisi({yol:y,s:rnd()*y.L,hiz:k%2?-1:1})}
  for(let k=0;k<20;k++){const x=-193.4+(k%3)*.9,q=k%5<3?hat(0,x,-215,20):hat(0,x,54,215);kisi({yol:q,s:rnd()*q.L,hiz:1})}
  for(let k=0;k<8;k++){const y=hat(1,ISKELE.z+(k%2?5.9:-5.9),-282,-203);kisi({yol:y,s:rnd()*y.L,hiz:1})}
  grup(-119.6,-66.4,3,.8);grup(24,-24.5,4,1.05);grup(-24.4,96,3,.85);grup(97,24.5,3,.85);grup(120.6,-122,5,1.2);grup(-206,-60,4,1.2);grup(-210,86,4,1.3);grup(97,120.5,3,.95);grup(-120,-46,3,.95);grup(12,16.5,3,.85);grup(-13,-17,4,1);
  for(let k=0;k<6;k++)kisi({x:122+rr(-1,6),z:6+rr(0,12),h:rnd()*7,cocuk:true,poz:k%2?2:0});
  // dans edenler ve alkış tutanlar: meydan ve iskele
  for(const [x,z,h] of[[17.2,-9.5,-1.1],[-262,41.6,PI]]){for(let k=0;k<3;k++)kisi({x:x+(k-1)*1.5,z:z+(k%2?.9:-.2),h:h+rr(-.3,.3),poz:5,cocuk:k===1&&x<0});for(let k=0;k<3;k++){const a=h+(k-1)*.5;kisi({x:x+sin(a)*3.4,z:z+cos(a)*3.4,h:a+PI,poz:k===1?0:6})}}
  // yarış seyircileri: başlangıç düzlüğünün iki kaldırımında, yalnızca yarış açıkken görünürler
  const YS=[];for(const [x,h,L] of[[-190.8,PI/2,[74.6,75.8,81,83.6,88.2,93.2,98.4,99.6,105.4,107,110.6]],[-169.3,-PI/2,[70.4,75.6,76.7,81.6,83,88.4,89.5,95]]])for(const z of L)kisi({x:x+rr(-.25,.25),z:z+rr(-.15,.15),h:h+rr(-.25,.25),ys:1,yok:YS});
  // banklar: birkaçına oturan bir ya da iki kişi
  const B=bank.filter((b,i)=>i%3===1).slice(0,40);B.forEach((b,i)=>{if(i%2===0){otur(b,{yan:-.42});otur(b,{yan:.42})}else otur(b,{yan:rr(-.4,.4)})})}

/* kumsal: şezlongda uzananlar, havluda yatan ve oturanlar, kumdan kale yapan çocuklar, file başında oynayanlar */
function sahilKisi(){tohum(808);const say=ad=>Object.keys(turler).filter(k=>k.replace(/\d+$/,'')===ad).flatMap(k=>turler[k].L).filter(n=>n.x<-198&&n.y>-5&&n.y<9),yok=[],koy=(n,a,b,h,k,o={})=>{const s=sin(n.h),c=cos(n.h);if(!yok.includes(9))yok.unshift(9);return kisi({x:n.x+c*a+s*b,z:n.z-s*a+c*b,h,poz:8,yk:k,nes:n,cocuk:false,yok,...o})};
  for(const n of say('s_sezlong'))if(rnd()<.3)koy(n,.15,0,atan2(-cos(n.h),sin(n.h)),klip.yat,{oy:n.y+.4});
  let i=0;for(const n of say('s_havlu')){if(rnd()<.42)continue;const h=atan2(sin(n.h),cos(n.h)),f=sin(h)>0?h+PI:h;i++%3?koy(n,0,sin(h)>0?.32:-.32,f,klip.kum,{oy:n.y,cocuk:rnd()<.35}):koy(n,0,0,f,klip.yer,{oy:n.y+.01})}
  for(const n of say('s_kale'))for(const a of[.7,2.5].slice(0,rnd()<.5?1:2))koy(n,sin(a)*1.15,cos(a)*1.15,n.h+a+PI,klip.kum,{oy:n.y,cocuk:true});
  for(const n of say('s_ag'))for(const [a,b,k] of[[2.4,-1.4,1],[4.6,1.3,0],[-2.2,1.5,1],[-5,-1,0]])for(const q of[1]){const p=koy(n,b,a*q,n.h+(a>0?PI:0),null,{poz:k?1:0,cocuk:k>0});p.top=1}}

/* ---------- iskelet duruşu ---------- */
const KOL=Object.fromEntries('my mg mc mdur mbak mdin fy fg ff fdur fbak fdin'.split(' ').map(a=>[a,1]));
const qa=new Float32Array(99),qb=new Float32Array(99),wq=new Float32Array(96),wp=new Float32Array(72);
function orn(k,t,o){let f=t*k.f;if(k.tek)f=clamp(f,0,k.s-1.001);else f=((f%k.s)+k.s)%k.s;const i=Math.floor(f),u=f-i,v=1-u;let j=i+1;if(j>=k.s)j=k.tek?i:0;const a=(k.b+i)*96,b=(k.b+j)*96;
  for(let c=0;c<96;c+=4){const s=HQ[a+c]*HQ[b+c]+HQ[a+c+1]*HQ[b+c+1]+HQ[a+c+2]*HQ[b+c+2]+HQ[a+c+3]*HQ[b+c+3]<0?-u:u;for(let e=0;e<4;e++)o[c+e]=HQ[a+c+e]*v+HQ[b+c+e]*s}
  const a3=(k.b+i)*3,b3=(k.b+j)*3;for(let e=0;e<3;e++)o[96+e]=HP[a3+e]*v+HP[b3+e]*u}
function kar(o,p,w,c0=0,c1=96){const v=1-w;for(let c=c0;c<c1;c+=4){const s=o[c]*p[c]+o[c+1]*p[c+1]+o[c+2]*p[c+2]+o[c+3]*p[c+3]<0?-w:w;for(let e=0;e<4;e++)o[c+e]=o[c+e]*v+p[c+e]*s}if(!c0&&c1===96)for(let e=96;e<99;e++)o[e]=o[e]*v+p[e]*w}
function durus(p){const G=govde[p.tip],k=p.k;orn(k,p.t,qa);
  if(p.uw>.01&&p.uk){orn(p.uk,p.ut,qb);kar(qa,qb,p.uw,p.ukol?44:16,64)}
  if(p.iw>.01){orn(p.ik,0,qb);kar(qa,qb,p.iw,p.ikol?44:24,64)}
  if(p.gec<1){const w=p.gec*p.gec*(3-2*p.gec);qb.set(p.sn);kar(qb,qa,w);qa.set(qb)}
  p.son.set(qa);if(p.aw>.02){orn(p.yur,p.at,qb);kar(qa,qb,p.aw,64,96)}const kh=KOL[k.ad]?p.c==='m'?.085:.05:0;p.kol=p.kol===undefined?kh:p.kol+(kh-p.kol)*.12;const D=KM.image.data,o=p.sat*SG*4,of=G.of,kq=G.kq,kp=G.kp;let mn=9,sol=0,sag=0;
  for(let i=0,c=0;i<KS;i++,c+=4){let x=qa[c],y=qa[c+1],z=qa[c+2],w=qa[c+3];const n=1/sqrt(x*x+y*y+z*z+w*w);x*=n;y*=n;z*=n;w*=n;let X,Y,Z,W,px,py,pz;const u=ATA[i];
    if(u<0){X=x;Y=y;Z=z;W=w;px=qa[96]*G.or;py=qa[97]*G.or;pz=qa[98]*G.or}
    else{const a=u*4,b=u*3,q=i*3,ax=wq[a],ay=wq[a+1],az=wq[a+2],aw=wq[a+3],fx=of[q],fy=of[q+1],fz=of[q+2];X=aw*x+ax*w+ay*z-az*y;Y=aw*y-ax*z+ay*w+az*x;Z=aw*z+ax*y-ay*x+az*w;W=aw*w-ax*x-ay*y-az*z;
      const tx=2*(ay*fz-az*fy),ty=2*(az*fx-ax*fz),tz=2*(ax*fy-ay*fx);px=wp[b]+fx+aw*tx+ay*tz-az*ty;py=wp[b+1]+fy+aw*ty+az*tx-ax*tz;pz=wp[b+2]+fz+aw*tz+ax*ty-ay*tx}
    if(i===4||i===5||i===3){const a=p.by*(i===3?.22:i===4?.3:.48)*.5,b=p.bp*(i===3?0:.5)*.5;if(abs(a)>.002||abs(b)>.002){ // başı hedefe çevir (dünya ekseninde)
      const s=sin(a),c1=cos(a),s2=sin(b),c2=cos(b),ex=c1*s2,ey=s*c2,ez=-s*s2,ew=c1*c2,x1=X,y1=Y,z1=Z,w1=W;X=ew*x1+ex*w1+ey*z1-ez*y1;Y=ew*y1-ex*z1+ey*w1+ez*x1;Z=ew*z1+ex*y1-ey*x1+ez*w1;W=ew*w1-ex*x1-ey*y1-ez*z1}}
    if(i===6||i===7||i===11||i===12){const om=G.om,a=(i<8?-.5:.5)*(i===6||i===11?om:p.kol-om*.85),s=sin(a),c1=cos(a),x1=X,y1=Y,z1=Z;X=c1*x1-s*y1;Y=c1*y1+s*x1;Z=c1*z1+s*W;W=c1*W-s*z1} // omuzlar gevşek insin, kollar gövdeye biraz yaklaşsın
    wq[c]=X;wq[c+1]=Y;wq[c+2]=Z;wq[c+3]=W;const q=i*3;wp[q]=px;wp[q+1]=py;wp[q+2]=pz;
    // köşe matrisi = duruş · (dinlenme duruşu)⁻¹
    const bx=-kq[c],by=-kq[c+1],bz=-kq[c+2],bw=kq[c+3],rx=W*bx+X*bw+Y*bz-Z*by,ry=W*by-X*bz+Y*bw+Z*bx,rz=W*bz+X*by-Y*bx+Z*bw,rw=W*bw-X*bx-Y*by-Z*bz;
    const a0=1-2*(ry*ry+rz*rz),a1=2*(rx*ry-rz*rw),a2=2*(rx*rz+ry*rw),b0=2*(rx*ry+rz*rw),b1=1-2*(rx*rx+rz*rz),b2=2*(ry*rz-rx*rw),c0=2*(rx*rz-ry*rw),c1=2*(ry*rz+rx*rw),c2=1-2*(rx*rx+ry*ry),kx=kp[q],ky=kp[q+1],kz=kp[q+2],e=o+i*12;
    D[e]=a0;D[e+1]=a1;D[e+2]=a2;D[e+3]=px-a0*kx-a1*ky-a2*kz;D[e+4]=b0;D[e+5]=b1;D[e+6]=b2;D[e+7]=py-b0*kx-b1*ky-b2*kz;D[e+8]=c0;D[e+9]=c1;D[e+10]=c2;D[e+11]=pz-c0*kx-c1*ky-c2*kz;
    if(i===18||i===22){const t=kz-.05,y0=b0*kx+b2*t+D[e+7];mn=min(mn,y0);const j=i===18?0:3;p.ay[j]=a0*kx+a2*(kz+.07)+D[e+3];p.ay[j+1]=y0;p.ay[j+2]=c0*kx+c2*(kz+.07)+D[e+11]}
    if(i===19||i===23){const t=kz+.055,y0=b0*kx+b2*kz+D[e+7],y1=b0*kx+b2*t+D[e+7],m=min(y0,y1);mn=min(mn,m);const j=i===19?1:4;p.ay[j]=min(p.ay[j],m)}}
  // ayaklar yere: yürürken ve dururken alttaki ayak tam yerde; koşu ve zıplamada yalnızca yere girmesin
  let dy=k.hava?max(0,-mn):-mn;if(k.otur&&p.oy!==undefined)dy=ye(dy,(p.oy-p.Y)/p.bo+.1-wp[1],p.gec);
  if(p.dy===undefined||p.gec>=1&&!k.hava||p.oy!==undefined)p.dy=dy;else p.dy+=(dy-p.dy)*.35;dy=p.dy;for(let i=0;i<KS;i++)D[o+i*12+7]+=dy;p.ay[1]+=dy;p.ay[4]+=dy}

/* ---------- çizim ---------- */
const YM=[],NY=12,GN=NK*3;let UM,GM,iU,gA;export let yayaMesh=null;const mt=new T.Matrix4,o3=new T.Object3D,fr=new T.Frustum,kr=new T.Sphere(new T.Vector3,1.25),bosSat=[];
const birak=p=>{if(p.sat>=0){bosSat.push(p.sat);p.sat=-1}};
function sahne(){for(let i=NK-1;i>=0;i--)bosSat.push(i);
  govde.forEach((G,i)=>{const m=new T.InstancedMesh(G.geo,malY,NY),a=new T.InstancedBufferAttribute(new Float32Array(NY),1);a.setUsage(T.DynamicDrawUsage);G.geo.setAttribute('iR',a);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.layers.set(3);m.userData.a=a;sc.add(m);YM[i]=m});
  iU=new T.InstancedBufferAttribute(new Float32Array(NK),1);iU.setUsage(T.DynamicDrawUsage);uzakGeo.setAttribute('iR',iU);UM=new T.InstancedMesh(uzakGeo,malU,NK);UM.instanceMatrix.setUsage(T.DynamicDrawUsage);UM.count=0;UM.frustumCulled=false;UM.castShadow=UM.receiveShadow=true;UM.layers.set(3);UM.customDepthMaterial=derin;UM.renderOrder=1;
  UM.onBeforeShadow=()=>{UM.count=UM.userData.hep||0};UM.onAfterShadow=()=>{UM.count=UM.userData.uz||0};sc.add(UM);yayaMesh=UM;
  // yere değen yumuşak gölge: gövde altında bir, her ayakta bir leke
  const g=new T.PlaneGeometry(1,1).rotateX(-PI/2);gA=new T.InstancedBufferAttribute(new Float32Array(GN),1);gA.setUsage(T.DynamicDrawUsage);g.setAttribute('iG',gA);
  GM=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float iG;varying vec3 v;void main(){v=vec3(uv*2.-1.,iG);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float d=1.-clamp(dot(v.xy,v.xy),0.,1.);gl_FragColor=vec4(0.,0.,0.,d*d*v.z);}'}),GN);GM.instanceMatrix.setUsage(T.DynamicDrawUsage);GM.count=0;GM.frustumCulled=false;GM.layers.set(3);GM.renderOrder=2;sc.add(GM)}
/* her kişinin her yürüyüşteki gerçek hızı: yerdeki ayağın geriye kayma hızından ölçülür, böylece ayak yerde kaymaz */
function ayar(){for(const [i,G] of govde.entries()){G.hz={};for(const ad of[G.c+'y',G.c+'g','mc','ff',G.c+'k','mh']){const k=klip[ad],p={tip:i,k,t:0,uw:0,gec:1,by:0,bp:0,c:G.c,sat:0,son:new Float32Array(99),ay:[0,0,0,0,0,0],kol:0},D=KM.image.data,kp=G.kp;let e=null,a=0,n=0;
  for(let f=0;f<=k.s;f++){p.t=f/k.f;durus(p);const q=[[18,54,.05],[19,57,0],[22,66,.05],[23,69,0]].map(([b,j,g])=>{const o=b*12,x=kp[j],z=kp[j+2]-g;return[D[o+4]*x+D[o+6]*z+D[o+7],D[o+8]*x+D[o+10]*z+D[o+11]]});if(e){let m=0;for(let c=1;c<4;c++)if(e[c][0]+q[c][0]<e[m][0]+q[m][0])m=c;a+=(e[m][1]-q[m][1])*k.f;n++}e=q}
  G.hz[ad]=k.hava?k.hiz*G.or:a/n}}}
/* telefonun eldeki yeri ve yönü: konuşurken yanağa yaslı, fotoğraf çekerken iki elin arasında yatay (dinlenme duruşunda, sağ el kemiğine göre) */
function telefon(){const V=T.Vector3,D=KM.image.data;for(const [i,G] of govde.entries())G.tk=[['mtel',.5],['ffot',2]].map(([ad,t],f)=>{const p={tip:i,k:klip[ad],t,uw:0,gec:1,by:0,bp:0,c:G.c,sat:0,son:new Float32Array(99),ay:[0,0,0,0,0,0],kol:0};durus(p);
  const m=(b)=>{const o=b*12;return new T.Matrix4().set(D[o],D[o+1],D[o+2],D[o+3],D[o+4],D[o+5],D[o+6],D[o+7],D[o+8],D[o+9],D[o+10],D[o+11],0,0,0,1)},yer=b=>new V(G.kp[b*3],G.kp[b*3+1],G.kp[b*3+2]).applyMatrix4(m(b)),el=yer(14),pr=yer(15),ks=yer(5),b=G.or;
  let X,Y,C=el.clone().lerp(pr,.75);if(f){const sl=yer(9).lerp(yer(10),1.3),sg=el.clone().lerp(pr,1.3);Y=sl.clone().sub(sg).normalize();X=new V(0,-.12,-1);X.addScaledVector(Y,-X.dot(Y)).normalize();C.copy(sl).add(sg).multiplyScalar(.5)}else{const s=Math.sign(C.x-ks.x)||1;Y=new V(s*.12,.86,-.5).normalize();X=new V(s,0,.18).normalize();X.addScaledVector(Y,-X.dot(Y)).normalize();C.x+=(ks.x+s*.098*b-C.x)*.7;C.z+=(ks.z+.055*b-C.z)*.5;C.y+=(ks.y+.055*b-C.y)*.5}
  const Z=new V().crossVectors(X,Y),R=m(14).invert(),q=new T.Quaternion().setFromRotationMatrix(R.clone().setPosition(0,0,0).multiply(new T.Matrix4().makeBasis(X,Y,Z)));C.applyMatrix4(R);return[C.x,C.y,C.z,0,q.x,q.y,q.z,q.w]})}
export async function kur(dur){const t0=performance.now();await yukle();son.yuk=Math.round(performance.now()-t0);if(dur?.iptal)return;
  for(const [a,h] of[['mk',1],['mh',1],['fk',1],['mtez',1],['ftez',1],['mdan',1],['fdan',1]])klip[a].hava=h;klip.motr.otur=klip.fotr.otur=1;
  govde.forEach((G,i)=>{G.c=i<7||i===12?'m':'f';G.or=G.kp[1]/(G.c==='m'?.895:.919);G.om=i>11?.05:i>6?.06:.1;G.of=new Float32Array(72);const kq=G.kq,kp=G.kp;for(let j=1;j<KS;j++){const u=ATA[j],a=u*4,x=-kq[a],y=-kq[a+1],z=-kq[a+2],w=kq[a+3],fx=kp[j*3]-kp[u*3],fy=kp[j*3+1]-kp[u*3+1],fz=kp[j*3+2]-kp[u*3+2],tx=2*(y*fz-z*fy),ty=2*(z*fx-x*fz),tz=2*(x*fy-y*fx);G.of[j*3]=fx+w*tx+y*tz-z*ty;G.of[j*3+1]=fy+w*ty+z*tx-x*tz;G.of[j*3+2]=fz+w*tz+x*ty-y*tx}});
  sahne();ayar();telefon();yerlestir();GZ=yayalar.filter(p=>p.gez);import('./yaris.js').then(m=>YR=m.yarisD).catch(()=>{});
  import('./surus.js').then(m=>m.olaylar.push((ad,o)=>{if(ad==='zipla'&&o.v>13)OL=[.45,1];else if(ad==='carp'&&o.g*(o.k??1)>8&&!OL)OL=[.3,0]})).catch(()=>{})}
let OL=null;

/* ---------- davranış ---------- */
const BL={m:{},f:{}},bul=(p,a)=>{const B=BL[p.c];return B[a]||(B[a]=klip[p.c+a]||klip[(p.c==='m'?'f':'m')+a])};// kişi başına her karede yazı birleştirmemek için bulunan hareket saklanır
function oyna(p,k,h=1,g=.32,bas){if(!k)k=bul(p,'dur');if(p.k===k){p.rt=h;return}if(p.k){p.sn.set(p.son);p.gec=p.sat>=0&&p.cz?0:1;if(k.yol&&p.k.yol)bas=p.t/p.k.sure*k.sure}p.gs=g;p.k=k;p.rt=h;p.t=bas??(k.tek?0:R0()*k.sure);p.tek=0}
const cekici=['fot','sel','fot','tez','sel'];let izl=0;
function grupTik(g,dt){g.t-=dt;if(g.t>0)return;const n=g.L.length;g.t=rr2(3.5,8);if(R0()<.2&&g.L.every(p=>!p.cocuk)){g.gul=1;g.t=rr2(3.5,5)}else{g.gul=0;g.ko=(g.ko+1+Math.floor(R0()*(n-1)))%n}g.L.forEach((p,i)=>{p.gi=i===g.ko?(R0()<.3?'hey':'kon'):g.gul&&R0()<.65?'gul':'din';p.gb=i===g.ko?(i+1+Math.floor(R0()*(n-1)))%n:g.ko})}
/* bina tabanı: bu noktaya basılamaz (dönen: bloğun ortası) */
const BE=22.95,duvar=(x,z)=>{const i=Math.round(x/72)+2,j=Math.round(z/72)+2;if(i<0||j<0||i>4||j>4||OZEL[i+','+j])return 0;return abs(x-BC[i])<BE&&abs(z-BC[j])<BE?[BC[i],BC[j]]:0};
/* bakış hedefi: gövdeye göre sınırlı açı */
const bakis=(p,x,z,y=1.5)=>{const a=aci(atan2(x-p.X,z-p.Z)-p.dh);p.yb=abs(a)>2.1?0:clamp(a,-1.25,1.25);p.pb=clamp(atan2(1.55*p.bo-y,hypot(x-p.X,z-p.Z)),-.3,.45)};
/* kolla gösterme ve kafa sallama duruşun üstüne biner */
const tepki=p=>{if(p.is==='gos'&&p.dt>.6){p.ih=1;p.ik=klip.gos;p.ikol=1}else if(p.is==='bsal')p.yb+=sin(p.dt*8)*.42};
const L=[];let sayac=0;
export function yayaTik(dt,A,K,yon){sayac++;const fx=sin(A.h),fz=cos(A.h),hz=abs(A.v),y1=A.v>=0?1:-1,ad=kalite.ad??2,NM=[26,36,44,48][ad],NYK=[4,7,10,12][ad],YU=[10,13,17,21][ad],yr=YR&&YR.acik,uzA=max(0,(A.hz||2.3)-2.3),enA=(A.OL?A.OL.W:.98)+.4,enF=max(0,enA-1.35);L.length=0;izl=0;for(const p of yayalar)if(p.du===3)izl++;
  const yk=abs((A.vx||0)*fz-(A.vz||0)*fx);if(yk>1.2)TE.push([A.x,A.z,A.vx,A.vz,2.2]); // yana kayan, savrulan araba
  if(sayac===2)sahilKisi();let OLs=null;if(OL&&(OL[0]-=dt)<=0){OLs=OL[1]?1:2;OL=null}
  for(const g of GR)if(g.yak){grupTik(g,dt);g.yak=0}
  for(const p of yayalar){if(p.gizli||p.ys&&(!yr||p.ysY)||p.nes&&p.r>.2&&(U.uNight.value>.7||U.uWet.value>.5)/* gece ve yağmurda kumsal boşalır */){birak(p);p.cz=0;p.X=0;continue}let x,z,h;const v=p.hiz,yur=!!p.yol;
    const E=p.es,dur=E?E.du:p.ya?.du;if(yur){const l=E||p;if(!E&&!p.du&&!dur&&!p.bek)p.s+=v*dt*(p.yv??1);const q=l.yol(l.s);x=q[0];z=q[1];h=q[2]+(l.hiz<0?PI:0);if(E){x+=cos(h)*p.yanO;z-=sin(h)*p.yanO}}else{x=p.x;z=p.z;h=p.h}
    const kx=x-K.x,kz=z-K.z,d2=kx*kx+kz*kz;if(d2>12500){if(p.du||p.ox||p.oz){p.du=0;p.ox=p.oz=0}p.dh=h;birak(p);p.cz=0;p.X=0;continue}
    if(p.yk&&d2>1500&&!p.du&&!p.ox&&!p.oz){p.X=x;p.Z=z;p.dh=h;oyna(p,p.yk);p.gec=1;p.t+=dt;p.d2=d2;p.by=p.bp=p.ey=p.er=p.zip=0;L.push(p);continue}// uzakta yatan: yalnızca nefes alır
    if(p.dh===undefined)p.dh=h;let X=x+p.ox,Z=z+p.oz,hd=h,don=3.6;const dx=X-A.x,dz=Z-A.z,il=(dx*fx+dz*fz)*y1,ya=dx*fz-dz*fx,ay=abs(ya),da=hypot(dx,dz);const eX=p.X,eZ=p.Z;p.X=X;p.Z=Z;p.yb=0;p.pb=0;p.ih=0;if(p.sog>0)p.sog-=dt;if(p.sev>0)p.sev-=dt;if(p.g)p.g.yak=1;
    /* arabadan ve savrulan cisimlerden kaç */
    let teh=0,tx=0,tz=0;
    const tehl=hz>1.2&&il>-3.2-uzA&&il<4.6+uzA+hz*1.3&&ay<(p.du===1?3.25:2.75)+enF;if(!tehl)p.gc=undefined;
    if(tehl&&p.du!==1&&il>7.5&&il/hz>1.02&&(p.gc??=.04+p.r*.26)>0){p.gc-=dt;p.gor=.25}// önce fark eder: herkes aynı anda fırlamaz
    else if(tehl){if(p.du!==1){let s=ay<.35?(p.r>.5?1:-1):ya>=0?1:-1;const yer=s=>!duvar(X+fz*s*(2.9-ya*s),Z-fx*s*(2.9-ya*s));if(!yer(s)&&yer(-s)&&(2.6+ay)/5.6<il/max(hz,1)+.1)s=-s;p.sy=s;p.sert=hz}const s=p.sy,ih=max(0,3.4-ya*s),q=clamp(ih/max(.22,(il-uzA)/max(hz,1)-.25),2.3,8);tx=fz*s*q;tz=-fx*s*q;teh=1}
    for(const q of TE){const rx=X-q[0],rz=Z-q[1],sp=hypot(q[2],q[3]),r=q[4],d=hypot(rx,rz)||.01;if(d>r+3+sp*1.2)continue;if(sp>.6){const a=(rx*q[2]+rz*q[3])/sp,b=(rx*q[3]-rz*q[2])/sp;if(a>-r&&a<r+1.2+sp*1.1&&abs(b)<r+1){const s=b>=0?1:-1,w=clamp((r+1.5-abs(b))/max(.2,a/sp-.2),2.3,6.6);tx+=q[3]/sp*s*w;tz-=q[2]/sp*s*w;teh=1;p.sert=max(p.sert||0,sp)}}if(d<r+.45){p.ox+=rx/d*(r+.45-d);p.oz+=rz/d*(r+.45-d)}}
    if(teh){if(p.du!==1){p.kt=0;p.zv=p.sert>9&&p.k!==p.yk?.07+.09*p.r:0}p.du=1;p.dt=.3}
    if(p.du===1){p.kt+=dt;if(!teh)p.dt-=dt;const e=min(1,dt*(p.kt<.12?6:11));p.vx+=(tx-p.vx)*e;p.vz+=(tz-p.vz)*e;p.ox+=p.vx*dt;p.oz+=p.vz*dt;const q=hypot(p.vx,p.vz);if(q>.9&&!p.eng){hd=atan2(p.vx,p.vz);don=15;const k=q>4.4?klip.mh:bul(p,'k');oyna(p,k,clamp(q/(govde[p.tip].hz[k.ad]*p.bo),.55,1.5),p.yk?.34:.16);bakis(p,A.x,A.z,.8)}else{hd=atan2(A.x-X,A.z-Z);don=7;oyna(p,bul(p,'dur'),1,.25)}
      if(p.dt<=0){p.vx=p.vz=0;p.du=2;p.dt=p.sert>4?rr2(3,5.2):rr2(.5,1.1);{const q=R0();p.is=p.sert>4?(p.cocuk?(q<.4?'tez':q<.7?'gos':'bak'):q<.34?'kiz':q<.56?'gos':q<.8?'bsal':'bak'):'dur'}}}
    /* kimse ezilmez: aracın gövdesine giren yaya yandan dışarı alınır */
    if(!A.hava&&hz>.05&&abs(il)<(A.hz||2.4)+.4&&ay<enA&&abs((p.Y||0)-(A.y||0))<1.2){let s=ya>=0?1:-1;const k=enA-ay;if(duvar(X+fz*s*k,Z-fx*s*k))s=-s;const m=s===(ya>=0?1:-1)?k:enA+ay;p.ox+=fz*s*m;p.oz-=fx*s*m;p.X=X=x+p.ox;p.Z=Z=z+p.oz;p.sy=s;if(p.du!==1){p.du=1;p.dt=.3;p.kt=0;p.sert=hz}}
    if(il>-3.3-uzA&&il<3.6+uzA&&ay<1.7+enF&&hz>.05&&p.du!==1){p.du=1;p.dt=.3;p.sy=ya>=0?1:-1;p.kt=0;p.sert=hz}
    const ax=atan2(A.x-X,A.z-Z);
    if(p.du===2){p.dt-=dt;hd=ax;don=6;oyna(p,bul(p,p.is),1,.35);bakis(p,A.x,A.z,.8);tepki(p);if(p.dt<=0){p.du=0;p.sog=rr2(6,14)}}
    else if(p.du===3){p.dt-=dt;hd=ax;don=4.5;oyna(p,bul(p,p.is),1,.35);bakis(p,A.x,A.z,.7);tepki(p);if(p.dt<=0||da>(p.uz||24)){p.du=0;p.sog=rr2(12,28)}}
    else if(p.du===4){p.dt-=dt;hd=atan2(p.px-X,p.pz-Z);don=6.5;bakis(p,p.px,p.pz,.8);if(p.ge>0){p.ge-=dt;const q=1.15*p.bo;p.ox-=sin(p.dh)*q*dt;p.oz-=cos(p.dh)*q*dt;oyna(p,klip[p.c+'y'],-q/(govde[p.tip].hz[p.c+'y']*p.bo),.22)}else oyna(p,p.ki<.36?klip.ffot:p.ki<.56?klip.mtel:p.ki<.75?bul(p,'hey'):bul(p,'bak'),1,.4);if(p.dt<=0)p.du=0}
    /* uçan arabayı alkışlar, kazayı gösterir */
    if(OLs&&!p.du&&!p.surucu&&!yr&&!p.yk&&p.poz!==4&&p.poz!==5&&da<42&&R0()<(OLs===1?.7:da>9?.4:0)){p.du=3;p.uz=55;p.is=OLs===1?['alk','tez','alk','gos','sel'][Math.floor(R0()*5)]:['gos','bsal','bak'][Math.floor(R0()*3)];p.dt=rr2(2.4,4.2);izl++}
    /* olağan hal */
    if(!p.du){if(p.gor>0){p.gor-=dt;bakis(p,A.x,A.z,.8)}const o=hypot(p.ox,p.oz),yakin=da<13&&hz<4.5;p.vx=p.vz=0;
      if(yakin&&p.sog<=0&&izl<5&&!p.surucu&&(p.poz===0||p.poz===undefined)&&!yr&&R0()<dt*.45*(da<8?1.6:.8)){p.du=3;izl++;p.is=cekici[Math.floor(R0()*5)];const k=bul(p,p.is);p.uz=0;p.dt=k.tek?k.sure-.3:rr2(3,5)}
      if(yur){let hv=1;if(o>.02){const L0=min(o,p.dog*.62*dt),bx=-p.ox/o,bz=-p.oz/o;if(!p.kay||p.kay<=0){p.ox+=bx*L0;p.oz+=bz*L0;const w=min(1,o*1.4);hd=atan2(sin(h)+bx*.62*w,cos(h)+bz*.62*w)}if(hypot(p.ox,p.oz)<.03)p.ox=p.oz=0}
        // önünde duran biri varsa dışından dolan
        if(p.kay>0)p.kay-=dt;if(E&&E.kay>0){p.kay=.1;p.kx=E.kx;p.kz=E.kz}else if((sayac+p.tip)%3===0)for(let i=0,sh=sin(h),ch=cos(h);i<L.length;i++){const q=L[i],rx=q.X-X;if(rx>2.74||rx<-2.74)continue;const rz=q.Z-Z;if(rx*rx+rz*rz>7.5||q===p||q===E||q===p.ya)continue;const a=rx*sh+rz*ch,b=rx*ch-rz*sh;if(a>-.3&&a<2.6&&abs(b)<.8&&!(q.yol&&q.hiz*p.hiz>0&&q.yol!==p.yol&&abs(b)>.5)){if(q.yol&&!q.du&&cos(q.dh-p.dh)>.5){if(a>0&&a<1.1)hv=.6;continue}p.kay=.45;let ux=cos(h),uz=-sin(h);if(p.mrk){if((X-p.mrk[0])*ux+(Z-p.mrk[1])*uz<0){ux=-ux;uz=-uz}}else if(b>0){ux=-ux;uz=-uz}p.kx=ux;p.kz=uz;break}}
        // yola bırakılmış arabanın ve devrilmiş eşyanın çevresinden dolan
        p.blk=0;{const sh=sin(h),ch=cos(h),kac=(rx,rz,r,a1)=>{const a=rx*sh+rz*ch,b=rx*ch-rz*sh;if(a<-r||a>a1||abs(b)>r+.5)return;if(!p.ks){const q=b>0?-1:1;p.ks=duvar(X+ch*q*(r+.2),Z-sh*q*(r+.2))?-q:q}const m=-b*p.ks;if(m<r){p.kay=.12;p.kx=ch*p.ks;p.kz=-sh*p.ks;if(a<r+.35&&a>-.3&&m<r-.2)p.blk=1}else if(!(p.kay>0)){p.kay=.12;p.kx=p.kz=0}};
        if(da<8&&hz<3){if(E&&E.ks)p.ks=E.ks;for(let k=-1.9;k<2;k+=1.9)kac(A.x+fx*k-X,A.z+fz*k-Z,1.55,3.3)}else{if(!(p.kt2>0))p.ks=0;if(d2<1200&&oynayan.size<80){if((sayac+p.tip)%4===0){p.en=null;for(const n of oynayan){const a=n.gx-X,b=n.gz-Z;if(a*a+b*b<6&&n.gy<p.Y+1.2){p.en=n;p.kt2=.5;break}}}if(p.en)kac(p.en.gx-X,p.en.gz-Z,.7,1.9)}if(p.kt2>0)p.kt2-=dt}if(p.blk)hv=0}
        if(p.kay>0){const q=p.blk?1.05:.85;p.ox+=p.kx*dt*q;p.oz+=p.kz*dt*q;hd=p.blk?atan2(p.kx,p.kz):atan2(sin(h)+p.kx*.7,cos(h)+p.kz*.7)}
        p.yv=p.yv===undefined?1:p.yv+(hv-p.yv)*min(1,dt*3);const bk=(E||p).bek;if(!E)p.bek=yr&&da<34&&p.r<.8&&o<.1;
        if(bk){hd=ax;don=4;oyna(p,p.r<.38?klip.malk:p.r<.62?bul(p,'tez'):p.r<.72?klip.ffot:bul(p,'sel'),1,.45);if(p.k.tek&&p.t>p.k.sure-.35){p.sn.set(p.son);p.t=0;p.gec=0;p.gs=.35}}
        else if(dur){oyna(p,bul(p,'dur'),1,.4);if(da<22){hd=ax;don=2.2}}else oyna(p,p.yur,max(p.blk?.85:.3,abs(E?E.hiz*(E.yv??1):v)/p.dog*(E?1:p.yv)),.4);
        const es=E||p.ya;if(es&&es.X&&((U.uT.value*.13+p.r)%1<.4)&&!(da<20&&hz>2))bakis(p,es.X,es.Z,1.5*es.bo*(es.cocuk?.8:1));
        if(da<20&&hz>2)bakis(p,A.x,A.z,.8);if(p.sev>0&&!p.tel){p.uk=klip.msel;p.ukol=1;p.uh=1;if(p.uw<.02)p.ut=0}else if(!p.tel)p.uh=0}
      else if(o>.12){const q=min(o,p.dog*dt);p.ox-=p.ox/o*q;p.oz-=p.oz/o*q;hd=atan2(-p.ox,-p.oz);oyna(p,p.yur,1,.35)}
      else{p.ox=p.oz=0;const P=p.poz;if(P===4)oyna(p,bul(p,'otr'),1,.5);else if(P===8){const n=p.nes;if(hypot(n.gx-n.x,n.gz-n.z)>.25){p.yk=null;p.oy=undefined;p.poz=0}else oyna(p,p.yk,1,.7)}else if(P===5)oyna(p,p.r<.55&&p.c==='f'?klip.ftez:bul(p,'dan'),1,.5);else if(P===6)oyna(p,klip.malk,1,.4);
        else if(P===7){p.pt=(p.pt??0)-dt;if(p.pt<=0){p.pt=rr2(5,9);p.is=p.is==='kiz'?'tel':'kiz'}oyna(p,bul(p,p.is),1,.45)}
        else if(P===3)oyna(p,klip.mtel,1,.4);else if(yr&&(da<45||p.ys)&&!p.surucu){const k=p.r<.42?klip.malk:p.r<.78?bul(p,'tez'):p.r<.88?klip.ffot:bul(p,'sel');oyna(p,k,1,.4);if(k.tek&&p.t>k.sure-.35){p.sn.set(p.son);p.t=0;p.gec=0;p.gs=.35}}
        else if(p.sev>0||P===1||P===2){if(P===2&&!p.cocuk){p.pt=(p.pt??0)-dt;if(p.pt<=0){p.pt=rr2(3,4.5);p.is=p.is==='sel'?'alk':'sel'}}const k=P===2&&!p.cocuk?bul(p,p.is||'sel'):P===2||P!==1&&p.r>.72?bul(p,'tez'):bul(p,'sel');if(p.k===k&&k.tek&&p.t>k.sure-.35){p.k=null;p.sn.set(p.son);oyna(p,k,1,.35,0);p.gec=0}else oyna(p,k,1,.35)}
        else if(p.g){oyna(p,bul(p,p.gi||'din'),1,.5);const q=p.g.L[p.gb??0];if(q&&q!==p)bakis(p,q.X,q.Z,1.5*q.bo*(q.cocuk?.8:1))}
        else{p.pt=(p.pt??0)-dt;if(p.pt<=0){p.pt=rr2(5,12);p.is=R0()<.35?'bak':'dur'}oyna(p,bul(p,p.is||'dur'),1,.6)}
        if(da<26&&hz>4&&P!==5&&P!==6)bakis(p,A.x,A.z,.8)}
      if(yr&&da<34&&hz>6)bakis(p,A.x,A.z,.8)}
    /* duvarın, direğin, saksının içine girmesin; arabanın önünde ve yanında kimse kalmasın */
    if(p.du)for(const q of L){const a=X-q.X,b=Z-q.Z;if(a>.62||a<-.62||b>.62||b<-.62||q===p)continue;const d=hypot(a,b)||.01;if(d<.62){const k=(.62-d)*min(1,dt*10)/d;p.ox+=a*k;p.oz+=b*k}}// kaçanlar iç içe geçmesin
    if(p.ox||p.oz||p.du||yur&&da<3.4){const x0=X,z0=Z;X=x+p.ox;Z=z+p.oz;let w=duvar(X,Z);const it=w=>{const a=X-w[0],b=Z-w[1];if(BE-abs(a)<BE-abs(b))X=w[0]+Math.sign(a)*BE;else Z=w[1]+Math.sign(b)*BE};if(w)it(w);
      if(p.du===1)for(const c of daireler){const a=X-c[0],b=Z-c[1],r=c[2]+.22;if(a<r&&a>-r&&b<r&&b>-r){const d=hypot(a,b)||.01;if(d<r){X+=a/d*(r-d);Z+=b/d*(r-d)}}}
      const dx=X-A.x,dz=Z-A.z,u=(dx*fx+dz*fz)*y1,v=dx*fz-dz*fx;const on=3.3+hz*.03,sn=u>on?1.42*(1-(u-on)/(hz*.3+.01)):1.42;if(u>-3.1&&abs(v)<sn&&(hz>.05||yk>.05||p.du||yur)){
        // yanda duracak yer var mı (duvara yaslanınca arabayla arada boşluk kalıyor mu)? yoksa öbür yana
        const uy=s=>{const a=X+fz*(s*1.45-v),b=Z-fx*(s*1.45-v),w=duvar(a,b);if(!w)return true;const x1=X,z1=Z;X=a;Z=b;it(w);const r=((X-A.x)*fz-(Z-A.z)*fx)*s>1.15;X=x1;Z=z1;return r};
        let s=u>on&&p.sy?p.sy:v>=0?1:-1;if(!uy(s)&&uy(-s))s=-s;p.sy=s;let k=s*(sn+.03)-v;if(u>on)k=clamp(k,-.4,.4);X+=fz*k;Z-=fx*k;const w=duvar(X,Z);if(w)it(w)}
      p.eng=p.du===1&&hypot(p.vx,p.vz)>1.5&&hypot(X-x0,Z-z0)<hypot(p.vx,p.vz)*dt*.35;p.ox=X-x;p.oz=Z-z}
    p.X=X=x+p.ox;p.Z=Z=z+p.oz;const e=aci(hd-p.dh),dn=clamp(e*min(1,dt*don*2.2),-don*dt,don*dt);p.dh=aci(p.dh+dn);
    // gövde: koşuya kalkarken öne, dönerken içe yatar; yerinde dönen küçük adımlar atar; irkilen kollarını kaldırıp sıçrar
    {const h1=eX&&dt>0?min(8,hypot(X-eX,Z-eZ)/dt):0,w=dt>0?dn/dt:0,q=min(1,dt*7),kos=p.du===1&&h1>.9;p.hz1=(p.hz1||0)+(h1-(p.hz1||0))*q;p.ey+=((kos?clamp(.05+(h1-p.hz1)*.05,-.05,.2):p.k?.yol?.018:0)-p.ey)*q;p.er+=(-clamp(w*h1*.028,-.16,.16)-p.er)*q;
    p.aw+=((p.k&&!p.k.yol&&!p.k.otur&&!p.du&&abs(w)>.55||p.du>1&&abs(w)>.7?.62:0)-p.aw)*min(1,dt*8);if(p.aw>.02)p.at+=dt*1.15;
    if(p.du===1&&p.kt<.55&&p.sert>7&&p.k){p.ih=.9;p.ik=klip.irk;p.ikol=0}p.iw+=(p.ih-p.iw)*min(1,dt*(p.ih?13:5));p.zip=p.du===1&&p.zv&&p.kt<.4?sin(p.kt/.4*PI)*p.zv:0}
    const m=min(1,dt*5);p.by+=(p.yb-p.by)*m;p.bp+=(p.pb-p.bp)*m;p.t+=dt*p.rt;if(!p.k.tek&&p.t>1e4)p.t%=p.k.sure;if(p.gec<1)p.gec=min(1,p.gec+dt/p.gs);if(p.uk){p.ut+=dt;p.uw+=((p.du?0:p.uh)-p.uw)*min(1,dt*6)}
    if(p.sabit){p.k=p.sabit;p.t=p.st;p.gec=1;p.uw=p.iw=p.aw=p.ey=p.er=0;p.by=p.bp=0}p.d2=(X-K.x)**2+(Z-K.z)**2;L.push(p)}
  TE.length=0;tasi(K,yon);ciz3(L,NM,NYK,YU,yon)}

/* gece ışığı: yakındaki lamba ve vitrinlerin toplam rengi ve yönü (kişi başına, seyrek hesaplanır) */
function geceIsik(p,D,o){let r=0,g=0,b=0,x=0,y=0,z=0;for(const l of isiklar){const a=l[0]-p.X,c=l[1]-p.Z,R=l[2],d=(a*a+c*c)/(R*R);if(d>=1)continue;const f=l[4]*(1-d)*(1-d),k=l[3],w=f*(k.r+k.g+k.b),h=3.2,n=1/sqrt(a*a+c*c+h*h);r+=k.r*f;g+=k.g*f;b+=k.b*f;x+=a*n*w;y+=h*n*w;z+=c*n*w}
  const n=1/(sqrt(x*x+y*y+z*z)||1),v=[x*n,y*n,z*n,r,g,b];for(let k=0;k<6;k++)D[o+(72+k)*4+3]=v[k]}
function ciz3(L,NM,NYK,YU,yon){cam.updateMatrixWorld();mt.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(mt);
  for(const p of L){p.Y=zeminY(p.X,p.Z);kr.center.set(p.X,p.Y+.95,p.Z);p.go=fr.intersectsSphere(kr);if(p.go&&p.d2>200){if(p.ka===undefined||!p.cz||(sayac+p.tip)%5===0)p.ka=kapali(cam.position,p.X,p.Z);if(p.ka)p.go=false}else p.ka=0;p.on=p.go?p.d2:p.d2<900?p.d2+4e3:1e9}
  L.sort((a,b)=>a.on-b.on);let n=0;for(const p of L){if(n<NM&&p.on<1e9){p.cz=1;n++}else{p.cz=0;birak(p)}}
  let yk=0;for(const m of YM)m.count=0;const D=KM.image.data,S=[],N2=[];
  for(let i=0;i<n;i++){const p=L[i],ilk=p.sat<0;if(ilk){p.sat=bosSat.pop();const o=p.sat*SG*4,r=p.ren;for(let k=0;k<6;k++)for(let c=0;c<3;c++)D[o+(72+k)*4+c]=r[k*3+c]}
    const o=p.sat*SG*4,d=sqrt(p.d2),tel=p.k===klip.mtel||p.k===klip.ffot||p.tel&&p.uw>.5;if(ilk||(p.k?.otur&&p.gec>=1&&d>9&&p.iw<.01?(sayac+p.sat)%4===0:p.go&&d<30||(sayac+p.sat)%(d>62?3:2)===0))durus(p);/* uzakta oturan ve yatan seyrek hesaplanır */
    if(U.uNight.value>.08&&(ilk||(sayac+p.sat*5)%14===0))geceIsik(p,D,o);
    D[o+312]=p.tip;D[o+313]=tel?p.k===klip.ffot?1:2:0;D[o+314]=p.ton;if(tel)D.set(govde[p.tip].tk[p.k===klip.ffot?1:0],o+316);
    o3.position.set(p.X,p.Y+p.zip,p.Z);o3.rotation.set(p.ey,p.dh,p.er,'YXZ');o3.scale.setScalar(p.bo);o3.updateMatrix();p.mat=p.mat||new Float32Array(16);p.mat.set(o3.matrix.elements);
    const y=p.go&&yk<NYK&&d<(p.yak?YU*1.18:YU);p.yak=y;if(y){yk++;const M=YM[p.tip];if(M.count<NY){M.instanceMatrix.array.set(p.mat,M.count*16);M.userData.a.array[M.count++]=p.sat}N2.push(p)}else(p.go?S:N2).push(p)}
  for(const M of YM){M.visible=M.count>0||sayac<30;if(M.count){M.instanceMatrix.needsUpdate=true;M.userData.a.needsUpdate=true}}
  let k=0;for(const p of S){UM.instanceMatrix.array.set(p.mat,k*16);iU.array[k++]=p.sat}UM.count=UM.userData.uz=k;for(const p of N2){UM.instanceMatrix.array.set(p.mat,k*16);iU.array[k++]=p.sat}UM.userData.hep=k;UM.instanceMatrix.needsUpdate=true;iU.needsUpdate=true;
  // yer lekeleri
  let g=0;for(let i=0;i<n;i++){const p=L[i];if(!p.go||p.d2>3600||g+3>GN)continue;const s=sin(p.dh),c=cos(p.dh),b=p.bo,f=min(1,1.6-sqrt(p.d2)/38),a=p.ay,otr=p.poz===4&&!p.du;
    const koy=(x,y,z,en,by,al)=>{o3.position.set(p.X+(x*c+z*s)*b,p.Y+.018,p.Z+(z*c-x*s)*b);o3.scale.set(en,1,by);o3.updateMatrix();GM.instanceMatrix.array.set(o3.matrix.elements,g*16);gA.array[g++]=al*f};o3.rotation.set(0,p.dh,0);
    if(p.k?.yatik){koy(0,0,0,.95,2,.5);continue}koy((a[0]+a[3])/2*.7,0,(a[2]+a[5])/2*.7,1.05,.85,otr||p.k?.otur?.3:.42);for(let j=0;j<6;j+=3)koy(a[j],0,a[j+2],.25,.46,.8*clamp(1-(a[j+1]+p.zip)*7,0,1))}
  GM.count=g;GM.instanceMatrix.needsUpdate=true;gA.needsUpdate=true;KM.needsUpdate=true;son.n=n;son.yk=yk;son.uz=S.length;son.top=L.length}
export const son={n:0,yk:0,uz:0,top:0};
export const insanDurum=()=>({...son,KM,klip,govde,yayalar,oyna,bul,GR});
