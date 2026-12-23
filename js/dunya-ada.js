/* Kayıp Albüm – ada: denizin ortasında palmiyeli yarış adası (yanardağ, kumsal, falez, lagün, pit binası, yat limanı, deniz feneri)
   zemin/yol/su dunya-ada-zemin.js · bitki ve kaya dunya-ada-bitki.js · yapılar dunya-ada-yapi.js · doğu ufkundaki şehir dunya-ada-ufuk.js */
import {T,clamp,lerp,yansiY,U,ren,sc,cam} from './cekirdek.js';
import {haritaCiz} from './arazi.js';
import {A} from './surus.js';
import {adaZemin,kiyi,KX,KZ,YD,LG} from './dunya-ada-zemin.js';
import {adaBitki} from './dunya-ada-bitki.js';
import {adaYapi} from './dunya-ada-yapi.js';
import {adaUfuk} from './dunya-ada-ufuk.js';
import {adaYagmur} from './dunya-ada-yagmur.js';
import {kar} from './efekt.js';
/* gölgelendiriciler yükleme yazısı ekrandayken derlensin: yarışın ilk karesi beklemesin */
let dRT=null;async function derle(g){if(!ren.extensions.has('KHR_parallel_shader_compile'))return;const e=ren.getRenderTarget();let p;try{ren.setRenderTarget(dRT??=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}));p=ren.compileAsync(g,cam,sc)}catch(x){console.warn('ada derleme',x)}finally{ren.setRenderTarget(e)}if(p)await Promise.race([p.catch(()=>{}),new Promise(r=>setTimeout(r,6000))])}
export const DENIZ=1;// şehrin denizi görünür kalsın
export async function kur(P,yr,ara=()=>new Promise(r=>setTimeout(r,0))){const g=new T.Group,Z=adaZemin(P),{W,D}=P,{kare,WL,WR,KAC}=Z;await ara();
  const Yp=await adaYapi(g,P,Z,ara);await ara();const B=await adaBitki(g,P,Z,Yp.dolu,ara);await ara();Z.ag(g);Z.yol(g);Z.su(g);await ara();const uf=adaUfuk(g);
  /* oyuna verilen kanca: bariyer dış virajlarda geriye çekilir, arası boyalı asfalt ve çakıldır */
  const q={},R0={nx:0,nz:0,d:0},du=()=>(q.yan>0?WR:WL)[q.i];
  const y=(x,z)=>{P.yakin(x,z,q);const d=du()+1.5;return q.u<d?q.y:q.u<d+2?lerp(q.y,kare(x,z),(q.u-d)/2):kare(x,z)};
  const zemin=(x,z)=>{P.yakin(x,z,q);if(q.u<W+1.15)return'yol';const k=(q.yan>0?KAC[1]:KAC[0])[q.i];if(k>1.4)return q.u<W+1.1+Math.min(6,k*.55)?'yol':'kum';return kare(x,z)<-1.4?'su':'cim'};
  const duvar=(x,z,r)=>{P.yakin(x,z,q);const a=Math.abs(q.yan)-(du()-r);if(a<=0)return 0;const s=q.yan>0?1:-1;R0.nx=Math.cos(q.h)*s;R0.nz=-Math.sin(q.h)*s;R0.d=Math.min(1.5,a);return R0};
  const koy=(x,z)=>{P.yakin(x,z,q);const p=P.cizgi(q.s);return{x:p.x,z:p.z,h:p.h}};
  const kiyiYol=(c,x,z,d)=>{c.beginPath();for(let k=0;k<72;k++){const a=k/72*Math.PI*2;let r=120;while(r<260&&kiyi(KX+Math.cos(a)*r,KZ+Math.sin(a)*r)>d)r+=3;c[k?'lineTo':'moveTo'](KX+Math.cos(a)*r-x,KZ+Math.sin(a)*r-z)}c.closePath()};
  const harita=haritaCiz(P,{haritaZemin:'#2f8fae',haritaCiz(c,x,z){for(const [d,r] of[[-26,'#49b3c0'],[-10,'#7fd0c8'],[0,'#ecd9a8'],[24,'#6fa655']]){kiyiYol(c,x,z,d);c.fillStyle=r;c.fill()}c.fillStyle='#7fd0c8';c.beginPath();c.arc(LG.x-x,LG.z-z,LG.r,0,7);c.fill();c.fillStyle='#8a7462';c.beginPath();c.arc(YD.x-x,YD.z-z,52,0,7);c.fill();c.fillStyle='#6b574a';c.beginPath();c.arc(YD.x-x,YD.z-z,24,0,7);c.fill()}});
  const [t0,t1]=Z.tun,ym=adaYagmur(g,y,[P.PX[t0],P.PZ[t0],P.PX[t1],P.PZ[t1],D+3]);await derle(g);
  let y0=null;
  return{g,y,zemin,duvar,koy,harita,isik:Yp.isik,
    tik(dt,cam,yon){/* ıslak yolun ayna düzlemi arabanın altındaki yol */const h=P.yakin(A.x,A.z,q).y;yansiY.uzak=260;yansiY.value=y0===null||Math.abs(h-y0)>3?h:lerp(y0,h,Math.min(1,dt*6));y0=yansiY.value;Yp.tik(dt,cam);B.tik(dt,cam);ym(dt,cam);kar.value=0/* şehirden kalan kar taneleri tropik adaya düşmesin */},
    saat(n,v){uf.saat(n,v);Yp.saat?.(n,v)},
    birak(){Z.birak();Yp.birak();uf.birak()}}}
