/* Kayıp Albüm – mahallenin arabaları: dükkân önünde duranlar ve caddeden geçenler. Şehrin arabaları ödünç alınır, şehre dönünce yerlerine konur
   kur(P,ON,y,ic,yanda,r) → {ac, kapa, tik, surt(v)}: surt(1) geçen arabaları yola salar (serbest gezide), yarışta yol boştur */
import {PI,clamp} from './cekirdek.js';
import {trafik} from './araba.js';
import {A,geriKoy,onar,govdeKoy,gezen} from './surus.js';
export function kur(P,ON,Y,ic,yanda,r){
  /* park yerleri: cepheye dik, 2,9 m arayla */
  const L=[];for(const o of ON){if(!o.d)continue;const der=Math.min(6.6,o.uz-P.D-5.5);if(der<3.4)continue;for(let f=2.2;f<o.L-1.5;f+=2.95){if(r()>o.d)continue;const x=o.a[0]+o.u[0]*f+o.n[0]*der,z=o.a[1]+o.u[1]*f+o.n[1]*der;if(yanda(x,z,6)||ic(x,z,2.4))continue;const h=Math.atan2(-o.n[0],-o.n[1])+(r()<.22?PI:0)+(r()-.5)*.09;L.push([x,z,h])}}
  let al=[],gz=[],acik=0,sur=0;const egim=(x,z,h)=>-Math.atan((Y(x+Math.sin(h)*1.4,z+Math.cos(h)*1.4)-Y(x-Math.sin(h)*1.4,z-Math.cos(h)*1.4))/2.8);
  const S0=-P.s0+24,S1=P.TB-P.s0-24;
  const yer=(o,dt)=>{const p=P.cizgi(o.mS),k=o.mY,x=p.x-Math.cos(p.h)*2.7*k,z=p.z+Math.sin(p.h)*2.7*k;o.x=x;o.z=z;o.h=k>0?p.h:p.h+PI;o.y=Y(x,z);o.yun=egim(x,z,o.h);govdeKoy(o,dt)};
  const sal=(o,uzak)=>{onar(o);o.durum=0;o.gizli=false;o.c.yok=0;o.c.kin=1;o.don=o.plan=null;o.sin=0;for(let k=0;k<30;k++){o.mS=S0+Math.random()*(S1-S0);o.mY=Math.random()<.5?1:-1;const p=P.cizgi(o.mS),d=Math.hypot(p.x-A.x,p.z-A.z);if(d>(uzak?150:45)&&!gz.some(q=>q!==o&&q.mY===o.mY&&Math.abs(q.mS-o.mS)<26))break}o.v=9;yer(o,0)};
  return{L,
    ac(){if(acik)return;acik=1;const pk=trafik.liste.filter(o=>o.park).slice(0,L.length);al=pk.map((o,i)=>{const e=o.ilk;o.ilk=[...L[i]];geriKoy(o);o.y=Y(o.x,o.z);o.yun=egim(o.x,o.z,o.h);return[o,e]})},
    kapa(){if(!acik)return;acik=0;this.surt(0);for(const [o,e] of al){o.yun=0;o.ilk=e;geriKoy(o)}al=[]},
    surt(v){if(v&&!sur){sur=1;gz=gezen.slice(0,9);for(const o of gz)sal(o)}else if(!v&&sur){sur=0;for(const o of gz){o.yun=0;onar(o);o.durum=0;o.c.kin=1;o.gizli=true;o.c.yok=1}gz=[]}},
    tik(dt){if(!sur||!dt)return;
      for(const o of gz){const c=o.c;if(o.durum||!c.kin){if(!o.durum){o.durum=1;o.dt=0}o.dt+=dt;o.fren=1;c.arac.fren=Math.min(1,o.dt*5);o.mK=1;const d=(o.x-A.x)**2+(o.z-A.z)**2;if(o.dt>12&&d>12000)sal(o,1);continue}
        if(o.mK){o.mK=0;sal(o,1);continue}/* şehrin toparlaması yerini değiştirmişti */
        const p=P.cizgi(o.mS),dx=A.x-p.x,dz=A.z-p.z,a=(dx*Math.sin(p.h)+dz*Math.cos(p.h))*o.mY,b=(-dx*Math.cos(p.h)+dz*Math.sin(p.h))*o.mY;let hv=o.hv+1.5;
        if(a>0&&a<30&&Math.abs(b-2.7)<2.3)hv=Math.min(hv,Math.max(0,(a-8)*1.2));for(const q of gz)if(q!==o){if(q.durum){const e=(q.x-o.x)*Math.sin(o.h)+(q.z-o.z)*Math.cos(o.h),f=Math.abs((q.x-o.x)*Math.cos(o.h)-(q.z-o.z)*Math.sin(o.h));if(e>0&&e<26&&f<2.6)hv=Math.min(hv,Math.max(0,(e-8)*1.2))}else if(q.mY===o.mY){const e=(q.mS-o.mS)*o.mY;if(e>0&&e<26)hv=Math.min(hv,Math.max(0,(e-7)*1.2))}}
        const v0=o.v;o.v+=clamp(hv-o.v,-14*dt,4*dt);o.fren=o.v<v0-1.5*dt||o.v<.2?1:0;o.mS+=o.v*o.mY*dt;o.tek+=o.v*dt/c.arac.r;if(o.mS<S0||o.mS>S1){const d=(o.x-A.x)**2+(o.z-A.z)**2;o.mS=clamp(o.mS,S0,S1);if(d>9000)sal(o,1);else{o.mY=-o.mY;yer(o,0)}continue}yer(o,dt)}}}}
