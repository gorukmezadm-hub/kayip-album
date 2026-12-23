/* Kayıp Albüm – giriş şifresi: aile fotoğrafları aile.json içinde şifrelidir, doğru şifre yazılmadan oyun başlamaz */
const AN='kayip-album-giris',cift=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* büyük/küçük harf, boşluk, tire ve Türkçe harf farkı önemli olmasın */
export const duzle=s=>s.normalize('NFC').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
const anahtar=async(p,sifre)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:cift(p.tuz),iterations:p.tur},await crypto.subtle.importKey('raw',new TextEncoder().encode(duzle(sifre)+(p.bag?'.'+bag:'')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
/* herkese açık adreste (GitHub) dört rakam yetmez: paket "bag" derse anahtarın uzun yarısı bağlantının # sonrasındadır. Tarayıcı orayı sunucuya göndermez */
const bag=(location.hash.match(/[#&]a=([\w-]{20,})/)||[])[1]||'';
const coz=async(p,k)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:cift(p.iv)},k,cift(p.veri))));
/* cihaz şifreyi değil, dışarı alınamayan anahtarı saklar */
const depo=is=>new Promise(r=>{try{const a=indexedDB.open(AN,1);a.onupgradeneeded=()=>a.result.createObjectStore('k');a.onerror=a.onblocked=()=>r(null);a.onsuccess=()=>{try{const t=a.result.transaction('k','readwrite'),q=is(t.objectStore('k'));t.oncomplete=()=>{r(q?.result??null);a.result.close()};t.onerror=t.onabort=()=>r(null)}catch(e){r(null)}}}catch(e){r(null)}setTimeout(()=>r(null),2500)});
const paketAl=async()=>{for(let i=0;;i++){const k=new AbortController,z=setTimeout(()=>k.abort(),40000);/* takılan bağlantı beklemede kalmasın */try{const r=await fetch('aile.json',{signal:k.signal});if(r.ok){const p=await r.json();if(p?.veri)return p}}catch(e){}clearTimeout(z);if(i>1)return null;await bekle(700*(i+1))}};
export async function giris(){let al=paketAl();const saklanan=await depo(s=>s.get('anahtar'));
  if(saklanan?.k)try{const p=await al;if(p&&p.tuz===saklanan.tuz)return await coz(p,saklanan.k)}catch(e){}
  const y=document.getElementById('yuk'),f=document.createElement('form');f.id='giris';f.noValidate=true;
  f.innerHTML='<label for="girisS">Şifre</label><p id="girisA">Oyunu açmak için aile şifresini yaz.</p><input id="girisS" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="80" aria-describedby="girisA"><small role="status"></small><button class="ana">Oyunu aç</button>';
  y.classList.add('kilitli');y.append(f);const g=f.querySelector('input'),m=f.querySelector('small'),d=f.querySelector('button');
  /* şifre yalnız rakamsa paket kaç hane olduğunu söyler: rakam klavyesi açılır, son rakamda kendisi dener */
  const hane=async()=>{const p=await al;if(p&&!p.rakam)g.inputMode='text';else if(p&&duzle(g.value).length===p.rakam)f.requestSubmit()};g.oninput=hane;hane();
  const paket=await new Promise(r=>{let is=0;f.onsubmit=async e=>{e.preventDefault();if(is)return;if(!duzle(g.value)){g.focus();return}is=1;d.disabled=true;m.textContent='Açılıyor…';
    let p=await al;if(!p){al=paketAl();p=await al}
    if(!p)m.textContent='Bağlantı kurulamadı. İnterneti kontrol edip bir daha dene.';
    else if(p.bag&&!bag)m.textContent='Bağlantı eksik. Sana gönderilen bağlantının tamamıyla aç.';
    else if(!globalThis.crypto?.subtle)m.textContent='Bu tarayıcı şifreyi açamıyor. Safari ya da Chrome ile dene.';
    else try{const k=await anahtar(p,g.value),v=await coz(p,k);await depo(s=>s.put({k,tuz:p.tuz},'anahtar'));r(v);return}catch(x){m.textContent='Şifre yanlış. Bir daha dene.';if(p.rakam)g.value='';g.focus();g.select()}
    is=0;d.disabled=false}});
  g.blur();f.remove();y.classList.remove('kilitli');return paket}
