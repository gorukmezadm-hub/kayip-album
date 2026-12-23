/* Kayıp Albüm – martılar: sahildeki sürü ve görevdeki martı */
import {T,PI,clamp,tohum,rnd,rr,mal,sc} from './cekirdek.js';
import {Yigin,renk} from './sehir.js';
import {loft} from './araba.js';
const o3=new T.Object3D;
/* ---------- martılar ---------- */
const mg=(()=>{const y=new Yigin(),w=renk('#f6f6f2'),gr=renk('#c9d0d6'),k=renk('#1c1d21'),tu=renk('#f0921e');loft(y,[[.4,0,.02,.02,.02,2],[.33,0,.025,.052,.055,2],[.22,0,.015,.055,.055,2],[.05,0,0,.085,.08,2],[-.18,0,0,.06,.05,2],[-.4,0,.01,.08,.01,2]],{n:12,m:9,C:p=>p[1]>.035&&p[2]<.2?gr:w,k0:w,k1:w});
  y.geo(new T.ConeGeometry(.02,.11,6).rotateX(PI/2),tu,0,.012,.45);for(const s of[-1,1]){y.geo(new T.SphereGeometry(.011,5,4),k,s*.045,.045,.35);const P=[[.05,.15,-.17],[.25,.19,-.17],[.45,.2,-.12],[.7,.12,-.15],[.98,-.05,-.17]];for(let i=0;i<4;i++){const [a,b,c]=P[i],[d,e,f]=P[i+1],C=i===3?k:i<1?w:gr;y.dort([s*a,.03,c],[s*d,.03,f],[s*d,.03,e],[s*a,.03,b],[0,1,0],C)}}
  const g=y.yapGeo();g.deleteAttribute('uv');return g})();
const MN=26,mF=new T.InstancedBufferAttribute(new Float32Array(MN*2),2);mg.setAttribute('iF',mF);
const marM=mal({vertexColors:true,roughness:.8,side:T.DoubleSide},{vh:'attribute vec2 iF;',v:'{float w=abs(transformed.x);if(w>.055&&abs(transformed.y-.03)<.002){float s=sign(transformed.x),a=sin(iF.x)*.62*iF.y+.12,b=sin(iF.x-1.)*.6*iF.y-.16,d=min(w,.45)-.05,e=max(0.,w-.45);transformed.x=s*(.05+cos(a)*d+cos(a+b)*e);transformed.y=.03+sin(a)*d+sin(a+b)*e;}}'});
export const martiMesh=new T.InstancedMesh(mg,marM,MN);martiMesh.frustumCulled=false;martiMesh.castShadow=true;martiMesh.layers.set(3);sc.add(martiMesh);
tohum(606);const surü=[];for(let i=1;i<MN;i++){const p=i<9?[-292,36]:i<18?[-214,-72]:[-216,110];surü.push({cx:p[0]+rr(-18,18),cz:p[1]+rr(-26,26),r:rr(9,26),y:rr(8,22),a:rnd()*7,v:rr(.22,.42)*(rnd()<.5?1:-1),f:rnd()*7,s:rr(1.3,1.7)})}
/* görevdeki martı: x,y,z,h ve ne kadar kanat çırptığı */
export const marti={x:0,y:-50,z:0,h:0,k:1,s:0,f:0,yat:0};
export function martiTik(dt,t){surü.forEach((b,i)=>{b.a+=b.v*dt;b.f+=dt*(7+2*Math.sin(i));const su=clamp(Math.sin(t*.35+i*1.7)*2.2,0,1);o3.position.set(b.cx+Math.cos(b.a)*b.r,b.y+Math.sin(t*.4+i)*1.4,b.cz+Math.sin(b.a)*b.r);o3.rotation.set(0,Math.atan2(-Math.sin(b.a)*b.v,Math.cos(b.a)*b.v),0);o3.rotateZ(b.v>0?.32:-.32);o3.scale.setScalar(b.s);o3.updateMatrix();martiMesh.setMatrixAt(i+1,o3.matrix);mF.setXY(i+1,b.f,.15+.85*su)});
  marti.f+=dt*11;o3.position.set(marti.x,marti.y,marti.z);o3.rotation.set(0,marti.h,0);o3.rotateZ(marti.yat);o3.rotateX(-.42);o3.scale.setScalar(marti.s||.001);o3.updateMatrix();martiMesh.setMatrixAt(0,o3.matrix);mF.setXY(0,marti.f,marti.k);martiMesh.instanceMatrix.needsUpdate=true;mF.needsUpdate=true}
