/* Kayıp Albüm – garaj: araç seçimi (menü ve mola), renkler, oyuncunun kapı numarası, plakası ve fotoğraflı kamyon kasası.
   İsim ve numara şifreli paketten gelir, bu dosyada durmaz. Araçlar uydurmadır; hiçbir markanın adı ya da işareti yoktur. */

import {A,ayar,aracSec,yolaKoy} from './surus.js';
import {ARACLAR} from './dinamik.js';
import {KS,kasaT} from './arabasehir.js';
import {paket} from './arayuz.js';
import {kaynak} from './havuz.js';
import {cal} from './ses.js';
const $=i=>document.getElementById(i);
/* ad, tanıtım, [hız, hızlanma, ağırlık, yana kayma] 0..1, renkler */
export const GARAJ={
  f1:['Formula 1','En hızlısı, yola yapışır',[1,1,.16,.15]],
  drift:['Drift arabası','El frenini çek, yan yan git',[.8,.72,.25,1],['#f2f3f4','#c51d1a','#2a55c9','#8a2be0','#23262b']],
  spor:['Spor araba','Hafif ve çevik',[.93,.82,.28,.4],['#a30d14','#e0a010','#101114','#d8d8d4','#0f3f8c']],
  ssedan:['Spor sedan','Aile arabası ama çok güçlü',[.87,.76,.34,.5],['#1d4f9c','#f0f1f2','#0c0d10','#5d6268','#7a1420']],
  luks:['Lüks araba','Ağırbaşlı, yumuşacık',[.85,.6,.45,.2],['#08090c','#0b1530','#c3c6ca','#eceae4','#3a1016']],
  cip:['Arazi aracı','Kumda bile hızlı',[.62,.45,.4,.35],['#4b5338','#b89a68','#a8231c','#d9731a','#2f5d73']],
  pikap:['Pikap','Arkası sık sık kayar',[.66,.46,.42,.45],['#a8231c','#eceae4','#101114','#28598f','#b89a68']],
  dolmus:['Dolmuş','Sahil hattı, buyurun',[.5,.3,.52,.15],['#e8b81a','#e9e7e0','#1f62a8']],
  kamyon:['Kamyon','Önüne geleni sürükler',[.4,.16,1,.1],['#c42a1e','#1f5aa8','#f0efe9','#e8a91a','#2e6b45']]};
const AD=Object.keys(GARAJ);let yaz=()=>{},zorla=()=>0,album=()=>[],kutu={},son='',fotoN=-1,say=0;
const renk=()=>{const L=GARAJ[ayar.arac][3];return L?L[ayar.rk[ayar.arac]|0]||L[0]:null};
/* her karede: o anki bölüm Formula 1 istiyorsa o, yoksa seçilen araç */
export function aracDurum(menu){const f=!menu&&zorla()||$('kupa').classList.contains('ac'),ist=f?'f1':ayar.arac,k=ist+(ist==='f1'?'':renk());if(k===son){if(ist==='kamyon'&&++say%120===0)kasaCiz();return}son=k;const v=A.v;aracSec(ist,ist==='f1'?null:renk());A.v=v;$('drs').textContent=ist==='f1'?'DRS':'NİTRO';if(ist==='kamyon')kasaCiz()}
const sec=d=>{ayar.arac=AD[(AD.indexOf(ayar.arac)+d+AD.length)%AD.length];goster();yaz();cal('tus')};
function goster(){const g=GARAJ[ayar.arac];kutu.ad.textContent=g[0];kutu.alt.textContent=g[1];kutu.c.forEach((u,i)=>u.style.transform=`scaleX(${g[2][i]})`);kutu.k.textContent='';(g[3]||[]).forEach((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Renk '+(i+1));b.classList.toggle('s',(ayar.rk[ayar.arac]|0)===i);b.onclick=()=>{ayar.rk[ayar.arac]=i;goster();yaz();cal('tus')};kutu.k.append(b)});$('dArc').textContent='Araç: '+g[0]}
export function garajKur(kaydet,f,L){yaz=kaydet;zorla=f;album=L;if(!GARAJ[ayar.arac])ayar.arac='f1';const e=$('garaj'),ek=(t,s,p)=>{const q=document.createElement(t);if(s)q.className=s;(p||e).append(q);return q},u=ek('div','u'),a=ek('button','',u),o=ek('div','',u),b=ek('button','',u);a.textContent='◀';b.textContent='▶';a.setAttribute('aria-label','Önceki araç');b.setAttribute('aria-label','Sonraki araç');a.onclick=()=>sec(-1);b.onclick=()=>sec(1);kutu.ad=ek('b','',o);kutu.alt=ek('small','',o);const c=ek('div','c');kutu.c=['Hız','Hızlanma','Ağırlık','Drift'].map(n=>{ek('span','',c).textContent=n;return ek('u','',ek('i','',c))});kutu.k=ek('div','k');
  $('dArc').onclick=()=>{sec(1);aracDurum(0);if(!zorla())yolaKoy()};goster();yaziCiz();aracDurum(1)}
/* ---------- oyuncunun yazıları ve kamyonun resimleri ---------- */
const X=()=>kasaT.image.getContext('2d'),F='"Barlow Condensed",Arial,sans-serif';
function yaziCiz(){const x=X(),no=String(paket.no||10),ad=(paket.ad||'').toLocaleUpperCase('tr');x.save();x.textAlign='center';x.textBaseline='middle';let [a,b,w,h]=KS.no;x.clearRect(a,b,w,h);x.fillStyle='#fff';x.beginPath();x.arc(a+w/2,b+h/2,w*.46,0,7);x.fill();x.lineWidth=8;x.strokeStyle='#15161a';x.stroke();x.fillStyle='#15161a';x.font=`italic 800 ${no.length>1?128:158}px ${F}`;x.fillText(no,a+w/2-4,b+h*.54,w*.8);
  [a,b,w,h]=KS.ad;x.clearRect(a,b,w,h);x.font=`italic 800 58px ${F}`;x.lineWidth=7;x.strokeStyle='#15161a';x.fillStyle='#fff';x.strokeText(ad,a+w/2,b+h*.54,w*.9);x.fillText(ad,a+w/2,b+h*.54,w*.9);
  [a,b,w,h]=KS.pl;x.fillStyle='#f3f4f0';x.fillRect(a,b,w,h);x.fillStyle='#1c4fa8';x.fillRect(a,b,22,h);x.strokeStyle='#15161a';x.lineWidth=4;x.strokeRect(a+3,b+3,w-6,h-6);x.fillStyle='#14151a';x.font=`700 46px ${F}`;x.fillText(`${ad} ${no}`,a+w/2+10,b+h*.55,w-46);x.restore();kasaT.needsUpdate=true}
/* kasanın yanında bulunan aile fotoğrafları: yeni anı buldukça dolar */
const resim=o=>kaynak(o).then(u=>u&&new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u})).catch(()=>null);
async function kasaCiz(){const L=album();if(L.length===fotoN)return;fotoN=L.length;const R=(await Promise.all(L.slice(-8).reverse().map(resim))).filter(Boolean),x=X();x.save();x.textAlign='center';x.textBaseline='middle';
  const zem=([a,b,w,h])=>{x.save();x.beginPath();x.rect(a,b,w,h);x.clip();const g=x.createLinearGradient(a,b,a+w,b+h);g.addColorStop(0,'#1c2c55');g.addColorStop(1,'#7a2247');x.fillStyle=g;x.fillRect(a,b,w,h);x.fillStyle='#ffffff14';for(let i=0;i<40;i++){x.beginPath();x.arc(a+(i*173%w),b+(i*97%h),3+i%5,0,7);x.fill()}};
  const pol=(i,cx,cy,g,d)=>{x.save();x.translate(cx,cy);x.rotate(d);x.shadowColor='#0008';x.shadowBlur=12;x.fillStyle='#fbfaf5';x.fillRect(-g/2,-g*.56,g,g*1.16);x.shadowBlur=0;const k=g*.88;if(i){const s=Math.min(i.width,i.height),sx=(i.width-s)/2,sy=(i.height-s)*.35;x.drawImage(i,sx,sy,s,s,-k/2,-g*.5,k,k)}else{x.fillStyle='#c9c4b8';x.fillRect(-k/2,-g*.5,k,k);x.fillStyle='#8d877b';x.font=`800 ${g*.5}px ${F}`;x.fillText('?',0,-g*.03)}x.restore()};
  const [a,b,w,h]=KS.yan;zem(KS.yan);x.fillStyle='#ffd23f';x.font=`italic 800 84px ${F}`;x.fillText('AİLE ALBÜMÜ',a+w/2,b+52);for(let i=0;i<8;i++)pol(R[i],a+w*(.135+(i%4)*.243),b+(i<4?172:338),148,[-.09,.05,-.04,.08,.06,-.07,.09,-.05][i]);x.restore();
  const [a2,b2,w2,h2]=KS.arka;zem(KS.arka);x.fillStyle='#ffd23f';x.font=`italic 800 58px ${F}`;x.fillText('ANILAR YOLDA',a2+w2/2,b2+48,w2*.9);pol(R[0],a2+w2/2,b2+h2*.58,270,-.04);x.restore();void h;x.restore();kasaT.needsUpdate=true}

