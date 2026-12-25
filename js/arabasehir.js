/* Kayıp Albüm – şehir trafiğinin çizimi: ezilen sac, kırılan cam, kopan parçalar, ışıklar, tekerler (hepsi örneklemeli)
   Örnek verisi: iA = ön, arka, sol, sağ ezilme; iB = tavan, çizik, kopan parça bitleri, kırık cam + far*16; iC = durum bitleri, tohum, yarı boy, yükseklik
   durum: 1 fren, 2 sol sinyal, 4 sağ sinyal, 8 ışıklar açık, 16 sürücü, 32 yolcu, 64 oyuncunun arabası (isim, numara, resimli kasa) */
import {T,PI,clamp,lerp,tohum,rnd,pick,cvs,tex,U,mal,sc,PROB,PROBM} from './cekirdek.js';
import {zeminY} from './sehir.js';
import {Orgu,arabaOr,tekerOr,OLCU,yuks} from './arabageo.js';

/* ezilme: parçalı doğrusal dalgalar toplamı = düz yüzler ve keskin kırıklar; xyz eğim, w yükseklik */
export const HAS=`
float hsn(float a){return fract(sin(a*91.17+3.1)*437.58);}
vec4 burk(vec3 p,float s,vec3 a,vec3 b,vec3 c){float x=fract(dot(p,a)+s*3.1)-.5,y=fract(dot(p,b)+s*5.3)-.5,z=fract(dot(p,c)+s*7.7)-.5;return vec4((.42*sign(x)*a+.33*sign(y)*b+.25*sign(z)*c)*2.,.42*(abs(x)*2.-.5)+.33*(abs(y)*2.-.5)+.25*(abs(z)*2.-.5));}
vec4 bur(vec3 p,float s){return burk(p+.16*sin(p.yzx*vec3(2.9,2.3,3.1)+s*9.),s,vec3(.55,.8,1.5),vec3(-1.1,.9,1.05),vec3(.95,-1.6,1.25));}
vec4 burI(vec3 p,float s){return burk(p+.07*sin(p.yzx*vec3(6.9,5.3,7.1)+s*5.),s+.41,vec3(1.6,2.9,3.9),vec3(-3.3,2.3,2.7),vec3(2.5,-4.1,3.3));}
`;
/* köşe kaydırma; girdi: p (dinlenme), n, aM; çıktı p, vW */
const HASV=HAS+`
vec3 ezil(vec3 p,vec3 n,vec4 aM,vec4 iA,vec4 iB,vec4 iC,out float w){w=0.;float pr=floor(aM.x+.01),ri=step(.25,fract(aM.x+.01));int kop=int(iB.z+.5),pi=int(pr+.5);
 if(pi<12&&((kop>>pi)&1)==1||(pi==6||pi==7)&&((kop>>(pi-2))&1)==1)return vec3(0.,-60.,0.);
 int du=int(iC.x+.5);if(aM.y>10.5&&aM.y<11.5&&(du&64)==0)return vec3(0.,-60.,0.);if(pi==12&&(du&16)==0||pi==13&&(du&32)==0)return vec3(0.,-60.,0.);
 float top=iA.x+iA.y+iA.z+iA.w+iB.x;if(top<.004)return p;
 float s=iC.y,sg=s>.5?1.:-1.,hz=iC.z,H=iC.w,ax=abs(p.x);
 float uf=clamp((p.z-hz+1.55)/1.55,0.,1.),ur=clamp((-p.z-hz+1.45)/1.45,0.,1.);
 float kf=iA.x*clamp(1.+.34*sg*p.x,.4,1.4),kr=iA.y*clamp(1.-.34*sg*p.x,.4,1.4);
 float wf=kf*smoothstep(0.,.6,uf),wr=kr*smoothstep(0.,.6,ur);
 vec3 o=p;float yu=clamp(p.y/H,0.,1.);
 p.z-=kf*(.66*pow(uf,1.35)*mix(1.,.8,ri*(1.-uf))+.13*ri*smoothstep(.55,.8,uf));p.z+=kr*(.58*pow(ur,1.35)+.12*ri*smoothstep(.55,.8,ur));
 p.y+=(kf*uf*uf*.13+kr*ur*ur*.1)*smoothstep(.25,.7,o.y);p.y-=(kf*uf+kr*ur)*.05*(1.-ri);
 p.x*=1.+(wf*uf*.05+wr*ur*.05)*(1.-smoothstep(.0,.9,abs(yu-.35)));
 if(pi==2){float t=max(0.,1.-abs(uf-.52)*2.5);p.y+=kf*.40*t*(1.-.35*ax);p.y+=kf*.10*smoothstep(.25,0.,uf);w=max(w,kf*.35);}
 if(pi==3&&n.y>.3){float t=max(0.,1.-abs(ur-.55)*2.8);p.y+=kr*.30*t*(1.-.35*ax);}
 if(pi==0){float k=max(0.,iA.x-.28);p.y-=k*.34*smoothstep(-1.,1.,sg*p.x);p.z+=k*.16*smoothstep(-.2,1.,sg*p.x);}
 if(pi==1){float k=max(0.,iA.y-.28);p.y-=k*.32*smoothstep(-1.,1.,-sg*p.x);p.z-=k*.14*smoothstep(-.2,1.,-sg*p.x);}
 float zc=(s-.5)*.9,g=exp(-(o.z-zc)*(o.z-zc)*.95),gy=mix(1.,.42,smoothstep(.62,1.,yu))*smoothstep(-.1,.25,yu);
 float sl=iA.z*step(0.,o.x),sr=iA.w*step(o.x,0.);float si=(sl+sr)*g*gy*smoothstep(.05,.7,ax);
 p.x-=sign(o.x)*si*.44*mix(1.,.45,ri);p.z+=(o.z-zc)*si*.06;
 float t=smoothstep(.60,.97,yu),ro=iB.x*t;p.y-=ro*(.40+.16*sin(o.x*2.6+s*17.)*cos(o.z*1.9+s*5.))*mix(1.,.8,ri);p.x*=1.+iB.x*.10*smoothstep(.5,.75,yu)*(1.-t);p.y-=iB.x*.10*smoothstep(.5,.62,yu)*0.;
 w=clamp(max(w,max(wf,wr)+si*1.15+ro*.95),0.,1.);
 if(ri<.5){p+=n*w*(bur(o,s).w*(pi==2?.15:.22)+burI(o,s).w*.04);if(aM.y>3.5)p+=n*w*.05;}/* far, ızgara, plaka buruşan sacın altında kalmasın */
 return p;}
`;
/* plaka atlası: uydurma, tarafsız yazılar */
const plkT=tex(cvs(512,512,(x)=>{const A=['AL 10 BUM','DNZ 204','YK 77 SU','MRT 018','KM 35 AY','GNŞ 451','PL 06 AJ','KSB 912','TR 61 KA','BLT 330','İS 48 KE','RZG 507','CM 21 NR','DLG 640','AS 09 FA','KUM 285'];A[14]='TAKSİ';A[15]='SAHİL';x.textAlign='center';x.textBaseline='middle';A.forEach((t,i)=>{const X=(i%2)*256,Y=(i>>1)*64;x.fillStyle='#f3f4f0';x.fillRect(X,Y,256,64);x.fillStyle='#1c4fa8';x.fillRect(X,Y,22,64);x.strokeStyle='#15161a';x.lineWidth=4;x.strokeRect(X+3,Y+3,250,58);x.fillStyle='#14151a';x.font='700 46px "Barlow Condensed",Arial,sans-serif';if(i<14)x.fillText(t,X+138,Y+35,216);else{x.fillStyle=i<15?'#ffc51c':'#0b0805';x.fillRect(X,Y,256,64);x.fillStyle=i<15?'#15120a':'#ffa21f';x.font='800 58px "Barlow Condensed",Arial,sans-serif';x.fillText(t,X+128,Y+36,230)}})}));

/* kasa atlası 1024x1536: üstte oyuncunun kamyon yanı (1024x432), altında arkası (432x432), kapı numarası (216x216), plaka (256x64), cam yazısı (592x64);
   sonra dört uydurma nakliye kasası (512x216) ve onların arkaları (240x240). Oyuncunun bölümlerini garaj.js çizer; isim kodda durmaz */
export const KS={yan:[0,0,1024,432],arka:[0,432,432,432],no:[432,432,216,216],pl:[656,432,256,64],ad:[432,656,592,64]};
export const kasaT=tex(cvs(1024,1536,x=>{const F='"Barlow Condensed",Arial,sans-serif';x.fillStyle='#e8e6df';x.fillRect(0,0,1024,864);x.clearRect(432,432,216,216);x.clearRect(432,656,592,64);x.textAlign='center';x.textBaseline='middle';
  const yaz=(t,X,Y,b,c,w=700)=>{x.font=w+' '+b+'px '+F;x.fillStyle=c;x.fillText(t,X,Y)},dl=(c,X,Y,r)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
  const K=[(w,h)=>{x.fillStyle='#f4f5f2';x.fillRect(0,0,w,h);x.fillStyle='#0d5f9e';x.beginPath();x.moveTo(0,h*.72);for(let i=0;i<=w;i+=8)x.lineTo(i,h*.72+Math.sin(i*.035)*h*.045);x.lineTo(w,h);x.lineTo(0,h);x.fill();x.fillStyle='#38a3d1';x.beginPath();x.moveTo(0,h*.82);for(let i=0;i<=w;i+=8)x.lineTo(i,h*.82+Math.sin(i*.035+1.7)*h*.04);x.lineTo(w,h);x.lineTo(0,h);x.fill();yaz('DENİZ NAKLİYAT',w/2,h*.36,h*.32,'#0d4f86',800);if(w>300)yaz('şehir içi · şehirler arası',w/2,h*.58,h*.12,'#3d4a55',500)},
   (w,h)=>{x.fillStyle='#f7c325';x.fillRect(0,0,w,h);x.fillStyle='#d8261c';x.fillRect(0,h*.86,w,h*.14);for(const [c,X,Y,r] of[['#d8261c',.13,.45,.2],['#f08a17',.22,.62,.16],['#3c8f2f',.07,.68,.13]]){dl(c,w>300?X*w:X*w*2+w*.12,Y*h,r*h);dl('rgba(255,255,255,.35)',(w>300?X*w:X*w*2+w*.12)-r*h*.3,Y*h-r*h*.35,r*h*.22)}if(w>300){yaz('TAZE MEYVE',w*.62,h*.38,h*.36,'#b71a12',800);yaz('halden sofraya',w*.62,h*.65,h*.15,'#5a2a06',500)}else yaz('TAZE MEYVE',w/2,h*.2,h*.17,'#b71a12',800)},
   (w,h)=>{x.fillStyle='#6b3b1b';x.fillRect(0,0,w,h);x.fillStyle='#e9d3ad';x.fillRect(w*.02,h*.05,w*.96,h*.9);x.fillStyle='#6b3b1b';x.fillRect(w*.03,h*.07,w*.94,h*.86);const X=w>300?w*.17:w/2,Y=w>300?h*.52:h*.62,r=h*.25;x.fillStyle='#d99a45';x.beginPath();x.ellipse(X,Y,r*1.25,r*.72,-.18,0,7);x.fill();x.strokeStyle='#8c5418';x.lineWidth=h*.03;for(let i=-1;i<2;i++){x.beginPath();x.moveTo(X+i*r*.55-r*.12,Y+r*.35);x.lineTo(X+i*r*.55+r*.16,Y-r*.42);x.stroke()}if(w>300){yaz('SICAK EKMEK',w*.63,h*.42,h*.3,'#f3e2c2',800);yaz('odun ateşinde',w*.63,h*.67,h*.14,'#d9b27c',500)}else yaz('SICAK EKMEK',w/2,h*.22,h*.16,'#f3e2c2',800)},
   (w,h)=>{x.fillStyle='#28a08c';x.fillRect(0,0,w,h);const R=['#ef5a3c','#f6c445','#f4f1e6','#3a63b8'];for(let i=0;i<R.length;i++){x.fillStyle=R[i];const b=h*.2,X=(w>300?w*.03:w*.1)+(i%2)*b*1.08,Y=h*.72-(i>>1)*b*1.08;x.fillRect(X,Y,b,b);yaz('ABCD'[i],X+b/2,Y+b*.54,b*.8,i===2?'#28a08c':'#fff',800)}if(w>300){yaz('OYUNCAK DÜNYASI',w*.62,h*.4,h*.27,'#fff7dc',800);yaz('neşe taşır',w*.62,h*.64,h*.15,'#d7f0e6',500)}else yaz('OYUNCAK',w/2,h*.22,h*.18,'#fff7dc',800)}];
  K.forEach((f,i)=>{for(const [X,Y,w,h] of[[(i%2)*512,864+(i>>1)*216,512,216],[i*240,1296,240,240]]){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);f(w,h);x.restore()}})}));

/* parca=1: kopup uçan parça için; örnek verisi yerine sabit ezikle çalışır */
const oz=p=>p?'const vec4 iA=vec4(0.),iB=vec4(0.,.6,0.,0.),iC=vec4(0.,.37,2.3,1.4);\n':'attribute vec4 iA,iB,iC;\n';
const VH=p=>'attribute vec4 aM;'+oz(p)+'varying vec3 vO,vVo;varying vec4 vM;varying float vW;flat varying vec4 fB,fC;flat varying vec3 vR0,vR1,vR2;'+HASV+(p?KOP:'');
/* kopan parçanın eğriliği: kaput ortadan katlanır, plaka ve far buruşan sacın altında kalmaz */
const KOP='vec3 kpe(vec3 p,vec3 n,vec4 m){int k=int(m.x+.01);vec3 q=p+n*bur(p,.37).w*(k==2||k==3?.05:.08);if(m.y>1.5)q+=n*.022;if(m.y>3.5)q+=n*.016;if(k==2)q.y-=.17*max(0.,abs(p.z+.06*p.x)-.03)-.05;if(k==4||k==5)q.x+=sign(p.x+.0001)*.0-.05*p.z*p.z;return q;}\n';
const VN=p=>`vec3 eP;{float w;eP=ezil(position,normal,aM,iA,iB,iC,w);${p?'w=.35;eP=kpe(position,normal,aM);':''}vW=w;if(w>.004){vec3 t=normalize(cross(normal,abs(normal.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(normal,t);float q;vec3 a=ezil(position+t*.03,normal,aM,iA,iB,iC,q),c=ezil(position+b*.03,normal,aM,iA,iB,iC,q);${p?'a=kpe(position+t*.03,normal,aM);c=kpe(position+b*.03,normal,aM);':''}a=cross(a-eP,c-eP);float l=length(a);if(l>1e-7)objectNormal=dot(a,normal)<0.?-a/l:a/l;}}`;
const VV=p=>`vM=aM;vO=position${p?'+vec3(0.,.62,0.)':''};fB=iB;fC=iC;transformed=eP;

#ifdef USE_COLOR
if(aM.y>.5)vColor=color;
#endif
{mat3 r=mat3(modelViewMatrix);
#ifdef USE_INSTANCING
r=r*mat3(instanceMatrix);
#endif
vR0=r[0];vR1=r[1];vR2=r[2];vVo=-(r[0]*0.+(modelViewMatrix*
#ifdef USE_INSTANCING
instanceMatrix*
#endif
vec4(transformed,1.)).xyz)*r;}`;
const FH=PROB+HAS+`varying vec3 vO,vVo;varying vec4 vM;varying float vW;flat varying vec4 fB,fC;flat varying vec3 vR0,vR1,vR2;uniform sampler2D uPl,uKs;
vec4 ksO(vec4 r,vec2 u){u=clamp(u,.004,.996);return texture2D(uKs,vec2((r.x+u.x*r.z)/1024.,1.-(r.y+(1.-u.y)*r.w)/1536.));}
float tR=.32,tM=.25,tC=1.,tI=1.,tCr=0.,tAl=1.;vec3 tE=vec3(0.);vec2 vor2;
float ks(float d,float w){return 1.-smoothstep(-w,w,d);}
/* en yakın iki hücre: kırık cam parçaları */
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h21(i+g+3.7),h21(i+g+19.1)),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h21(i+g+7.7);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
/* örümcek ağı: ışınsal ve halka çatlaklar */
float ag(vec2 q,vec2 c,float s,float w){vec2 d=q-c;float r=length(d),a=atan(d.y,d.x)/6.2832*17.;float k=floor(a),j=hsn(k+s*40.)*.55;float ra=abs(fract(a)-.5-(j-.27)*.8+.05*sin(r*23.+k*3.))*r*.37;float e=(1.-smoothstep(.0,.0010+w*.8,ra))*min(1.,.0016/w+.25);float h=r*(5.5+3.*j)+j*2.3;e=max(e,(1.-smoothstep(0.,.012+w*6.,abs(fract(h)-.5)))*step(.5,hsn(k*3.+floor(h)*7.+s))*step(r,.6)*.6);return e*(1.-smoothstep(.35,1.1,r))*step(r,.2+1.1*hsn(k*1.7+s*11.));}
`;
const ALB=p=>`{int kn=int(vM.y+.5),du=int(fC.x+.5),kk=int(fB.w+.5),lam=kk>>4;vec3 by=diffuseColor.rgb;float w=length(fwidth(vO))*.55+.0006,sd=fC.y;bool arka=!gl_FrontFacing;vec3 vv=normalize(vVo);
float blk=step(.5,fract(uT*1.45)),snL=(du&2)!=0?blk:0.,snR=(du&4)!=0?blk:0.;bool sol=vO.x>0.,oyn=(du&64)!=0;float sn=sol?snL:snR,isk=(du&8)!=0?1.:0.;
 if(kn==11){vec4 c=ksO(vM.x<14.?vec4(432.,432.,216.,216.):vec4(432.,656.,592.,64.),vMapUvX);if(c.a<.5||arka)discard;by=c.rgb/max(c.a,.01);if(!arka)kn=0;}
 else if(kn==12&&!arka){bool yn=vM.x>14.;float k=floor(fract(sd*7.3)*4.);by=ksO(oyn?(yn?vec4(0.,0.,1024.,432.):vec4(0.,432.,432.,432.)):(yn?vec4(mod(k,2.)*512.,864.+floor(k*.5)*216.,512.,216.):vec4(k*240.,1296.,240.,240.)),vMapUvX).rgb;kn=0;}
if(arka){diffuseColor.rgb=kn==0?vec3(.022,.022,.026):by*.5;tR=.85;tM=0.;tC=0.;tI=.4;if(kn>3&&kn<8)diffuseColor.rgb=vec3(.02);${p?`tI=1.;int pk=int(vM.x+.01);float ly=vO.y-.62;if(pk==4||pk==5){// kapının iç yüzü: döşeme, kolçak, hoparlör, boyalı kenar
 vec3 d=vec3(.075,.077,.085)*(.8+.4*texture2D(uNz,vO.zy*5.).r);d=mix(d,vec3(.16,.15,.145),(1.-smoothstep(.03,.036,abs(ly+.13)))*step(abs(vO.z),.34));float r=length(vec2(vO.z-.27,ly+.36));d=mix(d,vec3(.02)+.05*step(.5,fract(r*60.)),1.-smoothstep(.085,.09,r));d*=1.-.7*(1.-smoothstep(.004,.009,abs(ly+.28)))*step(vO.z,.12);diffuseColor.rgb=mix(by*.55,d,step(.035,abs(vM.w)));tR=.7;}\nelse if(pk==2||pk==3){float k=min(abs(fract(vO.x*1.7+.5)-.5),abs(fract(vO.z*2.1)-.5));diffuseColor.rgb=by*mix(.62,.3,smoothstep(.05,.09,k));tR=.6;}else diffuseColor.rgb=vec3(.035,.035,.038);`:''}}
else if(kn==0){// boya: kapı derzleri, kir, çizik, dökülmüş boya
 float ga=vM.w,gw=fwidth(ga)*.7+.0004,dz=clamp((.0042-abs(ga))/gw*.5+.5,0.,1.)*min(1.,.0088/gw);
 vec4 n1=texture2D(uNz,vec2(vO.z*.37+sd*7.,vO.y*.41+vO.x*.33)),n2=texture2D(uNz,vec2(vO.z+vO.x,vO.y)*1.9+sd);
 float kir=(1.-smoothstep(.18,.62,vO.y+(n1.g-.5)*.34))*(.30+.4*n2.a)+fB.y*.32*smoothstep(.4,.75,n1.a);kir*=.55+.8*hsn(sd*13.);
 float pul=texture2D(uNz,vO.zy*31.+vO.x*17.).r;by*=.94+.12*pul;
 float ci=fB.y,cz=0.,ast=0.;
 if(ci>.02||vW>.12){float zz=vO.z+vO.x*.8,tl=.10*(hsn(sd*5.)-.5);float l1=texture2D(uNz,vec2(zz*.011+sd,vO.y*.62+zz*tl)).r,l2=texture2D(uNz,vec2(zz*.017+sd*3.,vO.y*.83-zz*(tl+.05)+.4)).r,m=smoothstep(.42,.72,texture2D(uNz,vec2(zz*.21+sd*2.,vO.y*.35+.1)).g);
  float e=max(l1,l2)+.10*m;float T0=1.075-.17*ci-.05*vW;ast=smoothstep(T0,T0+.05,e)*(.35+.65*m);
  float bn=texture2D(uNz,vec2(zz*.055+sd*1.7,vO.y*.95+zz*tl)).g+.22*(m-.5)+.10*vW,bt=.90-.27*ci;float ba=smoothstep(bt,bt+.05,bn)*step(.2,ci+vW);float ip=smoothstep(.42,.60,l1*.6+l2*.4);ast*=smoothstep(.12,.7,m);ast=max(ast,ba*(.45+.55*ip));cz=ba*smoothstep(.5,.62,l1*.5+l2*.5)*.9;
  vec3 pw=vO+.16*sin(vO.yzx*vec3(2.9,2.3,3.1)+sd*9.);float kr=min(abs(fract(dot(pw,vec3(.55,.8,1.5))+sd*3.1)-.5),abs(fract(dot(pw,vec3(-1.1,.9,1.05))+sd*5.3)-.5));float ed=(1.-smoothstep(.0,.022+.03*n2.g,kr))*smoothstep(.35,.8,vW)*smoothstep(.40,.55,n2.a);ast=max(ast,ed);cz=max(cz,ed*smoothstep(.45,.65,n2.g));}
 diffuseColor.rgb=mix(by,vec3(.30,.27,.235),clamp(kir,0.,.75));tC=1.-clamp(kir*1.5,0.,.85);tR=mix(.34,.8,clamp(kir*1.3,0.,1.));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.35,.34),vec3(.62,.6,.57),hsn(sd*3.)),ast*.72);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.33,.33)*(.7+.5*n2.r),cz);tM=mix(tM,.85,cz);tR=mix(tR,.46,max(ast*.8,cz));tC*=1.-max(ast,cz);
 diffuseColor.rgb*=1.-.93*dz;tC*=1.-dz;tR=mix(tR,.9,dz);tCr=1.;
 tC*=1.-.62*vW;tR=mix(tR,.55,.6*vW);diffuseColor.rgb*=1.-.12*vW;}
else if(kn==1){diffuseColor.rgb=vec3(.012,.015,.018);tR=.04;tM=0.;int b=int(vM.z+.5);if(((kk>>b)&1)==1){diffuseColor.rgb=mix(vec3(.010),vec3(.15,.17,.17),smoothstep(.52,.72,texture2D(uNz,vO.zy*2.1+vO.x*1.7+sd).g));tR=.7;tC=.2;}}
else if(kn==2){tR=vM.z;tM=0.;tC=0.;if(fract(vM.x+.01)>.25)tI=.42;}
else if(kn==3){tR=vM.z;tM=1.;tC=0.;if(fract(vM.x+.01)>.25)tI=.5;}
else if(kn==4&&vM.z>.3){// yuvarlak far: krom çanak, ortada mercek, çevrede ince ışık halkası
 bool kr=((lam>>(sol?0:1))&1)==1;vec2 q=(vMapUvX-.5)*2.;float r=length(q),aa=fwidth(r)*.8+.002,nz=max(.35,abs(vv.z)),ge=uNight;vec2 pa=vec2(-vv.x*sign(vv.z),-vv.y)/nz*.10;float ri=length(q+pa),an=atan(q.y,q.x);
 vec3 c=mix(vec3(.10,.105,.115),vec3(.50,.52,.56),clamp(.35+q.y*.5+pa.y*2.,0.,1.))*(.72+.28*smoothstep(-.4,.6,sin(an*22.)))*(.6+.4*r);c*=.82+.18*smoothstep(-.2,.2,sin(q.x*46.));c=mix(c,vec3(.10,.11,.13)+vec3(.3,.34,.4)*smoothstep(-.1,.3,q.y),ks(ri-.21,aa));c+=vec3(.6,.66,.74)*ks(length((q+pa-vec2(-.12,.17))*vec2(1.,1.7))-.075,aa);c=mix(c,vec3(.55,.56,.58),ks(abs(ri-.24)-.03,aa));float ha=ks(abs(r-.86)-.07,aa);c=mix(c,vec3(.8,.82,.84),ha*.8);c=mix(c,vec3(.03),smoothstep(.95,.99,r));
 if(!kr)tE+=vec3(1.,.95,.86)*isk*(ha*mix(1.3,3.2,ge)+ks(ri-.40,.12)*mix(.0,8.,smoothstep(.2,.7,ge)));else{vec3 v=vor(vMapUvX*5.+sd*9.);c=mix(c*.35,vec3(.5,.52,.54),(1.-smoothstep(.02,.09,v.y-v.x))*.8);c=mix(c,vec3(.008),step(.5,v.z));}diffuseColor.rgb=c;tR=.12;tM=0.;}
else if(kn==4){// far: derinliği olan yuva, mercek, yansıtıcı, gündüz ışığı
 vec2 u=vMapUvX;bool kr=((lam>>(sol?0:1))&1)==1;float nz=max(.3,abs(vv.z)+abs(vv.x)*.5);vec2 pa=vec2((sol?-1.:1.)*vv.x*sign(vv.z),-vv.y)/nz*.045;vec2 m=(u-.5)*vec2(.5,.15)+pa*vec2(1.,-1.)*vec2(-1.,1.);float aa=length(fwidth(m))*.7+.0004;
 vec3 c=vec3(.02,.021,.024);float e=0.;
 c+=.030*smoothstep(.3,.9,abs(fract(m.x*95.)-.5)*2.)*(1.-smoothstep(.25,.8,fwidth(m.x)*95.));
 for(int i=0;i<2;i++){vec2 q=m-vec2(-.105+float(i)*.118,.006);vec2 k=abs(q)-vec2(.043,.030)+.012;float r=length(max(k,0.))+min(max(k.x,k.y),0.)-.012;
  c=mix(c,vec3(.23,.24,.26)*(.55+.9*clamp(q.y*14.+.5,0.,1.)),ks(r-.004,aa));float ic=ks(r+.003,aa);vec3 lc=mix(vec3(.012,.014,.018),vec3(.10,.12,.15),smoothstep(-.02,.03,q.y));
  float pr=length(q-vec2(.0,-.002));lc=mix(lc,vec3(.05,.058,.07)+vec3(.20,.24,.29)*smoothstep(.004,.02,q.y),ks(pr-.0205,aa));lc+=vec3(.55,.62,.7)*ks(length((q-vec2(-.009,.010))*vec2(1.,1.9))-.0055,aa);c=mix(c,lc,ic);e+=ks(pr-.024,aa+.004)*(i==0?1.:.8)+ic*.22;}
 float dl=ks(abs(u.y-.12-.05*sin(u.x*3.))-.045,fwidth(u.y)+1e-4)*step(.04,u.x)*step(u.x,.97);dl=max(dl,ks(abs(u.x-.965)-.018,fwidth(u.x)+1e-4)*step(.1,u.y));float si=ks(abs(u.x-.86)-.055,fwidth(u.x)+1e-4)*step(.24,u.y)*step(u.y,.86);c=mix(c,vec3(.42,.19,.035)*(.6+.35*abs(sin(u.y*24.))),si);c=mix(c,vec3(.85),dl);
 if(!kr){float ge=uNight;tE+=vec3(1.,.95,.86)*isk*(e*mix(.0,9.,smoothstep(.2,.7,ge))+dl*mix(1.7,4.,ge));tE+=vec3(1.,.42,.03)*si*sn*mix(5.,7.,ge);}
 else{vec3 v=vor(u*vec2(9.,4.)+sd*9.);c=mix(c*.35,vec3(.5,.52,.54),(1.-smoothstep(.02,.09,v.y-v.x))*.8);c=mix(c,vec3(.008),step(.5,v.z));tC=.5*step(v.z,.5);}
 diffuseColor.rgb=c;tR=kr?.5:.12;tM=0.;}
else if(kn==5){vec2 u=vMapUvX;bool kr=((lam>>(sol?2:3))&1)==1;if(vM.z>.2){diffuseColor.rgb=by*.9;tR=.2;}else{vec2 h=fract(u*vec2(16.,6.))-.5;float fa=.62+.7*(.5-length(h)),ha=ks(max(abs(u.x-.5)-.455,abs(u.y-.5)-.38),.02)-ks(max(abs(u.x-.5)-.40,abs(u.y-.5)-.24),.02),ort=ks(max(abs(u.x-.34)-.2,abs(u.y-.5)-.15),.02),si=ks(max(abs(u.x-.70)-.12,abs(u.y-.5)-.15),.02);
 vec3 c=vec3(.16,.006,.008)*fa;c=mix(c,vec3(.34,.012,.014)*fa,ha);c=mix(c,vec3(.42,.17,.03)*fa,si);c=mix(c,vec3(.24,.008,.01)*fa,ort);
 if(!kr){float ge=uNight,fr=(du&1)!=0?1.:0.;tE+=vec3(1.,.03,.025)*fa*(ha*isk*mix(.35,2.6,ge)+(ort+ha*.4)*fr*mix(4.,6.,ge)+.1*isk);tE+=vec3(1.,.4,.02)*si*sn*mix(4.5,6.5,ge)*fa;}
 else{vec3 v=vor(u*vec2(8.,4.)+sd*5.);c=mix(c*.6,vec3(.6,.3,.3),(1.-smoothstep(.02,.08,v.y-v.x))*.7);if(v.z>.45){c=mix(vec3(.02),vec3(.35),step(length(fract(u*vec2(2.,1.))-.5),.12));tC=0.;}}
 diffuseColor.rgb=c;tR=.16;}tM=0.;}
else if(kn==6){// ızgara: siyah boşluk içinde çıtalar, bakışa göre kayar
 vec2 u=vMapUvX;float rad=step(.7,vM.z);float ny=vM.z<.25&&vM.z>.18?4.:vM.z>.7?16.:vM.z>.28?3.:6.,yy=u.y*ny,pa=vv.y/max(.3,abs(vv.z))*.5;float ce=max(abs(u.x-.5)*2.,abs(u.y-.5)*2.);float ba=smoothstep(.62,.78,abs(fract(yy)-.5)*2.);float ic=smoothstep(.5,.8,abs(fract(yy*2.+pa*3.)-.5)*2.)*.3+.5*smoothstep(.75,.9,abs(fract(u.x*34.+(floor(yy*2.)*.5))-.5)*2.)*.4;float fw=fwidth(yy);ba=mix(ba,.35,smoothstep(.4,1.2,fw));ic=mix(ic,.15,smoothstep(.2,.8,fw));
 float ce2=step(.955,abs(u.x-.5)*2.)+step(.9,abs(u.y-.5)*2.);float cr=clamp(max(ba,ce2),0.,1.);diffuseColor.rgb=mix(vec3(.05)*ic,by,cr);tM=cr*step(.3,by.r);tR=mix(.8,.18,tM);tC=0.;if(vM.z>.45&&vM.z<.55){// dikey çıtalar
  float m=(by.r>.35?15.:8.),xx=u.x*m,fx=fwidth(xx),c=smoothstep(.36-fx,.30,abs(fract(xx)-.5)),g=.5+.5*cos((fract(xx)-.5)*5.);c=mix(c,.6,smoothstep(.5,1.4,fx));float ke=clamp(step(.965,abs(u.x-.5)*2.)+step(.93,abs(u.y-.5)*2.),0.,1.);c=max(c,ke);diffuseColor.rgb=mix(vec3(.012)+.02*step(.2,fract(u.y*7.)),by*(.45+.75*g),c);tM=c;tR=mix(.8,.16,c);tC=0.;tI=mix(.35,1.,c);}
 else if(rad>.5){diffuseColor.rgb=by*(.35+.65*smoothstep(.2,.8,abs(fract(u.x*60.)-.5)*2.))*(.6+.4*step(.12,fract(u.y*9.)));tM=.5;tR=.5;tI=.8;}}
else if(kn==7){float k=floor(sd*13.99);vec2 u=vMapUvX;u=(vec2(mod(k,2.),7.-floor(k*.5))+clamp(u,.01,.99))*vec2(.5,.125);diffuseColor.rgb=(oyn?ksO(vec4(656.,432.,256.,64.),vMapUvX):texture2D(uPl,u)).rgb*.8;tR=.4;tM=0.;tC=.3;}
else if(kn==9&&vM.z<.3&&vM.x<15.2){float k=vM.z<.15?14.:15.;vec3 c=texture2D(uPl,(vec2(mod(k,2.),7.-floor(k*.5))+clamp(vMapUvX,.01,.99))*vec2(.5,.125)).rgb;diffuseColor.rgb=c*.8;tE+=c*mix(.35,1.15,uNight);tR=.35;tC=.4;tM=0.;}
else if(kn==9){tE+=by*mix(.4,2.2,uNight)*(vM.x>14.9&&vM.x<15.2?1.:.4*isk+.05);diffuseColor.rgb*=.8;tC=.4;tM=0.;}
else if(kn==10){vec2 c=floor(vec2(vMapUvX.x/.0675,vMapUvX.y*2.));diffuseColor.rgb=mix(vec3(.015),vec3(.85,.62,.03),mod(c.x+c.y,2.));tM=0.;tR=.35;}
if((du&128)!=0&&(arka||fract(vM.x+.01)>.25)){tI=1.;diffuseColor.rgb=diffuseColor.rgb*2.4+.012;}/* iç görüş: göz karanlığa alışır */if(cameraPosition.y<0.)tE*=.10;/* ıslak yoldaki yansıma patlamasın */if(tI<.6&&(int(fB.z+.5)&4)==4&&vO.z>fC.z-1.45)tI=1.;
if(kn>=2&&!arka)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.235,.2),(1.-smoothstep(.15,.6,vO.y))*.25+fB.y*.2*texture2D(uNz,vO.zy).g*float(kn!=4&&kn!=5));
}`.replace(/vMapUvX/g,'vUx');
const NOR=`if(vW>.01||fB.y>.5&&vM.y<.5){if(vM.y<.5||vM.y>5.5||vM.y<1.5){vec4 b=burI(vO,fC.y);vec3 g=mat3(vR0,vR1,vR2)*b.xyz;normal=normalize(normal-(g-normal*dot(g,normal))*vW*.07*smoothstep(.42,.72,texture2D(uNz,vO.zy*.31+vO.x*.4+fC.y).a)*(gl_FrontFacing?1.:-1.));
 vec4 z=texture2D(uNz,vO.zy*1.3+vO.x)-.5;normal=normalize(normal+(vR0*z.g+vR1*z.a+vR2*(z.g-z.a))*min(1.,vW*1.4)*.16);}nonPerturbedNormal=normal;}
if(vM.y<.5){float ga=vM.w;vec3 gx2=vec3(dFdx(ga),dFdy(ga),0.);float k=(1.-smoothstep(.004,.013,abs(ga)))*sign(ga+1e-5)*(1.-smoothstep(.0025,.007,fwidth(ga)));vec2 s=normalize(gx2.xy+1e-6);normal=normalize(normal-vec3(s,0.)*k*.35);nonPerturbedNormal=normal;}`;
const LI=`{clearcoatSpecularDirect*=tC;clearcoatSpecularIndirect*=tC;float a=mix(.28,1.,smoothstep(.08,.6,vO.y))*tI;reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=mix(a,1.,.35)*tI;}`;
const uPl={uPl:{value:plkT},uKs:{value:kasaT}};
const govM=p=>mal({vertexColors:true,clearcoat:1,clearcoatRoughness:.05,roughness:.35,side:T.DoubleSide},{C:T.MeshPhysicalMaterial,u:uPl,vh:VH(p)+'varying vec2 vUx;',vn:VN(p),v:'vUx=uv;'+VV(p),fh:FH+'varying vec2 vUx;',alb:ALB(p),no:NOR,ro:'roughnessFactor=tR;',me:'metalnessFactor=tM;',em:'totalEmissiveRadiance+=tE;',map:PROBM,li:LI,out:'outgoingLight=min(outgoingLight,vec3(cameraPosition.y<0.?2.5:50.));'});
/* cam: arkasındaki iç mekân görünür; yansıma saydamlığa bakmadan eklenir */
const camM=mal({color:'#000',roughness:.03,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor},{u:{},vh:VH(0)+'varying vec2 vUx;',vn:VN(0),v:'vUx=uv;'+VV(0),fh:FH.replace(/uniform sampler2D uPl,uKs;\n.*\n/,'')+'varying vec2 vUx;float gA=.42;',
  alb:`{int kk=int(fB.w+.5),b=int(vM.z+.5);float sd=fC.y+float(b)*.13;vec2 q=vUx*vec2(1.,b<2?.62:.5);float w=length(fwidth(q))*.6;diffuseColor.rgb=vec3(.0);
if(((kk>>b)&1)==1){if(b<2){vec2 c=vec2((hsn(sd*7.)-.5)*1.1,.2+.24*hsn(sd*3.));vec2 c2=vec2(-c.x*.8+.15,.42-c.y*.4),d=q-c;float e=length(d)<length(q-c2)*1.35?ag(q,c,sd,w):ag(q,c2,sd+.31,w)*.8;float an=atan(d.y,d.x);float rr=.075*(1.+.5*sin(an*5.+sd*30.)+.3*sin(an*9.));if(length(d)<rr)discard;float bu=1.-smoothstep(.02,.26,length(d));e=max(e,bu*bu*.7);e*=.62;diffuseColor.rgb=vec3(.62,.68,.68)*e;gA=max(.46,e*.8);tR=.06+.5*e;}
 else{vec3 v=vor(q*vec2(13.,13.)+sd*20.),V=vor(q*2.3+sd*9.);float ky=min(vUx.y-.05,.92-vUx.y);float kal=V.z*.55+.35*texture2D(uNz,q*.7+sd).g-ky*1.05;if(kal<.30)discard;float e=1.-smoothstep(.02+w*3.,.07+w*6.,v.y-v.x);diffuseColor.rgb=vec3(.5,.6,.58)*(e*.8+.12);gA=.55+.4*e;tR=.25;}}}`,
  no:'if(vW>.01){vec4 b=bur(vO,fC.y);vec3 g=mat3(vR0,vR1,vR2)*b.xyz;normal=normalize(normal-(g-normal*dot(g,normal))*vW*.07);}',ro:'roughnessFactor=tR>.3?.04:tR;',map:'if(uProbeK>.5)radiance=prb(geometryViewDir,geometryNormal,material.roughness);',
  li:'{float f=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),4.);reflectedLight.indirectSpecular*=1.35;diffuseColor.a=clamp(gA+.45*f,0.,1.);}',
  son:({v,f})=>({v,f:f.replace('gl_FragColor.rgb=haze(gl_FragColor.rgb,wV,wL);','gl_FragColor.rgb*=exp(-wL*.004);')})});
/* gölge için aynı kaydırma */
const golM=(()=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+'attribute vec4 aM;attribute vec4 iA,iB,iC;'+HASV).replace('#include <begin_vertex>','#include <begin_vertex>\n{float w;transformed=ezil(position,normal,aM,iA,iB,iC,w)-normal*.07;}')};m.customProgramCacheKey=()=>'aracgol';return m})();
const tekM=mal({vertexColors:true,roughness:.5},{vh:'attribute vec4 aM;varying vec4 vM;varying vec3 vO;',v:'vM=aM;vO=position;if(aM.y<2.5)vColor=color;',fh:PROB+'varying vec4 vM;varying vec3 vO;',
  alb:'{float r=length(vO.yz),a=atan(vO.y,vO.z);if(vM.y<2.3){float n=texture2D(uNz,vec2(a*2.,vO.x*4.)).r;diffuseColor.rgb*=.75+.5*n;if(r>.318){float t=smoothstep(.55,.8,abs(fract(vO.x*26.)-.5)*2.)+smoothstep(.72,.9,abs(fract(a*11.+vO.x*9.*sign(vO.x))-.5)*2.)*step(.03,abs(vO.x));diffuseColor.rgb*=1.-.6*clamp(t,0.,1.);}else if(r>.24)diffuseColor.rgb*=1.+.9*smoothstep(.35,.5,abs(fract(a*4.)-.5))*step(abs(r-.29),.006);}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.138,.122),.08+.2*texture2D(uNz,vO.yz*1.3).g*smoothstep(.12,.3,r));}',
  ro:'roughnessFactor=vM.z;',me:'metalnessFactor=step(2.3,vM.y);',map:'if(uProbeK>.5&&vM.y>2.3)radiance=mix(radiance,prb(geometryViewDir,geometryNormal,material.roughness),.85);',li:'reflectedLight.indirectDiffuse*=.7;'});

/* ---------- tipler ---------- */
const RN=[['#eceae4',22],['#0e0f12',16],['#8f959c',15],['#3d4249',13],['#b9bcc0',8],['#173a78',9],['#7c0f16',8],['#5a1220',3],['#1f3b30',3],['#b59a6a',3],['#c2521c',2],['#2d6f8c',3]];
const renkSec=L=>{let t=L.reduce((a,b)=>a+b[1],0)*rnd();for(const [c,w] of L){t-=w;if(t<=0)return c}return L[0][0]};
const PAY={gez:[['taksi',.24],['sedan',.22],['hb',.17],['suv',.15],['dolmus',.08],['kamyon',.075],['van',.045],['pikap',.04],['cip',.055],['luks',.05],['ssedan',.05],['spor',.035],['drift',.02]],park:[['sedan',.30],['hb',.26],['suv',.19],['taksi',.06],['van',.07],['pikap',.05],['spor',.05],['cip',.06],['ssedan',.05],['luks',.045],['drift',.02]]};
const RT={spor:['#a30d14','#e0a010','#101114','#d8d8d4','#0f3f8c'],drift:['#f2f3f4','#c51d1a','#2a55c9','#8a2be0','#f0b400'],ssedan:['#1d4f9c','#f0f1f2','#0c0d10','#5d6268','#7a1420','#c9ccd0'],luks:['#08090c','#0b1530','#c3c6ca','#eceae4','#3a1016','#1b2a26'],cip:['#4b5338','#b89a68','#101114','#eceae4','#a8231c','#d9731a','#2f5d73'],kamyon:['#f0efe9','#c42a1e','#1f5aa8','#e8a91a','#2e6b45','#8f959c']};
const paySec=L=>{let t=rnd()*L.reduce((a,b)=>a+b[1],0);for(const [k,w] of L){t-=w;if(t<=0)return k}return L[0][0]};
export const trafik={tip:{},liste:[]};
export const ARAC={};for(const t in OLCU){const o=OLCU[t],H=yuks(o);ARAC[t]={hx:o.W,hy:(H-o.yb+.04)/2,hz:(o.zf-o.zr)/2,cy:(H+o.yb-.04)/2,m:o.m,w:[...o.w],iz:o.W-.135,r:o.r}}
const COK={sedan:[14,26,50],hb:[14,24,46],suv:[14,24,40],taksi:[14,24,40],dolmus:[10,14,26],van:[10,14,24],pikap:[8,12,20],spor:[8,12,20],drift:[6,8,14],ssedan:[8,12,20],luks:[8,12,20],cip:[8,12,20],kamyon:[7,12,20]},KAL={};
let tekerler,tekU,hazir=0;
const kalip=t=>KAL[t]||(KAL[t]=[0,1,2].map(D=>arabaOr(OLCU[t],D)));
const farT=tex(cvs(64,128,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=1-j/h,u=(i/w-.5)*2,g=.28+.62*t,a=Math.max(0,1-Math.pow(Math.abs(u)/g,2.2))*Math.pow(1-t,1.5)*Math.min(1,t*7),k=(j*w+i)*4;d.data[k]=255;d.data[k+1]=236;d.data[k+2]=200;d.data[k+3]=255*Math.min(1,a)}x.putImageData(d,0,0)}));
const farM=new T.ShaderMaterial({uniforms:{...U,m:{value:farT}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform float uNight;varying vec2 v;void main(){vec4 c=texture2D(m,v);gl_FragColor=vec4(c.rgb*.34*uNight,c.a);}'});
let farlar,temas;
/* temas gölgesi: arabanın altındaki yumuşak karanlık; gölgede ve gece de yere bastığını gösterir. F1 arabaları da temasL ile katılır */
export const temasL=[];
const temM=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4,vertexShader:'attribute vec4 aT;varying vec4 t;varying vec2 v;varying float u;void main(){t=aT;v=position.xz*2.*(aT.xy+.55);vec4 p=viewMatrix*instanceMatrix*vec4(v.x,0.,v.y,1.);u=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform float uNight,uWet;varying vec4 t;varying vec2 v;varying float u;void main(){vec2 k=abs(v)-t.xy+.38;float d=length(max(k,0.))+min(max(k.x,k.y),0.)-.38;vec2 q=abs(vec2(abs(v.x)-t.x+.12,abs(v.y)-t.y*.62));float a=.70*smoothstep(.46,-.42,d);a=max(a,.62*(1.-smoothstep(.06,.34,length(max(q-vec2(.09,.12),0.)))));gl_FragColor=vec4(0.,0.,0.,a*t.z*mix(.80,.92,uNight)*exp(-u*.012));}'});
const TEM=96;let temA;
function temasKoy(x,y,z,s,c,eg,hx,hz,a){if(temas.count>=TEM||a<.03)return;const i=temas.count++,M=temas.instanceMatrix.array,j=i*16,k=1/Math.hypot(1,eg);M[j]=c;M[j+1]=0;M[j+2]=-s;M[j+3]=0;M[j+4]=0;M[j+5]=1;M[j+6]=0;M[j+7]=0;M[j+8]=s*k;M[j+9]=eg*k;M[j+10]=c*k;M[j+11]=0;M[j+12]=x;M[j+13]=y+.012;M[j+14]=z;M[j+15]=1;const t=temA.array;t[i*4]=hx;t[i*4+1]=hz;t[i*4+2]=a}
/* gövdenin arkasına gölge kabuğunu ekler: gölge geçişi yalnız sade kabuğu çizer */
function golgeli(q,on,son){q.onBeforeShadow=(r,o,c,s,g)=>g.setDrawRange(on,son);q.onAfterShadow=(r,o,c,s,g)=>g.setDrawRange(0,on)}
/* bütün örnek verisi tek tamponda durur (kare başına tek yükleme): AB araba 32 sayı = matris 16, renk 3+1, iA 4, iB 4, iC 4; TB teker 20 sayı = matris 16, renk 3+1 */
let AB,TB,abN=0,tbN=0;const tampon=(n,k)=>{const b=new T.InstancedInterleavedBuffer(new Float32Array(n*k),k,1);b.setUsage(T.DynamicDrawUsage);return b},parcaT=(b,n,k,o)=>new T.InterleavedBufferAttribute(b,n,k*b.stride+o),ornek=(g,m,c)=>{const q=new T.InstancedMesh(g,m,1);q.kap=c;q.count=0;q.visible=false;q.frustumCulled=false;return q};
function kurTip(t){const K=kalip(t),M=trafik.M||(trafik.M=govM(0));const L=K.map((k,D)=>{const n=k.g.i.length,O=new Orgu;O.ekle(k.g);if(D<2)O.ekle(K[2].g);const g=O.yap(),c=COK[t][D],n0=abN,at={iA:parcaT(AB,4,n0,20),iB:parcaT(AB,4,n0,24),iC:parcaT(AB,4,n0,28)};abN+=c;for(const a in at)g.setAttribute(a,at[a]);
    const q=ornek(g,M,c);q.instanceMatrix=parcaT(AB,16,n0,0);q.instanceColor=parcaT(AB,3,n0,16);q.bas=n0;q.receiveShadow=true;q.castShadow=D<2;/* uzaktakiler gölge kutusunun dışında */q.layers.set(2);/* ıslak yolda yansır, boya yansıması küpüne girmez */q.customDepthMaterial=golM;if(D<2){g.setDrawRange(0,n);golgeli(q,n,O.i.length-n)}sc.add(q);q.ucgen=n/3;
    if(D===0){const cg=k.c.yap();for(const a in at)cg.setAttribute(a,at[a]);const y=ornek(cg,camM,c);y.instanceMatrix=q.instanceMatrix;y.renderOrder=3;y.layers.set(3);sc.add(y);q.cam=y;q.ucgen+=k.c.i.length/3}return q});trafik.tip[t]=L}
/* hareketli: gezen arabalar, park: duranlar; her biri {x,z,h} */
export function trafikKur(hareketli,park){tohum(77);const ata=(t,o)=>{o.tip=t;o.boy=ARAC[t].hz-.97;o.toh=.02+.96*rnd();o.yol2=rnd()<.4?1:0;o.renk=new T.Color(t==='taksi'?'#f2ab05':t==='dolmus'?pick(['#e9e7e0','#1f62a8','#e8b81a']):t==='van'?pick(['#eceae4','#eceae4','#eceae4','#9aa0a6','#23262b','#28598f']):RT[t]?pick(RT[t]):renkSec(RN));o.jr=rnd()};
  for(const o of hareketli)ata(paySec(PAY.gez),o);for(const o of park)ata(paySec(PAY.park),o);
  AB=tampon(Object.values(COK).flat().reduce((a,b)=>a+b),32);TB=tampon(930,20);for(const t in COK)kurTip(t);
  const mk=(g,c)=>{const q=ornek(g,tekM,c);q.instanceMatrix=parcaT(TB,16,tbN,0);q.instanceColor=parcaT(TB,3,tbN,16);q.bas=tbN;tbN+=c;q.receiveShadow=true;/* gölgesini gövdenin sade kabuğu verir */q.layers.set(2);sc.add(q);return q};tekerler=[0,1,2,3,4,5].map(i=>mk(tekerOr(i,0).yap(),i<3?110:60));tekU=mk(tekerOr(0,1).yap(),420);
  farlar=new T.InstancedMesh(new T.PlaneGeometry(5.4,11).rotateX(-PI/2).rotateY(PI).translate(0,.03,7.4),farM,60);farlar.count=0;farlar.frustumCulled=false;farlar.layers.set(3);farlar.renderOrder=4;sc.add(farlar);trafik.liste=[...hareketli,...park];
  {const g=new T.PlaneGeometry(1,1).rotateX(-PI/2);temA=new T.InstancedBufferAttribute(new Float32Array(TEM*4),4);temA.setUsage(T.DynamicDrawUsage);g.setAttribute('aT',temA);temas=new T.InstancedMesh(g,temM,TEM);temas.instanceMatrix.setUsage(T.DynamicDrawUsage);temas.count=0;temas.frustumCulled=false;temas.layers.set(3);temas.renderOrder=1;sc.add(temas)}hazir=1}
/* kopan parça: kendi ortasında geometri + malzeme; örnek rengi = boya */
const PAR={};let parM;
export function aracParca(tip,bit){const k=tip+bit;if(PAR[k])return PAR[k];const o=OLCU[tip],b=Math.round(Math.log2(bit)),K=kalip(tip)[0];let g,mat;
  if(b>7){const s=b%2?-1:1;g=tekerOr(o.jant,0,1).yap();const e=o.r/.33;g.scale(1,e,e);if(s<0)g.rotateY(PI);mat=tekM;{/* uçan tekerin jantı araba boyasını almasın */const a=g.attributes.aM,c=g.attributes.color;for(let i=0;i<a.count;i++)if(a.getY(i)>2.5){a.setY(i,2.4);if(c.getX(i)>.9)c.setXYZ(i,.56,.58,.62)}}g.computeBoundingBox();const B=g.boundingBox;return PAR[k]={geo:g,mat,ofs:[s*ARAC[tip].iz,o.r,o.w[b>9?1:0]],hx:B.max.x,hy:o.r,hz:o.r,m:19}}
  const y=K.g.suz((p,c)=>Math.floor(p+.01)===b);const cm=K.c.suz(p=>Math.floor(p+.01)===b);if(b===4||b===5)y.ekle(cm);g=y.yap();g.computeBoundingBox();const B=g.boundingBox,c=B.getCenter(new T.Vector3),h=B.getSize(new T.Vector3).multiplyScalar(.5);g.translate(-c.x,-c.y,-c.z);parM=parM||govM(1);
  return PAR[k]={geo:g,mat:parM,ofs:[c.x,c.y,c.z],hx:h.x,hy:h.y,hz:h.z,m:[7,7,16,14,24,24,1.2,1.2][b]}}

export const kalipBirak=()=>{for(const t in KAL)delete KAL[t]};// kopan parçalar hazırlandıktan sonra ham kalıplar (16 MB) bırakılır; gerekirse yeniden kurulur
const m4=new T.Matrix4,m5=new T.Matrix4,qt=new T.Quaternion,eu=new T.Euler,v3=new T.Vector3,bir=new T.Vector3(1,1,1),tq=new T.Quaternion,JR=['#d3d6da','#8d9096','#3a3c41','#c9ccd1'].map(c=>new T.Color(c)),TC=new T.Color('#c4c7cb'),olc=new T.Vector3;
/* yakındakiler ayrıntılı, uzaktakiler sade çizilir; arkada kalanlar atlanır */
export function trafikCiz(K,yon){if(!hazir)return;for(const t in trafik.tip)for(const q of trafik.tip[t])q.count=0;for(const q of tekerler)q.count=0;tekU.count=farlar.count=temas.count=0;const gece=U.uNight.value>.25;
  const L=trafik.liste;for(let n=-1;n<L.length;n++){const o=n<0?trafik.oyn:L[n];if(!o||o.gizli)continue;const dx=o.x-K.x,dz=o.z-K.z,d=dx*dx+dz*dz;if(d>44000||dx*yon.x+dz*yon.z<-13)continue;
    const T2=trafik.tip[o.tip],R=ARAC[o.tip],OL=OLCU[o.tip];if(!T2)continue;if(o.toh===undefined){o.toh=.37;o.jr=.1}/* dışarıdan eklenen araba */
    if(o.q)qt.set(o.q[0],o.q[1],o.q[2],o.q[3]);else qt.setFromEuler(eu.set(o.yun||0,o.h,o.yat||0,'YXZ'));
    if(!o.oyn&&d<12&&K.y-(o.y||0)<R.cy+R.hy+.45){v3.set(-dx,K.y-(o.y||0),-dz).applyQuaternion(tq.copy(qt).conjugate());if(Math.abs(v3.x)<R.hx+.35&&Math.abs(v3.z)<R.hz+.35)continue}// kamera arabanın içindeyse çizme
    const H=o.has,ez=H&&(H[0]+H[1]+H[2]+H[3]+H[4]>.02),y0=ez?1400:680;let D=d<y0?0:d<7400?1:2,q=T2[D];while(q.count>=q.kap&&D<2)q=T2[++D];if(q.count>=q.kap)continue;
    v3.set(o.x,o.y||0,o.z);m4.compose(v3,qt,bir);const j=(q.bas+q.count++)*32,a=AB.array;m4.toArray(a,j);const rk=o.renk||TC;a[j+16]=rk.r;a[j+17]=rk.g;a[j+18]=rk.b;
    if(H)for(let k=0;k<6;k++)a[j+20+k]=H[k];else a.fill(0,j+20,j+26);
    // fizik bu alanları vermiyorsa hareketten çıkar: teker dönüşü, direksiyon, fren, sinyal
    let tek=o.tek,yn=o.yon,fr=o.fren,si=o.sin;if(o.gez&&!o.q){const fx=Math.sin(o.h),fz=Math.cos(o.h),il=o.ex===undefined?0:(o.x-o.ex)*fx+(o.z-o.ez)*fz,dh=o.eh===undefined?0:Math.atan2(Math.sin(o.h-o.eh),Math.cos(o.h-o.eh));if(tek===undefined){if(Math.abs(il)<3)o.tk=((o.tk||0)+il/R.r)%(PI*2);tek=o.tk}
      if(yn===undefined){if(il>.01&&il<3)o.yk=lerp(o.yk||0,clamp(Math.atan(dh/il*2.7),-.55,.55),.25);yn=o.yk}if(fr===undefined){const v=o.v||0;o.fs=v<.4?1:v<(o.ev??v)-.012?1:Math.max(0,(o.fs||0)-.08);o.ev=v;fr=o.fs>.3}if(si===undefined)si=o.don&&o.don.d!==o.d?o.don.d===(o.d+1)%4?2:1:o.dur>0?3:0;o.ex=o.x;o.ez=o.z;o.eh=o.h}
    const lam=o.lam|0,cal=(o.gez||o.oyn)&&!o.sonuk;a[j+26]=o.kop|0;a[j+27]=(o.camk|0)+lam*16;const s=si|0;a[j+28]=(fr?1:0)+(s&1?2:0)+(s&2?4:0)+(cal?8:0)+(o.gez&&!(H&&(H[4]>.22||H[2]>.55||H[0]>.8))?16+(o.yol2?32:0):0)+(o.oyn?64+(o.ic?128:16):0);a[j+29]=o.toh;a[j+30]=R.hz;a[j+31]=yuksK[o.tip];
    if(D<2){const kop=o.kop|0,W=D===0&&d<420?tekerler[OL.jant]:tekU,e=OL.r/.33;for(let k=0;k<4;k++){if(kop&(256<<k)||W.count>=W.kap)continue;const s=k%2?-1:1,on=k<2,z=R.w[on?0:1];const ci=OL.cift&&!on;let ox=ci?-s*.1:0,oz=0,cam2=0,oy=o.sus?o.sus[k]:0;if(H){const u=on?clamp((z-R.hz+1.55)/1.55,0,1):clamp((-z-R.hz+1.45)/1.45,0,1);oz=on?-H[0]*.62*Math.pow(u,1.35):H[1]*.55*Math.pow(u,1.35);const zc=(o.toh-.5)*.9,g=Math.exp(-(z-zc)*(z-zc)*.95)*(s>0?H[2]:H[3]);ox-=s*g*.34;cam2=s*(g*.3+(on?H[0]:H[1])*.13*((k+o.toh*7|0)%2))}
        olc.set(ox+s*R.iz,OL.r+oy,z+oz);const yr=(on?(yn||0)+(H?H[0]*.35*(s>0?.6:-.9)*(o.toh-.2):0):0)+(s<0?PI:0);eu.set(((on?tek:o.tekA??tek)||0)*s,yr,cam2,'YZX');tq.setFromEuler(eu);m5.compose(olc,tq,bir);if(e!==1||ci)m5.scale(v3.set(ci?2.1:e>1.15?1.12:1,e,e));m5.premultiply(m4);const w=(W.bas+W.count++)*20,C=o.jrk||(o.tip==='taksi'||OL.jant===2?TC:JR[o.jr*4|0]);m5.toArray(TB.array,w);TB.array[w+16]=C.r;TB.array[w+17]=C.g;TB.array[w+18]=C.b}}
    const up=o.q?m4.elements[5]:1;if(D<2){if(!o.q)temasKoy(o.x,o.y||0,o.z,Math.sin(o.h),Math.cos(o.h),0,R.hx,R.hz,1);else{// devrilen arabada ayak izi gövdenin yere düşen izidir
        const e=m4.elements,cy=R.cy,X=o.x+e[4]*cy,Z=o.z+e[6]*cy,yy=(o.y||0)+e[5]*cy,g=zeminY(X,Z),al=yy-(Math.abs(e[1])*R.hx+Math.abs(e[5])*R.hy+Math.abs(e[9])*R.hz)-g,l=Math.hypot(e[8],e[10]);if(l>.2){const s=e[8]/l,c=e[10]/l;temasKoy(X,g,Z,s,c,0,Math.abs(c*e[0]-s*e[2])*R.hx+Math.abs(c*e[4]-s*e[6])*R.hy,l*R.hz+Math.abs(s*e[4]+c*e[6])*R.hy,clamp(1.15-al*1.4,0,1))}}}
    if(gece&&cal&&!o.oyn&&up>.8&&(lam&3)!==3&&farlar.count<60&&d<22000)farlar.setMatrixAt(farlar.count++,m4)}
  for(let n=0;n<temasL.length;n++){const g=temasL[n];if(!g.visible)continue;const p=g.position,dx=p.x-K.x,dz=p.z-K.z;if(dx*dx+dz*dz>7400||dx*yon.x+dz*yon.z<-4)continue;const h=g.rotation.y,s=Math.sin(h),c=Math.cos(h),a=zeminY(p.x+s*1.75,p.z+c*1.75),b=zeminY(p.x-s*1.85,p.z-c*1.85),y=(a+b)/2;temasKoy(p.x,y,p.z,s,c,(a-b)/3.6,.93,2.32,clamp(1-(p.y-y-.05)*1.6,0,1))}
  let v=0;for(const t in trafik.tip)for(const q of trafik.tip[t]){v+=q.count;q.visible=q.count>0;if(q.cam){q.cam.visible=q.visible;q.cam.count=q.count}}if(v)AB.needsUpdate=true;
  v=0;for(const q of[...tekerler,tekU]){v+=q.count;q.visible=q.count>0}if(v)TB.needsUpdate=true;if(farlar.count)farlar.instanceMatrix.needsUpdate=true;farlar.visible=farlar.count>0;if(temas.count){temas.instanceMatrix.needsUpdate=true;temA.needsUpdate=true}temas.visible=temas.count>0}
const yuksK={};for(const t in OLCU)yuksK[t]=yuks(OLCU[t]);
export const aracBilgi=()=>Object.fromEntries(Object.keys(trafik.tip).map(t=>[t,trafik.tip[t].map(q=>q.ucgen)]));
