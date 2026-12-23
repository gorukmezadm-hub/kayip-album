/* Kayıp Albüm – eğerek sürüş: tablet direksiyon gibi sağa sola eğilince araba döner.
   Oyundan önce açılır ve üç boyutlu dosyalara bağlı değildir: sayfanın hareket izni verilince sayfa baştan yüklenir, şehir boşuna kurulmasın */
import {kayitAl} from './kayit.js';
const R=Math.PI/180,kis=(x,a,b)=>Math.min(b,Math.max(a,x)),bekle=ms=>new Promise(r=>setTimeout(r,ms));
const DME=window.DeviceMotionEvent,DOE=window.DeviceOrientationEvent,IOS=/iP(ad|hone|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
export const dokunmatik=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&!matchMedia('(pointer:fine)').matches;

/* durum: yok = bu cihazda olmaz, sor = sayfa izni verilmemiş, dokun = cihaz izni için bir dokunuş gerek, acik = dinleniyor, red = izin verilmedi
   kip: 0 kapalı, 1 açık, 2 hassas (az eğince tam döner), 3 yumuşak */
export const egim={durum:'yok',kip:1,degisti:null};
export const KIPLER=['kapalı','açık','hassas','yumuşak'];
/* kaç dereceye kadar düz gider, kaç derecede direksiyon sonuna kadar döner */
const SINIR=[null,[3,24],[2,15],[4,34]];
const durum=d=>{if(d!==egim.durum){egim.durum=d;egim.degisti?.()}};

/* ---------- ölçüm ---------- */
/* "yukarı" yönünün cihazın eksenlerindeki yeri (u) ve yavaş ortalaması (o). Dik tutulan cihazda gamma sıçrar, bu yön sıçramaz */
let ux=0,uy=0,ox=0,oy=0,son=-1e9,v=0;
const olcum=e=>{if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)||e.beta===null)return;const b=e.beta*R,g=e.gamma*R,t=performance.now(),k=son<0?1:1-Math.exp((son-t)/1200);ux=-Math.cos(b)*Math.sin(g);uy=Math.sin(b);ox+=(ux-ox)*k;oy+=(uy-oy)*k;son=t};
/* ekranın cihaza göre dönüklüğü. iPad yatayken çerçevenin içinde 0 görünürse hangi yanın yukarıda olduğu yerçekiminden anlaşılır */
const ekranAcisi=()=>{const a=window.orientation??screen.orientation?.angle??0;return IOS&&a%180===0&&innerWidth>innerHeight&&Math.abs(ox)>.1&&Math.abs(ox)>Math.abs(oy)?ox>0?90:-90:a};
/* ekranın sağ kenarı kaç derece aşağıda (sola eğilince eksi): direksiyon gibi dik tutulan cihazda da dizde yatan cihazda da aynı işler */
export const yanYatis=()=>{const t=ekranAcisi()*R;return Math.asin(kis(uy*Math.sin(t)-ux*Math.cos(t),-1,1))/R};
/* iOS ölçümü hiç durmadan yollar, kesildiyse direksiyon asılı kalmasın. Diğerleri cihaz kıpırdamayınca susar */
export const olcuVar=()=>egim.durum==='acik'&&son>0&&!(IOS&&performance.now()-son>800);
/* direksiyon: -1 sol … 1 sağ; eğerek sürüş kapalıysa ya da ölçüm yoksa null */
export function deger(dt){const s=SINIR[egim.kip];if(!s||!olcuVar()){v=0;return null}
  const y=yanYatis(),h=Math.sign(y)*Math.pow(kis((Math.abs(y)-s[0])/(s[1]-s[0]),0,1),1.2);v+=(h-v)*(1-Math.exp(-dt/.045));if(!h&&Math.abs(v)<.01)v=0;return v}

/* ---------- izinler ---------- */
/* giris: sayfanın sahibi bu cihazda claude.ai'ye girmiş mi. claude.ai hareket sensörünü yalnızca giriş yapmış kişiye açar;
   girmemiş cihazda soru her açılışta "giriş yap" penceresi olur, bu yüzden orada kendiliğinden sorulmaz, yalnızca menüdeki düğme sorar */
let P=null,dinler=0;export let giris=0;
const dinle=()=>{if(!dinler){dinler=1;addEventListener('deviceorientation',olcum)}durum('acik')};
/* cihazın izni: iOS yalnızca dokunuşun içinde sorar, bu yüzden düğmenin olayında ve hiçbir şey beklemeden çağrılır. Daha önce verildiyse sormaz */
export const cihazIzni=()=>{const I=[DOE,DME].find(C=>C?.requestPermission);if(!I){dinle();return Promise.resolve()}let q;try{q=I.requestPermission()}catch(e){q=Promise.reject(e)}return q.then(r=>r==='granted'?dinle():durum('red'),()=>durum('dokun'))};
/* claude.ai'nin sorusu: "İzin ver" denince sayfa baştan yüklenir */
const sayfaDurumu=async s=>{if(s==='granted')await cihazIzni();else durum(s==='prompt'?'sor':s==='denied'?'red':'yok')};
export const sayfaIzni=async()=>{document.body.classList.add('egsor');let s='prompt';try{s=(await P.request(['motion']))?.motion}catch(e){}document.body.classList.remove('egsor');if(s==='granted')await bekle(3000);await sayfaDurumu(s)};
/* menüdeki düğme: reddeden cihaz mı sayfa mı belli olmaz. Önce dokunuşun içinde cihaza sorulur, olmazsa ve sayfa izni eksikse sayfaya */
export const yenidenSor=async()=>{if(egim.durum==='sor')return sayfaIzni();await cihazIzni();if(egim.durum==='red'&&P&&await P.state('motion').catch(()=>0)!=='granted')await sayfaIzni()};
/* oyun başlarken: izin gerekiyorsa söz döner, gerekmiyorsa null */
export const izin=()=>egim.kip&&egim.durum==='dokun'?cihazIzni():null;
/* sayfa açılınca izin yoksa kendiliğinden bir kez sorulur, sonrası menüdeki düğmede. Az önce sorulduysa sorulmaz ki izin tutmazsa sayfa dönüp durmasın */
const SORDU='kayip-album-egim',sorduMu=()=>{try{const t=+sessionStorage.getItem(SORDU)||0,s=Date.now();sessionStorage.setItem(SORDU,s);return s-t<60000}catch(e){return 1}};
export async function basla(){const k=kayitAl().ayar?.egim;if(k in KIPLER)egim.kip=k;if(!DOE||!dokunmatik)return;
  const C=window.claude,hazir=(async()=>{if(C?.use){const [p,u]=await Promise.all([C.use('permissions'),Promise.race([Promise.resolve(C.use('user')).then(u=>u?.isOwner()).catch(()=>0),bekle(3000)])]);P=p;giris=u===true?1:0;if(!P)return}await sayfaDurumu(P?await P.state('motion'):'granted')})().catch(()=>{});
  await Promise.race([hazir,bekle(4000)]);if(egim.durum==='sor'&&egim.kip&&giris&&!sorduMu())await Promise.race([sayfaIzni(),bekle(15000)])}
