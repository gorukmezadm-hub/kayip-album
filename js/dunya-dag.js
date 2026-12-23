/* Kayıp Albüm – dağ: göl kıyısındaki köyden çamların arasından karlı zirveye çıkan yol
   Parçalar: dunya-dag-yer.js (arazi, asfalt, kaya), dunya-dag-agac.js (çamlar), dunya-dag-yapi.js (korkuluk, köy, lambalar, galeri, teleferik) */
import {T,PI,U,clamp,lerp,sst} from './cekirdek.js';
import {haritaCiz} from './arazi.js';
import {CZ,BOY,zeminKur,golgePisir,vn} from './dunya-dag-yer.js';
import {agacKur} from './dunya-dag-agac.js';
import {yapiKur} from './dunya-dag-yapi.js';
export async function kur(P,yr,ara){const g=new T.Group,{D,N,W,PX,PZ,PY,PH}=P;await ara();const Z=await zeminKur(P,g,ara);await ara();
  const Y=await yapiKur(P,Z,g,ara);await ara();
  /* çamlar: köy, göl, yol ve yapıların dışında; yolun aşağı tarafındakiler manzarayı kapatmayacak boyda */
  let s=90211;const r=()=>(s=(s*16807)%2147483647)/2147483647,L=[];for(let z=CZ-330;z<CZ+330;z+=5.6)for(let x=-330;x<330;x+=5.6){const X=x+(r()-.5)*4.8,Q=z+(r()-.5)*4.8,a=r(),b=r(),c=r(),y=Z.kare(X,Q),u=Z.uz(X,Q);if(y<3.2||y>88||u<D+4.6)continue;const n=Z.nor(X,Q,2.5);if(n[1]<.66)continue;
    if(X<-172&&Q>CZ-96&&Q<CZ+128&&c>.1)continue;const orm=vn(X*.021+50,Q*.021)*.65+vn(X*.07,Q*.07+9)*.35,ust=sst(60,86,y);if(a>sst(.3,.5,orm+(X>-120?.13:-.06))*(1-ust*.85))continue;if(Y.yasak.some(q=>X>q[0]&&X<q[2]&&Q>q[1]&&Q<q[3]))continue;let boy=lerp(8,15.5,b*.7+orm*.4)*(1-ust*.45);
    const yr=Z.yol(X,Q);if(y<yr-1){const m=yr-y+1.6+(c<.06?5:0);if(m<3.4)continue;boy=Math.min(boy,m)}L.push([X,y-.15,Q,boy,c>.62?1:0,r()*6.28,b])}
  await ara();const A=await agacKur(g,L,ara);await ara();
  const q={},R0={nx:0,nz:0,d:0},ic=D+.9;
  const y=(x,z)=>{P.yakin(x,z,q);return q.u<ic?q.y:q.u<ic+1.5?lerp(q.y,Z.kare(x,z),(q.u-ic)/1.5):Z.kare(x,z)};
  const zemin=(x,z)=>{P.yakin(x,z,q);if(Y.kuru(q.i))return'yol';return q.y>56?'kar':q.u<W+.6?'yol':'cim'};
  const duvar=(x,z,r)=>{P.yakin(x,z,q);if(q.i<2||q.i>N-3){const e=q.i<2?0:N-1,s=e?1:-1,il=((x-PX[e])*Math.sin(PH[e])+(z-PZ[e])*Math.cos(PH[e]))*s;if(il>-4){R0.nx=-Math.sin(PH[e])*s;R0.nz=-Math.cos(PH[e])*s;R0.d=Math.min(1.5,il+4);return R0}}
    const a=Math.abs(q.yan)-(D-r);if(a<=0)return 0;const s=q.yan>0?1:-1;R0.nx=Math.cos(q.h)*s;R0.nz=-Math.sin(q.h)*s;R0.d=Math.min(1.5,a);return R0};
  const koy=(x,z)=>{P.yakin(x,z,q);const p=P.cizgi(q.s);return{x:p.x,z:p.z,h:p.h}};
  const gs=new T.Vector3;let ilk=2;const kirp=[];g.traverse(o=>{if(o.isMesh&&o.frustumCulled){kirp.push(o);o.frustumCulled=false}});
  return{g,y,zemin,duvar,koy,isik:Y.isik,agac:L.length,Z,harita:haritaCiz(P,{haritaZemin:'#5f7f63',haritaCiz:(c,x0,z0)=>{for(let j=0;j<400;j+=4)for(let i=0;i<620;i+=4){const X=x0+i,Q=z0+j;if(Math.abs(X)>380||Math.abs(Q-CZ)>380)continue;const h=Z.kare(X,Q),n=Z.kare(X-4,Q)-h;c.fillStyle=h<.4?'#5fa3c4':h>54+vn(X*.05,Q*.05)*8?`rgb(${218+n*6|0},${226+n*6|0},${238+n*4|0})`:`rgb(${92+h*.6+n*7|0},${122+h*.3+n*7|0},${88+h*.5+n*6|0})`;c.fillRect(i,j,4,4)}}}),
    tik(dt,cam,yon){A.tik(cam);Y.tik(dt,cam);if(ilk&&!--ilk)for(const o of kirp)o.frustumCulled=true},
    saat(n,v){if(Z.gt?gs.distanceToSquared(U.uSunD.value)>4e-4:Math.abs(v-(yr?.saat??v))<.03){gs.copy(U.uSunD.value);golgePisir(Z,gs,L,Y.golge)}Y.saat?.(n,v)},birak(){Y.birak?.();Z.gt?.dispose()}}}
