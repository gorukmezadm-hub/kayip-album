/* Kayıp Albüm – yedek yayalar (eski, koddan üretilen insanlar). Gerçek insan modelleri inmezse insan.js bunu yükler. */
import {T,PI,clamp,tohum,rnd,rr,pick,mal,sc,U} from './cekirdek.js';
import {Yigin,BC,BH,KY,OZEL,ISKELE,zeminY} from './sehir.js';
import {loft} from './araba.js';

/* ---------- gövde: aB = [kemik, bölge] ---------- */
// kemik: 0 gövde, 1-2 sol bacak, 3-4 sağ bacak, 5-6 sol kol, 7-8 sağ kol, 9 baş
// bölge: 0 ten, 1 saç, 2 üst, 3 alt, 4 ayakkabı, 5 uzun saç, 7-8 yılbaşı şapkası, 9 kol ucu
const G=new Yigin({aB:2}),W=[1,1,1];
const parca=(K,kem,bol,n=5,m=9)=>{const y=new Yigin();loft(y,K.map(([h,x,z,a,b,q])=>[h,x,-z,a,b,q||2.2]),{n,m,k0:W,k1:W});G.geo(y.yapGeo().rotateX(-PI/2),W,0,0,0,0,0,0,{aB:[kem,bol]})};
const top=(x,y,z,a,b,c,kem,bol,sx=10,sy=7,f)=>{const g=new T.SphereGeometry(1,sx,sy);if(f){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i),p.getY(i),p.getZ(i)))}g.scale(a,b,c);G.geo(g,W,x,y,z,0,0,0,{aB:[kem,bol]})};
parca([[.8,0,0,.12,.095],[.88,0,0,.158,.11,2.5],[.97,0,0,.145,.1,2.5]],0,3,3,14);
parca([[.93,0,0,.169,.12,2.5],[1.08,0,.004,.155,.11,2.5],[1.25,0,.008,.178,.12,2.5],[1.36,0,.002,.194,.106,2.4],[1.425,0,-.002,.15,.085,2.2],[1.47,0,-.006,.07,.062]],0,2,9,16);
parca([[1.42,0,-.004,.052,.054],[1.55,0,.008,.046,.05]],0,0,2,9);
top(0,1.63,.004,.083,.114,.1,9,0,16,12,(x,y,z)=>[x*(y<0?1-.24*y*y:1),y,z*(y<0?1-.1*y*y:1)+(y<-.2?.05:0)]);
top(0,1.618,.103,.013,.021,.018,9,0,7,5);for(const s of[-1,1])top(s*.083,1.624,-.006,.013,.028,.02,9,0,6,5);
top(0,1.647,-.013,.094,.121,.112,9,1,16,11,(x,y,z)=>z>.22&&y<.4||y<-.35?[x*.8,y*.8,z*.8]:[x,y,z]);
parca([[1.7,0,-.045,.082,.066],[1.52,0,-.07,.1,.052],[1.36,0,-.075,.085,.03]],9,5,5,10);
parca([[1.665,0,-.008,.103,.12],[1.7,0,-.01,.106,.122],[1.735,0,-.012,.1,.116]],9,8,2,12);parca([[1.72,0,-.012,.098,.112],[1.82,0,-.03,.07,.08],[1.9,0,-.075,.035,.04],[1.92,0,-.12,.012,.014]],9,7,5,11);top(0,1.915,-.135,.028,.028,.028,9,8,8,6);
for(const s of[1,-1]){const b=s>0?1:3,k=s>0?5:7;
  parca([[.93,s*.09,0,.09,.1],[.7,s*.1,.002,.082,.09],[.48,s*.1,0,.06,.066]],b,3,4,9);
  parca([[.51,s*.1,0,.06,.066],[.33,s*.1,-.01,.058,.066],[.085,s*.1,-.004,.05,.056]],b+1,3,4,9);
  top(s*.1,.052,.038,.05,.05,.135,b+1,4,9,6,(x,y,z)=>[x,Math.max(y,-.85),z]);
  parca([[1.415,s*.17,0,.035,.045],[1.36,s*.198,0,.05,.058],[1.24,s*.222,0,.048,.053],[1.11,s*.236,0,.042,.046]],k,2,5,9);
  parca([[1.13,s*.236,0,.043,.046],[.99,s*.242,.002,.038,.041],[.87,s*.245,.004,.028,.031]],k+1,9,4,8);
  top(s*.246,.815,.008,.027,.056,.04,k+1,0,8,6)}
const geo=(()=>{const g=G.yapGeo();g.deleteAttribute('uv');g.deleteAttribute('color');return g})();
const ENC=190,iAd={iA:4,iK:4,iS:3,iH:3,iT:3,iB:3},iD={};for(const k in iAd){const a=new T.InstancedBufferAttribute(new Float32Array(ENC*iAd[k]),iAd[k]);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(k,a);iD[k]=a}
const insM=mal({roughness:.78},{vh:`attribute vec2 aB;attribute vec4 iA,iK;attribute vec3 iS,iH,iT,iB;varying vec3 vR,vL;varying vec2 vB;vec3 gN;
void dx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+o;n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);}
void dz(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+o;n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);}
void iskelet(inout vec3 p,inout vec3 n){float b=aB.x,r=aB.y,f=iA.x,g=iA.y,z=iA.z,t=uT*6.+iA.x*3.;
 if((r>4.5&&r<5.5&&iK.x<.5)||(r>6.5&&r<8.5&&iK.z<.5)){p=vec3(0.,1.6,0.);return;}
 if(b>8.5){float k=iA.w>.5?1.34:1.;p=(p-vec3(0.,1.5,0.))*k+vec3(0.,1.5,0.);dx(p,n,vec3(0.,1.5,0.),sin(uT*.7+iK.y*9.)*.05);p.x+=0.;}
 else if(b>4.5){float s=b<6.5?1.:-1.,q=f+(s>0.?0.:3.1416),a=sin(q)*.52*g,e=-.18-.42*min(g,1.4);vec3 om=vec3(s*.2,1.385,0.),di=vec3(s*.236,1.12,0.);bool uc=mod(b,2.)<.5;
  if(z>.5&&z<1.5&&s<0.){a=-2.72;e=-.25;if(uc)dz(p,n,di,sin(t*1.25)*.42);}else if(z>1.5&&z<2.5){a=-2.75+.22*sin(t+s);e=-.35-.3*sin(t*1.1+s);}else if(z>2.5&&z<3.5&&s<0.){a=-.55;e=-1.75;}
  if(uc)dx(p,n,di,e);dx(p,n,om,a);}
 else if(b>.5){float s=b<2.5?1.:-1.,q=f+(s>0.?0.:3.1416),a=-sin(q)*.6*g,k=g*(.12+.95*max(0.,cos(q+.5)));vec3 ka=vec3(s*.095,.9,0.),di=vec3(s*.1,.49,0.);if(mod(b,2.)<.5)dx(p,n,di,k);dx(p,n,ka,a);}
 if(b<.5||b>4.5)dx(p,n,vec3(0.,.9,0.),g>1.15?.16:.02*g);
 p.y+=(abs(cos(f))*.045-.03)*g;if(z>1.5&&z<2.5)p.y+=abs(sin(t*.75))*.17;}`,
 vn:'vec3 iP=position;iskelet(iP,objectNormal);',v:'transformed=iP;vL=position;vB=aB;{float r=aB.y;vR=r<.5?iS:r<1.5?iH:r<2.5?iT:r<3.5?iB:r<4.5?mix(vec3(.75),vec3(.05),step(.5,fract(iK.y*7.))):r<5.5?iH:r<7.5?vec3(.55,.01,.02):r<8.5?vec3(.85):iK.w>.5?iS:iT;}',
 fh:'varying vec3 vR,vL;varying vec2 vB;float yk(float d,float w){float a=fwidth(d)*.7+.0004;return 1.-smoothstep(w-a,w+a,d);}',
 alb:`{vec3 c=vR;vec4 n=texture2D(uNz,vL.xy*1.7+vL.z);if(vB.y>1.5&&vB.y<3.5||vB.y>8.5)c*=.72+.5*n.g;if(vB.y>.5&&vB.y<1.5||vB.y>4.5&&vB.y<5.5)c*=.6+.8*texture2D(uNz,vec2(vL.x*9.,vL.y*1.2)).r;
if(vB.y<.5&&vB.x>8.5&&vL.z>.03){vec2 q=vec2(abs(vL.x),vL.y);float d=length((q-vec2(.034,1.641))*vec2(1.,.82));c=mix(c,c*.72,yk(d,.02)*.6);c=mix(c,vec3(.8),yk(d,.0135));c=mix(c,vec3(.03,.02,.015),yk(d,.0088));c=mix(c,vec3(.12,.07,.04),yk(length((q-vec2(.036,1.67))*vec2(.42,1.6)),.0085));c=mix(c,vec3(.42,.12,.1),yk(abs(vL.y-1.583-vL.x*vL.x*9.),.0042)*step(q.x,.03));c=mix(c,c*vec3(1.12,.84,.8),.5*exp(-dot((q-vec2(.052,1.605))*42.,(q-vec2(.052,1.605))*42.)));}
diffuseColor.rgb=c;}`});
export const yayaMesh=new T.InstancedMesh(geo,insM,ENC);yayaMesh.count=0;yayaMesh.castShadow=yayaMesh.receiveShadow=true;yayaMesh.frustumCulled=false;yayaMesh.layers.set(3);sc.add(yayaMesh);

/* ---------- yayaların yolları ---------- */
const TEN=['#e8b896','#d9a07c','#f0c8a8','#c78a62','#a86d48','#7c4c30'],SAC=['#1b1310','#2c1c12','#4a2f1c','#6b4526','#a8793f','#8f8a86','#120d0c'],UST=['#d7263d','#1f6f8b','#f4b942','#f5efe6','#2f4858','#5fa777','#e4756d','#3d5a98','#8d5fa8','#20242c','#ff8a5c','#c9c4ba'],ALT=['#26354d','#1d2026','#4d5a68','#8a7a62','#34302e','#6e7f92'];
export const yayalar=[];
const kisi=o=>{const cocuk=o.cocuk??rnd()<.16,c=h=>new T.Color(h);const y={ox:0,oz:0,kac:0,f:rnd()*7,s:0,hiz:0,poz:0,bo:cocuk?rr(.64,.74):rr(.94,1.06),r:rnd(),dd:null,...o,cocuk};const uz=o.uz??rnd()<.42,sap=o.sapka??rnd()<.16;y.d={iK:[uz?1:0,y.r,sap?1:0,rnd()<.45?1:0],iS:c(o.ten||pick(TEN)).toArray(),iH:c(o.sac||pick(SAC)).toArray(),iT:c(o.ust||pick(UST)).toArray(),iB:c(o.alt||pick(ALT)).toArray()};yayalar.push(y);return y};
export const kisiKoy=kisi;
/* köşeleri yuvarlak kare yol */
const kare=(X,Z,r,k=3)=>{const d=2*(r-k),q=PI/2*k,L=4*(d+q),D=[[1,0,0,-1],[0,1,1,0],[-1,0,0,1],[0,-1,-1,0]];return Object.assign(s=>{s=((s%L)+L)%L;const i=Math.floor(s/(d+q)),u=s-i*(d+q),[dx,dz,nx,nz]=D[i],n2=D[(i+1)%4];if(u<d){const a=-r+k+u;return[X+dx*a+nx*r,Z+dz*a+nz*r,Math.atan2(dx,dz)]}const t=(u-d)/k,cx=X+dx*(r-k)+nx*(r-k),cz=Z+dz*(r-k)+nz*(r-k);return[cx+nx*k*Math.cos(t)+n2[2]*k*Math.sin(t),cz+nz*k*Math.cos(t)+n2[3]*k*Math.sin(t),Math.atan2(dx*Math.cos(t)+n2[0]*Math.sin(t),dz*Math.cos(t)+n2[1]*Math.sin(t))]},{L})};
const halka=(X,Z,r)=>Object.assign(s=>{const a=s/r;return[X+Math.cos(a)*r,Z+Math.sin(a)*r,Math.atan2(-Math.sin(a),Math.cos(a))]},{L:2*PI*r});
const duz=(x,z0,z1)=>{const L=z1-z0;return Object.assign(s=>{s=((s%(2*L))+2*L)%(2*L);return s<L?[x,z0+s,0]:[x,z1-(s-L),PI]},{L:2*L})};
const duzX=(z,x0,x1)=>{const L=x1-x0;return Object.assign(s=>{s=((s%(2*L))+2*L)%(2*L);return s<L?[x0+s,z,PI/2]:[x1-(s-L),z,-PI/2]},{L:2*L})};
tohum(3131);
for(let i=0;i<5;i++)for(let j=0;j<5;j++){const oz=OZEL[i+','+j],n=oz==='meydan'?3:oz?3:4;for(let k=0;k<n;k++){const r=k%2?23.55:24.15,y=kare(BC[i],BC[j],r);kisi({yol:y,s:rnd()*y.L,hiz:(k%2?-1:1)*rr(1.05,1.6),blok:oz?null:[BC[i],BC[j]]})}}
for(let k=0;k<11;k++){const y=halka(0,0,k%2?12.2:13.3);kisi({yol:y,s:rnd()*y.L,hiz:(k%2?-1:1)*rr(.7,1.2)})}
for(let k=0;k<20;k++){const y=duz(-193.6+(k%3)*.9,-215,20),y2=duz(-193.6+(k%3)*.9,54,215),q=k%5<3?y:y2;kisi({yol:q,s:rnd()*q.L,hiz:rr(1,1.7)})}
for(let k=0;k<8;k++){const y=duzX(ISKELE.z+(k%2?2.6:-2.7),-282,-203);kisi({yol:y,s:rnd()*y.L,hiz:rr(.8,1.3)})}
/* bir noktada duran grup: yüzleri merkeze ya da verilen yöne bakar */
export function grup(x,z,n,r,o={}){const L=[];for(let i=0;i<n;i++){const a=o.a0!==undefined?o.a0+(i-(n-1)/2)*(o.ar||.5):i/n*2*PI+rr(-.2,.2),q=r*rr(.85,1.12),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;L.push(kisi({x:X,z:Z,h:o.h??Math.atan2(x-X,z-Z),...(o.k||{})}))}return L}
grup(-119.6,-66.4,3,.8);grup(24,-24.5,4,1.1);grup(-24.4,96,3,.9);grup(97,24.5,3,.9);grup(120.6,-122,5,1.2);grup(-206,-60,4,1.3);grup(-210,86,4,1.4);grup(97,120.5,3,1);grup(-120,-46,3,1);grup(12,16.5,3,.9);grup(-13,-17,4,1);
for(let k=0;k<6;k++)kisi({x:122+rr(-1,6),z:6+rr(0,12),h:rnd()*7,cocuk:true,poz:k%2?2:0});

/* ---------- her kare ---------- */
const m=new T.Matrix4,o3=new T.Object3D;let kn=0;
export function yayaTik(dt,A,K,yon){// A: araba {x,z,h,v}, K: kamera konumu, yon: bakış
  const fx=Math.sin(A.h),fz=Math.cos(A.h),hz=Math.abs(A.v),y1=A.v>=0?1:-1;let n=0;
  for(const p of yayalar){if(p.gizli)continue;let x,z,h,v=p.hiz;if(p.yol){if(p.kac<=0)p.s+=v*dt;const q=p.yol(p.s);x=q[0];z=q[1];h=q[2]+(v<0?PI:0)}else{x=p.x;z=p.z;h=p.h}
    const kx=x-K.x,kz=z-K.z,d2=kx*kx+kz*kz;if(d2>21000){p.ox=p.oz=0;continue}
    let X=x+p.ox,Z=z+p.oz,g=p.yol?Math.min(1.1,Math.abs(v)/1.35):0,poz=p.poz;const dx=X-A.x,dz=Z-A.z,il=(dx*fx+dz*fz)*y1,ya=dx*fz-dz*fx,ay=Math.abs(ya),s=ya>=0?1:-1;
    if(p.kac>0)p.kac-=dt;
    if(hz>1.2&&il>-3.6&&il<4+hz*1.05&&ay<2.75){const q=Math.min(7.5,3.4+hz*.2)*dt;p.ox+=fz*s*q;p.oz-=fx*s*q;p.kac=.9;p.kh=Math.atan2(fz*s,-fx*s)}
    if(il>-3.3&&il<3.6&&ay<1.62){p.ox+=fz*s*(1.62-ay);p.oz-=fx*s*(1.62-ay);p.kac=Math.max(p.kac,.6);p.kh=Math.atan2(fz*s,-fx*s)}
    if(p.kac>0){g=p.kac>.35?1.45:0;h=p.kac>.35?p.kh:Math.atan2(A.x-X,A.z-Z)}else if(p.ox||p.oz){const L=Math.hypot(p.ox,p.oz),q=Math.min(L,1.9*dt);p.ox-=p.ox/L*q;p.oz-=p.oz/L*q;if(L<.05)p.ox=p.oz=0;else if(!p.yol){g=.8;h=Math.atan2(-p.ox,-p.oz)}}
    if(p.blok&&(p.ox||p.oz)){X=x+p.ox;Z=z+p.oz;const a=X-p.blok[0],b=Z-p.blok[1],e=22.95;if(Math.abs(a)<e&&Math.abs(b)<e){if(e-Math.abs(a)<e-Math.abs(b))p.ox+=Math.sign(a)*(e-Math.abs(a));else p.oz+=Math.sign(b)*(e-Math.abs(b))}}
    X=x+p.ox;Z=z+p.oz;const da=Math.hypot(X-A.x,Z-A.z);if(p.kac<=0&&!poz&&hz>15&&da<16&&p.r>.45)p.sev=1.6;if(p.sev>0){p.sev-=dt;if(p.kac<=0){poz=p.r>.72?2:1;if(!p.yol)h=Math.atan2(A.x-X,A.z-Z)}}
    if(p.dh===undefined)p.dh=h;let e=h-p.dh;e=Math.atan2(Math.sin(e),Math.cos(e));p.dh+=e*Math.min(1,dt*9);
    p.f+=dt*4.1*(g>1.2?4.6:Math.abs(v)||.9)*(p.cocuk?1.35:1)*(g?1:0);
    if(d2>400&&kx*yon.x+kz*yon.z<0||n>=ENC)continue;
    o3.position.set(X,zeminY(X,Z),Z);o3.rotation.set(0,p.dh,0);o3.scale.setScalar(p.bo);o3.updateMatrix();yayaMesh.instanceMatrix.array.set(o3.matrix.elements,n*16);
    iD.iA.array.set([p.f,g,poz,p.cocuk?1:0],n*4);for(const k in p.d)iD[k].array.set(p.d[k],n*iAd[k]);n++}
  yayaMesh.count=n;yayaMesh.instanceMatrix.needsUpdate=true;for(const k in iD)iD[k].needsUpdate=true;kn=n;return n}

