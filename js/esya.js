/* Kayıp Albüm – eşya: bitki, lamba, sahil, iskele, meydan, stadyum, okul, ev, panolar */
import {T,PI,clamp,lerp,sst,tohum,rnd,rr,pick,cvs,tex,U,mal,isik,sc,gun} from './cekirdek.js';
import {BC,RD,BH,HW,KY,OZEL,ISKELE,Yigin,engel,daireler,rampalar,isikKoy,kumY,cim,cimM,cogalt,duzParca as D,neon as N,renk,cati,pencere,cimsiz} from './sehir.js';
const cy=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),kure=(r,a=10,b=7)=>new T.SphereGeometry(r,a,b),daire=(x,z,r)=>daireler.push([x,z,r]);
import {nesneTur,nesneEkle,nesneKur} from './nesne.js';
import {sokakKur,sallan,CALISMA,AKS,PKS} from './esya-sokak.js';
import {sahilKur} from './esya-sahil.js';
const DM=mal({vertexColors:true,roughness:.72}),MM=mal({vertexColors:true,roughness:.42,metalness:.55});

const NEO=['#ff4f8b','#25e0d0','#ffb52e','#9a86ff','#ff6a3d','#4fd1ff'];
/* ---------- yapraklar ---------- */
function yaprakDoku(w,h,ort,f){const c=cvs(w,h,f),d=c.getContext('2d').getImageData(0,0,w,h).data,o=new Uint8Array(d);const q=[parseInt(ort.slice(1,3),16),parseInt(ort.slice(3,5),16),parseInt(ort.slice(5,7),16)];
  for(let i=0;i<o.length;i+=4){const a=o[i+3]/255;for(let k=0;k<3;k++)o[i+k]=a<.04?q[k]:Math.round(o[i+k]*a+q[k]*(1-a))}
  const t=new T.DataTexture(o,w,h);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
tohum(99);
const palT=yaprakDoku(128,512,'#4c7430',(x,w,h)=>{x.lineCap='round';for(let s=0;s<2;s++)for(let i=0;i<58;i++){const t=i/58,y=10+t*478,L=61*Math.pow(Math.sin(PI*Math.min(1,t*.86+.12)),.55),a=lerp(.95,.42,t)+rr(-.07,.07),k=s?1:-1;const ex=64+k*Math.sin(a)*L,ey=Math.min(h-2,y+Math.cos(a)*L*.9),g=x.createLinearGradient(64,y,ex,ey);g.addColorStop(0,pick(['#35601f','#3f6b26','#2f5a20']));g.addColorStop(1,pick(['#86ab49','#a3bd5b','#6f9a3e','#b8b765']));x.fillStyle=g;x.beginPath();x.moveTo(64,y-4);x.quadraticCurveTo((64+ex)/2,(y+ey)/2-5,ex,ey);x.quadraticCurveTo((64+ex)/2,(y+ey)/2+5,64,y+6);x.fill()}x.strokeStyle='#9aa85a';x.lineWidth=5;x.beginPath();x.moveTo(64,0);x.lineTo(64,h-30);x.stroke()});
const yapT=yaprakDoku(256,256,'#4a6a2c',(x)=>{for(let i=0;i<210;i++){const a=rnd()*7,r=Math.pow(rnd(),.55)*104,X=128+Math.cos(a)*r,Y=128+Math.sin(a)*r,s=rr(9,17),b=r/104;x.save();x.translate(X,Y);x.rotate(rnd()*7);const v=lerp(.55,1.1,b)*rr(.8,1.15);x.fillStyle=`rgb(${74*v+rr(0,26)|0},${112*v|0},${40*v|0})`;x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.62,s,0);x.quadraticCurveTo(0,s*.62,-s,0);x.fill();x.strokeStyle='#ffffff18';x.lineWidth=1;x.beginPath();x.moveTo(-s,0);x.lineTo(s,0);x.stroke();x.restore()}});
const camT=yaprakDoku(256,256,'#1f4a2c',(x)=>{x.lineCap='round';x.strokeStyle='#4a3420';x.lineWidth=5;x.beginPath();x.moveTo(128,4);x.lineTo(128,226);x.stroke();for(let i=0;i<620;i++){const t=rnd(),y=8+t*236,L=rr(26,46)*(1.05-t*.55),k=rnd()<.5?1:-1,o=rr(0,70)*(1-t*.8)*k;x.strokeStyle=pick(['#173e25','#1f4f2f','#2b6539','#3a7a45','#12331f']);x.lineWidth=rr(1.6,3);x.beginPath();x.moveTo(128+o,y);x.lineTo(128+o+k*L*.62,y+L*.55);x.stroke()}});
const yaprakM=(t,o={})=>mal({map:t,vertexColors:true,alphaTest:.42,side:T.DoubleSide,alphaToCoverage:true,roughness:o.ro??.62},{foto:'24.,55.',u:{uSal:sallan},vh:'uniform vec4 uSal[4];',
  v:`#ifdef USE_INSTANCING
vec3 ip=instanceMatrix[3].xyz;
#else
vec3 ip=vec3(0.);
#endif
float wy=max(position.y-${(o.y0??2.5).toFixed(1)},0.);float gu=.25+.75*pow(.5+.5*sin(uT*.37+ip.x*.021+ip.z*.027),2.),dr=length(position.xz);/* esinti: sokak boyunca ilerleyen güçlü ve zayıf rüzgâr */transformed.x+=(sin(uT*1.1+ip.x*.13+ip.z*.21)*.012+sin(uT*2.7+position.z*1.3+ip.x)*.006+.03*gu+.022*gu*sin(uT*1.9+ip.x*.3))*wy;transformed.y+=sin(uT*2.2+position.x*1.1-position.z*.9+ip.x*.4)*.028*gu*dr*step(.5,wy);transformed.y+=sin(uT*3.1+position.x*2.1+position.z*1.7+ip.z)*.018*min(wy,1.5);for(int i=0;i<4;i++){vec4 S=uSal[i];float t=uT-S.w;if(t<4.&&distance(ip.xz,S.xy)<1.){float g=S.z*exp(-t*1.5);transformed.xz+=vec2(sin(t*15.),cos(t*12.6+.6))*g*.055*wy;transformed.y+=sin(t*31.+position.x*5.+position.z*7.)*g*.05;}}`,
  alb:'{vec2 s=vMapUv*'+(o.sz||256).toFixed(1)+';vec2 a=dFdx(s),b=dFdy(s);float l=.5*log2(max(dot(a,a),dot(b,b))+1e-5);diffuseColor.a*=1.+max(0.,l)*.32;}',no:'normal=normalize(vNormal);',
  li:'{float g=max(dot(wV,uSunD),0.),ar=max(dot(-nW,uSunD),0.);reflectedLight.directDiffuse+=uSunC*diffuseColor.rgb*(pow(g,4.)*1.1+ar*.35)*(1.-uNight*.85);reflectedLight.indirectDiffuse*=.62+.38*nW.y;}'});

/* ağaç ve palmiye gövdesi: boyuna çatlaklı kabuk; iki yüzlü, çünkü palmiyenin halkaları arasından gökyüzü görünüyordu */
const kabukM=()=>mal({vertexColors:true,roughness:.95,side:T.DoubleSide},{foto:'24.,55.',vh:'varying vec3 vK;',v:'vK=position;',fh:'varying vec3 vK;vec3 kN=vec3(0.);float kab(vec2 u){return texture2D(uNz,u).g*.5+texture2D(uNz,u*vec2(2.7,2.1)+.4).a*.5;}',
  alb:'{vec2 u=vec2((vK.x-vK.z*.77)*1.7,vK.y*.13+vK.x*.2);float y=1.-smoothstep(9.,34.,wL),k0=kab(u),k1=kab(u+vec2(.012,0.));diffuseColor.rgb*=mix(1.,.38+1.05*smoothstep(.3,.66,k0),.3+.7*y);diffuseColor.rgb*=mix(vec3(1.),vec3(.8,1.04,.78),.6*smoothstep(.5,.75,texture2D(uNz,vK.zy*.21).g));kN=vec3(nW.z,0.,-nW.x)*(k0-k1)*9.*y;}',no:'normal=normalize(normal+(viewMatrix*vec4(kN,0.)).xyz);'});
const palG=new Yigin(),pgv=new Yigin(),pis=new Yigin();
{const eg=t=>[.55*t*t,8.6*t],n=9;for(let i=0;i<n;i++){const [a,b]=eg(i/n),[c,d]=eg((i+1)/n),r0=lerp(.24,.145,i/n)+(i===0?.1:0),r1=lerp(.24,.145,(i+1)/n);for(let k=0;k<9;k++){const t0=k/9*2*PI,t1=(k+1)/9*2*PI,P=(x,y,r,t)=>[x+Math.cos(t)*r,y,Math.sin(t)*r];
   for(let h=0;h<3;h++){const f0=h/3,f1=(h+1)/3,x0=lerp(a,c,f0),x1=lerp(a,c,f1),y0=lerp(b,d,f0),y1=lerp(b,d,f1),q0=lerp(r0,r1,f0)*1.09,q1=lerp(r0,r1,f1)*.95;const na=[Math.cos(t0),.15,Math.sin(t0)],nb=[Math.cos(t1),.15,Math.sin(t1)],kc=renk(h%2?'#84725f':'#9c8a74'),a0=P(x0,y0,q0,t0),b0=P(x0,y0,q0,t1),b1=P(x1,y1,q1,t1),a1=P(x1,y1,q1,t0);for(const [p,m] of[[b0,nb],[a0,na],[a1,na],[b0,nb],[a1,na],[b1,nb]])pgv.uc(...p,m,0,0,kc)}}}
 for(let k=0;k<34;k++){const t=.06+k/34*.86,[x,y]=eg(t),a=k*1.05,r=lerp(.25,.16,t)+.03;pis.geo(new T.OctahedronGeometry(.045),'#ffd9a0',x+Math.cos(a)*r,y,Math.sin(a)*r)}
 for(let k=0;k<21;k++){const us=k<8?0:k<16?1:2,a=k*2.4+us*.3,L=us===2?2.5:3.7+(k%3)*.25,m=7,up=[1.15,.55,-.3][us],dr=[.62,1.15,1.9][us],pr=[];for(let i=0;i<=m;i++){const t=i/m;pr.push([t*L*(us===2?.55:.93),up*L*.38*Math.sin(t*2)-dr*t*t*L*.42,t])}
  const C=us===2?renk('#b59a62'):[.9+.25*((k*7)%5)/5,1,.85],ca=Math.cos(a),sa=Math.sin(a),W=.5,wr=(r,y,s,t)=>[.55+ca*r-sa*s*W,8.62+y-Math.abs(s)*W*.42,sa*r+ca*s*W];
  for(let i=0;i<m;i++)for(const s of[-1,1]){const [r,y,t]=pr[i],[R,Y,t2]=pr[i+1],nn=[ca*.25-sa*s*.35,.9,sa*.25+ca*s*.35],p=[wr(r,y,0),wr(R,Y,0),wr(R,Y,s),wr(r,y,s)],uv=[.5,t,.5,t2,.5+s*.5,t2,.5+s*.5,t];palG.dort(p[0],p[1],p[2],p[3],nn,C,null,uv)}}}
const agG=new Yigin(),agv=new Yigin();
{agv.geo(cy(.13,.19,2.8,9),'#75685a',0,1.4,0);agv.geo(cy(.18,.34,.5,9),'#6b5f52',0,.22,0);for(const [a,l,e] of[[.3,1.9,.75],[2.3,1.7,.85],[4.3,1.8,.7],[1.3,1.4,1.2],[5.4,1.5,1.05]])agv.cizgi([0,2.5,0],[Math.cos(a)*l*Math.cos(e),2.5+Math.sin(e)*l*1.25,Math.sin(a)*l*Math.cos(e)],.1,.1,renk('#6f6355'));
 const KU=[[0,5.35,0,1.45,24],[1.35,4.55,.35,1.15,17],[-1.05,4.35,.95,1.2,17],[-.55,4.75,-1.3,1.12,16],[.75,3.85,-1.05,.85,9],[.35,4,1.4,.95,11]];/* dal uçlarındaki yaprak kümeleri: x,y,z,yarıçap,adet */
 for(const [X,Y,Z,Q,m] of KU)for(let i=0;i<m;i++){const y=1-1.75*(i+.5)/m,r=Math.sqrt(1-y*y),a=i*2.39996+X*3,R=rr(.6,1),p=new T.Vector3(X+Math.cos(a)*r*Q*R,Y+y*Q*.84*R,Z+Math.sin(a)*r*Q*R),n=new T.Vector3((p.x-X)*1.1+p.x*.5,(p.y-Y)*1.2+(p.y-4.2)*.5,(p.z-Z)*1.1+p.z*.5).normalize(),bo=rr(1.25,1.65),g=new T.PlaneGeometry(bo,bo);g.rotateZ(rnd()*6);g.rotateX(rr(-1.2,1.2));g.rotateY(rnd()*6);const q=g.attributes.normal;for(let k=0;k<4;k++)q.setXYZ(k,n.x,n.y,n.z);const v=lerp(.5,1.14,clamp((y+1)/2*.6+(p.y-3)/3.6*.4,0,1))*lerp(.55,1,R);agG.geo(g,[v,v,v*.95],p.x,p.y,p.z)}}
/* kırılan ağacın ve palmiyenin tepesi: kopma yüksekliğinden yukarısı, orijini kırık uçta (esya-sokak.js agacKir) */
const auG=new Yigin(),puG=new Yigin();
{const h=2.8-AKS;auG.geo(cy(.13,.19-.06*AKS/2.8,h,9),'#75685a',0,h/2,0);for(const [a,l,e] of[[.3,1.9,.75],[2.3,1.7,.85],[4.3,1.8,.7],[1.3,1.4,1.2],[5.4,1.5,1.05]])auG.cizgi([0,2.5-AKS,0],[Math.cos(a)*l*Math.cos(e),2.5-AKS+Math.sin(e)*l*1.25,Math.sin(a)*l*Math.cos(e)],.1,.1,renk('#6f6355'));
 auG.geo(cy(.15,.15,.02,9),'#d9bd8c',0,-.012,0);for(let i=0;i<6;i++){const a=i*1.05,r=.05+.04*(i%2);auG.geo(new T.ConeGeometry(.03,.16+.07*(i%3),4),'#e2c898',Math.cos(a)*r,-.09-.03*(i%3),Math.sin(a)*r,0,PI)}
 const eg=t=>[.55*t*t,8.6*t],t0=PKS/8.6,n=8,ox=eg(t0)[0];for(let i=0;i<n;i++){const ta=lerp(t0,1,i/n),tb=lerp(t0,1,(i+1)/n),[a,b]=eg(ta),[c,d]=eg(tb),r0=lerp(.24,.145,ta),r1=lerp(.24,.145,tb);for(let k=0;k<9;k++){const t1=k/9*2*PI,t2=(k+1)/9*2*PI,P=(x,y,r,t)=>[x-ox+Math.cos(t)*r,y-PKS,Math.sin(t)*r];
   for(let h=0;h<3;h++){const f0=h/3,f1=(h+1)/3,x0=lerp(a,c,f0),x1=lerp(a,c,f1),y0=lerp(b,d,f0),y1=lerp(b,d,f1),q0=lerp(r0,r1,f0)*1.09,q1=lerp(r0,r1,f1)*.95;const na=[Math.cos(t1),.15,Math.sin(t1)],nb=[Math.cos(t2),.15,Math.sin(t2)],kc=renk(h%2?'#84725f':'#9c8a74'),a0=P(x0,y0,q0,t1),b0=P(x0,y0,q0,t2),b1=P(x1,y1,q1,t2),a1=P(x1,y1,q1,t1);for(const [p,m] of[[b0,nb],[a0,na],[a1,na],[b0,nb],[a1,na],[b1,nb]])puG.uc(...p,m,0,0,kc)}}}
 puG.geo(cy(.2,.2,.02,9),'#d8c39a',0,-.012,0);for(let i=0;i<7;i++){const a=i*.9,r=.06+.05*(i%3);puG.geo(new T.ConeGeometry(.035,.2+.08*(i%3),4),'#e6d2a6',Math.cos(a)*r,-.11-.04*(i%3),Math.sin(a)*r,0,PI)}}
const calG=new Yigin();for(let i=0;i<16;i++){const a=i*2.4,y=(i%4)/4,g=new T.PlaneGeometry(.95,.95);g.rotateZ(i);g.rotateX(rr(-1,1));g.rotateY(a);const q=g.attributes.normal,n=new T.Vector3(Math.cos(a)*.7,.9,Math.sin(a)*.7).normalize();for(let k=0;k<4;k++)q.setXYZ(k,n.x,n.y,n.z);const v=.6+.5*y;calG.geo(g,[v,v,v],Math.cos(a)*.36,.32+y*.42,Math.sin(a)*.36)}
export const palmiye=[],agac=[],cali=[],cicek=[],lamba=[],bank=[],cop=[],trafikL=[],saksi=[],pazar=[],kafe=[];
const pal=(x,z,y=KY,s=1)=>{palmiye.push([x,y,z,rnd()*7,s*rr(.86,1.18)])},ag=(x,z,s=1,y=KY)=>{agac.push([x,y,z,rnd()*7,s*rr(.85,1.2),pick(['#ffffff','#e9f2d0','#fff0c8','#dcebd2'])])};/* ağaç ve palmiye artık sabit engel değil: hızlı çarpınca dibinden kırılan nesne (esya-sokak.js agacTur) */

import {gecit} from './kir.js';
/* ---------- sokaklar ---------- */
tohum(808);
for(let i=0;i<5;i++)for(let j=0;j<5;j++){const X=BC[i],Z=BC[j],oz=OZEL[i+','+j],pl=i===0||i===3;
  for(const [nx,nz] of[[1,0],[-1,0],[0,1],[0,-1]]){const at=(o,e)=>[X+nx*(BH-e)+(nz?o:0),Z+nz*(BH-e)+(nx?o:0)],ry=Math.atan2(nx,nz);
    for(const o of[-12.5,12.5]){const [x,z]=at(o,.8);lamba.push([x,KY,z,ry]);isikKoy(x+nx*2.3,z+nz*2.3,14,'#ffab63',.95)}
    for(const o of[-20,-6,1,7,20]){if(rnd()<.12)continue;const [x,z]=at(o,1.5);if(o===1){const r=rnd();if(r<.4){bank.push([x,KY,z,ry])}else if(r<.65){cop.push([x,KY,z,ry])}else if(r<.9){saksi.push([x,KY,z,ry])}continue}
      if(pl&&nx||oz==='meydan')pal(x,z);else ag(x,z,.86)}}
  }
for(let z=-222,k=0;z<=222;z+=12,k++){if(Math.abs(z-ISKELE.z)<11||Math.abs(z+72)<9)continue;pal(-190.3,z,KY,1.05);if(k%2===0){if(Math.abs(z+72)>20)pal(-201.5,z+rr(-3,3),kumY(-201.5),1);if(Math.abs(z)<180){lamba.push([-189.6,KY,z+6,PI/2]);isikKoy(-187.2,z+6,14,'#ffab63',.95)}}else{bank.push([-194.8,KY,z+4,-PI/2])}}
for(const s of[-1,1])for(let x=-170;x<190;x+=17)ag(x,s*191.2,.9);for(let z=-170;z<190;z+=17)if(!gecit(191.2,z))ag(191.2,z,.9);
for(const s of[-1,1])for(let x=-160;x<190;x+=24){lamba.push([x,KY,s*189.6,s>0?PI:0]);isikKoy(x,s*187.2,14,'#ffab63',.95)}for(let z=-160;z<190;z+=24){if(gecit(189.6,z))continue;lamba.push([189.6,KY,z,-PI/2]);isikKoy(187.2,z,14,'#ffab63',.95)}
for(const a of RD)for(const b of RD)for(const [sx,sz,ry,g] of[[1,1,0,0],[-1,-1,PI,0],[-1,1,-PI/2,1],[1,-1,PI/2,1]]){const x=a+sx*(HW+1.95),z=b+sz*(HW+1.95);if(Math.abs(x)>186||Math.abs(z)>186)continue;trafikL.push([x,KY,z,ry,1,null,g])}

/* ---------- parklar ---------- */
for(const [X,Z] of[[-72,72],[-72,-144]]){for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])cim(X+a*12.5,Z+b*12.5,20,20);for(let k=0;k<46;k++){const x=X+rr(-21,21),z=Z+rr(-21,21);if(Math.abs(x-X)<3.8||Math.abs(z-Z)<3.8)continue;if(rnd()<.55)ag(x,z,rr(.9,1.35),.17);else cali.push([x,.15,z,rnd()*7,rr(.8,1.7)])}
  for(let k=-20;k<=20;k+=1.5)for(const s of[-1,1]){if(Math.abs(k)>3.6)for(const q of[0,1]){const x=q?X+k:X+s*3.1,z=q?Z+s*3.1:Z+k;cicek.push([x,.17,z,rnd()*7,rr(.8,1.3),pick(['#ff5d7d','#ffd24a','#ff8b3d','#ffffff','#c06bff'])])}}
  D.geo(cy(4.4,4.7,.7,32),'#d9cfbf',X,.5,Z);D.geo(cy(3.9,3.9,.06,32),'#2f7f98',X,.86,Z);D.geo(cy(.45,.8,1.6,16),'#e4dccd',X,1.3,Z);D.geo(cy(1.7,.5,.4,24),'#e4dccd',X,2.2,Z);D.geo(cy(.2,.3,1.1,12),'#e4dccd',X,2.9,Z);D.geo(cy(.8,.25,.3,20),'#e4dccd',X,3.5,Z);engel(X,Z,8.4,8.4,1);isikKoy(X,Z,13,'#7fd8ff',.8);
  for(let k=0;k<8;k++){const a=k*PI/4+.39;bank.push([X+Math.cos(a)*7.4,.15,Z+Math.sin(a)*7.4,-a-PI/2])}}
export const cesmeler=[[-72,72],[-72,-144]];

/* ---------- yılbaşı meydanı ---------- */
export const agacIsik={value:.15}; // görevde ışıklar yandıkça artar
{const firG=new Yigin();for(let k=0;k<12;k++){const y=2.4+k*1.62,r=6.9*(1-k/12.6)+.35,n=Math.max(7,Math.round(27*(1-k/14)));for(let i=0;i<n;i++){const a=i/n*2*PI+k*.37,L=r*1.02+.4,g=new T.PlaneGeometry(2.7-k*.09,L);g.translate(0,-L/2,0);g.rotateX(-PI/2+.62+rr(-.08,.08));g.rotateY(-a+PI/2+PI);const q=g.attributes.normal;for(let v=0;v<4;v++)q.setXYZ(v,Math.cos(a)*.8,.6,Math.sin(a)*.8);const uvs=g.attributes.uv;for(let v=0;v<4;v++)uvs.setY(v,1-uvs.getY(v));const c=rr(.75,1.15);firG.geo(g,[c,c,c],0,y+1.2,0)}}
 firG.yap(yaprakM(camT,{ro:.8,y0:30}));D.geo(cy(.5,.75,4,12),'#4e3524',0,1.7,0);
 const L=new Yigin();for(let k=0;k<330;k++){const t=k/330,a=k*.52,r=7.05*(1-t)+.45,y=2.3+t*20.2;L.geo(new T.IcosahedronGeometry(.12),pick(['#ffd66b','#ff4f5e','#55cfff','#fff3d0','#7dff9b','#ffb347']),Math.cos(a)*r,y,Math.sin(a)*r)}
 L.yap(isik({k:9,gun:.35,u:{ai:agacIsik},fh:'uniform float ai;',f:'c*=mix(.03,1.,smoothstep(0.,.12,ai-(vw.y-2.)/24.))*(.55+.45*sin(uT*2.4+vw.y*2.+vw.x*3.));'}),{golge:0,al:0});
 const T2=new Yigin();for(let k=0;k<90;k++){const t=k/90,a=k*2.4,r=6.7*(1-t)+.5,y=2.2+t*18.4;T2.geo(kure(.24+.12*(k%3)/2,12,8),pick(['#c1121f','#d9a441','#b8c4d6','#1f6f8b','#c1121f']),Math.cos(a)*r,y,Math.sin(a)*r)}T2.yap(mal({vertexColors:true,roughness:.14,metalness:.85}));
 const y=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.62:1.5;y[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const yg=new T.ExtrudeGeometry(y,{depth:.35,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:2}).translate(0,0,-.17);const YL=new Yigin();YL.geo(yg,'#ffd873',0,23.6,0);YL.yap(isik({k:6,gun:.45,u:{ai:agacIsik},fh:'uniform float ai;',f:'c*=mix(.12,1.,smoothstep(.85,1.,ai));'}),{golge:0,al:0});
 engel(0,0,11,11,20);for(let k=0;k<26;k++){const a=k*.73,r=6.6+(k%3)*.8,s=rr(.7,1.4),c=pick(['#b3202c','#1f7a5a','#e2a63a','#27548a','#efe6d8']);D.kutu(Math.cos(a)*r,.2+s*.35,Math.sin(a)*r,s,s*.7,s*.85,c,a);D.kutu(Math.cos(a)*r,.2+s*.355,Math.sin(a)*r,s*1.02,s*.72,.12,'#f2cf6b',a);D.kutu(Math.cos(a)*r,.2+s*.355,Math.sin(a)*r,.12,s*.72,s*.87,'#f2cf6b',a)}
 // direkler ve ışık zincirleri
 const am=new Yigin(),am1=(x,y,z,c)=>am.geo(new T.SphereGeometry(.09,6,4).scale(1,1.25,1),c,x,y-.1,z),tel=(p,q)=>D.cizgi(p,q,.022,.022,renk('#24262b'));for(let k=0;k<10;k++){let o=0;const a=k*PI/5,x=Math.cos(a)*20.5,z=Math.sin(a)*20.5;D.geo(cy(.09,.14,7,8),'#2d2a33',x,3.6,z);daire(x,z,.3);for(let i=1;i<26;i++){const t=i/26,X=lerp(x,0,t),Z=lerp(z,0,t),Y=lerp(7,22.6,t*t*.55+t*.45)-2.2*Math.sin(t*PI)*.8;if(o||i===1)tel(o||[x,7,z],[X,Y,Z]);o=[X,Y,Z];if(Math.hypot(X,Z)>7.6*(1-(Y-2.3)/21)+.6)am1(X,Y,Z,i%2?'#ffd9a0':'#ffb347');else break}
   const b=(k+1)*PI/5,x2=Math.cos(b)*20.5,z2=Math.sin(b)*20.5;o=0;for(let i=0;i<=14;i++){const t=i/14,q=[lerp(x,x2,t),7-1.3*Math.sin(t*PI),lerp(z,z2,t)];if(o)tel(o,q);o=q;if(i&&i<14)am1(...q,'#ffd9a0')}}
 am.yap(isik({k:7,gun:.2}),{golge:0,al:0});for(let k=0;k<16;k++){const a=k*PI/8+.2;isikKoy(Math.cos(a)*11,Math.sin(a)*11,12,['#ffd08a','#ff8f6b','#ffc36b'][k%3],.6)}
 for(let k=0;k<12;k++){const a=k*PI/6+.26;bank.push([Math.cos(a)*15.5,KY,Math.sin(a)*15.5,-a-PI/2]);if(k%3===0){saksi.push([Math.cos(a+.26)*17,KY,Math.sin(a+.26)*17,0]);}}
 // pazar kulübeleri
 for(const [x,z,r,c] of[[-19,-9,PI/2,'#b3202c'],[-19,8,PI/2,'#1f6f5a'],[19,-8,-PI/2,'#d98a1f'],[19,9,-PI/2,'#b3202c'],[11.5,-20,0,'#27548a']]){pazar.push([x,z,r,c]);isikKoy(x+Math.sin(r)*2.5,z+Math.cos(r)*2.5,6,'#ffbb70',.9)}}

/* ---------- stadyum ---------- */
{const x=144,z=-144;const g=new T.PlaneGeometry(30,20).rotateX(-PI/2);const M=mal({roughness:1},{alb:`vec2 g=wP.xz-vec2(144.,-144.);vec4 n=texture2D(uNz,g*.6);vec3 c=vec3(.07,.17,.035)*(.7+.6*n.r)*(1.+.28*step(.5,fract(g.x/3.75+.25)));vec2 a=abs(g);vec2 w=fwidth(g);float l=max(1.-smoothstep(.05,.05+w.x,abs(a.x-13.6)),1.-smoothstep(.05,.05+w.y,abs(a.y-8.6)));l=max(l,1.-smoothstep(.05,.05+w.x,a.x));l=max(l,1.-smoothstep(.05,.05+w.x,abs(length(g)-2.4)));l=max(l,(1.-smoothstep(.05,.05+w.x,abs(a.x-10.6)))*step(a.y,4.));l=max(l,(1.-smoothstep(.05,.05+w.y,abs(a.y-4.)))*step(10.6,a.x));l*=step(a.x,13.7)*step(a.y,8.7);diffuseColor.rgb=mix(c,vec3(.8),l);`}),m=new T.Mesh(g,M);m.position.set(x,.19,z);m.receiveShadow=true;m.layers.set(1);sc.add(m);
 const kol=['#8f1626','#a81c2d','#f0a51b','#d98a12'];for(let k=0;k<9;k++)for(let a=0;a<64;a++){const t=a/64*2*PI,A=15.6+k*.82,C=11+k*.82,p=[Math.cos(t)*A,Math.sin(t)*C],q=Math.atan2(Math.cos(t)*C,Math.sin(t)*A);D.kutu(x+p[0],.45+k*.72,z+p[1],2.05+k*.05,.75,.84,(a>>2)%2?kol[k%2]:kol[2+k%2],q)}
 for(let a=0;a<64;a++){const t=a/64*2*PI,q=Math.atan2(Math.cos(t)*19,Math.sin(t)*23.2);D.kutu(x+Math.cos(t)*23.2,5.2,z+Math.sin(t)*19,2.35,10.4,.4,a%4?'#e9e3d8':'#a81c2d',q);{// cephe: subasman, taşıyıcı kanatlar, camlı girişler, üst sıra pencere, saçak
  const nx=Math.sin(q),nz=Math.cos(q),kp=a%4===2,yer=(e,u=0)=>[x+Math.cos(t)*23.2+nx*e+nz*u,z+Math.sin(t)*19+nz*e-nx*u],K=(e,y,w,h,d,c,u=0)=>{const p=yer(e,u);D.kutu(p[0],y,p[1],w,h,d,c,q)};
  K(.34,5.3,.26,10.6,.5,'#c9c1b2',1.12);if(kp){const p=yer(.24);pencere(p[0],2,p[1],1.9,3.5,1,'#3a3540',1,q);K(.3,3.86,2.2,.16,.3,'#3a3540')}else K(.26,.55,2.2,1,.12,'#8f8a84');K(.95,4.35,2.5,.16,1.7,kp?'#f0a51b':'#8f1626');K(1.78,4.35,2.5,.42,.1,kp?'#f0a51b':'#a81c2d');
  if(a%4){const p=yer(.23);pencere(p[0],7,p[1],1.75,1.5,1,'#d8d2c6',.8,q);K(.28,6.16,1.95,.1,.24,'#d8d2c6')}else K(.24,7,.9,2.2,.06,'#f0a51b')}D.kutu(x+Math.cos(t)*20.2,10.9,z+Math.sin(t)*16,2.4,.22,7,'#f4efe6',q);N.kutu(x+Math.cos(t)*23.45,9.6,z+Math.sin(t)*19.25,2.35,.16,.1,a%2?'#ff3b4e':'#ffb52e',q)}
 for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){D.geo(cy(.25,.42,23,10),'#c9c4bd',x+a*21.5,11.6,z+b*18.6);const q=Math.atan2(-a,-b);D.kutu(x+a*21.5,23.6,z+b*18.6,5,3,.35,'#4a4a52',q);for(let i=0;i<8;i++)N.geo(new T.BoxGeometry(.9,.9,.12),'#eaf3ff',x+a*21.5+Math.sin(q)*.24+Math.cos(q)*((i%4)*1.15-1.7),23+Math.floor(i/4)*1.25,z+b*18.6+Math.cos(q)*.24-Math.sin(q)*((i%4)*1.15-1.7),q)}
 engel(x,z,47,40,11);for(let a=0;a<14;a++){const t=a/14*2*PI;isikKoy(x+Math.cos(t)*26,z+Math.sin(t)*23,9,a%2?'#ff5a5a':'#ffc04d',.8)}for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])isikKoy(x+a*8,z+b*5,15,'#e6f0ff',1)}

/* ---------- okul ---------- */
{const x=144,z=0;D.kutu(x+8,5.2,z,24,10.1,16,'#e9d9b8');for(let k=0;k<3;k++)for(let i=0;i<7;i++)for(const s of[-1,1]){const X=x-1.6+i*3.2,Y=2.2+k*3.2;pencere(X,Y,z+s*8.03,2.1,1.7,s,'#f1ece0',.75);D.kutu(X,Y-.95,z+s*8.1,2.4,.12,.3,'#e8e2d4');D.kutu(X,Y+.93,z+s*8.05,2.36,.14,.16,'#e8e2d4')}for(const s of[-1,1]){D.kutu(x+8,.55,z+s*8.04,24.1,.9,.12,'#8f8a84');for(const a of[-3.85,19.85])D.geo(cy(.07,.07,10,8),'#cfc7b6',x+a,5.2,z+s*8.12)}
 D.kutu(x+8,10.5,z,25,.5,17,'#a8543a');D.kutu(x+8,4,z,24.2,.35,16.2,'#fff');D.kutu(x+8,7.2,z,24.2,.35,16.2,'#fff');D.kutu(x-5,2.3,z,3,4.4,7,'#c8623f');D.kutu(x-6.6,3.6,z,.6,.3,8,'#fff');for(const s of[-1,1])D.geo(cy(.2,.2,3.4,12),'#fff',x-6.6,1.8,z+s*3.4);D.kutu(x-6.53,1.5,z,.1,2.6,2.4,'#28465e');
 engel(x+8,z,24.4,16.4,10);engel(x-5,z,3.4,7.4,5);D.geo(cy(.06,.08,8,8),'#ddd',x-14,4,z-9);D.kutu(x-13,7.3,z-9,2,1.3,.05,'#d7263d');D.kutu(x-14,.35,z-9,.8,.5,.8,'#bbb');
 // bahçe: oyun alanı
 const og=new T.Mesh(new T.PlaneGeometry(16,22).rotateX(-PI/2),mal({roughness:.9},{alb:`vec2 g=wP.xz-vec2(126.,12.);float w=fwidth(g.x);vec3 c=mix(vec3(.05,.16,.3),vec3(.38,.1,.06),step(7.,max(abs(g.x)*1.4,abs(g.y))));float l=1.-smoothstep(.05,.05+w,abs(length(g)-1.8));l=max(l,1.-smoothstep(.05,.05+w,abs(max(abs(g.x)*1.4,abs(g.y))-7.)));l=max(l,(1.-smoothstep(.05,.05+w,abs(g.y)))*step(abs(g.x),5.));diffuseColor.rgb=mix(c,vec3(.8),l)*(.8+.3*texture2D(uNz,g*.4).r);`}));og.position.set(126,.18,12);og.receiveShadow=true;og.layers.set(1);sc.add(og);
 for(const s of[-1,1]){D.geo(cy(.09,.09,3.4,8),'#444',126,1.8,12+s*8.2);D.kutu(126,3.4,12+s*7.8,1.8,1.1,.08,'#fff');D.kutu(126,3.2,12+s*7.74,.7,.45,.1,'#d7263d');daire(126,12+s*8.2,.3)}
}

/* ---------- ev ---------- */
for(const x of RD)for(const z of RD)isikKoy(x,z,17,'#ffb070',.5);
export const EV={x:72,z:144,kapi:[63,121]};
{const x=72,z=144,W='#f7efe2',R='#7a4632';cim(x,z,47,47,.16);const yol=(a,b,w,d)=>{D.kutu(a,.17,b,w,.06,d,'#b9ab98');cimsiz(a,b,w,d)};yol(x-9,z-13.5,5.6,20);yol(x+3.5,z-10,2,13);
 D.kutu(x+3,2.2,z+5,19,4.2,12.5,W);D.kutu(x+6,5.9,z+5.6,12.6,3.6,10.6,W);D.kutu(x-9,2,z+3,6.6,3.8,9.6,W);
 const cat=(cx,cz,w,d,y,h)=>{const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(PI/2);D.geo(g,W,cx,y,cz);for(const k of[-1,1]){const L=Math.hypot(d/2+.7,h*(1+1.4/d));const b=new T.BoxGeometry(w+1.2,.16,L);b.rotateX(k*Math.atan2(h,d/2));D.geo(b,R,cx,y+h/2-.02,cz+k*(d/4+.18));for(let i=0;i<7;i++){const q=new T.BoxGeometry(w+1.24,.05,.07);q.rotateX(k*Math.atan2(h,d/2));const t=(i+.5)/7;D.geo(q,'#5f3526',cx,y+h*(1-t)+.12,cz+k*(d/2+.5)*t)}}};
 cat(x+6,z+5.6,12.6,10.6,7.7,3.4);cat(x-9,z+3,6.6,9.6,3.9,2.4);D.kutu(x+3,4.35,z-.6,19.6,.18,3.2,R);D.kutu(x+10.4,10.4,z+7.5,1.1,3.2,1.1,'#9c5a45');
 for(const a of[-5.2,-.8,3.6,8,12.2])D.kutu(x+a,2.2,z-1.9,.22,4.2,.22,'#fff');D.kutu(x+3.5,.28,z-.6,18.6,.24,3,'#a98a68');
 const pen=(a,b,c,w,h)=>{D.kutu(a,b,c,w+.3,h+.3,.12,'#fff');pencere(a,b,c-.065,w,h,-1,'#fbf8f2',1);D.kutu(a,b,c-.08,w,.05,.03,'#fbf8f2');D.kutu(a,b-h/2-.2,c-.14,w+.44,.1,.3,'#fff');for(const s of[-1,1]){D.kutu(a+s*(w/2+.42),b,c-.02,.46,h+.24,.09,'#39677f');for(let i=0;i<7;i++)D.kutu(a+s*(w/2+.42),b-h/2+.1+i*(h-.2)/6,c-.075,.36,.05,.03,'#2f566b')}};D.kutu(x+3,.42,z-1.29,19.04,.62,.1,'#a58f7c');
 pen(x-.8,2.3,z-1.28,2.2,1.8);pen(x+7.4,2.3,z-1.28,2.2,1.8);pen(x+11,2.3,z-1.28,1.4,1.8);for(const a of[2,6,10])pen(x+a,6.1,z+.26,1.7,1.7);D.kutu(x+3.5,1.7,z-1.3,1.5,2.9,.14,'#8c2f39');D.kutu(x+3.5,1.7,z-1.38,1.1,2.4,.06,'#a63d48');N.kutu(x+3.5,3.45,z-1.38,1.3,.3,.06,'#ffc070');
 const c=new T.TorusGeometry(.42,.12,8,22);D.geo(c,'#2f6b3a',x+3.5,2.4,z-1.46);D.kutu(x+3.5,2,z-1.6,.3,.22,.1,'#d7263d');D.kutu(x-9,1.7,z-1.86,4.6,3.1,.12,'#d9d2c6');for(let i=0;i<4;i++)D.kutu(x-9,.6+i*.75,z-1.94,4.5,.05,.05,'#a79f92');
 for(let k=0;k<54;k++){const t=k/53;N.geo(new T.SphereGeometry(.075,7,5),['#ff4f5e','#ffd34d','#4fd1ff','#7dff9b'][k%4],x-6.6+t*19.2,4.16-.16*Math.abs(Math.sin(t*28)),z-2.22);if(k<34)N.geo(new T.SphereGeometry(.075,7,5),['#ffd34d','#ff4f5e','#7dff9b','#4fd1ff'][k%4],x-.6+k*.4,7.55-.14*Math.abs(Math.sin(k*.8)),z-.2)}
 engel(x+3,z+4,19.4,14,9);engel(x-9,z+3,7,10,5);for(const [a,b] of[[-19,12],[-20,-16],[20,-15],[-17,-2],[20,14],[0,20]])ag(x+a,z+b,1.15,.17);for(let k=0;k<11;k++)cali.push([x-5+k*1.75,.16,z-3.2,k,1.05]);for(let k=0;k<24;k++)cicek.push([x+(k%2?5.1:1.9),.17,z-22+k*.75,k,1.1,pick(['#ff5d7d','#ffd24a','#ffffff'])]);
 isikKoy(x+3,z-5,13,'#ffbe7a',1);isikKoy(x-9,z-7,9,'#ffbe7a',.8);isikKoy(x+11,z-5,9,'#ffbe7a',.9)}

/* ---------- sahil ---------- */
tohum(515);
sahilKur(palmiye);
// sahil duvarı, kavşaklarda açık
for(let z=-222;z<222;z+=2){const e=Math.abs(((z+36+720)%72)-36);if(e>27||Math.abs(z+72)<13||Math.abs(z-ISKELE.z)<17)continue;D.kutu(-196.4,.42,z+1,.5,.62,2.02,'#e8dcc3');D.kutu(-196.4,.76,z+1,.66,.1,2.02,'#f7efdf');engel(-196.4,z+1,.6,2,1)}

/* ---------- iskele ve dönme dolap ---------- */
export const dolap=new T.Group();
{const {z,x0,x1}=ISKELE;for(let x=x0-3;x>=x1;x-=7)for(const s of[-1,1]){const w=x<-288?15.4:7.4;D.geo(cy(.32,.32,7,8),'#5b4632',x,-3.4,z+s*w)}
 const kor=(xa,za,xb,zb)=>{const L=Math.hypot(xb-xa,zb-za),n=Math.round(L/2.4);for(let i=0;i<=n;i++){const t=i/n;D.kutu(lerp(xa,xb,t),.75,lerp(za,zb,t),.12,1.2,.12,'#fbf6ea')}for(const h of[.55,.9,1.3])D.kutu((xa+xb)/2,h,(za+zb)/2,Math.abs(xb-xa)+.1,h===1.3?.1:.05,Math.abs(zb-za)+.1,h===1.3?'#c98d5a':'#fbf6ea');engel((xa+xb)/2,(za+zb)/2,Math.abs(xb-xa)+.4,Math.abs(zb-za)+.4,1)};
 for(const s of[-1,1]){kor(-198,z+s*7.7,-286,z+s*7.7);kor(-286,z+s*7.7,-286,z+s*15.7);kor(-286,z+s*15.7,x1+.3,z+s*15.7)}kor(x1+.3,z-15.7,x1+.3,z+15.7);
 for(let x=-208;x>-284;x-=15)for(const s of[-1,1]){D.geo(cy(.07,.1,4.6,8),'#2f3b46',x,2.4,z+s*7.1);N.geo(kure(.26,12,8),'#ffe2ad',x,4.9,z+s*7.1);isikKoy(x,z+s*6,9,'#ffc07a',.9)}
 // giriş kemeri
 for(const s of[-1,1]){D.kutu(-199,3.4,z+s*8.6,1.6,6.6,1.6,'#fff4df');D.geo(new T.ConeGeometry(1.4,1.8,4),'#2ec4b6',-199,7.5,z+s*8.6,PI/4);engel(-199,z+s*8.6,1.6,1.6,7);for(let i=0;i<10;i++)N.geo(kure(.12,8,6),'#ffd27a',-198.1,.8+i*.62,z+s*8.6)}D.kutu(-199,6.4,z,1,1.9,15.8,'#e6475a');for(let i=0;i<=26;i++)for(const h of[5.6,7.2])N.geo(kure(.11,8,6),'#ffd27a',-198.4,h,z-7.4+i*.57);
 const yt=tex(cvs(1024,128,x=>{x.clearRect(0,0,1024,128);x.fillStyle='#fff6df';x.font='400 96px Pacifico,cursive';x.textAlign='center';x.textBaseline='middle';x.fillText('Lunapark İskelesi',512,58)}));const ym=new T.Mesh(new T.PlaneGeometry(13,1.62).rotateY(PI/2),new T.MeshBasicMaterial({map:yt,transparent:true}));ym.position.set(-198.44,6.4,z);sc.add(ym);
 // dolap
 const R=21,c=new Yigin(),L=new Yigin(),K=new Yigin();for(const s of[-1.5,1.5]){for(const r of[R,R-1.6,8])c.geo(new T.TorusGeometry(r,.13,6,r>9?64:32),'#f4f7fb',s,0,0,PI/2);for(let i=0;i<16;i++){const a=i*PI/8;c.cizgi([s,0,0],[s,Math.sin(a)*R,Math.cos(a)*R],.12,.12,renk('#dfe6ee'));for(let k=2;k<R;k+=.95)L.geo(new T.IcosahedronGeometry(.14),'#ffffff',s*1.12,Math.sin(a)*k,Math.cos(a)*k)}for(let i=0;i<128;i++){const a=i*PI/64;L.geo(new T.IcosahedronGeometry(.16),'#ffffff',s*1.12,Math.sin(a)*R,Math.cos(a)*R);if(i%2)L.geo(new T.OctahedronGeometry(.14),'#ffffff',s*1.12,Math.sin(a)*8,Math.cos(a)*8)}}
 for(let i=0;i<32;i++){const a=i*PI/16;c.cizgi([-1.5,Math.sin(a)*R,Math.cos(a)*R],[1.5,Math.sin(a)*R,Math.cos(a)*R],.09,.09,renk('#dfe6ee'))}c.geo(cy(1.1,1.1,4.4,20),'#e6475a',0,0,0,0,0,PI/2);
 c.yap(mal({vertexColors:true,roughness:.42,metalness:.55}),{sahne:dolap});L.yap(isik({k:7,gun:.12,f:'vec3 o=vw-vec3(-302.,24.2,36.);float r=length(o.yz),ac=atan(o.y,o.z);c*=.55+.45*cos(6.2832*(vec3(0.,.33,.67)+r*.045+ac*.318-uT*.22));c*=.6+.4*step(0.,sin(r*1.1-uT*3.));'}),{sahne:dolap,golge:0,al:0});dolap.position.set(-302,24.2,z);sc.add(dolap);
 K.geo(cy(1.25,1.25,.12,16),'#fff',0,-.1,0);K.geo(cy(1.2,.95,1,16),'#ffffff',0,-1.9,0);K.geo(new T.ConeGeometry(1.45,.8,16),'#ffffff',0,.35,0);for(let i=0;i<6;i++){const a=i*PI/3;K.geo(cy(.04,.04,1.4,6),'#ddd',Math.cos(a)*1.1,-.8,Math.sin(a)*1.1)}
 const kb=[];for(let i=0;i<16;i++)kb.push([0,0,0,0,1,['#ff5d73','#ffb52e','#2ec4b6','#4f8fe0','#b06bff'][i%5]]);const kab=cogalt(K.yapGeo(),mal({vertexColors:true,roughness:.4}),kb);const o=new T.Object3D;dolap.kabin=t=>{for(let i=0;i<16;i++){const a=i*PI/8+t;o.position.set(-302,24.2+Math.sin(a)*R-.2,z+Math.cos(a)*R);o.rotation.set(Math.sin(t*9+i)*.05,0,0);o.updateMatrix();kab.setMatrixAt(i,o.matrix)}kab.instanceMatrix.needsUpdate=true};
 for(const s of[-1,1])for(const q of[-1,1])D.cizgi([-302+s*2.7,24.2,z],[-302+s*4.4,.1,z+q*9],.6,.6,renk('#f4f7fb'));for(const s of[-1,1])D.kutu(-302+s*3.4,.7,z,2.4,1.2,18.5,'#e6475a');engel(-302,z,11,19,3);
 for(let i=0;i<8;i++)isikKoy(-292-(i%4)*6,z+(i<4?-10:10),12,NEO[i%6],.8);
 // büfeler
 for(const [x,s,c2] of[[-222,1,'#2ec4b6'],[-244,-1,'#ff8a5c'],[-266,1,'#4f8fe0']]){const Z=z+s*5.6;D.kutu(x,1.3,Z,4,2.4,2.4,c2);D.kutu(x,1.9,Z-s*1.22,3.2,1.1,.06,'#2a2330');N.kutu(x,1.95,Z-s*1.24,3,.9,.04,'#ffc58a');for(let i=0;i<8;i++)D.geo(new T.BoxGeometry(.52,.05,1.3),i%2?'#fff':c2,x-1.82+i*.52,2.55,Z-s*1.65,0,-s*.35);D.kutu(x,2.7,Z,4.3,.2,2.7,'#fff');engel(x,Z,4,2.4,3);isikKoy(x,Z-s*2.6,6,'#ffc58a',1)}}

/* ---------- panolar: bulunan fotoğraflar şehre geri döner ---------- */
const bosPano=tex(cvs(512,384,x=>{const g=x.createLinearGradient(0,0,512,384);g.addColorStop(0,'#3a2f63');g.addColorStop(1,'#1c1836');x.fillStyle=g;x.fillRect(0,0,512,384);x.strokeStyle='#ffffff55';x.lineWidth=5;x.setLineDash([22,16]);x.strokeRect(120,70,272,190);x.setLineDash([]);x.fillStyle='#ffffffcc';x.textAlign='center';x.font='800 118px "Barlow Condensed",sans-serif';x.fillText('?',256,207);x.font='800 40px "Barlow Condensed",sans-serif';x.fillText('KAYIP ANI',256,322)}));
export const panolar=[];
const ekranM=()=>new T.ShaderMaterial({uniforms:{...U,m:{value:bosPano},od:{value:new T.Vector2(.5,.5)},or:{value:4/3},pa:{value:4/3},gec:{value:1}},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform vec3 uSunD,uSunC,uHor,uMid,uHaz;uniform float uNight,uT,or,pa,gec;uniform vec2 od;uniform sampler2D m;varying vec2 v;varying vec3 w;void main(){vec2 u=(v-.5)*(pa>or?vec2(1.,or/pa):vec2(pa/or,1.))+od;vec3 c=texture2D(m,u).rgb;vec2 g=v*vec2(pa,1.)*96.;float f=max(fwidth(g.x),fwidth(g.y));vec2 q=abs(fract(g)-.5);c*=mix(1.,1.2*(1.-.6*smoothstep(.34,.5,max(q.x,q.y))),1.-smoothstep(.05,.2,f));
c*=1.+.05*sin(v.y*90.-uT*5.);c=mix(vec3(1.4,1.1,.7),c,smoothstep(0.,.25,gec-v.y*.7));float L=length(w-cameraPosition);c*=mix(1.05,1.25,uNight);gl_FragColor=vec4(mix(c,mix(uHor,uMid,.2),1.-exp(-L*uHaz.x*.6)),1.);}`});
/* ekranların arkası boş kalmasın: şehrin kendi reklamları (2×2 göz, 512×384) */
const reklamT=tex(cvs(1024,768,x=>{const yz=(t,a,b,s,c,f='800',W=470)=>{x.font=`${f} ${s}px ${f==='400'?'Pacifico,cursive':'"Barlow Condensed",sans-serif'}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,a,b,W)},zem=(...S)=>{const g=x.createLinearGradient(0,0,0,384);S.forEach((s,i)=>g.addColorStop(i/(S.length-1),s));x.fillStyle=g;x.fillRect(0,0,512,384)};
  const palm=(a,b,h,c)=>{x.strokeStyle=x.fillStyle=c;x.lineCap='round';x.lineWidth=h*.045;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+h*.02,b-h*.5,a+h*.12,b-h);x.stroke();for(let i=0;i<8;i++){const t=-2.9+i*.37+(i>3?.25:0);x.beginPath();x.moveTo(a+h*.12,b-h);x.quadraticCurveTo(a+h*.12+Math.cos(t)*h*.24,b-h+Math.sin(t)*h*.26-h*.04,a+h*.12+Math.cos(t)*h*.42,b-h+Math.sin(t)*h*.1+h*.13);x.quadraticCurveTo(a+h*.12+Math.cos(t)*h*.2,b-h+Math.sin(t)*h*.16,a+h*.12,b-h+h*.02);x.fill()}};
  const goz=(i,f)=>{x.save();x.translate(i%2*512,(i>>1)*384);x.beginPath();x.rect(0,0,512,384);x.clip();f();x.restore()};
  goz(0,()=>{zem('#2a1458','#8a2c86','#ff6f8e','#ffc07a');x.save();x.translate(366,196);for(let k=0;k<12;k++){const a=k*PI/6;x.strokeStyle='#ffe9c4';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*128,Math.sin(a)*128);x.stroke();x.fillStyle=['#ffd23f','#25e0d0','#ff4f8b','#ffffff'][k%4];x.beginPath();x.arc(Math.cos(a)*134,Math.sin(a)*134,14,0,7);x.fill()}x.lineWidth=7;x.beginPath();x.arc(0,0,122,0,7);x.stroke();x.lineWidth=12;x.beginPath();x.moveTo(-64,190);x.lineTo(0,0);x.lineTo(64,190);x.stroke();x.restore();yz('Lunapark',150,120,74,'#fff','400',260);yz('İSKELENİN UCUNDA',142,206,38,'#ffe27a','800',250);yz('HER GÜN AÇIK',142,254,34,'#fff','800',250)});
  goz(1,()=>{zem('#19b8b4','#7fe0cf','#fff1d6');x.save();x.translate(130,0);x.fillStyle='#d99a4e';x.beginPath();x.moveTo(-58,200);x.lineTo(58,200);x.lineTo(0,366);x.fill();x.strokeStyle='#a86a28';x.lineWidth=4;for(let k=-3;k<4;k++){x.beginPath();x.moveTo(k*18,200);x.lineTo(k*4,350-Math.abs(k)*36);x.stroke()}for(const [a,b,c] of[[-36,176,'#ff8fb1'],[36,176,'#fff3dc'],[0,112,'#7a4630']]){const g=x.createRadialGradient(a-16,b-20,4,a,b,60);g.addColorStop(0,'#fff');g.addColorStop(.35,c);g.addColorStop(1,c);x.fillStyle=g;x.beginPath();x.arc(a,b,56,0,7);x.fill()}x.fillStyle='#e0263a';x.beginPath();x.arc(4,50,17,0,7);x.fill();x.restore();yz('Dondurma',350,118,76,'#c22a5b','400',300);yz('14 ÇEŞİT',350,202,62,'#0d5c63');yz('SAHİL YOLU',350,258,40,'#0d5c63')});
  goz(2,()=>{zem('#101528','#1d2c5c','#c21f36');for(let j=0;j<3;j++)for(let i=0;i<18;i++){x.fillStyle=(i+j)%2?'#fff':'#0b0d14';x.fillRect(i*29,j*22,29,22)}yz('YILBAŞI',256,132,64,'#ffd23f','italic 800');yz('GRAND PRIX',256,204,92,'#fff','italic 800');x.fillStyle='#ffd23f';x.fillRect(66,254,380,5);yz('31 ARALIK  •  SAHİL PİSTİ',256,292,38,'#fff');yz('SEN DE GEL!',256,340,34,'#ffd23f')});
  goz(3,()=>{zem('#261046','#a1277f','#ff7a59','#ffd36b');const g=x.createLinearGradient(0,90,0,290);g.addColorStop(0,'#fff3a0');g.addColorStop(1,'#ff5f7e');x.fillStyle=g;x.beginPath();x.arc(256,196,104,0,7);x.fill();x.fillStyle='#d24a78';for(let k=0;k<5;k++)x.fillRect(140,206+k*18,232,3+k*2);x.fillStyle='#1a0d33';x.fillRect(0,314,512,70);palm(76,330,210,'#1a0d33');palm(410,330,190,'#1a0d33');yz('Kumsal FM',256,120,82,'#fff','400',380);yz('101.4  •  GÜN BATIMI ŞARKILARI',256,350,34,'#ffd36b')})}),{an:8});
const reklam=new Yigin();let rekN=0;const reklamKoy=(x,y,z,w,h,ry)=>{const s=-Math.sin(ry),c=-Math.cos(ry),k=[1,3,0,2][rekN++%4],u=(k%2)*.5+.002,v=k<2?.502:.002,e=[x+s*.27,z+c*.27],P=(a,b)=>[e[0]+c*a*w/2,y+b*h,e[1]-s*a*w/2];reklam.dort(P(-1,0),P(1,0),P(1,1),P(-1,1),[s,0,c],[1,1,1],null,[u,v,u+.496,v,u+.496,v+.496,u,v+.496])};
/* x,z: ayak; y: alt kenar; w,h: ekran; ry: yön */
function pano(x,y,z,w,h,ry,ayak=1){const m=new T.Mesh(new T.PlaneGeometry(w,h),ekranM());m.material.uniforms.pa.value=w/h;const s=Math.sin(ry),c=Math.cos(ry);m.position.set(x+s*.32,y+h/2,z+c*.32);m.rotation.y=ry;sc.add(m);D.kutu(x,y+h/2,z,w+.5,h+.5,.5,'#1d1a24',ry);N.kutu(x+s*.28,y-.2,z+c*.28,w+.5,.09,.06,'#ff4f8b',ry);N.kutu(x+s*.28,y+h+.2,z+c*.28,w+.5,.09,.06,'#ffb52e',ry);
  if(ayak)for(const k of[-.32,.32])D.kutu(x+c*w*k,y-ayak/2,z-s*w*k,.35,ayak,.35,'#2f2b38',ry);if(w>5)reklamKoy(x,y,z,w,h,ry);const p={m,x,z,w,h,ry};panolar.push(p);return p}
export function panoKoy(p,t){const u=p.m.material.uniforms;u.m.value=t;const or=u.or.value=t.image.width/t.image.height,pa=u.pa.value,[x,y]=t.userData.od||[.5,.5],a=Math.min(1,pa/or)/2,b=Math.min(1,or/pa)/2;u.od.value.set(Math.min(1-a,Math.max(a,x)),Math.min(1-b,Math.max(b,y)));p.gec=0;u.gec.value=0}
/* ekranı yeniden "kayıp anı" haline getir */
export function panoSil(p){const u=p.m.material.uniforms;u.m.value=bosPano;u.or.value=4/3;u.od.value.set(.5,.5);u.gec.value=1;p.gec=undefined}
export function panoTik(dt){for(const p of panolar)if(p.gec!==undefined&&p.gec<1.4){p.gec+=dt*.7;p.m.material.uniforms.gec.value=p.gec}}
// çatı ekranları: kavşaklara bakan köşe binalar
{const uy=(x,z,ex,ez)=>cati.filter(b=>b.h<34&&b.h>11&&Math.hypot(b.x-x,b.z-z)<18).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 for(const [x,z,ry] of[[-125,-128,-PI/2],[-125,20,-PI/2],[-125,128,-PI/2],[-92,-20,PI],[20,53,0],[53,20,PI/2],[-53,92,PI/2],[92,-53,PI/2],[53,-92,0],[125,53,0],[-20,-53,0],[164,92,PI/2],[-92,125,PI/2],[20,125,-PI/2]]){const b=uy(x,z);if(!b||b.pano)continue;b.pano=1;const s=Math.sin(ry),c=Math.cos(ry);pano(b.x+s*b.w*.3,b.h+2.2,b.z+c*b.d*.3,11,8.2,ry,2.4)}}
// meydan ekranları
pano(-21,4.2,20,9,6.8,PI*.75,4);pano(21,4.2,-20,9,6.8,-PI*.25,4);
reklam.yap(mal({roughness:.5,emissive:'#7a7a7a',map:reklamT,emissiveMap:reklamT},{em:'totalEmissiveRadiance*=mix(.35,2.6,uNight);'}),{golge:0});
// otobüs durakları
export const duraklar=[];
for(const [X,Z,nx,nz,o] of[[-144,72,-1,0,-4],[-72,0,0,1,13],[0,-72,1,0,-13],[72,72,0,-1,14],[0,72,-1,0,14],[72,0,-1,0,13]]){const ry=Math.atan2(nx,nz),x=X+nx*(BH-2.2)+(nz?o:0),z=Z+nz*(BH-2.2)+(nx?o:0);isikKoy(x,z,6,'#eaf6ff',.8);duraklar.push([x,z,ry])}
duraklar.push(...CALISMA.map(a=>[a[0],a[1]]));

/* ---------- yarış kapısı ---------- */
{const z=108-22,x=-180;for(const s of[-1,1]){D.kutu(x+s*9.6,3.6,z,1.1,7.2,1.1,'#20202a');for(let i=0;i<9;i++)D.kutu(x+s*9.6,.4+i*.8,z,1.14,.4,1.14,i%2?'#c1121f':'#f7f4ee');daire(x+s*9.6,z,.8)}D.kutu(x,7.7,z,20.4,1.9,1.2,'#20202a');
 const t=tex(cvs(2048,190,(c,w,h)=>{c.fillStyle='#15131c';c.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(const o of[0,w-8*47]){c.fillStyle=(i+j)%2?'#fff':'#111';c.fillRect(o+i*47,j*47.5,47,47.5)}c.fillStyle='#ffd24a';c.font='800 138px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('YILBAŞI GRAND PRIX',w/2,h/2+8)}));
 for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(20.2,1.86).rotateY(s>0?0:PI),mal({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.55,roughness:.5}));m.position.set(x,7.7,z+s*.62);sc.add(m)}for(let i=0;i<34;i++)for(const s of[-1,1])N.geo(kure(.1,6,5),i%2?'#ffcf7a':'#ff5a5a',x-9.9+i*.6,8.75,z+s*.6);
 for(const s of[-1,1])for(let i=0;i<13;i++)D.kutu(x+(i-6)*1.2,.012,z+s*.45,.6,.012,.45,(i+(s>0?1:0))%2?'#111':'#f4f4f4');for(let i=0;i<13;i++)D.kutu(x+(i-6)*1.2+.6,.012,z+.45,.6,.012,.45,i%2?'#111':'#f4f4f4'),D.kutu(x+(i-6)*1.2+.6,.012,z-.45,.6,.012,.45,i%2?'#f4f4f4':'#111')}

/* ---------- waffle kafesi ---------- */
export const KAFE={x:-113.4,z:-60};
{const X=-118.5;for(const [z,c] of[[-63,'#c8313a'],[-60.9,'#1f7a6d'],[-57.6,'#d98a1f'],[-55.4,'#c8313a']])kafe.push([X,z,c]);
 const wt=tex(cvs(1024,256,x=>{x.fillStyle='#1c1320';x.fillRect(0,0,1024,256);x.strokeStyle='#ffb52e';x.lineWidth=8;x.strokeRect(16,16,992,224);x.font='400 150px Pacifico,cursive';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff8a3d';x.shadowBlur=30;x.fillStyle='#ffd07a';x.fillText('Waffle Evi',512,122)}));const wm=new T.Mesh(new T.PlaneGeometry(6.4,1.6).rotateY(PI/2),mal({map:wt,emissiveMap:wt,emissive:'#fff',emissiveIntensity:.9,roughness:.5}));wm.position.set(-121.05,5.9,-59);sc.add(wm);D.kutu(-121.2,5.9,-59,.2,1.8,6.6,'#1b1820');isikKoy(-117,-59,9,'#ffb36b',1)}

/* ---------- rampalar: iskele ve kumsal ---------- */
{const rampa=(x,z,fx,fz,l,w,h,y=0)=>{rampalar.push({x,z,fx,fz,l,w,h,y});const sx=fz,sz=-fx,n=12,Y=t=>y+h*Math.pow(t,1.25),p=(t,s,yy)=>[x+fx*l*t+sx*s*w/2,yy,z+fz*l*t+sz*s*w/2];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,c=i%2?'#e6475a':'#fff6e6',nn=[-fx*h/l,1,-fz*h/l];D.dort(p(a,1,Y(a)+.02),p(b,1,Y(b)+.02),p(b,-1,Y(b)+.02),p(a,-1,Y(a)+.02),nn,renk(c));for(const s of[-1,1]){const q=[p(a,s,y-.4),p(b,s,y-.4),p(b,s,Y(b)+.02),p(a,s,Y(a)+.02)],C=renk('#2f2b38');D.dort(...q,[sx*s,0,sz*s],C);D.dort(q[3],q[2],q[1],q[0],[sx*s,0,sz*s],C);N.cizgi(p(a,s*1.01,Y(a)+.07),p(b,s*1.01,Y(b)+.07),.07,.07,renk('#ffb52e'))}}
  const u=[p(1,1,y-.4),p(1,-1,y-.4),p(1,-1,Y(1)),p(1,1,Y(1))];D.dort(...u,[fx,0,fz],renk('#2f2b38'));D.dort(u[3],u[2],u[1],u[0],[fx,0,fz],renk('#2f2b38'))};
 rampa(-204,ISKELE.z,-1,0,10,5.4,2.35);rampa(-211,168,0,-1,9,5,2,kumY(-211))}

/* ---------- tekneler ---------- */
export const tekneler=[];
{const y=new Yigin();y.geo((()=>{const s=new T.Shape();s.moveTo(-1.5,-4.5);s.lineTo(1.5,-4.5);s.quadraticCurveTo(1.9,1.5,0,5.6);s.quadraticCurveTo(-1.9,1.5,-1.5,-4.5);return new T.ExtrudeGeometry(s,{depth:1.5,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:2}).rotateX(PI/2)})(),'#fbf8f0',0,.7,0);y.kutu(0,1.1,-1.2,1.8,.9,3.2,'#c98d5a');y.geo(cy(.07,.09,13,8),'#e8e3d8',0,6.6,.6);
 for(const [z0,z1,h,c] of[[-4,.4,11.5,'#fffdf6'],[.9,5.2,8.8,'#ff8a5c']]){const p=[[0,1.8,z0],[0,1.8,z1],[0,h,z0<0?.4:.9]];for(const s of[-1,1]){const q=s>0?p:[p[0],p[2],p[1]];for(const v of q)y.uc(...v,[s,0,0],0,0,renk(c))}}
 const g=y.yapGeo(),L=[[-330,-150,.6,1.3],[-420,60,2.1,1.5],[-300,150,1.1,1.1],[-560,-60,.2,1.8],[-480,220,2.7,1.4],[-370,-260,1.6,1.4]];const o=cogalt(g,DM,L.map(([x,z,r,s])=>[x,-1.2,z,r,s]),{al:0});tekneler.push(o,L)}

/* ---------- çoğaltılan eşyalar ---------- */
export let trafikMal;
/* ara: uzun işin arasında ekrana nefes aldırır (yükleme çubuğu donmasın) */
export async function bitirEsya(ara=()=>{},once){const y=f=>{const g=new Yigin();f(g);return g.yapGeo()};
  const kb=kabukM(),bitki={palmiye:[{geo:pgv.yapGeo(),mat:kb,kat:0,renkli:0},{geo:palG.yapGeo(),mat:yaprakM(palT,{y0:8,sz:512}),kat:0,renkli:0},{geo:pis.yapGeo(),mat:isik({k:6,gun:.03}),kat:0,golge:0,al:0,renkli:0}],agac:[{geo:agv.yapGeo(),mat:kb,kat:0,renkli:0},{geo:agG.yapGeo(),mat:yaprakM(yapT),kat:0}],
    agacUst:[{geo:auG.yapGeo(),mat:kb,kat:0,renkli:0},{geo:agG.yapGeo().translate(0,-AKS,0),mat:yaprakM(yapT,{y0:2.5-AKS}),kat:0,kur:g=>{const c=new T.Color(1,1,1);for(let i=0;i<g.count;i++)g.setColorAt(i,c)}}],
    palUst:[{geo:puG.yapGeo(),mat:kb,kat:0,renkli:0},{geo:palG.yapGeo().translate(-.55*(PKS/8.6)**2,-PKS,0),mat:yaprakM(palT,{y0:8-PKS,sz:512}),kat:0,renkli:0}]};
  cogalt(calG.yapGeo(),yaprakM(yapT,{y0:0}),cali,{par:144});
  cogalt(y(g=>{for(let i=0;i<9;i++){const a=i*2.4,r=.05+.021*i,X=Math.cos(a)*r,Z=Math.sin(a)*r,h=.2+.05*((i*5)%4),q=[X,h,Z];for(let k=0;k<5;k++){const t=k*1.2566+a,u=t+.75,w=.052,e=.022+.012*(i%3),P=s=>[X+Math.cos(s)*w,h+e,Z+Math.sin(s)*w],A=P(t),B=P(u),n=[Math.cos(t)*.3+X*2,.9,Math.sin(t)*.3+Z*2],c=.72+.28*(k%2);for(const [p,m] of[[q,.62],[B,1],[A,1]])g.uc(...p,n,0,0,[c*m,c*m,c*m]);for(const [p,m] of[[q,.4],[A,.5],[B,.5]])g.uc(...p,n,0,0,[c*m,c*m,c*m])}}}),mal({vertexColors:true,roughness:.8}),cicek,{par:144,golge:0,kat:3});
  cogalt(y(g=>{for(let i=0;i<15;i++){const a=i*2.4,r=.03+.014*i,l=.1+.012*(i%5),w=.024,X=Math.cos(a)*r,Z=Math.sin(a)*r,h=.17+.03*((i*3)%4),U=[X+Math.cos(a)*l,h,Z+Math.sin(a)*l],s=[-Math.sin(a)*w,0,Math.cos(a)*w],n=[Math.cos(a)*.3,.9,Math.sin(a)*.3],L=[X-s[0],0,Z-s[2]],M=[X+s[0],0,Z+s[2]],D1=[.035,.07,.018],D2=[.13,.24,.06];for(const [p,c] of[[L,D1],[M,D1],[U,D2],[M,D1],[L,D1],[U,D2]])g.uc(...p,n,0,0,c)}}),mal({vertexColors:true,roughness:.8}),cicek.map(a=>a.slice(0,5)),{par:144,golge:0,kat:3});
  await ara();sokakKur({lamba,trafikL,bank,cop,saksi,duraklar,agac,palmiye,pazar,kafe,bitki});await ara();await once?.();await nesneKur(ara)}
/* yarış dünyaları aynı bitkileri kendi örnekleriyle diksin: her çağrıda yeni geometri, programlar ortak */
export const bitkiAl=()=>({govde:pgv.yapGeo(),yaprak:palG.yapGeo(),cali:calG.yapGeo(),agacG:agv.yapGeo(),agacY:agG.yapGeo(),agacM:yaprakM(yapT),kabukM:kabukM(),palM:yaprakM(palT,{y0:8,sz:512}),caliM:yaprakM(yapT,{y0:0})});
/* 0: kuzey–güney, 1: doğu–batı; yeşil mi? */
export const yesil=g=>(U.uT.value+g*10)%20<8;
