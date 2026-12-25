/* Kayıp Albüm – araç dinamiği: iki akslı model. Lastik kayması (sürtünme çemberi), patinaj ve kilitlenme, ağırlık aktarımı, el freni.
   Birimler metre, saniye, kilogram. İleri yön (sin h, cos h), sol yan (cos h, -sin h); yr = dh/dt (sola dönüş artı), dl ön teker açısı (sola artı).
   Bu dosya oyundan bağımsızdır: araclar\dinamik-dene.mjs aynı modeli node ile ölçer (0-100, dönüş çapı, fren yolu, drift açısı). */
export const G0=12.5;// fizik.js ile aynı yerçekimi
const {abs,min,max,sin,cos,atan,atan2,sqrt,PI}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,hyp=(a,b)=>sqrt(a*a+b*b),yum=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- araçlar ----------
   tip: arabageo.js'teki biçim. m kütle, a/b ağırlık merkezinden ön/arka aksa, hc ağırlık merkezi yüksekliği, iz dönme ataleti çarpanı
   mu ön lastik tutuşu, mr arkanınki; ap en iyi tutuşun kayma açısı, C1/C2 ön ve arka lastiğin kaydıktan sonraki davranışı (büyükse birden bırakır)
   F0 kalkış ivmesi, p kg başına güç, vm son hız (m/s; ekranda 6,5 ile çarpılır), fr fren, cek gücün arkaya giden payı
   dmax ön tekerin en büyük açısı (dönüş çapını bu verir), dh direksiyon hızı, ks karşı direksiyon yardımı, kay gazda izin verilen patinaj, cl yere basma
   bm tam kırıkta tutulan savrulma açısı (radyan); kb, kd sürücünün direksiyonu bu açıya göre toplama gücü ve yumuşaklığı
   yatK/dalK yana yatma ve burun dalması (m/s² başına radyan), yay gövde salınımının hızı */
export const ARACLAR={
  f1:{m:900,a:1.75,b:1.85,hc:.3,iz:.9,mu:2.0,mr:1.08,ap:.1,C1:1.4,C2:1.42,F0:19,p:560,vm:44,fr:32,cek:1,dmax:.5,dh:5,ks:.85,kay:.1,cl:.012,bm:0.13,kb:1.2,kd:0.1,yatK:.0011,dalK:.0009,yay:16,vites:8},
  drift:{tip:'drift',m:1300,a:1.36,b:1.24,hc:.42,iz:1.05,mu:1.32,mr:.93,ap:.16,C1:1.35,C2:1.32,F0:12.5,p:200,vm:36,fr:13,cek:1,dmax:.88,dh:4.6,ks:1,kay:.7,cl:.0012,bm:.82,kb:.95,kd:.5,yatK:.0032,dalK:.0026,yay:11,vites:6},
  ssedan:{tip:'ssedan',m:1750,a:1.46,b:1.4,hc:.48,iz:1.05,mu:1.3,mr:1.07,ap:.12,C1:1.38,C2:1.35,F0:11,p:165,vm:39,fr:13.5,cek:1,dmax:.63,dh:4,ks:.95,kay:.2,cl:.0012,bm:0.24,kb:1.2,kd:0.18,yatK:.0038,dalK:.003,yay:10,vites:8},
  luks:{tip:'luks',m:2250,a:1.62,b:1.5,hc:.52,iz:1.08,mu:1.16,mr:1.09,ap:.13,C1:1.35,C2:1.32,F0:8.6,p:125,vm:38,fr:12,cek:.62,dmax:.66,dh:3.2,ks:.9,kay:.1,cl:.0008,bm:0.13,kb:1.3,kd:0.2,yatK:.0062,dalK:.0052,yay:7,vites:9},
  spor:{tip:'spor',m:1450,a:1.38,b:1.32,hc:.42,iz:.98,mu:1.42,mr:1.08,ap:.115,C1:1.4,C2:1.36,F0:12.5,p:205,vm:42,fr:14.5,cek:.8,dmax:.58,dh:4.6,ks:.95,kay:.16,cl:.0022,bm:0.17,kb:1.3,kd:0.16,yatK:.0026,dalK:.0022,yay:12,vites:7},
  cip:{tip:'cip',m:2000,a:1.28,b:1.22,hc:.78,iz:1.15,mu:1.0,mr:1.08,ap:.16,C1:1.28,C2:1.26,F0:7.6,p:82,vm:28,fr:10.5,cek:.55,dmax:.56,dh:3.4,ks:.9,kay:.18,cl:0,bm:0.2,kb:1.2,kd:0.2,yatK:.0098,dalK:.0075,yay:6.5,vites:6,arazi:1},
  pikap:{tip:'pikap',m:2050,a:1.6,b:1.5,hc:.68,iz:1.12,mu:1.02,mr:1.05,ap:.15,C1:1.3,C2:1.27,F0:7.6,p:88,vm:30,fr:10.5,cek:.8,dmax:.62,dh:3.4,ks:.9,kay:.22,cl:0,bm:0.27,kb:1.2,kd:0.2,yatK:.0082,dalK:.0068,yay:7,vites:6,arazi:.7},
  dolmus:{tip:'dolmus',m:2600,a:1.74,b:1.56,hc:.82,iz:1.2,mu:.92,mr:1.1,ap:.15,C1:1.3,C2:1.28,F0:5.6,p:56,vm:23,fr:9.5,cek:1,dmax:.7,dh:3,ks:.85,kay:.1,cl:0,bm:0.12,kb:1.2,kd:0.2,yatK:.0105,dalK:.0082,yay:6,vites:5},
  kamyon:{tip:'kamyon',m:7500,a:2.3,b:1.75,hc:1.15,iz:1.3,mu:.78,mr:1.12,ap:.15,C1:1.28,C2:1.26,F0:4,p:33,vm:18.5,fr:7.6,cek:1,dmax:.7,dh:2.4,ks:.8,kay:.1,cl:0,bm:0.09,kb:1.2,kd:0.25,yatK:.0115,dalK:.0085,yay:5,vites:8}};
for(const k in ARACLAR){const P=ARACLAR[k];P.ad=k;P.L=P.a+P.b;P.Iz=P.m*P.a*P.b*P.iz;P.cd=P.p/(P.vm*P.vm*P.vm)-.25/(P.vm*P.vm);P.B1=Math.tan(PI/2/P.C1)/P.ap;P.B2=Math.tan(PI/2/P.C2)/(P.ap*1.05)}

/* bir aks: w teker çevre hızı, vl/vt tekerin boyuna ve yanal hızı, N yük; dönen kuvvetler Fx,Fy; kay kayma miktarı */
const V0=1.4,ak={w:0,Fx:0,Fy:0,sx:0,sy:0};
function aks(w,vl,vt,mN,B,C,mw,Fd,Fb,h){const den=max(abs(vl),abs(w))+V0;let sx=(w-vl)/den;const sy=-vt/den,s=hyp(sx,sy)+1e-7,F=mN*sin(C*atan(B*s)),k=F/(s*den),q=1+h*k/mw;
  w=(w+h/mw*(Fd+k*vl))/q;const d=h*Fb/mw/q;w-=clamp(w,-d,d);let Fx=k*(w-vl),Fy=-k*vt;const l=hyp(Fx,Fy);if(l>mN){Fx*=mN/l;Fy*=mN/l}ak.w=w;ak.Fx=Fx;ak.Fy=Fy;ak.sx=(w-vl)/den;ak.sy=sy}

/* S: {vx,vz,h,yr,dl,wf,wr,ax,ay, kf,kr (ön/arka kayma 0..), bt (gövdenin gidiş yönüyle açısı)}; P araç
   I: {hd (-1..1, sağ artı), gaz, fren, el, turbo, tut (yerin tutuşu), vm (yerin hız sınırı, 0 yok), esc (0..1 savrulma önleyici), egim} */
export const durumYeni=()=>({vx:0,vz:0,h:0,yr:0,dl:0,wf:0,wr:0,ax:0,ay:0,tt:0,kf:0,kr:0,bt:0});
export function dinamik(S,P,I,dt){const n=max(1,Math.ceil(dt*250)),h=dt/n,{m,a,b,L}=P,esc=I.esc||0,tb=I.turbo?1:0;
  for(let i=0;i<n;i++){const fx=sin(S.h),fz=cos(S.h),u=S.vx*fx+S.vz*fz,s=S.vx*fz-S.vz*fx,r=S.yr,hz=hyp(u,s),g=G0+P.cl*u*u;
    const ak1=clamp(S.ax*P.hc/L,-.3*g,.3*g),Nf=m*max(.12*g,g*b/L-ak1),Nr=m*max(.12*g,g*a/L+ak1),mf=P.mu*I.tut,mr=P.mu*P.mr*I.tut;
    // direksiyon: hıza göre açılabilecek en büyük açı; savrulunca tekerler gidiş yönüne döner (karşı direksiyon)
    const bf=u>1.5?atan2(s+a*r,u):0,ks=P.ks*yum(1.5,5,u)*(I.el?.6:1),dl0=min(P.dmax,atan(L*mf*g/max(u*u,.5))*.98+P.ap*.95);let dT=-I.hd*dl0+bf*ks*yum(.02,.1,abs(bf));
    // arka kaydıysa (drift) direksiyon, savrulma açısını parmağın istediği yerde tutar
    const kb=u>3&&!I.el?yum(P.ap*1.05,P.ap*2,abs(atan2(s-b*r,u))):0;if(kb){const al=clamp((-I.hd*P.bm-S.bt)*P.kb+(S.tt-r)*P.kd,-P.ap*1.7,P.ap*1.7);dT+=(bf+al-dT)*kb}
    dT=clamp(dT,-P.dmax,P.dmax);S.dl+=clamp(dT-S.dl,-P.dh*h,P.dh*h);
    // motor ve fren
    const vm=P.vm*(tb?1.22:1),geri=I.fren>0&&u<.5&&!I.dur,wa=max(abs(S.wr)*P.cek+abs(S.wf)*(1-P.cek),P.p/P.F0*.5);let Fd=0,Fb=0;
    if(geri)Fd=u>-8?-m*min(P.F0*.62,5.5)*I.fren*clamp((u+8)/2.5,0,1):0;else if(I.fren>0)Fb=m*P.fr*I.fren;
    if(I.gaz>0&&!(I.fren>0)){if(u<-.6)Fb=m*P.fr*.8*I.gaz;Fd=I.gaz*m*min(P.F0*(tb?1.35:1),P.p*(tb?1.7:1)/wa)*clamp((vm*1.04-wa)/(vm*.06),0,1)}
    if(!I.gaz&&!I.fren&&hz>.3)Fb+=m*(.7+.02*hz);if(I.dur)Fb=max(Fb,m*P.fr*I.dur);
    // patinaj sınırı: normal arabada küçük, drift arabasında büyük
    const kr0=S.wr-u;if(!geri&&kr0>0){const q=kr0/(max(abs(u),4)*P.kay*(1-esc*.6)+.6);Fd*=clamp(2-q,0,1)}
    if(esc&&abs(S.bt)>.16&&u>4)Fd*=1-esc*yum(.16,.45,abs(S.bt));
    // ön aks
    const c=cos(S.dl),sn=sin(S.dl),yf=s+a*r,abs1=.96*mf*Nf,Fbf=min(Fb*.64,abs1);aks(S.wf,u*c+yf*sn,yf*c-u*sn,mf*Nf,P.B1,P.C1,m*.05,Fd*(1-P.cek),Fbf,h);S.wf=ak.w;const Fxf=ak.Fx,Fyf=ak.Fy;S.kf=hyp(ak.sx,ak.sy);
    // arka aks: el freni tekeri kilitler
    const Fbr=I.el?mr*Nr*1.5:min(Fb*.36,.93*mr*Nr);aks(S.wr,u,s-b*r,mr*Nr*(I.el?.66:1),P.B2,P.C2,m*.075,I.el?0:Fd*P.cek,Fbr,h);S.wr=ak.w;const Fxr=ak.Fx,Fyr=ak.Fy;S.kr=hyp(ak.sx,ak.sy);
    // direnç: hava, yuvarlanma, yumuşak zemin
    let Dr=m*(P.cd*u*abs(u)+(hz>.05?.25*(u<0?-1:1):0));if(I.vm&&abs(u)>I.vm)Dr+=m*(abs(u)-I.vm)*1.5*(u<0?-1:1);if(I.egim)Dr-=m*G0*sin(I.egim)*.9;
    const X=Fxf*c-Fyf*sn+Fxr-Dr,yan=Fxf*sn+Fyf*c,Y=yan+Fyr;let M=a*yan-b*Fyr;
    // savrulma önleyici: gövde gidiş yönünden çok ayrılırsa dönüşü keser. Yardımsız da 55 dereceden sonra topaç gibi dönmesin diye az bir direnç kalır
    S.bt=hz>2?atan2(-s,abs(u))*(u<0?-1:1):0;const as=abs(S.bt);if(esc)M-=P.Iz*esc*(3.2*r*yum(.1,.35,as)+S.bt*(u>0?1:0)*9*yum(.12,.4,as));if(I.el){const q=abs(r)-(u>9?1.9:2.7);if(q>0)M-=P.Iz*9*q*(r<0?-1:1)}else if(u>-2&&hz>4)M-=P.Iz*r*2.4*yum(P.bm+.25,P.bm+.7,as);
    S.vx+=h*(X*fx+Y*fz)/m;S.vz+=h*(X*fz-Y*fx)/m;S.yr=clamp(r+h*M/P.Iz,-5.5,5.5);S.h+=S.yr*h;S.ax+=(X/m-S.ax)*min(1,h*9);S.ay+=(Y/m-S.ay)*min(1,h*12);S.tt+=((hz>2?(u*Y-s*X)/m/(hz*hz):0)-S.tt)*min(1,h*20)}
  // dururken titreme olmasın
  if(!I.gaz&&hyp(S.vx,S.vz)<.25&&(I.dur||!I.fren)&&abs(S.yr)<.4){S.vx=S.vz=S.yr=S.wf=S.wr=0}return S}
