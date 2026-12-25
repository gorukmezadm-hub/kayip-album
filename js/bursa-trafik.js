/* Kayıp Albüm – Bursa'nın arabaları: oyuncunun çevresindeki gerçek yollarda gidenler ve kenarda duranlar.
   Arabalar şehirden ödünç alınır, uzakta kalan yeniden yakına konur, şehre dönünce hepsi yerine gider.
   kur(V,H,ic,cadde) → {ac, kapa, tik, surt(v)}: surt(1) yola araba salar (serbest gezi), yarışta yol boştur */
import {PI,clamp,kalite} from './cekirdek.js';
import {trafik} from './araba.js';
import {A,geriKoy,onar,govdeKoy,gezen,aci} from './surus.js';
import {OX,OZ,KB} from './bursa-veri.js';
import {dugumler,seritM} from './bursa-rota.js';
const HIZ=[21,17,14,12.5,11,8];/* yol türüne göre, m/sn */
export function kur(V,H,ic,cadde){let acik=0,sur=0,gz=[],pk=[],say=0,sure=0;const e={},{QX,QZ,QS,QW,QJ,QK,YB,S,W,F,KL,NX,NZ}=V;
  const egim=(x,z,h,y)=>-Math.atan((H(x+Math.sin(h)*1.4,z+Math.cos(h)*1.4,y)-H(x-Math.sin(h)*1.4,z-Math.cos(h)*1.4,y))/2.8);
  const dugum=dugumler(V),serit=i=>seritM(V,i);
  const karo=(x,z)=>{const I=Math.floor((x-OX-V.X0)/KB),J=Math.floor((z-OZ-V.Z0)/KB);return I<0||J<0||I>=NX||J>=NZ?-1:I+J*NX};
  /* ---- yolda gidenler: önden giden bir nokta (k, s, yön) izlenir ---- */
  const nok=(q,o)=>{const L=QS[q.k+1]-QS[q.k]||1;V.nokta(q.k,clamp((q.s-QS[q.k])/L,0,1),o);const m=serit(QW[q.k]),sx=o.dx*q.y,sz=o.dz*q.y;o.h=Math.atan2(sx,sz);o.x+=OX-sz*m;o.z+=OZ+sx*m;return o};
  /* noktayı d metre ilerlet; kavşakta yeni yol seçer. 0: yol bitti */
  const ilerle=(q,d)=>{for(let g=0;g<40&&d>0;g++){const son=q.y>0?QS[q.k+1]:QS[q.k],kal=(son-q.s)*q.y;if(d<kal){q.s+=d*q.y;return 1}d-=Math.max(0,kal);const n=q.y>0?q.k+1:q.k,i=QW[q.k],uc=q.y>0?n===YB[i+1]-1:n===YB[i];q.s=son;
      if(uc||QK[n]&&Math.random()<.22){const L=[];let t=0;V.nokta(q.k,q.y>0?1:0,e);const vx=e.dx*q.y,vz=e.dz*q.y;for(const m of dugum(n)){const r=QW[m];for(const y of[1,-1]){if(y>0?m>=YB[r+1]-1:m<=YB[r])continue;if(y<0&&F[r]&1)continue;const k=y>0?m:m-1;if(k===q.k)continue;V.nokta(k,y>0?0:1,e);const c=(e.dx*vx+e.dz*vz)*y;if(c<-.75)continue;const w=(1+c)*(6.5-S[r]);t+=w;L.push([w,k,y])}}
        if(L.length){t*=Math.random();let s=L[0];for(const a of L){t-=a[0];if(t<=0){s=a;break}}q.k=s[1];q.y=s[2];q.s=q.y>0?QS[q.k]:QS[q.k+1];q.don=1;continue}if(uc)return 0}
      q.k+=q.y}return 1};
  const koy=(o,dt)=>{o.x=o.mx;o.z=o.mz;o.h=o.mh;o.y=H(o.x,o.z,o.y);o.yun=egim(o.x,o.z,o.h,o.y);govdeKoy(o,dt)};
  const ayri=(x,z,o,r)=>{for(const q of gz)if(q!==o&&!q.gizli&&(q.x-x)**2+(q.z-z)**2<r*r)return 0;return 1};
  const sal=(o,ilk)=>{onar(o);o.durum=0;o.c.kin=1;o.don=o.plan=null;o.sin=0;o.mK=0;const n0=ilk?40:110,n1=ilk?230:270;
    for(let t=0;t<24;t++){const a=Math.random()*6.283,r=n0+Math.random()*(n1-n0),q=karo(A.x+Math.sin(a)*r,A.z+Math.cos(a)*r),L=q<0?null:V.CK[q];if(!L?.length)continue;const k=L[Math.random()*L.length|0],i=QW[k];if(S[i]>5||Math.random()<(S[i]===5?.55:0))continue;const p={k,y:F[i]&1||Math.random()<.5?1:-1,s:0};p.s=QS[k]+Math.random()*(QS[k+1]-QS[k]);nok(p,e);const d=Math.hypot(e.x-A.x,e.z-A.z);if(d<n0||d>n1+40)continue;if(!ilk&&d<200&&(e.x-A.x)*Math.sin(A.h)+(e.z-A.z)*Math.cos(A.h)>d*.6)continue;if(!ayri(e.x,e.z,o,16)||ic(e.x,e.z,1))continue;
      o.gizli=false;o.c.yok=0;o.mx=e.x;o.mz=e.z;o.mh=e.h;o.oncu=p;p.bas=0;o.y=F[i]&4?1e6:-1e6;ilerle(p,6);o.v=HIZ[S[i]]*.8;o.bek=0;koy(o,0);return 1}
    o.gizli=true;o.c.yok=1;o.mx=o.mz=1e7;return 0};
  /* ---- kenarda duranlar: her karonun yerleri bir kez hesaplanır ---- */
  const YR=new Map,yerler=q=>{let L=YR.get(q);if(L)return L;L=[];for(const k of V.CK[q]){const i=QW[k],s=S[i];if(s<4||s>5||F[i]&7||F[i]&16||W[i]<2.4)continue;for(let a=Math.ceil(QS[k]/6.2)*6.2;a<QS[k+1];a+=6.2){const n=Math.round(a/6.2),h=Math.abs(Math.sin(n*12.9898+i*78.233)*43758.5453)%1;if(h>.3||Math.min(QJ[k]+a-QS[k],QJ[k+1]+QS[k+1]-a)<12)continue;V.nokta(k,(a-QS[k])/(QS[k+1]-QS[k]||1),e);const m=-(W[i]+(KL[i]>.5?.15:-.6)),x=e.x-e.dz*m+OX,z=e.z+e.dx*m+OZ;L.push([x,z,Math.atan2(e.dx,e.dz)+(h<.07?0:PI)+(h-.15)*.3])}}
    YR.set(q,L);if(YR.size>400)YR.delete(YR.keys().next().value);return L};
  const adL=(x,z)=>Math.round(x*4)*1e7+Math.round(z*4);
  const parkBak=ilk=>{const L=[],R=ilk?170:165,a=karo(A.x,A.z);if(a<0)return;const I=a%NX,J=(a-I)/NX;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=I+i+(J+j)*NX;if(I+i<0||J+j<0||I+i>=NX||J+j>=NZ)continue;for(const p of yerler(q)){const d=Math.hypot(p[0]-A.x,p[1]-A.z);if(d<R)L.push([d,p])}}
    if(Math.hypot(A.x-OX,A.z-OZ)<1000)for(const p of cadde.park){const d=Math.hypot(p[0]-A.x,p[1]-A.z);if(d<R)L.push([d*.7,p])}L.sort((x,y)=>x[0]-y[0]);
    const dolu=new Set,bos=[];for(const o of pk){if(o.yr&&(o.oynak?Math.hypot(o.x-A.x,o.z-A.z)<260:Math.hypot(o.yr[0]-A.x,o.yr[1]-A.z)<R+25))dolu.add(adL(o.yr[0],o.yr[1]));else bos.push(o)}
    let n=0;for(const [d,p] of L){if(!bos.length||!ilk&&n>5)break;if(dolu.has(adL(p[0],p[1])))continue;if(d<(ilk?7:55))continue;if(ic(p[0],p[1],1.3))continue;const o=bos.pop();o.yr=p;o.gizli=false;o.c.yok=0;o.ilk=[p[0],p[1],p[2]];geriKoy(o);o.y=H(o.x,o.z,-1e6);o.yun=egim(o.x,o.z,o.h,-1e6);n++}
    for(const o of bos)if(o.yr!==0){o.yr=0;o.gizli=true;o.c.yok=1;o.ilk=[1e6,1e6,0]}};
  return{
    ac(){if(acik)return;acik=1;pk=trafik.liste.filter(o=>o.park);for(const o of pk){o.eskiYer=o.ilk;o.yr=null}},
    /* oyuncu yerine konunca: çevresi arabayla dolar */
    doldur(){if(!acik)return;for(const o of pk)o.yr=null;parkBak(1);if(sur)for(const o of gz)sal(o,1)},
    kapa(){if(!acik)return;this.surt(0);acik=0;for(const o of pk){o.yun=0;o.ilk=o.eskiYer;o.gizli=false;o.c.yok=0;o.yr=null;geriKoy(o)}pk=[]},
    surt(v){if(v&&!sur){sur=1;gz=gezen.slice(0,kalite.ad>1?24:16);for(const o of gz)sal(o,1)}else if(!v&&sur){sur=0;for(const o of gz){o.yun=0;onar(o);o.durum=0;o.c.kin=1;o.gizli=true;o.c.yok=1}gz=[]}},
    tik(dt){if(!acik||!dt)return;if((sure+=dt)>.5){sure=0;parkBak(0)}if(!sur)return;say++;
      gz.forEach((o,n)=>{const c=o.c;if(o.gizli){if((say+n)%40===0)sal(o);return}
        if(o.durum||!c.kin){if(!o.durum){o.durum=1;o.dt=0}o.dt+=dt;o.fren=1;c.arac.fren=Math.min(1,o.dt*5);o.mK=1;const d=(o.x-A.x)**2+(o.z-A.z)**2;if(o.dt>12&&d>12000||d>90000)sal(o);return}
        if(o.mK){sal(o);return}
        const uzk=(o.mx-A.x)**2+(o.mz-A.z)**2;if(uzk>108900){sal(o);return}
        const q=o.oncu;nok(q,e);let dx=e.x-o.mx,dz=e.z-o.mz,l=Math.hypot(dx,dz);if(l<7){if(!ilerle(q,7-l+.05)){if(uzk>8100){sal(o);return}if(!(F[QW[q.k]]&1)){q.y=-q.y}else{o.gizli=true;c.yok=1;return}}nok(q,e);dx=e.x-o.mx;dz=e.z-o.mz;l=Math.hypot(dx,dz)}else if(l>26){sal(o);return}
        const fx=Math.sin(o.mh),fz=Math.cos(o.mh),dn=aci(Math.atan2(dx,dz)-o.mh);let hv=HIZ[S[QW[q.k]]]*(.86+.28*o.r);hv=Math.min(hv,Math.max(2.6,12-Math.abs(dn)*17,hv*(1-Math.abs(dn)*2.2)));
        /* önündeki araba ve oyuncu */
        const bak=(x,z,h,p)=>{const ax=x-o.mx,az=z-o.mz;if(ax*ax+az*az>900)return;const il=ax*fx+az*fz,yn=Math.abs(ax*fz-az*fx);if(il<.5||yn>(p?2.3:1.9))return;const k=Math.sin(h)*fx+Math.cos(h)*fz;if(!p&&k<-.3)return;hv=Math.min(hv,Math.max(0,(il-(p?7.4:6.6))*1.1))};
        bak(A.x,A.z,A.h,1);for(const p of gz)if(p!==o&&!p.gizli)bak(p.x,p.z,p.h,p.durum);
        /* sıkışma: önü hep dolu kalan uzaklaşınca başka yere gider */
        if(o.v<.4)o.bek=(o.bek||0)+dt;else o.bek=0;if(o.bek>9&&uzk>3600){sal(o);return}if(o.bek>14)hv=3;
        const v0=o.v;o.v+=clamp(hv-o.v,-14*dt,4*dt);o.fren=o.v<v0-1.5*dt||o.v<.2?1:0;const h0=o.mh;o.mh+=clamp(dn,-1,1)*Math.min(1,o.v*dt*.42);o.yon=clamp((o.mh-h0)/Math.max(dt,.001)*2.8/Math.max(o.v,2),-.55,.55);o.sin=Math.abs(dn)>.35?dn>0?1:2:0;
        o.mx+=Math.sin(o.mh)*o.v*dt;o.mz+=Math.cos(o.mh)*o.v*dt;o.tek+=o.v*dt/c.arac.r;koy(o,dt)})}}}
