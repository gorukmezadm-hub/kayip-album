/* Kayıp Albüm – Bursa'nın büyük haritası: gezinin başlayacağı yer buradan seçilir. Kaydırılır, yakınlaşır; dokunulan yer en yakın yola oturur
   haritaAc({yerler:[{id,ad,x,z,r,bul}], sec, tamam(yer), geri()})   yer: {x,z (harita koordinatı, şeritte), h (arabanın yönü), ad, semt}
   Harita 256 piksellik kareler halinde, yakınlığa göre 7 basamakta çizilir; kareler ekrana geldikçe hazırlanır. Veri: © OpenStreetMap katkıda bulunanlar (ODbL) */
import {$,PI,clamp,cvs} from './cekirdek.js';
import {FN,fotoDizin} from './bursa-foto.js';
import {cal} from './ses.js';
import {odak,odakSil,komut} from './arayuz.js';
import {yarisD} from './yaris.js';
import {veriAl,KB} from './bursa-veri.js';
import {dugumler,yanasik,semt} from './bursa-rota.js';
const MP=[32,16,8,4,2,1,.5],K=256,ENAZ=.4,COK=150,TAU=PI*2;
/* arazi örtüsü ve yol renkleri; EN: basamak başına yol türünün en dar çizgisi (piksel) */
const RR=['#e7dfc2','#dbd3c4','#d2cfc8','#a9cd8b','#86b077','#e6daa2','#bccd8d','#79b3d6','#b3cba0','#9bd694','#c9cb95'],YR=['#ea8a3c','#ee9d4c','#f5c04d','#f8dc7c','#ffffff','#ffffff','#eadbe6','#8f8a92','#79b3d6'];
const EN=[[2.4,1.8,1.3,.7,0,0,0,0,.7],[3,2.4,1.9,1.2,.7,.45,0,.6,1],[3.8,3.2,2.6,1.9,1.3,.8,0,.8,1.4],[4.8,4.2,3.6,3,2.3,1.5,.7,1,2],[6.4,5.8,5,4.4,3.7,2.8,1.4,1.4,3],[8,7,6.4,6,5.4,4.6,2.4,2,4],[14,12,11,10,9,8,4,3,6]];
/* uzaktan bakınca okunan ilçe adları (yaklaşık ortaları) */
const ILCE=[['NİLÜFER',9300,-3300],['OSMANGAZİ',17000,-3600],['YILDIRIM',23200,300],['GÜRSU',29700,-1900],['KESTEL',31600,300]];
const YAZI='"Barlow Condensed",sans-serif';
let V=null,E=null,cv=null,g=null,acik=0,is=null,W=0,H=0,Q=1,cx=13500,cz=-1200,m=0,S=null,yer=null,kare=new Map,sira=[],an=null,hz=[0,0],kirli=1,sonD=0,ET=null,sonT=0,eskiDur=null,eskiY=0;
export const durum=()=>({cx,cz,m,S,W,H,kare:kare.size,sira:sira.length,etiket:ET?.L.length,hazir:!!V&&acik});
const ekran=(x,z)=>[(x-cx)/m+W/2,(z-cz)/m+H/2],yerde=(a,b)=>[cx+(a-W/2)*m,cz+(b-H/2)*m];
/* harita ekranı hep doldurur, dışına çıkılmaz */
const enCok=()=>Math.min(V.NX*KB/W,V.NZ*KB/H),sinirla=()=>{m=clamp(m,ENAZ,enCok());const a=W/2*m,b=H/2*m;cx=clamp(cx,V.X0+a,V.X0+V.NX*KB-a);cz=clamp(cz,V.Z0+b,V.Z0+V.NZ*KB-b);kirli=1;sonD=performance.now()};

/* ---------- zemin: örtü ve dağların gölgesi (16 m'de bir nokta) ---------- */
function zeminKur(){const {nx,nz}=V.on,P=RR.map(r=>parseInt(r.slice(1),16)),c=cvs(nx,nz,()=>{}),x=c.getContext('2d'),I=x.createImageData(nx,nz),d=new Uint32Array(I.data.buffer);for(let i=0;i<d.length;i++){const p=P[V.O[i]]??P[0];d[i]=255<<24|(p&255)<<16|(p&65280)|p>>16}x.putImageData(I,0,0);
  const a=nx>>2,b=nz>>2,Y=new Float32Array(a*b);for(let j=0;j<b;j++)for(let i=0;i<a;i++)Y[j*a+i]=V.H(V.X0+i*64+32,V.Z0+j*64+32);
  const s=cvs(a,b,q=>{const J=q.createImageData(a,b);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const u=Y[j*a+Math.min(a-1,i+1)]-Y[j*a+Math.max(0,i-1)],v=Y[Math.min(b-1,j+1)*a+i]-Y[Math.max(0,j-1)*a+i],k=clamp((u+v)/128*1.5,-1,1),o=(j*a+i)*4;/* ışık kuzeybatıdan */J.data[o]=J.data[o+1]=J.data[o+2]=k>0?255:40;J.data[o+3]=Math.abs(k)*(k>0?95:120)}q.putImageData(J,0,0)});
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,0,0,nx,nz);yer=c}

/* ---------- harita karesi ---------- */
function kareCiz(L,i,j){const mp=MP[L],B=K*mp,x0=V.X0+i*B,z0=V.Z0+j*B,c=document.createElement('canvas');c.width=c.height=K;const q=c.getContext('2d');q.fillStyle=RR[0];q.fillRect(0,0,K,K);q.imageSmoothingEnabled=true;q.drawImage(yer,(x0-V.X0)/16,(z0-V.Z0)/16,B/16,B/16,0,0,K,K);
  const pay=L>3?40:130,a=Math.max(0,Math.floor((x0-pay-V.X0)/KB)),b=Math.min(V.NX-1,Math.floor((x0+B+pay-V.X0)/KB)),d=Math.max(0,Math.floor((z0-pay-V.Z0)/KB)),e=Math.min(V.NZ-1,Math.floor((z0+B+pay-V.Z0)/KB)),KL=[];for(let J=d;J<=e;J++)for(let I=a;I<=b;I++)KL.push(I+J*V.NX);
  if(L>3){q.fillStyle=L>4?'#c3b7a4':'#cdc2b0';const D=V.bina;for(const k of KL){const I=k%V.NX,J=(k-I)/V.NX;for(let n=V.bbas[k];n<V.bbas[k+1];n++){const w=n*10,t=(D[w+4]+.5)/256*PI,co=Math.cos(t)/mp,si=Math.sin(t)/mp;q.setTransform(co,si,-si,co,(V.X0+I*KB+(D[w]|D[w+1]<<8)/250-x0)/mp,(V.Z0+J*KB+(D[w+2]|D[w+3]<<8)/250-z0)/mp);const u=D[w+5]/4,v=D[w+6]/4;q.fillRect(-u,-v,u*2,v*2)}}q.setTransform(1,0,0,1,0,0);
    for(const [X,Z,t,u,v] of V.cami){if(X<x0-40||X>x0+B+40||Z<z0-40||Z>z0+B+40)continue;const co=Math.cos(t)/mp,si=Math.sin(t)/mp;q.setTransform(co,si,-si,co,(X-x0)/mp,(Z-z0)/mp);q.fillStyle='#5f9c86';q.fillRect(-u,-v,u*2,v*2)}q.setTransform(1,0,0,1,0,0)}
  /* aynı türden yollar tek çizgide toplanır, önemli olanlar üstte kalır */
  const G=Array.from({length:9},()=>[]);for(const k of KL)for(const s of V.CK[k])G[V.S[V.QW[s]]].push(s);
  /* uzun parçaların ortası başka karoda kalabilir */for(const [s,I,J] of V.uzunP)if((I<a||I>b||J<d||J>e)&&Math.max(V.QX[s],V.QX[s+1])>x0-9*mp&&Math.min(V.QX[s],V.QX[s+1])<x0+B+9*mp&&Math.max(V.QZ[s],V.QZ[s+1])>z0-9*mp&&Math.min(V.QZ[s],V.QZ[s+1])<z0+B+9*mp)G[V.S[V.QW[s]]].push(s);q.lineCap=q.lineJoin='round';const en=(s,w)=>Math.max(EN[L][s],L>3?w*2/mp:0);
  const ciz=(s,ek,renk)=>{const A=G[s];if(!A.length||!EN[L][s])return;q.strokeStyle=renk;const say=new Map;for(const k of A){const w=Math.round(en(s,V.W[V.QW[k]])*2)/2||EN[L][s];let l=say.get(w);if(!l)say.set(w,l=[]);l.push(k)}
    for(const [w,l] of say){q.lineWidth=w+ek;q.beginPath();let o=-9;for(const k of l){if(k!==o+1||V.QW[k]!==V.QW[o])q.moveTo((V.QX[k]-x0)/mp,(V.QZ[k]-z0)/mp);q.lineTo((V.QX[k+1]-x0)/mp,(V.QZ[k+1]-z0)/mp);o=k}q.stroke()}};
  ciz(8,0,YR[8]);if(L===1){q.globalAlpha=.7;ciz(5,0,YR[5]);q.globalAlpha=1}else ciz(6,0,YR[6]);const kn=L>4?2.4:L>2?1.6:1;if(L>1)for(let s=5;s>=0;s--)ciz(s,kn,s>3?'#b3a893':'#a58a5c');else for(let s=2;s>=0;s--)ciz(s,1,'#a97f45');for(let s=L===1?4:5;s>=0;s--)ciz(s,0,YR[s]);ciz(7,0,YR[7]);return c}
const ad3=(L,i,j)=>L*1e8+i*1e4+j,al=(L,i,j)=>{const k=ad3(L,i,j),c=kare.get(k);if(c&&L){kare.delete(k);kare.set(k,c)}return c};
const at=()=>{for(const [k,c] of kare){if(kare.size<=COK)break;if(k<1e8)continue;/* en uzak basamak hep durur */c.width=c.height=0;kare.delete(k)}};

/* ---------- yazılar: harita durunca yerleştirilir, birbirinin üstüne binmez ---------- */
function yaziKur(){const L=[],D=[],tak=(x,y,w,h)=>{for(const d of D)if(Math.abs(d[0]-x)<(d[2]+w)/2&&Math.abs(d[1]-y)<(d[3]+h)/2)return 1;D.push([x,y,w,h]);return 0},ic=(a,b)=>a>-60&&b>-30&&a<W+60&&b<H+30;/* başlık, seçim çubuğu ve düğmelerin altı boş kalsın */for(const [s,x] of[['.hU h2',26],['.hU p',10],['.hA',4],['.hZ',4],['.hG',4]]){const r=E.querySelector(s).getBoundingClientRect(),w=s==='.hU p'||s==='.hU h2'?Math.min(r.width,340*(H/820+.4)):r.width;D.push([(r.left+r.right)/2,(r.top+r.bottom)/2,w+x,r.height+x])}
  for(const y of is.yerler){const [a,b]=ekran(y.x,y.z);if(ic(a,b))D.push([a,b,15,15])}
  g.font='700 15px '+YAZI;for(const y of is.yerler){const [a,b]=ekran(y.x,y.z);if(!ic(a,b))continue;const w=g.measureText(y.ad).width;for(const [u,v,h] of[[w/2+12,0,'left'],[-w/2-12,0,'right'],[0,-17,'center'],[0,17,'center']])if(a+u-w/2>4&&a+u+w/2<W-4&&!tak(a+u,b+v,w+6,17)){L.push({t:y.ad,x:y.x,z:y.z,u,v,f:'700 15px '+YAZI,c:'#1b1530'});break}}
  const koy=(t,x,z,f,c,h,ek=14)=>{const [a,b]=ekran(x,z);if(!ic(a,b))return;g.font=f;const w=g.measureText(t).width;if(!tak(a,b,w+ek,h))L.push({t,x,z,u:0,v:0,f,c})};
  if(m>6)for(const [t,x,z] of ILCE)koy(t,x,z,'italic 800 '+(m>20?17:22)+'px '+YAZI,'#6b5d86',24);
  if(m<34)for(const [t,x,z,k] of V.yer)if(k===3&&!is.yerler.some(y=>y.ad===t)){if(m<26)koy(t,x,z,'600 13px '+YAZI,'#5a5148',16,m>12?50:14)}
  if(m<14)for(const [t,x,z,k] of V.yer)if(k!==3)koy(t,x,z,'600 '+(m<5?15:13)+'px '+YAZI,'#6b5d50',17,m>8?34:16);
  /* sokak adları yol boyunca */
  if(m<5){const enS=m<1.7?5:m<3?4:3,go=new Set,I0=Math.max(0,Math.floor((cx-W/2*m-V.X0)/KB)),I1=Math.min(V.NX-1,Math.floor((cx+W/2*m-V.X0)/KB)),J0=Math.max(0,Math.floor((cz-H/2*m-V.Z0)/KB)),J1=Math.min(V.NZ-1,Math.floor((cz+H/2*m-V.Z0)/KB));for(let J=J0;J<=J1;J++)for(let I=I0;I<=I1;I++)for(const k of V.CK[I+J*V.NX]){const i=V.QW[k];if(V.S[i]<=enS&&V.ad[V.AD[i]])go.add(i)}
    const son=new Map;g.font='600 13px '+YAZI;for(const i of [...go].sort((a,b)=>V.S[a]-V.S[b]||V.QS[V.YB[b+1]-1]-V.QS[V.YB[a+1]-1])){if(L.length>90)break;const t=V.ad[V.AD[i]],w=g.measureText(t).width;let s0=1e9,s1=-1;for(let k=V.YB[i];k<V.YB[i+1];k++){const [a,b]=ekran(V.QX[k],V.QZ[k]);if(a>10&&a<W-10&&b>50&&b<H-80){s0=Math.min(s0,V.QS[k]);s1=Math.max(s1,V.QS[k])}}if((s1-s0)/m<w*1.05)continue;
      const so=(s0+s1)/2,bul=s=>{let k=V.YB[i];while(k<V.YB[i+1]-2&&V.QS[k+1]<s)k++;const u=clamp((s-V.QS[k])/(V.QS[k+1]-V.QS[k]||1),0,1);return[V.QX[k]+(V.QX[k+1]-V.QX[k])*u,V.QZ[k]+(V.QZ[k+1]-V.QZ[k])*u]},p=bul(so),a=bul(so-w*m/2),b=bul(so+w*m/2),l=Math.hypot(b[0]-a[0],b[1]-a[1])/m;if(l<w*.93)continue;/* kıvrık yolda yazı yoldan taşar */let r=Math.atan2(b[1]-a[1],b[0]-a[0]);if(r>PI/2)r-=PI;else if(r<-PI/2)r+=PI;
      const [X,Y]=ekran(...p),es=son.get(t);if(es?.some(q=>Math.hypot(q[0]-X,q[1]-Y)<340))continue;const co=Math.abs(Math.cos(r)),si=Math.abs(Math.sin(r));if(tak(X,Y,w*co+15*si+4,w*si+15*co+4))continue;(es||son.set(t,[]).get(t)).push([X,Y]);L.push({t,x:p[0],z:p[1],u:0,v:0,r,f:'600 13px '+YAZI,c:'#4d4438',yol:1})}}
  ET={L,cx,cz,m}}

/* ---------- bir kare çiz ---------- */
function ciz(t){g.setTransform(Q,0,0,Q,0,0);g.imageSmoothingEnabled=true;let L=MP.length-1;for(let i=0;i<MP.length;i++)if(MP[i]<=m/Q*(Q<1.6?1.15:1.45)){L=i;break}
  g.drawImage(yer,...[(cx-W/2*m-V.X0)/16,(cz-H/2*m-V.Z0)/16,W*m/16,H*m/16],0,0,W,H);sira.length=0;
  const B=K*MP[L],i0=Math.max(0,Math.floor((cx-W/2*m-V.X0)/B)),i1=Math.floor((cx+W/2*m-V.X0-.01)/B),j0=Math.max(0,Math.floor((cz-H/2*m-V.Z0)/B)),j1=Math.floor((cz+H/2*m-V.Z0-.01)/B);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=al(L,i,j),[a,b]=ekran(V.X0+i*B,V.Z0+j*B),w=B/m,x=Math.floor(a*Q)/Q,y=Math.floor(b*Q)/Q,X=Math.ceil((a+w)*Q)/Q-x,Y=Math.ceil((b+w)*Q)/Q-y;if(c){g.drawImage(c,x,y,X,Y);continue}
    sira.push([Math.hypot(a+w/2-W/2,b+w/2-H/2),L,i,j]);/* hazır olana kadar daha uzak basamaktan büyütülür */for(let l=L-1,u=1;l>=0;l--,u++){const q=al(l,i>>u,j>>u);if(q){const n=K>>u;g.drawImage(q,(i-((i>>u)<<u))*n,(j-((j>>u)<<u))*n,n,n,x,y,X,Y);break}}}
  sira.sort((a,b)=>b[0]-a[0]);if(!sira.length)for(let j=0;j*K*MP[0]<V.NZ*KB;j++)for(let i=0;i*K*MP[0]<V.NX*KB;i++)if(!kare.has(ad3(0,i,j)))sira.push([0,0,i,j]);
  if(ET){const oran=ET.m/m;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const e of ET.L){if(e.yol&&(oran>1.6||oran<.62))continue;const [a,b]=ekran(e.x,e.z);if(a<-200||b<-60||a>W+200||b>H+60)continue;g.font=e.f;g.save();g.translate(a+e.u,b+e.v);if(e.r)g.rotate(e.r);g.strokeStyle='#fffdf4e8';g.lineWidth=3.6;g.strokeText(e.t,0,0);g.fillStyle=e.c;g.fillText(e.t,0,0);g.restore()}}
  /* gerçek fotoğrafı olan yollar: mavi noktalar */if(FN.n){const P=FN.P,ad=m>14?5:m>6?3:m>2.5?2:1,r=m>6?1.6:2.4;g.fillStyle='#0a84ffcc';for(let i=0;i<FN.n;i+=ad){const [a,b]=ekran(P[i*2],P[i*2+1]);if(a<0||b<0||a>W||b>H)continue;g.fillRect(a-r,b-r,r*2,r*2)}}
  for(const y of is.yerler){const [a,b]=ekran(y.x,y.z);if(a<-20||b<-20||a>W+20||b>H+20)continue;g.fillStyle='#1b1530';g.beginPath();g.arc(a,b,8.5,0,TAU);g.fill();g.fillStyle=y.bul?'#2fb765':y.r?'#ffb30f':'#fff';g.beginPath();g.arc(a,b,6.5,0,TAU);g.fill();if(y.bul){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(a-3,b+.2);g.lineTo(a-.8,b+2.6);g.lineTo(a+3.2,b-2.4);g.stroke()}}
  if(S){const [a,b]=ekran(S.x,S.z),k=(t/1400)%1,d=Math.max(0,1-(t-S.t)/260),y=-d*d*46;g.strokeStyle=`rgba(227,19,44,${(1-k)*.8})`;g.lineWidth=3;g.beginPath();g.arc(a,b,8+k*24,0,TAU);g.stroke();
    /* arabanın bakacağı yön */g.save();g.translate(a,b);g.rotate(Math.atan2(Math.cos(S.h),Math.sin(S.h)));g.fillStyle='#e3132c';g.strokeStyle='#fff';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();const r=17+32*Math.max(0,-Math.cos(S.h))**3;/* yukarı bakarken iğnenin üstüne çıkar */g.moveTo(r+14,0);g.lineTo(r,-8.5);g.lineTo(r+3.5,0);g.lineTo(r,8.5);g.closePath();g.stroke();g.fill();g.restore();
    g.fillStyle='#0004';g.beginPath();g.ellipse(a,b+1,7,3.2,0,0,TAU);g.fill();g.save();g.translate(a,b+y);g.fillStyle='#e3132c';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-4,-13,-15,-17,-15,-29);g.arc(0,-29,15,PI,0);g.bezierCurveTo(15,-17,4,-13,0,0);g.closePath();g.stroke();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,-29,5.6,0,TAU);g.fill();g.restore()}}
function don(n){if(acik!==n)return;requestAnimationFrame(()=>don(n));const t=performance.now(),dt=Math.min(.05,(t-sonT)/1e3);sonT=t;
  if(an){const k=clamp((t-an.t)/an.s,0,1),e=k*k*(3-2*k);m=an.m0*Math.pow(an.m1/an.m0,e);const f=Math.abs(an.m1/an.m0-1)<.01?e:(m-an.m0)/(an.m1-an.m0);cx=an.x0+(an.x1-an.x0)*f;cz=an.z0+(an.z1-an.z0)*f;sinirla();if(k>=1)an=null}
  else if(!par.size&&Math.hypot(...hz)>12){cx-=hz[0]*m*dt;cz-=hz[1]*m*dt;const s=Math.exp(-dt*4.2);hz[0]*=s;hz[1]*=s;sinirla()}
  if(sira.length){const t0=performance.now();do{const [,L,i,j]=sira.pop();if(!kare.has(ad3(L,i,j)))kare.set(ad3(L,i,j),kareCiz(L,i,j))}while(sira.length&&performance.now()-t0<7);at();kirli=1}
  if((!ET||ET.m!==m||ET.cx!==cx||ET.cz!==cz)&&t-sonD>(ET?110:0)&&!an){yaziKur();kirli=1}
  if(kirli||S){kirli=0;ciz(t)}}
const uc=(x,z,m1,s=380)=>{hz=[0,0];an={t:performance.now(),s,x0:cx,z0:cz,m0:m,x1:x,z1:z,m1:clamp(m1,ENAZ,enCok())}};
/* a,b ekran noktası yerinde kalarak k kat yakınlaş */
const yak=(k,a,b)=>{an=null;const [x,z]=yerde(a,b);m=clamp(m*k,ENAZ,enCok());cx=x-(a-W/2)*m;cz=z-(b-H/2)*m;sinirla()};

/* ---------- yer seçme ---------- */
/* birbirine bağlı büyük yol ağı: kopuk bir parçadan başlayan araba şehre çıkamaz */
const agKur=()=>{if(V.ana)return;V.uzunP=[];for(let q=0;q<V.CK.length;q++)for(const k of V.CK[q])if(Math.abs(V.QX[k+1]-V.QX[k])>70||Math.abs(V.QZ[k+1]-V.QZ[k])>70)V.uzunP.push([k,q%V.NX,q/V.NX|0]);const dg=dugumler(V),n=V.YB.length-1,U=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(U[i]!==i)i=U[i]=U[U[i]];return i},L=new Float64Array(n);for(let i=0;i<n;i++)if(V.S[i]<6)for(let k=V.YB[i];k<V.YB[i+1];k++)if(V.QK[k]||k===V.YB[i]||k===V.YB[i+1]-1)for(const q of dg(k))U[f(V.QW[q])]=f(i);let e=0;for(let i=0;i<n;i++)if(V.S[i]<6){const q=f(i);L[q]+=V.QS[V.YB[i+1]-1];if(L[q]>L[e])e=q}V.ana=Uint8Array.from({length:n},(_,i)=>V.S[i]<6&&f(i)===e?1:0)};
/* en yakın yol; ek: uzaktan bakarken büyük yollar biraz önce gelir (metre) */
function yolBul(x,z,ek){const I=Math.floor((x-V.X0)/KB),J=Math.floor((z-V.Z0)/KB),x0=V.X0+70,z0=V.Z0+70,x1=V.X0+V.NX*KB-70,z1=V.Z0+V.NZ*KB-70;let en=1e18,k0=-1,t0=0;for(let r=0;r<80&&!(k0>=0&&(r-1)*KB>en);r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i+=Math.abs(j)===r?1:Math.max(1,2*r)){const a=I+i,b=J+j;if(a<0||b<0||a>=V.NX||b>=V.NZ)continue;
    for(const k of V.YK[a+b*V.NX]){const w=V.QW[k];if(!V.ana[w])continue;const ax=V.QX[k],az=V.QZ[k],dx=V.QX[k+1]-ax,dz=V.QZ[k+1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1),X=ax+t*dx,Z=az+t*dz;if(X<x0||X>x1||Z<z0||Z>z1)continue;const d=Math.hypot(X-x,Z-z)+V.S[w]*ek;if(d<en){en=d;k0=k;t0=t}}}return k0<0?null:{k:k0,t:t0}}
export function yerSec(v,x,z,ek=0,hedef=null){V=v;agKur();const b=yolBul(x,z,ek);if(!b)return null;let {k}=b,t=V.oturt(k,b.t,x,z,{});const i=V.QW[k],A=V.YB[i],Z=V.YB[i+1]-1,U=V.QS[Z];let s=V.QS[k]+t*(V.QS[k+1]-V.QS[k]);/* kavşağın ortasında durmasın */if(U>26)s=clamp(s,11,U-11);k=A;while(k<Z-1&&V.QS[k+1]<s)k++;t=clamp((s-V.QS[k])/(V.QS[k+1]-V.QS[k]||1),0,1);const o=V.nokta(k,t,{});
  /* yön: aranan yere doğru; önü çıkmazsa ters */let y=1;if(!(V.F[i]&1)){if(hedef&&(hedef.x-o.x)*o.dx+(hedef.z-o.z)*o.dz<0)y=-1;const kal=y>0?U-s:s;if(kal<45&&kal<U-kal&&dugumler(V)(y>0?Z:A).length<2)y=-y}
  const e=V.F[i]&1?0:Math.min(2.4,V.W[i]*.45);return{x:o.x-o.dz*y*e,z:o.z+o.dx*y*e,h:Math.atan2(o.dx*y,o.dz*y),ad:V.ad[V.AD[i]]||'',semt:semt(V,o.x,o.z)}}
const enYak=(x,z,L)=>L.reduce((a,y)=>{const d=Math.hypot(y.x-x,y.z-z);return!a||d<a.d?{y,d}:a},null);
function sec(x,z,y){const h=enYak(x,z,is.yerler.filter(q=>q.r&&!q.bul&&q!==y));let p=null;if(y?.r){const q=yanasik(V,y);if(q)p={...q,ad:y.ad,semt:semt(V,q.x,q.z)}}p??=yerSec(V,x,z,m>7?m*1.4:0,h?.y);if(!p){yaz('Burada yol yok','Haritada başka bir yere dokun');return}
  S={...p,t:performance.now()};cal('yildiz',4);const n=enYak(p.x,p.z,is.yerler.filter(q=>q.r));yaz(p.ad||p.semt||'Bursa',[p.ad&&p.semt!==p.ad?p.semt:'',y||!n?'':`${n.y.ad} ${n.d>950?(n.d/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(n.d/10)*10)+' m'} uzakta`].filter(Boolean).join(' · '),1);kirli=1;
  /* iğne kenarda ya da yazının altında kaldıysa ortaya al */const [a,b]=ekran(p.x,p.z);if(a<50||a>W-90||b<110||b>H-130)uc(p.x,p.z,m)}
const yaz=(b,k,ac=0)=>{E.querySelector('.hA b').textContent=b;E.querySelector('.hA small').textContent=k;E.querySelector('.ana').disabled=!ac};

/* ---------- parmak, fare, tuş ---------- */
const par=new Map;let cok=0,x0=0,y0=0,t0=0,il=[];
const bagla=()=>{const yr=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('pointerdown',e=>{if(!V)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}an=null;hz=[0,0];const p=yr(e);if(!par.size){cok=0;[x0,y0]=p;t0=e.timeStamp;il=[[...p,e.timeStamp]]}else cok=1;par.set(e.pointerId,p)});
  cv.addEventListener('pointermove',e=>{const o=par.get(e.pointerId);if(!o)return;const p=yr(e);if(par.size===1){if(!cok&&Math.hypot(p[0]-x0,p[1]-y0)<9)return;/* küçük titreme dokunuş sayılır */cok=cok||.5;cx-=(p[0]-o[0])*m;cz-=(p[1]-o[1])*m;il.push([...p,e.timeStamp]);while(il.length>2&&e.timeStamp-il[0][2]>90)il.shift();sinirla()}
    else{const [a,b]=[...par.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),ox=(a[0]+b[0])/2,oy=(a[1]+b[1])/2;o[0]=p[0];o[1]=p[1];const d1=Math.hypot(a[0]-b[0],a[1]-b[1]),nx=(a[0]+b[0])/2,ny=(a[1]+b[1])/2;cx-=(nx-ox)*m;cz-=(ny-oy)*m;if(d0>8&&d1>8)yak(d0/d1,nx,ny);else sinirla();return}
    o[0]=p[0];o[1]=p[1]});
  const kalk=(e,tik)=>{if(!par.delete(e.pointerId))return;if(par.size){il=[];return}if(!cok&&tik){if(e.timeStamp-t0>900)return;const [x,z]=yerde(x0,y0);let y=null,en=m>2.5?22:0;for(const q of is.yerler){const [a,b]=ekran(q.x,q.z),d=Math.hypot(a-x0,b-y0);if(d<en){en=d;y=q}}sec(y?y.x:x,y?y.z:z,y);return}
    if(cok===.5&&il.length>1){const a=il[0],b=il.at(-1),d=(b[2]-a[2])/1e3;if(d>.01&&e.timeStamp-b[2]<60)hz=[clamp((b[0]-a[0])/d,-2600,2600),clamp((b[1]-a[1])/d,-2600,2600)]}};
  cv.addEventListener('pointerup',e=>kalk(e,1));cv.addEventListener('pointercancel',e=>kalk(e,0));
  cv.addEventListener('wheel',e=>{e.preventDefault();if(!V)return;hz=[0,0];const k=e.deltaMode===1?18:e.deltaMode===2?300:1;yak(Math.exp(clamp(e.deltaY*k,-240,240)*(e.ctrlKey?.009:.0022)),...yr(e))},{passive:false});
  const [a,b]=E.querySelectorAll('.hZ button');const igne=()=>{if(!S)return[cx,cz];const [x,y]=ekran(S.x,S.z);return x>0&&y>0&&x<W&&y<H?[S.x,S.z]:[cx,cz]};a.onclick=()=>V&&uc(...igne(),(an?.m1||m)/2.1,260);b.onclick=()=>V&&uc(cx,cz,(an?.m1||m)*2.1,260);
  E.querySelector('.ana').onclick=()=>{if(!S)return;const f=is.tamam,{x,z,h,ad,semt}=S;cal('tus');kapat();f({x,z,h,ad,semt})};E.querySelector('[data-geri]').onclick=()=>{const f=is.geri;cal('geri');kapat();f?.()};
  /* oklar haritayı kaydırır, ortadaki yer seçilir (oyun kolu da buradan gelir) */
  E.yon=(dx,dy)=>{if(!V)return 1;const x=clamp((an?an.x1:cx)+dx*150*m,V.X0+W/2*m,V.X0+V.NX*KB-W/2*m),z=clamp((an?an.z1:cz)+dy*110*m,V.Z0+H/2*m,V.Z0+V.NZ*KB-H/2*m);uc(x,z,m,170);sec(x,z,null);odak(E.querySelector('.ana'));return 1};
  addEventListener('keydown',e=>{if(!acik||e.metaKey||e.ctrlKey||/^F\d/.test(e.key))return;e.stopImmediatePropagation();const y={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(y){e.preventDefault();E.yon(...y)}else if(e.key==='+'||e.key==='=')a.click();else if(e.key==='-')b.click();else if(e.code==='Escape')E.querySelector('[data-geri]').click();else if((e.code==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();const q=document.activeElement;(E.contains(q)&&q.tagName==='BUTTON'?q:E.querySelector('.ana')).click()}},true);
  addEventListener('resize',()=>{if(acik&&V)boy()})};
const boy=()=>{W=E.clientWidth||innerWidth;H=E.clientHeight||innerHeight;Q=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*Q);cv.height=Math.round(H*Q);ET=null;if(m)sinirla()};
const bosalt=()=>{for(const c of kare.values())c.width=c.height=0;kare.clear();if(yer)yer.width=yer.height=0;yer=null;ET=null;sira.length=0;if(cv)cv.width=cv.height=0};
function kapat(){acik=0;is=null;par.clear();an=null;E.className='';odakSil();yarisD.yukle=eskiY;komut.dur=eskiDur;bosalt()/* telefonun belleği oyuna kalsın */}

export async function haritaAc(o){fotoDizin();E=$('gHar');if(acik)return;if(!cv){E.innerHTML=`<canvas></canvas><div class="hU"><h2>Nereden başlayalım?</h2><p>Haritada bir yere dokun · mavi yollarda çevre gerçek fotoğraf</p></div><button class="hG" data-geri>Geri</button><div class="hZ"><button aria-label="Yakınlaştır"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button aria-label="Uzaklaştır"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></div><div class="hA"><div><b></b><small></small></div><button class="ana" data-ilk="1">Buradan başla</button></div><small class="hO">© OpenStreetMap katkıda bulunanlar</small>`;cv=E.querySelector('canvas');g=cv.getContext('2d');bagla()}
  const n=acik=performance.now()+1;is=o;S=null;odakSil();eskiY=yarisD.yukle;yarisD.yukle=1;/* harita ekranı kaplar, arkadaki sahne çizilmez */eskiDur=komut.dur;komut.dur=null;E.className='ac';yaz('Harita açılıyor…','');
  try{const v=await veriAl();if(acik!==n)return;await new Promise(r=>setTimeout(r,30));if(acik!==n)return;V=v;agKur();zeminKur();boy()}catch(e){console.error(e);if(acik===n)yaz('Harita açılamadı','İnternetini kontrol edip yeniden dene');return}
  if(!m)m=enCok();sinirla();if(o.sec){S={...o.sec,t:0};cx=S.x;cz=S.z;sinirla();yaz(S.ad||S.semt||'Bursa',S.ad&&S.semt!==S.ad?S.semt:'',1)}else yaz('Bir yer seç','Parmağınla kaydır, iki parmakla yakınlaştır');sonT=performance.now();don(n)}
