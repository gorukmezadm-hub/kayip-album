/* Kayıp Albüm – insanlar: gerçek insan modelleri yüklenir (insan-yeni.js); inmezse eski, koddan üretilen yayalar (insan-eski.js) kullanılır.
   Dışa açılanlar: yayalar, kisiKoy(o), grup(x,z,n,r,o), yayaMesh, yayaTik(dt,A,K,yon), marti, martiTik, martiMesh
   kacir(x,z,r)       kaza yeri: r metre içindekiler döner, geri çekilir, bazıları fotoğraf çeker ya da telefon eder
   kacin(x,z,vx,vz,r) her kare çağrılabilir: savrulan bir cismin (araba, varil) önünden çekilsinler
   surucuKoy({x,z,h,x0,z0,...}) → kişi; arabasının yanında kızgın konuşur / telefon eder (x0,z0: indiği kapı); surucuSil(o)
   otur(b,o)          b: esya.js bank dizisindeki [x,y,z,ry]; banka birini oturtur */
export {marti,martiTik,martiMesh} from './insan-marti.js';
const YEREL=['127.0.0.1','localhost'].includes(location.hostname),bos=()=>{};let M=null,dur={iptal:0};
try{if(YEREL&&new URLSearchParams(location.search).has('eskiinsan'))throw new Error('deneme');
  M=await Promise.race([import('./insan-yeni.js').then(async m=>{await m.kur(dur);return m}),new Promise((_,x)=>setTimeout(()=>x(new Error('süre doldu')),45000))])}
catch(e){dur.iptal=1;console.warn('insan modelleri açılamadı, eski yayalar kullanılıyor:',e?.message);M=await import('./insan-eski.js')}
export const yeni=!!M.kur,yayalar=M.yayalar,kisiKoy=M.kisiKoy,grup=M.grup,yayaMesh=M.yayaMesh,yayaTik=M.yayaTik,
  kacir=M.kacir||bos,kacin=M.kacin||bos,otur=M.otur||bos,surucuKoy=M.surucuKoy||(o=>M.kisiKoy({...o,cocuk:false,poz:3})),
  surucuSil=M.surucuSil||(o=>{const i=M.yayalar.indexOf(o);if(i>=0)M.yayalar.splice(i,1)}),insanDurum=M.insanDurum||bos,seyirciKoy=M.seyirciKoy||bos;
