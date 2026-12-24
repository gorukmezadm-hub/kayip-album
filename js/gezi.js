/* Kayıp Albüm – Bursa gezisi: ayrı harita. Seçim ekranı, serbest gezi (Bursa'nın yerlerini bulma) ve Kayapa Yarışı; öyküye ve kupalara dokunmaz */
import {$,U,lerp,sst,gun,gunAyar,onDerle,duzenAyir,ciz,golgeKur,son,cam} from './cekirdek.js';
import {A,kam,kamKaris,koy,trafikAc} from './surus.js';
import {DN,zeminY} from './sehir.js';
import {cal,muzik,sesBaslat} from './ses.js';
import {konfeti,kivilcim,kar} from './efekt.js';
import {buyuk,telsiz,hudAc,odakSil,gorevYaz} from './arayuz.js';
import {D,dur,calis,bekle,sn,kosan,durunca,toplar,hedefKoy} from './gorev.js';
import {KAYAPA,RAKIP,KURAL,pistAl,yildiz} from './pistler.js';
import {yarisD,rakipler,yarisHazirla,yarisKur,yarisBaslat} from './yaris.js';
import {dunyaAc,dunyaKapat,dunya} from './dunya.js';
import {hudKur,hudTik,yarisSur,soz,cekim,OZEL} from './kupa.js';
import {eC,sureM} from './kupa-ekran.js';
import {yolCiz,yildizSvg,arabaSvg,SIM} from './kupa-ciz.js';
import {kayitAl,kayitYaz} from './kayit.js';
import {YERLER} from './bursa-yer.js';
import {haritaAc} from './bursa-harita.js';
let oyna=null,menu=null,saat=0,bas='kayapa',nokta=null;/* nokta: haritadan seçilen yer */const SA=[.45,1.25,3],AD=['Gündüz','Akşam','Gece'],BAS=[['kayapa','Kayapa'],['gorukle','Görükle'],['timsah','Timsah Arena'],['ulucami','Ulu Cami'],['yesil','Yeşil Türbe'],['kizik','Cumalıkızık']],ARA=YERLER.filter(y=>y.r),bulunan=()=>(kayitAl().gez||[]).filter(i=>ARA.some(y=>y.id===i)),E=()=>$('gez');
export const bagla=(o,m)=>{oyna=o;menu=m};
/* ---------- seçim ekranı ---------- */
export function geziAc(){sesBaslat();cal('tus');const e=E(),t=kayitAl().mahT,n=bulunan().length;odakSil();e.innerHTML=`<h2>Bursa gezisi</h2><p>Gerçek yollarıyla bütün şehir</p><div class="mS"><button data-ilk="1"><b>Serbest gezi</b><small>${n?`${n} / ${ARA.length} yer bulundu`:`Bursa’nın ${ARA.length} ünlü yerini bul`}</small></button><button class="y"><b>Kayapa Yarışı</b><small>${t>0?'En iyi süren '+sureM(t):'Üç rakip, tek geçiş'}</small></button></div><div class="mG"></div><small class="mB">Gezinin başlayacağı yer</small><button class="mH"><svg viewBox="0 0 24 24"><path d="M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/></svg><span><b></b><small></small></span></button><div class="mG k"></div><button class="iki" data-geri>Kapat</button>`;
  const sira=(g,L,al,ver)=>{const yaz=()=>[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',L[i][0]===al()));for(const [k,a] of L){const b=eC('button','',a);b.onclick=()=>{ver(k);cal('tus');yaz()};g.append(b)}yaz()},[g1,g2]=e.querySelectorAll('.mG');sira(g1,AD.map((a,i)=>[i,a]),()=>saat,v=>saat=v);sira(g2,BAS,()=>bas,v=>{bas=v;hY()});
  const hB=e.querySelector('.mH'),hY=()=>{const s=bas==='nokta'&&nokta;hB.setAttribute('aria-pressed',!!s);hB.querySelector('b').textContent=s?nokta.ad||nokta.semt||'Haritada seçtiğin yer':'Haritadan seç';hB.querySelector('small').textContent=s?'Değiştirmek için dokun':'Nereye dokunursan oradan başla'};hY();hB.onclick=()=>{cal('tus');haritaAc({...yerler(),tamam:y=>{bas='nokta';nokta=y;kap();oyna(()=>basla(gezi))}})};
  const [a,b]=e.querySelectorAll('.mS button'),kap=()=>{e.className='';odakSil()};a.onclick=()=>{kap();oyna(()=>basla(gezi))};b.onclick=()=>{kap();oyna(()=>basla(yaris))};e.lastElementChild.onclick=()=>{kap();cal('geri')};e.className='ac'}
const yerler=()=>{const b=bulunan();return{yerler:YERLER.map(y=>({...y,bul:b.includes(y.id)})),sec:bas==='nokta'?nokta:null}};
/* mola ekranından: gezinin ortasında başka yere geç */
export const yerDegis=devam=>haritaAc({...yerler(),tamam:y=>{bas='nokta';nokta=y;devam();basla(gezi)}});
const basla=f=>{dur();OZEL.yeniden=()=>basla(f);OZEL.liste=()=>{menu?.();geziAc()};D.mod=f===yaris?'kupa':'gezi';calis(()=>akis(f))};
/* öykü kesilince (mola, menü) dünya kapanır; yarış açıksa onu yarisKapat yapar */
durunca.push(()=>{E().className='';document.body.classList.remove('gezi');toplar.length=0;if(D.mod==='gezi'&&DN.y){dunya()?.w.trafik?.surt(0);dunyaKapat();trafikAc(true)}});
/* ---------- yükleme kartı ---------- */
function yukAc(ad,alt){const P=pistAl('cadde'),e=$('kupaYuk'),q=yolCiz(P,520,330,26);e.innerHTML=`<div class="kY"><small><span>Bursa gezisi</span></small><b></b><p><span></span></p></div><svg viewBox="0 0 520 330"><path d="${q.d}" class="g"/><path d="${q.d}" class="a" pathLength="1000"/><path d="${q.d}" class="b" pathLength="1000"/></svg><u><i></i></u>`;e.querySelector('b').textContent=ad;e.querySelector('p span').textContent=alt;e.classList.remove('yok','git')}
let kuyruk=Promise.resolve();
const kurSirayla=(n,f)=>{const c=$('kupaYuk').querySelector('u i');let k=0;const ara=()=>{if(kosan()===n&&c)c.style.transform=`scaleX(${(1-Math.pow(.88,++k)).toFixed(3)})`;return new Promise(r=>setTimeout(r,0))};const p=kuyruk.catch(()=>{}).then(()=>kosan()===n?f(ara):0).then(()=>{if(kosan()!==n&&!yarisD.acik)dunyaKapat()});kuyruk=p;return p};
const kartKapa=n=>{const u=$('kupaYuk').querySelector('u i');if(u)u.style.transform='';$('kupaYuk').classList.add('git');setTimeout(()=>{if(kosan()===n)$('kupaYuk').classList.add('yok')},380)};
async function akis(f){const n=kosan();document.body.classList.toggle('kupa',f===yaris);document.body.classList.toggle('gezi',f===gezi);yukAc(f===yaris?'Kayapa Yarışı':'Serbest gezi',f===yaris?KURAL.sprint.m:'Bütün Bursa senin');A.kilit=1;hudAc(0);try{await sn(.05);yarisD.yukle=1;await f(n)}finally{if(kosan()===n)yarisD.yukle=0}}
/* ---------- serbest gezi: sırayla en yakındaki ünlü yer aranır; yol boyunca yıldızlar ---------- */
const uzM=m=>m>950?(m/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(m/10)*10)+' m';
async function gezi(n){const P=pistAl('cadde'),y={...KAYAPA,saat:SA[saat],gezi:1},yr=YERLER.find(q=>q.id===bas)||YERLER[0];let p=null;await kurSirayla(n,async ara=>{await dunyaAc(P,y,ara);trafikAc(false);await ara();gunAyar(gun.hedef=y.saat,1);U.uWet.value=0;const w=dunya().w;duzenAyir();
    if(bas==='nokta'&&nokta)p={x:nokta.x+w.ox,z:nokta.z+w.oz,h:nokta.h};else if(yr.r)p=w.yanasik(yr);if(!p){const q=P.cizgi(w.fot(29)*P.adim-P.s0);p={x:q.x-Math.cos(q.h)*2.7,z:q.z+Math.sin(q.h)*2.7,h:q.h}}await w.git(p.x,p.z,ara);p=w.bos(p);koy(p.x,p.z,p.h);w.trafik.surt(1);w.trafik.doldur();await hazirla(w.g,p,ara)});if(kosan()!==n)return;
  yarisD.yukle=0;const w=dunya().w;D.islak=0;D.kar=kar.value=0;gun.hedef=SA[saat];son.ka.value=1;let f=0;await bekle(()=>++f>3);kartKapa(n);muzik(saat>1?'gece':'gezi');A.kilit=0;A.ers=1;hudAc(1);
  let bl=bulunan(),kal=ARA.filter(q=>!bl.includes(q.id)),yz=0,ilk=1,son5=[];if(!kal.length){bl=[];kal=[...ARA]}
  const dis=q=>Math.hypot(q.x+w.ox-A.x,q.z+w.oz-A.z);
  for(;;){const h=kal.sort((a,b)=>dis(a)-dis(b))[0];if(!h){buyuk('Bütün Bursa’yı gezdin!','Baştan bir tur daha');cal('zafer');konfeti(A.x,A.y+3,A.z,200,1.3);await sn(5);bl=[];kal=[...ARA];continue}
    const H={x:h.x+w.ox,z:h.z+w.oz,ust:h.r>150?22:14,yaz:''};hedefKoy(H);if(ilk)w.rota.ilk=1;telsiz('muh',ilk?`Bursa senin! İlk durağımız ${h.ad}. Haritadaki sarı çizgiyi izle ya da istediğin yere sür.`:`Sıradaki yer: ${h.ad}.`);ilk=0;let t=1;
    /* yıldızlar yol boyunca, 150–650 m ileride */
    await bekle(dt=>{for(let k=toplar.length-1;k>=0;k--){const q=toplar[k],d=Math.hypot(q.x-A.x,q.z-A.z);if(d<3.8){toplar.splice(k,1);kivilcim(q.x,q.y,q.z,14,.8);cal('yildiz',yz++%10);A.ers=Math.min(1,A.ers+.12)}else if(d>900)toplar.splice(k,1)}
      const b=dis(h);if(b<h.r)return 1;if((t+=dt)<.5)return 0;t=0;const r=w.rota.al(A,H);const m=r?r.kal+r.uzak:b;if(r&&r.kal<16&&r.uzak<16)return 1;const [s,q]=w.ad(A.x,A.z);H.yaz=uzM(m);gorevYaz('',`${h.ad}: ${H.yaz}`,s&&q?`${s}, ${q}`:s||q||'Bursa');
      if(r&&toplar.length<5){const R=r.hepsi.R,s0=R[r.hepsi.i][2];let i=r.hepsi.i;const hd=s0+170+toplar.length*110;while(i<R.length-1&&R[i][2]<hd)i++;const c=R[i];if(i<R.length-1&&R[i][2]>=hd&&!son5.some(k=>Math.hypot(k[0]-c[0],k[1]-c[1])<85)){const yn=(yz+toplar.length)%3-1,a=Math.atan2(R[i+1][0]-c[0],R[i+1][1]-c[1]);let x=c[0]-Math.cos(a)*yn*1.4,z=c[1]+Math.sin(a)*yn*1.4;if(!DN.duvar(x,z,2)){toplar.push({x,z,y:zeminY(x,z)+1.1,c:'#ffc42e',b:1.05});son5.push([x,z]);if(son5.length>14)son5.shift()}}}return 0});
    hedefKoy(null);toplar.length=0;kal=kal.filter(q=>q!==h);bl.push(h.id);const o=kayitAl();o.gez=[...bl];kayitYaz(o);cal('bul');cal('zafer',0,.4);konfeti(A.x,A.y+3,A.z,150,1.2);A.ers=1;gorevYaz('',h.ad,`${bl.length} / ${ARA.length} yer bulundu`);buyuk(h.ad,`${bl.length} / ${ARA.length} yer bulundu`);await sn(4.5)}}
/* gölgelendiriciler yükleme kartının arkasında derlenir, her parça bir kez çizilir */
async function hazirla(g,p,ara){const G=[];g.traverse(o=>{G.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});try{await onDerle();for(let i=0;i<2;i++){cam.position.set(p.x-Math.sin(p.h)*8,A.y+2.6,p.z-Math.cos(p.h)*8);cam.lookAt(p.x,A.y+1,p.z);cam.updateProjectionMatrix();golgeKur(p.x,p.z,58);if(window.cizme!==1)ciz(i?0:1);await ara()}}catch(e){console.warn('gezi hazırlığı',e)}for(const [o,v,c] of G){o.visible=v;o.frustumCulled=c}}
/* ---------- yarış ---------- */
async function yaris(n){const y={...KAYAPA,saat:SA[saat]},ky=kayitAl().mahK||0;await kurSirayla(n,ara=>yarisHazirla(y,ara));if(kosan()!==n)return;yarisD.yukle=0;gun.hedef=y.saat;gunAyar(y.saat,1);U.uWet.value=D.islak=0;D.kar=kar.value=0;son.ka.value=1;yarisKur(y,{kayip:ky});A.kilit=1;hudKur(y);
  let f=0;await bekle(()=>++f>3);kartKapa(n);muzik('yaris');const g=$('kGir');g.style.setProperty('--c','#ffb30f');g.innerHTML=`<div class="kg1"><div><small>Bursa gezisi</small><b></b><p>${SIM.sprint||''}<span></span></p></div></div><div class="kg2">${y.rakip.map(([ad])=>`<span>${arabaSvg(RAKIP[ad][1],RAKIP[ad][0])}<b>${ad}</b></span>`).join('')}</div>`;g.querySelector('b').textContent=y.ad;g.querySelector('p span').textContent=KURAL.sprint.m;g.className='ac';let hz=0;g.onclick=()=>{hz=1};const snG=s=>{let t=0;return bekle((d,h)=>(t+=h*(hz?7:1))>=s)};
  let ha=0;await yarisBaslat(bekle,s=>ha?sn(s):snG(s),()=>{ha=1;g.className='git';hudAc(1);$('kH').classList.remove('yok');hudTik()});g.className='';g.textContent='';buyuk('YARIŞ!');soz('kalk_sprint',0);await yarisSur(y);
  const Q=yarisD,ys=yildiz(y,Q),o=kayitAl(),eski=o.mahT||0,rek=Q.bitti>0&&(!eski||Q.bitti<eski);if(rek)o.mahT=+Q.bitti.toFixed(2);o.mahK=Q.yer===1?0:Math.min(9,ky+1);kayitYaz(o);
  A.kilit=1;hudAc(0);document.body.classList.add('kbit');cal(ys?'zafer':'geri');if(ys)cal('seyirci',0,.3);const h0=A.h,yon=pistAl('cadde').yakin(A.x,A.z).yan>0?1:-1;D.hizlan=.3;kamKaris(.5);
  kam.sinema=cekim((t,p,h)=>{const a=h0+yon*(.34+.5*sst(0,3,t)+.22*Math.sin(Math.max(0,t-3)*.32)),r=lerp(5.4,7.2,sst(0,2.8,t)),X=A.x+Math.sin(a)*r,Z=A.z+Math.cos(a)*r;p.set(X,Math.max(A.y+lerp(.7,1.9,sst(0,3,t)),zeminY(X,Z)+.6),Z);const c=sst(1.2,2.8,t)*1.92*cam.aspect;h.set(A.x-Math.cos(a)*c,A.y+.7,A.z+Math.sin(a)*c)});
  if(ys)konfeti(A.x,A.y+3,A.z,ys*70,1.2);buyuk(Q.yer===1?'BİRİNCİ!':Q.yer+'. OLDUN',ys===3?'':'Olsun, bir daha!');await sn(1.15);D.hizlan=1;await sn(1.25);
  const e=$('kSon');e.style.setProperty('--c','#ffb30f');e.innerHTML=`<div class="kc"><small class="kUs"><span>Kayapa Yarışı</span></small><div class="ks1"><i class="${Q.yer===1?'bir':''}">${Q.yer}.</i><h2></h2></div><div class="ks2">${[0,1,2].map(()=>`<span>${yildizSvg(0)}</span>`).join('')}</div><dl><div><dt>Süre</dt><dd>${sureM(Q.sure)}</dd></div><div><dt>En iyi süre</dt><dd>${sureM(rek?Q.bitti:eski)}</dd></div></dl><p></p><div class="kBt"></div></div>`;e.querySelector('h2').textContent=['Birinci!','İkinci oldun','Üçüncü oldun','Dördüncü oldun'][Q.yer-1];const on=rakipler.filter(r=>r.bitti&&r.bitti<Q.bitti).sort((a,b)=>b.bitti-a.bitti)[0];e.querySelector('p').textContent=Q.yer===1?'Kayapa’nın en hızlısı sensin!':on?`${on.ad} senden ${(Q.bitti-on.bitti).toFixed(1).replace('.',',')} saniye öndeydi.`:'';if(rek&&eski)e.querySelector('dl').append(eC('em','','Yeni rekor!'));e.className='ac';
  let s=0;const d=e.querySelector('.kBt'),b=(m,v,c)=>{const q=eC('button',c,m);if(c==='ana')q.dataset.ilk=1;q.onclick=()=>{if(s)return;cal('tus');s=v};d.append(q)};await sn(.45);const L=[...e.querySelectorAll('.ks2 span')];for(let k=0;k<ys;k++){L[k].innerHTML=yildizSvg(1);L[k].className='pt';cal('yildizP',k);await sn(.42)}
  b('Yeniden yarış','tekrar','ana');b('Serbest gezi','gezi','iki');b('Menü','menu','iki');d.classList.add('ac');await bekle(()=>s);if(s==='tekrar')basla(yaris);else if(s==='gezi')basla(gezi);else menu?.()}
