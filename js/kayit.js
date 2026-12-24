/* Kayıp Albüm – kayıt: ilerleme ve ayarlar iki yerde durur. iPad'de Safari kapanınca çerçevenin localStorage'ı silinir, çerez kalır */
const AN='kayip-album-2',CEREZ=/(?:^|; )kayip-album=([^;]*)/;
export const kayitYaz=o=>{const s=JSON.stringify(o);try{localStorage.setItem(AN,s)}catch(e){}try{document.cookie='kayip-album='+encodeURIComponent(s)+';Max-Age=31536000;Path=/;Secure;SameSite=None;Partitioned'}catch(e){}};
/* eski sürümden kalan ya da bozulan kayıt oyunun açılmasını engellemesin: sınır dışı değerler düzeltilir */
const sayi=(v,a,b,y)=>Number.isInteger(v)&&v>=a&&v<=b?v:y,dizi=v=>Array.isArray(v)?v.filter(n=>Number.isInteger(n)&&n>=0&&n<60):[];
/* yarış bölümü: kupa={y:[13 yıldız],t:[13 en iyi süre],k:[13 yıldızsız deneme],ac:hepsi açık,renk:araba boyası 0..4} */
const on3=(v,u,s)=>Array.from({length:13},(_,i)=>{const q=Array.isArray(v)?v[i]:0;return Number.isFinite(q)&&q>=0&&q<=u?s?+q.toFixed(2):Math.round(q):0});
export const kupaDuzelt=k=>{k=k&&typeof k==='object'&&!Array.isArray(k)?k:{};return{y:on3(k.y,3),t:on3(k.t,3600,1),k:on3(k.k,99),ac:k.ac?1:0,renk:sayi(k.renk,0,4,0)}};
const duzelt=o=>{if('kupa'in o)o.kupa=kupaDuzelt(o.kupa);if('gorev'in o)o.gorev=sayi(o.gorev,0,9,0);for(const k of['bulunan','ek'])if(k in o)o[k]=dizi(o[k]);if('gez'in o)o.gez=Array.isArray(o.gez)?o.gez.filter(s=>typeof s==='string'&&s.length<20).slice(0,40):[];if('yav'in o&&!Number.isFinite(o.yav))delete o.yav;const a=o.ayar;if(a&&typeof a==='object'){if('kel'in a)a.kel=sayi(a.kel,-1,3,-1);if('kd'in a)a.kd=sayi(a.kd,0,3,2)}else delete o.ayar;return o};
export const kayitAl=()=>{for(const f of[()=>localStorage.getItem(AN),()=>decodeURIComponent(CEREZ.exec(document.cookie)[1])])try{const o=JSON.parse(f());if(o&&typeof o==='object'&&!Array.isArray(o))return duzelt(o)}catch(e){}return{}};
