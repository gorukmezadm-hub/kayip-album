/* Kayıp Albüm – pist süsleri: her parkurda ortak duran parçalar (başlangıç kapısı, süre kapıları, köşe okları, tribün, seyirci, reklam, bayrak)
   susKur(P,y)      yarış kurulurken bir kez çağrılır; parçalar bir kez kurulur, yalnız o yarışta görünür, başka parkura geçilince silinir
     P.kol (bariyer() yazar): şehirde bariyerle kapatılan sokak ağızları [x,z,dx,dz,köşe mi]; arkalarına tribün konur
   susGrup()        yarış hazırlığında bir kez çizdirilecek gruplar
   susTik(dt,D)     her adımda: kapı ışıkları, süre kapıları, konfeti, fotoğraf ışıkları;  susKapat() yarış bitince
   tribun(G,x,y,z,h,boy,o)  G grubuna seyircili tribün (iki çizim çağrısı); h: sahaya baktığı yön, boy: uzunluk (m),
     o.sira: sıra sayısı (5), o.cati: çatı (1), o.dolu: doluluk 0..1 (.8), o.bez: reklam bezi (0..7)
   seyirci(G,L)     ayakta duran seyirciler: L=[[x,y,z,h],..] tek çizim çağrısı
   Hikâyenin yarışında (y.hikaye) hiçbir şey eklenmez.

   Düz renkli ve resimli bütün parçalar tek dokuyu (resim) ve tek malzemeyi kullanır; parçalar 140 m'lik karelerde toplanır, görünmeyen kare çizilmez.
   aW köşe özelliği: x rüzgârda dalgalanma, y gece parlaması. */
import {T,PI,clamp,lerp,U,cvs,tex,mal,isik,sc,cam} from './cekirdek.js';
import {Yigin,zeminY,DN,RD,OZEL,kutular,daireler} from './sehir.js';
import {konfeti,fisek,isikH,yagmur} from './efekt.js';
import {nesneler,guncel,matris,nesneGeri} from './nesne.js';
import {trafik} from './araba.js';
import {ekKutu} from './fizik.js';
import {kapilar} from './yaris.js';
import {YARISLAR} from './pistler.js';
let IN=null;import('./insan.js').then(m=>IN=m).catch(()=>{});
const {sin,cos,abs,min,max,floor,hypot}=Math;

/* ---------- ortak resim: yazılar, oklar, reklamlar, bayraklar ---------- */
const BN=1024,KS=1.5,R0={};// R0[ad]=[x,y,en,boy] (1024'lük plan)
const AD=[['TURBO TOST','#ffce2e','#7a1420'],['BULUT LİMONATA','#e9fbff','#1477b8'],['ZIPZIP AYAKKABI','#1d1a2c','#ff6ad0'],['YILDIZ RADYO','#ffffff','#2b2f8f'],['PUF MISIR','#e3132c','#fff3cf'],['MAVİ BALİNA SU','#0f8bb8','#ffffff'],['KAPTAN DONDURMA','#ffe3ef','#c2255c'],['ŞİMŞEK LASTİK','#15151c','#ffc21a']];
const FL=['#e3132c','#ffb30f','#1477d8','#19a86b'];
{let y=0;const k=(ad,x,y,w,h)=>R0[ad]=[x,y,w,h];k('bitis',0,0,1024,128);k('dama',0,128,512,128);k('basla',512,128,512,128);for(let i=0;i<8;i++)k('ad'+i,(i%2)*512,256+(i>>1)*96,512,96);for(let i=0;i<4;i++)k('tuy'+i,i*96,640,96,384);k('damaB',384,640,128,128);k('ok',512,640,192,128);k('m100',704,640,128,128);k('m50',832,640,128,128);k('ak',960,640,64,64);for(let i=0;i<10;i++)k('n'+(i+1),384+i*64,768,64,64);[5,6,7,8,10].forEach((v,i)=>k('+'+v,384+i*128,832,128,96));[3,4,9,11,12].forEach((v,i)=>k('+'+v,384+i*128,928,128,96))}
const damali=(x,X,Y,w,h,n)=>{for(let j=0;j*n<h;j++)for(let i=0;i*n<w;i++){x.fillStyle=(i+j)%2?'#14131b':'#f7f4ee';x.fillRect(X+i*n,Y+j*n,n,n)}};
const resimYap=()=>cvs(BN*KS,BN*KS,x=>{x.scale(KS,KS);const F=(p,a='800')=>x.font=`${a} ${p}px "Barlow Condensed",sans-serif`,yaz=(s,X,Y,en,c,p)=>{F(p);let q=p;while(x.measureText(s).width>en&&q>20)F(q-=2);x.fillStyle=c;x.fillText(s,X,Y)};x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillRect(0,0,BN,BN);
  damali(x,0,0,1024,128,32);x.fillStyle='#c10f24';x.fillRect(256,0,512,128);x.fillStyle='#e8213a';x.fillRect(256,8,512,112);yaz('BİTİŞ',512,70,470,'#fff',124);damali(x,0,128,512,128,32);
  const ok=(X,Y,w,h,n)=>{x.fillStyle='#15131f';x.fillRect(X,Y,w,h);x.fillStyle='#ffb30f';const a=w/n;for(let i=0;i<n;i++){const q=X+i*a+a*.14,k=h*.12,m=a*.36;x.beginPath();x.moveTo(q,Y+k);x.lineTo(q+m,Y+k);x.lineTo(q+a*.76,Y+h/2);x.lineTo(q+m,Y+h-k);x.lineTo(q,Y+h-k);x.lineTo(q+a*.4,Y+h/2);x.fill()}};/* yarım genişlikte çizilir, levhada iki katına açılır */x.fillStyle='#0c6b45';x.fillRect(512,128,512,128);x.fillStyle='#12a067';x.fillRect(512,136,512,112);x.save();x.translate(768,198);x.scale(.5,1);yaz('BAŞLANGIÇ',0,0,900,'#fff',118);x.restore();ok(512,640,192,128,1);
  AD.forEach(([s,z,c],i)=>{const [X,Y,w,h]=R0['ad'+i];x.fillStyle=z;x.fillRect(X,Y,w,h);x.fillStyle=c;x.fillRect(X,Y+h-9,w,9);x.fillRect(X,Y,w,5);x.save();x.translate(X+46,Y+h/2-2);x.beginPath();if(i%4===0)x.arc(0,0,26,0,7);else if(i%4===1){for(let k=0;k<3;k++){x.moveTo(-14+k*14+15,k%2?-8:2);x.arc(-14+k*14,k%2?-8:2,15,0,7)}}else if(i%4===2){x.moveTo(-6,-28);x.lineTo(16,-28);x.lineTo(4,-6);x.lineTo(20,-6);x.lineTo(-12,28);x.lineTo(-3,3);x.lineTo(-18,3)}else for(let k=0;k<10;k++){const r=k%2?12:29,a=k*PI/5-PI/2;x[k?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}x.fill();x.restore();yaz(s,X+w/2+34,Y+h/2+1,w-120,c,70)});
  for(let i=0;i<4;i++){const [X,Y,w,h]=R0['tuy'+i],g=x.createLinearGradient(0,Y,0,Y+h);x.fillStyle=FL[i];x.fillRect(X,Y,w,h);x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.moveTo(X,Y+h*.62);x.lineTo(X+w,Y+h*.5);x.lineTo(X+w,Y+h*.58);x.lineTo(X,Y+h*.7);x.fill();damali(x,X,Y+h-48,w,48,16);x.save();x.translate(X+w/2+3,Y+h*.27);x.rotate(-PI/2);F(66);x.fillStyle='#fff';x.fillText(['HIZ','YARIŞ','KUPA','GRAN PRİ'][i].replace('GRAN PRİ','TURBO'),0,0);x.restore()}
  damali(x,384,640,128,128,32);for(const [k,s] of[['m100','100'],['m50','50']]){const [X,Y,w,h]=R0[k];x.fillStyle='#f7f4ee';x.fillRect(X,Y,w,h);x.fillStyle='#e3132c';x.fillRect(X,Y,w,14);x.fillRect(X,Y+h-14,w,14);yaz(s,X+w/2,Y+h/2+4,w-16,'#15131f',88)}
  for(let i=1;i<11;i++){const [X,Y,w,h]=R0['n'+i];x.fillStyle='#15131f';x.fillRect(X,Y,w,h);yaz(String(i),X+w/2,Y+h/2+3,w-8,'#ffffff',58)}
  for(const v of[3,4,5,6,7,8,9,10,11,12]){const [X,Y,w,h]=R0['+'+v];x.fillStyle='#0e6f4a';x.fillRect(X,Y,w,h);x.fillStyle='#16a06c';x.fillRect(X+4,Y+4,w-8,h-8);yaz('+'+v,X+w/2,Y+h/2+5,w-14,'#fff',88)}});
const haritaR={value:null};

/* ---------- malzemeler: açılışta derlensin diye birer küçük örnekle sahnede durur ---------- */
const PAR='totalEmissiveRadiance+=diffuseColor.rgb*vPa*mix(.05,.62,uNight);';
let bos=null;const kM=mal({map:null,vertexColors:true,roughness:.62,side:T.DoubleSide},{vh:'attribute vec2 aW;varying float vPa;',v:'vPa=aW.y;if(aW.x>.001){vec3 q=(modelMatrix*vec4(position,1.)).xyz;float t=uT*3.4+q.x*.9+q.z*.8;transformed+=vec3(sin(t)*.16+sin(t*2.3+q.y*2.)*.06,sin(t*1.7)*.03,cos(t*.9+q.y)*.16)*aW.x;}',fh:'varying float vPa;',em:PAR});
/* seyirci: aP.x parça (0 bacak, 1 gövde, 2 baş, 3/4 kollar), aP.y kolda omuzdan ele; aS tişört rengi + tohum. Araba yaklaşınca zıplar, kollarını kaldırır */
const sM=mal({roughness:.85},{vh:`attribute vec2 aP;attribute vec4 aS;varying vec3 vK,vH;varying vec4 vF;uniform vec3 uCar;
float hs(float a){return fract(sin(a*91.7+4.1)*4375.5);}`,v:`{float sd=aS.w;vec3 mk=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float he=smoothstep(60.,14.,distance(mk.xz,uCar.xz)),f=uT*(5.+3.5*hs(sd))+sd*40.;
 float kh=clamp(he*1.5-hs(sd+.3)*.6,0.,1.),tr=hs(sd+.77),kl=kh*step(tr,.42),sl=max(step(.8,hs(sd+.7))*(1.-kh),kh*step(.42,tr)*step(tr,.62)),al=kh*step(.62,tr);
 if(aP.x>2.5){float s=aP.x>3.5?-1.:1.;vec3 o=vec3(.2*s,1.36,0.),q=transformed-o;float a=mix(.12+.1*sin(f*.17+s),2.55+.38*sin(f*1.1+s*sd*9.),kl);if(s>0.)a=mix(a,2.7+.45*sin(f*1.2),sl);
  float ca=cos(a),sa=sin(a);q=vec3(q.x*ca-q.y*sa*s,q.x*sa*s+q.y*ca,q.z);float b=al*1.25;q=vec3(q.x-s*al*aP.y*(.2-.13*abs(sin(f*1.6))),q.y*cos(b)-q.z*sin(b),-q.y*sin(b)+q.z*cos(b));transformed=o+q;transformed.z+=aP.y*mix(.16,.05,max(kl,sl));}
 transformed.y+=max(0.,sin(f))*(.012+.17*max(kl,sl)*step(.3,hs(sd+.5)));transformed.x+=sin(f*.5)*.035*transformed.y;
 float ten=hs(sd+.11),sc1=hs(sd+.23);vec3 te=mix(vec3(.5,.29,.2),vec3(.17,.09,.055),ten*ten),sa1=sc1<.45?vec3(.03,.02,.015):sc1<.75?vec3(.12,.06,.03):sc1<.88?vec3(.27,.17,.07):vec3(.2,.05,.02);
 vK=aP.x<.5?(position.y<.1?vec3(.5,.49,.47)*step(.5,hs(sd+.6))+.03:position.y<.48&&hs(sd+.8)>.6?te:hs(sd+.4)<.55?vec3(.045,.065,.13):hs(sd+.4)<.8?vec3(.24,.21,.16):vec3(.05,.05,.055)):aP.x<1.5?aS.rgb:aP.x<2.5?te:aS.rgb;
 bool sap=hs(sd+.9)>.8;vH=aP.x<2.5?(sap?(hs(sd+.9)>.93?vec3(.62,.05,.06):hs(sd+.9)>.87?vec3(.04,.14,.42):vec3(.7,.42,.03)):sa1):te;vF=vec4(aP.x>1.5&&aP.x<2.5?vec3(position.x,position.y-1.635,position.z):vec3(0.,9.,!sap&&hs(sd+.57)>.5?1.:0.),aP.x>2.5?aP.y-(hs(sd+.37)>.62?.9:.34):-1.);if(vF.y<1.&&!sap&&hs(sd+.57)>.5&&position.z<0.)vF.y+=.055*smoothstep(0.,-.05,position.z);}`,
fh:'varying vec3 vK,vH;varying vec4 vF;',alb:`{vec3 k=vK;if(vF.w>0.)k=vH;if(vF.y<1.){float x=abs(vF.x),y=vF.y;if(y>.028+vF.z*.5+.012*sin(vF.x*60.)*step(0.,vF.z))k=vH;else if(vF.z>.02){vec2 e=vec2(x-.037,(y-.012)*.8);k=mix(vec3(.02,.015,.015),k,smoothstep(.008,.013,length(e)));float m=y+.052-x*x*9.;k=mix(vec3(.28,.03,.03),k,max(smoothstep(.005,.011,abs(m)),smoothstep(.026,.034,x)));k=mix(k,k*vec3(1.12,.82,.78),.5*smoothstep(.024,.0,length(vec2(x-.058,y+.03))));}}diffuseColor.rgb=k;}`,em:'totalEmissiveRadiance+=vK*uNight*.11;'});
/* süre kapısı: aG 0 sırada bekleyen, 1 sıradaki (yanıp söner), 2 geçilmiş (yeşil) */
const gM=mal({roughness:.38},{vh:'attribute float aG;varying float vG;varying vec2 vV;',v:'vG=aG;vV=uv;{float n=sin(uT*2.2+position.y*.8+instanceMatrix[3].x)*.03;transformed.x+=n*position.y*.35;if(aG>.5&&aG<1.5)transformed*=1.+.012*sin(uT*6.);}',fh:'varying float vG;varying vec2 vV;vec3 gC;',alb:'{float s=step(.5,fract(vV.x*13.));vec3 a=vG>1.5?mix(vec3(.05,.55,.2),vec3(.5,.95,.55),s):vG>.5?mix(vec3(1.,.42,.02),vec3(1.,.86,.25),s):mix(vec3(.08,.34,.8),vec3(.88,.92,1.),s);gC=a;diffuseColor.rgb=a*.8;}',em:'totalEmissiveRadiance+=gC*(vG>.5&&vG<1.5?.34+.2*sin(uT*6.):.05)*mix(.7,1.5,uNight);'});
/* sıradaki kapının ışık perdesi ve göğe çıkan ışık sütunu */
const pM=isik({tr:1,side:T.DoubleSide,gun:.75,f:'float yy=vUv.y,xx=abs(vUv.x-.5)*2.;if(vc.b>.5){a=(1.-yy)*(1.-yy)*(1.-xx*xx);a*=.82;c=vec3(1.,.36,.01)*mix(1.,1.5,uNight);}else{float o=fract(yy*3.-xx*.9-uT*.9);a=smoothstep(.0,.25,o)*smoothstep(.62,.3,o)*(.35+.65*xx);a*=.6;c=vec3(1.,.5,.04)*mix(1.,1.4,uNight);}'});
pM.blending=T.NormalBlending;// parlak gökte de turuncu kalsın
/* başlangıç kapısının lambaları */
const lM=isik({k:1,gun:1});
{const g=new T.PlaneGeometry(.01,.01),n=g.attributes.position.count,A=(k,b,v=0)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*b).fill(v),b));A('color',3,1);A('aW',2);A('aP',2);bos=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);bos.colorSpace=T.SRGBColorSpace;bos.needsUpdate=true;kM.map=bos;
  const e=(m,ins)=>{const q=ins?new T.InstancedMesh(g.clone(),m,1):new T.Mesh(g,m);if(ins){q.geometry.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(4),4));q.geometry.setAttribute('aG',new T.InstancedBufferAttribute(new Float32Array(1),1))}q.receiveShadow=true;q.castShadow=m===kM;q.position.y=-50;q.visible=false;q.name='susOrnek';sc.add(q)};e(kM);e(sM,1);e(gM,1);e(pM);e(lM)}
const resimHazir=()=>{if(kM.map!==bos)return;const t=tex(resimYap(),{an:8});kM.map=t;haritaR.value=t};

/* ---------- parça toplama ---------- */
const uvK=ad=>{const [x,y,w,h]=R0[ad],e=.75;return[(x+e)/BN,1-(y+h-e)/BN,(x+w-e)/BN,1-(y+e)/BN]},UA=(()=>{const [a,b,c,d]=uvK('ak');return[(a+c)/2,(b+d)/2]})();
class Yer{constructor(O=[0,0,0,0]){this.y=new Yigin({aW:2});this.O=O}
  /* yerel (x,y,z) → dünya; O=[x,y,z,h] parçanın yeri ve baktığı yön */
  n(x,y,z){const [X,Y,Z,h]=this.O,s=sin(h),c=cos(h);return[X+x*c+z*s,Y+y,Z-x*s+z*c]}
  geo(g,c,x,y,z,ry=0,rx=0,rz=0,W=[0,0]){const u=g.attributes.uv;if(u)for(let i=0;i<u.count;i++)u.setXY(i,UA[0],UA[1]);const p=this.n(x,y,z);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);this.y.geo(g,c,p[0],p[1],p[2],ry+this.O[3],0,0,{aW:W});return this}
  kutu(x,y,z,w,h,d,c,ry,rx,rz,W){return this.geo(new T.BoxGeometry(w,h,d),c,x,y,z,ry,rx,rz,W)}
  boru(x,y,z,r,b,c,n=6,ry,rx,rz){return this.geo(new T.CylinderGeometry(r,r,b,n,1),c,x,y,z,ry,rx,rz)}
  /* levha: önü yerel +z (ry ile döner); ters: resim aynalanır; dal: rüzgâr */
  lev(ad,x,y,z,w,h,o={}){const [u0,v0,u1,v1]=uvK(ad),r=(o.ry||0),s=sin(r),c=cos(r),e=o.egik||0,k=(a,b)=>this.n(x+a*w*c+b*h*e*s,y+b*h,z-a*w*s+b*h*e*c),n0=r+this.O[3],n=[sin(n0),0,cos(n0)],L=o.ters?u1:u0,R=o.ters?u0:u1,m=o.par||1,C=o.c||[1,1,1];
    for(let i=0;i<m;i++){const a=i/m-.5,b=(i+1)/m-.5,U0=lerp(L,R,i/m),U1=lerp(L,R,(i+1)/m),q=[k(a,-.5),k(b,-.5),k(b,.5),k(a,.5)],t=[[U0,v0],[U1,v0],[U1,v1],[U0,v1]],w=o.dal?[o.dal*(i/m),o.dal*((i+1)/m),o.dal*((i+1)/m),o.dal*(i/m)]:[0,0,0,0];for(const j of[0,1,2,0,2,3])this.y.uc(...q[j],n,t[j][0],t[j][1],C,{aW:[w[j],o.par2??.8]})}return this}
  ag(golge=1){if(!this.y.p.length)return null;const m=new T.Mesh(this.y.yapGeo(),kM);m.castShadow=!!golge;m.receiveShadow=true;m.matrixAutoUpdate=false;return m}}
/* karelere bölünmüş toplayıcı */
const KARE=140;class Kareler{constructor(){this.K={};this.S={};this.Y={}}
  al(x,y,z,h=0){const a=floor(x/KARE)+','+floor(z/KARE),q=this.K[a]??=new Yer;q.O=[x,y,z,h];return q}
  kisi(x,y,z,h,s=1){const a=floor(x/KARE)+','+floor(z/KARE);(this.S[a]??=[]).push([x,y,z,h,s])}
  yakin(x,y,z,h,s=1){const a=floor(x/KARE)+','+floor(z/KARE);(this.Y[a]??=[]).push([x,y,z,h,s])}
  bitir(G){for(const a in this.K){const m=this.K[a].ag();if(m)G.add(m)}for(const a in this.S)seyirci(G,this.S[a]);for(const a in this.Y)seyirci(G,this.Y[a],1)}}

/* ---------- seyirci ---------- */
/* halkalardan gövde: R=[[y,en,derinlik,z],..] alttan üste */
const torna=(R,n,f)=>{const g=new T.CylinderGeometry(1,1,1,n,R.length-1,true),p=g.attributes.position;let i=0;for(let r=0;r<R.length;r++)for(let k=0;k<=n;k++,i++){const [y,a,b,z]=R[R.length-1-r],t=k/n*2*PI;p.setXYZ(i,sin(t)*a,y,cos(t)*b+(z||0));f?.(p,i)}return g};
/* oturan ya da ayakta duran kalabalık için tek insan modeli: 102 üçgen */
const insanGeo=()=>{const Y=new Yigin({aP:2}),B=[1,1,1],ek=(g,k,x,y,z,kol)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);g.computeVertexNormals();const N=g.index?g.toNonIndexed():g,q=N.attributes.position,n=N.attributes.normal;for(let i=0;i<q.count;i++)Y.uc(q.getX(i),q.getY(i),q.getZ(i),[n.getX(i),n.getY(i),n.getZ(i)],0,0,B,{aP:[k,kol?clamp((1.36-q.getY(i))/.6,0,1):0]})};
  for(const s of[-1,1])ek(torna([[0,.065,.08,.02],[.88,.1,.12]],3),0,s*.095,0,0);ek(torna([[.84,.165,.12],[1.36,.205,.105],[1.44,.06,.055],[1.54,.05,.05]],5),1,0,0,0);
  {const g=new T.SphereGeometry(1,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*.1,p.getY(i)*.135,p.getZ(i)*.118);ek(g,2,0,1.63,0)}for(const s of[-1,1])ek(torna([[-.64,.038,.04],[.03,.056,.06]],3),s>0?3:4,s*.21,1.36,0,1);
  const g=Y.yapGeo();g.deleteAttribute('color');g.deleteAttribute('uv');return g};
/* kaldırımda, arabanın dibinde duranlar için daha ince işlenmiş model: 270 üçgen */
const insanGeoY=()=>{const Y=new Yigin({aP:2}),B=[1,1,1],ek=(g,k,x,y,z,kol)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);g.computeVertexNormals();const N=g.index?g.toNonIndexed():g,q=N.attributes.position,n=N.attributes.normal;for(let i=0;i<q.count;i++)Y.uc(q.getX(i),q.getY(i),q.getZ(i),[n.getX(i),n.getY(i),n.getZ(i)],0,0,B,{aP:[k,kol?clamp((1.36-q.getY(i))/.6,0,1):0]})};
  for(const s of[-1,1]){ek(torna([[.06,.05,.06],[.46,.062,.066,.015],[.62,.075,.08],[.9,.1,.115]],6),0,s*.095,0,0);ek(new T.BoxGeometry(.095,.085,.26),0,s*.1,.045,.045)}
  ek(torna([[.84,.165,.115],[1.02,.15,.105],[1.22,.185,.12,.01],[1.37,.2,.1],[1.43,.1,.075],[1.45,.05,.05]],9),1,0,0,0);ek(torna([[1.42,.05,.052],[1.54,.05,.052]],6),2,0,0,0);
  {const g=new T.SphereGeometry(1,9,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*(.098-.018*max(0,-y)),y*.132,p.getZ(i)*.115)}ek(g,2,0,1.635,.005)}
  for(const s of[-1,1]){const g=torna([[-.6,.03,.034],[-.5,.034,.036],[-.28,.042,.045],[0,.056,.06],[.04,.03,.035]],6);ek(g,s>0?3:4,s*.215,1.36,0,1);const h=new T.SphereGeometry(.042,5,4);ek(h,s>0?3:4,s*.215,.735,.005,1)}
  const g=Y.yapGeo();g.deleteAttribute('color');g.deleteAttribute('uv');return g};
let insG=null,insY=null;const TIS=['#c9242f','#e6a52a','#2c68ad','#2f8a63','#efece4','#d9683a','#6d4a9c','#dd8fae','#4aa5b0','#dccb62','#2a2c38','#aab3c0','#e8e4da','#35425e','#b8322f','#f0ede6'].map(h=>{const c=new T.Color(h);return[c.r*.85,c.g*.85,c.b*.85]}),o3=new T.Object3D;
export function seyirci(G,L,yakin){if(!L.length)return null;const M=yakin?insY??=insanGeoY():insG??=insanGeo(),g=new T.BufferGeometry;for(const k in M.attributes)g.setAttribute(k,M.attributes[k].clone());const n=L.length,a=new Float32Array(n*4),m=new T.InstancedMesh(g,sM,n);
  L.forEach((q,i)=>{const c=TIS[floor(abs(sin(i*12.99+q[0]*3.1)*43758.5)%1*TIS.length)],t=abs(sin(i*78.2+q[2]*1.7)*2437.1)%1;a.set([c[0],c[1],c[2],t],i*4);o3.position.set(q[0],q[1],q[2]);o3.rotation.set(0,q[3]+(t-.5)*.5,0);o3.scale.setScalar((q[4]||1)*(.9+.18*((t*7.1)%1)));o3.updateMatrix();m.setMatrixAt(i,o3.matrix)});
  g.setAttribute('aS',new T.InstancedBufferAttribute(a,4));m.castShadow=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.layers.set(3);m.computeBoundingSphere();m.name='seyirci';G.add(m);FOT.push([m,L]);return m}
const FOT=[];// fotoğraf ışığı çakan kalabalıklar

/* ---------- tribün ---------- */
const RT=['#d7dbe3','#b9c0cc'];
/* çelik ayaklı, basamaklı, korkuluklu, bez çatılı tribün; S: seyirci listesine yazar */
function tribunYap(q,boy,o,kisi){const n=o.sira||5,D=.82,H=.42,y0=o.alt||.62,ar=max(2,Math.round(boy/3.2)),ust=y0+(n-1)*H,z1=-n*D,ce='#5c6370';
  for(let i=0;i<n;i++){const y=y0+i*H,z=-i*D;q.kutu(0,y,z-D/2,boy,.09,D,'#8f96a3');q.kutu(0,y-H/2,z-.02,boy,H-.06,.05,i%2?'#e9e6df':'#d3d7df');q.kutu(0,y+.4,z-D*.62,boy-.3,.07,.34,['#e3132c','#1477d8','#ffb30f','#19a86b'][(o.renk||0)%4]);}
  for(let k=0;k<=ar;k++){const x=-boy/2+k*boy/ar;for(let i=1;i<=n;i+=2)q.kutu(x,(y0+(i-1)*H)/2,-i*D+.1,.09,y0+(i-1)*H,.09,ce);q.kutu(x,ust/2,z1/2,.06,.06,hypot(z1,ust-y0*.5),ce,0,Math.atan2(ust-y0*.4,-z1))}
  // ön korkuluk, reklam bezi, yan ve arka perde
  for(let k=0;k<=ar;k++)q.kutu(-boy/2+k*boy/ar,y0+.5,.16,.06,1,.06,'#e8eaee');q.kutu(0,y0+1,.16,boy,.06,.06,'#e8eaee');q.kutu(0,y0+.62,.16,boy,.035,.035,'#c8ccd4');
  const m=max(1,Math.round(boy/5.2));for(let k=0;k<m;k++)q.lev('ad'+(((o.bez||0)+k)%8),-boy/2+(k+.5)*boy/m,y0*.62+.02,.2,boy/m-.06,.84,{par2:.7});
  q.kutu(0,ust+.62,z1-.04,boy,1.25,.06,'#2b4a86');for(const s of[-1,1])q.kutu(s*boy/2,ust/2+.5,z1/2,.05,ust*.9,-z1*.96,'#34589c');
  if(o.cati!==0){const h=ust+2.75;for(let k=0;k<=ar;k+=1){const x=-boy/2+k*boy/ar;q.kutu(x,h/2,z1+.1,.12,h,.12,'#eceef2');q.kutu(x,h+.12,z1/2+.35,.09,.12,-z1+1.3,'#dfe3ea',0,.09)}
    const pn=ar*2;for(let k=0;k<pn;k++)q.kutu(-boy/2+(k+.5)*boy/pn,h+.2,z1/2+.4,boy/pn+.01,.05,-z1+1.7,k%2?'#f6f3ec':['#e3132c','#1477d8','#ffb30f','#19a86b'][(o.renk||0)%4],0,.09);for(let k=0;k<ar;k++)q.kutu(-boy/2+(k+.5)*boy/ar,h+.02,-.2,.7,.08,.2,'#fff7e2',0,0,0,[0,2.6])}
  const dl=o.dolu??.8,sn=(q.O[0]*13.1+q.O[2]*7.7);let t=0;for(let i=0;i<n;i++)for(let x=-boy/2+.4;x<boy/2-.3;x+=.6){t++;const r=abs(sin(t*12.9898+sn)*43758.5453)%1;if(r>dl)continue;const p=q.n(x+(r-.4)*.16,y0+i*H+.05,-i*D-D*.36);kisi(p[0],p[1],p[2],q.O[3],r<.12?.78:1)}}
export function tribun(G,x,y,z,h,boy=24,o={}){resimHazir();const q=new Yer([x,y,z,h]),S=[];tribunYap(q,boy,o,(a,b,c,d,s)=>S.push([a,b,c,d,s]));const m=q.ag();m.name='tribun';G.add(m);seyirci(G,S);return m}

/* ---------- parkurun süsleri ---------- */
let AK=null;// etkin pist: {id,g,P,y,...}
const yan=(P,s,o)=>{const p=P.cizgi(s);return{x:p.x-cos(p.h)*o,z:p.z+sin(p.h)*o,y:p.y,h:p.h}};
/* dünyalarda bariyer dış virajlarda yoldan uzaklaşır: bir yandaki duvarın gerçek uzaklığı (süsler hep onun arkasında durur) */
const kenar=(P,s,e)=>{if(DN.y&&DN.duvar)for(let o=P.D;o<P.D+16;o+=.5){const a=yan(P,s,(o+.5)*e);if(DN.duvar(a.x,a.z,0))return o}return P.D};
const yolda=(x,z)=>x>-188.6&&abs(z)<188.6;// şehirde asfalt adası (kumsal değil)
/* (x,z)'nin r yakınında direk, ağaç, duvar ya da (gizlenmemiş) eşya var mı */
const dolu=(x,z,r,NL)=>{for(const d of daireler){const a=d[0]-x,b=d[1]-z,k=r+d[2];if(a*a+b*b<k*k)return 1}for(const b of kutular)if(x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)return 1;for(const n of NL){const a=n.x-x,b=n.z-z,k=r+min(1.6,max(n.tur.hx||.3,n.tur.hz||.3));if(!n.sak&&a*a+b*b<k*k)return 1}return 0};
const balon=(q,x,y,z,r,c)=>q.geo(new T.IcosahedronGeometry(r,1),c,x,y,z,x*3,y,0,[.12,.12]);
const BR=['#e3132c','#ffb30f','#1477d8','#19a86b','#ff7fb8','#f7f4ee'];
/* balon kemeri */
function balonKemer(q,w,h){const n=34;for(let i=0;i<=n;i++){const a=PI*i/n,x=-cos(a)*w,y=Math.pow(sin(a),.8)*h+.35;for(let k=0;k<2;k++)balon(q,x+(k?.24:-.2)*cos(a*7),y+(k?.2:-.1),(k?.25:-.25),.33+.07*((i*7+k*3)%3),BR[(i+k*2)%6])}}
/* başlangıç–bitiş kapısı: iki kafes kule, damalı köprü, beş çift lamba */
function kapi(q,P,w,basla){const ce='#d8dce4',ko='#2a2d38',H=6.1,yk=[];
  for(const s of[-1,1]){const x=s*w;for(const a of[-.42,.42])for(const b of[-.42,.42])q.kutu(x+a,H/2+.3,b,.1,H+.6,.1,ce);for(let i=0;i<7;i++){const y=.55+i*.88,t=i%2?1:-1;q.kutu(x,y,.42,.06,1.16,.06,ce,0,0,t*.79);q.kutu(x,y,-.42,.06,1.16,.06,ce,0,0,-t*.79);q.kutu(x+.42,y,0,.06,1.16,.06,ce,0,t*.79);q.kutu(x-.42,y,0,.06,1.16,.06,ce,0,-t*.79);q.kutu(x,y+.44,.42,.86,.05,.05,ce);q.kutu(x,y+.44,-.42,.86,.05,.05,ce)}q.kutu(x,.2,0,1.5,.5,1.5,ko);q.kutu(x,.47,0,1.3,.08,1.3,'#ffb30f');for(const z of[.47,-.47])q.lev('tuy'+(s>0?0:2),x,3.1,z*1.1,.86,3.4,{ry:z>0?0:PI,par2:.7});yk.push(x)}
  for(const y of[H+.05,H+1.75])for(const z of[-.42,.42])q.kutu(0,y,z,w*2+.9,.1,.1,ce);const n=Math.round(w*1.5);for(let i=0;i<=n;i++){const x=-w+i*2*w/n;q.kutu(x,H+.05,0,.05,.05,.86,ce);q.kutu(x,H+1.75,0,.05,.05,.86,ce)}
  const lw=min(w*1.36,13.4);for(const z of[.5,-.5]){const o={ry:z>0?0:PI,par2:1.05};q.lev(basla?'basla':'bitis',0,H+.9,z,basla?lw*.52:lw,1.6,o);if(basla)for(const s of[-1,1])q.lev('dama',s*lw*.38,H+.9,z,lw*.24,1.6,o);for(const s of[-1,1])q.lev('dama',s*(lw/2+(w-lw/2)/2-.05),H+.9,z,w-lw/2-.12,1.6,o)}
  q.kutu(0,H+1.98,0,w*2+.6,.3,.5,ko);for(let i=-3;i<=3;i++)q.kutu(i*w/3.6,H+2.32,-.1,.42,.3,.34,'#15161d');q.kutu(0,H-.75,-.12,4.7,.95,.3,ko);q.kutu(0,H-.2,-.1,.2,.3,.2,ko)}
/* kapının beş çift lambası: ayrı örgü (renkleri yarış başlarken değişir) */
function lambalar(q){const Y=new Yigin(),B=[1,1,1];for(let i=0;i<5;i++)for(const k of[0,1]){const g=new T.CircleGeometry(.15,14),p=q.n((i-2)*.86,5.56-k*.4,-.29);g.rotateY(PI+q.O[3]);Y.geo(g,B,p[0],p[1],p[2])}const m=new T.Mesh(Y.yapGeo(),lM);m.matrixAutoUpdate=false;m.renk=-1;return m}
const lambaRenk=(m,n,yesil)=>{const k=yesil?9:n;if(m.renk===k)return;m.renk=k;const c=m.geometry.attributes.color,V=c.count/10;for(let i=0;i<10;i++)for(let v=0;v<V;v++){const yan=(i>>1)<n;if(yesil)c.setXYZ(i*V+v,.1,5,.6);else if(yan)c.setXYZ(i*V+v,6,.12,.06);else c.setXYZ(i*V+v,.05,.012,.012)}c.needsUpdate=true};
/* süre kapıları: şişme kemerler (toplu), üstlerinde sıra numarası ve kazandırdığı saniye */
function sureKapi(A){const {P,y,g}=A,n=kapilar.length;if(!n)return;const kum=P.t.id!==undefined&&0,w0=DN.y?P.D-.25:P.W+1.15,H=DN.y?6.4:5.5,pt=[];for(let i=0;i<=22;i++){const a=PI*i/22,c=cos(a),s=sin(a);pt.push(new T.Vector3(-Math.sign(c)*Math.pow(abs(c),.42)*w0,Math.pow(s,.62)*H,0))}
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pt),44,.46,9),m=new T.InstancedMesh(geo,gM,n),d=new T.InstancedBufferAttribute(new Float32Array(n),1);geo.setAttribute('aG',d);const L=[],q=new Yer;
  kapilar.forEach((s,i)=>{const p=P.cizgi(s),y0=DN.y?p.y:zeminY(p.x,p.z);o3.position.set(p.x,y0-.15,p.z);o3.rotation.set(0,p.h,0);o3.scale.setScalar(1);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);L.push({x:p.x,y:y0,z:p.z,h:p.h});q.O=[p.x,y0,p.z,p.h];
    for(const r of[PI]){const z=-.62;q.kutu(0,H-1.28,z+.1,4.7,1.62,.1,'#15131f');q.lev(R0['+'+y.ek]?'+'+y.ek:'+7',-.78,H-1.28,z,2.9,1.44,{ry:r,par2:1.2});q.lev('n'+min(10,i+1),1.5,H-1.28,z,1.3,1.3,{ry:r,par2:1.2});q.kutu(-1.6,H-.3,z+.1,.05,.5,.05,'#ddd');q.kutu(1.6,H-.3,z+.1,.05,.5,.05,'#ddd')}
    for(const s2 of[-1,1]){q.kutu(s2*w0,.18,0,1.25,.36,1.25,'#23242e');q.lev('tuy'+(i%4),s2*(w0+1.5),2.5,0,.9,3.7,{ry:PI,dal:.5,par:3,par2:.7});q.kutu(s2*(w0+1.5)-s2*.46,2.3,0,.06,4.6,.06,'#e8eaee')}});
  m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;g.add(m);const im=q.ag();im.frustumCulled=false;g.add(im);
  const Y=new Yigin(),b=new T.PlaneGeometry(w0*1.8,H*.92);Y.geo(b,[1,1,0],0,H*.46,0);for(const r of[0,PI/2])Y.geo(new T.PlaneGeometry(3.4,58),[1,1,1],0,H+29,0,r);const pr=new T.Mesh(Y.yapGeo(),pM);pr.layers.set(3);pr.renderOrder=20;g.add(pr);A.kp={m,d,L,pr,no:-1,H,w0}}
/* sıradaki kapıyı işaretle */
function kapiTik(A,D){const K=A.kp,no=D.basla?D.kapi:0;if(K.no===no)return;const a=K.d.array;for(let i=0;i<a.length;i++)a[i]=i<no?2:i===no?1:0;K.d.needsUpdate=true;const L=K.L[no];K.pr.visible=!!L;if(L){K.pr.position.set(L.x,L.y,L.z);K.pr.rotation.y=L.h;K.pr.updateMatrixWorld()}
  if(K.no>=0&&no===K.no+1&&no>0){const q=K.L[no-1],s=sin(q.h),c=cos(q.h);for(const e of[-1,1]){const x=q.x-c*K.w0*e,z=q.z+s*K.w0*e;konfeti(x,q.y+2.6,z,46,.62);for(let i=0;i<16;i++)isikH.at(x,q.y+1+i*.25,z,s*8+Math.random()*5-2.5,2+Math.random()*5,c*8+Math.random()*5-2.5,'#59ff9a',{g:7,d:1,sure:.5+Math.random()*.5,boy:.12,k:5})}}K.no=no}

/* keskin virajların dış tarafına ok levhaları, öncesine 100/50 levhaları (yalnız kıvrımlı parkurlar) */
function oklar(P,B,dunya){const {N,PH,PS,PX,PZ,PY,adim,kap}=P,J=i=>kap?(i%N+N)%N:clamp(i,0,N-1),eg=[];for(let i=0;i<N;i++){const d=PH[J(i+4)]-PH[J(i-4)];eg.push(Math.atan2(sin(d),cos(d))/(8*adim))}
  const L=[];for(let i=0;i<N;){if(abs(eg[i])<1/46){i++;continue}const s=Math.sign(eg[i]);let j=i,t=0,m=0;while(j<i+N&&j-i<N&&(kap||j<N)&&eg[J(j)]*s>1/62){t+=abs(eg[J(j)])*adim;m=max(m,abs(eg[J(j)]));j++}if(t>.62)L.push([i,j,s,t,m]);i=j+1}
  for(const [i,j,s,t,m] of L){/* s>0 sola dönüş: dış taraf sağ (+) */const uz=(j-i)*adim,n=P.t.dunya==='dag'||P.t.dunya==='kanyon'?0/* dağın ve kanyonun kendi ok levhaları var */:clamp(Math.round(t*2.4),2,6);for(let k=0;k<n;k++){const a=J(i+Math.round((.22+.78*(k+.3)/n)*(j-i))),h=PH[a],d=(dunya?kenar(P,PS[a],s)+1.15:P.W+2.1)*s,x=PX[a]-cos(h)*d,z=PZ[a]+sin(h)*d,y0=zeminY(x,z);if(!dunya&&(x>-198.4||x<-234.5||P.yakin(x,z).u<P.W+1.3||dolu(x,z,.9,[])))continue;const y=max(y0,dunya?PY[a]+.75:y0),q=B.al(x,y,z,h-s*.5);q.kutu(-.75,-.4,.06,.09,2.4+(y-y0),.09,'#8d929d');q.kutu(.75,-.4,.06,.09,2.4+(y-y0),.09,'#8d929d');q.kutu(0,1.35,.05,2.5,1.72,.06,'#3b404c');q.lev('ok',0,1.35,-.01,2.36,1.58,{ry:PI,ters:s>0,par2:1})}
    if(dunya&&m>1/34&&P.t.dunya!=='ada'/* adanın kendi fren tabelaları var */)for(const [u,ad] of[[52,'m50'],[100,'m100']]){const a=J(i-Math.round(u/adim));if(!kap&&i*adim<u+20||abs(eg[a])>1/60)continue;const h=PH[a],x=PX[a]-cos(h)*(P.D+1)*s,z=PZ[a]+sin(h)*(P.D+1)*s,y0=zeminY(x,z),y=max(y0,PY[a]+.5),q=B.al(x,y,z,h);q.kutu(0,.1,.05,.1,2.2+(y-y0),.1,'#8d929d');q.lev(ad,0,1.45,-.02,1.3,1.3,{ry:PI,par2:1})}}
  return L}

/* yarış boyunca yoldaki eşyayı, park etmiş arabaları ve kumsalda yatanları kaldırır; susKapat geri koyar */
const SF=new T.Matrix4().makeScale(0,0,0);let gizN=[],gizA=[],gizK=[];
function temizle(P,kol){const q={},kum=P.t.N?1:0,W=P.W,ek=(kol||[]).map(([x,z,dx,dz])=>[x+dx*4.6,z+dz*4.6,dx?4.4:8.4,dz?4.4:8.4]);
  const uz=(x,z)=>P.yakin(x,z,q).u;for(const n of nesneler){if(n.sak||n.tur.havuz||n.y<-20)continue;const t=n.tur,r=min(1.6,max(t.hx||0,t.hz||0)),u=uz(n.x,n.z),kumda=n.x<-197,ag=t.m||0,ad=t.ad;let sil=0;
    if(kumda&&kum){const top=ad==='s_ag'||ad==='s_vdirek';sil=u<W+r+(top?9:ag>9||!ag?1:0)-(ag&&ag<9?1.7:0)}else sil=u<(kum?W+.9:max(W+1.5,7.7))+min(r,.9)||!kum&&u<9.5&&ad!=='lamba'&&ad!=='trafikL'&&P.id!=='gp'&&(q.s<36||P.kap&&q.s>P.UZ-50);
    if(!sil&&P.id!=='gp'&&!t.havuz)for(const [x,z,dx,dz] of kol||[]){const a=(n.x-x)*dx+(n.z-z)*dz,b=(n.x-x)*dz-(n.z-z)*dx;if(abs(a)<.7+r&&abs(b)<13.4&&!(ad==='lamba'||ad==='trafikL'))sil=1}
    if(!sil)for(const k of ek)if(abs(n.x-k[0])<k[2]+r&&abs(n.z-k[1])<k[3]+r&&hypot(n.x-k[0],n.z-k[1])<9.5&&!(ad==='lamba'||ad==='trafikL'))sil=1;
    if(!sil)continue;n.sak=1;if(n.c)n.c.yok=1;if(n.yer.length)matris(n,SF);if(t.L3)guncel(n);gizN.push(n)}
  for(const o of trafik.liste){if(!o.park||o.gizli)continue;let y=uz(o.x,o.z)<11.5;if(!y)for(const k of ek)if(abs(o.x-k[0])<k[2]+2.6&&abs(o.z-k[1])<k[3]+2.6)y=1;if(y){o.gizli=1;o.c.yok=1;gizA.push(o)}}
  if(IN)for(const p of IN.yayalar){if(p.gizli||p.yol||p.ys)continue;const x=p.x,z=p.z;if(x===undefined)continue;if(uz(x,z)<W+(kum?3.4:2.4)||p.nes&&p.nes.sak){p.gizli=1;gizK.push(p)}}}
function geriAl(){for(const n of gizN){n.sak=0;nesneGeri(n)}for(const o of gizA){o.gizli=0;o.c.yok=0}for(const p of gizK)p.gizli=0;gizN=[];gizA=[];gizK=[]}

/* cadde parkurunda başlangıcın iki kaldırımına reklam panoları ve arkasına ayakta seyirciler */
/* park: yalnız duvarı olmayan parkların ve meydanların kenarı kapatılır (kestirmeye girip kaybolunmasın), seyircisi seyrektir */
function kaldirim(P,B,A,s0,s1,NL,park){for(const e of[-1,1]){let bas=null,son=null,h0=0;const kapat=()=>{if(bas&&son){const x0=min(bas[0],son[0]),x1=max(bas[0],son[0]),z0=min(bas[1],son[1]),z1=max(bas[1],son[1]);A.kutu.push([x0-.15,z0-.15,x1+.15,z1+.15,2.4])}bas=null};
    for(let s=s0,i=0;s<s1;s+=5,i++){const p=yan(P,s+2.5,8.95*e),r=yan(P,s+2.5,0),ax=abs(sin(p.h))<.02||abs(cos(p.h))<.02;/* sokak ağzı ve viraj boş kalır */const u=abs(sin(p.h))>.5?r.x:r.z,kv=RD.some(v=>abs(u-v)<(park?16.4:17.5)),o=park&&yan(P,s+2.5,20*e);if(!ax||kv||park&&!OZEL[Math.round((o.x+144)/72)+','+Math.round((o.z+144)/72)]||P.yakin(p.x,p.z).u<8.4){kapat();continue}
      const y=.15,q=B.al(p.x,y,p.z,p.h);q.lev('ad'+((i*3+(e>0?2:0)+A.no)%8),.06*e,.55,0,4.9,.92,{ry:e*PI/2,par2:.4});q.kutu(-.03*e,.55,0,.07,1,4.96,'#dfe2e8');for(const z of[-2.3,0,2.3])q.kutu(-.32*e,.4,z,.5,.06,.06,'#8d929d');const a=yan(P,s,8.95*e),b=yan(P,s+5,8.95*e);if(!bas)bas=[a.x,a.z];son=[b.x,b.z];
      if(!park&&s<26&&s>-34){const w=yan(P,s+2.6,9.66*e);if(!dolu(w.x,w.z,.3,NL))A.ys.push([w.x,w.z,w.h+e*PI/2])}
      for(let k=0;k<9;k++)for(let m=0;m<2;m++){if(park&&(m||k%3))continue;if(!m&&k>2&&k<6&&s<26&&s>-34)continue;const t=abs(sin((s+k*1.7+m*31+e*7)*12.9)*4375.5)%1;if(t>(m?.5:.78))continue;const w=yan(P,s+.35+k*.55+(t-.4)*.3,(9.72+m*.72+t*.2)*e);if(dolu(w.x,w.z,.28,NL))continue;B[m||s>6||s<-32?'kisi':'yakin'](w.x,zeminY(w.x,w.z),w.z,w.h+e*PI/2,t<.13?.76:1)}}kapat()}}
/* yolun üstünde iki yandan gerili flama ipi */
function flama(P,B,s,w,h){const p=P.cizgi(s),q=B.al(p.x,DN.y?p.y:0,p.z,p.h),n=Math.round(w*2/.62);for(const e of[-1,1])q.kutu(e*w,h/2,0,.12,h+.3,.12,'#e8eaee');const e=x=>h-1.1*(1-(x/w)**2);for(let i=0;i<n;i++){const x=-w+(i+.5)*2*w/n,y=e(x),y2=e(x+w/n),c=new T.Color(BR[i%6]),C=[c.r,c.g,c.b],a=q.n(x-.24,y,0),b=q.n(x+.24,y2,0),d=q.n(x,y-.52,0),N=[sin(p.h),0,cos(p.h)];for(const [v,W] of[[a,0],[d,.7],[b,0]])q.y.uc(v[0],v[1],v[2],N,UA[0],UA[1],C,{aW:[W,.35]});q.kutu(x,(y+y2)/2,0,2*w/n+.02,.025,.025,'#f2f2f2',0,0,Math.atan2(y2-y,w/n))}}
/* final gecesinde caddenin üstünde sıcak ışıklı ampul ipi */
function isikIpi(P,B,s,w,h){const p=P.cizgi(s),q=B.al(p.x,DN.y?p.y:0,p.z,p.h),n=22,e=x=>h-1.3*(1-(x/w)**2);for(const t of[-1,1])q.kutu(t*w,h/2,0,.12,h+.3,.12,'#3a3d48');for(let i=0;i<n;i++){const x=-w+(i+.5)*2*w/n,y=e(x),a=e(x-w/n),b=e(x+w/n);q.kutu(x,(a+b)/2,0,2*w/n+.02,.03,.03,'#23242c',0,0,Math.atan2(b-a,2*w/n));q.geo(new T.OctahedronGeometry(.15,0),['#ffc667','#ff5f4a','#ffd98a','#57b8ff','#ffe9c0','#5fe08a'][i%6],x,y-.2,0,0,0,0,[0,4.2])}}
/* bitişte küçük kürsüde damalı bayrak sallayan görevli */
function gorevli(P,B,s,o,NL){const a=yan(P,s,o),y=zeminY(a.x,a.z);if(NL&&dolu(a.x,a.z,.5,NL))return;const e=o>0?1:-1,q=B.al(a.x,y,a.z,a.h);q.kutu(0,.6,0,1.1,1.3,1.1,'#e3132c');q.kutu(0,1.27,0,1.24,.08,1.24,'#f7f4ee');q.kutu(e*.36,2.95,.12,.05,2.3,.05,'#e8eaee',0,0,e*.22);q.lev('damaB',e*.36+e*.86,3.62,.12,1.5,1.05,{dal:.95*(e>0?1:1),par:5,par2:.8});B.yakin(a.x,y+1.31,a.z,a.h+PI,1.02)}
/* kumda yolun iki kenarını gösteren çubuk ve küçük bayraklar */
function cubuklar(P,B,kp){for(let s=0,i=0;s<P.UZ;s+=9.5,i++){const p=P.cizgi(s);if(p.x>-197.6)continue;for(const e of[-1,1]){const a=yan(P,s,(P.W+1.25)*e);if(a.x>-198.6||a.x<-235||P.yakin(a.x,a.z).u<P.W+.7||kp.some(k=>abs(k-s)<4)||dolu(a.x,a.z,.35,[]))continue;const y=zeminY(a.x,a.z),q=B.al(a.x,y,a.z,a.h),c=e>0?'#e3132c':'#1477d8';for(let k=0;k<4;k++)q.boru(0,.16+k*.32,0,.045,.32,k%2?c:'#f7f4ee',6);const C=new T.Color(c),K=[C.r,C.g,C.b],N=[sin(a.h),0,cos(a.h)];for(const [x,Y,W] of[[0,1.42,0],[.62*e,1.2,.5],[0,.98,0]]){const v=q.n(x,Y,0);q.y.uc(v[0],v[1],v[2],N,UA[0],UA[1],K,{aW:[W,.3]})}}}}

/* ---------- kur, her adım, kapat ---------- */
const sil=A=>{A.g.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()});sc.remove(A.g);for(let i=FOT.length;i--;)if(A.fot.includes(FOT[i][0]))FOT.splice(i,1)};
export function susKur(P,y,kol=P.kol||[]){susKapat();if(y.hikaye)return;resimHazir();yagmur.hedef=(y.islak||0)>.5&&P.t.dunya!=='ada'/* adanın kendi yağmuru var */?1:0;const sehir=P.t.dunya==='sehir';if(sehir)temizle(P,kol);
  const ad=P.id+y.kural+(y.ek||'');if(!AK||AK.ad!==ad){if(AK)sil(AK);const f0=FOT.length,no=max(0,YARISLAR.indexOf(y)),kup=no<4?0:no<8?1:no<12?2:3,g=new T.Group,B=new Kareler,A=AK={ad,id:P.id,g,P,y,kutu:[],no,kup,kp:null,lm:null,fot:[],ys:[]};g.name='pistSus';sc.add(g);
    const kum=!!(sehir&&P.t.N),w=sehir?(kum?P.W+2:9.6):P.D+1.3,s=P.cizgi(0),b=P.kap?s:P.cizgi(P.UZ);
    // başlangıç / bitiş kapısı (hikâyenin pistinde şehrin kendi kapısı durur)
    A.kap=[];if(P.id!=='gp')for(const p of P.kap?[s]:[s,b]){const y0=sehir?zeminY(p.x,p.z):p.y,q=B.al(p.x,y0,p.z,p.h);if(P.t.dunya!=='ada')/* adanın kendi başlangıç köprüsü var */kapi(q,P,p.x<-197?min(w,7.1):w,!P.kap&&p===s);A.kap.push({x:p.x,y:y0,z:p.z,h:p.h,w});if(sehir&&!kum)for(const e of[-1,1]){const u=q.n(e*(p.x<-197?7.1:w),0,0);A.kutu.push([u[0]-.6,u[2]-.6,u[0]+.6,u[2]+.6,6])}if(!A.lm&&P.t.dunya!=='ada'){A.lm=lambalar(q);g.add(A.lm)}}
    else A.kap.push({x:-180,y:0,z:86,h:PI,w:9.6});
    if(sehir&&!kum){const NL=nesneler.filter(n=>!n.sak&&n.y>-9&&P.yakin(n.x,n.z).u<14);kaldirim(P,B,A,-46,34,NL);if(!P.kap)kaldirim(P,B,A,P.UZ-150,P.UZ-108,NL);if(P.id!=='gp')kaldirim(P,B,A,P.kap?36:37,P.kap?P.UZ-48:P.UZ-152,NL,1);
      let k=0,son=-1e9;for(const [x,z,dx,dz,duz] of kol.map(k=>[...k,P.yakin(k[0]-k[2]*13.5,k[1]-k[3]*13.5).s]).sort((a,b)=>a[5]-b[5])){const s=P.yakin(x-dx*13.5,z-dz*13.5).s;if(s-son<[70,90,80,44][kup]||x*dx>205)continue;son=s;k++;const q=B.al(x+dx*1.9,0,z+dz*1.9,Math.atan2(-dx,-dz));tribunYap(q,12.4,{sira:duz?6:5,cati:duz?1:0,alt:1.15,renk:k,bez:k*3+no,dolu:.8},(a,b,c,d,e)=>B.kisi(a,b,c,d,e))}}
    if(kum){const p=yan(P,1,-8.1),q=B.al(p.x,zeminY(p.x,p.z)-.25,p.z,p.h-PI/2);A.kutu.push([p.x-.1,p.z-9.6,p.x+4.3,p.z+9.6,4]);tribunYap(q,19,{sira:5,bez:2,renk:2},(a,b,c,d,e)=>B.kisi(a,b,c,d,e));cubuklar(P,B,Array.from({length:y.kapi||0},(_,i)=>P.UZ*(i+1)/(y.kapi+1)));A.ys=[29,31.4,33,37.6,39.2,41,43.4].map(z=>[-195.3,z,PI/2]);for(const [u,e] of[[14,-1],[-14,-1],[24,1],[-22,1]]){const a=yan(P,u,(P.W+3)*e),r=B.al(a.x,zeminY(a.x,a.z),a.z,a.h);r.lev('tuy'+((u+28)%4),.45,2.7,0,.95,3.8,{ry:PI,dal:.5,par:3});r.lev('tuy'+((u+28)%4),.45,2.7,.02,.95,3.8,{dal:.5,par:3});r.kutu(0,2.4,0,.07,4.9,.07,'#e8eaee')}
      for(const [x,z,yn,boy] of P.t.bar||[])if(yn)for(let i=0,n=Math.round(boy/4.9);i<n;i++)for(const e of[-1,1])B.al(x,zeminY(x,z)*0,z,0).lev('ad'+((i*2+e+9)%8),e*.3,.62,(i+.5)*boy/n-boy/2,boy/n-.1,.8,{ry:e*PI/2,par2:.45})}
    if(P.t.N)oklar(P,B,!sehir);
    {const u=P.kap?3.4:P.UZ+3.4;for(const e of P.id==='gp'?[]:kum?[-1]:[-1,1]){if(e<0&&!kum&&!P.kap)continue;gorevli(P,B,u,e*(sehir&&!kum?(P.kap?10.1:7.2):sehir?w+1.5:kenar(P,u,e)+2.8),null)}}
    if(kup===0||kup===3){if(sehir&&!kum){let sn=-99;for(let u=58;u<P.UZ-56;u+=3){if(u-sn<(kup===3?38:64))continue;const p=P.cizgi(u),a=abs(sin(p.h))<.03||abs(cos(p.h))<.03,v=abs(sin(p.h))>.5?p.x:p.z,m=yan(P,u,9.3),n=yan(P,u,-9.3);if(!a||p.x<-186||RD.some(r=>abs(v-r)<15)||dolu(m.x,m.z,.25,[])||dolu(n.x,n.z,.25,[]))continue;sn=u;(kup===3?isikIpi:flama)(P,B,u,9.3,kup===3?7.9:7.4)}}
      if(kup===0){const u=kum?20:P.UZ*.46;let en=u;if(!kum)for(let v=u-30;v<u+30;v+=4){const a=P.cizgi(v-8).h-P.cizgi(v+8).h;if(abs(sin(a))<.05&&!(sehir&&!kum&&RD.some(r=>abs((abs(sin(P.cizgi(v).h))>.5?P.cizgi(v).x:P.cizgi(v).z)-r)<16))){en=v;break}}const p=P.cizgi(en),q=B.al(p.x,sehir?zeminY(p.x,p.z):p.y,p.z,p.h);balonKemer(q,sehir?(kum?6.4:9.1):max(kenar(P,en,1),kenar(P,en,-1))+.7,6.6)}}
    if(!sehir){for(const u of[-34,-20,20,36,54])for(const e of[-1,1]){if(!P.kap&&(u<-P.s0+6||u>P.UZ))continue;const a=yan(P,u,(kenar(P,u,e)+1.1)*e),y0=zeminY(a.x,a.z),q=B.al(a.x,y0,a.z,a.h),t='tuy'+((u+40)%4);q.kutu(0,2.4,0,.07,4.9,.07,'#e8eaee');q.lev(t,.46,2.8,0,.95,3.8,{ry:PI,dal:.5,par:3});q.lev(t,.46,2.8,.02,.95,3.8,{dal:.5,par:3})}}
    // dünyalarda başlangıcın iki yanında, duvarın arkasında ayakta seyirciler (yer yolla aynı düzeydeyse)
    if(!sehir)for(const e of P.id.startsWith('ada')?[-1]/* sağda garajlar var */:[-1,1])for(let u=7;u<34;u+=.72){if(abs(u-20)<.8)continue;for(let m=0;m<2;m++){const t=abs(sin((u+m*31+e*7+no)*12.9)*4375.5)%1;if(t>(m?.42:.66)||!P.kap&&u>P.UZ-9)continue;const a=yan(P,u+(t-.3)*.4,(kenar(P,u,e)+1.9+m*.85+t*.35)*e),y0=zeminY(a.x,a.z);if(abs(y0-a.y)<1.1)B[m||u>19?'kisi':'yakin'](a.x,y0,a.z,a.h+e*PI/2,t<.12?.76:1)}}
    B.bitir(g);A.fot=FOT.slice(f0).map(f=>f[0]);A.isit=3}
  const A=AK;A.y=y;A.g.visible=true;if(A.ys.length)IN?.seyirciKoy?.(A.ys);ekKutu.push(...A.kutu);A.dis=0;if(sehir){A.kt=[...ekKutu];A.ub=A.kt.map(b=>P.yakin((b[0]+b[2])/2,(b[1]+b[3])/2).u);A.ka=A.kt.map(()=>0)}else A.kt=null;A.bit=0;A.bT=0;A.acik=1;if(A.kp)A.kp.no=-1;if(A.lm)lambaRenk(A.lm,0);
  // ilk karelerde hepsi çizilsin ki yarış sırasında ekran kartına ilk kez yüklenen parça takılma yapmasın
  if(A.isit)A.g.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;o.isitma=1}})}
/* parkurun dışına düşen araba geri dönebilsin: araba ile yol arasında kalan setler o yola dönene kadar geçirgen olur (dışarı çıkarken yine kapalıdır) */
const yQ={},it=(A,i,k)=>{if(A.ka[i]===k)return;A.ka[i]=k;const b=A.kt[i],d=k?1e5:-1e5;b[0]+=d;b[2]+=d};
function geriYol(A){const c=U.uCar.value,u=A.P.yakin(c.x,c.z,yQ).u;if(u>9.4){A.dis=1;for(let i=0;i<A.kt.length;i++)it(A,i,A.ub[i]<u-.5?1:0)}else if(A.dis&&u<6.4){A.dis=0;for(let i=0;i<A.kt.length;i++)it(A,i,0)}}
let fT=0;
export function susTik(dt,D){const A=AK;if(!A||!A.acik)return;if(!A.kp&&A.y.kural==='zaman'&&kapilar.length)sureKapi(A);if(A.kp)kapiTik(A,D);
  if(A.kt&&D.basla&&!D.bitti)geriYol(A);
  if(A.isit&&D.basla){A.isit=0;A.g.traverse(o=>{if(o.isitma){o.frustumCulled=true;o.isitma=0}})}
  if(A.lm){if(!D.basla){const u=document.getElementById('isik')?.children;let n=0;if(u)for(let i=0;i<5;i++)if(u[i]?.classList.contains('y'))n++;lambaRenk(A.lm,n)}else lambaRenk(A.lm,0,D.sure<2.6)}
  // uzaktaki kalabalık çizilmez
  if(!A.isit&&(A.uz=(A.uz||0)+1)%20===0){const c=U.uCar.value;for(const m of A.fot){const b=m.boundingSphere;m.visible=hypot(b.center.x-c.x,b.center.z-c.z)<b.radius+115}}
  // gece tribünlerde fotoğraf ışıkları
  if(U.uNight.value>.45&&(fT-=dt)<0&&FOT.length){fT=.05+Math.random()*.16;const f=FOT[floor(Math.random()*FOT.length)],p=f[1][floor(Math.random()*f[1].length)],dx=p[0]-U.uCar.value.x,dz=p[2]-U.uCar.value.z;if(A.fot.includes(f[0])&&dx*dx+dz*dz<9000)isikH.at(p[0]+sin(p[3])*.3,p[1]+1.5,p[2]+cos(p[3])*.3,0,0,0,'#eef4ff',{sure:.1,boy:.9,k:7,tip:2})}
  // finalde başlangıç kapısından kıvılcım fıskiyesi, yarış boyunca uzakta havai fişek
  if(A.kup===3&&D.basla&&!D.bitti){const K=A.kap[0],c=U.uCar.value,f=U.uFar.value,yk=hypot(c.x-K.x,c.z-K.z);if(D.sure<2.6||yk<70)for(const e of[-1,1])for(let i=0;i<2;i++)isikH.at(K.x-cos(K.h)*(K.w-.2)*e,K.y+6.9,K.z+sin(K.h)*(K.w-.2)*e,Math.random()*3-1.5,4+Math.random()*4.5,Math.random()*3-1.5,Math.random()<.3?'#fff3cf':'#ffb347',{g:9,d:.4,sure:.8+Math.random()*.7,boy:.2,k:8});
    if((A.fs=(A.fs??1)-dt)<0){A.fs=1.5+Math.random()*1.8;const u=170+Math.random()*60,v=(Math.random()-.5)*70;fisek(c.x+f.x*u-f.y*v,c.z+f.y*u+f.x*v,38+Math.random()*24,1.3)}}
  // kazanana bitiş kapısından konfeti; finalde havai fişek
  if(D.bitti&&!A.bit){A.bit=1;A.bT=0;A.kon=0;A.kaz=D.yer===1&&!D.kaldi}if(A.bit&&A.kaz){A.bT+=dt;const K=A.kap[A.kap.length-1];if(A.kon<4&&A.bT>A.kon*.42){A.kon++;for(const e of[-1,1])konfeti(K.x-cos(K.h)*K.w*.9*e,K.y+3.4,K.z+sin(K.h)*K.w*.9*e,60,1.15)}
    if(A.kup===3&&A.fi!==floor(A.bT/.55)&&A.bT<7){A.fi=floor(A.bT/.55);fisek(K.x+(Math.random()-.5)*70,K.z+(Math.random()-.5)*70)}}}
export function susKapat(){yagmur.hedef=0;if(AK&&AK.acik){if(AK.ys.length)IN?.seyirciKoy?.(null);AK.acik=0;AK.g.visible=false;if(AK.kt)for(let i=0;i<AK.kt.length;i++)it(AK,i,0)}geriAl()}
/* yarış hazırlığında (yükleme yazısının arkasında) bir kez çizilsin diye: süslerin ve yağmurun grupları */
export const susGrup=()=>{const A=AK;if(!A||!A.acik)return[];if(!A.kp&&A.y.kural==='zaman'&&kapilar.length)sureKapi(A);return yagmur.hedef&&yagmur.o?[A.g,yagmur.o]:[A.g]};
