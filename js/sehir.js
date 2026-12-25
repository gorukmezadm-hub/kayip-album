/* Kayıp Albüm – şehir: zemin, yollar, binalar, ışık haritası */
import {T,PI,clamp,lerp,sst,tohum,rnd,rr,pick,cvs,tex,U,LW,mal,isik,sc,dalga,tane,KAT,cam,gok,DOKU,dokular,yukseklikKur} from './cekirdek.js';

/* ---------- plan ---------- */
export const P=72,HW=8.5,RD=[-180,-108,-36,36,108,180],BC=[-144,-72,0,72,144],BH=27.5,KY=.15;
export const OZEL={'2,2':'meydan','4,0':'stad','3,4':'ev','1,3':'park','4,2':'okul','1,0':'park'};
export const ISKELE={z:36,x0:-196,x1:-318,h:8};
export const kutular=[],daireler=[],rampalar=[],isiklar=[]; // çarpışma ve gece ışıkları
export const engel=(x,z,w,d,h=9)=>kutular.push([x-w/2,z-d/2,x+w/2,z+d/2,h]);
export const isikKoy=(x,z,r,c,k=1)=>isiklar.push([x,z,r,new T.Color(c),k]);
export const kumY=x=>x<-198?-(-198-x)*.032:0;
const blokta=(x,z)=>{const a=Math.abs(((x+180)%P+P)%P-P/2),b=Math.abs(((z+180)%P+P)%P-P/2);return x>-180&&x<180&&z>-180&&z<180?Math.min(BH-a,BH-b):-1};
/* yarış dünyaları (dunya.js): ada, dağ, kanyon açıkken zemin, yer türü, duvar ve sınır oradan gelir; y boşsa şehirdeyiz
   y(x,z) yükseklik · zemin(x,z) 'yol'|'cim'|'kum'|'kar'|'su' · duvar(x,z,r) → 0 ya da {nx,nz,d} · koy(x,z) → {x,z,h} yola koy · harita {c,x,z,w,h} küçük harita resmi */
import {KIR,kirda,kirYol} from './kir.js';
export {KIR,kirda,kirYol};
export const DN={ad:'sehir',y:null,zemin:null,duvar:null,koy:null,harita:null};
export function zeminY(x,z){if(DN.y)return DN.y(x,z);if(x>186&&kirda(x,z))return KIR.y(x,z);let y=0;if(x<-188.5){const isk=x>ISKELE.x1&&Math.abs(z-ISKELE.z)<(x<-286?16:ISKELE.h);y=x>-197||isk?KY*clamp((-188.5-x)/.35,0,1):lerp(KY,kumY(x),clamp((-197-x)/2.5,0,1))}
  else if(Math.max(Math.abs(x),Math.abs(z))>188.5)y=KY*clamp((Math.max(Math.abs(x),Math.abs(z))-188.5)/.35,0,1);
  else{const e=blokta(x,z);if(e>0)y=KY*clamp(e/.35,0,1)}
  for(const r of rampalar){const dx=x-r.x,dz=z-r.z,a=dx*r.fx+dz*r.fz,b=dx*r.fz-dz*r.fx;if(a>-.01&&a<r.l&&Math.abs(b)<r.w/2)y=Math.max(y,(r.y||0)+r.h*Math.pow(Math.max(a,0)/r.l,1.25))}return y}

/* ---------- parça toplayıcı ---------- */
const cc=new T.Color,m4=new T.Matrix4,v3=new T.Vector3;
export const renk=h=>{cc.set(h);return[cc.r,cc.g,cc.b]};
export class Yigin{
  constructor(ek){this.p=[];this.n=[];this.u=[];this.c=[];this.ek=ek||{};this.e={};for(const k in this.ek)this.e[k]=[]}
  uc(x,y,z,n,u,w,c,E){this.p.push(x,y,z);this.n.push(n[0],n[1],n[2]);this.u.push(u,w);this.c.push(c[0],c[1],c[2]);for(const k in this.ek)this.e[k].push(...E[k])}
  dort(a,b,c,d,n,C,E,uv=[0,0,1,0,1,1,0,1]){const q=[a,b,c,a,c,d],s=[0,1,2,0,2,3];for(let i=0;i<6;i++)this.uc(q[i][0],q[i][1],q[i][2],n,uv[s[i]*2],uv[s[i]*2+1],C,E)}
  kutu(x,y,z,w,h,d,C,ry=0,E){this.geo(new T.BoxGeometry(w,h,d),C,x,y,z,ry,0,0,E)}
  geo(g,C,x=0,y=0,z=0,ry=0,rx=0,rz=0,E){if(typeof C==='string')C=renk(C);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,k=g.attributes.color,I=g.index,N=I?I.count:p.count;
    for(let i=0;i<N;i++){const j=I?I.getX(i):i;this.uc(p.getX(j)+x,p.getY(j)+y,p.getZ(j)+z,[n.getX(j),n.getY(j),n.getZ(j)],u?u.getX(j):0,u?u.getY(j):0,k?[k.getX(j),k.getY(j),k.getZ(j)]:C,E)}return this}
  cizgi(a,b,w,h,C,E){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),g=new T.BoxGeometry(w,h,L);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());g.applyQuaternion(q);return this.geo(g,C,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,0,0,0,E)}
  yapGeo(){const g=new T.BufferGeometry,F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('color',F(this.c,3));for(const k in this.ek)g.setAttribute(k,F(this.e[k],this.ek[k]));return g}
  bosalt(){this.p=[];this.n=[];this.u=[];this.c=[];for(const k in this.e)this.e[k]=[]}// örgü kurulduktan sonra ham sayılar bellekte kalmasın
  /* üçgenleri şehir karelerine ayır: görünmeyen kareler hiç çizilmez */
  parcala(k){const H={},P=this.p,n=P.length/9;for(let i=0;i<n;i++){const x=(P[i*9]+P[i*9+3]+P[i*9+6])/3,z=(P[i*9+2]+P[i*9+5]+P[i*9+8])/3,a=Math.abs(x)>330||Math.abs(z)>260?'u'+Math.round(Math.atan2(z,x)*2.5):Math.floor((x+252)/k)+','+Math.floor((z+252)/k);(H[a]=H[a]||[]).push(i)}
    let cokP=0;for(const v of this.c)if(v>1){cokP=1;break}// 1'den parlak renk varsa ondalık kalsın
    const A=[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3],...Object.keys(this.ek).map(e=>[e,this.e[e],this.ek[e]])];
    return Object.values(H).map(L=>{const g=new T.BufferGeometry;for(const [ad,kay,b] of A){if(ad==='normal'||ad==='color'&&!cokP){// yön 4 bayt, renk 8 bayt yeter (12 yerine)
        const D=ad==='normal'?Int8Array:Uint16Array,m=ad==='normal'?127:65535,d=new D(L.length*12);let w=0;for(const t of L)for(let q=0;q<9;q++){d[w++]=Math.round(clamp(kay[t*9+q],-1,1)*m);if(q%3===2)w++}g.setAttribute(ad,new T.InterleavedBufferAttribute(new T.InterleavedBuffer(d,4),3,0,true));continue}
      const s=b*3,d=new Float32Array(L.length*s);for(let j=0;j<L.length;j++){const t=L[j]*s;for(let q=0;q<s;q++)d[j*s+q]=kay[t+q]}g.setAttribute(ad,new T.BufferAttribute(d,b))}return g})}
  yap(m,o={}){if(!this.p.length)return;if(o.par){for(const g of this.parcala(o.par)){const q=new T.Mesh(g,m);q.castShadow=o.golge!==0;q.receiveShadow=o.al!==0;q.layers.set(o.kat??0);q.matrixAutoUpdate=false;sc.add(q)}this.bosalt();return}const q=new T.Mesh(this.yapGeo(),m);this.bosalt();q.castShadow=o.golge!==0;q.receiveShadow=o.al!==0;q.layers.set(o.kat??0);q.frustumCulled=o.kirp??false;(o.sahne||sc).add(q);return q}}
const cy=(a,b,h,n=12,o)=>new T.CylinderGeometry(a,b,h,n,1,o);

/* ---------- zemin ---------- */
const WN={uWn:{value:dalga},uGn:{value:tane}};
/* fotoğraf dokusu bağla: dk('asfalt') → tAsfalt, tAsfaltN */
export const dk=(...L)=>{const u={};let h='';for(const k of L){const a='t'+k[0].toUpperCase()+k.slice(1);u[a]=DOKU[k];u[a+'N']=DOKU[k+'N'];h+=`uniform sampler2D ${a},${a}N;`}return{u,h}};
/* bilinen ortalamaya bölünen renk: 1 civarında çarpan verir */
export const ORTA={asfalt:'vec3(.238,.222,.211)',catlak:'vec3(.103,.102,.091)',siva:'vec3(.401,.361,.346)',tugla:'vec3(.392,.17,.089)',kaldirim:'vec3(.202,.166,.127)',arnavut:'vec3(.075,.0655,.053)',kum:'vec3(.284,.211,.123)'};
const yolD=dk('asfalt','catlak'),kalD=dk('kaldirim','arnavut'),cepD=dk('siva','tugla'),kumD=dk('kum'),sivD=dk('siva');
const YOLF=`uniform sampler2D uRefl,uWn,uGn;uniform mat4 uReflM;uniform float uReflK;float gP=0.,gR=.9,gAo=1.;vec2 gM=vec2(0.);
float kn(float d,float w,float a){return 1.-smoothstep(w-a,w+a,d);}
float rcY(vec2 p,vec2 h,vec2 a){vec2 d=1.-smoothstep(h-a,h+a,abs(p));return d.x*d.y;}
vec3 yans(vec2 g,float pud,float gloss){vec4 q=uReflM*vec4(g.x,0.,g.y,1.);vec2 uv=q.xy/q.w;vec2 s=texture2D(uWn,g*.21).xy-.5+(texture2D(uWn,g*.9).xy-.5)*.5;uv+=s*vec2(.012,.05)*(1.-pud*.75);
 float lod=mix(3.2,.4,pud),y=mix(.06,.004,pud);vec3 c=vec3(0.);for(int i=0;i<6;i++)c+=min(textureLod(uRefl,uv+vec2(0.,y*(float(i)-2.5)),lod).rgb,vec3(14.));return min(c/6.,vec3(9.));}
`;
const AOK='gAo=texture2D(uLM,clamp((wP.xz-uLmB.xy)/uLmB.z+.5,.002,.998)).a;\n';
const YANS=`reflectedLight.indirectDiffuse*=gAo;reflectedLight.indirectSpecular*=gAo;
if(uReflK>.5&&nW.y>.8){float f=.025+.975*pow(1.-clamp(-wV.y,0.,1.),5.);f*=mix(.5,1.,gP)*uWet;reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular*(1.-uWet),yans(wP.xz,gP,1.),f)+reflectedLight.indirectSpecular*0.;}`;
const yolM=mal({roughness:.9,metalness:0},{u:{...WN,...yolD.u},fh:YOLF+yolD.h,alb:AOK+`
	vec2 g=wP.xz,r=mod(g+216.,72.)-36.,ar=abs(r),aw=fwidth(g)*.7+.001;bool nx=ar.x<8.5,nz=ar.y<8.5,kav=nx&&nz;float a=nx?r.x:r.y,b=nx?r.y:r.x,aa=nx?aw.x:aw.y,ab=nx?aw.y:aw.x,a1=abs(a),b1=abs(b);
	vec4 n1=texture2D(uNz,g*.41),n2=texture2D(uNz,g*.043),n3=texture2D(uNz,g*.0113);
	// iki ölçekli asfalt: yakın doku + döndürülmüş iri doku, tekrar göze batmaz
	vec2 g1=g*.31,g2=mat2(.819,.574,-.574,.819)*g*.113+.37,g3=mat2(.94,-.342,.342,.94)*g*.29;
	vec3 t1=texture2D(tAsfalt,g1).rgb/${ORTA.asfalt},t2=texture2D(tAsfalt,g2).rgb/${ORTA.asfalt},t3=vec3(1.);
	vec4 q1=texture2D(tAsfaltN,g1),q3=vec4(.5);vec2 gx=dFdx(g3),gy=dFdy(g3);
	float ck=smoothstep(.5,.66,n3.a*.62+n2.g*.4)*(kav?.55:1.);// çatlamış eski bölgeler: doku yalnız burada okunur
		if(ck>.004){t3=textureGrad(tCatlak,g3,gx,gy).rgb/${ORTA.catlak};q3=textureGrad(tCatlakN,g3,gx,gy);}
	float yk=q1.a;vec3 as=vec3(.142,.137,.129)*t1*mix(vec3(1.),t2,.75)*mix(.84,1.16,n2.g)*mix(.86,1.12,n3.a);as=mix(as,vec3(.118,.115,.108)*t3*mix(.85,1.15,n2.g),ck);
	gM=mix((q1.xy-.5)*.95,(q3.xy-.5)*1.5,ck);yk=mix(yk,q3.a,ck);
	float iz=0.,yag=0.,zd=0.,hc=0.;if(!kav){iz=kn(abs(abs(a1-3.05)-.85),.3,.32);yag=kn(abs(a1-3.05),.3,.4);as*=1.-.2*iz*mix(.6,1.2,n2.g);as*=1.-.3*yag*smoothstep(.3,.75,n2.a);
	 // şerit parçaları ayrı yıllarda dökülmüş: her birinin tonu başka, aralarında zift derzi; üstünde kıvrılan çatlak dolgusu
	 float bw=nx?g.y:g.x,sr=floor((nx?g.x:g.y)/72.+.5)*3.+(a>0.?1.:0.)+(a1>6.15?40.:0.)+(nx?0.:90.),su=bw/23.+h11(sr+.5),sk=floor(su),st=h21(vec2(sk,sr)),sd=abs(fract(su)-.5)*23.,ys=1.-smoothstep(28.,80.,wL);
	 as*=mix(.78,1.17,st);as=mix(as,vec3(.026,.025,.025),.8*kn(abs(sd-11.5+(n1.g-.5)*.05),.035,.02+ab)*step(a1,6.15)*ys);
	 if(st>.45&&ys>0.){float cx=1.5+3.6*h11(sk+sr*3.)+(n2.g-.5)*2.6+(n1.a-.5)*.22;zd=.85*kn(abs(a1-cx),.03,.014+aa)*smoothstep(.3,.42,n1.g+.2)*step(.3,a1)*ys;cx=(h21(vec2(sr,sk+4.))-.5)*14.+(n2.a-.5)*3.+(n1.g-.5)*.3;zd=max(zd,.85*kn(abs((fract(su)-.5)*23.-cx),.028,.014+ab)*step(a1,6.15)*step(.62,st)*ys);as=mix(as,vec3(.02,.0195,.02),zd);}}
	else{float dn=length(ar-vec2(8.5,8.5)),ys=1.-smoothstep(28.,80.,wL);as*=1.-.17*kn(abs(dn-5.4),1.7,1.6);
	 // kavşak: her yönün teker izi, dönüşte bırakılmış lastik izi, dökümün ek yeri
	 hc=h21(floor((g+252.)/72.)+3.);vec2 ww=vec2(kn(abs(abs(ar.x-3.05)-.85),.3,.34),kn(abs(abs(ar.y-3.05)-.85),.3,.34));iz=max(ww.x,ww.y)*.6;as*=mix(.86,1.12,hc)*(1.-.13*(ww.x+ww.y)*mix(.5,1.3,n2.g));
	 vec2 co=vec2(hc<.5?-8.5:8.5,fract(hc*7.)<.5?-8.5:8.5),cr=r-co;float dk=length(cr),ka=smoothstep(.18,.5,atan(abs(cr.y),abs(cr.x)))*(1.-smoothstep(1.0,1.35,atan(abs(cr.y),abs(cr.x))));
	 float ls=kn(abs(abs(dk-5.9-.5*n3.g)-.74),.1,.04+aa)*ka*(.45+.8*n2.a);dk=length(r+co*vec2(1.,-.62));ls=max(ls,kn(abs(abs(dk-9.6)-.78),.085,.035+aa)*smoothstep(-2.5,1.,r.x*sign(co.x))*(1.-smoothstep(3.,6.,r.x*sign(co.x)))*.7*(.4+.9*n2.g));as=mix(as,vec3(.024,.023,.023),clamp(ls,0.,1.)*.62);zd=.4*ls;
	 as=mix(as,vec3(.026,.025,.025),.75*kn(8.5-max(ar.x,ar.y),.03,.02+aa)*ys);}
	// koyu lekeler: yağ damlası, eski su izi
	{vec2 lc=floor(g/3.1),lf=(fract(g/3.1)-.5)*3.1;float lh=h21(lc+11.),lr=mix(.12,.46,h21(lc+5.))*(.75+.5*n1.g);vec2 lo=(vec2(h21(lc+2.),h21(lc+7.))-.5)*1.7;float ld=length((lf-lo)*vec2(1.,.8));as*=1.-step(.8,lh)*.42*(1.-smoothstep(lr*.45,lr,ld));}
	float zf=smoothstep(.62,.9,texture2D(uNz,g*.0137+.31+(n1.g-.5)*.004).b)*smoothstep(.52,.6,n3.g*.6+n2.g*.35)*(1.-ck);as=mix(as,vec3(.03,.029,.03),zf*.9);gM*=1.-zf*.8;
float ek=0.;vec2 pc=floor(g/vec2(9.,13.));float ph=h21(pc);if(ph>.84){vec2 pf=abs(fract(g/vec2(9.,13.))-.5)*vec2(9.,13.)-vec2(1.5,2.4)*(.55+h21(pc+3.));float pd=max(pf.x,pf.y)+(n1.g-.5)*.05;ek=1.-smoothstep(-.015,.015,pd);as=mix(as,vec3(.072,.07,.069)*mix(.8,1.25,h21(pc+9.))*mix(vec3(1.),t1,.8),ek);as=mix(as,vec3(.022,.021,.021),.85*kn(abs(pd),.045,.025));gM*=1.-.25*ek;}
	float L=0.,Y=0.,mh=0.,ol=0.;
	if(!kav){float ara=step(14.6,b1);Y=kn(abs(a1-.17),.065,aa)*ara;
	 L=kn(abs(a1-6.15),.055,aa)*ara*step(.5,fract(b/3.+.25));L=max(L,kn(abs(mod(b+3.,6.)-3.),.05,ab)*step(6.15,a1)*step(17.,b1)*step(a1,8.05));
	 L=max(L,kn(abs(b1-14.1),.22,ab)*step(0.,a*b*(nx?1.:-1.))*step(.3,a1)*step(a1,6.2));
	 float zb=kn(abs(b1-11.2),1.6,ab),f=aa/1.1;L=max(L,zb*(1.-smoothstep(.26-f,.26+f,abs(fract(a/1.1)-.5))));
	 if(a*b*(nx?1.:-1.)>0.){vec2 o=vec2(a1-3.05,b1-20.);float t=-o.y-.7;L=max(L,max(kn(abs(o.x),.09,aa)*kn(abs(o.y),1.,ab),step(0.,t)*step(t,1.2)*kn(abs(o.x),.42*(1.-t/1.2),aa)));}
	 // rögar kapağı: çevresi yamalı
	 vec2 mk=vec2(a1-1.35,mod(b,36.)-24.);float md=length(mk);mh=1.-smoothstep(.4,.42,md);as=mix(as,vec3(.07,.069,.067)*t1,(1.-smoothstep(.62,.66,max(abs(mk.x),abs(mk.y))))*.8);as*=1.-.75*kn(abs(md-.43),.018,.012+aa*.5);
	 vec2 mt=abs(fract(mk*9.)-.5);as=mix(as,vec3(.085,.078,.07)*(.6+.75*smoothstep(.2,.3,max(mt.x,mt.y)))*(.8+.4*n1.g),mh);gM=mix(gM,vec2(0.),mh);
	 // beton oluk ve ızgara
	 float ok=smoothstep(8.02-aa,8.02+aa,a1);vec3 oc=vec3(.27,.255,.23)*mix(vec3(1.),t1,.9)*mix(.8,1.1,n2.g);oc*=1.-.55*kn(abs(fract(b/3.)-.5)*3.-1.5,.0,.014+ab);oc*=mix(1.,.45,smoothstep(8.2,8.48,a1)*(.55+.6*n2.a));as=mix(as,oc,ok*.92);as*=1.-.4*kn(abs(a1-8.02),.012,.014+aa);
	 vec2 iz2=vec2(a1-8.25,mod(b+9.,36.)-18.);ol=rcY(iz2,vec2(.19,.42),vec2(aa,ab));as=mix(as,mix(vec3(.012),vec3(.13,.12,.11),smoothstep(.22,.3,abs(fract(iz2.y*9.)-.5))),ol);
	 as*=mix(1.,.72,smoothstep(6.9,8.,a1)*(1.-ok)*smoothstep(.3,.7,n2.a+.2*n1.g));}
	else{// dönüş kılavuzu: aşınmış kesik beyaz yaylar; ortada rögar
	 vec2 cg=r-vec2(hc<.5?8.5:-8.5,fract(hc*7.)<.5?-8.5:8.5);float rg=length(cg);L=kn(abs(rg-8.33),.055,aa)*step(.5,fract(atan(cg.y,cg.x)*7.64))*step(.4,hc)*.8;
	 vec2 mk=r-vec2(1.5,-4.6)*(hc<.5?1.:-1.);float md=length(mk);mh=1.-smoothstep(.4,.42,md);as=mix(as,vec3(.07,.069,.067)*t1,(1.-smoothstep(.62,.66,max(abs(mk.x),abs(mk.y))))*.8);as*=1.-.75*kn(abs(md-.43),.018,.012+aa*.5);
	 vec2 mt=abs(fract(mk*9.)-.5);as=mix(as,vec3(.085,.078,.07)*(.6+.75*smoothstep(.2,.3,max(mt.x,mt.y)))*(.8+.4*n1.g),mh);gM=mix(gM,vec2(0.),mh);}
	float as2=smoothstep(.17,.5,(1.-abs(yk-.5)*1.1)*.5+n1.g*.42-.22+.2*n2.a-(kav?0.:iz*.1));as2*=1.-.75*ck*smoothstep(.6,.3,yk);as=mix(as,vec3(.66,.645,.6)*(.82+.25*n2.g)*mix(1.,t1.g,.5),L*mix(.3,.96,as2));as=mix(as,vec3(.68,.4,.055)*mix(1.,t1.g,.5),Y*mix(.35,.97,as2));gM*=1.-.45*max(L,Y)*as2;
	gP=smoothstep(.5,.66,n3.g*.5+n2.a*.42+.16*smoothstep(5.8,8.5,kav?0.:a1)-.12*(yk-.5))*uWet;as*=mix(1.,.46,uWet*.85)*mix(1.,.7,gP);as*=mix(.7,1.,gAo);
	float uz=smoothstep(20.,110.,wL);gR=mix(mix(.86-.1*iz-.12*yag+.1*(q1.b-.93)-.14*max(L,Y)-.22*mh-.3*zf-.28*zd,.93,uz*.6),.5,uWet);gR=mix(gR,.05,gP);gM*=(1.-gP)*mix(1.,.55,uWet)*(1.-.75*smoothstep(7.,45.,wL));diffuseColor.rgb=as;`,
	ro:'roughnessFactor=gR;',no:'normal=normalize((viewMatrix*vec4(normalize(vec3(gM.x,1.,-gM.y)),0.)).xyz);',li:YANS});
const duz=(w,d,m,x,y,z,kat=1)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),m);o.position.set(x,y,z);o.receiveShadow=true;o.layers.set(kat);sc.add(o);return o};
duz(380,380,yolM,0,0,0);

const kalM=mal({roughness:.85,vertexColors:true},{u:{...WN,...kalD.u},fh:YOLF+kalD.h+'varying float vTip;',vh:'attribute float aTip;varying float vTip;',v:'vTip=aTip;',alb:AOK+`
	vec2 g=wP.xz,r=mod(g+180.,72.)-36.,ar=abs(r),aw=fwidth(g)*.7+.001;vec4 n1=texture2D(uNz,g*.33),n2=texture2D(uNz,g*.047),n3=texture2D(uNz,g*.0131);vec3 c=diffuseColor.rgb;
	vec2 ku=vec2(g.x,g.y)*.5556,au=vTip>2.5?g*.4:g*.62;vec3 k1=vec3(1.),k2=k1,a1=k1;vec4 kq=vec4(.5),aq=kq;if(vTip<1.5)k1=texture2D(tKaldirim,ku).rgb/${ORTA.kaldirim};if(vTip<.5){k2=texture2D(tKaldirim,g*.171+.3).rgb/${ORTA.kaldirim};kq=texture2D(tKaldirimN,ku);}else if(vTip<1.5||vTip>2.5){a1=texture2D(tArnavut,au).rgb/${ORTA.arnavut};aq=texture2D(tArnavutN,au);}
	float pr=.86,dk=step(nW.y,.7);vec3 dY=dk>.5?texture2D(tKaldirim,vec2(g.x+g.y,wP.y)*.37+.21).rgb/${ORTA.kaldirim}:vec3(1.);vec3 dB=vec3(.41,.385,.34)*dY*(.85+.25*n1.g)*mix(.5,1.,smoothstep(-.02,.13,wP.y+(n1.g-.5)*.06));
	if(vTip<.5){float e=27.5-max(ar.x,ar.y);
	 c=vec3(.33,.307,.275)*k1*mix(vec3(1.),k2,.35)*mix(.8,1.12,n2.g)*mix(.88,1.08,n3.a);gM=(kq.xy-.5)*1.25;
	 {vec2 sc=floor(vec2(g.x/.6+.5*mod(floor(g.y/.3),2.),g.y/.3));c*=.93+.14*h21(sc);}
	 // sakız lekeleri, koyu akıntılar, duvar dibi kiri
	 {vec2 lc=floor(g/.55),lf=(fract(g/.55)-.5)*.55-(vec2(h21(lc+2.),h21(lc+7.))-.5)*.3;c*=1.-.45*step(.86,h21(lc+3.))*(1.-smoothstep(.018,.034,length(lf)))*(1.-smoothstep(.01,.05,aw.x));}
	 c*=1.-.32*smoothstep(.52,.8,n2.a)*smoothstep(.25,.7,n1.g);c*=mix(.62,1.,smoothstep(.0,.55,gAo));
	 float kb=1.-smoothstep(.34-aw.x,.36+aw.x,e);float s=ar.x>ar.y?r.y:r.x;vec3 kd=texture2D(tKaldirim,vec2(s,e+wP.y)*.31+.13).rgb/${ORTA.kaldirim};vec3 kc=vec3(.4,.38,.345)*mix(vec3(1.),kd,.8)*(.85+.25*n1.g);float ko=smoothstep(14.,15.,min(ar.x,ar.y));
	 float ay=smoothstep(.22,.42,n1.g*.55+n1.r*.35+.12*n2.a);kc=mix(kc,mix(vec3(.68,.66,.61),vec3(.5,.035,.03),step(.5,fract(s/2.2)))*mix(1.,kd.g,.6),ko*mix(.25,.95,ay));kc*=1.-.6*kn(abs(fract(s/1.1)-.5)*1.1-.55,.0,.016+aw.x)*(1.-ko*.5);
	 kc*=mix(.5,1.,smoothstep(-.02,.13,wP.y+(n1.g-.5)*.06));float ky=max(kb,step(nW.y,.7));kc*=1.-.45*kn(abs(e-.35),.012,.012+aw.x)*step(.7,nW.y);c=mix(c,kc,ky);gM*=1.-ky*.7;pr=mix(.88,.74,ky*ko);}
	else if(vTip<1.5){float w=sin(g.x*1.75+sin(g.y*.42)*2.4);float a=fwidth(w);float k=smoothstep(-a-.05,a+.05,w+(aq.a-.5)*.25);c=mix(vec3(.5,.465,.4),vec3(.085,.082,.083),k)*mix(vec3(1.),a1,.85)*mix(.82,1.14,n2.g);c*=1.-.25*smoothstep(.5,.8,n2.a)*n1.g;gM=(aq.xy-.5)*1.1;pr=.7;float e=min(abs(g.x+196.9),abs(g.x+188.5));vec3 kc=vec3(.42,.4,.36)*mix(vec3(1.),k1,.5)*(.85+.25*n1.g);c=mix(c,kc,1.-smoothstep(.3,.32,e));}
	else if(vTip<2.5){vec2 t=vec2(g.x/3.2+floor(g.y/.22)*.37,g.y/.22);float h=h21(floor(t)),yf=abs(fract(t.y)-.5),xf=abs(fract(t.x)-.5);float sn=smoothstep(.02,.12,max(aw.x,aw.y)),d=mix((1.-smoothstep(.43,.49,yf))*(1.-smoothstep(.494,.499,xf)),.9,sn);float da=texture2D(uNz,vec2(g.x*.09+h*7.,g.y*1.9)).g,db=texture2D(uNz,vec2(g.x*.31+h*3.,g.y*5.3)).a;
	 c=mix(vec3(.27,.2,.135),vec3(.36,.315,.25),h)*mix(.22,1.,d)*(.55+.55*da+.35*db)*(.85+.3*n2.g);c*=1.-.8*(1.-sn)*(1.-smoothstep(.012,.02,length(vec2((.5-xf)*3.2-.08,(yf-.25)*.22))));gM=vec2(0.,(da-.5)*.35+(fract(t.y)-.5)*.25*smoothstep(.3,.5,yf)*8.*.3);pr=.8;}
	else{float l=length(g),a=atan(g.y,g.x);float n=floor(l/1.4);vec2 t=vec2(l/1.4,a*max(3.,floor(n*4.5))/6.2832);vec2 tf=abs(fract(t)-.5);float d=1.-smoothstep(.45,.495,tf.x);c=mix(vec3(.47,.42,.35),vec3(.37,.2,.145),step(.5,fract(n*.5)))*mix(vec3(1.),a1,.9)*mix(.7,1.,d)*(.9+.16*h21(floor(t)))*mix(.82,1.14,n2.g);c*=1.-.25*smoothstep(.55,.8,n2.a)*n1.g;gM=(aq.xy-.5)*1.15;pr=.74;}
	if(vTip>.5&&dk>.5){c=dB;gM=vec2(0.);pr=.86;}
gP=smoothstep(.55,.7,n2.a*.6+n3.g*.4)*uWet;c*=mix(1.,.55,uWet*.8)*mix(.6,1.,gAo);float uz=smoothstep(14.,80.,wL);gR=mix(mix(pr,.92,uz*.6),.46,uWet);gR=mix(gR,.07,gP);gM*=(1.-gP)*(1.-uz*.75)*mix(1.,.6,uWet);diffuseColor.rgb=c;`,
	ro:'roughnessFactor=gR;',no:'if(nW.y>.8)normal=normalize((viewMatrix*vec4(normalize(vec3(gM.x,1.,-gM.y)),0.)).xyz);',li:YANS});
const kal=new Yigin({aTip:1});
function ada(x,z,hw,hd,r,tip,C,y=KY,y0=-.3){const pt=[];for(let q=0;q<4;q++){const sx=[1,1,-1,-1][q],sz=[1,-1,-1,1][q];for(let i=0;i<=6;i++){const a=PI/2-q*PI/2-i/6*PI/2;pt.push([x+sx*(hw-r)+Math.cos(a)*r,z+sz*(hd-r)+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}}
  const E={aTip:[tip]},c=renk(C);for(let i=0;i<pt.length;i++){const a=pt[i],b=pt[(i+1)%pt.length];kal.uc(x,y,z,[0,1,0],0,0,c,E);kal.uc(a[0],y,a[1],[0,1,0],0,0,c,E);kal.uc(b[0],y,b[1],[0,1,0],0,0,c,E);
    const o=.05,na=[a[2],.15,a[3]],nb=[b[2],.15,b[3]],A=[a[0]+a[2]*o,y0,a[1]+a[3]*o],B=[b[0]+b[2]*o,y0,b[1]+b[3]*o];kal.uc(...A,na,0,0,c,E);kal.uc(...B,nb,0,0,c,E);kal.uc(b[0],y,b[1],nb,0,0,c,E);kal.uc(...A,na,0,0,c,E);kal.uc(b[0],y,b[1],nb,0,0,c,E);kal.uc(a[0],y,a[1],na,0,0,c,E)}}
for(let i=0;i<5;i++)for(let j=0;j<5;j++)ada(BC[i],BC[j],BH,BH,5,OZEL[i+','+j]==='meydan'?3:0,'#8f877e');
ada(-192.7,0,4.2,232,.5,1,'#999');
for(const s of[-1,1]){ada(10,s*192.5,198.5,4,.5,0,'#8f877e');}ada(192.5,0,4,188.6,.5,0,'#8f877e');
ada((ISKELE.x0+ISKELE.x1)/2-2,ISKELE.z,(ISKELE.x0-ISKELE.x1)/2+2,ISKELE.h,.4,2,'#8a6a4c',KY,-.35);ada((ISKELE.x1-286)/2,ISKELE.z,(-286-ISKELE.x1)/2,16,.4,2,'#8a6a4c',KY-.002,-.35);
kal.yap(kalM,{golge:0,kat:1});

/* çim, toprak, kum, deniz */
export const cimM=mal({roughness:1,color:'#fff'},{u:{...WN},alb:`gA=texture2D(uLM,clamp((wP.xz-uLmB.xy)/uLmB.z+.5,.002,.998)).a;vec2 g=wP.xz;vec4 n1=texture2D(uNz,g*.6),n2=texture2D(uNz,g*.05),n3=texture2D(uNz,g*.17),n4=texture2D(uNz,g*vec2(2.3,1.7)),n5=texture2D(uNz,g*.013);float uz=1.-smoothstep(6.,45.,wL);
	vec3 c=mix(vec3(.064,.098,.027),vec3(.148,.17,.056),n2.g*.55+n3.a*.45);c=mix(c,vec3(.26,.225,.1),smoothstep(.55,.85,n2.a*.7+n5.g*.35)*.6);float lf=texture2D(uNz,vec2(g.x*2.1+g.y*.3,g.y*.55-g.x*.1)).r*.5+texture2D(uNz,vec2(g.y*1.9-g.x*.5,g.x*.6+g.y*.2)).r*.5,ot=mix(.5,n4.r*.3+n1.r*.2+smoothstep(.3,.72,lf)*.55,uz);c*=.34+1.3*ot;c*=mix(vec3(1.),vec3(1.12,1.04,.82),smoothstep(.55,.9,n4.g)*uz);c=mix(c,vec3(.17,.125,.08)*(.6+.7*n1.r),smoothstep(.72,.86,n3.g*.55+n2.a*.5)*.85);c*=.93+.14*step(.5,fract((g.x+g.y)*.085));c*=mix(.5,1.,gA);
	gN=((texture2D(uGn,g*1.7).xy-.5)*2.+(texture2D(uGn,g*.6).xy-.5)*.8+(texture2D(uWn,g*.35).xy-.5)*.2)*mix(.25,1.,uz);diffuseColor.rgb=c*(1.-.3*uWet);`,fh:'uniform sampler2D uWn,uGn;float gA=1.;vec2 gN=vec2(0.);',no:'normal=normalize((viewMatrix*vec4(normalize(vec3(gN.x,1.,gN.y)),0.)).xyz);',li:'reflectedLight.indirectDiffuse*=gA;reflectedLight.indirectSpecular*=.15;reflectedLight.directSpecular*=.35;'});
duz(896.6,300,cimM,251.7,-.06,-338.5);duz(896.6,300,cimM,251.7,-.06,338.5);duz(504,377,cimM,440.5,-.06,0);
const cimler=[],cimYok=[];export const cimsiz=(x,z,w,d)=>cimYok.push([x,z,w,d]),cim=(x,z,w,d,y=.17)=>{cimler.push([x,z,w,d,y]);return duz(w,d,cimM,x,y,z)};
/* çim telleri: tek çizim çağrısı. Öbekler kameranın önünde bir kare içinde sarılır, çim haritası olmayan yerde kaybolur */
function cimTelleri(){if(!cimler.length)return;const N=512,k=N/LW,m=new Uint8Array(N*N),q=v=>clamp(Math.round((v+LW/2)*k),0,N);for(const [x,z,w,d] of cimler)for(let j=q(z-d/2);j<q(z+d/2);j++)m.fill(255,j*N+q(x-w/2),j*N+q(x+w/2));
  for(const [x,z,w,d] of cimYok)for(let j=q(z-d/2);j<q(z+d/2);j++)m.fill(0,j*N+q(x-w/2),j*N+q(x+w/2));// taş yolun üstünde çim teli çıkmasın
  const t=new T.DataTexture(m,N,N,T.RedFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  const S=25,n=11500,g=new T.InstancedBufferGeometry,p=[],c=[],nr=[];for(let i=0;i<5;i++){const a=i*1.257+.4,r=.02+.05*(i%3),x=Math.cos(a)*r,z=Math.sin(a)*r,h=.055+.02*(i*2%5),e=.008+.003*(i%2),dx=-Math.sin(a)*e,dz=Math.cos(a)*e,l=.03+.015*(i%3);p.push(x-dx,-.02,z-dz,x+dx,-.02,z+dz,x+Math.cos(a)*l,h,z+Math.sin(a)*l);for(const b of[.62,.62,1.5])c.push(b,b,b);for(let j=0;j<3;j++)nr.push(Math.cos(a)*.25,.95,Math.sin(a)*.25)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const ip=new Float32Array(n*4);for(let i=0;i<n*4;i++)ip[i]=r2();g.setAttribute('iP',new T.InstancedBufferAttribute(ip,4));g.instanceCount=n;
  const o=new T.Mesh(g,mal({vertexColors:true,roughness:.9,side:T.DoubleSide},{u:{uCm:{value:t}},vh:'attribute vec4 iP;uniform sampler2D uCm;',v:`{vec2 mr=cameraPosition.xz-normalize(vec2(viewMatrix[0][2],viewMatrix[2][2])+1e-5)*${(S*.36).toFixed(1)},w=mr+mod(iP.xy*${S.toFixed(1)}-mr,${S.toFixed(1)})-${(S/2).toFixed(1)};float uz=length(w-cameraPosition.xz),b=(.55+.8*iP.w)*smoothstep(1.9,5.6,uz)*(1.-smoothstep(${(S*.5).toFixed(1)},${(S*.78).toFixed(1)},uz))*(1.-smoothstep(${(S*.38).toFixed(1)},${(S*.5).toFixed(1)},max(abs(w.x-mr.x),abs(w.y-mr.y))))*step(.85,textureLod(uCm,w/${LW.toFixed(1)}+.5,0.).r)*step(cameraPosition.y,12.);
   float a=iP.z*6.2832;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 q=transformed*vec3(1.+uz*.07,1.,1.+uz*.07)*b;q.xz=R*q.xz;q.xz+=q.y*vec2(.35,.2)*sin(uT*1.7+w.x*.35+w.y*.23);vColor*=mix(vec3(.082,.115,.032),vec3(.17,.18,.062),iP.w);transformed=vec3(w.x,.17,w.y)+q;}`,no:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);nW=vec3(0.,1.,0.);',li:'reflectedLight.indirectSpecular*=.15;reflectedLight.directSpecular*=.2;'}));o.frustumCulled=false;o.receiveShadow=true;o.layers.set(KAT.UFAK);sc.add(o);
  // yakında çim yoksa hiç çizilmez
  gok.onBeforeRender=(r,s,k)=>{if(k===cam){const p=cam.position;o.visible=p.y<12&&cimler.some(([x,z,w,d])=>Math.abs(p.x-x)<w/2+20&&Math.abs(p.z-z)<d/2+20)}}}
const kumM=mal({roughness:1},{u:{...WN,...kumD.u},fh:'uniform sampler2D uWn,uGn;float kI=0.,kR=1.;vec2 kG=vec2(0.);'+kumD.h+`
	/* ayak izi: hücre başına bir çift basamak, xy eğim, z çukur */
	vec3 ayak(vec2 g){vec2 h=floor(g/1.15),f=(fract(g/1.15)-.5)*1.15;float r=h21(h+4.);if(r<.42)return vec3(0.);float a=h21(floor(g/7.)+9.)*6.28+(r-.7)*1.6;vec2 d=vec2(cos(a),sin(a));f-=(vec2(h21(h+1.),h21(h+2.))-.5)*.35;vec2 q=vec2(dot(f,d),f.x*-d.y+f.y*d.x);q.y=abs(q.y)<.001?.001:q.y;float s=sign(q.y);q-=vec2(s*.2,s*.11);q/=vec2(.145,.062);float l=length(q),k=1.-smoothstep(.55,1.1,l),e=smoothstep(.45,.9,l)*(1.-smoothstep(.9,1.5,l));vec2 y=q/max(l,.01);return vec3((d*y.x+vec2(-d.y,d.x)*y.y)*-e,k);}`,alb:`vec2 g=wP.xz;vec4 n1=texture2D(uNz,g*.7),n2=texture2D(uNz,g*.06),n3=texture2D(uNz,g*.23);float uz=smoothstep(10.,60.,wL);vec2 u1=g*.55,u2=mat2(.8,.6,-.6,.8)*g*.17;
	vec3 t1=texture2D(tKum,u1).rgb/${ORTA.kum},t2=texture2D(tKum,u2).rgb/${ORTA.kum};vec4 q1=texture2D(tKumN,u1);vec3 c=vec3(.535,.418,.268)*t1*mix(vec3(1.),t2,.8)*(.86+.26*n2.g);
	// rüzgâr dalgacıkları
	float ap=g.x*8.5+g.y*3.1+n3.g*9.+n2.a*14.,rp=smoothstep(.42,.6,n2.g+.25*(n3.a-.5));float sw=sin(ap),cw=cos(ap);vec2 rg=normalize(vec2(8.5,3.1));kG=(q1.xy-.5)*1.1*(1.-uz*.6)-rg*cw*.3*rp*(1.-smoothstep(8.,40.,wL));c*=1.+.07*sw*rp*(1.-uz);
	vec2 tm=(texture2D(uWn,g*.31).xy-.5)*.22+(texture2D(uWn,g*.09).xy-.5)*.42;kG+=tm;
	float su=-1.205+.055*sin(uT*.55+g.y*.06)+.035*sin(g.y*.19-uT*.31)+.06*(n2.g-.5)+.02*(n3.g-.5);kI=smoothstep(su+.3,su+.02,wP.y);float nem=smoothstep(su+1.05,su+.3,wP.y+.12*(n3.g-.5));
	vec3 az=ayak(g)*(1.-kI)*(1.-smoothstep(12.,45.,wL))*smoothstep(-198.5,-201.,g.x);kG+=az.xy*.75;c*=1.-.24*az.z;
	c*=1.-.25*smoothstep(.5,.8,n3.a)*smoothstep(.35,.7,n2.a);c*=mix(1.,.62,nem);c*=mix(1.,.6,kI);{float dy=wP.y-su,sg=smoothstep(.004,-.05,dy);if(dy<.03){float kp=texture2D(uNz,g*1.3+vec2(0.,uT*.01)).g*.6+texture2D(uNz,g*vec2(3.1,2.6)-uT*.012).a*.4,kn2=smoothstep(-.03,-.003,dy)*(1.-smoothstep(.0,.006,dy));c=mix(c,vec3(.155,.235,.2)*(.8+.4*texture2D(uNz,g*vec2(.31,.27)+uT*vec2(.011,-.006)).g),sg);c=mix(c,vec3(.8,.83,.82),clamp(kn2*smoothstep(.2,.5,kp)+smoothstep(-.09,-.02,dy)*step(dy,0.)*smoothstep(.5,.66,kp)*.8,0.,1.));kI*=1.-sg;kG=mix(kG,((texture2D(uWn,g*.021+vec2(uT*.006,uT*.004)).xy-.5)*.6+(texture2D(uWn,g.yx*.073-vec2(uT*.011,uT*.003)).xy-.5)*.55+(texture2D(uWn,g*.31+vec2(uT*.02)).xy-.5)*.32),sg);kI=max(kI,sg);}}kG*=1.-kI*.85*step(su,wP.y);kR=mix(mix(1.,.72,nem),.11,kI);diffuseColor.rgb=c*(1.-.35*uWet);`,ro:'roughnessFactor=kR;',no:'vec3 sN=normalize(vec3(kG.x,1.,kG.y)),sV=normalize(cameraPosition-wP),sR=reflect(-sV,sN);sR.y=sqrt(sR.y*sR.y+.002);sN=normalize(mix(sN,normalize(sV+normalize(sR)),kI));normal=normalize((viewMatrix*vec4(sN,0.)).xyz);',li:'reflectedLight.indirectSpecular*=mix(1.,.3,uNight*kI);'});
{const g=new T.PlaneGeometry(112,900,40,1).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,kumY(p.getX(i)-252)-.02);g.computeVertexNormals();const o=new T.Mesh(g,kumM);o.position.set(-252,0,0);o.receiveShadow=true;o.layers.set(1);sc.add(o)}
export const denizM=mal({roughness:.1,metalness:0,color:'#fff'},{u:WN,fh:'uniform sampler2D uWn;float dK=0.;vec2 dN=vec2(0.);',alb:`vec2 g=wP.xz;float ks=clamp((-236.-g.x)/46.,0.,1.),uz=smoothstep(40.,420.,wL);vec4 m1=texture2D(uNz,g*.013+uT*.0012),m2=texture2D(uNz,g*vec2(.31,.27)+uT*vec2(.011,-.006)),m3=texture2D(uNz,g*vec2(1.1,.9)-uT*.014);
	vec3 c=mix(vec3(.085,.215,.2),vec3(.022,.105,.125),smoothstep(0.,.45,ks+.18*(m1.g-.5)));c=mix(c,vec3(.006,.04,.066),smoothstep(.3,1.,ks+.25*(m1.a-.5)));c=mix(c,vec3(.005,.03,.052),uz);c=mix(vec3(.155,.235,.2)*(.8+.4*m2.g),c,smoothstep(-237.6,-246.,g.x+3.*(m1.a-.5)));
	// kıyıya gelen dalgalar: sırtı aydınlık, önü dik, kırılınca köpük
	float w=g.x+3.4*sin(g.y*.045)+2.*sin(g.y*.11+1.3)+1.1*(m1.g-.5)*6.;float f=0.,yz=0.;for(int i=0;i<3;i++){float q=fract(uT*.045+float(i)/3.);float x0=mix(-266.,-236.5,q),d=w-x0,gu=smoothstep(0.,.3,q)*(1.-smoothstep(.9,1.,q));float si=smoothstep(-3.4,0.,d)*(1.-smoothstep(0.,1.1,d));yz+=si*gu*(1.-q*.4);dN.x+=(smoothstep(-3.4,-1.2,d)*(1.-smoothstep(-1.2,0.,d))*-.35+smoothstep(-.4,.2,d)*(1.-smoothstep(.2,1.1,d))*.9)*gu*(.5+.5*q);f+=smoothstep(-2.6*q-.3,0.,d)*(1.-smoothstep(0.,.55,d))*smoothstep(.42,.75,q)*(1.-smoothstep(.9,1.,q))*1.35*smoothstep(.36,.62,texture2D(uNz,vec2(g.y*.017+float(i)*.3,uT*.004+x0*.004)).g);}
	{float fk=1.-smoothstep(-242.,-237.5,g.x);yz*=fk;dN*=fk;}c+=vec3(.03,.12,.105)*yz*(1.-ks*.6);float ag=m2.g*.55+m3.a*.35+m3.r*.12;// köpük dantel gibi dağılır
	f=smoothstep(.86-f*.62,1.1-f*.5,ag*.72+.36*texture2D(uNz,g*vec2(2.7,2.2)+uT*vec2(.02,.013)).g+.12)*smoothstep(.02,.2,f);float ky=smoothstep(-239.5,-236.4,g.x+1.2*sin(g.y*.31+uT*.5)+.9*sin(g.y*.12-uT*.27));f=max(f,ky*smoothstep(.56,.7,ag)*.55);f+=.55*smoothstep(.76,.84,m2.a*.6+m1.a*.42)*smoothstep(.55,1.,ks)*(1.-uz);
	dK=clamp(f,0.,1.);c=mix(c,vec3(.8,.83,.83)*(.75+.35*m3.g),dK);diffuseColor.rgb=c;`,
	 ro:'roughnessFactor=mix(.07+.13*smoothstep(80.,600.,wL),.85,dK);',no:'vec2 dn=(texture2D(uWn,wP.xz*.021+vec2(uT*.006,uT*.004)).xy-.5)*.6+(texture2D(uWn,wP.zx*.073-vec2(uT*.011,uT*.003)).xy-.5)*.55+(texture2D(uWn,wP.xz*.31+vec2(uT*.02)).xy-.5)*.32+(texture2D(uWn,wP.zx*.83-vec2(uT*.031,-uT*.02)).xy-.5)*.2*(1.-smoothstep(10.,60.,wL));dn*=mix(1.,.3,smoothstep(90.,900.,wL));dn+=dN*.55*(1.-smoothstep(60.,300.,wL));vec3 sN=normalize(vec3(dn.x,1.,dn.y)),sV=normalize(cameraPosition-wP),sR=reflect(-sV,sN);sR.y=sqrt(sR.y*sR.y+.002);sN=normalize(sV+normalize(sR));/* yansıma ufkun altına inmez */normal=normalize((viewMatrix*vec4(sN,0.)).xyz);',li:'reflectedLight.indirectSpecular*=mix(1.,.22,uNight);/* yansıma haritasındaki şehir ışıkları açık denizde görünmesin */'});
{const o=duz(3600,4200,denizM,-1980,-1.28,0,0);o.receiveShadow=false;o.name='deniz'}

/* ---------- bina cephesi ---------- */
export const cepheM=mal({vertexColors:true,roughness:.86},{u:{...cepD.u,tVitrin:DOKU.vitrin},vh:'attribute vec4 aP,aQ;attribute vec3 aT;varying vec2 vU;flat varying vec4 vP;flat varying vec4 vQ;flat varying vec3 vTr;',v:'vU=uv;vP=aP;vQ=aQ;vTr=aT;',
fh:cepD.h+`uniform sampler2D tVitrin;varying vec2 vU;flat varying vec4 vP;flat varying vec4 vQ;flat varying vec3 vTr;float fS=1.,fR=.86,fM=0.,fO=1.,fG=0.;vec3 fE=vec3(0.),fN=vec3(0.);
float kn(float d,float w,float a){return 1.-smoothstep(w-a,w+a,d);}
float rc(vec2 p,vec2 h,vec2 a){vec2 d=1.-smoothstep(h-a,h+a,abs(p));return d.x*d.y;}
float ofis=0.;
vec3 oda(vec2 o,vec2 d,vec2 hb,float s,vec3 li,float D){vec2 sg=vec2(d.x<0.?-1.:1.,d.y<0.?-1.:1.),td=(sg*hb-o)/(d+sg*1e-4);float t=min(min(td.x,td.y),D);vec3 p=vec3(o+d*t,t);
 vec3 dv=mix(vec3(.72,.6,.46),vec3(.42,.52,.6),h11(s+3.1));dv=mix(dv,vec3(.7,.42,.36),step(.8,h11(s+4.7)));vec3 c;
 if(t>=D-.001){c=dv;vec2 q=p.xy-vec2((h11(s+5.)-.5)*hb.x,.15);c=mix(c,.2+.7*vec3(h11(s+7.),h11(s+8.),h11(s+9.)),step(abs(q.x),.5)*step(abs(q.y),.34));c=mix(c,vec3(.2,.11,.06),step(p.y,-hb.y+.95)*step(abs(p.x-(h11(s+2.)-.5)*hb.x),.9));}
 else if(td.y<td.x){c=d.y>0.?vec3(.95):vec3(.3,.19,.11);if(ofis>.5){vec2 k=abs(fract(p.xz/vec2(1.5,1.2)+vec2(.5,.1))-.5);c=d.y>0.?mix(vec3(.2),vec3(1.9),step(k.x,.33)*step(k.y,.15)):vec3(.16,.17,.19);}}else c=dv*.72;
 vec3 lp=p-vec3(0.,hb.y*.75,D*.45);return c*li*(.3+1./(1.+.3*dot(lp,lp)));}
/* dükkân: arka duvar ve ön sergi vitrin sayfasından okunur. tp tür (0-7), lo piksel başına doku inceliği */
vec4 vit(vec2 u,float tp,float on,float lo){vec2 k=exp2(max(lo,0.))*vec2(.6/512.,.6/256.);u=clamp(vec2(u.x,1.-u.y),k,1.-k);return textureLod(tVitrin,(vec2(mod(tp,4.),floor(tp*.25)+on*2.)+u)*.25,max(lo,0.));}
vec3 dukkan(vec2 o,vec2 d,vec2 hb,float s,vec3 li,float tp,float lo){const float D=3.1;vec2 sg=vec2(d.x<0.?-1.:1.,d.y<0.?-1.:1.),td=(sg*hb-o)/(d+sg*1e-4);float t=min(min(td.x,td.y),D);vec3 p=vec3(o+d*t,t),c;bool ark=t>=D-.001;float yy=p.y+hb.y;
 if(!ark&&td.y<td.x){vec2 q=abs(fract(p.xz/vec2(1.2,1.5)+.5)-.5);c=d.y>0.?mix(vec3(.45),vec3(2.2),step(q.x,.3)*step(q.y,.09)):mix(vec3(.2,.13,.085),vec3(.3,.285,.26),step(.5,h11(s+23.)))*(.75+.25*step(q.x,.485)*step(q.y,.485));}
 else c=vit(vec2(ark?p.x/hb.x*.5+.5:sg.x*(.27-p.z/D*.25)+.5,yy/3.4),tp,0.,lo+.35).rgb*(ark?1.05:.62);
 vec3 lp=p-vec3(0.,hb.y*.7,D*.5);c*=li*(.34+.95/(1.+.22*dot(lp,lp)));
 // sarkıt lambalar 1,5 m derinde
 vec2 a=o+d*1.5;if(t>1.5&&h11(s+6.)>.35){float lx=fract(a.x/1.5+h11(s+4.))-.5,r=length(vec2(lx*1.5,a.y-hb.y*.5));c=mix(c,li*2.6,1.-smoothstep(.09,.12,r));c+=li*.3*exp(-r*r*7.);c=mix(c,vec3(.02),step(abs(lx*1.5),.012)*step(hb.y*.54,a.y));}
 // ön sergi yarım metre derinde, camın dibinden başlar
 vec2 b=o+d*.5;float yb=b.y+hb.y-.36;if(t>.5&&yb<2.3){if(yb<0.)c=vec3(.2,.15,.11)*li*.6;else{vec4 f=vit(vec2(b.x/hb.x*.5+.5,yb/2.3),tp,1.,lo);c=mix(c*(1.-.35*exp(-yb*3.)),f.rgb*li*(.95+.25*yb),f.a);}}
 return c;}
`,
alb:`vec3 wl=diffuseColor.rgb;float st=vQ.x;vec4 nz=texture2D(uNz,vU*.087+vQ.y);fO=mix(.74,1.,smoothstep(0.,7.,wP.y));
bool tug=vQ.w>.5;vec2 us=vU*.44+vQ.y*3.7;vec3 s1=vec3(1.),s2=s1,b1=s1;vec4 sn=vec4(.5),bn=sn;if(tug){b1=texture2D(tTugla,vU*.3333).rgb/${ORTA.tugla};bn=texture2D(tTuglaN,vU*.3333);}else{s1=texture2D(tSiva,us).rgb/${ORTA.siva};s2=texture2D(tSiva,us.yx*.27+.4).rgb/${ORTA.siva};sn=texture2D(tSivaN,us);}float uzk=1.-smoothstep(25.,120.,wL);
if(st<-.5){wl*=.66+.5*nz.g;wl*=s1*s2;wl*=1.-.35*(1.-smoothstep(.0,.05,abs(fract(vU.x/1.6)-.5)))*step(fract(vU.y/9.+vQ.y),2.);wl*=mix(1.,.62,smoothstep(.55,.75,texture2D(uNz,vU*.031).a));fN=vec3(sn.x-.5,0.,.5-sn.y)*.5*uzk;fR=.92;diffuseColor.rgb=wl;}
else{vec2 cs=vP.xy,fw=fwidth(vU),aa=fw*.7+1e-4,ce=floor(vU/cs),p=(fract(vU/cs)-.5)*cs;float sd=vQ.y*91.7+h21(ce+vQ.y*37.)*57.,hs=h21(ce*1.31+vQ.y*53.),uz=max(fw.x/cs.x,fw.y/cs.y),yk=1.-smoothstep(.1,.3,uz);
 vec3 Tn=normalize(vec3(nW.z,0.,-nW.x));vec3 ts=vec3(-dot(wV,Tn),-wV.y,max(-dot(wV,nW),.07));vec2 sl=-ts.xy/ts.z;vec3 su=vec3(dot(uSunD,Tn),uSunD.y,dot(uSunD,nW));vec2 sk=su.z>.03?su.xy/su.z:vec2(0.,40.);
 bool ser=st>.5&&st<2.5,cam=st>1.5&&st<2.5,duk=st>4.5,kem=st>3.5&&st<4.5,dec=st>2.5&&st<3.5;
 vec2 wh=.5*vP.zw*cs;float R=(cam?.03:duk?.35:st>.5&&st<1.5?.32:.2)*yk;vec2 pw=p-vec2(0.,cam?0.:duk?-.12:.05*cs.y);
 float m0,m1;vec2 q=pw+sl*R;if(ser){q.x=(fract((vU.x+sl.x*R)/cs.x)-.5)*cs.x;m0=kn(abs(pw.y),wh.y,aa.y);m1=kn(abs(q.y),wh.y,aa.y)*m0;}
 else{m0=rc(pw,wh,aa);m1=rc(q,wh,aa);if(kem){m0*=kn(length(vec2(pw.x,max(pw.y-wh.y+wh.x,0.))),wh.x,aa.x);m1*=kn(length(vec2(q.x,max(q.y-wh.y+wh.x,0.))),wh.x,aa.x);}m1*=m0;}
 // duvar
 wl*=.86+.26*nz.g;float ak=texture2D(uNz,vec2(vU.x*.19,vU.y*.011)+vQ.y).g,ak2=texture2D(uNz,vec2(vU.x*.83,vU.y*.021)+vQ.y*2.).a;
 if(tug){wl=mix(wl*b1*1.05,wl*b1.g*vec3(.95,1.02,1.08),.35);fN=Tn*(bn.x-.5)*.95+vec3(0.,(.5-bn.y)*.95,0.);wl*=mix(1.,.74+.42*ak,.6);}
 else{wl*=mix(vec3(1.),s1,1.2)*mix(vec3(1.),s2,.9);fN=Tn*(sn.x-.5)*.55+vec3(0.,(.5-sn.y)*.55,0.);wl*=mix(1.,.72+.46*ak,.62);
  // sıva çatlağı ve dökülmesi
  float cz=texture2D(uNz,vU*vec2(.083,.061)+vQ.y*5.).b;wl*=1.-.3*smoothstep(.6,.95,cz)*smoothstep(.5,.62,nz.a);}
 fN*=uzk;wl*=mix(vec3(.6,.57,.53),vec3(1.),smoothstep(0.,1.6+1.3*nz.a,wP.y));
 {float ya=pw.y+wh.y;wl*=1.-.34*yk*smoothstep(.42,.72,ak2)*smoothstep(-1.5,-.1,ya)*(1.-smoothstep(-.12,-.06,ya))*kn(abs(pw.x),wh.x*.96,.1);}
 if(!ser&&!duk){float c1=rc(pw,wh+.11,aa);if(kem)c1*=kn(length(vec2(pw.x,max(pw.y-wh.y+wh.x,0.))),wh.x+.11,aa.x);wl=mix(wl,vTr,c1*(1.-m0)*.8*yk);wl=mix(wl,vTr*1.05,rc(pw+vec2(0.,wh.y+.08),vec2(wh.x+.17,.06),aa)*yk);fS*=1.-.7*rc(pw+vec2(0.,wh.y+.24),vec2(wh.x+.15,.1),aa)*yk;}
 if(ser&&!cam)wl=mix(wl,vTr,kn(abs(abs(pw.y)-wh.y-.13),.09,aa.y)*.75*yk);
 float kc=kn(.5*cs.y-abs(p.y),.08,aa.y)*yk;if(!cam&&!duk)wl=mix(wl,vTr*.92,kc*.55);
 if(dec){float sy=pw.y-wh.y-.3;wl=mix(wl,vTr*1.08,rc(vec2(pw.x,sy),vec2(wh.x+.4,.075),aa)*yk);if(sy<-.05&&-sy<.42*sk.y&&abs(pw.x+sk.x*.2)<wh.x+.38&&su.z>.03)fS*=1.-.92*yk;wl=mix(wl,vTr,kn(abs(abs(p.y+.5*cs.y-.42)-.13),.035,aa.y)*.75*yk);}
 vec2 qs=q+sk*R;fS*=mix(1.,ser?kn(qs.y,wh.y,.04):rc(qs,wh,aa+.03),m0*yk);
 // çerçeve
 vec2 k=wh-abs(q);if(ser)k.x=.5*cs.x-abs(q.x);float cw=cam?.03:.05,fr=max(kn(k.x,cw,aa.x),kn(cam?.5*cs.y-abs(p.y):k.y,cw,aa.y));if(!cam)fr=max(fr,kn(abs(q.x),.028,aa.x));if(duk)fr=max(fr,kn(abs(q.y-wh.y*.52),.035,aa.y));fr*=yk;
 float g=m1*(1.-fr);wl=mix(wl,vTr*.62,m0-m1);wl=mix(wl,cam?vec3(.16,.17,.19):duk?vec3(.05,.045,.05):vTr*.9,m1*fr);
 // cam arkası
 float gc=smoothstep(hs*.7,hs*.7+.2,uNight),lit=duk?mix(.19,1.,uNight)*step(.12,h11(sd*1.9)):step(h11(sd*3.7),vQ.z)*gc;lit=mix(lit,duk?.7*uNight:vQ.z*uNight*.75,smoothstep(.22,.6,uz));
 vec3 sc=mix(vec3(1.35,.86,.44),vec3(.85,1.,1.25),step(.8,h11(sd*2.9)));
 float tp=0.;if(duk){// cephedeki dükkân sırasından bu camın türü
  float pk=max(-vQ.w,0.),c0=floor(pk/64.);pk-=c0*64.;float nn=floor(pk/8.),si=clamp(floor((ce.x-c0+.5)*nn/max(pk-nn*8.,1.)),0.,max(nn-1.,0.));tp=mod(floor(vQ.z/exp2(si*3.)),8.);sc=mix(vec3(1.25,.95,.62),vec3(.98,1.05,1.08),step(abs(tp-5.),.5));}
 vec3 li=mix(vec3(.12,.13,.145)*(1.-uNight*.92),sc*(duk?1.05:.45+1.15*h11(sd*4.3)),lit),ic;
 ofis=cam?1.:0.;if(uz<.16&&g>.004&&uKal>=0.)ic=duk?dukkan(q,sl,vec2(.5*cs.x,.5*cs.y-.1),floor(sd*7.),li,tp,log2(max(fw.x,fw.y)*111.+.001)-.5):oda(q,sl,vec2(.5*cs.x-.06,.5*cs.y-.1),floor(sd*7.),li,2.6+2.4*h11(sd*5.3));else ic=li*(duk?.25:.36);
 if(!cam&&!duk){float pr=h11(sd*7.1);float w=max(pr-.35,0.)*1.5*wh.x;vec3 pc=mix(vec3(.62,.56,.48),vec3(.5,.26,.22),step(.7,h11(sd*2.3)))*(.75+.25*sin(q.x*40.)*yk);ic=mix(ic,pc*(li*.75+.12*(1.-uNight)),step(wh.x-w,abs(q.x)));}
 if(cam){// ofis camı: kimi yarıya kadar inik jaluzi
  float jy=wh.y*(1.-1.8*max(h11(sd*7.1)-.35,0.));ic=mix(ic*.7,(li*.36+.1*(1.-uNight))*(.7+.3*step(.35,fract(q.y*10.))*yk),step(jy,q.y));}
 float F=.05+.95*pow(1.-clamp(-dot(wV,nW),0.,1.),5.);fE=ic*g*(1.-F)*(cam?.8:1.);
 vec3 gt=cam?diffuseColor.rgb*.75:duk?vec3(.075,.085,.095):vec3(.17,.2,.23);float sp=cam?kn(p.y+.5*cs.y,.85,aa.y):0.;wl=mix(wl,mix(gt,diffuseColor.rgb*.3,sp),g);fE*=1.-sp;fR=mix(tug?.84:.88,cam?mix(.045,.3,sp):.05,g);fM=g*(cam?.88:.62);fG=g*(1.-sp);
 fN=fN*(1.-m0)*(1.-kc*.6)+(Tn*(h11(sd*1.3)-.5)+vec3(0.,h11(sd*1.7)-.5,0.))*(cam?.035:.05)*g*yk;diffuseColor.rgb=wl;}`,
ro:'roughnessFactor=fR;',me:'metalnessFactor=fM;',no:'normal=normalize(normal+(viewMatrix*vec4(fN,0.)).xyz);',em:'totalEmissiveRadiance+=fE;',
li:`reflectedLight.directDiffuse*=fS;reflectedLight.directSpecular*=fS;reflectedLight.indirectDiffuse*=fO;if(fG>.02){// camda karşı sıranın yansıması: bina, pencere ızgarası, yol
 vec3 rd=reflect(wV,normalize(nW+fN));vec2 Tx=vec2(nW.z,-nW.x);float t=21./max(dot(rd.xz,nW.xz),.05);vec3 hp=wP+rd*t;float xk=dot(hp.xz,Tx),bi=floor(xk/15.5),bh=h11(bi+7.),tp=mix(10.,34.,bh*bh)+5.*h11(bi+2.),ic=(1.-smoothstep(-.4,.4,hp.y-tp))*(1.-smoothstep(300.,700.,t));
 vec3 bc=mix(vec3(.55,.45,.34),vec3(.4,.24,.17),step(.6,h11(bi+3.)));bc=mix(bc,vec3(.5,.52,.52),step(.8,h11(bi+5.)));vec2 pf=vec2(fract(xk/3.1),fract(hp.y/3.3));float bl=.03+t*.0012,pe=smoothstep(.4-bl,.4+bl,pf.x)*smoothstep(1.,1.-bl*2.,pf.x)*smoothstep(.36-bl,.36+bl,pf.y)*smoothstep(1.,1.-bl*2.,pf.y)*step(4.5,hp.y);bc*=.85+.3*texture2D(uNz,vec2(xk,hp.y)*.05).g;
 #if NUM_DIR_LIGHTS>0
 bc*=directionalLights[0].color*max(dot(-nW,uSunD),0.)*.32*smoothstep(-6.,6.,hp.y-tp*.35)+uMid*.42;
 #endif
 bc=mix(bc*mix(1.,.42,pe),vec3(1.3,.85,.45)*.5*pe*step(.55,h21(floor(vec2(xk/3.1,hp.y/3.3))))+bc*.3,uNight);bc=mix(uHor*.18,bc,smoothstep(-.5,.5,hp.y));
 vec3 Fr=material.specularColor+(1.-material.specularColor)*pow(1.-clamp(-dot(wV,nW),0.,1.),5.);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,bc*Fr,ic*fG);}
else{vec3 rd=reflect(wV,nW);reflectedLight.indirectSpecular*=mix(.3,1.,smoothstep(-.05,.5,rd.y+(wP.y-10.)/55.));}`});

const B=new Yigin({aP:4,aQ:4,aT:3}),TB=new Yigin(),D=new Yigin(),N=new Yigin();// cephe, tabela, düz parça, neon
export const duzParca=D,neon=N;
/* okul ve ev pencereleri: bina cephesinin malzemesiyle (oda derinliği, perde, cam yansıması); yon: -1 → -z'ye, 1 → +z'ye bakar; q verilirse camın baktığı açı (rad) */
const PC=new Yigin({aP:4,aQ:4,aT:3});let pn=0;
export function pencere(x,y,z,w,h,yon,C='#f4efe6',lit=.9,q=yon<0?PI:0){const s=Math.sin(q),k=Math.cos(q),X=k*w/2,Z=-s*w/2,c=y-h/2,d=y+h/2;PC.dort([x-X,c,z-Z],[x+X,c,z+Z],[x+X,d,z+Z],[x-X,d,z-Z],[s,0,k],renk(C),{aP:[w,h,1,1],aQ:[0,(pn++*.377+.13)%1,lit,0],aT:renk(C)},[0,0,w,0,w,h,0,h])}
/* tabela no → vitrin türü: 0 kafe 1 fırın 2 kitap 3 oyuncak 4 çiçek 5 eczane 6 giyim/spor/müzik 7 market */
const TUR=[0,1,2,3,1,4,7,6,0,7,0,6,6,5,5,1,0,6,5,0,1,2,3,0];
/* tabelalardan önce: her yüzün dükkân türleri (sekizlik basamaklar) ve sayısı; dukkanlar() ile aynı sırada sayar */
const dukSira=(w,d,yon)=>{const m={};let q=ts;for(const [nx,nz] of yon){const n=Math.max(1,Math.round((nx?d:w)/6.5));let z=0;for(let i=0;i<n;i++)z+=TUR[(q++*7)%24]*8**i;m[nx+','+nz]=[z,n]}return m};
const DZ={aP:[1,1,0,0],aQ:[-1,0,0,0],aT:[1,1,1]},yuk=[];// yuk: uzak gölge için kütlelerin kutuları
/* pencereli kütle: köşeleri yuvarlatılabilir */
function kutle(o){const {x,z,w,d,y0,y1,C,Tr}=o,r=o.r||0,_=yuk.push([x-w/2,z-d/2,x+w/2,z+d/2,y1]),c=renk(C),tr=renk(Tr||'#ffffff'),ch=(y1-y0)/Math.max(1,Math.round((y1-y0)/(o.ch||3.3))),sd=rnd();const ust=[];
  const yz=[[1,0,1,-1,1,1,1],[0,-1,1,1,1,1,-1],[-1,0,-1,1,-1,-1,-1],[0,1,-1,-1,-1,-1,1]];let us=0;
  let dq=0;const dik=(ax,az,bx,bz,na,nb,cw,u0,u1)=>{const E={aP:[cw,ch,o.ww,o.wh],aQ:[o.st,sd,dq?dq[0]:o.lit??.5,dq?dq[1]:o.tug?1:0],aT:tr},h=y1-y0;const q=[[ax,y0,az,na,u0,0],[bx,y0,bz,nb,u1,0],[bx,y1,bz,nb,u1,h],[ax,y0,az,na,u0,0],[bx,y1,bz,nb,u1,h],[ax,y1,az,na,u0,h]];for(const v of q)B.uc(v[0],v[1],v[2],v[3],v[4],v[5],c,E)};
  for(const [dx,dz,sx,ex,sz,ez] of yz){// yüz: a→b
    const nx=-dz?dz===-1?1:-1:0,nz=dx;const N3=[nx,0,nz];const L=(dx?w:d)-2*r;const ax=x+(dx?-dx*(w/2-r):nx*w/2),az=z+(dz?-dz*(d/2-r):nz*d/2),bx=x+(dx?dx*(w/2-r):nx*w/2),bz=z+(dz?dz*(d/2-r):nz*d/2);
    if(L>.5){const cw=L/Math.max(1,Math.round(L/o.cw));us=Math.ceil(us/cw)*cw;if(o.duk){const q=o.duk[nx+','+nz];dq=q?[q[0],-(Math.round(us/cw)*64+q[1]*8+Math.round(L/cw))]:[0,0]}dik(ax,az,bx,bz,N3,N3,cw,us,us+L);us+=L}ust.push([ax,az],[bx,bz]);
    if(r>0){const cx=bx-nx*r,cz=bz-nz*r,A=PI/2*r,cw=A/Math.max(1,Math.round(A/o.cw));us=Math.ceil(us/cw)*cw;const n=6;for(let i=0;i<n;i++){const f=t=>{const a=t/n*PI/2;return[nx*Math.cos(a)+dx*Math.sin(a),0,nz*Math.cos(a)+dz*Math.sin(a)]},p=f(i),q=f(i+1);dik(cx+p[0]*r,cz+p[2]*r,cx+q[0]*r,cz+q[2]*r,p,q,cw,us+A*i/n,us+A*(i+1)/n);if(i)ust.push([cx+p[0]*r,cz+p[2]*r])}us+=A}}
  const g=renk(o.cati||'#8b8580');for(let i=0;i<ust.length;i++){const a=ust[i],b=ust[(i+1)%ust.length];B.uc(x,y1,z,[0,1,0],x,z,g,DZ);B.uc(a[0],y1,a[1],[0,1,0],a[0],a[1],g,DZ);B.uc(b[0],y1,b[1],[0,1,0],b[0],b[1],g,DZ)}
  return ust}
/* çevre şeridi (korniş ya da neon) */
function serit(Y,ust,x,z,y,h,cik,C,ic=0){const c=typeof C==='string'?renk(C):C,n=ust.length,O=ust.map(([a,b])=>{const dx=a-x,dz=b-z,m=Math.hypot(dx,dz);return[a+Math.sign(dx)*cik,b+Math.sign(dz)*cik,dx/m,dz/m]});
  for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],nx=-(b[1]-a[1]),nz=b[0]-a[0],m=Math.hypot(nx,nz)||1,N3=[-(-(b[1]-a[1]))/m*-1,0,nz/m];const nn=[N3[0],0,N3[2]];
    Y.dort([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],nn,c);if(!ic){Y.dort([a[0],y+h,a[1]],[b[0],y+h,b[1]],[ust[(i+1)%n][0],y+h,ust[(i+1)%n][1]],[ust[i][0],y+h,ust[i][1]],[0,1,0],c);Y.dort([ust[i][0],y,ust[i][1]],[ust[(i+1)%n][0],y,ust[(i+1)%n][1]],[b[0],y,b[1]],[a[0],y,a[1]],[0,-1,0],c)}}}

/* tabelalar: tek dokuda 24 dükkân */
export const DUKKAN=['KAFE','FIRIN','KİTAPÇI','OYUNCAK','DONDURMA','ÇİÇEKÇİ','MARKET','SİNEMA','PİZZA','BALIKÇI','KUMPİR','MÜZİK','SPOR','BERBER','ECZANE','WAFFLE','SAHİL KAFE','BİSİKLET','GÖZLÜK','LOKANTA','PASTANE','KIRTASİYE','PETSHOP','ÇAY EVİ'];
const NE=['#ff4f8b','#25e0d0','#ffb52e','#9a86ff','#ff6a3d','#4fd1ff','#7dff9b','#ff5fd2'];
const FO=['800 84px "Barlow Condensed",sans-serif','400 74px Pacifico,cursive','700 66px Barlow,sans-serif'];
const tabC=e=>cvs(2048,1024,x=>{x.fillStyle='#000';x.fillRect(0,0,2048,1024);DUKKAN.forEach((n,i)=>{const a=(i%4)*512,b=Math.floor(i/4)*170,k=NE[i%8],ko=i%3===1;if(!e){x.fillStyle=ko?'#f2ead9':['#1d1826','#23302f','#3a1c22','#1b2440'][i%4];x.fillRect(a+2,b+2,508,166)}
  x.font=FO[i%3];x.textAlign='center';x.textBaseline='middle';if(e){x.shadowColor=k;x.shadowBlur=26;x.fillStyle=k;x.globalAlpha=ko?.55:1;x.fillText(n,a+256,b+90,470);x.shadowBlur=0;x.globalAlpha=1;if(!ko){x.strokeStyle='#fff';x.globalAlpha=.55;x.lineWidth=2;x.strokeText(n,a+256,b+90,470);x.globalAlpha=1}}else{x.fillStyle=ko?'#7c2331':k;x.fillText(n,a+256,b+90,470)}})});
const tabM=mal({roughness:.5,emissive:'#fff'},{em:'totalEmissiveRadiance*=mix(.35,2.6,uNight);'});
export async function yazilar(){tabM.map=tex(tabC(0));tabM.emissiveMap=tex(tabC(1));tabM.needsUpdate=true}
await Promise.all(['800 84px "Barlow Condensed"','400 74px Pacifico','700 66px Barlow'].map(f=>document.fonts?.load(f,'KİŞĞÖÜÇ').catch(()=>{})));await yazilar();

const tente=(ax,az,bx,bz,nx,nz,y,C)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(4,Math.round(L/.55)),a=renk(C),b=renk('#f6f1e6'),dx=(bx-ax)/n,dz=(bz-az)/n,ck=1.5,ds=.75;for(let i=0;i<n;i++){const c=i%2?a:b,x0=ax+dx*i,z0=az+dz*i,x1=x0+dx,z1=z0+dz,m=Math.hypot(ck,ds),N3=[nx*ds/m,ck/m,nz*ds/m];
  const p=[x0+nx*ck,y-ds,z0+nz*ck],q=[x1+nx*ck,y-ds,z1+nz*ck],r=[x1,y,z1],s=[x0,y,z0];D.dort(p,q,r,s,N3,c);D.dort(s,r,q,p,[-N3[0],-N3[1],-N3[2]],c.map(k=>k*.5));D.dort([p[0],p[1]-.28,p[2]],[q[0],q[1]-.28,q[2]],q,p,[nx,0,nz],c)}};
let ts=0;
function dukkanlar(x,z,w,d,yon,y=3.55){// zemin kattaki tabela ve tenteler
  for(const [nx,nz] of yon){const L=nx?d:w,n=Math.max(1,Math.round(L/6.5)),g=L/n;for(let i=0;i<n;i++){const o=-L/2+g*(i+.5),px=x+(nx?nx*(w/2+.13):0)+(nz?o*nz:0),pz=z+(nz?nz*(d/2+.13):0)+(nx?-o*nx:0),k=(ts++*7)%24,tx=nz?nz:0,tz=nx?-nx:0,h=Math.min(1.12,g*.27),b=Math.min(g*.47,h*1.52);
    const a=[px-tx*b,y,pz-tz*b],e=[px+tx*b,y,pz+tz*b],u0=(k%4)/4,v1=1-Math.floor(k/4)*170/1024,v0=v1-170/1024;TB.dort(a,e,[e[0],y+h,e[2]],[a[0],y+h,a[2]],[nx,0,nz],[1,1,1],null,[u0,v0,u0+.25,v0,u0+.25,v1,u0,v1]);D.kutu(px-nx*.08,y+h/2,pz-nz*.08,nx?.14:b*2+.14,h+.14,nz?.14:b*2+.14,'#1b1820');
    isikKoy(px+nx*2.4,pz+nz*2.4,6.5,k%3===1?'#ffc27a':NE[k%8],.34);isikKoy(px+nx*2.8,pz+nz*2.8,6,'#ffb36b',.55);if(rnd()<.5)tente(px-tx*g*.44+nx*.0,pz-tz*g*.44,px+tx*g*.44,pz+tz*g*.44,nx,nz,y-.02,pick(['#c8313a','#1f7a6d','#2b57a8','#d98a1f','#8a2f6b']))}}}

/* balkonlar tek geometriyle çoğaltılır */
const balk=[];
const RK={apt:['#e6dccd','#d7bfa6','#c4a083','#e5e0d6','#b4bdbf','#d2a386','#eadcbd','#cfd6cf','#b98f7e'],deco:['#f5c3bd','#b9e2d8','#f7e0ab','#c5dcf2','#f3b29d','#e4cdea','#fbeedb','#ffd0a8'],cam:['#a9cfe0','#86adc4','#d2b98f','#94bfae','#b7bfd6'],tug:['#96594a','#80493e','#a97a64']};
export const cati=[],damEsya=[];// tabela asılabilecek yerler; çatıdaki kutular: x,z,yarı en,yarı boy,üst
/* cephe ve çatı ayrıntıları: hepsi düz parça yığınına eklenir (ek çizim çağrısı yok). Kendi rastgele sırası var ki şehrin düzeni değişmesin */
let sd2=77123;const r2=()=>(sd2=(sd2*16807)%2147483647)/2147483647,q2=(a,b)=>a+r2()*(b-a),s2=a=>a[Math.floor(r2()*a.length)];
const klima=(Y,x,y,z,ry,k=1)=>{// dış ünite: gövde, koyu ızgara, ayaklar
  const c=Math.cos(ry),s=Math.sin(ry),P=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c];let p=P(0,.3*k,.17*k);Y.kutu(...p,.84*k,.58*k,.32*k,'#d3d1ca',ry);const g=new T.CircleGeometry(.22*k,10);p=P(-.14*k,.3*k,.336*k);Y.geo(g,'#33363a',...p,ry);p=P(.28*k,.3*k,.336*k);Y.geo(new T.PlaneGeometry(.14*k,.42*k),'#8b8c89',...p,ry);for(const a of[-.3,.3]){p=P(a*k,-.02,.12*k);Y.kutu(...p,.05*k,.05,.36*k,'#5b5d5f',ry)}};
const anten=(x,y,z)=>{const h=q2(1.6,3.4),g=()=>'#6f7276';D.kutu(x,y+h/2,z,.045,h,.045,g());for(let i=0;i<4;i++)D.kutu(x,y+h-.15-i*.22,z,.9-i*.16,.03,.03,g(),.6)};
const canak=(x,y,z,ry)=>{const g=new T.SphereGeometry(.5,10,4,0,PI*2,0,.85);g.rotateX(PI/2-.5);D.geo(g,'#d9d8d2',x,y+.75,z,ry);const b=new T.SphereGeometry(.5,10,4,0,PI*2,0,.85);b.index.array.reverse();b.rotateX(PI/2-.5);D.geo(b,'#a9a8a4',x,y+.75,z,ry);D.kutu(x,y+.3,z,.05,.65,.05,'#77797b')};
function ayrinti(x,z,w,d,h,yon,tip,cw,o={}){
  for(const [nx,nz] of yon){const L=nx?d:w,ry=nx?nx*PI/2:nz>0?0:PI,yer=(a,c)=>[x+(nx?nx*(w/2+c):a*nz),z+(nz?nz*(d/2+c):-a*nx)];
    // yağmur borusu
    if(tip!=='cam'){const c=s2(['#8d8a84','#5c5a57','#c9c3b7','#7b6a5a']),[a,b]=yer(L/2-.3,.09);D.kutu(a,h/2+2.3,b,.12,h-4.7,.12,c);for(let y=6;y<h;y+=3.3)D.kutu(a,y,b,.2,.07,.2,c)}
    // klimalar: balkonsuz cephelerde pencere arası
    if(cw&&!o.balkon){const n=Math.round(L/cw),k=Math.round((h-4.5)/3.3);for(let i=1;i<n;i++)for(let q=0;q<k;q++)if(r2()<(o.serit?.07:.11)){const [a,b]=yer(-L/2+cw*i,.02);klima(D,a,4.5+q*3.3+(o.serit?.02:.5),b,ry)}}
    // çıkma tabela: cepheye dik, 3,4 metreden yüksekte
    if(L>9&&r2()<.75){const t=Math.floor(r2()*24),u0=(t%4)/4,v1=1-Math.floor(t/4)*170/1024,v0=v1-170/1024,[a,b]=yer(q2(-.38,.38)*L,.35),[e,f]=[a+nx*1.75,b+nz*1.75],y=tip==='cam'?6.4:4.85,H=.58,tx=nx?0:.06,tz=nx?.06:0;
      for(const g of[1,-1]){const n=[tx?g:0,0,tz?g:0],X=tx*g,Z=tz*g,on=-nz*n[0]+nx*n[2]>0,p=on?[a,b]:[e,f],q=on?[e,f]:[a,b];TB.dort([p[0]+X,y,p[1]+Z],[q[0]+X,y,q[1]+Z],[q[0]+X,y+H,q[1]+Z],[p[0]+X,y+H,p[1]+Z],n,[1,1,1],null,[u0,v0,u0+.25,v0,u0+.25,v1,u0,v1])}
      D.kutu((a+e)/2,y+H/2,(b+f)/2,nx?1.83:.1,H+.08,nx?.1:1.83,'#1b1820');D.kutu(a-nx*.2,y+H*.5,b-nz*.2,nx?.4:.05,.05,nx?.05:.4,'#33333a')}
    // çatı kenarında anten ve çanak: sokaktan görünür
    if(tip!=='cam'&&r2()<.55){const [a,b]=yer(q2(-.4,.4)*L,-1.3);r2()<.55?anten(a,h+.5,b):canak(a,h+.5,b,ry)}}
  // çatı: klima grupları, havalandırma, boru
  if(tip!=='deco'){const n=tip==='cam'?0:2+Math.floor(r2()*3);for(let i=0;i<n;i++){const a=x+q2(-w*.36,w*.36),b=z+q2(-d*.36,d*.36);if(damEsya.some(e=>Math.abs(e[0]-a)<e[2]+1&&Math.abs(e[1]-b)<e[3]+1))continue;if(r2()<.6){klima(D,a,h+.08,b,r2()<.5?0:PI/2,1.35);damEsya.push([a,b,.7,.7,h+1])}else{D.geo(cy(.16,.16,.9,8),'#9a9c9b',a,h+.4,b);D.geo(cy(.3,.3,.2,8),'#7e8180',a,h+.95,b);damEsya.push([a,b,.4,.4,h+1.1])}}}
}
function bina(x,z,w,d,h,yon,tip){const y0=KY,kose=yon.length>1;h=Math.max(h,8);let ust,kcw=0,bk=0,srt=0;
  if(tip==='cam'){const C=pick(RK.cam),l=rr(.25,.5);kutle({x,z,w,d,y0,y1:6,C:'#3b3a40',Tr:'#c9c4ba',cw:4.5,ch:5.8,ww:.92,wh:.84,st:5,duk:dukSira(w,d,yon)});dukkanlar(x,z,w,d,yon,4.95);
    let y=6,W=w,Dd=d,n=h>55?3:2;for(let i=0;i<n;i++){const H=i===n-1?h:y+(h-y)*rr(.5,.7);ust=kutle({x,z,w:W,d:Dd,y0:y,y1:H,C,Tr:'#d9d5cc',cw:rr(1.5,2.2),ch:3.5,ww:1,wh:.98,st:2,lit:l,r:i&&rnd()<.4?2:0});serit(D,ust,x,z,H-.02,.5,.18,'#c9c6bf');if(i===n-1||rnd()<.6)serit(N,ust,x,z,H+.55,.14,.22,pick(NE),1);y=H;W*=rr(.72,.88);Dd*=rr(.72,.88)}
    D.kutu(x,h+1.6,z,W*.5,3.2,Dd*.5,'#a9a49d');damEsya.push([x,z,W*.25,Dd*.25,h+3.2]);if(h>45){D.geo(cy(.12,.3,14,6),'#8a8a90',x,h+9,z);N.geo(new T.SphereGeometry(.45,8,6),'#ff2a2a',x,h+16,z)}
    for(const [sx,sz] of[[1,1],[-1,-1]])if(rnd()<.35)N.kutu(x+sx*(w/2+.06),6+(h*.5-6)/2,z+sz*(d/2+.06),.16,h*.5-6,.16,pick(NE))}
  else if(tip==='deco'){const C=pick(RK.deco),r=Math.min(w,d)*.18,nc=pick(NE),k=Math.max(2,Math.round((h-4.6)/3.4)),H=4.6+k*3.4;ust=kutle({x,z,w:w-.3,d:d-.3,y0,y1:4.6,C:'#fff4e4',Tr:'#ffffff',cw:3.4,ch:4.4,ww:.8,wh:.76,st:5,r,duk:dukSira(w,d,yon)});dukkanlar(x,z,w,d,yon,3.75);
    ust=kutle({x,z,w,d,y0:4.6,y1:H,C,Tr:'#fffaf0',cw:3.3,ch:3.4,ww:.56,wh:.46,st:3,lit:.55,r});serit(D,ust,x,z,4.5,.35,.75,'#fffaf0');serit(N,ust,x,z,4.62,.1,.8,nc,1);serit(D,ust,x,z,H-.05,.7,.2,'#fffaf0');serit(N,ust,x,z,H+.7,.12,.25,nc,1);if(k>3)serit(N,ust,x,z,4.6+3.4*(k-1)-.06,.09,.07,nc,1);
    const [nx,nz]=yon[0],px=x+nx*(w/2),pz=z+nz*(d/2);D.kutu(px+nx*.2,H*.5+3.4,pz+nz*.2,nx?1.5:.7,H*.92,nz?1.5:.7,'#fffaf0');for(const s of[-1,1])N.kutu(px+nx*.5+(nz?s*.42:0),H*.5+3.4,pz+nz*.5+(nx?s*.42:0),nx?1:.09,H*.86,nz?1:.09,nc);
    kutle({x:x-nx*w*.12,z:z-nz*d*.12,w:w*.5,d:d*.5,y0:H,y1:H+2.8,C,Tr:'#fffaf0',cw:3,ch:2.8,ww:.4,wh:.4,st:3,lit:.4});damEsya.push([x-nx*w*.12,z-nz*d*.12,w*.25,d*.25,H+2.8]);isikKoy(px+nx*4,pz+nz*4,10,nc,.5)}
  else{const tug=tip==='tug',kl=tip==='klasik',C=pick(tug?RK.tug:RK.apt),Tr=tug?'#e9dcc6':pick(['#fbf7ef','#f3ece0','#efe6d8','#5d5550']),k=Math.max(2,Math.round((h-4.5)/3.3)),H=4.5+k*3.3,st=kl||tug&&rnd()<.5?4:rnd()<.3&&!tug?1:0;
    kutle({x,z,w,d,y0,y1:4.5,C:tug?'#6d5a4e':pick(['#4a4348','#d9cfc0','#5b4a42','#2f3a3f']),Tr:'#d9d2c6',cw:4.6,ch:4.35,ww:.86,wh:.7,st:5,duk:dukSira(w,d,yon)});dukkanlar(x,z,w,d,yon);
    ust=kutle({x,z,w,d,y0:4.5,y1:H,C,Tr,cw:(kcw=st===1?2.6:rr(2.9,3.6)),ch:3.3,ww:st===1?1:rr(.42,.56),wh:st===1?.5:st===4?.62:.52,st,lit:.5,tug});serit(D,ust,x,z,4.4,.32,.28,Tr);serit(D,ust,x,z,H-.1,.75,kl?.55:.25,Tr);serit(D,ust,x,z,H-.42,.34,kl?.3:.12,Tr);
    srt=st===1;if(st===0&&!tug||kl&&rnd()<.4){bk=1;for(const [nx,nz] of yon){const L=nx?d:w,cw=L/Math.max(1,Math.round(L/3.6)),n=Math.round(L/cw);for(let i=0;i<n;i++){if((i+n)%2&&n>2)continue;const o=-L/2+cw*(i+.5);for(let q=0;q<k;q++)balk.push([x+(nx?nx*(w/2+.62):o*nz),4.5+q*3.3+.42,z+(nz?nz*(d/2+.62):-o*nx),nx?nx*PI/2:nz>0?0:PI])}}}
    for(let i=0;i<4;i++){const q=[x+rr(-w*.35,w*.35),H+rr(.5,1),z+rr(-d*.35,d*.35),rr(1,2.6),rr(1,2),rr(1,2.4),pick(['#a7a29b','#c5c0b8','#8f9698'])];D.kutu(...q);damEsya.push([q[0],q[2],q[3]/2,q[5]/2,q[1]+q[4]/2])}
    if(rnd()<.5){const a=x+rr(-w*.3,w*.3),b=z+rr(-d*.3,d*.3);D.geo(cy(1.1,1.1,2.2,12),'#8a5a3c',a,H+2.3,b);damEsya.push([a,b,1.35,1.35,H+4.3]);D.geo(new T.ConeGeometry(1.35,.9,12),'#5d4334',a,H+3.8,b);for(const [q,s] of[[1,1],[-1,1],[1,-1],[-1,-1]])D.kutu(a+q*.7,H+.7,b+s*.7,.12,1.4,.12,'#5a5048')}h=H}
  ayrinti(x,z,w,d,h,yon,tip,kcw,{balkon:bk,serit:srt});if(kose)cati.push({x,z,w,d,h,yon});engel(x,z,w,d,h);return h}

/* mahalleler */
tohum(4242);
for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(OZEL[i+','+j])continue;const X=BC[i],Z=BC[j],q=22.6,a=rr(13,17.5),b=rr(13,17.5),c=rr(13,17.5),e=rr(13,17.5),xs=[-q,-q+a,q-b,q],zs=[-q,-q+c,q-e,q],mr=1-Math.hypot(X-36,Z+40)/190;
  for(let u=0;u<3;u++)for(let v=0;v<3;v++){if(u===1&&v===1){if(mr>.45)bina(X,Z,16,16,rr(60,96)*Math.min(1,mr+.25),[],'cam');continue}
    const w=xs[u+1]-xs[u]-.05,d=zs[v+1]-zs[v]-.05,yon=[];if(u===0)yon.push([-1,0]);if(u===2)yon.push([1,0]);if(v===0)yon.push([0,-1]);if(v===2)yon.push([0,1]);
    let h=rr(13,24)+Math.max(0,mr)*rr(4,42),tip=pick(['apt','apt','apt','klasik','tug','apt']);if(i===0){tip=u===0?'deco':pick(['apt','deco','klasik']);h=u===0?rr(14,25):rr(16,30)}else if(h>38||mr>.62&&rnd()<.4){tip='cam';h=Math.max(h,34)}
    bina(X+(xs[u]+xs[u+1])/2,Z+(zs[v]+zs[v+1])/2,w,d,h,yon,tip)}}
// sokağı bir yandan öbürüne geçen teller
{const dolu=(i,j)=>i>=0&&j>=0&&i<5&&j<5&&!OZEL[i+','+j],tel=(a,b)=>{const n=7,sa=q2(.5,1.1);let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sa*4*t*(1-t),lerp(a[2],b[2],t)];D.cizgi(p,q,.035,.035,'#26262a');p=q}};
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(!dolu(i,j))continue;for(const [a,b] of[[1,0],[0,1]])if(dolu(i+a,j+b)&&r2()<.8)for(let k=0;k<1+(r2()<.5);k++){const o=q2(-17,17),y=q2(9.2,11.6),y2=q2(9.2,11.6),X=BC[i],Z=BC[j];a?tel([X+22.6,y,Z+o],[X+49.4,y2,Z+o+q2(-3,3)]):tel([X+o,y,Z+22.6],[X+o+q2(-3,3),y2,Z+49.4])}}}
// dış halka: yolun karşı yakası ve arkadaki siluet
for(const s of[-1,1])for(let x=-186;x<196;){const w=rr(15,24);bina(x+w/2,s*(196.6+9),w-.3,18,rr(13,34),[[0,-s]],pick(['apt','klasik','tug','apt','deco']));x+=w}
/* doğu sırasında iki geçit açıktır: kır yolları (kir.js) buradan çıkar */
for(const [a,b] of[[-196,-119],[-97,97],[119,196]])for(let z=a;z<b-.5;){let w=rr(15,24);const k=b-z;if(k<w+14)w=k<28?k:k/2;bina(196.6+9,z+w/2,18,w-.3,rr(14,42),[[-1,0]],pick(['apt','klasik','tug','cam']));z+=w}
/* kule: gövde, daralan üst bölüm, tepe katı ve anten. tp: üst bölüm olasılığı */
const kule=(o,tp)=>{const h=o.y1-o.y0,k=r2()<tp&&h>34?q2(.62,.84):1,g=q2(.62,.82);kutle({...o,y1:o.y0+h*k});let w=o.w,d=o.d,y=o.y0+h*k;if(k<1){w*=g;d*=r2()<.5?g:q2(.7,.95);kutle({...o,w,d,y0:y,y1:y=o.y1});if(h>90&&r2()<.6){w*=.66;d*=.66;kutle({...o,w,d,y0:y,y1:y+=h*q2(.08,.18)})}}
 const t={x:o.x,z:o.z,C:'#9a9791',cw:9,ch:9,ww:0,wh:0,st:-1};kutle({...t,w:w*.5,d:d*.5,y0:y,y1:y+=q2(2.5,5)});if(h>60&&r2()<.55)kutle({...t,C:'#7f8388',w:o.w*.035+.5,d:o.w*.035+.5,y0:y,y1:y+h*q2(.14,.3)})};
{const arka=(x,z,h)=>x>205?0:kule({x,z,w:rr(20,34),d:rr(20,34),y0:0,y1:h,C:pick([...RK.apt,...RK.cam]),Tr:'#e9e4da',cw:rr(2.4,3.6),ch:3.6,ww:rr(.5,1),wh:.6,st:pick([0,1,2,2]),lit:.45},.75);
 for(let i=0;i<46;i++){arka(rr(-150,330),-rr(250,420),rr(26,95));arka(rr(-150,330),rr(250,420),rr(22,70));arka(rr(250,430),rr(-260,260),rr(28,105))}
 // körfezin karşı yakası
 for(let i=0;i<90;i++){const a=i<45?rr(2.05,2.62):rr(3.66,4.2),R=rr(1050,1400),h=rr(30,190)*(rnd()<.3?1.4:.8);kule({x:Math.cos(a)*R,z:Math.sin(a)*R,w:rr(26,58),d:rr(26,58),y0:-2,y1:h*1.12,C:pick([...RK.cam,'#8fa3b5','#c9c4bb','#b7a596','#7f97ab']),Tr:'#ddd',cw:rr(3.8,5.2),ch:rr(4,5.2),ww:.72,wh:.6,st:pick([0,1,2,2,0]),lit:.5},.8)}}
// tepeler
{const hs=new Yigin();for(let i=0;i<34;i++){const a=rr(-1.45,1.45),d=rr(720,1150),R=rr(150,330),g=new T.ConeGeometry(R,rr(70,210),18,6,true),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),n=1+.16*Math.sin(x*.05+i)+.13*Math.cos(z*.06+y*.03+i*2);p.setXYZ(k,x*n,y*(1-.1*Math.sin(x*.04+z*.03)),z*n)}g.computeVertexNormals();{const D=Math.max(d,Math.abs(a)<.75?1180+R*.9:d);hs.geo(g,pick(['#4f6b45','#5c7349','#66784f']),Math.cos(a)*D,20,Math.sin(a)*D)}}hs.yap(mal({vertexColors:true,roughness:1}),{golge:0,al:0})}
B.yap(cepheM,{par:72});TB.yap(tabM,{golge:0,par:144});
{const g=new Yigin();g.kutu(0,-.06,0,2.7,.14,1.25,'#efe9df');g.kutu(0,.26,.6,2.7,.52,.04,'#e4dfd6');for(const s of[-1,1])g.kutu(s*1.33,.26,0,.04,.52,1.22,'#e4dfd6');
 cogalt(g.yapGeo(),mal({vertexColors:true,roughness:.6},{vh:'varying vec3 vL;',v:'vL=position;',fh:'varying vec3 vL;',alb:'if(vL.y>.02&&vL.y<.46){float x=(abs(vL.z)>.57?vL.x:vL.z)*7.5,w=fwidth(x);float b=smoothstep(.2-w,.2+w,abs(fract(x)-.5));diffuseColor.rgb*=mix(1.,.16,mix(b,.6,smoothstep(.2,.8,w)));}'}),balk,{par:144})}
/* aynı parçayı çok yere koy: [x,y,z,dönüş,ölçek,renk] */
export function cogalt(g,m,L,o={}){if(!L.length)return;if(o.par){const H={};L.forEach((a,i)=>{const k=Math.floor((a[0]+252)/o.par)+','+Math.floor((a[2]+252)/o.par);(H[k]=H[k]||[]).push(a)});for(const k in H){const q=cogalt(g,m,H[k],{...o,par:0});q.frustumCulled=true;q.matrixAutoUpdate=false}return}const q=new T.InstancedMesh(g,m,L.length),t=new T.Object3D;L.forEach((a,i)=>{t.position.set(a[0],a[1],a[2]);t.rotation.set(0,a[3]||0,0);t.scale.setScalar(a[4]||1);t.updateMatrix();q.setMatrixAt(i,t.matrix);if(a[5])q.setColorAt(i,cc.set(a[5]))});q.castShadow=o.golge!==0;q.receiveShadow=o.al!==0;q.frustumCulled=false;q.layers.set(o.kat??0);sc.add(q);return q}

/* ---------- ışık haritası: RGB gece ışığı, A köşe karartması ---------- */
export function isikDoku(isiklar,kutular,cx=0,cz=0,LW=480,N=1024){const s=N/LW,a=new Float32Array(N*N*3),k=new Float32Array(N*N);
  for(const [x0,z0,r,c,g] of isiklar){const x=x0-cx,z=z0-cz,X=(x+LW/2)*s,Z=(z+LW/2)*s,R=r*s;for(let j=Math.max(0,Math.floor(Z-R));j<=Math.min(N-1,Z+R);j++)for(let i=Math.max(0,Math.floor(X-R));i<=Math.min(N-1,X+R);i++){const d=((i-X)**2+(j-Z)**2)/(R*R);if(d<1){const f=g*(1-d)*(1-d),q=(j*N+i)*3;a[q]+=(c.r*.78+.2)*f;a[q+1]+=(c.g*.8+.15)*f;a[q+2]+=(c.b*.8+.11)*f}}}
  for(const b of kutular)if(b[4]>3)for(let j=Math.max(0,Math.round((b[1]-cz+LW/2)*s));j<Math.min(N,(b[3]-cz+LW/2)*s);j++)for(let i=Math.max(0,Math.round((b[0]-cx+LW/2)*s));i<Math.min(N,(b[2]-cx+LW/2)*s);i++)k[j*N+i]=1;
  const bul=(src,r,n)=>{let A=src.slice(),Bf=new Float32Array(N*N);for(let t=0;t<n;t++){for(let j=0;j<N;j++){let q=0;for(let i=-r;i<=r;i++)q+=A[j*N+clamp(i,0,N-1)];for(let i=0;i<N;i++){Bf[j*N+i]=q/(2*r+1);q+=A[j*N+Math.min(N-1,i+r+1)]-A[j*N+Math.max(0,i-r)]}}[A,Bf]=[Bf,A];for(let i=0;i<N;i++){let q=0;for(let j=-r;j<=r;j++)q+=A[clamp(j,0,N-1)*N+i];for(let j=0;j<N;j++){Bf[j*N+i]=q/(2*r+1);q+=A[Math.min(N-1,j+r+1)*N+i]-A[Math.max(0,j-r)*N+i]}}[A,Bf]=[Bf,A]}return A};
  const y=bul(k,2,2),g=bul(k,11,2),d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const o=a[i*3]*.3+a[i*3+1]*.5+a[i*3+2]*.2,m=Math.max(2.4,a[i*3],a[i*3+1],a[i*3+2]);/* 2,4 üst sınır: lmap aynı sayıyla geri çarpar */for(let c=0;c<3;c++)d[i*4+c]=255*Math.sqrt(lerp(a[i*3+c],o,.2)/m);// üst üste binen lambalar rengi sarı-yeşile kaydırmasın, biraz da beyaza yaklaşsın
  d[i*4+3]=255*clamp(1-.75*y[i]-.45*g[i],.12,1)}
  const t=new T.DataTexture(d,N,N);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
export const isikHaritasi=()=>{U.uLM.value=isikDoku(isiklar,kutular,0,0,LW)};
/* düz parçalar (korniş, saçak, çatı kutusu): yüzün baktığı yöne göre sıva dokusu, üstte ve altta kir */
export const duzM=(p={})=>mal({vertexColors:true,roughness:.78,...p},{u:sivD.u,fh:sivD.h+'vec2 sN=vec2(0.);',alb:`{vec3 aw=abs(nW);vec2 u=aw.y>.6?wP.xz:aw.x>aw.z?wP.zy:wP.xy;vec3 a=texture2D(tSiva,u*.5).rgb/${ORTA.siva},b=texture2D(tSiva,u.yx*.13+.3).rgb/${ORTA.siva};vec4 q=texture2D(tSivaN,u*.5);sN=(q.xy-.5)*.5*(1.-smoothstep(15.,70.,wL));float kr=texture2D(uNz,vec2((u.x+u.y*.02)*.5,u.y*.03)).g;diffuseColor.rgb*=mix(vec3(1.),a*b,1.3)*mix(1.,.7+.5*kr,aw.y>.6?.3:.6)*(aw.y>.6?.9:1.);}`,no:'{vec3 aw=abs(nW);normal=normalize(normal+(viewMatrix*vec4(aw.y>.6?vec3(sN.x,0.,-sN.y):aw.x>aw.z?vec3(0.,-sN.y,sN.x):vec3(sN.x,-sN.y,0.),0.)).xyz);}'});
export function bitirSehir(){yukseklikKur(yuk);cimTelleri();D.yap(duzM(),{par:72});PC.yap(cepheM,{par:144,golge:0});N.yap(isik({k:4.6,gun:.13}),{golge:0,al:0,par:144});isikHaritasi()}
/* fotoğraf dokuları gelsin; bağlantı yavaşsa en çok 15 sn beklenir, sonradan inen doku kendiliğinden yerine geçer */
await Promise.race([dokular,new Promise(r=>setTimeout(r,15000))]);
