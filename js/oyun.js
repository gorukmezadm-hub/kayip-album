/* Kayıp Albüm – başlangıç, menü ve ana döngü */
const $=i=>document.getElementById(i),ilerle=(v,m)=>{$('yuk').querySelector('u').style.transform=`scaleX(${v})`;if(m)$('yuk').querySelector('p').textContent=m;return new Promise(r=>setTimeout(r,30))};
/* bir modül inmezse ya da ekran kartı açılamazsa yükleme ekranında söyle */
const getir=u=>import(u).catch(e=>{window.yukHata?.(/webgl/i.test(e?.message||'')?'Bu cihaz oyunun görüntüsünü açamadı. Diğer uygulamaları kapatıp yeniden dene.':'');throw e});
/* deneme ayarları yalnızca bu bilgisayardaki sunucuda geçerlidir */
const YEREL=['127.0.0.1','localhost'].includes(location.hostname),Q=new URLSearchParams(YEREL?location.search:'');
if(YEREL&&!Q.has('resimsiz')&&!Q.has('giris'))await new Promise(r=>{const s=document.createElement('script');s.src='/resim.js';s.onload=s.onerror=r;document.head.append(s)});
/* eğerek sürüşün izni şehir kurulmadan sorulur: izin verilince sayfa baştan yüklenir */
const EG=await getir('./egim.js'),egHazir=EG.basla();
if(!window.RESIM&&!Q.has('resimsiz'))window.RESIM=await(await getir('./aile.js')).giris();
/* fotoğraf havuzu hemen açılır: şehir kurulurken aile fotoğrafları yükleme ekranına düşer */
if(window.RESIM){const HV=await getir('./havuz.js');HV.havuzKur(window.RESIM);HV.yukFoto($('yuk'))}
await egHazir;
await Promise.race([new Promise(r=>setTimeout(r,6000)),Promise.resolve(window.yaziGel).then(()=>Promise.all(['800 84px "Barlow Condensed"','italic 800 84px "Barlow Condensed"','600 30px "Barlow Condensed"','400 74px Pacifico','700 66px Barlow'].map(f=>document.fonts?.load(f,'KİŞĞÖÜÇâ1').catch(()=>{}))))]);
await ilerle(.1,'Işıklar ayarlanıyor');
const K=await getir('./cekirdek.js'),ana0=new Set(K.sc.children);await ilerle(.22,'Binalar yükseliyor');
const S=await getir('./sehir.js');await ilerle(.5,'Palmiyeler dikiliyor');
// yayaların dosyaları (4 MB) şehir kurulurken insin; insan-veri.js bunları hazır bulur
{const E=globalThis.ERKEN={};for(const f of['hareket.json','govde.json'])E[f]=fetch('insan/'+f).catch(()=>0);for(let i=0;i<14;i++){const f='k'+String(i).padStart(2,'0')+'.jpg';(E[f]=new Image).src='insan/'+f}}
const ara=()=>new Promise(r=>setTimeout(r,0));for(const m of['nesne','esya-sokak','esya-sahil']){await getir(`./${m}.js`);await ara()}// esya.js'in parçaları aynı sırayla ama tek tek kurulsun, ekran donmasın
const E=await getir('./esya.js');await ara();const CV=await getir('./cevre.js');await E.bitirEsya(ara,()=>CV.cevreKur(ara));await ilerle(.62,'Yollar aydınlatılıyor');S.bitirSehir();const sehirN=K.sc.children.filter(o=>!ana0.has(o));await ilerle(.7,'Formula 1 aracı hazırlanıyor');
const R=await getir('./surus.js'),I=await getir('./insan.js'),F=await getir('./efekt.js'),X=await getir('./ses.js'),Y=await getir('./arayuz.js');await ilerle(.8,'Şehir uyanıyor');
const NS=await getir('./nesne.js'),FZ=await getir('./fizik.js'),G=await getir('./gorev.js'),Z=await getir('./yaris.js'),AR=await getir('./araba.js'),HS=await getir('./hasar.js'),OV=await getir('./ovgu.js'),DY=await getir('./dunya.js'),KU=await getir('./kupa.js'),GZ=await getir('./gezi.js'),GR=await getir('./garaj.js');DY.sehirL.push(...sehirN);
const {U,cam,ren,gun,gunAyar,kalite,boyut,ciz,golgeKur,T,PI,clamp,lerp}=K,{A,giris,ayar,kam}=R,{D}=G;
await Y.resimHazir;G.ucanKur();G.kurtar.menu=()=>menuAc();
R.arabaKur(['#c70d22','#ffb30f','#121319'],Y.paket.ad.toLocaleUpperCase('tr'),Y.paket.no);Z.adKoy(Y.paket.ad.toLocaleUpperCase('tr'));KU.renkUygula();R.izgaraKur();
R.trafikBaslat(52,100,[[-113,-60,13],[104,-144,15],[-180,90,22],[63,108,16],[144,36,14],[108,-60,8],[84,36,9],[-36,84,9],[-108,20,9],[-36,-84,9],[-36,2,10],[-187.3,-72,17]]);Z.rakipYap();HS.hasarKur();R.toparlaDinle.push(NS.nesneToparla,HS.hasarToparla);R.yolAcDinle.push((yak,ev)=>{for(const n of[...NS.oynayan])if(yak(n.gx,n.gz,.3)&&(!ev||yak(n.x,n.z)))NS.nesneGeri(n)});

/* ---------- görüntü kalitesi: akıcı kalacak kadar ---------- */
const KA=[{msaa:0,dpr:.8,yansima:0,prob:0,golge:1024,bulanik:0,seyrek:1},{msaa:2,dpr:1,yansima:.3,prob:1,golge:1024,bulanik:0,seyrek:1},{msaa:4,dpr:1.2,yansima:.4,prob:1,golge:2048,bulanik:1,seyrek:1},{msaa:4,dpr:1.5,yansima:.5,prob:1,golge:2048,bulanik:1,seyrek:0}];
const ILK=Y.dokunmatik?2:3;let kd=Q.has('k')?+Q.get('k'):ILK,kel=-1,yarim=0;/* yarim: aynı kademede yalnızca çözünürlüğü biraz kısan ara adım */const kaliteKoy=(n,y)=>{kd=clamp(n,0,3);yarim=y===1&&kd>0?1:0;Object.assign(kalite,KA[kd],{ad:kd});if(yarim)kalite.dpr*=.87;boyut()};
{const o=G.oku();Object.assign(ayar,{kolay:o.ayar?.kolay||0,arac:o.ayar?.arac||'f1',rk:o.ayar?.rk&&typeof o.ayar.rk==='object'?o.ayar.rk:{}});for(const k of['muzik','ses','konus'])if(o.ayar&&k in o.ayar)X.sesA[k]=o.ayar[k];// kendiliğinden düşen kalite bir sonraki açılışta bir kademe yukarıdan yeniden denenir
  if(!Q.has('k')&&o.ayar){kel=o.ayar.kel??-1;if(kel>=0)kd=kel;else if(o.ayar.kd!==undefined)kd=Math.min(ILK,o.ayar.kd+1)}}
const ayarYaz=()=>G.kaydet({kolay:ayar.kolay,arac:ayar.arac,rk:ayar.rk,egim:EG.egim.kip,...X.sesA,kd,kel});kaliteKoy(kd);if(!Q.has('k')&&kel<0)ayarYaz();Y.ayarlar(ayarYaz);GR.garajKur(ayarYaz,()=>D.f1||Z.yarisD.acik||S.DN.y,()=>G.koleksiyon().L);
{const S2=[[-1,'otomatik'],[3,'en iyi'],[2,'yüksek'],[1,'orta'],[0,'hızlı']],yaz=()=>{for(const b of L)b.textContent='Görüntü: '+S2.find(s=>s[0]===kel)[1]},L=[...document.querySelectorAll('[data-ayar]')].map(d=>{const b=document.createElement('button');b.onclick=()=>{kel=S2[(S2.findIndex(s=>s[0]===kel)+1)%S2.length][0];kaliteKoy(kel<0?ILK:kel);ayarYaz();yaz();X.cal('tus')};d.append(b);return b});yaz()}

/* ---------- olaylar: ses ve titreşim ---------- */
R.olaylar.push((ad,o)=>{if(ad==='carp'){X.cal('carp',o.g*(o.k??1));if(o.ad==='duvar'&&o.g>5)X.cal('beton',Math.min(1,o.g/28))}else if(ad==='vites')X.cal('vites');else if(ad==='zipla')X.cal('zipla');else if(ad==='in')X.cal('in',o.g);else if(ad==='korna'){const d=Math.hypot(o.x-A.x,o.z-A.z);if(d<60)X.cal('korna',1/(1+(d/16)**2),0,o.x,o.z)}});
/* oyuncunun dokunmadığı araba çarpışmaları da duyulsun: uzaklığa göre kısılır, geldiği yönden gelir */
let dkT=0;FZ.dinle.push((a,b,g,x,y,z)=>{if(a===FZ.OY||b===FZ.OY||!a.arac&&!b?.arac||g<2.5||a.n||b?.n)return;const t=performance.now();if(t-dkT<70)return;const v=Math.min(1,g/24)/(1+(Math.hypot(x-A.x,z-A.z)/15)**2);if(v<.04)return;dkT=t;X.cal('metal',v,0,x,z)});
F.patladi(q=>{const d=Math.hypot(q.x-cam.position.x,q.y-cam.position.y,q.z-cam.position.z);X.cal('fisek',clamp(70/d,.15,.8),Math.min(.5,d/340),q.x,q.z)});

/* ---------- menü ---------- */
let durdu=0,menu=1,menuT=0;const goster=(e,v)=>$(e).classList.toggle('yok',!v);
function menuAc(){menu=1;R.toparla();menuT=performance.now();durdu=0;G.dur();goster('dur',0);document.body.classList.remove('mola');D.mod='menu';Y.hudAc(0);const o=D.gorev>0&&!D.bitti;$('mBas').textContent=o?'Hikâyeye devam et':D.bitti?'Hikâyeyi yeniden oyna':'Hikâyeye başla';KU.menuYaz();{const k=G.koleksiyon();$('mAlb').innerHTML=k.L.length?`Albüm <small>${k.L.length} / ${k.top}</small>`:'Albüm'}goster('menu',1);R.koy(-192.6,-72,.93);A.kilit=1;G.saat(D.gorev>6?3:2.2);U.uWet.value=D.islak=.7;X.muzik('gece');R.koy(-192.6,-72,.2);A.kilit=1;// alacakaranlıkta neonlu sahil sırası, yağmur sonrası ıslak taş
  kam.sinema={fn:(t,p,h)=>{const a=performance.now()*.00006,g=clamp(1.5/cam.aspect,.94,1.5),q=-.43+Math.sin(a*3)*.13,o=A.OL,r=(6.9+Math.sin(a*2)*.5+(o?(o.zf-o.zr-4.2)*.75+Math.max(0,(o.kam||o.A[2])-1.4)*1.2:0))*g;p.set(A.x+Math.sin(q)*r,.82+.16*Math.sin(a*2.6)+(g-1)*.8,A.z+Math.cos(q)*r);/* kamerayla arabanın arasına giren yaya menü resmini kapatmasın */for(const y of I.yayalar)if(!y.gizli&&Math.abs((y.X??y.x)-A.x)<5.5&&(y.Z??y.z)>A.z-3.2&&(y.Z??y.z)<A.z+10){y.gizli=1;saklanan.add(y)}h.set(A.x+1.9,1.72,A.z-8)},duz:1,sure:1e9,f0:49,t:0};G.hazirla();G.birFoto().then(Y.menuFoto)}
/* eğerek sürüş için cihaz izin soruyorsa oyun cevaptan sonra başlar; soru görünmediyse ikinci dokunuş bekletmez */
const saklanan=new Set;let izinde=0;const oyna=f=>{X.sesBaslat();X.cal('tus');const git=()=>{izinde=0;goster('menu',0);menu=0;A.kilit=0;for(const y of saklanan)y.gizli=0;saklanan.clear();if(gun.v<3)gunAyar(gun.hedef=.95,1);U.uWet.value=D.islak=D.gorev>6?.8:0;f()},p=izinde?null:EG.izin();if(p){izinde=1;p.then(()=>izinde&&git())}else git()};
/* menü açılır açılmaz gelen dokunuş önceki ekranın düğmesi içindir: çift dokunuş hikâyeyi değiştirmesin */
const tik=(e,f)=>$(e).onclick=()=>{if(performance.now()-menuT>700)f()};
tik('mBas',()=>oyna(()=>{if(D.bitti||!D.gorev&&!D.bulunan.length)G.yeniHikaye();$('gaz').classList.toggle('ilk',!D.gorev&&!ayar.kolay);G.hikaye(D.gorev)}));/* ilk kez oynayan nereye basacağını görsün: gaz ilk basışa kadar parlar */
/* seçilen bölümden önceki anılar bulunmuş sayılır; hikâye bitmişse albüm dolu kalır */
tik('mBol',()=>{X.sesBaslat();X.cal('tus');Y.bolumAc(G.BOLUM,D.bulunan,D.bitti?-1:D.gorev,i=>oyna(()=>{if(!i)G.yeniHikaye();D.gorev=i;if(!D.bitti)D.bulunan=[...Array(i).keys()];G.kaydet();G.hikaye(i)}))});
/* serbest sürüş her seferinde başka saatte başlar */
let sa=-1;const saatSec=()=>{let k;do k=Math.random()*7|0;while(k===sa);sa=k;return[.15,.45,.8,1.05,1.4,2.1,3][k]};tik('mYar',()=>{X.sesBaslat();X.cal('tus');KU.kupaAc(oyna,menuAc)});KU.bagla(oyna,menuAc);tik('mGez',()=>GZ.geziAc());GZ.bagla(oyna,menuAc);tik('mSer',()=>oyna(()=>{G.saat(saatSec());G.serbestBasla()}));const albumMenu=()=>{X.sesBaslat();X.cal('tus');Y.albumAc(G.koleksiyon())};tik('mAlb',albumMenu);tik('mFot',albumMenu);
const kurtar=()=>{K.son.ka.value=1;HS.f1Onar();skT=skN=0;if(Z.yarisD.acik){const p=Z.cizgi(Z.yarisD.s+2);R.koy(p.x,p.z,p.h)}else R.yolaKoy()};
const duraklat=v=>{if(menu)return;durdu=v;goster('dur',v);document.body.classList.toggle('mola',!!v);X.cal(v?'geri':'tus');if(v)X.konusSus();else X.sesBaslat()};
$('bDur').onclick=()=>duraklat(1);$('dDev').onclick=()=>duraklat(0);$('dYol').onclick=()=>{duraklat(0);if(!A.kilit)kurtar()};/* film, kart ve ızgarada araba yerinde kalır */$('dAlb').onclick=()=>Y.albumAc(G.koleksiyon());$('dMen').onclick=()=>{duraklat(0);menuAc()};$('dYen').onclick=()=>{duraklat(0);KU.yeniden()};$('dLis').onclick=()=>{duraklat(0);KU.listeye()};$('dHar').onclick=()=>GZ.yerDegis(()=>duraklat(0));/* yarış bölümünde mola ekranı bu ikisini gösterir */
const kornaC=()=>{X.cal('kornam');for(const p of I.yayalar)if(!p.gizli&&Math.random()<.5)p.sev=Math.random()*1.4};$('bKor').onclick=kornaC;const kamD=()=>{if(kam.sinema)return;kam.mod=(kam.mod+1)%3;X.cal('tus')};$('bKam').onclick=kamD;Object.assign(Y.komut,{kamera:kamD,korna:kornaC,dur:()=>duraklat(durdu?0:1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){X.sesSus(1);if(!menu&&!D.oto)duraklat(1)}else X.sesSus(0)});
/* ekran kartı görüntüyü bırakırsa araba kör sürülmesin */
ren.domElement.addEventListener('webglcontextlost',()=>{if(!menu&&!durdu&&!D.oto)duraklat(1)});
/* ekran dik çevrilince "yan çevir" yazısının arkasında yarış sürmesin */
matchMedia('(orientation:portrait) and (max-width:1100px)').addEventListener('change',e=>{if(e.matches&&!menu&&!durdu&&!D.oto)duraklat(1)});

/* gaza ya da frene basılı olduğu halde araba yerinden çıkamıyorsa önce geri gitmeyi söyle, olmazsa yola koy */
let skX=0,skZ=0,skT=0,skN=0,gerN=0,gerT=0,durT=0,gerS=0;
/* sıkışan arabanın burnunu çevireceği yön: yarış çizgisi, görev yolu, yoksa en yakın caddenin ortası */
const cikisYon=()=>{const yo=(x,z)=>Math.atan2(x-A.x,z-A.z);if(Z.yarisD.acik){const p=Z.cizgi(Z.yarisD.s+11);return yo(p.x,p.z)}const h=G.hedef,Y=G.yolAl();if(h?.yolYok)return yo(h.x,h.z);
  if(Y){const P=Y.R;let m=1e9,i0=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-A.x,p[1]-A.z);if(d<m){m=d;i0=i}});for(let i=0;i<P.length-1&&m>4;i++){const a=P[i],b=P[i+1],L=Math.max(.01,b[2]-a[2]),t=clamp(((A.x-a[0])*(b[0]-a[0])+(A.z-a[1])*(b[1]-a[1]))/L/L,0,1),d=Math.hypot(lerp(a[0],b[0],t)-A.x,lerp(a[1],b[1],t)-A.z);if(d<m-.01){m=d;i0=i+t}}const a=P[Math.floor(i0)],b=P[Math.min(P.length-1,Math.floor(i0)+1)],s0=lerp(a[2],b[2],i0%1)+11,j=P.findIndex(p=>p[2]>=s0);if(j<1)return yo(h?h.x:b[0],h?h.z:b[1]);const p=P[j-1],q=P[j],t=(s0-p[2])/Math.max(.01,q[2]-p[2]);return yo(lerp(p[0],q[0],t),lerp(p[1],q[1],t))}
  if(!S.DN.y&&A.x>214.6){const {P,q}=S.kirYol(A.x,A.z),k=P.cizgi(clamp(q.s+(Math.cos(P.cizgi(q.s).h-A.h)>=0?11:-11),2,P.UZ-2));return yo(k.x,k.z)}
  let m=1e9,o=A.h;for(const r of S.RD){if(Math.abs(A.x-r)<m){m=Math.abs(A.x-r);o=Math.atan2(r-A.x,Math.cos(A.h)<0?-11:11)}if(Math.abs(A.z-r)<m){m=Math.abs(A.z-r);o=Math.atan2(Math.sin(A.h)<0?-11:11,r-A.z)}}return o};
/* duran çocuğa nereye basacağını hatırlat: gaz parlar */
let bosT=0;const bosDur=ham=>{if(menu||A.kilit||kam.sinema||ayar.kolay||Math.abs(A.v)>1||giris.gaz||giris.fren){bosT=0;return}bosT+=ham;if(bosT>7){bosT=0;$('gaz').classList.add('ilk')}};
const sikisti=ham=>{gerT+=ham;if(gerT>9)gerN=0;const d=Math.hypot(A.x-skX,A.z-skZ);if(menu||A.kilit||kam.sinema||A.hava||d>4){skX=A.x;skZ=A.z;skT=skN=0;if(d<=4)durT=0}const gz=(giris.gaz||giris.turbo||ayar.kolay)&&!giris.fren&&!A.kilit;durT=gz&&Math.abs(A.v)<1.8&&A.geriT<=0?durT+ham:0;if(menu||A.kilit||kam.sinema||!gz&&!giris.fren)return;skT+=ham;
  if(durT>(ayar.kolay?.8:1.1)){durT=0;if(gerN>1){gerN=0;kurtar();return}gerN++;gerT=0;if(++gerS===4&&!ayar.kolay&&D.mod==='hikaye')Y.telsiz('muh','Zorlanırsan mola ekranında “Kolay sürüş”ü aç. Araba gaza kendi basar, virajda yavaşlar.');const y=cikisYon();A.geriY=gerN<2?y:A.h+(R.aci(y-A.h)>0?-1.1:1.1);A.geriT=1.9}
  if(skT>4&&!skN){skN=1;Y.buyuk('Sıkıştın!',giris.fren?'GAZ’a bas, araba ileri gider':'FREN’e basılı tut, araba geri gider')}if(skT>(Z.yarisD.acik?5:6.5))kurtar()};
/* gerçekten büyük çarpışmada yarım saniyelik ağır çekim: seyrek, yarışta hiç yok */
let agT=0,agB=0;R.olaylar.push((ad,o)=>{if(ad!=='carp'||agB>0||menu||Z.yarisD.acik||kam.sinema||A.kilit||D.hizlan!==1||kam.mod===2)return;if(o.g*(o.k??1)>(o.ad==='araba'?27:36)){agT=.62;agB=25}});
const agir=ham=>{agB-=ham;if(agT<=0)return 1;agT-=ham;return agT>.24?.3:lerp(1,.3,Math.max(0,agT)/.24)};
/* ---------- ana döngü ---------- */
const yon=new T.Vector3;let son=0,kt=0,kn=0,sinir=.0225,ilkK=-1,ilkO=0,rahat=0,geriY=0,yok=0,yokT=-1e9;const kL=[],yL=[];
export function kare(t,elle){let ham=clamp((t-son)/1000||.016,.001,.1);son=t;if(elle)ham=elle;const dt=durdu?0:ham*D.hizlan*agir(ham);Y.kolTik();Y.egimTik(ham);
  GR.aracDurum(menu);const uzak=!!S.DN.y;/* yarış dünyasındayken şehrin hayatı durur */
  if(!durdu){const n=Math.max(1,Math.ceil(dt/.0168));for(let i=0;i<n;i++){R.surusTik(dt/n);R.trafikCarp(dt/n);Z.yarisTik(dt/n)}R.trafikTik(dt);NS.nesneTik(dt,A);HS.hasarTik(dt);U.uT.value+=dt;G.gorevTik(dt,ham);Y.telsizTik(ham);sikisti(ham);bosDur(ham);OV.ovguTik(ham,D.mod==='serbest'&&!menu&&!Z.yarisD.acik&&!kam.sinema&&!A.kilit?1:0);
    if(Math.abs(gun.hedef-gun.v)>.003&&D.mod!=='menu')gunAyar(gun.v+clamp(gun.hedef-gun.v,-1,1)*Math.min(1,ham*.22)+Math.sign(gun.hedef-gun.v)*ham*.004);U.uWet.value=lerp(U.uWet.value,D.islak,Math.min(1,ham*.12));
    if(uzak)DY.dunyaTik(dt,cam,yon);else{E.dolap.rotation.x-=dt*.06;E.dolap.kabin(-E.dolap.rotation.x);E.panoTik(dt);CV.cevreTik(dt,cam)}}
  R.kameraTik(dt||.0001,durdu?0:ham);cam.getWorldDirection(yon);if(!durdu){AR.trafikCiz(cam.position,yon);if(!uzak){I.yayaTik(dt,A,cam.position,yon);I.martiTik(dt,U.uT.value)}F.efektTik(dt)}
  Y.gosterge();X.motorTik(A,!durdu&&!menu&&!A.kilit||yaris());if(window.cizme!==1&&!yok&&!Z.yarisD.yukle/* yükleme kartı ekranı kaplarken arkada çizilmez, dünya daha çabuk kurulur */){const g=kam.sinema?46:58,f=kam.sinema?20:34;golgeKur(kam.sinema?cam.position.x+yon.x*f:A.x+yon.x*f,kam.sinema?cam.position.z+yon.z*f:A.z+yon.z*f,g);ciz(kn===0)}kn++;
  // yavaşlarsa kaliteyi bir kademe düşür (en yavaş onda bir sayılmaz: tek tük takılma kaliteyi düşürmesin)
  if(Z.yarisD.yukle){kt=kL.length=0}/* dünya kurulurken uzayan kareler kaliteyi düşürmesin */
  else if(yok&&!elle){yL.push(ham);if(!--yok){const m=Math.min(...yL.slice(-3));yL.length=0;if(m>.029){sinir=.04;if(ilkK>=0)kaliteKoy(ilkK);ilkK=-1}else kaliteBak(.0333)}}
  else if(!elle&&!document.hidden&&!menu&&!durdu&&!Q.has('k')&&kel<0&&kn>90){kt+=ham;kL.push(ham);if(kt>2.5){kL.sort((a,b)=>a-b);const n=Math.ceil(kL.length*.9);let o=0;for(let i=0;i<n;i++)o+=kL[i]/n;const az=kL[kL.length*.1|0];kt=kL.length=0;kaliteBak(o,az)}}}
/* biraz yavaşsa önce çözünürlük kısılır (yarim), yetmezse ya da çok yavaşsa kademe düşer; kısılan çözünürlük 20 sn rahat giderse bir kez geri açılır.
   Bütün kareler 1/30 sn ise cihaz sınırlıyor olabilir (düşük güç modu): altı kare çizmeden bakılır, yine 1/30 ise kaliteye dokunulmaz.
   en düşük kademe de hızlandırmadıysa kare hızı cihazda sınırlıdır: baştaki kaliteye dön, ancak bundan belirgin yavaşlarsa yeniden düşür */
function kaliteBak(o,az=0){if(o<.0225){sinir=.0225;ilkK=-1;if(!yarim||geriY||o>.0172)rahat=0;else if(++rahat>7){rahat=0;geriY=1;kaliteKoy(kd)}return}
  rahat=0;if(o<=sinir)return;if(az>.029&&o<.0365&&son-yokT>6e4){yokT=son;yok=6;return}if(ilkK<0){ilkK=kd;ilkO=o}if(kd>0){if(!yarim&&o<.03)kaliteKoy(kd,1);else kaliteKoy(kd-1)}else if(ilkK>0&&o>ilkO*.9){sinir=Math.max(.04,o*1.3);kaliteKoy(ilkK);ilkK=-1}else return;ayarYaz()}
const yaris=()=>Z.yarisD.acik&&!Z.yarisD.basla;// yalnız ızgarada, ışıklar sönene kadar (motor sesi için)
let hazir=0,hat=0,dT=0;const dL=[],don=t=>{requestAnimationFrame(don);if(!hazir){dL.push(t-dT);dT=t;return}if(window.dur===1)return;try{kare(Math.max(t,son));hat=0}catch(e){hat++;if(hat===1||hat===41)console.error(e);try{if(hat===40){kam.sinema=null;R.toparla();kurtar()}else if(hat===120)menuAc()}catch(_){}}};requestAnimationFrame(don);
await ilerle(.86,'Son kontroller');const acik=f=>{const g=[];K.sc.traverse(o=>{g.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});return Promise.resolve(f()).finally(()=>{for(const [o,v,c] of g){o.visible=v;o.frustumCulled=c}})};
AR.kalipBirak?.();K.duzenAyir?.();
gunAyar(.95,1);if(K.onDerle)await acik(K.onDerle);await ilerle(.92);menuAc();
// bütün gölgelendiriciler oyun başlamadan derlensin
for(const [v,w] of[[3,1],[.95,0]]){gunAyar(v,1);U.uWet.value=w;for(let i=0;i<2;i++){kare(performance.now(),.016);await ilerle(.93+i*.02)}}
// yarışa ve görevlere kadar gizli duran parçalar da bir kez çizilsin ki ilk göründüklerinde oyun takılmasın
await acik(()=>ciz(1));await ilerle(.98);
{const s=dL.slice(1).sort((a,b)=>a-b),n=s.length;if(n>7&&s[n>>2]>31&&s[n>>1]<36)sinir=.04}// yükleme ekranı bile 1/30 sn'de bir çiziliyorsa cihaz düşük güç modundadır
gunAyar(gun.hedef,1);U.uWet.value=D.islak;hazir=1;await ilerle(1);$('yuk').style.cssText='opacity:0;pointer-events:none';setTimeout(()=>$('yuk').remove(),700);setTimeout(X.sesHazirla,400);// ses döngüleri menü açıkken hesaplanır
if(Q.has('test'))Object.assign(window,{CV,DY,KU,GZ,NS,FZ,HS,EG,K,S,E,R,I,F,X,Y,G,Z,AR,kare,menuAc,A,D,kam,giris,oyna,kaliteKoy,kaliteBak,kalDurum:()=>({kd,yarim,kel,sinir,ilkK,yok,dpr:kalite.dpr})});
