/* Kayıp Albüm – Bursa'da yol bulma: gerçek yollardan en çabuk yol (A*), haritadaki sarı çizgi ve yoldaki oklar bundan çizilir */
import {clamp} from './cekirdek.js';
import {OX,OZ,KB} from './bursa-veri.js';
const HIZ=[25,22,17,14,11.5,7.5];
/* aynı kavşaktan geçen yol noktaları */
export function dugumler(V){if(V.dugum)return V.dugum;const {QX,QZ,QK,YB,S}=V,D=new Map,an=k=>Math.round(QX[k]*10+6e5)*2e6+Math.round(QZ[k]*10+6e5);for(let i=0;i<YB.length-1;i++)if(S[i]<6)for(let k=YB[i];k<YB[i+1];k++)if(QK[k]||k===YB[i]||k===YB[i+1]-1){const a=an(k),L=D.get(a);if(L)L.push(k);else D.set(a,[k])}V.an=an;return V.dugum=k=>D.get(an(k))||[]}
/* şerit: yolun ortasından sağa kaç metre */
export const seritM=(V,i)=>V.F[i]&1?(V.W[i]>4?V.W[i]*.45:0):clamp(V.W[i]*.5,1.2,2.7);
/* harita koordinatında: noktanın semti */
export const semt=(V,x,z)=>{let en=1e9,y='';for(const p of V.yer){const d=Math.hypot(p[1]-x,p[2]-z)*(p[3]===2?1:1.25);if(d<en){en=d;y=p[0]}}return en<2600?y:''};
/* bir yerin yakınında, ona bakan yol noktası {x,z,h} */
export function yanasik(V,yr){const uz=clamp(yr.r*.62,42,120);let en=1e9,b=null;const e={};for(let J=-1;J<=1;J++)for(let I=-1;I<=1;I++){const q=Math.floor((yr.x-V.X0)/KB)+I+(Math.floor((yr.z-V.Z0)/KB)+J)*V.NX;for(const k of V.CK[q]||[]){const i=V.QW[k];if(V.S[i]>5||V.S[i]<1)continue;V.nokta(k,.5,e);const dx=yr.x-e.x,dz=yr.z-e.z,d=Math.hypot(dx,dz)||1,c=(dx*e.dx+dz*e.dz)/d,yn=V.F[i]&1||c>=0?1:-1,p=Math.abs(d-uz)+(1-c*yn)*45+(V.S[i]===5?12:0)+(V.QJ[k]<6?20:0);if(p<en){en=p;const m=V.F[i]&1?0:Math.min(2.4,V.W[i]*.45);b={x:e.x-e.dz*yn*m,z:e.z+e.dx*yn*m,h:Math.atan2(e.dx*yn,e.dz*yn)}}}}return b}
export function rotaKur(V){const {QX,QZ,QS,QW,QK,YB,S,F}=V,dugum=dugumler(V),an=V.an,yolMu=i=>S[i]<6;let is=null,yol=null,hx=0,hz=0,bek=0;
  const uc=(m,y)=>y>0?m===YB[QW[m]+1]-1:m===YB[QW[m]],kus=(k,x,z)=>Math.hypot(QX[k]-x,QZ[k]-z)/25*1.25;
  /* m noktasından y yönünde bir sonraki kavşağa yürü */
  function* ara(x,z,h,tx,tz,geri=9){const a=V.yakin(x,z,{},yolMu,1),b=V.yakin(tx,tz,{},yolMu,1);if(a.k<0||b.k<0)return null;const bs=QS[b.k]+b.t*(QS[b.k+1]-QS[b.k]),as=QS[a.k]+a.t*(QS[a.k+1]-QS[a.k]),H=[],G=new Map;
    const koy=(f,o)=>{let i=H.length;H.push([f,o]);while(i){const p=(i-1)>>1;if(H[p][0]<=f)break;H[i]=H[p];i=p}H[i]=[f,o]},al=()=>{const t=H[0],s=H.pop();if(H.length){let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=s[0])break;H[i]=H[c];i=c}H[i]=s}return t[1]};
    const yuru=(s0,k,y,g,on)=>{/* k: üzerinde bulunulan parça */const i=QW[k],v=HIZ[S[i]]/(y<0&&F[i]&1?7:1);let q=k;/* tek yönlü yola tersinden ancak başka çare yoksa girilir */for(;;){const m=y>0?q+1:q;if(i===QW[b.k]&&q===b.k&&(bs-s0)*y>=0){const c=g+Math.abs(bs-s0)/v;koy(c,{son:1,i,y,s0,s1:bs,on,g:c})}
        if(uc(m,y)||QK[m]){const c=g+Math.abs(QS[m]-s0)/v+.6,n=an(m),e=G.get(n);if(e===undefined||c<e){G.set(n,c);koy(c+kus(m,tx,tz),{m,n,i,y,s0,s1:QS[m],on,g:c})}if(uc(m,y))return;}
        q+=y;if(QK[m])return}};
    const yn=a.dx*Math.sin(h)+a.dz*Math.cos(h);yuru(as,a.k,1,yn>=0?0:geri,null);yuru(as,a.k,-1,yn<=0?0:geri,null);
    let say=0,bul=null;while(H.length){const o=al();if(o.son){bul=o;break}if(o.g>G.get(o.n))continue;if(!(++say%250))yield;
      for(const m of dugum(o.m)){const r=QW[m];if(!(m===YB[r+1]-1))yuru(QS[m],m,1,o.g+(r===o.i?0:.5),o);if(!(m===YB[r]))yuru(QS[m],m-1,-1,o.g+(r===o.i?0:.5),o)}}
    if(!bul)return null;const L=[];for(let o=bul;o;o=o.on)L.unshift(o);
    /* noktalar: şeritte, 7 m'de bir */const R=[],ko=[],e={};let son=null,s=0,bh=null;yield;for(const o of L){const y=o.y,m=seritM(V,o.i);let k=y>0?YB[o.i]:YB[o.i+1]-2;while(y>0?QS[k+1]<=o.s0&&k<YB[o.i+1]-2:QS[k]>=o.s0&&k>YB[o.i])k+=y;const U=Math.abs(o.s1-o.s0),n=Math.max(1,Math.round(U/7));
        for(let t=0;t<=n;t++){const q=o.s0+(o.s1-o.s0)*t/n;while(y>0?QS[k+1]<q&&k<YB[o.i+1]-2:QS[k]>q&&k>YB[o.i])k+=y;V.nokta(k,clamp((q-QS[k])/(QS[k+1]-QS[k]||1),0,1),e);const X=e.x+OX-e.dz*y*m,Z=e.z+OZ+e.dx*y*m,h2=Math.atan2(e.dx*y,e.dz*y);if(son){const d=Math.hypot(X-son[0],Z-son[1]);if(d<2.2)continue;s+=d}if(bh!==null&&Math.abs(Math.atan2(Math.sin(h2-bh),Math.cos(h2-bh)))>.6)ko.push(s);bh=h2;son=[X,Z,s];R.push(son)}}
    return R.length>1?{R,ko,uz:s,i:0}:null}
  return{ilk:0,/* 1: ilk yol geri dönmeden, baktığı yönden başlasın */temizle(){is=yol=null;bek=0;this.ilk=0},
    /* h: {x,z}; döner: {R (yakın kısım), ko, kal (kalan metre)} ya da null */
    al(A,h){const now=performance.now();if(h.x!==hx||h.z!==hz){hx=h.x;hz=h.z;is=yol=null;bek=0}
      if(!yol&&!is&&now>bek){is=ara(A.x-OX,A.z-OZ,A.h,h.x-OX,h.z-OZ,this.ilk?90:9);this.ilk=0;bek=now+2500}
      if(is){const t0=performance.now();for(;;){const r=is.next();if(r.done){is=null;if(r.value)yol=r.value;break}if(performance.now()-t0>2.5)break}}
      if(!yol)return null;const {R}=yol;let en=1e9,b=yol.i;for(let i=Math.max(0,yol.i-12);i<Math.min(R.length,yol.i+50);i++){const d=(R[i][0]-A.x)**2+(R[i][1]-A.z)**2;if(d<en){en=d;b=i}}yol.i=b;
      if(en>55*55&&now>bek&&!is){is=ara(A.x-OX,A.z-OZ,A.h,h.x-OX,h.z-OZ);bek=now+3500}
      const a=Math.max(0,b-3),z=Math.min(R.length,b+75);yol.P=R.slice(a,z);if(yol.P.length<2)yol.P=R.slice(-2);return{R:yol.P,ko:yol.ko.filter(s=>s>=R[a][2]&&s<R[a][2]+300),kal:yol.uz-R[b][2],uzak:Math.sqrt(en),hepsi:yol}}}}
