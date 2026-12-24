/* Kayıp Albüm – Bursa haritası: dosyaları okur, yolları ve yüksekliği hesaplar (ekrana bir şey çizmez)
   bursa/harita.bin  araclar/bursa/paket.py ile hazırlanır. Yollar, binalar, adlar: © OpenStreetMap katkıda bulunanlar (ODbL); yükseklik: Tilezen/AWS arazi karoları (SRTM ve ötekiler)
   Harita koordinatı: x doğu, z güney, metre; oyun dünyasında OX, OZ kadar kaydırılır (şehirden uzakta dursun) */
import {indir,clamp} from './cekirdek.js';
import {OX,OZ} from './pist-cadde.js';
export {OX,OZ};export const KB=256;
const resimAl=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error(u+' açılamadı'));i.src=u});
export let V=null;let is=null;
export const veriAl=()=>is??=(async()=>{const [b,o,c]=await Promise.all([indir('bursa/harita.bin','arrayBuffer'),resimAl('bursa/ortu.png'),resimAl('bursa/cephe.webp')]);return V=coz(b,o,c)})().catch(e=>{is=null;throw e});
function coz(b,ortu,cephe){const d=new DataView(b),jn=d.getUint32(4,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,jn))),of=8+jn,al=(k,C)=>new C(b,of+J.bol[k][0],J.bol[k][1]/C.BYTES_PER_ELEMENT);
  const {X0,Z0,NX,NZ}=J,yn=J.bol.yol[1]/16,yd=new DataView(b,of+J.bol.yol[0]),nk=al('nokta',Int16Array);
  /* yollar: YB[i] ilk nokta, YB[i+1] son; S tür (0 otoyol … 5 mahalle, 6 yaya, 7 ray, 8 dere), W yarı en, F bayraklar, KL kaldırım */
  let N=0;for(let i=0;i<yn;i++)N+=yd.getUint16(i*16+8,true);
  const YB=new Uint32Array(yn+1),AD=new Uint16Array(yn),S=new Uint8Array(yn),W=new Float32Array(yn),F=new Uint8Array(yn),KL=new Float32Array(yn),QX=new Float64Array(N),QZ=new Float64Array(N),QK=new Uint8Array(N),QW=new Uint32Array(N),QS=new Float32Array(N),QJ=new Float32Array(N),TX=new Float32Array(N),TZ=new Float32Array(N),TM=new Float32Array(N);
  let p=0,q=0;for(let i=0;i<yn;i++){const o=i*16,n=yd.getUint16(o+8,true);let x=yd.getInt32(o,true),z=yd.getInt32(o+4,true);YB[i]=p;AD[i]=yd.getUint16(o+10,true);S[i]=yd.getUint8(o+12);W[i]=yd.getUint8(o+13)/20;F[i]=yd.getUint8(o+14);KL[i]=yd.getUint8(o+15)/20;
    QX[p]=x/10;QZ[p]=z/10;QK[p]=F[i]&8?1:0;QW[p]=i;for(let k=1;k<n;k++){const a=nk[q++];x+=a>>1;z+=nk[q++];p++;QX[p]=x/10;QZ[p]=z/10;QK[p]=a&1;QW[p]=i;QS[p]=QS[p-1]+Math.hypot(QX[p]-QX[p-1],QZ[p]-QZ[p-1])}p++}YB[yn]=N;
  for(let i=0;i<yn;i++){const a=YB[i],z=YB[i+1]-1;let u=1e3;for(let k=a;k<=z;k++){u=QK[k]?0:k>a?u+QS[k]-QS[k-1]:u;QJ[k]=u}u=1e3;for(let k=z;k>=a;k--){u=QK[k]?0:k<z?u+QS[k+1]-QS[k]:u;QJ[k]=Math.min(QJ[k],u,200)}
    for(let k=a;k<=z;k++){const A=Math.max(a,k-1),B=Math.min(z,k+1);let ax=QX[k]-QX[A],az=QZ[k]-QZ[A],bx=QX[B]-QX[k],bz=QZ[B]-QZ[k];const la=Math.hypot(ax,az)||0,lb=Math.hypot(bx,bz)||0;if(la){ax/=la;az/=la}if(lb){bx/=lb;bz/=lb}let tx=ax+bx,tz=az+bz,l=Math.hypot(tx,tz);if(l<.15){tx=bx||ax;tz=bz||az;l=Math.hypot(tx,tz)||1}TX[k]=tx/l;TZ[k]=tz/l;/* köşede eğri en çok yarım metre taşar */const sn=la&&lb?Math.sqrt(Math.max(0,(1-(ax*bx+az*bz))/2)):0;TM[k]=4/Math.max(sn,.004)}}
  /* her karonun yol parçaları: CK çizilecekler (ortası karoda), YK yakınındakiler */
  const CK=Array.from({length:NX*NZ},()=>[]),YK=Array.from({length:NX*NZ},()=>[]);
  for(let i=0;i<yn;i++)for(let k=YB[i];k<YB[i+1]-1;k++){const x=(QX[k]+QX[k+1])/2-X0,z=(QZ[k]+QZ[k+1])/2-Z0,I=clamp(Math.floor(x/KB),0,NX-1),J2=clamp(Math.floor(z/KB),0,NZ-1);if(x>-300&&z>-300&&x<NX*KB+300&&z<NZ*KB+300)CK[I+J2*NX].push(k);if(S[i]>7)continue;
    const a=Math.floor((Math.min(QX[k],QX[k+1])-X0-24)/KB),b2=Math.floor((Math.max(QX[k],QX[k+1])-X0+24)/KB),c=Math.floor((Math.min(QZ[k],QZ[k+1])-Z0-24)/KB),e=Math.floor((Math.max(QZ[k],QZ[k+1])-Z0+24)/KB);for(let u=Math.max(0,a);u<=Math.min(NX-1,b2);u++)for(let v=Math.max(0,c);v<=Math.min(NZ-1,e);v++)YK[u+v*NX].push(k)}
  /* yolun k–k+1 parçasında t yerindeki nokta ve yön */
  const nokta=(k,t,o)=>{const x0=QX[k],z0=QZ[k],x1=QX[k+1],z1=QZ[k+1],L=Math.hypot(x1-x0,z1-z0),a=Math.min(L,TM[k]),b=Math.min(L,TM[k+1]),t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=3*t2-2*t3,h4=t3-t2;o.x=h1*x0+h2*a*TX[k]+h3*x1+h4*b*TX[k+1];o.z=h1*z0+h2*a*TZ[k]+h3*z1+h4*b*TZ[k+1];
    const d1=6*t2-6*t,d2=3*t2-4*t+1,d4=3*t2-2*t;let dx=d1*(x0-x1)+d2*a*TX[k]+d4*b*TX[k+1],dz=d1*(z0-z1)+d2*a*TZ[k]+d4*b*TZ[k+1];const l=Math.hypot(dx,dz)||1;o.dx=dx/l;o.dz=dz/l;o.hz=l;return o};
  /* eğri düz parçadan farklı hızda ilerler (uzun parçada 20 m şaşar): x,z'nin tam karşısındaki t'ye otur */
  const oturt=(k,t,x,z,o)=>{nokta(k,t,o);for(let n=0;n<6;n++){const r=(x-o.x)*o.dx+(z-o.z)*o.dz;if(Math.abs(r)<.04)break;const L=QS[k+1]-QS[k],y=clamp(t+clamp(r/Math.max(o.hz,L*.12),-.25,.25),0,1);if(y===t)break;t=y;nokta(k,t,o)}return t};
  /* yükseklik: kübik B-spline */
  const oku=(ad,C,k,g)=>{const o=J[ad],nx=o.nx,nz=o.nz;g??=al(ad,C);return{...o,ic:(x,z)=>x>o.x0+2*o.ad&&z>o.z0+2*o.ad&&x<o.x0+(nx-3)*o.ad&&z<o.z0+(nz-3)*o.ad,y(x,z){const a=(x-o.x0)/o.ad,b=(z-o.z0)/o.ad,i=clamp(Math.floor(a),1,nx-3),j=clamp(Math.floor(b),1,nz-3),u=clamp(a-i,0,1),v=clamp(b-j,0,1),u2=u*u,u3=u2*u,v2=v*v,v3=v2*v,A=1-3*u+3*u2-u3,B=3*u3-6*u2+4,D=-3*u3+3*u2+3*u+1,q=(j-1)*nx+i-1,s=r=>A*g[r]+B*g[r+1]+D*g[r+2]+u3*g[r+3];return((1-3*v+3*v2-v3)*s(q)+(3*v3-6*v2+4)*s(q+nx)+(-3*v3+3*v2+3*v+1)*s(q+2*nx)+v3*s(q+3*nx))/36*k}}};
  /* 16 m ızgara: satır başı + 0,1 m'lik farklar */const g0=al('yuk0',Int16Array),gd=al('yukd',Int8Array),gy=new Int16Array(J.yuk.nx*J.yuk.nz);for(let j=0,q=0,w=0;j<J.yuk.nz;j++){let v=g0[j];gy[w++]=v;for(let i=1;i<J.yuk.nx;i++)gy[w++]=v+=gd[q++]}
  const G=oku('yuk',Int16Array,.1,gy),Y=oku('yama',Int16Array,.02),H=(x,z)=>Y.ic(x,z)?Y.y(x,z):G.y(x,z);
  /* arazi örtüsü (16 m) */
  const on=J.ortu,c=document.createElement('canvas');c.width=on.nx;c.height=on.nz;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(ortu,0,0);const im=cx.getImageData(0,0,on.nx,on.nz).data,O=new Uint8Array(on.nx*on.nz);for(let i=0;i<O.length;i++)O[i]=Math.round(im[i*4]/20);c.width=c.height=1;
  const ort=(x,z)=>{const i=Math.floor((x-X0)/16),j=Math.floor((z-Z0)/16);return i<0||j<0||i>=on.nx||j>=on.nz?0:O[j*on.nx+i]};
  const K=al('koseli',Int16Array),KO={};for(let i=0;i<K.length;){const n=K[i+2];(KO[K[i]]??=[]).push({t:K[i+1],p:K.subarray(i+3,i+3+n*2)});i+=3+n*2}
  /* en yakın yol: {u: yolun ortasına uzaklık, k, t, x, z, dx, dz, i} */
  const s1={},yakin=(x,z,o={},sec,uzak)=>{const I=clamp(Math.floor((x-X0)/KB),0,NX-1),J2=clamp(Math.floor((z-Z0)/KB),0,NZ-1);let en=1e18;o.k=-1;const tara=L=>{for(let n=0;n<L.length;n++){const k=L[n],i=QW[k];if(sec?!sec(i):S[i]===7)continue;const ax=QX[k],az=QZ[k],dx=QX[k+1]-ax,dz=QZ[k+1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1),ex=ax+t*dx-x,ez=az+t*dz-z,e=Math.max(0,Math.sqrt(ex*ex+ez*ez)-W[i]);if(e<en){en=e;o.k=k;o.t=t}}};tara(YK[I+J2*NX]);
    /* boş arazide yakında yol yoksa çevredeki karolara bak */if(uzak)for(let r=1;r<14&&o.k<0;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&I+i>=0&&J2+j>=0&&I+i<NX&&J2+j<NZ)tara(YK[I+i+(J2+j)*NX]);
    if(o.k<0){o.u=1e3;o.e=1e3;return o}o.t=oturt(o.k,o.t,x,z,s1);o.x=s1.x;o.z=s1.z;o.dx=s1.dx;o.dz=s1.dz;o.i=QW[o.k];o.u=Math.hypot(x-o.x,z-o.z);o.e=Math.max(0,o.u-W[o.i]);return o};
  return{J,X0,Z0,NX,NZ,YB,AD,S,W,F,KL,QX,QZ,QK,QW,QS,QJ,CK,YK,nokta,oturt,yakin,H,ort,O,on,bbas:al('bbas',Uint32Array),bina:new Uint8Array(b,of+J.bol.bina[0],J.bol.bina[1]),KO,cami:J.cami,ad:J.ad,yer:J.yer,uzak:{...J.uzak,g:al('uzak',Int16Array)},cephe,kareler:J.cephe}}
