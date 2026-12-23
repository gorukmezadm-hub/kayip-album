/* Kayıp Albüm – pist: yarış çizgisinin hesabı (ekran ve three.js gerektirmez, düz sayılarla çalışır)
   pistYap(t) → P;  t (pistler.js):
     KO:[[x,z],..]  köşeleri R yarıçapla yuvarlanan düz caddeler   ya da   N:[[x,z,y],..]  içinden kıvrılarak geçilen noktalar
     kapali:0 ise baştan sona tek geçilen yol; bas: kapalı pistte başlangıç çizgisine en yakın [x,z], açık yolda baştan kaç metre sonra başlandığı; son: açık yolda bitişten sonra kalan metre
     W: yolun yarı eni, D: ortadan duvara uzaklık (dünyalarda), ters:1 aynı yolu ters yönde koşar
   P: {id,kap,N,adim,UZ (tur boyu ya da baş-son arası),s0,PX,PZ,PY,PH,PS,PV,W,D,T0 (ideal tur süresi)}
     cizgi(s) → {x,z,y,h,v}   s: başlangıç çizgisinden metre
     yakin(x,z,o) → {i,s,yan,y,h,u}   en yakın yol noktası; yan: + sağ taraf (−cos h, sin h), u: yola uzaklık
     hizKur(tut,vm)  yer tutuşuna göre virajların en yüksek hızlarını yeniden hesaplar
     ideal(tut,vm,pay)  yarış çizgisi (dıştan gir, içe değ, dışa aç) ve o çizgideki hız: IO yan kayma, IV hız, IQ yolun kıvrımı, IE eğim, IT baştan geçen süre, TT tur süresi; pay yol kenarına bırakılan metre
     al(dizi,s)  dizinin s noktasındaki değeri;  sureS(s)  s'ye kadar ideal sürüşle geçen süre (tur sayılır) */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,aci=a=>Math.atan2(Math.sin(a),Math.cos(a));
const yuvarla=(K,R,kap)=>{const H=[],n=K.length;K.forEach((p,i)=>{if(!kap&&(!i||i===n-1)){H.push([p[0],p[1],p[2]||0]);return}const a=K[(i+n-1)%n],b=K[(i+1)%n],u=(q,r)=>{const L=Math.hypot(r[0]-q[0],r[1]-q[1]);return[(r[0]-q[0])/L,(r[1]-q[1])/L]},g=u(a,p),c=u(p,b),r=p[3]||R,s=[p[0]-g[0]*r,p[1]-g[1]*r],e=[p[0]+c[0]*r,p[1]+c[1]*r];for(let k=0;k<=12;k++){const t=k/12,v=1-t;H.push([v*v*s[0]+2*v*t*p[0]+t*t*e[0],v*v*s[1]+2*v*t*p[1]+t*t*e[1],p[2]||0])}});return H};
/* merkezcil Catmull-Rom: keskin noktalarda bile kendi üstüne kıvrılmaz */
const egri=(K,kap)=>{const H=[],n=K.length,al=i=>kap?K[(i+n)%n]:i<0?K[0].map((v,k)=>2*v-(K[1][k]||0)):i>=n?K[n-1].map((v,k)=>2*v-(K[n-2][k]||0)):K[i];
  for(let i=0;i<(kap?n:n-1);i++){const p=[al(i-1),al(i),al(i+1),al(i+2)].map(q=>[q[0],q[1],q[2]||0]),d=(a,b)=>Math.max(.001,Math.pow(Math.hypot(a[0]-b[0],a[1]-b[1]),.5)),t0=0,t1=d(p[0],p[1]),t2=t1+d(p[1],p[2]),t3=t2+d(p[2],p[3]),L=Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1]),m=Math.max(8,Math.ceil(L/1.5));
    for(let k=0;k<m;k++){const t=lerp(t1,t2,k/m),q=(a,b,ta,tb)=>a.map((v,c)=>v*(tb-t)/(tb-ta)+b[c]*(t-ta)/(tb-ta)),a1=q(p[0],p[1],t0,t1),a2=q(p[1],p[2],t1,t2),a3=q(p[2],p[3],t2,t3),b1=q(a1,a2,t0,t2),b2=q(a2,a3,t1,t3);H.push(q(b1,b2,t1,t2))}}
  if(!kap)H.push([...K[n-1].slice(0,2),K[n-1][2]||0]);return H};
export function pistYap(t){const kap=t.kapali!==0;let K=t.KO||t.N;if(t.ters)K=[...K].reverse();const ham=t.KO?yuvarla(K,t.R||17,kap):egri(K,kap),n=ham.length,L=[0],M=kap?n:n-1;for(let i=0;i<M;i++){const a=ham[i],b=ham[(i+1)%n];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const TB=L[M],N=Math.round(TB/2),adim=TB/N,S=kap?N:N+1,mod=s=>kap?((s%TB)+TB)%TB:clamp(s,0,TB);let ip=0;const at=s=>{s=mod(s);if(L[ip]>s)ip=0;while(ip<M-1&&L[ip+1]<=s)ip++;const f=(s-L[ip])/(L[ip+1]-L[ip]||1),a=ham[ip],b=ham[(ip+1)%n];return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)]};
  let s0=kap?0:t.bas??44;if(kap&&t.bas){let en=1e9;for(let s=0;s<TB;s+=.5){const p=at(s),d=Math.hypot(p[0]-t.bas[0],p[1]-t.bas[1]);if(d<en){en=d;s0=s}}}
  const PX=[],PZ=[],PY=[],PH=[],PS=[],PV=[],o0=kap?s0:0,UZ=kap?TB:TB-s0-(t.son??70);for(let i=0;i<S;i++){const s=o0+i*adim,p=at(s),q=at(kap||i<S-1?s+1:s),r=kap||i<S-1?p:at(s-1);PX.push(p[0]);PZ.push(p[1]);PY.push(p[2]);PS.push(i*adim-(kap?0:s0));PH.push(Math.atan2(q[0]-r[0],q[1]-r[1]))}
  const J=i=>kap?((i%S)+S)%S:clamp(i,0,S-1);
  // yükseklik yumuşatılır: araba tümseklerde havalanmasın
  for(let k=0;k<(t.yum??14);k++){const y=PY.slice();for(let i=0;i<S;i++)PY[i]=(y[J(i-1)]+y[i]*2+y[J(i+1)])/4}
  const P={id:t.id,t,kap,N:S,adim,UZ,TB,s0:kap?0:s0,PX,PZ,PY,PH,PS,PV,W:t.W||6.2,D:t.D||t.W+2.2||8.4,T0:0};
  P.hizKur=(tut=1,vm=43)=>{const T=typeof tut==='function'?tut:()=>tut,V=typeof vm==='function'?vm:()=>vm;for(let i=0;i<S;i++){const k=Math.abs(aci(PH[J(i+3)]-PH[J(i-3)]))/(6*adim);PV[i]=Math.min(V(i),Math.sqrt(27*T(i)/Math.max(k,.004)))}for(let q=0;q<2;q++)for(let i=S-(kap?1:2);i>=0;i--)PV[i]=Math.min(PV[i],Math.sqrt(PV[J(i+1)]**2+2*24*T(i)*adim));P.T0=0;for(let i=0;i<S;i++)if(PS[i]>=0&&PS[i]<UZ)P.T0+=adim/PV[i];return P};P.hizKur(t.tut,t.vm);
  P.cizgi=s=>{s=kap?((s%TB)+TB)%TB:clamp(s+s0,0,TB);const f=s/adim,i=Math.min(Math.floor(f),S-1),j=J(i+1),u=f-Math.floor(f);return{x:lerp(PX[i],PX[j],u),z:lerp(PZ[i],PZ[j],u),y:lerp(PY[i],PY[j],u),h:PH[i]+aci(PH[j]-PH[i])*u,v:PV[i]}};
  /* yarış çizgisi: kıvrımı en küçük yapan yol (kaba adımdan inceye gevşetme), sonra önden frene, çıkışta gaza göre hız */
  P.al=(D,s)=>{s=kap?((s%TB)+TB)%TB:clamp(s+s0,0,TB);const f=s/adim,i=Math.min(Math.floor(f),S-1);return lerp(D[i],D[J(i+1)],f-Math.floor(f))};
  P.ideal=(tut=1,vm=43,pay=1.7)=>{const T=typeof tut==='function'?tut:()=>tut,V=typeof vm==='function'?vm:()=>vm,G=Math.max(.5,P.W-pay);
    if(P.IG!==G){P.IG=G;const O=new Float32Array(S),RX=PH.map(h=>-Math.cos(h)),RZ=PH.map(h=>Math.sin(h)),X=PX.slice(),Z=PZ.slice();
      // her noktanın kıvrımı komşularının ortalamasına çekilir: önce seyrek noktalarla, sonra araları doldurularak
      const kv=(a,x,z,b)=>{const p=X[b]-x,q=Z[b]-z,r=X[a]-x,t=Z[a]-z,u=X[b]-X[a],w=Z[b]-Z[a],n=Math.sqrt((p*p+q*q)*(r*r+t*t)*(u*u+w*w));return n<1e-9?0:2*(p*t-r*q)/n},kon=(i,o)=>{O[i]=o;X[i]=PX[i]+RX[i]*o;Z[i]=PZ[i]+RZ[i]*o};
      for(let a=32;a;a>>=1){const n=kap?Math.floor(S/a):Math.floor((S-1)/a)+1,Q=k=>kap?((k%n+n)%n)*a:clamp(k,0,n-1)*a;if(n<5)continue;
        for(let q=Math.round(40*Math.sqrt(a));q>0;q--)for(let k=kap?0:1;k<(kap?n:n-1);k++){const i=Q(k),b=Q(k-1),c=Q(k+1),d=Q(k-2),e=Q(k+2),k1=d===b?0:kv(d,X[b],Z[b],i),k2=e===c?0:kv(i,X[c],Z[c],e),l1=Math.hypot(X[i]-X[b],Z[i]-Z[b]),l2=Math.hypot(X[i]-X[c],Z[i]-Z[c]),hd=(l2*k1+l1*k2)/(l1+l2||1);
          // iki komşunun doğrusu üstündeki yer (kıvrım 0), oradan istenen kıvrıma kadar yana
          const ux=X[c]-X[b],uz=Z[c]-Z[b],m=ux*RZ[i]-uz*RX[i];if(Math.abs(m)<1e-6)continue;let o=clamp((uz*(PX[i]-X[b])-ux*(PZ[i]-Z[b]))/m,-G*1.2,G*1.2);const t=kv(b,PX[i]+RX[i]*(o+.01),PZ[i]+RZ[i]*(o+.01),c)-kv(b,PX[i]+RX[i]*o,PZ[i]+RZ[i]*o,c);if(Math.abs(t)>1e-9)o+=.01/t*hd;kon(i,clamp(o,-G,G))}
        for(let k=0;k<(kap?n:n-1);k++){const i=Q(k),j=Q(k+1),L=(j>i?j:S)-i;for(let u=1;u<L;u++)kon(i+u,lerp(O[i],O[j],u/L))}if(!kap)for(let i=Q(n-1)+1;i<S;i++)kon(i,O[Q(n-1)])}
      const K=new Float32Array(S);for(let i=0;i<S;i++){const a=J(i-3),b=J(i+3),u=X[i]-X[a],w=Z[i]-Z[a],p=X[b]-X[i],r=Z[b]-Z[i],l=(Math.hypot(u,w)+Math.hypot(p,r))/2||1;K[i]=Math.abs(aci(Math.atan2(p,r)-Math.atan2(u,w)))/l}if(!kap)for(let i=0;i<3;i++){K[i]=K[3];K[S-1-i]=K[S-4]}
      P.IO=O;P.IK=K;P.IQ=PH.map((h,i)=>aci(PH[J(i+2)]-PH[J(i-2)])/(4*adim));P.IE=PY.map((y,i)=>(PY[J(i+2)]-PY[J(i-2)])/(4*adim))}
    const I=new Float32Array(S),U=new Float32Array(S+1),K=P.IK;for(let i=0;i<S;i++)I[i]=Math.min(V(i),Math.sqrt(27*T(i)/Math.max(K[i],.004)));
    for(let q=0;q<2;q++){for(let k=S-(kap?1:2);k>=0;k--)I[k]=Math.min(I[k],Math.sqrt(I[J(k+1)]**2+2*21*T(k)*adim));for(let i=kap?0:1;i<S;i++){const v=I[J(i-1)],m=V(i);I[i]=Math.min(I[i],Math.sqrt(v*v+2*adim*Math.max(.4,19*Math.pow(Math.max(0,1-Math.pow(v/(m*1.04),2.2)),.8))))}}
    for(let i=0;i<S;i++)U[i+1]=U[i]+adim/Math.max(4,I[i]);P.IV=I;P.IT=U;P.TT=kap?U[S]:P.al(U,UZ)-P.al(U,0);return P};
  P.sureS=s=>kap?Math.floor(s/TB)*P.TT+P.al(P.IT,s):P.al(P.IT,s)-P.al(P.IT,0);
  const X=[1e9,1e9,-1e9,-1e9];for(let i=0;i<S;i++){X[0]=Math.min(X[0],PX[i]);X[1]=Math.min(X[1],PZ[i]);X[2]=Math.max(X[2],PX[i]);X[3]=Math.max(X[3],PZ[i])}P.sinir=X;
  /* en yakın noktanın ızgarası: 6 m'lik hücreler, ilk soruda hesaplanır */
  let I=null,gx=0,gz=0,gw=0,gh=0;const HC=6,PAY=60,kur=()=>{gx=X[0]-PAY;gz=X[1]-PAY;gw=Math.ceil((X[2]-X[0]+2*PAY)/HC);gh=Math.ceil((X[3]-X[1]+2*PAY)/HC);I=new Int16Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=gx+(i+.5)*HC,z=gz+(j+.5)*HC;let en=1e12,b=0;for(let k=0;k<S;k+=2){const d=(PX[k]-x)**2+(PZ[k]-z)**2;if(d<en){en=d;b=k}}I[j*gw+i]=b}};
  const say={i:0,s:0,yan:0,y:0,h:0,u:0};
  P.yakin=(x,z,o=say)=>{if(!I)kur();const a=clamp(Math.floor((x-gx)/HC),0,gw-1),b=clamp(Math.floor((z-gz)/HC),0,gh-1),c=I[b*gw+a];let en=1e12,i=c;for(let k=-5;k<=5;k++){const j=J(c+k),d=(PX[j]-x)**2+(PZ[j]-z)**2;if(d<en){en=d;i=j}}
    const h=PH[i],s=Math.sin(h),k=Math.cos(h),dx=x-PX[i],dz=z-PZ[i],il=dx*s+dz*k,j=il>=0?J(i+1):J(i-1),u=clamp(Math.abs(il)/adim,0,1),h2=h+aci(PH[j]-h)*u;o.i=i;o.s=PS[i]+clamp(il,-adim,adim);o.h=h2;o.y=lerp(PY[i],PY[j],u);const qx=lerp(PX[i],PX[j],u),qz=lerp(PZ[i],PZ[j],u);o.yan=-(x-qx)*Math.cos(h2)+(z-qz)*Math.sin(h2);o.u=Math.hypot(x-qx,z-qz);return o};
  return P}
