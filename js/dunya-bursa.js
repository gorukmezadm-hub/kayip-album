/* Kayıp Albüm – Bursa gezisi: bütün şehir. Yollar, bina yerleri, camiler ve yükseklik gerçek haritadan; haritada çizilmemiş binalar ve yüzlerin çoğu tahmini.
   Kayapa'daki Çamlık Bulvarı gerçek cepheleriyle durur (bursa-cadde.js). Şehir 256 m'lik karolar halinde araba giderken kurulur (bursa-karo.js) */
import {T,U,PI,clamp,cvs,kalite,ORT} from './cekirdek.js';
import {veriAl,OX,OZ,KB} from './bursa-veri.js';
import {malzeme,karoKur,karoSil,yakinKur,yakinSil,ortuRenk} from './bursa-karo.js';
import {caddeKur} from './bursa-cadde.js';
import {yapilar,teleferik} from './bursa-yapi.js';
import {YERLER} from './bursa-yer.js';
import * as TR from './bursa-trafik.js';
import {rotaKur,yanasik,semt} from './bursa-rota.js';
import {A} from './surus.js';
import {derinKur} from './bursa-derin.js';
let M=null;
export async function kur(P,yr,ara){const V=await veriAl();await ara();for(let i=0;i<P.N;i++)P.PY[i]=V.H(P.PX[i]-OX,P.PZ[i]-OZ)+.03;
  if(!V.camiK){V.camiK={};for(const c of V.cami){const I=Math.floor((c[0]-V.X0)/KB),J=Math.floor((c[1]-V.Z0)/KB);(V.camiK[I+J*V.NX]??=[]).push(c)}V.yapiK={};yapilar(V)}
  const G=new T.Group;M=malzeme(V,Math.min(screen.width,screen.height)<600);await ara();
  const KR=new Map,HC=24,HK=new Map,ay=()=>kalite.ad>2?1250:kalite.ad>1?1050:kalite.ad>0?820:640,ym=()=>kalite.ad>1?300:210;let is=[],etkin=null,X=0,Z=0,acik=0;
  let ust=0;/* yeni yere gelindiyse köprü üstü seçilir */const H=(x,z,yr)=>V.Hk(x-OX,z-OZ,(yr??(ust?1e6:A.y))-.03)+.03;
  /* ---- çarpışma: karo kurulunca kutuları 24 m'lik hücrelere girer ---- */
  const hk=(i,j)=>i*65536+j,kat=(c,L,R)=>{for(const k of L){const r=R(k),a=Math.floor((k[0]-r-V.X0)/HC),b=Math.floor((k[0]+r-V.X0)/HC),d=Math.floor((k[1]-r-V.Z0)/HC),e=Math.floor((k[1]+r-V.Z0)/HC);for(let i=a;i<=b;i++)for(let j=d;j<=e;j++){const q=hk(i,j);let S=HK.get(q);if(!S)HK.set(q,S=[]);S.push(k);k.c=c;(c.hc??=new Set).add(q)}}};
  const cikar=c=>{for(const q of c.hc||[]){const S=HK.get(q)?.filter(k=>k.c!==c);if(S?.length)HK.set(q,S);else HK.delete(q)}c.hc=null};
  const kutuR=k=>k.length===3?k[2]+3:Math.hypot(k[4],k[5])+3;
  /* ---- karo sırası: en yakın önce ---- */
  const uz=(I,J)=>Math.hypot(V.X0+(I+.5)*KB-X,V.Z0+(J+.5)*KB-Z);
  const bak=()=>{const R=ay(),n=Math.ceil(R/KB)+1,I0=Math.floor((X-V.X0)/KB),J0=Math.floor((Z-V.Z0)/KB),vx=Math.sin(A.h),vz=Math.cos(A.h);is=[];
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const I=I0+i,J=J0+j;if(I<0||J<0||I>=V.NX||J>=V.NZ||KR.has(I+J*V.NX))continue;const d=uz(I,J);if(d<R)is.push([d-((V.X0+(I+.5)*KB-X)*vx+(V.Z0+(J+.5)*KB-Z)*vz)*.35,I,J])}
    is.sort((a,b)=>b[0]-a[0]);for(const [k,c] of KR)if(uz(c.I,c.J)>R+KB*.9&&c!==etkin?.c){cikar(c);karoSil(c);KR.delete(k)}};
  const tam=c=>{G.add(c.g);kat(c,c.kutu,kutuR);kat(c,c.sabit,kutuR);KR.set(c.I+c.J*V.NX,c)};
  const yakinBak=()=>{const R=ym();let en=null,e=1e9;for(const c of KR.values()){const d=Math.max(Math.abs(c.x0+KB/2-X),Math.abs(c.z0+KB/2-Z))-KB/2;if(d>R+90)c.yakin&&(yakinSil(c),0);else if(d<R&&!c.yakin&&d<e){e=d;en=c}}return en};
  /* bir işi süre bitene kadar ilerlet */
  const calis=ms=>{const t0=performance.now();for(;;){if(!etkin){const c=yakinBak();if(c&&(!is.length||c.I===Math.floor((X-V.X0)/KB)&&c.J===Math.floor((Z-V.Z0)/KB)||uz(is[is.length-1][1],is[is.length-1][2])>380))etkin={g:yakinKur(c,M),c,y:1};else if(is.length){const [,I,J]=is.pop();if(KR.has(I+J*V.NX)||uz(I,J)>ay()+KB)continue;etkin={g:karoKur(V,I,J,M)}}else if(c)etkin={g:yakinKur(c,M),c,y:1};else return 0}
      const r=etkin.g.next();if(r.done){if(!etkin.y)tam(r.value);else if(!etkin.c.dk){etkin.c.dk=1;kat(etkin.c,etkin.c.daire,kutuR)}etkin=null}if(performance.now()-t0>ms)return 1}};
  /* ---- gerçek cadde (Kayapa) ---- */
  const cadde=await caddeKur(V,ara);G.add(cadde.g);const cad={hc:null};kat(cad,cadde.kutu,kutuR);kat(cad,cadde.daire,kutuR);
  /* ---- uzak manzara: Uludağ ve ova ---- */
  const uf=ufukKur(V);G.add(uf);const tf=teleferik(V);tf.g.position.set(OX,0,OZ);tf.g.updateMatrixWorld(true);G.add(tf.g);
  /* ---- yer soruları ---- */
  const q1={},yakin=(x,z,o=q1)=>V.yakin(x-OX,z-OZ,o);
  const zemin=(x,z)=>{const o=yakin(x,z);if(o.e<(o.i===undefined?0:V.KL[o.i])+.9)return'yol';const t=V.ort(x-OX,z-OZ);return t===1||t===2||cadde.sert(x-OX,z-OZ)?'yol':'cim'};
  const x0=V.X0+OX+30,z0=V.Z0+OZ+30,x1=V.X0+V.NX*KB+OX-30,z1=V.Z0+V.NZ*KB+OZ-30,R0={nx:0,nz:0,d:0};let sinir=null;
  let fotoMod=0;/* derinlikli fotoğraf açıkken oyunun kendi ağaçları, direkleri görünmez: çarpılmaz da (binalar gerçek yerinde, onlar engel kalır) */
  const duvar=(x,z,r)=>{if(x<x0+r||x>x1-r||z<z0+r||z>z1-r){R0.nx=x<x0+r?1:x>x1-r?-1:0;R0.nz=R0.nx?0:z<z0+r?1:-1;R0.d=Math.min(1.5,R0.nx>0?x0+r-x:R0.nx<0?x-x1+r:R0.nz>0?z0+r-z:z-z1+r);return R0}
    if(sinir){const s=sinir(x,z,r);if(s)return s}
    const mx=x-OX,mz=z-OZ,L=HK.get(hk(Math.floor((mx-V.X0)/HC),Math.floor((mz-V.Z0)/HC)));if(!L)return 0;let en=0;const ay=ust?NaN:A.y;for(const k of L){const dx=mx-k[0],dz=mz-k[1];if(k.length===3){if(fotoMod)continue;const l=Math.hypot(dx,dz),d=k[2]+r-l;if(d>en){en=d;R0.nx=dx/(l||1);R0.nz=dz/(l||1)}continue}
      /* araba köprüdeyse alttaki bina, alttaysa köprü korkuluğu engel değil */if(k[6]<ay-.8||k[7]>ay+2)continue;
      const a=dx*k[2]+dz*k[3],b=-dx*k[3]+dz*k[2],ca=clamp(a,-k[4],k[4]),cb=clamp(b,-k[5],k[5]);let na=a-ca,nb=b-cb,l=Math.hypot(na,nb),d;if(l>r)continue;if(l<1e-4){const e=k[4]-Math.abs(a),f=k[5]-Math.abs(b);if(e<f){na=Math.sign(a);nb=0;d=e+r}else{na=0;nb=Math.sign(b);d=f+r}}else{na/=l;nb/=l;d=r-l}if(d>en){en=d;R0.nx=na*k[2]-nb*k[3];R0.nz=na*k[3]+nb*k[2]}}
    if(!en)return 0;R0.d=Math.min(1.5,en);return R0};
  const ic=(x,z,p=0)=>{const mx=x-OX,mz=z-OZ,L=HK.get(hk(Math.floor((mx-V.X0)/HC),Math.floor((mz-V.Z0)/HC)));if(!L)return false;for(const k of L){if(k.length===3)continue;const dx=mx-k[0],dz=mz-k[1];if(Math.abs(dx*k[2]+dz*k[3])<k[4]+p&&Math.abs(-dx*k[3]+dz*k[2])<k[5]+p)return true}return false};
  const koy=(x,z)=>{const o=V.yakin(x-OX,z-OZ,{},i=>V.S[i]<6,1);if(o.k<0)return{x,z,h:A.h};let h=Math.atan2(o.dx,o.dz);if(V.F[o.i]&1?0:Math.cos(h-A.h)<0)h+=PI;const m=V.F[o.i]&1?0:Math.min(2.4,V.W[o.i]*.45);return{x:o.x+OX-Math.cos(h)*m,z:o.z+OZ+Math.sin(h)*m,h}};
  /* ---- küçük harita: arabanın çevresi, 640 m; araba uzaklaşınca yeniden çizilir ---- */
  const HB=720,har={c:cvs(HB,HB,()=>{}),x:0,z:0,w:HB,h:HB,zemin:'#c9c2b0'},hx=har.c.getContext('2d');let hX=1e9,hZ=1e9;
  const RR=['#d9cfae','#cbc4b6','#c2c0bb','#9cc27c','#7fa86c','#dccf93','#aebc7e','#6ea6c8','#a5bd94','#8fd08a','#bcbd86'],YR=['#f0a05a','#f0a05a','#f6c65a','#f7dd83','#ffffff','#ffffff','#e9d9e6','#8d8d8d','#6ea6c8'];
  const ciz=()=>{hX=X;hZ=Z;const x=X-HB/2,z=Z-HB/2;har.x=x+OX;har.z=z+OZ;const g=hx;for(let j=Math.floor(z/16);j*16<z+HB;j++)for(let i=Math.floor(x/16);i*16<x+HB;i++){g.fillStyle=RR[V.ort(i*16+8,j*16+8)]||RR[0];g.fillRect(i*16-x,j*16-z,16.5,16.5)}
    const a=Math.floor((x-V.X0)/KB),b=Math.floor((x+HB-V.X0)/KB),d=Math.floor((z-V.Z0)/KB),e=Math.floor((z+HB-V.Z0)/KB),KL=[];for(let I=Math.max(0,a);I<=Math.min(V.NX-1,b);I++)for(let J=Math.max(0,d);J<=Math.min(V.NZ-1,e);J++)KL.push(I+J*V.NX);
    g.fillStyle='#a99c8b';for(const q of KL){const I=q%V.NX,J=(q-I)/V.NX;for(let n=V.bbas[q];n<V.bbas[q+1];n++){const w=n*10,D=V.bina,t=(D[w+4]+.5)/256*PI,hu=D[w+5]/4,hv=D[w+6]/4;g.save();g.translate(V.X0+I*KB+(D[w]|D[w+1]<<8)/250-x,V.Z0+J*KB+(D[w+2]|D[w+3]<<8)/250-z);g.rotate(t);g.fillRect(-hu,-hv,hu*2,hv*2);g.restore()}}for(const k of cadde.kutu){g.save();g.translate(k[0]-x,k[1]-z);g.rotate(Math.atan2(k[3],k[2]));g.fillRect(-k[4],-k[5],k[4]*2,k[5]*2);g.restore()}
    g.lineCap='round';for(const [ek,renk] of[[3,'#8c8578'],[0,0]])for(let s=8;s>=0;s--)for(const q of KL)for(const k of V.CK[q]){const i=V.QW[k];if(V.S[i]!==s||s>6&&ek)continue;g.strokeStyle=renk||YR[s];g.lineWidth=Math.max(s>4?6:8,V.W[i]*2)+ek;g.beginPath();g.moveTo(V.QX[k]-x,V.QZ[k]-z);g.lineTo(V.QX[k+1]-x,V.QZ[k+1]-z);g.stroke()}
    for(const y of YERLER)if(Math.abs(y.x-X)<HB/2+20&&Math.abs(y.z-Z)<HB/2+20){g.fillStyle='#12101c';g.beginPath();g.arc(y.x-x,y.z-z,11,0,7);g.fill();g.fillStyle='#ffb30f';g.beginPath();g.arc(y.x-x,y.z-z,8,0,7);g.fill()}};
  /* ---- tik ---- */
  let sayac=0,eskiH=null;const yerBak=()=>{X=A.x-OX;Z=A.z-OZ};
  /* derinlikli fotoğraf açıkken oyunun kendi binaları, arazisi, ağaçları çizilmez (hepsi fotoğrafta var) */
  const gizle=v=>{fotoMod=v?1:0;for(const m of[M.bina,M.zemin,M.yol,M.direkM,M.ampulM,M.tabela,M.bitki.agacM,M.bitki.kabukM,M.bitki.palM,M.bitki.caliM])m.visible=!v;uf.visible=!v};
  const trafik=TR.kur(V,H,ic,cadde),foto=derinKur(V,H,G,gizle);
  const w={ox:OX,oz:OZ,g:G,y:H,zemin,duvar,kam:(x,z)=>ic(x,z,.4),koy,harita:har,trafik,rota:rotaKur(V),V,yakin,cadde,ic,fot:cadde.fot,YERLER,KR,foto,
    /* bir yere gidince çevresi hemen kurulur (yükleme yazısının arkasında) */
    async git(x,z,ara=()=>new Promise(r=>setTimeout(r,0))){ust=20;X=x-OX;Z=z-OZ;etkin=null;bak();while(calis(14))await ara();ciz();trafik.doldur()},
    /* yarışta: yalnız Kayapa caddesi, yan sokaklar çitle kapalı, yol boş. gezide her yer açık */
    async hazir(P,y,ara){const ya=!y.gezi;foto.ac(!ya);sinir=ya?cadde.sinir:null;cadde.cit.visible=ya;if(ya){trafik.surt(0);const p=P.cizgi(0);await w.git(p.x,p.z,ara)}},
    /* bir yerin yakınında, ona bakan yol noktası */
    yanasik(yr){const p=yanasik(V,yr);return p&&{x:p.x+OX,z:p.z+OZ,h:p.h}},
    /* başlangıç yeri bir duvara denk geldiyse yol boyunca en yakın boş yer (çevresi kurulduktan sonra sorulur) */
    bos(p){const uygun=q=>![-2.4,0,2.4].some(u=>duvar(q.x+Math.sin(q.h)*u,q.z+Math.cos(q.h)*u,1.25));if(uygun(p))return p;const o={},s=Math.sin(p.h),c=Math.cos(p.h);for(let u=0;u<=120;u+=6)for(const y of[1,-1]){V.yakin(p.x-OX+s*u*y,p.z-OZ+c*u*y,o,i=>V.S[i]<6);if(o.k<0)continue;const tek=V.F[o.i]&1,yn=tek||s*o.dx+c*o.dz>=0?1:-1;for(const m of tek?[0]:[Math.min(2.4,V.W[o.i]*.45),0]){const q={x:o.x+OX-o.dz*yn*m,z:o.z+OZ+o.dx*yn*m,h:Math.atan2(o.dx*yn,o.dz*yn)};if(uygun(q))return q}}return p},
    /* bulunulan sokak ve semt */
    ad(x,z){const o=yakin(x,z);return[o.k>=0&&o.e<9?V.ad[V.AD[o.i]]||'':'',semt(V,x-OX,z-OZ)]},
    tik(dt,cam2,yon){if(!acik)return;if(ust)ust--;yerBak();cadde.g.visible=Math.hypot(X,Z)<1900;if(tf.g.visible=Math.hypot(X-tf.x,Z-tf.z)<2600)tf.tik(dt);if(!(sayac++%20))bak();const yk=KR.has(Math.floor((X-V.X0)/KB)+Math.floor((Z-V.Z0)/KB)*V.NX);calis(!yk?12:kalite.ad>1?3.2:2.4);if(Math.hypot(X-hX,Z-hZ)>150)ciz();trafik.tik(dt);foto.tik(dt)},
    saat(){const h=U.uHaz.value;eskiH??=[h.x,h.y];h.y=.0065;h.x=.00105},
    ac(){acik=1;trafik.ac()},kapa(){acik=0;sinir=null;trafik.kapa();foto.kapa();w.rota.temizle();if(eskiH){U.uHaz.value.x=eskiH[0];U.uHaz.value.y=eskiH[1];eskiH=null}},birak(){trafik.kapa();foto.kapa();for(const c of KR.values())karoSil(c);KR.clear();HK.clear();M.birak();cadde.birak()}};
  yerBak();return w}

/* ---------- uzak manzara ----------
   gerçek uzaklığında durur, derinliği yakındaki karoların hep arkasında kalacak biçimde yazılır (z = 1 - e/uzaklık) */
function ufukKur(V){const u=V.uzak,{nx,nz,ad}=u,p=new Float32Array(nx*nz*3),n=new Float32Array(nx*nz*3),c=new Float32Array(nx*nz*4),ix=[],Y=(i,j)=>u.g[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i,x=u.x0+i*ad,z=u.z0+j*ad,y=Y(i,j),gx=(Y(i-1,j)-Y(i+1,j))/(2*ad),gz=(Y(i,j-1)-Y(i,j+1))/(2*ad),l=Math.hypot(gx,1,gz);p[q*3]=x+OX;p[q*3+1]=y-14;p[q*3+2]=z+OZ;n[q*3]=gx/l;n[q*3+1]=1/l;n[q*3+2]=gz/l;
    const ic=x>V.X0&&z>V.Z0&&x<V.X0+V.NX*KB&&z<V.Z0+V.NZ*KB;let r=[0,0,0],s=0;if(ic)for(let a=0;a<9;a++){const X=x+(a%3-1)*130,Z=z+((a/3|0)-1)*130,o=ortuRenk(V,X,Z),t=V.ort(X,Z);r[0]+=o[0]/9;r[1]+=o[1]/9;r[2]+=o[2]/9;s+=(t===1||t===2)/9}else r=y>190?[.34,.46,.2]:[.95,.86,.5];c.set([r[0]*.33,r[1]*.33,r[2]*.33,s],q*4)}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+nx;ix.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('aC',new T.BufferAttribute(c,4));g.setIndex(ix);
  const m=new T.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 aC;varying vec4 vC;varying vec3 vN,vP;void main(){vC=aC;vN=normal;vP=position;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_Position.z=gl_Position.w-.17;}`,
    fragmentShader:ORT+`varying vec4 vC;varying vec3 vN,vP;void main(){vec3 d=vP-cameraPosition;float L=length(d);if(L<520.)discard;vec3 v=d/L,n=normalize(vN);vec2 g=vP.xz;vec4 a=texture2D(uNz,g*.0011),b=texture2D(uNz,g*.00023);vec3 c=vC.rgb*(.7+.5*a.g);
	float dag=smoothstep(120.,420.,vP.y+90.*(b.g-.5));c=mix(c,vec3(.075,.1,.05)*(.6+.8*a.a),dag);float kar=smoothstep(1230.,1650.,vP.y+420.*(a.g-.5)+200.*(b.a-.5)-260.*(1.-n.y));c=mix(c,vec3(.8,.84,.9),kar);
	/* uzaktaki mahalleler: çatı ve duvar benekleri */vec2 k=g/19.;float h=h21(floor(k));vec3 e=h<.5?vec3(.3,.12,.07):h<.75?vec3(.5,.47,.42):vec3(.16,.17,.15);c=mix(c,e,vC.a*.75*(1.-smoothstep(1800.,5200.,L))*(1.-dag));
	float s=max(dot(n,uSunD),0.);c*=uSunC*s*.9+mix(uHor,uTop,.5)*(.5+.5*n.y)*.8;c+=vC.a*(1.-dag)*uNight*vec3(1.,.72,.4)*step(.86,h21(floor(g/27.)))*.5;
	gl_FragColor=temiz(vec4(foto(haze(c,v,L*.62),vP,-1.,0.),1.));}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;o.matrixAutoUpdate=false;o.layers.set(0);return o}
