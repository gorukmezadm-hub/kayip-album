/* Kayıp Albüm – fotoğraf havuzu: ana paketteki 17 fotoğrafa ek olarak ek/ klasöründeki şifreli aile fotoğrafları.
   Havuzun anahtarı ana paketin içeriğinden türer: oyunu şifreyle açabilen havuzu da açar, ayrı şifre sorulmaz.
   Numaralar değişmez, kayıtta onlar durur: 0-8 ana paketin hikâyesi, 9-16 gizli fotoğrafları, 17+n ek/<n>.bin */
export const H=[];
let K=null,dogum=null;
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
/* "9 Mart 2018" → [yıl, ay, gün] */
const gunu=s=>{const m=/(\d+) (\S+) (\d{4})/.exec(s||'');return m&&AY.includes(m[2])?[+m[3],AY.indexOf(m[2])+1,+m[1]]:null};
const ekle=(i,o)=>{o.i=i;const g=o.g=gunu(o.tarih);o.y=g?g[0]:0;o.sira=g?g[0]*372+g[1]*31+g[2]:0;H[i]=o};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
const indir=async u=>{for(let i=0;;i++){const k=new AbortController,z=setTimeout(()=>k.abort(),30000);try{const r=await fetch(u,{signal:k.signal});if(r.ok)return new Uint8Array(await r.arrayBuffer());if(r.status===404)return null}catch(e){}finally{clearTimeout(z)}if(i>1)return null;await bekle(600*(i+1))}};
const coz=async b=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},K,b.subarray(12)));
/* p: açılmış ana paket. Ek klasörü yoksa ya da inmezse havuz ana paketten ibaret kalır, oyun aynen çalışır */
let hz=null;
export const havuzKur=p=>hz??=(async()=>{p.ani.forEach((o,i)=>ekle(i,o));(p.album||[]).forEach((o,i)=>ekle(9+i,o));if(!window.RESIM||!globalThis.crypto?.subtle)return 0;
  const tohum=new TextEncoder().encode('kayip-album-ek-1|'+p.ani.map(o=>o.src).join('|')+'#'+(p.album||[]).map(o=>o.src).join('|'));
  try{const b=await indir('ek/d.bin');if(!b)return 0;const h=await crypto.subtle.digest('SHA-256',tohum);K=await crypto.subtle.importKey('raw',h,'AES-GCM',false,['decrypt']);
    const d=JSON.parse(new TextDecoder().decode(await coz(b)));dogum=d.dogum||null;for(const o of d.L)ekle(17+o.n,{n:o.n,ad:o.ad,tarih:o.tarih,od:o.od,or:o.o});return d.L.length}catch(e){console.warn('ek fotoğraflar açılamadı',e?.name||e);return 0}})();
/* fotoğrafın adresi: ana pakettekiler hazırdır, havuzdakiler ilk istendiğinde iner ve burada açılır */
export const kaynak=o=>o.src?Promise.resolve(o.src):o.p??=(async()=>{const b=await indir(`ek/${o.n}.bin`);try{if(b)return o.src=URL.createObjectURL(new Blob([await coz(b)],{type:'image/jpeg'}))}catch(e){}o.p=null;return null})();
/* karttaki kişisel söz: fotoğraf çekildiğinde kaç yaşındaydı. Doğum gününe birkaç gün uzaklıkta yaş söylenmez */
export function yasSoz(o){if(!dogum||!o?.g)return'';const g=(Date.UTC(o.g[0],o.g[1]-1,o.g[2])-Date.UTC(dogum[0],dogum[1]-1,dogum[2]))/864e5;if(g<0)return'';if(g<25)return'Burada daha yeni doğmuştun.';const ay=Math.floor(g/30.44),y=g/365.25;if(g<350)return`Burada ${Math.max(1,ay)} aylıktın.`;if(Math.abs(y-Math.round(y))<.025)return'Doğum gününe yakın bir gündü.';return`Burada ${Math.floor(y)} yaşındaydın.`}

/* ---------- seçim: her başlayışta başka fotoğraflar ---------- */
const kar=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
/* önce hiç bulunmamış, sonra bir önceki seçimde olmayan, en son kalanlar */
const once=(L,kol,eski)=>[...kar(L.filter(o=>!kol.has(o.i)&&!eski.has(o.i))),...kar(L.filter(o=>kol.has(o.i)&&!eski.has(o.i))),...kar(L.filter(o=>eski.has(o.i)))];
const UC=/üçümüz|üçlü|aile|birlikte|yılbaşı/i;
/* hikâye: dokuz bölüm, dokuz yıl. Her yıldan bir fotoğraf, eskiden yeniye: bölümler ilerledikçe büyür. Son anıda mümkünse hepsi bir arada */
export function hikayeSec(kol=new Set,eski=[]){if(H.length<10)return[0,1,2,3,4,5,6,7,8];const e=new Set(eski),Y=[...new Set(H.map(o=>o.y))].sort((a,b)=>a-b),G=Y.map(y=>once(H.filter(o=>o.y===y),kol,e)),s=[];
  {const L=G[G.length-1],i=L.findIndex(o=>!kol.has(o.i)&&!e.has(o.i)&&UC.test(o.ad));if(i>0)L.unshift(...L.splice(i,1))}
  if(G.length>9){const ara=kar(G.slice(1,-1)).slice(0,7);s.push(G[0][0],G[G.length-1][0],...ara.map(g=>g[0]))}else for(let t=0;s.length<9&&t<40;t++)for(const g of G)if(g[t]&&s.length<9)s.push(g[t]);
  const L=s.sort((a,b)=>a.sira-b.sira).map(o=>o.i);return L.length===9?L:[0,1,2,3,4,5,6,7,8]}
/* serbest sürüş: başka yıllardan n fotoğraf */
export function rastgeleSec(n,haric=[],kol=new Set){const h=new Set(haric),L=once(H.filter(o=>!h.has(o.i)),kol,new Set),s=[],y={};for(let k=0;s.length<n&&k<9;k++)for(const o of L)if(s.length<n&&!s.includes(o)&&(y[o.y]||0)<=k&&(!kol.has(o.i)||k>2)){s.push(o);y[o.y]=(y[o.y]||0)+1}return s.map(o=>o.i)}
/* bulunanlar kayıtta onaltılık bir yazıdır: 160 fotoğraf 40 harf */
export const kolYaz=s=>{const b=[];for(const i of s)b[i>>2]=(b[i>>2]||0)|1<<(i&3);let h='';for(let i=0;i<b.length;i++)h+=(b[i]||0).toString(16);return h};
export const kolOku=h=>{const s=new Set;[...h].forEach((c,k)=>{const v=parseInt(c,16);for(let j=0;j<4;j++)if(v>>j&1)s.add(k*4+j)});return s};

/* ---------- yükleme ekranı: şehir kurulurken fotoğraflar birer birer masaya düşer ---------- */
export function yukFoto(y){const k=document.createElement('div');k.id='yukF';y.prepend(k);const YER=[[4,6,-6],[78,7,5],[7,52,4],[76,53,-5],[17,28,-3],[66,30,3]],gor=new Set;let n=0;
  const bir=async()=>{if(!y.isConnected)return;const L=H.filter(o=>o&&!gor.has(o.i)),o=L[Math.random()*L.length|0];if(!o)return;gor.add(o.i);const u=await kaynak(o);if(u){const m=new Image;m.src=u;m.alt='';try{await m.decode()}catch(e){}if(!y.isConnected)return;const d=document.createElement('figure'),c=document.createElement('figcaption'),[a,b,r]=YER[n++%4];c.textContent=o.ad;if(o.od)m.style.objectPosition=`${o.od[0]*100}% ${(1-o.od[1])*100}%`;d.style.cssText=`left:${a+Math.random()*3}%;top:${b+Math.random()*3}%;--r:${r+Math.random()*4-2}deg`;d.append(m,c);k.append(d);if(k.children.length>8)k.firstChild.remove()}setTimeout(bir,1300)};bir()}
