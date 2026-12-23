/* Kayıp Albüm – insan verisi: 14 kişinin gövdesi, dokusu ve hareketleri (Microsoft Rocketbox, MIT; bkz. insan/lisans.html).
   Yakın modeller kişi başına ayrı örneklenir; uzak modeller ve bütün gölgeler tek çizimdir (köşeler dokudan okunur). */
import {T,mal,ren,indir,cubuk} from './cekirdek.js';
export const KS=24,ATA=[-1,0,1,2,3,4,3,6,7,8,9,3,11,12,13,14,0,16,17,18,0,20,21,22]; // kemik sayısı, üst kemikler
export const NK=64,SG=81; // aynı anda duruşu tutulan kişi, satır genişliği (24 kemik × 3 + 9 ayar)
const AW=1024,AH=704,adr=f=>new URL('../insan/'+f,import.meta.url).href;
const cozu=async b=>{const h=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([h]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
const erken=f=>{const e=globalThis.ERKEN?.[f];if(e)delete ERKEN[f];return e};// oyun.js şehir kurulurken indirmeye başladıysa onu kullan
const indi=cubuk(.7,.8,16,'Yayalar şehre geliyor');
const json=async f=>{const r=await erken(f);if(r?.ok)try{return indi(await r.json())}catch(e){}return indi(await indir(adr(f),'json'))};
const resim=(f,k=0)=>new Promise((r,x)=>{const e=erken(f),i=e||new Image;if(i.complete&&i.naturalWidth)return r(indi(i));i.onload=()=>r(indi(i));i.onerror=()=>x(new Error(f));if(!e||i.complete)i.src=adr(f)}).catch(e=>{if(k>1)throw e;return new Promise(r=>setTimeout(r,700+k*2000)).then(()=>resim(f,k+1))});

/* ---------- hareketler: her karede 24 yerel dönüş + kalça konumu ---------- */
export const klip={};export let HQ,HP;
async function hareketler(){const j=await json('hareket.json'),h=await cozu(j.b),n=j.n,k=j.k,N=n*k,A=new Int16Array(N),EK=250;HQ=new Float32Array((n+EK)*96);HP=new Float32Array((n+EK)*3);
  for(let i=0;i<N;i++)A[i]=h[i]|h[i+N]<<8;
  for(const ad in j.klip){const [b,s,f,yol,tek]=j.klip[ad];klip[ad]={ad,b,s,f,yol,tek,sure:s/f,hiz:yol*f/s};for(let c=0;c<k;c++){let t=0;for(let i=b;i<b+s;i++){t=(t+A[c*n+i])<<16>>16;if(c<96)HQ[i*96+c]=t/32767;else HP[i*3+c-96]=t/8000}}}uret(n)}

/* elle kurulan duruşlar (indirme yok): duran insanın kemikleri dünya eksenlerinde çevrilir; x sola, y yukarı, z öne.
   yat şezlongda, yer havluda sırtüstü, kum yerde oturan; irk irkilip kollarını kaldıran, gos sağ koluyla gösteren (son ikisi yalnızca kolları değiştirir) */
function uret(uc){const Q=T.Quaternion,V=T.Vector3,W=[...Array(24)].map(()=>new Q),q=new Q,v=new V,u=new V,X=new V(1,0,0);
  const yap=(ad,kay,say,f,fn,o)=>{const k=klip[kay];for(let i=0;i<say;i++){const a=(k.b+i%k.s)*96;for(let j=0;j<24;j++){W[j].fromArray(HQ,a+j*4).normalize();if(j)W[j].premultiply(W[ATA[j]])}
    fn((L,r)=>{q.setFromAxisAngle(X,r);for(const j of L)W[j].premultiply(q)},(j,x,y,z)=>{const s=j>5&&j<11?1:-1;q.setFromUnitVectors(v.set(s*.16,-.985,.05).normalize(),u.set(s*x,y,z).normalize());W[j].premultiply(q)});
    for(let j=0;j<24;j++){q.copy(W[j]);if(j)q.premultiply(W[ATA[j]].clone().invert());q.toArray(HQ,(uc+i)*96+j*4)}for(let c=0;c<3;c++)HP[(uc+i)*3+c]=HP[(k.b+i%k.s)*3+c]}
    klip[ad]={ad,b:uc,s:say,f,yol:0,tek:0,sure:say/f,hiz:0,...o};uc+=say};
  const GB=[0,1,2,3,6,11],BC=[16,17,18,19],SG=[20,21,22,23],kollar=(y,L,M,H)=>{for(const o of[0,5]){y(7+o,...L);for(const j of[8,9,10])if(j>8||1)y(j+o,...(j>8?H||M:M))}};
  yap('yat','mdur',80,8,(d,y)=>{d(GB,-.95);d([4],-.72);d([5],-.5);kollar(y,[.3,-.62,.72],[-.12,.02,1]);d(BC,-1.5);d([20],-1.84);d([21],-1.2);d([22,23],-1.25)},{otur:1});
  yap('yer','mdur',80,8,(d,y)=>{d(GB,-1.5);d([4],-1.2);d([5],-1.05);kollar(y,[.8,.12,-.6],[-.72,.1,-.66]);d(BC,-1.53);d([20],-2.15);d([21],-.8);d([22,23],-.75)},{otur:1,yatik:1});
  yap('kum','mdur',80,8,(d,y)=>{d(GB,-.42);d([4],-.22);d([5],-.08);kollar(y,[.42,-.82,-.46],[.12,-.9,-.36],[.2,-.5,-.8]);d([16],-2.12);d([17],-.62);d([18,19],-.1);d([20],-1.72);d([21],-1.2);d([22,23],-.9)},{otur:1});
  yap('irk','mdur',2,1,(d,y)=>kollar(y,[.5,-.3,.8],[-.1,.8,.6],[-.05,.95,.3]));
  yap('gos','mdur',2,1,(d,y)=>kollar(y,[.22,.02,.97],[.1,.08,.99]))}

/* ---------- gövdeler ---------- */
export const govde=[],UN={uKm:{value:null},uKR:{value:null},uKN:{value:null},uFV:{value:null},uFI:{value:null}};export let KM;
const VG=1152,VS=3,IG=1152,IS=3;let FI=0;
async function govdeler(){const J=await json('govde.json'),fv=new Float32Array(VG*VS*J.length*4),fi=new Float32Array(IG*IS*J.length);
  await Promise.all(J.map(async(j,m)=>{const h=await cozu(j.b);let o=0;const al=(C,n)=>{const a=new C(h.buffer.slice(o,o+n*C.BYTES_PER_ELEMENT));o+=n*C.BYTES_PER_ELEMENT;return a},g={ad:j.ad,kq:j.kq,kp:j.kp,ust:j.ust,alt:j.alt};
    const oku=(n,ni)=>({n,p:al(Int16Array,n*3),nr:al(Int8Array,n*3),ao:al(Uint8Array,n),m:al(Uint8Array,n),u:al(Uint16Array,n*2),b:al(Uint8Array,n*4),w:al(Uint8Array,n*4),i:al(Uint16Array,ni)}),Y=oku(j.say[0],j.say[1]),Z=oku(j.say[2],j.say[3]);
    // uzun mantonun altında hiç görünmeyen bacak üçgenleri yürürken kumaşı deliyordu: çizilmez
    if(j.ad==='Female_Adult_06')for(const q of[Y,Z])for(let t=0;t<q.i.length;t+=3){const [a,b,c]=q.i.subarray(t,t+3),or=(A,o)=>(A[o+a]+A[o+b]+A[o+c])/3,y=or(q.p,q.n)/14000;if(y>.46&&y<.9&&or(q.ao,0)<85&&or(q.u,q.n)>39300&&!q.m[a])q.i[t+1]=q.i[t+2]=a}
    // telefon: sağ eldeki kemiğe bağlı küçük kutu, bir yüzü fotoğraf çekerken yanan ekran (yalnızca telefonla konuşan ya da fotoğraf çekende görünür)
    const n=Y.n,tk=24,ti=36,g3=new T.BufferGeometry,P=new Float32Array((n+tk)*3),N=new Int8Array((n+tk)*4),U=new Uint16Array((n+tk)*2),B=new Uint8Array((n+tk)*4),W=new Uint8Array((n+tk)*4),A=new Uint8Array((n+tk)*4),I=new Uint16Array(Y.i.length+ti);
    for(let k=0;k<n;k++){for(let c=0;c<3;c++){P[k*3+c]=Y.p[c*n+k]/14000;N[k*4+c]=Y.nr[c*n+k]}for(let c=0;c<4;c++){B[k*4+c]=Y.b[c*n+k];W[k*4+c]=Y.w[c*n+k]}U[k*2]=Y.u[k];U[k*2+1]=Y.u[n+k];A[k*4]=Y.ao[k];A[k*4+1]=Y.m[k]*50}
    I.set(Y.i);const kt=new T.BoxGeometry(.009,.138,.067),kp=kt.attributes.position,kn=kt.attributes.normal;
    g.tel=kt;for(let k=0;k<tk;k++){const q=n+k;P.set([kp.getX(k),kp.getY(k),kp.getZ(k)],q*3);N.set([kn.getX(k)*127,kn.getY(k)*127,kn.getZ(k)*127],q*4);B[q*4]=14;W[q*4]=255;A[q*4]=255;A[q*4+1]=kn.getX(k)>.5?215:200}
    for(let k=0;k<ti;k++)I[Y.i.length+k]=n+kt.index.getX(k);
    g3.setAttribute('position',new T.BufferAttribute(P,3));g3.setAttribute('normal',new T.BufferAttribute(N,4,true));g3.setAttribute('aU',new T.BufferAttribute(U,2,true));g3.setAttribute('aB',new T.BufferAttribute(B,4));g3.setAttribute('aW',new T.BufferAttribute(W,4,true));g3.setAttribute('aA',new T.BufferAttribute(A,4,true));g3.setIndex(new T.BufferAttribute(I,1));
    g.geo=g3;g.telBas=n;
    {const q=Z.n;for(let k=0;k<q;k++){const e=(m*VS*VG+k*3)*4;fv.set([Z.p[k]/14000,Z.p[q+k]/14000,Z.p[2*q+k]/14000,Z.ao[k]/255, Z.nr[k]/127,Z.nr[q+k]/127,Z.nr[2*q+k]/127,Z.m[k], Z.u[k]/65535,Z.u[q+k]/65535,Z.b[k]+Z.b[q+k]*32+Z.b[2*q+k]*1024,Math.round(Z.w[k])+Math.round(Z.w[q+k])*256],e)}
     fi.fill(0,m*IS*IG,(m+1)*IS*IG);for(let k=0;k<Z.i.length;k++)fi[m*IS*IG+k]=Z.i[k];FI=Math.max(FI,Z.i.length)}
    govde[m]=g}));
  const dt=(d,w,h,f)=>{const t=new T.DataTexture(d,w,h,f,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
  UN.uFV.value=dt(fv,VG,VS*J.length,T.RGBAFormat);UN.uFI.value=dt(fi,IG,IS*J.length,T.RedFormat);KM=UN.uKm.value=dt(new Float32Array(SG*NK*4),SG,NK,T.RGBAFormat)}

/* ---------- dokular: kişi başına bir sayfa → iki katmanlı doku (renk+ten/saç saydamlığı, kabartma+giysi maskesi) ---------- */
async function dokular(){const n=14,R=new Uint8Array(AW*AH*4*n),W2=AW/2,H2=AH/2,N=new Uint8Array(W2*H2*4*n),c=document.createElement('canvas');c.width=AW;c.height=1360;const x=c.getContext('2d',{willReadFrequently:true});
  const isle=async m=>{const i=await resim('k'+String(m).padStart(2,'0')+'.jpg');if(i.decode)await Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,document.hidden?0:1500))]);/* arka plandaki sekmede decode hiç bitmez */x.drawImage(i,0,0);const d=x.getImageData(0,0,AW,1360).data,a=m*AW*AH*4,b=m*W2*H2*4;
    R.set(d.subarray(0,AW*AH*4),a);for(let y=0;y<AH;y++)for(let q=0;q<AW;q++){const e=(y*AW+q)*4;R[a+e+3]=q>=640&&y>=400?d[((1056+y-400)*AW+q-640)*4]:d[((AH+(y>>1))*AW+W2+(q>>1))*4+2]}
    for(let y=0;y<H2;y++)for(let q=0;q<W2;q++){const e=(y*W2+q)*4+b,s=((AH+y)*AW+q)*4;N[e]=d[s];N[e+1]=d[s+1];N[e+2]=d[s+W2*4];N[e+3]=d[s+W2*4+1]}i.src=''};
  let sr=0;const isci=async()=>{while(sr<n)await isle(sr++)};await Promise.all([isci(),isci(),isci(),isci()]); // aynı anda en çok dört resim açık kalsın (bellek)

  c.width=c.height=1;const yap=(d,w,h,srgb)=>{const t=new T.DataArrayTexture(d,w,h,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;if(srgb)t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.unpackAlignment=4;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.image.data=null;t.source.dataReady=false};return t}; // ekran kartına geçince ana bellekteki kopya bırakılır
  UN.uKR.value=yap(R,AW,AH,1);UN.uKN.value=yap(N,W2,H2,0)}

/* ---------- gölgelendirici (li: gece dolgu ışığı, lamba yönü, far; far ve vitrin önünde yüzler patlamasın diye üstten kısılır) ---------- */
const ORTV=`uniform highp sampler2D uKm,uFV,uFI;attribute float iR;varying vec2 vKU;varying vec4 vK;varying vec3 vId,vIr;
void isikAl(int r){vId=vec3(texelFetch(uKm,ivec2(72,r),0).w,texelFetch(uKm,ivec2(73,r),0).w,texelFetch(uKm,ivec2(74,r),0).w);vIr=vec3(texelFetch(uKm,ivec2(75,r),0).w,texelFetch(uKm,ivec2(76,r),0).w,texelFetch(uKm,ivec2(77,r),0).w);}
void deri(inout vec3 p,inout vec3 n,vec4 b,vec4 w){int r=int(iR+.5);vec4 A=vec4(0.),B=A,C=A;for(int i=0;i<4;i++){if(w[i]>.001){int k=int(b[i]+.5)*3;A+=w[i]*texelFetch(uKm,ivec2(k,r),0);B+=w[i]*texelFetch(uKm,ivec2(k+1,r),0);C+=w[i]*texelFetch(uKm,ivec2(k+2,r),0);}}
 vec4 q=vec4(p,1.);p=vec3(dot(A,q),dot(B,q),dot(C,q));n=normalize(vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n)));}
`,YAKIN=ORTV+`attribute vec2 aU;attribute vec4 aB,aW,aA;
void insan(out vec3 p,inout vec3 n){vec4 q=texelFetch(uKm,ivec2(78,int(iR+.5)),0);p=position;n=normal;vKU=aU;vK=vec4(q.x,aA.x,aA.y*5.1,iR);
 if(aA.y>.7){vec4 e=texelFetch(uKm,ivec2(79,int(iR+.5)),0);if(q.y<.5){p=vec3(0.,-9.,0.);return;}vec4 t=texelFetch(uKm,ivec2(80,int(iR+.5)),0);if(q.y>1.5)vK.z=4.;p+=2.*cross(t.xyz,cross(t.xyz,p)+t.w*p)+e.xyz;n+=2.*cross(t.xyz,cross(t.xyz,n)+t.w*n);}
 deri(p,n,aB,aW);}`,UZAK=ORTV+`
void insan(out vec3 p,inout vec3 n){vec4 q=texelFetch(uKm,ivec2(78,int(iR+.5)),0);int m=int(q.x+.5),v=int(position.x+.5),k=int(texelFetch(uFI,ivec2(v%${IG},m*${IS}+v/${IG}),0).r+.5)*3;
 ivec2 u=ivec2(k%${VG},m*${VS}+k/${VG});vec4 a=texelFetch(uFV,u,0),b=texelFetch(uFV,u+ivec2(1,0),0),c=texelFetch(uFV,u+ivec2(2,0),0);
 p=a.xyz;n=b.xyz;vKU=c.xy;vK=vec4(q.x,a.w,b.w,iR);float w1=floor(c.w/256.),w0=c.w-w1*256.,z=c.z,b2=floor(z/1024.);z-=b2*1024.;float b1=floor(z/32.);
 deri(p,n,vec4(z-b1*32.,b1,b2,0.),vec4(w0,w1,255.-w0-w1,0.)/255.);}`;
const FH=`uniform highp sampler2D uKm;uniform mediump sampler2DArray uKR,uKN;varying vec2 vKU;varying vec4 vK;varying vec3 vId,vIr;vec4 kA;float kT,kS,kG,kH;
vec3 boya(vec3 c,int k){int r=int(vK.w+.5);return max(vec3(dot(c,texelFetch(uKm,ivec2(k,r),0).xyz),dot(c,texelFetch(uKm,ivec2(k+1,r),0).xyz),dot(c,texelFetch(uKm,ivec2(k+2,r),0).xyz)),vec3(0.));}`;
const malz=(vh,kab)=>{const m=mal({roughness:.8,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true},{u:UN,vh,vn:'vec3 iP;insan(iP,objectNormal);isikAl(int(iR+.5));',v:'transformed=iP;',fh:FH,
  alb:`{float L=floor(vK.x+.5);vec4 kc=texture(uKR,vec3(vKU,L));kA=texture(uKN,vec3(vKU,L));kS=step(1.5,vK.z);kT=kS>.5?0.:kc.a;kG=kS>.5?0.:clamp(kA.b+kA.a,0.,1.);vec3 c=kc.rgb;
if(kS<.5){if(kA.b>.02)c=mix(c,boya(c,72),kA.b);if(kA.a>.02)c=mix(c,boya(c,75),kA.a);}else c*=1.12;
vec4 e=texelFetch(uKm,ivec2(78,int(vK.w+.5)),0);c*=mix(vec3(1.),e.z*vec3(.97,1.01,1.05),kT);diffuseColor.a=kS>.5?kc.a:1.;if(vK.z>3.){c=vec3(.03,.032,.036);kT=0.;kS=0.;kG=0.;diffuseColor.a=1.;}diffuseColor.rgb=c;}`,
  ro:'{float kB=step(.5,vK.z)*step(vK.z,1.5);kH=max(kS,kB*(1.-kT)*(1.-kG));roughnessFactor=kH>.5?.72:mix(mix(.5,.88,kG),.56,kT);vec2 q=(vKU*vec2(1024.,704.)-vec2(640.,0.))/vec2(384.,400.);if(kB>.5&&q.x>.19&&q.x<.36&&q.y>.86)roughnessFactor=.12;if(vK.z>3.)roughnessFactor=.12;}',
  no:`if(kS>.5){normal=normalize(vNormal);if(dot(normal,normalize(vViewPosition))<-.25)normal=-normal;}${kab?`else if(vK.z<3.){vec3 kn=vec3(kA.xy*2.-1.,0.);kn.xy*=1.15;kn.z=sqrt(max(.05,1.-dot(kn.xy,kn.xy)));vec2 ku=vec2(vKU.x,-vKU.y);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(ku),s1=dFdy(ku);vec3 a=cross(q1,normal),b=cross(normal,q0),t=a*s0.x+b*s1.x,u=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(u,u));float k=d==0.?0.:inversesqrt(d);normal=normalize(t*k*kn.x+u*k*kn.y+normal*kn.z);}`:''}`,
  li:`if(vK.z>4.15)reflectedLight.indirectDiffuse+=vec3(.22,.34,.5)*(.5+.5*uNight);{float o=vK.y;vec3 nD=inverseTransformDirection(normal,viewMatrix);
reflectedLight.indirectDiffuse+=uNight*vec3(.1,.105,.135)*(.75+.25*nD.y)*material.diffuseColor;
if(uLmK>.01){float n2=clamp(dot(nD,vId)*.62+.38,0.,1.);vec3 lr=vIr*uLmK;lr=mix(lr,vec3(dot(lr,vec3(.33))),.35*kT);reflectedLight.indirectDiffuse+=lr*n2*n2*.95*material.diffuseColor;}
if(uFar.z>.01){vec2 q=wP.xz-uCar.xz;float a=dot(q,uFar.xy),b=abs(q.x*uFar.y-q.y*uFar.x);if(a>.5&&a<90.)reflectedLight.indirectDiffuse+=vec3(1.,.95,.86)*uFar.z*1.15*smoothstep(1.,5.,a)*exp(-a*.045)*(1.-smoothstep(a*.12+.7,a*.36+2.4,b))*clamp(-dot(nD.xz,uFar.xy)*1.1+.08,0.,1.)*mix(1.,.55,smoothstep(1.2,1.9,wP.y-uCar.y))*material.diffuseColor;}
{float y=dot(reflectedLight.indirectDiffuse,vec3(.3333)),k=max(y-.2,0.)*uNight;reflectedLight.indirectDiffuse*=(y-k+k/(1.+k*3.2)+.0001)/(y+.0001);}
reflectedLight.indirectDiffuse*=mix(.12,1.,o);reflectedLight.indirectSpecular*=o*o*mix(mix(.75,.5,kG),.28,kH);reflectedLight.directSpecular*=mix(1.,.55,kH);reflectedLight.directDiffuse*=mix(.7,1.,o);reflectedLight.directDiffuse*=mix(vec3(1.),vec3(.93,1.,1.1),kT*(1.-uNight));
#if NUM_DIR_LIGHTS>0
float nl=dot(normal,directLight.direction),w=max(smoothstep(-.4,1.05,nl)-clamp(nl,0.,1.),0.);reflectedLight.directDiffuse+=directLight.color*w*vec3(.5,.24,.17)*kT*material.diffuseColor*RECIPROCAL_PI*2.6;reflectedLight.directSpecular*=mix(1.,.6,kT);
#endif
}`});m.side=T.DoubleSide;return m};
export let malY,malU,uzakGeo;const derin=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
derin.onBeforeCompile=s=>{Object.assign(s.uniforms,UN);s.vertexShader=s.vertexShader.replace('#include <common>',()=>'#include <common>\n'+UZAK).replace('#include <begin_vertex>','vec3 transformed,iN=vec3(0.,1.,0.);insan(transformed,iN);')};
export {derin};
export async function yukle(){ren.domElement.addEventListener('webglcontextrestored',()=>dokular().catch(e=>console.warn('insan dokusu:',e.message)));if(typeof DecompressionStream==='undefined')throw new Error('DecompressionStream yok');await Promise.all([hareketler(),govdeler(),dokular()]);
  malY=malz(YAKIN,1);malU=malz(UZAK,0);uzakGeo=new T.BufferGeometry;const p=new Float32Array(FI*3);for(let i=0;i<FI;i++)p[i*3]=i;uzakGeo.setAttribute('position',new T.BufferAttribute(p,3));uzakGeo.setAttribute('normal',new T.BufferAttribute(new Int8Array(FI*4),4,true))}
