/* Kayıp Albüm – sokak eşyası: lamba, trafik ışığı, levha, çöp kutusu, bank, saksı, kafe takımı, durak, pazar tezgâhı, yol çalışması, bisiklet…
   Hepsi kodla modellenir (üç ayrıntı kademesi), nesne.js'in toplu çizimiyle çizilir ve fizikte gerçek kütlesiyle durur.
   Direkler çarpınca bükülür, hızlı çarpınca dibinden kopup uçar; hafif eşya savrulur; musluk fışkırır; cam dağılır.
   sokakKur({lamba,trafikL,bank}): esya.js'in verdiği yerlere ve kaldırımlara eşyayı koyar (nesneKur'dan önce, bir kez) */
import {T,PI,U,cvs,tex,clamp,lerp,sc} from './cekirdek.js';
import {BC,RD,BH,HW,KY,OZEL,ISKELE,Yigin,renk,zeminY,kutular} from './sehir.js';
import {nesneTur,nesneEkle,nesneler,turler,havuzKur,parcaAt,guncel,oynat,bukNok,atlas,CINS,sesCal,nesneAn,gizle} from './nesne.js';
import {tasi,uyandir,OY} from './fizik.js';
import * as EF from './efekt.js';
const {abs,min,max,hypot,sin,cos,atan2,sqrt,floor,round,random,exp,sign}=Math,R=(a,b)=>a+random()*(b-a);
let td=77123;const rs=()=>(td=(td*16807)%2147483647)/2147483647,rq=(a,b)=>a+rs()*(b-a),sec=a=>a[floor(rs()*a.length)];
const V=(x,y,z)=>new T.Vector3(x,y,z),YU=V(0,1,0);

/* ---------- resimli yüzeyler: 4×4 göz ---------- */
const GOZ=256;
atlas.value=tex(cvs(1024,1024,x=>{x.fillStyle='#888';x.fillRect(0,0,1024,1024);const g=(i,f)=>{x.save();x.translate(i%4*GOZ,(i>>2)*GOZ);x.beginPath();x.rect(0,0,GOZ,GOZ);x.clip();f();x.restore()},dol=(c)=>{x.fillStyle=c;x.fillRect(0,0,GOZ,GOZ)},yaz=(t,X,Y,p,c,f='800')=>{x.fillStyle=c;x.font=f+' '+p+'px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y)},cem=(X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill()},cok=(P,c)=>{x.fillStyle=c;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.fill()};
  const leke=(n,c)=>{for(let i=0;i<n;i++){x.fillStyle=c;x.beginPath();x.ellipse(rs()*256,rs()*256,rs()*9+1,rs()*5+1,rs()*7,0,7);x.fill()}};
  g(0,()=>{dol('#f4f2ec');cem(128,128,126,'#c9161d');cem(128,128,96,'#f7f5ef');yaz('30',128,136,130,'#15161a')});
  g(1,()=>{dol('#c9161d');cok([[128,34],[226,208],[30,208]],'#f7f5ef');cem(128,96,13,'#15161a');x.strokeStyle='#15161a';x.lineCap='round';x.lineWidth=13;for(const l of[[128,116,126,150],[126,150,104,192],[126,150,150,190],[128,122,102,142],[128,122,152,146]]){x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke()}});
  g(2,()=>{dol('#1650a8');x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(12,12,232,232);yaz('P',128,140,210,'#ffffff')});
  g(3,()=>{dol('#c2131b');x.strokeStyle='#fff';x.lineWidth=9;const P=[];for(let i=0;i<8;i++){const a=PI/8+i*PI/4;P.push([128+cos(a)*122,128+sin(a)*122])}x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.stroke();yaz('DUR',128,136,106,'#fff')});
  g(4,()=>{dol('#17457c');x.fillStyle='#ffffff';x.fillRect(16,16,224,120);x.fillStyle='#17457c';x.beginPath();x.roundRect(62,34,132,78,12);x.fill();x.fillStyle='#fff';for(let i=0;i<4;i++)x.fillRect(74+i*29,46,22,26);cem(90,112,11,'#0e2c50');cem(166,112,11,'#0e2c50');yaz('DURAK',128,168,56,'#fff');yaz('72  ·  108  ·  180',128,214,30,'#ffcf5a','600')});
  g(5,()=>{dol('#c9161d');cem(128,128,126,'#c9161d');x.fillStyle='#fff';x.fillRect(38,104,180,48)});
  g(6,()=>{const q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,'#ff8f5a');q.addColorStop(.55,'#e84a7a');q.addColorStop(1,'#43206e');x.fillStyle=q;x.fillRect(0,0,256,256);cem(128,120,52,'#ffe0a0');x.fillStyle='#2a1448';for(const X of[52,204]){x.fillRect(X-4,110,8,146);for(let i=0;i<7;i++){x.save();x.translate(X,112);x.rotate(i*.9);x.beginPath();x.ellipse(22,-6,27,6,.3,0,7);x.fill();x.restore()}}yaz('YILBAŞI',128,196,54,'#fff');yaz('SAHİL KONSERİ',128,232,28,'#ffe0a0','600')});
  g(7,()=>{dol('#f3ead8');x.fillStyle='#1f7a6d';x.fillRect(0,0,256,70);yaz('LUNAPARK',128,38,52,'#fff3d8');x.strokeStyle='#c8313a';x.lineWidth=7;x.beginPath();x.arc(128,158,62,0,7);x.stroke();x.lineWidth=3;for(let i=0;i<8;i++){const a=i*PI/4;x.beginPath();x.moveTo(128,158);x.lineTo(128+cos(a)*62,158+sin(a)*62);x.stroke();cem(128+cos(a)*62,158+sin(a)*62,9,['#d98a1f','#2b57a8'][i%2])}yaz('DÖNME DOLAP',128,240,26,'#1b1820','600')});
  g(8,()=>{dol('#1c2220');leke(26,'#ffffff0a');x.strokeStyle='#a8703c';x.lineWidth=16;x.strokeRect(8,8,240,240);x.fillStyle='#ffd07a';x.font='400 40px Pacifico,cursive';x.textAlign='center';x.fillText('Bugün',128,62);yaz('Kahve + kek',128,98,29,'#f3efe4','600');yaz('Taze limonata',128,130,29,'#f3efe4','600');yaz('Kumpir',128,162,29,'#f3efe4','600');yaz('★ Waffle ★',128,204,38,'#ff9fb4')});
  g(9,()=>{dol('#22262c');x.fillStyle='#efece2';x.fillRect(26,30,204,196);yaz('SAHİL POSTASI',128,56,33,'#16171a');x.fillStyle='#8aa4b8';x.fillRect(38,80,108,76);x.fillStyle='#e2b67c';x.fillRect(38,128,108,28);x.fillStyle='#55585e';for(let i=0;i<8;i++)x.fillRect(156,82+i*10,62,4);for(let i=0;i<5;i++)x.fillRect(38,170+i*10,180,4);x.fillStyle='#ffffff30';cok([[60,0],[120,0],[40,256],[-20,256]],'#ffffff20')});
  g(10,()=>{dol('#e9b61c');x.fillStyle='#1d3f7a';x.fillRect(0,86,256,84);yaz('POSTA',128,132,74,'#ffe9a8')});
  g(11,()=>{dol('#c9161d');cok([[128,34],[226,208],[30,208]],'#ffd21f');cem(118,104,12,'#15161a');cok([[96,192],[116,122],[134,126],[128,192]],'#15161a');cok([[128,126],[182,178],[176,184],[122,136]],'#15161a');cok([[160,200],[210,200],[186,174]],'#15161a')});
  g(12,()=>{dol('#f6f3ec');x.fillStyle='#d5202a';for(let i=-2;i<7;i++)cok([[i*52,0],[i*52+26,0],[i*52+26+90,256],[i*52+90,256]],'#d5202a');leke(16,'#6b5a4a22')});
  g(13,()=>{dol('#b88a58');for(let i=0;i<70;i++){x.fillStyle=i%2?'#a87b4a22':'#c99b6822';x.fillRect(0,i*4,256,2)}x.fillStyle='#d9c08acc';x.fillRect(108,0,40,256);x.strokeStyle='#5d4022';x.lineWidth=6;for(const X of[40,74]){x.beginPath();x.moveTo(X,232);x.lineTo(X,196);x.moveTo(X-12,208);x.lineTo(X,194);x.lineTo(X+12,208);x.stroke()}yaz('KIRILIR',204,216,30,'#5d4022','700');leke(10,'#5d402222')});
  g(14,()=>{dol('#1f6f5a');x.fillStyle='#fff3d8';x.font='400 58px Pacifico,cursive';x.textAlign='center';x.fillText('Taze',128,112);yaz('MEYVE · SEBZE',128,164,36,'#ffd07a','700')});
  g(15,()=>{const q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,'#c2131b');q.addColorStop(1,'#8f0e2c');x.fillStyle=q;x.fillRect(0,0,256,256);x.strokeStyle='#ffd873';x.lineWidth=7;x.strokeRect(12,12,232,232);x.fillStyle='#ffe9b0';for(let i=0;i<6;i++){x.save();x.translate(128,92);x.rotate(i*PI/3);x.fillRect(-4,-50,8,50);x.fillRect(-16,-38,32,6);x.restore()}yaz('MUTLU',128,176,52,'#fff');yaz('YILLAR',128,218,44,'#ffd873')})}),{an:8});
const uvc=(i,u,v)=>[(i%4+.012+.976*u)/4,1-((i>>2)+1-.012-.976*v)/4];

/* ---------- kalıp: malzemeli parça toplayıcı ---------- */
const E3=[[1,0,0],[0,1,0],[0,0,1]];
/* kenarları pahlı kutu */
function pah(w,h,d,b){const D=[w/2,h/2,d/2],P=[],N=[],ek=(Q,n)=>{for(let i=1;i<Q.length-1;i++){let a=Q[0],c=Q[i],e=Q[i+1];const u=[0,1,2].map(k=>c[k]-a[k]),v=[0,1,2].map(k=>e[k]-a[k]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(x[0]*n[0]+x[1]*n[1]+x[2]*n[2]<0)[c,e]=[e,c];P.push(...a,...c,...e);N.push(...n,...n,...n)}};
  for(let k=0;k<3;k++){const l=(k+1)%3,m=(k+2)%3;for(const s of[-1,1]){const q=(a,c)=>{const p=[0,0,0];p[k]=s*D[k];p[l]=a*(D[l]-b);p[m]=c*(D[m]-b);return p},n=[0,0,0];n[k]=s;ek([q(-1,-1),q(1,-1),q(1,1),q(-1,1)],n);for(const t of[-1,1]){const A=c=>{const p=[0,0,0];p[k]=s*D[k];p[l]=t*(D[l]-b);p[m]=c*(D[m]-b);return p},B=c=>{const p=[0,0,0];p[k]=s*(D[k]-b);p[l]=t*D[l];p[m]=c*(D[m]-b);return p},e=[0,0,0];e[k]=s*.707;e[l]=t*.707;ek([A(-1),B(-1),B(1),A(1)],e)}}}
  for(const a of[-1,1])for(const c of[-1,1])for(const e of[-1,1])ek([[a*D[0],c*(D[1]-b),e*(D[2]-b)],[a*(D[0]-b),c*D[1],e*(D[2]-b)],[a*(D[0]-b),c*(D[1]-b),e*D[2]]],[a*.577,c*.577,e*.577]);
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));return g}
/* aynı yerdeki köşelerin yönünü ortala: yumuşak yüzey */
function yumu(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,H={},k=i=>round(p.getX(i)*2e3)+','+round(p.getY(i)*2e3)+','+round(p.getZ(i)*2e3);for(let i=0;i<p.count;i++){const h=H[k(i)]=H[k(i)]||[0,0,0];h[0]+=n.getX(i);h[1]+=n.getY(i);h[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const h=H[k(i)],l=hypot(...h)||1;n.setXYZ(i,h[0]/l,h[1]/l,h[2]/l)}return g}
class Kal extends Yigin{
  constructor(q){super({aM:4,aE:1});this.k=q;this.M=[.7,0,0,0];this.w=0}
  /* malzeme: cins, pürüz, metal, gizlenebilir parça no, 1 örnek rengiyle boyanır */
  m(c,r=.7,me=0,p=0,b=0){this.M=[r,me,CINS[c],b+2*p];return this}
  bl(n){return this.k===0?n:this.k===1?max(5,round(n*.6)):max(3,round(n*.34))}
  g(g,C,x=0,y=0,z=0,ry=0,rx=0,rz=0){return this.geo(g,C,x,y,z,ry,rx,rz,{aM:this.M,aE:[this.w]})}
  /* torna: [[yarıçap,yükseklik],...] */
  to(P,C,x=0,y=0,z=0,n=14,ry=0,rx=0,rz=0){if(this.k===2&&P.length>5)P=P.filter((p,i)=>i===0||i===P.length-1||i%3===0);return this.g(new T.LatheGeometry(P.map(p=>new T.Vector2(max(p[0],.0001),p[1])),this.bl(n)),C,x,y,z,ry,rx,rz)}
  /* a'dan b'ye çubuk */
  cu(a,b,r,C,n=8,r2=r){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r2,r,L,this.bl(n),1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(YU,d.divideScalar(L)));return this.g(g,C,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
  /* noktalardan geçen boru */
  bo(P,r,C,n=7,ks=12,kap=false){return this.g(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p)),kap),this.k===0?ks:this.k===1?max(3,round(ks*.55)):max(2,round(ks*.3)),r,this.bl(n),kap),C)}
  /* kutu; b: kenar pahı. Doku koordinatı uzun kenar boyunca metre (tahta damarı) */
  ku(x,y,z,w,h,d,C,o={}){const g=o.b&&this.k===0?pah(w,h,d,o.b):new T.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position,D=[w,h,d],L=w>=h&&w>=d?0:h>=d?1:2,u=new Float32Array(p.count*2),q=1+rs()*2,s=rs()*5+1;for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)];u[i*2]=c[L]+D[L]/2+q;u[i*2+1]=c[(L+1)%3]+c[(L+2)%3]*.7+s}g.setAttribute('uv',new T.BufferAttribute(u,2));return this.g(g,C,x,y,z,o.ry||0,o.rx||0,o.rz||0)}
  /* resimli dikdörtgen: i. göz */
  re(i,x,y,z,w,h,ry=0,rx=0,rz=0,g=null){g=g||new T.PlaneGeometry(w,h);const u=g.attributes.uv,M=this.M;for(let k=0;k<u.count;k++)u.setXY(k,...uvc(i,u.getX(k),u.getY(k)));this.M=[M[0],M[1],CINS.resim,M[3]&~1];this.g(g,'#ffffff',x,y,z,ry,rx,rz);this.M=M;return this}
  kure(r,C,x,y,z,a=10,b=7,sy=1){return this.g(new T.SphereGeometry(r,this.bl(a),max(3,this.bl(b))).scale(1,sy,1),C,x,y,z)}
  /* küçük yaprak: iki üçgen */
  ya(x,y,z,b,C,a,e){const c=renk(C),d=[sin(a)*cos(e),sin(e),cos(a)*cos(e)],s=[cos(a),0,-sin(a)],n=[-sin(a)*sin(e)*.6+d[0]*.4,.8,-cos(a)*sin(e)*.6+d[2]*.4],l=hypot(...n),N=n.map(v=>v/l),K={aM:this.M,aE:[this.w]},p=(t,w)=>[x+d[0]*b*t+s[0]*w*b,y+d[1]*b*t-abs(w)*b*.15,z+d[2]*b*t+s[2]*w*b],q=[p(0,0),p(.5,.3),p(1,0),p(.5,-.3)],k=c.map(v=>v*.7);for(const [i,j,m] of[[0,1,2],[0,2,3],[2,1,0],[3,2,0]])for(const t of[i,j,m])this.uc(...q[t],N,0,0,t?c:k,K);return this}
  /* gece ışık halesi: kameraya dönen parıltı, b çap (m) */
  hl(x,y,z,b,C){const c=renk(C),K={aM:[b/8,0,CINS.hale,0],aE:[0]},q=[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3])this.uc(x,y,z,[0,1,0],q[i][0],q[i][1],c,K);return this}
  bit(){return this.yapGeo()}}
const mo=f=>q=>{const K=new Kal(q),C=new Kal(q);f(K,q,C);return C.p.length?{geo:K.bit(),cam:C.bit()}:K.bit()};
const DEMIR='#1f2b2c',GALV='#a9b1b5',TAHTA='#a8703c',SIYAH='#15181b';

/* ---------- direkler ---------- */
/* kaldırım lambası: döküm kaide, incelen gövde, kuğu boynu kol, çan başlık */
const mLamba=mo((K,q,C)=>{C.hl(0,7.42,2.42,3.4,'#ffb469');K.m('dokum',.42,.5);
  K.to([[.23,0],[.23,.045],[.2,.07],[.2,.11],[.165,.15],[.15,.22],[.158,.27],[.128,.34],[.118,.42],[.112,.5],[.108,.58],[.105,.66],[.122,.7],[.122,.75],[.094,.8],[.088,.95],[.086,1.15],[.084,1.4]],DEMIR,0,0,0,16);
  K.to(q===2?[[.084,1.4],[.055,7]]:[[.084,1.4],[.082,1.8],[.079,2.4],[.092,2.44],[.092,2.52],[.077,2.56],[.07,4.2],[.064,5.6],[.08,5.64],[.08,5.72],[.062,5.76],[.056,7.0]],DEMIR,0,0,0,10);
  const ar=[[0,6.95,0],[0,7.7,.06],[0,8.24,.42],[0,8.42,1.02],[0,8.36,1.68],[0,8.14,2.2],[0,7.98,2.42]];if(q===2){K.cu(ar[0],ar[2],.05,DEMIR,4);K.cu(ar[2],ar[5],.045,DEMIR,4)}else K.bo(ar,.042,DEMIR,8,18);
  if(q<2){K.kure(.075,DEMIR,0,7.02,0,10,7);const s=[];for(let i=0;i<=(q?7:14);i++){const t=i/(q?7:14),a=-1.2+t*7.4,r=.42*(1-t*.82);s.push([0,7.52+sin(a)*r,.62+cos(a)*r])}K.bo(s,.02,DEMIR,5,20);K.bo([[0,6.1,.06],[0,6.7,.5],[0,7.35,.95],[0,7.95,1.05],[0,8.38,.92]],.022,DEMIR,5,10)}
  K.to([[.035,.42],[.06,.36],[.07,.28],[.16,.2],[.26,.12],[.33,.02],[.345,-.05],[.32,-.05]],DEMIR,0,7.6,2.42,16);K.m('metal',.25,.7).to([[.35,-.02],[.355,-.05],[.33,-.06]],'#c9a45a',0,7.6,2.42,16);
  K.m('lamba',.3).to([[.315,-.045],[.29,-.13],[.2,-.215],[.09,-.25],[0,-.255]],'#ffc98a',0,7.6,2.42,14);
  // yılbaşı bezi: bazı direklerde
  K.m('metal',.4,.6,1).cu([.05,5.1,0],[.62,5.1,0],.014,DEMIR,5);K.cu([.05,3.45,0],[.62,3.45,0],.014,DEMIR,5);const n=q?2:6,g=new T.PlaneGeometry(.5,1.6,1,n);K.m('kumas',.85,0,1);K.w=.5;K.re(15,.34,4.27,.004,.5,1.6,0,0,0,g);K.re(15,.34,4.27,-.004,.5,1.6,PI,0,0,new T.PlaneGeometry(.5,1.6,1,n));K.w=0});
/* sahil feneri: çift küre */
const mFener=mo((K,q,C)=>{C.hl(0,4.1,0,3.6,'#ffc68a');K.m('dokum',.42,.45);K.to([[.2,0],[.2,.05],[.165,.09],[.16,.2],[.12,.28],[.1,.4],[.098,.5],[.096,.6],[.115,.64],[.115,.7],[.075,.76],[.068,.95],[.064,1.3]],'#24443f',0,0,0,14);K.to(q===2?[[.064,1.3],[.05,3.6]]:[[.064,1.3],[.06,2.1],[.074,2.13],[.074,2.2],[.058,2.24],[.052,3.3],[.078,3.35],[.078,3.45],[.05,3.52],[.05,4.05]],'#24443f',0,0,0,10);
  for(const s of[-1,1]){K.bo([[0,3.42,0],[0,3.36,s*.24],[0,3.5,s*.46],[0,3.72,s*.5]],.024,'#24443f',6,9);if(q<2)K.bo([[0,3.05,s*.05],[0,3.1,s*.18],[0,3.24,s*.24],[0,3.36,s*.18]],.014,'#24443f',5,8);K.to([[.05,-.03],[.11,.02],[.12,.05],[.08,.06]],'#24443f',0,3.72,s*.5,10)}K.to([[.05,0],[.12,.05],[.13,.08],[.08,.09]],'#24443f',0,4.02,0,10);
  K.m('lamba',.3);for(const [z,y,r] of[[-.5,3.93,.17],[.5,3.93,.17],[0,4.28,.2]])K.kure(r,'#ffd9a6',0,y,z,12,9);K.m('metal',.3,.7);if(q<2)for(const [z,y] of[[-.5,4.09],[.5,4.09],[0,4.47]])K.to([[.06,0],[.045,.03],[.015,.05],[0,.1]],'#c9a45a',0,y,z,8)});
/* trafik ışığı: gövde, yolun üstüne uzanan kol, siperlikli başlıklar */
const mTrafik=mo((K,q)=>{K.m('dokum',.5,.4);K.to([[.21,0],[.21,.05],[.15,.09],[.14,.32],[.115,.38],[.112,.55],[.11,.75],[.108,.95],[.106,1.2],[.09,3.4],[.076,5.75],[.03,5.82]],DEMIR,0,0,0,12);if(q===2)K.cu([0,5.35,0],[-4.6,5.72,0],.05,DEMIR,4);else K.bo([[0,5.1,0],[-.5,5.46,0],[-1.6,5.62,0],[-3.2,5.7,0],[-4.75,5.72,0]],.05,DEMIR,8,14);
  if(q<2){K.m('plastik',.5).ku(.0,1.12,.13,.12,.2,.08,'#d8a71c',{b:.015});K.m('metal',.3,.6).to([[.03,0],[.03,.02],[0,.025]],'#dfe3e6',0,1.12,.17,8,0,PI/2)}
  const bas=(x,y,z)=>{K.m('plastik',.45).ku(x,y,z,.36,1.08,.22,SIYAH,{b:.035});if(q<2){K.ku(x,y,z-.06,.5,1.24,.02,SIYAH);K.m('resim');K.m('plastik',.5);for(const [a,b,w,h] of[[0,.61,.5,.035],[0,-.61,.5,.035],[-.24,0,.03,1.24],[.24,0,.03,1.24]])K.ku(x+a,y+b,z-.045,w,h,.012,'#e6b422')}
    for(let k=0;k<3;k++){const Y=y+.34-k*.34;if(q<2)K.m('plastik',.5).g(new T.CylinderGeometry(.15,.15,.2,K.bl(12),1,true,-PI*.62,PI*1.24).rotateX(PI/2),SIYAH,x,Y,z+.2);if(q===0)K.g(new T.CylinderGeometry(.143,.143,.2,12,1,true,-PI*.62,PI*1.24).rotateX(PI/2).scale(-1,1,1),'#0b0c0e',x,Y,z+.2);K.m('sinyal',.25).g(new T.CircleGeometry(.128,K.bl(14)),k===0?'#ff0000':k===1?'#00ff00':'#0000ff',x,Y,z+.118)}};
  bas(-4.4,5.3,.05);bas(-2.2,5.3,.05);bas(0,2.95,.16)});
/* levha direği: parça 1 hız, 2 yaya, 3 park, 4 dur, 5 durak, 6 girilmez, 7 çalışma */
const mLevha=mo((K,q)=>{K.m('galvaniz',.42,.65);K.to([[.032,0],[.032,.25],[.032,.35],[.032,.45],[.032,.55],[.032,.65],[.032,.8],[.032,1.1],[.032,2.62],[0,2.63]],GALV,0,0,0,8);if(q<2)K.to([[.075,0],[.075,.02],[.04,.05],[.034,.09]],'#7c8488',0,0,0,8);
  const pl=(p,i,g,y)=>{const b=g.clone();K.m('metal',.35,.2,p);K.re(i,0,y,.05,0,0,0,0,0,g.toNonIndexed());K.m('galvaniz',.5,.6,p).g(b.rotateY(PI),'#8d959a',0,y,.044);if(q===0){K.ku(0,y+.1,.036,.12,.03,.02,'#7c8488');K.ku(0,y-.1,.036,.12,.03,.02,'#7c8488')}};
  const sk=P=>{const s=new T.Shape();P.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ShapeGeometry(s),u=g.attributes.uv,o=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,o.getX(i)/.72+.5,o.getY(i)/.72+.5);return g};
  pl(1,0,new T.CircleGeometry(.32,K.bl(24)),2.3);pl(2,1,sk([[-.36,-.3],[.36,-.3],[0,.33]]),2.26);pl(3,2,new T.PlaneGeometry(.56,.56),2.3);pl(4,3,new T.CircleGeometry(.35,8,PI/8),2.3);pl(5,4,new T.PlaneGeometry(.52,.6),2.28);pl(6,5,new T.CircleGeometry(.32,K.bl(24)),2.3);pl(7,11,sk([[-.36,-.3],[.36,-.3],[0,.33]]),1.5)});
const mSayac=mo((K,q)=>{K.m('galvaniz',.4,.6);K.to([[.07,0],[.07,.02],[.034,.04],[.03,.2],[.03,.35],[.03,.5],[.03,.7],[.03,1.05]],'#596268',0,0,0,8);K.m('boya',.4,.3);K.ku(0,1.13,0,.13,.17,.1,'#39464d',{b:.02});K.to([[.09,0],[.092,.12],[.08,.19],[.05,.235],[0,.25]],'#39464d',0,1.2,0,12);K.m('plastik',.15).ku(0,1.31,.075,.1,.07,.02,'#9fb8a8');if(q===0){K.m('metal',.3,.7).ku(.0,1.13,.055,.05,.06,.012,'#c9ced2');K.m('isik').ku(0,1.4,.052,.03,.012,.01,'#ff5a3a')}});
/* bayrak direği */
const mBayrak=mo((K,q)=>{K.m('boya',.35,.2);K.to([[.17,0],[.17,.05],[.1,.09],[.07,.16],[.055,.3],[.054,.45],[.053,.6],[.052,.8],[.05,1.2],[.032,6.2],[.03,6.25]],'#eceae4',0,0,0,10);K.m('metal',.25,.7).kure(.075,'#d8b35c',0,6.3,0,8,6);
  const n=q===0?9:q===1?4:2;for(const s of[1,-1]){const g=new T.PlaneGeometry(1.7,1.05,n,q?1:3),p=g.attributes.position;K.m('kumas',.8,0,0,1);const a=g.toNonIndexed(),b=a.attributes.position;for(let i=0;i<b.count;i+=3){const q2=new T.BufferGeometry;for(const [ad,k] of[['position',3],['normal',3],['uv',2]]){q2.setAttribute(ad,new T.BufferAttribute(a.attributes[ad].array.slice(i*k,(i+3)*k),k))}for(let j=0;j<3;j++){const X=q2.attributes.position.getX(j)/1.7+.5;q2.attributes.position.setZ(j,sin(X*7)*.09*X)}K.g(s<0?ters(q2):q2,'#ffffff',.9,5.55,0)}K.w=0}});
const ters=g=>{for(const ad of['position','normal','uv']){const a=g.attributes[ad],k=a.itemSize,A=a.array;for(let i=0;i<k;i++){const t=A[k+i];A[k+i]=A[2*k+i];A[2*k+i]=t}}const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return g};
const mBaba=mo((K,q)=>{K.m('dokum',.45,.45);K.to([[.11,0],[.11,.04],[.085,.08],[.08,.3],[.078,.5],[.075,.72],[.095,.75],[.095,.79],[.06,.83],[.085,.9],[.075,.97],[.04,1.01],[0,1.02]],DEMIR,0,0,0,12)});
const mEsnek=mo((K,q)=>{K.m('plastik',.5);K.to([[.12,0],[.12,.03],[.06,.06]],'#26282c',0,0,0,12);K.to([[.045,.05],[.043,.2],[.042,.35],[.041,.5],[.04,.65],[.04,.8],[.028,.84],[0,.85]],'#f0641e',0,0,0,10);K.m('plastik',.3);for(const y of[.55,.7])K.to([[.043,0],[.043,.09]],'#f4f1ea',0,y,0,10)});

/* ---------- kaldırım eşyası ---------- */
const mCop=mo((K,q)=>{K.m('dokum',.45,.4,0,1);K.to([[.27,0],[.28,.03],[.27,.06],[.25,.07]],'#ffffff',0,0,0,16);K.m('plastik',.7).to([[.235,.06],[.24,.78],[.225,.78],[.22,.5],[0,.48]],'#1b1e20',0,0,0,q?10:14);K.m('dokum',.45,.4,0,1);const n=q===0?18:q===1?8:0;for(let i=0;i<n;i++){const a=i/n*2*PI;K.ku(sin(a)*.27,.43,cos(a)*.27,q?.09:.052,.72,.014,'#ffffff',{ry:a})}if(q===2)K.to([[.275,.06],[.28,.78]],'#dddddd',0,0,0,18);K.to([[.262,.77],[.292,.78],[.297,.81],[.285,.84],[.255,.84]],'#ffffff',0,0,0,16);
  K.m('dokum',.4,.45,1,1);for(let i=0;i<3;i++){const a=i*2.094+.5;K.cu([sin(a)*.25,.83,cos(a)*.25],[sin(a)*.23,.98,cos(a)*.23],.013,'#ffffff',5)}K.to([[.3,.97],[.31,.985],[.29,1.02],[.21,1.08],[.1,1.115],[.03,1.125],[.03,1.15],[0,1.16]],'#ffffff',0,0,0,16)});
const mKapak=mo((K,q)=>{K.m('dokum',.4,.45,0,1);K.to([[.3,-.05],[.31,-.035],[.29,0],[.21,.06],[.1,.095],[.03,.105],[0,.13]],'#ffffff',0,0,0,16);K.to([[.0,.02],[.27,-.03],[.3,-.05]],'#555555',0,0,0,12)});
const mKont=mo((K,q)=>{K.m('plastik',.5,0,0,1);const g=new T.CylinderGeometry(.42,.335,.88,4,1).rotateY(PI/4).toNonIndexed();g.computeVertexNormals();K.g(g,'#ffffff',0,.56,0);if(q<2){for(const y of[.94,.3])K.ku(0,y,0,y>.5?.62:.52,.035,y>.5?.62:.52,'#e6e6e6');for(const s of[-1,1])K.ku(s*.13,.6,.28,.02,.6,.03,'#dcdcdc',{rx:-.085})}
  K.m('plastik',.5,0,1,1);K.ku(0,1.03,.01,.64,.05,.66,'#e8e8e8',{b:.02});K.ku(0,1.065,.03,.5,.03,.48,'#dddddd',{b:.012});K.m('plastik',.6).cu([-.26,.98,-.36],[.26,.98,-.36],.017,'#1c1e20',6);for(const s of[-1,1]){K.g(new T.CylinderGeometry(.1,.1,.055,K.bl(12)).rotateZ(PI/2),'#17181a',s*.26,.1,-.24);K.m('plastik',.6).cu([s*.24,.96,-.3],[s*.24,.98,-.36],.015,'#1c1e20',5)}});
const mKapak2=mo((K,q)=>{K.m('plastik',.5,0,0,1);K.ku(0,0,0,.64,.05,.66,'#e8e8e8',{b:.02});K.ku(0,.035,.02,.5,.03,.48,'#dddddd',{b:.012})});
const mBank=mo((K,q)=>{const t=[[.16,.45,.0],[.055,.462,0],[-.05,.462,0],[-.155,.45,0]];K.m('ahsap',.62);for(const [z,y] of t)K.ku(0,y,z,1.78,.036,.092,TAHTA,{b:.009});for(let i=0;i<4;i++)K.ku(0,.58+i*.105,-.235-i*.03,1.78,.085,.03,TAHTA,{b:.008,rx:-.27});
  K.m('dokum',.45,.5);for(const s of q===2?[-.8,.8]:[-.8,0,.8]){if(q===2){K.ku(s,.22,0,.05,.44,.4,DEMIR);K.ku(s,.7,-.28,.05,.5,.05,DEMIR);continue}K.bo([[s,0,.2],[s,.14,.17],[s,.3,.2],[s,.42,.17],[s,.43,0],[s,.43,-.17],[s,.56,-.24],[s,.8,-.31],[s,.98,-.355]],.02,DEMIR,6,16);K.bo([[s,0,-.25],[s,.16,-.2],[s,.32,-.17],[s,.43,-.16]],.02,DEMIR,6,7);K.bo([[s,.16,-.19],[s,.13,0],[s,.15,.17]],.014,DEMIR,5,6);if(s){K.bo([[s,.42,.18],[s,.56,.2],[s,.66,.15],[s,.665,0],[s,.67,-.25]],.018,DEMIR,6,10)}for(const z of[.2,-.25])K.ku(s,.012,z,.09,.024,.09,DEMIR,{b:.006})}});
const YAP=['#2f5a26','#3c6b2c','#4a7a34','#284c22','#5b8a3c'],CIC=['#e8386a','#ffc93a','#ff7a3a','#f7f2ec','#b05ae0','#ff9fc0'];
const bitki=(K,x,y,z,r,h,n,cic,c0)=>{const k=[1,.5,.22][K.k];K.m('yaprak',.7);for(let i=0;i<n*k;i++){const a=rs()*7,t=sqrt(rs()),e=1.25-t*1.05+rq(-.2,.2);K.ya(x+sin(a)*r*t*.6,y+(1-t*t)*h*.55*rs(),z+cos(a)*r*t*.6,rq(.16,.28)*(K.k?1.6-.0*K.k+K.k*.5:1),sec(YAP),a,e)}for(let i=0;i<cic*(K.k===2?.4:1);i++){const a=i*2.4,t=sqrt((i+.5)/cic),X=x+sin(a)*r*t,Z=z+cos(a)*r*t,Y=y+h*(1-t*t*.55)*rq(.7,1);if(K.k===2){K.g(new T.OctahedronGeometry(.075),c0||CIC[i%6],X,Y,Z);continue}const b=K.k?4:5;for(let j=0;j<b;j++)K.ya(X,Y,Z,K.k?.075:.058,c0||CIC[(i*7>>1)%6],j*2*PI/b+i,.35);if(!K.k)K.g(new T.OctahedronGeometry(.012),'#ffd84a',X,Y+.012,Z)}};
const mSaksi=mo((K,q)=>{K.m('tas',.9);if(q===0){K.ku(0,.29,0,.86,.46,.86,'#c9bfb0',{b:.035});K.ku(0,.55,0,.98,.11,.98,'#d6ccbc',{b:.03});K.ku(0,.035,0,.74,.07,.74,'#a89e90')}else{K.ku(0,.27,0,.86,.52,.86,'#c9bfb0');K.ku(0,.55,0,.98,.11,.98,'#d6ccbc')}if(q===0)for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])K.ku(a*.432,.29,b*.432,a?.012:.5,.26,b?.012:.5,'#b8ad9d',{b:.004});K.m('toprak',1).ku(0,.595,0,.84,.03,.84,'#4a3322');bitki(K,0,.6,0,.44,.42,84,20)});
/* kafe takımı */
const mMasa=mo((K,q)=>{K.m('metal',.35,.55);K.to([[.24,0],[.25,.015],[.22,.03],[.05,.05],[.03,.09],[.027,.68],[.09,.7]],'#23282c',0,0,0,14);K.m('ahsap',.5);const g=new T.CylinderGeometry(.36,.36,.028,K.bl(22)),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)+1.5,p.getZ(i)+1.5);K.g(g,'#b98450',0,.725,0);K.m('metal',.3,.7).to([[.362,-.016],[.368,0],[.362,.016]],'#c3c8cb',0,.725,0,22);
  if(q<2){K.m('plastik',.25,0,1);for(const [x,z] of[[.14,.1],[-.13,-.12]]){K.to([[.0,0],[.06,.004],[.07,.012]],'#f7f4ee',x,.74,z,10);K.to([[.022,.01],[.034,.03],[.038,.065],[.033,.065],[.03,.05],[0,.05]],'#f7f4ee',x,.74,z,10)}K.m('yaprak',.6,0,1);for(let i=0;i<5;i++)K.ya(-.02,.8,.16,.09,i%2?'#e8386a':'#3c6b2c',i*1.3,.8);K.m('plastik',.3,0,1).to([[.025,0],[.03,.05],[.02,.075]],'#6fb0b8',-.02,.74,.16,8)}});
const mSandalye=mo((K,q)=>{K.m('metal',.4,.5,0,1);const r=.0115,F='#ffffff';if(q===2){K.ku(0,.45,0,.4,.04,.4,F);K.ku(0,.68,-.2,.4,.42,.03,F);for(const x of[-.17,.17])for(const z of[-.17,.17])K.ku(x,.22,z,.03,.44,.03,F)}else{for(const s of[-1,1]){K.bo([[s*.2,0,-.24],[s*.19,.44,-.18],[s*.185,.66,-.21],[s*.165,.86,-.27],[0,.9,-.285]],r,F,6,10);K.cu([s*.2,0,.21],[s*.185,.44,.17],r,F,6);K.cu([s*.19,.2,-.21],[s*.193,.2,.19],r*.8,F,5)}K.cu([-.185,.43,.17],[.185,.43,.17],r,F,6);K.cu([-.19,.43,-.18],[.19,.43,-.18],r,F,6);
    K.m('ahsap',.55);for(let i=0;i<5;i++)K.ku(0,.448,.15-i*.077,.4,.018,.06,'#c08a52',{b:.005});for(let i=0;i<3;i++)K.ku(0,.6+i*.085,-.205-i*.022,.36,.055,.014,'#c08a52',{b:.004,rx:-.2})}});
/* güneş şemsiyesi: sekiz dilim, sarkan etek */
const semsi=(K,y,r,h,C,p=0)=>{const n=K.k===2?6:8,d=K.k===0?4:K.k===1?2:1;K.m('kumas',.82,0,p,C?0:1);const f=(i,t)=>{const a=i/n*2*PI,s=1-.035*sin(PI*t);return[sin(a)*r*t*s,y+h*(1-t*t*.55-t*.45),cos(a)*r*t*s]},cz=i=>i%2?'#fff8ea':C||'#ffffff';
  for(let i=0;i<n;i++)for(let j=0;j<d;j++){const a=f(i,j/d),b=f(i+1,j/d),c=f(i+1,(j+1)/d),e=f(i,(j+1)/d),A=(i+.5)/n*2*PI,N=[sin(A)*.45,.89,cos(A)*.45],k=renk(cz(i)),M=(i%2&&!C)?[.82,0,CINS.kumas,2*p]:this_M(K);const E=w=>({aM:M,aE:[w]}),w0=.12*j/d,w1=.12*(j+1)/d;for(const [q2,NN,kk] of[[[e,c,b,a],N,k],[[a,b,c,e],N.map(v=>-v),k.map(v=>v*.62)]])for(const t of[0,1,2,0,2,3]){const P=q2[t];K.uc(...P,NN,0,0,kk,E(P===c||P===e?w1:w0))}
    if(j===d-1){const A2=[c[0],c[1]-.16,c[2]],B2=[e[0],e[1]-.16,e[2]],N2=[sin(A),.05,cos(A)];for(const [q2,NN,kk] of[[[B2,A2,c,e],N2,k.map(v=>v*.94)],[[e,c,A2,B2],N2.map(v=>-v),k.map(v=>v*.6)]])for(const t of[0,1,2,0,2,3]){const P=q2[t];K.uc(...P,NN,0,0,kk,E(P===A2||P===B2?.3:.12))}}}};
const this_M=K=>K.M;
const mSemsiye=mo((K,q)=>{K.m('metal',.3,.6);K.cu([0,0,0],[0,2.62,0],.02,'#e8e4da',8);K.to([[0,2.6],[.03,2.62],[.018,2.7],[0,2.72]],'#e8e4da',0,0,0,8);K.m('tas',.8).to([[.24,0],[.25,.02],[.24,.06],[.05,.08],[.035,.22]],'#5c6063',0,0,0,14);if(q===0)for(let i=0;i<8;i++){const a=i*PI/4;K.m('ahsap',.6).cu([0,2.05,0],[sin(a)*.72,2.31,cos(a)*.72],.008,'#caa477',4)}semsi(K,2.13,1.28,.46,null)});
const mMenu=mo((K,q)=>{for(const s of[-1,1]){const ry=s>0?0:PI,e=.17;K.m('ahsap',.6);if(q<2){K.ku(-.29,.5,s*.13,.045,1.0,.03,TAHTA,{rx:-s*e,b:.006});K.ku(.29,.5,s*.13,.045,1.0,.03,TAHTA,{rx:-s*e,b:.006})}K.m('boya',.8);K.ku(0,.56,s*.125,.56,.8,.014,'#1c2220',{rx:-s*e});const g=new T.PlaneGeometry(.56,.8).rotateX(-e).rotateY(ry);K.re(8,0,.56,s*.134,0,0,0,0,0,g)}K.m('metal',.4,.6).ku(0,.99,0,.3,.03,.06,'#8d959a')});
const mGazete=mo((K,q)=>{K.m('boya',.35,.15,0,1);K.ku(0,.78,0,.46,.52,.4,'#ffffff',{b:.025});K.ku(0,1.07,-.02,.46,.08,.36,'#e8e8e8',{b:.02});K.ku(0,.3,0,.2,.46,.18,'#dddddd');K.ku(0,.03,0,.4,.05,.36,'#dddddd',{b:.01});K.m('plastik',.25).re(9,0,.82,.203,.38,.34);if(q===0){K.m('metal',.25,.8).ku(0,.6,.21,.16,.025,.03,'#c9ced2',{b:.006});K.ku(.16,1.0,.19,.08,.09,.04,'#c9ced2',{b:.01})}});
const mPosta=mo((K,q)=>{K.m('boya',.35,.12);const S='#e9b61c';K.ku(0,.72,0,.52,.86,.44,S,{b:.03});if(q<2){const g=new T.CylinderGeometry(.22,.22,.52,K.bl(16),1,false,0,PI).rotateZ(PI/2).rotateX(-PI/2);K.g(new T.CylinderGeometry(.22,.22,.52,K.bl(18)).rotateZ(PI/2),S,0,1.14,0)}else K.ku(0,1.2,0,.5,.2,.36,S);for(const x of[-.2,.2])for(const z of[-.16,.16])K.m('metal',.4,.6).ku(x,.15,z,.045,.3,.045,'#2b2f33');K.m('boya',.4).re(10,0,.72,.222,.44,.44);K.m('metal',.35,.6).ku(0,1.1,.2,.34,.035,.06,'#2b2f33',{b:.008});if(q===0)K.ku(0,1.15,.19,.36,.05,.08,S,{b:.012,rx:.4})});
const mHidrant=mo((K,q)=>{const C='#c8201f';K.m('boya',.4,.2);K.to([[.19,.05],[.19,.09],[.12,.1],[.115,.14],[.115,.5],[.15,.51],[.15,.56],[.125,.57],[.12,.64],[.095,.71],[.05,.755],[.035,.76],[.035,.8],[0,.81]],C,0,0,0,16);for(const [x,z,r,l] of[[1,0,.05,.15],[-1,0,.05,.15],[0,1,.07,.17]]){K.cu([x*.08,.41,z*.08],[x*l,.41,z*l],r,C,10);K.m('boya',.35,.3).cu([x*l,.41,z*l],[x*(l+.05),.41,z*(l+.05)],r*1.25,'#e8e3d6',10);K.cu([x*(l+.05),.41,z*(l+.05)],[x*(l+.052),.41,z*(l+.052)],r*1.25,'#e8e3d6',10,.001);K.m('boya',.4,.2)}K.m('metal',.4,.6);if(q===0)for(let i=0;i<6;i++){const a=i*PI/3;K.cu([sin(a)*.16,.09,cos(a)*.16],[sin(a)*.16,.12,cos(a)*.16],.014,'#8d959a',6)}});
const mKutuk=mo((K,q)=>{K.m('dokum',.5,.5);K.to([[.23,0],[.23,.045],[.2,.07],[.19,.12],[.12,.15],[.125,.22],[.09,.19],[.0,.12]],DEMIR,0,0,0,12);K.m('metal',.3,.8);for(let i=0;i<6;i++){const a=i*1.05+.3,h=[.09,.05,.11,.04,.07,.1][i];K.ya(sin(a)*.1,.17,cos(a)*.1,h*1.4,'#9aa3a8',a,.9)}});
const mFlans=mo((K,q)=>{K.m('boya',.5,.3);K.to([[.2,0],[.2,.05],[.1,.055],[.09,.02],[0,.02]],'#8c1a18',0,0,0,14)});
const mKoni=mo((K,q)=>{K.m('plastik',.55);K.ku(0,.018,0,.38,.036,.38,'#23262a',{b:.01});K.to([[.15,.03],[.135,.05],[.12,.12],[.098,.24],[.07,.42],[.045,.58],[.035,.66],[.022,.665],[.02,.6]],'#ff5a14',0,0,0,14);K.m('plastik',.25);K.to([[.101,.24],[.083,.36]],'#f6f4ee',0,0,0,14);K.to([[.069,.44],[.058,.51]],'#f6f4ee',0,0,0,14)});
const mBariyer=mo((K,q)=>{K.m('metal',.4,.4);for(const s of[-.72,.72])for(const e of[-1,1])K.cu([s,0,e*.27],[s,1.0,e*.02],.018,'#e0ddd4',6);K.m('plastik',.35);for(const y of[.82,.5]){K.ku(0,y,0,1.7,.2,.03,'#eeeae0');for(const s of[-1,1]){const a=new T.PlaneGeometry(1.7,.2);const u=a.attributes.uv;for(let i=0;i<4;i++)u.setY(i,.2+u.getY(i)*.24);K.re(12,0,y,s*.017,0,0,s>0?0:PI,0,0,a)}}K.m('lamba',.3);for(const s of[-.6,.6])if(q<2)K.to([[.05,0],[.07,.05],[.05,.11],[0,.13]],'#ff9a2a',s,.95,0,9)});
const mKutu=mo((K,q)=>{K.m('boya',.9);const w=.5,h=.4,d=.42;K.ku(0,h/2,0,w,h,d,'#b88a58');K.m('boya',.9);K.re(13,0,h/2,d/2+.002,w,h);K.re(13,0,h/2,-d/2-.002,w,h,PI);K.re(13,w/2+.002,h/2,0,d,h,PI/2);K.re(13,-w/2-.002,h/2,0,d,h,-PI/2);K.re(13,0,h+.002,0,w,d,0,-PI/2)});
const mKasa=mo((K,q)=>{K.m('ahsap',.75);const T1='#c39a63';if(q===2)K.ku(0,.15,0,.55,.3,.38,T1);else{for(let i=0;i<3;i++)for(const s of[-1,1]){K.ku(0,.05+i*.1,s*.185,.54,.075,.014,T1,{b:.003});K.ku(s*.268,.05+i*.1,0,.014,.075,.37,T1)}for(const a of[-1,1])for(const b of[-1,1])K.ku(a*.25,.16,b*.168,.03,.32,.03,'#a87f4c');K.ku(0,.012,0,.54,.016,.37,T1)}
  K.m('plastik',.42,0,1,1);const n=q===0?11:q===1?8:0;for(let i=0;i<n;i++)K.g(new T.IcosahedronGeometry(.062,q===0?1:0),'#ffffff',-.19+(i%4)*.125+(i>7?.06:0),.27+(i>7?.075:0),-.11+floor(i%8/4)*.13+(i>7?.05:0));if(q===2)K.ku(0,.31,0,.48,.05,.32,'#ffffff')});
const mTorba=mo((K,q)=>{K.m('plastik',.28);const g=new T.IcosahedronGeometry(.3,q===0?3:q===1?2:1),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=atan2(x,z),k=1+.09*sin(a*5+y*9)+.06*sin(a*9-y*17)+.05*sin(y*23+a*3);const t=y/.3;const r=t>.55?1-(t-.55)*1.5:1;x*=k*r;z*=k*r;y=t<-.72?-.216:y*(t>.55?1.35:1);p.setXYZ(i,x,y+.216,z)}yumu(g);K.g(g,'#1a1c22',0,0,0);K.cu([0,.56,0],[.02,.66,.01],.03,'#1a1c22',6,.07)});
const mTop=C=>mo((K,q)=>{K.m('plastik',.45,0,0,1);K.g(new T.IcosahedronGeometry(1,q===0?2:1),'#ffffff')});
const mKarpuz=mo((K,q)=>{const g=new T.SphereGeometry(.15,K.bl(18),max(4,K.bl(10))).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3),a1=renk('#1e4a22'),a2=renk('#6fa04a');for(let i=0;i<p.count;i++){const a=atan2(p.getX(i),p.getZ(i)),t=sin(a*8+sin(p.getY(i)*40)*.5)>.1?a1:a2;c.set(t,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));K.m('plastik',.35);K.g(g,null,0,0,0)});
const mTeneke=mo((K,q)=>{K.m('metal',.25,.7,0,1);K.to([[0,-.057],[.027,-.057],[.033,-.048],[.033,.048],[.026,.057],[0,.055]],'#ffffff',0,0,0,10)});
const mKagit=mo((K,q)=>{K.m('plastik',.9);const g=new T.IcosahedronGeometry(.055,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.28*sin(x*190+y*70)*cos(z*160);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();K.g(g,'#ece7da')});
const mTahta=mo((K,q)=>{K.m('ahsap',.75,0,0,1);K.ku(0,0,0,.9,.022,.09,'#ffffff',{b:.004})});
/* bisiklet */
const mBisiklet=mo((K,q)=>{const te=(z,r=.33)=>{K.m('plastik',.8).g(new T.TorusGeometry(r,.02,q===0?6:4,K.bl(26)).rotateY(PI/2),'#17181a',0,r+.02,z);K.m('metal',.3,.7);if(q<2){K.g(new T.TorusGeometry(r-.025,.008,4,K.bl(24)).rotateY(PI/2),'#cfd4d8',0,r+.02,z);for(let i=0;i<(q?5:10);i++){const a=i*PI/(q?5:10);K.cu([0,r+.02+sin(a)*(r-.03),z+cos(a)*(r-.03)],[0,r+.02-sin(a)*(r-.03),z-cos(a)*(r-.03)],.0022,'#cfd4d8',3)}K.cu([-.05,r+.02,z],[.05,r+.02,z],.018,'#9aa1a6',6)}};te(.52);te(-.5);K.m('boya',.3,.3,0,1);const r=.016,c=(a,b,R2=r)=>K.cu([0,...a],[0,...b],R2,'#ffffff',7);
  c([.3,.0],[.78,-.14]);c([.3,.0],[.72,.4],.019);c([.74,-.13],[.78,.38]);c([.86,.36],[.66,.42],.02);for(const s of[-1,1]){K.cu([s*.04,.35,-.5],[s*.012,.3,0],.009,'#ffffff',5);K.cu([s*.04,.35,-.5],[s*.012,.72,-.13],.008,'#ffffff',5);K.bo([[s*.03,.66,.42],[s*.045,.5,.46],[s*.045,.35,.52]],.012,'#ffffff',6,5)}
  K.m('metal',.3,.7).cu([0,.76,-.135],[0,.9,-.175],.012,'#cfd4d8',6);K.cu([0,.86,.36],[0,.99,.33],.012,'#cfd4d8',6);K.bo([[-.29,1.0,.2],[-.2,1.02,.3],[0,1.0,.34],[.2,1.02,.3],[.29,1.0,.2]],.011,'#cfd4d8',6,10);K.m('plastik',.6);for(const s of[-1,1])K.cu([s*.29,1.0,.2],[s*.24,1.015,.27],.017,'#1c1d20',6);K.g(new T.SphereGeometry(1,K.bl(10),5).scale(.075,.035,.14),'#1c1d20',0,.92,-.2);if(q<2){K.m('metal',.35,.7).g(new T.TorusGeometry(.085,.009,4,K.bl(14)).rotateY(PI/2),'#8b9196',.035,.3,0);K.cu([.04,.3,0],[.05,.16,.07],.009,'#8b9196',5);K.cu([-.04,.3,0],[-.05,.44,-.07],.009,'#8b9196',5);K.m('plastik',.6).ku(.09,.15,.075,.08,.018,.06,'#1c1d20');K.ku(-.09,.45,-.075,.08,.018,.06,'#1c1d20');K.m('ahsap',.7);K.ku(0,.88,.62,.3,.02,.2,'#b98a58');for(const [x,z,w,d] of[[.15,.62,.02,.2],[-.15,.62,.02,.2],[0,.72,.3,.02],[0,.52,.3,.02]])K.ku(x,.96,z,w,.16,d,'#b98a58')}});
const mDemirlik=mo((K,q)=>{K.m('galvaniz',.35,.7);for(const x of[-.7,0,.7])K.bo([[x,0,-.3],[x,.55,-.3],[x,.78,-.18],[x,.78,.18],[x,.55,.3],[x,0,.3]],.022,GALV,7,12)});
/* mobilet */
/* kesitlerden geçen kapalı kabuk: H = [[ [x,y,z],... ],...] (her kesitte aynı sayıda nokta), iki ucu kapanır */
function kabuk(H){const P=[],n=H[0].length,u=(a,c,e)=>P.push(...a,...c,...e),or=h=>h.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n,a[2]+p[2]/n],[0,0,0]);for(let i=0;i<H.length-1;i++)for(let k=0;k<n;k++){const l=(k+1)%n;u(H[i][k],H[i][l],H[i+1][l]);u(H[i][k],H[i+1][l],H[i+1][k])}const A=or(H[0]),B=or(H[H.length-1]);for(let k=0;k<n;k++){const l=(k+1)%n;u(A,H[0][l],H[0][k]);u(B,H[H.length-1][k],H[H.length-1][l])}
  let h=0;for(let i=0;i<P.length;i+=9)h+=P[i]*(P[i+4]*P[i+8]-P[i+5]*P[i+7])-P[i+1]*(P[i+3]*P[i+8]-P[i+5]*P[i+6])+P[i+2]*(P[i+3]*P[i+7]-P[i+4]*P[i+6]);if(h<0)for(let i=0;i<P.length;i+=9)for(let k=3;k<6;k++)[P[i+k],P[i+k+3]]=[P[i+k+3],P[i+k]];// yüzler hep dışarı bakar
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));return yumu(g)}
/* z boyunca yumuşak köşeli kesitler: [z, yarı en, alt y, üst y] */
const boyca=(S,n,e=2.7)=>S.map(([z,w,a,c])=>Array.from({length:n},(_,i)=>{const t=i/n*2*PI,p=v=>sign(v)*abs(v)**(2/e);return[p(cos(t))*w,(a+c)/2+p(sin(t))*(c-a)/2,z]}));
const mMobilet=mo((K,q)=>{const B='#ffffff',CR='#d3d8dc',ka=S=>q===2?S.filter((s,i)=>i===0||i===S.length-1||i%2):S,te=z=>{K.m('plastik',.85).g(new T.TorusGeometry(.152,.058,q?5:9,K.bl(24)).rotateY(PI/2),'#15161a',0,.21,z);K.m('metal',.3,.7);K.to([[.0,-.05],[.05,-.05],[.075,-.03],[.115,-.036],[.12,0],[.115,.036],[.075,.03],[.05,.05],[0,.05]],CR,0,.21,z,18,0,0,PI/2)};te(.6);te(-.55);
  // arka gövde, iki yanda bombeli kapak
  K.m('boya',.2,.25,0,1).g(kabuk(boyca(ka([[-.045,.07,.31,.6],[-.07,.115,.29,.66],[-.16,.15,.285,.705],[-.32,.172,.29,.715],[-.5,.176,.33,.71],[-.66,.155,.4,.695],[-.79,.115,.47,.67],[-.87,.07,.53,.635],[-.895,.03,.56,.61]]),K.bl(20))),B);
  for(const s of[-1,1])K.g(new T.SphereGeometry(1,K.bl(16),K.bl(10)).scale(.085,.155,.3),B,s*.135,.475,-.48,0,.1);
  // ayaklık ve kenarları geriye kıvrılan ön siper
  K.ku(0,.275,.09,.36,.055,.46,B,{b:.022});{const m=q===2?3:q?5:8,H=ka([[.25,.17,.2],[.33,.2,.245],[.46,.225,.29],[.62,.228,.33],[.76,.205,.365],[.87,.16,.39],[.93,.105,.402],[.95,.05,.405]]).map(([y,w,z])=>{const r=[];for(let i=0;i<=m;i++){const u=i/m*2-1;r.push([u*w,y,z+.045-.12*u*u*(w/.2)])}for(let i=m;i>=0;i--){const u=i/m*2-1;r.push([u*(w-.006),y,z+.02-.12*u*u*(w/.2)])}return r});K.g(kabuk(H),B);
    if(q<2){K.m('metal',.2,.85);for(const s of[-1,1])K.bo([[s*.2,.33,.17],[s*.23,.54,.2],[s*.212,.76,.262],[s*.15,.9,.33],[0,.955,.425]],.0085,CR,5,14)}}
  // çatal kılıfı, çamurluk
  K.m('boya',.2,.25,0,1).cu([0,.36,.52],[0,.97,.385],.05,B,10,.036);K.g(kabuk(boyca(ka([[.325,.02,.235,.27],[.35,.055,.21,.33],[.43,.082,.2,.41],[.55,.092,.235,.455],[.67,.088,.245,.44],[.77,.07,.24,.38],[.84,.045,.235,.31],[.86,.015,.24,.27]]),K.bl(16),2.3)),B);K.m('metal',.3,.7);for(const s of[-1,1])K.cu([s*.075,.21,.6],[s*.07,.36,.55],.016,'#9aa1a6',6);
  // sele: iki kademe
  K.m('plastik',.55).g(kabuk(boyca(ka([[-.075,.05,.705,.735],[-.1,.09,.695,.76],[-.2,.128,.695,.782],[-.36,.14,.7,.776],[-.42,.142,.7,.796],[-.58,.132,.69,.8],[-.68,.1,.685,.785],[-.72,.05,.695,.755]]),K.bl(16),3)),'#33211a');K.ku(0,.308,.09,.31,.016,.42,'#22252a');if(!q)for(let i=-2;i<3;i++)K.ku(i*.055,.32,.09,.018,.012,.4,'#34383e');
  // gidon başlığı, far, kollar, aynalar
  K.m('boya',.2,.25,0,1).g(new T.SphereGeometry(1,K.bl(16),K.bl(11)).scale(.105,.088,.125),B,0,1.015,.375);for(const s of[-1,1])K.cu([s*.05,1.02,.35],[s*.235,1.045,.29],.05,B,9,.021);
  K.m('metal',.2,.9).to([[.052,0],[.072,.004],[.074,.018],[.062,.03]],CR,0,1.012,.462,16,0,PI/2);K.m('isik',.2).g(new T.SphereGeometry(.06,K.bl(12),6).scale(1,1,.45),'#fff3d0',0,1.012,.474);
  for(const s of[-1,1]){K.m('plastik',.7).cu([s*.23,1.045,.292],[s*.36,1.04,.24],.02,'#17181b',8);if(q<2){K.m('metal',.2,.9).cu([s*.22,1.045,.325],[s*.345,1.035,.285],.007,CR,5);K.cu([s*.2,1.05,.3],[s*.285,1.21,.25],.006,CR,5);K.m('boya',.2,.25,0,1).g(new T.SphereGeometry(1,K.bl(10),K.bl(7)).scale(.056,.045,.022),B,s*.3,1.235,.25);K.m('metal',.05,1).g(new T.CircleGeometry(.044,K.bl(12)).scale(1,.8,1),'#c9dcea',s*.3,1.235,.226,PI)}}
  // stop lambası, plaka, egzoz, bagaj, ayak
  K.m('isik',.25).ku(0,.6,-.885,.1,.045,.03,'#ff2a1a',{b:.01});K.m('boya',.5,.1).ku(0,.47,-.845,.17,.11,.012,'#eceae2',{rx:.32});K.m('metal',.35,.7).g(new T.CapsuleGeometry(.043,.4,K.bl(4),K.bl(10)).rotateX(PI/2),'#aeb5ba',.17,.225,-.62);K.cu([.17,.23,-.42],[.05,.25,-.15],.018,'#7d848a',6);
  if(q<2){K.m('metal',.25,.85).bo([[.1,.7,-.66],[.105,.745,-.74],[.09,.76,-.9],[-.09,.76,-.9],[-.105,.745,-.74],[-.1,.7,-.66]],.009,CR,5,18);K.cu([.1,.75,-.8],[-.1,.75,-.8],.007,CR,5)}K.cu([-.05,.25,.02],[-.17,.005,-.04],.013,'#55595e',5)});
/* durağın dağılınca uçan parçaları: çatı, afiş kutusu, oturma yeri, dikme */
const DKF='#39464f',dkCati=(K,q,y,z)=>{K.m('metal',.35,.55).ku(0,y,z,4.5,.09,1.55,DKF,{b:.02});K.m('boya',.3,.1).ku(0,y+.08,z,4.36,.08,1.42,'#d8434e',{b:.02})},dkPano=(K,q,x,y,z)=>{K.m('metal',.35,.5).ku(x,y,z,.16,1.95,1.14,'#262d33',{b:.02});K.m('isik',.3);for(const s of[-1,1])K.re(s>0?6:7,x+s*.084,y+.05,z,1.0,1.7,s*PI/2)},dkOtur=(K,q,x,z)=>{K.m('ahsap',.6);for(let i=0;i<(q===2?1:3);i++)K.ku(x,.47,z+(q===2?0:-.12+i*.12),2.3,.035,q===2?.36:.1,TAHTA,{b:.008});K.m('metal',.4,.5);for(const a of[-.95,.95])K.ku(x+a,.23,z,.05,.46,.3,DKF,{b:.01})};
/* otobüs durağı: çerçeve, cam paneller (parça 1 arka sol, 2 arka sağ, 3 yan), ışıklı afiş, bank */
const mDurak=mo((K,q,C)=>{const F='#39464f';K.m('metal',.35,.55);for(const x of[-2.1,0,2.1])K.ku(x,1.3,-.62,.08,2.6,.08,F,{b:.012});for(const x of[-2.1,2.1])K.ku(x,1.3,.5,.07,2.6,.07,F,{b:.012});dkCati(K,q,2.62,-.02);K.m('metal',.35,.55);if(q<2){for(const y of[.32,2.36])K.ku(0,y,-.62,4.2,.045,.045,F);K.ku(-2.1,.32,-.06,.045,.045,1.1,F);K.ku(-2.1,2.36,-.06,.045,.045,1.1,F)}
  dkOtur(K,q,-.75,-.32);
  // afiş kutusu
  dkPano(K,q,2.1,1.35,-.06);K.m('isik',.3).ku(0,2.565,-.02,3.8,.03,.08,'#eaf6ff');K.m('plastik',.4).ku(2.1,2.86,.3,.42,.3,.05,'#17457c');K.re(4,2.1,2.86,.327,.42,.3);
  C.m('cam',.05,0,1).ku(-1.05,1.34,-.62,2.0,2.0,.012,'#a9d4d8');C.m('cam',.05,0,2).ku(1.05,1.34,-.62,2.0,2.0,.012,'#a9d4d8');C.m('cam',.05,0,3).ku(-2.1,1.34,-.06,.012,2.0,1.04,'#a9d4d8')});
/* pazar tezgâhı: parça 1 sağlam tente, 2 çökmüş tente, 3 tezgâhtaki meyveler */
const mTezgah=mo((K,q)=>{K.m('ahsap',.75);const W=3.4;for(let i=0;i<(q===2?1:5);i++)K.ku(0,q===2?.52:.14+i*.18,.98,W,q===2?.9:.155,.03,'#8a5e38',{b:.008});for(const s of[-1,1])for(let i=0;i<(q===2?1:5);i++)K.ku(s*W/2,q===2?.52:.14+i*.18,.1,.03,q===2?.9:.155,1.76,'#8a5e38');for(let i=0;i<(q===2?1:5);i++)K.ku(0,1.0,.98-(q===2?.45:i*.19+.05),W+.16,.045,q===2?1:.17,'#b07c48',{b:.01});K.ku(0,1.24,-.5,W-.1,.04,.5,'#a87444',{b:.01,rx:.32});
  for(const [x,z] of[[-1.72,-.86],[1.72,-.86]])K.ku(x,1.3,z,.09,2.6,.09,'#6b4a2e',{b:.012});K.ku(0,1.25,-.88,W,2.3,.03,'#6e4d30');if(q<2)for(const y of[.5,1.3,2.1])K.ku(0,y,-.86,W,.09,.05,'#5d3d26');
  // tente
  K.m('ahsap',.7,0,1);for(const x of[-1.72,1.72])K.ku(x,1.25,1.0,.08,2.5,.08,'#6b4a2e',{b:.012});const n=q===2?5:10;const dil=(p,f)=>{for(let i=0;i<n;i++){const b=i%2;K.m('kumas',.82,0,p,b?0:1);const g=new T.PlaneGeometry(3.9/n,1,1,q===0?5:q===1?3:1).toNonIndexed(),o=g.attributes.position,X=-1.95+(i+.5)*3.9/n;const c=o.count;for(let k=0;k<c;k++){const [y,z]=f(.5-o.getY(k),(X+o.getX(k))/1.95);o.setXYZ(k,X+o.getX(k),y,z)}g.computeVertexNormals();const h=g.clone();K.w=.18;K.g(g,b?'#f8f1e2':'#ffffff');K.g(ters(h),b?'#bdb5a6':'#bbbbbb');K.w=0}};
  dil(1,(t,x)=>[2.85-t*.55-.1*sin(t*PI)-(t>.93?.2*(t-.93)/.07:0),-1.0+min(t/.93,1)*2.35]);dil(2,(t,x)=>[2.62-t*1.35-.35*sin(t*PI)+.14*sin(x*5+t*6)*t,-.95+t*2.2+.1*sin(x*7)*t]);
  K.m('metal',.4,.4,1).ku(0,2.32,1.0,3.5,.05,.05,'#6b4a2e');K.m('isik',.3,0,1);for(let i=0;i<(q===2?3:7);i++)K.kure(.055,'#ffd08a',-1.5+i*(q===2?1.5:.5),2.2,1.04,7,5);
  K.m('boya',.7).re(14,0,.56,1.0,1.1,.62);
  // kasalarda meyve
  K.m('plastik',.42,0,3);const mv=['#f08a1d','#d3262f','#e8c22e','#7fae3a','#f08a1d'];for(let s=0;s<5;s++){const X=-1.36+s*.68;K.m('ahsap',.75);if(q<2){K.ku(X,1.09,.62,.6,.13,.02,'#c39a63');K.ku(X,1.09,.24,.6,.13,.02,'#c39a63');K.ku(X-.3,1.09,.43,.02,.13,.38,'#c39a63');K.ku(X+.3,1.09,.43,.02,.13,.38,'#c39a63')}K.m('plastik',.42,0,3);if(q===2)K.ku(X,1.12,.43,.55,.1,.36,mv[s]);else for(let i=0;i<(q?6:15);i++)K.g(new T.IcosahedronGeometry(q?.085:.058,q?0:1),mv[s],X-.22+(i%5)*.11+(q?.06:0),1.13+(i>9?.06:0),.3+floor(i%10/5)*.125+(i>9?.06:0))}});
/* çit parçaları */
const mCit=mo((K,q)=>{K.m('boya',.5,.25);const C='#3f8f6a';for(const s of[-1.44,1.44])K.ku(s,.62,0,.07,1.24,.07,C,{b:.01});for(const y of[.18,1.12])K.ku(0,y,0,2.9,.045,.035,C);if(q<2)for(let i=0;i<(q?12:21);i++)K.cu([-1.32+i*2.64/(q?11:20),.18,0],[-1.32+i*2.64/(q?11:20),1.2,0],.011,C,5);else K.ku(0,.66,0,2.8,.9,.01,C)});
const mCit2=mo((K,q)=>{K.m('boya',.6);const C='#fbf8f1';for(const s of[-.26,.26]){K.ku(s,.55,0,.12,.98,.022,C,{b:.005});if(q<2)K.g(new T.CylinderGeometry(.0,.085,.09,4,1).rotateY(PI/4).scale(1,1,.2),C,s,1.085,0)}for(const y of[.35,.78])K.ku(0,y,-.025,1.05,.07,.025,C,{b:.005});K.ku(-.5,.5,-.03,.07,1.0,.05,C,{b:.008})});

/* sönen lambanın yerdeki ışığı: ışık haritası sabittir, bu yüzden altı karartılır (çarpımlı örtü, gece) */
const KR=[];function krYap(){const m=KR.length?KR[0].m.clone():new T.Mesh(new T.PlaneGeometry(26,26).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{uNight:U.uNight},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'uniform float uNight;varying vec2 v;void main(){float d=max(0.,1.-dot(v,v));gl_FragColor=vec4(vec3(1.-min(1.,uNight)*.62*d*d),1.);}'}));m.layers.set(3);m.renderOrder=3;m.visible=false;sc.add(m);const k={m,n:null};KR.push(k);return k}
/* ilki açılışta gizli kurulur (sokakKur): gölgelendiricisi oyun sırasında derlenip takılma yapmasın */
function karanlik(n){if(n.kr)return;let m=KR.find(k=>!k.n);if(!m){if(KR.length>9)return;m=krYap()}m.n=n;n.kr=m;m.m.position.set(n.x+sin(n.h)*(n.tur.ad==='fener'?0:2.4),n.y+.03,n.z+cos(n.h)*(n.tur.ad==='fener'?0:2.4));m.m.visible=true}
const aydinlik=n=>{if(n.kr){n.kr.n=null;n.kr.m.visible=false;n.kr=null}};
/* ---------- direklerin davranışı ---------- */
const hizKes=(a,dv)=>{const v=hypot(a.vx,a.vz);if(v<.1)return;const mk=sqrt(900/max(500,a.m||900)),k=max(.35,1-dv*mk/v);/* ağır araç aynı engelde daha az yavaşlar */a.vx*=k;a.vz*=k;dv*=mk;if(a.oy&&A)A.sars=max(A.sars,min(.75,dv*.13))};let A=null,AG=[],SU=null;
/* direğe çarpma haberi: araba ezilir, burnu dalar, tok ses çıkar (temas fizikte yok sayıldığı için haberi burası verir) */
const tokat=(b,dv)=>{if(!b.oyuncu||!SU||dv<.8)return;const o={g:dv,k:1,ad:'direk2',x:b.px,y:b.py,z:b.pz,nx:b.nx,ny:0,nz:b.nz};for(const f of SU.olaylar)f('carp',o);const y=SU.yal,q=min(dv*2.2,20);if(y){const s=sin(A.h),c=cos(A.h);y.vr+=(b.nx*c-b.nz*s)*q*.16;y.vp-=(b.nx*s+b.nz*c)*q*.1}};
/* o: esik eğilmenin başladığı hız, kop dibinden kopma hızı, y0 menteşe, L kıvrım boyu, H direğin boyu, dv hız kaybı, w,z sallanma frekansı ve sönümü, isikli */
function direk(o){const {esik,kop,y0=.42,L=.42,H,dv=2,w=9,z=.07,kol}=o;
  // eğilen direğin yana uzanan kolu, başlığı ağırlığıyla yana döner; yoksa yere gömülürdü
  const burul=d=>{let t=d.tw||0;if(kol!==undefined){const r=atan2(sin(kol-d.yon),cos(kol-d.yon));d.taraf??=r<0?-1:1;const e=d.taraf*PI/2-r,k=clamp((d.a-.3)/.75,0,1);t=t*(1-k)+atan2(sin(e),cos(e))*k*k*(3-2*k)}return t};
  const buk=(n,yon,ek)=>{const d=n.dr,a=d.hed*sin(d.yon)+ek*sin(yon),b=d.hed*cos(d.yon)+ek*cos(yon);d.yon=atan2(a,b);d.hed=min(1.5,hypot(a,b))};
  // direğe dayanıp gaza basılı kalan araba onu yavaş yavaş yatırır, yarım saniye kadar sonra üstünden geçer
  const dayan=(b,n)=>{if(!b.oyuncu||!A||A.gaz<.3||A.v<-.2)return 0;const d=n.dr,t=U.uT.value;if(!d||d.ser||d.ist)return 0;const dt=t-(d.dz??-9);if(!dt)return 0;d.dz=t;if(dt>.3){d.dy=0;return 0}d.dy+=dt;const yon=atan2(sin(A.h),cos(A.h))-n.h;d.ey=yon;oynat(n);buk(n,yon,dt*min(.9,3.6/esik));d.hiz=3;d.ust=max(d.ust||0,.1);if(d.dy<.45)return 0;d.dur=0;buk(n,yon,.75);d.hiz=3.2;d.gec=.9;d.ust=1.6;d.dy=0;if(o.isikli)d.ti=max(d.ti,.6),d.son=1;ses(n,.45,b);return 1};
  return{bag:1e9,wm:7,geri:aydinlik,
  vur(b,n){const a=b.a;let d=n.dr;if(d?.ser)return b.oyuncu&&d.t<.75?'gec':1;if(d?.gec>0)return'gec';const v=b.g;if(v<2.2&&dayan(b,n))return'gec';if(v<.8)return d?.dur?'gec':'kati';
    const V=hypot(b.vx,b.vz),k=max(v,V*.8)*min(1.35,sqrt(b.m/900)),dx=V>1?b.vx/V:-b.nx,dz=V>1?b.vz/V:-b.nz,yon=atan2(dx,dz)-n.h;if(!d)d=n.dr={a:0,yon,hed:0,e:0,ev:0,ey:yon,gec:0,t:0,hiz:0,ti:0,ser:0,dur:0};
    if(d.dur){// eğik direk: araba altından geçer ya da üstüne basar
      const s=(b.px-n.x)*sin(d.yon+n.h)+(b.pz-n.z)*cos(d.yon+n.h),h=y0+max(0,s-.1)/Math.tan(max(.05,d.a));if(s>.55){if(h>1.2)return'gec';const y=atan2(s,.22);if(y>d.hed+.02){d.hed=min(1.5,y);d.hiz=7;d.gec=.25;d.dur=0;d.ust=max(d.ust||0,.15);hizKes(a,min(1.2,V*.06));ses(n,.5,b);oynat(n)}else d.gec=.2;return'gec'}}
    d.ey=yon;oynat(n);
    if(k<esik){// yavaş: direk durdurur, titrer, biraz eğilir
      if(d.vz>U.uT.value)return'kati';d.vz=U.uT.value+.25;d.ev+=k*.045*(9/w);if(k>2)buk(n,yon,(k-1.4)*.42/esik),d.hiz=3;ses(n,k/18,b);if(o.isikli&&k>3)d.ti=max(d.ti,.5);return n.c.m<40?'gec':'kati'}
    const g=b.py-n.y;EF.kivilcim(b.px,n.y+.4,b.pz,min(26,6+k*.6),min(1.2,.4+k/40));EF.kiymik?.(b.px,n.y+.5,b.pz,b.vx*.4,2.5,b.vz*.4,6,'#2b3336','boya');
    if(k>=kop*(d.hed>.5?.72:1)){d.ist={dx,dz,v:V};d.gec=9;hizKes(a,o.dvk??dv*1.15);tokat(b,(o.dvk??dv)*1.3);ses(n,1,b);return'gec'}
    const u=clamp((k-esik)/(kop-esik),0,1);buk(n,yon,lerp(.34,1.22,u)*R(.92,1.08));d.hiz=clamp(V*.42,4,11);d.gec=.8;d.ev+=.9;d.tw=R(-.5,.5)*u;{const w0=esik*.92,k0=V-sqrt(max(4,V*V-w0*w0));hizKes(a,k0);tokat(b,k0*1.2)}if(b.oyuncu)d.ust=1.3;ses(n,.4+k/40,b);if(o.isikli)d.ti=max(d.ti,.35+R(.3,1.1)),d.son=1;return'gec'},
  tik(dt,n){const d=n.dr;if(!d)return;d.t+=dt;if(d.gec>0)d.gec-=dt;let y=0;
    if(d.ist){kopar(n,o,d);return}
    if(d.ti>0){d.ti-=dt;n.isik=d.ti<=0?(d.son?0:1):random()<.45?R(0,.35):R(.6,1.15);if(d.ti<=0&&d.son&&n.tur.hale)karanlik(n);y=1}if(n.kr)n.kr.m.visible=U.uNight.value>.04;
    if(d.ser&&o.bez&&n.c.R[4]<.8){// yatan direğin bayrağı yere gömülmez, yana serilir
      const R=n.c.R;d.taraf??=R[3]*cos(n.bur+kol)-R[5]*sin(n.bur+kol)>0?-1:1;const h=atan2(R[3],R[5])+d.taraf*1.42-kol-n.bur,e=atan2(sin(h),cos(h));if(abs(e)>.01){n.bur+=e*min(1,dt*6);y=1}}
    if(d.ser){const c=n.c;if(y)guncel(n);if(c.uyku||c.R[4]>.3||d.yas)return;d.yas=1;return}
    if(d.ust>0&&A){// araba direğin üstünden geçerken burnu onu yere bastırır
      d.ust-=dt;const Y=d.yon+n.h,s=(A.x-n.x)*sin(Y)+(A.z-n.z)*cos(Y)+2.5,q=abs((A.x-n.x)*cos(Y)-(A.z-n.z)*sin(Y));if(s>.1&&s<7&&q<1.3){const m=min(1.43,atan2(s+.45,.62));if(m>d.hed){d.hed=m;d.hiz=max(d.hiz,9);d.gec=max(d.gec,.25)}}}
    if(d.a<d.hed-.001){d.a=min(d.hed,d.a+dt*d.hiz*(1-.55*d.a/1.6));y=1;if(d.a>=d.hed-.002){d.a=d.hed;if(!(d.ust>0))d.ev+=.5}}
    if(d.a>.05){const b=burul(d)-n.bur;if(abs(b)>.004){n.bur+=b*min(1,dt*9);y=1}}
    if(abs(d.e)+abs(d.ev)*.1>.0012){d.ev-=(w*w*d.e+2*z*w*d.ev)*dt;d.e+=d.ev*dt;y=1}else if(d.e){d.e=d.ev=0;y=1}
    if(y){n.bu=[d.yon,d.a,y0*n.s,L];n.sal=[d.ey,d.e];guncel(n)}
    if(!d.dur&&d.a>.3&&d.a>=d.hed-.01&&d.gec<=0){// gövdeyi eğik direğe uydur
      d.dur=1;const l=(H-y0)*n.s,x=sin(d.a)*l,t=y0+cos(d.a)*l,c=n.c,Y=d.yon+n.h;c.kx=.13;c.kz=x/2+.12;c.hy=t/2;c.my=0;tasi(c,n.x+sin(Y)*x/2,n.y+t/2,n.z+cos(Y)*x/2,Y);c.deg=0}}}}
const ses=(n,g,b)=>sesCal(n.tur.m>40||g>.6?'direk':'teneke',g,b.px,b.pz,n);
/* dibinden kopan direk: katı cisim olarak uçar, yerde kütüğü kalır */
function kopar(n,o,d){const c=n.c,{dx,dz,v}=d.ist,t=n.tur;d.ist=0;d.ser=1;d.t=0;d.dur=0;d.gec=0;Object.assign(c,n.ol);c.bag=0;
  if(d.a<.12){d.a=d.hed=R(.1,.3);d.yon=atan2(dx,dz)-n.h}n.bu=[d.yon,d.a,o.y0??.42,.5];n.sal=null;const a=min(d.a,1.2);
  {const N=n.ol.nok,k=n.s,g=t.agir,M=n.km=bukNok(n,0,g,0),C=cos(n.h)*k,Z=sin(n.h)*k;c.nok=[];for(let i=0;i<N.length;i+=3){const p=bukNok(n,N[i]/k,N[i+1]/k+g,N[i+2]/k);c.nok.push((p[0]-M[0])*k,(p[1]-M[1])*k,(p[2]-M[2])*k)}tasi(c,n.x+C*M[0]+Z*M[2],n.y+M[1]*k+.06,n.z-Z*M[0]+C*M[2],n.h);if(a>.35)c.hy=max(.4,c.hy*cos(a))}// yere değen noktalar bükülmüş biçime göre
  const vc=min(15,v*.42),s=t.agir,w=min(4.2,v*.36/s*1.15);c.vx=dx*vc;c.vz=dz*vc;c.vy=1.6+min(3.4,v*.07);c.wx=-dz*w+R(-.3,.3);c.wz=dx*w+R(-.3,.3);c.wy=R(-1.1,1.1);uyandir(c);oynat(n);
  if(o.isikli){d.ti=.25+R(0,.35);d.son=1}EF.kivilcim(n.x,n.y+.15,n.z,30,1.1);EF.toz?.(n.x,n.z,n.y,dx*4,dz*4,3);if(o.bezli&&!(n.maske&1)){n.maske|=1;for(let i=0;i<9;i++)yaprak(n.x+dx*2,n.y+4,n.z+dz*2,dx*vc*.5,dz*vc*.5,1,['#c2131b','#8f0e2c'])}// asılı bez yırtılır
  if(o.kutuk)parcaAt(o.kutuk,{x:n.x,y:n.y+.02,z:n.z,h:n.h,sabit:1,s:o.ks||1});guncel(n)}

/* ---------- kırılan, dökülen şeyler ---------- */
const COPR=['#c8313a','#2b57a8','#3f8f6a','#d9dde0','#e9b61c'];
const dok=(ad,n,x,y,z,vx,vz,g,o={})=>{for(let i=0;i<n;i++){const a=R(0,7),h=R(.5,1.6)*min(2,.4+g/14);parcaAt(ad,{x:x+R(-.2,.2),y:y+R(0,.3),z:z+R(-.2,.2),q:[sin(a)*.6,0,cos(a)*.6,.53],vx:vx*R(.2,.75)+R(-1,1)*h,vy:R(1.2,3.6)*min(1.6,.5+g/16),vz:vz*R(.2,.75)+R(-1,1)*h,wx:R(-9,9),wy:R(-9,9),wz:R(-9,9),...(o.renk?{renk:o.renk[floor(random()*o.renk.length)]}:{}),s:o.s?R(...o.s):1})}};
const kagitlar=(x,y,z,vx,vz,n)=>EF.yaprakSac?EF.yaprakSac(x,y,z,vx,3,vz,n,'#efeadd'):(()=>{for(let i=0;i<n;i++)EF.konfetiH?.at(x,y,z,vx*.4+R(-2,2),R(1,4.5),vz*.4+R(-2,2),'#efeadd',{g:5,d:1.6,sure:R(2.5,5),boy:R(.14,.26),don:R(3,9)})})();
const yaprak=(x,y,z,vx,vz,n,c=['#4a7a34','#5b8a3c','#7a9a48'])=>{for(let i=0;i<n;i++){const C=c[i%c.length];if(EF.yaprakSac)EF.yaprakSac(x+R(-1,1),y+R(-.6,.6),z+R(-1,1),vx+R(-1,1),R(-.5,1),vz+R(-1,1),1,C);else EF.konfetiH?.at(x+R(-1.3,1.3),y+R(-.9,.9),z+R(-1.3,1.3),vx+R(-1,1),R(-.5,1.2),vz+R(-1,1),C,{g:2.6,d:2.2,sure:R(2.5,5),boy:R(.12,.2),don:R(2,6)})}};
/* kapağı uçan kutu */
const kapakli=(kap,ky)=>({vur(b,n){if(b.g>2.6&&!(n.maske&1)){n.maske|=1;const c=n.c,V=b.g;parcaAt(kap,{x:c.x,y:c.y+ky,z:c.z,h:n.h,vx:b.vx*R(.3,.6)+R(-1,1),vy:R(2.4,4)*min(1.6,.6+V/20),vz:b.vz*R(.3,.6)+R(-1,1),wx:R(-8,8),wy:R(-10,10),wz:R(-8,8),rk:n.rk});if(n.dolu!==0){kagitlar(c.x,c.y+.4,c.z,b.vx,b.vz,5+min(12,V|0));dok('teneke',2,c.x,c.y+.4,c.z,b.vx,b.vz,V,{renk:COPR});dok('kagit',3,c.x,c.y+.4,c.z,b.vx,b.vz,V)}guncel(n);oynat(n);uyandir(c)}return 1}});
/* bir kez olan kırılma */
const ilk=(esik,f)=>({vur(b,n){if(b.g>esik&&!n.kir){n.kir=1;f(b,n);guncel(n);oynat(n)}return 1},geri(n){n.kir=0}});
const ruzgar=t=>[.9+.7*sin(t*.31),.5*sin(t*.23+1)];
/* havada süzülen şemsiye: örtüsü paraşüt gibi tutar */
const suzul=(c,h,n)=>{const [rx,rz]=ruzgar(U.uT.value),Y=c.y-c.H>zeminY(c.x,c.z)+.12,R1=c.R,ux=R1[1],uy=R1[4],uz=R1[7],vx=c.vx-rx,vy=c.vy,vz=c.vz-rz,p=vx*ux+vy*uy+vz*uz,k=(Y?.34:.05)*abs(p)*h*(p<0?1:.6),q=min(.5,k);c.vx-=ux*p*q;c.vy-=uy*p*q;c.vz-=uz*p*q;if(Y){const s=exp(-1.6*h);c.wx*=s;c.wy*=s;c.wz*=s}};

/* ---------- türler ---------- */
/* yere değen noktalar ayaktan ölçülüp ağırlık merkezine çevrilir; hal: yatay çember, dr4: dört köşe */
const nk=(agir,...L)=>L.flat().map((v,i)=>i%3===1?v-agir:v),hal=(r,y,n=8)=>Array.from({length:n},(_,i)=>[cos(i*2*PI/n)*r,y,sin(i*2*PI/n)*r]).flat(),dr4=(x,y,z,o=0)=>[x,y,z+o,-x,y,z+o,x,y,o-z,-x,y,o-z],iki=(x,y,z)=>[x,y,z,-x,y,z];
const AHS='ahsap';
nesneTur('lamba',{don:.95,vym:5,model:mLamba,hale:1,yansi:1,lod:[26,75,330],gu:80,hx:.1,hy:3.7,hz:.1,oy:3.7,agir:3.6,kx:.12,kz:.12,m:120,sek:.18,sur:.5,ds:.5,ses:'direk',nok:nk(3.6,hal(.21,0,6),hal(.09,3.4,4),hal(.06,7,4),[0,8.44,1.02],iki(.34,7.56,2.42),[0,7.36,2.42,0,7.56,2.76]),...direk({kol:0,bezli:1,esik:7.5,kop:22,H:7,dv:3.6,dvk:4.6,isikli:1,kutuk:'kutuk',w:7.5,z:.05})});
nesneTur('fener',{don:.36,vym:6,model:mFener,hale:1,yansi:1,lod:[24,70,260],gu:70,hx:.1,hy:2.15,hz:.1,agir:2,kx:.12,kz:.12,m:75,sek:.18,sur:.5,ds:.5,ses:'direk',nok:nk(2,hal(.19,0,6),hal(.07,2.1,4),dr4(.17,3.93,.5),[0,3.93,.67,0,3.93,-.67,0,3.76,.5,0,3.76,-.5,0,4.56,0]),...direk({kol:0,esik:6.5,kop:20,H:4,dv:2.8,dvk:3.4,isikli:1,kutuk:'kutuk',ks:.88,w:9,z:.06})});
nesneTur('trafikL',{don:1.8,vym:5,model:mTrafik,yansi:1,sinyal:1,lod:[28,80,300],gu:80,hx:.11,hy:2.9,hz:.11,agir:3.3,kx:.13,kz:.13,m:150,sek:.15,sur:.5,ds:.5,ses:'direk',nok:nk(3.3,hal(.2,0,6),hal(.08,5.75,4),[-4.4,4.7,.3,-4.4,4.7,-.06,-4.4,5.9,.1,-2.2,4.7,.3,-2.2,4.7,-.06,-4.78,5.72,0,0,2.4,.4,0,3.5,.4]),...direk({kol:-PI/2,esik:8,kop:23,H:5.7,dv:3.8,dvk:4.8,isikli:1,kutuk:'kutuk',w:6.5,z:.05})});
nesneTur('levha',{don:.16,model:mLevha,lod:[18,55,150],hx:.3,hy:1.32,hz:.04,agir:1.6,kx:.05,kz:.05,m:14,sek:.25,sur:.5,ses:'teneke',nok:[.05,-1.6,0,-.05,-1.6,0,0,-1.6,.05,.3,.7,.04,-.3,.7,.04,.3,.7,-.04,0,1.05,.04,0,1.05,-.04],...direk({esik:2.6,kop:17,y0:.3,L:.3,H:2.6,dv:.7,dvk:.8,w:15,z:.05})});
nesneTur('sayac',{don:.09,model:mSayac,lod:[14,42,100],hx:.08,hy:.72,hz:.07,agir:1.0,m:16,sek:.25,sur:.5,ses:'teneke',...direk({esik:3,kop:15,y0:.18,L:.22,H:1.4,dv:.7,dvk:.8,w:17,z:.06})});
nesneTur('bayrak',{don:.2,vym:7,model:mBayrak,lod:[22,65,240],gu:70,hx:.09,hy:3.1,hz:.09,agir:2.6,m:46,sek:.2,sur:.5,ses:'direk',nok:nk(2.6,hal(.16,0,6),hal(.05,2.6,4),hal(.06,6.3,4)),...direk({kol:PI/2,bez:1,esik:4,kop:18,y0:.35,H:6.2,dv:1.9,dvk:2.1,w:8,z:.05,kutuk:'kutuk',ks:.75})});
nesneTur('baba',{model:mBaba,lod:[16,46,110],hx:.1,hy:.51,hz:.1,agir:.4,m:38,sek:.2,sur:.55,ses:'direk',...direk({esik:4.5,kop:13,y0:.08,L:.16,H:1,dv:1.5,dvk:1.7,w:26,z:.12})});
/* esnek dikme: araba üstünden geçer, kendiliğinden doğrulur */
nesneTur('esnek',{model:mEsnek,kisa:1,lod:[14,42,90],hx:.06,hy:.43,hz:.06,m:3,ses:'plastik',bag:1e9,vur(b,n){const V=hypot(b.vx,b.vz);if(V>1.2){n.et=.18;n.ey=atan2(b.vx,b.vz)-n.h;if(!(n.vz>U.uT.value)){n.vz=U.uT.value+.3;hizKes(b.a,.12);sesCal('plastik',.2+V/60,b.px,b.pz,n)}oynat(n)}return'gec'},tik(dt,n){n.e=n.e||0;n.ev=n.ev||0;if(n.et>0){n.et-=dt;n.e+=(1.45-n.e)*min(1,dt*26);n.ev=0}else if(abs(n.e)+abs(n.ev)*.05>.002){n.ev-=(300*n.e+3.4*n.ev)*dt;n.e+=n.ev*dt}else if(n.e)n.e=n.ev=0;else return;n.sal=[n.ey,n.e];guncel(n)},geri(n){n.e=n.ev=n.et=0}});

nesneTur('cop',{cem:[[.28,0],[.297,.84]],model:mCop,hx:.28,hy:.56,hz:.28,agir:.45,m:26,sekil:'silindir',sek:.35,ds:.3,ses:'teneke',...kapakli('kapak',.6)});
nesneTur('konteyner',{nok:nk(.44,dr4(.26,.1,.27),iki(.29,.0,-.24),dr4(.24,.1,.24),iki(.24,.12,.24),dr4(.32,1.06,.34)),model:mKont,hx:.31,hy:.54,hz:.34,agir:.44,m:19,sek:.3,sur:.5,ds:.3,ses:'plastik',...kapakli('kapak2',.62)});
nesneTur('bank',{nok:nk(.4,iki(.84,0,.24),iki(.84,0,-.29),iki(.89,.48,.21),iki(.89,.99,-.37),iki(.82,.68,.16)),vym:7,model:mBank,hx:.9,hy:.49,hz:.29,agir:.4,m:62,sek:.18,ses:AHS,vur(b,n){if(b.g>9&&!n.kir){n.kir=1;EF.kiymik?.(b.px,.5,b.pz,b.vx*.4,3,b.vz*.4,9,'#a8703c','ahsap');dok('tahta',3,n.c.x,n.c.y,n.c.z,b.vx,b.vz,b.g,{renk:['#a8703c']});sesCal(AHS,.7,b.px,b.pz)}return 1},geri(n){n.kir=0}});
nesneTur('saksi',{nok:nk(.27,dr4(.4,0,.4),dr4(.49,.6,.49)),vym:3,model:mSaksi,hx:.47,hy:.32,hz:.47,agir:.27,m:175,sek:.08,sur:.72,ds:.6,ses:'beton',...ilk(5,(b,n)=>{const c=n.c;EF.kiymik?.(b.px,.4,b.pz,b.vx*.3,2.5,b.vz*.3,8,'#c9bfb0','beton');EF.kiymik?.(c.x,n.y+.7,c.z,b.vx*.4,2.6,b.vz*.4,12,'#5a3f2a','beton');EF.toz?.(c.x,c.z,n.y+.3,b.vx*.2,b.vz*.2,2);yaprak(c.x,n.y+.9,c.z,b.vx*.35,b.vz*.35,9,['#e8386a','#ffc93a','#4a7a34','#f7f2ec'])}),tik(dt,n){if(!n.dev&&n.c&&n.c.R[4]<.55){n.dev=1;EF.kiymik?.(n.c.x,n.c.y+.2,n.c.z,0,1.5,0,14,'#5a3f2a','beton');EF.toz?.(n.c.x,n.c.z,n.y,0,0,2);yaprak(n.c.x,n.c.y+.3,n.c.z,0,0,8,['#e8386a','#ffc93a','#4a7a34'])}},geri(n){n.kir=n.dev=0}});
nesneTur('masa',{cem:[[.25,0],[.368,.73]],model:mMasa,hx:.33,hy:.37,hz:.33,agir:.42,m:12,sek:.22,ds:.3,ses:'metal',sekil:'silindir',vur(b,n){if(b.g>2&&!(n.maske&1)){n.maske|=1;const c=n.c;dok('kagit',2,c.x,c.y+.4,c.z,b.vx,b.vz,b.g);EF.camKir?.(c.x,c.y+.4,c.z,b.vx*.4,2.5,b.vz*.4,8,'#f2efe8');EF.kiymik?.(c.x,c.y+.4,c.z,b.vx*.4,3,b.vz*.4,6,'#f7f4ee','beton');guncel(n);oynat(n)}return 1}});
nesneTur('sandalye',{nok:nk(.42,iki(.21,0,.22),iki(.21,0,-.25),iki(.2,.46,.2),iki(.12,.9,-.29)),model:mSandalye,lod:[13,36,75],hx:.2,hy:.45,hz:.24,agir:.42,m:4.2,sek:.3,ses:'metal',ds:.3});
nesneTur('semsiye',{model:mSemsiye,lod:[18,55,150],hx:.25,hy:1.36,hz:.25,agir:.95,m:16,sek:.2,sur:.6,ds:.5,hs:.12,ses:'yumusak',kx:.1,kz:.1,nok:nk(.95,hal(.25,0,6),hal(1.27,1.98),[0,2.7,0]),adim:suzul});
nesneTur('menu',{nok:nk(.45,dr4(.31,0,.22),dr4(.31,1,.06)),model:mMenu,lod:[14,40,80],hx:.3,hy:.5,hz:.18,agir:.45,m:7,sek:.25,hs:.2,ds:.3,ses:AHS});
nesneTur('gazete',{vym:6,model:mGazete,lod:[14,42,90],hx:.23,hy:.55,hz:.2,agir:.62,m:36,sek:.2,ses:'teneke',...ilk(3.5,(b,n)=>{kagitlar(n.c.x,n.c.y+.3,n.c.z,b.vx,b.vz,14)})});
nesneTur('posta',{vym:5,model:mPosta,lod:[16,46,110],hx:.26,hy:.68,hz:.22,agir:.62,m:78,bag:240,sek:.18,ses:'teneke',kop(b,n){kagitlar(n.c.x,n.c.y+.4,n.c.z,b.vx,b.vz,16);EF.kivilcim(b.px,.2,b.pz,12,.7)}});
nesneTur('hidrant',{nok:nk(.4,hal(.19,.05),[.2,.41,0,-.2,.41,0,0,.41,.22],hal(.11,.74,4)),vym:7,model:mHidrant,lod:[16,46,100],hx:.17,hy:.38,hz:.17,oy:.43,agir:.4,m:58,bag:250,sek:.25,ses:'direk',sekil:'silindir',kop(b,n){n.su=25;parcaAt('flans',{x:n.x,y:n.y+.01,z:n.z,h:n.h,sabit:1});EF.kivilcim(n.x,n.y+.2,n.z,22,1);hizKes(b.a,1.2);sesCal('su',1,n.x,n.z);sesCal('direk',.8,n.x,n.z,n);oynat(n)},tik(dt,n){if(!(n.su>0))return;n.su-=dt;const s=min(1,n.su/3);if(EF.fiskiye)EF.fiskiye(n.x,n.y+.1,n.z,s);else for(let i=0;i<4;i++)EF.dumanH.at(n.x,n.y+.2,n.z,R(-1.1,1.1),R(9.5,12.5)*s,R(-1.1,1.1),'#e9f6f8',{g:11,d:.35,sure:R(1.1,1.9),boy:R(.25,.5),bu:2.6,a:.4});
    // su sütunu üstünden geçen hafif eşyayı ve arabayı ıslatır, kaldırmaz
    },geri(n){n.su=0}});
nesneTur('koni',{nok:nk(.16,dr4(.19,0,.19),hal(.035,.66,4)),model:mKoni,lod:[14,42,90],hx:.17,hy:.33,hz:.17,agir:.16,m:2.2,sek:.4,sur:.7,hs:.15,ds:.6,ses:'plastik'});
nesneTur('bariyer',{nok:nk(.42,dr4(.73,0,.28),dr4(.85,.92,.04),dr4(.85,.4,.04)),model:mBariyer,lod:[16,46,110],hx:.85,hy:.5,hz:.26,agir:.42,m:15,sek:.25,ds:.3,ses:'plastik'});
nesneTur('kutu',{model:mKutu,lod:[12,36,75],hx:.25,hy:.2,hz:.21,m:2.4,sek:.15,sur:.55,hs:.45,ds:.5,ses:'dusme'});
nesneTur('kasa',{model:mKasa,lod:[12,36,75],hx:.27,hy:.16,hz:.19,m:5,sek:.2,ses:AHS,vur(b,n){if(b.g>2.5&&!(n.maske&1)){n.maske|=1;const c=n.c;for(let i=0;i<5;i++)parcaAt('meyve',{x:c.x+R(-.2,.2),y:c.y+.25,z:c.z+R(-.15,.15),vx:b.vx*R(.2,.7)+R(-1.5,1.5),vy:R(1,3.4),vz:b.vz*R(.2,.7)+R(-1.5,1.5),wx:R(-9,9),wz:R(-9,9),rk:n.rk});if(b.g>7)EF.kiymik?.(c.x,c.y,c.z,b.vx*.4,3,b.vz*.4,6,'#c39a63','ahsap');guncel(n);oynat(n)}return 1}});
nesneTur('torba',{nok:nk(.2,hal(.19,0,6),hal(.29,.2,6),[0,.6,0]),model:mTorba,lod:[12,36,75],hx:.27,hy:.24,hz:.27,agir:.2,m:5,sek:.05,sur:.8,ds:1.2,ses:'yumusak',vur(b,n){if(b.g>7&&!n.kir){n.kir=1;kagitlar(n.c.x,n.c.y+.2,n.c.z,b.vx,b.vz,8);dok('teneke',1,n.c.x,n.c.y+.2,n.c.z,b.vx,b.vz,b.g,{renk:COPR});dok('kagit',2,n.c.x,n.c.y+.2,n.c.z,b.vx,b.vz,b.g)}return 1},geri(n){n.kir=0}});
nesneTur('bisiklet',{model:mBisiklet,lod:[14,40,85],hx:.14,hy:.5,hz:.85,agir:.55,kx:.12,m:14,sek:.25,sur:.45,ds:.35,ses:'metal',nok:[.05,-.55,.52,-.05,-.55,.52,.05,-.55,-.5,-.05,-.55,-.5,.3,.45,.2,-.3,.45,.2,.06,.36,-.3,-.06,.36,-.3,0,-.2,.87,0,-.2,-.85,.1,-.3,0,-.1,-.3,0]});
nesneTur('demirlik',{vym:5,model:mDemirlik,lod:[16,46,90],hx:.72,hy:.39,hz:.3,m:22,bag:115,sek:.2,ses:'direk'});
nesneTur('mobilet',{vym:4,model:mMobilet,lod:[16,46,100],hx:.2,hy:.52,hz:.82,agir:.44,m:92,sek:.18,sur:.5,ds:.35,ses:'metal',nok:[.09,-.44,.6,-.09,-.44,.6,.09,-.44,-.55,-.09,-.44,-.55,.34,.6,.22,-.34,.6,.22,.17,.3,-.3,-.17,.3,-.3,.12,.1,-.85,-.12,.1,-.85,0,.3,.7,.2,-.15,.3,-.2,-.15,.3]});
nesneTur('dkcati',{vym:5,model:mo((K,q)=>dkCati(K,q,.045,0)),lod:[20,55,110],hx:2.25,hy:.085,hz:.77,m:80,sek:.12,sur:.5,ds:.5,ses:'metal'});nesneTur('dkpano',{vym:5,model:mo((K,q)=>dkPano(K,q,0,.975,0)),lod:[20,55,110],hx:.09,hy:.98,hz:.57,m:60,sek:.12,ds:.4,ses:'metal'});
nesneTur('dkotur',{vym:6,model:mo((K,q)=>dkOtur(K,q,0,0)),lod:[16,46,90],hx:1.15,hy:.245,hz:.18,agir:.33,m:24,ses:AHS});nesneTur('dkdirek',{vym:6,model:mo((K,q)=>K.m('metal',.35,.55).ku(0,1.3,0,.08,2.6,.08,DKF,{b:.012})),lod:[16,46,90],hx:.04,hy:1.3,hz:.04,m:9,sek:.3,ses:'direk'});
/* hızlı çarpılan durak dağılır: araba biraz yavaşlayıp içinden geçer, çatı arkasına çöker */
/* parçayı eşyanın (x,y,z) yerinden fırlat: k arabanın hızından aldığı pay, w geriye devrilme hızı */
const firlat=(n,b)=>{const c=cos(n.h),s=sin(n.h),V=hypot(b.vx,b.vz),dx=V?b.vx/V:-b.nx,dz=V?b.vz/V:-b.nz;return(ad,x,y,z,k,w,vy,o)=>parcaAt(ad,{x:n.gx+x*c+z*s,y:n.gy+y,z:n.gz-x*s+z*c,h:n.h,gec:.55,vx:b.vx*k*R(.8,1.2)+R(-.6,.6),vz:b.vz*k*R(.8,1.2)+R(-.6,.6),vy,wx:-dz*w+R(-.5,.5),wz:dx*w+R(-.5,.5),wy:R(-1,1),...o})};
function dagit(n,b){const V=hypot(b.vx,b.vz),at=firlat(n,b);n.sak=1;n.c.yok=1;at('dkcati',0,2.68,-.02,.2,min(2.2,V*.07),1.4+V*.04);at('dkpano',2.1,1.36,-.06,.4,min(4,V*.12),1.5+V*.06);at('dkotur',-.75,.33,-.32,.5,min(4,V*.12),1.5+V*.06);for(const [x,z] of[[-2.1,-.62],[0,-.62],[2.1,-.62],[-2.1,.5],[2.1,.5]])at('dkdirek',x,1.3,z,.5,min(5,V*.16),1+V*.08);
  const dv=min(6,1.2+V*.13);hizKes(b.a,dv);tokat(b,dv*1.2);EF.kivilcim(b.px,n.gy+.4,b.pz,30,1.1);sesCal('metal',1,b.px,b.pz);oynat(n)}
const CAMY=[[-1.05,1.3,-.62],[1.05,1.3,-.62],[-2.1,1.3,-.06]];
nesneTur('durak',{vym:1.8,model:mDurak,lod:[22,60,150],gu:62,hx:2.2,hy:1.36,hz:.72,agir:1.2,m:380,bag:2900,sek:.1,sur:.6,ds:.5,ses:'metal',vur(b,n){if(b.g>3.2&&(n.maske&7)!==7){const c=cos(n.h),s=sin(n.h),k=7&~n.maske;n.maske|=7;CAMY.forEach(([x,y,z],i)=>{if(!(k&1<<i))return;const X=n.gx+x*c+z*s,Z=n.gz-x*s+z*c;for(let j=0;j<3;j++)(EF.camKir||((a,b2,c2,u,v,w)=>EF.kivilcim(a,b2,c2,10,.5)))(X+c*R(-.8,.8)*(i<2?1:0),n.gy+R(.6,2.1),Z-s*R(-.8,.8)*(i<2?1:0),b.vx*.28,R(.5,2),b.vz*.28,16,'#bfe6ea')});sesCal('cam',.95,b.px,b.pz);guncel(n);oynat(n)}if(b.g>5.5&&b.m>700&&!n.sak){dagit(n,b);return'gec'}return n.sak?'gec':1},kop(b,n){n.bu=[atan2(b.vx,b.vz)-n.h,R(.12,.2),.3,1.6];EF.kivilcim(b.px,.3,b.pz,26,1);sesCal('metal',.9,b.px,b.pz)}});
/* tezgâhın parçaları: ön yüz, yan yüz, arka duvar, tente, dikme */
const TZ1='#8a5e38',tzT=(ad,hx,hy,hz,m,f,o)=>nesneTur(ad,{vym:7,model:mo(f),lod:[18,50,95],hx,hy,hz,m,sek:.15,sur:.6,ds:.5,ses:AHS,...o});
tzT('tzyuz',1.7,.44,.03,26,(K,q)=>{K.m('ahsap',.75);for(let i=0;i<5;i++)K.ku(0,.08+i*.18,0,3.4,.155,.03,TZ1,{b:.008});for(const x of[-1.4,1.4])K.ku(x,.44,-.03,.07,.86,.03,'#6b4a2e');K.m('boya',.7).re(14,0,.5,.02,1.1,.62)});
tzT('tzyan',.03,.44,.88,12,(K,q)=>{K.m('ahsap',.75);for(let i=0;i<5;i++)K.ku(0,.08+i*.18,0,.03,.155,1.76,TZ1,{b:.008});for(const z of[-.7,.7])K.ku(-.03,.44,z,.03,.86,.07,'#6b4a2e')});
tzT('tzarka',1.7,1.15,.05,42,(K,q)=>{K.m('ahsap',.75);K.ku(0,1.15,0,3.4,2.3,.03,'#6e4d30');for(const y of[.4,1.2,2])K.ku(0,y,.03,3.4,.09,.05,'#5d3d26');K.ku(0,1.12,.3,3.3,.04,.5,'#a87444',{rx:.32})},{vym:4});
tzT('tzdirek',.045,1.25,.045,9,(K,q)=>K.m('ahsap',.7).ku(0,1.25,0,.09,2.5,.09,'#6b4a2e',{b:.012}));
tzT('tztente',1.95,.06,1.2,11,(K,q)=>{const n=q===2?5:10,W=3.9/n;for(let i=0;i<n;i++){const g=new T.PlaneGeometry(W,2.4,1,q===2?2:6).rotateX(-PI/2).toNonIndexed(),o=g.attributes.position,X=-1.95+(i+.5)*W;for(let k=0;k<o.count;k++){const x=X+o.getX(k),z=o.getZ(k);o.setXYZ(k,x,.06+.05*sin(z*2.9+x)+.04*sin(x*3.3),z)}g.computeVertexNormals();const h=ters(g.clone());K.w=.1;for(const [G,C] of[[g,i%2?'#f8f1e2':'#ffffff'],[h,i%2?'#bdb5a6':'#bbbbbb']])K.m('kumas',.82,0,0,i%2?0:1).g(G,C)}K.w=0;K.m('metal',.4,.4).ku(0,.03,1.16,3.9,.04,.04,'#6b4a2e')},{hs:.3,sek:.05,sur:.8,ses:'yumusak',adim:(c,h,n)=>suzul(c,h,n)});
/* hızlı çarpılan tezgâh dağılır, tentesi havada süzülür */
function dagitT(n,b){const V=hypot(b.vx,b.vz),at=firlat(n,b);n.sak=1;n.c.yok=1;const u=2+V*.05;at('tzyuz',0,.5,.98,R(.45,.7),min(4,V*.12),u);for(const s of[-1,1])at('tzyan',s*1.7,.5,.1,R(.4,.65),min(4,V*.12),u);at('tzarka',0,1.25,-.88,.35,min(2.6,V*.09),1.6);at('tztente',0,2.75,.2,.22,min(1.6,V*.05),3+V*.05,{rk:n.rk});for(const [x,z] of[[-1.72,-.86],[1.72,-.86],[-1.72,1],[1.72,1]])at('tzdirek',x,1.3,z,.45,min(5,V*.15),1.5+V*.06);dok('tahta',6,n.gx,n.gy+1,n.gz,b.vx,b.vz,b.g,{renk:['#b07c48',TZ1]});
  const dv=min(5,1+V*.11);hizKes(b.a,dv);tokat(b,dv*1.1);oynat(n)}
nesneTur('tezgah',{vym:1.8,model:mTezgah,lod:[20,55,140],gu:60,hx:1.75,hy:1.3,hz:.98,agir:.8,m:230,bag:950,sek:.1,sur:.65,ds:.6,ses:AHS,...ilk(3.2,(b,n)=>{n.maske=1|4;const c=cos(n.h),s=sin(n.h);for(let i=0;i<13;i++){const x=R(-1.4,1.4),z=R(.3,.6);parcaAt(i%5===4?'karpuz':'meyve',{x:n.gx+x*c+z*s,y:n.gy+1.25,z:n.gz-x*s+z*c,vx:b.vx*R(.15,.5)+R(-2,2)+s*1.5,vy:R(1,3),vz:b.vz*R(.15,.5)+R(-2,2)+c*1.5,wx:R(-9,9),wz:R(-9,9),renk:i%5===4?undefined:['#f08a1d','#d3262f','#e8c22e','#7fae3a'][i%4]})}dok('tahta',4,n.gx,n.gy+1,n.gz,b.vx,b.vz,b.g,{renk:['#8a5e38','#b07c48']});EF.kiymik?.(b.px,.7,b.pz,b.vx*.4,3,b.vz*.4,14,'#8a5e38','ahsap');sesCal(AHS,1,b.px,b.pz);sesCal('yumusak',.7,b.px,b.pz)}),geri(n){n.kir=0}});{const t=turler.tezgah,v=t.vur;t.vur=(b,n)=>{if(n.sak)return'gec';v(b,n);if(b.g>9&&b.m>700){dagitT(n,b);return'gec'}return 1}}
nesneTur('cit',{model:mCit,lod:[20,55,130],hx:1.45,hy:.62,hz:.05,m:38,bag:150,sek:.2,ses:'teneke',kop(b,n){n.bu=[atan2(b.vx,b.vz)-n.h,R(.15,.5),.2,.9];EF.kivilcim(b.px,.5,b.pz,10,.7);sesCal('teneke',.7,b.px,b.pz)}});
nesneTur('cit2',{model:mCit2,lod:[16,46,110],hx:.52,hy:.55,hz:.04,m:6,bag:22,sek:.2,ses:AHS,kop(b,n){EF.kiymik?.(b.px,.5,b.pz,b.vx*.4,2.5,b.vz*.4,7,'#fbf8f1','ahsap')}});
/* havuz: kopan küçük parçalar */
nesneTur('kapak',{model:mKapak,lod:[14,40,80],hx:.29,hy:.07,hz:.29,m:2.4,sekil:'silindir',sek:.4,hs:.25,ds:.3,ses:'teneke'});nesneTur('kapak2',{model:mKapak2,lod:[14,40,80],hx:.31,hy:.03,hz:.32,m:1.8,sek:.25,hs:.5,ds:.6,ses:'plastik'});
nesneTur('kutuk',{model:mKutuk,lod:[18,50,90],hx:.2,hy:.1,hz:.2,m:20});nesneTur('akutuk',{model:mo((K,q)=>{K.m('ahsap',.9).g(new T.CylinderGeometry(.15,.26,.42,q?6:9),'#6b5f52',0,.21,0);K.m('ahsap',.8).g(new T.CylinderGeometry(.13,.15,.03,q?6:9),'#c9a878',0,.43,0);if(!q)for(let i=0;i<6;i++){const a=i*1.05+.3,r=.06+.035*(i%2);K.g(new T.ConeGeometry(.03,.13+.06*(i%3),4),'#dcc294',cos(a)*r,.5+.025*(i%3),sin(a)*r)}}),lod:[22,60,140],hx:.24,hy:.22,hz:.24,m:30});
/* kırılan ağacın parçaları: gövdenin alt parçası (iki ucu kıymıklı), kopan dal */
const kutM=(r0,r1,L,C)=>mo((K,q)=>{const n=q?6:9,m=C.length;K.m('ahsap',.95);for(let i=0;i<m;i++){const a=lerp(r0,r1,i/m),b=lerp(r0,r1,(i+1)/m);K.g(new T.CylinderGeometry(b,a,L/m,n,1,true),C[i],0,L*(i+.5)/m,0)}K.m('ahsap',.8);for(const s of[0,1]){const r=s?r1:r0;K.g(new T.CylinderGeometry(r*.94,r*.94,.02,n),'#d9bd8c',0,s?L:0,0);if(!q)for(let i=0;i<5;i++){const a=i*1.26+s,d=r*(.3+.3*(i%2));K.g(new T.ConeGeometry(.03,.14+.06*(i%3),4),'#e2c898',cos(a)*d,s?L+.07:-.07,sin(a)*d,0,s?0:PI)}}});
nesneTur('agacKut',{model:kutM(.181,.158,1.08,['#75685a']),lod:[24,60,130],hx:.18,hy:.54,hz:.18,m:70,sekil:'silindir',sek:.12,sur:.7,ds:.8,wm:9,ses:AHS});
nesneTur('palKut',{model:kutM(.25,.215,1.32,['#9c8a74','#84725f','#9c8a74','#84725f']),lod:[24,60,130],hx:.24,hy:.66,hz:.24,m:120,sekil:'silindir',sek:.1,sur:.7,ds:.8,wm:8,ses:AHS});
nesneTur('dal',{model:mo((K,q)=>{K.m('ahsap',.95);K.cu([0,.05,-.62],[0,.07,.62],.045,'#6f6355',q?4:6,.028);if(q<2){K.cu([0,.06,.05],[.3,.16,.5],.026,'#6f6355',4,.014);K.cu([0,.06,-.25],[-.27,.14,.12],.024,'#6f6355',4,.012)}if(!q){K.m('yaprak',.7);for(const [x,y,z,a] of[[.3,.17,.5,.6],[.2,.13,.36,2.2],[-.27,.15,.12,4],[-.16,.11,0,5.2],[0,.08,.62,0],[.03,.08,.45,1.4]])K.ya(x,y,z,.24,'#5b8a3c',a,.25)}}),lod:[18,45,100],hx:.3,hy:.07,hz:.64,oy:.08,m:4,sek:.2,sur:.7,ds:1.4,hs:.4,ses:AHS});nesneTur('flans',{model:mFlans,lod:[18,50,90],hx:.2,hy:.03,hz:.2,m:8});
nesneTur('tahta',{model:mTahta,lod:[12,34,70],hx:.45,hy:.012,hz:.045,m:1.6,sek:.3,hs:.25,ses:AHS});nesneTur('teneke',{model:mTeneke,lod:[8,20,40],hx:.033,hy:.057,hz:.033,m:.06,sekil:'silindir',sek:.45,hs:.3,ds:.8,ses:'teneke',golge:0});nesneTur('kagit',{model:mKagit,lod:[8,20,40],hx:.05,hy:.05,hz:.05,m:.03,sekil:'kure',sek:.2,sur:.8,hs:1.4,ds:2.5,ses:'dusme',golge:0});
nesneTur('meyve',{model:mo((K,q)=>{K.m('plastik',.42,0,0,1).g(new T.IcosahedronGeometry(.062,q?1:2),'#ffffff',0,.062,0)}),lod:[10,28,60],hx:.062,hy:.062,hz:.062,m:.2,sekil:'kure',sek:.35,sur:.5,hs:.12,ds:.9,ses:'dusme'});nesneTur('karpuz',{model:mo((K,q)=>{const m=mKarpuz(q);m.translate(0,.15,0);K.m('plastik',.35).g(m,null)}),lod:[14,36,70],hx:.15,hy:.15,hz:.15,m:5,sekil:'kure',sek:.12,sur:.5,hs:.06,ds:.7,ses:'yumusak'});
for(const [a,n] of[['kapak',8],['kapak2',8],['kutuk',10],['akutuk',14],['agacKut',8],['palKut',5],['dal',18],['flans',4],['tahta',14],['teneke',18],['kagit',22],['meyve',34],['karpuz',8],['dkcati',2],['dkpano',2],['dkotur',2],['dkdirek',10],['tzyuz',2],['tzyan',4],['tzarka',2],['tzdirek',8],['tztente',2]])havuzKur(a,n);

/* ---------- ağaçlar: gövde sert, tepesi sallanır, yaprak döker ---------- */
/* esya.js'teki yaprak malzemesi bu dört yeri sallar: x, z, güç, evre */
export const sallan={value:[0,1,2,3].map(()=>new T.Vector4(0,-9999,0,0))};let si=0;
export function agacCarp(x,z,g,vx=0,vz=0){const v=sallan.value[si++%4];v.set(x,z,min(1,g/16),U.uT.value);const n=min(26,4+g*1.1)|0;yaprak(x,4.4,z,vx*.05,vz*.05,n);sesCal(AHS,min(1,g/18),x,z);if(g>5)EF.kiymik?.(x,.7,z,vx*.2,2.5,vz*.2,7,'#5f4a38','ahsap')}

/* ---------- yerleşim ---------- */
/* boş bırakılacak yerler: görev işaretleri, ev girişi, sahil duvarının açıklıkları, iskele ağzı [x,z,r] */
const BOS=[[-113.4,-60,7],[111,-144,9],[63,119,9],[63,116.5,6],[-176.95,96,5],[-96,33,5],[-32.95,-84,5],[104.95,-60,5],[84,39.05,5],[-39.05,84,5],[-104.95,20,5],[-32.95,2,6],[119.5,0,6],[160,18,8],[144,32.9,5],[-170.4,86,1.6],[-189.6,86,1.6],[-192,-72,14],[-192,36,13],[-192,-180,8],[-192,-108,8],[-192,-36,8],[-192,108,8],[-192,180,8]];
const KOY=[],dolu=(x,z,r)=>BOS.some(b=>hypot(b[0]-x,b[1]-z)<b[2]+r)||KOY.some(b=>abs(b[0]-x)<b[2]+r&&abs(b[1]-z)<b[2]+r&&hypot(b[0]-x,b[1]-z)<b[2]+r)||kutular.some(b=>x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r);
const ko=(ad,x,z,h=0,r=.4,renk,s=1,o={})=>{if(o.zor!==1&&dolu(x,z,r))return null;KOY.push([x,z,r]);const n=nesneEkle(ad,[[x,(o.y??zeminY(x,z))+(o.ust||0),z,h,s,renk]])[0];if(o.maske){n.maske=n.maske0=o.maske}return n};
const LEV=[1,2,3,4,5,6,7],lev=i=>LEV.filter(k=>k!==i).reduce((a,k)=>a|1<<(k-1),0);
const KUM=['#c8313a','#1f7a6d','#2b57a8','#d98a1f','#8a2f6b','#3f8f6a'],COPK=['#2f5d4a','#2b3a42','#3d4a3a'],KONT=['#2f6b3a','#2b57a8','#6a6e72','#a8622a'],MEY=['#f08a1d','#d3262f','#e8c22e','#7fae3a'];
/* ağaç, palmiye: yavaş çarpınca durdurur ve sallanır; hızlı çarpınca dibinden kırılır.
   Kırılma: kütük yerde kalır, gövdenin alt parçası arabanın önünde fırlar, tepe (dallar, yapraklar) desteksiz kalıp ayrı devrilir, dallar ve yapraklar saçılır.
   Eşik vuranın kütlesine bağlıdır: yarış arabası ekranda ~70 km/s'te, kamyon ~35'te kırar; hız kaybı da kütleyle azalır. */
export const AKS=1.5,PKS=1.9;/* ağacın ve palmiyenin koptuğu yükseklik (esya.js tepe geometrisini buna göre keser) */
const rk3=new T.Color;
function agacKir(n,b,o){const V=hypot(b.vx,b.vz)||1,dx=b.vx/V,dz=b.vz/V,s=n.s,agr=b.m>3500,ch=cos(n.h),sh=sin(n.h);
  n.sak=1;n.c.yok=1;gizle(n);parcaAt('akutuk',{x:n.x,y:n.y+.01,z:n.z,h:n.h,sabit:1,s:s*o.ks});
  // alt gövde: tamponun vurduğu parça, arabanın önünde takla atarak gider
  const kv=min(17,V*.62),kw=R(3,6)*min(1.6,V/18);
  parcaAt(o.kut,{x:n.x+dx*.3,y:n.y+(.43*o.ks+o.kl/2)*s,z:n.z+dz*.3,h:n.h,s,gec:.5,vx:dx*kv+R(-.9,.9),vy:1.8+min(4,V*.09),vz:dz*kv+R(-.9,.9),wx:-dz*kw+R(-1,1),wz:dx*kw+R(-1,1),wy:R(-2,2)});
  // tepe: altı gidince düşer; hafif araç altından geçerken geriye, ağır araç önüne katıp ileriye devirir
  const uv=agr?min(7,V*.5):min(5,V*.17),w=agr?-R(1.2,1.7):R(1.25,1.9)*min(1.35,.6+V/40),yan=R(-.45,.45),T0=turler[o.ust],
    u=parcaAt(o.ust,{x:n.x+o.ox*s*ch,y:n.y+(o.kes+T0.agir)*s,z:n.z-o.ox*s*sh,h:n.h,s,gec:.7,vx:dx*uv,vy:agr?1.2:.9,vz:dz*uv,wx:-dz*w+dx*yan,wz:dx*w+dz*yan,wy:R(-.25,.25)});
  if(u){u.yT=0;if(o.renkli)for(const [g,i] of u.yer)if(g.instanceColor){g.setColorAt(i,rk3.set(n.renk||'#ffffff'));g.instanceColor.needsUpdate=true}}
  for(let i=0,m=V>17?4:3;i<m;i++){const a=R(0,6.28),r=R(.3,1.2),q=[sin(a)*R(.2,.7),R(-.6,.6),cos(a)*R(.2,.7),R(.3,.9)],l=1/hypot(q[0],q[1],hypot(q[2],q[3]));parcaAt('dal',{x:n.x+cos(a)*r,y:n.y+(o.yc+R(-1.1,.3))*s,z:n.z+sin(a)*r,q:q.map(v=>v*l),s:R(.7,1.3),gec:.4,vx:b.vx*R(.12,.5)+R(-2.5,2.5),vy:R(.8,4.6),vz:b.vz*R(.12,.5)+R(-2.5,2.5),wx:R(-7,7),wy:R(-7,7),wz:R(-7,7)})}
  yaprak(n.x,n.y+o.yc*s,n.z,b.vx*.12,b.vz*.12,26,o.yr);yaprak(n.x+dx*1.5,n.y+(o.yc-.8)*s,n.z+dz*1.5,b.vx*.22,b.vz*.22,14,o.yr);
  EF.kiymik?.(n.x,n.y+.8,n.z,b.vx*.4,3.4,b.vz*.4,18,'#d9bd8c','ahsap');EF.kiymik?.(n.x,n.y+.45,n.z,b.vx*.25,2.2,b.vz*.25,10,'#5f4a38','ahsap');EF.toz?.(n.x,n.z,n.y,dx*3,dz*3,2);
  const dv=min(V*.45,o.E/b.m);hizKes(b.a,dv);tokat(b,dv*1.4);sesCal(AHS,1,n.x,n.z);sesCal('direk',.75,n.x,n.z,n);oynat(n)}
const agacTur=(ad,parca,H,m,o)=>nesneTur(ad,{parca,hx:o.r,hy:H/2,hz:o.r,oy:H/2,agir:H*.52,sekil:'silindir',m,bag:1e9,sek:.08,sur:.75,ses:AHS,
  vur(b,n){if(n.sak)return'gec';const V=hypot(b.vx,b.vz),k=max(b.g,V*.6),J=k/(1/b.m+1/1200)*(b.oyuncu?2:1);if(J>=o.J*n.s*n.s){agacKir(n,b,o);return'gec'}
    if(b.g>1.2&&!(n.sT>U.uT.value)){n.sT=U.uT.value+.3;agacCarp(n.x,n.z,b.g,b.vx,b.vz)}return 1}});
/* devrilen tepe: yere vurunca yaprak döker, hışırdar */
const ustTur=(ad,parca,o)=>nesneTur(ad,{parca,sekil:'silindir',sek:.04,sur:.95,hs:.2,ds:.3,wm:3.4,vym:4,ses:'yumusak',...o,
  carp(n,g){const c=n.c;if(g<2.2||n.yT>U.uT.value||!c)return;n.yT=U.uT.value+.4;const R1=c.R,y=o.yy*n.s;yaprak(c.x+R1[1]*y,c.y+R1[4]*y+.3,c.z+R1[7]*y,c.vx*.3,c.vz*.3,min(22,5+g*2)|0,o.yr);sesCal('yumusak',min(1,g/8),c.x,c.z);if(g>3.5)EF.toz?.(c.x+R1[1]*y,c.z+R1[7]*y,zeminY(c.x,c.z),0,0,2)}});
export function sokakKur({lamba,trafikL,bank,cop,saksi,duraklar,agac,palmiye,pazar,kafe,bitki}){krYap();AG=[...agac,...palmiye];
  for(const a of AG)KOY.push([a[0],a[2],.35]);
  if(bitki){const PY=['#3f6b26','#6f9a3e','#86ab49'];
    agacTur('agac',bitki.agac,5.6,340,{r:.17,J:11300,E:2600,ks:1,kl:1.08,kut:'agacKut',ust:'agacUst',kes:AKS,ox:0,yc:4.4,renkli:1});
    agacTur('palmiye',bitki.palmiye,8.4,430,{r:.22,J:14000,E:3300,ks:1.3,kl:1.32,kut:'palKut',ust:'palUst',kes:PKS,ox:.55*(PKS/8.6)**2,yc:7.8,yr:PY});
    // tepenin yere değen noktaları: kırık uç, dal uçları, yaprak yumağının içi (yapraklar yere gömülür, dallar taşır)
    const DAL=[[.3,1.9,.75],[2.3,1.7,.85],[4.3,1.8,.7],[1.3,1.4,1.2],[5.4,1.5,1.05]].map(([a,l,e])=>[cos(a)*l*cos(e)*.85,2.5-AKS+sin(e)*l*1.25*.85,sin(a)*l*cos(e)*.85]).flat();
    ustTur('agacUst',bitki.agacUst,{hx:.32,hy:2.3,hz:.32,oy:2.3,agir:2,m:150,yy:1.6,nok:nk(2,hal(.14,0,3),DAL,hal(1,3.5,5),[0,4.6,0])});
    ustTur('palUst',bitki.palUst,{hx:.26,hy:3.4,hz:.26,oy:3.4,agir:4.1,m:260,yy:2.6,yr:PY,nok:nk(4.1,hal(.2,0,3),hal(.2,3.3,3),hal(1.2,6.3,5).map((v,i)=>i%3?v:v+.5),[.5,7.3,0])});
    havuzKur('agacUst',6);havuzKur('palUst',4);nesneEkle('agac',agac);nesneEkle('palmiye',palmiye)}
  for(const [x,y,z,h] of lamba){const f=x<-189&&x>-190,n=ko(f?'fener':'lamba',x,z,h,.3,null,1,{zor:1,maske:f?0:rs()<.3?0:1});if(!f&&n.maske===1)n.maske0=1}
  for(const [x,y,z,h,,,g] of trafikL)ko('trafikL',x,z,h,.35,null,1,{zor:1}).sina=g;
  for(const [x,y,z,h] of bank)ko('bank',x,z,h,.7,null,1,{y,zor:1});for(const [x,,z,h] of cop)ko('cop',x,z,h,.34,sec(COPK));for(const [x,,z,h] of saksi)ko('saksi',x,z,h,.62);
  for(const [x,z,c] of kafe){const q={zor:1};ko('masa',x,z,0,.36,null,1,q);ko('semsiye',x-.58,z,rs(),.2,c,1,q);for(const s of[-1,1])ko('sandalye',x+rq(-.06,.06),z+s*.64,(s>0?PI:0)+rq(-.2,.2),.2,c,1,q)}
  // duraklar ve pazar
  for(const [x,z,ry] of duraklar){if(ry===undefined)continue;ko('durak',x,z,ry,2.3,null,1,{zor:1});const c=cos(ry),s=sin(ry);ko('levha',x-c*3.1+s*.75,z+s*3.1+c*.75,ry-PI/2,.2,null,1,{maske:lev(5)});ko('cop',x-c*2.75-s*.1,z+s*2.75-c*.1,ry,.35,sec(COPK))}
  for(const [x,z,r,c] of pazar){ko('tezgah',x,z,r,2,c,1,{zor:1,maske:2});const C=cos(r),S=sin(r);for(const [a,b] of[[-1.5,1.65],[-.85,1.75],[1.45,1.7]]){const X=x+a*C+b*S,Z=z-a*S+b*C,m=sec(MEY);ko('kasa',X,Z,r+rq(-.2,.2),.3,m);if(rs()<.6)ko('kasa',X,Z,r+rq(-.3,.3),0,sec(MEY),1,{zor:1,ust:.325})}}
  // kaldırımlar: her cephe için yer seçimi. o: cephe boyunca, e: bordürden içeri
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const X=BC[i],Z=BC[j],oz=OZEL[i+','+j],mrk=hypot(X-36,Z+40)<150;let cep=0;
    for(const [nx,nz] of[[1,0],[-1,0],[0,1],[0,-1]]){cep++;const at=(o,e)=>[X+nx*(BH-e)+(nz?o:0),Z+nz*(BH-e)+(nx?o:0)],ry=atan2(nx,nz),k=(ad,o,e,h=0,r=.4,c,s,q)=>{const [x,z]=at(o,e);return ko(ad,x,z,ry+h,r,c,s,q)},r=rs();
      // çöp kutusu lambanın yanında
      k('cop',-12.5+sec([-1.15,1.15]),1.05,0,.34,sec(COPK));if(rs()<.8)k('cop',12.5+sec([-1.1,1.1]),1.05,0,.34,sec(COPK));
      // levha
      k('levha',sec([-17.6,17.4,-16.4]),.5,sec([PI/2,-PI/2]),.2,null,1,{maske:lev(sec([1,2,3,3,6,4]))});
      if(rs()<.45)k('hidrant',sec([4.4,-3,10.2,-9.4]),.75,0,.3);
      // park sayaçları
      if(rs()<.5)for(const o of[-16,-10,-4,2.4,8.6,14.8])if(rs()<.85)k('sayac',o,.42,PI,.18);
      // köşe babaları
      if(i===0||oz||rs()<.35)for(const s of[-1,1])for(let m=0;m<3;m++)k('baba',s*(18.6+m*1.45),.45,0,.16);else if(rs()<.4)for(const s of[-1,1])for(let m=0;m<3;m++)k('esnek',s*(18.7+m*1.3),.35,0,.12);
      // oturma ve yeşillik
      if(rs()<.8)k('bank',sec([1.2,-9.6,9.7]),1.45,rs()<.75?0:PI,.95);if(rs()<.9)k('saksi',sec([3.6,-3.2,15.3,-15.3]),1.35,0,.62);if(rs()<.65)k('saksi',sec([10,-10,-1.6]),1.35,0,.62);
      if(rs()<.16)k('posta',sec([-8.4,8.9,5]),1.1,PI,.4);if(rs()<.36){const o=sec([-8.3,4.6,15.4,-14.6]),c=[0,1,2].map(()=>sec(KUM));for(let m=0;m<2+(r<.5?1:0);m++)k('gazete',o+m*.54,1.15,PI,.26,c[m])}
      // kafe takımı
      if((!oz&&rs()<.55)||oz==='meydan'&&cep<3){const o0=sec([-16.4,-1.4,9.6,3.2]),c=sec(KUM);for(let m=0;m<2;m++){const o=o0+m*2.35,q=k('masa',o,1.75,0,.36);if(!q)continue;for(const s of[-1,1])k('sandalye',o+s*.62,1.75+rq(-.08,.08),-s*PI/2+rq(-.25,.25),.18,c);if(m===0||rs()<.6)k('semsiye',o+.52,1.18,rs(),.12,c)}k('menu',o0-1.25,1.55,PI/2+rq(-.2,.2),.3)}
      else if(rs()<.3)k('menu',sec([-4.4,5.3,11.2]),2.1,rq(-.3,.3)+PI/2,.3);
      // toplanmayı bekleyen çöp, koli, kasa
      if(rs()<.65&&oz!=='meydan'){const o=sec([-14.2,14.1,-8.2,8.6,17]);k('konteyner',o,1.0,PI,.34,sec(KONT));if(rs()<.6)k('konteyner',o+.74,1.0,PI+rq(-.1,.1),.34,sec(KONT));for(let m=0;m<4;m++){const a=o+1.5+rq(-.1,1.5),e=rq(.7,1.7),t=rs();if(t<.42)k('torba',a,e,rs()*7,.26,null,rq(.85,1.15));else if(t<.85){const n=k('kutu',a,e,rq(-.5,.5),.27);if(n&&rs()<.55){const h=.4;ko('kutu',n.x+rq(-.05,.05),n.z+rq(-.05,.05),rs(),0,null,.85,{zor:1,ust:h})}}else k('kasa',a,e,rq(-.5,.5),.28,sec(MEY))}}
      // bisiklet, mobilet
      if(rs()<.28){const o=sec([-9.6,9.8,15.6]);if(k('demirlik',o,1.4,0,.75)){for(const a of[-.55,.12,.8])if(rs()<.8)k('bisiklet',o+a,1.4,rq(-.06,.06)+(rs()<.5?PI:0),.12,sec(['#c8313a','#1f7a6d','#e8e4da','#2b57a8','#22262a','#d98a1f']),1,{zor:1})}}else if(rs()<.3){const o=sec([-3.4,16.2,-16.6,4]);for(let m=0;m<2;m++)if(rs()<.8)k('mobilet',o+m*.85,1.35,rq(-.12,.12),.36,sec(['#7fc4b8','#e8e0cc','#c8313a','#2f3a44','#e0a23a']))}
      // boş kalan yerleri doldur: saksı, koli yığını, kasa, tek bisiklet, levha, oturma yeri
      if(oz!=='meydan')for(let o=-19.6;o<20;o+=1.9){const a=o+rq(-.5,.5),t=rs();if(t<.13)k('saksi',a,1.35,0,.66,null,rq(.72,1));else if(t<.21){for(let m=0;m<3;m++){const n=k('kutu',a+rq(-.7,.7),rq(.8,1.8),rq(-.6,.6),.27,null,rq(.8,1.15));if(n&&m===0)ko('kutu',n.x+rq(-.05,.05),n.z+rq(-.05,.05),rs(),0,null,.8,{zor:1,ust:.4*n.s})}}else if(t<.245){const m=sec(MEY),n=k('kasa',a,1.6,rq(-.2,.2),.32,m);if(n){ko('kasa',n.x,n.z,n.h+rq(-.12,.12),0,sec(MEY),1,{zor:1,ust:.325});k('kasa',a+.68,1.55,rq(-.2,.2),.3,sec(MEY))}}else if(t<.3)k('bisiklet',a,1.5,PI/2+rq(-.1,.1),.6,sec(KUM));else if(t<.38)k('bank',a,1.45,rs()<.6?0:PI,.95);else if(t<.43)k('menu',a,2.0,rq(-.3,.3)+PI/2,.34);else if(t<.47)k('mobilet',a,1.4,rq(-.2,.2),.45,sec(['#7fc4b8','#e8e0cc','#c8313a','#2f3a44','#e0a23a']))}
    }}
  // dış kaldırımlar ve sahil yürüyüş yolu
  for(const s of[-1,1])for(let x=-164;x<186;x+=12){const a=x+rq(-1,1),r=rs();r<.2?ko('bank',a,s*190.4,s>0?PI:0,.95):r<.34?ko('cop',a,s*189.7,0,.34,sec(COPK)):r<.48?ko('saksi',a,s*190.2,0,.62):r<.56?ko('hidrant',a,s*189.5,s>0?PI:0,.3):r<.66?ko('levha',a,s*189.2,PI/2,.2,null,1,{maske:lev(sec([1,3,2]))}):r<.76?(ko('konteyner',a,s*189.8,s>0?0:PI,.34,sec(KONT)),ko('torba',a+.8,s*189.9,1,.26)):r<.84?ko('mobilet',a,s*190.2,rq(-.1,.1),.4,sec(KUM)):0}
  for(let z=-164;z<186;z+=12){const a=z+rq(-1,1),r=rs();r<.25?ko('bank',190.4,a,-PI/2,.95):r<.4?ko('cop',189.7,a,0,.34,sec(COPK)):r<.6?ko('saksi',190.2,a,0,.62):r<.7?ko('hidrant',189.5,a,-PI/2,.3):r<.82?ko('levha',189.2,a,0,.2,null,1,{maske:lev(sec([1,3]))}):0}
  for(let z=-212,m=0;z<212;z+=8,m++){const r=rs();if(m%5===0)ko('bayrak',-189.35,z,PI/2,.3,sec(['#c8313a','#1f7a6d','#e8b32e','#2b57a8']));if(r<.3)ko('cop',-195.5,z+2,PI/2,.34,'#2f5d4a');else if(r<.42)ko('saksi',-190.2,z+3,0,.62);else if(r<.5){if(ko('demirlik',-195.3,z+1,PI/2,.8))for(const a of[-.5,.2])ko('bisiklet',-195.3,z+1+a,PI/2,.1,sec(KUM),1,{zor:1})}else if(r<.56)ko('menu',-190.4,z+1,0,.35)}
  for(let k=0;k<6;k++){const a=k*PI/3+.05;ko('cop',cos(a)*16.6,sin(a)*16.6,0,.34,COPK[0])}
  // okul ve ev çitleri
  for(let k=-24;k<=24;k+=3)if(k)ko('cit',119.5,k,PI/2,.5,null,1,{zor:1});for(let k=-23;k<=23;k+=1.05){if(abs(k+9)<3.4||abs(k-3.5)<1.3)continue;ko('cit2',72+k,121.2,PI,.3,null,1,{zor:1})}
  // yol çalışmaları: park şeridinde, araçların şeridi açık
  for(const [x,z,h] of CALISMA){const c=cos(h),s=sin(h),p=(ad,a,b,r=0,m)=>ko(ad,x+a*c+b*s,z-a*s+b*c,h+r,.1,null,1,{zor:1,maske:m});// a yola dik (kaldırıma doğru +), b yol boyunca
    for(const b of[-4.2,4.2])p('bariyer',-.05,b,rq(-.06,.06));for(const b of[-2.4,-.8,.8,2.4])p('koni',-1.05,b,rs());for(const b of[-5.6,-6.9,5.6,6.9])p('koni',-.7+abs(b)*.09-.35,b,rs());p('levha',.95,-6.4,PI,lev(7));p('levha',.95,6.4,0,lev(7));for(let i=0;i<3;i++)p('kasa',.6,-1.8+i*.7,.2,1);p('torba',.6,1.6,0);p('torba',.4,2.2,1)}}
/* [x, z, yön]; duraklar listesine de yazılır ki oraya araba park edilmesin */
export const CALISMA=[[36+7.4,-72-14,0],[-108-7.4,72+13,PI]];
/* ağaca çarpma haberi ve sarsıntı: sürüş modülü yüklenince bağlanır */
import('./surus.js').then(m=>{SU=m;A=m.A;m.olaylar.push((ad,o)=>{if(ad!=='carp'||o.ad!=='direk'||o.c)return;const T1=AG.find(a=>hypot(a[0]-o.x,a[2]-o.z)<2.2);if(T1)agacCarp(T1[0],T1[2],o.g,m.A.vx,m.A.vz)})}).catch(()=>{});
