/* Kayıp Albüm – yarış dünyalarının ortak yapımcısı: yoldan araziye geçen zemin, kıvrılan asfalt, kenar taşı, bariyer
   araziKur(P,o) → {g (Group), y, zemin, duvar, koy, harita, tileler}
     o.cx,o.cz,o.boy  arazinin ortası ve kenarı (m);  o.hucre ızgara aralığı (4)
     o.tepe(x,z)      yolun dışındaki yükseklik;  o.sev yoldan araziye geçiş genişliği (m);  o.omuz asfaltın dışındaki düz pay (m)
     o.zeminM,o.yolM  malzemeler (araziMal, yolMal ya da dünyanın kendi malzemesi)
     o.yer(q)         yolun dışında kalan yerin türü: 'cim'|'kum'|'kar'; q: P.yakin sonucu
     o.asfalt         yolun türü: 'yol' (varsayılan) ya da 'kar'
     o.bariyer        {tip:'beton'|'ray'|'lastik', M, y}  ya da 0
   serp(g,geo,mat,L,o)  örnekli serpme: L=[[x,y,z,dönüş,ölçek,renk],..], o.par karo (m) */
import {T,PI,clamp,lerp,sst,cvs,mal,tane,dalga} from './cekirdek.js';
import {dk,ORTA} from './sehir.js';

const cc=new T.Color,o3=new T.Object3D;
export function serp(G,geo,mat,L,o={}){if(!L.length)return;const par=o.par||120,H={};for(const a of L){const k=Math.floor(a[0]/par)+','+Math.floor(a[2]/par);(H[k]=H[k]||[]).push(a)}for(const k in H){const Q=H[k],q=new T.InstancedMesh(geo,mat,Q.length);Q.forEach((a,i)=>{o3.position.set(a[0],a[1],a[2]);o3.rotation.set(a[6]||0,a[3]||0,a[7]||0);if(Array.isArray(a[4]))o3.scale.set(...a[4]);else o3.scale.setScalar(a[4]||1);o3.updateMatrix();q.setMatrixAt(i,o3.matrix);if(a[5])q.setColorAt(i,cc.set(a[5]))});q.castShadow=o.golge!==0;q.receiveShadow=o.al!==0;q.layers.set(o.kat??0);q.matrixAutoUpdate=false;q.computeBoundingSphere();G.add(q)}}

/* asfalt: aY = (yana metre, boyuna metre, kenar taşı gücü); kenar: omuzun rengi (GLSL vec3, n1..n3 gürültü) */
const yD=dk('asfalt','kum');
export const yolMal=(o={})=>mal({roughness:.9},{u:{...yD.u,uGn:{value:tane},uWn:{value:dalga},uYW:{value:o.W||7}},vh:'attribute vec3 aY;varying vec3 vY;',v:'vY=aY;',fh:'varying vec3 vY;uniform sampler2D uGn,uWn;uniform float uYW;float gR=.9,gP=0.;vec2 gM=vec2(0.);'+yD.h,
  alb:`{vec2 g=wP.xz;float a=abs(vY.x),w=fwidth(vY.x)+.001;vec4 n1=texture2D(uNz,g*.31),n2=texture2D(uNz,g*.047),n3=texture2D(uNz,g*.013);
	vec3 t1=texture2D(tAsfalt,g*.36).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g.yx*.113+.4).rgb/${ORTA.asfalt};gM=(texture2D(tAsfaltN,g*.36).xy-.5)*1.1;
	vec3 c=${o.renk||'vec3(.125,.122,.124)'}*t1*mix(vec3(1.),t2,.6)*(.82+.36*n2.g);float iz=exp(-pow((a-1.6)/1.5,2.))*(.6+.4*n1.g);c*=1.-.3*iz;gR=.88-.16*iz;
	float L=smoothstep(uYW-.42-w,uYW-.42+w,a)*(1.-smoothstep(uYW-.2-w,uYW-.2+w,a));${o.cizgi===0?'L=0.;':''}${o.orta?'{float m=step(fract(vY.y/9.),.42)*(1.-smoothstep(.07-w*.5,.07+w,a))*min(1.,.16/(w+.001));L=max(L,m);}':''}c=mix(c,vec3(.72,.71,.68)*(.8+.3*n1.g),L*.9);
	float kb=smoothstep(uYW-w,uYW+w,a)*(1.-smoothstep(uYW+1.15-w,uYW+1.15+w,a))*smoothstep(.25,.4,vY.z)${o.kerb===0?'*0.':''};vec3 om=${o.kenar||'mix(vec3(.12,.15,.045),vec3(.2,.2,.08),n2.g)*(.7+.6*n1.r)'};
	c=mix(c,om,smoothstep(uYW-w,uYW+w+.12+.5*n1.g,a));c=mix(c,mix(vec3(.6,.59,.56),vec3(.52,.03,.025),step(.5,fract(vY.y/2.6)))*(.8+.35*n1.g),kb);gR=mix(gR,.6,kb);
	float bs=${o.bas===0?'0.*':''}(1.-smoothstep(1.-.05,1.,abs(vY.y)))*(1.-smoothstep(uYW-.2,uYW,a));if(bs>0.){vec2 k=floor(vec2(vY.x/.5,(vY.y+1.)/.5));c=mix(c,mix(vec3(.02),vec3(.8),mod(k.x+k.y,2.)),bs);}
	${o.kar?`{float kr=smoothstep(.34,.62,n2.g*.5+n1.g*.28+.42*smoothstep(1.4,uYW,a)-.1*iz);c=mix(c,vec3(.62,.67,.76)*(.86+.2*n1.r),kr*${o.kar});gR=mix(gR,.75,kr);gM*=1.-.6*kr;}`:''}
	gP=${o.su===undefined?'':o.su.toFixed(2)+'*'}smoothstep(.5,.68,n3.g*.45+n2.a*.45+.06)*uWet*step(a,uYW);c*=mix(1.,.5,uWet*.85)*mix(1.,.7,gP);gR=mix(gR,.42,uWet);gR=mix(gR,.05,gP);gM*=(1.-gP)*mix(1.,.5,uWet)*(1.-smoothstep(12.,70.,wL)*.8);diffuseColor.rgb=c;}`,
  ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gM.x,0.,-gM.y,0.)).xyz);'});

/* arazi: eğime ve yüksekliğe göre iki zemin; aR köşe rengi (r,g,b çarpan, a yola yakınlık) */
export const araziMal=(o={})=>mal({roughness:1},{foto:o.foto,u:{...yD.u,uGn:{value:tane},uWn:{value:dalga}},vh:'attribute vec4 aR;varying vec4 vR;',v:'vR=aR;',fh:'varying vec4 vR;uniform sampler2D uGn,uWn;vec2 gN=vec2(0.);float gD=0.;'+yD.h,
  alb:`{vec2 g=wP.xz;vec4 n1=texture2D(uNz,g*.43),n2=texture2D(uNz,g*.057),n3=texture2D(uNz,g*.011);float uz=1.-smoothstep(10.,80.,wL);vec3 aw=abs(nW);vec2 yu=aw.x>aw.z?wP.zy:wP.xy;vec4 q1=texture2D(uNz,yu*.16),q2=texture2D(uNz,yu*vec2(.03,.21));
	vec3 d=mix(${o.duz||'vec3(.07,.105,.03),vec3(.16,.175,.06)'},n2.g*.6+n3.a*.4)*(.62+.75*n1.g);vec3 k=mix(${o.dik||'vec3(.16,.135,.11),vec3(.3,.26,.21)'},q2.g*.7+q1.r*.3)*(.6+.7*q1.g);
	gD=smoothstep(${o.esik||'.8,.62'},nW.y+(n2.g-.5)*.16);vec3 c=mix(d,k,gD)*vR.rgb;${o.ek||''}
	gN=((texture2D(uGn,g*1.3).xy-.5)*1.6+(texture2D(uWn,g*.2).xy-.5)*${o.dalga||'.5'})*mix(.2,1.,uz);diffuseColor.rgb=c*(1.-.3*uWet);}`,
  no:'normal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz*.7);',li:'reflectedLight.indirectSpecular*=.2;reflectedLight.directSpecular*=.4;'});

export const bariyerMal=()=>mal({vertexColors:true,roughness:.7});

export function araziKur(P,o){const g=new T.Group,{PX,PZ,PY,PH,PS,N,W,D}=P,H=o.hucre||4,n=Math.round(o.boy/H),x0=o.cx-o.boy/2,z0=o.cz-o.boy/2,om=o.omuz??3,sev=o.sev||16,Y=new Float32Array((n+1)*(n+1)),U=new Float32Array((n+1)*(n+1)),kr=D+om;
  // her köşede yolun ağırlıklı yüksekliğiyle arazinin yüksekliği karışır
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*H,z=z0+j*H;let en=1e12,yk=0,sw=0,sy=0;for(let k=0;k<N;k+=2){const d=(PX[k]-x)**2+(PZ[k]-z)**2,w=1/((d+9)*(d+9));sw+=w;sy+=w*PY[k];if(d<en){en=d;yk=PY[k]}}
    en=Math.sqrt(en);const yr=lerp(yk,sy/sw,sst(W,kr,en)),t=sst(kr-1.5,kr+sev,en),q=j*(n+1)+i;U[q]=en;Y[q]=lerp(yr,o.tepe(x,z,en),t)-(en<kr+1?.34:0)}
  const kare=(x,z)=>{const a=clamp((x-x0)/H,0,n-.001),b=clamp((z-z0)/H,0,n-.001),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=j*(n+1)+i;return lerp(lerp(Y[q],Y[q+1],u),lerp(Y[q+n+1],Y[q+n+2],u),v)};
  /* arazi karoları */
  const K=o.karo||5,bn=Math.ceil(n/K),R=o.renk;for(let J=0;J<K;J++)for(let I=0;I<K;I++){const i0=I*bn,j0=J*bn,w=Math.min(bn,n-i0),h=Math.min(bn,n-j0);if(w<1||h<1)continue;const p=[],nn=[],r=[],ix=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const a=i0+i,b=j0+j,q=b*(n+1)+a,x=x0+a*H,z=z0+b*H,yL=Y[b*(n+1)+Math.max(0,a-1)],yR=Y[b*(n+1)+Math.min(n,a+1)],yU=Y[Math.max(0,b-1)*(n+1)+a],yD=Y[Math.min(n,b+1)*(n+1)+a],v=[(yL-yR)/(2*H),1,(yU-yD)/(2*H)],l=Math.hypot(...v);p.push(x,Y[q],z);nn.push(v[0]/l,v[1]/l,v[2]/l);const c=R?R(x,z,Y[q],U[q]):[1,1,1];r.push(c[0],c[1],c[2],clamp(1-(U[q]-kr)/30,0,1))}
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;ix.push(a,c,b,b,c,d)}
    const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(nn,3));G.setAttribute('aR',new T.Float32BufferAttribute(r,4));G.setIndex(ix);const m=new T.Mesh(G,o.zeminM);m.receiveShadow=true;m.castShadow=!!o.araziGolge;m.layers.set(1);m.matrixAutoUpdate=false;g.add(m)}
  /* yol şeridi: enine yedi köşe, karolara bölünür */
  const en=[-(D+om),-(W+1.2),-W,-W*.5,0,W*.5,W,W+1.2,D+om],kes=P.kap?N:N-1,PAR=48,yanN=i=>[-Math.cos(PH[i]),Math.sin(PH[i])],kiv=i=>{const a=P.kap?(i+4)%N:Math.min(N-1,i+4),b=P.kap?(i+N-4)%N:Math.max(0,i-4),d=PH[a]-PH[b];return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))};
  const kerb=Array.from({length:N},(_,i)=>{let m=0;for(let k=-7;k<=7;k++){const j=P.kap?(i+k+N)%N:clamp(i+k,0,N-1);m=Math.max(m,kiv(j))}return sst(.12,.3,m)});
  const serit=(kesit,M,ad)=>{for(let b=0;b<kes;b+=PAR){const s=Math.min(PAR,kes-b),p=[],nn=[],y=[],c=[],ix=[],m=kesit.length;for(let k=0;k<=s;k++){const i=(b+k)%N,[nx,nz]=yanN(i),S=PS[i]+(P.kap&&b+k>=N?P.UZ:0),eg=(PY[P.kap?(i+1)%N:Math.min(N-1,i+1)]-PY[P.kap?(i+N-1)%N:Math.max(0,i-1)])/(2*P.adim),fx=Math.sin(PH[i]),fz=Math.cos(PH[i]);kesit.forEach((q)=>{p.push(PX[i]+nx*q[0],PY[i]+q[1],PZ[i]+nz*q[0]);const v=[nx*(q[2]||0)-fx*eg*(q[3]??1),q[3]??1,nz*(q[2]||0)-fz*eg*(q[3]??1)],l=Math.hypot(...v)||1;nn.push(v[0]/l,v[1]/l,v[2]/l);y.push(q[0],S,kerb[i]);if(q[4]){const r=q[4](S);c.push(...r)}})}
      for(let k=0;k<s;k++)for(let e=0;e<m-1;e++){const a=k*m+e,d=a+m;ix.push(a,a+1,d,a+1,d+1,d)}
      const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(nn,3));G.setAttribute('aY',new T.Float32BufferAttribute(y,3));if(c.length)G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setIndex(ix);const q=new T.Mesh(G,M);q.receiveShadow=true;q.layers.set(ad==='yol'?1:0);q.castShadow=ad!=='yol';q.matrixAutoUpdate=false;g.add(q)}};
  serit(en.map((a,i)=>[a,i===0||i===en.length-1?-.3:0]),o.yolM,'yol');
  if(o.bariyer!==0){const B=o.bariyer||{},h=B.y||.95,k1=cc.set('#c81e26').convertSRGBToLinear?[.52,.03,.03]:[.52,.03,.03],k2=[.72,.7,.66],rn=S=>Math.floor(S/2.05)%2?k1:k2,M=B.M||bariyerMal();for(const y of[-1,1]){const t=.42*y,L=[[D*y,-.3,-y,0,rn],[D*y+.04*y,h,-y,.1,rn],[D*y+.04*y,h,0,1,rn],[D*y+t,h,0,1,rn],[D*y+t,h,y,0,rn],[D*y+t,-1.2,y,0,rn]];serit(y>0?L:L.reverse(),M,'bariyer')}}
  /* oyuna verilen kanca */
  const q={},R0={nx:0,nz:0,d:0},ic=D+1.5,yer=o.yer||(()=>'cim'),asf=o.asfalt||'yol';
  const y=(x,z)=>{P.yakin(x,z,q);return q.u<ic?q.y:q.u<ic+2?lerp(q.y,kare(x,z),(q.u-ic)/2):kare(x,z)};
  const zemin=(x,z)=>{P.yakin(x,z,q);return q.u<W+1.15?asf:yer(q,x,z)};
  const duvar=(x,z,r)=>{P.yakin(x,z,q);if(!P.kap&&(q.i<2||q.i>N-3)){const e=q.i<2?0:N-1,s=e?1:-1,il=((x-PX[e])*Math.sin(PH[e])+(z-PZ[e])*Math.cos(PH[e]))*s;if(il>-2){R0.nx=-Math.sin(PH[e])*s;R0.nz=-Math.cos(PH[e])*s;R0.d=Math.min(1.5,il+2);return R0}}
    const a=Math.abs(q.yan)-(D-r);if(a<=0)return 0;const s=q.yan>0?1:-1;R0.nx=Math.cos(q.h)*s;R0.nz=-Math.sin(q.h)*s;R0.d=Math.min(1.5,a);return R0};
  const koy=(x,z)=>{P.yakin(x,z,q);const p=P.cizgi(q.s);return{x:p.x,z:p.z,h:p.h}};
  return{g,y,zemin,duvar,koy,kare,ara:U,harita:haritaCiz(P,o)}}

/* küçük harita ve yarış kartı için parkurun kuş bakışı resmi */
export function haritaCiz(P,o={}){const p=70,[a,b,c,d]=P.sinir,x=a-p,z=b-p,w=c-a+2*p,h=d-b+2*p;return{x,z,w,h,zemin:o.haritaZemin||'#4a7a48',c:cvs(Math.ceil(w),Math.ceil(h),q=>{q.fillStyle=o.haritaZemin||'#4a7a48';q.fillRect(0,0,w,h);o.haritaCiz?.(q,x,z);q.lineJoin=q.lineCap='round';for(const [r,l] of[['#e9e4d8',P.W*2+4],['#3c4250',P.W*2]]){q.strokeStyle=r;q.lineWidth=l;q.beginPath();for(let i=0;i<P.N;i++)q[i?'lineTo':'moveTo'](P.PX[i]-x,P.PZ[i]-z);if(P.kap)q.closePath();q.stroke()}
  const s=P.cizgi(0);q.save();q.translate(s.x-x,s.z-z);q.rotate(-s.h);q.fillStyle='#fff';q.fillRect(-P.W,-1.5,P.W*2,3);q.restore()})}}
