/* Kayıp Albüm – arabalar: Formula 1 aracı (şehir trafiği: arabasehir.js) */
import {T,PI,clamp,lerp,sst,tohum,rnd,rr,pick,cvs,tex,U,mal,isik,sc,PROB,PROBM} from './cekirdek.js';
import {Yigin,renk} from './sehir.js';
import {HAS,temasL} from './arabasehir.js';

/* ---------- yüzey araçları ---------- */
/* anahtar kesitler arasında yumuşak geçiş; ilk sütun z */
function ara(K,z){const n=K.length,yon=K[0][0]>K[n-1][0]?-1:1;let i=0;while(i<n-2&&(z-K[i+1][0])*yon>0)i++;const a=K[i],b=K[i+1],p=K[Math.max(0,i-1)],q=K[Math.min(n-1,i+2)],h=b[0]-a[0],t=clamp((z-a[0])/h,0,1);
  return a.map((v,k)=>{if(!k)return z;const m0=i>0?(b[k]-p[k])/(b[0]-p[0])*h:b[k]-v,m1=i<n-2?(q[k]-v)/(q[0]-a[0])*h:b[k]-v,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*v+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[k]+(t3-t2)*m1})}
const us=(c,n)=>Math.sign(c)*Math.pow(Math.abs(c),2/n);
/* nokta ızgarasından düzgün normalli yüzey */
function yuzey(Y,G,kapali,C,E,uv,ic=0){const n=G.length,m=G[0].length,N=[];const S=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  for(let i=0;i<n;i++){N.push([]);for(let j=0;j<m;j++){const a=G[Math.max(0,i-1)][j],b=G[Math.min(n-1,i+1)][j],c=G[i][kapali?(j+m-1)%m:Math.max(0,j-1)],d=G[i][kapali?(j+1)%m:Math.min(m-1,j+1)],u=S(b,a),v=S(d,c);let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];const l=Math.hypot(x,y,z)||1;N[i].push([x/l,y/l,z/l])}}
  // dışa bakan yönü bul
  let s=0;if(kapali)for(let i=0;i<n;i++){let cx=0,cy=0;for(const p of G[i]){cx+=p[0]/m;cy+=p[1]/m}for(let j=0;j<m;j++)s+=N[i][j][0]*(G[i][j][0]-cx)+N[i][j][1]*(G[i][j][1]-cy)}else s=uv?.yon||1;const f=(s<0?-1:1)*(ic?-1:1);
  const cf=typeof C==='function'?C:()=>C;for(let i=0;i<n-1;i++)for(let j=0;j<(kapali?m:m-1);j++){const k=(j+1)%m,q=[[i,j],[i+1,j],[i+1,k],[i,k]],o=f>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const w of o){const [a,b]=q[w],p=G[a][b],r=N[a][b];const J=w===2||w===3?j+1:j;Y.uc(p[0],p[1],p[2],[r[0]*f,r[1]*f,r[2]*f],uv?.f?uv.f(a/(n-1),J/(kapali?m:m-1))[0]:0,uv?.f?uv.f(a/(n-1),J/(kapali?m:m-1))[1]:0,cf(p,i),E)}}}
/* K: [z,cx,cy,yarı en,yarı boy,köşelik]; kanca noktayı büker */
export function loft(Y,K,o={}){const n=o.n||26,m=o.m||24,z0=K[0][0],z1=K[K.length-1][0],F=(t,a)=>{const k=ara(K,lerp(z0,z1,t)),c=Math.cos(a),s=Math.sin(a);let p=[k[1]+k[3]*us(c,k[5]),k[2]+k[4]*us(s,k[5]),k[0]];return o.kanca?o.kanca(p,k,t,a):p};
  const G=[];for(let i=0;i<=n;i++){const t=o.t?o.t(i/n):i/n,r=[];for(let j=0;j<m;j++)r.push(F(t,j/m*2*PI));G.push(r)}yuzey(Y,G,1,o.C||[1,1,1],o.E);
  for(const [u,k] of[[0,o.k0],[1,o.k1]])if(k){const r=G[u?G.length-1:0],k0=ara(K,u?z1:z0),nz=(z0>z1)===(u===0)?1:-1;for(let j=0;j<m;j++){const a=r[j],b=r[(j+1)%m],q=nz>0?[a,b]:[b,a];Y.uc(k0[1],k0[2],k0[0],[0,0,nz],0,0,k,o.E);for(const p of q)Y.uc(p[0],p[1],p[2],[0,0,nz],0,0,k,o.E)}}return F}
/* yüzeye yapışan yama (yazı, cam, ışık) */
function yama(Y,F,t0,t1,a0,a1,nt,na,yk,C,E,cev=0){const G=[];for(let i=0;i<=nt;i++){const r=[];for(let j=0;j<=na;j++){const t=lerp(t0,t1,i/nt),a=lerp(a0,a1,j/na),p=F(t,a),d=F(t+.004,a),b=F(t,a+.02),u=[d[0]-p[0],d[1]-p[1],d[2]-p[2]],v=[b[0]-p[0],b[1]-p[1],b[2]-p[2]];let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];const l=(Math.hypot(x,y,z)||1),k=F(t,0),c=F(t,PI),cx=(k[0]+c[0])/2,cy=(k[1]+c[1])/2,s=x*(p[0]-cx)+y*(p[1]-cy)<0?-1:1;r.push([p[0]+x/l*s*yk,p[1]+y/l*s*yk,p[2]+z/l*s*yk])}G.push(r)}
  const p=G[0][0],q=G[1][0],r=G[0][1],k=F(t0,0),c=F(t0,PI),X=(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]),W=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);const yon=X*(p[0]-(k[0]+c[0])/2)+W*(p[1]-(k[1]+c[1])/2)<0?-1:1;yuzey(Y,G,0,C||[1,1,1],E,{yon,f:cev?(u,v)=>[1-u,v]:(u,v)=>[u,v]})}
const levha=(Y,pt,x,k,C,E)=>{const s=new T.Shape();pt.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));Y.geo(new T.ExtrudeGeometry(s,{depth:k,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1}).translate(0,0,-k/2).rotateY(-PI/2),C,x,0,0,0,0,0,E)};
const cy=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);

/* ---------- Formula 1 ---------- */
export const DN={on:1.75,ar:-1.85,r:.36,xo:.84,xa:.8}; // dingil ve teker ölçüleri
const KRB=renk('#121318'),SI=renk('#08080a');
const BY=[1,.28,.15],KB=[0,.42,.25],MT=[0,.8,0],PR=[0,.06,.1],KR=[0,.2,.95]; // boya, karbon, mat, parlak, krom
/* parça: 0 gövde 1 ön kanat+burun ucu 2 arka kanat 3 sol ayna 4 sağ ayna 5+ağırlık sürücü kolu 6 salıncak 7 kask (kamera içindeyken gizlenir) */
let PN=0;const P=o=>({aM:o,aP:[PN]});
/* sürücünün kolu: omuzdan dirseğe, dirsekten bileğe kumaş kıvrımlı kol; üstünde açık şerit. aP kesri direksiyonla dönme ağırlığı */
function kolYap(Y,s){const V=[[.19,.67,-.07],[.226,.612,.05],[.222,.592,.16],[.186,.645,.27],[.152,.708,.35]].map(p=>new T.Vector3(s*p[0],p[1],p[2])),c=new T.CatmullRomCurve3(V),n=40,m=16,g=new T.TubeGeometry(c,n,1,m),p=g.attributes.position,C=new Float32Array(p.count*3),q=new T.Vector3,K=renk('#a80f20'),B=renk('#ded9cd'),S=renk('#e8a01c');
  for(let i=0;i<=n;i++){const u=i/n;c.getPointAt(u,q);const kt=Math.exp(-(((u-.52)/.17)**2))+.8*Math.exp(-(((u-.93)/.09)**2)),r=lerp(.058,.033,Math.pow(u,.8));for(let j=0;j<=m;j++){const k=i*(m+1)+j,x=p.getX(k)-q.x,y=p.getY(k)-q.y,z=p.getZ(k)-q.z,a=j/m*2*PI,w=Math.sin(u*62+1.9*Math.sin(a+s)+Math.sin(a*2)),f=r*(1+(.03+.085*kt)*w+.02*Math.sin(a*3+u*17));p.setXYZ(k,q.x+x*f,q.y+y*f,q.z+z*f);
    const o=(.62+.38*sst(.53,.7,q.y+y*r))*(.8+.2*w*Math.min(1,kt+.3)),se=u>.955,t=se?S:u>.80&&u<.835?B:K;for(let b=0;b<3;b++)C[k*3+b]=t[b]*o}}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();const n0=Y.p.length/3;Y.geo(g,K,0,0,0,0,0,0,P([0,.78,0]));for(let i=n0;i<Y.p.length/3;i++)Y.e.aP[i]=5+.99*clamp((Y.p[i*3+2]-.09)/.255,0,1)}
/* direksiyon ve onu tutan eldivenler (kendi ortasında; sürücü −z yönünden bakar) */
const DIRX=[[.079,.043,'#ff3b30'],[.079,.02,'#ffd23a'],[.079,-.003,'#3b9dff'],[.06,-.02,'#ffffff'],[-.079,.043,'#38d870'],[-.079,.02,'#ff8a2b'],[-.079,-.003,'#ff4fc0'],[-.06,-.02,'#ffffff']];
function direksiyon(q){const G=(P0,r,n,m,C,E)=>q.geo(new T.TubeGeometry(new T.CatmullRomCurve3(P0.map(p=>new T.Vector3(...p))),n,r,m),C,0,0,0,0,0,0,E),YM=[0,.62,0],uc=(p,r,C,E)=>q.geo(new T.SphereGeometry(r,8,6),C,...p,0,0,0,E);
  const h=new T.Shape,w=.1,y1=.066,y0=-.062,k=.022;h.moveTo(-w+k,y1);h.lineTo(w-k,y1);h.quadraticCurveTo(w,y1,w,y1-k);h.lineTo(w-.012,y0+k+.01);h.quadraticCurveTo(w-.02,y0,w-.05,y0);h.lineTo(-w+.05,y0);h.quadraticCurveTo(-w+.02,y0,-w+.012,y0+k+.01);h.lineTo(-w,y1-k);h.quadraticCurveTo(-w,y1,-w+k,y1);
  q.geo(new T.ExtrudeGeometry(h,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:5}),renk('#1a1b21'),0,0,-.009,0,0,0,P(KB));
  q.kutu(0,.022,-.0155,.094,.058,.006,'#050506',0,P(PR));q.geo(cy(.022,.03,.09,12).rotateX(PI/2),SI,0,-.005,.055,0,0,0,P(MT));
  for(const [x,y,c] of DIRX)q.geo(cy(.0092,.0098,.008,12).rotateX(PI/2),renk(c).map(v=>v*.35+.01),x,y,-.017,0,0,0,P([0,.35,0]));
  for(const [x,c] of[[-.036,'#d8142c'],[0,'#e8a01c'],[.036,'#2a7fd0']]){q.geo(cy(.0125,.0145,.012,9).rotateX(PI/2),renk('#24252c'),x,-.036,-.018,0,0,0,P([0,.45,0]));q.kutu(x,-.031,-.0245,.0028,.011,.002,c,0,P(MT))}
  for(const s of[-1,1]){G([[s*.092,.05,0],[s*.125,.052,-.002],[s*.146,.03,-.003],[s*.15,-.01,-.003],[s*.138,-.048,-.002],[s*.1,-.055,0],[s*.08,-.05,0]],.0135,22,9,renk('#101014'),P([0,.85,0]));
    // eldiven: elin sırtı, dört parmak, başparmak, bilek manşeti
    const EL=renk('#6a6e7a'),BE=renk('#ded9cd'),KO=renk('#2b2d35'),KI=renk('#c41127'),e=new T.SphereGeometry(1,14,10).scale(.0195,.036,.033).rotateY(s*-.5);q.geo(e,EL,s*.16,-.004,-.03,0,0,0,P(YM));q.geo(new T.SphereGeometry(1,10,8).scale(.011,.026,.024).rotateY(s*-.5),KI,s*.1725,.003,-.036,0,0,0,P([0,.5,0]));
    for(let i=0;i<4;i++){const y=.031-i*.0185,b=i===3?.0082:.0095,g=-.004*Math.abs(i-1);G([[s*.158,y*.86-.002,-.04],[s*(.1745+g*.5),y,-.02],[s*(.176+g),y,.004],[s*.162,y-.001,.021],[s*.143,y-.002,.02]],b,12,8,i%2?EL:EL.map(v=>v*.86),P(YM));uc([s*.143,y-.002,.02],b,KO,P(YM));uc([s*(.1745+g*.5),y,-.021],b*1.12,EL,P(YM))}
    G([[s*.156,-.022,-.045],[s*.142,-.003,-.04],[s*.131,.011,-.032],[s*.123,.021,-.026]],.0106,12,9,EL,P(YM));uc([s*.123,.021,-.026],.0106,EL.map(v=>v*.86),P(YM));
    {const a=new T.Vector3(s*.152,-.03,-.056),b=new T.Vector3(s*.158,-.012,-.034),d=b.clone().sub(a),L=d.length(),z=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());q.geo(cy(.026,.037,L,14).applyQuaternion(z),KI,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,0,0,0,P(YM));q.geo(new T.TorusGeometry(.0355,.004,6,14).rotateX(PI/2).applyQuaternion(z),BE,a.x,a.y,a.z,0,0,0,P(YM))}}
  return q.yapGeo()}
let DIRG=null,ISG=null;
/* direksiyonun ışıkları: hız ve vites göstergesi, devir ışıkları, yanan düğmeler */
const isGeo=()=>{const q=new Yigin,on=(w,h,x,y,z,c)=>q.geo(new T.PlaneGeometry(w,h).rotateY(PI),c,x,y,z);on(.086,.05,0,.022,-.0189,[1,1,1]);for(let i=0;i<12;i++)on(.0085,.005,.0605-i*.011,.0585,-.0135,renk(i<4?'#2bff6a':i<8?'#ff2a2a':'#3a6bff'));for(const [x,y,c] of DIRX)q.geo(new T.CircleGeometry(.0062,12).rotateY(PI),renk(c),x,y,-.0214);return q.yapGeo()};
const isMal=()=>isik({k:1.15,gun:1,u:{uG:{value:new T.Vector3}},vh:'varying vec3 vq;',v:'vq=position;',fh:`varying vec3 vq;uniform vec3 uG;const int DG[10]=int[10](119,36,93,109,46,107,123,37,127,111);
float rk(vec2 p,int d){if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 0.;int m=DG[d];float s=0.;
#define SG(b,X,Y,W,H) if((m&b)!=0){vec2 e=abs(p-vec2(X,Y))-vec2(W,H);s=max(s,1.-smoothstep(-.03,.04,max(e.x,e.y)));}
SG(1,.5,.93,.34,.065)SG(2,.12,.72,.1,.2)SG(4,.88,.72,.1,.2)SG(8,.5,.5,.34,.065)SG(16,.12,.28,.1,.2)SG(32,.88,.28,.1,.2)SG(64,.5,.07,.34,.065)return s;}`,
  f:`if(vq.z<-.018&&vq.z>-.02){vec2 u=vec2(.5-vq.x/.086,.5+(vq.y-.022)/.05);int v=int(uG.x+.5);c=vec3(.012,.018,.03);c+=vec3(1.,.72,.1)*rk((u-vec2(.41,.14))/vec2(.2,.72),int(uG.y+.5));
float h=rk((u-vec2(.25,.42))/vec2(.09,.4),v%10);if(v>9)h+=rk((u-vec2(.145,.42))/vec2(.09,.4),(v/10)%10);if(v>99)h+=rk((u-vec2(.04,.42))/vec2(.09,.4),v/100);c+=vec3(.85,.95,1.)*h;
if(u.x>.05&&u.x<.34&&u.y>.16&&u.y<.27)c+=mix(vec3(.05,.08,.1),vec3(.1,.9,.5),step((u.x-.05)/.29,uG.z));for(int i=0;i<4;i++){vec2 e=abs(u-vec2(.81,.83-float(i)*.21))-vec2(.13,.06);if(max(e.x,e.y)<0.)c+=i==0?vec3(.9,.08,.12):i==1?vec3(.1,.5,.9):vec3(.12,.16,.2);}}
else if(vq.y>.054&&vq.z>-.0145)c*=step(.5-vq.x/.132,uG.z*1.04)*1.6+.05;`});
function f1Geo(){const Y=new Yigin({aM:3,aP:1});
  // burun + gövde
  const mono=loft(Y,[[2.8,0,.19,.045,.022,2.2],[2.74,0,.193,.085,.036,2.4],[2.55,0,.207,.107,.055,2.6],[2.2,0,.252,.127,.085,2.8],[1.8,0,.322,.157,.125,3],[1.4,0,.392,.197,.165,3.2],[1,0,.445,.24,.2,3.4],[.6,0,.475,.285,.22,3.6],[.2,0,.485,.33,.225,3.8],[-.2,0,.485,.35,.225,3.8],[-.45,0,.475,.33,.205,3.6],[-.66,0,.445,.29,.165,3.4],[-.82,0,.42,.24,.13,3.2]],{n:48,m:32,E:P(BY),k0:[1,1,1]});{/* kokpit çukuru: gövdenin üstü sürücünün oturduğu yerde içeri çöker, içi karbon karası */const p=Y.p,q=i=>1-Math.hypot(p[i]/.232,(p[i+2]-.15)/.37);for(let t=0;t<p.length;t+=9){const D=[0,3,6].map(k=>p[t+k+1]>.56?q(t+k):-1);D.forEach((u,k)=>{if(u>0)p[t+k*3+1]-=.25*sst(0,.42,u)})}}for(let i=0;i<Y.p.length/9;i++)if(Math.max(Y.p[i*9+2],Y.p[i*9+5],Y.p[i*9+8])>2.38)Y.e.aP[i*3]=Y.e.aP[i*3+1]=Y.e.aP[i*3+2]=1;loft(Y,[[2.352,0,.224,.108,.064,2.7],[2.34,0,.224,.108,.064,2.7]],{n:1,m:24,C:SI,E:P(MT),k0:renk('#1c1d21')});for(const [x,y] of[[.06,.25],[-.06,.25],[.06,.2],[-.06,.2]])Y.geo(cy(.012,.012,.03,8).rotateX(PI/2),[.5,.5,.52],x,y,2.355,0,0,0,P([0,.4,.9]));
  // motor kapağı
  const kap=loft(Y,[[-.2,0,.66,.12,.265,2.7],[-.28,0,.665,.15,.287,2.7],[-.6,0,.64,.168,.3,2.5],[-1,0,.59,.172,.3,2.4],[-1.4,0,.52,.155,.27,2.3],[-1.8,0,.45,.125,.21,2.2],[-2.15,0,.4,.085,.14,2.1],[-2.35,0,.385,.055,.09,2]],{n:30,m:28,E:P(BY),k1:[1,1,1]});
  loft(Y,[[-.196,0,.8,.088,.105,2.6],[-.2,0,.8,.088,.105,2.6]],{n:1,m:24,C:SI,E:P(MT),k0:SI});for(const s of[-1,1])Y.cizgi([s*.045,.71,-.19],[s*.03,.9,-.19],.014,.03,[1,1,1],P(BY));
  loft(Y,[[-.25,0,.365,.47,.235,3.8],[-.8,0,.35,.45,.235,3.4],[-1.3,0,.33,.34,.21,3.2],[-1.7,0,.32,.22,.18,2.8],[-2.1,0,.32,.13,.13,2.4],[-2.34,0,.32,.09,.1,2.2]],{n:26,m:26,E:P(BY),k1:KRB});
  // köpekbalığı yüzgeci
  levha(Y,[[-.75,.9],[-1.2,.93],[-2.02,.86],[-2.2,.8],[-2.24,.5],[-1.7,.6],[-1.2,.78]],0,.012,[1,1,1],P(BY));
  // yan gövdeler
  const yan=[];for(const s of[-1,1]){const alt=(p,k,t)=>{const b=clamp((k[2]-p[1])/k[4],0,1);p[0]-=s*.12*Math.pow(b,1.2)*sst(-.7,.25,p[2]);return p};
    const K=[[.72,s*.58,.5,.175,.128,3.4],[.64,s*.585,.494,.192,.146,3.4],[.35,s*.59,.475,.207,.166,3.3],[-.1,s*.565,.44,.215,.17,3.2],[-.6,s*.52,.385,.205,.155,3],[-1,s*.46,.33,.18,.13,2.8],[-1.4,s*.385,.275,.14,.1,2.6],[-1.75,s*.31,.23,.09,.065,2.4],[-1.98,s*.25,.21,.04,.035,2.2]];
    yan.push(loft(Y,K,{n:34,m:28,E:P(BY),kanca:alt}));{// hava girişi: boyalı dudak, içeri doğru daralan karanlık kanal, ızgara
      const ke=(z,a,b,n)=>[...Array(28)].map((_,j)=>{const q=j/28*2*PI;return alt([s*.58+a*us(Math.cos(q),n),.5+b*us(Math.sin(q),n),z],[z,s*.58,.5,a,b,n])}),D0=ke(.72,.175,.128,3.4),D1=ke(.733,.162,.116,3.3),D2=ke(.722,.150,.104,3.2),D3=ke(.36,.112,.082,3),sr=(A,B,C,E)=>{for(let j=0;j<28;j++){const k=(j+1)%28;for(const q of[A[j],A[k],B[k],A[j],B[k],B[j]])Y.uc(q[0],q[1],q[2],[0,0,1],0,0,C,E)}};sr(D0,D1,[1,1,1],P(BY));sr(D1,D2,KRB,P(KB));yuzey(Y,[D2,D3],1,[.006,.006,.007],P(MT),0,1);const c3=D3.reduce((a,p)=>[a[0]+p[0]/28,a[1]+p[1]/28],[0,0]);for(let j=0;j<28;j++)for(const q of[[...c3,.36],D3[j],D3[(j+1)%28]])Y.uc(q[0],q[1],q[2],[0,0,1],0,0,[.012,.012,.014],P(MT));for(let i=-1;i<2;i++)Y.geo(new T.BoxGeometry(.235,.007,.05),KRB,s*(.58-.05*(i<0?1:i?.0:.3)),.5+i*.045,.6,0,0,0,P(KB))}
    // tabandaki dikey kanatçıklar
    for(let i=0;i<4;i++){const x=.3+i*.125;levha(Y,[[1.18-i*.05,.05],[1.14-i*.05,.26-i*.012],[.92-i*.06,.27-i*.012],[.74-i*.03,.05]],s*x,.008,KRB,P(KB))}
    // ayna
    PN=s>0?3:4;Y.geo(new T.SphereGeometry(.09,14,10).scale(1,.42,.5),[1,1,1],s*.53,.735,.57,0,0,0,P(BY));{const g=new T.BoxGeometry(.142,.054,.006,8,4,1),p=g.attributes.position,q=g.attributes.normal,v=new T.Vector3;/* cam bombeli: normaller disa acilir, arkadaki sehir ve gok icinde gorunur */for(let i=0;i<p.count;i++)if(q.getZ(i)<-.5){v.set(p.getX(i)*4.6-s*.1,p.getY(i)*7+.07,-1).normalize();q.setXYZ(i,v.x,v.y,v.z)}Y.geo(g,[.86,.89,.92],s*.53,.735,.528,0,0,0,P([0,.03,1]))}Y.cizgi([s*.3,.68,.6],[s*.46,.725,.58],.012,.03,KRB,P(KB));PN=1;
    // ön kanat
    const PF=[[0,0],[.06,.035],[.3,.058],[.65,.038],[1,.006],[1,-.004],[.65,.0],[.3,.012],[.06,-.016]],kn=(x0,x1,f,C,E)=>{const G=[];for(let i=0;i<=14;i++){const q=i/14,x=lerp(x0,x1,q),k=f(x),c=Math.cos(k.a),d=Math.sin(k.a);G.push(PF.map(([u,v])=>[s*x,k.y+(u*d+v*c)*k.c,k.z-(u*c-v*d)*k.c]))}yuzeyX(Y,G,C,E,s)};
    kn(0,.97,x=>({z:2.94-.17*Math.pow(x,1.4),y:.07+.02*x*x,c:.25,a:.05}),KRB,P(KB));kn(.1,.96,x=>({z:2.705-.17*Math.pow(x,1.3),y:.1+.03*x,c:.155,a:.24}),[1,1,1],P(BY));kn(.12,.955,x=>({z:2.575-.17*Math.pow(x,1.3),y:.15+.03*x,c:.14,a:.42}),[1,1,1],P(BY));kn(.14,.95,x=>({z:2.465-.17*Math.pow(x,1.3),y:.21+.03*x,c:.125,a:.6}),[2,2,2],P(BY));
    levha(Y,[[2.86,.04],[2.8,.2],[2.6,.3],[2.24,.33],[2.18,.24],[2.2,.04]],s*.975,.012,[1,1,1],P(BY));Y.geo(new T.BoxGeometry(.1,.012,.5),KRB,s*.93,.05,2.5,0,0,0,P(KB));Y.cizgi([s*.058,.158,2.6],[s*.066,.095,2.7],.018,.07,KRB,P(KB));Y.cizgi([s*.955,.03,2.2],[s*.955,.03,2.84],.05,.012,KRB,P(KB));for(const z of[2.52,2.64])Y.geo(cy(.012,.012,.07,6),[.5,.5,.52],s*.52,.13+(2.64-z)*.4,z,0,0,0,P([0,.35,.9]));PN=6;
    // salıncaklar
    const kol=(a,b,w=.05,h=.017)=>Y.cizgi([s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],w,h,KRB,P(KB));
    kol([.15,.46,1.98],[.72,.5,1.77]);kol([.18,.47,1.42],[.72,.5,1.73]);kol([.13,.25,2.02],[.72,.23,1.77]);kol([.17,.25,1.38],[.72,.23,1.73]);kol([.72,.26,1.75],[.18,.53,1.62],.024,.024);kol([.16,.4,1.92],[.7,.4,1.9],.022,.022);
    kol([.13,.5,-1.55],[.62,.5,-1.82]);kol([.1,.47,-2.12],[.62,.5,-1.88]);kol([.18,.22,-1.45],[.62,.22,-1.82]);kol([.1,.22,-2.22],[.62,.22,-1.88]);kol([.08,.36,-1.85],[.62,.36,-1.85],.05,.05);kol([.6,.24,-1.85],[.13,.52,-1.7],.024,.024);
    PN=0;Y.geo(cy(.17,.17,.12,18),KRB,s*.68,.36,DN.on,0,0,PI/2,P(KB));Y.geo(cy(.17,.17,.12,18),KRB,s*.58,.36,DN.ar,0,0,PI/2,P(KB));
    // arka kanat yan levhası
    PN=2;levha(Y,[[-2.16,.9],[-2.24,.98],[-2.34,1.015],[-2.66,1.03],[-2.71,.98],[-2.7,.6],[-2.62,.42],[-2.52,.29],[-2.4,.3],[-2.33,.5],[-2.2,.72]],s*.535,.016,[1,1,1],P(BY));levha(Y,[[-2.6,1.035],[-2.7,1.02],[-2.715,.98],[-2.712,.58],[-2.66,.58]],s*.535,.02,KRB,P(KB));PN=0;
    // difüzör dilimleri
    for(const x of[.16,.33])levha(Y,[[-1.8,.06],[-2.44,.33],[-2.46,.2],[-2.2,.07]],s*x,.008,KRB,P(KB))}
  // taban
  {const h=[[1.3,0],[1.28,.2],[1.05,.36],[.8,.7],[.6,.79],[-1.05,.79],[-1.32,.74],[-1.42,.56],[-1.95,.54],[-1.95,0]],s=new T.Shape();h.forEach(([z,x],i)=>s[i?'lineTo':'moveTo'](x,z));for(let i=h.length-1;i>=0;i--)s.lineTo(-h[i][1],h[i][0]);Y.geo(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:true,bevelSize:.01,bevelThickness:.008,bevelSegments:1}).rotateX(PI/2),KRB,0,.082,0,0,0,0,P(KB));
   const G=[];for(let i=0;i<=8;i++){const t=i/8,z=lerp(-1.75,-2.46,t),y=.06+.29*t*t;G.push([[-.52,y,z],[-.5,y+.012,z],[.5,y+.012,z],[.52,y,z]])}yuzey(Y,G,0,KRB,P(KB),{yon:-1});yuzey(Y,G,0,KRB,P(KB),{yon:1});Y.kutu(0,.35,-2.46,1.04,.02,.03,KRB,0,P(KB))}
  // arka kanat ana parça + alt kanat + ayak
  const AF=[[0,0],[.05,.04],[.3,.03],[.65,-.02],[1,.02],[1,.005],[.65,-.075],[.3,-.05],[.05,-.03]],ak=(z,y,c,a,w,C,E)=>{const G=[];for(let i=0;i<=10;i++){const x=lerp(-w,w,i/10),k=Math.cos(a),d=Math.sin(a),e=Math.pow(Math.abs(x/w),6)*.03;G.push(AF.map(([u,v])=>[x,y+e+(u*d+v*k)*c,z-(u*k-v*d)*c]))}yuzeyX(Y,G,C,E,1)};
  PN=2;ak(-2.2,.82,.34,.16,.53,KRB,P(KB));ak(-2.36,.42,.17,.5,.5,KRB,P(KB));Y.cizgi([0,.5,-2.18],[0,.72,-2.36],.022,.09,KRB,P(KB));Y.cizgi([0,.7,-2.35],[0,.83,-2.4],.022,.08,KRB,P(KB));PN=0;
  loft(Y,[[-2.3,0,.32,.09,.1,2.6],[-2.55,0,.32,.055,.12,3]],{n:3,m:16,C:KRB,E:P(KB),k1:KRB});
  Y.geo(cy(.062,.055,.3,18).rotateX(PI/2),[.22,.2,.19],0,.475,-2.3,0,0,0,P([0,.35,1]));Y.geo(new T.CircleGeometry(.05,18),SI,0,.475,-2.452,PI,0,0,P(MT));
  // kokpit
  {const g=new T.TorusGeometry(1,.16,8,30,PI*1.42).rotateX(PI/2);g.rotateY(PI*.21+PI);g.scale(.25,.38,.34);Y.geo(g,renk('#20212a'),0,.715,.1,0,0,0,P(MT))}
  Y.geo(new T.SphereGeometry(.2,16,10).scale(1.15,.55,.7),renk('#8f1020'),0,.66,.05,0,0,0,P(MT));
  // halo
  const hl=new T.CatmullRomCurve3([[-.245,.6,-.42],[-.258,.71,-.37],[-.272,.8,-.28],[-.288,.868,-.06],[-.28,.885,.2],[-.2,.885,.47],[0,.88,.6],[.2,.885,.47],[.28,.885,.2],[.288,.868,-.06],[.272,.8,-.28],[.258,.71,-.37],[.245,.6,-.42]].map(p=>new T.Vector3(...p)));Y.geo(new T.TubeGeometry(hl,56,.027,10),KRB,0,0,0,0,0,0,P([0,.3,.5]));Y.cizgi([0,.875,.6],[0,.69,.82],.026,.05,KRB,P([0,.3,.5]));
  // kask: desen ve vizör gölgelendiricide çizilir (aM.x=.25), kolların direksiyon ucu dönüşü izler
  {const g=new T.SphereGeometry(1,36,26),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.132*(1-.08*Math.max(0,-y)),y*.158,z*.165+(z>0&&y<0?.012*-y:0));const q=[x/.132,y/.158,z/.165],l=Math.hypot(...q);n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}PN=7;Y.geo(g,[1,1,1],0,.785,.07,0,0,0,P([.25,.12,.1]));PN=0;
   for(const s of[-1,1])kolYap(Y,s)}
  Y.geo(new T.CapsuleGeometry(.024,.095,4,10).rotateZ(PI/2).scale(1,1,2.1),[2,2,2],0,.985,-.36,0,0,0,P(BY));Y.geo(cy(.006,.004,.16,5),KRB,0,1.05,-.62,0,0,0,P(KB));Y.geo(cy(.005,.004,.14,5),KRB,0,.75,.95,0,0,0,P(KB));
  return{Y,mono,kap,yan}}
function yuzeyX(Y,G,C,E,s){// kanat: x boyunca dizilmiş kapalı kesitler + uç kapakları
  const n=G.length,m=G[0].length,N=[];for(let i=0;i<n;i++){N.push([]);let cy0=0,cz=0;for(const p of G[i]){cy0+=p[1]/m;cz+=p[2]/m}for(let j=0;j<m;j++){const c=G[i][(j+m-1)%m],d=G[i][(j+1)%m];let y=-(d[2]-c[2]),z=d[1]-c[1];const l=Math.hypot(y,z)||1;y/=l;z/=l;N[i].push([0,y,z])}
    let q=0;for(let j=0;j<m;j++)q+=N[i][j][1]*(G[i][j][1]-cy0)+N[i][j][2]*(G[i][j][2]-cz);if(q<0)for(const v of N[i]){v[1]*=-1;v[2]*=-1}}
  for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const k=(j+1)%m,a=G[i][j],b=G[i+1][j],c=G[i+1][k],d=G[i][k],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],r=N[i][j],o=ny*r[1]+nz*r[2]>0;const L=[[a,N[i][j]],[b,N[i+1][j]],[c,N[i+1][k]],[d,N[i][k]]];for(const w of o?[0,1,2,0,2,3]:[0,2,1,0,3,2])Y.uc(...L[w][0],L[w][1],0,0,C,E)}}

/* boya malzemesi: aM = [boya, pürüz, metal]; boyalı yerler renk şemasından. Hasar: uHa ön/arka/sol/sağ, uCz çizik ve kir, uKp kopan parça bitleri */
const F1V=HAS+`attribute vec3 aM;attribute float aP;varying vec3 vM,vO;varying float vW;flat varying vec3 vR0,vR1,vR2;uniform vec4 uHa,uAs;uniform float uKp,uDi,uCz;uniform vec3 uOf;
vec3 ezf(vec3 p,vec3 n,out float w){w=0.;int k=int(aP+.005);if(k>0&&k<5&&((int(uKp+.5)>>k)&1)==1)return vec3(0.,-60.,0.);
 if(k==7&&distance((modelMatrix*vec4(0.,.785,.07,1.)).xyz,cameraPosition)<.45)return vec3(0.,-60.,0.);
 if(k==5){float a=uDi,t=fract(aP+.005);vec2 q=p.xy-vec2(0.,.735);p.xy=mix(p.xy,vec2(0.,.735)+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a)),t*t*1.02);}
 if(k==6){float t=smoothstep(.15,.62,abs(p.x));p.y+=t*(p.z>0.?(p.x>0.?uAs.x:uAs.y):(p.x>0.?uAs.z:uAs.w));}
 float top=uHa.x+uHa.y+uHa.z+uHa.w;if(top<.004)return p;vec3 o=p+uOf;float ax=abs(o.x);
 if(k==1){float f=uHa.x,h=max(0.,ax-.27),h2=max(0.,ax-.64),q=max(0.,o.z-2.4);if(o.x>0.){p.y-=f*(.05+.36*h-.80*h2);p.z-=f*(.05+.42*h+.35*h2);p.x-=f*.20*h2;}else{p.y+=f*(.10*h+.55*h2-.03);p.z-=f*(.04+.20*h+.75*h2);p.x+=f*.30*h2;}
  p.y+=f*q*(.16*sign(o.x)*h-.05);p.y=max(p.y,.022-uOf.y);w=f*.3;}
 else if(k==2){float f=uHa.y;p.y+=f*(o.x*.26-.09-.05*sin(o.x*6.));p.z+=f*(.10+.10*o.x);p.x+=f*.05*o.y;w=f;}
 else if(k<5){float u=clamp((o.z-1.1)/1.6,0.,1.),r=clamp((-o.z-1.5)/.9,0.,1.);p.z-=uHa.x*.24*pow(u,1.4);p.y+=uHa.x*.05*u*sin(o.z*9.);p.z+=uHa.y*.12*r;p.y-=uHa.y*.03*r;
  float g=exp(-(o.z+.15)*(o.z+.15)*.95)*smoothstep(.28,.66,ax)*(o.x>0.?uHa.z:uHa.w);p.x-=sign(o.x)*g*.17;p.y-=g*.05*smoothstep(.4,.7,o.y);w=clamp(max(uHa.x*u*u*.8,uHa.y*r*.8)+g,0.,1.);}
 p+=n*w*(bur(o,.37).w*(k==1?.02:.12)+burI(o,.37).w*.03);return p;}
`;
const F1VN=`vec3 eP;{float w;eP=ezf(position,normal,w);vW=w;if(w>.004){vec3 t=normalize(cross(normal,abs(normal.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(normal,t);float q;vec3 a=ezf(position+t*.02,normal,q),c=ezf(position+b*.02,normal,q);a=cross(a-eP,c-eP);float l=length(a);if(l>1e-7)objectNormal=dot(a,normal)<0.?-a/l:a/l;}}`;
const F1VV='vM=aM;vO=position+uOf;transformed=eP;{mat3 r=mat3(modelViewMatrix);\n#ifdef USE_INSTANCING\nr=r*mat3(instanceMatrix);\n#endif\nvR0=r[0];vR1=r[1];vR2=r[2];}';
const f1U=(L)=>({uL1:{value:new T.Color(L[0])},uL2:{value:new T.Color(L[1])},uL3:{value:new T.Color(L[2])},uHa:{value:new T.Vector4(0,0,0,0)},uAs:{value:new T.Vector4(0,0,0,0)},uKp:{value:0},uDi:{value:0},uCz:{value:0},uOf:{value:new T.Vector3},uDs:{value:0},uSp:{value:0},uYz:{value:new T.Vector4(1,1,1,0)}});
const f1Mal=(L,u=f1U(L))=>{const m=mal({vertexColors:true,clearcoat:1,clearcoatRoughness:.03,roughness:.3},{C:T.MeshPhysicalMaterial,u,vh:F1V,vn:F1VN,v:F1VV,
  fh:PROB+HAS+`varying vec3 vM,vO;varying float vW;flat varying vec3 vR0,vR1,vR2;uniform vec3 uL1,uL2,uL3;uniform float uCz,uDs,uSp;float hR=0.,hM=0.,hC=0.;float ks(float d,float w){return smoothstep(-w,w,d);}
vec3 ode(vec3 o,vec3 c,float w,float x);
vec3 kap(vec3 o){float w=length(vec2(fwidth(o.y),fwidth(o.z)))*.7+.0008,x=abs(o.x),wx=fwidth(o.x)*.7+.0008;vec3 c=uL1;
 float d=o.y-(.285+.115*(1.-smoothstep(-1.9,1.1,o.z)));if(o.z<1.5){c=mix(uL3,c,ks(d,w));c=mix(c,uL2,ks(d,w)*ks(.022-d,w));}
 float e=o.y-(1.18+.34*o.z);if(o.z<-.55)c=mix(c,uL2,ks(e+.12,w)*step(.5,o.y));if(o.z<-.55)c=mix(c,vec3(.9),ks(e+.15,w)*ks(-e-.12,w)*step(.5,o.y));
 if(o.z>.85&&o.z<2.36)c=mix(c,uL2,ks(.03+.035*(2.4-o.z)-x,wx)*step(.2,o.y));if(o.z>2.36&&o.y>.12&&x<.12)c=mix(c,uL2,ks(o.z-2.38,w));
 if(o.z<-2.1&&x>.5){float q=o.y-.70-.55*(o.z+2.45);c=mix(uL1,uL2,ks(q,w));c=mix(c,vec3(.9),ks(q+.028,w)*ks(-q,w));float s=fract((o.y-.62)*26.);if(o.y>.62&&o.y<.86&&o.z>-2.36&&o.z<-2.25)c*=1.-.85*ks(.22-abs(s-.5),fwidth(s));}
 if(uDs>.5)c=ode(o,c,w,x);return c;}
/* ödül boyaları: 1 bronz hız çizgileri, 2 gümüş şimşek, 3 altın dağılan kareler, 4 şampiyon damalı kuşak */
vec3 ode(vec3 o,vec3 c,float w,float x){int k=int(uDs+.5);vec3 fo=fwidth(o);bool yn=o.z<1.5&&o.z>-2.2;
 if(k==1){if(yn){float t=smoothstep(.9,-2.,o.z),f=fract((o.z+o.y*.75)*2.6),q=ks(f-1.+.62*t,(fo.z+fo.y*.75)*2.6);c=mix(c,uL2,q*step(.3,o.y));}else if(o.z>1.5)c=mix(c,uL3,ks(o.z-2.05-x*.3,w)*step(.12,x));}
 else if(k==2){float z=o.z*1.35,r=abs(fract(z)-.5)*2.,h=o.y-(.47+.13*r+.10*smoothstep(.4,-1.6,o.z));if(yn){c=mix(c,uL3,ks(-h-.035,w*1.6));c=mix(c,uL2,ks(.024-abs(h+.012),w*1.6));}else if(o.z>1.5)c=mix(c,uL2,ks(.02-abs(x-.10-.05*r),w));}
 else if(k==3){vec2 p=vec2(o.z+x*.35,o.y+x*.55)*8.5,i=floor(p),f=abs(fract(p)-.5);float n=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),t=smoothstep(.55,-1.9,o.z),aa=(fo.z+fo.y+fo.x*.9)*8.5;if(yn){float d=step(n,t*1.08)*ks(.47-max(f.x,f.y),aa*.5);c=mix(c,n>.55?uL3:uL3*2.2+uL1*.06,d);}else if(o.z>1.5)c=mix(c,uL3,ks(.045-abs(x-.13),w));}
 else{vec2 p=vec2(o.z*.92+o.y*.42,o.y)*8.;float q=mod(floor(p.x)+floor(p.y),2.),b=o.z+o.y*.45+.42;if(yn){float d=ks(.34-abs(b),w);c=mix(c,q>.5?vec3(.93):vec3(.012),d);c=mix(c,uL2,ks(.035-abs(abs(b)-.37),w));c=mix(c,vec3(.72,.012,.03),ks(-b-.42,w));}else if(o.z>1.5)c=mix(c,vec3(.72,.012,.03),ks(.05-abs(x-.13),w));}
 return c;}
/* gövde panel derzleri ve cıvatalar */
float pnl(vec3 o,vec3 n){float x=abs(o.x),w=length(fwidth(o))*.6+.0004,g=9.;if(o.z<2.6&&o.z>-2.1){g=min(g,abs(o.z-1.02));g=min(g,abs(o.z-2.345));if(o.z<-.3)g=min(g,abs(o.z+.62+.12*o.y));if(o.z<-.3)g=min(g,abs(o.z+1.46));if(x>.33&&o.z<.7)g=min(g,max(abs(o.y-.37-.03*o.z),abs(o.z+.5)-1.));if(x>.33)g=min(g,abs(o.z-.12));}
 float k=clamp((.0018-g)/w*.5+.5,0.,1.)*min(1.,.0036/w+.15);vec2 c=vec2(fract(o.y*12.+x*9.)-.5,g-.022);if(g<.05&&o.z>-2.)k=max(k,(1.-smoothstep(.004,.004+w,length(vec2(c.x/12.,c.y))))*.7);return k;}`,
  alb:`{bool by=vM.x>.5,ck=by&&vO.y>.4&&vO.y<.745&&length(vec2(vO.x/.232,(vO.z-.15)/.37))<1.;hR=vM.y;hM=vM.z;hC=vM.x>.5?.58:vM.y<.41?.6:vM.y<.5?.22:0.;vec4 n2=texture2D(uNz,vec2(vO.z+vO.x,vO.y)*1.7);
if(ck){diffuseColor.rgb=vec3(.013,.013,.016)*(.6+.8*n2.r);hR=.8;hM=hC=0.;}
else if(by){vec3 c=vColor.r>1.5?uL2:kap(vO);if(uDs>.5){hM=uDs<1.5?.5:uDs<3.5?.36:.18;hR=.24;}float pu=texture2D(uNz,vO.zy*37.+vO.x*21.).r;c*=.93+.14*pu;float pk=pnl(vO,vec3(0.));c*=1.-.8*pk;hC*=1.-pk;
 float cz=0.,as=0.;if(uCz>.01||vW>.05){float zz=vO.z+vO.x*.6;float l1=texture2D(uNz,vec2(zz*.013,vO.y*.7+zz*.02)).r,l2=texture2D(uNz,vec2(zz*.019+.4,vO.y*.9-zz*.035)).r,m=smoothstep(.40,.7,texture2D(uNz,vec2(zz*.27,vO.y*.5+vO.x*.4)).g);float T0=1.04-.17*uCz-.06*vW;as=smoothstep(T0,T0+.05,max(l1,l2)+.10*m)*(.35+.65*m);
  float bn=texture2D(uNz,vec2(zz*.11,vO.y*1.3+vO.x*.7)).g+.2*(m-.5)+.12*vW,bt=.92-.24*uCz,ba=smoothstep(bt,bt+.06,bn)*step(.15,uCz+vW);as=max(as,ba*(.4+.6*smoothstep(.42,.6,l1)));cz=ba*smoothstep(.5,.62,l2)*.9;
  c=mix(c,vec3(.30,.31,.33),as*.8);c=mix(c,vec3(.035,.036,.04),cz);hR=mix(hR,.6,max(as,cz));hC*=1.-max(as,cz);}
 diffuseColor.rgb=c;}
else if(vM.x>.2){vec3 h=(vO-vec3(0.,.785,.07))/vec3(.132,.158,.165);float az=atan(h.x,h.z),w=fwidth(h.y)*.8+.004,wa=min(fwidth(az),.2)*.8+.004;vec3 K1=vec3(.55,.006,.018),S1=vec3(1.,.46,.006),B1=vec3(.9,.88,.84);
 vec3 c=mix(S1,K1,ks(h.y-.40-.10*cos(az*2.),w));c=mix(c,B1,ks(.028-abs(h.y-.40-.10*cos(az*2.)),w));c=mix(c,B1,ks(.17-abs(h.x),fwidth(h.x))*ks(h.y-.44,w));c=mix(c,K1,ks(.11-abs(h.x),fwidth(h.x))*ks(h.y-.44,w));c=mix(c,K1,ks(-.52-h.y,w));c=mix(c,B1,ks(.03-abs(h.y+.52),w));
 float vz=ks(1.22-.25*abs(h.y-.1)-abs(az),wa)*ks(h.y+.14+.05*abs(az),w)*ks(.37-h.y-.05*az*az,w),cv=ks(1.29-.25*abs(h.y-.1)-abs(az),wa)*ks(h.y+.19+.05*abs(az),w)*ks(.42-h.y-.05*az*az,w);c=mix(c,vec3(.012),cv);hR=mix(.14,.3,cv);hC=.62;
 vec3 vz2=mix(vec3(.62,.30,.10),vec3(.12,.16,.42),smoothstep(-.1,.4,h.y+.25*sin(az*2.)));c=mix(c,vz2,vz);hM=mix(.05,.95,vz);hR=mix(hR,.04,vz);if(h.y>.27-.05*az*az&&vz>.5){c=vec3(.01);hM=0.;}diffuseColor.rgb=c;}
else if(vM.y>.41&&vM.y<.43){vec2 g=vec2(vO.z+vO.x*.6,vO.y+vO.x*.6)*70.;vec2 f=fract(g);float q=mod(floor(g.x)+floor(g.y),2.);float a=max(fwidth(g.x),fwidth(g.y));diffuseColor.rgb*=mix(1.,.72+.75*q*(q>.5?f.x:f.y),1.-smoothstep(.2,.7,a));}
 float kir=(1.-smoothstep(.10,.5,vO.y+(n2.g-.5)*.25))*(.12+.55*uCz)*(.4+.8*n2.a)+uCz*.2*smoothstep(.45,.75,n2.a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.21,.175),clamp(kir,0.,.6));hC*=1.-clamp(kir*1.3,0.,.8);hR=mix(hR,.75,clamp(kir,0.,1.)*step(hM,.5));}`,
  no:`if(vW>.01){vec4 b=burI(vO,.37);vec3 g=mat3(vR0,vR1,vR2)*b.xyz;normal=normalize(normal-(g-normal*dot(g,normal))*vW*.06*smoothstep(.42,.72,texture2D(uNz,vO.zy*.4+vO.x*.4).a));vec4 z=texture2D(uNz,vO.zy*1.3+vO.x)-.5;normal=normalize(normal+(vR0*z.g+vR1*z.a+vR2*(z.g-z.a))*vW*.18);nonPerturbedNormal=normal;}`,
  ro:'roughnessFactor=hR;',me:'metalnessFactor=hM;',map:PROBM,out:'outgoingLight=min(outgoingLight,vec3(cameraPosition.y<0.?3.:50.));',li:'{/* tören ışığı */if(uSp>.01)reflectedLight.indirectDiffuse+=diffuseColor.rgb*uSp*(.25+.75*max(0.,dot(nW,vec3(-.45,.7,.55))));clearcoatSpecularDirect*=hC;clearcoatSpecularIndirect*=hC;float a=mix(.35,1.,smoothstep(.02,.5,vO.y))*mix(1.,.5+.28*nW.y,uNight);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=mix(a,1.,.4)*(vM.x<.5?mix(.35,1.,smoothstep(.06,.3,vO.y)):1.);}'});m.customProgramCacheKey=()=>'f1boya';m.userData.u=u;return m};
const F1GOL=new Map;/* gölgede de aynı biçim: her araba kendi değerleriyle */
const f1Gol=u=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+F1V.replace('varying vec3 vM,vO;varying float vW;flat varying vec3 vR0,vR1,vR2;','')).replace('#include <begin_vertex>','#include <begin_vertex>\n{float w;transformed=ezf(position,normal,w);}')};m.customProgramCacheKey=()=>'f1gol';return m};void F1GOL;

/* yazılar */
const yaziT=(ad,no)=>tex(cvs(1024,512,x=>{x.clearRect(0,0,1024,512);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='800 italic 210px "Barlow Condensed",sans-serif';x.save();x.translate(400,132);x.fillText(ad,0,0,760);x.restore();
  x.font='800 italic 250px "Barlow Condensed",sans-serif';x.lineWidth=14;x.strokeStyle='#14141a';x.strokeText(no,170,385);x.fillText(no,170,385);x.fillStyle='#0c0b10';x.beginPath();x.moveTo(400,292);x.lineTo(921,292);x.lineTo(949,476);x.lineTo(372,476);x.fill();x.fillStyle='#fff';x.font='800 172px "Barlow Condensed",sans-serif';x.fillText(ad,660,393,500);}));

/* teker: yüzü dokulu, hızda bulanıklaşır */
const tekT=(()=>{const f=b=>cvs(512,512,x=>{const k=256/.362;x.fillStyle='#0b0b0d';x.beginPath();x.arc(256,256,256,0,7);x.fill();x.save();x.translate(256,256);
   x.strokeStyle='#ffc21a';x.lineWidth=7;for(const [a,c] of[[-1.02,1.02],[PI-1.02,PI+1.02]]){x.beginPath();x.arc(0,0,.318*k,a,c);x.stroke()}
   const yz=(t,r,a0,s)=>{x.font='800 '+s+'px "Barlow Condensed",sans-serif';x.fillStyle='#ffc21a';x.textAlign='center';x.textBaseline='middle';const w=[...t].map(c=>x.measureText(c).width+2),W=w.reduce((a,b)=>a+b);let a=a0-W/2/r;[...t].forEach((c,i)=>{a+=w[i]/2/r;x.save();x.rotate(a);x.translate(0,-r);x.fillText(c,0,0);x.restore();a+=w[i]/2/r})};yz('ALBÜM GP',.297*k,0,38);yz('ALBÜM GP',.297*k,PI,38);
   x.fillStyle='#050506';x.beginPath();x.arc(0,0,.25*k,0,7);x.fill();const g=x.createRadialGradient(0,0,10,0,0,.24*k);g.addColorStop(0,'#3a3d46');g.addColorStop(.7,'#1a1b21');g.addColorStop(1,'#2c2e36');x.fillStyle=g;x.beginPath();x.arc(0,0,.238*k,0,7);x.fill();
   for(let i=0;i<10;i++){x.save();x.rotate(i*PI/5);x.fillStyle='#0a0a0d';x.beginPath();x.moveTo(-7,-.085*k);x.quadraticCurveTo(-34,-.17*k,-16,-.222*k);x.lineTo(20,-.222*k);x.quadraticCurveTo(12,-.15*k,9,-.085*k);x.fill();x.strokeStyle='#6a6f7c';x.lineWidth=1.5;x.stroke();x.restore()}
   x.strokeStyle='#d8142c';x.lineWidth=6;x.beginPath();x.arc(0,0,.231*k,0,7);x.stroke();x.fillStyle='#c9ccd4';x.beginPath();x.arc(0,0,.045*k,0,7);x.fill();x.fillStyle='#d8142c';for(let i=0;i<6;i++){x.save();x.rotate(i*PI/3);x.fillRect(-5,-.042*k,10,15);x.restore()}x.restore()});
  const a=f(0),b=cvs(512,512,x=>{for(let i=0;i<48;i++){x.save();x.globalAlpha=1/(i+1);x.translate(256,256);x.rotate(i*2*PI/48*7);x.drawImage(a,-256,-256);x.restore()}});return[tex(a),tex(b)]})();
const LAS={v:`varying vec3 vO;`};
const lasM=mal({vertexColors:true,roughness:.82},{vh:LAS.v,v:'vO=position;',fh:LAS.v,alb:'float asn=0.;{float a=atan(vO.y,vO.z),r=length(vO.yz);vec4 n=texture2D(uNz,vec2(vO.x*3.,a*.8)),g=texture2D(uNz,vec2(vO.x*1.1+.3,a*2.4));float d=smoothstep(.350,.359,r);asn=d*smoothstep(.40,.68,g.g+.25*abs(vO.x)/.2);diffuseColor.rgb*=.75+.45*n.r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.048,.045),asn*.7);diffuseColor.rgb*=1.-.35*d*smoothstep(.62,.8,texture2D(uNz,vec2(vO.x*7.,a*.11)).r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.095,.08),(1.-d)*.35*n.g);}',ro:'roughnessFactor=mix(mix(.62,.88,asn),.4,uWet);'});
const jantM=()=>mal({map:tekT[0],roughness:.5,metalness:.15},{u:{uB:{value:0},uG:{value:0},tb:{value:tekT[1]}},fh:PROB+'uniform float uB,uG;uniform sampler2D tb;',alb:'diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tb,vMapUv).rgb*vec3(.9),uB);{float r=length(vMapUv-.5);roughnessFactor0=r<.34?.32:.8;if(uG>.01){float k=smoothstep(.10,.125,r)*(smoothstep(.235,.15,r)+.10*smoothstep(.31,.28,r));float ko=1.-smoothstep(.02,.09,dot(texture2D(map,vMapUv).rgb,vec3(.5)));kor=vec3(1.,.16,.02)*k*mix(ko,.3,uB)*uG*uG*(1.1+2.1*uG);}}',em:'totalEmissiveRadiance+=kor;',ro:'roughnessFactor=roughnessFactor0;',f0:'float roughnessFactor0=.5;vec3 kor=vec3(0.);',map:'if(roughnessFactor0<.4)radiance=mix(radiance,prb(geometryViewDir,geometryNormal,.3),uProbeK);'});
function tekerGeo(w){const p=[],R=DN.r,h=w/2;for(const [r,x] of[[.2,-h+.03],[.235,-h+.012],[.27,-h-.004],[.31,-h-.004],[.338,-h+.012],[.353,-h+.035],[.36,-h+.075],[.3605,0],[.36,h-.075],[.353,h-.035],[.338,h-.012],[.31,h+.004],[.27,h+.004],[.235,h-.012],[.2,h-.03]])p.push(new T.Vector2(r,x));
  const a=new Yigin();a.geo(new T.LatheGeometry(p,44).rotateZ(-PI/2),[.022,.022,.024]);const y=[];for(const [r,x] of[[.352,h-.03],[.336,h-.004],[.31,h+.009],[.27,h+.009],[.245,h-.004],[.236,h-.014],[.2,h-.004],[.1,h+.012],[.045,h+.02],[.04,h+.034],[.001,h+.036]])y.push(new T.Vector2(r,x));const g=new T.LatheGeometry(y,44).rotateZ(-PI/2),q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,.5-q.getZ(i)/.724,.5+q.getY(i)/.724);const n=g.attributes.normal,fl=n.getX(20)<0;if(fl){const I=g.index;for(let i=0;i<I.count;i+=3){const t=I.getX(i);I.setX(i,I.getX(i+2));I.setX(i+2,t)}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}
  a.geo(cy(.19,.19,w*.8,18).rotateZ(PI/2),[.03,.03,.034]);return[duzelt(a.yapGeo()),g]}
/* torna yüzeyinin yönünü dışa çevir */
function duzelt(g){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i+=3){const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2),q=b.clone().sub(a).cross(c.clone().sub(a)),o=a.clone().add(b).add(c).divideScalar(3);const d=new T.Vector3(Math.abs(o.x)>.05?Math.sign(o.x)*.4:0,o.y,o.z);const nn=new T.Vector3().fromBufferAttribute(n,i);if(nn.dot(d)<0)for(let k=0;k<3;k++)n.setXYZ(i+k,-n.getX(i+k),-n.getY(i+k),-n.getZ(i+k));nn.fromBufferAttribute(n,i);if(q.dot(nn)<0){const t=[p.getX(i+1),p.getY(i+1),p.getZ(i+1)],m=[n.getX(i+1),n.getY(i+1),n.getZ(i+1)];p.setXYZ(i+1,p.getX(i+2),p.getY(i+2),p.getZ(i+2));n.setXYZ(i+1,n.getX(i+2),n.getY(i+2),n.getZ(i+2));p.setXYZ(i+2,...t);n.setXYZ(i+2,...m)}}return g}
const TG=[tekerGeo(.3),tekerGeo(.4)];
const F1=f1Geo(),F1G=F1.Y.yapGeo();F1.Y.bosalt();
const flG=(()=>{PN=2;const Y=new Yigin({aM:3,aP:1}),AF=[[0,0],[.06,.05],[.35,.05],[.7,.0],[1,.03],[1,.01],[.7,-.05],[.35,-.03],[.06,-.03]],G=[];for(let i=0;i<=10;i++)G.push(AF.map(([u,v])=>[lerp(-.525,.525,i/10),v*.2,-u*.2]));yuzeyX(Y,G,[2,2,2],P(BY),1);PN=0;return Y.yapGeo()})();
const yazG=(()=>{const Y=new Yigin(),A=[0,.5,.78,1],yt=(u0,v0,u1,v1)=>{const n=Y.u.length;return()=>{for(let i=n;i<Y.u.length;i+=2){Y.u[i]=lerp(u0,u1,Y.u[i]);Y.u[i+1]=lerp(v0,v1,Y.u[i+1])}}};void A;
  // yan gövde adı
  let f=yt(.02,.52,.76,.97);yama(Y,F1.yan[1],.1,.52,-.22,.62,16,6,.004);f();f=yt(.76,.52,.02,.97);yama(Y,F1.yan[0],.1,.52,PI+.22,PI-.62,16,6,.004);f();
  // motor kapağı numarası
  f=yt(.02,.02,.32,.48);yama(Y,F1.kap,.17,.36,.32,1.12,8,6,.004);f();f=yt(.32,.02,.02,.48);yama(Y,F1.kap,.17,.36,PI-.32,PI-1.12,8,6,.004);f();return Y.yapGeo()})();
const FLA=.76;/* kapalı arka flap açısı (rad) */
const flYaz=new T.PlaneGeometry(.64,.158).applyMatrix4(new T.Matrix4().set(-1,0,0,0, 0,0,-1,-.0135, 0,-1,0,-.105, 0,0,0,1));
let F1SON=null;const F1BIT={onkanat:1,arkakanat:2,aynaL:3,aynaR:4};
/* vites büyürken egzozdan çıkan kısa alev */
const alvG=(()=>{const Y=new Yigin();for(const [r,L,c] of[[.05,.42,[1,.32,.04]],[.034,.3,[1,.75,.3]],[.02,.18,[.5,.7,1]]])Y.geo(new T.ConeGeometry(r,L,10,1,true).translate(0,L/2,0).rotateX(-PI/2),c,0,.475,-2.44);return Y.yapGeo()})(),alvM=isik({k:3.2,gun:.8,tr:1,side:T.DoubleSide,vh:'varying float vz;',v:'vz=clamp((-position.z-2.44)/.42,0.,1.);p.xy=vec2(0.,.475)+(p.xy-vec2(0.,.475))*(1.+.25*sin(uT*190.+position.z*30.));',fh:'varying float vz;',f:'c*=(1.-vz)*(1.-vz)*1.4;'});
/* renk: [ana, vurgu, koyu] */
export function f1Yap(L=['#c70d22','#ffb30f','#121319'],ad='ŞİMŞEK',no='10',oyuncu=0){const g=new T.Group,b=new T.Group;g.add(b);const m=f1Mal(L),u=m.userData.u,gm=f1Gol(u),A=(q,mm,p=b,golge=1)=>{const o=new T.Mesh(q,mm);o.castShadow=!!golge;o.receiveShadow=true;if(mm===m)o.customDepthMaterial=gm;p.add(o);return o};if(oyuncu||!F1SON)F1SON=L;
  A(F1G,m);const fl=new T.Group;fl.position.set(0,.875,-2.47);fl.rotation.x=FLA;temasL.push(g);b.add(fl);A(flG,m,fl);const yt=yaziT(ad,no),ym=mal({map:yt,transparent:true,roughness:.35,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false},{u,vh:F1V,vn:F1VN,v:'transformed=eP;vM=aM;vO=position;vR0=vR1=vR2=vec3(0.);',fh:'varying float vW;uniform float uCz;uniform vec4 uYz;',alb:'if(vMapUv.y>.5)diffuseColor.rgb=mix(diffuseColor.rgb,uYz.rgb,uYz.a);diffuseColor.a*=1.-clamp(uCz*.5+vW*.4,0.,.8)*smoothstep(.45,.6,texture2D(uNz,vMapUv*vec2(3.,1.7)).g);'});ym.customProgramCacheKey=()=>'f1yazi';A(yazG,ym,b,0);
  const fy=flYaz.clone(),fu=fy.attributes.uv;for(let i=0;i<4;i++)fu.setXY(i,lerp(.36,.93,fu.getX(i)),lerp(.06,.44,fu.getY(i)));fy.setAttribute('aP',new T.BufferAttribute(new Float32Array([2,2,2,2]),1));A(fy,ym,fl,0);
  PN=0;const ig=new Yigin({aP:1});for(let i=0;i<5;i++)ig.kutu(0,.25+i*.034,-2.575,.07,.026,.02,'#ff1a26',0,{aP:[0]});for(const s of[-1,1])ig.kutu(s*.535,.775,-2.722,.02,.34,.012,'#ff1a26',0,{aP:[2]});const im=isik({k:3,gun:.8,u:{uKp:u.uKp,uHa:u.uHa},vh:'attribute float aP;uniform float uKp;uniform vec4 uHa;',v:'if(aP>1.5){p.y+=uHa.y*(p.x*.26-.09);p.z+=uHa.y*(.10+.10*p.x);if((int(uKp+.5)&4)==4)p.y=-60.;}'});A(ig.yapGeo(),im,b,0);
  const st=new T.Group;st.position.set(0,.735,.4);b.add(st);A(DIRG??=direksiyon(new Yigin({aM:3,aP:1})),m,st,0);let gos=null;if(oyuncu){gos=A(ISG??=isGeo(),isMal(),st,0);gos.receiveShadow=false}
  const jm=jantM();jm.customProgramCacheKey=()=>'f1jant';const tk=[];for(const [x,z,k] of[[-DN.xo,DN.on,0],[DN.xo,DN.on,0],[-DN.xa,DN.ar,1],[DN.xa,DN.ar,1]]){const d=new T.Group,s=new T.Group;d.position.set(x,DN.r,z);if(x<0)s.rotation.y=PI;d.add(s);const e=new T.Group;s.add(e);A(TG[k][0],lasM,e);A(TG[k][1],jm,e,0);g.add(d);tk.push({d,e,s:x<0?-1:1})}
  const alv=A(alvG,alvM,b,0);alv.visible=false;alv.receiveShadow=false;
  if(oyuncu)g.traverse(o=>o.layers.set(2));sc.add(g);let isi=0,vt=1,al=0;const H=u.uHa.value;
  g.b=b;g.tik=(dt,v,dir,fren,drs)=>{const av=Math.abs(v);tk.forEach((t,i)=>{t.e.rotation.x+=t.s*v*dt/DN.r;if(i<2)t.d.rotation.y=dir*.34});const ju=jm.userData.sh?.uniforms;if(ju){ju.uB.value=sst(9,22,av);isi=clamp(isi+dt*(fren&&av>6?.95:-.36),0,1);ju.uG.value=isi}
    fl.rotation.x+=((drs?-.02:FLA)-fl.rotation.x)*Math.min(1,dt*9);{const a=clamp(-dir*1.3,-1.15,1.15);st.rotation.z=a;u.uDi.value=a}im.uniforms.k.value=fren?9:drs?(Math.sin(performance.now()*.03)>0?8:1.5):2.2;
    // salıncaklar: gövde yatsa da teker ucu tekerde kalır
    const rx=b.rotation.x,rz=b.rotation.z,by=b.position.y,A4=(x,z)=>clamp(-(by+x*rz-z*rx),-.06,.06);u.uAs.value.set(A4(.65,1.75),A4(-.65,1.75),A4(.62,-1.85),A4(-.62,-1.85));
    const o=clamp(av/57,0,1)*8.15,nv=Math.min(8,Math.floor(o)+1);if(nv>vt&&av>5&&!fren)al=.13;vt=nv;if(gos)gos.material.uniforms.uG.value.set(av*6.5,v<-.5?0:nv,clamp((o-nv+1)*.62+.4,0,1));al-=dt;alv.visible=al>0};
  g.boya=m;g.hasar=(on=0,arka=0,sol=0,sag=0,cizik=0)=>{H.set(on,arka,sol,sag);u.uCz.value=cizik;fl.position.y=.875-arka*.09;fl.position.z=-2.47+arka*.1};
  g.parca=(ad2,v)=>{const k=1<<F1BIT[ad2];if(F1BIT[ad2])u.uKp.value=v?u.uKp.value&~k:u.uKp.value|k};return g}
/* oyuncunun boyaları (0 ilk boya; 1..4 kupa ödülü): [ana, vurgu, koyu], ad yazısının rengi. Desenler kap()'ın sonundaki ode() içinde */
export const BOYA=[{ad:'Kırmızı',L:['#c70d22','#ffb30f','#121319']},{ad:'Bronz',L:['#ad5622','#f7cf9c','#26120b']},{ad:'Gümüş',L:['#c4ccd6','#12b9e6','#141a2a'],yz:'#ffffff'},{ad:'Altın',L:['#f4a90a','#fff3cc','#15110a'],yz:'#15110a'},{ad:'Şampiyon',L:['#e9e6ee','#e8a817','#14121c'],yz:'#14121c'}];
let F1RENK=0;const boyaKoy=(u,n)=>{const b=BOYA[n]||BOYA[0];u.uL1.value.set(b.L[0]);u.uL2.value.set(b.L[1]);u.uL3.value.set(b.L[2]);u.uDs.value=n;u.uYz.value.set(1,1,1,0);if(b.yz){const c=new T.Color(b.yz);u.uYz.value.set(c.r,c.g,c.b,1)}};
/* oyuncunun arabasını boyar; kopan parçalar da aynı boyada olur */
export function f1Boya(g,n=0){F1RENK=n=BOYA[n]?n:0;F1SON=BOYA[n].L;boyaKoy(g.boya.userData.u,n);for(const k in F1P)boyaKoy(F1P[k].mat.userData.u,n)}
/* kopan F1 parçası: aynı boya, kendi ortasında */
const F1P={};export function f1Parca(ad){if(F1P[ad])return F1P[ad];const k=F1BIT[ad],C={},n0={};let N=0;const ek=(G,dx,dy,dz)=>{const P0=G.attributes.position,a=G.attributes.aP;for(let i=0;i<P0.count;i+=3)if(Math.floor(a.getX(i)+.005)===k)for(let q=0;q<3;q++){for(const t in G.attributes){const s=G.attributes[t],L=C[t]=C[t]||[];for(let c=0;c<s.itemSize;c++)L.push(t==='aP'?0:s.array[(i+q)*s.itemSize+c]+(t==='position'?[dx,dy,dz][c]:0));n0[t]=s.itemSize}N++}};ek(F1G,0,0,0);if(k===2)ek(flG.clone().rotateX(FLA),0,.875,-2.47);
  const g=new T.BufferGeometry;for(const t in C)g.setAttribute(t,new T.BufferAttribute(new Float32Array(C[t]),n0[t]));g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3),h=g.boundingBox.getSize(new T.Vector3).multiplyScalar(.5);g.translate(-c.x,-c.y,-c.z);const m=f1Mal(F1SON||['#c70d22','#ffb30f','#121319']);m.userData.u.uOf.value.copy(c);m.userData.u.uCz.value=.5;void N;
  boyaKoy(m.userData.u,F1RENK);return F1P[ad]={geo:g,mat:m,ofs:[c.x,c.y,c.z],hx:h.x,hy:h.y,hz:h.z,m:[0,11,9,.8,.8][k]}}

/* ---------- şehir arabaları: biçim arabageo.js, çizim arabasehir.js ---------- */
export {trafik,trafikKur,trafikCiz,ARAC,aracParca,aracBilgi,kalipBirak} from './arabasehir.js';
