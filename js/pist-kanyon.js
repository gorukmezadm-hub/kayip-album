/* Kayıp Albüm – kanyon yolu. Orta (0,-3000); çölden dar boğaza giren, şelaleli vadiden köprüyle geçen, tepesinde küçük zıplama olan kapalı tur
   K: köşe noktaları [x,z,yükseklik] (z ortaya göre). Aralarından geçen eğri burada 3 metrede bir noktaya bölünür ve zıplama tepesi eklenir;
   böylece pist.js'in yumuşatması (yum) tepeyi ezmez. YER: dünyanın süsleri aynı noktalara yaslanır */
const Z=-3000,K=[[-40,166,2],[-125,156,2],[-190,112,2.4],[-216,40,3.2],[-198,-40,4.6],[-140,-88,5.8],[-72,-90,6.6],[-14,-62,7.2],[46,-64,7.8],[98,-100,8.2],[156,-116,8.2],[207,-84,7.8],[222,-20,7],[190,34,6.4],[128,56,6.2],[60,70,5.6],[20,98,4],[4,140,2.6]];
/* tepe: [x,z] ortası; %14 çıkış, keskin tepe, %15 iniş, ardından düz yol (iki yönde de aynı); 30 m/sn üstünde araba yarım saniye havalanır */
export const ATLAMA={x:104,z:61,h:2.6,on:20,arka:20};
const egri=K=>{const n=K.length,H=[],q=(a,b,ta,tb,t)=>a.map((v,c)=>v*(tb-t)/(tb-ta)+b[c]*(t-ta)/(tb-ta));for(let i=0;i<n;i++){const p=[-1,0,1,2].map(k=>K[(i+k+n)%n]),d=(a,b)=>Math.pow(Math.hypot(a[0]-b[0],a[1]-b[1]),.5),t1=d(p[0],p[1]),t2=t1+d(p[1],p[2]),t3=t2+d(p[2],p[3]),m=Math.round(Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1])/3);
  for(let k=0;k<m;k++){const t=t1+(t2-t1)*k/m,a1=q(p[0],p[1],0,t1,t),a2=q(p[1],p[2],t1,t2,t),a3=q(p[2],p[3],t2,t3,t);H.push(q(q(a1,a2,0,t2,t),q(a2,a3,t1,t3,t),t1,t2,t))}}
  /* zıplama: tepe noktasından yol boyunca uzaklığa göre yükselti */
  const A=ATLAMA;let c=0,en=1e9;H.forEach((p,i)=>{const d=Math.hypot(p[0]-A.x,p[1]-A.z);if(d<en){en=d;c=i}});const N=H.length,ekle=(yon,L)=>{let s=0;for(let k=yon>0?0:1;k<40;k++){const i=(c+yon*k+N)%N,j=(i-yon+N)%N;if(k)s+=Math.hypot(H[i][0]-H[j][0],H[i][1]-H[j][1]);if(s>L+8)break;const u=s/L;/* düz rampa, ucu ve dibi yuvarlak */const r=x=>x<=0?0:x<.22?x*x/.44/.89:x<1?(x-.11)/.89:1;H[i][2]+=A.h*r(1-u)}};ekle(-1,A.on);ekle(1,A.arka);
  return H.map(p=>[+p[0].toFixed(2),+(p[1]+Z).toFixed(2),+p[2].toFixed(3)])};
const N=egri(K);
export const HAT=N;// 3 metrede bir [x,z,y], saat yönünde; dünyanın kayaları bu çizgiyi izler (yarış ters koşulsa da)
export const KANYON={
  kanyon:{ad:'Kızıl Kanyon',dunya:'kanyon',N,W:7,D:10,yum:2,bas:[-92,Z+163]},
  kanyonTers:{ad:'Kanyon Geri Dönüş',dunya:'kanyon',N,ters:1,W:7,D:10,yum:2,bas:[-60,Z+165]}
};
