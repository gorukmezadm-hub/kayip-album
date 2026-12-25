/* Kayıp Albüm – Bursa: derinlikli sokak fotoğrafı (Panoramax · burakonder · CC BY-SA 4.0; derinlik: Depth Anything V2)
   Her 360° fotoğrafın yanında bir derinlik haritası vardır (bursa/der/<kimlik>.png: R = 255·√(1,5/uzaklık), 0 = gök; G = derinlik sıçraması).
   Fotoğraf, çekildiği noktanın çevresine bu uzaklıklarla üç boyutlu bir kabuk olarak kurulur: ağaç, direk, bina kendi yerinde durur,
   araba yaklaştıkça büyür. Arabanın önündeki ve arkasındaki iki fotoğraf ayrı ayrı çizilir, sonra piksel piksel harmanlanır:
   ikisi aynı yüzeyi görüyorsa aradaki yere göre karışır, biri ötekinin göremediği yeri doldurur. Böylece fotoğraftan fotoğrafa geçiş görünmez.
   Taşıt yolunun üstündeki arabalar (fotoğraf çekilirken oradan geçenler) kabuktan çıkarılır; yolun kendisi fotoğraftan gelir. */
import {T,U,cam,ren,clamp,onCiz,gok} from './cekirdek.js';
import {OX,OZ,KB} from './bursa-veri.js';
import {A} from './surus.js';
import {FN,fotoDizin} from './bursa-foto.js';
import {trafik} from './arabasehir.js';
const KOK='https://panoramax.burakonder.net/api/pictures/',YK=2.05,HC=40,GW=512,GH=165,ON=navigator.maxTouchPoints>1?9:14,GER=4.6,MB=128,MP=256,hx=b=>b.toString(16).padStart(2,'0');
/* kabuk ağı: her köşe derinlik haritasının bir pikseli (512 × 166; alttaki bulanık bölge yok) */
const geo=()=>{const g=new T.BufferGeometry,p=new Float32Array((GW+1)*(GH+1)*3),ix=new Uint32Array(GW*GH*6);let k=0;for(let j=0;j<=GH;j++)for(let i=0;i<=GW;i++){p[k++]=i;p[k++]=j;p[k++]=0}k=0;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const a=j*(GW+1)+i,b=a+1,c=a+GW+1,d=c+1;ix[k++]=a;ix[k++]=c;ix[k++]=b;ix[k++]=b;ix[k++]=c;ix[k++]=d}g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(ix,1));return g};
/* kabuk: uC çekim yeri + yön, uD oyunun yer düzlemi (çekim yerinde yer yüksekliği, x eğimi, z eğimi), uG yer düzlemi ile yolun kendi eğimi arasındaki fark,
   tD derinlik (R = 255·√(1,5/uzaklık), B = sınıf: tür·40 + kenar·10; tür 0 nesne, 1 yer, 2 alçak nesne, 3 alçak + geçici, 4 gök; G ve A = silinen aracın yerini dolduracak yer pikseline sola / sağa uzaklık), tM taşıt yolu maskesi (çekim yeri ortada, MB metre) */
const malz=()=>new T.ShaderMaterial({defines:location.search.includes('derinhata')?{HATA:1}:{},uniforms:{tC:{value:null},tD:{value:null},tM:{value:null},uC:{value:new T.Vector4},uD:{value:new T.Vector3},uG:{value:new T.Vector2},uK:{value:1},uR:{value:new T.Vector3},tH0:{value:null},tH1:{value:null},tH2:{value:null},tH3:{value:null},uH:{value:0}},side:T.DoubleSide,
  vertexShader:`uniform sampler2D tD,tM;uniform vec4 uC;uniform vec3 uD;uniform vec2 uG;varying vec2 vU;varying vec3 vP;varying float vK,vV;
void main(){vec4 d=texelFetch(tD,ivec2(int(position.x)&511,int(position.y)),0);vU=(position.xy+.5)/vec2(512.,256.);float r=min(1.5/(d.r*d.r),300.),az=(vU.x-.5)*6.2831853+uC.w,el=(.5-vU.y)*3.14159265;
vec3 n=vec3(cos(el)*sin(az),sin(el),-cos(el)*cos(az)),p=uC.xyz+n*r;p.y+=dot(uG,p.xz-uC.xz);/* fotoğraf yerçekimine göre düz: nesneler dik kalır, tabanları oyunun yerine oturur */
/* yer: derinlikle değil, bakış ışınının oyunun yer düzlemini kestiği yerle kurulur; araba fotoğraftaki yola tam basar, iki fotoğrafın yeri üst üste gelir */
float tur=floor(d.b*6.375+.01),den=n.y-dot(uD.yz,n.xz),rp=den<-.02?(uD.x-uC.y)/den:1e9,yer=(tur==1.?1.:0.)*(1.-smoothstep(40.,62.,rp));vec3 pg=uC.xyz+n*min(rp,400.);vV=min(.5+atan(uC.y-uD.x,max(length(p.xz-uC.xz)*.8-1.5,1.))*.31830989,.612);/* nesnenin hemen önündeki yerin fotoğraftaki satırı */p=mix(p,pg,yer);vK=0.;
#ifndef HATA
/* yoldan geçen taşıtlar (komşu fotoğrafta yerinde olmayan alçak nesneler; duran araç, tramvay yerinde kalır): yerine arkasındaki yer konur, asfalt rengiyle; öteki fotoğraf orayı görüyorsa o çizilir */
if(tur>1.5&&tur<3.5){vec2 m=(p.xz-uC.xz)/${MB}.+.5;vec2 yol=max(abs(m.x-.5),abs(m.y-.5))<.5?textureLod(tM,m,0.).rg:vec2(0.);if(tur>2.5){p=pg;vK=rp<1e8?1.:2.;}}
#endif
vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D tC,tD,tM,tH0,tH1,tH2,tH3;uniform vec4 uC;uniform float uK,uH;uniform vec3 uR;varying vec2 vU;varying vec3 vP;varying float vK,vV;
/* renk: gidiş yönünün ±45° çevresi (yatay ve dikey) varsa asıl çözünürlükteki dört karodan (7680 piksellik fotoğrafın 960'lık karoları), yoksa 2048'lik fotoğraftan */
vec3 renk(vec2 u){vec3 c=texture2D(tC,u).rgb;if(uH>.5){vec2 q=vec2((fract(u.x)-.125)*8.,(u.y-.25)*4.);if(q.x>0.&&q.x<2.&&q.y>0.&&q.y<2.){vec2 gx=dFdx(vec2(u.x*8.,u.y*4.)),gy=dFdy(vec2(u.x*8.,u.y*4.)),f=clamp(fract(q),.0006,.9994);vec3 h=q.y<1.?(q.x<1.?textureGrad(tH0,f,gx,gy).rgb:textureGrad(tH1,f,gx,gy).rgb):(q.x<1.?textureGrad(tH2,f,gx,gy).rgb:textureGrad(tH3,f,gx,gy).rgb);
 vec2 e=min(q,2.-q);c=mix(c,h,smoothstep(0.,.04,min(e.x,e.y)));}}return c;}
/* gök payı: dört komşu pikselin gök olup olmadığının ara değeri (gök çizgisi basamaklı değil, düzgün çıkar) */float gokO(sampler2D t,vec2 q){q-=.5;ivec2 i=ivec2(floor(q));vec2 f=q-floor(q);int y0=clamp(i.y,0,165),y1=clamp(i.y+1,0,165);float a=step(.6,texelFetch(t,ivec2(i.x&511,y0),0).b),b=step(.6,texelFetch(t,ivec2((i.x+1)&511,y0),0).b),c=step(.6,texelFetch(t,ivec2(i.x&511,y1),0).b),d=step(.6,texelFetch(t,ivec2((i.x+1)&511,y1),0).b);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){vec4 n=texelFetch(tD,ivec2(int(fract(vU.x)*512.)&511,min(int(vU.y*256.),165)),0);float sn=n.b*255.,tur=floor(sn/40.+.01),ken=(sn-tur*40.)/30.;if(gokO(tD,vec2(vU.x*512.,vU.y*256.))>.5)discard;if(tur>3.5){tur=0.;ken=0.;}/* gök: kabukta yok, harman onu sonsuzda çizer */
bool yer=tur==1.;vec2 m=(vP.xz-uC.xz)/${MB}.+.5;vec2 yol=max(abs(m.x-.5),abs(m.y-.5))<.5?texture2D(tM,m).rg:vec2(0.);
if(vK>.01&&vK<.99||vK>1.01)discard;if(vK>.5){/* silinen taşıtın yeri: aynı uzaklıkta solundaki ve sağındaki yolun rengi, aradaki yere göre karışır */vec3 c=mix(uR,textureLod(tC,vec2(vU.x,vV),4.).rgb,.7);float dl=n.g*255.,dr=n.a*255.;
 if(dl+dr>.5){/* bulanık örnek: yama çizgi çizgi olmaz */vec3 cl=textureLod(tC,vec2(vU.x-(dl+3.)/512.,vU.y),3.5).rgb,cr=textureLod(tC,vec2(vU.x+(dr+3.)/512.,vU.y),3.5).rgb;c=dl<.5?cr:dr<.5?cl:mix(cl,cr,dl/(dl+dr));}gl_FragColor=vec4(c*uK,.1);return;}
/* fotoğrafın bakışına yatık yüzeyler (nesnenin arkasına doğru gerilen ağ) alınmaz */vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));float gz=abs(dot(N,normalize(vP-uC.xyz)));
float k=(yer?1.:1.-smoothstep(.2,.5,ken)*(1.-smoothstep(.06,.13,gz)))*(1.-smoothstep(.622,.64,vU.y))/* fotoğrafı çeken arabanın çevresi (bulanık dolgu) alınmaz */;if(k<.01)discard;gl_FragColor=vec4(renk(vU)*uK,k);
#ifdef HATA
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(yer?1.:0.,tur>1.5?tur*.5-.5:0.,yol.x),.6);
#endif
}`});
/* harman: iki kabuğun rengi + derinliği → tek görüntü; gl_FragDepth ile oyunun arabaları doğru yerde durur */
const harman=()=>new T.ShaderMaterial({uniforms:{tA:{value:null},tB:{value:null},dA:{value:null},dB:{value:null},cA:{value:null},cB:{value:null},eA:{value:null},eB:{value:null},uCA:{value:new T.Vector4},uCB:{value:new T.Vector4},uW:{value:0},uPx:{value:new T.Vector2},nf:{value:new T.Vector2},uIVP:{value:new T.Matrix4},uAna:{value:1},uK:{value:1},uOp:{value:1},uTr:{value:[0,1,2,3,4,5,6,7].map(()=>new T.Vector4(0,-1e5,0,0))},uCar:U.uCar,uFar:U.uFar},depthFunc:T.AlwaysDepth,depthWrite:true,
  vertexShader:'void main(){gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform sampler2D tA,tB,dA,dB,cA,cB,eA,eB;uniform vec4 uCA,uCB;uniform float uW,uAna,uK,uOp;uniform vec2 uPx,nf;uniform mat4 uIVP;uniform vec3 uCar,uFar;uniform vec4 uTr[8];
float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float gokO(sampler2D t,vec2 q){q-=.5;ivec2 i=ivec2(floor(q));vec2 f=q-floor(q);int y0=clamp(i.y,0,165),y1=clamp(i.y+1,0,165);float a=step(.6,texelFetch(t,ivec2(i.x&511,y0),0).b),b=step(.6,texelFetch(t,ivec2((i.x+1)&511,y0),0).b),c=step(.6,texelFetch(t,ivec2(i.x&511,y1),0).b),d=step(.6,texelFetch(t,ivec2((i.x+1)&511,y1),0).b);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
/* o yönde fotoğrafta gök mü var */bool gok(sampler2D t,vec4 c,vec3 d){vec2 q=vec2((atan(d.x,-d.z)-c.w)*.15915494+.5,.5-asin(clamp(d.y/length(d),-1.,1.))*.31830989);return q.y<.64&&gokO(t,vec2(fract(q.x)*512.,q.y*256.))>.5;}
vec3 yon(sampler2D t,vec4 c,vec3 d){return textureLod(t,vec2((atan(d.x,-d.z)-c.w)*.15915494+.5,.5-asin(clamp(d.y/length(d),-1.,1.))*.31830989),0.).rgb;}
void main(){if(uAna<.5)discard;/* fotoğraflı bölgeye girip çıkarken: noktalı erime */if(uOp<.999&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)>uOp)discard;vec2 u=gl_FragCoord.xy*uPx;vec4 a=texture2D(tA,u),b=texture2D(tB,u);float za=texture2D(dA,u).r,zb=texture2D(dB,u).r,W=uW;vec4 q0=uIVP*vec4(u*2.-1.,1.,1.);vec3 dr=normalize(q0.xyz/q0.w-cameraPosition);
/* gök boşluk değildir: sonsuzdaki geçerli yüzeydir (öteki fotoğrafın ağacı onun üstüne hayalet gibi binmesin) */bool sa=false,sb=false;if(a.a<.003&&gok(eA,uCA,dr)){a=vec4(yon(cA,uCA,dr)*uK,1.);za=.9999995;sa=true;}if(b.a<.003&&gok(eB,uCB,dr)){b=vec4(yon(cB,uCB,dr)*uK,1.);zb=.9999995;sb=true;}
bool iki=a.a>.003&&b.a>.003;
/* her nokta, ona kameranınkine en yakın açıdan bakan fotoğraftan alınır (yakın nesnede iki fotoğraf üst üste binip çift görüntü yapmaz); fotoğraf değişirken (uW 0 ya da 1) pay yalnız konuma bağlıdır, geçiş kesintisizdir */
if(iki){vec4 qa=uIVP*vec4(u*2.-1.,za*2.-1.,1.),qb=uIVP*vec4(u*2.-1.,zb*2.-1.,1.);vec3 pa=qa.xyz/qa.w,pb=qb.xyz/qb.w;float ga=acos(clamp(dot(normalize(pa-cameraPosition),normalize(pa-uCA.xyz)),-1.,1.)),gb=acos(clamp(dot(normalize(pb-cameraPosition),normalize(pb-uCB.xyz)),-1.,1.));
 W=mix(uW,smoothstep(.25,.75,(ga+.012*uW)/(ga+gb+.012)),4.*uW*(1.-uW));}
float wa=a.a*(1.-W*b.a),wb=b.a*(1.-(1.-W)*a.a);/* biri göremiyorsa öteki tam doldurur */
if(iki){float la=lin(za),lb=lin(zb),s=smoothstep(.07,.22,abs(la-lb)/min(la,lb))*(1.-smoothstep(45.,90.,min(la,lb)));/* ayrı yüzeyler: yakındaki uzaktakini örter; yakındakinin payı azaldıkça arkası görünür */
 if(la<lb)wb*=1.-s*smoothstep(0.,.22,1.-W);else wa*=1.-s*smoothstep(0.,.22,W);}
/* birinin gök dediği yerde öteki bina görüyorsa bina kalır (gök binanın üstüne yarı saydam binmez) */if(sa&&!sb&&b.a>.5)wa=0.;if(sb&&!sa&&a.a>.5)wb=0.;
float w=wa+wb;vec3 c;float z;
if(w>.0015){c=(a.rgb*wa+b.rgb*wb)/w;z=(za*wa+zb*wb)/w;float kk=smoothstep(.0015,.05,w);if(kk<1.){c=mix(mix(yon(cA,uCA,dr),yon(cB,uCB,dr),uW)*uK,c,kk);}}
else{c=mix(yon(cA,uCA,dr),yon(cB,uCB,dr),uW)*uK;z=.999999;}
/* arabanın altındaki gölge */{vec4 q=uIVP*vec4(u*2.-1.,z*2.-1.,1.);vec3 p=q.xyz/q.w;vec2 e=p.xz-uCar.xz;float bo=dot(e,uFar.xy),en=e.x*uFar.y-e.y*uFar.x,g=exp(-pow(bo*bo/9.+en*en/1.7,1.5))*(1.-smoothstep(.25,1.,abs(p.y-uCar.y)));
/* trafikteki arabaların gölgesi */for(int i=0;i<8;i++){vec4 t=uTr[i];vec2 f=p.xz-t.xz;float s=sin(t.w),k=cos(t.w),b2=f.x*s+f.y*k,e2=f.x*k-f.y*s;g=max(g,exp(-pow(b2*b2/7.5+e2*e2/1.5,1.5))*(1.-smoothstep(.25,1.,abs(p.y-t.y))));}c*=1.-.62*g;}
gl_FragColor=vec4(c,1.);gl_FragDepth=z;}`});
export function derinKur(V,H,G,gizle){let n=0,P,AZ,DZ,ID,acik=1;const K=new Map,ON_=new Map;let yuk=0,say=0,mod=0,kat=1,GEN;
  const g=geo(),S=[0,1].map(()=>{const m=new T.Mesh(g,malz());m.frustumCulled=false;m.matrixAutoUpdate=false;const s=new T.Scene;s.add(m);
    const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});return{m,s,rt,i:-1,w:0,h:0}});
  const hm=harman(),dort=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),hm);dort.frustumCulled=false;dort.renderOrder=-1000;dort.visible=false;dort.matrixAutoUpdate=false;G.add(dort);
  dort.onBeforeRender=(r,s,c)=>{hm.uniforms.uAna.value=c===cam?1:0};
  const o={tik(){},kapa(){ac(0);op=0;kip(0)},ac(v){acik=v;if(!v){ac(0);op=0;kip(0)}},maskeAl:i=>{maske(i).dispose();return mcv.toDataURL()},durum:()=>({hd:[ON_.get(S[0].i)?.h?1:0,ON_.get(S[1].i)?.h?1:0],n,ia:S[0].i,ib:S[1].i,w:+S[1].w.toFixed(2),mod,on:ON_.size,yuk})};
  fotoDizin().then(d=>{if(!d)return;n=FN.n;P=FN.P;AZ=new Uint16Array(d,4+n*8,n);DZ=new Uint16Array(d,4+n*10,n);ID=new Uint8Array(d,4+n*12,n*16);/* GEN: fotoğraf aralığı geniş (≥ 14,5 m) diziler: hızlıyken de her fotoğraf kullanılır */GEN=new Uint8Array(n);for(let i=0;i<n;i++){const q=i<n-1&&DZ[i+1]===DZ[i]?i+1:i-1;GEN[i]=q>=0&&DZ[q]===DZ[i]&&Math.hypot(P[q*2]-P[i*2],P[q*2+1]-P[i*2+1])>14.5?1:0}
    for(let i=0;i<n;i++){const k=Math.floor(P[i*2]/HC)*8192+Math.floor(P[i*2+1]/HC);let s=K.get(k);if(!s)K.set(k,s=[]);s.push(i)}});
  const kim=i=>{let s='';for(let k=0;k<16;k++){s+=hx(ID[i*16+k]);if(k===3||k===5||k===7||k===9)s+='-'}return s};
  const dok=(m,renk)=>{const t=new T.Texture(m);t.flipY=false;if(renk)t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=!!renk;t.magFilter=T.LinearFilter;t.minFilter=renk?T.LinearMipmapLinearFilter:T.LinearFilter;if(renk)t.anisotropy=8;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t};
  const al=u=>fetch(u,{mode:'cors',credentials:'omit'}).then(r=>r.ok?r.blob():Promise.reject()).then(q=>createImageBitmap(q,{colorSpaceConversion:'none',premultiplyAlpha:'none'}));
  /* taşıt yolu maskesi: çekim yerinin çevresindeki yollar (yaya yolu, ray, dere hariç) */
  const mcv=document.createElement('canvas');mcv.width=mcv.height=MP;const mx=mcv.getContext('2d',{willReadFrequently:true});
  const maske=i=>{const x0=P[i*2],z0=P[i*2+1],s=MP/MB;mx.globalCompositeOperation='source-over';mx.fillStyle='#000';mx.fillRect(0,0,MP,MP);mx.globalCompositeOperation='lighter';mx.lineCap='round';const gor=new Set,L=[];
    for(let a=Math.floor((x0-MB/2-V.X0)/KB);a<=Math.floor((x0+MB/2-V.X0)/KB);a++)for(let b=Math.floor((z0-MB/2-V.Z0)/KB);b<=Math.floor((z0+MB/2-V.Z0)/KB);b++){if(a<0||b<0||a>=V.NX||b>=V.NZ)continue;for(const k of V.YK[a+b*V.NX]){if(gor.has(k))continue;gor.add(k);const r=V.QW[k];if(V.S[r]===6||V.S[r]===8)continue;L.push(k)}}
    /* kırmızı: taşıt yolu; yeşil: 3,5 m genişletilmişi (konum hatası payı) */for(const [renk,ek] of[['#f00',-.25],['#0f0',3.5]]){mx.strokeStyle=renk;for(const k of L){mx.lineWidth=Math.max(1,(V.W[V.QW[k]]+ek)*2*s);mx.beginPath();mx.moveTo((V.QX[k]-x0)*s+MP/2,(V.QZ[k]-z0)*s+MP/2);mx.lineTo((V.QX[k+1]-x0)*s+MP/2,(V.QZ[k+1]-z0)*s+MP/2);mx.stroke()}}
    const d=mx.getImageData(0,0,MP,MP).data,r=new Uint8Array(MP*MP*2);for(let q=0;q<MP*MP;q++){r[q*2]=d[q*4];r[q*2+1]=d[q*4+1]}const t=new T.DataTexture(r,MP,MP,T.RGFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
  /* yer düzlemi: fotoğrafın çekildiği yerde yolun yüksekliği + yolun gidiş yönündeki eğimi; yana eğim yok (yol enine düzdür).
     Yere yatık bakışta birkaç santimlik yükseklik hatası dokuyu metrelerce kaydırır; arazinin yan eğimi kullanılırsa iki fotoğrafın yeri üst üste oturmaz */
  /* derinlik dosyası: 512 × 664 gri, 166 satırlık dört bölüm: derinlik, sınıf (tür·40 + kenar·10), sol dolgu, sağ dolgu */
  const dcv=document.createElement('canvas');dcv.width=512;dcv.height=664;const dx_=dcv.getContext('2d',{willReadFrequently:true});
  const derin=bm=>{dx_.drawImage(bm,0,0);bm.close();const d=dx_.getImageData(0,0,512,664).data,N=512*166,r=new Uint8Array(N*4);for(let q=0;q<N;q++){r[q*4]=d[q*4];r[q*4+1]=d[(q+2*N)*4];r[q*4+2]=d[(q+N)*4];r[q*4+3]=d[(q+3*N)*4]}
    const t=new T.DataTexture(r,512,166,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t};
  /* fotoğraftaki asfaltın rengi: gidiş yönünde ve arkada, ufkun 14–30° altındaki yolun parlaklığa göre %40'lık dilimi (çizgiler ve gölgeler dışarıda kalır) */
  const rcv=document.createElement('canvas');rcv.width=128;rcv.height=64;const rx=rcv.getContext('2d',{willReadFrequently:true});
  const yolRenk=bm=>{rx.drawImage(bm,0,0,128,64);const L=[];for(const x0 of[26,90]){const d=rx.getImageData(x0,37,12,6).data;for(let q=0;q<d.length;q+=4)L.push([d[q]+d[q+1]*2+d[q+2],d[q],d[q+1],d[q+2]])}
    L.sort((a,b)=>a[0]-b[0]);const a=Math.floor(L.length*.3),b=Math.floor(L.length*.5),o=[0,0,0];for(let q=a;q<b;q++)for(let k=0;k<3;k++)o[k]+=Math.pow(L[q][k+1]/255,2.2);return o.map(v=>v/(b-a))};
  /* yolun kendi eğimi (gidiş yönünde, komşu fotoğrafların yer yüksekliğinden): derinlik bu eğimle ölçeklendi */
  const yolE=i=>{let a=i,b=i;const u=k=>Math.hypot(P[k*2]-P[i*2],P[k*2+1]-P[i*2+1]);while(a>0&&DZ[a-1]===DZ[i]&&u(a)<18&&u(a-1)<45)a--;while(b<n-1&&DZ[b+1]===DZ[i]&&u(b)<18&&u(b+1)<45)b++;
    const dx=P[b*2]-P[a*2],dz=P[b*2+1]-P[a*2+1],L=Math.hypot(dx,dz);if(L<2)return[0,0];const s=(H(P[b*2]+OX,P[b*2+1]+OZ)-H(P[a*2]+OX,P[a*2+1]+OZ))/L/L;return[s*dx,s*dz]};
  const duzlem=i=>{const e=yolE(i);return[H(P[i*2]+OX,P[i*2+1]+OZ),e[0],e[1],e[0],e[1]]};
  const iste=i=>{if(i<0||i>=n||ON_.has(i)||yuk>3)return;const e={c:null,d:null,z:performance.now()};ON_.set(i,e);yuk++;const id=kim(i);
    Promise.all([al(KOK+id+'/sd.jpg'),al('bursa/der/'+id+'.webp')]).then(([c,d])=>{e.r=yolRenk(c);e.c=dok(c,1);e.d=derin(d);e.m=maske(i);e.p=duzlem(i);yuk--;
      while(ON_.size>ON){let en=-1,ez=1e99;for(const [j,q] of ON_)if(j!==S[0].i&&j!==S[1].i&&q.c&&q.z<ez){ez=q.z;en=j}if(en<0)break;const q=ON_.get(en);q.c.dispose();q.d.dispose();q.m.dispose();hdSil(q);q.c=null;ON_.delete(en)}}).catch(()=>{yuk--;e.hata=1;setTimeout(()=>ON_.get(i)===e&&ON_.delete(i),15000)})};
  const hazir=i=>i>=0&&!!ON_.get(i)?.c;
  /* asıl çözünürlük: yalnız çizilen iki fotoğraf ve sıradaki için, yavaş giderken; en çok HDN fotoğrafınki bellekte durur. Dokular ekran kartına kare başına bir tane yollanır (takılma olmasın) */
  const HD=!location.search.includes('hdyok')&&(location.search.includes('hd=1')||!(navigator.maxTouchPoints>1)),HDN=4,HQ=[];let hy=0,ileri=-1;
  const hdSil=e=>{if(e.h){for(const t of e.h)t.dispose();e.h=null}e.hi=0};
  const hdIste=i=>{const e=ON_.get(i);if(!HD||!e||!e.c||e.hi||hy>1)return;e.hi=1;hy++;const id=kim(i),kok=KOK.replace('api/pictures/','derivatives/')+id.slice(0,2)+'/'+id.slice(2,4)+'/'+id.slice(4,6)+'/'+id.slice(6,8)+'/'+id.slice(9)+'/tiles/';
    Promise.all(['1_1','2_1','1_2','2_2'].map(k=>al(kok+k+'.jpg'))).then(B=>{hy--;if(ON_.get(i)!==e||!e.c){for(const b of B)b.close();e.hi=0;return}const D=B.map(b=>{const t=dok(b,1);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t});HQ.push({e,i,D,k:0})}).catch(()=>{hy--;e.hi=2;setTimeout(()=>{if(e.hi===2)e.hi=0},20000)})};
  const hdTik=()=>{const q=HQ[0];if(q){if(ON_.get(q.i)!==q.e||!q.e.c){for(const t of q.D)t.dispose();q.e.hi=0;HQ.shift()}else{ren.initTexture(q.D[q.k++]);if(q.k>3){q.e.h=q.D;HQ.shift()}}}
    /* fazlası: çizilmeyenlerden en eski bakılan */let c=0;for(const [j,e] of ON_)if(e.h)c++;while(c>HDN){let en=null,ez=1e99;for(const [j,e] of ON_)if(e.h&&j!==S[0].i&&j!==S[1].i&&e.z<ez){ez=e.z;en=e}if(!en)break;hdSil(en);c--}};
  const koy=(s,k)=>{const i=s.i,e=ON_.get(i),u=s.m.material.uniforms,x=P[i*2]+OX,z=P[i*2+1]+OZ,az=AZ[i]*.01*Math.PI/180;u.tC.value=e.c;u.tD.value=e.d;u.tM.value=e.m;u.uC.value.set(x,e.p[0]+YK,z,az);u.uD.value.set(e.p[0],e.p[1],e.p[2]);u.uG.value.set(e.p[1]-e.p[3],e.p[2]-e.p[4]);u.uK.value=k;u.uR.value.set(e.r[0],e.r[1],e.r[2]);e.z=performance.now();const h=e.h;u.uH.value=h?1:0;u.tH0.value=h?h[0]:null;u.tH1.value=h?h[1]:null;u.tH2.value=h?h[2]:null;u.tH3.value=h?h[3]:null};
  /* kip: 0 kapalı, 1 eriyerek açılıyor / kapanıyor (oyunun kendi dünyası da çizilir), 2 tam açık */
  let hedef=0,op=0;function ac(v){hedef=v?1:0}
  const kip=dt=>{op=clamp(op+(hedef?1:-1)*dt/.45,0,1);if(S[0].i<0||!hazir(S[0].i))op=0;const m=op>=.999?2:op>0?1:0;if(mod!==m){mod=m;dort.visible=m>0;U.uFk.value.x=m>1?1:0;gizle(m>1);gok.visible=m<2;if(!m)S[0].i=S[1].i=-1}hm.uniforms.uOp.value=op};
  /* ana çizimden hemen önce: iki kabuk kendi hedefine */
  const bos=new T.Texture,v3=new T.Vector3,v2=new T.Vector2,m4=new T.Matrix4,rk=new T.Color;
  onCiz.push(()=>{if(o.anlik){say=0;o.tik(1)}/* deneme: her karede seçim yenilenir */if(!mod)return;ren.getDrawingBufferSize(v2);const es=ren.getRenderTarget(),ea=ren.getClearAlpha();ren.getClearColor(rk);ren.setClearColor(0,0);const u=hm.uniforms,k=1-.8*U.uNight.value;
    for(const s of S){if(s.rt.width!==v2.x||s.rt.height!==v2.y)s.rt.setSize(v2.x,v2.y);ren.setRenderTarget(s.rt);ren.clear();if(s.i>=0&&hazir(s.i)){koy(s,k);ren.render(s.s,cam)}}
    ren.setRenderTarget(es);ren.setClearColor(rk,ea);const a=S[0],b=S[1],ea_=ON_.get(a.i),eb=hazir(b.i)?ON_.get(b.i):ea_;
    u.tA.value=a.rt.texture;u.dA.value=a.rt.depthTexture;u.tB.value=b.rt.texture;u.dB.value=b.rt.depthTexture;u.cA.value=ea_.c;u.cB.value=eb.c;u.eA.value=ea_.d;u.eB.value=eb.d;u.uCA.value.copy(a.m.material.uniforms.uC.value);u.uCB.value.copy((hazir(b.i)?b:a).m.material.uniforms.uC.value);
    {let q=0;for(const t of trafik.liste){if(q>7)break;if(t.gizli)continue;const dx=t.x-cam.position.x,dz=t.z-cam.position.z;if(dx*dx+dz*dz<4900)u.uTr.value[q++].set(t.x,t.y,t.z,t.h)}for(;q<8;q++)u.uTr.value[q].set(0,-1e5,0,0)}
    u.uW.value=hazir(b.i)?b.w:0;{const w=u.uW.value,ra=ea_.r,rb=eb.r;U.uFaC.value.set((ra[0]*(1-w)+rb[0]*w)*k,(ra[1]*(1-w)+rb[1]*w)*k,(ra[2]*(1-w)+rb[2]*w)*k,0)}u.uPx.value.set(1/v2.x,1/v2.y);u.nf.value.set(cam.near,cam.far);u.uK.value=k;u.uIVP.value.copy(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert())});
  o.tik=dt=>{sec(dt);kip(dt);if(HD){hdTik();if(mod&&A.v<15){hdIste(S[0].i);hdIste(S[1].i);if(ileri>=0)hdIste(ileri)}}};const KABUK=location.search.includes('kabuk'),sec=dt=>{if(!n||!acik||!KABUK){ac(0);return}/* fotoğraf kabuğu kapalı (adres satırında kabuk yazınca açılır): yerini sabit gerçek cepheler aldı (bursa-karo.js, cepEk) */
    if(!(say++%2)){/* fotoğraf çifti kameranın GER metre gerisindeki noktaya göre seçilir: çift değişirken bırakılan fotoğrafın payı sıfırdır ve yenisinin altındaki boşluk (fotoğrafı çeken arabanın yeri) kameranın arkasında kalmıştır; değişim görünmez */
      cam.getWorldDirection(v3);const fl=Math.hypot(v3.x,v3.z)||1,cx=cam.position.x-OX-v3.x/fl*GER,cz=cam.position.z-OZ-v3.z/fl*GER,da=S[0].i>=0?DZ[S[0].i]:-1,I=Math.floor(cx/HC),J=Math.floor(cz/HC);let en=-1,ed=1e9;/* hızlı gidişte iki fotoğrafta bir (seyrek ama zamanında): yavaşlayınca hepsi */kat=A.v>27?2:A.v<20?1:kat;
      for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){const s=K.get(i*8192+j);if(s)for(const q of s){if(kat>1&&!GEN[q]&&q%kat)continue;const d=Math.hypot(P[q*2]-cx,P[q*2+1]-cz)-(DZ[q]===da?10:0);if(d<ed){ed=d;en=q}}}
      if(en<0||ed>32){if(ed>45)ac(0);return}
      /* kameranın arasında durduğu iki fotoğraf ve aradaki yeri (0..1) */const ad=GEN[en]?1:kat;let kom=-1,t=0;for(const y of[ad,-ad]){const q=en+y;if(q<0||q>=n||DZ[q]!==DZ[en])continue;const ux=P[q*2]-P[en*2],uz=P[q*2+1]-P[en*2+1],L=ux*ux+uz*uz,s=((cx-P[en*2])*ux+(cz-P[en*2+1])*uz)/L;if(L<900*ad*ad&&s>t){t=s;kom=q}}
      iste(en);iste(kom);const vx=Math.sin(A.h),vz=Math.cos(A.h);/* gidiş yönünde ön yükleme: hız × 3 sn kadar ilerisi (en az iki fotoğraf), yakından uzağa */for(const y of[ad,-ad]){const q=en+y;if(q>=0&&q<n&&DZ[q]===DZ[en]&&(P[q*2]-P[en*2])*vx+(P[q*2+1]-P[en*2+1])*vz>0){ileri=q;const uz=Math.max(26,A.v*3);for(let m=1,r=q;m<ON-4&&r>=0&&r<n&&DZ[r]===DZ[en];m++,r+=y){iste(r);if(m>1&&Math.hypot(P[r*2]-P[en*2],P[r*2+1]-P[en*2+1])>uz)break}}}
      if(hazir(en)){const kh=hazir(kom);/* yuvalar: ortak fotoğraf yerinde kalır, payı sürer */
        if(S[1].i===en||S[0].i===kom&&kh){const q=S[0];S[0]=S[1];S[1]=q;S[1].w=1-S[1].w;if(S[0].i!==en){S[0].i=en}}
        if(S[0].i!==en){S[0].i=en;S[1].w=0}if(kh){if(S[1].i!==kom){S[1].i=kom;S[1].w=Math.min(S[1].w,.02)}S[1].h=t*t*(3-2*t)}else{S[1].h=0;if(S[1].w<.01)S[1].i=-1}}}
    if(S[0].i<0||!hazir(S[0].i)){ac(0);return}
    /* çizilen fotoğraf geride kaldıysa (sıradaki inmedi: hızlı gidiş, yavaş bağlantı) uzaktan bakılan fotoğraf bozuk görünür: oyunun kendi dünyasına dönülür, fotoğraf gelince yeniden açılır */
    {const q=S[0].i,d=Math.hypot(P[q*2]+OX-cam.position.x,P[q*2+1]+OZ-cam.position.z);if(d>(mod?24:17)+(kat>1?11:0)){ac(0);return}}ac(1);S[1].w+=(S[1].h-S[1].w)*Math.min(1,dt*9)};
  return o}
