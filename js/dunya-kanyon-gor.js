/* Kayıp Albüm – kanyonda görünürlük: masa dağların arkasında kalan parçalar çizilmez
   Yol 24 metrelik dilimlere ayrılır; her dilimin birkaç noktasından parçaların örnek noktalarına yükseklik haritası üstünde bakılır.
   Dilimler oyun sürerken karede en çok 2 ms harcanarak hesaplanır (kurulumu uzatmaz, kareyi bekletmez); hesaplanmamış dilimde her şey görünür. Kamera yoldan uzaksa (tanıtım, bitiş) yine her şey görünür. */
import {T} from './cekirdek.js';
import {kabaKutle,KBN,GB} from './dunya-kanyon-kaya.js';
const DL=8,YAKIN=86;
export function gorunur(G,HAT){const KM=kabaKutle(),L=[],v=new T.Vector3,M4=new T.Matrix4,HN=HAT.length,ND=Math.ceil(HN/DL),C=new Array(ND).fill(null);
  for(const o of G.children){if(!o.isMesh||!o.frustumCulled&&!o.userData.kirp||o.userData.hep)continue;const g=o.geometry,p=g.attributes.position,S=[];g.boundingBox||g.computeBoundingBox();if(!o.isInstancedMesh){g.boundingSphere||g.computeBoundingSphere();if(g.boundingSphere.radius>210)continue}
    if(o.isInstancedMesh){const n=o.count,a=Math.max(1,Math.floor(n/16)),H=g.boundingBox.max.y;for(let i=0;i<n;i+=a){o.getMatrixAt(i,M4);v.set(0,H*.9,0).applyMatrix4(M4);S.push(v.x,v.y,v.z)}}
    else{const n=p.count,a=Math.max(1,Math.floor(n/22)|1);for(let i=0;i<n;i+=a)S.push(p.getX(i)+o.position.x,p.getY(i)+o.position.y,p.getZ(i)+o.position.z);let e=0;for(let i=1;i<n;i++)if(p.getY(i)>p.getY(e))e=i;S.push(p.getX(e)+o.position.x,p.getY(e)+o.position.y,p.getZ(e)+o.position.z)}
    L.push({o,S})}
  /* bakış çizgisi kayanın içinden geçiyor mu; uçtaki son metreler sayılmaz (parça kayanın kendisi olabilir) */
  const HB=KBN/GB,acik=(x,y,z,X,Y,Z)=>{const dx=X-x,dy=Y-y,dz=Z-z,d=Math.hypot(dx,dz),n=Math.floor((d-9)/4.4);if(n<2)return 1;const t=4.4/d;let u=(x+GB/2)*HB,w=(z+3000+GB/2)*HB,h=y+1.5;const du=dx*t*HB,dw=dz*t*HB,dh=dy*t;let ard=0;for(let i=1;i<n;i++){u+=du;w+=dw;h+=dh;if(u<0||w<0||u>=KBN||w>=KBN)return 1;if(KM[(w|0)*KBN+(u|0)]>h){if(++ard>1)return 0}else ard=0}return 1};
  const goz=k=>{const g=[];for(let i=k*DL-2;i<=k*DL+DL+2;i+=4){const p=HAT[(i+HN)%HN],q=HAT[(i+1+HN)%HN],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=((i-k*DL+2)%8?6.5:-6.5);for(const e of[s])g.push([p[0]-(q[1]-p[1])/l*e,p[2]+4.2,p[1]+(q[0]-p[0])/l*e])}return g};
  const bak=(g,S)=>{const O=g[g.length>>1];for(let j=0;j<S.length;j+=3)if((S[j]-O[0])**2+(S[j+2]-O[2])**2<YAKIN*YAKIN)return 1;for(const e of g)for(let j=0;j<S.length;j+=3)if(acik(e[0],e[1],e[2],S[j],S[j+1],S[j+2]))return 1;return 0};
  /* yarım kalan dilim: {k,g,B,m} */
  let is=null;const calis=(k,ms)=>{const t=performance.now();if(!is){is={k,g:goz(k),B:new Uint8Array(L.length),m:0}}while(is.m<L.length){is.B[is.m]=bak(is.g,L[is.m].S);is.m++;if(performance.now()-t>ms)break}sure+=performance.now()-t;enS=Math.max(enS,performance.now()-t);if(is.m>=L.length){C[is.k]=is.B;is=null;hz++}};let sure=0,enS=0;
  let son=-2,hz=0;
  return{olc:()=>[L.length,hz+'/'+ND,sure|0,enS.toFixed(1)],say:()=>C.map(b=>b?b.reduce((a,v)=>a+v,0):-1),L,tik(cam){const x=cam.position.x,z=cam.position.z;let e=1e9,b=0;for(let i=0;i<HN;i+=2){const p=HAT[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<e){e=d;b=i}}const k=e<16*16&&cam.position.y<HAT[b][2]+7?Math.floor(b/DL):-1;
    if(hz<ND){let i=Math.max(k,0);for(let q=0;q<ND&&C[i];q++)i=(i+1)%ND;if(!C[i]||is)calis(i,2)}
    /* hesaplanmamış dilimde (ya da yoldan uzakta) her şey açık: önceki dilimin listesi asla kalmaz */const B=k<0?null:C[k],kk=B?k:-1;if(kk===son)return;son=kk;L.forEach((q,i)=>{q.o.visible=!B||!!B[i]})}}}
