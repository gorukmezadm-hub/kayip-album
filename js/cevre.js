/* Kayıp Albüm – şehrin doğusundaki kır: tepeler, göl, çam ormanı, köy, tarlalar ve telli ahşap elektrik direkleri
   cevreKur(ara): eşya yerleşirken (nesneKur'dan ve bitirSehir'den önce) bir kez çağrılır; yolların verisi kir.js
   cevreTik(dt,cam): yakındaki çamlar, kopan teller */
import {T,PI,U,clamp,lerp,sst,yansiY,cvs,mal,isik,sc,dalga} from './cekirdek.js';
import {KIR,Yigin,engel,pencere,duzParca as D,neon as N} from './sehir.js';
import {P1,P2,GOL,KOY,GEC,kirYol,gecit} from './kir.js';
import {araziKur,araziMal,yolMal} from './arazi.js';
import {agacKur,camTepe} from './dunya-dag-agac.js';
import {nesneTur,nesneEkle,havuzKur} from './nesne.js';
import {ko,mo,agacTur,ustTur,yaprak,nk,hal,kutM} from './esya-sokak.js';
import * as EF from './efekt.js';
const {sin,cos,abs,min,max,hypot,floor,round,random,atan2}=Math;
let td=31337;const rs=()=>(td=(td*16807)%2147483647)/2147483647,rq=(a,b)=>a+rs()*(b-a),sec=a=>a[floor(rs()*a.length)];
/* düzgün gürültü 0..1 */
const h2=(i,j)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s)},vn=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(h2(i,j),h2(i+1,j),a),lerp(h2(i,j+1),h2(i+1,j+1),a),b)};
const golU=(x,z)=>hypot((x-GOL.x)/1.25,z-GOL.z)+(vn(x*.05,z*.05)-.5)*12;
/* ---------- yükseklik ---------- */
const OR=[];for(let i=0;i<P1.N;i+=16)OR.push([P1.PX[i],P1.PZ[i],P1.PY[i]]);
const q1={},q2={};
function tepe(x,z){let w=0,s=0;for(const o of OR){const d=(o[0]-x)**2+(o[1]-z)**2,k=1/((d+900)*(d+900));w+=k;s+=k*o[2]}
  let h=s/w+11*(vn(x*.011+7,z*.011+3)-.42)+3.2*(vn(x*.037,z*.037)-.5);
  const e=max((abs(z)-262)/125,(x-815)/150);if(e>0)h+=sst(0,1,e)*(46+58*vn(x*.009+20,z*.009+9));
  const k=hypot((x-KOY.x)*.62,z-KOY.z);h=lerp(KOY.y-.1,h,sst(38,82,k));
  h=lerp(GOL.y-3.2,h,sst(GOL.r-8,GOL.r+26,golU(x,z)));
  {const u=golU(x,z);if(u>GOL.r+4&&u<GOL.r+60)h=max(h,GOL.y+.5*sst(GOL.r+4,GOL.r+22,u))}
  P2.yakin(x,z,q2);if(q2.u<34)h=lerp(q2.y-(q2.u<8?.3:0),h,sst(7,32,q2.u));
  return x<250?lerp(-.7,h,sst(222,250,x)):h}
/* tarla yamaları: köyün çevresinde renk renk */
const TR=[[1.9,1.5,.75],[1.15,1.2,.8],[2.3,1.75,.8],[.8,1.05,.8],[1.5,1.05,.7]],tarla=(x,z)=>{const u=x*.92+z*.39,v=z*.92-x*.39,i=floor(u/46),j=floor(v/34),k=h2(i+3,j+8);return k<.42?null:[i,j,k,(u/46-i)*46,(v/34-j)*34]};
const duzluk=(x,z)=>1-sst(95,150,hypot((x-440)*.8,z-105));
const renkR=(x,z,y,u)=>{const t=duzluk(x,z)>.5&&u>14?tarla(x,z):null;if(t){const c=TR[floor(t[2]*50)%5],k=t[3]<2||t[4]<2?.75:1;return[c[0]*k,c[1]*k,c[2]*k]}const o=sst(.42,.62,vn(x*.02+50,z*.02));return[lerp(1,.72,o),lerp(1,.86,o),lerp(1,.8,o)]};

/* ---------- teller ---------- */
const DB=[[-1.02,8.78],[0,9.42],[1.02,8.78]],TN=8,telL=[];let telM=null;const m4=new T.Matrix4,v0=new T.Vector3,v1=new T.Vector3,qt=new T.Quaternion,ZE=new T.Vector3(0,0,1),v2=new T.Vector3;
const uc=(n,k)=>[n.x+cos(n.h)*DB[k][0],n.y+DB[k][1]*n.s,n.z-sin(n.h)*DB[k][0]];
const parcaKoy=(i,a,b)=>{v0.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=v0.length()||.01;qt.setFromUnitVectors(ZE,v0.multiplyScalar(1/L));v1.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);v2.set(1,1,L);m4.compose(v1,qt,v2);telM.setMatrixAt(i,m4)};
function telDuz(t){const a=uc(t.a,t.k),b=uc(t.b,t.k),P=t.p=[];for(let i=0;i<=TN;i++){const u=i/TN;P.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)-t.sar*4*u*(1-u),lerp(a[2],b[2],u)])}t.o=null;t.t=0;for(let i=0;i<TN;i++)parcaKoy(t.no*TN+i,P[i],P[i+1]);telM.instanceMatrix.needsUpdate=true}
/* direk kırılınca: o direğe bağlı teller kopar, öbür uçtan sarkarak yere düşer, kopan uçta kıvılcım */
function telKop(n,b){for(const t of telL){if(t.a!==n&&t.b!==n)continue;if(!t.o){t.o=t.p.map(p=>[...p]);t.boy=0;for(let i=0;i<TN;i++)t.boy+=hypot(...[0,1,2].map(k=>t.p[i+1][k]-t.p[i][k]));t.boy/=TN;t.ta=t.tb=1}
  const u=t.a===n?0:TN;if(u)t.tb=0;else t.ta=0;t.t=5;t.kv=1.6;t.uc=u;const j=[(random()-.5)*.1+b.vx*.004,.05,(random()-.5)*.1+b.vz*.004];for(let i=0;i<=TN;i++){const g=1-abs(i-u)/TN;for(let k=0;k<3;k++)t.o[i][k]-=j[k]*g}}
  EF.kivilcim(n.x,n.y+8.8,n.z,40,1.3)}
function telTik(dt){let y=0;for(const t of telL){if(!(t.t>0)||!t.o)continue;t.t-=dt;y=1;const n=max(1,Math.ceil(dt/.0085)),h=dt/n,P=t.p,O=t.o,s=Math.exp(-1.1*h);
  for(let a=0;a<n;a++){for(let i=0;i<=TN;i++){if(!i&&t.ta||i===TN&&t.tb)continue;const p=P[i],o=O[i],yer=KIR.y&&p[0]>214?KIR.y(p[0],p[2])+.03:.2,Y=p[1]<yer+.02,f=Y?.55:s;for(let k=0;k<3;k++){const v=(p[k]-o[k])*f;o[k]=p[k];p[k]+=v}p[1]-=9.8*h*h;if(p[1]<yer)p[1]=yer}
    for(let c=0;c<7;c++)for(let i=0;i<TN;i++){const A=P[i],B=P[i+1],d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=hypot(...d)||.01,e=(L-t.boy)/L;if(e<0)continue;const wa=!i&&t.ta?0:1,wb=i===TN-1&&t.tb?0:1,w=wa+wb;if(!w)continue;for(let k=0;k<3;k++){A[k]+=d[k]*e*wa/w;B[k]-=d[k]*e*wb/w}}}
  if(t.kv>0&&t.k===1){t.kv-=dt;if(random()<dt*9){const p=P[t.uc];EF.kivilcim(p[0],p[1]+.05,p[2],14,.9)}}
  for(let i=0;i<TN;i++)parcaKoy(t.no*TN+i,P[i],P[i+1])}
  if(y)telM.instanceMatrix.needsUpdate=true}
const telGeri=n=>{for(const t of telL)if((t.a===n||t.b===n)&&!(t.a===n?t.b:t.a).sak)telDuz(t);else if(t.a===n)t.ta=1;else if(t.b===n)t.tb=1};

/* ---------- ahşap direk ---------- */
const AHR='#6d5a47',DKES=1.35,direkG=(y0,trafo)=>mo((K,q)=>{const Y=y=>y-y0;K.m('ahsap',.9);K.to([[.155-.004*y0,0],[.115,9.2-y0]],AHR,0,0,0,q?7:11);if(q<2)K.g(new T.CylinderGeometry(.115,.115,.02,q?7:11),'#9a8468',0,Y(9.2),0);
  K.ku(0,Y(8.5),.14,2.35,.13,.1,'#5e4c3b',q?{}:{b:.012});if(q<2)for(const s of[-1,1])K.cu([s*.72,Y(8.46),.14],[s*.08,Y(7.8),.13],.022,'#4a4d4f',5);
  K.m('metal',.45,.6);for(const [x,y] of DB){const b=y>9?9.18:8.56;K.cu([x,Y(b),y>9?0:.14],[x,Y(y-.1),y>9?0:.14],.014,'#6e7477',5)}K.m('plastik',.25);for(const [x,y] of DB)q===2?K.kure(.06,'#7b3f2a',x,Y(y-.06),y>9?0:.14,6,4):K.to([[.02,-.14],[.065,-.12],[.035,-.09],[.06,-.06],[.032,-.03],[.045,0],[0,.02]],'#7b3f2a',x,Y(y),y>9?0:.14,9);
  if(trafo){K.m('boya',.45,.4,1);K.g(new T.CylinderGeometry(.27,.27,.86,q===2?8:16),'#7d858a',0,Y(6.9),-.44);K.g(new T.CylinderGeometry(.29,.29,.05,q===2?8:16),'#6b7277',0,Y(7.35),-.44);if(q<2){for(const x of[-.12,.12]){K.m('plastik',.25,0,1).to([[.045,0],[.03,.05],[.045,.09],[.03,.14],[.02,.2]],'#7b3f2a',x,Y(7.38),-.44,8)}K.m('metal',.4,.6,1).ku(0,Y(6.95),-.2,.3,.07,.22,'#565c60');for(let i=0;i<6;i++)K.ku(.27*sin(i*.52-1.3),Y(6.85),-.44-.27*cos(i*.52-1.3),.02,.6,.05,'#6b7277')}}
  if(!y0&&q<2){K.m('boya',.5,.1).ku(0,2.1,.15,.2,.28,.012,'#e9b61c');K.ku(0,2.12,.158,.05,.13,.006,'#1b1b1b',{rz:.3})}});
function direkTur(){agacTur('edirek',[],9.2,300,{r:.17,J:13500,E:2900,ks:1,kl:.9,kut:'edAlt',ust:'edUst',kes:DKES,ox:0,yc:4,dalsiz:1,kirildi:telKop,sars(n,b){EF.kiymik?.(n.x,n.y+.6,n.z,b.vx*.15,1.8,b.vz*.15,6,AHR,'ahsap')},ek:{model:direkG(0,1),lod:[26,80,420],gu:80,geri:telGeri}});
  nesneTur('edAlt',{model:kutM(.155,.147,.9,[AHR]),lod:[24,60,130],hx:.15,hy:.45,hz:.15,m:34,sekil:'silindir',sek:.12,sur:.7,ds:.8,wm:9,ses:'ahsap'});
  ustTur('edUst',[],{model:direkG(DKES,0),lod:[26,80,300],hx:.14,hy:3.9,hz:.14,oy:3.9,agir:4.6,m:240,yy:3,dalsiz:1,nok:nk(4.6,hal(.13,0,4),hal(.1,7.8,4),[-1.17,7.15,.14,1.17,7.15,.14,-1.17,7.05,.14,1.17,7.05,.14])});
  havuzKur('edAlt',5);havuzKur('edUst',5)}

/* ---------- köy evi ---------- */
const KB=['#efe6d2','#e8d3b0','#d9e0dc','#e6c3a2','#f2efe6','#cfd9c4'],CB=['#9c4a30','#a8563a','#8c4430'];
function ev(x,z,w,d,kat,q){const g=max(w,d)/2,ys=[[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2],[0,0]].map(([a,b])=>KIR.y(x+a,z+b)),y=max(...ys)+.25,y0=min(...ys)-.8,h=kat*2.9,C=sec(KB),k=sec(CB),o=.55,yu=1.5+min(w,d)*.16,E=y+h;
  D.kutu(x,(y0+E)/2,z,w,E-y0,d,C);D.kutu(x,(y0+y)/2+.05,z,w+.16,y-y0+.1,d+.16,'#8d8577');if(kat>1)D.kutu(x,y+2.95,z,w+.1,.16,d+.1,'#f4efe4');D.kutu(x,E+.05,z,w+2*o,.14,d+2*o,'#e9e2d2');
  // kırma çatı
  {const a=w/2+o,b=d/2+o,r=w>d?[a-b,0]:[0,b-a],Y=E+.12,T1=[x-r[0],Y+yu,z-r[1]],T2=[x+r[0],Y+yu,z+r[1]],A=[x-a,Y,z-b],B=[x+a,Y,z-b],Q=[x+a,Y,z+b],R=[x-a,Y,z+b],uc3=(p,s,t)=>{const u=v0.set(...s).sub(v1.set(...p)).clone(),n=u.cross(v2.set(...t).sub(v1)).normalize();if(n.y<0){[s,t]=[t,s];n.negate()}const c=new T.Color(k);for(const v of[p,s,t])D.uc(...v,[n.x,n.y,n.z],0,0,[c.r,c.g,c.b])};
   if(w>d){uc3(A,T1,B);uc3(B,T1,T2);uc3(R,Q,T1);uc3(Q,T2,T1);uc3(A,R,T1);uc3(B,T2,Q)}else{uc3(A,B,T1);uc3(R,T2,Q);uc3(A,T1,R);uc3(R,T1,T2);uc3(B,Q,T1);uc3(Q,T2,T1)}
   const px=x+(w>d?r[0]*.5:w*.2),pz=z+(w>d?d*.2:r[1]*.5);D.kutu(px,E+yu*.8,pz,.6,yu+.9,.6,'#a8563a');D.kutu(px,E+yu*1.25+.5,pz,.75,.12,.75,'#d8d2c4')}
  // pencere ve kapı: q yüzü yola bakar
  for(let f=0;f<4;f++){const a=f*PI/2,s=round(sin(a)),c=round(cos(a)),en=c?w:d,n=max(1,floor(en/3.1)),X=x+s*(w/2+.02),Z=z+c*(d/2+.02);for(let t=0;t<kat;t++)for(let i=0;i<n;i++){const u=(i+.5-n/2)*en/n,on=f===q&&!t&&i===floor(n/2),px=X+(c?u:0),pz=Z+(s?u:0);if(on){D.kutu(px,y+1.05,pz,c?1.05:.1,2.1,s?1.05:.1,sec(['#6b3f24','#2f5d6a','#7a2f28']));D.kutu(px+s*.6,y+2.45,pz+c*.6,c?1.9:1.2,.1,s?1.9:1.2,k);D.kutu(px+s*.6,y-.2,pz+c*.6,c?1.7:1.2,.4,s?1.7:1.2,'#a49c8e');N.kutu(px+s*.12,y+2.3,pz+c*.12,.16,.12,.16,'#ffc070')}else{pencere(px,y+t*2.9+1.6,pz,1.15,1.25,1,'#f4efe6',.8,a);D.kutu(px+s*.05,y+t*2.9+.93,pz+c*.05,c?1.4:.2,.09,s?1.4:.2,'#efe9dc');for(const e of[-1,1])D.kutu(px+(c?e*.76:s*.03),y+t*2.9+1.6,pz+(s?e*.76:c*.03),c?.34:.06,1.3,s?.34:.06,'#4f6f5d')}}}
  engel(x,z,w+.2,d+.2,E+1);return{x,z,g:g+1.5}}
function cami(x,z){const y=KIR.y(x,z)+.2;D.kutu(x,y+3,z,12,8,12,'#ece5d6');D.kutu(x,y+7.05,z,12.6,.3,12.6,'#cfc7b6');D.geo(new T.CylinderGeometry(5,5.2,1.6,20),'#e4dccb',x,y+7.9,z);D.geo(new T.SphereGeometry(5,24,10,0,PI*2,0,PI/2),'#7f9196',x,y+8.6,z);D.geo(new T.CylinderGeometry(.05,.09,1.7,6),'#c9a45a',x,y+14.3,z);
  for(const [a,s,c] of[[0,0,1],[PI,0,-1],[PI/2,1,0],[-PI/2,-1,0]])for(const u of[-3.4,0,3.4])pencere(x+s*6.02+c*u,y+3.4,z+c*6.02+s*u,1.3,2.8,1,'#f4efe6',.9,a);
  const X=x+7.6,Z=z+4.8;D.geo(new T.CylinderGeometry(1.15,1.35,4,12),'#e4dccb',X,y+1,Z);D.geo(new T.CylinderGeometry(.85,.95,17,14),'#efe8d9',X,y+11,Z);D.geo(new T.CylinderGeometry(1.5,1,1,14),'#e4dccb',X,y+17.2,Z);D.geo(new T.CylinderGeometry(1.5,1.5,.9,14,1,true),'#d8d0bf',X,y+18.1,Z);D.geo(new T.CylinderGeometry(.75,.75,4,12),'#efe8d9',X,y+20,Z);D.geo(new T.ConeGeometry(1,4.2,14),'#6f8288',X,y+24,Z);N.geo(new T.TorusGeometry(1.52,.05,5,20).rotateX(PI/2),'#ffd98a',X,y+18.6,Z);engel(x,z,12.4,12.4,y+8);engel(X,Z,2.4,2.4,y+20);return{x,z,g:10}}

/* ---------- kurulum ---------- */
let CA=null;
export async function cevreKur(ara=()=>{}){const G=new T.Group;G.name='kir';
  const A=araziKur(P1,{cx:600,cz:0,boy:800,hucre:5,karo:5,omuz:3,sev:34,tepe,renk:renkR,bariyer:0,zeminM:araziMal({dik:'vec3(.13,.115,.09),vec3(.26,.23,.18)',esik:'.86,.7'}),yolM:yolMal({W:6.2,su:.45,kenar:'mix(vec3(.075,.11,.03),vec3(.15,.165,.06),n2.g*.7+n1.g*.3)*(.6+.6*n1.r)',orta:1,kerb:0,bas:0})});await ara();
  const B=araziKur(P2,{cx:0,cz:0,boy:1,hucre:1,karo:1,omuz:1.5,sev:4,tepe:()=>-60,bariyer:0,zeminM:new T.MeshBasicMaterial,yolM:yolMal({W:3.7,su:0,kenar:'mix(vec3(.075,.11,.03),vec3(.15,.165,.06),n2.g*.7+n1.g*.3)*(.6+.6*n1.r)',cizgi:0,kerb:0,bas:0,renk:'mix(vec3(.2,.145,.09),vec3(.3,.23,.15),n2.g)'})});for(const o of[...B.g.children])if(o.geometry.attributes.aR)B.g.remove(o);G.add(A.g,B.g);await ara();
  /* yer: P1, P2 ve arazi örgüsünün yüksekliği */
  const kare=A.kare,ic1=P1.D+1.5,ic2=P2.D+.6;KIR.y=(x,z)=>{P1.yakin(x,z,q1);if(q1.u<ic1)return q1.y;let y=kare(x,z);P2.yakin(x,z,q2);if(q2.u<ic2+2)y=q2.u<ic2?q2.y:lerp(q2.y,y,(q2.u-ic2)/2);return q1.u<ic1+2?lerp(q1.y,y,(q1.u-ic1)/2):y};
  KIR.zemin=(x,z)=>{P1.yakin(x,z,q1);if(q1.u<P1.W+1.1)return'yol';P2.yakin(x,z,q2);if(q2.u<P2.W+.6)return'toprak';return golU(x,z)<GOL.r+24&&kare(x,z)<GOL.y-.35?'su':'cim'};
  /* göl */
  {const m=new T.Mesh(new T.CircleGeometry(GOL.r+20,48).rotateX(-PI/2).scale(1.25,1,1),mal({roughness:.08,color:'#fff'},{u:{uWn:{value:dalga}},fh:'uniform sampler2D uWn;vec2 dN=vec2(0.);',alb:'{vec2 g=wP.xz;float uz=smoothstep(30.,320.,wL);vec4 a=texture2D(uWn,g*.055+uT*vec2(.006,.004)),b=texture2D(uWn,g*vec2(.19,.16)-uT*vec2(.012,-.007)),c=texture2D(uNz,g*.012+uT*.0008);dN=((a.xy-.5)*.5+(b.xy-.5)*.35)*mix(.5,.13,uz)*(.35+.9*c.g);diffuseColor.rgb=mix(vec3(.01,.045,.05),vec3(.025,.085,.08),c.g);}',ro:'roughnessFactor=.07+.05*smoothstep(60.,300.,wL);',no:'normal=normalize(normal+(viewMatrix*vec4(dN.x,0.,dN.y,0.)).xyz);'}));m.position.set(GOL.x,GOL.y-.25,GOL.z);m.receiveShadow=true;m.layers.set(1);G.add(m)}
  const dolu=[],bos=(x,z,r)=>P1.yakin(x,z,q1).u>P1.W+2+r&&P2.yakin(x,z,q2).u>P2.W+1+r&&!dolu.some(b=>hypot(b.x-x,b.z-z)<b.g+r)&&golU(x,z)>GOL.r+8+r;
  /* köy: evler yolun iki yanında, cephesi yola bakar */
  {const s0=P1.yakin(KOY.x+72,130).s;let s=s0;{const p=P1.cizgi(s0+88);dolu.push(cami(p.x-cos(p.h)*24,p.z+sin(p.h)*24))}for(let i=0;i<9;i++,s+=rq(17,21))for(const y of[-1,1]){if(rs()<.12)continue;const p=P1.cizgi(s),u=rq(17,21),x=p.x-cos(p.h)*u*y,z=p.z+sin(p.h)*u*y,w=rq(8,11),d=rq(8,10),bx=p.x-x,bz=p.z-z,q=abs(bx)>abs(bz)?bx>0?1:3:bz>0?0:2;if(!bos(x,z,max(w,d)*.62))continue;dolu.push(ev(x,z,w,d,rs()<.55?2:1,q))}
   // arka sıra
   for(let i=0;i<7;i++){const x=KOY.x+rq(-75,75),z=KOY.z+rq(24,52)*(rs()<.6?1:-1);if(bos(x,z,9))dolu.push(ev(x,z,rq(8,11),rq(8,10),1,sec([0,1,2,3])))}
   // yol kenarında lamba, bank, çöp ve çit
   for(let k=0,t=s0-14;t<s0+185;t+=26,k++){const y=k%2?1:-1,p=P1.cizgi(t),x=p.x-cos(p.h)*8.6*y,z=p.z+sin(p.h)*8.6*y;{const n=ko('lamba',x,z,atan2(p.x-x,p.z-z),.3,null,1,{zor:1,maske:rs()<.5?0:1});if(n)lambaIsik(n,x+(p.x-x)*.3,z+(p.z-z)*.3)}if(k%3===1)ko('bank',x+sin(p.h)*3,z+cos(p.h)*3,atan2(p.x-x,p.z-z),.8);if(k%3===2)ko('cop',x+sin(p.h)*2,z+cos(p.h)*2,0,.4,'#2f5d4a')}
   for(let t=s0-6;t<s0+176;t+=1.08){const b=floor((t-s0)/13);for(const y of[-1,1]){if(h2(b,y*7)<.42||abs((t-s0)/13-b-.5)<.13)continue;const p=P1.cizgi(t);ko('cit2',p.x-cos(p.h)*10.6*y,p.z+sin(p.h)*10.6*y,p.h+PI/2,.2)}}}
  await ara();
  /* tarlalarda saman balyaları */
  nesneTur('balya',{model:mo((K,q)=>{K.m('kumas',.95).ku(0,.36,0,1.15,.72,.72,'#cfae62',{b:.04});if(q<2){for(const x of[-.3,.3])K.ku(x,.36,0,.03,.735,.735,'#8a6b34');for(let i=0;i<(q?8:26);i++)K.cu([rq(-.5,.5),.72,rq(-.3,.3)],[rq(-.55,.55),.75+rs()*.03,rq(-.35,.35)],.006,'#e2c67e',3)}}),lod:[20,60,170],hx:.575,hy:.36,hz:.36,m:26,sek:.12,sur:.8,hs:.25,ses:'yumusak',vur(b,n){if(b.g>3&&!(n.sT>U.uT.value)){n.sT=U.uT.value+.4;yaprak(n.x,n.y+.6,n.z,b.vx*.4,b.vz*.4,min(20,4+b.g)|0,['#d9b95a','#e6cd84','#b8944a'])}return 1}});
  for(let i=0,k=0;i<400&&k<26;i++){const x=rq(330,520),z=rq(30,230),t=duzluk(x,z)>.6&&tarla(x,z);if(!t||t[2]<.6||!bos(x,z,4))continue;k++;const h=rs()*7;ko('balya',x,z,h,.7);if(rs()<.5){ko('balya',x+cos(h)*1.3,z-sin(h)*1.3,h,.1,null,1,{zor:1});if(rs()<.7)ko('balya',x+cos(h)*.6,z-sin(h)*.6,h+.05,0,null,1,{zor:1,ust:.73})}}
  /* elektrik hattı: yolun bir yanında, 36 m arayla; şehrin doğu kaldırımından başlar */
  direkTur();{const H1=[],H2=[],kur=(L,x,z,h)=>{const n=ko('edirek',x,z,h,.4,null,1,{zor:1,maske:L.length%5===2?0:1});if(!n.maske)n.maske=n.maske0=0;L.push(n)};
   for(let z=-176;z<=180;z+=35.2)if(!gecit(194.6,z))kur(H1,194.6,z,0);
   const n=round((P1.UZ-96)/36);for(let i=0;i<=n;i++){const s=48+(P1.UZ-96)*i/n,p=P1.cizgi(s);let u=10.4;kur(H2,p.x+cos(p.h)*u,p.z-sin(p.h)*u,p.h)}
   telM=new T.InstancedMesh(new T.BoxGeometry(.034,.034,1),mal({color:'#17181a',roughness:.6}),(H1.length+H2.length)*3*TN);telM.frustumCulled=false;telM.castShadow=false;telM.count=0;
   for(const L of[H1,H2])for(let i=1;i<L.length;i++)for(let k=0;k<3;k++){const t={no:telL.length,a:L[i-1],b:L[i],k,sar:.55+.25*h2(i,k),t:0};if(hypot(t.a.x-t.b.x,t.a.z-t.b.z)>80)continue;telL.push(t);telDuz(t)}telM.count=telL.length*TN;G.add(telM)}
  /* yol kenarı işaretleri: virajların dışında esnek dikme */
  for(let i=30;i<P1.N-30;i+=6){const e=P1.PH[i+5]-P1.PH[i-5],k=atan2(sin(e),cos(e));if(abs(k)<.13)continue;const y=k>0?1:-1;ko('esnek',P1.PX[i]-cos(P1.PH[i])*7.5*y,P1.PZ[i]+sin(P1.PH[i])*7.5*y,P1.PH[i],.1,null,1,{zor:1})}
  /* yapraklı ağaçlar yola yakın, çam ormanı yamaçlarda; hepsi çarpınca kırılır */
  {const L=[],DK=['#ffffff','#e9f2d0','#fff0c8','#dcebd2','#f6d9a0'];for(let i=0;i<900&&L.length<130;i++){const s=rq(30,P1.UZ-30),p=P1.cizgi(s),y=rs()<.5?1:-1,u=rq(12.5,34),x=p.x-cos(p.h)*u*y,z=p.z+sin(p.h)*u*y;if(x<222||!bos(x,z,y<0?4:2.4)||L.some(a=>hypot(a[0]-x,a[2]-z)<5))continue;L.push([x,KIR.y(x,z)-.06,z,rs()*7,rq(.85,1.4),sec(DK)])}for(const a of L)dolu.push({x:a[0],z:a[2],g:1.5});
   /* şehrin arkasını örten sıra */for(let z=-205;z<=205;z+=9){const x=rq(219,226);if(abs(abs(z)-108)<15)continue;L.push([x,KIR.y(x,z)-.06,z,rs()*7,rq(1.1,1.5),sec(DK)])}nesneEkle('agac',L)}
  await ara();
  {const C=[];for(let z=-380;z<380;z+=7)for(let x=232;x<982;x+=7){const X=x+rq(-2.6,2.6),Z=z+rq(-2.6,2.6),a=rs(),b=rs(),t=rs(),c=rs();if(!bos(X,Z,3))continue;const dz=duzluk(X,Z);if(dz>.35)continue;const o=vn(X*.017+50,Z*.017)*.7+vn(X*.06,Z*.06+9)*.3,u2=q2.u<60?.16:0,y=KIR.y(X,Z);if(a>sst(.42,.62,o+u2+(abs(Z)>230||X>800?.12:0))*.8)continue;if(golU(X,Z)<GOL.r+14)continue;C.push([X,y-.12,Z,lerp(8,14.5,b*.7+o*.3),c>.62?1:0,t*6.28,b])}
   CA=await agacKur(G,C,ara);
   const KU=11,E={r:.17,J:11300,E:2600,ks:1.05,kl:1.08,kut:'agacKut',kes:1.5/KU*11,ox:0,yc:4.2,yr:['#2f4a2a','#3c5a33','#26401f'],kirildi:n=>CA.goster(n.ci,0),ek:{geri:n=>CA.goster(n.ci,1)}};
   for(const t of[0,1]){const ad='cam'+t,g=camTepe(t,KU,1.5);agacTur(ad,[],5.5,360,{...E,ust:ad+'Ust'});ustTur(ad+'Ust',[{geo:g.geo,mat:g.mat,kat:0,renkli:0}],{hx:.3,hy:3.6,hz:.3,oy:3.6,agir:3.2,m:190,yy:3,yr:E.yr,nok:nk(3.2,hal(.14,0,3),hal(1.5,1.4,6),hal(.9,4.6,5),[0,9.2,0])});havuzKur(ad+'Ust',4)}
   C.forEach((a,i)=>{const d=min(P1.yakin(a[0],a[2],q1).u,P2.yakin(a[0],a[2],q2).u);if(d>70)return;nesneEkle('cam'+a[4],[[a[0],a[1],a[2],a[5],a[3]/KU]])[0].ci=i})}
  G.traverse(o=>{if(o.isMesh){o.updateMatrix();o.updateMatrixWorld()}});sc.add(G);
  /* küçük harita resmi: 1 m = 1 nokta */
  KIR.harita={x:200,z:-300,w:640,h:560,c:cvs(640,560,c=>{c.fillStyle='#4a6a4a';c.fillRect(0,0,640,560);c.translate(-200,300);for(let z=-300;z<260;z+=5)for(let x=215;x<840;x+=5){const h=kare(x+2,z+2),e=kare(x-3,z+2)-h;P1.yakin(x+2,z+2,q1);const r=renkR(x+2,z+2,h,q1.u),k=1+clamp(e*.12,-.25,.25);c.fillStyle=KIR.zemin(x+2,z+2)==='su'?'#3f86a4':`rgb(${min(230,70*r[0]*k)|0},${min(220,102*r[1]*k)|0},${min(200,66*r[2]*k)|0})`;c.fillRect(x,z,5.2,5.2)}
    c.lineJoin=c.lineCap='round';const yol=(P,L)=>{for(const [r,l] of L){c.strokeStyle=r;c.lineWidth=l;c.beginPath();for(let i=0;i<P.N;i++)c[i?'lineTo':'moveTo'](P.PX[i],P.PZ[i]);c.stroke()}};yol(P2,[['#b89a68',7]]);yol(P1,[['#e9e4d8',16],['#3c4250',12.4]]);c.fillStyle='#b8674a';for(const b of dolu)if(b.g>4)c.fillRect(b.x-4,b.z-4,8,8)})};
  void GEC;void kirYol;return G}
/* gece köy lambalarının yere düşen ışığı: arazinin biçimini izleyen yumuşak bir halka */
const havuzL=[];let hvM=null;const lambaIsik=(n,x,z)=>{hvM??=new T.ShaderMaterial({uniforms:{uNight:U.uNight},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uNight;varying vec2 v;void main(){float r=dot(v,v),a=max(0.,1.-r);gl_FragColor=vec4(vec3(1.,.66,.3)*uNight*(.2*a*a+.13*exp(-r*9.)),1.);}'});
  const g=new T.PlaneGeometry(19,19,14,14).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)+x,Z=p.getZ(i)+z;p.setXYZ(i,X,KIR.y(X,Z)+.05,Z)}g.computeBoundingSphere();const m=new T.Mesh(g,hvM);m.layers.set(3);m.renderOrder=4;m.visible=false;sc.add(m);havuzL.push([m,n])};
/* şehrin ıslak yollarını yansıtan ikinci çizim kırda gerekmez: düzlem yukarı alınınca atlanır */
export function cevreTik(dt,cam){if(!CA)return;yansiY.value=U.uCar.value.x>290?1e4:0;for(const [m,n] of havuzL)m.visible=U.uNight.value>.03&&!n.sak;CA.tik(cam);if(dt)telTik(dt)}
export const cevreOzet=()=>({tel:telL.length,cam:CA?.n});
export const _telL=telL;
