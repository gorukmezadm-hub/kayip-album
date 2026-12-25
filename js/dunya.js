/* Kayıp Albüm – yarış dünyaları: şehri gizler, istenen dünyayı kurup açar, bitince şehre döner
   dunya-<ad>.js:  export async function kur(P,y,ara) → {g, y, zemin, duvar, koy, harita, isik?, tik?(dt,cam,yon), saat?(gece,v), ac?(), kapa?(), birak?(), hazir?(P,y,ara), rota?}
     isik: {t (ışık haritası dokusu, isikDoku ile), x, z, boy, dus}   ·   export const DENIZ=1: şehrin denizi görünür kalsın
   Aynı anda tek dünya bellekte durur. */
import {T,U,sc,LW,gun,gunAyar,yansiY} from './cekirdek.js';
import {DN} from './sehir.js';
export const sehirL=[];// oyun.js doldurur: şehirle birlikte gizlenecek nesneler
let D=null,gz=[],anaLM=null;
export const dunya=()=>DN.y?D:null;
const yok=o=>{o.traverse(q=>{q.geometry?.dispose();if(q.isInstancedMesh)q.dispose()});sc.remove(o)};
/* bellekteki dünyanın grubu (yarış hazırlığı her parçayı bir kez çizdirir) */
export const dunyaG=()=>DN.y?D.w.g:null;
/* dünyanın ekran kartı belleğini boşalt; şehre dönünce hemen değil, "yeniden yarış" için biraz bekleyip boşaltılır */
let bosZ=0;const bosalt=()=>{clearTimeout(bosZ);if(DN.y||!D)return;yok(D.w.g);D.w.isik?.t?.dispose?.();D.w.birak?.();D=null};
export async function dunyaAc(P,y,ara=()=>new Promise(r=>setTimeout(r,0))){const ad=P.t.dunya;clearTimeout(bosZ);if(ad==='sehir'){dunyaKapat();bosalt();return}
  if(D&&(D.ad!==ad||D.pist!==P.id)){dunyaKapat();bosalt()}
  if(!D){const M=await import(`./dunya-${ad}.js`);await ara();const w=await M.kur(P,y,ara);w.g.visible=false;sc.add(w.g);D={ad,pist:P.id,w,deniz:M.DENIZ}}
  const w=D.w;if(!DN.y){gz=[];for(const o of sehirL)if(o.visible&&!(D.deniz&&o.name==='deniz')){o.visible=false;gz.push(o)}anaLM=U.uLM.value}
  yansiY.value=0;w.g.visible=true;Object.assign(DN,{ad,y:w.y,zemin:w.zemin,duvar:w.duvar,koy:w.koy,harita:w.harita,kam:w.kam||null,rota:w.rota||null});
  if(w.isik){U.uLM.value=w.isik.t;U.uLmB.value.set(w.isik.x,w.isik.z,w.isik.boy,w.isik.dus??0)}else{U.uLM.value=bosLM();U.uLmB.value.set(0,0,1e5,0)}
  w.ac?.();w.saat?.(U.uNight.value,gun.v);await w.hazir?.(P,y,ara)}
export function dunyaKapat(){if(!DN.y)return;D.w.g.visible=false;Object.assign(DN,{ad:'sehir',y:null,zemin:null,duvar:null,koy:null,harita:null,kam:null,rota:null});D.w.kapa?.();for(const o of gz)o.visible=true;gz=[];U.uLM.value=anaLM;U.uLmB.value.set(0,0,LW,.2);clearTimeout(bosZ);bosZ=setTimeout(bosalt,15000);yansiY.value=0;yansiY.uzak=700}
export const dunyaTik=(dt,cam,yon)=>{if(DN.y)D.w.tik?.(dt,cam,yon)};
gun.dinle.push((n,v)=>{if(DN.y)D.w.saat?.(n,v)});
/* lambası olmayan dünya: ışık yok, köşe karartması yok */
let bLM=null;const bosLM=()=>{if(!bLM){bLM=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);bLM.needsUpdate=true}return bLM};
