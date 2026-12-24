/* Kayıp Albüm – Kayapa, Çamlık Bulvarı: gezinin ve yarışın başladığı gerçek cadde. Bina sırası, kat sayıları ve ön cepheler gerçeğinden; yanlar, arkalar, otlar tahmini
   cadde/veri.json: p,t,f (cephe dörtgenleri: cm, doku 1/16384, dükkân mı) · q,c (düz dörtgenler ve renkleri) · kutu [x,z,ux,uz,yarı boy,yarı en,üst] · on [x0,z0,x1,z1,y,doluluk] (dükkân önleri)
   cadde/cephe.webp: Panoramax (burakonder, 07.06.2026) fotoğraflarından düzeltilmiş cepheler, CC BY-SA 4.0. Buradaki bütün noktalar harita koordinatındadır, grup OX,OZ kadar kayık durur */
import {T,PI,clamp,lerp,mal,cvs,ren} from './cekirdek.js';
import {Yigin,duzM,dk,ORTA} from './sehir.js';
import {bitkiAl} from './esya.js';
import {serp} from './arazi.js';
import {OX,OZ} from './bursa-veri.js';
import {CADDE,HAM} from './pist-cadde.js';
import {pistYap} from './pist.js';
const LIM=54;/* yarışta yoldan en çok bu kadar uzaklaşılır; orada şantiye çiti durur */
let veri=null,resim=null;
const yukle=async()=>{const [v,r]=await Promise.all([veri??fetch('cadde/veri.json').then(r=>r.json()),resim??new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='cadde/cephe.webp'})]);veri=v;resim=r};
const yukari=(p,ix)=>{for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;if((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])<0){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}}return ix};
/* küçük ekranda (telefon) yarı boy doku yeter */
const cepheT=()=>{const k=Math.min(screen.width,screen.height)<600?.5:1;let g=resim;if(k<1||Math.max(resim.width,resim.height)>ren.capabilities.maxTextureSize){g=cvs(resim.width*k,resim.height*k,x=>x.drawImage(resim,0,0,resim.width*k,resim.height*k))}const t=new T.Texture(g);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
const cepheM=map=>mal({map,roughness:.86},{vh:'attribute float aS;varying float vS;',v:'vS=aS;',fh:'varying float vS;float cC=0.;',
  alb:'{vec3 r=diffuseColor.rgb;float l=dot(r,vec3(.3,.55,.15));cC=1.-smoothstep(.035,.11,l);diffuseColor.rgb=mix(vec3(l),r,1.12)*1.08;}',
  ro:'roughnessFactor=mix(.86,.3,cC);',li:'reflectedLight.indirectDiffuse+=vec3(1.,.74,.45)*uNight*.13*material.diffuseColor;',
  em:'{float yn=dot(wP.xz,vec2(nW.z,-nW.x));vec2 h=vec2(floor(yn/2.3),floor(wP.y/3.));float y=h21(h),a=vS>.5?.85:step(.6,y)*(.45+.55*fract(y*17.3));vec3 c=mix(vec3(1.,.66,.32),vec3(.95,.9,.8),step(.75,fract(y*7.1)));totalEmissiveRadiance+=(c*cC*(vS>.5?.07:.2)+diffuseColor.rgb*(vS>.5?.42:.0))*a*smoothstep(.35,.9,uNight);}'});
const parca=p=>{/* dörtgenler 110 metrelik parçalara ayrılır: görünmeyen çizilmez */const H={},n=p.length/12;for(let i=0;i<n;i++){const z=(p[i*12+2]+p[i*12+8])/200;(H[Math.floor(z/110)]=H[Math.floor(z/110)]||[]).push(i)}return Object.values(H)};
const orgu=(L,p,ek)=>{const P=[],N=[],I=[],E={};for(const k in ek)E[k]=[];L.forEach((q,m)=>{const a=j=>[p[q*12+j*3]/100,p[q*12+j*3+1]/100,p[q*12+j*3+2]/100],A=a(0),B=a(1),C=a(2),D=a(3);let u=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],v=[D[0]-B[0],D[1]-B[1],D[2]-B[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const w of[A,B,C,D]){P.push(...w);N.push(n[0]/l,n[1]/l,n[2]/l)}I.push(m*4,m*4+1,m*4+2,m*4,m*4+2,m*4+3);for(const k in ek)ek[k](q,E[k])});
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));for(const k in ek)g.setAttribute(k,new T.Float32BufferAttribute(E[k],E[k].length/(P.length/3)));g.setIndex(I);return g};

export async function caddeKur(V,ara){await yukle();await ara();
  const W0=veri,G=new T.Group,cit=new T.Group,P=pistYap({...CADDE.cadde,id:'kayapa',N:HAM}),{PX,PZ,PH,N,W,D}=P,sag=(i,o)=>[PX[i]-Math.cos(PH[i])*o,PZ[i]+Math.sin(PH[i])*o];/* o>0: gidiş yönünün sağı (batı) */
  G.position.set(OX,0,OZ);G.add(cit);cit.visible=false;let s=5077;const r=()=>(s=(s*16807)%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a),q0={},q2={};
  const fot=k=>clamp(Math.round((90+k*11.62)/P.adim),0,N-1),yp=(x,z)=>V.H(x,z)-.06;
  let cadI=-1;for(let i=0;i<V.F.length;i++)if(V.F[i]&16)cadI=i;
  const yakindaMi=(x,z)=>x>-470&&x<250&&z>-850&&z<660;V.yasak=(x,z)=>{if(!yakindaMi(x,z))return false;P.yakin(x,z,q2);return q2.u<58};
  const yanda=(x,z,r=5)=>{const o=V.yakin(x,z,q2,i=>i!==cadI&&V.S[i]<7);return o.u<r},K=W0.kutu,ic=(x,z,p=0)=>K.some(k=>{const a=x-k[0],b=z-k[1];return Math.abs(a*k[2]+b*k[3])<k[4]+p&&Math.abs(a*k[3]-b*k[2])<k[5]+p});
  /* ---- binalar ---- */
  const cT=cepheT(),cM=cepheM(cT),dM=duzM({side:T.DoubleSide}),ekle=(g,m,golge)=>{const e=new T.Mesh(g,m);e.castShadow=golge;e.receiveShadow=true;e.matrixAutoUpdate=false;G.add(e);return e};
  for(const L of parca(W0.p))ekle(orgu(L,W0.p,{uv:(q,E)=>{for(let j=0;j<8;j++)E.push(W0.t[q*8+j]/16384)},aS:(q,E)=>{for(let j=0;j<4;j++)E.push(W0.f[q])}}),cM,true);
  for(const L of parca(W0.q))ekle(orgu(L,W0.q,{color:(q,E)=>{for(let j=0;j<12;j++)E.push(W0.c[q*12+j]/1000)}}),dM,true);
  await ara();
  /* ---- dükkân önleri: parke taşı ---- */
  const kD=dk('kaldirim'),pM=mal({roughness:.9,color:'#fff'},{u:kD.u,fh:kD.h,alb:`{vec3 a=texture2D(tKaldirim,wP.xz*.42).rgb/${ORTA.kaldirim};diffuseColor.rgb=vec3(.29,.275,.25)*mix(vec3(1.),a,.8)*(.85+.3*texture2D(uNz,wP.xz*.05).g)*(1.-.3*uWet);}`,li:'reflectedLight.indirectDiffuse+=vec3(1.,.86,.66)*uNight*.3*material.diffuseColor;'});
  const ON=W0.on.map(o=>{const a=[o[0],o[1]],b=[o[2],o[3]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];P.yakin((a[0]+b[0])/2,(a[1]+b[1])/2,q0);let n=[u[1],-u[0]];const m=[PX[q0.i]-(a[0]+b[0])/2,PZ[q0.i]-(a[1]+b[1])/2];if(n[0]*m[0]+n[1]*m[1]<0)n=[-n[0],-n[1]];return{a,u,n,L,y:o[4],d:o[5],uz:q0.u}});
  {const p=[],ix=[];for(const o of ON){const der=Math.min(9.5,o.uz-D+1);if(der<2)continue;const nx=Math.ceil(o.L/3),nz=Math.ceil(der/2.4),b=p.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const f=i/nx*o.L,g=-.3+j/nz*(der+.3),x=o.a[0]+o.u[0]*f+o.n[0]*g,z=o.a[1]+o.u[1]*f+o.n[1]*g;p.push(x,V.H(x,z)-.005,z)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i,c=a+nx+1;ix.push(a,a+1,c,a+1,c+1,c)}}
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(yukari(p,ix));g.computeVertexNormals();pM.polygonOffset=true;pM.polygonOffsetFactor=-1;pM.polygonOffsetUnits=-3;ekle(g,pM,false).layers.set(1)}
  const onde=(x,z)=>ON.some(o=>{const a=x-o.a[0],b=z-o.a[1],g=a*o.n[0]+b*o.n[1],f=a*o.u[0]+b*o.u[1];return g>-1&&g<10.5&&f>-1&&f<o.L+1});
  await ara();
  /* ---- ağaç, çalı ---- */
  const B=bitkiAl(),AG=[],CL=[],CT=[],engel=[];
  const agacK=(x,z,b,renk)=>{if(ic(x,z,2)||yanda(x,z,5.5))return;AG.push([x,yp(x,z),z,r()*6.28,b,renk]);engel.push([x,z,.22*b])};
  const YS=['#ffffff','#e9f2d0','#dcebd2','#cfdcae'],CM=['#7f9a78','#8aa384','#73906f'];
  for(let k=1.5;k<23;k+=1.05)for(const e of[-1,1]){const i=fot(k+r()*.5);if(r()<.3)continue;agacK(...sag(i,e*rr(15.5,21)),rr(1,1.75),YS[r()*4|0])}
  for(let k=100;k<108;k+=.62)agacK(...sag(fot(k),rr(16,30)),rr(1.5,2.1),CM[r()*3|0]);
  for(const [k,o,b] of[[107,-16,2.2],[106.3,-24,1.7],[111,-15,1.1],[112.5,-17,1.3],[114,-16,1.2],[120,-15,1.3],[121,-18,1.5],[43,-22,1.2],[46,-26,1.4],[49,-24,1.1],[60.5,16,.8],[66.5,14.5,.8],[68.6,15,.9],[79,20,1.1],[83,24,1.3],[88,30,1.4],[94,26,1.2]])agacK(...sag(fot(k),o),b,YS[r()*4|0]);
  const cali=(k0,k1,o,ad,b)=>{const i0=fot(k0),i1=fot(k1);for(let i=i0;i<i1;i+=ad){const [x,z]=sag(Math.round(i),o+rr(-.25,.25));if(ic(x,z,.6)||yanda(x,z,5.5))continue;CL.push([x,yp(x,z),z,r()*6.28,[b*rr(.9,1.2),b*rr(.85,1.15),b*rr(.9,1.2)],YS[r()*4|0]]);if(i%2<1)engel.push([x,z,.5*b])}};
  cali(0,23,-14.6,2.6,.62);cali(0,22,14.6,2.4,.6);cali(64.2,66.9,-20,.42,1.9);cali(67.5,72.2,-20.5,.42,1.9);cali(75.8,77,-20,.5,1.5);cali(111,115.6,-14,.5,1.7);
  for(let i=0;i<420;i++){const k=rr(24,121),e=r()<.5?-1:1,[x,z]=sag(fot(k),e*(14+37*Math.pow(r(),.7)));if(ic(x,z,1.5)||yanda(x,z)||onde(x,z))continue;CL.push([x,yp(x,z),z,r()*6.28,rr(.5,1.1),r()<.5?'#e6dca0':'#d3d8a0'])}
  serp(G,B.agacG,B.kabukM,AG.map(a=>a.slice(0,5)));serp(G,B.agacY,B.agacM,AG);serp(G,B.cali,B.caliM,CL,{kat:3});await ara();
  /* başak tarlası: üç yapraklı demetler */
  {const y=new Yigin();for(let i=0;i<7;i++){const a=i*2.4,q=.05+.05*(i%3),X=Math.cos(a)*q*3,Q=Math.sin(a)*q*3,h=.62+.1*(i%3),dx=Math.cos(a+1)*.05,dz=Math.sin(a+1)*.05,ex=Math.cos(a)*.13,ez=Math.sin(a)*.13,n=[ex,.9,ez],c0=[.3,.23,.09],c1=[.82,.64,.3];for(const [v,c] of[[[X-dx,0,Q-dz],c0],[[X+dx,0,Q+dz],c0],[[X+ex,h,Q+ez],c1]])y.uc(...v,n,0,0,c)}
   const M=mal({vertexColors:true,roughness:.9,side:T.DoubleSide},{v:'{vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(uT*1.6+ip.x*.2+ip.z*.17)*.07*position.y;}',no:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'}),L=[];for(let k=0;k<7000;k++){const i=fot(rr(-6,22.4)),e=r()<.5?-1:1,[x,z]=sag(i,e*(16.2+Math.pow(r(),1.5)*37));if(yanda(x,z,5))continue;L.push([x,yp(x,z),z,r()*6.28,rr(1.1,1.7),r()<.3?'#e8e0b0':'#ffffff'])}serp(G,y.yapGeo(),M,L,{kat:3,golge:0,par:90})}
  await ara();
  /* ---- şantiye çiti: yalnız yarışta, yan sokaklar kapanır ---- */
  {const y=new Yigin(),yesil='#3f5f4d',boru='#8d9297';for(const x of[-1.72,1.72])y.kutu(x,1,0,.06,2.1,.06,boru);y.kutu(0,1.98,0,3.44,.05,.05,boru);y.kutu(0,.25,0,3.44,.05,.05,boru);y.kutu(0,1.1,0,3.4,1.65,.02,yesil);for(const x of[-1.72,1.72])y.kutu(x,.08,0,.3,.16,.7,'#b9b6ad');
   for(const e of[-1,1]){let sx=1e9,sz=0;for(let i=0;i<N;i++){const [x,z]=sag(i,e*(LIM+.6));if(Math.hypot(x-sx,z-sz)<3.42)continue;sx=x;sz=z;if(ic(x,z,.8))continue;CT.push([x,yp(x,z),z,PH[i]+PI/2,1])}}
   for(const i of[4,N-5])for(let o=-LIM;o<=LIM;o+=3.45){const [x,z]=sag(i,o);CT.push([x,yp(x,z)+(Math.abs(o)<D?.05:0),z,PH[i],1])}
   serp(cit,y.yapGeo(),mal({vertexColors:true,roughness:.8}),CT)}
  /* ---- elektrik direkleri ---- */
  {const d=new Yigin();d.geo(new T.CylinderGeometry(.1,.17,9.6,7),'#a7a39a',0,4.8,0);d.kutu(0,9.1,0,2.1,.12,.12,'#6f6a62');for(const x of[-.9,0,.9])d.geo(new T.CylinderGeometry(.05,.07,.2,6),'#d8d2c4',x,9.26,0);const DR=[];for(let k=75.5;k<112;k+=4.1){const i=fot(k),[x,z]=sag(i,D+2.2);if(yanda(x,z,4))continue;DR.push([x,yp(x,z),z,PH[i],1]);engel.push([x,z,.2])}serp(G,d.yapGeo(),mal({vertexColors:true,roughness:.85}),DR);
   const tel=new Yigin();for(let j=1;j<DR.length;j++){const a=DR[j-1],b=DR[j];for(const x of[-.9,0,.9])for(let k=0;k<6;k++){const q=t=>{const e=4*t*(1-t)*.7,h=a[3];return[lerp(a[0],b[0],t)+Math.cos(h)*x,lerp(a[1],b[1],t)+9.35-e,lerp(a[2],b[2],t)-Math.sin(h)*x]};tel.cizgi(q(k/6),q((k+1)/6),.025,.025,[.03,.03,.03])}}const m2=new T.Mesh(tel.yapGeo(),mal({vertexColors:true}));m2.layers.set(3);G.add(m2)}
  /* yol kenarındaki siyah saç perde */
  {const y=new Yigin();y.kutu(0,1.25,0,4.5,2.5,.05,'#1d2023');for(let x=-2;x<=2;x+=.4)y.kutu(x,1.25,0,.09,2.5,.11,'#2a2e32');const L=[];for(let k=97.6;k<106.6;k+=.3){const i=fot(k),[x,z]=sag(i,-16);if(yanda(x,z,4.5)||ic(x,z,1))continue;L.push([x,yp(x,z),z,PH[i]+PI/2,1]);for(const o of[-.9,.9])engel.push([x+Math.sin(PH[i])*o,z+Math.cos(PH[i])*o,.7])}serp(G,y.yapGeo(),mal({vertexColors:true,roughness:.6,metalness:.2}),L)}
  /* moloz ve kum yığınları (inşaatların önü) */
  {const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.2*Math.sin(x*7+z*5)*Math.cos(z*6-y*3);p.setXYZ(i,x*k,Math.max(-.2,y)*k*.62,z*k)}g.computeVertexNormals();const L=[];for(const [k,o,b] of[[33.2,-17,2.6],[34.2,-19,1.7],[36.3,-20,1.2],[88.6,-21,1.3],[92,-22,1.5],[113,18,2],[114.2,19,1.4],[55.5,17,2.2],[57.6,20,1.5],[46.7,19,1.6]]){const [x,z]=sag(fot(k),o);if(ic(x,z,b)||yanda(x,z,b+4))continue;L.push([x,yp(x,z)-.05,z,r()*6,b,r()<.5?'#a89a82':'#8f887c']);engel.push([x,z,b*.8])}serp(G,g,mal({roughness:1},{alb:'diffuseColor.rgb*=.45+1.1*texture2D(uNz,wP.xz*.7+wP.y*.5).g;'}),L)}
  await ara();
  /* park yerleri: cepheye dik, 2,9 m arayla */
  const park=[];for(const o of ON){if(!o.d)continue;const der=Math.min(6.6,o.uz-D-3.5);if(der<3.4)continue;for(let f=2.2;f<o.L-1.5;f+=2.95){if(r()>o.d)continue;const x=o.a[0]+o.u[0]*f+o.n[0]*der,z=o.a[1]+o.u[1]*f+o.n[1]*der;if(yanda(x,z,6)||ic(x,z,2.4))continue;park.push([x+OX,z+OZ,Math.atan2(-o.n[0],-o.n[1])+(r()<.22?PI:0)+(r()-.5)*.09])}}
  /* yarış koridoru: yolun iki ucu ve LIM uzaklığı kapalı (oyun koordinatı) */
  const R0={nx:0,nz:0,d:0},q={},UC=6,sinir=(x,z,rr0)=>{x-=OX;z-=OZ;P.yakin(x,z,q);if(q.i<UC+3||q.i>N-4-UC){const e=q.i<UC+3?UC:N-1-UC,s=e>UC?1:-1,il=((x-PX[e])*Math.sin(PH[e])+(z-PZ[e])*Math.cos(PH[e]))*s+rr0;if(il>0){R0.nx=-Math.sin(PH[e])*s;R0.nz=-Math.cos(PH[e])*s;R0.d=Math.min(1.5,il);return R0}}
    const a=Math.abs(q.yan)-(LIM-rr0);if(a>0){const s=q.yan>0?1:-1;R0.nx=Math.cos(q.h)*s;R0.nz=-Math.sin(q.h)*s;R0.d=Math.min(1.5,a);return R0}return 0};
  G.updateMatrixWorld(true);
  return{g:G,cit,kutu:K.map(k=>[...k]),daire:engel,fot,park,sinir,sert:(x,z)=>yakindaMi(x,z)&&onde(x,z),birak(){cT.dispose()}}}
