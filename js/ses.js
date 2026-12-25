/* Kayıp Albüm – ses: motor, lastik, rüzgâr, çarpma, şehir, telsiz, müzik.
   Çarpma sesleri ses/*.wav paketinden (Kenney "Impact Sounds", CC0, işlenmiş), gerisi tarayıcıda üretilir; paket inmezse çarpmalar da üretilir */
import {trafik} from './araba.js';
import {U,indir} from './cekirdek.js';
let C=null,ana,muz,muzD,muzK,ef,vurH,yan,G={},sonD,dinA=null;
/* iOS 27'de cihazın okuma sesi, oyunun bütün seslerini sayfa yenilenene kadar susturabiliyor (WebKit 325274): iPad'de sesli telsiz kapalı başlar, ayardan açılır */
const ELMA=/iP(ad|hone|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
export const sesA={muzik:1,ses:1,konus:ELMA?0:1};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),R=(a,b)=>a+Math.random()*(b-a),PI2=Math.PI*2;
let gurT;const gur=()=>{if(!gurT){gurT=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=gurT.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=gurT;s.loop=true;return s};
const kz=(v,h)=>{const g=C.createGain();g.gain.value=v;if(h)g.connect(h);return g},sz=(t,f,q,h)=>{const b=C.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(h);return b};
/* iPad telsiz sesini ancak bir dokunuşun içinde başlatılırsa açar: ilk dokunuşta duyulmayan bir söz söyletilir */
let dilAc=0,saatS=0,saatT=0;const surdur=()=>{if(!C)return;const s=performance.now();if(C.currentTime!==saatS){saatS=C.currentTime;saatT=s}if(C.state!=='running')C.resume().catch(()=>{});else if(s-saatT>900){saatT=s;C.suspend().then(()=>C.resume()).catch(()=>{})}};
/* uygulamadan dönünce ya da arama gelince duran ses, ekrana ilk dokunuşta geri gelsin */
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,surdur,{capture:true,passive:true});

/* ---------- döngü sesleri: açılışta bir kez hesaplanır, başı sonu birleşir ---------- */
/* üreteçler dizi döndürür ve her adımda (yield) durabilir: menü açıkken küçük parçalarla hesaplanır, ilk dokunuşta iş kalmaz */
const SR=32000,tampon=(d,sr=SR)=>{const b=C.createBuffer(1,d.length,sr);b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d);return b};
/* halka biçiminde süzgeç: ikinci turda kaydedilir ki ek yeri duyulmasın */
const suz=(x,tip,f,q,sr=SR)=>{const w=PI2*f/sr,s=Math.sin(w),c=Math.cos(w),al=s/2/q,a0=1+al;let b0,b1,b2;if(tip==='bp'){b0=al/a0;b1=0;b2=-b0}else if(tip==='hp'){b0=(1+c)/2/a0;b1=-(1+c)/a0;b2=b0}else{b0=(1-c)/2/a0;b1=(1-c)/a0;b2=b0}const a1=-2*c/a0,a2=(1-al)/a0,n=x.length,y=new Float32Array(n);let x1=0,x2=0,y1=0,y2=0;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y};
const topla=(n,...L)=>{const o=new Float32Array(n);for(const [y,k] of L)for(let i=0;i<n;i++)o[i]+=y[i]*k;return o},duzey=(d,h)=>{let e=0;for(const v of d)e+=v*v;const k=h/Math.sqrt(e/d.length||1);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*k*.8)/.8;return d},beyaz=n=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return d};
/* [dizi,tip,f,q,güç] listesi: süzer, toplar, düzeyi ayarlar; her süzgeçten sonra durur */
function*karis(n,L,h){const o=new Float32Array(n);for(const [x,tip,f,q,k] of L){const y=tip?suz(x,tip,f,q):x;for(let i=0;i<n;i++)o[i]+=y[i]*k;yield}duzey(o,h);yield;return o}
/* döngü boyunca yumuşak rastgele dalga (0..1) */
const salla=(n,k)=>{const p=[];for(let i=0;i<5;i++)p.push([Math.round(k*(.5+i*.45))||1,Math.random()*7,1/(1+i*.5)]);const o=new Float32Array(n);let m=0;for(const q of p)m+=q[2];const w=i=>{let v=0;for(const [f,a,g] of p)v+=Math.sin(i/n*PI2*f+a)*g;return .5+.5*v/m*1.5};let a=w(0);for(let i=0;i<n;i+=16){const b=w(Math.min(n,i+16)),L=Math.min(16,n-i);for(let j=0;j<L;j++)o[i+j]=a+(b-a)*j/L;a=b}return o};
/* V6 turbo: 90° V, 120° krank: ateşlemeler 90-150-90-150 derece arayla; silindirler arası fark hırıltıyı, egzoz borusu rengi verir */
function*motorDongu(dv,yuk){const cev=120/dv,N=Math.round(.62/cev),n=Math.round(N*cev*SR),x=new Float32Array(n),h=new Float32Array(n),AC=[0,90,240,330,480,570],am=[1,.8,.93,1.06,.76,.9],ta=(yuk?.00042:.0008)*SR,uz=Math.round(ta*9),E1=new Float32Array(uz),E2=new Float32Array(uz);for(let j=0;j<uz;j++){E1[j]=(1-Math.exp(-j/(ta*.12)))*Math.exp(-j/ta);E2[j]=Math.exp(-j/(ta*2.2))}
  for(let c=0;c<N;c++)for(let k=0;k<6;k++){const t0=(c+AC[k]/720+(Math.random()-.5)*.0022)*cev*SR,g=am[k]*(1+(Math.random()-.5)*(yuk?.14:.34));for(let j=0;j<uz;j++){const i=((Math.round(t0)+j)%n+n)%n;x[i]+=g*E1[j];h[i]+=g*E2[j]}}yield;
  const b=beyaz(n);for(let i=0;i<n;i++)b[i]*=h[i];const F=yuk?[[330,1.3,.9],[720,2.2,1],[1350,2.6,.95],[2500,2.8,.8],[4300,2.6,.5]]:[[300,1.2,1.1],[640,2,.9],[1200,2.4,.5],[2300,2.4,.22]],s=yield*karis(n,[...F.map(([f,q,g])=>[x,'bp',f,q,g]),[b,'bp',3400,.8,yuk?.2:.1],[x,'hp',240,.7,.22]],.34);return s}
function*lastikDongu(){const n=SR*1.8|0,o=new Float32Array(n),D1=new Float32Array(2049);for(let i=0;i<2049;i++){const p=i/2048*PI2;D1[i]=Math.sin(p)+.62*Math.sin(2*p+.6)+.42*Math.sin(3*p)+.2*Math.sin(4*p+1)+.1*Math.sin(6*p)}for(const [f0,g] of[[905,1],[1082,.5]]){const m=salla(n,9),m2=salla(n,46),a=salla(n,17);let T=0;const f=new Float32Array(n);for(let i=0;i<n;i++)T+=f[i]=f0*(1+(m[i]-.5)*.1+(m2[i]-.5)*.035)/SR;yield;const k=Math.round(T)/T;let p=0;for(let i=0;i<n;i++){p+=f[i]*k;p-=Math.floor(p);const u=p*2048,j=u|0;o[i]+=g*(.45+.55*a[i])*(D1[j]+(D1[j+1]-D1[j])*(u-j))}yield}return yield*karis(n,[[o,'',0,0,1],[beyaz(n),'bp',2100,.9,1.5],[beyaz(n),'bp',820,1.4,1.2]],.3)}
function*surtmeDongu(){const n=SR*2.1|0,x=beyaz(n),a=salla(n,60),a2=salla(n,13);let g=1,s=0;for(let i=0;i<n;i++){if(s--<0){s=R(8,70);g=Math.pow(Math.random(),2.6)*2}x[i]*=g*(.25+a[i]*a[i]*1.2)*(.4+a2[i])}yield;return yield*karis(n,[...[[610,14,1],[1080,22,1],[1660,26,1.15],[2390,30,1.1],[3310,30,.9],[4650,24,.7]].map(([f,q,k])=>[x,'bp',f,q,k*3.2]),[x,'bp',1900,.7,.75],[x,'hp',4200,.7,.28]],.3)}
function*kumDongu(){const n=SR*1.7|0,x=beyaz(n),y=beyaz(n);let g=1,s=0;for(let i=0;i<n;i++){if(s--<0){s=R(4,90);g=Math.pow(Math.random(),3)*2.4}x[i]*=g}yield;return yield*karis(n,[[x,'bp',1500,.7,1],[x,'bp',480,.8,1.3],[y,'bp',3600,.8,.25]],.3)}
function*denizDongu(){const n=SR*3|0,L=[];for(let i=0;i<3;i++){L.push(beyaz(n));yield}return yield*karis(n,[[L[0],'bp',520,.5,1],[L[1],'bp',1700,.6,.5],[L[2],'hp',4200,.7,.12]],.3)}
function*suDongu(){const n=SR*2|0,x=beyaz(n),a=salla(n,40);for(let i=0;i<n;i++)x[i]*=.5+a[i];yield;return yield*karis(n,[[x,'bp',1100,.6,1],[x,'bp',3800,.7,.7],[x,'bp',420,.9,.5]],.3)}
function*cirDongu(){const n=SR*1.5|0,o=new Float32Array(n);for(const [f,t0,k] of[[4350,.05,1],[4720,.72,.6]])for(let b=0;b<3;b++)for(let i=0;i<.045*SR;i++){const j=Math.floor((t0+b*.062)*SR)+i;if(j<n)o[j]+=k*Math.sin(j/SR*PI2*f)*Math.pow(Math.sin(i/(.045*SR)*Math.PI),2)}return o}
const DL=[...[5600,8300,11600].flatMap(dv=>[1,0].map(y=>['m',()=>motorDongu(dv,y),dv,y])),['l',lastikDongu],['s',surtmeDongu],['k',kumDongu],['d',denizDongu],['f',suDongu],['c',cirDongu],['y',yanki]],DH=[];let ur=null,urI=0,ade=0;
/* menü açılınca oyun.js çağırır; dokunuş erken gelirse kalan adımlar oyun sürerken biter */
export const sesHazirla=()=>{for(const ad in PK)PB[ad]??=indir(new URL('../ses/'+ad+'.wav',import.meta.url),'arrayBuffer').catch(()=>0);if(!ade)ade=setTimeout(adimla)};
function adimla(){const t=performance.now();while(urI<DL.length&&performance.now()-t<2.5){try{ur??=DL[urI][1]();const r=ur.next();if(!r.done)continue;DH.push([DL[urI],r.value])}catch(e){console.warn('ses döngüsü',DL[urI][0],e)}ur=null;urI++}
  if(C&&DH.length)bagla(...DH.shift());const bitti=urI>=DL.length&&!DH.length;if(C&&bitti)G.hazir=1;ade=bitti||!C&&urI>=DL.length?0:setTimeout(adimla,C?12:20)}
const bagla=([ad,,dv,y],d)=>{if(ad==='y'){if(d.sr!==C.sampleRate){DL.push(['y',yanki]);return}const b=C.createBuffer(2,d[0].length,d.sr),c=C.createConvolver();d.forEach((v,k)=>b.getChannelData(k).set(v));c.normalize=false;c.buffer=b;yan.connect(c);c.connect(ef);return}
  const q=dongu(tampon(d),0,ad==='m'?G.mk:ad==='s'?vurH:ef);if(ad==='m'){q.dv=dv;q.y=y;G.m.push(q)}else G[ad]=q};
const dongu=(b,g,h=ef,son)=>{const s=C.createBufferSource();s.buffer=b;s.loop=true;const v=kz(0,h);s.connect(son||v);if(son)son.connect(v);s.start(0,Math.random()*b.duration);return{s,g:v.gain,r:s.playbackRate}};
/* sokak yankısı: karşı cephelerden dönen birkaç erken yansıma ve kısa kuyruk */
function*yanki(){const sr=C?C.sampleRate:48000,n=sr*.85|0,L=[];for(let k=0;k<2;k++){yield;const d=new Float32Array(n);L.push(d);let y=0;for(let i=0;i<n;i++){const t=i/sr;y+=(Math.random()*2-1-y)*(.55-.4*t);d[i]=y*Math.exp(-t*6.2)*.55*Math.min(1,t*30)}for(const [t,g] of[[.031,.5],[.052,-.36],[.083,.3],[.127,-.2],[.18,.14]])for(let i=0;i<60;i++)d[Math.floor((t+k*.0037)*sr)+i]+=g*Math.exp(-i/12)*(Math.random()*1.4-.4)}L.sr=sr;return L}

/* ilk dokunuşta çağrılır */
export function sesBaslat(){if(!dilAc&&sesA.konus&&sesA.ses){dilAc=1;try{const u=new SpeechSynthesisUtterance(' ');u.lang='tr-TR';u.volume=0;speechSynthesis.speak(u)}catch(e){}}if(C){surdur();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;C=new AC();
  // çıkış: sıkıştırıcı + yumuşak tavan; hiçbir an kırpılmaz. 70 Hz altı iPad hoparlöründe duyulmaz, yer kaplamasın
  const kr=C.createWaveShaper(),ke=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);ke[i]=Math.sign(x)*(a<.7?a:.7+.27*Math.tanh((a-.7)/.27))}kr.curve=ke;kr.connect(C.destination);sonD=kr;
  const k=C.createDynamicsCompressor();k.threshold.value=-15;k.knee.value=8;k.ratio.value=10;k.attack.value=.002;k.release.value=.17;k.connect(kr);ana=kz(.8,sz('highpass',70,.7,k));ef=kz(sesA.ses,ana);muzK=kz(1,ana);muzD=kz(1,muzK);muz=kz(sesA.muzik*.56,muzD);
  {/* tablet hoparlörü 280 Hz altını zaten çalamaz: çarpmaların gövdesi orta seslere kalsın */const a=C.createBiquadFilter();a.type='lowshelf';a.frequency.value=280;a.gain.value=-7;a.connect(ef);vurH=kz(1,a)}yan=kz(0);vurH.connect(yan);
  const rs=(f1,q1,g1,h,b)=>{const v=kz(0,h),n=gur();n.connect(sz(b||'lowpass',f1,q1,v));n.start();return v.gain};
  G={hazir:0,rg:rs(520,.5,0,ef),rg2:rs(1150,.6,0,ef,'bandpass'),ug:rs(410,.6,0,ef,'bandpass'),tr:[0,1].map(()=>{const v=kz(0,ef),p=C.createStereoPanner?C.createStereoPanner():null,f=sz('bandpass',800,.7,p||v);if(p)p.connect(v);const n=gur();n.connect(f);n.start();return{g:v.gain,f:f.frequency,p:p?.pan}})};
  // elektrik motoru ve turbo ıslığı
  const osc=(t,f,h)=>{const o=C.createOscillator();o.type=t;o.frequency.value=f;o.connect(h);o.start();return o.frequency};{const g=kz(0,ef);G.ig=g.gain;G.io=osc('sine',2200,g);G.io2=osc('sine',3300,kz(.35,g))}{const g=kz(0,ef);G.eg=g.gain;G.eo=osc('sawtooth',900,sz('bandpass',2600,1.2,g))}
  // döngüler parça parça hesaplanır ki ilk dokunuşta oyun takılmasın
  const mk=kz(0,ef),ms=sz('lowpass',2400,.6,mk),mp=C.createBiquadFilter();mp.type='peaking';mp.frequency.value=2300;mp.Q.value=.8;mp.gain.value=4;mp.connect(ms);G.mg=mk.gain;G.ms=ms.frequency;mk.connect(kz(.08,yan));G.m=[];{const e=C.createBiquadFilter();e.type='peaking';e.frequency.value=430;e.Q.value=.75;e.gain.value=0;e.connect(mp);G.my=e.gain;G.mk=kz(1,e)}G.md=G.mk.gain;// müzik açıkken motor ezgiye yer açar
  sesHazirla();muzikDon();paketAl()}
export const sesDurum=()=>{if(!C)return;ef.gain.setTargetAtTime(sesA.ses,C.currentTime,.05);muz.gain.setTargetAtTime(sesA.muzik*.56,C.currentTime,.2)};
export const sesSus=v=>{if(!C)return;ana.gain.setTargetAtTime(v?0:.8,C.currentTime,.12);(v?C.suspend():C.resume()).catch(()=>{})};
/* deneme sayfası için: bağlam ve son düğüm */
export const sesUc=()=>({C,son:sonD,ana,G,KP});

/* ---------- ses paketi ---------- */
const KP={},PB={},PK={kirilma:{cam1:[0,1.3246],cam2:[1.3366,1.2917],cam3:[2.6404,1.3459],kaza1:[3.9983,1.3964],kaza2:[5.4067,1.387],cl1:[6.8057,0.1261],cl2:[6.9437,0.1275],cl3:[7.0833,0.3],ml1:[7.3953,0.2156],ml2:[7.6229,0.2935],ml3:[7.9283,0.25]},
 carpma:{gv1:[0,0.0809],gv2:[0.0929,0.163],gv3:[0.2679,0.1048],sc1:[0.3847,0.2583],sc2:[0.655,0.1965],sc3:[0.8635,0.3288],tn1:[1.2044,0.1148],tn2:[1.3312,0.0842],tn3:[1.4274,0.0985],dr1:[1.5379,0.95],dr2:[2.4999,0.4921],ah1:[3.004,0.1756],ah2:[3.1916,0.3],ah3:[3.5036,0.1907],ok1:[3.7062,0.1647],ok2:[3.883,0.1493],pl1:[4.0443,0.0767],pl2:[4.133,0.1158],pl3:[4.2608,0.0734],pl4:[4.3463,0.0812],bt1:[4.4395,0.5],bt2:[4.9515,0.5],bt3:[5.4635,0.5],ym1:[5.9755,0.32],ym2:[6.3075,0.32],ym3:[6.6395,0.18],yr1:[6.8315,0.34],yr2:[7.1835,0.28]}};
function paketAl(){for(const ad in PK)PB[ad].then(b=>b||indir(new URL('../ses/'+ad+'.wav',import.meta.url),'arrayBuffer')).then(b=>new Promise((r,x)=>{const p=C.decodeAudioData(b,r,x);p?.catch?.(()=>{})})).then(b=>{for(const k in PK[ad])KP[k]=[b,...PK[ad][k]]}).catch(e=>console.warn('ses paketi inmedi, üretilen sesler kullanılacak:',ad,e))}
/* aynı anda en çok 14 kırpıntı: yenisi daha güçlüyse en zayıfı susturur */
let SG=1;const SES=[];const cl=(L,t,g,hiz=1,o={})=>{g*=SG;const ad=Array.isArray(L)?L[Math.random()*L.length|0]:L,k=KP[ad];if(!k)return 0;const s0=C.currentTime;for(let i=SES.length-1;i>=0;i--)if(SES[i].b<s0)SES.splice(i,1);if(SES.length>=14){let m=0;for(let i=1;i<SES.length;i++)if(SES[i].g<SES[m].g)m=i;if(SES[m].g>g)return 1;const q=SES.splice(m,1)[0];try{q.v.gain.cancelScheduledValues(s0);q.v.gain.setTargetAtTime(0,s0,.012);q.s.stop(s0+.06)}catch(e){}}
  hiz*=R(.94,1.06);const s=C.createBufferSource();s.buffer=k[0];s.playbackRate.value=hiz;const v=kz(g*R(.88,1.08)),sn=Math.min(k[2],o.sn||9);let h=vurH;if(o.lp)h=sz('lowpass',o.lp,.5,vurH);v.connect(h);s.connect(v);s.start(t,k[1],sn);if(o.sn&&o.sn<k[2]||o.uz)v.gain.setTargetAtTime(0,t+sn/hiz*(o.uz||.55),sn/hiz*.13);SES.push({s,v,g,b:t+sn/hiz});return 1};
const GV=['gv1','gv2','gv3'],SC=['sc1','sc2','sc3'],TN=['tn1','tn2','tn3'],AH=['ah1','ah2','ah3'],PL=['pl1','pl2','pl3','pl4'],BT=['bt1','bt2','bt3'],YM=['ym1','ym2'],YR=['yr1','yr2'],CL=['cl1','cl2','cl3'],ML=['ml1','ml2','ml3'],CA=['cam1','cam2','cam3'],KZ=['kaza1','kaza2'];
/* gürültülü an: müzik kısa süre geri çekilir */
const kis=(t,g)=>{const p=muzD.gain;p.cancelScheduledValues(t);p.setTargetAtTime(1-.5*g,t,.012);p.setTargetAtTime(1,t+.22+.3*g,.3)};

/* ---------- her kare: motor, lastik, rüzgâr, şehir ---------- */
/* hedef gerçekten değişince yazılır, eski olaylar ara sıra silinir: Safari her yeni olayda listeyi baştan tarar, uzun oyunda ses takılmasın */
let qT=0;const q=(p,v,s=.04)=>{if(!p||!Number.isFinite(v))return;const e=p._h;if(e!==undefined&&Math.abs(v-e)<=Math.abs(e)*.004+1e-5)return;p._h=v;if((p._n=(p._n||0)+1)>400){p._n=0;p.cancelScheduledValues(0)}p.setTargetAtTime(v,qT,s)};
/* aracın motor sesi: F1'e göre devir perdesi */
const PES={drift:.56,ssedan:.5,luks:.4,spor:.6,cip:.38,pikap:.36,dolmus:.33,kamyon:.24};
/* devir: vites oranı sabittir, bir üst vitese geçince devir (vites-1)/vites katına iner; duran arabada rölanti, kalkışta debriyaj kaçırır */
const devirSes=(A,hz,g)=>{if(A.kilit)return clamp((A.devir-.3)*1.35,0,1)*.8+.2;const vk=A.OL?A.P.vites:8,o=clamp(hz/(A.OL?A.P.vm*1.25:57),0,1)*(vk+.15),n=Math.min(vk,Math.floor(o)+1),r=A.v<-.3?.3+.25*hz/9:o/n;return Math.max(r,n===1?.2+.28*g:.2)+(A.hava?.06:0)};let devS=.2;
let surV=0,surT=-9,fisV=0,fisT=-9,vit=1,blip=0,kes=0,gazS=0,spin=0,birak=9,sonG=0,sonT=0,kusT=5,uzT=14,dalgaF=0;
export const surtme=v=>{surV=clamp(v||0,0,1);if(C)surT=C.currentTime};
/* kırık hidrantın sürekli fışırtısı, istenirse her kare çağrılır (0..1) */
export const suSesi=v=>{fisV=clamp(v||0,0,1);if(C)fisT=C.currentTime};
const patla1=(t,v)=>{pat(t,R(.012,.03),v,'bandpass',R(520,1500),1.1);pat(t,.05,v*.5,'lowpass',420,.7);nota(R(120,170),t,.05,v*.5,'sine',ef,.6)};
export function motorTik(A,ac){dinA=A;if(!C)return;const t=C.currentTime,dt=clamp(t-sonT,0,.1);sonT=t;if(t!==saatS){saatS=t;saatT=performance.now()}qT=t;
  if(t-surT>.12)surV=0;if(t-fisT>.12)fisV=0;if(G.s){q(G.s.g,Math.pow(surV,.8)*.34,.03);q(G.s.r,.8+surV*.42,.08)}if(G.f)q(G.f.g,fisV*.2,.1);
  ortam(A,ac,t,dt);if(!ac){for(const k of['mg','ig','eg','rg','rg2'])q(G[k],0,.12);q(G.l?.g,0,.05);q(G.k?.g,0,.1);return}
  const hz=Math.abs(A.v||0);if(A.vites!==vit){if(A.vites<vit&&hz>4){blip=1;if(Math.random()<.8)patla1(t+.03,.1)}else if(A.vites>vit){kes=t+.042;patla1(t+.012,.12+.06*A.gaz)}vit=A.vites}blip*=Math.exp(-dt*9);
  // gazı bırakınca egzoz çatırdar
  const g=A.gaz||0;const d1=devS;if(sonG>.5&&g<.1&&d1>.5){birak=0;pat(t,.16,.035,'highpass',2600,.7,ef,900)}sonG=g;birak+=dt;if(birak<1.2&&d1>.45&&Math.random()<dt*13*(1.2-birak))patla1(t+R(0,.02),R(.04,.13));
  gazS+=(Math.max(g,blip*.7)-gazS)*Math.min(1,dt*18);devS+=(devirSes(A,hz,g)-devS)*Math.min(1,dt*(blip>.3?34:24));const d=clamp(devS+blip*.07,.2,1.08),ps=PES[A.ad]||1,dv=(3150+d*9050+(A.turbo?260:0))*ps,y=clamp(gazS+(A.hava?.15:0),0,1);
  for(const m of G.m){const u=Math.log(dv/m.dv)/.36,w=Math.max(0,1-Math.abs(m.dv===5600&&u<0||m.dv===11600&&u>0?0:u)),k=Math.sin(w*Math.PI/2);q(m.r,dv/m.dv,.022);q(m.g,k*(m.y?Math.sqrt(y):Math.sqrt(1-y)*.72),.03)}
  q(G.md,t<kes?.16:1,t<kes?.004:.014);q(G.ms,1500+d*2600+y*(2600+d*3600));q(G.mg,(.046+.026*d+.072*y*(.7+.3*d))*(konU?.62:1)*(ps<1?1.5:1),konU?.12:.04);q(G.my,sesA.muzik?-5:0,.3);
  spin+=((.25+.75*y)*d-spin)*Math.min(1,dt*2.6);/* ince ıslık 4 kHz üstüne çıkmaz: uzun düzlükte kulak tırmalamasın */q(G.io,1850+spin*1900,.05);q(G.io2,2790+spin*2850,.05);q(G.ig,(.0016+.0042*spin*spin)*(ps<1?.15:1));const har=A.fren&&hz>6?1:0;q(G.eo,har?240+hz*17:420+hz*21,.05);q(G.eg,A.turbo?.03:har?.012:0,.06);
  const isl=U.uWet.value;if(G.l){const k=A.hava||A.yer!=='yol'?0:clamp((A.kayma-2.4)*.042,0,.2)+(A.fren&&hz>17?.04+.03*Math.min(1,hz/40):0);q(G.l.g,Math.min(.22,k)*(1-isl*.65),.05);q(G.l.r,clamp(.8+hz*.0055+Math.min(.14,A.kayma*.012)+(A.fren?-.06:0),.75,1.25),.06)}
  const v2=Math.pow(hz/57,2);dalgaF+=dt;q(G.rg,clamp(v2*.17,0,.2),.08);q(G.rg2,clamp(v2*(.075+.03*Math.sin(dalgaF*2.3)+.02*Math.sin(dalgaF*5.1)),0,.12)+(A.yer==='yol'&&!A.hava?isl*.05*Math.min(1,hz/30):0),.08);
  if(G.k){q(G.k.g,A.yer==='kum'&&!A.hava?clamp(hz*.02,0,.3):0,.06);q(G.k.r,.75+hz*.012,.1)}}
/* çevre: deniz, uzaktaki trafik, yanından geçen arabalar, kuşlar, gece cırcır böcekleri */
const ykO=[null,null],ykD=new Float64Array(2);// en yakın iki araba; her karede yeniden dizi kurulmaz
function ortam(A,ac,t,dt){const x=A.x||0,z=A.z||0,gc=U.uNight.value,kiyi=clamp((-150-x)/52,0,1),a=ac?1:.55;q(yan.gain,x>-192&&Math.abs(z)<186?.3:.06,.3);
  if(G.d){const w=.5+.5*Math.sin(t*.62)*Math.sin(t*.23+1),w2=.5+.5*Math.sin(t*.41+2);q(G.d.g,(.008+.085*kiyi*kiyi)*(.35+.65*w)*a,.35);q(G.d.r,.82+.26*w2,.4)}q(G.ug,(.046-.024*gc)*(1-.62*kiyi)*(.8+.2*Math.sin(t*.17))*a,.5);if(G.c)q(G.c.g,gc>.6&&x>-190?.011*a:0,.8);
  if(G.tr){const L=trafik.liste||[];const b=ykO,m=ykD;b[0]=b[1]=null;m[0]=m[1]=1e9;for(const o of L){if(o.park||o.gizli)continue;const dx=o.x-x,dz=o.z-z,d=dx*dx+dz*dz;if(d>900)continue;if(d<m[0]){m[1]=m[0];b[1]=b[0];m[0]=d;b[0]=o}else if(d<m[1]){m[1]=d;b[1]=o}}
    for(let i=0;i<2;i++){const o=b[i],T=G.tr[i];if(!o||!ac){q(T.g,0,.12);continue}const d=Math.sqrt(m[i]),r=((T.o===o?T.d:d)??d)-d,yk=dt>0?clamp(r/dt,-60,60):0;T.d=d;T.o=o;const hv=Math.min(1,(Math.abs(o.v??8)+Math.abs(yk)*.45)/26),ic=.4*hv*hv/(1+d*d/30);q(T.g,ic,.05);q(T.f,560+520*hv+yk*7,.06);if(T.p){const s=((o.x-x)*-Math.cos(A.h)+(o.z-z)*Math.sin(A.h))/Math.max(d,3);q(T.p,clamp(s,-1,1)*.75,.06)}}}
  if(!ac)return;kusT-=dt;if(kusT<0){kusT=R(5,13);if(kiyi>.25)F.marti(t,.022+.03*kiyi);else if(gc<.4)otus(t,R(.008,.016))}uzT-=dt;if(uzT<0){uzT=R(18,46);const f=R(330,440),v=R(.006,.012);for(let i=0;i<(Math.random()<.5?2:1);i++)for(const k of[1,1.26])nota(f*k,t+i*.24,.2+R(0,.2),v,'triangle',yan)}}
const otus=(t,v)=>{const f=R(2900,4300),n=2+(Math.random()*4|0);for(let i=0;i<n;i++)nota(f*R(.94,1.08),t+i*R(.09,.15),.07,v,'sine',ef,R(.8,1.35))};
/* tek nota */
function nota(f,t,s,v,tip='triangle',h=ef,kay=0,at=.006){const o=C.createOscillator(),g=C.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);if(kay)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*kay),t+s);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+s);o.connect(g);g.connect(h);o.start(t);o.stop(t+s+.03)}
function pat(t,s,v,tip,f,q,h=ef,f2){const n=gur(),g=C.createGain(),b=sz(tip,f,q,g);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+s);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+s);g.connect(h);n.connect(b);n.start(t,Math.random());n.stop(t+s+.02)}
/* şiddetle açılan parlaklık: hafif dokunuş boğuk, sert çarpma parlak */
const pr=g=>1100+Math.pow(g,1.2)*13000;let alT=-9;
const F={
  yildiz:(t,i=0)=>{const n=[659,784,880,988,1175,1319,1568];nota(n[i%7],t,.28,.16);nota(n[i%7]*2,t+.03,.3,.06)},
  /* yarış bölümü: kapı, azalan süre, sonunculuk uyarısı, sonuçtaki yıldız, geçiş, kupa töreni */
  kapi:t=>{[784,1175].forEach((f,i)=>{nota(f,t+i*.07,.3,.13);nota(f*2,t+i*.07,.22,.04,'sine')});pat(t,.18,.07,'highpass',5200,.8)},
  tik:t=>{nota(1320,t,.06,.09,'square');nota(660,t,.07,.07)},uyari:t=>{for(let i=0;i<2;i++)nota(622,t+i*.16,.12,.1,'square',ef,.92)},gecis:t=>{nota(587,t,.14,.09);nota(880,t+.07,.24,.1)},
  yildizP:(t,i=0)=>{const f=[659,831,988][i%3];nota(f,t,.6,.17);nota(f*2,t,.5,.07,'sine');nota(f*3,t+.02,.3,.025,'sine');nota(130,t,.16,.2,'sine',ef,.5);pat(t,.35,.09,'highpass',6200,.7)},
  toren:t=>{const br=(m,d,s,v)=>{for(const k of[0,-12])nota(hz(m+k),t+d,s,v*(k?.6:1),'sawtooth',ef)},M=[[67,0,.2],[67,.2,.2],[67,.4,.2],[72,.6,.75],[67,1.35,.25],[72,1.6,.3],[76,1.9,.3],[79,2.2,1.1],[76,3.3,.3],[79,3.6,.3],[84,3.9,2.2]];for(const [m,d,s] of M){br(m,d,s*1.25,.075);br(m-(m>71?4:5),d,s*1.2,.04)}for(const d of[0,.6,1.6,2.2,3.3,3.9])for(let i=0;i<(d===3.9?6:2);i++){nota(98,t+d+i*.09,.35,.26,'sine',ef,.55);pat(t+d+i*.09,.14,.1,'lowpass',420,.8)}for(const [n,d] of[[48,.6],[53,1.6],[55,2.2],[60,3.9]])for(const k of[0,7,12,16])nota(hz(n+k),t+d,d===3.9?2.6:1,.03,'sawtooth');for(let i=0;i<14;i++)nota(1568*Math.pow(2,[0,4,7,12][i%4]/12),t+3.9+i*.09,.5,.025,'sine');pat(t+3.9,1.6,.1,'highpass',5200,.5)},
  bul:t=>{[523,659,784,1047,1319].forEach((f,i)=>{nota(f,t+i*.09,.9,.15);nota(f*2,t+i*.09,.7,.04,'sine')})},
  flas:t=>{pat(t,.07,.4,'highpass',3200,.7);pat(t+.09,.05,.28,'highpass',2400,.7)},
  /* oyuncunun çarpması: g = m/sn */
  carp:(t,g=8)=>{const v=clamp(g/25,.08,1);F.metal(t,v);if(v>.22)nota(170,t,.12,v*.3,'triangle',vurH,.5)},
  metal:(t,g=.5)=>{g=clamp(g,.03,1);if(g>.6){kis(t,g);if(cl(KZ,t,.62+.5*g,R(.9,1.06))){cl(YR,t,.5*g,.95);cl(SC,t+.05,.3*g,.8);cl(ML,t+R(.35,.6),.12,1.1);return}}
    else if(cl(GV,t,.16+1.05*g,1.12-.3*g,{lp:pr(g)})){if(g>.12)cl(SC,t+R(.004,.02),.7*g,1.05-.3*g,{lp:pr(g)});if(g>.3){cl(YR,t,.7*g,1);cl(PL,t+R(.03,.08),.3*g,.9);cl(GV,t+R(.05,.11),.45*g,.85);cl(TN,t+R(.1,.24),.2*g,1.3)}return}
    pat(t,.22,g*.7,'lowpass',900,.8,vurH,160);nota(150,t,.2,g*.5,'triangle',vurH,.45);if(g>.3){pat(t+.02,.35,g*.3,'bandpass',3100,3,vurH);for(let i=0;i<4;i++)nota(R(400,1900),t+i*.03,.16,g*.07,'square',vurH,.9)}},
  cam:(t,g=.6)=>{g=clamp(g,.05,1);if(g<.3){if(cl(CL,t,.3+g,1.2)){cl(CA,t+.01,.2+.6*g,1.15,{sn:.5});return}}else if(cl(CA,t,.34+.62*g,1.08-.14*g)){cl(CL,t,.4*g,1);if(g>.7)cl(CA,t+.045,.34*g,.86);return}pat(t,.3,.3*g,'highpass',3000,.7,vurH);for(let i=0;i<12;i++)nota(R(2400,7600),t+Math.pow(Math.random(),1.6)*.7,R(.04,.12),.05*g,'sine',vurH)},
  ahsap:(t,g=.5)=>{/* çatlama: kısa, kuru çıtırtılar */pat(t,.045,.42*g,'bandpass',1250,1.5,vurH);if(g>.35)for(let i=0;i<3+g*4;i++)pat(t+.02+Math.pow(Math.random(),1.5)*.2,R(.008,.022),R(.2,.5)*g,'bandpass',R(1100,3000),2.2,vurH);if(cl(AH,t,.3+.8*g,1.1-.25*g,{lp:pr(g)+1500})){cl(['ok1','ok2'],t+.008,.65*g,.95);if(g>.4)for(let i=0;i<3;i++)cl(i%2?AH:['ok1','ok2'],t+.04+i*R(.04,.09),.42*g*(1-i*.22),R(1.1,1.5));return}pat(t,.09,.4*g,'bandpass',950,1.6,vurH);nota(260,t,.08,.25*g,'triangle',vurH,.6)},
  plastik:(t,g=.5)=>{if(cl(PL,t,.35+.7*g,.85)){cl(PL,t+R(.015,.04),.5*g,.7);if(g>.35){cl(AH,t,.35*g,1.75);cl(PL,t+R(.08,.16),.3*g,1.15)}return}pat(t,.05,.35*g,'bandpass',1500,1.4,vurH);nota(420,t,.05,.16*g,'triangle',vurH,.7)},
  teneke:(t,g=.5)=>{if(cl(TN,t,.35+.75*g,.95)){cl(SC,t+.004,.6*g,1.32);let d=.09;for(let i=0;i<2+g*4;i++){cl(i%2?TN:SC,t+d,.42*g*Math.exp(-i*.45),R(1.05,1.5));d+=R(.07,.15)*(1+i*.12)}return}for(const f of[310,743,1290,2150])nota(f,t,.28,.09*g,'square',vurH,.97)},
  direk:(t,g=.5)=>{cl(GV,t,.3+.6*g,.8)&&cl(['dr1','dr2'],t,.12+.5*g,R(.84,.98),{uz:.3});for(const [f,v,s] of[[236,.12,1.1],[655,.1,.9],[1284,.06,.7],[2120,.035,.5],[3170,.02,.35]])nota(f*R(.985,1.015),t,s*(.6+.5*g),v*(.18+.9*g*g),'sine',vurH,0,.002)},
  beton:(t,g=.5)=>{if(cl(BT,t,.2+.6*g,1.35-.25*g,{lp:pr(g)+2000,uz:.35})){cl(YR,t,.25+.6*g,1.15);pat(t,.05,.5*g,'bandpass',780,.9,vurH,520);pat(t+.01,.17,.42*g,'bandpass',1900,.7,vurH,800);if(g>.4)cl(BT,t+.12,.4*g,1.6);return}pat(t,.2,.5*g,'lowpass',700,.8,vurH,220);pat(t+.03,.3,.16*g,'highpass',2400,.7,vurH)},
  yumusak:(t,g=.5)=>{cl(YM,t,.12+.3*g,2,{lp:3200,uz:.3})||nota(190,t,.12,.3*g,'triangle',vurH,.5);cl(AH,t+.004,.35*g,.85,{lp:1500});pat(t,.08,.75*g,'bandpass',620,.8,vurH,380);pat(t+.01,.24,(.22+.45*g)*g,'bandpass',1700,.6,vurH,640)},
  top:(t,g=.5)=>{cl('ym3',t,.3+.5*g,1.5);nota(460,t,.17,.2+.3*g,'triangle',vurH,.6,.002);nota(860,t,.07,.05+.06*g,'sine',vurH,.8,.001)},
  alarm:t=>{if(t-alT<4)return;alT=t;const o=C.createOscillator(),g=kz(0),b=sz('bandpass',1500,.8,g);o.type='square';for(let i=0;i<12;i++){o.frequency.setValueAtTime(i%2?760:1080,t+i*.25);g.gain.setValueAtTime(.05*(1-i*.045),t+i*.25);g.gain.setValueAtTime(.0,t+i*.25+.23)}o.connect(b);g.connect(vurH);o.start(t);o.stop(t+3.05)},
  su:(t,g=.8)=>{F.metal(t,.3*g+.1);const n=gur(),v=kz(0,vurH),b=sz('bandpass',900,.6,v);b.frequency.setValueAtTime(700,t);b.frequency.exponentialRampToValueAtTime(3200,t+.35);b.frequency.exponentialRampToValueAtTime(1500,t+1.8);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.34*g,t+.06);v.gain.setTargetAtTime(0,t+.5,.5);n.connect(b);n.start(t,Math.random());n.stop(t+2.6)},
  dusme:(t,g=.3)=>{const k=Math.random();cl(k<.4?PL:k<.7?TN:['ok1','ok2'],t,.12+.4*g,R(1,1.4))||pat(t,.04,.2*g,'bandpass',1300,1.4,vurH);if(g>.3)cl(PL,t+R(.06,.13),.16*g,1.3)},
  korna:(t,g=1)=>{for(const f of[392,494])nota(f,t,.32,.07*g,'square',vurH)},kornam:t=>{for(const f of[466,587,698])nota(f,t,.4,.07,'sawtooth')},
  vites:t=>{pat(t,.03,.05,'bandpass',2100,1.5)},
  telsiz:t=>{nota(1250,t,.07,.05,'square');nota(1650,t+.08,.07,.05,'square');pat(t+.02,.2,.05,'bandpass',2600,1)},
  tus:t=>nota(740,t,.09,.1),geri:t=>nota(440,t,.12,.09),isikK:t=>nota(440,t,.22,.2,'square'),isikS:t=>{nota(880,t,.6,.2,'square');pat(t,.4,.1,'highpass',2000,.5)},
  ruzgar:t=>pat(t,4.2,.42,'bandpass',340,.7,ef,1300),zafer:t=>{[[523,0],[523,.14],[523,.28],[698,.42],[880,.7],[784,.98],[880,1.12],[1047,1.3]].forEach(([f,d])=>{for(const k of[1,1.25,1.5])nota(f*k,t+d,.42,.07,'sawtooth')})},
  seyirci:t=>{pat(t,3.4,.3,'bandpass',1050,.8);pat(t+.25,2.8,.2,'bandpass',1700,1.1);for(let i=0;i<16;i++)nota(560+Math.random()*640,t+Math.random()*1.7,.3,.014,'sawtooth',ef,1.3)},
  fisek:(t,v=.5)=>{pat(t,.9,v*.55,'lowpass',620,.6,vurH,90);nota(110,t,.4,v*.5,'triangle',vurH,.5);for(let i=0;i<9;i++)pat(t+.35+Math.random()*.8,.04,v*.16,'highpass',4000,1)},
  /* martı: gırtlaktan gelen, inip çıkan çığlık */
  marti:(t,v=.05)=>{const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const a=t+i*R(.26,.34),f=R(1150,1330)*(1-i*.03),o=C.createOscillator(),g=kz(0),b=sz('bandpass',2300,1.1,g);o.type='sawtooth';o.frequency.setValueAtTime(f*.72,a);o.frequency.linearRampToValueAtTime(f*1.18,a+.07);o.frequency.exponentialRampToValueAtTime(f*.66,a+.27);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*1.7,a+.04);g.gain.exponentialRampToValueAtTime(.0006,a+.29);o.connect(b);g.connect(ef);g.connect(yan);o.start(a);o.stop(a+.31)}},
  zipla:t=>nota(220,t,.6,.13,'triangle',ef,3),in:(t,g=6)=>{const v=clamp(g/14,.15,.8);cl(YR,t,.5+.6*v,.9);cl(GV,t+.01,.35*v+.1,.75,{lp:3500});cl(PL,t+.03,.3*v,.8);nota(150,t,.16,v*.4,'triangle',vurH,.5);pat(t,.14,.2*v,'lowpass',900,.6,vurH)},
  can:t=>{for(const [m,v] of[[1,.2],[2.01,.11],[2.76,.08],[5.4,.03]])nota(330*m,t,3.6,v,'sine')},isik:(t,i=0)=>{[0,4,7,12].forEach((n,k)=>nota(523*Math.pow(2,(n+i*2)/12),t+k*.08,1.1,.11,'triangle'))},say:t=>nota(988,t,.1,.13,'square'),dus:t=>nota(700,t,.7,.1,'triangle',ef,.35)};
/* aynı ses 45 ms içinde yeniden gelirse ancak daha güçlüyse çalınır (çok temaslı çarpışmalar) */
const SIN={},sinir=new Set(['metal','carp','cam','ahsap','plastik','teneke','direk','beton','yumusak','top','dusme']);
/* gerecin ağırlığı ve rengi: [güç, tiz raf Hz, dB, orta tepe Hz, dB]; ağır saç gürültülü, top ve minder hafif */
const TR={metal:[1,1300,8],carp:[1,1300,8],cam:[.8,5200,-6],ahsap:[.75,2600,4,950,13],plastik:[.42,3000,3,1500,4],teneke:[.62,2400,4],direk:[.75,2400,3],beton:[.8,2000,3],yumusak:[.42,3000,-3],top:[.36,3000,-3,520,7],dusme:[.36,3000,2,900,5]};
/* seslerin geldiği yön: oyuncunun sağı +, solu − */
const yonu=(x,z)=>{const A=dinA;if(!A)return 0;const dx=x-A.x,dz=z-A.z;return clamp((-dx*Math.cos(A.h)+dz*Math.sin(A.h))/Math.max(5,Math.hypot(dx,dz)),-1,1)*.75};
/* x,z verilirse ses o yönden gelir */
export function cal(ad,p,gec=0,x,z){if(!C||!sesA.ses)return;const t=C.currentTime+gec;if(sinir.has(ad)){const s=SIN[ad];if(s&&t-s[0]<.045&&(p??.5)<=s[1]*1.25)return;SIN[ad]=[t,p??.5];SG=Math.pow(clamp(ad==='carp'?(p??8)/25:p??.5,.03,1),.65)}else SG=1;
  const q=TR[ad],yo=x===undefined||!C.createStereoPanner?0:yonu(x,z),as=vurH;if(q||yo){let h=as;if(yo){h=C.createStereoPanner();h.pan.value=yo;h.connect(as)}if(q){const g=clamp(ad==='carp'?(p??8)/25:p??.5,.03,1);h=kz(q[0]*Math.pow(g,.5),h);const raf=C.createBiquadFilter();raf.type='highshelf';raf.frequency.value=q[1];raf.gain.value=q[2];raf.connect(h);h=raf;if(q[3]){const o=C.createBiquadFilter();o.type='peaking';o.frequency.value=q[3];o.Q.value=.9;o.gain.value=q[4];o.connect(h);h=o}}vurH=h}
  try{F[ad]?.(t,p)}catch(e){}finally{vurH=as}}

/* ---------- müzik ---------- */
const hz=m=>440*Math.pow(2,(m-69)/12),TH={
  gezi:{b:104,ak:[[48,60,64,67,71],[45,57,60,64,67],[41,57,60,64,65],[43,59,62,65,67]],bas:[0,3,6,8,11,14],arp:[4,2,3,1,4,3,2,1],k:[0,8,10],s:[4,12],h:2,v:1},
  yaris:{b:150,ak:[[45,57,60,64,69],[41,57,60,65,69],[48,55,60,64,67],[43,55,59,62,67]],bas:[0,2,4,6,8,10,12,14],arp:[1,2,3,4,3,2,4,3],k:[0,4,8,12],s:[4,12],h:1,v:1.1},
  gece:{b:88,ak:[[45,57,60,64,71],[41,57,60,64,69],[48,55,60,64,71],[43,55,59,62,69]],bas:[0,7,8,14],arp:[4,0,3,0,2,0,3,1],k:[0,10],s:[8],h:4,v:.95},
  /* yarış bölümünün temaları; mel: iki dörtlükte bir duyulan ezgi [adım, nota, uzunluk] */
  yaris2:{b:144,ak:[[50,57,62,65,69],[46,58,62,65,70],[53,60,65,69,72],[48,60,64,67,72]],bas:[0,3,4,6,8,11,12,14],arp:[4,2,3,1,4,2,3,4],k:[0,4,8,12],s:[4,12],h:1,v:1,mel:[[0,74,4],[4,77,2],[6,76,2],[8,74,4],[12,69,4],[16,70,4],[20,74,4],[24,77,6],[30,76,2],[32,77,4],[36,76,2],[38,74,2],[40,72,4],[44,69,4],[48,67,4],[52,72,4],[56,76,6],[62,74,2]]},
  yaris3:{b:156,ak:[[52,59,64,67,71],[48,60,64,67,72],[45,57,60,64,69],[47,59,63,66,71]],bas:[0,2,3,6,8,10,11,14],arp:[4,3,2,4,3,2,4,1],k:[0,4,8,12],s:[4,12,15],h:1,v:1,mel:[[0,76,3],[3,79,3],[6,83,4],[10,81,2],[12,79,4],[16,76,6],[22,74,2],[24,72,4],[28,74,4],[32,72,3],[35,76,3],[38,81,6],[44,79,2],[46,76,2],[48,75,4],[52,78,4],[56,83,7]]},
  yaris4:{b:162,ak:[[45,57,60,64,69],[45,57,60,65,69],[43,55,59,62,67],[44,56,59,64,68]],bas:[0,2,4,6,8,10,12,14,15],arp:[4,4,3,4,2,4,3,1],k:[0,4,8,10,12],s:[4,12],h:1,v:1,mel:[[0,81,6],[6,79,2],[8,76,4],[12,72,4],[16,77,6],[22,76,2],[24,74,4],[28,77,4],[32,79,6],[38,77,2],[40,74,4],[44,71,4],[48,76,4],[52,80,4],[56,83,7]]},
  final:{b:112,ak:[[48,60,64,67,72],[48,60,64,67,72],[41,57,60,65,69],[43,55,59,62,67]],bas:[0,4,8,12],arp:0,k:[0,8],s:[4,12],h:2,v:1}};
// Jingle Bells (1857, telifsiz): [adım, nota, uzunluk]
const ME=[[0,76,3],[4,76,3],[8,76,7],[16,76,3],[20,76,3],[24,76,7],[32,76,3],[36,79,3],[40,72,5],[46,74,1],[48,76,14],[64,77,3],[68,77,3],[72,77,5],[78,77,1],[80,77,3],[84,76,3],[88,76,3],[92,76,1],[94,76,1],[96,76,3],[100,74,3],[104,74,3],[108,76,3],[112,74,7],[120,79,7],[128,76,3],[132,76,3],[136,76,7],[144,76,3],[148,76,3],[152,76,7],[160,76,3],[164,79,3],[168,72,5],[174,74,1],[176,76,14],[192,77,3],[196,77,3],[200,77,5],[206,77,1],[208,77,3],[212,76,3],[216,76,3],[220,76,1],[222,76,1],[224,79,3],[228,79,3],[232,77,3],[236,74,3],[240,72,14]],MA=[0,0,0,0,2,0,3,3,0,0,0,0,2,0,3,0];
let tema='gezi',ist=null,ad=0,sonraki=0,sayac=null;
export const muzik=t=>{if(t===tema&&!ist)return;ist=t};
function adim(t,n){const M=TH[tema],yr=tema.startsWith('yaris'),q=n%16,br=Math.floor(n/16),fn=tema==='final',A=fn?M.ak[MA[br%16]]:M.ak[br%4],s=60/M.b/4,v=M.v;
  if(q===0){const g=C.createGain(),f=sz('lowpass',yr?1500:950,.6,g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*v,t+s*3);g.gain.setValueAtTime(.05*v,t+s*12);g.gain.linearRampToValueAtTime(0,t+s*17);g.connect(muz);for(const m of A.slice(1))for(const d of[-.06,.06]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=hz(m+d);o.connect(f);o.start(t);o.stop(t+s*17.2)}}
  if(M.bas.includes(q)){const g=C.createGain(),f=sz('lowpass',yr?620:420,1.6,g),o=C.createOscillator(),u=s*(yr?1.6:2.6);o.type='sawtooth';o.frequency.value=hz(A[0]-(q%8===6?-12:0)-(tema==='gezi'?12:12));g.gain.setValueAtTime(.3*v,t);g.gain.exponentialRampToValueAtTime(.001,t+u);o.connect(f);g.connect(muz);o.start(t);o.stop(t+u+.02)}
  if(M.mel&&br%8>3){const w=n%64;for(const [a,m,L] of M.mel)if(a===w){nota(hz(m),t,s*(L+1.4),.075*v,'square',muz);nota(hz(m-12),t,s*(L+1),.05*v,'sawtooth',muz)}}
  if(M.arp&&q%2===0){const k=M.arp[(q/2+br*3)%8];if(k)nota(hz(A[k]+12),t,s*3.4,.07*v,'triangle',muz)}
  if(fn){const w=n%256;for(const [a,m,L] of ME)if(a===w){nota(hz(m),t,s*(L+1.6),.17,'triangle',muz);nota(hz(m+12),t,s*(L+1),.05,'sine',muz)}if(q%2===0)pat(t,.05,.05,'highpass',7200,2,muz)}
  if(M.k.includes(q))nota(130,t,.24,.62*v,'sine',muz,.33,.002);if(M.s.includes(q)){pat(t,.16,.2*v,'highpass',1500,.6,muz);nota(190,t,.1,.13*v,'triangle',muz,.6)}if(q%M.h===0)pat(t,q%4===2?.08:.035,.055*v,'highpass',7800,.8,muz)}
function muzikDon(){sonraki=C.currentTime+.1;sayac=setInterval(()=>{if(C.state!=='running')return;if(sonraki<C.currentTime-.3)sonraki=C.currentTime+.05;while(sonraki<C.currentTime+.22){if(ist&&ad%16===0){tema=ist;ist=null;ad=0}if(sesA.muzik)try{adim(sonraki,ad)}catch(e){}ad++;sonraki+=60/TH[tema].b/4}},60)}

/* ---------- telsizi sesli okuma: cihazda Türkçe ses varsa ---------- */
let tr=null,sonU=null;const bul=()=>{try{tr=speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang))||null}catch(e){}};try{bul();speechSynthesis.onvoiceschanged=bul}catch(e){}
/* telsizde biri konuşurken müzik iyice, motor biraz geri çekilir; yalnız yazı varsa müzik kısa süre hafifçe */
let konU=0,konZ=0;const geriCek=(k,sn,motor)=>{clearTimeout(konZ);konU=motor;if(!C)return;muzK.gain.cancelScheduledValues(0);muzK.gain.setTargetAtTime(k,C.currentTime,.09);konZ=setTimeout(birakKon,sn*1000)},birakKon=()=>{clearTimeout(konZ);konU=0;if(C){muzK.gain.cancelScheduledValues(0);muzK.gain.setTargetAtTime(1,C.currentTime,.45)}};
export function konus(m,tiz=1){if(!tr)bul();const s=m.length*.072+1.5;if(!sesA.konus||!sesA.ses||!tr){geriCek(.55,Math.min(3.2,s*.6),0);return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m.replace(/[„“”"]/g,''));geriCek(.28,s*1.5,1);u.onend=u.onerror=()=>{if(u===sonU)birakKon()};sonU=u;u.voice=tr;u.lang='tr-TR';u.pitch=tiz;u.rate=1.04;u.volume=1;speechSynthesis.speak(u)}catch(e){}}
export const konusSus=()=>{sonU=null;birakKon();try{speechSynthesis.cancel()}catch(e){}};
