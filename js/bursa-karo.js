/* Kayıp Albüm – Bursa haritasının bir karosu (256 m): zemin, yollar, binalar, camiler, ağaçlar, lambalar, çarpışma kutuları
   karoKur(V,I,J,M) → üreteç; her yield arasında birkaç ms iş yapar, sonunda c = {g, yakin (ayrıntı grubu), kutu[], daire[]} döner */
import {T,U,PI,clamp,lerp,sst,mal,isik,tane,dalga} from './cekirdek.js';
import {Yigin,dk,ORTA,renk} from './sehir.js';
import {bitkiAl} from './esya.js';
import {araziMal,serp} from './arazi.js';
import {OX,OZ,KB} from './bursa-veri.js';
const uret=s=>{s=(s*7919+13)%2147483647||1;return()=>(s=(s*16807)%2147483647)/2147483647};
/* ---------- malzemeler ---------- */
export function malzeme(V,yarim){const n=V.kareler.length,B=yarim?256:512,c=document.createElement('canvas');c.width=c.height=B;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(B*B*4*n);x.imageSmoothingQuality='high';for(let i=0;i<n;i++){x.drawImage(V.cephe,i%8*512,(i>>3)*512,512,512,0,0,B,B);d.set(x.getImageData(0,0,B,B).data,i*B*B*4)}c.width=c.height=1;
  const t=new T.DataArrayTexture(d,B,B,n);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;
  /* bina: aU = (yatay kare, dikey kare, kat kaplaması); -1 kiremit (metre), -2 düz çatı, -3 düz boya */
  const bina=mal({vertexColors:true,roughness:.86},{foto:'-1.,0.',u:{uCep:{value:t}},vh:'attribute vec3 aU;varying vec3 vK;',v:'vK=aU;',fh:'varying vec3 vK;uniform sampler2DArray uCep;float cC=0.,cR=.86;',
    alb:`{vec2 dx=dFdx(vK.xy),dy=dFdy(vK.xy);float kt=floor(vK.z+.5);vec4 n2=texture2D(uNz,wP.xz*.041+wP.y*.013);
	if(kt>-.5){vec3 r=textureGrad(uCep,vec3(vK.xy,kt),dx,dy).rgb;float l=dot(r,vec3(.3,.55,.15));cC=1.-smoothstep(.035,.11,l);r=mix(vec3(l),r,1.1)*1.1;diffuseColor.rgb=r*mix(diffuseColor.rgb,vec3(1.),cC*.8)*(.9+.2*n2.g);cR=mix(.86,.25,cC);}
	else if(kt>-1.5){float uz=1.-smoothstep(25.,90.,wL);vec2 q=vec2(vK.x/.24,vK.y/.34);float s=.5+.5*cos(q.x*6.283),e=fract(q.y);diffuseColor.rgb*=(.74+.5*n2.g)*mix(1.,(.62+.5*s)*(.7+.42*smoothstep(0.,.25,e)),uz)*(.86+.28*mix(.5,h21(floor(q)),uz));cR=.8;}
	else if(kt>-2.5){diffuseColor.rgb*=.66+.6*texture2D(uNz,wP.xz*.13).g;}
	else diffuseColor.rgb*=.85+.3*n2.g;}`,ro:'roughnessFactor=cR;',
    em:`{float yn=dot(wP.xz,vec2(nW.z,-nW.x));vec2 h=vec2(floor(yn/2.7),floor(wP.y/3.));float y=h21(h),dk=step(17.5,vK.z)*step(vK.z,20.5),a=dk>.5?.85:step(.62,y)*(.4+.6*fract(y*17.3));vec3 c=mix(vec3(1.,.66,.32),vec3(.95,.9,.8),step(.75,fract(y*7.1)));float g=smoothstep(.35,.9,uNight);
	totalEmissiveRadiance+=(c*cC*(dk>.5?.1:.2)+diffuseColor.rgb*dk*.4)*a*g;}`,li:'reflectedLight.indirectDiffuse+=vec3(1.,.74,.45)*uNight*.16*exp(-max(vYk,0.)*.16)*material.diffuseColor;'});
  /* yerden yükseklik: gece sokak lambası duvarların dibini aydınlatır */
  bina.userData.t=t;const o0=bina.onBeforeCompile;bina.onBeforeCompile=s=>{o0(s);s.vertexShader=s.vertexShader.replace('attribute vec3 aU;','attribute vec3 aU;attribute float aYk;varying float vYk;').replace('vK=aU;','vK=aU;vYk=aYk;');s.fragmentShader=s.fragmentShader.replace('varying vec3 vK;','varying vec3 vK;varying float vYk;')};bina.customProgramCacheKey=()=>'bursaBina';
  /* yol: aY = (yana m, boyuna m, yarı en, tür); aJ = (kavşağa uzaklık, sıra, yolun rastgele sayısı + lamba 2)
     tür: 0 kaldırım, 1 mahalle, 2 çift yön, 3 tek yön, 4 otoyol, 5 ray, 6 su, 7 yaya */
  const yD=dk('asfalt','kaldirim','arnavut'),yol=mal({roughness:.9},{foto:'-7.,85.',u:{...yD.u,uGn:{value:tane},uWn:{value:dalga}},vh:'attribute vec4 aY;attribute vec3 aJ;varying vec4 vY;varying vec3 vJ;uniform vec3 uFk;',v:'vY=aY;vJ=aJ;{float L=length((modelMatrix*vec4(position,1.)).xyz-cameraPosition);transformed.y+=aJ.y*L*.0006-uFk.x*.4;}',
    fh:'varying vec4 vY;varying vec3 vJ;uniform sampler2D uGn,uWn;float gR=.9,gI=0.;vec2 gM=vec2(0.);'+yD.h,
    alb:`{if(uFk.x>.5&&vY.w<.5)discard;vec2 g=wP.xz;float tp=floor(vY.w+.5),a=abs(vY.x),W=vY.z,w=fwidth(vY.x)+.002,ws=fwidth(vY.y)+.002,hs=fract(vJ.z);vec4 n1=texture2D(uNz,g*.31),n2=texture2D(uNz,g*.047),n3=texture2D(uNz,g*.013);float uz=1.-smoothstep(12.,70.,wL);vec3 c;
	if(tp<.5){vec3 t=texture2D(tKaldirim,g*.42).rgb/${ORTA.kaldirim};c=vec3(.3,.285,.26)*mix(vec3(1.),t,.8*uz+.1)*(.78+.4*n2.g);float k=1.-smoothstep(W+.16-w,W+.16+w,a);c=mix(c,vec3(.46,.45,.43)*(.8+.3*n1.g),k);gM=(texture2D(tKaldirimN,g*.42).xy-.5)*.6*uz;}
	else if(tp>5.5&&tp<6.5){c=mix(vec3(.05,.085,.08),vec3(.1,.13,.1),n2.g);gR=.12;gM=(texture2D(uWn,g*.09+uT*.02).xy-.5)*.5+(texture2D(uWn,g*.21-uT*.03).xy-.5)*.4;c=mix(c,vec3(.24,.21,.14)*(.7+.5*n1.g),smoothstep(W-.9,W,a+n1.g*.6));gR=mix(gR,.95,smoothstep(W-.9,W,a));}
	else if(tp>4.5&&tp<5.5){c=vec3(.2,.185,.165)*(.6+.7*n1.g);float tr=step(fract(vY.y/.7),.36)*step(a,1.25)*uz;c=mix(c,vec3(.3,.285,.26),tr);float r=1.-smoothstep(.035,.035+w,abs(a-.72));if(W<1.&&abs(a-.72)>.09+w)discard;c=mix(c,vec3(.34,.33,.32),r);gR=mix(.95,.35,r);}
	else if(tp>6.5){vec3 t=min(texture2D(tArnavut,g*.3).rgb/${ORTA.arnavut},vec3(1.5));c=vec3(.2,.19,.172)*mix(vec3(1.),t,.75*uz+.1)*(.8+.35*n2.g);gM=(texture2D(tArnavutN,g*.3).xy-.5)*uz;}
	else{vec3 t1=texture2D(tAsfalt,g*.36).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g.yx*.113+.4).rgb/${ORTA.asfalt};gM=(texture2D(tAsfaltN,g*.36).xy-.5)*1.1*uz;
	 c=mix(vec3(.175,.17,.162),vec3(.115,.115,.12),step(1.5,tp)*(.6+.4*hs))*t1*mix(vec3(1.),t2,.6)*(.8+.4*n2.g);float n=tp<2.5?2.*max(1.,floor(W/3.2+.3)):max(1.,floor(2.*W/3.3+.25)),e=2.*(W-.35)/n,lx=vY.x+W-.35,sr=mod(lx,e)-e*.5;c*=1.-.22*exp(-pow((abs(sr)-.8)/.45,2.))*(.5+.5*n1.g);gR=.88;
	 float yama=smoothstep(.71,.73,n3.a*.6+n2.a*.45)*step(tp,1.5);c*=1.-.25*yama;
	 float dj=vJ.x,J0=W>4.6?15.:10.5,g1=smoothstep(J0,J0+1.5,dj),bz=vec3(.72,.71,.68).x*(.78+.3*n1.g);vec3 B=vec3(bz,bz,bz*.95);
	 if(tp>1.5){float k=mod(lx+e*.5,e)-e*.5,ic=step(e*.5,lx)*step(lx,2.*(W-.35)-e*.5),or=step(tp,2.5)*step(abs(vY.x),e*.5),cz=(1.-smoothstep(.065,.065+w,abs(k)))*ic,ds=smoothstep(-ws,ws,.5-abs(fract(vY.y/(tp>3.5?12.:7.))-.5)*2.*1.);
	  float L=cz*mix(ds,1.,or*step(4.6,W));c=mix(c,B,L*g1*.85);if(tp>2.5||W>4.6){float kn=(1.-smoothstep(.06,.06+w,abs(a-(W-.35))));c=mix(c,B,kn*g1*.8);}
	  /* yaya geçidi */ if(hs>.42&&tp<3.5){float z=smoothstep(J0-3.4-ws,J0-3.4+ws,dj)*(1.-smoothstep(J0-.6-ws,J0-.6+ws,dj))*step(a,W-.3);c=mix(c,B,z*smoothstep(-w,w,.25-abs(fract(vY.x/1.05)-.5))*.9);}}
	 c*=1.-.35*smoothstep(W-.5,W,a)*(.4+.6*n1.g);}
	float gP=smoothstep(.5,.68,n3.g*.45+n2.a*.45+.06)*uWet*step(a,W);c*=mix(1.,.55,uWet*.8)*mix(1.,.7,gP);gR=mix(gR,.42,uWet*step(gR,.98));gR=mix(gR,.05,gP);gM*=1.-gP;
	/* lambalar 30 m arayla, sağda; geniş yolda iki yanda */
	if(vJ.z>1.5){float s=mod(vY.y+15.,30.)-15.,y=vY.x-(W-.6),y2=vY.x+(W-.6);gI=exp(-(s*s+y*y*1.3)/70.)+step(3.9,W)*exp(-(s*s+y2*y2*1.3)/70.);}diffuseColor.rgb=c;}`,
    ro:'roughnessFactor=gR;',no:'normal=normalize(normal+(viewMatrix*vec4(gM.x,0.,-gM.y,0.)).xyz);',li:'reflectedLight.indirectDiffuse+=(vec3(1.,.77,.48)*gI*1.5+vec3(1.,.8,.55)*.07)*uNight*material.diffuseColor;'});
  yol.polygonOffset=true;yol.polygonOffsetFactor=-1;yol.polygonOffsetUnits=-2;
  /* zemin: aR köşe rengi; a yola yakınlık. yeşil baskınsa ot, değilse toprak ve çakıl */
  const zemin=araziMal({foto:'16.,42.',dalga:'.06',duz:'vec3(.27),vec3(.4)',dik:'vec3(.24),vec3(.34)',esik:'.7,.5',ek:`{float ys=smoothstep(.02,.3,vR.g-vR.r*.92);float ot=smoothstep(.46,.62,n2.g*.55+n3.g*.37+n1.r*.08)*(1.-ys)*.75*step(vR.b,.72);c=mix(c,mix(vec3(.13,.155,.05),vec3(.35,.3,.15),clamp(n2.b*.8+.22,0.,1.))*(.6+.75*n1.g),ot);float ck=smoothstep(.6,.74,texture2D(uNz,g*2.3).g);c=mix(c,vec3(.44,.42,.39)*(.7+.6*n1.b),ck*.4*uz*(1.-ys));c*=1.-ys*.25*n1.b;}`});
  const z0=zemin.onBeforeCompile;zemin.onBeforeCompile=s=>{z0(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>').replace('reflectedLight.indirectSpecular*=.2;','reflectedLight.indirectSpecular*=.2;reflectedLight.indirectDiffuse+=vec3(1.,.77,.48)*vR.a*.3*uNight*material.diffuseColor;')};zemin.customProgramCacheKey=()=>'bursaZemin';
  /* ortak küçük eşya */
  const b=bitkiAl(),y=new Yigin(),m='#7d848a';y.geo(new T.CylinderGeometry(.065,.11,8.2,7),m,0,4.1,0);y.cizgi([0,8.1,0],[0,8.75,1.7],.08,.08,[.2,.22,.24]);y.kutu(0,8.76,2.05,.3,.12,.85,'#3a4046');y.kutu(0,.12,0,.42,.24,.42,'#9a978e');const l=new Yigin();l.kutu(0,8.69,2.05,.22,.03,.7,[1,.82,.55]);
  /* levha yazıları tek resimde: üst sıra hız sınırları (yuvarlak), altı yön tabelaları (yeşil otoyol, mavi devlet yolu) */
  const TB=yarim?1024:2048,tc=document.createElement('canvas');tc.width=tc.height=TB;const tx=tc.getContext('2d'),tk=TB/2048,tabUV={},hizlar=[...new Set(V.tabela.filter(a=>a[3]===1).map(a=>a[4]))].slice(0,16),yonler=[...new Set(V.tabela.filter(a=>a[3]>1).map(a=>a[3]+a[4]))].slice(0,120);tx.scale(tk,tk);tx.textAlign='center';tx.textBaseline='middle';
  hizlar.forEach((h,i)=>{const x=i*128+64;tx.fillStyle='#d21f26';tx.beginPath();tx.arc(x,64,61,0,7);tx.fill();tx.fillStyle='#fff';tx.beginPath();tx.arc(x,64,46,0,7);tx.fill();tx.fillStyle='#111';tx.font='bold '+(h.length>2?50:62)+'px Arial,sans-serif';tx.fillText(h,x,68);tabUV['1'+h]=[i*128/2048,1-128/2048,(i+1)*128/2048,1]});
  yonler.forEach((s,i)=>{const x=(i%8)*256,y=128+Math.floor(i/8)*128,L=s.slice(1).split('\n');tx.fillStyle=s[0]==='2'?'#0b7a43':'#1b4fa0';tx.fillRect(x+2,y+2,252,124);tx.strokeStyle='#fff';tx.lineWidth=4;tx.strokeRect(x+8,y+8,240,112);tx.fillStyle='#fff';const b=L.length>2?30:L.length>1?36:44;L.forEach((m,k)=>{let f=b;tx.font='bold '+f+'px Arial,sans-serif';const w=tx.measureText(m).width;if(w>222){f=Math.max(13,f*222/w);tx.font='bold '+f+'px Arial,sans-serif'}tx.fillText(m,x+128,y+64+(k-(L.length-1)/2)*(b+3)+2)});tabUV[s]=[x/2048,1-(y+128)/2048,(x+256)/2048,1-y/2048]});
  const tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=8;const tabela=mal({map:tt,roughness:.55,alphaTest:.5},{foto:'40.,90.'});
  return{tabela,tabUV,bina,yol,zemin,bitki:b,direk:y.yapGeo(),direkM:mal({vertexColors:true,roughness:.55,metalness:.3},{foto:'24.,55.'}),ampul:l.yapGeo(),ampulM:isik({k:5,gun:.12}),birak(){t.dispose();tt.dispose()}}}

/* ---------- örtü renkleri ---------- */
const R0=[[1.12,.95,.58],[.54,.52,.48],[.56,.555,.54],[.5,.72,.3],[.34,.46,.2],[1.15,.96,.5],[.66,.66,.36],[.12,.19,.21],[.5,.6,.34],[.36,.68,.26],[.62,.58,.34]];
const TA=[[1.25,1.03,.54],[.58,.72,.3],[.72,.56,.38],[1.05,.92,.5],[.46,.64,.26]];
export const ortuRenk=(V,x,z)=>{const o=V.ort(x,z);if(o===5||!o){const a=Math.floor((x+z*.31)/150),b=Math.floor((z-x*.27)/110),h=Math.abs(Math.sin(a*127.1+b*311.7)*43758.5453)%1;return o||h>.45?TA[Math.floor(h*4.99)]:R0[0]}return R0[o]};
const ACIK=new Set([0,4,8,13,14,15,16,17]),BOYA=[[1,1,1],[1.02,.97,.86],[1.05,.92,.78],[.95,1,.88],[.9,.97,1.05],[1.06,.88,.82],[1.05,1,.74],[.92,.92,.92],[1.08,.85,.7],[1,1,1]];
const KIR=['#a24a30','#8f3f2b','#b3593a','#9a5540','#7d3a2b'].map(h=>renk(h));

export function* karoKur(V,I,J,M,kal){const c={I,J,g:new T.Group,yakin:null,kutu:[],sabit:[],daire:[],bitti:0},x0=V.X0+I*KB,z0=V.Z0+J*KB,q=I+J*V.NX,r=uret(q+1);c.g.position.set(x0+OX,0,z0+OZ);c.g.updateMatrix();c.g.matrixAutoUpdate=false;c.x0=x0;c.z0=z0;
  const H=V.H,ekle=(g,m,o={})=>{const e=new T.Mesh(g,m);e.castShadow=!!o.golge;e.receiveShadow=true;if(o.kat)e.layers.set(o.kat);e.matrixAutoUpdate=false;(o.g||c.g).add(e);return e};
  /* ---- zemin: 8 m ızgara ---- */
  const n=32,h=KB/n,Y=new Float32Array((n+3)*(n+3));for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++)Y[(j+1)*(n+3)+i+1]=H(x0+i*h,z0+j*h);yield;
  const y0=(x,z)=>{const a=clamp(x/h,0,n-.001),b=clamp(z/h,0,n-.001),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,w=(j+1)*(n+3)+i+1;return lerp(lerp(Y[w],Y[w+1],u),lerp(Y[w+n+3],Y[w+n+4],u),v)};
  const dol=new Uint8Array(128*128),isa=(x,z,R,v)=>{const a=Math.max(0,Math.floor((x-R)/2)),b=Math.min(127,Math.floor((x+R)/2)),d=Math.max(0,Math.floor((z-R)/2)),e=Math.min(127,Math.floor((z+R)/2)),R2=(R+.7)*(R+.7);for(let j=d;j<=e;j++)for(let i=a;i<=b;i++){const u=i*2+1-x,w=j*2+1-z;if(u*u+w*w<R2)dol[j*128+i]|=v}};
  const o={};for(const k of V.YK[q]){const i=V.QW[k],L=V.QS[k+1]-V.QS[k],R=V.W[i]+V.KL[i]+.3,m=Math.max(1,Math.ceil(L/Math.max(2,R)));for(let t=0;t<=m;t++){V.nokta(k,t/m,o);isa(o.x-x0,o.z-z0,R,1);if(V.S[i]>1)isa(o.x-x0,o.z-z0,R+5,4);else if(V.F[i]&1)isa(o.x-x0,o.z-z0,R+9,1)}}
  {const p=new Float32Array((n+1)*(n+1)*3),nn=new Int8Array((n+1)*(n+1)*4),a=new Float32Array((n+1)*(n+1)*4),ix=new Uint16Array(n*n*6);let w=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++,w++){const k=(j+1)*(n+3)+i+1,gx=(Y[k-1]-Y[k+1])/(2*h),gz=(Y[k-n-3]-Y[k+n+3])/(2*h),l=Math.hypot(gx,1,gz),X=x0+i*h,Z=z0+j*h;p[w*3]=i*h;p[w*3+1]=Y[k]-.05;p[w*3+2]=j*h;nn[w*4]=gx/l*127;nn[w*4+1]=127/l;nn[w*4+2]=gz/l*127;
      let R=0,G=0,B=0;for(const [u,v] of[[-5,-3],[4,-5],[5,4],[-3,5]]){const s=ortuRenk(V,X+u,Z+v);R+=s[0];G+=s[1];B+=s[2]}const f=.25*(.93+.14*Math.abs(Math.sin(X*.013+Z*.021)));a[w*4]=R*f;a[w*4+1]=G*f;a[w*4+2]=B*f;a[w*4+3]=dol[Math.min(127,j*4)*128+Math.min(127,i*4)]&5?1:0}
    w=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const e=j*(n+1)+i,f=e+n+1;ix[w++]=e;ix[w++]=f;ix[w++]=e+1;ix[w++]=e+1;ix[w++]=f;ix[w++]=f+1}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,4,true));g.setAttribute('aR',new T.BufferAttribute(a,4));g.setIndex(new T.BufferAttribute(ix,1));ekle(g,M.zemin,{kat:1})}
  yield;
  /* ---- yollar ---- */
  {const p=[],nn=[],ay=[],aj=[],ix=[],LK=V.CK[q],e={},e2={};let say=0;const LB=[];
    const serit=(k,en,dy,sira,tur)=>{const i=V.QW[k],L=V.QS[k+1]-V.QS[k],m=Math.max(1,Math.ceil(L/8.5)),W=V.W[i],hs=((i*.61803)%1)*.98+(c.lamba?.(i)?2:0),b=p.length/3,ne=en.length;for(let t=0;t<=m;t++){V.nokta(k,t/m,e);const ray=tur===5&&V.yakin(e.x,e.z,e2,i=>V.S[i]<7).e<1.5?0:1.7,s=lerp(V.QS[k],V.QS[k+1],t/m),dj=Math.min(V.QJ[k]+t/m*L,V.QJ[k+1]+(1-t/m)*L);for(const a of en){const x=e.x-e.dz*a,z=e.z+e.dx*a,y=e.ky===e.ky?Math.max(e.ky,H(x,z)):H(x,z);p.push(x-x0,y+dy,z-z0);const u=clamp(Math.round((x-x0)/h),0,n),v=clamp(Math.round((z-z0)/h),0,n),w=(v+1)*(n+3)+u+1;nn.push((Y[w-1]-Y[w+1])/(2*h),1,(Y[w-n-3]-Y[w+n+3])/(2*h));ay.push(a,s,tur===5?ray:W,tur);aj.push(dj,sira,hs)}}
      for(let t=0;t<m;t++)for(let a=0;a<ne-1;a++){const u=b+t*ne+a,v=u+ne;ix.push(u,u+1,v,u+1,v+1,v)}};
    /* otoyol ve bölünmüş ana yol: sağda çelik bariyer, ortada beton bariyer; kavşak ağızlarında boşluk. Arabayı durdurur */
    const yb=new Yigin(),CEL=[.66,.68,.7],DRK=[.34,.35,.37],BET=[.63,.62,.58],cift=(a,b,d,f,n,C)=>{yb.dort(a,b,d,f,n,C);yb.dort(f,d,b,a,[-n[0],n[1],-n[2]],C)};
    const bariyer=(k,W)=>{const i=V.QW[k],L=V.QS[k+1]-V.QS[k],m=Math.max(1,Math.ceil(L/6)),on=[null,null];for(let t=0;t<=m;t++){V.nokta(k,t/m,e);const dj=Math.min(V.QJ[k]+t/m*L,V.QJ[k+1]+(1-t/m)*L);
      for(let sd=0;sd<2;sd++){const a=sd?-(W+.8):W+1.05,x=e.x-e.dz*a,z=e.z+e.dx*a,yr=H(x,z),cur=dj>26&&!(e.ky>yr+.6)&&V.yakin(x,z,e2,j=>j!==i&&V.S[j]<7).e>1.6?[x-x0,e.ky>yr?e.ky:yr,z-z0]:null,pr=on[sd];on[sd]=cur;if(!cur)continue;const ix=sd?-e.dz:e.dz,iz=sd?e.dx:-e.dx;
        if(!sd)yb.kutu(cur[0],cur[1]+.36,cur[2],.1,.72,.1,DRK,Math.atan2(e.dx,e.dz));if(!pr)continue;
        if(!sd){const u=.07;cift([pr[0]+ix*u,pr[1]+.44,pr[2]+iz*u],[cur[0]+ix*u,cur[1]+.44,cur[2]+iz*u],[cur[0]+ix*u,cur[1]+.76,cur[2]+iz*u],[pr[0]+ix*u,pr[1]+.76,pr[2]+iz*u],[ix,.15,iz],CEL)}
        else{const q=(P,u,y)=>[P[0]+ix*u,P[1]+y,P[2]+iz*u];cift(q(pr,.32,-.1),q(cur,.32,-.1),q(cur,.1,.85),q(pr,.1,.85),[ix*.95,.3,iz*.95],BET);cift(q(cur,-.32,-.1),q(pr,-.32,-.1),q(pr,-.1,.85),q(cur,-.1,.85),[-ix*.95,.3,-iz*.95],BET);cift(q(pr,.1,.85),q(cur,.1,.85),q(cur,-.1,.85),q(pr,-.1,.85),[0,1,0],[.7,.69,.65])}
        const ux=cur[0]-pr[0],uz=cur[2]-pr[2],l=Math.hypot(ux,uz)||1;c.sabit.push([(pr[0]+cur[0])/2+x0-ix*.25,(pr[2]+cur[2])/2+z0-iz*.25,ux/l,uz/l,l/2+.15,.5,Math.max(pr[1],cur[1])+1])}}};
    /* köprü: tabliye (1,1 m kalın), iki yanda beton korkuluk, yüksek yerde ayak. Yol şeridi tabliye kotunda çizilir (V.nokta ky) */
    const kopru=(k,i,Wy)=>{const L=V.QS[k+1]-V.QS[k],m=Math.max(1,Math.ceil(L/8.5)),Wd=Wy+1.1,TB=[.5,.49,.46],AL=[.3,.295,.28];let pr=null;for(let t=0;t<=m;t++){V.nokta(k,t/m,e);const ky=e.ky,yer=H(e.x,e.z),dj=Math.min(V.QJ[k]+t/m*L,V.QJ[k+1]+(1-t/m)*L),cur={x:e.x-x0,z:e.z-z0,y:Math.max(ky,yer),dx:e.dx,dz:e.dz,h:ky-yer,ac:[1,-1].map(sd=>dj<Wy+7||V.yakin(e.x-e.dz*Wd*sd,e.z+e.dx*Wd*sd,e2,j=>j!==i&&V.S[j]<7).e<1.8)},s=V.QS[k]+t/m*L;
        if(pr){const P=(c,a,y)=>[c.x-c.dz*a,c.y+y,c.z+c.dx*a],yk=pr.h>.7||cur.h>.7,kr=pr.h>.6||cur.h>.6,et=pr.h>.05||cur.h>.05;if(et)for(const sd of[1,-1]){const nx=-(pr.dz+cur.dz)/2*sd,nz=(pr.dx+cur.dx)/2*sd,a=Wd*sd,b=(Wd-.32)*sd;
            cift(P(pr,a,-1.1),P(cur,a,-1.1),P(cur,a,0),P(pr,a,0),[nx,0,nz],TB);if(kr&&!pr.ac[sd>0?0:1]&&!cur.ac[sd>0?0:1])cift(P(pr,a,0),P(cur,a,0),P(cur,a,.9),P(pr,a,.9),[nx,0,nz],BET);if(!kr||pr.ac[sd>0?0:1]||cur.ac[sd>0?0:1])continue;cift(P(cur,b,-.02),P(pr,b,-.02),P(pr,b,.9),P(cur,b,.9),[-nx,0,-nz],BET);cift(P(pr,a,.9),P(cur,a,.9),P(cur,b,.9),P(pr,b,.9),[0,1,0],[.7,.69,.65]);
            const mx=(pr.x+cur.x)/2-(pr.dz+cur.dz)/2*(Wd-.1)*sd,mz=(pr.z+cur.z)/2+(pr.dx+cur.dx)/2*(Wd-.1)*sd,ux=cur.x-pr.x,uz=cur.z-pr.z,l=Math.hypot(ux,uz)||1,yy=Math.max(pr.y,cur.y);c.sabit.push([mx+x0,mz+z0,ux/l,uz/l,l/2+.2,.45,yy+1.2,Math.min(pr.y,cur.y)-.3])}
          if(et)cift(P(pr,Wd,-.03),P(cur,Wd,-.03),P(cur,-Wd,-.03),P(pr,-Wd,-.03),[0,1,0],[.2,.2,.21]);if(yk){cift(P(cur,Wd,-1.1),P(pr,Wd,-1.1),P(pr,-Wd,-1.1),P(cur,-Wd,-1.1),[0,-1,0],AL)}}
        if(pr&&cur.h>3.2&&Math.floor(s/24)!==Math.floor((s-L/m)/24)&&V.yakin(e.x,e.z,e2,j=>j!==i&&!(V.F[j]&4)).e>2.5){const hh=cur.h-1.05;yb.kutu(cur.x,cur.y-1.1-hh/2,cur.z,Math.max(2.4,Wy*1.3),hh+.6,1.3,TB,Math.atan2(e.dx,e.dz))}
        pr=cur}};
    c.lamba=i=>V.S[i]>0&&V.S[i]<6&&!(V.F[i]&2)&&(V.S[i]<5||(i*7)%3>0);
    for(const k of LK){const i=V.QW[k];if(V.KL[i])serit(k,[-V.W[i]-V.KL[i],-V.W[i],0,V.W[i],V.W[i]+V.KL[i]],0,1,0);if(!(++say%24))yield}
    for(const k of LK){const i=V.QW[k],s=V.S[i],W=V.W[i],ow=V.F[i]&1,tur=s===7?5:s===8?6:s===6?7:s===0||s===1&&ow?4:s>=5?1:ow?3:V.F[i]&2?1:2;serit(k,s===7?[-1.7,1.7]:[-W,0,W],s===8?-.02:s===7?.06:.03+(6-s)*.004+(i%7)*.001,s===8?.5:s===7?3.2:1.7+(6-s)*.13+(i%7)*.02,tur);
      if(s<2&&ow&&!(V.F[i]&2))bariyer(k,W);if(V.F[i]&4&&s<7)kopru(k,i,W+V.KL[i]);
      /* lamba direkleri: 30 m arayla, kavşaktan uzak */
      if(c.lamba(i)){const a=V.QS[k],b=V.QS[k+1];for(let s2=Math.ceil(a/30)*30;s2<b;s2+=30)for(const yn of W>3.9?[1,-1]:[1]){V.nokta(k,(s2-a)/(b-a||1),e);if(Math.min(V.QJ[k]+s2-a,V.QJ[k+1]+b-s2)<W+3)continue;const m=(W+Math.max(.7,V.KL[i]*.55))*yn,x=e.x-e.dz*m-x0,z=e.z+e.dx*m-z0;LB.push([x,(e.ky===e.ky?Math.max(e.ky,H(x+x0,z+z0)):H(x+x0,z+z0))-.05,z,Math.atan2(e.dz*yn,-e.dx*yn),1,0,e.ky===e.ky?1:0])}}
      if(!(++say%24))yield}
    /* levhalar: hız sınırı sağ kenarda direkte, yön tabelası iki direkli */
    {const yt=new Yigin(),o2={};for(const a of V.tabK[q]||[]){const uv=M.tabUV[a[3]===1?'1'+a[4]:a[3]+a[4]];if(!uv)continue;V.yakin(a[0],a[1],o2,j=>V.S[j]<6);if(o2.k<0||o2.u>14)continue;const r=a[2]*PI/180,dx=Math.sin(r),dz=Math.cos(r),i=o2.i,hz=a[3]===1,m=V.W[i]+V.KL[i]+(hz?1.5:3.6),X=o2.x-dz*m,Z=o2.z+dx*m,kk=V.kopru(o2.x,o2.z),yer=H(X,Z),y=kk>yer&&kk<yer+1.5?kk:yer,gw=hz?.5:2.3,y0=hz?2.1:2.7,y1=hz?3.1:5,UV=[uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]],x=X-x0,z=Z-z0,rx=-dz,rz=dx;
        if(V.yakin(X,Z,e2,j=>V.S[j]<7).e<.8)continue;
        yt.dort([x-rx*gw,y+y0,z-rz*gw],[x+rx*gw,y+y0,z+rz*gw],[x+rx*gw,y+y1,z+rz*gw],[x-rx*gw,y+y1,z-rz*gw],[-dx,0,-dz],[1,1,1],0,UV);const bx=dx*.04,bz=dz*.04;if(!hz)yb.dort([x+rx*gw+bx,y+y0,z+rz*gw+bz],[x-rx*gw+bx,y+y0,z-rz*gw+bz],[x-rx*gw+bx,y+y1,z-rz*gw+bz],[x+rx*gw+bx,y+y1,z+rz*gw+bz],[dx,0,dz],[.42,.44,.46]);
        for(const u of hz?[0]:[-gw+.25,gw-.25]){const px=x+rx*u+dx*.09,pz=z+rz*u+dz*.09;yb.kutu(px,y+(hz?y0:y1)/2-.15,pz,hz?.07:.12,(hz?y0:y1)+.3,hz?.07:.12,[.5,.52,.54],r);c.sabit.push([px+x0,pz+z0,1,0,.1,.1,y+y1,y-.5])}}
      if(yt.p.length){const g=yt.yapGeo();ekle(g,M.tabela,{golge:0})}}
    c.LB=LB;if(yb.p.length){const g=yb.yapGeo();g.deleteAttribute('uv');ekle(g,M.direkM,{golge:1})}if(p.length){const g=new T.BufferGeometry,N8=new Int8Array(nn.length/3*4);for(let i=0;i<nn.length/3;i++){const a=nn[i*3],b=nn[i*3+2],l=Math.hypot(a,1,b);N8[i*4]=a/l*127;N8[i*4+1]=127/l;N8[i*4+2]=b/l*127}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(N8,4,true));g.setAttribute('aY',new T.Float32BufferAttribute(ay,4));g.setAttribute('aJ',new T.Float32BufferAttribute(aj,3));g.setIndex(ix);ekle(g,M.yol,{kat:1})}}
  yield;
  /* ---- binalar ---- */
  const O=orgu(),D=V.bina;let say=0;
  const cp=cepHaz(V,q);/* fotoğraftan kurulan cephe hattı: caddenin iki yanında kesintisiz duvar (içinden geçilmez) */if(cp?.s){/* tabanı oyun yolunun asfaltına düşen parça kurulmaz (yol üstünde duvar olmaz) */const oy={},yd=(x,z)=>V.yakin(x+x0,z+z0,oy,i=>V.S[i]<6).e<1;cp.s=cp.s.filter(e=>!(yd(e[6],e[7])||yd(e[8],e[9])||yd((e[6]+e[8])/2,(e[7]+e[9])/2)));const say=new Map,an=(x,z)=>Math.round((x+x0)*2)+'_'+Math.round((z+z0)*2);const tep=new Map;for(const e of cp.s)for(const k of[an(e[6],e[7]),an(e[8],e[9])]){say.set(k,(say.get(k)||0)+1);tep.set(k,Math.min(tep.get(k)??1e9,e[11]))}
    for(const e of cp.s){const L=Math.hypot(e[8]-e[6],e[9]-e[7]),tx=(e[8]-e[6])/L,tz=(e[9]-e[7])/L;cepEk(c,cp,e,[e[6],e[7]],[e[8],e[9]],e[10],e[11]);{const ax=e[6]+tz*7,az=e[7]-tx*7,bx=e[8]+tz*7,bz=e[9]-tx*7;if(!yd(ax,az)&&!yd(bx,bz)&&!yd((ax+bx)/2,(az+bz)/2))cepEk(c,cp,e,[bx,bz],[ax,az],Math.min(e[10],V.H(ax+x0,az+z0),V.H(bx+x0,bz+z0))-.3,e[11])}{const ya=Math.min(V.H(e[6]+x0,e[7]+z0),V.H(e[8]+x0,e[9]+z0))-.3;if(ya<e[10]-.1&&e[5]>12)cepEk(c,cp,[0,e[1],e[2],e[3]+e[5]-3,e[4],3],[e[6],e[7]],[e[8],e[9]],ya,e[10])}c.kutu.push([(e[6]+e[8])/2+tz*.6+x0,(e[7]+e[9])/2-tx*.6+z0,tx,tz,L/2,.6,e[11]]);
      /* hattın bittiği uç: caddeden geriye doğru 7 m'lik yan duvar (cephenin son 7 metresi, yazılar düz okunacak yönde); bina kâğıt gibi ince görünmez */for(const [x,z,son] of[[e[6],e[7],0],[e[8],e[9],1]]){const kk=an(x,z),tek=say.get(kk)===1,yl=tek?e[10]:tep.get(kk);if(tek||e[11]>yl+1.5){const sc=e[4]/Math.hypot(e[8]-e[6],e[9]-e[7]),w=Math.min(e[4],7*sc),m=w/sc,ph=tek?e[5]:Math.max(2,Math.round(e[5]*(e[11]-yl)/(e[11]-e[10])));cepEk(c,cp,[0,e[1],son?e[2]+e[4]-w:e[2]+w,e[3],son?w:-w,ph],[x,z],[x+tz*m,z-tx*m],yl,e[11])}}}}
  for(let b=V.bbas[q];b<V.bbas[q+1];b++){if(cp?.G.has(b))continue;const w=b*10;binaKur(O,V,c,(D[w]|D[w+1]<<8)/250,(D[w+2]|D[w+3]<<8)/250,(D[w+4]+.5)/256*PI,D[w+5]/4,D[w+6]/4,cp?.K.get(b)??(D[w+7]&31),D[w+7]>>5,D[w+8],D[w+9],cp,b);if(!(++say%30))yield}
  {let ki=0;for(const k of V.KO[q]||[]){if(!cp?.G.has(-(ki+1)))koseliKur(O,V,c,k,r,cp,ki);ki++;yield}}
  for(const k of V.camiK[q]||[]){camiKur(O,V,c,...k);yield}
  for(const f of V.yapiK?.[q]||[]){f(O,c);yield}
  if(O.I.length)ekle(O.yap(),M.bina,{golge:1});cepBitir(c,q,ekle);if(V.yolF?.[q])yolFKur(c,q,V.yolF[q],V,ekle);
  /* bina ve yol dolu haritası: ağaçlar boş yere dikilir */
  for(const k of c.kutu){const X=k[0]-x0,Z=k[1]-z0,R=Math.hypot(k[4],k[5]),m=1.6;for(let j=Math.max(0,Math.floor((Z-R-2)/2));j<=Math.min(127,(Z+R+2)/2);j++)for(let i=Math.max(0,Math.floor((X-R-2)/2));i<=Math.min(127,(X+R+2)/2);i++){const u=i*2+1-X,v=j*2+1-Z;if(Math.abs(u*k[2]+v*k[3])<k[4]+m&&Math.abs(u*k[3]-v*k[2])<k[5]+m)dol[j*128+i]|=2}}
  yield;
  /* ---- ağaçlar ---- */
  const AG=[],bos=(x,z,v=3)=>x>1&&z>1&&x<KB-1&&z<KB-1&&!(dol[(z>>1)*128+(x>>1)]&v)&&!(V.yasak&&V.yasak(x+x0,z+z0)),dik=(x,z,b,t)=>AG.push([x,H(x+x0,z+z0)-.12,z,r()*6.28,b*(.85+r()*.35),t]);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const t=V.ort(x0+i*16+8,z0+j*16+8),n=t===4?2.4:t===3?.55:t===8?1.1:t===6?1.7:t===10?.7:t===1?.3:t===0?.06:t===5?.025:t===2?.04:0;for(let k=n;k>0;k--)if(r()<k){const x=(i+r())*16,z=(j+r())*16;if(bos(x,z))dik(x,z,t===6?.75:t===4?1.5:t===10?.6:t===1?1:1.25,t)}}
  /* cadde ağaçları */
  for(const k of V.CK[q]){const i=V.QW[k];if(V.S[i]>4||V.S[i]<1||V.F[i]&2||!V.KL[i]&&V.S[i]>1||(i*13)%5<2||V.F[i]&16)continue;const a=V.QS[k],b=V.QS[k+1];for(let s=Math.ceil(a/11)*11;s<b;s+=11){if(Math.round(s/11)%3===0)continue;V.nokta(k,(s-a)/(b-a||1),o);if(Math.min(V.QJ[k]+s-a,V.QJ[k+1]+b-s)<V.W[i]+6)continue;for(const e of[-1,1]){const m=(V.W[i]+Math.max(1,V.KL[i]*.7))*e,x=o.x-o.dz*m-x0,z=o.z+o.dx*m-z0;if(x<0||z<0||x>=KB||z>=KB||dol[(z>>1)*128+(x>>1)]&2)continue;const en=V.yakin(x+x0,z+z0,{});if(en.i!==i&&en.e<1.4)continue;dik(x,z,.95,1)}}}
  yield;
  if(AG.length){const L=AG.map(a=>{const b=(a[5]===4?2.7:1.9)*a[4];return[a[0],a[1],a[2],a[3],[b,b*1.25,b],a[5]===4?ORMAN[a[0]*7&3]:YES[a[0]*7&3]]});c.kume=cogul(M.bitki.cali,M.bitki.caliM,L,{golge:0});c.g.add(c.kume)}
  c.AG=AG;c.bitti=1;return c}
const YES=['#c3cfa6','#b5c79c','#d2d6ae','#aebf93'],ORMAN=['#8fa57f','#7f9a72','#9caf86','#87a07e'],DAL=['#ffffff','#e9f2d0','#dcebd2','#cfdcae'];
const o3=new T.Object3D,cc=new T.Color;
export function cogul(geo,mat,L,o={}){const q=new T.InstancedMesh(geo,mat,L.length);L.forEach((a,i)=>{o3.position.set(a[0],a[1],a[2]);o3.rotation.set(0,a[3]||0,0);if(Array.isArray(a[4]))o3.scale.set(...a[4]);else o3.scale.setScalar(a[4]||1);o3.updateMatrix();q.setMatrixAt(i,o3.matrix);if(a[5])q.setColorAt(i,cc.set(a[5]))});q.castShadow=o.golge!==0;q.receiveShadow=o.al!==0;q.layers.set(o.kat??0);q.matrixAutoUpdate=false;q.computeBoundingSphere();return q}
/* yakındaki ayrıntılar: gerçek ağaçlar, lamba direkleri */
export function* yakinKur(c,M,enCok=140){const g=new T.Group;c.g.add(g);c.yakin=g;const A=c.AG||[],s=Math.max(1,A.length/enCok),L=[],K=[];A.forEach((a,i)=>{if(Math.floor(i/s)!==Math.floor((i-1)/s)||!i)L.push(a);else K.push(a)});
  if(L.length){g.add(cogul(M.bitki.agacG,M.bitki.kabukM,L.map(a=>[a[0],a[1],a[2],a[3],a[4]*(a[5]===4?1.35:1)])));yield;g.add(cogul(M.bitki.agacY,M.bitki.agacM,L.map((a,i)=>[a[0],a[1],a[2],a[3],a[4]*(a[5]===4?1.35:1),a[5]===4?ORMAN[i&3]:DAL[i&3]])))}yield;
  if(K.length)g.add(cogul(M.bitki.cali,M.bitki.caliM,K.map((a,i)=>{const b=(a[5]===4?2.7:1.9)*a[4];return[a[0],a[1],a[2],a[3],[b,b*1.25,b],a[5]===4?ORMAN[i&3]:YES[i&3]]}),{golge:0}));
  if(c.LB?.length){g.add(cogul(M.direk,M.direkM,c.LB));g.add(cogul(M.ampul,M.ampulM,c.LB,{golge:0,al:0}))}
  if(!c.daire.length){for(const a of L)c.daire.push([a[0]+c.x0,a[2]+c.z0,.24*a[4]]);for(const a of c.LB||[])if(!a[6])c.daire.push([a[0]+c.x0,a[2]+c.z0,.16])}
  if(c.kume)c.kume.visible=false;g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})}
export const yakinSil=c=>{if(!c.yakin)return;c.yakin.traverse(o=>{if(o.isInstancedMesh)o.dispose()});c.g.remove(c.yakin);c.yakin=null;if(c.kume)c.kume.visible=true};
export const karoSil=c=>{yakinSil(c);c.sil=1;c.g.traverse(o=>{if(o.userData.cep){o.material.map?.dispose();o.material.dispose()}if(o.isInstancedMesh)o.dispose();else o.geometry?.dispose()});c.g.parent?.remove(c.g)};

/* ---------- bina örgüsü ---------- */
/* ---------- gerçek cephe: sokak fotoğraflarından bir kerelik çıkarılmış doku (bursa/cep/<karo>_<sayfa>.webp; araclar/bursa/cephe_foto.py) ----------
   Bina sabittir, dokusu üstüne yapışıktır: araba ilerlerken fotoğraf değişmez. Gök görünen yer saydamdır (çatı çizgisi fotoğraftaki gibi). */
const cepHaz=(V,q)=>{const cp=V.cep?.[q];if(!cp)return null;cp.K??=new Map(cp.k);cp.W??=new Map(cp.w.map(e=>[e[0],e]));cp.G??=new Set(cp.g||[]);return cp};
function cepEk(c,cp,e,A,B,y0,y1){const g=(c.cep??=[])[e[1]]??={P:[],U:[],I:[]},s=g.P.length/3,H=cp.h[e[1]],u0=(e[2]+.5)/2048,u1=(e[2]+e[4]-.5)/2048,v0=(e[3]+.5)/H,v1=(e[3]+e[5]-.5)/H;g.P.push(A[0],y0,A[1],B[0],y0,B[1],B[0],y1,B[1],A[0],y1,A[1]);g.U.push(u0,v1,u1,v1,u1,v0,u0,v0);g.I.push(s,s+1,s+2,s,s+2,s+3)}
function cepBitir(c,q,ekle){if(!c.cep)return;c.cep.forEach((g,p)=>{if(!g)return;const ge=new T.BufferGeometry;ge.setAttribute('position',new T.Float32BufferAttribute(g.P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(g.U,2));ge.setIndex(g.I);ge.computeVertexNormals();
  const t=new T.Texture;t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const m=mal({map:t,roughness:1,alphaTest:.5,side:T.DoubleSide},{foto:'-1.,0.'}),e=ekle(ge,m,{golge:1});e.userData.cep=1;e.visible=false;
  fetch('bursa/cep/'+q+'_'+p+'.webp').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none'})).then(b=>/* telefon ve tablette yarı boy: bellek */navigator.maxTouchPoints>1&&b.width>1024?createImageBitmap(b,{premultiplyAlpha:'none',resizeWidth:b.width>>1,resizeHeight:b.height>>1,resizeQuality:'medium'}).then(k=>(b.close(),k),()=>b):b).then(b=>{if(c.sil){b.close();return}t.image=b;t.needsUpdate=true;e.visible=true}).catch(()=>{/* createImageBitmap bu tarayıcıda olmadıysa (eski Safari): düz resim öğesiyle */const r=new Image;r.onload=()=>{if(c.sil)return;t.image=r;t.needsUpdate=true;e.visible=true};r.src='bursa/cep/'+q+'_'+p+'.webp'})});c.cep=null}
/* gerçek yol yüzeyi: fotoğraflardan çıkarılmış asfalt, şerit çizgisi, ray (bursa/yolf/<karo>_<sayfa>.webp; araclar/bursa/yol_foto.py); oyunun yolunun hemen üstüne serilir */
function yolFKur(c,q,yf,V,ekle){const G=[];for(const e of yf.s){const g=G[e[0]]??={P:[],U:[],I:[]},Hs=yf.h[e[0]],gen=Math.max(Math.hypot(e[7]-e[5],e[8]-e[6]),Math.hypot(e[9]-e[11],e[10]-e[12])),nu=Math.max(1,Math.ceil(gen/3.5)),nv=3,s=g.P.length/3;
    for(let b=0;b<=nv;b++)for(let a=0;a<=nu;a++){const u=a/nu,v=b/nv,x=(e[5]*(1-u)+e[7]*u)*(1-v)+(e[11]*(1-u)+e[9]*u)*v,z=(e[6]*(1-u)+e[8]*u)*(1-v)+(e[12]*(1-u)+e[10]*u)*v;g.P.push(x,V.H(x+c.x0,z+c.z0)+.045,z);g.U.push((e[1]+.5+u*(e[3]-1))/2048,(e[2]+.5+v*(e[4]-1))/Hs)}
    for(let b=0;b<nv;b++)for(let a=0;a<nu;a++){const k=s+b*(nu+1)+a;g.I.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}}
  G.forEach((g,p)=>{if(!g)return;const ge=new T.BufferGeometry;ge.setAttribute('position',new T.Float32BufferAttribute(g.P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(g.U,2));ge.setAttribute('normal',new T.Float32BufferAttribute(g.P.map((v,i)=>i%3===1?1:0),3));ge.setIndex(g.I);
    const t=new T.Texture;t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const m=mal({map:t,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},{foto:'-1.,0.'}),e=ekle(ge,m,{});e.userData.cep=1;e.visible=false;
    fetch('bursa/yolf/'+q+'_'+p+'.webp').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none'})).then(b=>{if(c.sil){b.close();return}t.image=b;t.needsUpdate=true;e.visible=true}).catch(()=>{})})}
function orgu(){const P=[],N=[],K=[],C=[],YK=[],I=[];return{P,I,
  /* dört köşe (dıştan bakınca saatin tersine), yön, doku köşeleri, renk (altta koyu) */
  dort(a,b,c,d,n,uv,kt,r0,r1,yer){const s=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++){N.push(n[0]*127,n[1]*127,n[2]*127,0);K.push(uv[i*2],uv[i*2+1],kt);const r=i<2?r0:r1;C.push(r[0],r[1],r[2]);YK.push([a,b,c,d][i][1]-yer)}I.push(s,s+1,s+2,s,s+2,s+3)},
  uc(a,b,c,n,uv,kt,r,yer){const s=P.length/3;P.push(...a,...b,...c);for(let i=0;i<3;i++){N.push(n[0]*127,n[1]*127,n[2]*127,0);K.push(uv[i*2],uv[i*2+1],kt);C.push(r[0],r[1],r[2]);YK.push([a,b,c][i][1]-yer)}I.push(s,s+1,s+2)},
  /* hazır three.js örgüsü ekle (kubbe, minare); tek renk */
  geo(g,r,yer,kt=-3){const p=g.attributes.position,n=g.attributes.normal,s=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i)*127,n.getY(i)*127,n.getZ(i)*127,0);K.push(g.attributes.uv?g.attributes.uv.getX(i):0,g.attributes.uv?g.attributes.uv.getY(i):0,kt);C.push(r[0],r[1],r[2]);YK.push(p.getY(i)-yer)}if(g.index)for(let i=0;i<g.index.count;i++)I.push(s+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(s+i);g.dispose()},
  yap(){const g=new T.BufferGeometry,n=P.length/3,c=new Uint16Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)c[i*4+k]=clamp(C[i*3+k]/1.5,0,1)*65535;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true));g.setAttribute('aU',new T.Float32BufferAttribute(K,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aYk',new T.Float32BufferAttribute(YK,1));g.setIndex(I);return g}}}
const karart=(r,k)=>[r[0]*k,r[1]*k,r[2]*k],SK=[[-1,1,1,1,0,1],[1,1,1,-1,1,0],[1,-1,-1,-1,0,-1],[-1,-1,-1,1,-1,0]];
/* kat kaplaması seçimi: batıdaki yeni semtlerde koyu ve camlı, eski semtlerde açık boyalı */
const YENI=[1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,0,4,8,0],ESKI=[0,4,8,14,15,16,0,17,8,13,4,16,0,5,17,15,0,8];
function kap(V,x,tip,h){if(tip===2)return 21;if(tip===4)return h%5<3?22:23;if(tip===3)return 23;if(tip===1)return 17;const L=x<16500?YENI:ESKI;return L[h%L.length]}
/* tip 0 apartman 1 ev 2 fabrika 3 okul/kamu 4 işyeri; by: ön yüz 2 bit, dükkân, çatı 2 bit */
function binaKur(O,V,c,X,Z,a,hu,hv,kat,tip,by,h,cp,bi){const co=Math.cos(a),s=Math.sin(a),wx=c.x0+X,wz=c.z0+Z,D=(u,v)=>[X+u*co-v*s,Z+u*s+v*co],ys=[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>{const q=D(k[0]*hu,k[1]*hv);return V.H(q[0]+c.x0,q[1]+c.z0)}),alt=Math.min(...ys)-.7,ust=Math.max(...ys),on=by&3,dk=by>>2&1,cat=by>>3&3,kt=kap(V,wx,tip,h),k=V.kareler[kt],
    gy=(ys[0]+ys[1]+ys[2]+ys[3])/4,kh=tip===2?6.5+h%4:3,boy=tip===2?kh*kat:kat*kh+(dk?1.2:0),y1=Math.max(gy+boy,ust+2.4),t0=ACIK.has(kt)&&tip<2?BOYA[(h>>3)%10]:tip===2?BOYA[(h>>2)%10]:[.92+(h%7)*.03,.92+(h%5)*.035,.92+(h%6)*.03],yan=kt!==13&&tip===0&&hu*hv>40,k3=V.kareler[13];
  if(tip===1&&Math.hypot(wx-KOY[0],wz-KOY[1])<KOY[2])return koyEvi(O,D,c,wx,wz,co,s,hu,hv,on,h,alt,gy,ust);
  c.kutu.push([wx,wz,co,s,hu,hv,y1]);
  for(let f=0;f<4;f++){{const ce=cp&&cp.W.get(bi*4+f);if(ce){const q=SK[f];cepEk(c,cp,ce,D(q[0]*hu,q[1]*hv),D(q[2]*hu,q[3]*hv),alt,y1);continue}}const q=SK[f],A=D(q[0]*hu,q[1]*hv),B=D(q[2]*hu,q[3]*hv),n=[q[4]*co-q[5]*s,0,q[4]*s+q[5]*co],L=2*(f%2?hv:hu),yn=yan&&(f-on)%2!==0&&(h+f)%5<3,K=yn?k3:k,t=yn?[t0[0]*k[2]/k3[2],t0[1]*k[3]/k3[3],t0[2]*k[4]/k3[4]]:t0,na=L/K[0],nu=na<1?Math.max(.35,Math.round(na*2)/2)||.5:Math.round(na),u0=(h%3)*.0,shop=dk&&f===on,y0=shop?gy+4.2:alt,v1=tip===2?(y1-y0)/kh:(y1-y0)/(kh*K[1]);
    O.dort([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],n,[u0,v1,u0+nu,v1,u0+nu,0,u0,0],yn?13:kt,karart(t,shop?1:.74),t,gy);
    if(shop){const st=(h*7+f)%12,ly=18+(st>>2),vs=(st&3)/4,m=Math.max(1,Math.round(L/16*3)/3),uo=(h%4)/4;O.dort([A[0],gy,A[1]],[B[0],gy,B[1]],[B[0],y0,B[1]],[A[0],y0,A[1]],n,[uo,vs+.243,uo+m,vs+.243,uo+m,vs+.007,uo,vs+.007],ly,[1,1,1],[1.05,1.05,1.05],gy);O.dort([A[0],alt,A[1]],[B[0],alt,B[1]],[B[0],gy,B[1]],[A[0],gy,A[1]],n,[0,0,1,0,1,1,0,1],-3,[.2,.19,.18],[.24,.23,.21],gy)}}
  if(cat===1){const p=[[-1,1],[1,1],[1,-1],[-1,-1]].map(k=>{const q=D(k[0]*hu,k[1]*hv);return[q[0],y1,q[1]]});O.dort(...p,[0,1,0],[0,0,1,0,1,1,0,1],-2,tip===2?[.36,.37,.38]:[.34,.325,.3],tip===2?[.36,.37,.38]:[.34,.325,.3],gy);
    if(tip!==2&&hu>5&&hv>4){const u=(h%5-2)*.18*hu;kutuEk(O,D,u,0,1.7,1.4,y1,y1+2.3,co,s,[.4,.385,.36],gy)}}
  else kirma(O,D,co,s,hu,hv,y1,KIR[h%5],gy)}
/* Cumalıkızık evi: taş zemin kat, boyalı ve ahşap çizgili üst kat, sokağa taşan cumba, kiremit çatı */
const KOY=[28182,2692,275],EV=[[.09,.2,.4],[.62,.4,.09],[.6,.55,.45],[.33,.19,.33],[.2,.34,.17],[.52,.2,.1],[.6,.55,.45],[.34,.44,.5]],AHSAP=[.075,.045,.028],KTAS=[[.27,.24,.2],[.33,.3,.25],[.42,.38,.31]];
function koyEvi(O,D,c,wx,wz,co,s,hu,hv,on,h,alt,gy,ust){const yk=Math.max(gy+2.7,ust+.9),y1=yk+2.75,r=EV[h%8],ta=KTAS[(h>>2)%3],t=.65,U=[-hu-(on===3?t:0),hu+(on===1?t:0)],V=[-hv-(on===2?t:0),hv+(on===0?t:0)],bos=[0,0,1,0,1,1,0,1];c.kutu.push([wx,wz,co,s,hu,hv,y1]);
  for(let f=0;f<4;f++){const q=SK[f],n=[q[4]*co-q[5]*s,0,q[4]*s+q[5]*co],yer=(b,i)=>b?[q[i*2]<0?U[0]:U[1],q[i*2+1]<0?V[0]:V[1]]:[q[i*2]*hu,q[i*2+1]*hv];
    /* duvarın üstünde dikdörtgen: a..b boydan pay, y0..y1, e dışa kaçıklık */
    const kur=b=>{const A=D(...yer(b,0)),B=D(...yer(b,1)),L=Math.hypot(B[0]-A[0],B[1]-A[1]);return[L,(a,z,y0,y1,e,r0,r1=r0)=>{const P=(m,y)=>[A[0]+(B[0]-A[0])*m/L+n[0]*e,y,A[1]+(B[1]-A[1])*m/L+n[2]*e];O.dort(P(a,y0),P(z,y0),P(z,y1),P(a,y1),n,bos,-3,r0,r1,gy)}]};
    const [L0,Z]=kur(0),[L,W]=kur(1),k=.82+(h>>3)%4*.09,re=karart(r,k);Z(0,L0,alt,yk,0,karart(ta,.6),ta);W(0,L,yk,y1,0,karart(re,.8),re);
    for(const y of[yk,y1-.16])W(0,L,y,y+.17,.03,AHSAP);W(0,.17,yk,y1,.03,AHSAP);W(L-.17,L,yk,y1,.03,AHSAP);
    const m=Math.max(1,Math.floor((L-.6)/1.75)),a=L/m;for(let i=0;i<m;i++){const x=a*(i+.5);W(x-.5,x+.5,yk+.72,yk+2.22,.04,AHSAP);W(x-.4,x-.03,yk+.82,yk+2.12,.06,[.05,.07,.09],[.16,.2,.25]);W(x+.03,x+.4,yk+.82,yk+2.12,.06,[.05,.07,.09],[.16,.2,.25])}
    if(f===on){const x=L0*(h%2?.3:.7),y=Math.min(gy+.02,yk-2.2);Z(x-.75,x+.75,y,y+2.15,.04,karart(AHSAP,.7));Z(x-.62,x+.62,y,y+2.02,.06,[.13,.07,.035],[.17,.09,.045]);const x2=L0-x;Z(x2-.42,x2+.42,yk-1.5,yk-.55,.04,AHSAP);Z(x2-.33,x2+.33,yk-1.41,yk-.64,.06,[.04,.05,.06])}}
  /* cumbanın altı */
  const p=[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]].map(k=>{const q=D(...k);return[q[0],yk,q[1]]});O.dort(...p,[0,-1,0],bos,-3,AHSAP,AHSAP,gy);
  const mu=(U[0]+U[1])/2,mv=(V[0]+V[1])/2;kirma(O,(u,v)=>D(u+mu,v+mv),co,s,(U[1]-U[0])/2,(V[1]-V[0])/2,y1,karart(KIR[h%5],.8),gy)}
function kutuEk(O,D,u,v,a,b,y0,y1,co,s,r,yer){for(let f=0;f<4;f++){const q=SK[f],A=D(u+q[0]*a,v+q[1]*b),B=D(u+q[2]*a,v+q[3]*b);O.dort([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],[q[4]*co-q[5]*s,0,q[4]*s+q[5]*co],[0,0,1,0,1,1,0,1],-3,r,r,yer)}const p=[[-1,1],[1,1],[1,-1],[-1,-1]].map(k=>{const q=D(u+k[0]*a,v+k[1]*b);return[q[0],y1,q[1]]});O.dort(...p,[0,1,0],[0,0,1,0,1,1,0,1],-3,r,r,yer)}
/* kırma çatı: saçaklı, kiremit */
function kirma(O,D,co,s,hu,hv,y,r,yer){const e=.55,a=hu+e,b=hv+e,uz=a>=b,h=clamp(Math.min(a,b)*.42,.8,3.4),m=Math.abs(a-b),P=(u,v,Y)=>{const q=D(u,v);return[q[0],Y,q[1]]},R1=uz?P(-m,0,y+h):P(0,-m,y+h),R2=uz?P(m,0,y+h):P(0,m,y+h),kis=Math.min(a,b),eg=Math.hypot(kis,h),ny=kis/eg,nh=h/eg,n=(u,v)=>[(u*co-v*s)*nh,ny,(u*s+v*co)*nh],A=P(-a,b,y),B=P(a,b,y),C=P(a,-b,y),E=P(-a,-b,y);
  if(uz){O.dort(A,B,R2,R1,n(0,1),[-a,0,a,0,m,eg,-m,eg],-1,r,r,yer);O.dort(C,E,R1,R2,n(0,-1),[-a,0,a,0,m,eg,-m,eg],-1,r,r,yer);O.uc(B,C,R2,n(1,0),[-b,0,b,0,0,eg],-1,r,yer);O.uc(E,A,R1,n(-1,0),[-b,0,b,0,0,eg],-1,r,yer)}
  else{O.dort(B,C,R1,R2,n(1,0),[-b,0,b,0,m,eg,-m,eg],-1,r,r,yer);O.dort(E,A,R2,R1,n(-1,0),[-b,0,b,0,m,eg,-m,eg],-1,r,r,yer);O.uc(A,B,R2,n(0,1),[-a,0,a,0,0,eg],-1,r,yer);O.uc(C,E,R1,n(0,-1),[-a,0,a,0,0,eg],-1,r,yer)}
  const w=[.42,.4,.37];O.dort(E,C,B,A,[0,-1,0],[0,0,1,0,1,1,0,1],-3,w,w,yer)}
/* köşeli büyük binalar: gerçek izinden duvar, düz çatı */
function koseliKur(O,V,c,k,r,cp,ki){const n=k.p.length/2,P=[];let al=0;for(let i=0;i<n;i++)P.push([k.p[i*2]/20,k.p[i*2+1]/20]);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];al+=a[0]*b[1]-b[0]*a[1]}if(al>0)P.reverse();const kat=cp?.K.get(-(ki+1))??(k.t&31),tip=k.t>>5&7,h=(Math.abs(k.p[0]*31+k.p[1]*17)|0)%251,ys=P.map(q=>V.H(q[0]+c.x0,q[1]+c.z0)),alt=Math.min(...ys)-.7,gy=ys.reduce((a,b)=>a+b)/n,kt=kap(V,c.x0+P[0][0],tip,h),K=V.kareler[kt],kh=tip===2?8:3,y1=Math.max(gy+kat*kh,Math.max(...ys)+2.4),t=ACIK.has(kt)?BOYA[h%10]:[1,1,1];
  for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.3)continue;{const ce=cp&&cp.W.get(-(ki*64+i+1));if(ce){cepEk(c,cp,ce,A,B,alt,y1);c.kutu.push([(A[0]+B[0])/2+(B[1]-A[1])/L*.6+c.x0,(A[1]+B[1])/2-(B[0]-A[0])/L*.6+c.z0,(B[0]-A[0])/L,(B[1]-A[1])/L,L/2,.6,y1]);continue}}const nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,nu=L/K[0]<1?Math.max(.12,L/K[0]):Math.round(L/K[0]),v1=(y1-alt)/(tip===2?kh:kh*K[1]);O.dort([A[0],alt,A[1]],[B[0],alt,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],[nx,0,nz],[0,v1,nu,v1,nu,0,0,0],kt,karart(t,.76),t,gy);c.kutu.push([(A[0]+B[0])/2-nx*.6+c.x0,(A[1]+B[1])/2-nz*.6+c.z0,(B[0]-A[0])/L,(B[1]-A[1])/L,L/2,.6,y1])}
  const I=T.ShapeUtils.triangulateShape(P.map(q=>new T.Vector2(q[0],q[1])),[]),cr=tip===2?[.36,.37,.38]:[.34,.325,.3];for(const t3 of I){let[a,b,d]=t3.map(i=>P[i]);if((b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1])<0)[b,d]=[d,b];O.uc([a[0],y1,a[1]],[b[0],y1,b[1]],[d[0],y1,d[1]],[0,1,0],[0,0,1,0,1,1],-2,cr,gy)}void r}
/* ---------- cami: kare namazgâh, büyük kubbe, köşe kubbeleri, minare(ler) ---------- */
const TAS=renk('#d8cdb6'),KURSUN=renk('#8b979e'),KULAH=renk('#5f6d76');
export const kubbe=(O,x,y,z,R,r=KURSUN,yer=0,bas=.92)=>{const g=new T.SphereGeometry(R,20,9,0,PI*2,0,PI/2);g.scale(1,bas,1);g.translate(x,y,z);O.geo(g,r,yer);const a=new T.CylinderGeometry(.06,.1,1.6,5);a.translate(x,y+R*bas+.7,z);O.geo(a,renk('#c9a545'),yer)};
export const kule=(O,x,y,z,r0,r1,h,rn,n=12,yer=y)=>{const g=new T.CylinderGeometry(r1,r0,h,n);g.translate(x,y+h/2,z);O.geo(g,rn,yer)};
export function minare(O,x,y,z,h,k=1,serefe=1){kule(O,x,y-1,z,1.7*k,1.7*k,h*.2+1,TAS,8);kule(O,x,y+h*.2,z,1.45*k,1.05*k,h*.05,TAS,12,y);kule(O,x,y+h*.25,z,1.05*k,.95*k,h*.55,TAS,12,y);for(let i=0;i<serefe;i++){const Y=y+h*(.68-.2*i);kule(O,x,Y-.7,z,1*k,1.75*k,.7,TAS,12,y);kule(O,x,Y,z,1.75*k,1.75*k,.95,karart(TAS,.86),12,y)}kule(O,x,y+h*.8,z,.95*k,.95*k,.4,TAS,12,y);const c=new T.ConeGeometry(1.15*k,h*.2,12);c.translate(x,y+h*.8+h*.1+.3,z);O.geo(c,KULAH,y);const a=new T.CylinderGeometry(.05,.07,1.5,5);a.translate(x,y+h+1,z);O.geo(a,renk('#c9a545'),y)}
function camiKur(O,V,c,wx,wz,a,hu,hv){const X=wx-c.x0,Z=wz-c.z0,co=Math.cos(a),s=Math.sin(a),D=(u,v)=>[X+u*co-v*s,Z+u*s+v*co],ys=[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>{const q=D(k[0]*hu,k[1]*hv);return V.H(q[0]+c.x0,q[1]+c.z0)}),gy=Math.max(...ys),alt=Math.min(...ys)-.7,m=Math.min(hu,hv),h=clamp(m*.85,4.5,13),h1=gy+h;c.kutu.push([wx,wz,co,s,hu,hv,h1]);
  kutuEk(O,D,0,0,hu,hv,alt,h1,co,s,TAS,gy);
  /* pencereler */for(let f=0;f<4;f++){const q=SK[f],L=2*(f%2?hv:hu),n=Math.max(1,Math.floor(L/3.6)),N=[q[4]*co-q[5]*s,0,q[4]*s+q[5]*co];for(const [y0,yh] of h>7?[[gy+1.2,2.2],[gy+h*.6,1.6]]:[[gy+1.2,2]])for(let i=0;i<n;i++){const t=((i+.5)/n*2-1)*(L/2),b=f%2?hu:hv,u=q[4]?q[4]*(b+.03):t*(q[2]-q[0])/2,v=q[5]?q[5]*(b+.03):t*(q[3]-q[1])/2,dx=(q[2]-q[0])/2*.55,dz=(q[3]-q[1])/2*.55,A=D(u-dx,v-dz),B=D(u+dx,v+dz);O.dort([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y0+yh,B[1]],[A[0],y0+yh,A[1]],N,[0,0,1,0,1,1,0,1],-3,[.05,.07,.09],[.05,.07,.09],gy)}}
  const R=m*.72,kn=Math.max(1,Math.round(Math.max(hu,hv)/m-.3)),uz=hu>=hv;for(let i=0;i<kn;i++){const t=(i-(kn-1)/2)*2*m*.95,[x,z]=uz?D(t,0):D(0,t);kule(O,x,h1-.1,z,R*1.06,R*1.02,R*.32,TAS,16,gy);kubbe(O,x,h1+R*.3,z,R,KURSUN,gy)}
  if(m>7)for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const [x,z]=D(u*(hu-m*.2),v*(hv-m*.2));kubbe(O,x,h1-.05,z,m*.17,KURSUN,gy)}
  const mh=clamp(18+m*1.5,20,46),k=clamp(m/11,.75,1.15),[x1,z1]=D(-hu-.9*k,hv-1.2);minare(O,x1,gy,z1,mh,k,m>11?2:1);c.sabit.push([x1+c.x0,z1+c.z0,1.7*k]);if(m>11){const [x2,z2]=D(hu+.9*k,hv-1.2);minare(O,x2,gy,z2,mh,k,2);c.sabit.push([x2+c.x0,z2+c.z0,1.7*k])}}
export {kutuEk,kirma,orgu};
void sst;void U;void serp;
