/* Kayıp Albüm – yerinden oynayan eşya: türler, toplu çizim, bükülme ve fizikteki gövdeleri
   nesneTur('cop',{parca:[{geo,mat,kat,golge,al}] ya da model, hx,hy,hz, m, ...})  türü tanımlar
     geo'nun orijini ayak noktasıdır (y=0 zemin). hx,hy,hz kutunun yarı ölçüleri; oy: kutu ortasının ayaktan yüksekliği (verilmezse hy);
     agir: ağırlık merkezinin ayaktan yüksekliği (verilmezse oy); sekil, sek, sur, hs, ds, yuz, bag, kx, kz, nok (ağırlık merkezine göre), ses fizik.js'teki gibi
     cem:[[yarıçap,yükseklik],..] yuvarlanan gövdenin çemberleri (nok yerine), don: dik eksende dönme yarıçapı (kollu direk)
     vur(b,n), kop(b,n), adim(c,h,n), wm (en çok dönüş hızı rad/s; model'li türde verilmezse boyuna göre), vym (en çok yükselme hızı; model'li türde 10 m/s: 4 m), tik(dt,n), geri(n)  türe özel davranış; n: örnek {tur,x,y,z,h,s,c,yer:[[mesh,sıra],..]}
   nesneEkle('cop',[[x,y,z,dönüş,ölçek,renk],...]) → örnekler; nesneKur() hepsini kurar (bitirEsya sonunda, bir kez)
   nesneTik(dt,A) her kare; nesneToparla() her şeyi ilk yerine koyar

   TOPLU ÇİZİM: aşağıdaki parçaların hepsi, hangi türden olursa olsun, tek çizim çağrısında (ayrıca bir gölge, bir cam, bir yansıma) çizilir:
     parca:[{geo,toplu:1,rough,metal}]  ya da malzemesi userData.duz işaretli olan parçalar (düz renkli, dokusuz, köşe renkli)
     model:q=>geo | {geo,cam}   q=0,1,2 ayrıntı kademesi; geo'da istenirse aM=[pürüz,metal,cins,bayrak] özelliği (cins: bak CINS; bayrak: 1 örneğin rengiyle boyanır, 2·p gizlenebilir parça p=1..15)
     lod:[d0,d1,d2]  kademe uzaklıkları (m), en sonrası çizilmez; golge:0 gölgesiz; yansi:1 ıslak yolda yansır; hale:1 cam geometrisi (ışık halesi, cins 15) uzakta da çizilir
     Uzaklık, görüş alanı ve gölge kutusu her karede burada elenir; duran eşyanın işlemciye yükü yok gibidir.
   ÖRNEK ALANLARI (değişince guncel(n) çağır):
     n.bu=[yön,açı,menteşe yüksekliği,kıvrım boyu]  kalıcı bükülme: gövde menteşede ezilmiş boru gibi kıvrılır; yön n'nin kendi eksenlerinde (0=+z)
     n.sal=[yön,açı,boy]  esnek sallanma; n.bur gövdenin kendi ekseninde burulması (rad, bükülmeden önce; 2 m'den yukarısı tam döner); n.isik 0..1 lambanın gücü; n.maske gizlenen parçaların bitleri (p. parça: 1<<(p-1)); n.sak=1 hiç çizilmez
     n.km=[x,y,z] ağırlık merkezinin ayağa göre yeri (kopmuş, bükülmüş direkte eksenin dışındadır; yoksa [0,agir,0])
     n.sina  sinyal öbeği (trafik lambası: 0 kuzey–güney, 1 doğu–batı); n.uv=[u,v] doku kayması
   SERBEST PARÇA HAVUZU: havuzKur('kapak',12) nesneTur'dan sonra; parcaAt('kapak',{x,y,z,h ya da q,vx,vy,vz,wx,wy,wz,s,renk}) → örnek (en eskisi yeniden kullanılır); gec: kaç saniye hiçbir şeye değmesin; sabit:1 cisimsiz, olduğu yerde durur (kütük)
   nesneAn(A,x,z) uzaklığa göre ses gücü; sesCal(ad,güç,x,z,n) aynı eşyadan art arda gelen sesi seyreltir; oynat(n) her karede tik almasını sağlar */
import {T,PI,sc,cam,U,mal,gunes,kalite,cvs,tex,ren} from './cekirdek.js';
import {zeminY} from './sehir.js';
import {Cisim,ekle,cikar,tasi,dinle,aktif,OY} from './fizik.js';
import * as SES from './ses.js';
const {abs,min,max,floor,sin,cos}=Math,hypot=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
const TUR={},HEP=[],OYN=new Set;export const nesneler=HEP,oynayan=OYN,turler=TUR;
export const CINS={boya:0,ahsap:1,dokum:2,galvaniz:3,plastik:4,tas:5,kumas:6,resim:7,yaprak:8,metal:9,lamba:10,sinyal:11,cam:12,isik:13,toprak:14,hale:15};
export const nesneTur=(ad,o)=>{TUR[ad]={ad,parca:[],oy:o.hy,agir:o.oy??o.hy,sek:.25,sur:.6,ses:'plastik',L:[],...o};return TUR[ad]};
const yeni=(t,x,y,z,h=0,s=1,renk)=>{const n={no:HEP.length,tur:t,x,y,z,h,s,renk,yer:[],c:null,oyn:0,uz:0,gx:x,gy:y,gz:z,q:[0,sin(h/2),0,cos(h/2)],bu:null,sal:null,bur:0,isik:1,maske:0,maske0:0,sak:0,sina:0,uv:null,rk:null,dr:null};t.L.push(n);HEP.push(n);return n};
export const nesneEkle=(ad,L)=>{const t=TUR[ad];return L.map(([x,y,z,h=0,s=1,renk])=>yeni(t,x,y,z,h,s,renk))};
const o3=new T.Object3D,m4=new T.Matrix4,q4=new T.Quaternion,v3=new T.Vector3,s3=new T.Vector3,rc=new T.Color,BOY=144;
export const oynat=n=>{n.oyn=1;OYN.add(n)};

/* ---------- toplu çizim: geometri ve örnek bilgisi dokuda, tek çağrıda hepsi ---------- */
const KU=32,KV=KU*3,GEN=1024,OG=320,OT=5,GD=[];// küme: 32 üçgen
let gT,oT,oD,ana,cm,cm2,gol,oKirli=0,hazir=0,kS;const EN=9000;// kS: dokunun bu karede değişen satırları
/* köşe karartması: modelin kendi doluluğundan kaba bir hesap (girintiler, yere yakın yerler koyulaşır) */
function karart(P,N,n){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n*3;i++){const k=i%3;a[k]=min(a[k],P[i]);b[k]=max(b[k],P[i])}const h=max(.045,max(b[0]-a[0],b[1]-a[1],b[2]-a[2])/30),W=[0,1,2].map(k=>floor((b[k]-a[k])/h)+3),G=new Uint8Array(W[0]*W[1]*W[2]),ix=(x,y,z)=>{const i=floor((x-a[0])/h)+1,j=floor((y-a[1])/h)+1,k=floor((z-a[2])/h)+1;return i<0||j<0||k<0||i>=W[0]||j>=W[1]||k>=W[2]?-1:(k*W[1]+j)*W[0]+i};
  for(let t=0;t<n;t+=3){const i=t*3,L=max(hypot(P[i+3]-P[i],P[i+4]-P[i+1],P[i+5]-P[i+2]),hypot(P[i+6]-P[i],P[i+7]-P[i+1],P[i+8]-P[i+2])),m=min(24,Math.ceil(L/h)+1);for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++){const p=u/m,q=v/m,r=1-p-q,k=ix(P[i]*r+P[i+3]*p+P[i+6]*q,P[i+1]*r+P[i+4]*p+P[i+7]*q,P[i+2]*r+P[i+5]*p+P[i+8]*q);if(k>=0)G[k]=1}}
  const o=new Float32Array(n);for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],u=N[i*3],v=N[i*3+1],w=N[i*3+2],e=abs(v)<.8?[-w,0,u]:[1,0,0],l=hypot(...e)||1,ex=e[0]/l,ez=e[2]/l,fx=v*ez,fy=w*ex-u*ez,fz=-v*ex;let d=0;for(let k=0;k<7;k++){const c=k?.62:1,s=k?.78:0,q=k*1.047,A=cos(q)*s,B=sin(q)*s,dx=u*c+ex*A+fx*B,dy=v*c+fy*B,dz=w*c+ez*A+fz*B;let o1=0;for(const r of[1.9,3.4]){const Y=y+dy*r*h;if(Y<.0){o1=max(o1,.55);continue}const g=ix(x+dx*r*h,Y,z+dz*r*h);if(g>=0&&G[g])o1=max(o1,r<2?1:.7)}d+=o1*(k?.13:.22)}o[i]=max(.25,1-.8*d)}return o}
const beyaz=[1,1,1,1];
/* bir geometriyi depoya koy → küme listesi [[ilk köşe,köşe sayısı],...] */
function depola(L){const P=[],N=[],C=[],V=[],M=[],w=[];
  for(const {geo:g,rough=.72,metal=0,cins=0} of L){const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv,a=g.attributes.aM,e=g.attributes.aE,I=g.index,K=I?I.count:p.count;for(let i=0;i<K;i++){const j=I?I.getX(i):i;P.push(p.getX(j),p.getY(j),p.getZ(j));N.push(n.getX(j),n.getY(j),n.getZ(j));C.push(c?c.getX(j):1,c?c.getY(j):1,c?c.getZ(j):1);V.push(u?u.getX(j):0,u?u.getY(j):0);if(a)M.push(a.getX(j),a.getY(j),a.getZ(j),a.getW(j));else M.push(rough,metal,cins,0);w.push(e?e.getX(j):0)}}
  const n=P.length/3,K=[];if(!n)return{K,R:0,n:0};const ao=karart(P,N,n),f=GD.length/8;let R=0;const s8=v=>Math.round(min(1,max(0,v))*255);
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];R=max(R,hypot(x,y,z));let a=N[i*3],b=N[i*3+1],c=N[i*3+2];const l=abs(a)+abs(b)+abs(c)||1;a/=l;b/=l;c/=l;if(c<0){const q=a;a=(1-abs(b))*(a<0?-1:1);b=(1-abs(q))*(b<0?-1:1)}
    const nk=s8(a*.5+.5)+s8(b*.5+.5)*256+s8(M[i*4+2]===10||M[i*4+2]===11?1:ao[i])*65536,ck=s8(Math.sqrt(C[i*3]))+s8(Math.sqrt(C[i*3+1]))*256+s8(Math.sqrt(C[i*3+2]))*65536,mk=Math.round(M[i*4]*63)+Math.round(M[i*4+1]*63)*64+M[i*4+2]*4096+M[i*4+3]*65536,ol=M[i*4+2]===7?1:8,uk=Math.round((((V[i*2]/ol)%1+1)%1||(V[i*2]?1:0))*4095)+Math.round((((V[i*2+1]/ol)%1+1)%1||(V[i*2+1]?1:0))*4095)*4096;
    GD.push(x,y,z,nk,ck,mk,uk,w[i])}
  for(let i=0;i<n;i+=KV)K.push([f+i,min(KV,n-i)]);return{K,R,n:n/3}}
const VH=`attribute vec3 aN;uniform highp sampler2D uGT,uOT;uniform float uNight;varying vec4 vK,vMt;varying vec3 vL,vEm,vLn;varying vec2 vU2;vec3 nP,nN;
vec3 cv(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void buk(inout vec3 p,inout vec3 n,float a,float yo,float y0,float L,float ez){float s=p.y-y0;if(abs(a)<.0004||s<=0.)return;vec2 d=vec2(sin(yo),cos(yo)),e=vec2(d.y,-d.x);float u=dot(p.xz,d),v=dot(p.xz,e),k=min(s/L,1.),t=a*k,c=cos(t),q=sin(t);
 float sq=ez*sin(3.1416*k)*min(1.,abs(a)*1.3);u*=1.-.6*sq;v*=1.+.3*sq;vec2 m=vec2(1.-c,q)*L/a;if(s>L)m+=(s-L)*vec2(q,c);p.xz=d*(m.x+u*c)+e*v;p.y=y0+m.y-u*q;float nu=dot(n.xz,d);vec2 nn=vec2(nu*c+n.y*q,-nu*q+n.y*c);n.xz+=d*(nn.x-nu);n.y=nn.y;}
void nesneK(){int i=int(position.x+.5);vK=vec4(1.);vMt=vec4(0.);vL=vEm=vec3(0.);vLn=vec3(0.,1.,0.);vU2=vec2(0.);nN=vec3(0.,1.,0.);nP=vec3(0.,-90.,0.);if(float(i)>=aN.z)return;
 int g=(int(aN.y+.5)+i)*2,o=int(aN.x+.5)*${OT};vec4 A=texelFetch(uGT,ivec2(g%${GEN},g/${GEN}),0),B=texelFetch(uGT,ivec2((g+1)%${GEN},(g+1)/${GEN}),0);ivec2 r=ivec2(o%${OG},o/${OG});
 vec4 O0=texelFetch(uOT,r,0),Q=texelFetch(uOT,r+ivec2(1,0),0),O2=texelFetch(uOT,r+ivec2(2,0),0),O3=texelFetch(uOT,r+ivec2(3,0),0),O4=texelFetch(uOT,r+ivec2(4,0),0);
 float n0=mod(A.w,256.),n1=mod(floor(A.w/256.),256.);vec3 n=vec3(vec2(n0,n1)/127.5-1.,0.);n.z=1.-abs(n.x)-abs(n.y);if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);
 vec3 c=vec3(mod(B.x,256.),mod(floor(B.x/256.),256.),floor(B.x/65536.))/255.;c*=c;float kd=mod(floor(B.y/4096.),16.),by=floor(B.y/65536.),pr=floor(by*.5);vMt=vec4(mod(B.y,64.)/63.,mod(floor(B.y/64.),64.)/63.,kd,0.);vU2=vec2(mod(B.z,4096.),floor(B.z/4096.))/4095.*(kd>6.5&&kd<7.5?1.:8.);
 float ms=abs(O4.w);if(pr>.5&&((int(ms+.1)>>int(pr-.5))&1)==1)return;
 vec3 p=A.xyz;vL=p;vLn=n;float si=O3.w;bool boy=mod(by,2.)>.5;if(kd>6.5&&kd<7.5){if(boy)vU2+=O4.xy;}else if(boy)c*=O4.rgb;vK=vec4(c,floor(A.w/65536.)/255.);
 if(kd>9.5&&kd<10.5)vEm=c*mix(.55,9.,uNight)*si;else if(kd>12.5&&kd<13.5)vEm=c*mix(.35,3.,uNight)*si;
 else if(kd>14.5)vEm=c*uNight*si;
 else if(kd>10.5&&kd<11.5){float s=mod(uT+O4.z*10.,20.),ye=step(s,8.),kr=step(10.,s),sa=1.-ye-kr,so=mix(.02,.002,uNight);vEm=(c.r*vec3(1.,.05,.03)*(so+kr)+c.g*vec3(1.,.5,.03)*(so+sa)+c.b*vec3(.05,1.,.35)*(so+ye))*mix(3.5,7.,uNight)*si;vK.rgb=vec3(.03)+mix(.12,.05,uNight)*c;}
 if(B.w>.001)p+=vec3(.45,.7,.8)*sin(uT*2.6+p.x*3.1+p.y*2.3+float(o))*B.w*.09+vec3(sin(uT*1.7+p.y*2.+float(o)),0.,cos(uT*1.3+p.x*2.))*B.w*.03;
 if(abs(O3.z)>.0005){float t=O3.z*clamp(p.y*.5,0.,1.),q=sin(t),w=cos(t);p.xz=vec2(p.x*w+p.z*q,-p.x*q+p.z*w);n.xz=vec2(n.x*w+n.z*q,-n.x*q+n.z*w);}
 buk(p,n,O3.x,O3.y,0.,O4.w<0.?1.:3.2,0.);buk(p,n,O2.y,O2.x,O2.z,max(O2.w,.05),1.);
 nP=O0.xyz+cv(Q,p*O0.w);nN=cv(Q,n);
 if(kd>14.5){vec2 k=(vU2-.5)*vMt.x*8.*step(.02,uNight*si);nP+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*k.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*k.y;nP+=normalize(cameraPosition-nP)*.5;}}`;
const ALB=`{vec3 c=vK.rgb;int kd=int(vMt.z+.5);vec2 q=abs(vLn.y)>.7?vL.xz:vec2(vL.x+vL.z*.93,vL.y);vec4 z=texture2D(uNz,q*.83+.17),z2=texture2D(uNz,q*2.9);nR=vMt.x;nM=vMt.y;float kir=1.;
if(kd==1){vec4 g=texture2D(uNz,vec2(vU2.x*.11,vU2.y*1.7)),h=texture2D(uNz,vec2(vU2.x*.035,vU2.y*.45)+.4);c*=.52+.5*g.r+.42*h.g;c=mix(c,c*vec3(.42,.36,.33),smoothstep(.62,.85,h.a)*.5);nR+=.12*(g.r-.5);}
else if(kd==7){c*=texture2D(uAt,vU2).rgb;}
else if(kd==2){c*=.8+.4*z2.r;nR+=.2*(z2.r-.5);}
else if(kd==3){float s=texture2D(uNz,q*1.9).b;c*=.72+.3*z.g+.22*s;nR+=.22*(z2.g-.5);}
else if(kd==5){c*=.62+.42*z2.r+.3*z.g;c*=1.-.35*smoothstep(.55,.8,z.a);}
else if(kd==6){float w=sin(q.x*420.)*sin(q.y*420.);c*=.88+.16*z.g+.05*w*(1.-smoothstep(3.,9.,wL));}
else if(kd==14){c*=.45+1.*z2.r*z.g*1.6;}
else if(kd==0||kd==4||kd==9){c*=.9+.18*z.g;nR+=.14*(z.a-.45);float p=smoothstep(.735,.77,texture2D(uNz,q*.37+.6).a*.6+z2.g*.42);if(kd==0)c=mix(c,mix(vec3(.2,.085,.035),vec3(.3,.29,.28),z2.r),p*.75*smoothstep(.9,.05,vL.y));}
if(kd<7||kd==9)kir=mix(.62+.3*z.g,1.,smoothstep(0.,.42,vL.y));c*=kir*mix(.42,1.,vK.a);c*=1.-.22*uWet;nR=clamp(nR*mix(1.,.62,uWet),.05,1.);nA=vK.a;diffuseColor.rgb=c;}`;
const OPT={vh:VH,vn:'nesneK();objectNormal=nN;',v:'transformed=nP;',fh:'uniform sampler2D uAt;varying vec4 vK,vMt;varying vec3 vL,vEm,vLn;varying vec2 vU2;float nR=.7,nM=0.,nA=1.;',alb:ALB,ro:'roughnessFactor=nR;',me:'metalnessFactor=nM;',em:'totalEmissiveRadiance+=vEm;',li:'reflectedLight.indirectDiffuse*=mix(.5,1.,nA);reflectedLight.indirectSpecular*=mix(.35,1.,nA)*mix(.45,1.,smoothstep(0.,1.2,vL.y));if(vMt.z>7.5&&vMt.z<8.5)reflectedLight.directDiffuse+=uSunC*diffuseColor.rgb*pow(max(dot(wV,uSunD),0.),3.)*.8*(1.-uNight*.8);'};
/* resimli yüzeyler (levha, afiş, kasa yazısı) için ortak doku; esya-sokak.js çizer */
export const atlas={value:null};
const KG={value:null},KO={value:null},UU={uGT:KG,uOT:KO,uAt:atlas};
function kume(m,kat){const g=new T.InstancedBufferGeometry,a=new Float32Array(KV*3);for(let i=0;i<KV;i++)a[i*3]=i;g.setAttribute('position',new T.BufferAttribute(a,3));const d=new T.InstancedBufferAttribute(new Float32Array(EN*3),3);d.setUsage(T.DynamicDrawUsage);g.setAttribute('aN',d);g.instanceCount=0;const o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.set(kat);o.d=d;o.n=0;sc.add(o);return o}
const derin=()=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.customProgramCacheKey=()=>'nesneG';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,UU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;\n'+VH).replace('#include <begin_vertex>','#include <begin_vertex>\nnesneK();transformed=nP;')};return m};
/* modelin (x,y,z) noktasının bükülmüş ve burulmuş direkteki yeri (gölgelendiricideki hesabın aynısı) */
export function bukNok(n,x,y,z){const b=n.bu,t=n.bur*min(1,max(0,y*.5));if(t){const q=sin(t),w=cos(t),X=x*w+z*q;z=-x*q+z*w;x=X}if(!b||abs(b[1])<.0004||y<=b[2])return[x,y,z];const L=max(b[3],.05),a=b[1],s=y-b[2],dx=sin(b[0]),dz=cos(b[0]),u=x*dx+z*dz,v=x*dz-z*dx,k=min(s/L,1)*a,c=cos(k),q=sin(k),e=max(0,s-L),X=(1-c)*L/a+e*q+u*c;return[dx*X+dz*v,b[2]+q*L/a+e*c-u*q,dz*X-dx*v]}
/* örneğin bilgisini dokuya yaz */
export function guncel(n){const d=oD,i=n.no*OT*4,b=n.bu,s=n.sal,r=n.rk;if(!d)return;oKirli=1;kS[floor(n.no*OT/OG)]=1;d[i]=n.gx;d[i+1]=n.gy;d[i+2]=n.gz;d[i+3]=n.s;d[i+4]=n.q[0];d[i+5]=n.q[1];d[i+6]=n.q[2];d[i+7]=n.q[3];if(b){d[i+8]=b[0];d[i+9]=b[1];d[i+10]=b[2];d[i+11]=b[3]}else d[i+9]=0;if(s){d[i+12]=s[1];d[i+13]=s[0]}else d[i+12]=0;d[i+14]=n.bur;d[i+15]=n.isik;if(n.uv){d[i+16]=n.uv[0];d[i+17]=n.uv[1]}else{d[i+16]=r?r[0]:1;d[i+17]=r?r[1]:1}d[i+18]=n.sina!==undefined&&n.tur.sinyal?n.sina:r?r[2]:1;d[i+19]=n.tur.kisa?-(n.maske+.25):n.maske}
async function topluKur(ara){const V=Object.values(TUR);let za=performance.now();for(const t of V){if(ara&&performance.now()-za>60){await ara();za=performance.now()}const L=[],topla=q=>{const o=[],c=[];for(const p of t.parca)if(p.toplu||p.mat?.userData?.duz)o.push({geo:p.geo,rough:p.rough??p.mat?.roughness,metal:p.metal??p.mat?.metalness,cins:p.cins});if(t.model){const m=t.model(q);if(m.isBufferGeometry)o.push({geo:m});else{o.push({geo:m.geo});if(m.cam)c.push({geo:m.cam})}}return[o,c]};
    if(!t.model&&!topla(0)[0].length)continue;const say=t.model?3:1;for(let q=0;q<say;q++){const [o,c]=topla(q),a=depola(o),b=c.length?depola(c):null;t.R=max(t.R||0,a.R,b?.R||0);L.push({K:a.K,C:b?.K||null,n:a.n})}t.L3=L;while(L.length<3)L.push(L[L.length-1]);const b=2*max(t.hx||.3,t.hy||.3,t.hz||.3);t.lod=t.lod||[20,55,min(300,max(85,60+b*42))]}
  const h=Math.ceil(GD.length/4/GEN),g=new Float32Array(GEN*h*4);g.set(GD);GD.length=0;gT=new T.DataTexture(g,GEN,h,T.RGBAFormat,T.FloatType);gT.needsUpdate=true;KG.value=gT;gT.onUpdate=()=>{};
  const H=Math.ceil((HEP.length+4)*OT/OG);oD=new Float32Array(OG*H*4);kS=new Uint8Array(H);for(const t of V)t.sno=Int32Array.from(t.L,n=>n.no*OT*4);oT=new T.DataTexture(oD,OG,H,T.RGBAFormat,T.FloatType);oT.needsUpdate=true;KO.value=oT;
  if(!atlas.value)atlas.value=tex(cvs(4,4,x=>{x.fillStyle='#fff';x.fillRect(0,0,4,4)}));
  // cam: önce arka yüzler, sonra ön yüzler (iki ayrı örgü; tek çift yüzlü malzeme her karede iki kez yeniden kurulurdu)
  const M=mal({roughness:.7,metalness:0},{...OPT,u:UU}),[C,C2]=[T.BackSide,T.FrontSide].map(side=>mal({roughness:.06,metalness:0,transparent:true,depthWrite:false,side},{...OPT,u:UU,alb:'diffuseColor.rgb=vK.rgb*.35;nR=.06;{float f=1.-abs(dot(wV,nW));diffuseColor.a=vK.a*mix(.2,.72,f*f*f);}if(vMt.z>14.5){float r=max(0.,1.-2.*length(vU2-.5));diffuseColor=vec4(0.,0.,0.,(r*r*r*.42+pow(r,9.)*.5)*min(1.,uNight));}'}));
  ana=kume(M,0);ana.receiveShadow=true;cm=kume(C,3);cm.renderOrder=8;cm2=new T.Mesh(cm.geometry,C2);cm2.frustumCulled=false;cm2.layers.set(3);cm2.renderOrder=8;sc.add(cm2);gol=kume(M,3);gol.castShadow=true;gol.customDepthMaterial=derin();
  // ana örgü: oyuncunun kamerasında hepsi, ıslak yolun yansımasında yalnızca direkler, araba yansımasında hiçbiri
  ana.onBeforeRender=(r,s,c)=>{ana.geometry.instanceCount=c===cam?ana.n:c.layers.isEnabled(2)?ana.nY:0};cm.onBeforeRender=cm2.onBeforeRender=(r,s,c)=>{cm.geometry.instanceCount=c===cam?cm.n:0};
  gol.onBeforeRender=()=>{gol.geometry.instanceCount=0};gol.onBeforeShadow=()=>{gol.geometry.instanceCount=gol.n};gol.onAfterShadow=()=>{gol.geometry.instanceCount=0};
  for(const n of HEP){if(n.renk){rc.set(n.renk);n.rk=[rc.r,rc.g,rc.b]}guncel(n)}SIRA=V.filter(t=>t.L3).sort((a,b)=>(b.yansi||0)-(a.yansi||0));
  const e=sc.onBeforeRender;sc.onBeforeRender=(...a)=>{e?.apply(sc,a);if(a[2]===cam||a[2].layers.isEnabled(2))sirala()};hazir=1}
let SIRA=[];const fr=new T.Frustum,pv=new T.Matrix4;let sonK='';
/* değişen satırları ekran kartına gönder (bütün doku 350 KB; tek eşya oynayınca bir satır, 5 KB yeter) */
function satirYolla(){const P=ren.properties.get(oT),h=kS.length;let n=0;for(let y=0;y<h;y++)n+=kS[y];if(!P.__webglTexture||oT.version!==P.__version||n>h*.6){oT.needsUpdate=true;kS.fill(0);return}
  const g=ren.getContext();ren.state.activeTexture(g.TEXTURE0);ren.state.bindTexture(g.TEXTURE_2D,P.__webglTexture);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);
  for(let y=0;y<h;y++){if(!kS[y])continue;let b=y;while(b<h&&kS[b])kS[b++]=0;g.texSubImage2D(g.TEXTURE_2D,0,0,y,OG,b-y,g.RGBA,g.FLOAT,oD.subarray(y*OG*4,b*OG*4));y=b}ren.state.unbindTexture()}
/* bu karede çizilecek kümeleri seç */
export const cizilen={nesne:0,ucgen:0,golge:0};
export function sirala(){const e=cam.matrixWorld.elements,k=e[12]+e[8]*7+e[13]*3+e[14]*5+e[9]*11+cam.fov;if(k===sonK&&!oKirli)return;sonK=k;if(oKirli){satirYolla();oKirli=0}
  pv.copy(cam.matrixWorld).invert().premultiply(cam.projectionMatrix);fr.setFromProjectionMatrix(pv);const P=fr.planes,X=e[12],Y=e[13],Z=e[14],fx=-e[8],fz=-e[10],kk=[.62,.8,1,1.35][kalite.ad]??1,A=ana.d.array,C=cm.d.array,G=gol.d.array,gt=gunes.target.position,ge=gunes.shadow.camera.right;let a=0,c=0,g=0,yn=-1,say=0;
  for(const t of SIRA){if(!t.yansi&&yn<0)yn=a;const [d0,d1,d2]=t.lod,D2=(d2*kk)**2,D1=(d1*kk)**2,D0=(d0*kk)**2,L=t.L3,gl=t.golge!==0,gu=(t.gu||(t.R>3?75:44))**2,SN=t.sno;for(let j=0;j<SN.length;j++){const o=SN[j],dx=oD[o]-X,dy=oD[o+1]-Y,dz=oD[o+2]-Z,d=dx*dx+dy*dy+dz*dz;if(d>D2)continue;const n=t.L[j];if(n.sak)continue;const r=t.R*n.s,q=d<D0?0:d<D1?1:2;let ic=1;for(let i=0;i<5;i++){const p=P[i<4?i:5];if(p.normal.x*n.gx+p.normal.y*n.gy+p.normal.z*n.gz+p.constant<-r){ic=0;break}}
      if(ic){say++;for(const k of L[q].K){if(a>=EN)break;A[a*3]=n.no;A[a*3+1]=k[0];A[a*3+2]=k[1];a++}if(L[q].C&&(q<2||t.hale))for(const k of L[q].C){C[c*3]=n.no;C[c*3+1]=k[0];C[c*3+2]=k[1];c++}}
      if(gl&&d<gu&&abs(n.gx-gt.x)<ge+r+2&&abs(n.gz-gt.z)<ge+r+2&&(ic||dx*fx+dz*fz>-14))for(const k of L[d<150?min(1,q+1):2].K){if(g>=EN)break;G[g*3]=n.no;G[g*3+1]=k[0];G[g*3+2]=k[1];g++}}}
  ana.n=a;ana.nY=yn<0?a:yn;cm.n=c;gol.n=g;cizilen.nesne=say;cizilen.ucgen=a*KU;cizilen.golge=g*KU;for(const [o,m] of[[ana,a],[cm,c],[gol,g]]){o.visible=m>0||o===ana;o.d.clearUpdateRanges();if(m){o.d.addUpdateRange(0,m*3);o.d.needsUpdate=true}}cm2.visible=cm.visible}

/* ---------- yer ---------- */
/* örneğin çizim matrisini yaz; kare dışına çıkan parça görünmez olmasın diye kürenin sınırı büyür */
export function matris(n,m){for(const [g,i] of n.yer){g.setMatrixAt(i,m);g.instanceMatrix.needsUpdate=true;if(g.boundingSphere){v3.setFromMatrixPosition(m);const d=v3.distanceTo(g.boundingSphere.center)+4;if(d>g.boundingSphere.radius)g.boundingSphere.radius=d}}}
function ciz(c){const n=c.n;if(n.dr?.dur)return;const K=n.km;if(K)c.yer(-K[0]*n.s,-K[1]*n.s,-K[2]*n.s,v3);else c.yer(0,-n.tur.agir*n.s,0,v3);n.gx=v3.x;n.gy=v3.y;n.gz=v3.z;const q=n.q;q[0]=c.qx;q[1]=c.qy;q[2]=c.qz;q[3]=c.qw;if(n.yer.length){q4.set(c.qx,c.qy,c.qz,c.qw);m4.compose(v3,q4,s3.setScalar(n.s));matris(n,m4)}if(n.tur.L3)guncel(n);oynat(n)}
/* yere değen noktalar verilmemişse kutunun köşeleri, silindirin iki çemberi (ağırlık merkezine göre) */
const nokYap=t=>{const N=[],a=t.oy-t.hy-t.agir,b=t.oy+t.hy-t.agir;if(t.cem){for(const [r,y] of t.cem)for(let i=0;i<6;i++)N.push(cos(i*PI/3)*r,y-t.agir,sin(i*PI/3)*r);for(const [r,y] of t.cem)N.push(r,y-t.agir,0);return N}if(t.sekil==='kure')return undefined;for(const y of[a,b])if(t.sekil==='silindir')for(let i=0;i<8;i++)N.push(cos(i*PI/4)*t.hx,y,sin(i*PI/4)*t.hz);else for(const u of[-1,1])for(const w of[-1,1])N.push(u*t.hx,y,w*t.hz);return N};
/* araba bir eşyayı duvara ya da ağaca sıkıştırırsa eşya arabayı durduramaz: kütlesinin alabileceği hızdan fazlasını aldıysa kısa süre içinden geçilir */
const sikis=(b,n)=>{const c=n.c,t=U.uT.value;if(n.gecT>t)return'gec';if(!b.oyuncu||c.bag||b.g<1.2)return 1;if(t-(n.skT??-9)>.6)n.skK=n.skV=0;n.skT=t;n.skV=max(n.skV,b.g);const q=1.3*c.m/(c.m+b.m);n.skK+=b.g*q;if(n.skK>n.skV*q*1.6+.6){n.gecT=t+.7;return'gec'}return 1};
const govde=n=>{const t=n.tur,s=t.agir,d=t.oy-t.agir,k=n.s,{hx,hy,hz,kx,kz,sekil,sek,sur,hs,ds,yuz}=t,nok=t.nok||(t.nok=nokYap(t)),cem=t.cem,o={x:n.x,y:n.y+s*k,z:n.z,h:n.h,hx:hx*k,hy:hy*k,hz:hz*k,my:d*k,m:t.m*k*k*k,sek,sur,bag:(t.bag||0)*k*k,ad:t.ses,n,ciz};for(const [a,v] of Object.entries({sekil,hs,ds,yuz}))if(v!==undefined)o[a]=v;if(kx!==undefined)o.kx=kx*k;if(kz!==undefined)o.kz=kz*k;if(nok)o.nok=nok.map(v=>v*k);o.vur=b=>{const r=t.vur?t.vur(b,n):1;return r==='gec'||r==='kati'?r:sikis(b,n)};if(t.kop)o.kop=b=>t.kop(b,n);{const w=t.wm??(t.model&&t.sekil!=='kure'?min(20,max(5,9/max(hx,hy,hz))):0),w2=w*w,vy=t.vym??(t.sekil==='kure'?0:9),f=t.adim;if(t.model||w||vy||f)o.ozel=(c,h)=>{if(vy&&c.vy>vy)c.vy=vy;const R=c.R,u=abs(R[4]);
    if(cem){const l=hypot(R[3],R[5]);if(l>.02)for(let i=0,j=cem.length*18;i<cem.length;i++,j+=3){const r=-cem[i][0]*k/l;c.nok[j]=R[3]*r;c.nok[j+2]=R[5]*r}}// yuvarlanan kenarın yere en yakın noktası
    if(cem&&u<.35){const W=hypot(c.wx,c.wy,c.wz);if(W>.2){const q=max(0,1-3*h/W);c.vx*=q;c.vz*=q;c.wx*=q;c.wy*=q;c.wz*=q}}// yuvarlanma direnci: ezik teneke sonsuza dek yuvarlanmaz
    if(c.vx*c.vx+c.vy*c.vy+c.vz*c.vz<.2&&c.wx*c.wx+c.wy*c.wy+c.wz*c.wz<1.5){c.yav=(c.yav||0)+h;if(c.yav>3)c.ut=1;if(u<.35||u>.97||c.yav>2.5){const q=1-5*h;c.vx*=q;c.vz*=q;c.wx*=q;c.wy*=q;c.wz*=q}}else c.yav=0;// yerde yatan ya da bir yere yaslanıp kalan şey sallanıp durmaz
    if(w){const q=c.wx*c.wx+c.wy*c.wy+c.wz*c.wz;if(q>w2){const k=w/Math.sqrt(q);c.wx*=k;c.wy*=k;c.wz*=k}}f?.(c,h,n)}}n.bag=o.bag;const c=new Cisim(o);if(t.don)c.iy=1/(c.m*t.don*t.don*k*k);n.ol={kx:c.kx,kz:c.kz,hy:c.hy,my:c.my,nok:c.nok};return c};
export async function nesneKur(ara){await topluKur(ara);await ara?.();for(const ad in TUR){const t=TUR[ad],K={},E=t.parca.filter(p=>!(p.toplu||p.mat?.userData?.duz));if(E.length)for(const n of t.L){const k=floor((n.x+288)/BOY)+','+floor((n.z+252)/BOY);(K[k]=K[k]||[]).push(n)}
    for(const k in K){const L=K[k];for(const p of E){const g=new T.InstancedMesh(p.geo,p.mat,L.length);L.forEach((n,i)=>{o3.position.set(n.x,n.y,n.z);o3.rotation.set(0,n.h,0);o3.scale.setScalar(n.s);o3.updateMatrix();g.setMatrixAt(i,o3.matrix);if(p.renkli!==0&&n.renk)g.setColorAt(i,rc.set(n.renk));n.yer.push([g,i])});g.castShadow=p.golge!==0;g.receiveShadow=p.al!==0;g.layers.set(p.kat??3);g.computeBoundingSphere();sc.add(g);p.kur?.(g,L)}}
    if(!t.m||t.havuz)continue;for(const n of t.L)n.c=ekle(govde(n))}}
/* ilk yerine koy */
/* örneği çizimden kaldır (kendi malzemesiyle çizilen tür): sıfır ölçekli matris; sınır küresine dokunmaz */
const M0=new T.Matrix4().makeScale(0,0,0);
export const gizle=n=>{for(const [g,i] of n.yer){g.setMatrixAt(i,M0);g.instanceMatrix.needsUpdate=true}};
export function nesneGeri(n){const t=n.tur;OYN.delete(n);n.oyn=0;n.uz=0;if(t.havuz){if(n.c?.var)cikar(n.c);n.sak=1;oKirli=1;if(n.yer.length)gizle(n);return}
  n.bu=n.sal=null;n.bur=0;n.isik=1;n.maske=n.maske0;n.sak=0;n.dr=n.km=null;n.t=n.gecT=0;if(n.c){const c=n.c;Object.assign(c,n.ol);c.bag=n.bag;c.yok=0;c.vt=0;tasi(c,n.x,n.y+t.agir*n.s,n.z,n.h);c.deg=0}
  n.gx=n.x;n.gy=n.y;n.gz=n.z;n.q=[0,sin(n.h/2),0,cos(n.h/2)];if(n.yer.length){o3.position.set(n.x,n.y,n.z);o3.rotation.set(0,n.h,0);o3.scale.setScalar(n.s);o3.updateMatrix();matris(n,o3.matrix)}if(t.L3)guncel(n);t.geri?.(n)}
/* yerine konan eşya, üstünde duranı uyandırabilir: uyanık kalan olmayana dek yinele */
export const nesneToparla=()=>{for(const n of[...OYN])nesneGeri(n);for(let k=0;k<5;k++){const L=aktif.filter(c=>c.n&&!c.n.tur.havuz);if(!L.length)break;for(const c of L)nesneGeri(c.n)}for(const f of toparlaninca)f()};
export const toparlaninca=[];

/* ---------- serbest parçalar ---------- */
/* türden n tane hazır parça: çağrılana kadar dünyada yoktur */
export function havuzKur(ad,n){const t=TUR[ad];t.havuz=1;t.si=0;for(let i=0;i<n;i++)yeni(t,0,-60,0).sak=1}
export function parcaAt(ad,o){const t=TUR[ad];if(!t||!hazir)return null;let n=t.L[t.si++%t.L.length];for(let i=0;i<t.L.length;i++){const k=t.L[(t.si+i)%t.L.length];if(k.sak){n=k;break}}if(!n.c)n.c=govde(Object.assign(n,{x:0,y:0,z:0,h:0,s:1}));const c=n.c;if(c.var)cikar(c);const q=o.q||[0,sin((o.h||0)/2),0,cos((o.h||0)/2)];n.sal=null;n.bur=0;n.uz=0;
  if(o.sabit){Object.assign(n,{sak:0,s:o.s||1,rk:null,bu:null,maske:o.maske||0,gx:o.x,gy:o.y,gz:o.z,q});guncel(n);oynat(n);return n}Object.assign(c,{x:o.x,y:o.y,z:o.z,qx:q[0],qy:q[1],qz:q[2],qw:q[3],vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,wx:o.wx||0,wy:o.wy||0,wz:o.wz||0,uyku:0,ut:0,yok:0,bag:0,son:0,vt:0});n.sak=0;n.s=o.s||1;n.rk=null;if(o.renk){rc.set(o.renk);n.rk=[rc.r,rc.g,rc.b]}if(o.rk)n.rk=o.rk;n.t=0;n.gecT=o.gec?U.uT.value+o.gec:0;n.bu=null;n.maske=o.maske||0;n.isik=o.isik??0;ekle(c);ciz(c);return n}

/* ---------- ses ---------- */
let sonS=0,sesSay=0;export const nesneAn=(x,z)=>1/(1+(hypot(x-OY.x,z-OY.z)/15)**2);
export function sesCal(ad,g,x,z,n){const t=performance.now();if(n){if(n.ss&&t-n.ss<130&&g<(n.sg||0)*1.5)return;n.ss=t;n.sg=g}if(t-sonS>1000){sonS=t;sesSay=0}g*=nesneAn(x,z);if(g<.03||sesSay++>14)return;try{SES.cal(ad,min(1,g),0,x,z)}catch(e){}}
dinle.push((a,b,g,x,y,z)=>{const n=b?.n||a.n;if(!n)return;const s=n.tur.ses;sesCal(s,min(1,g/(n.tur.m>30?13:9)+.05),x,z,n);n.tur.carp?.(n,g,x,y,z,b===n.c?a:b)});

/* ---------- her kare ---------- */
let st=0;
export function nesneTik(dt,A){for(const n of OYN)n.tur.tik?.(dt,n);
  st+=dt;if(st<1)return;st=0;// oyuncu uzaklaşınca eşya eski yerine döner
  for(const n of[...OYN]){const uz=n.tur.havuz||(n.x-A.x)**2+(n.z-A.z)**2>16900;n.uz=uz&&(n.gx-A.x)**2+(n.gz-A.z)**2>(n.tur.havuz?6400:16900)?n.uz+1:0;if(n.uz>(n.tur.havuz?6:25))nesneGeri(n)}}
