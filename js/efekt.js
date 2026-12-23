/* Kayıp Albüm – efektler: ışık alan duman, kıvılcım, su, konfeti, havai fişek, kar, lastik izi. Katı parçalar (cam, kıymık, yaprak) enkaz.js'te */
import {T,PI,clamp,lerp,sc,U,cam,ren,ORT,gunes,yari,kalite,indir} from './cekirdek.js';
import {zeminY} from './sehir.js';
import {camS,kiymikS,yaprakS,enkazTik,cevreTik} from './enkaz.js';
import {suSesi} from './ses.js';
const R=(a,b)=>a+Math.random()*(b-a),cc=new T.Color,RB=new Map,rgb=r=>{let c=RB.get(r);if(!c){cc.set(r);RB.set(r,c=[cc.r,cc.g,cc.b])}return c};
/* kaliteye göre tane sayısı: iPad'de (2) dörtte üçü yeter */
// dumanın üst üste boyadığı alan (ekran sayısı) bütçeyi aşınca yeni bulut ve su tanecikleri seyrekleşir
let seyr=1;const BUTCE=[2.5,4,6,11];
const kat=()=>[.4,.58,.78,1][kalite.ad]??1,adet=n=>{const v=n*kat();return Math.floor(v)+(Math.random()<v%1?1:0)};

/* ---------- duman dokusu: açılışta ekran kartında bir kez pişer ----------
   Dört ayrı bulut; her biri için ışık sağdan, soldan, üstten, alttan, önden, arkadan gelirse ne kadar aydınlanır + yoğunluk */
const mrt=new T.WebGLRenderTarget(512,512,{count:2,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
{const m=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;in vec2 v;layout(location=0) out vec4 A;layout(location=1) out vec4 B;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float yg(vec3 p,float s,int o){float r=length(p*vec3(1.,1.06,1.));if(r>.98)return 0.;vec3 q=p*2.3+s*17.3;float n=0.,w=.55;q+=.5*vec3(n3(q*.8+4.),n3(q*.8+9.),n3(q*.8+2.));for(int i=0;i<4;i++){if(i>=o)break;n+=w*(1.-abs(2.*n3(q)-1.));q=q*2.05+3.1;w*=.5;}
 return clamp((n*1.15-.16-r*.9)*3.2,0.,1.)*smoothstep(.98,.72,r);}
float isk(vec3 p,vec3 d,float s){float t=0.;for(int i=0;i<4;i++){p+=d*.15;t+=yg(p,s,2);}return exp(-t*.62);}
void main(){vec2 g=floor(v*2.),u=fract(v*2.)*2.-1.;float s=g.x+g.y*2.+1.;u*=1.04;float T=1.;float I[6];for(int i=0;i<6;i++)I[i]=0.;const float ds=2./22.;
 if(length(u)<1.)for(int i=0;i<22;i++){vec3 p=vec3(u,1.-(float(i)+.5)*ds);float d=yg(p,s,4);if(d<.01)continue;float a=1.-exp(-d*ds*4.6),k=T*a;I[0]+=k*isk(p,vec3(1,0,0),s);I[1]+=k*isk(p,vec3(-1,0,0),s);I[2]+=k*isk(p,vec3(0,1,0),s);I[3]+=k*isk(p,vec3(0,-1,0),s);I[4]+=k*isk(p,vec3(0,0,1),s);I[5]+=k*isk(p,vec3(0,0,-1),s);T*=1.-a;if(T<.02)break;}
 float al=1.-T,q=1./max(al,.02);A=vec4(I[0],I[1],I[2],I[3])*q;B=vec4(I[4]*q,I[5]*q,al,1.);}`});
const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const q=new T.Mesh(g,m);q.frustumCulled=false;const s=new T.Scene;s.add(q);const k=new T.Camera;
var pisir=()=>{const o=ren.getRenderTarget();ren.setRenderTarget(mrt);ren.render(s,k);ren.setRenderTarget(o)}}
/* bulut dokusu hazır dosyadan gelir (yukarıdaki hesabın çıktısı, 7 kanal yan yana); inmezse burada hesaplanır */
const bosB=new T.DataTexture(new Uint8Array(4),1,1);bosB.needsUpdate=true;const uB=[{value:bosB},{value:bosB}];
(async()=>{const im=await createImageBitmap(await indir(new URL('../doku/duman.webp',import.meta.url),'blob')),N=512;if(im.width!==N*4)throw im.width;const c=document.createElement('canvas');c.width=N*4;c.height=N*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);im.close?.();
  const D=[0,1].map(()=>new Uint8Array(N*N*4).fill(255));for(let i=0;i<7;i++){const d=x.getImageData((i%4)*N,(i>>2)*N,N,N).data,o=D[i>>2],k=i&3;for(let p=0;p<N*N;p++)o[p*4+k]=d[p*4]}c.width=c.height=1;
  D.forEach((d,i)=>{const t=new T.DataTexture(d,N,N);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;uB[i].value=t})})().catch(e=>{console.warn('duman dokusu',e);const yap=()=>{pisir();uB.forEach((u,i)=>u.value=mrt.textures[i])};yap();ren.domElement.addEventListener('webglcontextrestored',()=>setTimeout(yap))});

/* ---------- ışık değişkenleri: güneş, gökyüzü, gölge haritası ---------- */
const bosD=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);bosD.needsUpdate=true;
const UE={...U,uD1:uB[0],uD2:uB[1],uSI:{value:new T.Color},uA1:{value:new T.Color},uA2:{value:new T.Color},uSh:{value:bosD},uShM:{value:gunes.shadow.matrix},uShK:{value:0}};
/* ortak köşe kodu: kameraya dönen ya da hız boyunca uzayan dörtgen */
const KOSE=`attribute vec4 iP,iC,iQ,iV;varying vec4 vC;varying vec2 vU;varying float vH,vY,vS,vT;
#ifdef DUM
#include <packing>
uniform sampler2D uSh;uniform mat4 uShM;uniform float uShK;uniform vec3 uSI,uA1,uA2;varying vec3 vLs,vG,vO1,vO2;varying vec2 vUp;varying vec4 vHz;
float golge(vec3 p){if(uShK<.5)return 1.;vec4 q=uShM*vec4(p,1.);q.xyz/=q.w;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*(.0016+.0075*min(iP.w,1.6));s+=step(q.z-.004,unpackRGBAToDepth(texture2D(uSh,q.xy+o)));}return s*.25;}
#endif
void main(){vC=iC;vS=iQ.y;vY=iQ.z;vT=iV.w;vec3 w=iP.xyz;float s=iP.w;vec4 c=viewMatrix*vec4(w,1.);float L=length(c.xyz);vec2 k=position.xy;vec3 sv=(viewMatrix*vec4(iV.xyz,0.)).xyz;float sl=length(sv.xy);vec2 ax;vec3 o;

#ifndef DUM
 if(vT>.5&&vT<1.5){float m=max(s,L*.0017);vC.a*=.35+.65*s/m;s=m;}
#endif
 if(dot(iV.xyz,iV.xyz)>1e-6){ax=sl>1e-4?sv.xy/sl:vec2(1.,0.);o=sv*(k.x-.5)+vec3(ax*k.x*s+vec2(-ax.y,ax.x)*k.y*s,0.);}
 else{ax=vec2(cos(iQ.x),sin(iQ.x));o=vec3(ax*k.x*s+vec2(-ax.y,ax.x)*k.y*s,0.);}
 vU=k;c.xyz+=o;gl_Position=projectionMatrix*c;
 vH=w.y+dot(vec3(viewMatrix[1].x,viewMatrix[1].y,viewMatrix[1].z),o)-iQ.w;
#ifdef DUM
 vec3 l=(viewMatrix*vec4(uSunD,0.)).xyz;vec2 pr=vec2(-ax.y,ax.x);vLs=vec3(dot(l.xy,ax),dot(l.xy,pr),l.z);vec2 up=(viewMatrix*vec4(0.,1.,0.,0.)).xy;vUp=vT>3.5?vec2(iQ.x,0.):vec2(dot(up,ax),dot(up,pr));
 float gl=golge(w);vec3 V=(w-cameraPosition)/max(L,.01);float ph=max(dot(V,uSunD),0.);vO1=uSI*gl*(1.+1.1*ph*ph*ph*ph);vG=lmap(w)*(vT<.5?.5:.72);vO2=vec3(gl,ph,0.);
 // pus: köşede hesaplanır, parça başına yük olmaz
 vec3 h0=haze(vec3(0.),V,L),h1=haze(vec3(1.),V,L);vHz=vec4(h0,h1.r-h0.r);
 // kameranın dibindeki bulut ekranı kaplamasın
 vC.a*=vT>.5?smoothstep(.9,3.2,L):smoothstep(.5,2.6+s*.4,L)*(1.-.55*smoothstep(.45,1.3,s/L));
#endif
}`;
const DUMF=`precision highp float;uniform sampler2D uD1,uD2;uniform vec3 uSI,uA1,uA2;varying vec4 vC;varying vec2 vU;varying float vH,vY,vS,vT;varying vec3 vLs,vG,vO1,vO2;varying vec2 vUp;varying vec4 vHz;
void main(){vec3 c;float a;
if(vT<.5){vec2 u=vU+.5;vec2 b=(texture2D(uNz,u*.42+vec2(vS*.37,vS*.71+vY*.12)).ga-.5)*(.05+.16*vY);u=clamp(u+b,.015,.985);vec2 kr=vec2(mod(floor(vS*8.),2.),mod(floor(vS*4.),2.));u=(u+kr)*.5;vec4 A=texture2D(uD1,u),B=texture2D(uD2,u);
 float er=vY*vY*.3,rd=length(vU)*2.;a=smoothstep(er,er+1.05,B.b*(1.-.42*rd*rd));a*=(.45+.55*a)*(1.-er*.4)*vC.a*(1.-smoothstep(.55,1.,rd))*smoothstep(-.02,.42,vH);if(a<.004)discard;
 vec3 w=vLs*vLs;float l=(vLs.x>0.?A.r:A.g)*w.x+(vLs.y>0.?A.b:A.a)*w.y+(vLs.z>0.?B.r:B.g)*w.z;
 float y=dot(vUp,vec2(A.r-A.g,A.b-A.a)),o=.25*(A.r+A.g+A.b+A.a);
 l=l*l*(1.6-.6*l);c=vC.rgb*(vO1*l*1.22+mix(uA2,uA1,clamp(.5+y*1.1,0.,1.))*(.22+.9*o*o)+vG*(.45+.75*o));}
else if(vT<1.5){// su damlası: hız boyunca uzayan parlak iplik
 float y=abs(vU.y)*2.,x=vU.x+.5;float s=(1.-y*y)*smoothstep(0.,.6,x)*smoothstep(1.,.7,x);a=s*s*vC.a*.8;c=vC.rgb*(vO1*(.35+1.5*pow(vO2.y,3.))+uA1*1.05+vG*1.1);c+=vO1*smoothstep(.45,0.,y)*.55*vO2.x;a*=smoothstep(-.05,.04,vH);if(a<.01)discard;}
else if(vT<2.5){// hidrant sütunu: dipte dolu ve dar, yukarıda parçalanan akış; parlak kenar, koyu çekirdek
 float h=vU.x+.5,y=vU.y*2.;float n=texture2D(uNz,vec2(h*.5-uT*1.5+vS,y*.1+vS)).g,n2=texture2D(uNz,vec2(h*1.1-uT*2.3,y*.3+vS*2.)).a,ip=texture2D(uNz,vec2(h*.22-uT*1.15+vS*3.,y*.85+vS)).r;
 float g=mix(.105,.5,pow(h,1.5))*(.8+.5*n),d=abs(y+(n2-.5)*.5*h*h)/g;float s=1.-smoothstep(.45+.35*(1.-h),1.,d);
 float bos=smoothstep(.32,.62,n2*.55+ip*.45+(1.-h)*.5-d*.16);a=clamp(s*mix(bos,1.,.35*(1.-h)),0.,1.)*smoothstep(-.01,.05,h+(ip-.5)*.05)*(1.-smoothstep(.8,1.02,h+(n-.5)*.22))*(1.-.35*h)*vC.a;if(a<.01)discard;
 float yan=clamp(.5+.5*y/max(g,.05)*sign(vLs.y),0.,1.),k=ip*ip;c=vC.rgb*(vO1*(.18+.5*yan+.8*pow(vO2.y,3.)+1.1*k)+uA1*(.55+.5*n2+.9*k)+vG*(.6+1.1*k));}
else if(vT>3.5){// su tülü: hız boyunca uzun ince iplikler; uzakta kendiliğinden tüle döner
 float x=vU.x+.5,y=vU.y*2.,yy=vU.y*(1.+.45*x);vec2 o=vec2(vS*3.1,vS*5.7);
 // vUp.x iplik oranı: 1 uzun ince iplik (hızlı düşen su), 0 kısa iri damla kümesi (sıçrantı)
 float ip=vUp.x,fx=mix(.19,.05,ip),fy=mix(.36,.62,ip);float n=texture2D(uNz,vec2(vU.x*fx+vY*.10,yy*fy)+o).r,n2=texture2D(uNz,vec2(vU.x*mix(.15,.06,ip)-vY*.05,yy*mix(.2,.12,ip))+o.yx).g,n3=texture2D(uNz,vec2(vU.x*fx*1.7+vY*.16,yy*fy*2.)+o*1.7).r;
 float e=(1.-y*y);e*=e*smoothstep(0.,.45,x)*smoothstep(1.,.5,x);float q=smoothstep(.56,.86,n*.62+n3*.3+n2*.42-.06),d=smoothstep(.3,.75,n2);
 a=clamp(e*(q*(.35+.9*d)+.3*d*d),0.,1.)*vC.a*smoothstep(-.02,.2,vH);if(a<.008)discard;c=vC.rgb*(vO1*(.4+.45*q+1.*pow(vO2.y,3.))+uA1*(.8+.55*q)+vG*(.8+.6*q));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.4);}
else{// kum/toprak tanesi
 float d=length(vU)*2.;a=vC.a*(1.-smoothstep(.75,1.,d));if(a<.05)discard;vec3 n=vec3(vU*2.,sqrt(max(0.,1.-d*d)));c=vC.rgb*(vO1*max(dot(n,vLs),0.)*1.2+uA1*.8+vG*.8);}
c=c*vHz.a+vHz.rgb;gl_FragColor=vec4(c*a,a);}`;
const ISIF=`precision highp float;varying vec4 vC;varying vec2 vU;varying float vH,vY,vS,vT;void main(){float a=vC.a;vec3 c=vC.rgb;
if(vT<.5){float d=length(vU);a*=1.-smoothstep(0.,.5,d);a*=a;c*=1.+3.*(1.-smoothstep(0.,.2,d));}
else if(vT<1.5){float y=abs(vU.y)*2.,x=vU.x+.5;float s=(1.-y)*x*smoothstep(1.,.9,x);a*=s*s*2.2;c*=1.+3.*smoothstep(.5,0.,y)*x;}
else if(vT<2.5){float d=length(vU)*2.;a*=pow(max(0.,1.-d),2.);}
else{// cam pırıltısı: dönen yüzey güneşi ancak bir an yakalar
 float d=length(vU)*2.,p=abs(sin(vY*(23.+vS*17.)+vS*40.));a*=smoothstep(.72,1.,p)*(pow(max(0.,1.-d),5.)*1.4+.5*pow(max(0.,1.-abs(vU.x)*2.),2.)*pow(max(0.,1.-abs(vU.y)*9.),2.));}
gl_FragColor=vec4(c*a,1.);}`;
const kare4=new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3);
/* Tanecik havuzu: hesap işlemcide, sadece yaşayanlar ekran kartına gider */
const ARA=[132,57,23,10,4,1];// kabuk sıralaması adımları
class Havuz{
  constructor(n,dum){this.n=n;this.i=-1;this.dum=dum;this.var=0;const F=k=>new Float32Array(n*k);this.can=F(1);this.top=F(1).fill(1);this.p=F(3);this.v=F(3);this.oz=F(4);this.c=F(4);this.b=F(1);this.e=F(8);// e: dönme açısı, dönme hızı, tohum, zemin, uzama, sekme, tür, kıvrılma
    this.si=[];this.uz=F(1);const g=this.g=new T.InstancedBufferGeometry;g.setAttribute('position',kare4);g.setIndex([0,1,2,0,2,3]);this.A=['iP','iC','iQ','iV'].map(a=>{const q=new T.InstancedBufferAttribute(F(4),4);q.setUsage(T.DynamicDrawUsage);g.setAttribute(a,q);return q});g.instanceCount=1;
    const o=this.o=new T.Mesh(g,new T.ShaderMaterial({uniforms:dum?UE:U,defines:dum?{DUM:1}:{},transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:dum?T.OneMinusSrcAlphaFactor:T.OneFactor,vertexShader:(dum?ORT:'')+KOSE,fragmentShader:(dum?ORT:'')+(dum?DUMF:ISIF)}));o.frustumCulled=false;o.renderOrder=dum?60:62;o.layers.set(3);sc.add(o)}
  at(x,y,z,vx,vy,vz,renk,o={}){if(this.dum&&seyr<.98&&o.tip!==2&&Math.random()>seyr)return this.i<0?0:this.i;let i=this.i=(this.i+1)%this.n;const j=i*3,q=i*4,c=rgb(renk),k=o.k??1,e=i*8;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.can[i]=this.top[i]=o.sure||1;
    this.oz[q]=o.g??0;this.oz[q+1]=o.d??.5;this.oz[q+2]=o.bu??0;this.oz[q+3]=o.gir??.1;this.c[q]=c[0]*k;this.c[q+1]=c[1]*k;this.c[q+2]=c[2]*k;this.c[q+3]=o.a??1;this.b[i]=o.boy||.2;
    this.e[e]=o.tip===4?o.ip??1:R(0,6.28);this.e[e+1]=o.don??0;this.e[e+2]=Math.random();this.e[e+3]=o.y0??-9;this.e[e+4]=o.uz||0;this.e[e+5]=o.se||0;this.e[e+6]=o.tip??(o.uz?1:0);this.e[e+7]=o.kiv||0;this.var=1;return i}
  tik(dt){if(!this.var){this.o.visible=false;return}const {p,v,oz,c,e,A,dum}=this,sr=this.si,CX=cam.position.x,CY=cam.position.y,CZ=cam.position.z,tt=U.uT.value;let n=0;sr.length=0;
    for(let i=0;i<this.n;i++){if(this.can[i]<=0)continue;const q=i*4,j=i*3,h=i*8;if(dum&&e[h+6]===2){if(e[h+7]){this.can[i]=0;continue}e[h+7]=1;this.uz[i]=(p[j]-CX)**2+(p[j+2]-CZ)**2+this.b[i]*.01;sr.push(i);n++;continue}const cn=this.can[i]-=dt;if(cn<=0)continue;const k=Math.exp(-oz[q+1]*dt);
      if(e[h+7]){const s=e[h+7]*dt,a=p[j]*.9+e[h+2]*9,b=p[j+1]*1.1+tt*.7,d=p[j+2]*.9-e[h+2]*7;v[j]+=(Math.sin(b*1.7+d)+Math.cos(d*1.3))*s;v[j+1]+=Math.sin(a*1.3+d*1.1+tt)*s*.6;v[j+2]+=(Math.cos(b*1.6+a)-Math.sin(a*1.2))*s}
      v[j]*=k;v[j+1]=v[j+1]*k-oz[q]*dt;v[j+2]*=k;p[j]+=v[j]*dt;p[j+1]+=v[j+1]*dt;p[j+2]+=v[j+2]*dt;
      if(e[h+5]&&p[j+1]<e[h+3]+.02&&v[j+1]<0){p[j+1]=e[h+3]+.02;v[j+1]*=-e[h+5]*R(.6,1.2);v[j]*=.72;v[j+2]*=.72;v[j]+=R(-.7,.7);v[j+2]+=R(-.7,.7);if(e[h+5]<.05){this.can[i]=0;continue}}
      e[h]+=e[h+1]*dt;if(dum){const x=p[j]-CX,y=p[j+1]-CY,z=p[j+2]-CZ;this.uz[i]=x*x+y*y+z*z}sr.push(i);n++}
    const can=n;let kp=0;const W=cam.matrixWorldInverse.elements,th=Math.tan(cam.fov*PI/360),ta=th*cam.aspect;
    if(dum&&n>1){const D=this.uz;for(const s of ARA)for(let i=s;i<n;i++){const k=sr[i],d=D[k];let j=i;for(;j>=s&&D[sr[j-s]]<d;j-=s)sr[j]=sr[j-s];sr[j]=k}/* karşılaştırma işlevi her karede çöp üretirdi */while(n&&D[sr[n-1]]<.2)n--}// kameranın içindekiler zaten görünmez
    const P=A[0].array,C=A[1].array,Q=A[2].array,V=A[3].array;for(let m=0;m<n;m++){const i=sr[m],q=i*4,j=i*3,h=i*8,o=m*4,t=clamp(this.can[i]/this.top[i],0,1),y=1-t,tp=e[h+6];P[o]=p[j];P[o+1]=p[j+1];P[o+2]=p[j+2];P[o+3]=this.b[i]*(1+oz[q+2]*(dum?1-(1-y)*(1-y):y));if(dum){const a=p[j],b=p[j+1],d=p[j+2],z=-(W[2]*a+W[6]*b+W[10]*d+W[14]);if(z>.2){const x=(W[0]*a+W[4]*b+W[8]*d+W[12])/(z*ta),w=(W[1]*a+W[5]*b+W[9]*d+W[13])/(z*th),H=P[o+3]*.5/z,X=H/ta,Y=(H+e[h+4]*Math.abs(v[j+1])*.5/z)/th,g=Math.min(1,x+X)-Math.max(-1,x-X),u=Math.min(1,w+Y)-Math.max(-1,w-Y);if(g>0&&u>0)kp+=g*u*.25}}
      if(dum){C[o]=c[q];C[o+1]=c[q+1];C[o+2]=c[q+2];C[o+3]=c[q+3]*(tp?Math.min(1,t*3)*(tp===4?Math.min(1,y*9):1):Math.min(1,y/oz[q+3])*Math.min(1,t*1.8))}else{const s=tp===1;C[o]=c[q];C[o+1]=c[q+1]*(s?.25+.75*t:1);C[o+2]=c[q+2]*(s?t*t:1);C[o+3]=c[q+3]*(s?Math.min(1,t*2.5):t)}
      Q[o]=e[h];Q[o+1]=e[h+2];Q[o+2]=y;Q[o+3]=e[h+3];const u=e[h+4];V[o]=v[j]*u;V[o+1]=v[j+1]*u;V[o+2]=v[j+2]*u;V[o+3]=tp}
    for(const a of A){a.clearUpdateRanges();a.addUpdateRange(0,Math.max(1,n)*4);a.needsUpdate=true}if(!n)P[3]=0;this.g.instanceCount=Math.max(1,n);this.o.visible=n>0;this.var=can;if(dum){this.kap=kp;const B=BUTCE[kalite.ad]??5;seyr+=((kp>B?Math.max(.25,B/kp):1)-seyr)*Math.min(1,dt*7)}}}
export const isikH=new Havuz(2600,0),dumanH=new Havuz(900,1),konfetiH={at:(x,y,z,vx,vy,vz,r,o={})=>yaprakS.at(x,y,z,vx,vy,vz,rgb(r),{boy:o.boy||.2,can:(o.sure||4)+2,sekil:0,don:o.don||6,agir:1.5})};
const D=dumanH,yer=(x,z)=>zeminY(x,z);

/* ---------- kıvılcım, duman, toz ---------- */
export const kivilcim=(x,y,z,n=14,g=1)=>{const y0=yer(x,z);n=adet(n);for(let i=0;i<n;i++){const a=R(0,6.28),v=R(1,8.5)*g;isikH.at(x,y,z,Math.cos(a)*v,R(.6,6.4)*g,Math.sin(a)*v,Math.random()<.5?'#ff9a3c':'#ffd894',{g:13,d:.7,sure:R(.3,.95),boy:R(.011,.026),k:R(9,24),uz:R(.026,.055),se:.42,y0})}};
export const duman=(x,y,z,vx,vz,renk='#d9d6d2',boy=.8,a=.35,s=1.1)=>{if(renk==='#aab4d0')return serpinti(x,y,z,vx*2.2,vz*2.2,a*4);const ls=renk==='#e6e2de'||renk==='#8d8aa0';if(renk==='#8d8aa0')renk='#cfcfd6';const q=vx*vx+vz*vz>4?R(0,.13):0;a*=1-.7*U.uWet.value;x-=vx*q;z-=vz*q;D.at(x,y,z,vx+R(-.6,.6),R(.3,1),vz+R(-.6,.6),renk,{g:ls?-.2:-.35,d:1.5,sure:s*(ls?R(1.3,2.5):R(1,1.7)),boy:boy*(ls?R(.65,1):R(.9,1.4)),bu:ls?4.2:2.4,a:Math.min(.8,a*(ls?1.7:1.6)),don:R(-.7,.7),y0:yer(x,z),kiv:ls?1.4:.8,gir:.05})};
/* ıslak yolda tekerleğin savurduğu su: ince damla perdesi ve arkada asılı kalan buğu; v = arabanın hızı */
export const serpinti=(x,y,z,vx,vz,a=.6)=>{const y0=yer(x,z);for(let i=0;i<2;i++){const q=R(0,.05);D.at(x-vx*q+R(-.15,.15),y+.1,z-vz*q+R(-.15,.15),vx*.5+R(-1.3,1.3),R(1.6,4.4),vz*.5+R(-1.3,1.3),'#dfe6f2',{g:7,d:1.1,sure:R(.35,.7),boy:R(.42,.8),bu:2.4,a:a*.5,uz:R(.035,.06),tip:4,ip:.4,y0,gir:.06})}
  for(let i=0;i<2;i++){const q=R(0,.09);D.at(x-vx*q+R(-.2,.2),y+R(.1,.3),z-vz*q+R(-.2,.2),vx*.42+R(-.9,.9),R(.7,1.9),vz*.42+R(-.9,.9),'#dbe1ee',{g:.4,d:1.3,sure:R(.7,1.5),boy:R(.5,1),bu:3.2,a:a*.34,don:R(-.6,.6),gir:.12,y0,kiv:.9})}};
export const toz=(x,z,y,vx,vz,n=2)=>{const y0=yer(x,z);for(let i=0;i<n;i++){const X=x+R(-.7,.7),Z=z+R(-.4,.4);D.at(X,y+.15,Z,vx*.32+R(-1.2,1.2),R(.6,2),vz*.32+R(-1.2,1.2),'#dac3a5',{g:.7,d:1.5,sure:R(.9,1.7),boy:R(.5,1),bu:2.6,a:.5,don:R(-.8,.8),y0,kiv:.6});for(let k=adet(3);k>0;k--)D.at(X,y+.05,Z,vx*.35+R(-2.4,2.4),R(1.5,4.6),vz*.35+R(-2.4,2.4),'#bfa27c',{g:10,d:.4,sure:R(.4,.9),boy:R(.02,.05),a:1,tip:3,y0})}};
/* su sıçratma: g = şiddet 0..1+ */
export const suPat=(x,y,z,g=.5)=>{g=clamp(g,.05,2);for(let i=adet(10+26*g);i>0;i--){const a=R(0,6.28),v=R(.6,3.4)*(.6+g);D.at(x+Math.cos(a)*.2,y+.05,z+Math.sin(a)*.2,Math.cos(a)*v,R(1.6,5.2)*(.45+g*.6),Math.sin(a)*v,'#dfeef2',{g:9.8,d:.35,sure:R(.4,1),boy:R(.012,.03)*(1+g*.3),a:.7,uz:R(.03,.055),se:.01,y0:y-.1})}
  for(let i=adet(5+11*g);i>0;i--){const a=R(0,6.28),v=R(.5,2.8)*(.6+g);D.at(x+Math.cos(a)*.25,y+.12,z+Math.sin(a)*.25,Math.cos(a)*v,R(1.8,5.4)*(.45+g*.6),Math.sin(a)*v,'#dcebf1',{g:9.8,d:.4,sure:R(.5,1),boy:R(.18,.4)*(1+g*.4),bu:1.6,a:.85,uz:R(.035,.06),se:.01,tip:4,ip:.1,y0:y-.1})}
  for(let i=adet(2+5*g);i>0;i--)D.at(x+R(-.4,.4),y+.1,z+R(-.4,.4),R(-1.5,1.5),R(1,3)*(.5+g*.5),R(-1.5,1.5),'#eef6f8',{g:4.5,d:1.3,sure:R(.45,.9),boy:R(.45,.85)*(.7+g*.5),bu:2,k:1.15,a:.2,don:R(-1,1),y0:y-.1})};
export const su=(x,z)=>{const y=-.95;for(let i=adet(8);i>0;i--)D.at(x+R(-.9,.9),y,z+R(-.9,.9),R(-3.4,3.4),R(2,6.4),R(-3.4,3.4),'#e3f1f4',{g:9.8,d:.4,sure:R(.5,1.1),boy:R(.01,.022),a:.6,uz:.035});for(let i=adet(3);i>0;i--)D.at(x+R(-.9,.9),y,z+R(-.9,.9),R(-3,3),R(2.4,6),R(-3,3),'#dfeef3',{g:9.8,d:.4,sure:R(.6,1.1),boy:R(.4,.85),bu:1.6,a:.62,uz:.045,tip:4,ip:.1});if(Math.random()<.8)D.at(x+R(-.8,.8),y,z+R(-.8,.8),R(-2,2),R(1.4,3.4),R(-2,2),'#eef7f9',{g:4,d:1.1,sure:R(.6,1.1),boy:R(.6,1.1),bu:1.7,a:.26,don:R(-1,1),y0:-1.2})};

/* ---------- çarpma ve kırılma ---------- */
/* camı kum gibi dağıtır: 1-3 cm'lik parlak küpler, birkaç yapışık parça, ince cam tozu */
export function camKir(x,y,z,vx=0,vy=0,vz=0,n=24,renk='#bfe6ea'){const c=rgb(renk),y0=yer(x,z);n=Math.max(6,adet(n*3));for(let i=0;i<n;i++){const a=R(0,6.28),v=Math.pow(Math.random(),1.7)*2.9,b=Math.random()<.07;camS.at(x+R(-.35,.35),y+R(-.2,.25),z+R(-.35,.35),vx*R(.4,1.1)+Math.cos(a)*v,vy*R(.4,1.1)+R(.2,2.8),vz*R(.4,1.1)+Math.sin(a)*v,c,{sx:b?R(.03,.045):R(.011,.022),sy:b?.008:R(.009,.017),sz:b?R(.022,.036):R(.011,.022),can:R(10,14)})}
  for(let i=adet(n*.16);i>0;i--)isikH.at(x+R(-.3,.3),y+R(-.2,.2),z+R(-.3,.3),vx*.7+R(-2.4,2.4),vy*.6+R(.4,3),vz*.7+R(-2.4,2.4),'#e8fbff',{g:9,d:.5,sure:R(.3,.9),boy:R(.05,.13),k:R(3,8)*(1-.78*U.uNight.value),tip:3});
  if(n>14)D.at(x,y,z,vx*.4,.6,vz*.4,'#e6f0f0',{g:.6,d:2,sure:.7,boy:.5,bu:1.6,a:.2,don:R(-1,1),y0})}
/* katı kıymıklar: tür başına biçim (en, kalınlık, boy), sekme, ağırlık, parlaklık */
const KT={plastik:{b:[.05,.13,.006,.012,.03,.1],e:.36,r:.45,m:0},ahsap:{b:[.014,.03,.01,.022,.12,.42],e:.24,r:.85,m:0},metal:{b:[.04,.11,.004,.008,.03,.09],e:.3,r:.32,m:.9},beton:{b:[.03,.09,.025,.07,.03,.09],e:.16,r:.95,m:0},boya:{b:[.015,.05,.0015,.003,.012,.04],e:.1,r:.4,m:0}};
export function kiymik(x,y,z,vx=0,vy=0,vz=0,n=10,renk='#888',tip='plastik'){const k=KT[tip]||KT.plastik,b=k.b,c=rgb(renk),y0=yer(x,z);n=Math.max(2,adet(n));for(let i=0;i<n;i++){const a=R(0,6.28),v=R(.3,3.2),bt=tip==='beton',t=bt?R(.5,.92):R(.72,1.12),u=bt?.3+.95*Math.random()**2.5:1,q=tip==='metal'&&Math.random()<.5?[.5,.5,.52]:tip==='plastik'&&Math.random()<.3?[.03,.03,.035]:c;kiymikS.at(x+R(-.22,.22),y+R(-.15,.2),z+R(-.22,.22),vx*R(.35,1.15)+Math.cos(a)*v,vy*R(.4,1.1)+R(.3,3.4),vz*R(.35,1.15)+Math.sin(a)*v,[q[0]*t,q[1]*t,q[2]*t],{sx:R(b[0],b[1])*u,sy:R(b[2],b[3])*u,sz:R(b[4],b[5])*u,e:k.e,r:k.r,m:k.m,ince:tip==='boya'?1:0,can:R(9,14)})}
  if(tip==='beton')for(let i=adet(5);i>0;i--)D.at(x+R(-.3,.3),y+R(-.1,.3),z+R(-.3,.3),vx*.35+R(-1.4,1.4),R(.3,1.4),vz*.35+R(-1.4,1.4),'#cfc7ba',{g:.5,d:1.7,sure:R(1,2),boy:R(.4,.8),bu:2.4,a:.5,don:R(-.8,.8),y0,kiv:.7});
  if(tip==='ahsap')for(let i=adet(2);i>0;i--)D.at(x,y,z,vx*.3+R(-1,1),R(.3,1),vz*.3+R(-1,1),'#c2a57c',{g:.6,d:2,sure:R(.7,1.2),boy:R(.3,.6),bu:2,a:.3,don:R(-1,1),y0})}
export function yaprakSac(x,y,z,vx=0,vy=0,vz=0,n=14,renk='#5d8a3a'){const c=rgb(renk),kg=renk[1]>'c'&&renk[3]>'c'&&renk[5]>'c';n=adet(n);for(let i=0;i<n;i++){const t=R(.65,1.25);yaprakS.at(x+R(-.6,.6),y+R(-.4,.6),z+R(-.6,.6),vx*R(.3,1)+R(-2,2),vy*R(.4,1)+R(.6,3.6),vz*R(.3,1)+R(-2,2),[c[0]*t,c[1]*t,c[2]*t*R(.8,1.1)],{boy:kg?R(.12,.22):R(.06,.13),can:R(9,15),sekil:kg?0:1,don:R(3,9)})}}
/* arabanın çarpma anı; n = çarpılan yüzeyin dışarı bakan yönü, g = yaklaşma hızı (m/sn) */
export function darbe(x,y,z,nx=0,ny=0,nz=0,g=10){const k=clamp((g-1.5)/22,0,1.6),y0=yer(x,z);if(g<1.8)return;const n=adet(4+44*k);
  for(let i=0;i<n;i++){const a=R(0,6.28),v=R(1.5,9)*(.35+k*.75),tx=Math.cos(a)*v,ty=R(-.2,1)*v*.75,tz=Math.sin(a)*v,d=tx*nx+ty*ny+tz*nz,q=d<0?-1.7*d:0;isikH.at(x,y,z,tx+nx*q,ty+ny*q+.8,tz+nz*q,Math.random()<.55?'#ff9438':'#ffdc9c',{g:13,d:.6,sure:R(.25,.9+k*.35),boy:R(.011,.028),k:R(9,28),uz:R(.024,.055),se:.42,y0})}
  if(g>5)isikH.at(x,y,z,0,0,0,'#ffb060',{sure:.08,boy:.45+.8*k,k:.5+.7*U.uNight.value,a:.9,tip:2});
  for(let i=adet(2+6*k);i>0;i--)D.at(x+R(-.3,.3),y+R(-.2,.2),z+R(-.3,.3),nx*R(.4,2.4)+R(-1.2,1.2),R(.1,1),nz*R(.4,2.4)+R(-1.2,1.2),'#bdb4a8',{g:-.1,d:1.8,sure:R(.7,1.5),boy:R(.35,.7)*(.7+k*.6),bu:2.4,a:.16+.24*k,don:R(-1,1),y0,kiv:.8});
  if(g>4)kiymik(x,y,z,nx*2.4,1.2,nz*2.4,5+16*k,'#b9bec6','boya');if(g>9)kiymik(x,y,z,nx*2.8,1.6,nz*2.8,3+9*k,'#1c1d20','plastik')}

/* ---------- sürekli kaynaklar: her karede çağrılır ---------- */
let BT=.016;const uzak=(x,z,m)=>{const a=x-cam.position.x,b=z-cam.position.z;return!(a*a+b*b<m*m)};const sik=(hz,f)=>{const v=hz*kat()*BT;for(let i=Math.floor(v)+(Math.random()<v%1?1:0);i>0;i--)f()};
export const buhar=(x,y,z,s=1)=>{if(s<=.01||uzak(x,z,110))return;sik(9+17*s,()=>D.at(x+R(-.16,.16),y+R(-.05,.3),z+R(-.16,.16),R(-.5,.5),R(1.3,2.8)*(.6+.5*s),R(-.5,.5),'#f1f3f5',{g:-.5,d:1.1,sure:R(1,2.1),boy:R(.24,.46),bu:3.9,a:.17+.27*s,don:R(-1.2,1.2),gir:.2,kiv:1.6,y0:y-1}))};
export const karaDuman=(x,y,z,s=1)=>{if(s<=.01||uzak(x,z,140))return;sik(6+12*s,()=>D.at(x+R(-.15,.15),y,z+R(-.15,.15),R(-.35,.35),R(1.1,2.3),R(-.35,.35),Math.random()<.5?'#3a3a3d':'#4a4a4e',{g:-.75,d:.8,sure:R(2,3.6),boy:R(.32,.55),bu:4,a:.34+.36*s,don:R(-.8,.8),gir:.13,kiv:1.3,y0:y-1}))};
const HID=new Map;let suS=0;// en yakın hidrantın fışırtısı
export function fiskiye(x,y,z,s=1){if(!(s>.02)||uzak(x,z,130))return;const y0=yer(x,z),V=5.4+4.2*s,H=V*V/19.6;suS=Math.max(suS,s/(1+((x-U.uCar.value.x)**2+(z-U.uCar.value.z)**2)/260));
  // gövde: iki kat akan sütun, tepede dağılır
  for(const [w,h,a] of[[1.15,1.02,.9],[.7,.8,1]]){D.at(x,y+H*h*.5,z,0,H*h,0,'#dcecf2',{boy:(w+.25*s)*(.75+.25*s),a,uz:1,tip:2,y0});D.v[D.i*3+1]=H*h}
  // tepede açılan taç: jetin o yükseklikteki hızıyla kopar, şemsiye gibi düşer
  sik(100*s+8,()=>{const a=R(0,6.28),h=1-Math.pow(Math.random(),1.5)*.62,w=(.35+Math.pow(Math.random(),.8)*1.35)*(.35+.65*s);D.at(x+Math.cos(a)*.14*h,y+H*h*.97,z+Math.sin(a)*.14*h,Math.cos(a)*w,V*Math.sqrt(1-h*.97)*R(.75,1.05),Math.sin(a)*w,'#dcedf4',{g:9.8,d:.16,sure:R(1.05,1.5)*(.55+.45*s),boy:R(.3,.62)*(.6+.4*s),bu:1.1,a:.72,uz:R(.05,.085),se:.01,tip:4,y0,gir:.08})});
  // tek tek seçilen iri damlalar
  sik(22*s+4,()=>{const a=R(0,6.28),w=R(.6,2.5)*(.4+.6*s);D.at(x,y+H*R(.5,.95),z,Math.cos(a)*w,V*R(.15,.5),Math.sin(a)*w,'#e4f3f8',{g:9.8,d:.1,sure:R(.9,1.5),boy:R(.008,.017),a:.75,uz:R(.03,.05),se:.01,y0})});
  // rüzgâra kapılan su buğusu
  sik(11*s+2,()=>{const a=R(0,6.28),w=R(.2,1);D.at(x+Math.cos(a)*.2,y+H*R(.55,1.02),z+Math.sin(a)*.2,Math.cos(a)*w+.5,V*R(0,.16),Math.sin(a)*w,'#e2f0f5',{g:2.2,d:.9,sure:R(1.1,2),boy:R(.5,.95),bu:2.6,a:.17,don:R(-.8,.8),y0,gir:.25,kiv:.8})});
  // düşen suyun yerdeki sıçrantısı: taç gibi açılan kısa tüller, seken damlalar, alçak buğu
  sik(30*s+5,()=>{const a=R(0,6.28),r=(.35+Math.sqrt(Math.random())*1.75)*(.35+.65*s),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,q=R(.2,.9);D.at(X,y0+.06,Z,Math.cos(a)*q,R(.7,1.8),Math.sin(a)*q,'#e2eef3',{g:5,d:1.4,sure:R(.25,.5),boy:R(.2,.38),bu:2.4,a:.15,don:R(-2,2),gir:.12,y0:y0-.12});for(let i=0;i<3;i++)D.at(X,y0+.03,Z,R(-1.3,1.3),R(.9,2.4),R(-1.3,1.3),'#e6f3f6',{g:9.8,d:.3,sure:R(.2,.45),boy:R(.006,.013),a:.7,uz:.04,se:.01,y0});if(Math.random()<.4)D.at(X,y0+.16,Z,Math.cos(a)*q+.2,R(.15,.6),Math.sin(a)*q,'#e6f2f8',{g:0,d:1.6,sure:R(.7,1.3),boy:R(.6,1.1),bu:2.4,a:.065,gir:.3,y0:y0-.05,don:R(-.5,.5)})});
  const k=Math.round(x*2)+','+Math.round(z*2);let h=HID.get(k);if(!h){h={t:0,l:leke(x,y0,z,.4,'su')};HID.set(k,h)}h.t=Math.min(1,h.t+BT*.12*s);h.s=1.2;lekeBoy(h.l,x,z,.5+h.t*3.4,.62)}
export const kumPat=(x,y,z,vx=0,vz=0,g=6)=>{const k=clamp(g/14,.12,1.5),y0=yer(x,z);for(let i=adet(4+9*k);i>0;i--)D.at(x+R(-.5,.5),y+.12,z+R(-.5,.5),vx*R(.15,.5)+R(-2,2)*k,R(.8,3.6)*(.5+k*.6),vz*R(.15,.5)+R(-2,2)*k,'#dcc6a7',{g:2.4,d:1.5,sure:R(.9,1.7),boy:R(.45,.9)*(.7+k*.5),bu:2.3,a:.62,don:R(-1,1),y0,kiv:.5});
  for(let i=adet(16+44*k);i>0;i--){const a=R(0,6.28),v=R(.5,4)*(.5+k*.7);D.at(x+Math.cos(a)*.2,y+.05,z+Math.sin(a)*.2,vx*R(.1,.6)+Math.cos(a)*v,R(1.5,6.2)*(.45+k*.6),vz*R(.1,.6)+Math.sin(a)*v,Math.random()<.5?'#cda87a':'#e2c69b',{g:9.8,d:.5,sure:R(.5,1.3),boy:R(.018,.055),a:1,tip:3,y0})}};
export const lastikDuman=(x,y,z,vx=0,vz=0,a=.5)=>{if(a<.02)return;const gc=U.uNight.value;D.at(x+R(-.12,.12),y+.12,z+R(-.12,.12),vx+R(-.7,.7),R(.25,.8),vz+R(-.7,.7),gc>.6?'#cfcfd6':'#ece9e6',{g:-.22,d:1.7,sure:R(1.6,3.2)*(.7+a*.5),boy:R(.4,.65),bu:3.6,a:clamp(a,0,1)*.62,don:R(-1.1,1.1),gir:.05,kiv:1.5,y0:yer(x,z)})};

/* ---------- konfeti ve havai fişek ---------- */
const KR=['#ff4f5e','#ffd34d','#4fd1ff','#7dff9b','#ffffff','#ff8ad1','#ffb30f'];
export const konfeti=(x,y,z,n=120,g=1)=>{for(let i=0;i<n;i++){const a=R(0,7),v=R(2,9)*g;konfetiH.at(x+R(-1,1),y,z+R(-1,1),Math.cos(a)*v,R(5,13)*g,Math.sin(a)*v,KR[i%7],{sure:R(3.5,6),boy:R(.1,.17),don:R(5,14)})}};
/* havai fişek: önce yükselir, sonra açılır */
const roket=[];let patSes=()=>{};export const patladi=f=>{patSes=f};
export function fisek(x,z,h=R(48,78),b=1,r){const c=r||KR[Math.floor(R(0,6))];roket.push({x,y:4,z,vx:R(-3,3),vz:R(-3,3),h,c,b,t:0})}
function patla(q){const n=q.b>2.3?250:q.b>1?200:150,tip=Math.floor(R(0,4)),v=R(15,23)*q.b,c2=KR[Math.floor(R(0,7))];patSes(q);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996,k=tip===1?(i%2?1:.55):tip===2?R(.4,1.05):1;const c=tip===1&&!(i%2)?c2:tip===3&&i%3===0?'#ffffff':q.c;let dx=Math.cos(a)*r,dy=y,dz=Math.sin(a)*r;if(tip===3){dy*=.25}isikH.at(q.x,q.y,q.z,dx*v*k,dy*v*k,dz*v*k,c,{g:4.2,d:1.05,sure:R(1.3,2.2)*(q.b>1?1.2:1),boy:R(.36,.62)*Math.pow(q.b,.8),k:6.5,uz:.13,tip:0})}for(let i=0;i<10;i++)isikH.at(q.x,q.y,q.z,0,0,0,'#ffffff',{sure:.18,boy:9*q.b,k:1.6,a:.6})
  // patlamanın geride bıraktığı, ışığını kaybeden duman
  for(let i=adet(5);i>0;i--)D.at(q.x+R(-5,5)*q.b,q.y+R(-5,5)*q.b,q.z+R(-5,5)*q.b,R(-1,1),R(-.5,.5),R(-1,1),q.c,{d:.6,sure:R(2.5,4),boy:R(7,11)*q.b,bu:1.1,a:.07,don:R(-.2,.2),gir:.1})}
/* kar: gölgelendiricide döner, işlemciye yük olmaz */
export const kar={value:0};const olcek={value:800};
{const n=4200,p=new Float32Array(n*3),g=new T.BufferGeometry;for(let i=0;i<n*3;i++)p[i]=Math.random();g.setAttribute('position',new T.BufferAttribute(p,3));const o=new T.Points(g,new T.ShaderMaterial({uniforms:{...U,ol:olcek,kr:kar},transparent:true,depthWrite:false,vertexShader:ORT+`uniform float ol,kr;varying float a;varying vec3 vI;void main(){vec3 B=vec3(30.,18.,30.),q=position*B;q.y-=uT*(1.1+position.x*.9);q.x+=sin(uT*.8+position.z*40.)*.9+uT*.7;q.z+=cos(uT*.6+position.x*30.)*.9;vec3 c=cameraPosition;q=mod(q-c+B*.5,B)-B*.5;float L=length(q);vec4 p=viewMatrix*vec4(q+c,1.);gl_Position=projectionMatrix*p;vI=mix(vec3(.62,.68,.8),vec3(.5,.57,.72),uNight)+min(lmap(q+c),vec3(1.6))*.8;float by=(.024+.034*position.z*position.z)*ol/max(.3,-p.z);a=(1.-smoothstep(9.,15.,L))*smoothstep(1.2,3.6,L)*step(position.y*.999,kr)*min(1.,by/1.9)*.95;gl_PointSize=clamp(by,1.9,ol*.0135);}`,fragmentShader:'varying float a;varying vec3 vI;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vI,a*(1.-smoothstep(.05,.5,d)));}'}));o.frustumCulled=false;o.renderOrder=61;o.layers.set(3);sc.add(o);kar.o=o;o.visible=false}

/* ---------- yağmur ---------- */
/* yagmur.hedef 0..1 (pist-sus.js ıslak yarışta 1 yapar), yagmur.value yavaşça ona gider. Bir çizim çağrısı: kameranın çevresinde hızla geriye akan damla çizgileri ve yolda sıçrayan küçük taçlar */
export const yagmur={value:0,hedef:0};const yV={value:new T.Vector3(0,-11,0)},yY={value:new T.Vector4(0,0,0,0)},yF={value:new T.Vector2(0,1)},yK=new T.Vector3;let yIlk=0;
{const n=2600,m=620,g=new T.InstancedBufferGeometry,p=new Float32Array((n+m)*4);for(let i=0;i<n+m;i++){p[i*4]=Math.random();p[i*4+1]=Math.random();p[i*4+2]=Math.random();p[i*4+3]=i<n?0:1}g.setAttribute('position',kare4);g.setIndex([0,1,2,0,2,3]);g.setAttribute('iR',new T.InstancedBufferAttribute(p,4));g.instanceCount=n+m;
const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,uV:yV,uY:yY,uF:yF,uK:yagmur},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:ORT+`attribute vec4 iR;uniform vec3 uV;uniform vec4 uY;uniform vec2 uF;uniform float uK;varying vec2 vU;varying vec4 vC;varying float vT;
float hh(float a){return fract(sin(a*127.1)*43758.5453);}
void main(){vU=position.xy;vT=iR.w;vec3 c=cameraPosition;vec4 q;float a;
if(iR.w<.5){vec3 B=vec3(24.,13.,24.),w=iR.xyz*B;w+=vec3(.9,-10.5-iR.x*2.5,.4)*uT;w=mod(w-c+B*.5,B)-B*.5;float L=length(w);
 vec3 r=vec3(.9,-10.5-iR.x*2.5,.4)-uV*vec3(.5,.5,.5);vec3 d=(viewMatrix*vec4(r*.03,0.)).xyz;vec4 v=viewMatrix*vec4(w+c,1.);vec2 e=normalize(d.xy+1e-4);float en=max(.0052,-v.z*.00095);
 v.xyz+=d*(position.y);v.xy+=vec2(-e.y,e.x)*position.x*en*2.;q=v;a=smoothstep(1.1,3.2,L)*(1.-smoothstep(7.,12.,L))*step(iR.y,uK)*.5*min(1.,.0052/en*1.6);vC=vec4(mix(vec3(.62,.68,.76),vec3(.46,.54,.68),uNight)*(.75+.5*iR.z)+min(lmap(w+c),vec3(2.2))*1.15,a);}
else{float P=uT*(2.1+iR.z)+iR.x*7.,k=fract(P),n=floor(P);vec2 u=vec2(hh(n+iR.x*31.),hh(n*1.7+iR.y*57.))*30.-15.;vec2 m=c.xz+uF*13.;vec2 g=m+u;float y=uY.y+dot(g-uY.xz,uF)*uY.w+.02;float s=(.05+.3*k)*(.6+.7*iR.x);vec3 w=vec3(g.x+position.x*s,y,g.y+position.y*s);q=viewMatrix*vec4(w,1.);a=(1.-k)*(1.-k)*.5*step(iR.y,uK)*(1.-smoothstep(16.,28.,length(g-c.xz)))*smoothstep(3.,7.,length(g-c.xz));vC=vec4(mix(vec3(.66,.71,.78),vec3(.3,.36,.48),uNight)+min(lmap(w),vec3(2.2))*1.2,a);}
gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec2 vU;varying vec4 vC;varying float vT;void main(){float a=vC.a;if(vT<.5){float x=1.-abs(vU.x)*2.;a*=x*smoothstep(-.5,-.1,vU.y)*smoothstep(.5,.2,vU.y);}else{float r=length(vU)*2.;a*=smoothstep(.26,.0,abs(r-.72))*.8+.25*smoothstep(.4,0.,r);}if(a<.004)discard;gl_FragColor=vec4(vC.rgb*a,a);}`}));
o.frustumCulled=false;o.renderOrder=63;o.layers.set(3);sc.add(o);yagmur.o=o;o.visible=false}
/* kameranın hızı ve arabanın durduğu düzlem damlalara aktarılır; A: surus.js'in arabası uCar/uFar üzerinden okunur */
function yagmurTik(dt){const y=yagmur;y.value=y.value<y.hedef?Math.min(y.hedef,y.value+dt*.8):Math.max(y.hedef,y.value-dt*.8);y.o.visible=y.value>.01;if(!y.o.visible){yIlk=0;return}const c=cam.position,k=U.uCar.value,f=U.uFar.value;if(yIlk&&dt>1e-4){yK.subVectors(c,yS).divideScalar(dt);if(yK.lengthSq()<6400)yV.value.lerp(yK,Math.min(1,dt*9))}else yV.value.set(0,0,0);yIlk=1;yS.copy(c);yF.value.set(f.x,f.y);const a=zeminY(k.x+f.x*7,k.z+f.y*7),b=zeminY(k.x,k.z);yY.value.set(k.x,b,k.z,clamp((a-b)/7,-.35,.35))}const yS=new T.Vector3;

/* ---------- yer izleri: halka tampon ----------
   aK: enine (-1..1), boyuna (m), tür (0 lastik, 1 kazıma, 2 sıvı, 3 yuvarlak su lekesi, 4 yağ lekesi), koyuluk */
const IN=700,LN=24,ig=new T.BufferGeometry,ip=new T.BufferAttribute(new Float32Array((IN+LN)*18),3),ik=new T.BufferAttribute(new Float32Array((IN+LN)*24),4),it=new T.BufferAttribute(new Float32Array((IN+LN)*6),1);for(const a of[ip,ik,it])a.setUsage(T.DynamicDrawUsage);ig.setAttribute('position',ip);ig.setAttribute('aK',ik);ig.setAttribute('aT',it);
const im=new T.Mesh(ig,new T.ShaderMaterial({uniforms:UE,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:ORT+`attribute vec4 aK;attribute float aT;varying vec4 k;varying vec3 w;varying float y;varying vec3 vG;void main(){k=aK;w=position;y=aT>0.?uT-aT:0.;vG=lmap(w);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
fragmentShader:ORT+`uniform vec3 uSI,uA1;varying vec4 k;varying vec3 w,vG;varying float y;void main(){float x=abs(k.x),a=k.w;vec3 c=vec3(0.);vec3 d=w-cameraPosition;float L=length(d);
if(k.z<.5){float s=texture2D(uNz,vec2(k.x*.55+floor(k.y*.02)*.3,k.y*.018)).r,g=texture2D(uNz,w.xz*.35).g;a=min(.88,a*1.9*(1.-smoothstep(.7,1.,x))*(.45+.8*s)*(.5+.75*g)*(.7+.3*smoothstep(.05,.5,abs(fract(k.x*1.6+.5)-.5)*2.)));a*=1.-smoothstep(45.,80.,y);c=vec3(.011,.0105,.011)*(uSI*.5+uA1+vG);}
else if(k.z<1.5){float s=texture2D(uNz,vec2(k.x*.9+.3,k.y*.012)).r,s2=texture2D(uNz,vec2(k.x*2.7,k.y*.03)).a;float f=min(1.,.12+smoothstep(.42,.6,s)+.5*smoothstep(.48,.66,s2));a*=f*(1.-smoothstep(.75,1.,x))*(1.-smoothstep(40.,70.,y));c=vec3(.56,.55,.53)*(uSI*.6+uA1*.8+vG*.9);}
else{float r=k.z>2.5?length(k.xy):x,n=texture2D(uNz,w.xz*.11).g*.7+texture2D(uNz,w.xz*.27).a*.3;float e=k.z>2.5?1.-smoothstep(.5,.86,r+(n-.5)*.6):(1.-smoothstep(.5,.85,x+(n-.5)*.8));a*=e;if(a<.01)discard;vec3 V=d/L,N=normalize(vec3((texture2D(uNz,w.xz*.8+uT*.02).g-.5)*.05,1.,(texture2D(uNz,w.xz*.8+.4-uT*.02).a-.5)*.05)),r3=reflect(V,N);float F=.03+.97*pow(1.-max(-V.y,0.),5.);vec3 g=mix(uHor,mix(uMid,uTop,clamp(r3.y*1.4,0.,1.)),clamp(r3.y*3.,0.,1.));float az=atan(r3.x,r3.z),bn=texture2D(uNz,vec2(floor(az*9.)*.137,.31)).r;g*=mix(1.,k.z>2.5?.3:.8,smoothstep(.02,-.02,r3.y-.1-.38*bn));if(k.z>3.5)F*=.55;c=g*F*a+uSI*pow(max(dot(r3,uSunD),0.),220.)*9.*a;c*=.75;a*=k.z>3.5?.86:.66;gl_FragColor=vec4(haze(c,V,L),a);return;}
a*=exp(-L*.006);if(a<.01)discard;gl_FragColor=vec4(c*a,a);}`}));im.frustumCulled=false;im.renderOrder=3;im.layers.set(3);sc.add(im);let ii=0,kirli=0;
const dort=(k,q,K,tp)=>{ip.array.set(q[0],k*18);ip.array.set(q[1],k*18+3);ip.array.set(q[2],k*18+6);ip.array.set(q[0],k*18+9);ip.array.set(q[2],k*18+12);ip.array.set(q[3],k*18+15);[0,1,2,0,2,3].forEach((v,i)=>{ik.array.set(K[v],k*24+i*4);it.array[k*6+i]=tp});ip.addUpdateRange(k*18,18);ik.addUpdateRange(k*24,24);it.addUpdateRange(k*6,6);kirli=1};
function izKoy(son,x,y,z,h,en,a,tip){const c=Math.cos(h)*en/2,s=-Math.sin(h)*en/2,L=[x-c,y+.02,z-s],Rr=[x+c,y+.02,z+s],d=son.v?Math.hypot(son.x-x,son.z-z):0;if(son.v&&d<.12)return;// çok kısa parça tamponu boşuna doldurmasın
  if(son.v&&d<3){const u=son.u+d,p=son.q;a*=Math.min(1,(u-son.b)/1.1);dort(ii,[son.L,son.R,Rr,L],[[-1,son.u,tip,son.a],[1,son.u,tip,son.a],[1,u,tip,0],[-1,u,tip,0]],Math.max(.001,U.uT.value));if(p>=0&&p!==ii&&ik.array[p*24+9]===Math.fround(son.u)){const o=p*24;ik.array[o+11]=ik.array[o+19]=ik.array[o+23]=son.a;ik.addUpdateRange(o,24)}son.q=ii;ii=(ii+1)%IN;son.u=u}else{son.u=son.b=R(0,60);son.q=-1;a=0}son.v=1;son.x=x;son.z=z;son.L=L;son.R=Rr;son.a=a}
export const iz=(son,x,y,z,h,en,a)=>izKoy(son,x,y,z,h,en,a,0);
/* tip: 'kazima' (açık renkli metal çizikleri) ya da 'sivi' (parlak ıslak iz) */
export const cizikIz=(son,x,y,z,h,en,a,tip='kazima')=>izKoy(son,x,y,z,h,en,a,tip==='sivi'?2:1);
/* yuvarlak leke: tip 'su' | 'yag'; dönen sayı ile lekeBoy çağrılıp büyütülebilir */
let li=0;export function leke(x,y,z,r,tip='su',a=.7){const k=li=(li+1)%LN;lekeT[k]=[y,tip==='yag'?4:3];lekeBoy(k,x,z,r,a);return k}
const lekeT=[];export function lekeBoy(k,x,z,r,a=.7){const [y,t]=lekeT[k]||[0,3],q=(i,j)=>[x+i*r,Math.max(y,zeminY(x+i*r*.5,z+j*r*.5))+.025,z+j*r];dort(IN+k,[q(-1,-1),q(-1,1),q(1,1),q(1,-1)],[[-1,-1,t,a],[-1,1,t,a],[1,1,t,a],[1,-1,t,a]],0)}

export function efektTik(dt){BT=dt;if(suS>.01)suSesi(suS);suS=0;olcek.value=ren.domElement.height*.5/Math.tan(cam.fov*PI/360);
  // parçacıkların aldığı ışık: güneş, gök ve yer sekmesi; gölge haritası varsa gölgede kalan duman koyulaşır
  const n=U.uNight.value;UE.uSI.value.copy(gunes.color).lerp(cc.set('#f3f0ec'),.42).multiplyScalar(gunes.intensity/PI);const e=sc.environmentIntensity;UE.uA1.value.copy(U.uMid.value).lerp(U.uTop.value,.35).multiplyScalar(e*lerp(.62,.5,n));UE.uA2.value.copy(U.uHor.value).lerp(U.uMid.value,.55).multiplyScalar(e*lerp(.27,.18,n));
  const m=gunes.shadow.map?.texture,ok=m&&ren.shadowMap.type!==T.VSMShadowMap;UE.uSh.value=ok?m:bosD;UE.uShK.value=ok?1:0;
  for(let i=roket.length-1;i>=0;i--){const q=roket[i];q.t+=dt;q.y+=dt*(q.h-q.y+12)*1.25;q.x+=q.vx*dt;q.z+=q.vz*dt;isikH.at(q.x,q.y,q.z,R(-.6,.6),R(-3,-1),R(-.6,.6),'#ffd9a0',{g:3,d:1,sure:.5,boy:.4,k:3});if(q.y>q.h){patla(q);roket.splice(i,1)}}
  // kapanan hidrantın gölü yavaşça kurur
  for(const [k,h] of HID)if((h.s-=dt)<0){h.t-=dt*.05;if(h.t<=0)HID.delete(k)}
  isikH.tik(dt);dumanH.tik(dt);enkazTik(dt);cevreTik(dt);if(kirli){if(ip.updateRanges.length>400)for(const a of[ip,ik,it])a.clearUpdateRanges();ip.needsUpdate=ik.needsUpdate=it.needsUpdate=true;kirli=0}kar.o.visible=kar.value>.01;yagmurTik(dt)}
