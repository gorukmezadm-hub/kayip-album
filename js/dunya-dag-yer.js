/* Kayıp Albüm – dağ dünyasının zemini: yükseklik hesabı, yola oturan yamaç, kaya kesiği, asfalt şeridi ve malzemeler
   zeminKur(P,ara) → {h(x,z) yolun dışındaki yükseklik, kare(x,z) hızlı okuma, uz(x,z) yola uzaklık, kaya[i][0|1] kesik yüksekliği, G (Group)}
   Bütün x,z dünya sayısıdır; dağın ortası (0,CZ). Yükseklik, yol kollarının her birine kesik/dolgu sınırı konarak bulunur; böylece alt ve üst kollar birbirine girmez. */
import {T,PI,clamp,lerp,sst,mal,tane,dalga} from './cekirdek.js';
import {dk,ORTA} from './sehir.js';
export const CZ=3000,BOY=768,KARY=52;/* kar sınırının ortası (m) */
const FH=1.5,KH=6,TK=24,FN=BOY/FH,X0=-BOY/2,Z0=CZ-BOY/2;

/* ---------- gürültü ---------- */
const RT=new Float32Array(65536);{let s=77123;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;RT[i]=s/2147483647}}
export const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(j&255)<<8,b=((j+1)&255)<<8,c=i&255,d=(i+1)&255;return(RT[a|c]*(1-u)+RT[a|d]*u)*(1-v)+(RT[b|c]*(1-u)+RT[b|d]*u)*v};
/* sırtlı gürültü: keskin tepeler, aralarında aşınmış oluklar */
export const sirt=(x,y,n)=>{let a=.5,t=0,w=1,m=0;for(let k=0;k<n;k++){let q=1-Math.abs(2*vn(x,y)-1);q*=q*w;t+=q*a;m+=a;w=clamp(q*1.6,0,1);a*=.5;const X=x*1.63+y*1.21+17.3;y=y*1.63-x*1.21+9.1;x=X}return t/m};

/* ---------- dağın kendisi (yoldan uzakta) ---------- */
export function dag(x,Zz,ince=3){const z=Zz-CZ,r=Math.hypot(x,z),wx=(vn(x*.011+3,z*.011)-.5)*46,wz=(vn(x*.011+40,z*.011+7)-.5)*46,X=x+wx,Y=z+wz;
  const t=clamp((x+wx*.35+138-84*sst(-62,-150,Y))/303,0,1),yam=92*(t*t*(3-2*t)*.5+t*.5);
  const kuz=78*sst(120,300,Y)*sst(-170,10,X),gun=88*sst(-225,-350,Y)*sst(-150,-20,X),dogu=135*sst(236,420,X);
  const uz=sst(385,700,r),a=Math.atan2(z,x)-Math.atan2(-.37,-.93),da=Math.atan2(Math.sin(a),Math.cos(a)),vadi=1-.86*Math.exp(-(da*da)/.06);
  const bati=92*sst(-345,-470,X)*vadi;let h=1.3+yam+kuz+gun+dogu+bati*(1-uz*.4);
  const sert=clamp(.03+sst(-140,-20,x)*.51+sst(120,300,Math.abs(z))*.3+sst(225,330,x)*.6+sst(-350,-450,x)*.7*vadi-sst(-70,-140,Y)*sst(190,150,x)*sst(20,70,x)*.3,0,1.25);
  const s=sirt(X*.0092+5,Y*.0092,ince);h+=(s-.42)*46*sert+(vn(x*.03,z*.03)-.5)*1.6;
  // yamaç boyunca inen aşınma olukları
  h+=(sirt(X*.006+20,Y*.031,3)-.5)*11*clamp(sert,0,1);
  if(uz>0){const m=sirt(x*.0026+2.2,z*.0026+8,4);const m2=sirt(x*.0089+4,z*.0089+31,3);h+=uz*(m*(1.58-.88*m)*205+m2*(1.4-.62*m2)*(46+m*92)+4)*vadi*(1+.7*sst(900,1700,r))-uz*40}
  // göl çanağı
  const g=((x+268)/84)**2+((z-22)/138)**2+(vn(x*.03,z*.03)-.5)*.34;h=lerp(h,-5.5,sst(1.16,.72,g));return h}

/* ---------- yolu hesaba katan yükseklik ---------- */
export function zeminHesap(P){const {PX,PZ,PY,N,D}=P,A=4,n=Math.ceil(N/A),qx=new Float32Array(n),qz=new Float32Array(n),qy=new Float32Array(n);for(let i=0;i<n;i++){const k=Math.min(N-1,i*A);qx[i]=PX[k];qz[i]=PZ[k];qy[i]=PY[k]}
  const d0=D+1,o={u:0,yr:0,h:0,ust:0},cd=new Float64Array(16);
  /* o.u yola uzaklık, o.yr en yakın yol kotu */
  const h=(x,z)=>{let sw=0,sy=0,a=1e12,b=1e12,m=0,en=1e12;for(let i=0;i<n;i++){const dx=qx[i]-x,dz=qz[i]-z,d=dx*dx+dz*dz,w=1/((d+30)*(1+d*d*2.2e-7));sw+=w;sy+=w*qy[i];if(b<=a&&b<d&&b<2500&&m<16){cd[m]=i-1;m++}if(d<en)en=d;a=b;b=d}if(b<a&&b<2500&&m<16)cd[m++]=n-1;
    let u=Math.sqrt(en),yr=0,U=1e9,L=-1e9,eb=1e9,ex=0;o.ust=-99;
    for(let k=0;k<m;k++){const c=cd[k]*A;let e=1e12,y=0,px=0;for(let i=Math.max(0,c-A);i<Math.min(N-1,c+A);i++){const ax=PX[i],az=PZ[i],bx=PX[i+1]-ax,bz=PZ[i+1]-az,t=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz),0,1),d=(ax+bx*t-x)**2+(az+bz*t-z)**2;if(d<e){e=d;y=lerp(PY[i],PY[i+1],t);px=ax+bx*t}}
      e=Math.sqrt(e);if(e<40&&y>o.ust)o.ust=y;if(e<eb){eb=e;yr=y;ex=(x-px)/Math.max(e,.1)}const q=e-d0;U=Math.min(U,y+(q>0?q*2.3:0));L=Math.max(L,y-(q>0?q*.92:0))}
    if(m)u=eb;o.u=u;o.yr=yr;if(u<d0){o.h=yr-.4;return o.h}
    let y=u<96?sy/sw:0;const t=sst(16,92,u);if(t>0)y=lerp(y,dag(x,z),t);
    // yolun dağ tarafı dik kaya kesiği ve üstünde set, vadi tarafı uçurum (dağ +x yönünde)
    if(u<23){const w=sst(-128,-74,x)*sst(23,14.5,u);if(w>0)y+=ex*w*(4.4+5.6*vn(z*.028+40,yr*.09+x*.004))}
    // geçidin üst yolunda aşağı taraf düşer: vadi görünsün
    if(ex<0&&yr>72&&x>0)y-=26*sst(0,-.5,ex)*sst(72,84,yr)*sst(9,40,u);
    // yola yakın yerde küçük ölçekli pürüz
    const e=sst(d0,d0+11,u)*(1-t*.6);if(e>0){const k=sst(-150,-60,x)*.92+.08;y+=e*k*((sirt(x*.045+3,z*.045,3)-.45)*7.5+(vn(x*.16,z*.16)-.5)*1.5)}
    // zirve düzlüğü: dağ oteli ve terası
    if(x>196&&z<CZ-110){const g=sst(13,0,Math.max(Math.abs(x-241)-18,Math.abs(z-CZ+176)-31));if(g>0)y=lerp(y,90.35+(vn(x*.13,z*.13)-.5)*.5,g)}
    if(m){if(U<L)y=(U+L)/2;else y=clamp(y,L,U)}o.h=y;return y};
  return{h,o,d0}}

/* ---------- kaya dokusu: köşeli kırıklar + çatlak; RG normal, B yükseklik, A çukur ---------- */
let kT=null;export function kayaDoku(){if(kT)return kT;const N=512,H=new Float32Array(N*N),pv=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(a,b)=>RT[((((b%p)+p)%p)*131+(((a%p)+p)%p)*7+p*977)&65535];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};
  /* katmanlı kaya: değişik kalınlıkta sıralar, her sırada değişik ende bloklar; her blok ayrı çıkıntıda ve hafif eğik, aralarında derz */
  let sr=51;const R1=()=>RT[(sr=sr*31+17&65535)],NB=19,bant=[0],blk=[];for(let i=0;i<NB;i++)bant.push(bant[i]+.25+Math.pow(R1(),2.2)*2.2);for(let i=0;i<=NB;i++)bant[i]/=bant[NB]===1?1:bant[NB]||1;{const t=bant[NB];for(let i=0;i<=NB;i++)bant[i]/=t}
  for(let i=0;i<NB;i++){const n=2+Math.floor(R1()*4),e=[0];for(let k=0;k<n;k++)e.push(e[k]+.25+Math.pow(R1(),1.6)*1.8);const t=e[n];blk.push({e:e.map(v=>v/t),o:R1(),g:R1()<.5?1:.25,q:e.map(()=>[R1(),R1()-.5,R1()-.5,Math.pow(R1(),2),R1()-.5])})}
  const uy=(a,b)=>{let d=Math.abs(a-b);return d>.5?1-d:d};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N,Y=y/N,w1=pv(X*4,Y*4,4),w2=pv(X*11+3,Y*11,11);let v=Y+(w1-.5)*.034+(w2-.5)*.022+(pv(X*29,Y*29+2,29)-.5)*.012;v-=Math.floor(v);let b=0;while(b<NB-1&&bant[b+1]<=v)b++;const L=blk[b];let u=X+L.o+(pv(X*7,Y*7+5,7)-.5)*.09+(pv(X*23,Y*23+5,23)-.5)*.035;u-=Math.floor(u);let k=0;while(k<L.e.length-2&&L.e[k+1]<=u)k++;
    const q=L.q[k],bh=bant[b+1]-bant[b],bw=L.e[k+1]-L.e[k],fy=(v-bant[b])/bh,fx=(u-L.e[k])/bw,d1=1-sst(0,.0075,Math.min(fy,1-fy)*bh),d2=(1-sst(0,.006,Math.min(fx,1-fx)*bw))*Math.max(q[3],L.q[fx<.5?k:(k+1)%(L.e.length-1)][3])*1.1,yu=1-sst(0,.3,fy)*sst(1,.86,fy);
    let h=q[0]*.6+q[1]*(fx-.5)*.7+(q[2]+.25)*(fy-.5)*.5-.3*Math.max(d1*L.g*(.35+.65*w2),d2)-yu*.1;let a=.4;for(let p=8;p<260;p*=2){const n=pv(X*p,Y*p,p);h+=a*(n-.5)*(p>30?.9:.6);a*=.62}
    const ct=Math.abs(pv(X*6+1,Y*6,6)-.5)+Math.abs(pv(X*19,Y*19+4,19)-.5)*.3;h-=.2*(1-sst(0,.03,ct));H[y*N+x]=h}
  const d=new Uint8Array(N*N*4),g=(x,y)=>H[((y+N)%N)*N+((x+N)%N)];let mn=9,mx=-9;for(const v of H){if(v<mn)mn=v;if(v>mx)mx=v}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(y*N+x)*4,h=g(x,y),X=g(x+1,y)-g(x-1,y),Y=g(x,y+1)-g(x,y-1),o=(g(x-6,y)+g(x+6,y)+g(x,y-6)+g(x,y+6))/4;d[q]=clamp(128-X*330,0,255);d[q+1]=clamp(128-Y*330,0,255);d[q+2]=255*(h-mn)/(mx-mn);d[q+3]=clamp(172+(h-o)*520,0,255)}
  kT=new T.DataTexture(d,N,N);kT.wrapS=kT.wrapT=T.RepeatWrapping;kT.magFilter=T.LinearFilter;kT.minFilter=T.LinearMipmapLinearFilter;kT.generateMipmaps=true;kT.anisotropy=4;kT.needsUpdate=true;return kT}

/* ---------- pişmiş gölge: R güneş görür mü (dağın kendi gölgesi), G gökyüzü açıklığı ---------- */
export const uDg={value:null};
export const DGH=`uniform sampler2D tDg;vec2 dgol(vec3 p){vec2 u=vec2(p.x,p.z-${CZ}.)/${BOY}.+.5;if(max(abs(u.x-.5),abs(u.y-.5))>.497)return vec2(1.);return texture2D(tDg,u).rg;}`;
export const DGL='{vec2 dg=dgol(wP);reflectedLight.directDiffuse*=dg.x;reflectedLight.directSpecular*=dg.x;reflectedLight.indirectDiffuse*=dg.y;reflectedLight.indirectSpecular*=dg.y;}';
const GNN=256;
export function golgePisir(Z,sun,agac,yapi){const n=GNN,a=BOY/n,H=Z.H3??=(()=>{const h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=Z.kare(X0+(i+.5)*a,Z0+(j+.5)*a);return h})();
  const m=Math.hypot(sun.x,sun.z)||1,dx=sun.x/m,dz=sun.z/m,eg=Math.max(sun.y,.045)/m*a,d=Z.gd||new Uint8Array(n*n*4); let mxH=0;for(const v of H)if(v>mxH)mxH=v;
  if(!Z.ao){const S=new Float64Array((n+1)*(n+1));for(let j=0;j<n;j++){let r=0;for(let i=0;i<n;i++){r+=H[j*n+i];S[(j+1)*(n+1)+i+1]=S[j*(n+1)+i+1]+r}}const ort=(i,j,r)=>{const x0=Math.max(0,i-r),x1=Math.min(n,i+r+1),y0=Math.max(0,j-r),y1=Math.min(n,j+r+1);return(S[y1*(n+1)+x1]-S[y0*(n+1)+x1]-S[y1*(n+1)+x0]+S[y0*(n+1)+x0])/((x1-x0)*(y1-y0))};
    Z.ao=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=H[j*n+i];Z.ao[j*n+i]=clamp(1-Math.max(0,ort(i,j,2)-h)*.13-Math.max(0,ort(i,j,7)-h)*.032,.4,1.08)}
    for(const t of agac){const i=(t[0]-X0)/a-.5,j=(t[2]-Z0)/a-.5,R=1.5;for(let y=Math.floor(j-R);y<=j+R;y++)for(let x=Math.floor(i-R);x<=i+R;x++){if(x<0||y<0||x>=n||y>=n)continue;const q=Math.hypot(x-i,y-j)/R;if(q<1)Z.ao[y*n+x]*=1-.3*(1-q)}}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=H[j*n+i]+.6;let s=1;for(let k=1.5,b=1;k<130;b*=1.07,k+=b){const gx=Math.round(i+dx*k),gy=Math.round(j+dz*k),ty=h+eg*k;if(gx<0||gy<0||gx>=n||gy>=n||ty>mxH)break;const q=H[gy*n+gx]-ty;if(q>0){s=Math.min(s,clamp(1-q/(.5+k*.05),0,1));if(!s)break}}const q=(j*n+i)*4;d[q]=s*255;d[q+1]=clamp(Z.ao[j*n+i]*236,0,255);d[q+3]=255}
  for(const [x0,z0,x1,z1,s,o] of yapi||[])for(let j=Math.floor((z0-Z0)/a);j<=(z1-Z0)/a;j++)for(let i=Math.floor((x0-X0)/a);i<=(x1-X0)/a;i++){const q=(j*n+i)*4;d[q]*=s;d[q+1]*=o}
  Z.gd=d;if(!Z.gt){Z.gt=new T.DataTexture(d,n,n);Z.gt.magFilter=Z.gt.minFilter=T.LinearFilter}Z.gt.needsUpdate=true;uDg.value=Z.gt}

/* ---------- malzemeler ---------- */
const yD=dk('asfalt'),UU=()=>({uGn:{value:tane},uWn:{value:dalga},tKy:{value:kayaDoku()},tDg:uDg});
/* kaya, çayır, kar: eğime ve yüksekliğe göre keskin geçiş. kes=1: kaya kesiği şeridi ve taşlar (çimsiz) */
export const KARF=`float karK(float y,vec4 n2){return smoothstep(${KARY-6}.,${KARY+9}.,y+(n2.g-.5)*26.);}`;
const yerM=kes=>mal({roughness:1},{u:UU(),fh:'uniform sampler2D uGn,uWn,tKy;vec3 gN=vec3(0.);float gR=1.;'+DGH+KARF,
  alb:`{vec3 aw=abs(nW);vec2 g=wP.xz;vec4 n1=texture2D(uNz,g*.37),n2=texture2D(uNz,g*.041),n3=texture2D(uNz,g*.0093);float uz=1.-smoothstep(25.,170.,wL),yk=smoothstep(28.,6.,wL);
	vec3 b=pow(aw,vec3(5.));b/=b.x+b.y+b.z;vec4 kx=texture2D(tKy,mat2(.98,.18,-.18,.98)*wP.zy*.105),ky=texture2D(tKy,wP.xz*.105),kz=texture2D(tKy,mat2(.98,.15,-.15,.98)*wP.xy*.105),k=kx*b.x+ky*b.y+kz*b.z;vec2 yu=aw.x>aw.z?wP.zy:wP.xy;vec4 kb=texture2D(tKy,yu*vec2(.021,.027)+.3);
	vec3 kN=(vec3(0.,ky.y-.5,0.).xzy*1.+vec3(ky.x-.5,0.,0.))*b.y+vec3(0.,kx.y-.5,kx.x-.5)*b.x+vec3(kz.x-.5,kz.y-.5,0.)*b.z;vec3 kN2=aw.x>aw.z?vec3(0.,kb.y-.5,kb.x-.5):vec3(kb.x-.5,kb.y-.5,0.);
	float kat=texture2D(uNz,vec2(yu.x*.004,wP.y*.052+n2.g*.09)).a;
	vec3 ka=mix(vec3(.056,.066,.084),vec3(.182,.197,.222),k.b*.62+kb.b*.38)*(.26+.92*k.a)*(.55+.55*kb.a)*mix(vec3(.74,.84,.98),vec3(1.22,1.06,.88),kat)*(.75+.5*n3.g);
	vec4 n4=texture2D(uNz,g*1.9),n0=n1;n1=mix(vec4(.5),n1,.25+.75*uz);vec3 ot=mix(mix(vec3(.03,.066,.012),vec3(.085,.135,.026),n2.g*.6+n1.g*.45),vec3(.135,.125,.05),smoothstep(.52,.78,n3.a)*.5+.35*smoothstep(26.,48.,wP.y))*(.5+.5*n1.r+.45*n4.r*yk+.2*(1.-yk))*(.62+.7*n1.g)*(.8+.4*n3.g);ot=mix(ot,vec3(.045,.085,.02)*(.6+.8*n4.g),smoothstep(.55,.7,n2.r+(n1.a-.5)*.4)*.6);ot=mix(ot,mix(vec3(.75,.7,.62),vec3(.6,.42,.05),step(.5,n4.a)),yk*step(.93,n4.r)*smoothstep(.45,.62,n2.a)*step(wP.y,40.)*.7);
	n1=n0;float s=nW.y+(n1.g-.5)*.13+(k.b-.5)*.2,gK=${kes?'1.':'smoothstep(.79,.7,s)'};ka=mix(ka,vec3(.05,.07,.022)*(.6+.8*n1.r),${kes?'.55':'.35'}*smoothstep(.45,.75,nW.y+(n2.a-.5)*.7)*smoothstep(52.,30.,wP.y));
	vec3 c=mix(ot,ka,gK);float uzk=smoothstep(180.,700.,wL);n2.g=mix(n2.g,n3.a*1.5-.25,uzk);vec4 kf=texture2D(tKy,yu*vec2(.0043,.0057));ka*=mix(1.,.45+.9*kf.a,uzk);float kr=karK(wP.y,n2),yp=nW.y+(k.a-.6)*.15+(k.b-.5)*.2-.07*uzk+(n1.g-.5)*.1+(kr-1.)*.55+(kb.b-.5)*.46*(1.-uzk)+(kf.b-.5)*.75*uzk+(texture2D(uNz,yu*vec2(.0083,.0021)).g-.5)*.62*uzk;kr=smoothstep(.0,.06,kr-.02)*smoothstep(.6,.69,yp);
	kr=max(kr,smoothstep(.97,1.,karK(wP.y-10.,n2))*smoothstep(.5+.1*uzk,.6+.1*uzk,yp)*.9);vec3 kc=mix(vec3(.43,.49,.60),vec3(.58,.615,.67),n2.a*.6+n1.g*.5);c=mix(c,kc,kr);gR=mix(mix(1.,.86,gK),.62,kr);
	gN=mix(mix(vec3((texture2D(uGn,g*.9).xy-.5)*1.3*yk,0.).xzy,kN*1.35*mix(.35,1.,uz)+kN2*1.3,gK),vec3((n1.gr-.5)*.16*uz+(texture2D(uNz,g*.11).ga-.5)*.34*uz+(texture2D(uGn,g*1.7).xy-.5)*.4*yk,0.).xzy,kr);gN+=(aw.x>aw.z?vec3(0.,kf.y-.5,kf.x-.5):vec3(kf.x-.5,kf.y-.5,0.))*uzk*mix(1.9,1.15,kr);diffuseColor.rgb=c;}`,
  ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);',li:DGL+'reflectedLight.indirectSpecular*=.25;reflectedLight.directSpecular*=.35;'});
let aM=null,kM=null;export const araziM=()=>aM??=yerM(0),kayaM=()=>kM??=yerM(1);
/* asfalt: aşağıda kuru ve yamalı, yukarıda karla kaplı, tekerlek izleri açık. aY: yana, boyuna metre, kenar taşı (kullanılmaz) */
let yM=null;const uUZ={value:1e6};export const yolM=W=>yM??=mal({roughness:.9},{u:{...yD.u,...UU(),uUZ:uUZ},vh:'attribute vec3 aY;varying vec3 vY;',v:'vY=aY;',fh:'varying vec3 vY;uniform float uUZ;uniform sampler2D uGn,uWn,tKy;float gR=.9;vec2 gM=vec2(0.);'+yD.h+DGH+KARF,
  alb:`{vec2 g=wP.xz;float X=vY.x,a=abs(X),S=vY.y,w=fwidth(X)+.001;vec4 n1=texture2D(uNz,g*.31),n2=texture2D(uNz,g*.041),n3=texture2D(uNz,g*.013),nb=texture2D(uNz,vec2(X*.09,S*.011));
	vec3 t1=texture2D(tAsfalt,g*.36).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g.yx*.113+.4).rgb/${ORTA.asfalt};gM=(texture2D(tAsfaltN,g*.36).xy-.5)*1.1;
	vec3 c=vec3(.112,.111,.115)*t1*mix(vec3(1.),t2,.6)*(.8+.4*n2.g);
	// onarılmış şeritler ve katran dolgulu çatlaklar
	float ya=smoothstep(.6,.62,nb.a)*step(a,${W.toFixed(1)}-.7);c=mix(c,c*.7+.006,ya*.75);float ct=smoothstep(.62,.93,texture2D(uNz,vec2(X*.045+n1.g*.012,S*.03)).b)*smoothstep(.45,.6,n3.g+n2.a*.3);c*=1.-.55*ct*step(a,${W.toFixed(1)}-.5);
	float iz=0.;for(int i=0;i<2;i++){float m=i==0?2.35:4.05;iz+=exp(-pow((a-m+(nb.g-.5)*.5)/.46,2.));}c*=1.-.2*iz;gR=.88-.12*iz;
	float asi=.75+.5*n1.g,cz=smoothstep(.12+w,.12-w,abs(a-${(W-.42).toFixed(2)}))+smoothstep(.085+w,.085-w,abs(X))*step(.5,fract(S/9.))*step(w,.5);c=mix(c,vec3(.66,.65,.62),clamp(cz,0.,1.)*.85*min(1.,asi*smoothstep(.2,.45,n1.r+.25)));
	// banket: çakıl ve toprak
	float ku=smoothstep(${W.toFixed(1)}-.1,${W.toFixed(1)}+.12,a+(n1.g-.5)*.35);vec2 gd=mat2(.8,.6,-.6,.8)*g;vec4 ck=texture2D(uNz,g*.71),cz2=texture2D(uNz,gd*1.13+.3);ck=vec4(texture2D(uGn,g*.63).xy*.5+texture2D(uGn,gd*.97).xy*.5,smoothstep(.3,.75,ck.g*.55+cz2.r*.45),.55+.5*cz2.g);ck=mix(vec4(.5,.5,.45,.8),ck,.2+.8*smoothstep(42.,8.,wL));vec3 om=mix(vec3(.13,.115,.095),vec3(.24,.225,.2),ck.b)*(.5+.6*ck.a);om=mix(om,vec3(.06,.085,.025)*(.6+.8*n1.r),smoothstep(.45,.7,n2.g+(a-${(W+1).toFixed(1)})*.22)*smoothstep(50.,30.,wP.y));c=mix(c,om,ku);gR=mix(gR,1.,ku);gM=mix(gM,(ck.xy-.5)*1.5,ku);
	float sc=abs(S)<20.?S:S-uUZ,bs=(1.-smoothstep(.95,1.,abs(sc)))*step(a,${(W-.2).toFixed(1)});if(bs>0.){vec2 k=floor(vec2(X/.5,(sc+1.)/.5));c=mix(c,mix(vec3(.02),vec3(.8),mod(k.x+k.y,2.)),bs);}
	// kar: yükseldikçe yolu kaplar, iki şeridin tekerlek izleri açık kalır
	float yk=karK(wP.y,n2)*vY.z*(1.-.97*smoothstep(1.75,1.1,min(abs(S),abs(S-uUZ))+(n1.g-.5)*.5)*step(a,${W.toFixed(1)}-.1)),ort=smoothstep(.5,.0,abs(X))*.35,kr=smoothstep(.36,.6,yk*(.86+.22*smoothstep(3.,${W.toFixed(1)},a)+ort)-iz*.62*smoothstep(1.35,.9,yk)+(n1.g-.5)*.27+(n1.r-.5)*.2+(yk-1.)*.35);
	kr=max(kr*step(.02,yk),smoothstep(.15,.6,yk+(n1.g-.5)*.4)*smoothstep(${(W-1).toFixed(1)},${(W+.4).toFixed(1)},a));vec3 kc=mix(vec3(.4,.455,.55),vec3(.57,.605,.66),n1.g*.6+n2.a*.5)*(1.-.3*iz);c=mix(c*mix(1.,.62,smoothstep(.1,.8,yk)),kc,kr*mix(1.,.82,iz));gR=mix(mix(gR,.5,smoothstep(.1,.8,yk)*.8),.66,kr);
	gM=mix(gM,(texture2D(uGn,g*vec2(1.5)).xy-.5)*.8+(texture2D(uNz,vec2(X*.5,S*.05)).ga-.5)*.4,kr);
	c*=mix(1.,.55,uWet*.85);gR=mix(gR,.35,uWet);gM*=1.-smoothstep(12.,70.,wL)*.8;diffuseColor.rgb=c;}`,
  ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gM.x,0.,-gM.y,0.)).xyz);',li:DGL});

/* ---------- örgüler ---------- */
/* yol boyunca kesit süpürür (birden çok kesit tek örgüde birleşir). kesit(i) → [[yana,yukarı],..] ya da null (o yerde yok); aY: yana, boyuna, ek */
export function supur(P,G,M,kesit,o={}){const {PX,PZ,PY,PH,PS,N}=P,PAR=o.par||86,KS=Array.isArray(kesit)?kesit:[kesit];for(let b=0;b<N-1;b+=PAR){const p=[],y=[],c=[],ix=[];for(const kesit of KS){let once=null;for(let i=b;i<=Math.min(N-1,b+PAR);i++){const L=kesit(i);if(!L){once=null;continue}const s0=p.length/3,k=Math.cos(PH[i]),s=Math.sin(PH[i]);for(const q of L){p.push(PX[i]-k*q[0],q[3]?q[1]:PY[i]+q[1],PZ[i]+s*q[0]);y.push(q[0],PS[i],q[2]??1);if(o.renk)c.push(...o.renk(i,q))}
      if(once!==null)for(let e=0;e<L.length-1;e++){const a=once+e,d=s0+e;ix.push(a,a+1,d,a+1,d+1,d)}once=s0}}
    if(!ix.length)continue;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aY',new T.Float32BufferAttribute(y,3));if(o.renk)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();if(o.cev)for(let q=0,n=g.attributes.normal.array;q<n.length;q++)n[q]*=-1;const m=new T.Mesh(g,M);m.receiveShadow=true;m.castShadow=!!o.golge;m.layers.set(o.kat??0);m.matrixAutoUpdate=false;G.add(m)}}

export async function zeminKur(P,G,ara){const Z=zeminHesap(P),{N,D,W,PX,PZ,PY,PH}=P,n1=FN+1,F=new Float32Array(n1*n1).fill(NaN),R=new Float32Array(n1*n1);
  /* 1,5 m'lik ızgara: istenen köşe ilk soruda hesaplanır */
  const F0=(i,j)=>{i=clamp(i,0,FN);j=clamp(j,0,FN);const q=j*n1+i;let v=F[q];if(v!==v){v=F[q]=Z.h(X0+i*FH,Z0+j*FH);R[q]=Z.o.u}return v};
  const TN=BOY/TK,ince=new Uint8Array(TN*TN);for(let i=0;i<N;i+=2){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=Math.floor((PX[i]+a*21-X0)/TK),z=Math.floor((PZ[i]+b*21-Z0)/TK);if(x>=0&&z>=0&&x<TN&&z<TN)ince[z*TN+x]=1}}
  /* çizilen yüzeyin aynısı: ince karoda 1,5 m, dışında 6 m'lik köşelerden okunur */
  const adm=(x,z)=>ince[clamp(Math.floor((z-Z0)/TK),0,TN-1)*TN+clamp(Math.floor((x-X0)/TK),0,TN-1)]?1:4,kare=(x,z)=>{const s=adm(x,z),a=clamp((x-X0)/FH/s,0,FN/s-.001),b=clamp((z-Z0)/FH/s,0,FN/s-.001),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,I=i*s,J=j*s;return lerp(lerp(F0(I,J),F0(I+s,J),u),lerp(F0(I,J+s),F0(I+s,J+s),u),v)};
  Z.kare=kare;Z.uz=(x,z)=>{const s=adm(x,z),i=clamp(Math.round((x-X0)/FH/s)*s,0,FN),j=clamp(Math.round((z-Z0)/FH/s)*s,0,FN);F0(i,j);return R[j*n1+i]};Z.yol=(x,z)=>{Z.h(x,z);return Z.o.ust};Z.nor=(x,z,e=1.5)=>{const a=(kare(x-e,z)-kare(x+e,z))/(2*e),b=(kare(x,z-e)-kare(x,z+e))/(2*e),l=Math.hypot(a,1,b);return[a/l,1/l,b/l]};
  /* yakın karolar 1,5 m, uzaklar 6 m; ince karonun kaba komşuya bakan kenarı komşunun çizgisine oturur, yarık kalmaz */
  const c4=KH/FH,tn=TK/FH,B=8,M=araziM();let is=0;
  for(let J=0;J<TN;J+=B){for(let I=0;I<TN;I+=B){const p=[],nn=[],ix=[];for(let tj=J;tj<J+B;tj++)for(let ti=I;ti<I+B;ti++){const f=ince[tj*TN+ti],s=f?1:c4,m=tn/s,i0=ti*tn,j0=tj*tn,o=p.length/3,ko=(a,b)=>a>=0&&b>=0&&a<TN&&b<TN?ince[b*TN+a]:0,kb=f?[!ko(ti-1,tj),!ko(ti+1,tj),!ko(ti,tj-1),!ko(ti,tj+1)]:null;
      for(let b=0;b<=m;b++)for(let a=0;a<=m;a++){const i=i0+a*s,j=j0+b*s;let y;if(kb&&(a===0&&kb[0]||a===m&&kb[1])){const k=j-j%c4,t=(j-k)/c4;y=lerp(F0(i,k),t?F0(i,k+c4):0,t)}else if(kb&&(b===0&&kb[2]||b===m&&kb[3])){const k=i-i%c4,t=(i-k)/c4;y=lerp(F0(k,j),t?F0(k+c4,j):0,t)}else y=F0(i,j);
        const e=f?1:2,vx=F0(i-e,j)-F0(i+e,j),vz=F0(i,j-e)-F0(i,j+e),l=Math.hypot(vx,2*e*FH,vz);p.push(X0+i*FH,y,Z0+j*FH);nn.push(vx/l,2*e*FH/l,vz/l)}
      for(let b=0;b<m;b++)for(let a=0;a<m;a++){const q=o+b*(m+1)+a,r=q+1,d=q+m+1,e=d+1;/* köşegen, eğimin düz gittiği yöne çizilir: sırtlar testere dişi olmaz */if(Math.abs(p[q*3+1]-p[e*3+1])<Math.abs(p[r*3+1]-p[d*3+1]))ix.push(q,d,e,q,e,r);else ix.push(q,d,r,r,d,e)}}
      const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);const m=new T.Mesh(g,M);m.receiveShadow=true;m.layers.set(1);m.matrixAutoUpdate=false;G.add(m)}if(++is%2===0)await ara()}
  /* uzak sıradağlar: aynı hesabın seyrek halkası */
  {const A=300,rr=[345,372,390,408,427,446,466,487,509,532,556,581,607,634,662,692,724,758,794,833,875,920,970,1025,1090,1170,1270,1400,1600,1900],p=[],nn=[],ix=[];const Y=dag;rr.forEach((r,k)=>{for(let a=0;a<=A;a++){const t=a/A*2*PI,ka=Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))),q=r/(k<4?lerp(ka,1,k/4):1),x=Math.cos(t)*q,z=CZ+Math.sin(t)*q;const y=Y(x,z)-(k<1?16:k<2&&q*ka<BOY/2-2?9:0);p.push(x,k>rr.length-2?y-120:y,z)}});
    for(let k=0;k<rr.length-1;k++)for(let a=0;a<A;a++){const q=k*(A+1)+a,r=q+1,d=q+A+1,e=d+1;ix.push(q,r,d,r,e,d)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();{const n=g.attributes.normal;for(let k=0;k<rr.length;k++)for(const [a,b] of[[k*(A+1),k*(A+1)+A]]){const v=[0,1,2].map(c=>n.array[a*3+c]+n.array[b*3+c]),l=Math.hypot(...v);for(const q of[a,b])n.setXYZ(q,v[0]/l,v[1]/l,v[2]/l)}}const m=new T.Mesh(g,M);m.layers.set(1);m.matrixAutoUpdate=false;m.frustumCulled=false;G.add(m)}
  await ara();
  /* yol şeridi */
  {const o={};let a=P.yakin(105.5,CZ+2,o).i,b=P.yakin(102,CZ+44,o).i;if(a>b)[a,b]=[b,a];Z.gal=[a,b]}const kuru=i=>sst(-1,5,Math.max(Z.gal[0]-i,i-Z.gal[1]));
  const en=[-(D+1.1),-(D+.4),-(W+.4),-W,-W*.5,0,W*.5,W,W+.4,D+.4,D+1.1];uUZ.value=P.UZ;supur(P,G,yolM(W),j=>{const k=kuru(j);return en.map((a,i)=>[a,i&&i<en.length-1?0:-.55,k])},{kat:1});
  /* kaya kesiği yüksekliği: yamacın yola yaslanan dik kısmı; [sol(−),sağ(+)] */
  const kes=[new Float32Array(N),new Float32Array(N)];for(let s=0;s<2;s++){const y=s?1:-1,k0=new Float32Array(N);for(let i=0;i<N;i++){const k=Math.cos(PH[i])*y,q=Math.sin(PH[i])*y;let c=0;for(let t=.8;t<9;t+=.8){const h=kare(PX[i]-k*(Z.d0+t),PZ[i]+q*(Z.d0+t))-PY[i];if(h<t*1.75-.4)break;c=h}k0[i]=c}for(let i=0;i<N;i++){let a=0,w=0;for(let k=-4;k<=4;k++){const j=clamp(i+k,0,N-1);a+=k0[j]*(5-Math.abs(k));w+=5-Math.abs(k)}kes[s][i]=a/w}
    // kısa parçaları at, araları doldur
    for(const [es,uz] of[[1,1],[0,0]]){let b=0;for(let i=1;i<=N;i++)if(i===N||(kes[s][i]>1.3)!==(kes[s][b]>1.3)){if((kes[s][b]>1.3?1:0)!==es&&i-b<9&&b>0&&i<N)for(let k=b;k<i;k++)kes[s][k]=es?1.5:Math.min(kes[s][k],1.2);b=i}}}
  Z.kes=kes;return Z}
