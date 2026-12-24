/* Kayıp Albüm – yarış bölümünün akışı: yükleme kartı, tanıtım, yarış göstergesi, telsiz, sonuç, kupa töreni
   ekran: kupa-ekran.js · resimler: kupa-ciz.js · yarış motoru: yaris.js · kayıt: kayit.js (kupa) */
import {T,$,U,PI,clamp,lerp,sst,mal,isik,sc,son,cvs,cam,ren} from './cekirdek.js';
import {A,kam,kamKaris,koy,olaylar,VT} from './surus.js';
import {zeminY} from './sehir.js';
import {cal,muzik} from './ses.js';
import {konfeti,fisek,kivilcim,kar} from './efekt.js';
import {yayalar} from './insan.js';
import {buyuk,telsiz,telsizde,hudAc,odakSil,paket} from './arayuz.js';
import {D,dur,calis,bekle,sn,saat,kosan,durunca,flas} from './gorev.js';
import {KADEME,YARISLAR,KURAL,RAKIP,pistAl,yildiz} from './pistler.js';
import {yarisD,rakipler,yarisHazirla,yarisKur,yarisKapat,yarisBaslat,olay,kapilar} from './yaris.js';
import {dunyaKapat} from './dunya.js';
import {f1Boya,BOYA} from './araba.js';
import {manzara,yolCiz,kupaSvg,yildizSvg,arabaSvg,SIM,havaSim} from './kupa-ciz.js';
import {eC,sureM,kupaAl,kupaYaz,acikMi,gecildi,kupaTamam,kademesi,renkUygula,menuYaz,ekranAc,ekranKapat} from './kupa-ekran.js';
export {kupaAl,acikMi,menuYaz,renkUygula};
export {hudKur,hudTik,yarisSur,soz,cekim};/* mahalle.js aynı göstergeyi kullanır */
export {yolSvg} from './kupa-ciz.js';

let oyna=null,menu=null,simdi=0;/* simdi: oynanan yarışın sırası */
export const bagla=(o,m)=>{oyna=o;menu=m};
export function kupaAc(o,m,ek={}){oyna=o||oyna;menu=m||menu;ekranAc({basla:yarisOyna,geri:menuYaz,...ek})}
/* menüden gelinir: bir yarışı baştan sona oynatır */
export function yarisOyna(i){oyna(()=>basla(i))}
/* mola ekranındaki iki düğme mahalle yarışında oraya döner */
export const OZEL={yeniden:null,liste:null};
const basla=i=>{dur();OZEL.yeniden=OZEL.liste=null;D.mod='kupa';calis(()=>akis(i))};
/* mola ekranı ve sonuç kartı buradan döner */
export const yeniden=()=>OZEL.yeniden?OZEL.yeniden():basla(simdi),listeye=not=>{if(OZEL.liste)return OZEL.liste();const i=simdi;menu?.();ekranAc({basla:yarisOyna,geri:menuYaz,sec:i,not})};

/* ---------- temizlik: öykü kesilince (mola, menü, hata) ekranda ve sahnede yarıştan iz kalmaz ---------- */
const temizle=()=>{yarisD.yukle=0;for(const i of['kupaYuk','kH','kUy'])$(i).classList.add('yok');for(const i of['kGir','kPop','kSon','kTr']){$(i).className='';$(i).textContent=''}document.body.classList.remove('kupa','kbit','kzmn');atla=0;D.hizlan=1;torenKapat();odakSil()};
durunca.push(temizle);

/* ---------- yükleme kartı: parkur kendini çizer ---------- */
function yukAc(i){const y=YARISLAR[i],P=pistAl(y.pist),e=$('kupaYuk'),q=yolCiz(P,520,330,26),n=kademesi(i);e.innerHTML=`<canvas></canvas><div class="kY"><small>${kupaSvg(n)}<span>${KADEME[n].ad} · ${i+1}. yarış</span></small><b></b><p>${SIM[y.kural]}<span>${KURAL[y.kural].ad}</span></p></div><svg viewBox="0 0 520 330"><path d="${q.d}" class="g"/><path d="${q.d}" class="a" pathLength="1000"/><path d="${q.d}" class="b" pathLength="1000"/></svg><u><i></i></u>`;e.querySelector('b').textContent=y.ad;const c=e.querySelector('canvas');manzara(c,y,P,Math.round(innerWidth*.6),Math.round(innerHeight*.6),i);e.classList.remove('yok','git')}
/* aynı anda tek dünya kurulur: yarım kalan kurulum bitmeden yenisi başlamaz, kesilen öykünün dünyası kapanır */
let kuyruk=Promise.resolve();
const dunyaKur=(y,n)=>{const c=$('kupaYuk').querySelector('u i');let k=0;const ara=()=>{if(kosan()===n&&c)c.style.transform=`scaleX(${(1-Math.pow(.86,++k)).toFixed(3)})`;return new Promise(r=>setTimeout(r,0))};const p=kuyruk.catch(()=>{}).then(()=>kosan()===n?yarisHazirla(y,ara):0).then(()=>{if(kosan()!==n&&!yarisD.acik)dunyaKapat()});kuyruk=p;return p};

/* ---------- telsiz: kısa, cesaretlendiren sözler; aynı söz üst üste gelmez ---------- */
const SOZ={
  kalk_tur:['Harika kalkış! Düzlükte turboya bas.','Temiz başla, virajda acele etme.','Hadi! Yeşil okta gaz, kırmızı okta fren.','Yarış uzun, sakin ol. Seni izliyoruz!'],
  kalk_sprint:['Tek geçiş, geri dönüş yok. Bas gaza!','Bitişe kadar hiç durma!','Düzlükleri turboyla uç, virajda yavaşla.'],
  kalk_zaman:['Süre işliyor! İlk kapıya tam gaz.','Kapıların ortasından geç, süre kazan.','Rakip yok, tek işin temiz sürmek.'],
  kalk_eleme:['Sonuncu kalma, gerisi kolay!','Hemen birini geç, rahatla.','Her elemede en arkadaki gider. Önde kal!'],
  kalk_duello:['Tek rakip, tek şampiyon. Hazırsın!','Onu izle, düzlükte turboyla geç.','Sakin ol, sen bu işi biliyorsun.'],
  gec:['Harika geçiş!','İşte bu! Sıradakine bak.','Onu da geçtin, süper!','Temiz geçiş, devam et!','Müthişsin, böyle devam!'],
  dus:['Dert etme, hemen geri alırsın.','Arkasında kal, düzlükte turboyla geç.','Sakin ol, virajda yakalarsın.','Sorun yok, yarış daha bitmedi!'],
  lider:['Öndesin! Aynen böyle.','Birinci sensin! Virajda sakin kal.','Lider sensin, arkana bakma!','En öndesin! Turboyu düzlüğe sakla.'],
  sontur:['Son tur! Her şeyini ver.','Son tur, turboyu sakın unutma!','Son bir tur kaldı, yapabilirsin!'],
  kapi:['Kapı tamam, süre senin!','Güzel! Sıradaki kapıya bak.','Çok iyi, ritmi bozma.','Süre kazandın, devam!'],
  az:['Süre azalıyor, bas gaza!','Hadi, kapı çok yakın!','Turbo! Turbo! Yetişirsin!'],
  sonuncu:['Sonuncusun, hemen birini geç!','Öndekine yetiş, turboya bas!','Eleme yaklaşıyor, bir sıra kazan!'],
  elendi:['{ad} elendi. Sen devam!','{ad} yarıştan çıktı, harikasın!','Bir rakip eksildi: {ad}. Aynen devam!'],
  son:['Bitiş göründü, tam gaz!','Son düzlük, turboya bas!','Az kaldı, bırakma!'],
  carp:['Araba sağlam, devam et!','Olur böyle şeyler, gaza bas!','Bir şey yok, toparla ve yetiş!']};
const sonSoz={};let sozT=0;
const soz=(ad,ara=7,o={})=>{if(sozT>0&&ara||ara&&telsizde())return;const L=SOZ[ad];let k=Math.floor(Math.random()*L.length);if(k===sonSoz[ad])k=(k+1)%L.length;sonSoz[ad]=k;sozT=ara||5;telsiz(/^(gec|dus|son|az|sonuncu|kapi)/.test(ad)?'str':'muh',L[k].replace('{ad}',o.ad||''),0,'kupa')};
let carpT=0;olaylar.push((ad,o)=>{if(ad==='carp'&&D.mod==='kupa'&&yarisD.basla&&!yarisD.bitti&&o.g*(o.k??1)>15&&carpT<=0){carpT=22;soz('carp',6)}});
olay.push((ad,o)=>{if(D.mod!=='kupa')return;if(ad==='kapi'){cal('kapi');if(!H||o.no<H.y.kapi)pop(`+${o.ek} sn`);kivilcim(A.x,A.y+1.2,A.z,22,1);if(o.no%2===1)soz('kapi',6)}else if(ad==='elendi'&&o.r){cal('gecis');pop(o.r.ad+' elendi','kr');soz('elendi',0,{ad:o.r.ad})}});
const pop=(m,c='')=>{const e=$('kPop');e.className='';e.textContent=m;void e.offsetWidth;e.className='ac '+c};

/* ---------- yarış göstergesi: büyük sıra ya da süre, tur, yol çubuğu ---------- */
let H=null;
function hudKur(y){const e=$('kH'),z=y.kural==='zaman';document.body.classList.toggle('kzmn',z);const el=y.kural==='eleme',top=y.rakip?.length+1||1;e.className=y.kural;let i='';if(z)for(let k=1;k<=y.kapi;k++)i+=`<s style="left:${(k/(y.kapi+1)*100).toFixed(1)}%"></s>`;else if(!el)for(let k=1;k<y.tur;k++)i+=`<s class="t" style="left:${k/y.tur*100}%"></s>`;
  e.innerHTML=`${z?'':'<div class="yer"><b>1.</b><i></i></div>'}${z||el?`<div class="sy"><b></b><small>${z?'saniye':'elemeye'}</small></div>`:''}<div class="pl"><div class="st"><span></span><span></span></div><div class="cb"><u></u>${i}${el?'':SIM.damali}${rakipler.map(r=>`<i style="background:${r.c}"></i>`).join('')}<i class="ben"></i></div></div>`;
  const q=s=>e.querySelector(s);H={y,yer:q('.yer b'),top:q('.yer i'),sy:q('.sy'),syb:q('.sy b'),l:q('.st span'),r:q('.st span:last-child'),u:q('.cb u'),n:[...e.querySelectorAll('.cb>i')],s:[...e.querySelectorAll('.cb s')],m:{},P:pistAl(y.pist),top0:top};$('kUy').innerHTML='<b></b><span></span>'}
const yz=(k,e,m)=>{if(H.m[k]!==m){H.m[k]=m;e.textContent=m;return 1}return 0},snf=(k,e,c,v)=>{v=!!v;if(H.m[k]!==v){H.m[k]=v;e.classList.toggle(c,v)}};
function hudTik(){const Q=yarisD,y=H.y,P=H.P,B=P.UZ*y.tur,kl=rakipler.filter(r=>!r.elen).length+1,sonda=y.kural==='eleme'&&Q.yer===kl&&kl>1;
  if(H.yer){if(yz('yer',H.yer,Q.yer+'.')){H.yer.parentNode.classList.remove('zp');void H.yer.offsetWidth;H.yer.parentNode.classList.add('zp')}yz('top',H.top,'/ '+(y.kural==='eleme'?kl:H.top0));snf('bir',H.yer.parentNode,'bir',Q.yer===1)}
  if(H.syb){const v=y.kural==='zaman'?Q.kalan:Q.elT;yz('sy',H.syb,v<10&&y.kural==='zaman'?v.toFixed(1).replace('.',','):Math.ceil(v)+'');snf('az',H.sy,'az',Q.basla&&v<5&&(y.kural==='zaman'||sonda));snf('or',H.sy,'or',v<10&&v>=5)}
  yz('l',H.l,y.kural==='zaman'?`Kapı ${Q.kapi} / ${y.kapi}`:y.kural==='eleme'?sonda?'Sonuncu gider!':'Sonuncu kalma':P.kap?`Tur ${clamp(Q.tur+1,1,y.tur)} / ${y.tur}`:`Bitişe ${Math.max(0,Math.round((B-Q.s)/10)*10)} m`);yz('r',H.r,sureM(Q.sure).replace(' sn',''));
  /* elemede çubuk bir turu gösterir, ötekilerde bütün yarışı */const el=y.kural==='eleme',o=s=>el?((s%P.UZ)+P.UZ)%P.UZ/P.UZ:clamp(s/B,0,1),yaz=(k,e,v)=>{const m=(v*100).toFixed(1);if(H.m[k]!==m){H.m[k]=m;e.style.left=m+'%'}};rakipler.forEach((r,i)=>{yaz('n'+i,H.n[i],o(r.s));snf('e'+i,H.n[i],'yok',r.elen)});yaz('b',H.n[H.n.length-1],o(Q.s));const d=o(Q.s).toFixed(3);if(H.m.u!==d){H.m.u=d;H.u.style.transform=`scaleX(${d})`}if(y.kural==='zaman')H.s.forEach((s,i)=>snf('s'+i,s,'d',i<Q.kapi));
  const uy=sonda&&Q.basla&&!Q.bitti&&Q.elT<13;snf('uy',$('kUy'),'yok',!uy);if(uy){const e=$('kUy').children;yz('u1',e[0],'Sonuncusun!');yz('u2',e[1],Math.ceil(Q.elT)+' sn')}return sonda}

/* ---------- akış ---------- */
let atla=0;/* tanıtım kamerasında ekrana dokunulursa hızla geçilir */
const snG=s=>{let t=0;return bekle((d,h)=>(t+=h*(atla?7:1))>=s)};
const MZ=['yaris','yaris2','yaris3','yaris4'];
async function akis(i){const n=kosan(),y=YARISLAR[i],kd=kademesi(i);simdi=i;try{
  document.body.classList.add('kupa');yukAc(i);A.kilit=1;hudAc(0);const t0=performance.now();await sn(.05);yarisD.yukle=1;await dunyaKur(y,n);if(kosan()!==n)return;yarisD.yukle=0;await sn(0);
  saat(y.saat);U.uWet.value=D.islak=y.islak||0;D.kar=kar.value=y.kar||0;/* menüden kalan kar yarışa taşınmaz */son.ka.value=1;yarisKur(y,{kayip:kupaAl().k[i]});kupaHazirla(i);A.kilit=1;hudKur(y);sozT=carpT=0;/* gölgelendiriciler kart kalkmadan derlensin */
  let f=0;await bekle(()=>++f>3);await sn(clamp(1.5-(performance.now()-t0)/1000,.05,1.5));const u=$('kupaYuk').querySelector('u i');if(u)u.style.transform='';muzik(MZ[kd]);$('kupaYuk').classList.add('git');setTimeout(()=>{if(kosan()===n)$('kupaYuk').classList.add('yok')},380);
  const g=$('kGir'),c=KADEME[kd].c;g.style.setProperty('--c',c);g.innerHTML=`<div class="kg1">${kupaSvg(kd)}<div><small>${KADEME[kd].ad} · ${i+1}. yarış</small><b></b><p>${SIM[y.kural]}<span></span></p></div></div>${y.rakip?.length?`<div class="kg2">${y.rakip.map(([ad])=>`<span>${arabaSvg(RAKIP[ad][1],RAKIP[ad][0])}<b>${ad}</b></span>`).join('')}</div>`:''}`;g.querySelector('b').textContent=y.ad;g.querySelector('p span').textContent=KURAL[y.kural].m;g.className='ac';atla=0;g.onclick=()=>{atla=1};
  let ha=0;await yarisBaslat(bekle,s=>ha?sn(s):snG(s),()=>{ha=1;g.className='git';hudAc(1);$('kH').classList.remove('yok');hudTik()});g.className='';g.textContent='';
  buyuk(y.kural==='zaman'?'BAS GAZA!':'YARIŞ!');soz('kalk_'+y.kural,0);await yarisSur(y);await bitis(i,y,kd,n)}
  catch(e){if(e==='iptal'||kosan()!==n)throw e;console.error(e);listeye('Bu yarış açılamadı. Başka bir yarış seç ya da yeniden dene.')}}
/* ışıklar söndükten bitişe kadar: gösterge, uyarılar, telsiz */
async function yarisSur(y){let sT=yarisD.tur,yer=yarisD.yer,yT=0,tik=99,azT=0,sonS=0,gT=0;const B=pistAl(y.pist).UZ*y.tur;
  await bekle((dt,h)=>{const Q=yarisD;gT+=dt;sozT-=dt;carpT-=dt;yT-=dt;azT-=dt;if(Q.ters>1.2){Q.ters=0;buyuk('Ters yön!','Geri dön')}const sonda=hudTik();
    if(Q.tur!==sT){if(Q.tur===y.tur-1&&y.tur>1&&Q.tur>sT&&y.kural!=='eleme'){buyuk('Son tur');cal('gecis');soz('sontur',0)}sT=Q.tur}
    if(Q.yer!==yer&&gT>3){const iyi=Q.yer<yer;if(yT<=0){yT=3;if(iyi){cal('gecis');soz(Q.yer===1&&y.rakip.length>1?'lider':'gec')}else if(y.kural!=='eleme'||!sonda)soz('dus',9)}yer=Q.yer}
    /* son saniyeler: tik sesi */const v=y.kural==='zaman'?Q.kalan:sonda?Q.elT:99,s=Math.ceil(v);if(s!==tik){if(s<=5&&s>0&&s<tik)cal('tik');tik=s}
    if(y.kural==='zaman'&&v<6&&azT<=0){azT=12;soz('az',4)}if(sonda&&Q.elT<13&&azT<=0){azT=15;cal('uyari');soz('sonuncu',5)}
    if(!sonS&&y.kural!=='eleme'&&B-Q.s<150&&Q.s>150){sonS=1;soz('son',5)}return Q.bitti})}
/* geçen saniyeyle çalışan kamera yolu */
const cekim=(f,f0=50)=>{let z=0;return{fn:(_,p,h,d)=>{z+=d||0;f(z,p,h)},duz:1,sure:1e9,f0,t:0}};
/* bitiş: önce ağır çekimde arabanın yanından, sonra çevresinde */
async function bitis(i,y,kd,n){const Q=yarisD,ys=yildiz(y,Q),k0=kupaAl(),eski=k0.t[i],ty0=kupaTamam(kd,k0),yb=!Q.kaldi&&Q.bitti>0,rek=yb&&(!eski||Q.bitti<eski),oy=k0.y[i],acti=!acikMi(i+1,k0);
  const k=kupaYaz(k=>{k.y[i]=Math.max(k.y[i],ys);if(yb&&(!k.t[i]||Q.bitti<k.t[i]))k.t[i]=+Q.bitti.toFixed(2);k.k[i]=ys?0:Math.min(99,k.k[i]+1)}),yeniKupa=!ty0&&kupaTamam(kd,k);
  A.kilit=1;hudAc(0);document.body.classList.add('kbit');$('kUy').classList.add('yok');cal(ys?'zafer':'geri');if(ys)cal('seyirci',0,.3);const h0=A.h,yon=pistAl(y.pist).yakin(A.x,A.z).yan>0?1:-1;/* kamera yolun açık yanında, arabanın önünde kalır */D.hizlan=.3;kamKaris(.5);
  kam.sinema=cekim((t,p,h)=>{const a=h0+yon*(.34+.5*sst(0,3,t)+.22*Math.sin(Math.max(0,t-3)*.32)),r=lerp(5.4,7.2,sst(0,2.8,t)),X=A.x+Math.sin(a)*r,Z=A.z+Math.cos(a)*r;p.set(X,Math.max(A.y+lerp(.7,1.9,sst(0,3,t)),zeminY(X,Z)+.6),Z);/* araba kartın sağında kalsın */const c=sst(1.2,2.8,t)*1.92*cam.aspect;h.set(A.x-Math.cos(a)*c,A.y+.7,A.z+Math.sin(a)*c)});
  if(ys)konfeti(A.x,A.y+3,A.z,ys*70,1.2);buyuk(Q.kaldi?y.kural==='zaman'?'SÜRE BİTTİ':'ELENDİN':Q.yer===1?y.kural==='zaman'?'BAŞARDIN!':'BİRİNCİ!':Q.yer+'. OLDUN',ys?'':y.kural==='duello'?'Çok yaklaştın!':'Olsun, bir daha!');
  await sn(1.15);D.hizlan=1;if(ys===3)konfeti(A.x,A.y+3.4,A.z,150,1.1);await sn(1.25);
  const s=await sonuc(i,y,{ys,oy,rek,yb,eski,kd,yeniKupa,k,acti:acti&&i<YARISLAR.length-1&&acikMi(i+1,k)});
  if(s==='kupa'){await toren(kd);const s2=await torenSec(kd,i,k);if(s2==='sonra')basla(i+1);else listeye();return}
  if(s==='tekrar')basla(i);else if(s==='sonra')basla(i+1);else listeye()}

/* ---------- sonuç kartı ---------- */
function eksik(y,Q,ys){const P=pistAl(y.pist);if(y.kural==='zaman')return Q.kaldi?`Bitişe ${Math.max(10,Math.round((P.UZ-Q.s)/10)*10)} metre kalmıştı. Kapıların ortasından geç, virajdan önce yavaşla.`:ys===3?'Üç yıldız! Süreyi harika kullandın.':`${ys+1} yıldız için ${Math.max(.1,(ys===2?y.y3??8:y.y2??4)-Q.kalan).toFixed(1).replace('.',',')} saniye daha artır.`;
  if(ys===3)return y.kural==='eleme'?'Üç yıldız! Sona kalan sensin.':'Üç yıldız! Kimse sana yetişemedi.';if(y.kural==='eleme')return ys?`${ys+1} yıldız için bir eleme daha dayan.`:'İlk elemede en arkada kalma. Kalkışta turboya bas!';
  const on=rakipler.filter(r=>r.bitti&&r.bitti<Q.bitti).sort((a,b)=>b.bitti-a.bitti)[0],f=on?Q.bitti-on.bitti:0,m=f>.05&&f<60?` ${on.ad} senden ${f.toFixed(1).replace('.',',')} saniye öndeydi.`:'';return y.kural==='duello'?'Kupa için rakibini geç.'+m:(ys?`${ys+1} yıldız için bir sıra daha yüksel.`:'Bir sıra yükselirsen yıldız senin.')+m}
async function sonuc(i,y,o){const Q=yarisD,e=$('kSon'),zm=y.kural==='zaman',bas=Q.kaldi?zm?'Süre bitti':'Elendin':zm?'Başardın!':Q.yer===1?'Birinci!':Q.yer===2?'İkinci oldun':Q.yer===3?'Üçüncü oldun':Q.yer===4?'Dördüncü oldun':Q.yer===5?'Beşinci oldun':'Altıncı oldun';e.style.setProperty('--c',KADEME[o.kd].c);
  e.innerHTML=`<div class="kc"><small class="kUs">${kupaSvg(o.kd)}<span>${KADEME[o.kd].ad} · ${i+1}. yarış</span></small><div class="ks1"><i class="${Q.yer===1&&!Q.kaldi?'bir':''}">${zm?SIM.zaman:Q.yer+'.'}</i><h2></h2></div><div class="ks2">${[0,1,2].map(()=>`<span>${yildizSvg(0)}</span>`).join('')}</div><dl><div><dt>${zm&&!Q.kaldi?'Artan süre':'Süre'}</dt><dd>${zm&&!Q.kaldi?sureM(Q.kalan):sureM(Q.sure)}</dd></div><div><dt>En iyi süre</dt><dd>${o.k.t[i]?sureM(o.k.t[i]):'yok'}</dd></div></dl><p></p><div class="kBt"></div></div>`;
  e.querySelector('h2').textContent=bas;e.querySelector('p').textContent=eksik(y,Q,o.ys)+(o.acti?o.ys?' Sıradaki yarış açıldı!':' Üç kez denedin, sıradaki yarış da açıldı!':'');if(o.rek&&o.eski)e.querySelector('dl').append(eC('em','','Yeni rekor!'));e.className='ac';let s=0;const d=e.querySelector('.kBt'),b=(m,v,c)=>{const q=eC('button',c,m);if(c==='ana')q.dataset.ilk=1;q.onclick=()=>{if(s)return;cal('tus');s=v};d.append(q)};
  await sn(.45);const L=[...e.querySelectorAll('.ks2 span')];for(let k=0;k<o.ys;k++){L[k].innerHTML=yildizSvg(1);L[k].className='pt';cal('yildizP',k);await sn(.42)}
  if(o.yeniKupa)b('Kupanı al!','kupa','ana');else{const sr=i+1<YARISLAR.length&&acikMi(i+1,o.k);if(o.ys&&sr)b('Sıradaki yarış','sonra','ana');b('Yeniden yarış','tekrar',o.ys&&sr?'iki':'ana');if(!o.ys&&sr)b('Sıradaki yarış','sonra','iki');b('Yarış listesi','liste','iki')}d.classList.add('ac');
  return bekle(()=>s)}

/* ---------- kupa töreni: sahilde, gerçek arabanın yanında dönen kupa ve yeni boya ---------- */
let TK=null,gizl=[],STD=null;
/* kupanın yansıttığı ışık stüdyosu: karanlık sokakta bile maden gibi parlar */
const studyo=()=>{if(!STD){STD=new T.CanvasTexture(cvs(512,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5a4a86');g.addColorStop(.46,'#2a1f4a');g.addColorStop(.54,'#3a1c30');g.addColorStop(1,'#120c1c');x.fillStyle=g;x.fillRect(0,0,512,256);x.filter='blur(3px)';for(const [X,W,Y,H,c] of[[40,34,20,130,'#ffffff'],[150,16,40,110,'#fff0d0'],[230,60,14,70,'#ffffff'],[330,18,30,130,'#ffd9f0'],[430,40,24,120,'#fff6e0'],[0,512,150,7,'#ff9a5a'],[90,30,170,40,'#ff5fae'],[300,60,176,30,'#5ad0ff']]){x.fillStyle=c;x.fillRect(X,Y,W,H)}}));STD.colorSpace=T.SRGBColorSpace;STD.mapping=T.EquirectangularReflectionMapping}return STD};
const MD=[['#d9985a','#7a4214'],['#dfe6ee','#6d7988'],['#ffbe26','#a86a04'],['#ffc63a','#a86a04']];
function kupa3(k){const g=new T.Group,kp=new T.Group,K=mal({color:MD[k][0],metalness:1,roughness:.2,envMap:studyo(),envMapIntensity:2.6,emissive:MD[k][1],emissiveIntensity:.12,side:T.DoubleSide}),M=mal({color:'#1b1626',roughness:.22,metalness:.3}),R=mal({color:'#d0102a',roughness:.2,metalness:.4,emissive:'#7a0414',emissiveIntensity:.5}),ek=(q,m,x=0,y=0,z=0)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.castShadow=true;kp.add(o);return o},V=L=>L.map(([a,b])=>new T.Vector2(a,b)),e=[.92,1,1.08,1.16][k];
  ek(new T.LatheGeometry(V([[0,0],[.36,0],[.36,.05],[.33,.07],[.31,.26],[.27,.3],[0,.3]]),k===1?6:40),M);ek(new T.LatheGeometry(V([[.335,.105],[.345,.12],[.332,.215],[.318,.23]]),40),K);
  ek(new T.LatheGeometry(V([[0,.3],[.2,.3],[.19,.33],[.1,.4],[.055,.5],[.05,.58],[.1,.61],[.1,.64],[.05,.67],[.07,.74],[.2,.82],[.31,.98],[.36,1.2],[.385,1.42],[.41,1.46],[.4,1.485],[.372,1.47],[.34,1.2],[.28,1],[.15,.86],[0,.83]].map(([a,b])=>[a*(b>.7?[.94,.88,1,1.06][k]:1),b])),56),K);
  const kl=[[[.33,1.32],[.62,1.36],[.66,1.08],[.42,.96],[.24,.9]],[[.33,1.38],[.6,1.3],[.52,1.02],[.3,.9]],[[.36,1.4],[.74,1.44],[.74,1.1],[.5,.94],[.22,.86]],[[.38,1.42],[.82,1.52],[.78,1.12],[.5,.9],[.2,.84]]][k];for(const s of[-1,1])ek(new T.TubeGeometry(new T.CatmullRomCurve3(kl.map(([a,b])=>new T.Vector3(a*s,b,0))),28,.034,10),K);
  const ys=(r,d)=>{const h=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?r*.45:r;h[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelSize:r*.09,bevelThickness:r*.12,bevelSegments:2})};for(const s of[-1,1]){const o=ek(ys(.13,.03),k===3?R:K,0,1.18,s*.345*[.94,.88,1,1.06][k]);if(s<0)o.rotation.y=PI;o.rotation.x=-s*.16}
  if(k>1){const c=ek(new T.SphereGeometry(.1,24,14),k===3?R:K,0,1.62);void c;ek(ys(.2,.06),K,0,1.86,-.03);ek(new T.LatheGeometry(V([[.41,1.47],[.39,1.5],[.2,1.56],[.05,1.6]]),48),K)}if(k===3){const c=ek(new T.TorusGeometry(.385,.022,10,48),R,0,1.33);c.rotation.x=PI/2}
  kp.scale.setScalar(e);kp.position.y=.62;g.add(kp);const P=new T.Mesh(new T.CylinderGeometry(.62,.72,.6,48),mal({color:'#17131f',roughness:.3,metalness:.2}));P.position.y=.3;P.receiveShadow=P.castShadow=true;g.add(P);const h=new T.TorusGeometry(.66,.022,8,64).rotateX(PI/2),n=h.attributes.position.count;{const c=new T.Color(k===3?'#e3132c':MD[k][0]),q=new Float32Array(n*3);for(let i=0;i<n;i++)q.set([c.r,c.g,c.b],i*3);h.setAttribute('color',new T.BufferAttribute(q,3))}const L=new T.Mesh(h,isik({k:4,gun:1}));for(const y of[.08,.56]){const o=L.clone();o.position.y=y;if(y>.3)o.scale.set(.95,1,.95);g.add(o)}g.kp=kp;return g}
/* kupayı bu yarış kazandırabilecekse kupa yükleme kartının altında hazırlanır: tören takılmadan açılır */
let HK=null;const kupaHazirla=i=>{const n=kademesi(i),k=kupaAl();if(HK?.[0]===n||kupaTamam(n,k)||KADEME[n].y.some(j=>j!==i&&!k.y[j]))return;HK=[n,kupa3(n)];const e=ren.getRenderTarget(),r=new T.WebGLRenderTarget(1,1);try{ren.setRenderTarget(r);ren.compileAsync(HK[1],cam,sc).catch(()=>{})}catch(x){}ren.setRenderTarget(e);r.dispose()};
function torenKapat(){if(TK){A.mesh.boya.userData.u.uSp.value=0;TK.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});sc.remove(TK);TK=null;/* seçmeden çıkıldıysa denenen boya arabada kalmasın */renkUygula()}for(const y of gizl)y.gizli=0;gizl=[]}
async function toren(k){const sampiyon=k===3;$('kSon').className='';document.body.classList.remove('kbit');yarisKapat();hudAc(0);koy(-192.6,-72,-.22);A.kilit=1;saat(2.5);D.kar=0;U.uWet.value=D.islak=.7;muzik('gece');renkUygula();flas();
  /* kupa arabanın solunda durur: kamera önce kupaya yakından bakar, geri çekilince boyanan araba da görünür */
  TK=HK?.[0]===k?HK[1]:kupa3(k);HK=null;const tx=A.x-2.75,tz=A.z+.9;TK.position.set(tx,zeminY(tx,tz),tz);TK.rotation.y=-.25;sc.add(TK);
  kam.sinema=cekim((t,p,h)=>{const u=sst(2.6,5.4,t),a=-.62+.3*sst(0,3,t)+.05*Math.sin(t*.3),r=lerp(3,3.9,sst(0,2.6,t))+u*(4.2+(k===3?.4:0)),X=Math.sin(a),Z=Math.cos(a),c=lerp(-.75,-.95,u);for(const y of yayalar)if(!y.gizli){const x=(y.X??y.x)-tx,z=(y.Z??y.z)-tz;if(x*X+z*Z>-4&&Math.hypot(x,z)<12){y.gizli=1;gizl.push(y)}}p.set(tx+X*r,lerp(1.35,1.9,sst(0,2.6,t))-.45*u,tz+Z*r);h.set(tx+Z*c,lerp(1.75,1.2,u),tz-X*c)});
  let t=0,kt=.5,ft=.4,by=0;const e=$('kTr');e.style.setProperty('--c',KADEME[k].c);e.innerHTML=`<div class="kt1"><small>${sampiyon?'Bütün kupaların en büyüğü':'Bütün yarışlarda yıldız aldın'}</small><h2>${sampiyon?'ŞAMPİYON!':KADEME[k].ad}</h2><p>${sampiyon?'Büyük Final senin! Şehrin en hızlı pilotu artık sensin.':'Bu kupa senin!'}</p></div>`;cal('toren',0,.15);cal('seyirci',0,.5);
  const canli=TK;bekle((dt,h)=>{if(TK!==canli)return 1;t+=h;const s=sst(0,.7,t),kp=canli.kp;A.mesh.boya.userData.u.uSp.value=.42*sst(1.5,4,t);kp.rotation.y+=h*(1.1+6*(1-sst(0,1.8,t)));kp.position.y=.62+.05*Math.sin(t*1.6)+1.6*(1-s)*(1-s);kt-=h;if(kt<0){kt=t<7?.55:1.7;konfeti(tx+(Math.random()-.5)*7,5.2,tz-1-Math.random()*3,sampiyon?60:36,.75)}ft-=h;if(ft<0){ft=(t<9?.55:1.9)*(sampiyon?.6:1);fisek(A.x-34+Math.random()*78,A.z-48-Math.random()*50,34+Math.random()*24,sampiyon?1.5:1.1)}return 0}).catch(()=>{});
  await sn(.7);e.className='ac';await sn(3.1);f1Boya(A.mesh,k+1);flas();cal('yildizP',2);if(sampiyon){cal('toren',0,1.2);cal('seyirci',0,1.4)}await sn(.9);void by}
/* yeni boyayı seçtir */
function torenSec(k,i){const e=$('kTr'),d=eC('div','kt2',`<div class="kbo">${arabaSvg(BOYA[k+1].L,paket.no)}<span><small>Yeni boya</small><b>${BOYA[k+1].ad}</b></span></div>`),b=eC('div','kBt');let s=0,sc2=0;d.append(b);e.append(d);const bt=(m,c,f)=>{const q=eC('button',c,m);if(c==='ana')q.dataset.ilk=1;q.onclick=()=>{cal('tus');f()};b.append(q)},son2=()=>{b.textContent='';odakSil();if(i+1<YARISLAR.length&&acikMi(i+1))bt('Sıradaki yarış','ana',()=>s='sonra');bt('Yarış listesi',i+1<YARISLAR.length?'iki':'ana',()=>s='liste')};
  bt('Arabama sür','ana',()=>{kupaYaz(q=>q.renk=k+1);cal('yildizP',2);konfeti(A.x,3,A.z+1,90,.9);son2()});bt('Şimdiki kalsın','iki',()=>{renkUygula();son2()});void sc2;return bekle(()=>s)}
void PI;void gecildi;void kapilar;void VT;void ekranKapat;void havaSim;
