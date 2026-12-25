/* Kayıp Albüm – şehir arabalarının biçimi: her tip birkaç ölçüden kurulur, her ayrıntı düzeyi aynı kalıptan çıkar.
   Köşe verisi aM = [parça, cins, pürüz, derz uzaklığı].
   parça: 0 ön tampon 1 arka tampon 2 kaput 3 bagaj 4/5 ön kapılar 6/7 aynalar 8-11 tekerler 12 sürücü 13 yolcu 15 sabit; +.5 = içteki sert parça (buruşmaz)
   cins: 0 boya 1 cam 2 düz (plastik, lastik, döşeme) 3 metal 4 far 5 stop 6 ızgara 7 plaka 9 ışıklı tabela 10 damalı şerit 11 oyuncunun yazısı (yalnız onun arabasında) 12 kamyon kasasının resmi */
import {T,PI,clamp,lerp,sst} from './cekirdek.js';
const cc=new T.Color,RK={};const rk=h=>Array.isArray(h)?h:RK[h]||(cc.set(h),RK[h]=[cc.r,cc.g,cc.b]);
const tab=(K,z)=>{if(z<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(z<=K[i][0]){const a=K[i-1],b=K[i],t=(z-a[0])/(b[0]-a[0]);const p=K[i-2]||a,q=K[i+1]||b,m0=(b[1]-p[1])/(b[0]-p[0]||1)*(b[0]-a[0]),m1=(q[1]-a[1])/(q[0]-a[0]||1)*(b[0]-a[0]),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[1]+(t3-t2)*m1}return K[K.length-1][1]};
const us=(c,n)=>Math.sign(c)*Math.pow(Math.abs(c),2/n);
export const Q=(p,k,r=.5,c=[1,1,1])=>({p,k,r,c:rk(c)});

/* köşe paylaşan ağ toplayıcı */
export class Orgu{constructor(){this.v=[];this.i=[];this.n=0}
  nok(p,n,u,E,g=1){const c=E.c;this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2],E.p,E.k,E.r,g);return this.n++}
  /* nokta ızgarası; e(i,j) parça/cins verir (null = boş), g derz uzaklığı, yon(p) dışarıyı gösterir */
  yuz(G,o){const n=G.length,m=G[0].length,kp=o.kap?m:m-1,al=(i,j)=>G[clamp(i,0,n-1)][o.kap?(j+m)%m:clamp(j,0,m-1)],far=(i,j,di,dj)=>{let x=0,y=0,z=0;for(let k=1;k<6;k++){const a=al(i-di*k,j-dj*k),b=al(i+di*k,j+dj*k);x=b[0]-a[0];y=b[1]-a[1];z=b[2]-a[2];if(x*x+y*y+z*z>1e-6)break}return[x,y,z]},N=[];let s=0;const ters=(()=>{let q=0;for(let i=0;i<n;i+=2)for(let j=0;j<m;j++){const u=far(i,j,1,0),v=far(i,j,0,1),d=o.yon(G[i][j]);q+=(u[1]*v[2]-u[2]*v[1])*d[0]+(u[2]*v[0]-u[0]*v[2])*d[1]+(u[0]*v[1]-u[1]*v[0])*d[2]}return q})();
    for(let i=0;i<n;i++){const r=[];for(let j=0;j<m;j++){const u=far(i,j,1,0),v=far(i,j,0,1);let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];let l=Math.hypot(x,y,z);const p=G[i][j],d=o.yon(p);if(l<1e-8){[x,y,z]=d;l=Math.hypot(x,y,z)||1;if(ters<0){x=-x;y=-y;z=-z}}x/=l;y/=l;z/=l;if(o.orta&&Math.abs(p[0])<1e-4){const q=Math.hypot(y,z)||1;x=0;y/=q;z/=q}s+=x*d[0]+y*d[1]+z*d[2];r.push([x,y,z])}N.push(r)}
    const f=s<0?-1:1,M=new Map,E=typeof o.e==='function'?o.e:()=>o.e,ks=(i,j,e)=>{const J=o.kap?j%m:j,k=i*512+j;let h=M.get(e);if(!h)M.set(e,h=new Map);let q=h.get(k);if(q===undefined){const p=G[i][J],a=N[i][J];q=this.nok(p,[a[0]*f,a[1]*f,a[2]*f],o.u?o.u(i,j,p):[i/(n-1),j/kp],e,o.g?o.g(i,j,p):1);h.set(k,q)}return q},ay=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<1e-5;
    for(let i=0;i<n-1;i++)for(let j=0;j<kp;j++){const e=E(i,j);if(!e)continue;const k=o.kap?(j+1)%m:j+1,P=[G[i][j],G[i+1][j],G[i+1][k],G[i][k]],c=[ks(i,j,e),ks(i+1,j,e),ks(i+1,j+1,e),ks(i,j+1,e)];const t=(a,b,d)=>{if(ay(P[a],P[b])||ay(P[b],P[d])||ay(P[a],P[d]))return;f>0?this.i.push(c[a],c[b],c[d]):this.i.push(c[a],c[d],c[b])};const h=o.g?[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>Math.abs(o.g(a,b,G[a][o.kap?b%m:b]))):0;if(h&&h[1]+h[3]>h[0]+h[2]){t(0,1,3);t(1,2,3)}else{t(0,1,2);t(0,2,3)}}return this}
  geo(g,E,x=0,y=0,z=0,ry=0,rx=0,rz=0){if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,I=g.index,b=this.n;for(let i=0;i<p.count;i++)this.nok([p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z],[n.getX(i),n.getY(i),n.getZ(i)],[u?u.getX(i):0,u?u.getY(i):0],E);if(I)for(let i=0;i<I.count;i++)this.i.push(b+I.getX(i));else for(let i=0;i<p.count;i++)this.i.push(b+i);return this}
  kutu(x,y,z,w,h,d,E,ry=0,rx=0,rz=0){return this.geo(new T.BoxGeometry(w,h,d),E,x,y,z,ry,rx,rz)}
  /* köşeleri yumuşak yastık biçimi: koltuk, ayna, motor, gövde... */
  yas(x,y,z,a,b,c,E,n=4,s=8,rx=0,ry=0,rz=0){const g=new T.SphereGeometry(1,s,Math.max(4,s*.75|0)),p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),h=Math.hypot(X,Z)||1e-6,k=us(h,n),A=us(X/h,n)*k,B=us(Y,n),C=us(Z/h,n)*k;p.setXYZ(i,A*a,B*b,C*c);let u=Math.sign(A)*Math.pow(Math.abs(A),n-1)/a,v=Math.sign(B)*Math.pow(Math.abs(B),n-1)/b,w=Math.sign(C)*Math.pow(Math.abs(C),n-1)/c;const l=Math.hypot(u,v,w)||1;q.setXYZ(i,u/l,v/l,w/l)}return this.geo(g,E,x,y,z,ry,rx,rz)}
  cubuk(a,b,r,E,s=6){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),g=new T.CylinderGeometry(r,r,L,s);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return this.geo(g,E,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
  /* sol yarıyı sağa çevir */
  ayna(){const n=this.n,I=this.i.length,ES={4:5,6:7,8:9,10:11};for(let i=0;i<n;i++){const o=i*15,v=this.v.slice(o,o+15);v[0]*=-1;v[3]*=-1;const f=v[11]%1,q=v[11]-f;v[11]=(ES[q]??q)+f;if(v[12]===1&&v[13]===2)v[13]=3;this.v.push(...v)}this.n*=2;for(let i=0;i<I;i+=3)this.i.push(this.i[i]+n,this.i[i+2]+n,this.i[i+1]+n);return this}
  ekle(o){const b=this.n;for(const x of o.v)this.v.push(x);for(const x of o.i)this.i.push(x+b);this.n+=o.n;return this}
  suz(f){// yalnız istenen üçgenler
    const r=new Orgu,M=new Map;for(let i=0;i<this.i.length;i+=3){const o=this.i[i]*15;if(!f(this.v[o+11],this.v[o+12]))continue;for(let k=0;k<3;k++){const q=this.i[i+k];let y=M.get(q);if(y===undefined){y=r.n++;for(let a=0;a<15;a++)r.v.push(this.v[q*15+a]);M.set(q,y)}r.i.push(y)}}return r}
  yap(){const n=this.n,g=new T.BufferGeometry;for(const [ad,o,b] of[['position',0,3],['normal',3,3],['uv',6,2],['color',8,3],['aM',11,4]]){const d=new Float32Array(n*b);for(let i=0,w=0;i<n;i++)for(let k=0;k<b;k++)d[w++]=this.v[i*15+o+k];g.setAttribute(ad,new T.BufferAttribute(d,b))}
    g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));return g}}

/* ---------- ölçüler (metre) ---------- */
/* zf/zr burun ve kuyruk, W yarı en, yb marşpiyel altı, w teker yerleri, r teker, ys omuz yüksekliği, rs omuz yarıçapı,
   ko kaput arkası, A/C direk: [alt z, üst x,y,z, alt kavis, üst kavis], kapı derzleri d, jant biçimi */
const NRM={R:{pf:[[0,-.07],[.18,-.015],[.42,0],[.6,-.012],[.8,-.05],[1,-.1]],pr:[[0,-.08],[.18,-.02],[.45,0],[.7,-.015],[1,-.05]],px:[[0,-.055],[.12,-.02],[.4,-.004],[.62,0],[.67,-.017],[.82,-.026],[1,-.052]]}};
const DUZ=[[0,-.06],[.2,-.01],[.5,0],[1,-.015]];
export const OLCU={
  sedan:{zf:2.3,zr:-2.28,W:.9,yb:.2,w:[1.4,-1.37],r:.33,nf:4.4,nr:4.8,ys:[[-2.28,.93],[-1.9,.955],[-1,.93],[.2,.905],[.8,.88],[1.4,.825],[2,.755],[2.3,.7]],rs:[[-2.28,.06],[-1.7,.05],[-1.45,.028],[.7,.028],[1,.05],[2.3,.07]],ko:.98,kh:.055,A:[.82,.6,1.35,.05,.27,.1],C:[-1.6,.585,1.352,-.86,-.17,-.08],yay:.05,d:[.76,-.12,-.98],bag:-1.66,m:1350,jant:0,js:.56,far:[.34,.78,.86,.7,.92],stop:[.36,.8,.74,.96],iz:[1,.13,.8,.05]},
  hb:{zf:2,zr:-1.98,W:.88,yb:.2,w:[1.24,-1.26],r:.31,nf:4,nr:4.6,ys:[[-1.98,.95],[-1.5,.97],[-.8,.94],[.2,.91],[.7,.89],[1.3,.84],[1.75,.77],[2,.72]],rs:[[-1.98,.05],[-1.5,.028],[.6,.028],[.9,.05],[2,.07]],ko:.86,kh:.05,A:[.72,.6,1.395,.04,.26,.1],C:[-1.68,.57,1.37,-1.36,-.12,-.06],yay:.05,d:[.68,-.2,-.98],bag:-1.74,m:1150,jant:1,js:.56,far:[.34,.76,.86,.68,.94],stop:[.42,.78,.72,.99],iz:[0,.1,.78,.05]},
  suv:{zf:2.24,zr:-2.16,W:.94,yb:.28,w:[1.38,-1.34],r:.37,nf:5,nr:5.4,ys:[[-2.16,1.09],[-1.5,1.1],[-.5,1.06],[.4,1.04],[.9,1.03],[1.6,1],[2,.95],[2.24,.9]],rs:[[-2.16,.05],[-1.6,.028],[.7,.028],[1,.05],[2.24,.07]],ko:1.04,kh:.05,A:[.88,.67,1.6,.22,.24,.1],C:[-1.98,.65,1.585,-1.66,-.12,-.06],yay:.055,d:[.8,-.1,-1.02],bag:-2.02,ek:-1.24,m:1850,jant:1,kap:1,js:.5,far:[.4,.84,.86,.72,.92],stop:[.42,.84,.74,.99],iz:[2,.2,.86,.12],ray:1},
  spor:{zf:2.22,zr:-2.16,W:.94,yb:.16,w:[1.38,-1.32],r:.345,nf:3.7,nr:4.6,ys:[[-2.16,.88],[-1.7,.92],[-1.2,.89],[-.3,.83],[.6,.81],[1.3,.79],[1.8,.7],[2.22,.6]],rs:[[-2.16,.05],[-1.7,.05],[-1.2,.035],[.6,.028],[1,.07],[2.22,.08]],ko:.9,kh:.04,A:[.74,.56,1.15,-.12,.26,.1],C:[-1.62,.5,1.13,-.86,-.2,-.09],yay:.04,d:[.66,-.42],bag:-1.68,m:1450,jant:1,js:.6,far:[.42,.86,.86,.74,.9],stop:[.3,.84,.8,.94],iz:[3,.09,.7,.04],kan:1,iki:1},
  pikap:{zf:2.52,zr:-2.52,W:.95,yb:.36,w:[1.6,-1.5],r:.4,nf:5.2,nr:8,ys:[[-2.52,1.08],[-1,1.08],[.3,1.08],[1,1.07],[1.8,1.05],[2.3,1],[2.52,.96]],rs:[[-2.52,.03],[-.7,.028],[.9,.028],[1.2,.05],[2.52,.07]],ko:1.22,kh:.05,A:[1.06,.67,1.66,.42,.22,.09],C:[-.62,.66,1.655,-.5,-.05,-.04],yay:.04,d:[1,.02],kasa:-.78,bag:-2.4,m:1950,jant:1,kap:1,js:.5,pr:DUZ,far:[.42,.82,.86,.66,.92],stop:[.62,.86,.5,.94],iz:[2,.22,.9,.14],iki:1},
  dolmus:{zf:2.6,zr:-2.58,W:.97,yb:.26,w:[1.74,-1.56],r:.35,nf:4.6,nr:8,ys:[[-2.58,1.14],[1.4,1.14],[1.9,1.12],[2.3,1.04],[2.6,.94]],rs:[[-2.58,.03],[1.8,.028],[2.1,.06],[2.6,.08]],ko:2.12,kh:.014,A:[1.9,.8,2,1.34,.3,.12],C:[-2.5,.8,2,-2.42,-.06,-.05],yay:.03,d:[1.78,.66],dir:[-.36,-1.38],bag:-2.52,m:2400,jant:2,js:.46,pr:DUZ,far:[.44,.84,.84,.66,.94],stop:[.8,.92,.5,1.02],iz:[1,.13,.84,.06],kok:.36,dol:1},
  van:{zf:2.6,zr:-2.58,W:.97,yb:.26,w:[1.74,-1.56],r:.35,nf:4.6,nr:8,ys:[[-2.58,1.14],[1.4,1.14],[1.9,1.12],[2.3,1.04],[2.6,.94]],rs:[[-2.58,.03],[1.8,.028],[2.1,.06],[2.6,.08]],ko:2.12,kh:.014,A:[1.9,.8,2,1.34,.3,.12],C:[-2.5,.8,2,-2.42,-.06,-.05],yay:.03,d:[1.78,.66],dir:[-.36,-1.38],bag:-2.52,m:2100,jant:2,js:.46,pr:DUZ,far:[.44,.84,.84,.66,.94],stop:[.8,.92,.5,1.02],iz:[1,.13,.84,.06],kok:.36,pan:1},
  /* garaj ve trafik için markasız tipler: drift kupesi, spor sedan, uzun lüks sedan, arazi aracı, kasalı kamyon.
     gen çamurluk kabarması, karbon siyah kaput, split ön dudak ve etek, deko yan şerit, krom cam çerçevesi, eg2 çift egzoz, yuv yuvarlak far, kam kamyon kasası */
  drift:{zf:2.2,zr:-2.12,W:.9,yb:.15,w:[1.36,-1.24],r:.325,nf:3.7,nr:4.4,ys:[[-2.12,.92],[-1.7,.95],[-1.1,.92],[-.3,.86],[.6,.845],[1.3,.81],[1.8,.73],[2.2,.64]],rs:[[-2.12,.05],[-1.7,.045],[-1.2,.032],[.6,.028],[1,.06],[2.2,.08]],ko:.92,kh:.045,A:[.74,.56,1.2,-.1,.26,.1],C:[-1.62,.5,1.18,-.9,-.2,-.09],yay:.045,d:[.68,-.44],bag:-1.7,m:1300,jant:3,js:.58,far:[.4,.86,.86,.72,.92],stop:[.3,.84,.78,.94],iz:[3,.12,.7,.04],gen:.06,kan:2,iki:1,karbon:1,split:1,deko:'#f0a010',eg2:1},
  ssedan:{zf:2.36,zr:-2.32,W:.92,yb:.17,w:[1.46,-1.4],r:.345,nf:4.2,nr:4.9,ys:[[-2.32,.93],[-1.9,.955],[-1,.93],[.2,.905],[.8,.885],[1.5,.84],[2,.785],[2.36,.73]],rs:[[-2.32,.06],[-1.75,.05],[-1.5,.028],[.75,.028],[1.05,.05],[2.36,.07]],ko:1.02,kh:.06,A:[.86,.6,1.345,.06,.27,.1],C:[-1.62,.58,1.345,-.9,-.18,-.08],yay:.045,d:[.8,-.14,-1],bag:-1.7,m:1750,jant:4,js:.56,far:[.4,.84,.86,.72,.93],stop:[.34,.84,.74,.95],iz:[4,.21,.6,.05],gen:.022,split:1,eg2:1},
  luks:{zf:2.62,zr:-2.6,W:.95,yb:.2,w:[1.62,-1.5],r:.365,nf:4.6,nr:5,ys:[[-2.6,.98],[-2.1,1],[-1,.985],[.2,.965],[.9,.95],[1.7,.9],[2.3,.84],[2.62,.79]],rs:[[-2.6,.07],[-2,.05],[-1.75,.028],[.9,.028],[1.2,.05],[2.62,.08]],ko:1.16,kh:.06,A:[.98,.64,1.445,.16,.27,.1],C:[-1.86,.62,1.445,-1.06,-.19,-.08],yay:.05,d:[.92,-.12,-1.2],bag:-1.96,m:2250,jant:5,js:.57,far:[.44,.88,.86,.72,.93],stop:[.36,.86,.74,.95],iz:[5,.27,.6,.05],krom:1,eg2:1},
  cip:{zf:2.02,zr:-1.92,W:.9,yb:.44,w:[1.28,-1.2],r:.43,nf:7.5,nr:10,pf:[[0,-.05],[.25,-.01],[.5,0],[1,-.03]],pr:[[0,-.03],[.5,0],[1,-.01]],ys:[[-1.92,1.2],[-.5,1.2],[.6,1.19],[1.2,1.17],[2.02,1.14]],rs:[[-1.92,.03],[.5,.028],[.8,.035],[2.02,.05]],ko:.86,kh:.035,A:[.76,.72,1.86,.5,.06,.035],C:[-1.82,.72,1.85,-1.77,-.03,-.02],yay:.02,d:[.72,-.22,-.98],bag:-1.88,m:2000,jant:1,kap:1,js:.5,far:[.6,.8,.86,.72,.92],stop:[.7,.82,.42,.78],iz:[6,.3,.8,.1],yuv:1,ar:1},
  kamyon:{zf:3.5,zr:-3.5,W:1.1,yb:.5,w:[2.3,-1.75],r:.42,nf:6.5,nr:14,pf:[[0,-.04],[.2,0],[.5,0],[1,-.05]],pr:[[0,-.01],[1,0]],ys:[[-3.5,1],[1.2,1],[1.45,1.005],[1.56,1.03],[1.64,1.43],[1.75,1.495],[3,1.5],[3.5,1.47]],rs:[[-3.5,.015],[1.5,.015],[1.75,.028],[3.1,.04],[3.5,.06]],ko:3.34,kh:.008,A:[3.2,.93,2.5,2.84,.24,.12],C:[1.72,.95,2.5,1.74,-.03,-.02],yay:.03,d:[3.02,1.98],kasa:1.5,bag:-3.4,m:7500,jant:2,kap:1,js:.46,far:[.52,.96,.5,.3,.9],stop:[.72,.98,.22,.8],iz:[7,.4,.9,.1],iki:1,kam:3.1,fy:[1.0,.8],zs:2.42,yk:1.12,cift:1}};
OLCU.taksi={...OLCU.sedan,taksi:1,m:1400,jant:0};
export const yuks=o=>o.kam||o.A[2]+o.yay*.8+.035;

/* ---------- kalıp ---------- */
/* D: 0 yakın, 1 orta, 2 uzak. Dönüş: {g gövde örgüsü, c cam örgüsü (yalnız yakında ayrı)} */
export function arabaOr(o,D=0){const Y=new Orgu,C=new Orgu,P=NRM.R,az=D>1,or=D===1,L=(on,t)=>on>0?o.zf+tab(o.pf||P.pf,t):-(o.zr-tab(o.pr||P.pr,t)),Wt=t=>o.W+tab(P.px,t),R=o.r*1.17,cYu=y=>y;void cYu;
  const nk=on=>on>0?o.nf:o.nr,gx=(z,t)=>{const on=z>0?1:-1,q=clamp(Math.abs(z)/L(on,t),0,1);return Wt(t)*Math.pow(Math.max(0,1-Math.pow(q,nk(on))),1/nk(on))},gz=(on,x,t)=>on*L(on,t)*Math.pow(Math.max(0,1-Math.pow(clamp(Math.abs(x)/Wt(t),0,1),nk(on))),1/nk(on));
  const kab=(z,y)=>{let k=0;for(const zc of o.w){const d=Math.max(0,Math.hypot(z-zc,y-o.r)-R);k=Math.max(k,Math.exp(-d*d/.022))}return o.gen*k*sst(o.yb-.05,o.r,y)};
  const BO=Q(15,0),SI=Q(15,2,.75,'#0b0b0d'),LA=Q(15,2,.55,'#101114'),KR=Q(15,3,.12,'#c9ccd2'),SAC=Q(15.5,3,.55,'#3a3b3f');
  /* yan duvar sütunları: önden arkaya */
  const zcF=o.zf*.87,zcR=o.zr*.87,nU=az?3:or?5:9,nA=az?4:or?6:12,ds=az?.8:or?.36:.17,S=[];
  const fr=[...Array(nU)].map((_,i)=>{const q=i/nU;return 1-Math.pow(1-q,1.75)});for(const f of fr)S.push({on:1,f,z:0});
  const bol=[];{const Z=[...o.d,...(az?[]:o.dir||[]),o.ek].filter(z=>z!==undefined);for(const zc of o.w)for(let i=0;i<=nA;i++){const a=i/nA*PI;bol.push({z:zc+R*Math.cos(a),ar:R*Math.sin(a)})}
    for(const zc of o.w)for(const s of[1,-1])bol.push({z:zc+s*(R+.0005),ar:-1});for(const z of Z)if(!bol.some(b=>Math.abs(b.z-z)<.004))bol.push({z,ar:-1,kap:1});bol.push({z:zcF,ar:-1},{z:zcR,ar:-1});bol.sort((a,b)=>b.z-a.z);
    for(let i=0;i<bol.length;i++){S.push(bol[i]);const a=bol[i],b=bol[i+1];if(b&&a.z-b.z>ds*1.4){const n=Math.ceil((a.z-b.z)/ds);for(let k=1;k<n;k++)S.push({z:lerp(a.z,b.z,k/n),ar:-1})}}}
  for(const s of S)if(s.ar===-1)for(const zc of o.w)if(Math.abs(s.z-zc)<R)s.ar=Math.sqrt(R*R-(s.z-zc)**2);
  for(const f of[...fr].reverse())S.push({on:-1,f,z:0});
  const jb=o.js,TS=az?[0,.1,.4,jb,.68,1]:or?[0,.08,.3,jb,.64,.7,1]:[0,.03,.08,.18,.3,.42,jb,.62,.67,.74,.86,1],nT=TS.length,FI=az?[.9]:or?[.6,1.25]:[.35,.75,1.2],iB=TS.indexOf(jb),iS=az?1:or?1:2;
  const W2=S.map(s=>{const r=[];let z0;if(s.on){const t=.7,x=s.f*gx(s.on>0?zcF:zcR,t);z0=gz(s.on,x,t)}else z0=s.z;const yT=tab(o.ys,z0),yB=o.yb+.03*(s.on?1:0)+(o.kap&&s.on?.06:0),ya=s.ar>=0?o.r+s.ar:0;
    for(const t of TS){let y=lerp(yB,yT,t),x,z;const y1=Math.max(y,Math.min(ya,yT-.02)),t1=(y1-yB)/(yT-yB);y=y1;if(s.on){x=s.f*gx(s.on>0?zcF:zcR,t1);z=gz(s.on,x,t1)}else{z=s.z;x=gx(z,t1)}
      if(!s.on&&!az)for(const zc of o.w){const d=Math.hypot(z-zc,y-o.r)-R;if(d>=-.01&&y>o.r-.1)x+=.022*Math.exp(-d*d/.006)*(z>zc-R&&z<zc+R||1)}if(!s.on&&!az&&o.gen)x+=kab(z,y);r.push([x,y,z])}
    // omuz yuvarlaması
    const a=r[nT-1],on=a[2]>0?1:-1,n=nk(on),nx=Math.pow(clamp(a[0]/Wt(1),0,1),n-1)/Wt(1),nz=on*Math.pow(clamp(Math.abs(a[2])/L(on,1),0,1),n-1)/L(on,1),l=Math.hypot(nx,nz)||1,rs=tab(o.rs,a[2]);for(const f of FI)r.push([a[0]-nx/l*rs*(1-Math.cos(f)),a[1]+rs*Math.sin(f),a[2]-nz/l*rs*(1-Math.cos(f))]);r.s=s;return r});
  const nR=W2[0].length,ust=W2.map(r=>r[nR-1]),oAr=o.w[0]+R,aAr=o.w[1]-R,b0=Q(0,0),b1=Q(1,0),kp4=Q(4,0),bg=Q(3,0);
  /* derzler: [z, y alt, y üst] dikey ve [y oranı, z0, z1] yatay */
  const dik=[...o.d,...(o.dir||[]).slice(0,o.pan?1:2)].map(z=>[z,o.yb+.08*(1),2]);if(o.kasa)dik.push([o.kasa,o.yb+.1,2]);const zK=Math.min(...o.d,...(o.dir||[]));
  const derz=(i,j)=>{const p=W2[i][Math.min(j,nR-1)],s=S[i];let m=1;for(const [z] of dik)if(j>=iS)m=Math.min(m,Math.hypot(p[2]-z,Math.max(0,W2[i][iS][1]-p[1])));
    if(!s.on&&p[2]<o.d[0]+.01&&p[2]>zK-.01)m=Math.min(m,Math.abs(p[1]-lerp(o.yb,tab(o.ys,p[2]),TS[iS])));
    const yo=lerp(o.yb,tab(o.ys,p[2]),jb);if(p[2]>oAr-.01||p[2]<aAr+.01){m=Math.min(m,Math.abs(p[1]-yo-.0));}
    if(p[2]<0&&j>=iB&&(o.dol||o.pan||p[2]<aAr))m=Math.min(m,Math.abs(p[0]-(o.kasa?.8:.66))+(s.on?0:1));return m};
  const ic=(i)=>(W2[i][3][2]+W2[i+1][3][2])/2;
  Y.yuz(W2,{yon:p=>[p[0],0,p[2]*.25],orta:1,g:az?undefined:derz,e:(i,j)=>{const z=ic(i),s=S[i].on||S[i+1]?.on&&S[i].z&&0;if(o.kasa&&j>=nT-1&&z<o.kasa)return BO;if(z>oAr-.001&&j<iB)return b0;if(z<aAr+.001&&j<iB)return b1;if(z<aAr&&j>=iB&&W2[i][j][0]<(o.kasa?.8:.67)&&W2[i+1][j][0]<(o.kasa?.8:.67))return bg;if(j>=iS&&z<o.d[0]&&z>o.d[1])return kp4;void s;return BO}});
  /* alt koyu marşpiyel ve çamurluk davlumbazı */
  if(!az){for(const zc of o.w){const H=[],n=or?6:12;for(let i=0;i<=n;i++){const a=lerp(-.35,PI+.35,i/n),z=zc+(R+.004)*Math.cos(a),y=Math.max(o.yb+.045,o.r+(R+.004)*Math.sin(a)),ty=clamp((y-o.yb)/(tab(o.ys,z)-o.yb),0,1),x=Math.min(gx(z,.3),gx(z,ty),gx(z,Math.max(0,ty-.12)))-.014;H.push([[x,y,z],[x-.03,y,z],[x-.36,y,z]])}Y.yuz(H,{e:Q(15,2,.9,'#08080a'),yon:p=>[0,o.r-p[1],zc-p[2]]});if(!or)Y.geo(new T.CircleGeometry(R,14,-.3,PI+.6),Q(15,2,.9,'#060607'),gx(zc,.3)-.37,o.r,zc,PI/2);
      if(o.kap){const K=[];for(let i=0;i<=n;i++){const a=lerp(-.06,PI+.06,i/n),k=[];for(const [q,f] of[[R-.002,.004],[R+.004,.022],[R+.05,.02],[R+.058,-.002]]){const z=zc+q*Math.cos(a),y=Math.max(o.yb+.02,o.r+q*Math.sin(a));k.push([gx(z,.3)+.018+f,y,z])}K.push(k)}Y.yuz(K,{e:LA,yon:()=>[1,0,0]})}
      // hub: teker koparsa görünen disk ve askı
      if(!or){Y.geo(new T.CylinderGeometry(o.r*.44,o.r*.44,.03,16).rotateZ(PI/2),Q(15.5,3,.35,'#77787c'),o.W-.2,o.r,zc);Y.kutu(o.W-.36,o.r-.04,zc,.34,.06,.1,SAC)}}
    const zz=[oAr-2*R-.02,aAr+2*R+.02],M=[],n=or?2:6;for(let i=0;i<=n;i++){const z=lerp(zz[0],zz[1],i/n),x=gx(z,0);M.push([[x+.004,o.yb+(o.kap?.1:.055),z],[x+.012,o.yb+.02,z],[x-.02,o.yb-.03,z],[x-.2,o.yb-.03,z]])}Y.yuz(M,{e:LA,yon:p=>[1,-.5,0]})}
  /* kaput */
  const kapak=(ks,s0,h,E,kes)=>{const na=az?2:or?4:9,G=ks.map(i=>{const q=ust[i],r=[];const u=kes(q[2]);for(let k=0;k<=na;k++){const a=k/na,b=1-Math.pow(1-a,2.4),kz=sst(0,.35,q[0]);r.push([q[0]*(1-a),q[1]+(h*b+(o.kasa&&!s0?0:.008*Math.exp(-(((1-a)*q[0]-.52)**2)/.012)))*u*kz,q[2]+(s0||0)*(1-(1-a)**2)*(1-sst(0,.7,Math.abs(q[2]-ust[ks[s0>0?ks.length-1:0]][2])))])}return r});Y.yuz(G,{yon:()=>[0,1,0],orta:1,e:E,g:az?undefined:(i,j)=>Math.min(j===0?0:.15,i===(s0>0?G.length-1:0)?0:.15)});return G};
  const kIx=[],bIx=[];ust.forEach((p,i)=>{if(p[2]>o.ko-.001)kIx.push(i);if(p[2]<o.bag+.001)bIx.push(i)});
  {// sınır sütunlarını tam kaput/bagaj çizgisine oturt
    const ek=(z,ix,bas)=>{const a=ust.findIndex((p,i)=>i&&ust[i-1][2]>=z&&p[2]<=z);if(a<1)return;const A=ust[a-1],B=ust[a],t=(A[2]-z)/(A[2]-B[2]||1);ust.push([lerp(A[0],B[0],t),lerp(A[1],B[1],t),z]);bas?ix.unshift(ust.length-1):ix.push(ust.length-1)};ek(o.ko,kIx,0);if(!o.kasa)ek(o.bag,bIx,1)}
  const KG=kapak(kIx,o.A[4]*.75,o.kh,o.karbon?Q(2,2,.28,'#111216'):Q(2,0),z=>sst(0,.3,o.zf-.05-z));let BG=null;if(!o.kasa)BG=kapak(bIx,o.C[4]*.8,.03,bg,z=>sst(0,.2,z-o.zr-.04));
  /* cam kafes */
  const uz=z=>{const a=ust.findIndex((p,i)=>i&&i<W2.length&&ust[i-1][2]>=z&&p[2]<=z),A=ust[a-1],B=ust[a],t=(A[2]-z)/(A[2]-B[2]||1);return[lerp(A[0],B[0],t)-.006,lerp(A[1],B[1],t)-.004,z]};
  const A0=uz(o.A[0]),A1=o.A.slice(1,4),C0=uz(o.C[0]),C1=o.C.slice(1,4),kar=(a,b,t,b0=0)=>[lerp(a[0],b[0],t)+b0*Math.sin(PI*t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const At=t=>kar(A0,A1,t,.02),Ct=t=>kar(C0,C1,t,.02),Rs=s=>{const p=kar(A1,C1,s);p[1]+=o.yay*4*s*(1-s)*.8;p[0]+=.012*Math.sin(PI*s);return p};
  const yanN=(s,t)=>{const b=uz(lerp(A0[2],C0[2],s)),r=Rs(s),a=At(t),c=Ct(t),a0=A0,a1=A1,c0=C0,c1=C1,p=[];for(let k=0;k<3;k++)p.push((1-t)*b[k]+t*r[k]+(1-s)*a[k]+s*c[k]-((1-s)*(1-t)*a0[k]+s*(1-t)*c0[k]+(1-s)*t*a1[k]+s*t*c1[k]));p[0]+=.018*Math.sin(PI*t)*(1-Math.pow(2*s-1,8));return p};
  const sz=z=>(A0[2]-z)/(A0[2]-C0[2]),tz=(z)=>{/* üstte de dikey görünmesi için */return sz(z)};void tz;
  const nt=az?[0,.06,.93,1]:or?[0,.05,.5,.94,1]:[0,.02,.05,.3,.55,.78,.92,.96,1],di=[...o.d.slice(1),...(o.dir||[])].map(sz).filter(s=>s>.05&&s<.97),pw=.022*4/(A0[2]-C0[2]),sC=o.kasa?.93:o.iki?.86:.9,su=new Set([0,.012*4/(A0[2]-C0[2])+.012,1,sC]);for(const s of di){su.add(s-pw);if(!az)su.add(s);su.add(s+pw)}if(!az){const n=or?4:12;for(let i=1;i<n;i++){const s=i/n;if(![...su].some(q=>Math.abs(q-s)<.03))su.add(s)}}
  const SL=[...su].sort((a,b)=>a-b),SG=SL.map(s=>nt.map(t=>yanN(s,t))),sA=SL[1],kapS=sz(o.d[1]),cE=Q(15,1,2),cK=Q(4,1,2),dkS=Q(15,2,.35,'#0a0a0c'),dkK=Q(4,2,.35,'#0a0a0c'),nC=nt.length;
  const camlar=az?Y:or?Y:C;const camE=(i,j)=>{const s=(SL[i]+SL[i+1])/2,t=(nt[j]+nt[j+1])/2;if(o.pan&&s>kapS)return 0;if(t<.05||t>.92)return 0;if(s<sA||s>sC)return 0;for(const d of di)if(Math.abs(s-d)<pw)return 0;return s<kapS?cK:cE};
  Y.yuz(SG,{yon:()=>[1,.2,0],g:az?undefined:(i,j)=>{const s=SL[i];let m=1;for(const d of di)if(!(o.pan&&s>kapS+.02))m=Math.min(m,Math.abs(s-d)*(A0[2]-C0[2]));return m},e:(i,j)=>{if(camE(i,j))return 0;const s=(SL[i]+SL[i+1])/2,t=(nt[j]+nt[j+1])/2;if(o.pan&&s>kapS+pw)return BO;if(t<.05||t>.92&&t<.96||s>sA&&s<sC)return s<kapS?dkK:dkS;return BO}});
  camlar.yuz(SG,{yon:()=>[1,.2,0],e:camE,u:(i,j)=>[SL[i]*(A0[2]-C0[2]),nt[j]]});
  // ön ve arka cam: yarısı kurulur, aynalanır
  const NA=az?[0,.94,1]:or?[0,.5,.93,1]:[0,.2,.4,.6,.78,.92,1],NT=az?[0,.04,.94,1]:or?[0,.04,.5,.94,1]:[0,.04,.2,.4,.6,.8,.93,1],cam2=(F,k0,k1,ky0,yn,no,part)=>{const G=NT.map(t=>NA.map(a=>{const p=F(t),q=1-a*a;return[p[0]*a,p[1]+lerp(ky0,.035,t)*q,p[2]+lerp(k0,k1,t)*q]})),ce=Q(part,1,no),fr=Q(part,2,.3,'#070709'),bo=(i,j)=>i===0||NT[i+1]===1||NA[j+1]===1;Y.yuz(G,{yon:()=>yn,orta:1,e:(i,j)=>bo(i,j)?(NA[j+1]===1&&!az?fr:fr):0});camlar.yuz(G,{yon:()=>yn,orta:1,e:(i,j)=>bo(i,j)?0:ce,u:(i,j,p)=>[p[0]/.9,NT[i]]})};
  cam2(At,o.A[4],o.A[5],-.012,[0,.3,1],0,15);if(!o.pan)cam2(Ct,o.C[4],o.C[5],o.kasa?0:.012,[0,.3,-1],1,o.kasa||o.dol?15:15);else{const G=nt.map(t=>NA.map(a=>{const p=Ct(t),q=1-a*a;return[p[0]*a,p[1]+.035*t*q,p[2]+o.C[4]*q]}));Y.yuz(G,{yon:()=>[0,0,-1],orta:1,e:bg,g:(i,j)=>j===0?0:.2})}
  // tavan
  {const ns=az?3:or?5:12,na=az?2:or?4:8,G=[];for(let i=0;i<=ns;i++){const s=i/ns,p=Rs(s),r=[];for(let j=0;j<=na;j++){const a=1-j/na,q=1-a*a;r.push([p[0]*a,p[1]+.035*q+(o.dol||o.pan?.008*Math.sin(s*40)*0:0),p[2]+lerp(o.A[5],o.C[5],s)*q])}G.push(r)}Y.yuz(G,{yon:()=>[0,1,0],orta:1,e:BO,g:az?undefined:(i,j)=>j===0?.001:.15});
    if(o.kok){const G2=[[-.0,0],[.03,.05],[.05,.06]].map(([dx,h],k)=>k);void G2;for(const s of o.pan?[]:[.35,.7])Y.yas(0,Rs(s)[1]+.06,Rs(s)[2],.28,.035,.34,LA,4,az?6:10)}
    if(o.ray&&!az){const a=Rs(.08),b=Rs(.92),c=Rs(.5);Y.cubuk([a[0]-.03,a[1]+.045,a[2]],[c[0]-.03,c[1]+.05,c[2]],.013,KR,5);Y.cubuk([c[0]-.03,c[1]+.05,c[2]],[b[0]-.03,b[1]+.045,b[2]],.013,KR,5)}}
  // kaput arkası siyah ızgara (silecek yatağı)
  if(!az){const e=KG[KG.length-1],n=e.length,G=[e.map(p=>[p[0],p[1]-.012,p[2]+.02]),e.map((p,k)=>{const a=1-k/(n-1),q=1-a*a;return[A0[0]*a+.02*a,A0[1]-.02-.012*q,A0[2]+o.A[4]*q+.0]})];Y.yuz(G,{yon:()=>[0,1,0],orta:1,e:LA});if(BG&&o.bag<-1&&!o.dol&&!o.pan){const e2=BG[0],G3=[e2.map(p=>[p[0],p[1]-.008,p[2]-.02]),e2.map((p,k)=>{const a=1-k/(e2.length-1),q=1-a*a;return[C0[0]*a+.02*a,C0[1]-.015+.0*q,C0[2]+o.C[4]*q]})];Y.yuz(G3,{yon:()=>[0,1,0],orta:1,e:LA})}}
  /* yüzeye yapışan yamalar: e = burun/kuyruk ortasından çevre boyunca uzaklık */
  const cev={},cevre=(on,t)=>{const k=on+'_'+Math.round(t*50);if(cev[k])return cev[k];const L2=[];let u=0,q=null;for(let i=0;i<=46;i++){const f=i<=34?i/34:1,zc=on>0?zcF:zcR,x=i<=34?(1-Math.pow(1-f,1.75))*gx(zc,t):0,p=i<=34?[x,gz(on,x,t)]:[0,zc-on*(i-34)*.05];if(i>34)p[0]=gx(p[1],t);if(q)u+=Math.hypot(p[0]-q[0],p[1]-q[1]);L2.push([u,p[0],p[1]]);q=p}return cev[k]=L2};
  const nokta=(on,e,y,of)=>{const s=e<0?-1:1;e=Math.abs(e);let z=on>0?o.zf-.1:o.zr+.1,t=.5;for(let k=0;k<2;k++){const yT=tab(o.ys,z),yB=o.yb+.03+(o.kap?.06:0);t=clamp((y-yB)/(yT-yB),0,1);const c=cevre(on,t);let i=1;while(i<c.length-1&&c[i][0]<e)i++;const a=c[i-1],b=c[i],f=(e-a[0])/(b[0]-a[0]||1);z=lerp(a[2],b[2],f);if(k){const dx=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=on>0?-dz/l:dz/l,nz=on>0?dx/l:-dx/l;return[s*(lerp(a[1],b[1],f)+nx*of),y,z+(on>0?Math.abs(nz):-Math.abs(nz))*of]}}};
  const yam=(H,on,e0,e1,y0,y1,nu,nv,of,E,uv)=>{const G=[];for(let i=0;i<=nu;i++){const u=i/nu,e=lerp(e0,e1,u),r=[],a=typeof y0==='function'?y0(u):y0,b=typeof y1==='function'?y1(u):y1;for(let j=0;j<=nv;j++)r.push(nokta(on,e,lerp(a,b,j/nv),of));G.push(r)}H.yuz(G,{yon:()=>[0,0,on],e:E,u:uv||((i,j)=>[i/nu,j/nv]),orta:0})};
  const yF=tab(o.ys,o.zf-.05),yR=tab(o.ys,o.zr+.05),nu=az?2:or?4:8,nv=az?1:or?2:4,[f0,f1]=o.far,fa=o.fy?o.fy[0]:yF-.012,fb=o.fy?o.fy[1]:yF-(o.kap||o.dol||o.pan?.21:.155);
  // farlar: içte ince, dışta kalkık
  const daire=(e,y,r,E,of=.012,on=1)=>{const p=nokta(on,e,y,of),g=new T.CircleGeometry(r,az?8:or?14:24);return Y.geo(g,E,p[0],p[1],p[2],on>0?0:PI)};
  if(o.yuv){const y=yF-.17;daire(.64,y,.128,Q(15,2,.5,'#0c0d10'),.006);daire(.64,y,.104,Q(15,4,.5),.012);if(!az){const p=nokta(1,.64,y,.014);Y.geo(new T.TorusGeometry(.112,.012,or?4:6,or?14:26),Q(15,3,.2,'#c9ccd2'),p[0],p[1],p[2]);const q=nokta(1,.64,y-.2,.012);Y.kutu(q[0],q[1],q[2],.15,.05,.02,Q(15,9,.5,'#e0781a'))}}else yam(Y,1,f0,f1+.16,u=>lerp(fb+.035,fb+.03+.05*u,u),u=>fa-.018*(1-u)-.02*u*u,nu,nv,.005,Q(15,4,.05));
  // sis farı yuvası ve alt kanal
  if(!az){const cS=cevre(1,.2),eS=Math.min(f1+.08,(cS.find(c=>c[2]<o.w[0]+R+.05)||[9])[0]);yam(Y,1,f0+.2,eS,u=>o.yb+.12+.02*u,u=>o.yb+.18+.12*u,or?3:7,2,.011,Q(0,2,.6,'#0b0b0d'));Y.geo(new T.CylinderGeometry(.034,.034,.02,10).rotateX(PI/2).rotateY(.6),Q(0,3,.1,'#dfe3ea'),...nokta(1,Math.min(f0+.34,eS-.12),o.yb+.19,.012))}
  // stoplar
  const [s0,s1,ty0,ty1]=o.stop,yy=t=>lerp(o.yb+.03,yR,t);if(o.dol||o.pan||o.kasa)yam(Y,-1,s0,s1+.1,yy(ty0)+.06,yR+(o.kasa?-.02:.02),nu,nv,.006,Q(15,5,.06));else yam(Y,-1,s0,s1+.17,u=>yy(ty0)-.02+.04*u,u=>yy(ty1)-.01+.02*u,nu,nv,.006,Q(15,5,.06));
  // arka tampon reflektörü, egzoz
  if(!az){yam(Y,-1,.6,.78,o.yb+.2,o.yb+.235,3,1,.006,Q(1,5,.3,[.3,.01,.01]),()=>[.5,.1]);const eg=o.spor?.5:.52;if(!o.dol||1){const KR2=Q(15.5,3,.2,'#c9ccd2');if(!or)Y.cubuk([eg,o.yb+.02,o.zr+.14],[eg-.12,o.yb+.02,o.zr+.8],.028,SAC,6);Y.geo(new T.CylinderGeometry(.036,.036,.14,or?8:14,1,true).rotateX(PI/2),KR2,eg,o.yb+.02,o.zr+.1);Y.geo(new T.CircleGeometry(.033,10),Q(15.5,2,.9,'#020203'),eg,o.yb+.02,o.zr+.07,PI)}}
  /* dış ayna, kapı kolu */
  {const m=A0,ax=m[0]+.03,ay=m[1]+.09,az2=A0[2]-.17;if(o.kam){const X=ax+.17,Z=az2+.3;Y.yas(X,ay+.42,Z,.1,.24,.055,Q(6,2,.4,'#15161a'),3.4,az?6:10);Y.geo(new T.PlaneGeometry(.16,.4),Q(6,3,.03,'#aeb6c0'),X,ay+.42,Z-.058,PI);for(const h of[.62,.2])Y.cubuk([m[0]-.05,ay+h,Z-.02],[X-.05,ay+h,Z],.014,Q(6,2,.5,'#101114'),5)}else if(D<2){Y.yas(ax+.12,ay+.03,az2,.105,.068,.06,Q(6,0),3.4,or?6:10);Y.geo(new T.PlaneGeometry(.16,.1),Q(6,3,.03,'#aeb6c0'),ax+.12,ay+.03,az2-.062,PI);Y.cubuk([m[0]-.01,m[1]+.03,az2+.03],[ax+.08,ay,az2],.02,Q(6,2,.5,'#101114'),5)}else Y.kutu(ax+.12,ay+.03,az2,.18,.12,.1,Q(6,0));
    if(!az)o.d.slice(1).concat(o.dol?[]:[]).forEach((zk,i)=>{const z=zk+(i?-.0:.0)+.13,y=tab(o.ys,z)-.1,t=(y-o.yb)/(tab(o.ys,z)-o.yb),x=gx(z,t);Y.yas(x+.018,y,z,.012,.014,.085,Q(i?15:4,o.kap?2:0,.4,o.kap?'#15161a':[1,1,1]),3,or?5:8);if(!or)Y.yas(x-.0,y,z,.006,.03,.06,Q(i?15:4,2,.6,'#0b0b0d'),2.6,8)})}
  if(az)for(const [k,zc] of o.w.entries()){const E=Q(8+k*2,2,.85,'#161618'),J=Q(8+k*2,2,.4,o.jant===1?'#55585d':'#9a9da2'),X=o.W-.03,h=(q,x)=>[...Array(11)].map((_,i)=>{const a=i*PI/5;return[x,o.r+q*Math.sin(a),zc+q*Math.cos(a)]});Y.yuz([h(o.r,X-.2),h(o.r,X)],{e:E,yon:p=>[0,p[1]-o.r,p[2]-zc]});Y.yuz([h(o.r,X),h(o.r*.66,X)],{e:E,yon:()=>[1,0,0]});Y.yuz([h(o.r*.66,X-.006),h(0,X-.012)],{e:J,yon:()=>[1,0,0]})}
  if(o.kasa&&!o.kam){// kasa kenarı ve iç duvar gövdenin çevresini izler
    const x=o.W-.13,A=ust.slice(0,W2.length).filter(p=>p[2]<=o.kasa+.001),G=A.map(p=>{const X=Math.min(p[0],x),Z=Math.max(p[2],o.zr+.1);return[[p[0],p[1]-.002,p[2]],[X,p[1]+.012,Z],[X,p[1]+.008,Z],[X,o.yb+.31,Z]]}),E=Q(15,2,.6,'#131417'),E3=Q(3,2,.6,'#131417');Y.yuz(G,{orta:1,yon:p=>[-p[0],.8,p[2]<o.zr+.3?.6:0],e:i=>A[i][0]<.8&&A[i+1][0]<.8&&A[i][2]<o.zr+.4?E3:E})}
  const yanP=(z,y,of)=>{const yT=tab(o.ys,z),t=clamp((y-o.yb)/(yT-o.yb),0,1);return[gx(z,t)+(o.gen?kab(z,y):0)+of,y,z]},kapP=(z,...a)=>Q(z<o.d[0]&&z>o.d[1]?4:15,...a);
  /* ızgaranın x0..x1 aralığını izleyen şerit (kaput, bagaj) */
  const ustS=(G,x0,x1,of,E,z0=-9,z1=9)=>{const n=or?1:3,M=[];for(const r of G){if(r[0][0]<x1+.02||r[0][2]<z0||r[0][2]>z1)continue;const q=[];for(let k=0;k<=n;k++){const x=lerp(x0,x1,k/n);let i=1;while(i<r.length-1&&r[i][0]>x)i++;const a=r[i-1],b=r[i],t=clamp((a[0]-x)/(a[0]-b[0]||1),0,1);q.push([x,lerp(a[1],b[1],t)+of,lerp(a[2],b[2],t)])}M.push(q)}if(M.length>1)Y.yuz(M,{yon:()=>[0,1,0],e:E})};
  if(o.deko&&!az){const c=o.deko,n=or?8:22,za=o.w[0]-R-.03,zb=o.w[1]+R+.02,S1=(f0,f1,c)=>{const G=[];for(let i=0;i<=n;i++){const u=i/n,z=lerp(za,zb,u);G.push([0,.5,1].map(v=>yanP(z,lerp(f0(u),f1(u),v),.005)))}Y.yuz(G,{yon:()=>[1,0,0],e:i=>kapP(lerp(za,zb,(i+.5)/n),2,.3,c)})};S1(u=>.27+.02*u,u=>.33+.24*u*u,c);S1(u=>.345+.25*u*u,u=>.365+.30*u*u,'#15161a');
    const ns=or?3:8,T1=[];for(let i=0;i<=ns;i++){const s=lerp(.03,.97,i/ns),p=Rs(s),r=[];for(const x of[.12,.2,.28]){const a=x/p[0],q=1-a*a;r.push([x,p[1]+.035*q+.004,p[2]+lerp(o.A[5],o.C[5],s)*q])}T1.push(r)}Y.yuz(T1,{yon:()=>[0,1,0],e:Q(15,2,.3,c)});ustS(KG,.12,.28,.005,Q(2,2,.3,c));if(BG)ustS(BG,.12,.28,.005,Q(3,2,.3,c));
    for(const z of or?[]:[1.62,1.5,1.38])ustS(KG,.34,.52,.007,Q(2,2,.9,'#030304'),z-.035,z+.035)}
  if(o.krom&&!az){const n=or?6:18,A2=[],B2=[],C2=[];for(let i=0;i<=n;i++){const u=i/n,p=uz(lerp(A0[2]-.03,C0[2]+.03,u)),r=Rs(lerp(.02,.98,u)),z=lerp(o.w[0]-R-.03,o.w[1]+R+.03,u);A2.push([[p[0]+.005,p[1]-.006,p[2]],[p[0]+.013,p[1]+.007,p[2]],[p[0]+.003,p[1]+.02,p[2]]]);B2.push([[r[0]+.012,r[1]-.034,r[2]],[r[0]+.014,r[1]-.022,r[2]],[r[0]+.006,r[1]-.012,r[2]]]);C2.push([yanP(z,o.yb+.085,.004),yanP(z,o.yb+.1,.01),yanP(z,o.yb+.115,.004)])}for(const G of[A2,B2,C2])Y.yuz(G,{yon:()=>[1,.3,0],e:i=>{const z=(G[i][0][2]+G[i+1][0][2])/2;return kapP(z,3,.12,'#d6d9de')}});
    yam(Y,1,.02,cevre(1,.15).find(c=>c[2]<o.w[0]+R+.05)[0],o.yb+.085,o.yb+.105,or?4:12,1,.012,Q(0,3,.12,'#d6d9de'));yam(Y,-1,.0,.9,o.yb+.15,o.yb+.17,or?4:12,1,.012,Q(1,3,.12,'#d6d9de'))}
  if(o.split&&!az){const n=or?6:16,E=Q(0,2,.45,'#0c0d10'),eS=cevre(1,.1).find(c=>c[2]<o.w[0]+R+.04)[0],G=[];for(let i=0;i<=n;i++){const e=eS*i/n,a=nokta(1,e,o.yb+.035,-.03),b=nokta(1,e,o.yb+.03,o.kan?.075:.035);G.push([a,b,[b[0],b[1]-.02,b[2]],[a[0],a[1]-.02,a[2]]])}Y.yuz(G,{yon:p=>[0,1,.4],e:E});
    const M=[],E2=Q(15,2,.45,'#0c0d10');for(let i=0;i<=(or?2:8);i++){const z=lerp(o.w[0]-R-.02,o.w[1]+R+.02,i/(or?2:8)),x=gx(z,0);M.push([[x-.02,o.yb+.05,z],[x+(o.kan?.075:.035),o.yb+.01,z],[x+(o.kan?.075:.035),o.yb-.015,z],[x-.04,o.yb-.02,z]])}Y.yuz(M,{yon:()=>[1,.3,0],e:E2})}
  if(o.eg2&&!az)for(const k of[0,1]){const X=.46+k*.1,ez=nokta(-1,X/o.W,o.yb+.1,0)[2]+.035;Y.geo(new T.CylinderGeometry(.043,.043,.12,or?8:14,1,true).rotateX(PI/2),Q(15.5,3,.18,'#c9ccd2'),X,o.yb+.07,ez);Y.geo(new T.CircleGeometry(.04,10),Q(15.5,2,.9,'#020203'),X,o.yb+.07,ez-.01,PI)}
  Y.ayna();if(camlar!==Y)C.ayna();
  /* ---- ortadakiler ---- */
  // ızgara, alt kanal, plaka, amblem
  const [gt,gh,gw,gy]=o.iz,gu=Math.min(f0+(gt===3?-.05:.0),gw*.55),IZ='#0a0b0d',y0=yF-.05-gh,y1=yF-.05;if(gt===4){for(const s of[-1,1]){yam(Y,1,s*.035,s*.33,y0-.012,y1+.012,az?2:or?3:7,az?1:3,.007,Q(15,2,.25,'#17181c'));yam(Y,1,s*.05,s*.315,y0,y1,az?1:or?3:7,az?1:3,.011,Q(15,6,.5,'#5c6068'))}}
  else if(gt===5){yam(Y,1,-.42,.42,y0-.03,y1+.025,az?2:or?6:14,az?1:3,.008,Q(15,3,.1,'#dcdfe4'));yam(Y,1,-.385,.385,y0-.005,y1,az?2:or?6:14,az?1:3,.013,Q(15,6,.5,'#c3c7ce'))}
  else if(gt===6){for(let i=0;i<6;i++){const e=-.4+i*.16;yam(Y,1,e-.045,e+.045,y0-.03,y1,1,az?1:3,.007,Q(15,2,.9,IZ))}}
  else if(gt===7){yam(Y,1,-.9,.9,1.06,1.4,az?2:or?6:14,az?1:3,.008,Q(15,2,.55,'#111216'));for(let i=0;i<(az?2:4);i++)yam(Y,1,-.84,.84,1.1+i*.075,1.125+i*.075,az?2:or?4:12,1,.02,Q(15,2,.35,'#9ca0a7'))}
  else if(gt!==3)yam(Y,1,-gu,gu,yF-.03-gh-gy*.4,yF-.03,az?2:or?6:14,az?1:2,.008,Q(15,6,.1+gt*.1,gt===2?'#2a2b2f':'#b9bcc3'));else yam(Y,1,-.4,.4,yF-.2,yF-.14,az?2:8,1,.006,Q(15,6,.3,'#1a1b1f'));
  yam(Y,1,-.52,.52,u=>o.yb+.1,u=>o.yb+.25+(gt===3?.05:0),az?2:or?8:18,az?1:2,.010,Q(0,6,.2,'#17181b'));
  if(!az){const pl=nokta(1,0,o.yb+(gt===3?.2:o.ar?.16:o.kam?.2:gt===5?.13:.3),o.ar?.2:o.kam||gt===5?.045:.012);Y.geo(new T.PlaneGeometry(.5,.112),Q(0,7,.4),pl[0],pl[1],pl[2]);Y.kutu(pl[0],pl[1],pl[2]-.008,.52,.13,.012,Q(0,2,.5,'#121316'));
    const py=o.ar?o.yb+.2:o.kam?.66:o.dol||o.pan||o.kasa||o.ray||o===OLCU.hb?lerp(o.yb,yR,o.kasa?.5:.63):lerp(o.yb,yR,.7),pr=nokta(-1,0,py,.013);const pp=o.kasa?1:3;Y.geo(new T.PlaneGeometry(.5,.112),Q(pp,7,.4),pr[0],pr[1],pr[2],PI);Y.kutu(pr[0],pr[1],pr[2]+.008,.52,.13,.012,Q(pp,2,.5,'#121316'));Y.kutu(pr[0],pr[1]+.075,pr[2]+.004,.42,.018,.03,Q(pp,3,.15,'#c3c6cc'));
    if(gt<3){const am=nokta(1,0,yF-.05-gh*.45,.018);Y.yas(am[0],am[1],am[2],.055,.04,.014,KR,2,or?6:10)}const ar=nokta(-1,0,py+.14,.012);if(!o.ar&&!o.kam)Y.yas(ar[0],ar[1],ar[2],.045,.032,.012,Q(pp,3,.12,'#c9ccd2'),2,or?6:10);
    // difüzör
    yam(Y,-1,-.5,.5,o.yb+.035,o.yb+.13,6,1,.006,Q(1,2,.7,'#0d0d10'));
    // alt taban
    Y.kutu(0,o.yb+.02,0,o.W*1.5,.03,o.zf-o.zr-.5,Q(15.5,2,.95,'#0a0a0b'));if(!or){Y.cubuk([.34,o.yb-.02,.6],[.5,o.yb,o.zr+.3],.03,SAC);Y.kutu(.2,o.yb-.02,-.9,.4,.12,.5,SAC);for(const z of o.w)Y.cubuk([-.7,o.r-.03,z],[.7,o.r-.03,z],.03,SAC)}}
  else Y.kutu(0,o.yb+.1,0,o.W*1.6,.16,o.zf-o.zr-.7,Q(15,2,.95,'#08080a'));
  // ince camlı ek parçalar
  if(!az){const w0=At(.03),wy=w0[1]+.012,wz=k=>w0[2]+o.A[4]*(1-k*k)+.01;for(const s of[-1,1]){const x0=s*.12+.18,x1=x0-.5;Y.cubuk([x0,wy-.0,wz(x0/w0[0])],[x1,wy+.03,wz(x1/w0[0])-.012],.009,LA,4);Y.cubuk([x0,wy-.02,wz(x0/w0[0])+.02],[(x0+x1)/2,wy+.03,wz((x0+x1)/2/w0[0])],.008,LA,4)}
    if(!o.kasa){const r=Rs(.8);Y.yas(0,r[1]+.045,r[2]-.02,  .018,.03,.07,LA,2.4,or?5:8)}}
  if(o.kan===2){const y=yR+.36,z=o.zr+.24;Y.yas(0,y,z,.88,.02,.17,Q(15,2,.28,'#111216'),6,az?6:16,.12);Y.yas(0,y+.045,z-.13,.86,.012,.05,Q(15,2,.28,'#111216'),6,az?6:14,.5);for(const s of[-1,1]){Y.kutu(s*.885,y+.005,z-.02,.014,.13,.32,Q(15,2,.3,'#15161a'));Y.kutu(s*.4,(yR+y)/2+.01,z+.05,.02,y-yR+.02,.12,Q(15,3,.35,'#2a2c31'),0,-.16)}}
  else if(o.kan){Y.yas(0,yR+.2,o.zr+.2,.78,.016,.13,az?BO:LA,5,az?6:14);for(const s of[-1,1])Y.kutu(s*.55,yR+.12,o.zr+.22,.025,.16,.1,LA)}
  if(o.taksi){const r=Rs(.42);Y.yas(0,r[1]+.115,r[2],.3,.075,.09,Q(15,9,.4,'#ffc91a'),5,az?6:12);for(const k of[1,-1])Y.geo(new T.PlaneGeometry(.5,.125),Q(15,9,.1,'#ffc91a'),0,r[1]+.117,r[2]+k*.0925,k>0?0:PI);Y.kutu(0,r[1]+.045,r[2],.5,.02,.13,LA);if(!az)for(const s of[-1,1]){const G=[],n=or?6:16;for(let i=0;i<=n;i++){const z=lerp(o.d[0]-.03,o.d[2]+.05,i/n),r2=[];for(const y of[.6,.665,.73]){const yT=tab(o.ys,z),t=(y-o.yb)/(yT-o.yb);r2.push([s*(gx(z,t)+.004),y,z])}G.push(r2)}Y.yuz(G,{yon:()=>[s,0,0],e:i=>(lerp(o.d[0],o.d[2],(i+.5)/n)>o.d[1])?(s>0?TK4:TK5):TK15,u:(i,j,p)=>[p[2],j/2]})}}
  if(o.dol){const w=At(.9),z=w[2]+o.A[5]*.9+.02;Y.kutu(0,A1[1]+.1,A1[2]+.06,.66,.17,.1,LA);Y.geo(new T.PlaneGeometry(.64,.15),Q(15,9,.2,'#ffb52a'),0,A1[1]+.1,A1[2]+.112);void z;for(const s of[-1,1]){const G=[],n=az?3:or?8:20;for(let i=0;i<=n;i++){const zz=lerp(o.d[0]+.02,o.zr*.9,i/n),r=[];for(const y of[.74,.86]){const yT=tab(o.ys,zz),t=(y-o.yb)/(yT-o.yb);r.push([s*(gx(zz,t)+.004),y,zz])}G.push(r)}const a=Q(s>0?4:5,2,.3,'#e8e9ec'),b=Q(15,2,.3,'#e8e9ec');Y.yuz(G,{yon:()=>[s,0,0],e:i=>lerp(o.d[0],o.zr*.9,(i+.5)/n)>o.d[1]?a:b})}}
  if(o.kam)kamKasa(o,Y,D,{yam,nokta,A1,Rs});if(o.ar)araziEk(o,Y,D,{nokta,A0,A1,Rs,C1});
  if(o.deko&&!az){// oyuncunun yarış numarası kapıda, adı ön camın üstünde
    for(const s of[1,-1]){const G=[],n=or?2:6;for(let i=0;i<=n;i++){const z=lerp(.36,-.2,i/n),r=[];for(let j=0;j<=n;j++){const p=yanP(z,lerp(.33,.8,j/n),.009);r.push([s*p[0],p[1],p[2]])}G.push(r)}Y.yuz(G,{yon:()=>[s,0,0],e:Q(s>0?4:5,11,.1),u:(i,j)=>[s>0?i/n:1-i/n,j/n]})}
    const G=[],n=or?4:12;for(const t of[.79,.86,.93]){const p=At(t),r=[];for(let i=0;i<=n;i++){const a=1-2*i/n,q=1-a*a,f=.94;r.push([p[0]*a*f,p[1]+lerp(-.012,.035,t)*q+.004,p[2]+lerp(o.A[4],o.A[5],t)*q+.01])}G.push(r)}Y.yuz(G,{yon:()=>[0,.4,1],e:Q(15,11,.3),u:(i,j)=>[1-j/n,i/2]})}
  if(o.kasa&&!o.kam){// açık kasa
    const z0=o.kasa,z1=o.zr+.14,y=o.yb+.32,yT=tab(o.ys,-1.5)+.03,x=o.W-.13,E=Q(15,2,.7,'#141518');if(!az)for(const s of[-1,1])Y.kutu(s*(x-.11),y+.12,o.w[1],.24,.24,.8,E);Y.kutu(0,y,(z0+z1)/2,x*2,.03,z0-z1,E);Y.kutu(0,(y+yT)/2,z0-.02,x*2,yT-y,.05,E);if(!az)for(let i=0;i<7;i++)Y.kutu(-.6+i*.2,y+.03,(z0+z1)/2,.07,.02,z0-z1-.2,E)}
  if(!az)ic1(o,Y,or,{A0,A1,C0,C1,At,yF,Rs,gz});
  return{g:Y,c:C}}
/* kamyonun kapalı kasası: çok parçalı yüzler (ezilebilsin), alüminyum köşeler, arka kapı kilitleri, yan işaret lambaları, rüzgârlık */
function kamKasa(o,Y,D,{A1}){const az=D>1,or=D===1,X=1.12,y0=1.02,y1=o.kam-.02,z0=1.4,z1=o.zr+.02,AL=Q(15,3,.42,'#b4b8bf'),BE=Q(15,2,.42,'#e4e5e2'),SI=Q(15,2,.7,'#101114'),KR=Q(15,3,.2,'#c9ccd2'),nz=az?4:or?8:16,ny=az?2:or?3:6,nx=az?2:or?3:6,g=.05;
  for(const s of[1,-1]){const G=[];for(let i=0;i<=nz;i++){const r=[];for(let j=0;j<=ny;j++)r.push([s*X,lerp(y0+g,y1-g,j/ny),lerp(z0-g,z1+g,i/nz)]);G.push(r)}Y.yuz(G,{yon:()=>[s,0,0],e:Q(15,12,.1),u:(i,j)=>[s>0?i/nz:1-i/nz,j/ny]})}
  {const G=[],F=[],B=[];for(let i=0;i<=nz;i++)G.push([...Array(nx+1)].map((_,j)=>[lerp(X,-X,j/nx),y1,lerp(z0,z1,i/nz)]));Y.yuz(G,{yon:()=>[0,1,0],e:BE});for(let j=0;j<=ny;j++){F.push([...Array(nx+1)].map((_,i)=>[lerp(X,-X,i/nx),lerp(y0,y1,j/ny),z0]));B.push([...Array(nx+1)].map((_,i)=>[lerp(X-g,-X+g,i/nx),lerp(y0+g,y1-g,j/ny),z1]))}Y.yuz(F,{yon:()=>[0,0,1],e:BE});Y.yuz(B,{yon:()=>[0,0,-1],e:Q(3,12,.5),u:(j,i)=>[i/nx,j/ny]})}
  const L=z0-z1,zm=(z0+z1)/2;for(const s of[1,-1]){for(const y of[y0+g/2,y1-g/2])Y.kutu(s*(X-.012),y,zm,.04,g,L,AL);for(const z of[z0-g/2,z1+g/2])Y.kutu(s*(X-.012),(y0+y1)/2,z,.04,y1-y0,g,AL)}for(const y of[y0+g/2,y1-g/2])Y.kutu(0,y,z1-.004,2*X-.02,g,.03,AL);
  Y.kutu(0,.93,zm,2*X-.1,.16,L-.1,SI);Y.kutu(0,.56,z1+.04,2.0,.11,.08,Q(1,2,.5,'#2a2c31'));Y.kutu(0,1.24,1.6,2.02,.52,.06,Q(15,0));Y.kutu(0,1.95,1.62,1.74,.95,.05,Q(15.5,2,.8,'#1c1d21'));
  if(!az){Y.kutu(0,(y0+y1)/2,z1-.012,.02,y1-y0-.08,.012,Q(3,2,.8,'#22242a'));for(const x of[-.3,-.1,.1,.3].map(v=>v*1.5)){Y.cubuk([x,y0+.04,z1-.045],[x,y1-.04,z1-.045],.013,KR,6);for(const y of[y0+.07,y1-.07,1.7])Y.kutu(x,y,z1-.025,.07,.05,.05,KR)}for(const x of[-.36,.36])Y.kutu(x,1.5,z1-.055,.2,.025,.025,KR);
    for(const s of[1,-1]){for(let k=0;k<4;k++)Y.kutu(s*(X+.004),y0-.02,lerp(z0-.3,z1+.25,k/3),.014,.04,.1,Q(15,9,.5,'#ff8a1f'));for(const y of[1.25,1.75,2.3,2.85])Y.kutu(s*(X-.03),y,z1-.02,.09,.06,.05,KR);Y.kutu(s*.86,.34,o.w[1]-o.r-.2,.5,.44,.02,SI);Y.kutu(s*1.0,y1-.05,z0+.012,.09,.04,.02,Q(15,9,.5,'#ffb35a'));Y.kutu(s*1.0,y1-.09,z1-.02,.09,.04,.02,Q(3,9,.5,'#e01818'))}
    Y.yas(0,A1[1]+.07,A1[2]+.2,.86,.03,.16,Q(15,2,.25,'#15171c'),5,or?8:14,.35)}
  // tepe rüzgârlığı: kabinden kasaya yükselen yüzey
  {const n=az?2:or?4:9,m=az?2:or?4:8,G=[];for(let i=0;i<=n;i++){const u=i/n,r=[];for(let j=0;j<=m;j++){const a=1-2*j/m,q=Math.pow(1-a*a*a*a,.5);r.push([a*lerp(.7,.92,u),lerp(2.56,lerp(2.6,o.kam-.06,sst(0,1,u)),Math.min(1,q*1.35)),lerp(2.62,1.72,u)+.05*q])}G.push(r)}Y.yuz(G,{yon:()=>[0,.8,.6],e:Q(15,0)})}}
/* arazi aracı: demir tampon, koruma borusu, yedek teker, tavan sepeti, ışık barı, hava borusu, basamak */
function araziEk(o,Y,D,{nokta,A0,A1,Rs,C1}){const az=D>1,or=D===1,SI=Q(15,2,.5,'#141518'),S0=Q(0,2,.5,'#141518'),S1=Q(1,2,.5,'#141518'),KR=Q(15,3,.3,'#8d9096'),zf=o.zf,zr=o.zr;
  Y.kutu(0,.58,zf+.1,1.72,.17,.2,S0);for(const s of[1,-1]){Y.kutu(s*.8,.6,zf-.03,.2,.13,.24,S0,s*.5);if(!az)Y.geo(new T.TorusGeometry(.045,.016,6,12),Q(0,2,.4,'#c0261c'),s*.55,.6,zf+.21,PI/2)}
  if(!az){for(const s of[1,-1]){Y.cubuk([s*.36,.62,zf+.16],[s*.32,1.02,zf+.13],.026,S0,8);Y.cubuk([s*.9,.40,o.w[0]-o.r-.12],[s*.9,.40,o.w[1]+o.r+.12],.036,SI,8);Y.cubuk([s*.86,.41,.3],[s*.55,.5,.3],.022,SI,6);Y.cubuk([s*.86,.41,-.4],[s*.55,.5,-.4],.022,SI,6)}Y.cubuk([-.33,1.02,zf+.13],[.33,1.02,zf+.13],.026,S0,8);Y.geo(new T.CylinderGeometry(.05,.05,.34,12).rotateZ(PI/2),Q(0,3,.4,'#8d9096'),0,.7,zf+.13)}
  Y.kutu(0,.56,zr-.07,1.66,.15,.16,S1);
  // yedek teker
  {const x=.0,y=1.02,z=zr-.16,r=.4,g=new T.CylinderGeometry(r,r,.24,az?12:28).rotateX(PI/2);Y.geo(g,Q(3,2,.85,'#131315'),x,y,z);if(!az){Y.geo(new T.TorusGeometry(r-.045,.05,8,28),Q(3,2,.8,'#18181a'),x,y,z-.09);Y.geo(new T.CylinderGeometry(.25,.25,.02,24).rotateX(PI/2),Q(3,3,.35,'#8f9298'),x,y,z-.118);for(let i=0;i<5;i++){const a=i*PI*.4;Y.kutu(x+Math.sin(a)*.14,y+Math.cos(a)*.14,z-.134,.055,.17,.014,Q(3,3,.3,'#c9ccd2'),0,0,-a)}Y.geo(new T.CylinderGeometry(.06,.06,.03,14).rotateX(PI/2),Q(3,2,.4,'#1b1c20'),x,y,z-.136)}}
  // tavan sepeti ve ışık barı
  const p=Rs(.06),q=Rs(.94),y=p[1]+.13,X=p[0]-.05,za=p[2]-.02,zb=q[2]+.04,bo=az?4:6;for(const h of az?[y]:[y,y+.07])for(const s of[1,-1])Y.cubuk([s*X,h,za],[s*X,h,zb],.014,SI,bo);for(const z of[za,zb])for(const h of az?[y]:[y,y+.07])Y.cubuk([-X,h,z],[X,h,z],.014,SI,bo);
  if(!az){for(let i=1;i<7;i++)Y.kutu(0,y-.005,lerp(za,zb,i/7),X*2,.014,.05,SI);for(const s of[1,-1])for(const u of[.1,.5,.9])Y.cubuk([s*X,y,lerp(za,zb,u)],[s*(X+.03),y-.12,lerp(za,zb,u)],.013,SI,5);
    Y.kutu(0,y+.02,za+.06,1.12,.085,.07,SI);for(let i=0;i<6;i++)Y.geo(new T.CircleGeometry(.036,14),Q(15,4,.5),-.45+i*.18,y+.02,za+.097)}
  // hava borusu
  Y.cubuk([-(A0[0]+.05),A0[1]-.1,A0[2]+.26],[-(A0[0]+.03),A0[1]+.04,A0[2]+.02],.036,SI,bo);Y.cubuk([-(A0[0]+.03),A0[1]+.04,A0[2]+.02],[-(A1[0]+.05),A1[1]+.06,A1[2]+.02],.036,SI,bo);Y.yas(-(A1[0]+.05),A1[1]+.12,A1[2]+.05,.05,.075,.07,SI,4,az?6:10);void C1;void nokta;void KR}
const TK4=Q(4,10,.4),TK5=Q(5,10,.4),TK15=Q(15,10,.4);

/* iç düzen: koltuklar, torpido, direksiyon, sürücü; kaput ve tampon altındaki mekanik */
function ic1(o,Y,or,{A0,C0,C1,yF,Rs,gz}){const K=[.022,.022,.026],DO=Q(15.5,2,.85,'#1b1c21'),DO2=Q(15.5,2,.9,'#26272d'),SI=Q(15.5,2,.7,'#0c0c0f'),yf=o.yb+.09,bel=A0[1],s=or?5:8,uz=o.dol||o.pan,zS=o.zs?o.zs-.35:uz?.98:o.kasa?.12:o.iki?-.28:-.08,rA=Rs(clamp((A0[2]-.35-zS)/(A0[2]-o.C[0]),0,1))[1],yk=o.yk??Math.min(yf+(o.kap?.3:uz?.42:.2),rA-.84);void K;
  const kol=(x,z,y,w=.24,E=DO)=>{Y.yas(x,y,z+.02,w,.085,.25,E,4,s);Y.yas(x,y+.33,z-.25,w*.95,.32,.075,E,4,s,-.2);Y.yas(x,y+.71,z-.33,w*.5,.085,.05,E,3,s)};
  for(const x of[-1,1])kol(x*o.W*.4,zS,yk);
  if(!o.iki&&!o.pan){if(o.dol){for(const z of[.1,-.75,-1.6])for(const x of[-.5,.42])kol(x,z,yk,.34,DO2)}else{const z=zS-.86;Y.yas(0,yk,z,.62,.09,.26,DO,5,s);const cy=q=>o.C[1]===undefined?9:lerp(C0[1],C1[1],clamp((q-C0[2])/(C1[2]-C0[2]||1),0,1)),yt=Math.min(.66,cy(z-.34)-yk-.07);Y.yas(0,yk+yt/2,z-.25,.62,yt/2,.08,DO,5,s,-.22);const yb2=Math.min(yk+.7,cy(z-.36)-.1);if(!or&&yb2>yk+yt)for(const x of[-.4,.4])Y.yas(x,yb2,z-.31,.12,.06,.045,DO,3,6)}}
  {const a=A0[2]-.05,b=Math.max(o.C[0]-.1,o.zr+.36);Y.kutu(0,yf-.02,(a+b)/2,o.W*1.62,.03,a-b,Q(15.5,2,.95,'#141417'))}
  // torpido, göğüs, direksiyon
  const zd=A0[2]-.02;Y.yas(0,bel-.09,zd-.12,o.W*.86,.13,.26,SI,5,or?6:12);Y.kutu(0,bel-.3,zd+.1,o.W*1.5,.5,.05,SI);Y.yas(0,yk+.02,zS+.35,.12,.14,.5,SI,5,s);
  {const g=new T.TorusGeometry(.175,.017,or?4:6,or?10:18);Y.geo(g,Q(15.5,2,.5,'#0a0a0c'),o.W*.4,bel-.05,zd-.43,0,.38);Y.yas(o.W*.4,bel-.055,zd-.43,.06,.05,.02,SI,3,6,.38);Y.cubuk([o.W*.4,bel-.05,zd-.43],[o.W*.4,bel-.15,zd-.2],.025,SI,5)}
  if(!or){Y.geo(new T.PlaneGeometry(.24,.13),Q(15.5,9,.2,[.02,.05,.09]),0,bel+.0,zd-.36,PI,-.25);Y.yas(0,Rs(0)[1]-.06,o.A[3]+.02,.11,.035,.015,SI,3,6)}
  // sürücü ve yolcu gölgesi: baş, gövde, kollar
  const kisi=(x,p,t,sac)=>{const G=Q(p+.5,2,.9,t),B=Q(p+.5,2,.7,'#a8795a'),H=Q(p+.5,2,.9,sac),y=Math.min(yk+.08,rA-.95),z=zS-.12;Y.yas(x,y+.33,z,.2,.29,.12,G,2.8,s,-.12);Y.yas(x,y+.5,z+.0,.23,.09,.1,G,2.6,s);Y.cubuk([x,y+.55,z+.0],[x,y+.7,z+.01],.05,B,6);Y.yas(x,y+.76,z+.03,.082,.112,.1,B,2.2,s);Y.yas(x,y+.81,z+.005,.09,.085,.108,H,2.2,s);
    if(p===12)for(const k of[-1,1]){const e=[x+k*.25,y+.24,z+.16],w=[x+k*.15,bel-.02,zd-.42];Y.cubuk([x+k*.2,y+.5,z],e,.05,G,5);Y.cubuk(e,w,.038,G,5);Y.yas(...w,.04,.045,.04,B,2,5)}else for(const k of[-1,1])Y.cubuk([x+k*.2,y+.48,z],[x+k*.12,y+.14,z+.26],.045,G,5)};
  kisi(o.W*.4,12,'#2b3a52','#17110d');if(!or)kisi(-o.W*.4,13,'#6a3a35','#2a1a10');
  if(o.kam)return;
  // motor bölümü ve tampon arkası
  const zm=o.ko+(uz?.02:.16),zb=Math.min(o.zf-.2,gz(1,o.W*.7,.9)-.06,gz(1,o.W*.7,.25)-.06),ME=Q(15.5,2,.42,'#85888e'),SA=Q(15.5,2,.6,'#101114');
  if(or){Y.kutu(0,(o.yb+yF)/2,(zm+zb)/2,o.W*1.3,yF-o.yb-.16,zb-zm,Q(15.5,2,.9,'#0a0a0b'));return}
  Y.kutu(0,o.yb+.1,(zm+zb)/2,o.W*1.35,.05,zb-zm+.1,Q(15.5,2,.95,'#0b0b0c'));for(const k of[-1,1]){Y.kutu(k*o.W*.67,(o.yb+yF)/2+.05,(zm+zb)/2,.04,yF-o.yb-.18,zb-zm,Q(15.5,2,.6,'#3a3b3f'));Y.geo(new T.CylinderGeometry(.09,.1,.09,10),Q(15.5,3,.5,'#3a3b3f'),k*.52,yF-.02,Math.min(o.w[0],zb-.2))}
  const me=(zm+zb)/2-.06,yM=yF-.14;Y.yas(-.06,yM-.12,me,.3,.17,Math.min(.24,(zb-zm)*.4),ME,6,10);Y.yas(-.06,yM+.05,me,.27,.045,Math.min(.2,(zb-zm)*.34),SA,5,10);for(let i=0;i<4;i++)Y.kutu(-.24+i*.12,yM+.095,me,.05,.012,.26,Q(15.5,2,.3,'#a9acb2'));
  Y.kutu(.44,yM-.02,me-.05,.2,.2,.18,SA);Y.kutu(.44,yM+.085,me-.05,.2,.02,.18,Q(15.5,2,.5,'#7a1512'));Y.yas(-.5,yM+.0,me+.02,.09,.1,.1,Q(15.5,2,.4,'#c9ccc4'),4,8);Y.cubuk([-.2,yM+.06,me+.18],[.3,yM+.02,zb-.05],.028,SA,6);Y.cubuk([.1,yM+.08,me],[.44,yM+.1,me-.05],.014,Q(15.5,2,.5,'#a33a18'),5);
  // radyatör, ön ve arka çarpma demiri
  Y.kutu(0,(o.yb+yF)/2+.02,zb,o.W*1.18,yF-o.yb-.2,.04,Q(15.5,6,.9,'#8f9296'));Y.kutu(0,o.yb+.3,zb+.02,o.W*1.12,.1,.05,Q(15.5,2,.45,'#8d9095'));Y.kutu(0,yF-.07,zb+.02,o.W*1.3,.05,.06,Q(15.5,2,.6,'#4a4c51'));for(const k of[-1,1])Y.kutu(k*.52,o.yb+.3,zb-.1,.08,.1,.3,Q(15.5,2,.5,'#6f7176'));
  Y.kutu(0,o.yb+.3,o.zr+.19,o.W*1.12,.1,.05,Q(15.5,2,.45,'#85878c'));Y.kutu(0,o.yb+.3,o.zr+.26,o.W*1.2,.42,.03,Q(15.5,2,.8,'#1a1b1e'));if(!o.kasa&&!uz){{const a=Math.max(o.C[0],o.zr+.7),b=o.zr+.28;Y.kutu(0,o.yb+.22,(a+b)/2,o.W*1.2,.03,a-b,Q(15.5,2,.95,'#1c1c20'))}Y.kutu(0,o.yb+.45,o.C[0]+.1,o.W*1.4,.6,.03,Q(15.5,2,.9,'#17171a'))}}

/* ---------- teker ---------- */
/* birim teker: yarıçap 1'e göre değil, r=.33 en=.21; dış yüzü +x */
export function tekerOr(tip,az,arka){const Y=new Orgu,R=.33,h=.105,n=az?14:30,LA=Q(15,2,.86,'#141416'),YA=Q(15,2,.72,'#1b1b1e'),JA=Q(15,3,.28,[1,1,1]),KO=Q(15,3,.5,'#1b1c20'),DI=Q(15,3,.3,'#8d8f94'),rj=tip===2?.205:.232;
  const don=(P,E,k=n)=>{const G=[];for(let i=0;i<=k;i++){const a=i/k*2*PI;G.push(P.map(([r,x])=>[x,r*Math.sin(a),r*Math.cos(a)]))}Y.yuz(G,{e:E,yon:p=>{const l=Math.hypot(p[1],p[2])||1;return[Math.abs(p[0])>.06?Math.sign(p[0])*.6:0,p[1]/l*don.s,p[2]/l*don.s]},u:(i,j)=>[i/k,j]})};don.s=1;
  if(az){don([[rj,h-.012],[.3,h],[R-.006,h-.02],[R,h-.045],[R,-h+.045],[R-.02,-h],[.2,-h]],LA);don([[rj,h-.012],[rj-.02,h-.02],[.05,h-.03],[.001,h-.03]],JA);if(tip!==2){for(let i=0;i<5;i++){const a=(i+.5)*PI*.4;Y.kutu(h-.018,Math.sin(a)*.14,Math.cos(a)*.14,.004,.075,.12,KO,0,-a)}}return Y}
  don([[rj+.002,h-.014],[rj+.02,h-.002],[.285,h+.004],[.308,h+.002]],YA);don([[.308,h+.002],[R-.008,h-.014],[R,h-.036],[R,h-.05]],LA);don([[R,h-.05],[R,-h+.05]],LA);don([[R,-h+.05],[R-.008,-h+.014],[.3,-h],[.22,-h+.01]],LA);
  // jant çemberi ve içi
  don([[rj+.004,h-.016],[rj+.004,h-.006],[rj-.008,h-.006],[rj-.016,h-.02]],JA);don.s=-1;don([[rj-.016,h-.02],[rj-.02,h-.12]],KO);don.s=1;
  Y.geo(new T.CircleGeometry(rj-.018,20),KO,h-.125,0,0,PI/2);Y.geo(new T.RingGeometry(.07,.16,24),DI,h-.075,0,0,PI/2);
  const kol=(a,w0,w1,r0,r1,x0,x1,E,k=.022)=>{// göbekten çembere incelen kol
    const c=Math.cos(a),s=Math.sin(a),q=(r,w,x)=>[x,r*s+w*c,r*c-w*s],G=[[r0,w0,x0],[(r0+r1)/2,(w0+w1)/2*.86,(x0+x1)/2+.006],[r1,w1,x1]].map(([r,w,x])=>[q(r,-w,x-k),q(r,-w*.8,x),q(r,w*.8,x),q(r,w,x-k)]);Y.yuz(G,{e:E,yon:()=>[1,0,0]})};
  if(tip===0)for(let i=0;i<5;i++)for(const b of[-.17,.17])kol(i*PI*.4+b*.6,.017,.02,.04,rj-.01,h-.012,h-.02,JA);
  else if(tip===3){for(let i=0;i<6;i++)kol(i*PI/3,.036,.021,.045,rj-.012,h-.075,h-.032,JA,.026);don([[rj-.012,h-.02],[rj-.03,h-.05],[rj-.034,h-.1]],JA)}
  else if(tip===4)for(let i=0;i<5;i++){const a=i*PI*.4;kol(a,.02,.016,.04,.13,h-.02,h-.016,JA);for(const b of[-.19,.19]){const x=a+b*.55;kol(x,.011,.013,.11,rj-.01,h-.017,h-.014,JA)}}
  else if(tip===5){for(let i=0;i<20;i++)kol(i*PI/10+(i%2?.05:-.05),.006,.0085,.055,rj-.012,h-.02,h-.013,JA);don([[.075,h-.012],[.06,h-.004],[.03,h-.002]],JA)}
  else if(tip===1)for(let i=0;i<10;i++)kol(i*PI/5,.012,.014+.006*(i%2),.04,rj-.01,h-.016,h-.014,JA);
  else{const G=[];for(let i=0;i<=24;i++){const a=i/24*2*PI;G.push([[rj-.012,h-.018],[rj-.05,h-.034],[.09,h-.028],[.075,h-.008],[.05,h-.004]].map(([r,x])=>[x,r*Math.sin(a),r*Math.cos(a)]))}Y.yuz(G,{e:JA,yon:()=>[1,0,0]});for(let i=0;i<8;i++){const a=i*PI/4;Y.geo(new T.CircleGeometry(.017,8),Q(15,2,.9,'#050506'),h-.0285,Math.sin(a)*.145,Math.cos(a)*.145,PI/2)}}
  Y.yas(h-.01,0,0,.016,.045,.045,JA,2.6,10);for(let i=0;i<5;i++){const a=i*PI*.4+.3;Y.geo(new T.CylinderGeometry(.007,.007,.012,6).rotateZ(PI/2),KO,h-.004,Math.sin(a)*.05,Math.cos(a)*.05)}
  if(arka){/* uçan tekerin iç yüzü: jant kovası ve göbek */const q=KO;don.s=-1;don([[.222,-h+.01],[.205,-h+.03],[.2,h-.12]],q);don.s=1;const u=new T.CircleGeometry(.2,24);Y.geo(u,q,h-.126,0,0,-PI/2);Y.geo(new T.RingGeometry(.05,.15,20),DI,h-.13,0,0,-PI/2);Y.geo(new T.RingGeometry(.198,.232,24),JA,-h+.006,0,0,-PI/2)}
  return Y}
