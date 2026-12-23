/* Kayıp Albüm – enkaz: cam küpleri, katı kıymıklar, yaprak/kâğıt/konfeti (gerçek 3B parçalar) ve sokakta kuş, uçuşan yaprak */
import {T,PI,clamp,lerp,sc,U,cam,mal,kalite,tohum,rr} from './cekirdek.js';
import {zeminY,kutular} from './sehir.js';
const R=(a,b)=>a+Math.random()*(b-a);
/* Parça havuzu: konum, hız, dönme işlemcide; duran parça uyur, süresi dolunca küçülüp kaybolur.
   Boyutlar metre: sx en, sy kalınlık, sz boy; e sekme, can saniye */
class Parca{
  constructor(n,g,m,yap){this.n=n;this.i=-1;this.yap=yap;const F=k=>new Float32Array(n*k);this.can=F(1);this.p=F(3);this.v=F(3);this.q=F(4);this.w=F(3);this.s=F(3);this.gy=F(1);this.e=F(1);this.don=F(1);this.agir=F(1);this.yas=F(1);this.uyku=new Uint8Array(n);this.ev=new Uint8Array(n);this.canli=0;this.ust=0;
    this.ek=new T.InstancedBufferAttribute(F(4),4);g.setAttribute('aE',this.ek);const o=this.o=new T.InstancedMesh(g,m,n);o.instanceMatrix.array.fill(0);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor=new T.InstancedBufferAttribute(F(3).fill(1),3);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.layers.set(3);o.count=1;sc.add(o);this.M=o.instanceMatrix.array;this.kir=1}
  at(x,y,z,vx,vy,vz,c,o){let i=this.i,k=0;do{i=(i+1)%this.n;k++}while(this.ev[i]&&k<this.n);this.i=i;const j=i*3,q=i*4;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;let a=R(-1,1),b=R(-1,1),d=R(-1,1),w=R(-1,1),L=1/Math.hypot(a,b,d,w);this.q[q]=a*L;this.q[q+1]=b*L;this.q[q+2]=d*L;this.q[q+3]=w*L;
    const W=this.yap?o.don:R(8,26);this.w[j]=R(-W,W);this.w[j+1]=R(-W,W);this.w[j+2]=R(-W,W);const s=o.boy;this.s[j]=o.sx??s*R(.6,.8);this.s[j+1]=o.sy??s;this.s[j+2]=o.sz??s;this.e[i]=o.e??.3;this.can[i]=o.can??11;this.uyku[i]=0;this.gy[i]=zeminY(x,z);this.don[i]=o.don||0;this.agir[i]=o.agir||(o.ince?.35:1);this.yas[i]=R(0,7);this.ev[i]=o.ev||0;
    this.o.instanceColor.array.set(c,j);this.ek.array[q]=o.r??.3;this.ek.array[q+1]=o.m??0;this.ek.array[q+2]=o.sekil??0;this.ek.array[q+3]=Math.random();this.kir=1;if(!this.canli){this.canli=1}return i}
  mat(i,k){const j=i*3,q=i*4,o=i*16,M=this.M,a=this.q[q],b=this.q[q+1],c=this.q[q+2],d=this.q[q+3],X=this.s[j]*k,Y=this.s[j+1]*k,Z=this.s[j+2]*k;M[o]=(1-2*(b*b+c*c))*X;M[o+1]=2*(a*b+c*d)*X;M[o+2]=2*(a*c-b*d)*X;M[o+4]=2*(a*b-c*d)*Y;M[o+5]=(1-2*(a*a+c*c))*Y;M[o+6]=2*(b*c+a*d)*Y;M[o+8]=2*(a*c+b*d)*Z;M[o+9]=2*(b*c-a*d)*Z;M[o+10]=(1-2*(a*a+b*b))*Z;M[o+12]=this.p[j];M[o+13]=this.p[j+1];M[o+14]=this.p[j+2];M[o+15]=1}
  /* parçayı düz yatır: ince ekseni yukarı bakacak biçimde yavaşça döndür */
  yatir(i,k){const q=i*4,Q=this.q,a=Q[q],b=Q[q+1],c=Q[q+2],d=Q[q+3];let ux=2*(a*b-c*d),uy=1-2*(a*a+c*c),uz=2*(b*c+a*d);const s=uy<0?-1:1;ux*=s;uy*=s;uz*=s;// ekseni (0,s,0)'a götüren dönme
    let x=-uz*k*.5,z=ux*k*.5,w=1,L=1/Math.hypot(x,z,w);x*=L;z*=L;w*=L;const n0=w*a+x*d-z*b,n1=w*b+z*a-x*c,n2=w*c+x*b+z*d,n3=w*d-x*a-z*c;L=1/Math.hypot(n0,n1,n2,n3);Q[q]=n0*L;Q[q+1]=n1*L;Q[q+2]=n2*L;Q[q+3]=n3*L;return uy}
  tik(dt){if(!this.canli&&!this.kir){this.o.visible=false;return}const {p,v,w,q:Q,s,gy,yap}=this,T0=U.uT.value;let ust=-1,oyn=0;
    for(let i=0;i<this.n;i++){if(this.can[i]<=0)continue;ust=i;const j=i*3;if(!this.ev[i])this.can[i]-=dt;const c=this.can[i];if(c<=0){this.mat(i,0);oyn=1;continue}
      if(this.uyku[i]===2){if(c<1.2){this.mat(i,c/1.2);oyn=1}continue}oyn=1;const h=yap?.012:Math.min(s[j+1],s[j])*.5;
      if(this.uyku[i]===1){const u=this.yatir(i,Math.min(1,dt*11));p[j+1]+=(gy[i]+h-p[j+1])*Math.min(1,dt*14);if(u>.9994){this.uyku[i]=2;p[j+1]=gy[i]+h}this.mat(i,Math.min(1,c/1.2));continue}
      if(yap){// yaprak ve kâğıt: süzülerek, yalpalayarak düşer
        const a=this.agir[i],f=Math.exp(-dt*2.1),t=(this.yas[i]+=dt)*(1+this.don[i]*.35),d=i*1.7;v[j]=v[j]*f+Math.sin(t*1.9+d)*dt*5.2*a+dt*.5;v[j+2]=v[j+2]*f+Math.cos(t*1.6+d*1.3)*dt*5.2*a;const vt=-(1+.75*a)*(.75+.45*Math.sin(t*3.1+d));v[j+1]+=(vt-v[j+1])*(1-Math.exp(-dt*(v[j+1]>0?2.2:3.4)))}
      else{const f=Math.exp(-dt*(.18/this.agir[i]*.35+.05));v[j]*=f;v[j+2]*=f;v[j+1]=v[j+1]*f-9.81*dt*(this.agir[i]<1?.75:1)}
      p[j]+=v[j]*dt;p[j+1]+=v[j+1]*dt;p[j+2]+=v[j+2]*dt;
      {const k=i*4,a=Q[k],b=Q[k+1],c2=Q[k+2],d=Q[k+3],x=w[j]*dt*.5,y=w[j+1]*dt*.5,z=w[j+2]*dt*.5;let n0=a+x*d+y*c2-z*b,n1=b+y*d+z*a-x*c2,n2=c2+z*d+x*b-y*a,n3=d-x*a-y*b-z*c2;const L=1/Math.hypot(n0,n1,n2,n3);Q[k]=n0*L;Q[k+1]=n1*L;Q[k+2]=n2*L;Q[k+3]=n3*L}
      if(p[j+1]<gy[i]+.7){gy[i]=zeminY(p[j],p[j+2]);if(p[j+1]<gy[i]+h){p[j+1]=gy[i]+h;const g=-v[j+1];if(yap){const f=Math.exp(-dt*7);v[j]*=f;v[j+2]*=f;v[j+1]=0;w[j]*=.8;w[j+1]*=.96;w[j+2]*=.8;if(Math.hypot(v[j],v[j+2])<.35)this.uyku[i]=1;else this.yatir(i,Math.min(1,dt*6))}
          else if(g>.55){v[j+1]=g*this.e[i]*R(.6,1.25);const f=R(.5,.78);v[j]=v[j]*f+R(-.3,.3)*g*.3;v[j+2]=v[j+2]*f+R(-.3,.3)*g*.3;const W=clamp(g*5,3,20);w[j]=w[j]*.35+R(-W,W);w[j+1]=w[j+1]*.5+R(-W,W)*.6;w[j+2]=w[j+2]*.35+R(-W,W)}
          else{v[j+1]=0;const f=Math.exp(-dt*6.5);v[j]*=f;v[j+2]*=f;w[j]*=.7;w[j+1]*=.95;w[j+2]*=.7;this.yatir(i,Math.min(1,dt*9));if(v[j]*v[j]+v[j+2]*v[j+2]<.02)this.uyku[i]=1}}}
      this.mat(i,Math.min(1,c/1.2))}
    this.canli=ust>=0?1:0;const o=this.o,n=ust+1;o.visible=n>0;o.count=Math.max(1,n);
    if(oyn||this.kir){const u=(a,k)=>{a.clearUpdateRanges();a.addUpdateRange(0,Math.max(1,n)*k);a.needsUpdate=true};u(o.instanceMatrix,16);if(this.kir){u(o.instanceColor,3);u(this.ek,4);this.kir=0}}}
}
/* düzensiz çok yüzlü: köşeleri oynatılmış kutu, düz yüzeyli */
const kirik=(j,t)=>{tohum(t);const g=new T.BoxGeometry(1,1,1),p=g.attributes.position,K={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].join();const d=K[k]=K[k]||[rr(-j,j),rr(-j,j)*.4,rr(-j,j)];p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2])}const q=g.toNonIndexed();q.deleteAttribute('uv');q.computeVertexNormals();return q};
const EV='attribute vec4 aE;varying vec4 vE;varying vec3 vP;',EF='varying vec4 vE;varying vec3 vP;';
/* temperli cam: soluk yeşil küpler, güneşi yakalayınca çakar; gece lamba ve far ışığıyla */
const camM=mal({color:'#fff',roughness:.09,metalness:0,envMapIntensity:1.7},{vh:EV,v:'vE=aE;vP=position;',fh:EF,alb:'diffuseColor.rgb=mix(diffuseColor.rgb*.05,vec3(.5,.78,.72),pow(max(max(abs(vP.x),abs(vP.y)),abs(vP.z))*2.,12.)*.22);',
  li:`{vec3 nR=inverseTransformDirection(normal,viewMatrix);vec3 r=reflect(wV,nR),kr=refract(wV,nR,.66);kr.xz+=(vP.xz-.1)*.9;kr.y+=vP.y*1.1+(vE.w-.5)*.5;vec3 ic=mix(mix(uMid*.05,uHor*.2,.5)*(1.-uNight*.7)+lmap(wP)*.05,mix(uHor,uMid,.5)*vec3(.72,.95,.9)*(.75-.5*uNight),smoothstep(-.35,.45,kr.y));reflectedLight.directDiffuse+=ic;float g=pow(max(dot(r,uSunD),0.),26.);float t=pow(max(dot(normalize(kr),uSunD),0.),14.);reflectedLight.directSpecular+=uSunC*(g*7.+t*1.6)*(1.-uNight*.8);
 float q=h11(vE.w*97.+floor(dot(wV,vec3(31.,17.,23.))*9.));reflectedLight.directSpecular+=lmap(wP)*(.05+.16*smoothstep(-.2,.9,kr.y)+2.6*step(.93,q)*step(-.2,nR.y));}`});
const kiyM=mal({color:'#fff',roughness:.5,metalness:0},{vh:EV,v:'vE=aE;vP=position;',fh:EF,alb:'diffuseColor.rgb*=.8+.35*h11(vE.w*51.)*step(.5,vE.x)+.1;',ro:'roughnessFactor=vE.x;',me:'metalnessFactor=vE.y;'});
/* yaprak ve kâğıt aynı ağ: aE.z 0 kâğıt/konfeti (köşesi kıvrık dikdörtgen), 1 yaprak (sivri uçlu, orta damardan katlı) */
const yapG=(()=>{const g=new T.BufferGeometry,p=[],l=[],n=[],ix=[],K=6;for(let i=0;i<K;i++){const t=i/(K-1),z=t-.5,w=Math.pow(Math.sin(PI*Math.min(.985,Math.max(.03,.06+t*.92))),.85)*(.42-.12*t);for(const s of[-1,0,1]){p.push(s*.5,.05*Math.sin(t*5+s)+.13*Math.max(0,t-.6)*(1+s),z);l.push(s*w,.16*Math.abs(s)*w+.22*z*z,z*1.25);n.push(-s*.3,1,-.35*z)}if(i)for(let k=0;k<2;k++){const a=(i-1)*3+k,b=i*3+k;ix.push(a,b,a+1,a+1,b,b+1)}}g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('aL',new T.BufferAttribute(new Float32Array(l),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));g.setIndex(ix);return g})();
const yapM=mal({color:'#fff',roughness:.72,side:T.DoubleSide},{vh:EV+'attribute vec3 aL;',v:'vE=aE;transformed=mix(position,aL,aE.z);vP=transformed;',fh:EF,alb:'diffuseColor.rgb*=mix(1.,.72+.7*abs(vP.x)+.28*step(.5,vE.w)*sin(vP.z*9.),vE.z);diffuseColor.rgb*=1.-.4*vE.z*smoothstep(.03,.0,abs(vP.x));',
  li:'reflectedLight.directDiffuse+=uSunC*diffuseColor.rgb*max(dot(-nW*(gl_FrontFacing?1.:-1.),uSunD),0.)*.55*(1.-uNight*.8);'});
export const camS=new Parca(640,kirik(.13,3),camM),kiymikS=new Parca(420,kirik(.2,5),kiyM),yaprakS=new Parca(1000,yapG,yapM,1);
export const enkazTik=dt=>{camS.tik(dt);kiymikS.tik(dt);yaprakS.tik(dt)};

/* ---------- sokakta uçuşan yaprak ve kâğıtlar: araba geçince havalanır ---------- */
const YN=230,cev=[],RK=[[.36,.17,.045],[.42,.25,.055],[.25,.1,.03],[.17,.21,.05],[.3,.19,.08],[.2,.12,.05],[.33,.13,.04],[.46,.44,.4]];let cz=0,eX=0,eZ=0;
const acik=(x,z,p=.3)=>{for(const b of kutular)if(x>b[0]-p&&x<b[2]+p&&z>b[1]-p&&z<b[3]+p)return 0;return 1};
const yerSec=(x,z,uz)=>{for(let k=0;k<12;k++){const a=R(0,6.28),r=R(uz?32:4,50),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(X<-196||X>196||Math.abs(Z)>200)continue;const b=(q)=>Math.abs(((q+180)%72+72)%72-36),e=Math.min(36-b(X),36-b(Z));if(X>-185&&(e<5||e>12.5)||!acik(X,Z))continue;return[X,Z]}return null};// yol kenarı ve kaldırım
let kume=null,kn=0,isin=1;
function yaprakKoy(i,uz){if(!kume||kn--<0){kume=yerSec(U.uCar.value.x,U.uCar.value.z,uz);kn=R(3,15)|0}if(!kume)return;const q=[kume[0]+R(-1,1)*R(0,1.6),kume[1]+R(-1,1)*R(0,2.6)];if(!acik(q[0],q[1],.05))return;const c=RK[Math.floor(R(0,8))],kg=c[2]>.3,k=yaprakS.at(q[0],zeminY(q[0],q[1])+.02,q[1],0,0,0,c.map(v=>v*R(.7,1.2)),{boy:kg?R(.1,.19):R(.07,.135),sekil:kg?0:1,don:R(2,6),ev:1,can:9});yaprakS.uyku[k]=1;cev[i]=k}
/* ---------- güvercinler: yerde gezinir, araba yaklaşınca havalanır ---------- */
const KN=42,kus=[];let kusO;
{const g=new T.BufferGeometry,P=[],N=[],C=[],W=[],uc=(a,b,c,r,w)=>{const u=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3().subVectors(new T.Vector3(...c),new T.Vector3(...a))).normalize();for(const q of[a,b,c]){P.push(...q);N.push(u.x,u.y,u.z);C.push(...r);W.push(w)}};
  // gövde: kuyruktan gagaya halkalar [z, yükseklik, en, boy, renk]; yumuşak normal
  const gr=[.17,.18,.21],kr=[.24,.25,.28],mr=[.05,.1,.09],mo=[.1,.07,.12],ka=[.06,.07,.08],hal=[[-.15,.128,.014,.008,gr],[-.1,.128,.034,.024,gr],[-.04,.127,.05,.043,kr],[.02,.128,.056,.052,kr],[.07,.138,.05,.05,mo],[.1,.158,.035,.038,mr],[.115,.185,.025,.03,mr],[.13,.205,.024,.025,ka],[.15,.21,.019,.019,ka],[.165,.206,.009,.009,ka],[.19,.2,.001,.001,[.03,.03,.03]]],K=9,nk=(i,k)=>{const [z,y,a,b]=hal[i],t=k/K*2*PI;return[Math.cos(t)*a,y+Math.sin(t)*b,z]},nn=(i,k)=>{const t=k/K*2*PI,h=hal[i],o=hal[Math.max(0,i-1)],u=hal[Math.min(10,i+1)],e=-(u[2]-o[2])/Math.max(.02,u[0]-o[0]),q=new T.Vector3(Math.cos(t)/h[2],Math.sin(t)/h[3],0).normalize();return q.setZ(e).normalize()};
  for(let i=0;i<10;i++)for(let k=0;k<K;k++)for(const [a,b] of[[i,k],[i,k+1],[i+1,k],[i,k+1],[i+1,k+1],[i+1,k]]){const q=nk(a,b),n=nn(a,b);P.push(...q);N.push(n.x,n.y,n.z);C.push(...hal[a][4]);W.push(0)}
  // kuyruk, bacaklar, kanatlar (uçta koyu, üstte iki koyu çizgi)
  uc([-.025,.13,-.12],[.025,.13,-.12],[.04,.118,-.235],[.13,.14,.16],0);uc([-.025,.13,-.12],[.04,.118,-.235],[-.04,.118,-.235],[.07,.075,.09],0);
  for(const s of[1,-1]){const x=.018*s;uc([x-.004,0,.015],[x+.004,0,.015],[x,.085,.005],[.35,.09,.07],0);uc([x-.012,.002,.035],[x+.012,.002,.035],[x,.004,-.005],[.35,.09,.07],0);
    const o=[[.035*s,.152,.075],[.035*s,.15,-.06],[.17*s,.155,.085],[.17*s,.15,-.08],[.34*s,.15,-.045]],y=(a,b,c,r)=>s>0?uc(a,b,c,r,s):uc(a,c,b,r,s);y(o[0],o[2],o[1],[.27,.28,.31]);y(o[1],o[2],o[3],[.09,.095,.11]);y(o[2],o[4],o[3],[.07,.075,.09])}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));g.setAttribute('aW',new T.BufferAttribute(new Float32Array(W),1));const f=new T.InstancedBufferAttribute(new Float32Array(KN*2),2);f.setUsage(T.DynamicDrawUsage);g.setAttribute('aF',f);
  const m=mal({vertexColors:true,roughness:.75,side:T.DoubleSide},{vh:'attribute float aW;attribute vec2 aF;',v:`if(aW!=0.){float s=sign(aW),d=max(abs(transformed.x)-.035,0.),a=aF.y*(aF.x*(1.+d*1.6)+.12);vec2 q=vec2(cos(a),sin(a))*d;transformed.x=s*(.035+mix(d*.12,q.x,aF.y));transformed.y=mix(.17-d*.17,.15+q.y,aF.y);transformed.z-=(1.-aF.y)*d*.45;}`});
  kusO=new T.InstancedMesh(g,m,KN);kusO.instanceMatrix.array.fill(0);kusO.instanceMatrix.setUsage(T.DynamicDrawUsage);kusO.instanceColor=new T.InstancedBufferAttribute(new Float32Array(KN*3).fill(1),3);for(let i=0;i<KN;i++){const t=R(.75,1.25);kusO.instanceColor.array.set(Math.random()<.1?[3.2,3.1,3]:[t,t,t],i*3)}kusO.frustumCulled=false;kusO.castShadow=true;kusO.receiveShadow=true;kusO.layers.set(3);kusO.count=1;sc.add(kusO);kusO.userData.f=f}
/* sürü yerleri: meydan, park, kordon, kaldırım köşeleri */
const SURU=[[-192.6,-50],[-192.4,6],[-192.8,66],[-192.5,124],[14,8],[-12,10],[4,-14],[-62,-8],[-50,26],[98.4,24],[-97.9,-54],[-25.9,60],[26,-84],[117.9,-60]];let sr=[];
const suruKoy=()=>{const X=U.uCar.value.x,Z=U.uCar.value.z,L=SURU.map((s,i)=>[(s[0]-X)**2+(s[1]-Z)**2,i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(a=>a[1]);for(let k=0;k<3;k++){const y=L[k];if(sr.includes(y))continue;const b=sr.findIndex(s=>s===undefined||!L.includes(s)),j=b<0?sr.length:b;if(j>2)continue;
  // görünen sürü yer değiştirmesin
  if(sr[j]!==undefined&&kus.slice(j*14,j*14+14).some(q=>q&&q.uc>0&&q.y<30))continue;sr[j]=y;for(let i=0;i<14;i++){let x,z,q=0;do{const a=R(0,6.28),r=Math.sqrt(Math.random())*3.6;x=SURU[y][0]+Math.cos(a)*r*(SURU[y][0]<-180?.6:Math.abs(SURU[y][0])<20?1:.3);z=SURU[y][1]+Math.sin(a)*r}while(!acik(x,z)&&++q<20);kus[j*14+i]={x,z,y:zeminY(x,z),h:R(0,6.28),uc:0,t:R(0,4),f:R(0,6),vx:0,vy:0,vz:0,ev:[x,z],ac:0,bas:0}}}};
const m4=new T.Matrix4,qq=new T.Quaternion,ee=new T.Euler,vv=new T.Vector3,v1=new T.Vector3(1.2,1.2,1.2);
export const kuslar=kus;
/* her kare: çevredeki yaprak, kâğıt ve kuşlar arabaya tepki verir */
export function cevreTik(dt){const c=U.uCar.value,vx=(c.x-eX)/Math.max(dt,.001),vz=(c.z-eZ)/Math.max(dt,.001);let hz=Math.hypot(vx,vz);if(hz>90){hz=0;isin=1;cz=0}eX=c.x;eZ=c.z;
  const say=[0,90,160,YN][kalite.ad]??YN;cz-=dt;if(cz<0){cz=.25;for(let i=0;i<YN;i++){const k=cev[i];if(k===undefined){if(i<say)yaprakKoy(i,0);continue}const x=yaprakS.p[k*3]-c.x,z=yaprakS.p[k*3+2]-c.z;if(i>=say||x*x+z*z>58*58){yaprakS.ev[k]=0;yaprakS.can[k]=.001;cev[i]=undefined;if(i<say)yaprakKoy(i,!isin)}}isin=0;suruKoy()}
  // esinti: arada bir yaprak kıpırdar; araba geçince ardındaki hava kaldırır
  for(const k of cev){if(k===undefined)continue;const j=k*3,x=yaprakS.p[j]-c.x,z=yaprakS.p[j+2]-c.z,d=x*x+z*z;const r=hz>7&&d<(2.2+hz*.05)**2,e=!r&&yaprakS.uyku[k]===2&&Math.random()<dt*.05;if(r&&(yaprakS.uyku[k]||Math.random()<dt*6)||e){yaprakS.uyku[k]=0;const g=r?clamp(hz/26,.35,1.5):.3,L=Math.sqrt(d)||1;yaprakS.v[j]+=(r?vx*.22+x/L*2.2:1.1)*g+R(-1,1)*g;yaprakS.v[j+2]+=(r?vz*.22+z/L*2.2:.3)*g+R(-1,1)*g;yaprakS.v[j+1]=R(1.4,4.2)*g;for(let q=0;q<3;q++)yaprakS.w[j+q]=R(-9,9)}}
  // kuşlar
  let n=0;const f=kusO.userData.f;for(let i=0;i<kus.length;i++){const b=kus[i];if(!b)continue;const dx=b.x-c.x,dz=b.z-c.z,d=dx*dx+dz*dz;
    if(b.uc===0){b.t-=dt;if(d<(5+hz*.42)**2&&hz>2.5||d<9){b.uc=.001+0;b.gec=R(0,.35)+Math.sqrt(d)*.012;const a=Math.atan2(dx,dz)+R(-.7,.7),v=R(4,7);b.vx=Math.sin(a)*v;b.vz=Math.cos(a)*v;b.vy=R(3.4,5.4);b.don=R(-.5,.5)}
      else if(b.t<0){b.t=R(.4,3);b.yu=Math.random()<.5?R(.25,.6):0;if(b.yu){const e=Math.hypot(b.x-b.ev[0],b.z-b.ev[1])>1.6;b.h=e?Math.atan2(b.ev[0]-b.x,b.ev[1]-b.z):b.h+R(-1.6,1.6)}else b.bas=Math.random()<.6?R(.5,1.4):0}
      if(b.yu){b.x+=Math.sin(b.h)*b.yu*dt;b.z+=Math.cos(b.h)*b.yu*dt;b.y=zeminY(b.x,b.z)}if(b.bas>0)b.bas-=dt}
    else if(b.gec>0)b.gec-=dt;
    else{b.uc+=dt;b.ac=Math.min(1,b.ac+dt*9);const L=Math.hypot(b.vx,b.vz),a=b.don*dt,s=Math.sin(a),k=Math.cos(a),X=b.vx*k+b.vz*s,H=Math.min(11,L+dt*4)/(L||1);b.vz=(b.vz*k-b.vx*s)*H;b.vx=X*H;b.vy=lerp(b.vy,b.y>16?.4:2.6,Math.min(1,dt*.8));b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.h=Math.atan2(b.vx,b.vz);b.f+=dt*(b.uc<1.6?52:38);
      if(b.uc>9&&d>45*45||b.uc>16){// uzaklaştı: yerine geri konar (kimse görmezken)
        if((b.ev[0]-c.x)**2+(b.ev[1]-c.z)**2>50*50){b.uc=0;b.ac=0;b.x=b.ev[0];b.z=b.ev[1];b.y=zeminY(b.x,b.z);b.t=R(0,3)}else b.uc=9}}
    const yk=b.uc>0&&b.ac>0,T0=b.uc===0&&b.yu?Math.sin(b.f+=dt*13)*.05:0;ee.set(b.uc===0?(b.bas>0?.55+.22*Math.sin(b.bas*19):T0):yk?-.35*clamp(b.vy/4,-1,1):0,b.h,0,'YXZ');m4.compose(vv.set(b.x,b.y,b.z),qq.setFromEuler(ee),v1);m4.toArray(kusO.instanceMatrix.array,n*16);f.array[n*2]=Math.sin(b.f)*1.05;f.array[n*2+1]=b.ac;n++}
  if(kalite.ad===0)n=0;kusO.visible=n>0;kusO.count=Math.max(1,n);if(n){kusO.instanceMatrix.needsUpdate=true;f.needsUpdate=true}}
