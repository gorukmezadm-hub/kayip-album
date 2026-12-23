/* Kayıp Albüm – serbest sürüşte küçük sevinçler: "3 çöp kutusu!", "24 metre uçtun!", savrulma puanı, kıl payı geçiş, en sert çarpışma;
   ve sırayla gelen küçük hedefler (üstteki görev satırında yazar, hiçbiri zorunlu değil).
   Yalnızca serbest sürüşte ve yarış yokken görünür; rekorlar ve sıradaki hedef kayda yazılır.
   ovguTik(ham, acik)  her kare; acik: şimdi gösterilebilir mi
   ilerle(ad, miktar, zorla)  bir hedefe katkı (yarış birinciliğini gorev.js bildirir); enIyiYaris(sn) → en iyi derece mi */
import {A,olaylar,KMH} from './surus.js';
import {cal} from './ses.js';
import {trafik} from './araba.js';
import {konfeti} from './efekt.js';
import {metinYaz,buyuk} from './arayuz.js';
import {kayitAl,kayitYaz} from './kayit.js';

const AD={cop:'çöp kutusu',konteyner:'çöp konteyneri',koni:'trafik konisi',bariyer:'bariyer',kutu:'koli',kasa:'kasa',torba:'çöp torbası',masa:'masa',sandalye:'sandalye',semsiye:'şemsiye',menu:'menü tahtası',gazete:'gazete standı',posta:'posta kutusu',levha:'tabela',sayac:'parkmetre',lamba:'sokak lambası',fener:'fener',trafikL:'trafik lambası',bayrak:'bayrak direği',baba:'kısa direk',bank:'bank',saksi:'saksı',bisiklet:'bisiklet',mobilet:'mobilet',demirlik:'bisikletlik',cit:'çit',cit2:'çit',
  s_semsiye:'şemsiye',s_semsiyeK:'şemsiye',s_sezlong:'şezlong',s_top:'plaj topu',s_vtop:'voleybol topu',s_kova:'kova',s_buz:'buzluk',s_sorf:'sörf tahtası',s_sorfY:'sörf tahtası',s_flamingo:'şişme flamingo',s_simit:'deniz simidi',s_cansimit:'can simidi',s_yatak:'deniz yatağı',s_sandalye:'sandalye',s_plsand:'sandalye',s_masa:'masa',s_tabure:'tabure',s_dbis:'deniz bisikleti',s_fici:'fıçı',s_kasa:'kasa',s_bank:'bank',s_saksi:'saksı',s_menu:'menü tahtası',s_yelken:'plaj bayrağı',s_tabela:'tabela'},
  TEK={hidrant:'Fıskiye açıldı!',tezgah:'Meyveler saçıldı!',durak:'Durak devrildi!',s_kale:'Kumdan kale gitti!',s_dondurma:'Dondurma arabası!'};
const e=document.createElement('div');e.id='ovgu';e.setAttribute('aria-hidden','true');document.getElementById('hud').append(e);
let sp=0,spT=0,temiz=9,yakin=0,yakinT=0;const YA=new WeakMap;
let sayi={},top=0,t=0,gor=0,acikti=0,rek=null,hx=0,hz=0,ucus=0,carpT=0;const vuruldu=new WeakSet;
const yaz=(m,ne,buyuk)=>{e.textContent=m;e.className='ac'+(buyuk?' rek':'');if(!gor||buyuk){e.style.animation='none';void e.offsetWidth;e.style.animation=''}gor=ne};
const rekor=(k,v)=>{rek=rek||kayitAl().rek||{};if(v<=(rek[k]||0))return 0;rek[k]=v;const o=kayitAl();o.rek=rek;kayitYaz(o);return 1};
export const enIyiYaris=s=>{const e=(rek||kayitAl().rek||{}).yar;return rekor('yar',+(1000/s).toFixed(4))&&e?1:0};

/* ---------- küçük hedefler: k olay adı, n sayı (her turda büyür; sabit: büyümez), tek: bir seferde ---------- */
const HED=[{k:'cop',n:4,m:()=>'Çöp kutularını devir'},{k:'sav',n:100,tek:1,m:()=>'Savrul: hızlıyken frene basıp dön'},{k:'yakin',n:3,m:()=>'Arabaların yanından kıl payı geç'},{k:'hid',n:1,sabit:1,m:()=>'Yangın musluğuna çarp, su fışkırsın'},
  {k:'zip',n:15,tek:1,sabit:1,m:n=>`İskeledeki rampadan ${n} metre uç`},{k:'plaj',n:6,m:()=>'Kumsaldaki eşyaları devir'},{k:'hiz',n:340,tek:1,sabit:1,m:n=>`Turboyla ${n} km/sa hıza çık`},{k:'kutu',n:5,m:()=>'Kutuları ve kasaları devir'},{k:'yaris',n:1,sabit:1,m:()=>'Başlangıç kapısının altında dur, yarışı kazan'}];
let hi=-1,hs=0,hb=0,hyaz='',sevinc=0;const hSira=()=>{if(hi<0){rek=rek||kayitAl().rek||{};hi=Number.isInteger(rek.hed)&&rek.hed>=0?rek.hed%900:0}return HED[hi%HED.length]},hSayi=h=>h.sabit?h.n:Math.round(h.n*(1+.5*Math.min(4,Math.floor(hi/HED.length))));
export const hedefYazi=()=>{const h=hSira(),n=hSayi(h);return h.m(n)+(n>1&&h.k!=='zip'&&h.k!=='hiz'?`: ${Math.min(n,Math.floor(hs))} / ${n}`:'')};
export function ilerle(k,v=1,zorla=0){const h=hSira();if(h.k!==k||!acikti&&!zorla||sevinc>0)return;hb=0;hs=h.tek?Math.max(hs,v):hs+v;if(hs<hSayi(h))return;
  hi++;hs=0;sevinc=2.6;rekor('hed',hi);A.ers=1;cal('bul');konfeti(A.x,A.y+1.6,A.z,80,.9);buyuk('Başardın!','Turbon doldu!\nSıradaki: '+hedefYazi().replace(/: 0 .*$/,''))}
olaylar.push((ad,o)=>{if(!acikti)return;if(ad==='carp'&&o.g*(o.k??1)>3){temiz=0;sp=0;yakin=0}
  if(ad==='carp'){const n=o.c?.n,k=n?.tur?.ad;
    if(n&&(AD[k]||TEK[k])&&o.g>2.5&&!vuruldu.has(n)){vuruldu.add(n);setTimeout(()=>vuruldu.delete(n),20000);if(k==='cop'||k==='konteyner')ilerle('cop');else if(k==='hidrant')ilerle('hid');else if(k==='kutu'||k==='kasa'||k==='s_kasa')ilerle('kutu');if(k.startsWith('s_'))ilerle('plaj');if(TEK[k]){yaz(TEK[k],2.4);cal('yildiz',4);return}top++;sayi[AD[k]]=(sayi[AD[k]]||0)+1;t=3.2;if(top>1){const L=Object.keys(sayi);yaz(L.length===1?`${top} ${L[0]}!`:`${top} eşya birden!`,2.2);cal('yildiz',Math.min(top-2,6))}}
    else if(o.ad==='araba'&&o.g>20&&carpT<=0){carpT=3;const v=Math.round(o.g*KMH);if(rekor('carp',v))yaz(`En sert çarpışma: ${v} km/sa`,3,1)}}
  else if(ad==='in'&&ucus>.45){const m=Math.round(Math.hypot(A.x-hx,A.z-hz));if(m>9){const r=rekor('zip',m);yaz(r?`Rekor! ${m} metre uçtun`:`${m} metre uçtun!`,3,r);cal('yildiz',r?6:3)}ilerle('zip',m)}});
/* karşıdan ya da yandan geçen arabaya dokunmadan çok yakın geçmek */
function yakinTik(){const s=Math.sin(A.h),c=Math.cos(A.h);for(const o of trafik.liste){if(o.park||o.gizli||o.durum)continue;const dx=o.x-A.x,dz=o.z-A.z;if(dx>14||dx<-14||dz>14||dz<-14){continue}const il=dx*s+dz*c,yn=Math.abs(dx*c-dz*s),e=YA.get(o);YA.set(o,il);if(e>0&&il<=0&&e<6&&yn<3&&A.v>15&&temiz>.35){yakin=yakinT>0?yakin+1:1;yakinT=5;yaz(yakin>1?`Kıl payı! ${yakin} kez üst üste`:'Kıl payı!',2);cal('yildiz',Math.min(yakin,6));ilerle('yakin')}}}
/* fren + direksiyonla yan yan kayma */
function savrulTik(ham){if(A.kayma>3.6&&A.v>8&&!A.hava&&A.yer==='yol'&&temiz>.8){sp+=A.kayma*ham*22;spT=.5;if(sp>30){yaz(`Savrulma: ${Math.floor(sp/10)*10}`,.6);ilerle('sav',sp)}}else if(sp&&(spT-=ham)<=0){const p=Math.round(sp/10)*10;sp=0;if(p>=60){const r=rekor('sav',p);yaz(r?`Rekor! Savrulma: ${p} puan`:`Savrulma: ${p} puan!`,2.6,r);cal('yildiz',r?6:2)}}}
export function ovguTik(ham,acik){if(acik!==acikti){acikti=acik;sayi={};top=t=0;if(!acik){gor=0;e.className=''}hyaz=''}if(!acik)return;
  temiz+=ham;yakinT-=ham;sevinc-=ham;yakinTik();savrulTik(ham);if(Math.abs(A.v)>3&&(hb+=ham)>150){hb=hs=0;hi++;rekor('hed',hi);yaz('Yeni hedef!',2.4)}/* çocuk bir hedefte takılı kalmasın */if(A.v*KMH>200)ilerle('hiz',A.v*KMH);{const m=hedefYazi();if(m!==hyaz)metinYaz(hyaz=m)}
  if(A.hava){if(!ucus){hx=A.x;hz=A.z}ucus+=ham}else ucus=0;carpT-=ham;
  if(t>0&&(t-=ham)<=0){top=0;sayi={}}if(gor>0&&(gor-=ham)<=0){gor=0;e.className=''}}
