/* Kayıp Albüm – çekirdek: çizici, ortak ışık değişkenleri, gökyüzü, sis, yansımalar, son işlem */
import * as T from 'three';
export {T};
export const PI=Math.PI,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,$=i=>document.getElementById(i);
export const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let sd=20261231;
export const tohum=s=>{sd=s},rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)];
export const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const tex=(c,o={})=>{const t=new T.CanvasTexture(c);if(o.srgb!==0)t.colorSpace=T.SRGBColorSpace;t.anisotropy=o.an||8;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};

/* ---------- çizici ---------- */
export const ren=new T.WebGLRenderer({canvas:$('c'),antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
ren.autoClear=false;ren.info.autoReset=false;ren.toneMapping=T.NoToneMapping;
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
export const sc=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.25,2600);

/* Ortak değişkenler: bütün malzemeler aynı nesneyi paylaşır */
export const LW=480; // ışık haritasının kapladığı kenar (m)
export const U={uSunD:{value:new T.Vector3(-1,.4,0)},uSunC:{value:new T.Color},uHor:{value:new T.Color},uMid:{value:new T.Color},uTop:{value:new T.Color},
  uNight:{value:0},uWet:{value:0},uT:{value:0},uLM:{value:null},uLmB:{value:new T.Vector4(0,0,LW,.2)},uLmK:{value:0},uHaz:{value:new T.Vector3(.0011,.014,.5)},uNz:{value:null},
  uRefl:{value:null},uReflM:{value:new T.Matrix4},uReflK:{value:0},uProbe:{value:null},uProbeK:{value:0},uCar:{value:new T.Vector3},uFar:{value:new T.Vector3(0,1,0)},uBnc:{value:new T.Color(0,0,0)},
  uHor2:{value:new T.Color},uGH:{value:null},uKal:{value:2},
  uFa:{value:null},uFb:{value:null},uFaC:{value:new T.Vector4},uFbC:{value:new T.Vector4},uFk:{value:new T.Vector3(0,0,1)}};/* uFa,uFb gerçek 360° sokak fotoğrafları, uFaC çekildiği yer + bakış yönü, uFk (b payı, güç, parlaklık) */// uLmB ışık haritasının ortası (x,z), kenarı (m), yükseldikçe sönmesi; uHor2 güneşin karşı ufku, uGH şehir yükseklikleri (R uzak gölge tavanı, G çevre yüksekliği), uKal görüntü kademesi

/* ---------- fotoğraf dokuları (Poly Haven, CC0) ----------
   doku/AD.webp: renk (köşe karartması işlenmiş) · doku/AD_n.webp: gri 2x2 karo = normal x, normal y / pürüz, yükseklik (kayıplı sıkıştırma normali bozmasın diye renk kanalı kullanılmaz).
   Dosya inmezse 1x1 düz renk kalır, oyun eski görünüşe yakın çalışır. DOKU.x renk, DOKU.xN: rg normal, b pürüz, a yükseklik */
const duzT=(r,g,b,a,srgb)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,a]),1,1);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
/* yükleme çubuğunun bas–son arası, inen dosya sayısıyla ilerler (o aşama geçtiyse dokunmaz) */
export const cubuk=(bas,son,top,m)=>{let b=0;return v=>{b++;const e=document.getElementById('yuk'),u=e?.querySelector('u'),p=e?.querySelector('p'),s=u?parseFloat(u.style.transform.slice(7))||0:0;if(s>=bas-.001&&s<son){u.style.transform=`scaleX(${(bas+(son-bas)*Math.min(1,b/top)).toFixed(3)})`;p.textContent=m}return v}};
const dokuI=cubuk(.22,.45,14,'Yollar ve duvarlar geliyor');
/* dosya indirme: bağlantı koparsa ya da takılırsa birkaç kez yeniden dener. tur: blob, json, arrayBuffer */
export async function indir(u,tur,kez=3,oncelik='auto'){for(let i=1;;i++){const k=new AbortController,z=setTimeout(()=>k.abort(),45000);try{const r=await fetch(u,{signal:k.signal,priority:oncelik});if(!r.ok)throw Object.assign(new Error(u+' '+r.status),{yok:r.status>=400&&r.status<500});return await r[tur]()}catch(e){if(i>=kez||e.yok)throw e}finally{clearTimeout(z)}await new Promise(r=>setTimeout(r,700*i*i))}}
export const DOKU={};for(const [k,r,g,b] of[['asfalt',134,129,126],['catlak',90,90,85],['siva',171,163,160],['tugla',168,113,82],['kaldirim',124,113,99],['arnavut',78,73,64],['kum',145,126,97]]){DOKU[k]={value:duzT(r,g,b,255,1)};DOKU[k+'N']={value:duzT(128,128,215,128)}}
DOKU.vitrin={value:duzT(70,58,46,0,1)};// dükkân vitrinleri: üst yarı arka duvarlar, alt yarı saydam ön sergiler (8 tür)
let sira=Promise.resolve();// dosyalar birlikte iner ama tek tek çözülür: hepsi aynı anda açılırsa iPad'de bellek sıçrar
export const dokular=Promise.allSettled(Object.keys(DOKU).map(async k=>{const nor=k.endsWith('N'),u=new URL('../doku/'+(nor?k.slice(0,-1)+'_n':k)+'.webp',import.meta.url);
  const b=dokuI(await indir(u,'blob',3,'low')),once=sira;let birak;sira=new Promise(r=>{birak=r});await once;try{let I;try{I=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})}catch(e){I=await createImageBitmap(b)}
  let t;if(nor){const w=I.width/2,h=I.height/2,c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(I,0,0);I.close?.();const p=x.getImageData(0,0,w*2,h*2).data,o=new Uint8Array(w*h*4);c.width=c.height=1;
    for(let j=0,q=0;j<h;j++)for(let i=0;i<w;i++,q+=4){const a=(j*w*2+i)*4,e=((j+h)*w*2+i)*4;o[q]=p[a];o[q+1]=p[a+w*4];o[q+2]=p[e];o[q+3]=p[e+w*4]}
    t=new T.DataTexture(o,w,h)}else{t=new T.Texture(I);t.colorSpace=T.SRGBColorSpace;t.flipY=false}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=nor?4:8;t.needsUpdate=true;const e=DOKU[k].value;DOKU[k].value=t;ren.initTexture(t);e.dispose()}finally{birak()}})).then(r=>{const h=r.filter(q=>q.status==='rejected');if(h.length)console.warn('doku inmedi, düz renk kullanılıyor:',h.map(q=>q.reason?.message).join(', '))});

/* tekrar eden gürültü dokusu: R ince tane, G bulut, B çatlak, A ikinci bulut */
U.uNz.value=(()=>{const N=256,d=new Uint8Array(N*N*4);tohum(7);
  const ag=(s)=>{const a=new Float32Array(s*s);for(let i=0;i<s*s;i++)a[i]=rnd();return a};
  const vn=(a,s,x,y)=>{x=x/N*s;y=y/N*s;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(p,r)=>a[((r+s)%s)*s+((p+s)%s)];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)};
  const F=[4,8,16,32,64].map(ag),G=[3,7,13,29,61].map(ag),K=64,k1=ag(128);
  const pt=[];for(let i=0;i<26;i++)pt.push([rnd()*N,rnd()*N]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let f=0,g=0,w=.5;for(let k=0;k<5;k++){f+=w*vn(F[k],[4,8,16,32,64][k],x,y);g+=w*vn(G[k],[3,7,13,29,61][k],x,y);w*=.5}
    let m1=1e9,m2=1e9;for(const p of pt){let dx=Math.abs(p[0]-x-14*(f-.5)*2),dy=Math.abs(p[1]-y-14*(g-.5)*2);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);const q=dx*dx+dy*dy;if(q<m1){m2=m1;m1=q}else if(q<m2)m2=q}
    const i=(y*N+x)*4;d[i]=255*(.55*vn(k1,128,x,y)+.45*rnd());d[i+1]=255*clamp((f-.16)*1.45,0,1);d[i+2]=255*clamp(1-(Math.sqrt(m2)-Math.sqrt(m1))/2.2,0,1);d[i+3]=255*clamp((g-.16)*1.45,0,1)}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();

/* dalga / asfalt için normal haritası */
export const dalga=(()=>{const N=256,a=new Float32Array(N*N);tohum(11);for(let k=0;k<30;k++){const u=Math.round(rr(-10,10)),v=Math.round(rr(-10,10))||1,p=rr(0,7),m=1/(1+Math.hypot(u,v));for(let y=0;y<N;y++)for(let x=0;x<N;x++)a[y*N+x]+=Math.sin((x*u+y*v)/N*2*PI+p)*m}
  const d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=a[j*N+(i+1)%N]-a[j*N+(i+N-1)%N],Y=a[((j+1)%N)*N+i]-a[((j+N-1)%N)*N+i],q=(j*N+i)*4;d[q]=clamp(128-X*620,0,255);d[q+1]=clamp(128-Y*620,0,255);d[q+2]=255;d[q+3]=255}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();

/* ince tane: asfalt, beton, kum için normal haritası */
export const tane=(()=>{const N=256,h=new Float32Array(N*N);tohum(21);for(let i=0;i<N*N;i++)h[i]=rnd();const y=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let q=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)q+=h[((j+b+N)%N)*N+(i+a+N)%N]*(a&&b?1:a||b?2:4);y[j*N+i]=q/16}
  const d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=y[j*N+(i+1)%N]-y[j*N+(i+N-1)%N],Y=y[((j+1)%N)*N+i]-y[((j+N-1)%N)*N+i],q=(j*N+i)*4;d[q]=clamp(128-X*330,0,255);d[q+1]=clamp(128-Y*330,0,255);d[q+2]=y[j*N+i]*255;d[q+3]=255}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();

/* ---------- ortak GLSL ---------- */
export const ORT=`uniform vec3 uSunD,uSunC,uHor,uHor2,uMid,uTop,uHaz,uCar,uFar,uBnc;uniform vec4 uLmB;uniform float uNight,uWet,uT,uLmK,uKal;uniform sampler2D uLM,uNz,uGH;
/* sayı olmayan (NaN) ya da sonsuz değer kareye girerse parlama ve küçültme zinciri onu büyük siyah/beyaz bloklara yayar; Metal'de max/min bunu güvenle elemez, bitlerine bakılır */
/* gerçek sokak fotoğrafı: yüzey, fotoğrafın çekildiği noktadan görüldüğü renge boyanır (bursa-foto.js) */
uniform sampler2D uFa,uFb;uniform vec4 uFaC,uFbC;uniform vec3 uFk;
vec3 fot1(sampler2D t,vec4 c,vec3 d){return textureLod(t,vec2((atan(d.x,-d.z)-c.w)*.15915494+.5,.5-asin(clamp(d.y/length(d),-1.,1.))*.31830989),0.).rgb;}
/* y0..y1: fotoğrafın çekildiği yerden bu uzaklıkta (m) başlar ve tamamlanır; yakındaki yer oyunun kendi görüntüsünde kalır (yere yatık açıda fotoğraf sünüyor) */
vec3 foto(vec3 c,vec3 p,float y0,float y1){if(uFk.y<.004)return y0<-6.&&uFk.x>.5?uFaC.rgb:c;/* derinlikli kipte yol: fotoğraftaki asfaltın rengi (kabuktaki boşlukların dolgusu) */vec3 d=p-uFaC.xyz;float k=uFk.y*smoothstep(y0,y1,length(d.xz));if(k<.004)return c;vec3 a=fot1(uFa,uFaC,d);if(uFk.x>.004)a=mix(a,fot1(uFb,uFbC,p-uFbC.xyz),uFk.x);return mix(c,a*uFk.z,k);}
vec3 fotoG(vec3 c,vec3 v){if(uFk.y<.004)return c;vec3 a=fot1(uFa,uFaC,v);if(uFk.x>.004)a=mix(a,fot1(uFb,uFbC,v),uFk.x);return mix(c,a*uFk.z,uFk.y);}
vec4 temiz(vec4 c){return clamp(mix(c,vec4(0.),greaterThan(floatBitsToUint(c)&0x7fffffffu,uvec4(0x7f800000u))),-4e3,4e3);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 ufuk(vec3 v){return mix(uHor2,uHor,smoothstep(-.7,1.,dot(normalize(v.xz+1e-5),normalize(uSunD.xz+1e-5))));}
vec3 haze(vec3 c,vec3 v,float L){float dy=v.y*L*uHaz.y;float k=abs(dy)<.001?1.:(1.-exp(-dy))/dy;float a=1.-exp(-L*uHaz.x*exp(-max(cameraPosition.y,0.)*uHaz.y)*k);
  float s=max(dot(v,uSunD),0.);vec3 h=mix(ufuk(v),uMid,clamp(v.y*1.6+.12,0.,.7))+uSunC*pow(s,7.)*uHaz.z;return mix(c,h,clamp(a,0.,.97));}
/* uzaktaki güneş gölgesi (1 = güneşte) ve gökyüzü açıklığı: yükseklik haritasından tek okuma */
float uzakG(vec3 p,vec3 n){vec2 s=normalize(uSunD.xz+1e-5),q=p.xz+n.xz*.9+s*.7;vec2 u=q/${LW.toFixed(1)}+.5;if(max(abs(u.x-.5),abs(u.y-.5))>.497)return 1.;return 1.-smoothstep(.1,.9,textureLod(uGH,u,0.).r-p.y-.35-max(n.y,0.)*.35);}
float acik(vec3 p,vec3 n){vec2 u=(p.xz+n.xz*9.)/${LW.toFixed(1)}+.5;if(max(abs(u.x-.5),abs(u.y-.5))>.497)return 1.;float h=max(textureLod(uGH,u,0.).g-max(p.y,0.),0.);return mix(1.,.36,smoothstep(0.,26.,h))*mix(.8,1.,clamp(n.y*.5+.5+p.y*.05,0.,1.));}
vec3 lmap(vec3 p){vec2 u=(p.xz-uLmB.xy)/uLmB.z+.5;vec3 l=texture2D(uLM,clamp(u,.002,.998)).rgb;l*=l*2.4;float lp=max(l.r,max(l.g,l.b));l*=uLmK*exp(-max(p.y-.4,0.)*uLmB.w)*mix(.36,1.,smoothstep(.1,1.7,lp));l+=vec3(.018,.036,.08)*uNight;
 vec2 q=p.xz-uCar.xz;float a=dot(q,uFar.xy);if(uFar.z>.01&&a>.5&&a<140.){float b=abs(q.x*uFar.y-q.y*uFar.x);l+=vec3(1.,.94,.82)*uFar.z*smoothstep(1.,7.,a)*exp(-a*.055)*(1.-smoothstep(a*.12+.5,a*.34+2.2,b))*exp(-max(p.y-uCar.y-1.2-a*.09,0.)*.55);}
 if(uFar.z>.01&&dot(q,q)<90.){float b=q.x*uFar.y-q.y*uFar.x;vec2 k=vec2(b*.6,(a+3.2)*.6);l+=uFar.z*(vec3(1.,.055,.045)*(.14+.2*uWet)*exp(-dot(k,k))+vec3(.5,.47,.44)*.085*exp(-dot(q,q)*.05))*exp(-max(p.y-uCar.y-.5,0.)*1.2);}return l;}
`;
/* güneş gölgesi: yakında gölge haritası, kutunun dışında yükseklik haritası */
const GOLGE=`
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
float gT(sampler2D m,vec2 u,float z){return step(z,unpackRGBAToDepth(textureLod(m,u,0.)));}
float golgeB(sampler2D m,vec2 sz,float bias,vec4 c,vec3 p,vec3 n){
#ifndef DOUBLE_SIDED
 if(dot(n,uSunD)<-.12)return 0.;// güneşe sırtını dönen yüzde gölge aranmaz
#endif
 c.xyz/=c.w;vec2 e=abs(c.xy-.5)*2.;float k=smoothstep(.88,.99,max(e.x,e.y)),s=1.;if(c.z>1.)k=1.;
 if(k<.999){float z=c.z+bias;vec2 t=1./sz,q=c.xy*sz-.5,f=fract(q);q=(floor(q)+.5)*t;
  if(uKal<0.)s=gT(m,c.xy,z);
  // tam ağırlıklı 3x3 piksellik kutu: önce köşeler ve orta okunur, hepsi aynıysa (tam güneş ya da tam gölge) kalan 8 okuma atlanır
  else{vec4 a=vec4(gT(m,q-t,z),gT(m,q+vec2(2.,-1.)*t,z),gT(m,q+vec2(-1.,2.)*t,z),gT(m,q+2.*t,z));float o=gT(m,q,z)+gT(m,q+vec2(t.x,0.),z)+gT(m,q+vec2(0.,t.y),z)+gT(m,q+t,z);s=dot(a,vec4(1.))+o;
   if(s<.5)s=0.;else if(s>7.5)s=1.;else{vec2 h=1.-f;s=(o+dot(a,vec4(h.x*h.y,f.x*h.y,h.x*f.y,f.x*f.y))+(gT(m,q+vec2(0.,-1.)*t,z)+gT(m,q+vec2(1.,-1.)*t,z))*h.y+(gT(m,q+vec2(0.,2.)*t,z)+gT(m,q+vec2(1.,2.)*t,z))*f.y+(gT(m,q+vec2(-1.,0.)*t,z)+gT(m,q+vec2(-1.,1.)*t,z))*h.x+(gT(m,q+vec2(2.,0.)*t,z)+gT(m,q+vec2(2.,1.)*t,z))*f.x)/9.;}}}
 if(k>.001)s=mix(s,uzakG(p,n),k);return s;}
#endif
`;
const ISIKP=T.ShaderChunk.lights_fragment_begin.replace(/getShadow\(\s*directionalShadowMap\[ i \][^;]*?vDirectionalShadowCoord\[ i \]\s*\)/,'golgeB(directionalShadowMap[i],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowBias,vDirectionalShadowCoord[i],wP,nW)');
if(!ISIKP.includes('golgeB'))console.warn('gölge parçası bulunamadı');
let mk=0;const mAd=new Map,malK=o=>{if(o.son)return'm'+(mk++);const k=JSON.stringify([o.C?.name,o.lm,...['vh','vn','v','fh','f0','alb','ro','me','no','em','map','li','out','foto'].map(q=>o[q]||0)]);let n=mAd.get(k);if(!n)mAd.set(k,n='m'+(mk++));return n};// kodu aynı olan malzemeler aynı programı paylaşır: açılışta daha az derleme
/* Malzeme üreticisi: three malzemesine sis, gece ışığı ve parça kodları ekler */
export function mal(p,o={}){const m=new(o.C||T.MeshStandardMaterial)(p),key=malK(o);
  const der=m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);let v=s.vertexShader,f=s.fragmentShader;
    const R=(src,a,b)=>{const k='#include <'+a+'>';if(!src.includes(k))console.warn(key,'eksik parça',a);return src.replace(k,()=>b.replace('@',k))};
    v=R(v,'common','@\nuniform float uT;\n'+(o.vh||''));if(o.vn)v=R(v,'beginnormal_vertex','@\n'+o.vn);if(o.v)v=R(v,'begin_vertex','@\n'+o.v);
    f=R(f,'common','@\n'+ORT+(o.fh||''));f=R(f,'shadowmap_pars_fragment','@\n'+GOLGE);f=f.replace('#include <lights_fragment_begin>',()=>ISIKP);
    f=R(f,'clipping_planes_fragment','vec3 wD=(vec4(-vViewPosition,0.)*viewMatrix).xyz,wP=cameraPosition+wD;float wL=length(wD);vec3 wV=wD/wL,nW=inverseTransformDirection(normalize(vNormal),viewMatrix);\n'+(o.f0||''));
    if(o.alb)f=R(f,'color_fragment','@\n'+o.alb);if(o.ro)f=R(f,'roughnessmap_fragment','@\n'+o.ro);if(o.me)f=R(f,'metalnessmap_fragment','@\n'+o.me);
    if(o.no)f=R(f,'normal_fragment_maps','@\n'+o.no);if(o.em)f=R(f,'emissivemap_fragment','@\n'+o.em);if(o.map)f=R(f,'lights_fragment_maps','@\n'+o.map);
    f=R(f,'lights_fragment_end','@\n{float gA0=acik(wP,nW);reflectedLight.indirectDiffuse*=gA0;reflectedLight.indirectDiffuse+=uBnc*(1.02-gA0)*(.62-.42*dot(nW.xz,normalize(uSunD.xz+1e-5)))*material.diffuseColor;reflectedLight.indirectSpecular*=mix(.45,1.,gA0);}\n'+(o.lm===0?'':'reflectedLight.indirectDiffuse+=lmap(wP)*material.diffuseColor*(.62+.38*nW.y);\n')+(o.li||''));
    if(o.out)f=R(f,'opaque_fragment',o.out+'\n@');f=R(f,'fog_fragment','gl_FragColor.rgb=haze(gl_FragColor.rgb,wV,wL);\n'+(o.foto?'gl_FragColor.rgb=foto(gl_FragColor.rgb,wP,'+o.foto+');\n':'')+'gl_FragColor=temiz(gl_FragColor);');
    if(o.son){const t=o.son({v,f});v=t.v;f=t.f}
    s.vertexShader=v;s.fragmentShader=f;m.userData.sh=s};
  m.customProgramCacheKey=()=>m.onBeforeCompile===der?key:key+m.uuid;// başka modül derlemeye ek yaptıysa program paylaşılmaz
  return m}
/* Kendi ışığıyla parlayan malzeme (neon, lamba, yıldız) */
export const isik=(o={})=>new T.ShaderMaterial({uniforms:{...U,k:{value:o.k??1},gun:{value:o.gun??.35},...(o.u||{})},vertexColors:true,side:o.side??T.FrontSide,transparent:!!o.tr,depthWrite:!o.tr,blending:o.tr?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`varying vec3 vc,vw;varying vec2 vUv;uniform float uT;${o.vh||''}
void main(){vUv=uv;vc=color;
#ifdef USE_INSTANCING_COLOR
vc*=instanceColor;
#endif
vec4 p=vec4(position,1.);${o.v||''}
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;vw=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:ORT+`varying vec3 vc,vw;varying vec2 vUv;uniform float k,gun;${o.fh||''}
void main(){vec3 c=vc*k*mix(gun,1.,uNight);float a=1.;${o.f||''}
vec3 d=vw-cameraPosition;float L=length(d);${o.tr?'gl_FragColor=vec4(c*exp(-L*uHaz.x*.8),a);':'gl_FragColor=temiz(vec4(haze(c,d/L,L*.75),a));'}}`});

/* ---------- gökyüzü ---------- */
const uSunG={value:1};// güneşin yere düşen gücü: alttan yansıyan ışığın rengi için
const skyF=ORT+`varying vec3 d;uniform float env,uSunG;
float fb(vec2 p){return texture2D(uNz,p).g*.5+texture2D(uNz,p*2.13+.31).a*.27+texture2D(uNz,p*4.7+.7).g*.15+texture2D(uNz,p*11.3+.2).a*.08;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 uf=ufuk(v);
vec3 c=mix(uf,uMid,smoothstep(0.,.2,y));c=mix(c,uTop,smoothstep(.08,.62,y));
float s=max(dot(v,uSunD),0.);float g=1.-uNight*.9;
c+=uSunC*(pow(s,5.)*(.05+uHaz.z*.75)+pow(s,40.)*.2+pow(s,420.)*.8)*g*(env>.5?.5:1.);
c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.22,.98,.7),clamp(max(uHaz.z-.12,0.)*2.8*s*s*s*(1.-uNight*.5),0.,.6));
float disk=smoothstep(.99955,.9998,s);
vec2 st=v.xz/(v.y+.35)*190.;vec2 sg=floor(st);float sr=h21(sg);
if(v.y>.02&&env<.5)c+=step(.991,sr)*(1.-smoothstep(.03,.1+.2*fract(sr*7919.),length(fract(st)-.5)))*smoothstep(.5,1.,uNight)*(.5+1.6*h21(sg+7.))*smoothstep(.04,.3,v.y);
c+=uSunC*disk*mix(26.,3.2,uNight)*(env>.5?0.:1.)*(1.-smoothstep(.0,.02,-v.y));
if(v.y>.005){vec2 q=v.xz/(v.y+.14)*.075+vec2(uT*.0003,0.);
 // yüksek ince bulut
 vec2 ti=vec2(q.x*.35+q.y*.12,q.y*1.5-q.x*.3);float ci=smoothstep(.42,.86,texture2D(uNz,ti+.2).a*.6+texture2D(uNz,ti*vec2(2.1,4.3)+.4).g*.4)*smoothstep(.06,.4,v.y);
 c=mix(c,mix(uf,uMid,.25)*1.12+uSunC*(.05+.3*pow(s,8.))*g,ci*.42*(1.-uNight*.7));
 // küme bulutlar: altı gölgeli, güneşe bakan kenarı parlak
 float n=fb(q),n2=fb(q+uSunD.xz*.011),n3=texture2D(uNz,q*.31+.5).g;n+=(texture2D(uNz,q*23.).g-.5)*.05;float es=mix(.565,.43,n3);
 float k=smoothstep(es,es+.1,n)*smoothstep(.015,.14,v.y),kal=smoothstep(es+.03,es+.26,n),li=clamp((n-n2)*8.+.55,0.,1.);
 vec3 a=mix(uf*.95+uSunC*.1*g,uMid*.55+uTop*.3+vec3(.05)*g,kal*(1.-li*.75));a+=uSunC*(.12*li+.9*pow(s,10.)*(1.-kal)+.25*pow(s,3.)*li)*g;a=mix(a,uTop*1.6+uHor*.12,uNight*.75);
 c=mix(c,a,k*mix(.9,.5,uNight));}
if(env>.5&&v.y<0.){vec3 gr=mix(vec3(.19,.17,.15)*(uSunC*uSunG*.32+uMid*.6),vec3(.012,.012,.02)+uHor*.12,uNight);c=mix(mix(uf,gr,.6),gr,(1.-smoothstep(-.1,0.,v.y)));}
if(env>.5&&uNight>.3&&v.y>-.03&&v.y<.62){// geceleri parlak yüzeylerde şehrin ışıkları: lamba ve vitrin kuşağı, üstünde yanan pencereler, arada neon
 float az=atan(v.x,v.z)*1.5915,bn=floor(az*2.2),bh=.16+.42*h11(bn+3.),gk=smoothstep(.3,1.,uNight);vec2 pc=vec2(az*9.,v.y*34.),pf=fract(pc);
 float pe=step(.52,h21(floor(pc)+5.))*step(.18,pf.x)*step(.3,pf.y)*step(v.y,bh)*step(.06,v.y);c+=gk*pe*mix(vec3(1.5,.9,.42),vec3(.8,.95,1.2),step(.78,h21(floor(pc)+9.)))*.9;
 float vt=smoothstep(-.03,.0,v.y)*(1.-smoothstep(.045,.09,v.y));c+=gk*vt*mix(vec3(1.7,1.05,.5),mix(vec3(1.6,.25,1.),vec3(.2,1.2,1.3),step(.5,h11(bn+9.))),step(.6,h11(floor(az*5.)+1.)))*(.35+.9*h11(floor(az*5.)+2.));}
if(env>.5)c=mix(c,vec3(dot(c,vec3(.32,.5,.18)))*vec3(1.04,1.,.95),.45*(1.-uNight));
if(env<.5)c=fotoG(c,v);
gl_FragColor=temiz(vec4(c,1.));}`;
const skyMat=env=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthFunc:T.LessEqualDepth,uniforms:{...U,uSunG,env:{value:env}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:skyF});
export const gok=new T.Mesh(new T.SphereGeometry(10,48,32),skyMat(0));gok.frustumCulled=false;gok.renderOrder=50;sc.add(gok);
const gokSc=new T.Scene();gokSc.add(new T.Mesh(new T.SphereGeometry(10,48,32),skyMat(1)));

export const gunes=new T.DirectionalLight('#fff',3);gunes.castShadow=true;gunes.shadow.mapSize.set(2048,2048);gunes.shadow.bias=-.0005;gunes.shadow.normalBias=.05;gunes.shadow.camera.near=5;gunes.shadow.camera.far=480;gunes.layers.enableAll();
export const yari=new T.HemisphereLight('#fff','#8a6a55',.3);yari.layers.enableAll();sc.add(gunes,gunes.target,yari);

/* Gün akışı: 0 ikindi – 1 gün batımı – 2 alacakaranlık – 3 gece */
const KEY=[ // üst, orta, güneş yönü ufuk, karşı ufuk, güneş rengi, güneş gücü, ortam, pozlama, gece, pus, pus parıltısı, güneş yönü
 ['#1f62b4','#74afe0','#d6e4ee','#b4d3ea','#fff0d8',7.6,1.2,.8,0,.00062,.1,[-.62,.86,-.5]],
 ['#2f5f9e','#a0b1c4','#ffbf7c','#b8b6bc','#ffab62',7.8,1.15,.92,.1,.0011,.34,[-.9,.27,-.36]],
 ['#1b3160','#6a7698','#ff9c68','#59688c','#ff9560',2.2,1.35,1.1,.62,.0012,.32,[-.9,.085,-.36]],
 ['#050a1a','#101c36','#2c3550','#1a2744','#9db4ff',.75,1.05,1.25,1,.001,.05,[-.9,.5,.74]]];
gokSc.background={};// gök küresi her yeri kaplar: üretici arka plan kutusu için her seferinde yeniden program derlemesin
const pm=new T.PMREMGenerator(ren);let envRT,envT=0;const c1=new T.Color,c2=new T.Color;
export const gun={v:0,hedef:0,poz:1,dinle:[]};
let tazele=0;/* saat birden atlayınca üç kare sonra ışık bir kez daha kurulur; yoksa arabanın yansıması eski gökyüzünde kalıyor */
export function gunAyar(v,zorla,son){if(zorla&&!son)tazele=3;gun.v=v;const i=Math.min(2,Math.floor(v)),f=i?v-i:sst(.42,1,v),A=KEY[i],B=KEY[i+1],C=k=>c1.set(A[k]).lerp(c2.set(B[k]),f),N=k=>lerp(A[k],B[k],f);
  U.uTop.value.copy(C(0));U.uMid.value.copy(C(1));U.uHor.value.copy(C(2));U.uHor2.value.copy(C(3));U.uSunC.value.copy(C(4));gunes.color.copy(C(4));gunes.intensity=N(5);gun.poz=N(7);const n=U.uNight.value=N(8);U.uHaz.value.set(N(9),.012,N(10));
  const P=A[11],Q=B[11];let e=lerp(P[1],Q[1],f);if(v>2)e=f<.5?lerp(.075,-.06,f*2):lerp(.12,.55,f*2-1);U.uSunD.value.set(lerp(P[0],Q[0],f),Math.max(e,.035),v>2?-.36+(v>2.5?1.1:0):lerp(P[2],Q[2],f)).normalize();if(v>2)gunes.intensity*=Math.abs(f-.5)<.12?Math.abs(f-.5)/.12:1;
  uSunG.value=gunes.intensity*Math.max(U.uSunD.value.y,.05);yari.color.copy(U.uMid.value).lerp(c2.set('#fff1e0'),.6);yari.groundColor.copy(U.uSunC.value).multiply(c2.set('#c9b9a4')).multiplyScalar(lerp(.9,.35,n));yari.intensity=lerp(1.15,.3,n);U.uLmK.value=sst(.12,.85,n)*1.72;/* seken ışık: güneş alçaldıkça duvarlar daha çok ışık alır, sokağa sıcak renk düşer */U.uBnc.value.copy(U.uSunC.value).multiplyScalar(gunes.intensity*Math.sqrt(Math.max(0,1-U.uSunD.value.y**2))*.085*(1-n)).multiply(c2.set("#fff0e0"));uzakGolge(zorla);
  for(const g of gun.dinle)g(n,v);
  if(zorla||performance.now()-envT>500){envT=performance.now();const o=envRT;envRT=pm.fromScene(gokSc,0,.1,100);sc.environment=envRT.texture;o?.dispose()}sc.environmentIntensity=N(6)}

/* ---------- uzak gölge ve gökyüzü açıklığı ----------
   Şehrin yükseklik haritası güneş yönünde katlanarak süpürülür: H(x)=en büyük(yükseklik(x+t·güneş)-t·eğim). 9 geçişte 240 m; güneş kıpırdayınca yenilenir */
const GN=1024;let gKay=null,gRt=null,gSon=new T.Vector3,gZ=0;
export function yukseklikKur(kutu){const h=new Float32Array(GN*GN),s=GN/LW,q=v=>clamp(Math.round((v+LW/2)*s),0,GN);for(const [x0,z0,x1,z1,y] of kutu)for(let j=q(z0),J=q(z1);j<J;j++)for(let i=q(x0),I=q(x1);i<I;i++)if(h[j*GN+i]<y)h[j*GN+i]=y;
  // çevre yüksekliği: 11 m yarıçaplı iki kutu bulanıklığı
  let A=h.map(v=>Math.min(v,46)),B=new Float32Array(GN*GN);const r=24;for(let t=0;t<2;t++)for(const [a,b] of[[1,GN],[GN,1]]){for(let j=0;j<GN;j++){let u=0;const o=j*b;for(let i=-r;i<=r;i++)u+=A[o+clamp(i,0,GN-1)*a];for(let i=0;i<GN;i++){B[o+i*a]=u/(2*r+1);u+=A[o+Math.min(GN-1,i+r+1)*a]-A[o+Math.max(0,i-r)*a]}}[A,B]=[B,A]}
  const d=new Uint16Array(GN*GN*2),F=T.DataUtils.toHalfFloat;for(let i=0;i<GN*GN;i++){d[i*2]=F(h[i]);d[i*2+1]=F(A[i])}
  gKay=new T.DataTexture(d,GN,GN,T.RGFormat,T.HalfFloatType);gKay.magFilter=gKay.minFilter=T.LinearFilter;gKay.needsUpdate=true;U.uGH.value=gKay;gSon.set(0,0,0);uzakGolge(1)}
function uzakGolge(zorla){if(!gKay)return;const s=U.uSunD.value;if(!zorla&&(performance.now()-gZ<400||gSon.distanceToSquared(s)<1e-6))return;gZ=performance.now();gSon.copy(s);
  gRt=gRt||[0,1].map(()=>new T.WebGLRenderTarget(GN,GN,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false}));const m=Math.hypot(s.x,s.z)||1,t=Math.max(s.y,.06)/m,a=LW/GN,u=mSup.uniforms;let k=gKay,i=0;const es=ren.getRenderTarget();
  for(let b=1;b<512;b*=2){u.t.value=k;u.o.value.set(s.x/m*b/GN,s.z/m*b/GN,b*a*t);gec(mSup,gRt[i]);k=gRt[i].texture;i^=1}U.uGH.value=k;ren.setRenderTarget(es)}

/* ---------- yansımalar ---------- */
export const KAT={GENEL:0,ZEMIN:1,OYUNCU:2,UFAK:3}; // katmanlar: zemin ve ufak eşya yansımaya girmez
cam.layers.enable(1);cam.layers.enable(2);cam.layers.enable(3);cam.layers.enable(4);/* 4: ıslak yolda yansır, araba boyasındaki küçük yansımada yok */
export const kalite={ad:2,msaa:4,yansima:.5,prob:1,golge:2048,bulanik:1,dpr:1.5};
export const yansiY={value:0,uzak:700};// yansıma düzleminin yüksekliği (m): yarış dünyasında arabanın altındaki yol
const vcam=new T.PerspectiveCamera;let rtY=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),tv=new T.Vector3,tu=new T.Vector3;
function yansit(){const wet=U.uWet.value;U.uReflK.value=0;if(!kalite.yansima||wet<.03||cam.position.y<yansiY.value+.3)return;const y2=2*yansiY.value;
  cam.getWorldDirection(tv);tu.set(0,1,0).applyQuaternion(cam.quaternion);
  vcam.position.set(cam.position.x,y2-cam.position.y,cam.position.z);vcam.up.set(tu.x,-tu.y,tu.z);vcam.lookAt(cam.position.x+tv.x,y2-cam.position.y-tv.y,cam.position.z+tv.z);
  vcam.near=cam.near;vcam.far=yansiY.uzak;vcam.fov=cam.fov;vcam.aspect=cam.aspect;vcam.updateProjectionMatrix();vcam.updateMatrixWorld();vcam.layers.set(0);vcam.layers.enable(2);vcam.layers.enable(4);
  U.uReflM.value.copy(bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  U.uRefl.value=null;U.uKal.value=-1;ren.setRenderTarget(rtY);ren.clear();ren.render(sc,vcam);U.uKal.value=kalite.ad;U.uRefl.value=rtY.texture;U.uReflK.value=1}
const rtP=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const pcam=new T.CubeCamera(.6,420,rtP);let pf=0,pdol=0;
pcam.coordinateSystem=ren.coordinateSystem;pcam.updateCoordinateSystem();for(const c of pcam.children){c.layers.set(0);c.layers.enable(1)}sc.add(pcam);
function probCek(hepsi){if(!kalite.prob){U.uProbeK.value=0;return}pcam.position.set(U.uCar.value.x,U.uCar.value.y+1.1,U.uCar.value.z);pcam.updateMatrixWorld(true);
  const n=hepsi||!pdol?6:1,g=U.uProbe.value;U.uProbe.value=null;U.uKal.value=-1;for(let i=0;i<n;i++){const k=pf++%6;ren.setRenderTarget(rtP,k);ren.clear();ren.render(sc,pcam.children[k])}pdol=1;U.uKal.value=kalite.ad;U.uProbe.value=rtP.texture;U.uProbeK.value=1;void g}
/* araba boyasında kullanılan yansıma kodu */
export const PROB=`uniform samplerCube uProbe;uniform float uProbeK;
vec3 prb(vec3 vd,vec3 n,float r){vec3 d=inverseTransformDirection(normalize(mix(reflect(-vd,n),n,r*r)),viewMatrix);return textureLod(uProbe,d,r*6.).rgb;}`;
export const PROBM=`if(uProbeK>.5){radiance=prb(geometryViewDir,geometryNormal,material.roughness);
#ifdef USE_CLEARCOAT
clearcoatRadiance=prb(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness);
#endif
}`;

/* ---------- son işlem ---------- */
const uc=new T.BufferGeometry();uc.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const qm=new T.Mesh(uc);qm.frustumCulled=false;const qs=new T.Scene();qs.add(qm);const qc=new T.Camera;
const fsm=(f,u,x)=>new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;vec3 tem(vec3 c){return mix(c,vec3(0.),greaterThan(floatBitsToUint(c)&0x7fffffffu,uvec3(0x7f800000u)));}'+f,uniforms:u,depthTest:false,depthWrite:false,...x});
const gec=(m,rt,sil)=>{qm.material=m;ren.setRenderTarget(rt);if(sil)ren.clear();ren.render(qs,qc)};
const V2=()=>({value:new T.Vector2}),T0=()=>({value:null});
const mIlk=fsm(`uniform sampler2D t;uniform vec2 px;uniform float poz;vec4 g(vec2 o){vec3 c=min(max(tem(texture2D(t,v+o*px).rgb),vec3(0.)),vec3(40.));float b=max(c.r,max(c.g,c.b));c*=smoothstep(.8,2.2,b*poz);return vec4(c,1.)/(1.+b*.5);}
void main(){vec4 a=g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.))+g(vec2(0.))*2.;gl_FragColor=vec4(a.rgb/a.a,1.);}`,{t:T0(),px:V2(),poz:{value:1}});
const mSup=fsm(`uniform sampler2D t;uniform vec3 o;void main(){vec4 a=texture2D(t,v);vec2 u=v+o.xy;float b=max(abs(u.x-.5),abs(u.y-.5))>.5?0.:texture2D(t,u).r-o.z;gl_FragColor=vec4(max(a.r,b),a.g,0.,1.);}`,{t:T0(),o:{value:new T.Vector3}});
/* köşe karartması (yarı çözünürlük): derinlikten konum ve yüzey yönü bulunur, sarmal örneklerle yakındaki engeller toplanır. Çıkış: R açıklık, GB uzaklık */
const DER=`uniform highp sampler2D dt;uniform vec2 nf;float zz(vec2 u){float d=textureLod(dt,u,0.).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec2 pak(float z){float f=clamp(z/200.,0.,1.)*255.;return vec2(floor(f)/255.,fract(f));}float coz(vec2 p){return (p.x*255.+p.y)/255.*200.;}`;
const mAo=fsm(DER+`uniform vec2 px,tn;uniform float mer;
vec3 ko(vec2 u){u=clamp(u,px*.5,1.-px*.5);float z=zz(u);return vec3((u*2.-1.)*tn*z,z);}
void main(){vec3 P=ko(v);if(P.z>170.){gl_FragColor=vec4(1.);return;}
 vec3 a=ko(v+vec2(px.x,0.))-P,b=P-ko(v-vec2(px.x,0.)),c=ko(v+vec2(0.,px.y))-P,e=P-ko(v-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(e.z)?c:e;vec3 n=normalize(cross(dy,dx));if(n.z>0.)n=-n;
 float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float R=mix(.9,2.6,smoothstep(8.,60.,P.z)),rs=min(R/(tn.y*P.z)*.5,.16),t=0.;
 for(int i=0;i<ORN;i++){float al=(float(i)+ig)/float(ORN);float an=al*18.85+ig*6.2832;vec2 o=vec2(cos(an)*tn.y/tn.x,sin(an))*rs*max(al*al,.02);
  vec3 q=ko(v+o)-P;float vv=dot(q,q),vn=dot(q,n)-.012-P.z*.0016;float f=max(1.-vv/(R*R),0.);t+=f*f*max(vn,0.)/sqrt(vv+.0025)*(.55+al);}
 float ao=clamp(1.-t*5.6/float(ORN)*mer,0.,1.);ao=mix(ao,1.,smoothstep(70.,170.,P.z));gl_FragColor=vec4(ao,pak(P.z),1.);}`,{dt:T0(),nf:V2(),px:V2(),tn:V2(),mer:{value:1}},{defines:{ORN:10}});
const mAoB=fsm(DER+`uniform sampler2D t;uniform vec2 px;void main(){vec4 m=texture2D(t,v);float z=coz(m.gb),s=m.r*1.4,w=1.4;for(int i=1;i<4;i++){float f=float(i);vec4 a=textureLod(t,v+px*f,0.),b=textureLod(t,v-px*f,0.);float k=1./(.02+z*.012),u=max(0.,1.-abs(coz(a.gb)-z)*k)*(1.15-f*.25),q=max(0.,1.-abs(coz(b.gb)-z)*k)*(1.15-f*.25);s+=a.r*u+b.r*q;w+=u+q;}gl_FragColor=vec4(s/w,m.gb,1.);}`,{dt:T0(),nf:V2(),t:T0(),px:V2()});
const mIn=fsm(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb;gl_FragColor=vec4(c/8.,1.);}`,{t:T0(),px:V2()});
const mCik=fsm(`uniform sampler2D t;uniform vec2 px;uniform float w;void main(){vec3 c=texture2D(t,v+px*vec2(-2.,0.)).rgb+texture2D(t,v+px*vec2(2.,0.)).rgb+texture2D(t,v+px*vec2(0.,2.)).rgb+texture2D(t,v+px*vec2(0.,-2.)).rgb;
c+=2.*(texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb);gl_FragColor=vec4(c/12.*w,1.);}`,{t:T0(),px:V2(),w:{value:1}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});
const mHuz=fsm(`uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)*k;vec3 c=vec3(0.);float w=1.,q=0.;for(int i=0;i<8;i++){c+=texture2D(t,v+d*float(i)).rgb*w;q+=w;w*=.9;}gl_FragColor=vec4(c/q,1.);}`,{t:T0(),s:V2(),k:{value:.1}});
const mSon=fsm(DER+`uniform sampler2D t,b,r,ao;uniform float poz,bk,rk,hiz,ga,ka,tm,sol,aoK,kes,gec,bat;uniform vec3 gp;uniform vec2 as,ap;uniform vec3 rc;
/* film eğrisi: parlaklık ve kanal karışımı; güçlü ışık beyaza akar, gölge renksizleşmez */
vec3 egri(vec3 x){return clamp((x*(x*1.06+.004))/(x*(x*1.01+.3)+.077),0.,1.);}
vec3 film(vec3 c){float m=max(c.r,max(c.g,c.b));vec3 a=egri(c);vec3 p=c/max(m,1e-4)*egri(vec3(m)).r;float w=smoothstep(.55,2.6,m);p=mix(p,vec3(egri(vec3(m)).r),w*.55);return mix(a,p,.35);}
float aoAl(){float z=zz(v);if(z>170.)return 1.;vec2 u=v/ap-.5,f=fract(u);u=(floor(u)+.5)*ap;float s=0.,w=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec3 q=textureLod(ao,u+vec2(float(i),float(j))*ap,0.).rgb;float k=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)*(.02+max(0.,1.-abs(coz(q.gb)-z)/(.05+z*.03)));s+=q.r*k;w+=k;}return s/w;}
void main(){vec2 e=v-vec2(.5,.46);float l=length(e*vec2(as.x/as.y,1.));vec3 c=min(tem(texture2D(t,v).rgb),vec3(50.));
 if(kes>0.){vec2 q=1./as;vec3 a=texture2D(t,v+vec2(q.x,0.)).rgb,b2=texture2D(t,v-vec2(q.x,0.)).rgb,g=texture2D(t,v+vec2(0.,q.y)).rgb,h=texture2D(t,v-vec2(0.,q.y)).rgb;vec3 mn=min(c,min(min(a,b2),min(g,h))),mx=max(c,max(max(a,b2),max(g,h)));c=tem(clamp(c+(c-(a+b2+g+h)*.25)*kes,mn*.82,mx*1.12));}
#ifdef AOV
 if(aoK>0.){float o=aoAl();float L=dot(c,vec3(.3,.6,.1))*poz;c*=mix(mix(vec3(o),pow(vec3(o),vec3(.85,.95,1.1)),.5),vec3(1.),smoothstep(.4,1.8,L)*.5)*aoK+(1.-aoK);}
#endif
#ifdef BUL
 // hız: her piksel örneklere başka yerden başlar (basamaklı hayalet kenar kalmaz); yakın yüzey çok, uzak az akar, oyuncunun arabası keskin kalır
 float m=hiz*smoothstep(.1,.8,l)*smoothstep(0.,.1,max(abs(e.x)*as.x/as.y-.17,abs(v.y-.37)-.17));
 #ifdef AOV
 {float z=zz(v);m*=clamp(14./z,.12,1.)*smoothstep(1.7,3.,z);}
 #endif
 if(m>.004){float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 dv=-e*m*.15/7.;for(int i=0;i<7;i++)c+=min(tem(textureLod(t,v+dv*(float(i)+ig),0.).rgb),vec3(50.));c/=8.;}
#endif
 c+=texture2D(b,v).rgb*bk;c+=texture2D(r,v).rgb*rk*rc;
 // mercek parlaması: güneş gerçekten görünüyorsa ince yatay ışık ve merceğin içinde birkaç soluk halka
 if(gp.z>.01){vec3 gi=textureLod(r,gp.xy,0.).rgb;float gk=gp.z*smoothstep(.6,5.,max(gi.r,gi.g));if(gk>.004){vec2 o=vec2(as.x/as.y,1.),d=(v-gp.xy)*o,x=vec2(.5)-gp.xy;c+=rc*gk*(.5*exp(-abs(d.y)*120.)*exp(-abs(d.x)*2.6)+.1*exp(-dot(d,d)*7.));
  for(int i=0;i<4;i++){float f=float(i),q=length((v-gp.xy-x*(.62+f*.46+.3*f*f*.2))*o),R=.022+.02*mod(f*1.7,2.6);c+=mix(vec3(1.,.5,.22),vec3(.3,.8,.62),fract(f*.61))*rc*gk*.036*(smoothstep(R,R*.86,q)*(.45+.55*smoothstep(R*.5,R,q)));}}}
 c*=poz;c=film(c*1.15);
 c=pow(c,vec3(1./2.2));float y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(y),c,mix(1.06,1.1,gec)+.1*bat*(1.-smoothstep(.35,.8,y)));
 // gün batımı ve alacakaranlık: gölge mavi-yeşile, ışık turuncuya kayar, karşıtlık artar
 c=mix(c,c*c*(3.-2.*c),.22*bat);c+=bat*mix(vec3(-.016,.003,.018),vec3(.024,.006,-.02),smoothstep(.12,.72,y))*smoothstep(0.,.08,y)*(1.-smoothstep(.85,1.,y));
 c+=mix(vec3(-.004,.002,.007),vec3(.008,.004,-.008),smoothstep(.1,.8,y))*(1.-y)*(1.-gec)+vec3(-.002,.0,.012)*(1.-y)*gec;
 c*=1.-.22*smoothstep(.5,1.3,l);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.02,.98,.9),sol);c=mix(c,vec3(1.),ga);c*=1.-ka;
 c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.011;
 gl_FragColor=vec4(c,1.);}`,{t:T0(),b:T0(),r:T0(),ao:T0(),dt:T0(),nf:V2(),ap:V2(),aoK:{value:0},kes:{value:.4},gec:{value:0},bat:{value:0},gp:{value:new T.Vector3},poz:{value:1},bk:{value:.8},rk:{value:0},rc:{value:new T.Color},hiz:{value:0},ga:{value:0},ka:{value:0},tm:{value:0},sol:{value:0},as:V2()},{defines:{BUL:1}});
export const son=mSon.uniforms;
let rtM,rtB=[],rtH=[],rtA=[],W=1,H=1;
/* Çok örnekli hedefin derinliği dokuya iniyor mu? (Safari dahil) Küçük hedefle bir kez denenir; olmazsa köşe karartması kapanır, oyun aynen sürer */
let derSon={};function derinlikVar(n){if(n in derSon)return derSon[n];let ok=false;try{const a=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:n}),b=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),g=ren.getContext();a.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);while(g.getError());
  const y=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,-.4,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',depthFunc:T.AlwaysDepth}),o=fsm('uniform highp sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).r,0.,0.,1.);}',{t:{value:a.depthTexture}}),p=new Uint8Array(64);
  gec(y,a,1);const du=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;gec(o,b);ren.readRenderTargetPixels(b,0,0,4,4,p);ok=du&&g.getError()===0&&Math.abs(p[0]-76)<4&&Math.abs(p[60]-76)<4;a.depthTexture.dispose();a.dispose();b.dispose();y.dispose();o.dispose();ren.setRenderTarget(null)}catch(e){console.warn('derinlik sınaması',e)}
  if(!ok)console.warn('derinlik dokusu yok, köşe karartması kapalı');return derSon[n]=ok}

let bG=0,bY=0,bD=0,bZ=0;/* çerçeve kapalıyken boyut 0 gelir: oran sayı olmaz, kamera bozulurdu */
export function boyut(){const w=bG=innerWidth||bG||1180,h=bY=innerHeight||bY||820;bD=devicePixelRatio;const d=Math.min(devicePixelRatio||1,kalite.dpr);ren.setPixelRatio(d);ren.setSize(w,h,false);W=Math.round(w*d);H=Math.round(h*d);cam.aspect=w/h;cam.updateProjectionMatrix();
  U.uKal.value=kalite.ad;rtM?.depthTexture?.dispose();rtM?.dispose();rtA.forEach(r=>r.dispose());rtA=[];const ao=!!(kalite.ao??kalite.ad>1)&&derinlikVar(kalite.msaa);rtM=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:kalite.msaa,generateMipmaps:false});
  if(ao){rtM.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);rtA=[0,1].map(()=>new T.WebGLRenderTarget(W>>1,H>>1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}));const q=kalite.ad>2?16:9;if(mAo.defines.ORN!==q){mAo.defines.ORN=q;mAo.needsUpdate=true}}
  if(!!mSon.defines.AOV!==ao){if(ao)mSon.defines.AOV=1;else delete mSon.defines.AOV;mSon.needsUpdate=true}son.kes.value=kalite.ad?.28:0;
  rtB.forEach(r=>r.dispose());rtB=[];let a=W,b=H;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);rtB.push(new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false}))}
  rtH.forEach(r=>r.dispose());rtH=[0,1].map(()=>new T.WebGLRenderTarget(rtB[2].width,rtB[2].height,{type:T.HalfFloatType,depthBuffer:false}));
  if(kalite.yansima)rtY.setSize(Math.round(W*kalite.yansima),Math.round(H*kalite.yansima));son.as.value.set(W,H);
  if(gunes.shadow.mapSize.x!==kalite.golge){gunes.shadow.mapSize.set(kalite.golge,kalite.golge);gunes.shadow.map?.dispose();gunes.shadow.map=null}
  if(!!mSon.defines.BUL!==!!kalite.bulanik){if(kalite.bulanik)mSon.defines.BUL=1;else delete mSon.defines.BUL;mSon.needsUpdate=true}}
/* Safari döndürürken arka arkaya, bazen de son boyuttan önce haber verir: hedefler bir kez, durulunca kurulur; ara sıra ayrıca bakılır */
const boyBak=()=>{if(innerWidth&&innerHeight&&(innerWidth!==bG||innerHeight!==bY||devicePixelRatio!==bD))boyut()};addEventListener('resize',()=>{clearTimeout(bZ);bZ=setTimeout(boyBak,120)});
const sp=new T.Vector3;
let cn=0;
/* nesnelerin yerleri karede bir kez hesaplanır (three her geçişte yeniden hesaplardı) */
sc.matrixWorldAutoUpdate=false;
/* aynı geometriyi paylaşan örnekli parçalar: her birine ayrı köşe düzeni (VAO). Paylaşınca her çizimde bütün köşe bağlantıları yeniden kuruluyordu; tamponlar yine ortaktır */
export function duzenAyir(){const G=new Set,D={};sc.traverse(o=>{const g=o.geometry;
  // gölge malzemesi örnekli ve örneksiz parçalar arasında gidip gelirse her seferinde yeniden kuruluyordu: örneklilere kendi (aynı) malzemesi
  if(o.isInstancedMesh&&!o.customDepthMaterial&&!(o.material.alphaTest>0||o.material.displacementMap))o.customDepthMaterial=D[[!!o.instanceColor,!!o.material.map,o.material.side,o.material.shadowSide]]??=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});if(!o.isInstancedMesh||g.isInstancedBufferGeometry)return;if(!G.has(g)){G.add(g);return}const k=o.geometry=new T.BufferGeometry;Object.assign(k.attributes,g.attributes);k.index=g.index;k.groups=g.groups;k.boundingSphere=g.boundingSphere;k.boundingBox=g.boundingBox;k.userData=g.userData;Object.assign(k.drawRange,g.drawRange)})}
/* ıslak yolun yansıması iyi kalitenin altında iki karede bir yenilenir (yansıma küpüyle sırayla); arada eski görüntü kendi matrisiyle okunduğu için yerinde durur, kamera sıçrarsa hemen çizilir */
const yansiT=()=>cn%2===0||!U.uReflK.value||U.uWet.value<.03||Math.abs(vcam.position.x-cam.position.x)+Math.abs(vcam.position.z-cam.position.z)>2.5;
/* ana çizimden hemen önce çalışacak işler (kamera yerine oturduktan sonra) */export const onCiz=[];
export function ciz(ilk){if(tazele&&!--tazele)gunAyar(gun.v,1,1);ren.info.reset();cn++;if(cn%30===0&&!ilk)boyBak();const sey=kalite.seyrek&&!ilk;cam.updateMatrixWorld();sc.updateMatrixWorld();for(const f of onCiz)f();if(!sey||cn%2)probCek(ilk);if(!sey||yansiT())yansit();ren.shadowMap.needsUpdate=!sey||kalite.ad>1||cn%2===0;// gölge ana kameranın gördüğü katmanlarla çizilsin; iyi kalitede her kare yenilensin ki hızlıyken titremesin
  ren.setRenderTarget(rtM);ren.clear();ren.render(sc,cam);
  if(rtM.depthTexture){const nf=mAo.uniforms.nf.value.set(cam.near,cam.far),u=mAo.uniforms,b=mAoB.uniforms,w=rtA[0].width,h=rtA[0].height,tn=Math.tan(cam.fov*PI/360)/cam.zoom;u.dt.value=son.dt.value=rtM.depthTexture;son.nf.value.copy(nf);son.ap.value.set(1/w,1/h);u.px.value.set(1/w,1/h);u.tn.value.set(tn*cam.aspect,tn);u.mer.value=1;gec(mAo,rtA[0]);
    b.dt.value=null;b.t.value=rtA[0].texture;b.px.value.set(1/w,0);gec(mAoB,rtA[1]);b.t.value=rtA[1].texture;b.px.value.set(0,1/h);gec(mAoB,rtA[0]);son.ao.value=rtA[0].texture;son.aoK.value=lerp(1,.8,U.uNight.value)}
  mIlk.uniforms.poz.value=gun.poz;son.gec.value=U.uNight.value;mIlk.uniforms.t.value=rtM.texture;mIlk.uniforms.px.value.set(1/W,1/H);gec(mIlk,rtB[0]);
  for(let i=1;i<6;i++){mIn.uniforms.t.value=rtB[i-1].texture;mIn.uniforms.px.value.set(1/rtB[i-1].width,1/rtB[i-1].height);gec(mIn,rtB[i])}
  // güneş huzmeleri
  sp.copy(cam.position).addScaledVector(U.uSunD.value,1000).project(cam);cam.getWorldDirection(tv);const g=tv.dot(U.uSunD.value),kk=g>0?sst(0,.5,g)*(1-U.uNight.value)*sst(2.2,1,Math.max(Math.abs(sp.x),Math.abs(sp.y))):0;
  if(kk>.01||ilk){/* ilk: acilista bir kez cizilsin ki ekran karti yarisin ortasinda hazirlamasin */mHuz.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5);mHuz.uniforms.t.value=rtB[2].texture;mHuz.uniforms.k.value=.11;gec(mHuz,rtH[0]);mHuz.uniforms.t.value=rtH[0].texture;mHuz.uniforms.k.value=.0145;gec(mHuz,rtH[1])}
  for(let i=5;i>0;i--){mCik.uniforms.t.value=rtB[i].texture;mCik.uniforms.px.value.set(.5/rtB[i].width,.5/rtB[i].height);mCik.uniforms.w.value=.82;gec(mCik,rtB[i-1])}
  son.t.value=rtM.texture;son.b.value=rtB[0].texture;son.r.value=rtH[1].texture;son.rk.value=kk*.5;son.gp.value.set(sp.x*.5+.5,sp.y*.5+.5,Math.abs(sp.x)<1.04&&Math.abs(sp.y)<1.04?kk:0);son.bat.value=sst(.45,1,gun.v)*(1-sst(1.7,2.5,gun.v));son.rc.value.copy(U.uSunC.value);son.poz.value=gun.poz;son.bk.value=lerp(.13,.2,U.uNight.value);son.tm.value=(performance.now()*.06)%97;
  gec(mSon,null)}
/* gölge kutusu: bakılan yeri izler, titremesin diye piksele oturur */
export function golgeKur(x,z,e){const s=gunes.shadow.camera;if(s.right!==e){s.left=s.bottom=-e;s.right=s.top=e;s.updateProjectionMatrix()}const q=2*e/kalite.golge;
  tv.copy(U.uSunD.value);if(tv.y<.13)tv.setY(.13).normalize();
  // ışığın kendi eksenlerinde tam piksel adımı: araba giderken gölge kenarları kıpırdamaz
  const m=Math.hypot(tv.x,tv.z)||1,rx=tv.z/m,rz=-tv.x/m,ux=tv.y*rz,uy=tv.z*rx-tv.x*rz,uz=-tv.y*rx,a=Math.round((x*rx+z*rz)/q)*q,b=Math.round((x*ux+z*uz)/q)*q,c=x*tv.x+z*tv.z;gunes.target.position.set(rx*a+ux*b+tv.x*c,uy*b+tv.y*c,rz*a+uz*b+tv.z*c);gunes.position.copy(gunes.target.position).addScaledVector(tv,220)}
export const bitir=()=>{const g=ren.getContext(),b=new Uint8Array(4);ren.setRenderTarget(null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)};

/* iPad oyun arka plandayken ekran kartını geri alırsa: dönünce ışık ve yansımaları yeniden kur, dönmezse yeniden açma düğmesi göster */
{const c=ren.domElement,dolu=()=>cvs(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h)});let z=0,dn=dolu();
const sor=()=>{if($('gk'))return;const b=document.createElement('button');b.id='gk';b.className='ana';b.textContent='Görüntü durdu. Yeniden aç';b.onclick=()=>location.reload();document.body.append(b)};
c.addEventListener('webglcontextlost',()=>{clearTimeout(z);z=setTimeout(sor,5000)});
// tabela ve fotoğraf tuvalleri de silindiyse (deneme tuvali boşsa) yalnızca sayfayı yeniden açmak düzeltir
c.addEventListener('webglcontextrestored',()=>{clearTimeout(z);let v=0;try{v=dn.getContext('2d').getImageData(9,9,1,1).data[3]}catch(e){}dn=dolu();if(!v)return sor();$('gk')?.remove();pdol=0;gunAyar(gun.v,1)})}

/* açılış: gölgelendiriciler sırayla değil, ekran kartının iş parçacıklarında aynı anda derlensin; olmazsa ilk çizimde derlenir */
export const onDerle=()=>{if(!ren.extensions.has('KHR_parallel_shader_compile'))return;const e=ren.getRenderTarget();const P=[],der=(L,c,s)=>P.push(ren.compileAsync({traverse:f=>L.forEach(f),traverseVisible(){}},c,s)),es=(o,m)=>Object.assign(Object.create(o),{material:m}),G=[],gor=new Set;let p;
  // gölge haritasının ve son işlemin gölgelendiricileri de aynı sırada: three bunları kendisi toplamaz, ilk çizimde tek tek bekletirdi
  sc.traverse(o=>{const m=o.material;if(!o.isMesh||!o.castShadow||!m||Array.isArray(m))return;let d=o.customDepthMaterial;const k=d?d.uuid:m.uuid+!!o.isInstancedMesh+!!o.instanceColor;if(gor.has(k))return;gor.add(k);d=d||new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.side=m.shadowSide??[1,0,2][m.side];d.alphaMap=m.alphaMap;d.alphaTest=m.alphaTest;d.map=m.map;G.push(es(o,d))});
  try{ren.setRenderTarget(rtM);P.push(ren.compileAsync(sc,cam));der(G,cam,sc);der([mIlk,mSup,mAo,mAoB,mIn,mCik,mHuz].map(m=>es(qm,m)),qc,qs);ren.setRenderTarget(null);der([mSon,new T.ShaderMaterial({vertexShader:mSon.vertexShader,fragmentShader:mSon.fragmentShader,uniforms:son,depthTest:false,depthWrite:false})].map(m=>es(qm,m)),qc,qs);/* ikincisi: kalite düşünce kullanılacak sade son işlem, o an oyunu bekletmesin */p=Promise.all(P)}catch(h){console.warn('ön derleme',h)}finally{ren.setRenderTarget(e)}return p&&Promise.race([p.catch(()=>{}),new Promise(r=>setTimeout(r,25000))])};
