/* Kayıp Albüm – Yılbaşı Grand Prix'si: pist, bariyerler, üç rakip, sıralama */
import {T,PI,$,clamp,lerp,sst,cvs,tex,mal,sc,cam,U,gun,gunAyar,onDerle,duzenAyir,ciz,golgeKur} from './cekirdek.js';
import {RD,KY,Yigin} from './sehir.js';
import {f1Yap} from './araba.js';
import {A,ayar,koy,ekKutu,trafikAc,carpArac,aci,kam,kamKaris,yerAyar,YERK,zemin,yereBas} from './surus.js';
import {konfeti,duman} from './efekt.js';
import {cal} from './ses.js';
import {Cisim,ekle,kinKoy,dinle} from './fizik.js';
import {pistAl,RAKIP,KURAL,KOLAY,SEVIYE} from './pistler.js';
import {dunyaAc,dunyaKapat,dunyaG} from './dunya.js';
import {DN,zeminY} from './sehir.js';
import {susKur,susTik,susKapat} from './pist-sus.js';
import * as SUS from './pist-sus.js';

/* ---------- etkin pist: hikâyedeki yarış ve yarış bölümü aynı motoru kullanır ---------- */
/* hikâyenin ve serbest sürüşün yarışı */
export const GP={ad:'Yılbaşı Grand Prix’si',pist:'gp',tur:2,kural:'tur',rakip:[['KASIRGA',.955],['RÜZGÂR',.925],['KUTUP',.9]],bant:1,hikaye:1};
export let P=pistAl('gp'),Y=GP;
export const cizgi=s=>P.cizgi(s);

/* ---------- bariyerler ---------- */
/* cadde pistlerinde yol dışına açılan kavşak kollarını kapatan bariyerler ve köşe okları; her pistinki ilk yarışında kurulur */
const BR={};let bar=null;
function bariyer(P){if(BR[P.id]){P.kol=BR[P.id].kol;return BR[P.id]}const KO=P.t.KO||[],n=KO.length,kap=P.kap,kutu=[],kol=[];const Y=new Yigin(),dug=(x,z)=>[x,z].map(v=>Math.round((v+180)/72))/* açık yolun ucu kavşakta olmayabilir */,yol=new Set,DV=[[1,0],[0,1],[-1,0],[0,-1]],kos={},dgm=[];
 KO.forEach((p,i)=>{if(!kap&&i>n-2)return;const b=KO[(i+1)%n];let [x,z]=dug(...p);const [X,Z]=dug(...b),dx=Math.sign(X-x),dz=Math.sign(Z-z);while(x!==X||z!==Z){dgm.push([x,z]);yol.add([x,z,x+dx,z+dz].join());yol.add([x+dx,z+dz,x,z].join());x+=dx;z+=dz}if(!kap&&!i)return;const c=KO[(i+n-1)%n],q=dug(...c),o=dug(...p);kos[o.join()]=[[Math.sign(o[0]-q[0]),Math.sign(o[1]-q[1])],[dx,dz]]});
 /* kaldırım ağzı: yayanın geçeceği dar aralık kalır, araba geçemez (hikâyenin pistinde yok) */
 const kanat=(x,z,dx,dz)=>{if(P.id==='gp')return;for(const e of[-1,1])for(const [a,b,c] of[[9.9,1.94,'#e3132c'],[12.95,.9,'#f6f3ec']]){const X=x+(dx?0:e*a),Z=z+(dx?e*a:0);Y.kutu(X,.5+KY,Z,dx?.55:b,1,dx?b:.55,c);Y.kutu(X,.12+KY,Z,dx?.95:b,.24,dx?b:.95,'#2b2838');kutu.push([X-(dx?.5:b/2),Z-(dx?b/2:.5),X+(dx?.5:b/2),Z+(dx?b/2:.5),2.5])}};
 const ok=[];for(const [i,j] of dgm)for(const [dx,dz] of DV){const a=i+dx,b=j+dz,ko=kos[i+','+j],duz=ko&&ko[0][0]===dx&&ko[0][1]===dz,var2=a>=0&&a<6&&b>=0&&b<6;if(yol.has([i,j,a,b].join())||!var2&&!duz)continue;const m=var2?13.5:10.4,x=RD[i]+dx*m,z=RD[j]+dz*m;for(let k=-4;k<=4;k++){const X=x+(dx?0:k*1.98),Z=z+(dx?k*1.98:0),c=(k+4)%2?'#e3132c':'#f6f3ec';Y.kutu(X,.5+(var2?0:KY),Z,dx?.55:1.94,1,dx?1.94:.55,c);Y.kutu(X,.12+(var2?0:KY),Z,dx?.95:1.94,.24,dx?1.94:.95,'#2b2838')}
   kutu.push([x-(dx?.5:9),z-(dx?9:.5),x+(dx?.5:9),z+(dx?9:.5),2.5]);if(var2){kol.push([x,z,dx,dz,duz?1:0]);kanat(x,z,dx,dz)}if(duz){const s=ko[1][0]*-dz+ko[1][1]*dx;ok.push([x-dx*.4,z-dz*.4,Math.atan2(-dx,-dz),s])}}
 // parkurun kendi setleri (pist-sehir.js: bar)
 for(const [x,z,yn,boy] of P.t.bar||[]){const n=Math.max(2,Math.round(boy/1.98)),a=boy/n,y0=zeminY(x,z);for(let k=0;k<n;k++){const q=(k+.5)*a-boy/2,X=x+(yn?0:q),Z=z+(yn?q:0);Y.kutu(X,.5+y0,Z,yn?.55:a-.04,1,yn?a-.04:.55,k%2?'#e3132c':'#f6f3ec');Y.kutu(X,.12+y0,Z,yn?.95:a-.04,.24,yn?a-.04:.95,'#2b2838')}kutu.push([x-(yn?.5:boy/2),z-(yn?boy/2:.5),x+(yn?.5:boy/2),z+(yn?boy/2:.5),2.5]);if(yn&&Math.abs(boy-17)<.1&&x>-172){kol.push([x,z,1,0,0]);kanat(x,z,1,0)}}
 const g=Y.yapGeo(),t=tex(cvs(512,160,x=>{x.fillStyle='#12101c';x.fillRect(0,0,512,160);x.fillStyle='#ffb30f';for(let i=0;i<4;i++){const a=22+i*124;x.beginPath();x.moveTo(a,20);x.lineTo(a+44,20);x.lineTo(a+100,80);x.lineTo(a+44,140);x.lineTo(a,140);x.lineTo(a+56,80);x.fill()}}));
 const bar=new T.Group;const m=new T.Mesh(g,mal({vertexColors:true,roughness:.5}));m.castShadow=m.receiveShadow=true;bar.add(m);const om=mal({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:1.1,roughness:.6});for(const [x,z,ry,s] of ok){const p=new T.PlaneGeometry(9.6,3),u=p.attributes.uv;if(s<0)for(let i=0;i<4;i++)u.setX(i,1-u.getX(i));const o=new T.Mesh(p,om);o.position.set(x,2.9,z);o.rotation.y=ry;bar.add(o)}bar.visible=false;sc.add(bar);/* kol: kapatılan sokak ağızları, süsler (pist-sus.js) buradan okur */P.kol=kol;return BR[P.id]={g:bar,kutu,kol}}

/* ---------- rakipler ---------- */
/* rakip arabaları adıyla bir kez kurulur (rakipYap açılışta üçünü hazırlar, ötekiler ilk yarışlarında), yarışta kullanılanlar "rakipler" dizisindedir */
export const rakipler=[];const GAR={};
function rakipAl(ad){if(GAR[ad])return GAR[ad];const [no,r,c]=RAKIP[ad],m=f1Yap(r,ad,no,0);m.visible=false;return GAR[ad]={ad,c,k:.9,m,ci:0,g:ekle(new Cisim({x:0,y:.5,z:-400,h:0,hx:.95,hy:.42,hz:2.7,m:1400,kin:2,oyuncusuz:1,yok:1,sek:.15})),s:0,v:0,o:0,ho:0,x:0,y:0,z:-400,h:0,dir:0,bitti:0,elen:0}}
export function rakipYap(L=GP.rakip){rakipler.length=0;for(const [ad,k] of L){const r=rakipAl(ad);r.k=k;rakipler.push(r)}}
/* rakip, yola savrulmuş bir arabaya çarparsa hızı düşer, burnu ezilir */
dinle.push((a,b,g)=>{if(!b||g<3||a.kin!==2&&b.kin!==2)return;const q=a.kin===2?b:a;if(q.m<200)return;for(const r of rakipler)if(r.g===a||r.g===b){r.v*=1-Math.min(.45,g*.02);r.dur=.5;r.ci=Math.min(1,r.ci+g*.012);r.m.hasar?.(r.ci*.7,r.ci*.5,r.ci*.4,r.ci*.4,r.ci)}});
/* kalan, kapi: zamana karşı; elT: sıradaki elemeye kalan saniye; elen: elenen rakip sayısı; kaldi: süre bitti ya da oyuncu elendi
   sure0, ek, ele: bu yarışın başlangıç süresi, kapı başına ek süre, iki eleme arası (sn); gec: yarış bittikten sonra da işleyen saat
   kayip: bu yarış arka arkaya kaç kez kazanılamadı (yarisKur(y,{kayip}) ile verilir, yarış bitince güncellenir: kazanınca 0, kazanamayınca +1); her kayıpta rakipler biraz yavaşlar, süre uzar */
export const yarisD={acik:0,basla:0,tur:-1,i:0,yer:4,sure:0,ters:0,bitti:0,s:0,yav:.2,kalan:0,kapi:0,kapiT:0,elT:0,elen:0,kaldi:0,sure0:0,ek:0,ele:0,gec:0,kayip:0,yavas:0};
export const olay=[];// f(ad,o): 'kapi' {no,ek}, 'elendi' {r}|{ben:1}, 'uyari' {sn} (elemeye 5 sn kala oyuncu sonuncu), 'bitti' {yer,kaldi} (yarış bölümü dinler)
const de=(ad,o)=>{for(const f of olay)f(ad,o)};
const IZG=[[-8,2.7],[-16,-2.7],[-24,2.7],[-32,-2.7],[-40,2.7],[-48,-2.7]];
export const kapilar=[];// zamana karşı: kapıların s değerleri
/* y: pistler.js'teki yarış; verilmezse hikâyenin yarışı. Dünya gerekiyorsa önce await yarisHazirla(y). o.kayip: önceki arka arkaya kayıplar (verilmezse bu oturumda sayılan) */
const kayiplar=new Map;
/* yarış bölümünde yolun o günkü tutuşu (ıslak, kar, kum) ölçülür; yarış çizgisi, oklar, süreler ve eleme aralığı buna göre hesaplanır */
function kosul(y,o){const D=yarisD,N=P.N,tu=new Float32Array(N),vm=new Float32Array(N),w=1-(y.islak||0)*.1;let k=null;for(let i=0;i<N;i++){if(!k||!(i%5))k=zemin(P.PX[i],P.PZ[i]);const q=YERK[k]||YERK.yol;tu[i]=q.tut*(k==='yol'?w:1);vm[i]=q.vm-1}
  P.hizKur(i=>tu[i],i=>vm[i]);P.ideal(i=>tu[i],i=>vm[i]);const g=k=>KOLAY.sure*Math.min(k,KOLAY.enK);D.kayip=o?.kayip??kayiplar.get(y)??0;D.yavas=Math.min(D.kayip,KOLAY.enK)*KOLAY.yav;
  const T=P.TT*y.tur;if(y.kural==='zaman'){const top=T*(y.zk||1.4)*(1+g(D.kayip)),n=y.kapi||6;D.ek=Math.max(2,Math.round(top/(n+2.2)));D.sure0=Math.max(8,Math.round(top-D.ek*n));y.sure=D.sure0;y.ek=D.ek;/* yıldız sınırları tam saniyedir ve kayıpla değişmez; kartta yazan sayı pistler.js'teki y3/y2'dir, bununla aynı olmalı */y.y3=Math.round(T*(y.zk||1.4)*(y.k3??.2));y.y2=Math.round(T*(y.zk||1.4)*(y.k2??.1))}else D.ek=D.sure0=0;
  if(y.kural==='eleme')y.ele=D.ele=Math.max(12,Math.round(P.TT*(y.elk||.8)));else D.ele=0}
export async function yarisHazirla(y,ara=()=>new Promise(r=>setTimeout(r,0))){await dunyaAc(pistAl(y.pist),y,ara);await ara();for(const [ad] of y.rakip||[])if(!GAR[ad]){rakipAl(ad);await ara()}
  /* ışıklar yanınca hiçbir şey ilk kez derlenmesin, ekran kartına ilk kez yüklenmesin: yarış yükleme yazısının arkasında kurulur, gölgelendiriciler derlenir, her parça bir kez çizilir */
  yarisKur(y);yarisD.acik=0;yarisD.hazirlik=1;await ara();if(gun.v!==y.saat)gunAyar(gun.hedef=y.saat,1);U.uWet.value=y.islak||0;duzenAyir();const G=[];
  const f=()=>{for(const g of [dunyaG(),bar,...rakipler.map(r=>r.m),...susG()])g?.traverse(o=>{G.push([o,o.visible,o.frustumCulled]);if(o.name!=='gizli')o.visible=true;o.frustumCulled=false})};
  try{f();await onDerle();const n=yarisHazirla.kare||2;for(let i=0;i<n;i++){const p=cizgi(yarisD.s);cam.position.set(p.x-Math.sin(p.h)*8,A.y+2.6,p.z-Math.cos(p.h)*8);cam.lookAt(p.x,A.y+1,p.z);cam.updateProjectionMatrix();golgeKur(p.x,p.z,58);if(window.cizme!==1)ciz(i?0:1);await ara()}}catch(e){console.warn('yarış hazırlığı',e)}
  for(let i=G.length-1;i>=0;i--){const [o,v,c]=G[i];o.visible=v;o.frustumCulled=c}yarisD.hazirlik=0}
/* yarış süslerinin sahnedeki grupları (pist-sus.js verirse) */
const susG=()=>SUS.susGrup?.()||[];
export function yarisKur(y=GP,o){const D=yarisD;Y=y;P=pistAl(y.pist);if(y.hikaye&&DN.y)dunyaKapat();if(bar)bar.visible=false;/* Kolay sürüşte ilk yarış da kazanılabilsin */if(y.hikaye&&ayar.kolay&&D.yav<=.2)D.yav=.45;for(const r in GAR){GAR[r].m.visible=false;GAR[r].g.yok=1}rakipYap(y.rakip||[]);trafikAc(false);ekKutu.length=0;if(P.t.dunya==='sehir'){const b=bariyer(P);bar=b.g;bar.visible=true;ekKutu.push(...b.kutu)}yerAyar(P.t.yer);if(y.hikaye){P.hizKur(P.t.tut,P.t.vm);D.kayip=D.yavas=0}else kosul(y,o);A.hizala=0;A.durK=0;A.yarisV=null;susKur(P,y);
  const n=rakipler.length;rakipler.forEach((r,i)=>{Object.assign(r,{s:IZG[i][0],o:IZG[i][1],ho:IZG[i][1],v:0,bitti:0,elen:0,dur:0,ci:0,gx:0,yk:0,ond:1,gy0:undefined,yv:0,vy:0,hava:0,e:null,ev:0,f:1,iv:0,ty:0,tt:0,cek:0,park:-1,dv:0});r.g.yok=0;r.m.hasar?.(0,0,0,0,0);r.m.visible=true;yer(r,.016)});
  const q=n?IZG[n]:[-6,0],p=cizgi(q[0]);koy(p.x-Math.cos(p.h)*q[1],p.z+Math.sin(p.h)*q[1],p.h);kapilar.length=0;if(y.kapi)for(let i=1;i<=y.kapi;i++)kapilar.push(P.UZ*i/(y.kapi+1));
  Object.assign(D,{acik:1,basla:0,tur:P.kap?-1:0,i:P.yakin(A.x,A.z).i,yer:n+1,sure:0,ters:0,bitti:0,s:q[0],kalan:D.sure0,kapi:0,kapiT:0,elT:Math.round(D.ele*1.2),elen:0,kaldi:0,gec:0,son:0,tempo:0,s0:q[0]});A.yarisYon=p.h;A.ers=1;document.body.classList.add('yaris')}
export function yarisKapat(){const D=yarisD;D.acik=0;if(bar)bar.visible=false;ekKutu.length=0;A.yarisYon=null;A.yarisV=null;A.hizala=0;A.durK=0;A.kilit=0;for(const r of rakipler){r.m.visible=false;r.x=0;r.z=-400;r.g.yok=1}yerAyar();susKapat();dunyaKapat();trafikAc(true);document.body.classList.remove('yaris');$('kule').classList.add('yok')}
/* rakipler oyuncunun temposuna göre ayarlanır: kaybedince bir sonraki yarışta onun hızına iner, kazanınca onu zorlayacak kadar açılırlar (yav: rakibin yavaşlama oranı) */
export function zorluk(){const D=yarisD,q=1-GP.tur*P.T0/D.bitti/(1.03*GP.rakip[0][1]);D.yav=clamp(D.yer===1?Math.min(D.yav,q):Math.max(D.yav+.06,q+.06),0,.62)}
/* sağ taraf = (−cos h, sin h) */
function yer(r,dt,yon){const p=cizgi(r.s);r.x=p.x-Math.cos(p.h)*r.o;r.z=p.z+Math.sin(p.h)*r.o;const F=Math.sin(p.h),G=Math.cos(p.h);let y1=0,y2=0;if(DN.y||P.t.N||r.x<-186){y1=zeminY(r.x+F*1.75,r.z+G*1.75);y2=zeminY(r.x-F*1.85,r.z-G*1.85)}if(DN.y&&!Y.hikaye){yereBas(r,(y1+y2)/2,r.v,dt);if(r.hava)y1=y2+(r.eg0=lerp(r.eg0||0,clamp(r.vy*.018,-.26,.24),Math.min(1,dt*3)))*3.6;else r.eg0=(y1-y2)/3.6}else{if(!DN.y&&!P.t.N&&r.x<-186){/* iskeledeki rampadan uçar, yere yumuşak iner */const t=(y1+y2)/2,u=r.yu??t;r.vu=(r.vu||0)-(r.bitti?20:13)*dt;const y=u+r.vu*dt;if(y<=t||r.x>-201){r.vu=r.x>-201?0:clamp((t-u)/Math.max(dt,.001),0,6.5);r.yu=t}else{r.yu=y;const e=clamp(r.vu*.05,-.28,.4);y1=y+e;y2=y-e}}else{r.yu=undefined;r.vu=0}r.y=(y1+y2)/2}const once=r.h;r.h=yon??p.h-clamp((r.ho-r.o)*.05,-.16,.16);r.dir=lerp(r.dir,clamp(aci(r.h-once)/Math.max(dt,.001)*.6,-1,1),Math.min(1,dt*8));r.m.position.set(r.x,r.y,r.z);r.m.rotation.set(-Math.atan2(y1-y2,3.6),r.h,0,'YXZ');// önüne çıkan eşyayı iter
  const vx=r.v*Math.sin(r.h),vz=r.v*Math.cos(r.h);kinKoy(r.g,r.x,r.y+.48,r.z,r.h,vx,vz,0)}
let kt=0;
export function yarisTik(dt){if(!yarisD.acik)return;const D=yarisD,{PX,PZ,PH,PS,N,UZ,kap}=P,TUR=Y.tur,BOY=UZ*TUR,W=P.W-1.6;let en=1e9,b=D.i;for(let k=-14;k<=26;k++){const i=kap?(D.i+k+N)%N:clamp(D.i+k,0,N-1),d=(PX[i]-A.x)**2+(PZ[i]-A.z)**2;if(d<en){en=d;b=i}}if(en>3600)for(let i=0;i<N;i++){const d=(PX[i]-A.x)**2+(PZ[i]-A.z)**2;if(d<en-400){en=d;b=i}}
  if(kap){if(D.i>N*.8&&b<N*.2)D.tur++;else if(D.i<N*.2&&b>N*.8)D.tur--}D.i=b;D.s=(kap?D.tur*UZ:0)+PS[b];A.yarisYon=PH[kap?(b+2)%N:Math.min(N-1,b+2)];
  if(D.basla&&!D.bitti){D.sure+=dt;kural(dt,BOY)}const e=aci(A.h-PH[b]);D.ters=Math.abs(e)>2.1&&A.v>5?D.ters+dt:0;
  if(!Y.hikaye)rakipSur(dt,BOY);else rakipler.forEach((r,k)=>{let hv=0;if(D.basla&&!r.elen){const p=cizgi(r.s+3);let f=r.k*(1-D.yav);const fark=r.s-D.s,B=Y.bant??1,L=lerp(14,-8,sst(.35,.92,D.s/BOY));if(fark>L)f*=1-Math.min(.64,(fark-L)*.007)*B;else if(fark<L-14)f=Math.min(Math.max(f,.95*r.k),f*(1+Math.min(1.3,(L-14-fark)*.011)*B));/* çok geride kalan rakip toparlanır: kazanan çocuk aynada hep birini görsün */hv=p.v*f;if(D.sure<1.2+k*.12)hv=Math.min(hv,D.sure*18);
      // öndekine yanaşma, yanından geç
      for(const q of[...rakipler,{s:D.s,o:yanal(),v:A.v,ben:1}]){if(q===r||q.elen)continue;const m=q.s-r.s;if(m>0&&m<13&&Math.abs(q.o-r.o)<2.3){r.ho=q.o>0?q.o-3.4:q.o+3.4;if(m<6.2)hv=Math.min(hv,q.v*.96)}}
      if(Math.random()<dt*.25)r.ho=(Math.random()-.5)*W*1.46;r.ho=clamp(r.ho,-W,W);if(r.bitti){hv=Math.min(hv,16);if(!kap)hv=Math.min(hv,Math.max(0,(P.TB-P.s0-9-r.s)*.7))}}
    if(r.dur>0){r.dur-=dt;hv*=.5}const fr=r.v>hv+1.5;r.v+=clamp(hv-r.v,-30*dt,(r.v<12?15:11)*dt);r.o+=clamp(r.ho-r.o,-2.6*dt,2.6*dt)*Math.min(1,r.v/8);r.s+=r.v*dt;if(r.s>=BOY&&!r.bitti)r.bitti=D.sure||1;yer(r,dt);r.m.tik(dt,r.v,r.dir,fr,r.v>39);
    const dx=r.x-A.x,dz=r.z-A.z;if(dx*dx+dz*dz<42){const g=carpArac(r,1.5,.8);if(g){if(g>2)r.dur=.35;r.ci=Math.min(1,r.ci+g*.012);r.m.hasar?.(0,r.ci*.5,r.ci*.4,r.ci*.4,r.ci);r.ho+=(r.o>yanal()?1:-1)*1.6;if(g>1.5&&Math.random()<.4)duman((r.x+A.x)/2,r.y+.4,(r.z+A.z)/2,0,0,'#cfc9c4',.6,.25)}}});
  const L=[{ad:null,s:D.bitti?1e6-D.bitti:D.s,ben:1,c:'#ffb30f'},...rakipler.map(r=>({ad:r.ad,s:r.elen?-1e6+r.elen:r.bitti?1e6-r.bitti:r.s,c:r.c,elen:r.elen}))].sort((a,b)=>b.s-a.s);if(!D.bitti){if(Y.hikaye)D.yer=L.findIndex(q=>q.ben)+1;else{/* yan yana giderken sıra yazısı titremesin: sıra ancak 1,2 m fark olunca değişir */let n=1;for(const r of rakipler){if(r.elen){r.ond=0;continue}r.ond=r.bitti||r.s-D.s>(r.ond?-1.2:1.2)?1:0;n+=r.ond}D.yer=n}}
  if(D.basla&&!D.bitti&&Y.kural!=='eleme'&&D.s>=BOY){D.bitti=D.sure;D.yer=1+rakipler.filter(r=>r.bitti&&r.bitti<D.sure).length}
  if(!Y.hikaye)sonra(dt);
  susTik(dt,D);kt-=dt;if(kt<0){kt=.3;kule(L)}}
/* yarış türlerinin kuralı: zamana karşıda süre ve kapılar, elemede sonuncu gider */
function kural(dt,BOY){const D=yarisD;D.kapiT-=dt;
  if(Y.kural==='zaman'){D.kalan-=dt;if(D.kapi<kapilar.length&&D.s>=kapilar[D.kapi]){D.kapi++;D.kapiT=1.4;D.kalan+=D.ek;de('kapi',{no:D.kapi,ek:D.ek})}if(D.kalan<=0){D.kalan=0;D.kaldi=1;D.bitti=D.sure}}
  else if(Y.kural==='eleme'){const u=D.elT;D.elT-=dt;if(u>5&&D.elT<=5&&rakipler.every(r=>r.elen||r.s>D.s))de('uyari',{sn:5});if(D.elT<=0){const K=rakipler.filter(r=>!r.elen),r=K.reduce((a,b)=>b.s<a.s?b:a,K[0]);D.elen++;D.elT=D.ele;
      if(!r||D.s<r.s){D.kaldi=1;D.yer=K.length+1;D.bitti=D.sure;de('elendi',{ben:1})}else{r.elen=D.elen;r.cek=.001;/* birden kaybolmaz: rakipSur kenara çeker */de('elendi',{r});if(K.length===1){D.yer=1;D.bitti=D.sure}}}}}
/* oyuncu bitirince: araba çizgiyi kendi izler, açık yolun sonuna gelmeden durur; kayıp sayısı güncellenir */
function sonra(dt){const D=yarisD;if(D.basla)D.gec+=dt;/* kolay sürüşte ilerideki viraja göre güvenli hız */A.yarisV=D.basla&&!D.bitti?Math.min(P.al(P.PV,D.s+A.v*.32+3),P.al(P.PV,D.s+A.v*.12))*.97:null;if(!D.bitti){const p=cizgi(D.s+7+A.v*.36),o=clamp(yanal(),-P.W*.5,P.W*.5)*.85;A.yarisIz=Math.atan2(p.x-Math.cos(p.h)*o-A.x,p.z+Math.sin(p.h)*o-A.z);return}
  if(!D.son){D.son=1;D.kayip=D.yer===1&&!D.kaldi?0:D.kayip+1;kayiplar.set(Y,D.kayip);de('bitti',{yer:D.yer,kaldi:D.kaldi})}
  {const p=cizgi(D.s+7+A.v*.4);A.yarisYon=Math.atan2(p.x-A.x,p.z-A.z);A.hizala=2}A.durK=P.kap?.42:clamp(A.v*A.v/(2*Math.max(1.5,P.TB-P.s0-17-D.s))/36*1.12,.42,2.2)}
/* rakiplerin huyu: v viraj, d düzlük çarpanı; y yarış çizgisinden kayma (m); c geçmeye kaç saniye kala yana çıkar; t kalkışta tepki (sn) */
const HUY={KASIRGA:{v:.995,d:1.01,y:.3,c:1.7,t:.16},'RÜZGÂR':{v:1.015,d:.995,y:-.35,c:1.4,t:.22},KUTUP:{v:1.005,d:1,y:.5,c:1.2,t:.3},YILDIRIM:{v:.99,d:1.015,y:-.2,c:2,t:.12},GECE:{v:1.01,d:1.005,y:0,c:1.8,t:.14},POYRAZ:{v:1.02,d:.985,y:.15,c:1.5,t:.2}},HUY0={v:1,d:1,y:0,c:1.5,t:.25},HK=[],BEN={ben:1};
/* yarış bölümünün rakipleri: yarış çizgisini sürer, viraja göre frenler, öndekinin boş yanından geçer, yan yana giderken yerini korur */
function rakipSur(dt,BOY){const D=yarisD,W=Math.min(P.W-1.05,P.D-1.5),TB=P.TB,kap=P.kap,B=Y.bant??.5,ara=(a,b)=>{let d=a-b;if(kap)d-=Math.round(d/TB)*TB;return d},il=Y.kural==='eleme'?D.sure/(D.ele*rakipler.length||1):D.s/BOY,SV=Y.sv||SEVIYE,uc=m=>typeof m==='number'?m:D.tempo<SV[1]?lerp(m[0],m[1],clamp((D.tempo-SV[0])/(SV[1]-SV[0]),0,1)):lerp(m[1],m[2],clamp((D.tempo-SV[1])/(SV[2]-SV[1]),0,1)),L=lerp(uc(Y.on??14),Y.sonL??lerp(16,-6,B),sst(.3,.92,il)),kM=Math.max(...rakipler.map(r=>r.k),.5);
  if(D.basla&&!D.bitti&&D.sure>4){const q=clamp((P.sureS(D.s)-P.sureS(D.s0))/(D.sure-1.6),.4,1.1);D.tempo=D.tempo?D.tempo+(q-D.tempo)*Math.min(1,dt*.4):q}
  BEN.s=D.s;BEN.o=yanal();BEN.v=A.v;HK.length=0;HK.push(BEN);for(const r of rakipler)if(!r.yk)HK.push(r);
  rakipler.forEach((r,k)=>{if(r.yk)return;const H=HUY[r.ad]||HUY0,cz=P.al(P.IO,r.s);if(r.e===null){r.e=r.o-cz;r.fz=k*2.1+Y.tur}
    let hv=0,lo=-W,hi=W,he=H.y*(.6+.4*Math.sin(r.s*.011+r.fz)),onu=1e9,hO=null;
    if(D.basla&&D.gec>H.t){const iv=P.al(P.IV,r.s+r.v*.05+1),vk=P.al(P.IV,r.s)>40?H.d:H.v,fark=r.s-D.s;
      // tempo: çok öne kaçan bekler, çok geride kalan toparlanır; değişim yavaştır, göze batmaz
      let f=1;if(!D.bitti){if(fark>L)f=1-(Math.min(.3,(fark-L)*.004)+clamp((fark-60)*.006,0,.4))*B;/* görüş dışına kaçan rakip belirgin bekler */else if(fark<-16)f=1+Math.min(.22,(-16-fark)*.004)*(Y.kov??.6)}
      // oyuncunun kendi temposu: bant gücünde ona uyar, yarış sonuna doğru biraz altında kalır (m0 → m1); en hızlı rakip onun dengi, ötekiler aralarındaki farkı korur
      const kt=D.tempo?lerp(1,Math.min(1.12,Math.max(.42,D.tempo*lerp(uc(Y.m0??1.05),uc(Y.m1??.96),il)/kM)),B):Y.ilk??1;if(D.gec<.5)r.f=kt;r.f+=(f*kt-r.f)*Math.min(1,dt*.8);
      hv=iv*r.k*(1-D.yavas)*r.f*vk*(1+.012*Math.sin(r.s*.023+r.fz))*(1-.15*P.al(P.IE,r.s))}
    if(r.elen){r.cek+=dt;he=(r.o>0?W+.7:-W-.7)-cz;lo-=1;hi+=1;hv=r.cek>3.2?0:Math.min(r.v,Math.max(8,hv*.45));const e=cam.matrixWorld.elements,x=r.x-cam.position.x,z=r.z-cam.position.z,u=x*x+z*z;if(r.cek>2.4&&(-x*e[8]-z*e[10]<0&&u>36||u>14400)){r.yk=1;r.m.visible=false;r.g.yok=1;return}}
    else if(r.bitti){// bitirdi: yavaşlar; açık yolun sonunda kenarda durur, ortayı oyuncuya bırakır
      if(kap)hv=Math.min(hv*.6,24);else{if(r.park<0)r.park=rakipler.filter(q=>q.park>=0).length;const d=P.TB-P.s0-7-(r.park>>1)*7.5-r.s;hv=Math.min(hv,d>.2?Math.sqrt(2*Math.max(16,r.dv||(r.dv=r.v*r.v/(2*Math.max(6,d))*1.05))*d):0);he=(r.park%2?W-.2:.2-W)-cz}}
    // çevredekiler: yanındakine yer bırak, öndekinin boş yanından geç, boşluk yoksa arkasında kal
    let on=null,oD=1e9;for(const q of HK){if(q===r)continue;const m=ara(q.s,r.s);if(m<-6||m>7+r.v*.95)continue;const y=q.o-r.o;if(Math.abs(m)<5.8){if(Math.abs(y)>1.2||m<=0){if(y>0)hi=Math.min(hi,q.o-2.3);else lo=Math.max(lo,q.o+2.3)}if(m>0&&Math.abs(y)<1.9)onu=Math.min(onu,q.v-2+(m-5)*1.5)}else if(m>0&&m<oD){oD=m;on=q}}
    r.tt-=dt;if(on&&!r.elen){const g=P.al(P.IO,r.s+oD)+r.e,t=(oD-5.6)/Math.max(r.v-on.v,.4);if((Math.abs(on.o-r.o)<2.25||Math.abs(on.o-g)<2.2)&&(t<H.c||oD<10.5)){let en=8,sec=0;for(const y of[-1,1]){const c=on.o+y*2.55;if(Math.abs(c)>W)continue;let u=Math.abs(c-r.o)+.4*Math.abs(c-P.al(P.IO,r.s+oD+r.v*.8))-(r.tt>0&&r.ty===y?1.6:0);for(const q of HK)if(q!==r&&q!==on){const m=ara(q.s,r.s);if(m>-6.5&&m<oD+9&&Math.abs(q.o-c)<2.2)u+=9}if(u<en){en=u;sec=y}}
        if(sec){r.ty=sec;r.tt=.9;hO=on.o+sec*2.55}if(Math.abs(on.o-r.o)<2)onu=Math.min(onu,on.v+Math.max(-5,(oD-7.2)*1.4))}}
    if(D.gec<5&&!r.bitti)he=lerp(IZG[k][1]-cz,he,sst(1.2,5,D.gec));/* kalkışta herkes önce kendi şeridinde hızlanır */if(hO!==null&&!r.bitti)he=hO-cz;hv=Math.max(0,Math.min(hv,onu));if(lo>hi){lo=hi=(lo+hi)/2;hv*=.93}
    if(r.dur>0){r.dur-=dt;hv*=.8}
    // gaz ve fren oyuncunun arabasıyla aynı güçte
    const eg=P.al(P.IE,r.s),vm=46*r.k,gz=23*Math.pow(clamp(1-Math.pow(Math.max(r.v,0)/vm,2.2),0,1),.8),v0=r.v;r.v=Math.max(0,r.v+clamp((hv-r.v)*5,-30,Math.max(.5,gz))*dt-(r.v>1&&hv>r.v?12.5*eg*.4*dt:0));const iv=(r.v-v0)/dt;r.iv+=(iv-r.iv)*Math.min(1,dt*8);
    // yana kayma: hızlanması ve hızı sınırlı
    const VL=Math.min(4.8,r.v*(hO!==null||he+cz<lo||he+cz>hi?.16:.11)),is=clamp((he-r.e)*2.3,-VL,VL);r.ev+=clamp(is-r.ev,-15*dt,15*dt);if(r.v<.5)r.ev=0;let e=r.e+r.ev*dt,o=cz+e;if(o>hi){o=Math.max(hi,Math.min(o,r.o-3.4*dt));e=o-cz;r.ev=Math.min(r.ev,0)}else if(o<lo){o=Math.min(lo,Math.max(o,r.o+3.4*dt));e=o-cz;r.ev=Math.max(r.ev,0)}o=clamp(o,-P.W+.2,P.W-.2);r.e=o-cz;
    const ku=1+o*P.al(P.IQ,r.s),et=(P.al(P.IO,r.s+1.5)-P.al(P.IO,r.s-1.5))/3,yl=Math.max(.45,Math.hypot(ku,et));r.o=o;r.s+=r.v*dt/yl;if(r.s>=BOY&&!r.bitti&&!r.elen&&Y.kural!=='eleme')r.bitti=Math.max(.01,D.gec-(r.s-BOY)/Math.max(r.v,1));
    const h0=r.h,p=cizgi(r.s);yer(r,dt,p.h-Math.atan2(et+(r.v>2?r.ev/r.v:0),Math.max(.4,ku)));const w=aci(r.h-h0)/dt,b=r.m.b;b.rotation.x=lerp(b.rotation.x,clamp(-r.iv*.0009,-.03,.03),Math.min(1,dt*8));b.rotation.z=lerp(b.rotation.z,clamp(w*r.v*.0011,-.04,.04),Math.min(1,dt*8));
    r.m.tik(dt,r.v,r.dir,r.elen?Math.sin(r.cek*16)>0:r.iv<-5||r.bitti&&r.v<.5,r.v>41&&r.iv>-1);
    const dx=r.x-A.x,dz=r.z-A.z;if(dx*dx+dz*dz<42){const g=carpArac(r,1.5,.8);if(g){if(g>2)r.dur=.35;r.ci=Math.min(1,r.ci+g*.012);r.m.hasar?.(0,r.ci*.5,r.ci*.4,r.ci*.4,r.ci);r.ev+=(r.o>BEN.o?1:-1)*Math.min(3,.6+g*.3);if(g>1.5&&Math.random()<.4)duman((r.x+A.x)/2,r.y+.4,(r.z+A.z)/2,0,0,'#cfc9c4',.6,.25)}}});
  // iki rakip birbirine değerse: arkadaki yavaşlar, yan yanaysa ayrılırlar
  for(let i=0;i<rakipler.length;i++)for(let j=i+1;j<rakipler.length;j++){const a=rakipler[i],b=rakipler[j];if(a.yk||b.yk)continue;const m=ara(a.s,b.s),y=a.o-b.o;if(Math.abs(m)>5.3||Math.abs(y)>1.95)continue;if(Math.abs(m)>3.6){const g=m>0?b:a,o=m>0?a:b;g.v=Math.min(g.v,Math.max(0,o.v-.6))}const u=(1.95-Math.abs(y))*Math.min(.5,dt*4)*(y<0?-1:1);a.e+=u;b.e-=u}}
/* oyuncunun çizgiye göre yan konumu */
const yanal=()=>{const i=yarisD.i;return -(A.x-P.PX[i])*Math.cos(P.PH[i])+(A.z-P.PZ[i])*Math.sin(P.PH[i])};
/* liderle aradaki süre: aynı noktadan kaç saniye sonra geçti */
const aralik=(a,b)=>{const D=yarisD,BOY=P.UZ*Y.tur,s=q=>q.ben?D.s:rakipler.find(r=>r.ad===q.ad).s,t=q=>q.ben?D.bitti:rakipler.find(r=>r.ad===q.ad).bitti,A0=t(a),B0=t(b),k=.88;return clamp(A0?B0?B0-A0:D.gec-A0+(P.sureS(BOY)-P.sureS(Math.min(BOY,s(b))))/k:(P.sureS(s(a))-P.sureS(s(b)))/k,0,99)};
let benAd='SEN';export const adKoy=a=>benAd=a;
function kule(L){const e=$('kule');e.classList.remove('yok');e.textContent='';const h=document.createElement('h4');const a=document.createElement('span'),b=document.createElement('span');a.textContent=Y.hikaye?'GRAND PRIX':KURAL[Y.kural].ad.toLocaleUpperCase('tr');b.textContent=Y.kural==='eleme'?Math.ceil(yarisD.elT)+' SN':P.kap?'TUR '+clamp(yarisD.tur+1,1,Y.tur)+'/'+Y.tur:Math.max(0,Math.round((P.UZ-yarisD.s)/10)*10)+' M';h.append(a,b);e.append(h);const on=L[0].s;L.forEach((q,i)=>{const d=document.createElement('div');if(q.ben)d.className='ben';else if(q.elen)d.className='elen';const p=(t,x)=>{const s=document.createElement(t);if(x!==undefined)s.textContent=x;d.append(s);return s};p('b',i+1);p('u').style.background=q.c;p('span',q.ben?benAd:q.ad);p('em',q.elen?'Elendi':i?'+'+(Y.hikaye?Math.min(99,Math.max(0,(on>9e5?0:on-q.s)/36)):aralik(L[0],q)).toFixed(1).replace('.',','):'Lider');e.append(d)})}

/* ---------- başlangıç: kamera turu ve beş kırmızı ışık ---------- */
export async function yarisBaslat(bekle,sn,goster){A.kilit=1;if(Y.hikaye)kam.sinema={p0:[-189,3.2,92],p1:[-172,1.6,112],h0:[-180,1,104],h1:[-180,.7,106],sure:4.2,f0:52,f1:46,t:0};else{const n=(rakipler.length+1)*8,k=(s,o,y)=>{const p=cizgi(s);return[p.x-Math.cos(p.h)*o,(DN.y||P.t.N?zeminY(p.x-Math.cos(p.h)*o,p.z+Math.sin(p.h)*o):0)+y,p.z+Math.sin(p.h)*o]};kam.sinema={p0:k(6,-6.5,3.2),p1:k(-n+2,6.5,1.7),h0:k(-n*.4,0,1),h1:k(-n*.6,0,.7),sure:4.2,f0:54,f1:47,t:0}}await sn(4.1);kamKaris(.9);kam.sinema=null;await sn(.8);goster?.();await sn(.4);const u=$('isik').children;$('isik').classList.remove('yok');for(let i=0;i<5;i++){u[i].classList.add('y');cal('isikK');await sn(.85)}await sn(.5+Math.random()*.9);for(const q of u)q.classList.remove('y');cal('isikS');A.kilit=0;yarisD.basla=1;setTimeout(()=>$('isik').classList.add('yok'),650)}
