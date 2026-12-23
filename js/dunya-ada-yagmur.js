/* Kayıp Albüm – adada yağmur: hıza göre eğilen damla çizgileri, yere düşen damlanın sıçraması, güneşin karşısında gökkuşağı
   adaYagmur(G,y,tun) → tik(dt,cam)   (y: yer yüksekliği, tun: [x0,z0,x1,z1,yarı genişlik] tünelin içine yağmaz) */
import {T,U,ORT,clamp} from './cekirdek.js';
import {A} from './surus.js';
export function adaYagmur(G,y,tun){
  const u={...U,uVc:{value:new T.Vector3},uKy:{value:0},uTu:{value:new T.Vector4(...tun)},uTr:{value:tun[4]},ol:{value:800}},n=2600,p=new Float32Array(n*12),k=new Float32Array(n*8),ix=new Uint16Array(n*6);
  for(let i=0;i<n;i++){const s=[Math.random(),Math.random(),Math.random()];for(let j=0;j<4;j++){p.set(s,i*12+j*3);k[i*8+j*2]=j%2?1:-1;k[i*8+j*2+1]=j>>1}ix.set([0,1,3,0,3,2].map(v=>v+i*4),i*6)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aK',new T.BufferAttribute(k,2));g.setIndex(new T.BufferAttribute(ix,1));
  const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:ORT+`attribute vec2 aK;uniform vec3 uVc;uniform vec4 uTu;uniform float uKy,uTr;varying float a,vk;varying vec3 vI;
void main(){vec3 B=vec3(36.,16.,36.),R=vec3(1.7,-10.5-position.x*3.,.8),c=cameraPosition,q=mod(position*B+R*uT-c+B*.5,B)-B*.5;float L=length(q);vec3 v=R-uVc*.85,w=v/length(v);
 vec3 P=q+c+w*clamp(length(v)*.02,.26,.8)*(aK.y-.5),s=normalize(cross(w,q));P+=s*aK.x*(.003+L*.00075);
 vec2 e=uTu.zw-uTu.xy,r=q.xz+c.xz-uTu.xy;float h=dot(r,e)/dot(e,e);float ic=step(0.,h)*step(h,1.)*step(length(r-e*h),uTr);
 a=(1.-smoothstep(11.,17.5,L))*smoothstep(.7,2.4,L)*step(position.z*.999,uKy)*(1.-ic);vk=aK.y;vI=mix(uMid,uHor,.45)*.75+.05+min(lmap(q+c),vec3(1.8))*.7;gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying float a,vk;varying vec3 vI;void main(){gl_FragColor=vec4(vI,a*.34*smoothstep(0.,.25,vk)*(1.-smoothstep(.6,1.,vk)*.6));}'}));
  o.frustumCulled=false;o.renderOrder=62;o.layers.set(3);
  /* sıçrama: 150 küçük taç, yere değdiği yerde açılıp söner */
  const m=150,sp=new Float32Array(m*3),st=new Float32Array(m).fill(-9),sg=new T.BufferGeometry;sg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));sg.setAttribute('aT',new T.BufferAttribute(st,1).setUsage(T.DynamicDrawUsage));
  const s=new T.Points(sg,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:ORT+`attribute float aT;uniform float ol;varying float t,vr;varying vec3 vI;void main(){vr=fract(aT*7.13)*6.;t=clamp((uT-aT)/.24,0.,1.);vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=t<1.?clamp(ol*.3/max(.5,-p.z),2.,60.):0.;vI=mix(uMid,uHor,.45)*.8+.05+min(lmap(position),vec3(1.8))*.7;}`,
    fragmentShader:'varying float t,vr;varying vec3 vI;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=.1-q.y;float r=length((q+vec2(0.,.5))*vec2(1.,2.8)),h=mix(.12,.8,sqrt(t)),k=exp(-(r-h)*(r-h)*121.)*.5;for(int i=0;i<4;i++){float x=(float(i)-1.5+sin(vr*9.+float(i)*2.4)*.5)*.42;vec2 c=vec2(x*(.3+t),-.5+(1.1+.5*sin(vr*5.+float(i)*1.9))*(t-t*t)*2.4);vec2 e=(q-c)*vec2(1.,.55);k+=.75*exp(-dot(e,e)*190.);}k=min(k,1.)*(1.-t)*.42;if(k<.01)discard;gl_FragColor=vec4(vI,k);}'}));
  s.frustumCulled=false;s.renderOrder=62;s.layers.set(3);
  /* gökkuşağı: güneşin tam karşısında 41 derecelik yay, dışında soluk ikincisi */
  const b=new T.Mesh(new T.SphereGeometry(10,40,24),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:ORT+`uniform float uKy;varying vec3 d;float ca(float x){return exp(-x*x);}vec3 kus(float t){return vec3(ca((t-.9)/.24)+.45*ca((t-.02)/.13),ca((t-.58)/.2)*.85,ca((t-.22)/.2)*1.05);}
void main(){vec3 D=normalize(d),S=normalize(vec3(uSunD.x,max(uSunD.y,.02),uSunD.z));float g=acos(clamp(dot(D,-S),-1.,1.))*57.2958;if(g>56.||D.y<-.02)discard;vec3 c=kus((g-39.6)/3.4)+kus((54.-g)/4.6)*.28+vec3(.12,.11,.1)*(1.-smoothstep(36.,41.,g));
 float n=texture2D(uNz,vec2(atan(D.x,D.z)*.6,D.y*.4)).g;c*=smoothstep(-.01,.09,D.y)*mix(.75,1.1,n);gl_FragColor=vec4(c*uKy*mix(.2,.0,uNight*uNight),1.);}`}));
  b.frustumCulled=false;b.renderOrder=39;b.layers.set(4);
  const L=[o,s,b];for(const q of L){q.matrixAutoUpdate=false;q.visible=false;G.add(q)}
  let pc=null,si=0,bi=0;const e=u.uTu.value,ici=(x,z)=>{const a=e.z-e.x,c=e.w-e.y,h=((x-e.x)*a+(z-e.y)*c)/(a*a+c*c);return h>0&&h<1&&Math.hypot(x-e.x-a*h,z-e.y-c*h)<tun[4]};
  return(dt,cam)=>{const w=clamp((U.uWet.value-.3)/.5,0,1),v=w>0;u.uKy.value=w;for(const q of L)q.visible=v;if(!v||!(dt>0)){pc=null;return}
    const c=cam.position;if(pc){const x=(c.x-pc.x)/dt,Y=(c.y-pc.y)/dt,z=(c.z-pc.z)/dt,h=Math.hypot(x,Y,z);if(h<90){const f=Math.min(1,dt*8),V=u.uVc.value;V.x+=(x-V.x)*f;V.y+=(Y-V.y)*f;V.z+=(z-V.z)*f}pc.copy(c)}else pc=c.clone();
    u.ol.value=innerHeight*Math.min(devicePixelRatio||1,2)*.8;bi+=dt*m/.27;const t=U.uT.value,sn=Math.sin(A.h),cs=Math.cos(A.h);let q=0;while(bi>=1&&q++<14){bi--;const f=2+Math.random()**1.5*24,yn=(Math.random()-.5)*(8+f*.7),x=A.x+sn*(f-4)-cs*yn,z=A.z+cs*(f-4)+sn*yn;if(ici(x,z))continue;sp[si*3]=x;sp[si*3+1]=y(x,z)+.06;sp[si*3+2]=z;st[si]=t;si=(si+1)%m}if(bi>14)bi=0;sg.attributes.position.needsUpdate=sg.attributes.aT.needsUpdate=true}}
