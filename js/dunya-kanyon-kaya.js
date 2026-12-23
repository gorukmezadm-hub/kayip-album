/* Kayıp Albüm – kanyonun kayası: tabakalı dik duvarlar, doğal kemerler, iri taşlar, kaya malzemesi, uzak gölge
   Tabaka: her yükseklikte aynı sırayla gelen katmanlar (KAT); sert olan öne çıkar, yumuşak olan oyulur, aralarında yatay derz vardır.
   kayaDuvar(cizgi,o)  çizgi: [{x,z,nx,nz (kayadan dışarı), dal (0 boğaz duvarı, 1 açık çöl: teraslı, eteği döküntülü)},..] → köşe ızgarası → geometriler
   kemer(o)            yolun üstünden geçen doğal köprü
   gk(m)               malzemeye kanyonun uzak gölgesini ve gökyüzü açıklığını bağlar (şehrin yükseklik haritası burada geçmez) */
import {T,U,clamp,lerp,sst,mal,tane,DOKU} from './cekirdek.js';
import {dk,ORTA} from './sehir.js';

/* ---------- gürültü ---------- */
const NB=32,ORG=(()=>{let s=4711;const a=new Float32Array(NB*NB*NB);for(let i=0;i<a.length;i++)a[i]=(s=(s*16807)%2147483647)/2147483647;return a})();
export function gur(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const a=X&31,b=(X+1)&31,c=(Y&31)<<5,d=((Y+1)&31)<<5,e=(Z&31)<<10,f=((Z+1)&31)<<10,O=ORG,
  p=O[a|c|e]+(O[b|c|e]-O[a|c|e])*u,q=O[a|d|e]+(O[b|d|e]-O[a|d|e])*u,r=O[a|c|f]+(O[b|c|f]-O[a|c|f])*u,s=O[a|d|f]+(O[b|d|f]-O[a|d|f])*u,g=p+(q-p)*v,h=r+(s-r)*v;return g+(h-g)*w}
export const gur2=(x,z)=>gur(x,7.3,z);
const kivrim=(x,y,z)=>gur(x,y,z)*.57+gur(x*2.1+9,y*2.1,z*2.1)*.28+gur(x*4.3,y*4.3+5,z*4.3)*.15;

/* ---------- tabakalar ---------- */
/* m: masif kat (dik eklemlerle bloklara ayrılmış uçurum), ötekiler ince katman paketleri */
const KAT=(()=>{let s=977,y=-8;const r=()=>(s=(s*16807)%2147483647)/2147483647,L=[],ek=(k,m,q)=>{L.push({y,k,s:q,d:.2+r()*.4,m});y+=k};ek(12.5,0,.2);while(y<125){ek(5.5+r()*6.5,1,.35+r()*.5);for(let i=2+Math.floor(r()*4);i>0;i--)ek(.55+r()*1.25,0,(r()-.62)*1.9)}return L})();
const har=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};

/* ---------- duvar ---------- */
/* o: {b (taban y), h (tepe y), h2(x,z) tepe oynaması, dalt ön taşma, parca: köşe sayısı} */
export function kayaDuvar(C,o){const n=C.length,kap=!!o.kapali,B=o.b,H=o.h,R=[];/* satırlar: [y', katman, yer] */
  R.push([B-2.2,-1,0]);if(o.etek!==0)for(const y of[B-.6,B+.5,B+1.6,B+3.2,B+5.2])R.push([y,-1,0]);const y0=B+(o.etek!==0?6:0);
  KAT.forEach((k,i)=>{const a=k.y,b=k.y+k.k;if(b<y0||a>H-.6)return;const P=o.kaba?(k.m?[a+.05,b-.12]:[(a+b)/2]):k.m?[a+.05,a+.4]:k.k>1?[a+.05,(a+b)/2,b-.07]:[a+.06,b-.07];if(k.m&&!o.kaba){const n=Math.max(2,Math.round((k.k-1)/1.35));for(let q=1;q<n;q++)P.push(a+.4+(k.k-.9)*q/n);P.push(b-.5,b-.07)}for(const y of P)if(y>y0-.4&&y<H-.3)R.push([y,i,(y-a)/k.k])});R.push([H,99,1]);
  const m=R.length,kb=KAT.findIndex(k=>k.y>B+(H-B)*.5),kc=KAT.findIndex(k=>k.y>B+(H-B)*.79),UST=[[1.1,.35],[3.2,.6],[8.5,.9]],M=m+UST.length,ps=new Float32Array(n*M*3),ak=new Float32Array(n*M*4),E=new Float32Array(m);
  for(let i=0;i<n;i++){const c=C[i],{x,z}=c,dl=c.dal||0,gr=c.ger??dl,al=c.u,tb=(c.b??B),tp=(c.ust??H)+(o.oyna??1)*((gur2(x*.045,z*.045)-.5)*6*(.35+dl)+(gur2(x*.21+5,z*.21)-.5)*2.4),
      dl2=(gur(x*.055,1.7,z*.055)-.5)*2,ky=gur(x*.115+4,9.2,z*.115),kc2=Math.exp(-Math.pow((ky-.5)/.045,2)),ky3=gur(x*.31+14,3.2,z*.31),kc3=Math.exp(-Math.pow((ky3-.5)/.06,2)),bz=1-dl;
    for(let j=0;j<m;j++){const [y,k,t]=R[j],K=KAT[k],f=(y-B)/(H-B),yk=y-B;let e=0;
      if(k<0){const u=clamp((y-B+.6)/6.6,0,1);e=dl*(1-u)*(1-u*.35)*9.5+bz*(1-sst(0,1.8,yk))*.75+(gur(x*.33,y*.4,z*.33)-.5)*(1.7*dl+.5)}
      else{const s=K?K.s:-.3;e=s*.85+(t<.12||t>.93?-(K?.d||.2)*(K?.m?.6:1):0);
        if(K?.m){/* dik eklem: bloklar farklı derinlikte, araları yarık */const w=3.1+har(k,2)*2.2,g0=(al+(gur(x*.2,y*.16,z*.2)-.5)*1.5)/w+har(k,5),id=Math.floor(g0),ff=Math.min(g0-id,1+id-g0)*w;e+=(har(id,k)-.5)*1.7*(1+dl*.6)-(ff<.55?.75*(1-ff/.55):0)+(har(id+Math.floor((y+har(id,9)*4)/3.4)*7,k)-.5)*.55}
        // taraçalar: açık çöl tarafında üst katlar geriye çekilir
        if(gr)e-=gr*((k>=kb?5.5+4*gur2(x*.03+3,z*.03):0)+(k>=kc?4.5+3*gur2(x*.04,z*.04+8):0))}
      const g=sst(1,9,yk);e+=dl2*(1.1+1.9*dl)*(.35+.65*g)-kc2*(1.5+.9*dl)*(.5+.5*g)-kc3*.55+(gur(x*.09,y*.08+3,z*.09)-.5)*3.2*g+(kivrim(x*.27,y*.16,z*.27)-.5)*1.1+(gur(x*.9,y*1.1,z*.9)-.5)*.3;
      // boğazda yola taşmasın: arabanın boyunda duvar çizgisinin önüne en çok 0,9 m, yukarıda 4 m çıkar
      if(bz>.01){const s=lerp(.9,4,sst(4,14,yk));if(e>s*bz+99*dl)e=s}
      /* sivri köşede üst katlar gaga gibi öne çıkmasın */if(e>0&&yk>5&&(c.kap??1)<1)e*=.25+.75*c.kap;
      E[j]=e;const w=(i*M+j)*3,yy=tb+(y-B)*(tp-tb)/(H-B);ps[w]=x+c.nx*e;ps[w+1]=yy;ps[w+2]=z+c.nz*e}
    c.tx=x+c.nx*E[m-1];c.tz=z+c.nz*E[m-1];c.ty=tp;
    // köşe karartması: üstündeki çıkıntının altı, derzin içi, yarık, duvar dibi
    for(let j=0;j<m;j++){const [y,k,t]=R[j];let ust=0;for(let q=j+1;q<m&&R[q][0]-y<3.4;q++)ust=Math.max(ust,(E[q]-E[j])*(1-(R[q][0]-y)/3.6));let a=1-Math.min(.55,ust*.42);if(k>=0&&(t<.12||t>.93))a*=.66;a*=1-.5*kc2-.3*kc3;a*=.62+.38*sst(-.3,2.6,y-B);a*=1-.18*clamp(-dl2,0,1);const w=(i*M+j)*4;ak[w]=y;ak[w+1]=clamp(a,.16,1);ak[w+2]=k<0?dl:0;ak[w+3]=al}
    for(let j=0;j<UST.length;j++){const q=(i*M+m+j)*3,w=(i*M+m+j)*4,b=(i*M+m-1)*3;const kq=c.kap??1;ps[q]=ps[b]-c.nx*UST[j][0]*kq;ps[q+1]=ps[b+1]+UST[j][1]+(gur2(x*.3+j,z*.3)-.5)*.5;ps[q+2]=ps[b+2]-c.nz*UST[j][0]*kq;ak[w]=H+UST[j][1];ak[w+1]=1;ak[w+2]=0;ak[w+3]=al}}
  /* sahanlıklar: üstündeki satır geriye çekilen, yola yakın yerler (bitki tutunur) */
  if(o.raf)for(let i=0;i<n;i++){const c=C[i];if(c.uz>34||o.gorunmez?.(c))continue;for(let j=0;j<m-1;j++){const f=E[j]-E[j+1],yk=R[j][0]-B;if(f>.42&&yk>5&&yk<40&&har(i*3.7,j*1.3)<.17){const w=(i*M+j)*3;o.raf.push([ps[w]-c.nx*f*.45,ps[w+1]+(ps[w+4]-ps[w+1])*.45,ps[w+2]-c.nz*f*.45])}}}
  // yüzey yönleri bütün ızgarada bir kez, sonra parçalara bölünür (ek yerinde çizgi kalmaz)
  const nn=new Float32Array(n*M*3),kes=kap?n:n-1,fy=(()=>{let t=0;for(let i=0;i<kes;i+=3){const a=C[i],b=C[(i+1)%n];t+=-(b.z-a.z)*a.nx+(b.x-a.x)*a.nz}return t<0?-1:1})();for(let i=0;i<kes;i++){const i2=(i+1)%n;for(let j=0;j<M-1;j++){const a=(i*M+j)*3,b=(i2*M+j)*3,c=(i*M+j+1)*3,d=(i2*M+j+1)*3,ux=ps[d]-ps[a],uy=ps[d+1]-ps[a+1],uz=ps[d+2]-ps[a+2],vx=ps[c]-ps[b],vy=ps[c+1]-ps[b+1],vz=ps[c+2]-ps[b+2],X=(uy*vz-uz*vy)*fy,Y=(uz*vx-ux*vz)*fy,Z=(ux*vy-uy*vx)*fy;for(const q of[a,b,c,d]){nn[q]+=X;nn[q+1]+=Y;nn[q+2]+=Z}}}
  for(let i=0;i<nn.length;i+=3){const l=Math.hypot(nn[i],nn[i+1],nn[i+2])||1;if(l===1&&!nn[i])nn[i+1]=1;nn[i]/=l;nn[i+1]/=l;nn[i+2]/=l}
  const G=[],PR=o.parca||44;for(let i0=0;i0<kes;i0+=PR){const s=Math.min(PR,kes-i0),p=new Float32Array((s+1)*M*3),q=new Float32Array((s+1)*M*3),k=new Float32Array((s+1)*M*4),ix=[];for(let i=0;i<=s;i++){const a=((i0+i)%n)*M;p.set(ps.subarray(a*3,(a+M)*3),i*M*3);q.set(nn.subarray(a*3,(a+M)*3),i*M*3);k.set(ak.subarray(a*4,(a+M)*4),i*M*4)}
    for(let i=0;i<s;i++)for(let j=0;j<M-1;j++){if(o.gorunmez?.(C[(i0+i)%n]))break;const a=i*M+j,b=a+M;if(fy>0)ix.push(a,b,a+1,b,b+1,a+1);else ix.push(a,a+1,b,b,a+1,b+1)}
    if(!ix.length)continue;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('aK',new T.BufferAttribute(k,4));g.setIndex(ix);G.push(g)}
  return G}

/* doğal kemer: yolu dik kesen düzlemde açıklık; o: {x,z,h (yol yönü), y (yol), ac (yarım açıklık), yuk (açıklığın yüksekliği), ust (tepe yüksekliği), dis (bacakların dış kenarı), kal (yarım kalınlık), acik: ayrık kemer} */
export function kemer(o){const n=o.n||46,m=30,ps=[],ak=[],ix=[],sx=-Math.cos(o.h),sz=Math.sin(o.h),fx=Math.sin(o.h),fz=Math.cos(o.h);
  for(let i=0;i<=n;i++){const u=lerp(-o.dis,o.dis,i/n),a=Math.abs(u)/o.ac,yb=a<1?o.yuk*Math.pow(1-Math.pow(a,2.3),.55):-2.5,q=Math.abs(u)/o.dis,yt=o.acik?Math.max(yb+.4,o.ust*Math.pow(Math.max(0,1-Math.pow(q,3.2)),.7)-1.5+(gur2(u*.16,o.x)-.5)*3*(1-q)):o.ust+(gur2(u*.12,o.z)-.5)*5,kl=o.kal*(1+.45*q*q+(gur2(u*.1+7,o.x)-.5)*.5)*(o.acik?Math.pow(Math.max(.02,1-Math.pow(q,9)),.5):1);
    for(let j=0;j<=m;j++){const t=j/m*Math.PI*2,c=Math.cos(t),s=Math.sin(t),P=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);let y=lerp(yb,yt,.5-.5*P(c)),w=kl*P(s);const X=o.x+sx*u+fx*w,Z=o.z+sz*u+fz*w,Y=o.y+y,k=KAT.find(k=>k.y+k.k>Y)||KAT[0],r=(Y-k.y)/k.k,e=(k.s*.55+(r<.12||r>.9?-.3:0)+(kivrim(X*.22,Y*.25,Z*.22)-.5)*2.2+(gur(X*.8,Y,Z*.8)-.5)*.3)*(o.acik?Math.min(1,(1-q)*6):1),altta=a<1&&P(c)>.7;
      y=Y+(altta?Math.max(0,(gur(X*.3,2,Z*.3)-.5)*1.6):0);ps.push(o.x+sx*u+fx*(w+Math.sign(s)*(Math.abs(s)>.2?e:0)),y+(P(c)<-.7?e*.5:0),o.z+sz*u+fz*(w+Math.sign(s)*(Math.abs(s)>.2?e:0)));ak.push(Y,clamp((altta?.5:1)*(r<.12||r>.9?.7:1)*(.6+.4*sst(-1,3,y-o.y)),.2,1),0,u+w*1.1)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('aK',new T.Float32BufferAttribute(ak,4));g.setIndex(ix);g.computeVertexNormals();
  // halkanın birleştiği yerde yönleri eşitle; yüz içe bakıyorsa çevir
  const N=g.attributes.normal,PO=g.attributes.position;for(let i=0;i<=n;i++){const a=i*(m+1),b=a+m,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  const o0=(n>>1)*(m+1)+(m>>1);if(N.getY(o0)<0){const I=g.index;for(let i=0;i<I.count;i+=3){const t=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,t)}for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}void PO;return g}

/* kopmuş taş: yüzleri kırık, tabanı düz */
export function tasGeo(t=1,d=2){const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,k=[],H={};for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);/* birkaç düzlemle kesilir: köşeli blok */for(let q=0;q<7;q++){const a=q*2.4+t*1.7,b=Math.sin(q*1.9+t)*.8,nx=Math.cos(a)*Math.cos(b),ny=Math.sin(b),nz=Math.sin(a)*Math.cos(b),e=x*nx+y*ny+z*nz-(.55+.2*gur(q,t*3.3,1));if(e>0){x-=nx*e;y-=ny*e;z-=nz*e}}const r=1+(gur(x*2.3+t*9,y*2.3,z*2.3)-.5)*.22;p.setXYZ(i,x*r,y*r*.82,z*r)}
  g.deleteAttribute('uv');const N=new Float32Array(p.count*3);g.computeVertexNormals();for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();const q=H[a]=H[a]||[0,0,0];q[0]+=g.attributes.normal.getX(i);q[1]+=g.attributes.normal.getY(i);q[2]+=g.attributes.normal.getZ(i)}
  for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join(),q=H[a],l=Math.hypot(...q)||1,f=.55;let x=lerp(g.attributes.normal.getX(i),q[0]/l,f),y=lerp(g.attributes.normal.getY(i),q[1]/l,f),z=lerp(g.attributes.normal.getZ(i),q[2]/l,f);const s=Math.hypot(x,y,z)||1;N[i*3]=x/s;N[i*3+1]=y/s;N[i*3+2]=z/s;k.push(6+t*9+p.getY(i)*1.4,clamp(.62+p.getY(i)*.6,.35,1),0,p.getX(i)*1.2+p.getZ(i)*.9)}
  g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('aK',new T.Float32BufferAttribute(k,4));return g}

/* ---------- uzak gölge ve açıklık ---------- */
export const GB=640,GN=512;const uKG={value:null};
const KG=`uniform sampler2D uKG;
float kGo(vec3 p,vec3 n){vec2 s=normalize(uSunD.xz+1e-5),u=(p.xz-vec2(0.,-3000.)+n.xz*2.2+s*1.3)/${GB.toFixed(1)}+.5;if(max(abs(u.x-.5),abs(u.y-.5))>.497)return 1.;return 1.-smoothstep(0.,2.,textureLod(uKG,u,0.).r-p.y-.5-max(n.y,0.)*.5);}
float kAc(vec3 p,vec3 n){vec2 u=(p.xz-vec2(0.,-3000.)+n.xz*7.)/${GB.toFixed(1)}+.5;if(max(abs(u.x-.5),abs(u.y-.5))>.497)return 1.;float h=max(textureLod(uKG,u,0.).g-max(p.y,0.),0.);return mix(1.,.3,smoothstep(0.,26.,h))*mix(.82,1.,clamp(n.y*.5+.6,0.,1.));}
`;
export const gk=m=>{const d=m.onBeforeCompile,son=s=>{d(s);s.uniforms.uKG=uKG;s.fragmentShader=s.fragmentShader.replace('float h11(float p)',()=>KG+'float h11(float p)').replace('uzakG(p,n),k','kGo(p,n),k').replace('acik(wP,nW)','kAc(wP,nW)');m.userData.sh=s};m.onBeforeCompile=son;return m};
let gA=null,hG=null,aG=null,kT=null,sonX=9,sonY=9;const HF=T.DataUtils.toHalfFloat;
/* kütleler: [[ [x,z],.. ], yükseklik] çokgenleri; tuvalde boyanıp yükseklik olarak okunur */
export function golgeKur2(L,cx,cz){const c=document.createElement('canvas');c.width=c.height=GN;const q=c.getContext('2d',{willReadFrequently:true}),s=GN/GB;q.fillStyle='#000';q.fillRect(0,0,GN,GN);for(const [P,h] of L){const v=Math.round(clamp(h*3,0,255));q.fillStyle=`rgb(${v},${v},${v})`;q.beginPath();P.forEach((p,i)=>q[i?'lineTo':'moveTo']((p[0]-cx+GB/2)*s,(p[1]-cz+GB/2)*s));q.closePath();q.fill()}
  const d=q.getImageData(0,0,GN,GN).data;hG=new Float32Array(GN*GN);for(let i=0;i<GN*GN;i++)hG[i]=d[i*4]/3;let A=hG.map(v=>Math.min(v,46)),B=new Float32Array(GN*GN);const r=9;for(let t=0;t<2;t++)for(const [a,b] of[[1,GN],[GN,1]]){for(let j=0;j<GN;j++){let u=0;const o=j*b;for(let i=-r;i<=r;i++)u+=A[o+clamp(i,0,GN-1)*a];for(let i=0;i<GN;i++){B[o+i*a]=u/(2*r+1);u+=A[o+Math.min(GN-1,i+r+1)*a]-A[o+Math.max(0,i-r)*a]}}[A,B]=[B,A]}aG=A;sonX=9;gunesGolge()}
/* (x,z)'deki masa dağın yüksekliği (yoksa 0) */
export const kutleY=(x,z)=>{const i=Math.round((x+GB/2)/GB*GN-.5),j=Math.round((z+3000+GB/2)/GB*GN-.5);return i<0||j<0||i>=GN||j>=GN||!hG?0:hG[j*GN+i]};
/* o noktada güneşi kesen çizginin yüksekliği (altı gölge) */
export const golgeY=(x,z)=>{const i=Math.round((x+GB/2)/GB*GN-.5),j=Math.round((z+3000+GB/2)/GB*GN-.5);return i<0||j<0||i>=GN||j>=GN||!gA?0:gA[j*GN+i]};
/* 5 metrelik kaba kütle haritası: karenin tamamı kayaysa yüksekliği, değilse 0 (görünürlük taraması için) */
export const KBN=128;export function kabaKutle(){const D=new Float32Array(KBN*KBN);for(let j=0;j<KBN;j++)for(let i=0;i<KBN;i++){let v=1e9;for(let b=0;b<4;b++)for(let a=0;a<4;a++)v=Math.min(v,hG[(j*4+b)*GN+i*4+a]);D[j*KBN+i]=v}return D}
/* güneş yönünde katlanan süpürme: her noktada güneşi kesen en yüksek çizgi */
export function gunesGolge(){if(!hG)return;const s=U.uSunD.value;if(Math.abs(s.x-sonX)+Math.abs(s.y-sonY)<.004)return;sonX=s.x;sonY=s.y;const m=Math.hypot(s.x,s.z)||1,t=Math.max(s.y,.13)/m,a=GB/GN,N=GN;let A=hG,B=new Float32Array(N*N),C=null;for(let b=1;b<300;b*=2){const ox=s.x/m*b,oz=s.z/m*b,X=Math.floor(ox),Z=Math.floor(oz),fx=ox-X,fz=oz-Z,e=b*a*t;for(let j=0;j<N;j++){const J=j+Z,o=j*N;for(let i=0;i<N;i++){const I=i+X;let v=A[o+i];if(I>=0&&J>=0&&I<N-1&&J<N-1){const q=J*N+I,w=(A[q]*(1-fx)+A[q+1]*fx)*(1-fz)+(A[q+N]*(1-fx)+A[q+N+1]*fx)*fz-e;if(w>v)v=w}B[o+i]=v}}const y=C||new Float32Array(N*N);C=A===hG?null:A;A=B;B=A===y?new Float32Array(N*N):y}
  gA=A;const d=new Uint16Array(N*N*2);for(let i=0;i<N*N;i++){d[i*2]=HF(A[i]);d[i*2+1]=HF(aG[i])}if(kT){kT.image.data.set(d)}else{kT=new T.DataTexture(d,N,N,T.RGFormat,T.HalfFloatType);kT.magFilter=kT.minFilter=T.LinearFilter}kT.needsUpdate=true;uKG.value=kT}

/* ---------- kaya malzemesi ---------- */
const kD=dk('kum','siva');
export const TABAKA=`vec3 tabaka(float ys,float al,out float fr){vec4 b1=texture2D(uNz,vec2(.37,ys*.0125)),b2=texture2D(uNz,vec2(.71+al*.0006,ys*.047)),b3=texture2D(uNz,vec2(al*.0052+.13,ys*.19));
 vec3 c=mix(vec3(.4,.115,.047),vec3(.57,.215,.088),smoothstep(.3,.68,b1.g));c=mix(c,vec3(.66,.385,.215),smoothstep(.56,.72,b2.a)*.8);c=mix(c,vec3(.24,.062,.034),smoothstep(.56,.7,b2.g)*.7);fr=b3.g;return c*(.74+.52*b3.g);}`;
export const kayaMal=()=>gk(mal({roughness:.96},{u:{...kD.u,tCatlakN:DOKU.catlakN,uGn:{value:tane}},vh:'attribute vec4 aK;varying vec4 vK;',v:'vK=aK;\n#ifdef USE_INSTANCING\nvec4 iK=instanceMatrix*vec4(transformed,1.);vK.x=iK.y*1.3+instanceMatrix[3].x;vK.w=iK.x*.9+iK.z*.8;\n#endif',fh:'varying vec4 vK;uniform sampler2D tCatlakN,uGn;vec3 gB=vec3(0.);float gAo=1.,gIs=0.;'+kD.h+TABAKA,
  alb:`{float al=vK.w,ust=smoothstep(.62,.86,nW.y),uz=1.-smoothstep(30.,150.,wL);vec2 u=vec2(al,wP.y);vec3 tn=normalize(vec3(-nW.z,0.,nW.x)+1e-4);if(abs(nW.y)>.8)u=wP.xz;
	vec4 n1=texture2D(uNz,u*.083),n2=texture2D(uNz,u*.017+.3),n3=texture2D(uNz,vec2(al*.062,wP.y*.0085)+.5),n4=texture2D(uNz,vec2(al*.23,wP.y*.021));
	float ys=vK.x+(n1.g-.5)*.8+(n2.a-.5)*1.6,f0,f1,dik=1.-smoothstep(.35,.7,nW.y);vec3 c=tabaka(ys,al,f0);f1=texture2D(uNz,vec2(al*.0052+.13,(ys+.22)*.19)).g;
	// dik çatlaklar: seyrek uzun yarıklar ve ince kırıklar; ikinci okuma yarığın yanını bulur (kabartma)
	vec2 k1=vec2(al*.021+(n1.a-.5)*.012,wP.y*.0062),k2=vec2(al*.083+(n1.g-.5)*.03,wP.y*.037+.4);float y1=texture2D(uNz,k1).b,y1b=texture2D(uNz,k1+vec2(.0045,0.)).b,y2=1.,y2b=1.;if(wL<150.){y2=texture2D(uNz,k2).b;y2b=texture2D(uNz,k2+vec2(.0045,.002)).b;}y1=1.-y1;y2=1.-y2;y1b=1.-y1b;y2b=1.-y2b;float kk=smoothstep(.38,.66,n1.a*.6+n2.g*.45);float ya=mix(1.,.42,(1.-y1)*dik*mix(.25,1.,kk))*mix(1.,.62,(1.-y2)*dik*smoothstep(.45,.7,n1.g*.7+n3.a*.4)*mix(.4,1.,uz));
	// çöl cilası: tepeden süzülen suyun bıraktığı koyu izler, arada açık tuz izi
	float ve=smoothstep(.5,.74,n3.g*.72+n4.g*.3)*dik*smoothstep(.3,.62,n2.g+.12);float yq=smoothstep(3.,16.,wL);c=mix(c,vec3(.105,.04,.028),ve*mix(.3,.66,yq));c=mix(c,vec3(.6,.4,.27),smoothstep(.66,.8,n4.a)*dik*.22);
	vec3 t1=texture2D(tSiva,u*.21).rgb/${ORTA.siva},t2=texture2D(tKum,u.yx*.057+.2).rgb/${ORTA.kum};vec4 q1=vec4(.5);if(wL<150.)q1=texture2D(tSivaN,u*.21);vec4 q2=texture2D(tCatlakN,u*.075);float yk=1.-smoothstep(5.,32.,wL);vec3 in1=vec3(.5),in2=vec3(.5);if(wL<32.){in1=texture2D(uGn,u*1.45).xyz;in2=texture2D(uNz,u*.61).rgb;}
	c*=mix(vec3(1.),t1,.85)*mix(vec3(1.),t2,.6)*(.8+.4*n1.a)*mix(.8,1.12,q2.a)*mix(1.,ya,mix(.55,1.,yq))*mix(1.,(.66+.68*in1.z)*(.72+.56*in2.g),yk*.85);
	// ince yatak çizgileri: masif katların yüzünde yatay damarlar
	float yt=dik*(1.-smoothstep(22.,75.,wL)),fy=.5,fz=.5;if(yt>.003){fy=texture2D(uNz,vec2(al*.009+.2,ys*.83)).g;fz=texture2D(uNz,vec2(al*.009+.2,(ys+.045)*.83)).g;}c*=1.+(fy-.5)*.75*yt;
	// kum tutan sahanlıklar ve dipteki döküntü
	float ku=max(smoothstep(.62,.86,nW.y+(n1.g-.5)*.35),vK.z*smoothstep(.2,.75,n1.g*.6+.45));vec3 km=mix(vec3(.42,.19,.095),vec3(.56,.31,.17),n2.g)*(.7+.6*n1.g)*mix(vec3(1.),t2,.7);c=mix(c,km,ku*.85);
	// şelalenin ıslattığı kaya: koyu, parlak, yosunlu
	float is=1.-smoothstep(2.5,9.5+4.*n1.g,length(wP.xz-vec2(259.5,-3078.)));if(is>.01){c=mix(c,c*.38,is);c=mix(c,vec3(.07,.13,.028)*(.6+.9*n1.r),is*smoothstep(.5,.66,n1.g*.6+n4.g*.4)*.85);}gIs=is;
	float yb=((y1b-y1)*1.5*mix(.4,1.,kk)+(y2b-y2)*.8*uz*kk)*dik,nx=(q1.x-.5)*1.1*uz+(q2.x-.5)*1.5+yb,ny=(q1.y-.5)*1.1*uz+(q2.y-.5)*1.5+(in1.y-.5)*yk*1.3;nx+=(in1.x-.5)*yk*1.3;
	gB=nW.y>.8?vec3(nx,0.,ny)*.8:tn*nx+vec3(0.,((f1-f0)*mix(1.1,3.,uz)*dik+(fz-fy)*1.7*yt)*(1.-ku)-ny,0.);
	gAo=vK.y*mix(1.,ya,.6);diffuseColor.rgb=c*mix(.72,1.,vK.y)*(1.-.35*uWet);}`,
  ro:'roughnessFactor=mix(roughnessFactor,.52,gIs);',no:'{vec3 yz=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(yz,normal)<0.)yz=-yz;normal=normalize(mix(normal,yz,.42));}normal=normalize(normal+(viewMatrix*vec4(gB,0.)).xyz);',li:'reflectedLight.indirectDiffuse*=gAo;reflectedLight.directDiffuse*=mix(.55,1.,gAo);reflectedLight.indirectSpecular*=mix(.15,.8,gIs);reflectedLight.directSpecular*=mix(.35,.6,gIs);'}));
