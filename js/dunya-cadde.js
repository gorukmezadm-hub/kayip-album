/* Kayıp Albüm – mahalle: gerçek bir cadde. Yol, bina sırası, kat sayıları ve ön cepheler gerçeğinden; yanlar, arkalar, ağaçlar ve otlar tahmini
   cadde/veri.json: p,t,f (cephe dörtgenleri: cm, doku 1/16384, dükkân mı) · q,c (düz dörtgenler ve renkleri) · kutu [x,z,ux,uz,yarı boy,yarı en,üst] · temel [x,z,y] · yan (yan yollar) · on [x0,z0,x1,z1,y,doluluk] (dükkân önleri)
   cadde/cephe.webp: Panoramax (burakonder, 07.06.2026) fotoğraflarından düzeltilmiş cepheler, CC BY-SA 4.0 */
import {T,PI,U,clamp,lerp,sst,mal,isik,cvs,tex,ren} from './cekirdek.js';
import {Yigin,isikDoku,duzM,dk,ORTA} from './sehir.js';
import {bitkiAl} from './esya.js';
import {araziKur,araziMal,yolMal,serp} from './arazi.js';
import {OZ} from './pist-cadde.js';
import * as TR from './dunya-cadde-trafik.js';
/* yere serilen örgülerde bütün üçgenler yukarı baksın */
const yukari=(p,ix)=>{for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;if((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])<0){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}}return ix};
const LIM=54;/* yoldan en çok bu kadar uzaklaşılır; orada şantiye çiti durur */
let veri=null,resim=null;
const yukle=async()=>{const [v,r]=await Promise.all([veri??fetch('cadde/veri.json').then(r=>r.json()),resim??new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='cadde/cephe.webp'})]);veri=v;resim=r};
/* küçük ekranda (telefon) yarı boy doku yeter */
const cepheT=()=>{const k=Math.min(screen.width,screen.height)<600?.5:1;let g=resim;if(k<1||Math.max(resim.width,resim.height)>ren.capabilities.maxTextureSize){g=cvs(resim.width*k,resim.height*k,x=>x.drawImage(resim,0,0,resim.width*k,resim.height*k))}const t=new T.Texture(g);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
const cepheM=map=>mal({map,roughness:.86},{vh:'attribute float aS;varying float vS;',v:'vS=aS;',fh:'varying float vS;float cC=0.;',
  alb:'{vec3 r=diffuseColor.rgb;float l=dot(r,vec3(.3,.55,.15));cC=1.-smoothstep(.035,.11,l);diffuseColor.rgb=mix(vec3(l),r,1.12)*1.08;}',
  ro:'roughnessFactor=mix(.86,.3,cC);',
  em:'{float yn=dot(wP.xz,vec2(nW.z,-nW.x));vec2 h=vec2(floor(yn/2.3),floor(wP.y/3.));float y=h21(h),a=vS>.5?.85:step(.6,y)*(.45+.55*fract(y*17.3));vec3 c=mix(vec3(1.,.66,.32),vec3(.95,.9,.8),step(.75,fract(y*7.1)));totalEmissiveRadiance+=(c*cC*(vS>.5?.07:.2)+diffuseColor.rgb*(vS>.5?.42:.0))*a*smoothstep(.35,.9,uNight);}'});
const parca=(D,ad)=>{/* dörtgenler 110 metrelik parçalara ayrılır: görünmeyen çizilmez */const H={},n=D.p.length/12;for(let i=0;i<n;i++){const z=(D.p[i*12+2]+D.p[i*12+8])/200;(H[Math.floor(z/110)]=H[Math.floor(z/110)]||[]).push(i)}return Object.values(H)};
const orgu=(L,p,ek,oz=OZ)=>{const P=[],N=[],I=[],E={};for(const k in ek)E[k]=[];L.forEach((q,m)=>{const a=j=>[p[q*12+j*3]/100,p[q*12+j*3+1]/100,p[q*12+j*3+2]/100+oz],A=a(0),B=a(1),C=a(2),D=a(3);let u=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],v=[D[0]-B[0],D[1]-B[1],D[2]-B[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const w of[A,B,C,D]){P.push(...w);N.push(n[0]/l,n[1]/l,n[2]/l)}I.push(m*4,m*4+1,m*4+2,m*4,m*4+2,m*4+3);for(const k in ek)ek[k](q,E[k])});
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));for(const k in ek)g.setAttribute(k,new T.Float32BufferAttribute(E[k],E[k].length/(P.length/3)));g.setIndex(I);return g};

export async function kur(P,yr,ara){await yukle();await ara();
  const V=veri,G=new T.Group,{PX,PZ,PY,PH,PS,N,W,D}=P,sag=(i,o)=>[PX[i]-Math.cos(PH[i])*o,PZ[i]+Math.sin(PH[i])*o];/* o>0: gidiş yönünün sağı (batı) */
  let s=5077;const r=()=>(s=(s*16807)%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
  const fot=k=>{/* k. fotoğrafın yol dizisindeki yeri */const s=90+k*11.62;return clamp(Math.round(s/P.adim),0,N-1)};
  /* ---- arazi: bina temellerinin gerçek yüksekliğine oturur ---- */
  const KN=V.temel.map(t=>[t[0],t[1]+OZ,t[2]]);for(let i=0;i<N;i+=9)for(const o of[-90,90,-200,200])KN.push([...sag(i,o),PY[i]+(Math.abs(o)>150?rr(-1.5,2):.2)]);
  const uzak=(x,z)=>{let m=1e9;for(let i=0;i<N;i+=12){const d=(PX[i]-x)**2+(PZ[i]-z)**2;if(d<m)m=d}return Math.sqrt(m)};
  const tepe=(x,z)=>{let a=0,b=0;for(const k of KN){const d=(k[0]-x)**2+(k[1]-z)**2,w=1/((d+14)*(d+14));a+=w;b+=w*k[2]}/* uzakta hafif tepeler */const u=uzak(x,z);return b/a+(u>120?sst(120,520,u)*(4+13*n01(x*.35,z*.35)):0)};
  const n01=(x,z)=>.5+.25*Math.sin(x*.061+Math.sin(z*.043)*2)+.25*Math.sin(z*.083+Math.sin(x*.031)*3);
  const tarla=fot(22),q0={},tarlada=(x,z)=>(x-PX[tarla])*Math.sin(PH[tarla])+(z-PZ[tarla])*Math.cos(PH[tarla])<0;
  const Z=araziKur(P,{cx:(P.sinir[0]+P.sinir[2])/2,cz:(P.sinir[1]+P.sinir[3])/2,boy:2100,hucre:7,karo:14,tepe,sev:13,omuz:3,bariyer:0,asfalt:'yol',
    zeminM:araziMal({dalga:'.06',ek:`{float ck=smoothstep(.6,.74,texture2D(uNz,g*2.3).g);c=mix(c,vec3(.44,.42,.39)*(.7+.6*n1.b),ck*.6*uz);float ot=smoothstep(.47,.62,n2.g*.55+n3.g*.37+n1.r*.06+(1.-vR.a)*.17-.06*vR.a);ot*=1.-smoothstep(1.,1.3,vR.r);c=mix(c,mix(vec3(.13,.155,.05),vec3(.35,.3,.15),clamp(n2.b*.8+.22,0.,1.))*(.6+.75*n1.g),ot*.92*(1.-smoothstep(.55,.95,vR.a)));}`,duz:'vec3(.30,.235,.15),vec3(.41,.335,.225)',dik:'vec3(.24,.19,.12),vec3(.33,.27,.18)',esik:'.86,.7'}),
    yolM:yolMal({W,renk:'vec3(.185,.178,.168)',kenar:'mix(vec3(.31,.24,.155),vec3(.42,.345,.235),n2.g)*(.72+.5*n1.r)'}),
    renk:(x,z,y,u)=>{const n=n01(x,z);if(tarlada(x,z)){if(u<16)return[.62,.8,.45];return u>150&&n01(x*.3+40,z*.3)>.55?[.6,.78,.42]:[1.62+.3*n,1.36+.2*n,.78]}const o=sst(26,60,u)*(.35+.65*n);return[lerp(1,.62,o),lerp(1,.86,o),lerp(1,.5,o)]}});
  G.add(Z.g);const kare=Z.kare;await ara();
  /* ---- binalar ---- */
  const cT=cepheT(),cM=cepheM(cT),dM=duzM({side:T.DoubleSide});
  for(const L of parca({p:V.p})){const m=new T.Mesh(orgu(L,V.p,{uv:(q,E)=>{for(let j=0;j<8;j++)E.push(V.t[q*8+j]/16384)},aS:(q,E)=>{for(let j=0;j<4;j++)E.push(V.f[q])}}),cM);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m)}
  for(const L of parca({p:V.q})){const m=new T.Mesh(orgu(L,V.q,{color:(q,E)=>{for(let j=0;j<12;j++)E.push(V.c[q*12+j]/1000)}}),dM);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m)}
  await ara();
  const K=V.kutu.map(k=>[k[0],k[1]+OZ,k[2],k[3],k[4],k[5],k[6]]),ic=(x,z,p=0)=>K.some(k=>{const a=x-k[0],b=z-k[1];return Math.abs(a*k[2]+b*k[3])<k[4]+p&&Math.abs(a*k[3]-b*k[2])<k[5]+p});
  /* ---- dükkân önleri: parke taşı ---- */
  const kD=dk('kaldirim'),pM=mal({roughness:.9,color:'#fff'},{u:kD.u,fh:kD.h,alb:`{vec3 a=texture2D(tKaldirim,wP.xz*.42).rgb/${ORTA.kaldirim||'.4'};diffuseColor.rgb=vec3(.29,.275,.25)*mix(vec3(1.),a,.8)*(.85+.3*texture2D(uNz,wP.xz*.05).g)*(1.-.3*uWet);}`});
  const ON=V.on.map(o=>{const a=[o[0],o[1]+OZ],b=[o[2],o[3]+OZ],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];P.yakin((a[0]+b[0])/2,(a[1]+b[1])/2,q0);let n=[u[1],-u[0]];const m=[PX[q0.i]-(a[0]+b[0])/2,PZ[q0.i]-(a[1]+b[1])/2];if(n[0]*m[0]+n[1]*m[1]<0)n=[-n[0],-n[1]];return{a,u,n,L,y:o[4],d:o[5],uz:q0.u}});
  {const p=[],ix=[];for(const o of ON){const der=Math.min(9.5,o.uz-D-3.5);if(der<2)continue;const nx=Math.ceil(o.L/3),nz=Math.ceil(der/2.4),b=p.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const f=i/nx*o.L,g=-.3+j/nz*(der+.3),x=o.a[0]+o.u[0]*f+o.n[0]*g,z=o.a[1]+o.u[1]*f+o.n[1]*g;p.push(x,Z.y(x,z)+.045,z)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i,c=a+nx+1;ix.push(a,a+1,c,a+1,c+1,c)}}
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(yukari(p,ix));g.computeVertexNormals();const m=new T.Mesh(g,pM);pM.polygonOffset=true;pM.polygonOffsetFactor=-2;pM.polygonOffsetUnits=-4;m.receiveShadow=true;m.layers.set(1);m.matrixAutoUpdate=false;G.add(m)}
  await ara();
  /* ---- yan yollar: asfalt ağızlar, çitte biter ---- */
  const yanY=[];{const p=[],y=[],nn=[],ix=[];for(const L of V.yan){let S=[];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/3.5));for(let k=0;k<n;k++)S.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)+OZ])}S.push([L[L.length-1][0],L[L.length-1][1]+OZ]);S=S.filter(q=>{P.yakin(q[0],q[1],q0);return q0.u>W-1&&q0.u<LIM+26});if(S.length<6)continue;let kes=[],son=null;for(const q of S){if(son&&Math.hypot(q[0]-son[0],q[1]-son[1])>6){kes.push([]);}if(!kes.length)kes.push([]);kes[kes.length-1].push(q);son=q}
     for(const S of kes){if(S.length<6)continue;if(S.some(q=>ic(q[0],q[1],1.5)))continue;P.yakin(S[S.length>>1][0],S[S.length>>1][1],q0);let u=[0,0];let g=0;const b=p.length/3;S.forEach((q,i)=>{const a=S[Math.max(0,i-1)],c=S[Math.min(S.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;u=[(c[0]-a[0])/l,(c[1]-a[1])/l];if(i)g+=Math.hypot(q[0]-a[0],q[1]-a[1]);for(const o of[-3.6,-1.8,0,1.8,3.6]){const x=q[0]-u[1]*o,z=q[1]+u[0]*o;p.push(x,Z.y(x,z)+.05,z);y.push(o,g+7,0);nn.push(0,1,0)}});for(let i=0;i<S.length-1;i++)for(let e=0;e<4;e++){const a=b+i*5+e,c=a+5;ix.push(a,a+1,c,a+1,c+1,c)}yanY.push(S)}}
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aY',new T.Float32BufferAttribute(y,3));g.setIndex(yukari(p,ix));const M=yolMal({W:3.9,renk:'vec3(.17,.163,.155)',kenar:'vec3(.33,.26,.17)'});M.polygonOffset=true;M.polygonOffsetFactor=-1;M.polygonOffsetUnits=-2;const m=new T.Mesh(g,M);m.receiveShadow=true;m.layers.set(1);m.matrixAutoUpdate=false;G.add(m)}
  const yanda=(x,z,r=5)=>yanY.some(S=>S.some(q=>(q[0]-x)**2+(q[1]-z)**2<r*r));
  await ara();
  /* ---- ağaç, çalı, çit ---- */
  const B=bitkiAl(),yp=(x,z)=>Z.y(x,z)-.06,AG=[],CL=[],CT=[],engel=[];
  const agacK=(x,z,b,renk)=>{if(ic(x,z,2)||yanda(x,z,6))return;AG.push([x,yp(x,z),z,r()*6.28,b,renk]);engel.push([x,z,.22*b])};
  const YS=['#ffffff','#e9f2d0','#dcebd2','#cfdcae'],CM=['#7f9a78','#8aa384','#73906f'];
  for(let k=1.5;k<23;k+=1.05)for(const e of[-1,1]){const i=fot(k+r()*.5);if(r()<.3)continue;const [x,z]=sag(i,e*rr(15.5,21));agacK(x,z,rr(1,1.75),YS[r()*4|0])}
  for(let k=100;k<108;k+=.62){const [x,z]=sag(fot(k),rr(16,30));agacK(x,z,rr(1.5,2.1),CM[r()*3|0])}
  for(const [k,o,b] of[[107,-16,2.2],[106.3,-24,1.7],[111,-15,1.1],[112.5,-17,1.3],[114,-16,1.2],[120,-15,1.3],[121,-18,1.5],[43,-22,1.2],[46,-26,1.4],[49,-24,1.1],[60.5,16,.8],[66.5,14.5,.8],[68.6,15,.9],[79,20,1.1],[83,24,1.3],[88,30,1.4],[94,26,1.2]])agacK(...sag(fot(k),o),b,YS[r()*4|0]);
  const cali=(k0,k1,o,ad,b)=>{const i0=fot(k0),i1=fot(k1);for(let i=i0;i<i1;i+=ad){const [x,z]=sag(Math.round(i),o+rr(-.25,.25));if(ic(x,z,.6)||yanda(x,z,5.5))continue;CL.push([x,yp(x,z),z,r()*6.28,[b*rr(.9,1.2),b*rr(.85,1.15),b*rr(.9,1.2)],YS[r()*4|0]]);if(i%2<1)engel.push([x,z,.5*b])}};
  /* tarla kenarı çalıları, sitelerin önündeki yeşil çit */
  cali(0,23,-14.6,2.6,.62);cali(0,22,14.6,2.4,.6);cali(0,22.6,-(LIM-.5),.75,1.9);cali(0,22.6,LIM-.5,.75,1.9);cali(64.2,66.9,-20,.42,1.9);cali(67.5,72.2,-20.5,.42,1.9);cali(75.8,77,-20,.5,1.5);cali(111,115.6,-14,.5,1.7);
  for(let i=0;i<420;i++){const k=rr(24,121),e=r()<.5?-1:1,[x,z]=sag(fot(k),e*(14+37*Math.pow(r(),.7)));if(ic(x,z,1.5)||yanda(x,z)||ON.some(o=>{const a=x-o.a[0],b=z-o.a[1],g=a*o.n[0]+b*o.n[1],f=a*o.u[0]+b*o.u[1];return g>-2&&g<11&&f>-2&&f<o.L+2}))continue;CL.push([x,yp(x,z),z,r()*6.28,rr(.5,1.1),r()<.5?'#e6dca0':'#d3d8a0'])}
  serp(G,B.agacG,B.kabukM,AG.map(a=>a.slice(0,5)));serp(G,B.agacY,B.agacM,AG);serp(G,B.cali,B.caliM,CL,{kat:3});await ara();
  /* başak tarlası: üç yapraklı demetler */
  {const y=new Yigin();for(let i=0;i<7;i++){const a=i*2.4,q=.05+.05*(i%3),X=Math.cos(a)*q*3,Q=Math.sin(a)*q*3,h=.62+.1*(i%3),dx=Math.cos(a+1)*.05,dz=Math.sin(a+1)*.05,ex=Math.cos(a)*.13,ez=Math.sin(a)*.13,n=[ex,.9,ez],c0=[.3,.23,.09],c1=[.82,.64,.3];for(const [v,c] of[[[X-dx,0,Q-dz],c0],[[X+dx,0,Q+dz],c0],[[X+ex,h,Q+ez],c1]])y.uc(...v,n,0,0,c)}
   const M=mal({vertexColors:true,roughness:.9,side:T.DoubleSide},{v:'{vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(uT*1.6+ip.x*.2+ip.z*.17)*.07*position.y;}',no:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'}),L=[];for(let k=0;k<9000;k++){const i=fot(rr(-6,22.4)),e=r()<.5?-1:1,[x,z]=sag(i,e*(16.2+Math.pow(r(),1.5)*37));if(yanda(x,z,5))continue;L.push([x,yp(x,z),z,r()*6.28,rr(1.1,1.7),r()<.3?'#e8e0b0':'#ffffff'])}serp(G,y.yapGeo(),M,L,{kat:3,golge:0,par:90})}
  await ara();
  /* ---- şantiye çiti: gidilebilen yerin sınırı ---- */
  {const y=new Yigin(),yesil='#3f5f4d',boru='#8d9297';for(const x of[-1.72,1.72])y.kutu(x,1,0,.06,2.1,.06,boru);y.kutu(0,1.98,0,3.44,.05,.05,boru);y.kutu(0,.25,0,3.44,.05,.05,boru);y.kutu(0,1.1,0,3.4,1.65,.02,yesil);for(const x of[-1.72,1.72])y.kutu(x,.08,0,.3,.16,.7,'#b9b6ad');
   for(const e of[-1,1]){let sx=1e9,sz=0;for(let i=0;i<N;i++){const [x,z]=sag(i,e*(LIM+.6));if(Math.hypot(x-sx,z-sz)<3.42)continue;sx=x;sz=z;if(ic(x,z,.8)||i<fot(22.8))continue;CT.push([x,yp(x,z),z,PH[i]+PI/2,1])}}
   for(const [i,yn] of[[4,-1],[N-5,1]])for(let o=-LIM;o<=LIM;o+=3.45){const [x,z]=sag(i,o);CT.push([x,yp(x,z)+(Math.abs(o)<D?.05:0),z,PH[i],1])}
   serp(G,y.yapGeo(),mal({vertexColors:true,roughness:.8}),CT)}
  /* ---- sokak lambaları, elektrik direkleri ---- */
  const LB=[],LP=[];{const y=new Yigin(),m='#7d848a';y.geo(new T.CylinderGeometry(.065,.11,8.2,8),m,0,4.1,0);y.cizgi([0,8.1,0],[0,8.75,1.7],.08,.08,[.2,.22,.24]);y.kutu(0,8.76,2.05,.3,.12,.85,'#3a4046');y.kutu(0,.12,0,.42,.24,.42,'#9a978e');const c=new Yigin();c.kutu(0,8.69,2.05,.22,.03,.7,[1,.82,.55]);
   for(let k=23.5;k<121;k+=3.1){const i=fot(k),o=-(D+1.4),[x,z]=sag(i,o);if(yanda(x,z,4.5)||ic(x,z,1))continue;const h=Math.atan2(PX[i]-x,PZ[i]-z);LP.push([x,yp(x,z),z,h,1]);engel.push([x,z,.16]);const [a,b]=sag(i,o+2.6);LB.push([a,b,17,new T.Color('#ffe2bd'),1.9])}
   serp(G,y.yapGeo(),mal({vertexColors:true,roughness:.55,metalness:.3}),LP);serp(G,c.yapGeo(),isik({k:5,gun:.12}),LP,{golge:0,al:0});
   const d=new Yigin();d.geo(new T.CylinderGeometry(.1,.17,9.6,7),'#a7a39a',0,4.8,0);d.kutu(0,9.1,0,2.1,.12,.12,'#6f6a62');for(const x of[-.9,0,.9])d.geo(new T.CylinderGeometry(.05,.07,.2,6),'#d8d2c4',x,9.26,0);const DR=[];for(let k=75.5;k<112;k+=4.1){const i=fot(k),[x,z]=sag(i,D+2.2);if(yanda(x,z,4))continue;DR.push([x,yp(x,z),z,PH[i],1]);engel.push([x,z,.2])}serp(G,d.yapGeo(),mal({vertexColors:true,roughness:.85}),DR);
   const tel=new Yigin();for(let j=1;j<DR.length;j++){const a=DR[j-1],b=DR[j];for(const x of[-.9,0,.9])for(let k=0;k<6;k++){const q=t=>{const e=4*t*(1-t)*.7,h=a[3];return[lerp(a[0],b[0],t)+Math.cos(h)*x,lerp(a[1],b[1],t)+9.35-e,lerp(a[2],b[2],t)-Math.sin(h)*x]};tel.cizgi(q(k/6),q((k+1)/6),.025,.025,[.03,.03,.03])}}const m2=new T.Mesh(tel.yapGeo(),mal({vertexColors:true}));m2.layers.set(3);G.add(m2)}
  /* yol kenarındaki siyah saç perde */
  {const y=new Yigin();y.kutu(0,1.25,0,4.5,2.5,.05,'#1d2023');for(let x=-2;x<=2;x+=.4)y.kutu(x,1.25,0,.09,2.5,.11,'#2a2e32');const L=[];for(let k=97.6;k<106.6;k+=.3){const i=fot(k),[x,z]=sag(i,-16);if(yanda(x,z,4.5)||ic(x,z,1))continue;L.push([x,yp(x,z),z,PH[i]+PI/2,1]);for(const o of[-.9,.9])engel.push([x+Math.sin(PH[i])*o,z+Math.cos(PH[i])*o,.7])}serp(G,y.yapGeo(),mal({vertexColors:true,roughness:.6,metalness:.2}),L)}
  /* ---- uzak manzara: bloklar ve ağaç kümeleri (yerleri tahmini) ---- */
  {const L=V.kal.map(()=>[]),AL=[],UZ=[...K.map(k=>[k[0],k[1]])];let ad=0;for(let i=0;i<1500&&ad<170;i++){const k=rr(-28,152),e=r()<.5?-1:1,o=e*(92+Math.pow(r(),.75)*600),kk=clamp(k,0,121),c=fot(kk),t=(k-kk)*11.6,x=PX[c]-Math.cos(PH[c])*o+Math.sin(PH[c])*t,z=PZ[c]+Math.sin(PH[c])*o+Math.cos(PH[c])*t,u=uzak(x,z);if(u<88||tarlada(x,z)&&u<290)continue;if(UZ.some(q=>(q[0]-x)**2+(q[1]-z)**2<38*38))continue;UZ.push([x,z]);ad++;L[i%L.length].push([x,Z.y(x,z)+.2,z,PH[c]+(r()<.5?0:PI/2)+rr(-.12,.12),[1,rr(.85,1.2),1],['#ffffff','#f1ebe0','#dfe4ea','#ead9c8'][r()*4|0]])}
   V.kal.forEach((k,j)=>{const T1=k.p.length/12,T2=k.q.length/12,dizi=n=>Array.from({length:n},(_,i)=>i),a=orgu(dizi(T1),k.p,{uv:(q,E)=>{for(let m=0;m<8;m++)E.push(k.t[q*8+m]/16384)},aS:(q,E)=>E.push(0,0,0,0)},0),b=orgu(dizi(T2),k.q,{color:(q,E)=>{for(let m=0;m<12;m++)E.push(k.c[q*12+m]/1000)}},0);serp(G,a,cM,L[j],{golge:0,par:900});serp(G,b,dM,L[j],{golge:0,par:900})});
   for(let i=0;i<240;i++){const k=rr(-26,150),e=r()<.5?-1:1,o=e*(LIM+14+Math.pow(r(),1.3)*420),kk=clamp(k,0,121),c=fot(kk),t=(k-kk)*11.6,x0=PX[c]-Math.cos(PH[c])*o+Math.sin(PH[c])*t,z0=PZ[c]+Math.sin(PH[c])*o+Math.cos(PH[c])*t,n=1+(r()*5|0);for(let j=0;j<n;j++){const x=x0+rr(-13,13),z=z0+rr(-13,13);if(uzak(x,z)<LIM+8||UZ.some(q=>(q[0]-x)**2+(q[1]-z)**2<17*17))continue;const b=rr(2.6,5);AL.push([x,Z.y(x,z)-.3,z,r()*6.28,[b,b*rr(.8,1.25),b],['#9fb38a','#b7c79a','#8ba07c','#c9d2a4'][r()*4|0]])}}
   serp(G,B.cali,B.caliM,AL,{golge:0,par:420})}
  /* moloz ve kum yığınları (inşaatların önü) */
  {const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.2*Math.sin(x*7+z*5)*Math.cos(z*6-y*3);p.setXYZ(i,x*k,Math.max(-.2,y)*k*.62,z*k)}g.computeVertexNormals();const L=[];for(const [k,o,b] of[[33.2,-17,2.6],[34.2,-19,1.7],[36.3,-20,1.2],[88.6,-21,1.3],[92,-22,1.5],[113,18,2],[114.2,19,1.4],[55.5,17,2.2],[57.6,20,1.5],[46.7,19,1.6]]){const [x,z]=sag(fot(k),o);if(ic(x,z,b))continue;L.push([x,yp(x,z)-.05,z,r()*6,b,r()<.5?'#a89a82':'#8f887c']);engel.push([x,z,b*.8])}serp(G,g,mal({roughness:1},{alb:'diffuseColor.rgb*=.45+1.1*texture2D(uNz,wP.xz*.7+wP.y*.5).g;'}),L)}
  await ara();
  /* ---- çarpışma ---- */
  const HC=20,HK=new Map,ak=(i,j,o)=>{const k=i*4096+j;(HK.get(k)||HK.set(k,[]).get(k)).push(o)},hu=(x,z)=>[Math.floor((x+3000)/HC),Math.floor((z-OZ+3000)/HC)];
  for(const k of K){const R=Math.hypot(k[4],k[5])+3,[a,b]=hu(k[0]-R,k[1]-R),[c,d]=hu(k[0]+R,k[1]+R);for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)ak(i,j,k)}
  for(const e of engel){const [a,b]=hu(e[0]-3,e[1]-3),[c,d]=hu(e[0]+3,e[1]+3);for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)ak(i,j,e)}
  const q={},R0={nx:0,nz:0,d:0},UC=6;
  const duvar=(x,z,rr0)=>{P.yakin(x,z,q);if(q.i<UC+3||q.i>N-4-UC){const e=q.i<UC+3?UC:N-1-UC,s=e>UC?1:-1,il=((x-PX[e])*Math.sin(PH[e])+(z-PZ[e])*Math.cos(PH[e]))*s+rr0;if(il>0){R0.nx=-Math.sin(PH[e])*s;R0.nz=-Math.cos(PH[e])*s;R0.d=Math.min(1.5,il);return R0}}
    const a=Math.abs(q.yan)-(LIM-rr0);if(a>0){const s=q.yan>0?1:-1;R0.nx=Math.cos(q.h)*s;R0.nz=-Math.sin(q.h)*s;R0.d=Math.min(1.5,a);return R0}
    const [i,j]=hu(x,z),L=HK.get(i*4096+j);if(!L)return 0;let en=0;for(const k of L){if(k.length===3){const dx=x-k[0],dz=z-k[1],l=Math.hypot(dx,dz),d=k[2]+rr0-l;if(d>en){en=d;R0.nx=dx/(l||1);R0.nz=dz/(l||1)}continue}
      const dx=x-k[0],dz=z-k[1],a=dx*k[2]+dz*k[3],b=-dx*k[3]+dz*k[2],ca=clamp(a,-k[4],k[4]),cb=clamp(b,-k[5],k[5]);let na=a-ca,nb=b-cb,l=Math.hypot(na,nb),d;if(l>rr0)continue;if(l<1e-4){const e=k[4]-Math.abs(a),f=k[5]-Math.abs(b);if(e<f){na=Math.sign(a);nb=0;d=e+rr0}else{na=0;nb=Math.sign(b);d=f+rr0}}else{na/=l;nb/=l;d=rr0-l}if(d>en){en=d;R0.nx=na*k[2]-nb*k[3];R0.nz=na*k[3]+nb*k[2]}}
    if(!en)return 0;R0.d=Math.min(1.5,en);return R0};
  const zemin=(x,z)=>{P.yakin(x,z,q);if(q.u<W+1.2)return'yol';if(q.i<tarla)return q.u>13?'cim':'yol';return yanda(x,z,3.6)||q.u<D+4||onde(x,z)?'yol':'cim'};
  const onde=(x,z)=>ON.some(o=>{const a=x-o.a[0],b=z-o.a[1],g=a*o.n[0]+b*o.n[1],f=a*o.u[0]+b*o.u[1];return g>-1&&g<10.5&&f>-1&&f<o.L+1});
  /* ---- ışık haritası: lambalar ve dükkân önleri ---- */
  for(const o of ON)if(o.d>.1)for(let f=3;f<o.L;f+=6)LB.push([o.a[0]+o.u[0]*f+o.n[0]*2.6,o.a[1]+o.u[1]*f+o.n[1]*2.6,7.5,new T.Color('#fff0dc'),1.3]);
  const LMB=1560,lx=(P.sinir[0]+P.sinir[2])/2,lz=(P.sinir[1]+P.sinir[3])/2,lt=isikDoku(LB,K.filter(k=>Math.abs(k[2])>.8||Math.abs(k[3])>.8).map(k=>{const a=Math.abs(k[2])*k[4]+Math.abs(k[3])*k[5],b=Math.abs(k[3])*k[4]+Math.abs(k[2])*k[5];return[k[0]-a*.85,k[1]-b*.85,k[0]+a*.85,k[1]+b*.85,k[6]]}),lx,lz,LMB,1024);await ara();
  const trafik=TR.kur(P,ON,Z.y,ic,yanda,r);
  const har={...Z.harita};{const x=har.c.getContext('2d');x.save();x.translate(-har.x,-har.z);x.fillStyle='#cfc7b8';x.strokeStyle='#8f8779';x.lineWidth=1.5;for(const k of K){x.save();x.translate(k[0],k[1]);x.rotate(Math.atan2(k[3],k[2]));x.fillRect(-k[4],-k[5],k[4]*2,k[5]*2);x.strokeRect(-k[4],-k[5],k[4]*2,k[5]*2);x.restore()}x.restore()}
  return{g:G,y:Z.y,zemin,duvar,kam:(x,z)=>ic(x,z,.4),koy:Z.koy,harita:har,isik:{t:lt,x:lx,z:lz,boy:LMB,dus:.12},ON,K,fot,trafik,
    tik(dt,cam){trafik.tik(dt)},ac(){trafik.ac()},kapa(){trafik.kapa()},birak(){trafik.kapa();cT.dispose()}}}

void U;void tex;
