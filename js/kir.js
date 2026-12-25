/* Kayıp Albüm – şehrin doğusundaki kır: yolların verisi (ekran gerektirmez)
   P1: şehrin (180,-108) kavşağından çıkıp tepeleri, gölü ve köyü dolaşarak (180,108) kavşağına dönen asfalt · P2: ormandan geçen toprak yol
   KIR: cevre.js kurunca y, zemin dolar; boşken oyun eski sınırlarıyla çalışır */
import {pistYap} from './pist.js';
export const P1=pistYap({id:'kir1',kapali:0,bas:0,son:0,W:6.2,D:8,yum:8,N:[[184,-108,.02],[190,-108,.2],[200,-108,.2],[228,-108,.25],[266,-113,.8],[314,-140,3],[354,-190,6.5],[406,-218,10.5],[464,-200,14.5],[512,-158,17.5],[572,-146,20.5],[640,-172,24.5],[708,-166,28],[756,-118,29.5],[764,-52,27],[722,-2,22.5],[700,58,17.5],[732,116,14],[720,178,10.5],[660,206,8.4],[596,190,7.2],[548,150,6.6],[500,128,6.4],[452,124,6.4],[404,134,6.2],[352,162,4.6],[304,150,2.4],[264,116,.8],[228,108,.25],[200,108,.2],[190,108,.2],[184,108,.02]]});
/* şehir ucunda yol caddeyle aynı düzeyden kaldırım yüksekliğine çıkar */
for(let i=0;i<P1.N;i++)if(P1.PX[i]<190)P1.PY[i]=.015+.185*Math.min(1,Math.max(0,(P1.PX[i]-184)/5));
const yanP=(q,d)=>{const p=P1.cizgi(q.s);return[p.x-Math.cos(p.h)*d,p.z+Math.sin(p.h)*d,p.y]},J1=yanP({...P1.yakin(508,-160)},5.4),J2=yanP({...P1.yakin(505,130)},5.4);
export const P2=pistYap({id:'kir2',kapali:0,bas:0,son:0,W:3.7,D:5,yum:8,N:[[J1[0],J1[1],J1[2]-.05],[J1[0]-7,J1[1]+17,J1[2]-.5],[478,-104,15.2],[440,-74,13],[446,-30,12],[486,-4,11.4],[492,40,10],[462,72,8.2],[J2[0]+3,J2[1]-17,J2[2]+.3],[J2[0],J2[1],J2[2]-.05]]});
export const GOL={x:590,z:-28,r:56,y:9.6},KOY={x:452,z:140,y:6.3};
export const SINIR=[200,-385,985,385];
/* şehirle kır arasındaki iki geçit */
export const GEC=[-108,108],gecit=(x,z)=>x>184&&x<216&&(Math.abs(z-108)<11||Math.abs(z+108)<11);
export const KIR={y:null,zemin:null,harita:null};
export const kirda=(x,z)=>KIR.y!==null&&(x>214.6||x>186&&gecit(x,z));
const a={},b={};
/* en yakın kır yolu: {P,q} */
export const kirYol=(x,z)=>{P1.yakin(x,z,a);P2.yakin(x,z,b);return b.u<a.u-1?{P:P2,q:b}:{P:P1,q:a}};
/* P yolunda s0'dan s1'e giden noktalar (yol tarifi için), 6 m arayla */
export const kirParca=(s0,s1,P=P1)=>{const L=[],n=Math.max(1,Math.ceil(Math.abs(s1-s0)/6));for(let i=0;i<=n;i++){const p=P.cizgi(s0+(s1-s0)*i/n);L.push([p.x,p.z])}return L};
export const rastgeleKir=()=>{const s=40+Math.random()*(P1.UZ-80),y=Math.random()<.5?1:-1,p=P1.cizgi(s),h=y>0?p.h:p.h+Math.PI;return[p.x-Math.cos(h)*3.05,p.z+Math.sin(h)*3.05,h]};
/* kır ve şehir arasında en kısa yol. Düğümler: 0 kuzey geçit, 1 güney geçit, 2-3 toprak yolun iki ucu, 4 başlangıç, 5 varış.
   sehir(x,z,h,tx,tz): şehir içi yol tarifi. Dönen dizi serit() ile yumuşatılır */
const UC=14,sA=P1.yakin(P2.cizgi(0).x,P2.cizgi(0).z,{}).s,sB=P1.yakin(P2.cizgi(P2.UZ-.1).x,P2.cizgi(P2.UZ-.1).z,{}).s;
export function kirRota(x,z,h,tx,tz,sehir){const E=[],bag=(a,b,w,f,g)=>{E.push([a,b,w,f]);if(g)E.push([b,a,w,g])},pr=(a,b,s0,s1,P=P1,ek=0)=>bag(a,b,Math.abs(s1-s0)+ek,()=>kirParca(s0,s1,P),()=>kirParca(s1,s0,P));
  const son=P1.UZ-UC,ic=kirda(x,z),vic=kirda(tx,tz),dz=[[180,-108],[180,108]],T=L=>{const q=L.slice();q[q.length-1]=q[q.length-1].slice(0,2);return q};
  pr(0,2,UC,sA);pr(2,3,sA,sB);pr(3,1,sB,son);pr(2,3,0,P2.UZ-.1,P2,40);bag(0,1,260,()=>T(sehir(180,-108,-Math.PI/2,180,108)),()=>T(sehir(180,108,-Math.PI/2,180,-108)));
  const yer=(X,Z)=>{const k=kirYol(X,Z);return{P:k.P,s:k.q.s,u:k.q.u,h:k.P.cizgi(k.q.s).h}},S=ic&&yer(x,z),V=vic&&yer(tx,tz);
  /* ters yöne bakan arabaya önündeki yol biraz daha kısa sayılır */
  const ters=(a,b)=>S.u<9&&Math.cos(S.h-h)*(b-a)<0?64:0;
  if(S){const c=S.P===P2?[[2,0],[3,P2.UZ-.1]]:[[0,UC],[2,sA],[3,sB],[1,son]];for(const [n,s] of c)bag(4,n,Math.abs(s-S.s)+ters(S.s,s),()=>kirParca(S.s,s,S.P))}
  else for(const n of[0,1])bag(4,n,Math.abs(x-180)+Math.abs(z-dz[n][1]),()=>T(sehir(x,z,h,...dz[n])));
  if(V){const c=V.P===P2?[[2,0],[3,P2.UZ-.1]]:[[0,UC],[2,sA],[3,sB],[1,son]];for(const [n,s] of c)bag(n,5,Math.abs(s-V.s),()=>kirParca(s,V.s,V.P));if(S&&S.P===V.P)bag(4,5,Math.abs(V.s-S.s)+ters(S.s,V.s),()=>kirParca(S.s,V.s,S.P))}
  else for(const n of[0,1])bag(n,5,Math.abs(tx-180)+Math.abs(tz-dz[n][1]),()=>sehir(...dz[n],-Math.PI/2,tx,tz));
  const d=Array(6).fill(1e9),o=Array(6).fill(null),g=Array(6).fill(0);d[4]=0;for(;;){let u=-1;for(let i=0;i<6;i++)if(!g[i]&&d[i]<1e9&&(u<0||d[i]<d[u]))u=i;if(u<0||u===5)break;g[u]=1;for(const e of E)if(e[0]===u&&d[u]+e[2]<d[e[1]]){d[e[1]]=d[u]+e[2];o[e[1]]=e}}
  const Y=[];for(let i=5;i!==4&&o[i];i=o[i][0])Y.unshift(o[i][3]());const q=[];for(const p of Y.flat())if(!q.length||Math.hypot(p[0]-q[q.length-1][0],p[1]-q[q.length-1][1])>2.5)q.push(p);
  const e=q[q.length-1];if(e&&Math.hypot(tx-e[0],tz-e[1])>5.5)q.push([tx,tz,1]);else if(e)q[q.length-1]=[tx,tz,1];if(q.length<2)q.unshift([x,z,1]);return q}
