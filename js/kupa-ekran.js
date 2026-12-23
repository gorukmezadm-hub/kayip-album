/* Kayıp Albüm – yarış bölümünün ekranı: kupalar, yarış kartları, ön bilgi, garaj, "bütün yarışları aç" */
import {$,PI,clamp,U,gun} from './cekirdek.js';
import {A,kam} from './surus.js';
import {D,saat} from './gorev.js';
import {cal,sesBaslat} from './ses.js';
import {komut,odakSil,paket} from './arayuz.js';
import {kayitAl,kayitYaz,kupaDuzelt} from './kayit.js';
import {KADEME,YARISLAR,KURAL,RAKIP,pistAl} from './pistler.js';
import {BOYA,f1Boya} from './araba.js';
import {yayalar} from './insan.js';
import {manzara,serit3B,haritaSvg,kupaSvg,yildizSvg,yildizlar,SIM,havaSim,arabaSvg} from './kupa-ciz.js';

export const eC=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
export const sureM=s=>{const d=Math.floor(s/60),n=(s-d*60).toFixed(1).replace('.',',');return d?d+':'+(s-d*60<10?'0':'')+n:n+' sn'};

/* ---------- kayıt: y yıldız, t en iyi süre, k yıldızsız deneme, ac hepsi açık, renk araba boyası ---------- */
export const kupaAl=()=>kupaDuzelt(kayitAl().kupa);
export const kupaYaz=f=>{const o=kayitAl(),k=kupaDuzelt(o.kupa);f(k);o.kupa=k;kayitYaz(o);return k};
/* sıradaki yarış bir yıldızla ya da üç denemeyle açılır: hiçbir kademe tıkanmaz */
export const gecildi=(i,k=kupaAl())=>k.y[i]>0||k.k[i]>=3;
export const acikMi=(i,k=kupaAl())=>!i||!!k.ac||k.y[i]>0||gecildi(i-1,k);
export const kupaTamam=(n,k=kupaAl())=>KADEME[n].y.every(i=>k.y[i]>0);
export const kademesi=i=>KADEME.findIndex(k=>k.y.includes(i));
const siradaki=k=>{for(let i=0;i<YARISLAR.length;i++)if(acikMi(i,k)&&!k.y[i])return i;return -1};
/* araba boyası: 0 kırmızı, 1..4 kazanılan kupanın boyası */
export const renkAcik=(n,k=kupaAl())=>!n||kupaTamam(n-1,k);
export const renkUygula=()=>{const k=kupaAl();if(A.mesh)f1Boya(A.mesh,renkAcik(k.renk,k)?k.renk:0)};
export const topYildiz=k=>YARISLAR.reduce((a,_,i)=>a+k.y[i],0);
/* ana menüdeki düğme */
export const menuYaz=()=>{const k=kupaAl(),e=$('mYar'),n=KADEME.findIndex((_,i)=>!kupaTamam(i,k)),t=topYildiz(k);e.innerHTML=kupaSvg(n<0?3:n)+`<span>Yarışlar<small>${t?yildizSvg(1)+t+' / '+YARISLAR.length*3:'4 kupa, '+YARISLAR.length+' yarış'}</small></span>`};

let sec=0,basla=null,geriF=null,oncekiKam=null,kaydi=0;const E=()=>$('kupa'),RS=new Map;
const resim=(c,i,ad,o={})=>{const r=c.getBoundingClientRect(),b=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*b),h=Math.round(r.height*b);if(w<8||h<8)return;const an=ad+i+'_'+w+'_'+h;let k=RS.get(an);if(!k){k=document.createElement('canvas');const y=YARISLAR[i],P=pistAl(y.pist),x=manzara(k,y,P,w,h,i);if(o.serit!==0){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d0a1800');g.addColorStop(.5,'#0d0a1826');g.addColorStop(1,'#0d0a1870');x.fillStyle=g;x.fillRect(0,0,w,h);serit3B(x,P,w,h,h*.15+8*b,clamp(h/250,.55*b/2,1.5))}RS.set(an,k)}c.width=w;c.height=h;c.getContext('2d').drawImage(k,0,0)};
/* kart resimleri sırayla boyanır: ekran hemen açılır */
let rN=0;const resimler=(L,ad,o)=>{const n=++rN;const f=()=>{const c=L.shift();if(!c||n!==rN||!E().classList.contains('ac'))return;try{resim(c[0],c[1],ad,o);c[0].classList.add('hz')}catch(e){console.error(e)}setTimeout(f,0)};requestAnimationFrame(f)};

/* o: {basla(i), geri(), sec: gösterilecek yarış, not: üstte kısa bilgi} */
export function ekranAc(o={}){basla=o.basla||basla;geriF=o.geri||geriF;const k=kupaAl(),s=o.sec??siradaki(k),e=E();sec=s<0?3:Math.max(0,kademesi(s));e.textContent='';e.className='ac';odakSil();
  const ust=eC('header','kU'),g=eC('button','kD kGeri',SIM.geri+'<span>Geri</span>'),gr=eC('button','kD kGar',arabaSvg(BOYA[renkAcik(k.renk,k)?k.renk:0].L,'')+'<span>Garaj</span>');g.dataset.geri=1;g.onclick=kapat;gr.onclick=()=>{cal('tus');garaj()};ust.append(g,eC('h2','','Yarışlar'),eC('div','kTop',`${yildizSvg(1)}<b>${topYildiz(k)}</b><i>/ ${YARISLAR.length*3}</i>`),gr);
  const n=eC('nav','kS');n.setAttribute('role','tablist');KADEME.forEach((q,i)=>{const b=eC('button','',`${kupaSvg(i,kupaTamam(i,k)?'':'bos')}<span><small>${q.zor}</small><b>${q.ad}</b><i>${yildizSvg(1)}${q.y.reduce((a,j)=>a+k.y[j],0)} / ${q.y.length*3}</i></span>${kupaTamam(i,k)?'<em>'+SIM.onay+'</em>':''}`);b.style.setProperty('--c',q.c);b.setAttribute('role','tab');b.onclick=()=>{if(i!==sec){const y=i>sec?1:-1;sec=i;cal('tus');kartlar(y)}};n.append(b)});
  const L=eC('div','kL');kaydirma(L);const f=eC('footer','kA');e.append(ust,n,L,f);anahtar(f);if(o.not){const m=eC('div','kNot');m.textContent=o.not;e.append(m);setTimeout(()=>m.remove(),4600)}kartlar(0)}
export const ekranKapat=()=>{const e=E();rN++;garajKapat();RS.clear();e.classList.remove('ac');odakSil()};
const kapat=()=>{ekranKapat();cal('geri');geriF?.()};
function kartlar(yon){const k=kupaAl(),e=E(),L=e.querySelector('.kL'),q=KADEME[sec],sr=siradaki(k),R=[];[...e.querySelectorAll('.kS button')].forEach((b,i)=>b.setAttribute('aria-selected',i===sec));L.textContent='';L.className='kL n'+q.y.length;L.style.setProperty('--y',yon);
  q.y.forEach((i,j)=>{const y=YARISLAR[i],ac=acikMi(i,k),b=eC('button','kK'+(ac?'':' kl')+(i===sr?' sr':'')+(yon?' gel':''),`<div class="kR"><canvas></canvas><i class="kNo">${i+1}</i><span class="kHv">${havaSim(y)}</span>${ac?i===sr?'<em>Sıradaki yarış</em>':'':`<div class="kKl">${SIM.kilit}<span></span></div>`}</div><div class="kB">${q.y.length<2?kupaSvg(sec):''}<b></b><small>${SIM[y.kural]}<span>${KURAL[y.kural].ad}</span></small><div>${yildizlar(k.y[i])}<u>${k.t[i]?SIM.saat+sureM(k.t[i]):''}</u></div></div>`);b.style.setProperty('--c',q.c);b.style.setProperty('--n',j);b.querySelector('.kB b').textContent=y.ad;if(ac&&(i===sr||!j&&!q.y.includes(sr)))b.dataset.ilk=1;
    if(!ac){b.setAttribute('aria-disabled','true');b.querySelector('.kKl span').textContent=`Önce “${YARISLAR[i-1].ad}” yarışını bitir`}
    b.onclick=()=>{if(performance.now()-kaydi<350)return;if(!ac){cal('geri');b.classList.remove('sal');void b.offsetWidth;b.classList.add('sal');return}cal('tus');onBilgi(i)};L.append(b);R.push([b.querySelector('canvas'),i])});resimler(R,'k')}
/* parmakla yana kaydırınca öteki kupaya geçilir */
function kaydirma(L){let x=0,y=0,id=null;L.addEventListener('pointerdown',e=>{id=e.pointerId;x=e.clientX;y=e.clientY});L.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;const d=e.clientX-x;if(Math.abs(d)>56&&Math.abs(d)>Math.abs(e.clientY-y)*1.4){kaydi=performance.now();sekme(d<0?1:-1)}});L.addEventListener('pointercancel',()=>id=null)}
const sekme=v=>{const n=clamp(sec+v,0,KADEME.length-1);if(n!==sec&&E().classList.contains('ac')&&!E().querySelector('.kO,.kG')){sec=n;cal('tus');odakSil();kartlar(v)}};komut.sekme=sekme;
/* ebeveyn anahtarı: bir kez sorar */
function anahtar(f){const k=kupaAl();f.textContent='';const b=eC('button','kAc','<i></i><span>Bütün yarışları aç</span>');b.setAttribute('role','switch');b.setAttribute('aria-checked',!!k.ac);b.onclick=()=>{cal('tus');if(kupaAl().ac){kupaYaz(q=>q.ac=0);anahtar(f);kartlar(0);return}f.textContent='';const e=eC('button','kEv','Evet, aç'),h=eC('button','kHy','Hayır');e.onclick=()=>{cal('kapi');kupaYaz(q=>q.ac=1);anahtar(f);kartlar(0)};h.onclick=()=>{cal('geri');anahtar(f)};f.append(eC('span','kSr','Bütün kilitler açılsın mı? Yıldızlar ve kupalar yine yarışarak kazanılır.'),e,h)};f.append(b)}

/* ---------- yarış kartına dokununca: harita, kural, hedefler, rakipler ---------- */
export const hedefler=y=>y.kural==='zaman'?[`Bitişte ${y.y3??8} saniyen kalsın`,`Bitişte ${y.y2??4} saniyen kalsın`,'Süre bitmeden bitişe var']:y.kural==='duello'?['Rakibini geç, birinci ol']:y.kural==='eleme'?['Sona kalan sen ol','Son iki arabadan biri ol','İlk elemeyi atlat']:['Birinci ol','İkinci ol','Üçüncü ol'];
function onBilgi(i){const y=YARISLAR[i],P=pistAl(y.pist),n=kademesi(i),q=KADEME[n],k=kupaAl(),o=eC('div','kO'),m=eC('div','kP'),r=eC('div','kPr','<canvas></canvas>'+haritaSvg(P,y,620,470)),b=eC('div','kPb');b.style.setProperty('--c',q.c);
  const km=(P.UZ*y.tur/1000).toFixed(1).replace('.',','),hd=hedefler(y);b.innerHTML=`<small class="kUs">${kupaSvg(n)}${q.ad} · ${i+1}. yarış</small><h3></h3><p class="kKu">${SIM[y.kural]}<span><b>${KURAL[y.kural].ad}</b><br></span></p><div class="kIz"><span>${P.kap?y.tur+' tur':'Tek geçiş'}</span><span>${km} km</span><span>${havaSim(y)}</span></div><ul>${hd.map((h,j)=>`<li class="${k.y[i]>=3-j?'d':''}">${yildizlar(3-j)}<span>${h}</span></li>`).join('')}</ul>${y.rakip?.length?`<div class="kRk">${y.rakip.map(([ad])=>`<span>${arabaSvg(RAKIP[ad][1],RAKIP[ad][0])}<b style="--r:${RAKIP[ad][2]}">${ad}</b></span>`).join('')}</div>`:'<div class="kRk tek"><span>Rakip yok. Tek rakibin saat!</span></div>'}`;
  b.querySelector('h3').textContent=y.ad;b.querySelector('.kKu span').append(KURAL[y.kural].m);const d=eC('div','kBt'),a=eC('button','ana','Yarışa başla'),g=eC('button','iki','Geri');a.dataset.ilk=1;g.dataset.geri=1;a.onclick=()=>{ekranKapat();basla(i)};const kp=()=>{o.remove();cal('geri');odakSil()};g.onclick=kp;o.onclick=e=>{if(e.target===o)kp()};d.append(a,g);b.append(d);m.append(r,b);o.append(m);E().append(o);odakSil();resim(r.querySelector('canvas'),i,'b',{serit:0})}

/* ---------- garaj: arkadaki gerçek arabanın boyası değişir ---------- */
let gizl=[],onceki=null;const gK=()=>{const t0=performance.now();return{fn:(t,p,h)=>{const s=(performance.now()-t0)*.001,a=A.h-.62+Math.sin(s*.22)*.55,r=6.5,X=Math.sin(a),Z=Math.cos(a);p.set(A.x+X*r,1.35+.25*Math.sin(s*.3),A.z+Z*r);/* yaya, kamerayla arabanın arasına girmesin */for(const y of yayalar)if(!y.gizli){const x=y.X??y.x,z=y.Z??y.z;if((x-A.x)*X+(z-A.z)*Z>-3&&Math.hypot(x-A.x,z-A.z)<9){y.gizli=1;gizl.push(y)}}h.set(A.x+Z*-1.75,.55,A.z+X*1.75)},duz:1,sure:1e9,f0:46,t:0}};
function garaj(){const e=E(),g=eC('div','kG'),L=eC('div','kGl'),n=eC('p','kGn');e.classList.add('grj');document.body.classList.add('grj');oncekiKam=kam.sinema;kam.sinema=gK();/* boya gün ışığında görünsün; çıkınca menünün akşamı geri gelir */onceki=[gun.v,D.islak];saat(.85);D.islak=U.uWet.value=0;const yaz=(sc)=>{const k=kupaAl();L.textContent='';BOYA.forEach((b,i)=>{const ac=renkAcik(i,k),se=k.renk===i&&ac,q=eC('button',(ac?'':'kl')+(sc===i?' bk':''),`<div>${arabaSvg(b.L,paket.no)}</div><span><b>${b.ad}</b><small>${se?'Arabanda':ac?'Seçmek için dokun':KADEME[i-1].ad+' ödülü'}</small></span>${se?'<em>'+SIM.onay+'</em>':ac?'':'<em>'+SIM.kilit+'</em>'}`);if(i)q.style.setProperty('--c',KADEME[i-1].c);if(se)q.dataset.ilk=1;
      q.onclick=()=>{f1Boya(A.mesh,i);if(ac){kupaYaz(z=>z.renk=i);cal('yildizP',2);n.textContent='Yeni boya her yerde seninle: yarışta, hikâyede, serbest sürüşte.'}else{cal('geri');n.textContent=`Böyle görünecek! ${KADEME[i-1].ad} yarışlarının hepsinde yıldız al, bu boya senin olsun.`}yaz(i)};L.append(q)})};yaz(-1);n.textContent='Kupaları kazan, arabana yeni boyalar aç.';
  const b=eC('button','kD kGeri',SIM.geri+'<span>Yarışlar</span>');b.dataset.geri=1;b.onclick=()=>{cal('geri');garajKapat();ekranAc()};g.append(b,eC('h2','','Garaj'),L,n);e.append(g);odakSil()}
function garajKapat(){const g=E().querySelector('.kG');if(!g)return;g.remove();E().classList.remove('grj');document.body.classList.remove('grj');for(const y of gizl)y.gizli=0;gizl=[];if(oncekiKam)kam.sinema=oncekiKam;oncekiKam=null;if(onceki){saat(onceki[0]);D.kar=0;D.islak=U.uWet.value=onceki[1];onceki=null}renkUygula()}
addEventListener('resize',()=>{const e=E();if(!e?.classList.contains('ac'))return;clearTimeout(resT);resT=setTimeout(()=>{RS.clear();const p=e.querySelector('.kP canvas');if(p){e.querySelector('.kO').remove()}if(!e.querySelector('.kG'))kartlar(0)},250)});let resT=0;void PI;void sesBaslat;
