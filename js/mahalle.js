/* Kayıp Albüm – mahalle: ayrı harita. Seçim ekranı, serbest gezi (yıldız toplama) ve tek yarış; öyküye ve kupalara dokunmaz */
import {T,$,U,PI,clamp,lerp,sst,gun,gunAyar,onDerle,duzenAyir,ciz,golgeKur,son,cam} from './cekirdek.js';
import {A,kam,kamKaris,koy,trafikAc} from './surus.js';
import {DN,zeminY} from './sehir.js';
import {cal,muzik,sesBaslat} from './ses.js';
import {konfeti,kivilcim,kar} from './efekt.js';
import {buyuk,telsiz,hudAc,odakSil,gorevYaz} from './arayuz.js';
import {D,dur,calis,bekle,sn,kosan,durunca,toplar} from './gorev.js';
import {MAHALLE,RAKIP,KURAL,pistAl,yildiz} from './pistler.js';
import {yarisD,rakipler,yarisHazirla,yarisKur,yarisBaslat} from './yaris.js';
import {dunyaAc,dunyaKapat,dunya} from './dunya.js';
import {hudKur,hudTik,yarisSur,soz,cekim,OZEL} from './kupa.js';
import {eC,sureM} from './kupa-ekran.js';
import {yolCiz,yildizSvg,arabaSvg,SIM} from './kupa-ciz.js';
import {kayitAl,kayitYaz} from './kayit.js';
let oyna=null,menu=null,saat=0;const SA=[.45,1.25,3],AD=['Gündüz','Akşam','Gece'],E=()=>$('mah');
export const bagla=(o,m)=>{oyna=o;menu=m};
/* ---------- seçim ekranı ---------- */
export function mahAc(){sesBaslat();cal('tus');const e=E(),t=kayitAl().mahT;odakSil();e.innerHTML=`<h2>Mahalle</h2><p>Gerçek bir caddenin fotoğraflarından yapıldı.</p><div class="mS"><button data-ilk="1"><b>Serbest gezi</b><small>Caddede dolaş, yıldızları topla</small></button><button class="y"><b>Yarış</b><small>${t>0?'En iyi süren '+sureM(t):'Üç rakip, tek geçiş'}</small></button></div><div class="mG"></div><button class="iki">Kapat</button>`;
  const g=e.querySelector('.mG'),yaz=()=>[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===saat));AD.forEach((a,i)=>{const b=eC('button','',a);b.onclick=()=>{saat=i;cal('tus');yaz()};g.append(b)});yaz();
  const [a,b]=e.querySelectorAll('.mS button'),kap=()=>{e.className='';odakSil()};a.onclick=()=>{kap();oyna(()=>basla(gezi))};b.onclick=()=>{kap();oyna(()=>basla(yaris))};e.lastElementChild.onclick=()=>{kap();cal('geri')};e.className='ac'}
const basla=f=>{dur();OZEL.yeniden=()=>basla(f);OZEL.liste=()=>{menu?.();mahAc()};D.mod=f===yaris?'kupa':'mahalle';calis(()=>akis(f))};
/* öykü kesilince (mola, menü) dünya kapanır; yarış açıksa onu yarisKapat yapar */
durunca.push(()=>{E().className='';toplar.length=0;if(D.mod==='mahalle'&&DN.y){dunya()?.w.trafik?.surt(0);dunyaKapat();trafikAc(true)}});
/* ---------- yükleme kartı ---------- */
function yukAc(ad,alt){const P=pistAl('cadde'),e=$('kupaYuk'),q=yolCiz(P,520,330,26);e.innerHTML=`<div class="kY"><small><span>Mahalle</span></small><b></b><p><span></span></p></div><svg viewBox="0 0 520 330"><path d="${q.d}" class="g"/><path d="${q.d}" class="a" pathLength="1000"/><path d="${q.d}" class="b" pathLength="1000"/></svg><u><i></i></u>`;e.querySelector('b').textContent=ad;e.querySelector('p span').textContent=alt;e.classList.remove('yok','git')}
let kuyruk=Promise.resolve();
const kurSirayla=(n,f)=>{const c=$('kupaYuk').querySelector('u i');let k=0;const ara=()=>{if(kosan()===n&&c)c.style.transform=`scaleX(${(1-Math.pow(.88,++k)).toFixed(3)})`;return new Promise(r=>setTimeout(r,0))};const p=kuyruk.catch(()=>{}).then(()=>kosan()===n?f(ara):0).then(()=>{if(kosan()!==n&&!yarisD.acik)dunyaKapat()});kuyruk=p;return p};
const kartKapa=n=>{const u=$('kupaYuk').querySelector('u i');if(u)u.style.transform='';$('kupaYuk').classList.add('git');setTimeout(()=>{if(kosan()===n)$('kupaYuk').classList.add('yok')},380)};
async function akis(f){const n=kosan();document.body.classList.toggle('kupa',f===yaris);yukAc(f===yaris?'Mahalle Yarışı':'Serbest gezi',f===yaris?KURAL.sprint.m:'İstediğin yere sür');A.kilit=1;hudAc(0);try{await sn(.05);yarisD.yukle=1;await f(n)}finally{if(kosan()===n)yarisD.yukle=0}}
/* ---------- serbest gezi ---------- */
async function gezi(n){const P=pistAl('cadde'),y={...MAHALLE,saat:SA[saat]};await kurSirayla(n,async ara=>{await dunyaAc(P,y,ara);trafikAc(false);await ara();gunAyar(gun.hedef=y.saat,1);U.uWet.value=0;const w=dunya().w;w.trafik.surt(1);duzenAyir();const s0=w.fot(29)*P.adim-P.s0,p=P.cizgi(s0);koy(p.x-Math.cos(p.h)*2.7,p.z+Math.sin(p.h)*2.7,p.h);await hazirla(w.g,p,ara)});if(kosan()!==n)return;
  yarisD.yukle=0;const w=dunya().w;D.islak=0;D.kar=kar.value=0;gun.hedef=SA[saat];son.ka.value=1;let f=0;await bekle(()=>++f>3);kartKapa(n);muzik(saat>1?'gece':'gezi');A.kilit=0;A.ers=1;hudAc(1);telsiz('muh','Burası bizim mahalle! Yıldızları topla, istediğin yere sür.');
  /* yıldızlar: caddede ve dükkân önlerinde */
  for(let tur=0;;tur++){const L=[];for(let k=0;k<14;k++){const s=(k+.5+(Math.random()-.5)*.6)/14*(P.UZ-60)+30,q=P.cizgi(s),yan=k%3===1?14+Math.random()*4:k%3===2?-13-Math.random()*4:(Math.random()-.5)*8;let x=q.x-Math.cos(q.h)*yan,z=q.z+Math.sin(q.h)*yan;for(let i=0;i<12&&DN.duvar(x,z,2.6);i++){x=lerp(x,q.x,.2);z=lerp(z,q.z,.2)}L.push([x,z])}
    toplar.length=0;for(const [x,z] of L)toplar.push({x,z,y:zeminY(x,z)+1.1,c:'#ffc42e',b:1.05});let al=0;const yz=()=>gorevYaz('','Serbest gezi',`Yıldızlar: ${al} / 14`);yz();
    await bekle(()=>{for(let k=toplar.length-1;k>=0;k--){const q=toplar[k];if(Math.hypot(q.x-A.x,q.z-A.z)<3.8){toplar.splice(k,1);kivilcim(q.x,q.y,q.z,14,.8);cal('yildiz',al++%10);A.ers=Math.min(1,A.ers+.12);yz()}}return !toplar.length});
    cal('zafer');konfeti(A.x,A.y+3,A.z,160,1.2);buyuk('Hepsini topladın!','Yeni yıldızlar geliyor');await sn(4)}}
/* gölgelendiriciler yükleme kartının arkasında derlenir, her parça bir kez çizilir */
async function hazirla(g,p,ara){const G=[];g.traverse(o=>{G.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});try{await onDerle();for(let i=0;i<2;i++){cam.position.set(p.x-Math.sin(p.h)*8,A.y+2.6,p.z-Math.cos(p.h)*8);cam.lookAt(p.x,A.y+1,p.z);cam.updateProjectionMatrix();golgeKur(p.x,p.z,58);if(window.cizme!==1)ciz(i?0:1);await ara()}}catch(e){console.warn('mahalle hazırlığı',e)}for(const [o,v,c] of G){o.visible=v;o.frustumCulled=c}}
/* ---------- yarış ---------- */
async function yaris(n){const y={...MAHALLE,saat:SA[saat]},ky=kayitAl().mahK||0;await kurSirayla(n,ara=>yarisHazirla(y,ara));if(kosan()!==n)return;yarisD.yukle=0;gun.hedef=y.saat;gunAyar(y.saat,1);U.uWet.value=D.islak=0;D.kar=kar.value=0;son.ka.value=1;yarisKur(y,{kayip:ky});A.kilit=1;hudKur(y);
  let f=0;await bekle(()=>++f>3);kartKapa(n);muzik('yaris');const g=$('kGir');g.style.setProperty('--c','#ffb30f');g.innerHTML=`<div class="kg1"><div><small>Mahalle</small><b></b><p>${SIM.sprint||''}<span></span></p></div></div><div class="kg2">${y.rakip.map(([ad])=>`<span>${arabaSvg(RAKIP[ad][1],RAKIP[ad][0])}<b>${ad}</b></span>`).join('')}</div>`;g.querySelector('b').textContent=y.ad;g.querySelector('p span').textContent=KURAL.sprint.m;g.className='ac';let hz=0;g.onclick=()=>{hz=1};const snG=s=>{let t=0;return bekle((d,h)=>(t+=h*(hz?7:1))>=s)};
  let ha=0;await yarisBaslat(bekle,s=>ha?sn(s):snG(s),()=>{ha=1;g.className='git';hudAc(1);$('kH').classList.remove('yok');hudTik()});g.className='';g.textContent='';buyuk('YARIŞ!');soz('kalk_sprint',0);await yarisSur(y);
  const Q=yarisD,ys=yildiz(y,Q),o=kayitAl(),eski=o.mahT||0,rek=Q.bitti>0&&(!eski||Q.bitti<eski);if(rek)o.mahT=+Q.bitti.toFixed(2);o.mahK=Q.yer===1?0:Math.min(9,ky+1);kayitYaz(o);
  A.kilit=1;hudAc(0);document.body.classList.add('kbit');cal(ys?'zafer':'geri');if(ys)cal('seyirci',0,.3);const h0=A.h,yon=pistAl('cadde').yakin(A.x,A.z).yan>0?1:-1;D.hizlan=.3;kamKaris(.5);
  kam.sinema=cekim((t,p,h)=>{const a=h0+yon*(.34+.5*sst(0,3,t)+.22*Math.sin(Math.max(0,t-3)*.32)),r=lerp(5.4,7.2,sst(0,2.8,t)),X=A.x+Math.sin(a)*r,Z=A.z+Math.cos(a)*r;p.set(X,Math.max(A.y+lerp(.7,1.9,sst(0,3,t)),zeminY(X,Z)+.6),Z);const c=sst(1.2,2.8,t)*1.92*cam.aspect;h.set(A.x-Math.cos(a)*c,A.y+.7,A.z+Math.sin(a)*c)});
  if(ys)konfeti(A.x,A.y+3,A.z,ys*70,1.2);buyuk(Q.yer===1?'BİRİNCİ!':Q.yer+'. OLDUN',ys===3?'':'Olsun, bir daha!');await sn(1.15);D.hizlan=1;await sn(1.25);
  const e=$('kSon');e.style.setProperty('--c','#ffb30f');e.innerHTML=`<div class="kc"><small class="kUs"><span>Mahalle Yarışı</span></small><div class="ks1"><i class="${Q.yer===1?'bir':''}">${Q.yer}.</i><h2></h2></div><div class="ks2">${[0,1,2].map(()=>`<span>${yildizSvg(0)}</span>`).join('')}</div><dl><div><dt>Süre</dt><dd>${sureM(Q.sure)}</dd></div><div><dt>En iyi süre</dt><dd>${sureM(rek?Q.bitti:eski)}</dd></div></dl><p></p><div class="kBt"></div></div>`;e.querySelector('h2').textContent=['Birinci!','İkinci oldun','Üçüncü oldun','Dördüncü oldun'][Q.yer-1];const on=rakipler.filter(r=>r.bitti&&r.bitti<Q.bitti).sort((a,b)=>b.bitti-a.bitti)[0];e.querySelector('p').textContent=Q.yer===1?'Mahallenin en hızlısı sensin!':on?`${on.ad} senden ${(Q.bitti-on.bitti).toFixed(1).replace('.',',')} saniye öndeydi.`:'';if(rek&&eski)e.querySelector('dl').append(eC('em','','Yeni rekor!'));e.className='ac';
  let s=0;const d=e.querySelector('.kBt'),b=(m,v,c)=>{const q=eC('button',c,m);if(c==='ana')q.dataset.ilk=1;q.onclick=()=>{if(s)return;cal('tus');s=v};d.append(q)};await sn(.45);const L=[...e.querySelectorAll('.ks2 span')];for(let k=0;k<ys;k++){L[k].innerHTML=yildizSvg(1);L[k].className='pt';cal('yildizP',k);await sn(.42)}
  b('Yeniden yarış','tekrar','ana');b('Serbest gezi','gezi','iki');b('Menü','menu','iki');d.classList.add('ac');await bekle(()=>s);if(s==='tekrar')basla(yaris);else if(s==='gezi')basla(gezi);else menu?.()}
void T;void PI;void clamp;
