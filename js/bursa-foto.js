/* Kayıp Albüm – Bursa: gerçek sokak fotoğrafları (Panoramax · burakonder · CC BY-SA 4.0)
   Arabanın geçtiği yerde çekilmiş 360° fotoğraf sunucudan okunur; yer, binalar ve gök o fotoğrafın çekildiği noktadan
   görüldüğü renge boyanır (cekirdek.js foto()). Fotoğrafın olmadığı sokaklarda oyun kendi görüntüsüyle sürer.
   Önce küçük sürüm (2048 px) gelir; araba yavaşlayınca ya da durunca bakılan yönün ufuk kuşağı büyük sürümün karolarıyla netleşir (4096 px).
   bursa/foto.bin: sayı, [x,z] (Float32), yön (Uint16, 0.01°), dizi (Uint16), kimlik (16 bayt) – dizi ve sıra düzeninde */
import {T,U,cam,kalite,clamp} from './cekirdek.js';
import {OX,OZ} from './bursa-veri.js';
import {A} from './surus.js';
const KOK='https://panoramax.burakonder.net/api/pictures/',HC=40,YK=2.05,ON=9,hx=b=>b.toString(16).padStart(2,'0');
/* dizin bir kez okunur; başlangıç haritası da fotoğraflı yolları buradan çizer */
export const FN={n:0,P:null,d:null};let soz=null;export const fotoDizin=()=>soz??=fetch('bursa/foto.bin').then(r=>r.ok?r.arrayBuffer():null).then(d=>{if(d){FN.d=d;FN.n=new Uint32Array(d,0,1)[0];FN.P=new Float32Array(d,4,FN.n*2)}return d}).catch(()=>null);
export function fotoKur(V,H){let n=0,P,AZ,DZ,ID,K=new Map,acik=1;const ON_=new Map,sira=[];let a=-1,b=-1,gec=0,guc=0,say=0,yuk=0;const o={tik(){},kapa(){U.uFk.value.y=0},durum:()=>({n,a,b,guc,on:ON_.size}),ac(v){acik=v}};
  fotoDizin().then(d=>{if(!d)return;n=FN.n;P=FN.P;AZ=new Uint16Array(d,4+n*8,n);DZ=new Uint16Array(d,4+n*10,n);ID=new Uint8Array(d,4+n*12,n*16);
    for(let i=0;i<n;i++){const k=Math.floor(P[i*2]/HC)*8192+Math.floor(P[i*2+1]/HC);let s=K.get(k);if(!s)K.set(k,s=[]);s.push(i)}});
  const kim=i=>{let s='';for(let k=0;k<16;k++){s+=hx(ID[i*16+k]);if(k===3||k===5||k===7||k===9)s+='-'}return s};
  const iste=i=>{if(i<0||i>=n||ON_.has(i)||yuk>2)return;const e={t:null,z:performance.now()};ON_.set(i,e);yuk++;
    fetch(KOK+kim(i)+'/sd.jpg',{mode:'cors',credentials:'omit'}).then(r=>r.ok?r.blob():Promise.reject()).then(q=>createImageBitmap(q)).then(m=>{e.t=dok(m);yuk--;
      while(ON_.size>ON){let en=-1,ez=1e99;for(const [j,q] of ON_)if(j!==a&&j!==b&&q.t&&q.z<ez){ez=q.z;en=j}if(en<0)break;const q=ON_.get(en);q.t.dispose();ON_.delete(en)}}).catch(()=>{yuk--;e.hata=1;setTimeout(()=>ON_.get(i)===e&&ON_.delete(i),8000)})};
  /* netleştirme: 8x4 karoluk büyük sürümün ufuk kuşağı (1. ve 2. sıra), bakılan yöndeki sütunlar */
  let net=0,netI=-1,netT=0;const dok=m=>{const t=new T.Texture(m);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t};
  const netle=(i,tum)=>{const e=ON_.get(i);if(!e?.t||e.net||net)return;const az=Math.atan2(Math.sin(A.h),-Math.cos(A.h))*180/Math.PI,u=((az-AZ[i]*.01)/360+.5+4)%1,c0=Math.round(u*8),S=[];for(let c=tum?0:c0-2;c<(tum?8:c0+2);c++)for(const r of[1,2])S.push([(c+8)%8,r]);net=1;e.net=1;const id=kim(i);
    Promise.all(S.map(([c,r])=>fetch(KOK+id+'/tiled/'+c+'_'+r+'.jpg',{mode:'cors',credentials:'omit'}).then(q=>q.ok?q.blob():Promise.reject()).then(q=>createImageBitmap(q,{resizeWidth:512,resizeHeight:512,resizeQuality:'high'})).then(m=>[c,r,m]))).then(L=>{net=0;if(ON_.get(i)!==e||!e.t){L.forEach(q=>q[2].close());return}
      const cv=document.createElement('canvas');cv.width=4096;cv.height=2048;const x=cv.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(e.t.image,0,0,4096,2048);for(const [c,r,m] of L){x.drawImage(m,c*512,r*512);m.close()}
      const t=dok(cv),es=e.t;e.t=t;e.net=2;if(i===a)U.uFa.value=t;if(i===b||b<0&&i===a)U.uFb.value=t;es.dispose();
      for(const [j,q] of ON_)if(q.net===2&&j!==a&&j!==b&&j!==i){q.t.dispose();ON_.delete(j)}}).catch(()=>{net=0;e.net=3})};
  const koy=(u,i)=>{const x=P[i*2]+OX,z=P[i*2+1]+OZ;u.value.set(x,H(x,z)+YK,z,AZ[i]*.01*Math.PI/180)};
  o.tik=dt=>{const k=U.uFk.value;if(!n||!acik){k.y=guc=0;return}
    if(b>=0){gec+=dt/.7;if(gec>=1){a=b;b=-1;gec=0;U.uFb.value=U.uFa.value=ON_.get(a).t;U.uFaC.value.copy(U.uFbC.value)}}k.x=b>=0?gec*gec*(3-2*gec):0;
    if(!(say++%6)){/* ölçü noktası: arabanın biraz önü (fotoğraf geride kalmasın) */const cx=A.x-OX+(A.vx||0)*.45,cz=A.z-OZ+(A.vz||0)*.45,hz=Math.hypot(A.vx||0,A.vz||0),da=a>=0?DZ[a]:-1;
      /* aynı dizide kalınır (başka gün çekilmiş diziye atlamak ışığı değiştirir); hız arttıkça fotoğraf daha seyrek değişir */
      const tara=(x,z,f)=>{const I=Math.floor(x/HC),J=Math.floor(z/HC);for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++){const s=K.get(i*8192+j);if(s)for(const q of s)f(q,Math.hypot(P[q*2]-x,P[q*2+1]-z))}};
      let ey=-1,eyd=1e9,var_=1e9,ua=1e9;tara(cx,cz,(q,d)=>{if(d<var_)var_=d;if(q===a)ua=d;const e=ON_.get(q);if(e?.t){const p=d-(DZ[q]===da?14:0);if(p<eyd){eyd=p;ey=q}}});
      /* istek: arabanın az sonra olacağı yerin fotoğrafı, sonra daha ilerisi; aradakiler atlanır */
      for(const t of[.9,2.2,0]){let en=-1,ed=1e9;tara(cx+(A.vx||0)*t,cz+(A.vz||0)*t,(q,d)=>{const p=d-(DZ[q]===da?14:0);if(p<ed){ed=p;en=q}});if(en>=0&&ed<30)iste(en)}
      for(const j of[a,b,ey])if(j>=0&&ON_.has(j))ON_.get(j).z=performance.now();
      if(ey>=0&&b<0){if(a<0){if(eyd<45){a=ey;U.uFb.value=U.uFa.value=ON_.get(a).t;koy(U.uFaC,a)}}else if(ey!==a&&eyd<ua-14-clamp(hz*.45,3,16)||ua>70&&ey!==a){b=ey;gec=0;U.uFb.value=ON_.get(b).t;koy(U.uFbC,b)}}
      /* fotoğraflı yoldayken görüntü oyuna dönmez: eldeki fotoğraf 85 m'ye kadar kalır */
      if(a>=0)ua=Math.hypot(P[a*2]-cx,P[a*2+1]-cz);
      o.yakin=var_<42&&a>=0&&ua<85?1:var_>60||ua>110||a<0?0:o.yakin}
    if(a>=0)koy(U.uFaC,a);k.z=1-.8*U.uNight.value;
    /* aynı fotoğrafta yarım saniye kalındıysa ve araba hızlı değilse netleştir */if(a!==netI){netI=a;netT=0}else if(a>=0&&b<0&&kalite.ad>1&&(netT+=dt)>.45&&Math.abs(A.v)<7){const e=ON_.get(a);if(e&&!e.net)netle(a,Math.abs(A.v)<.6)}{const h=o.yakin&&a>=0?1:0;guc=h>guc?Math.min(1,guc+dt*1.4):Math.max(0,guc-dt*.8)}k.y=guc<.004?0:guc;if(k.y===0&&!o.yakin&&a>=0&&b<0){a=-1;U.uFa.value=U.uFb.value=null}};
  return o}
