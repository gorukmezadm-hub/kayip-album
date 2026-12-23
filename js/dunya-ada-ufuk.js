/* Kayıp Albüm – ada ufku: doğuda oyunun kendi şehri görünür. Şehir bir kez, adanın ortasından bakan pencereyle dokuya çekilir ve kıyının önüne tek düzlem olarak konur;
   günün saati değişince (yarış başlarken) yeniden çekilir, pencereler ve neonlar gece ışıldar. adaUfuk(G) → {saat(gece,v), birak()} */
import {T,U,sc,cam,ren,gun,ORT,LW,kalite} from './cekirdek.js';
import {sehirL} from './dunya.js';
import {SU,KX} from './dunya-ada-zemin.js';
/* pencere: x=PX düzleminde z0..z1, y0..y1; göz C */
const C=[KX+120,9,20],PX=-334,Z0=-560,Z1=560,Y0=SU+.02,Y1=168,EN=2048,BO=320;
export function adaUfuk(G){const L=sehirL.filter(o=>o.visible&&o.name!=='deniz'&&!(o.isMesh&&(()=>{const b=new T.Box3().setFromObject(o);return b.min.x<-560})())),lm=U.uLM.value,lb=U.uLmB.value.clone();
  const rt=new T.WebGLRenderTarget(EN,BO,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const k=new T.PerspectiveCamera(),n=20,s=n/(PX-C[0]);k.position.set(...C);k.lookAt(C[0]+1,C[1],C[2]);k.layers.enableAll();k.updateMatrixWorld();k.matrixAutoUpdate=false;k.near=n;k.far=2600;k.projectionMatrix.makePerspective((Z0-C[2])*s,(Z1-C[2])*s,(Y1-C[1])*s,(Y0-C[1])*s,n,2600,ren.coordinateSystem);k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
  const u={...U,t:{value:rt.texture}},yap=(yan,f,v)=>new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,vertexShader:'varying vec2 vU;varying vec3 vw;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vw=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:ORT+'uniform sampler2D t;varying vec2 vU;varying vec3 vw;void main(){vec3 d=vw-cameraPosition;float L=length(d);'+f+'}'});
  const g=new T.PlaneGeometry(Z1-Z0,Y1-Y0);g.rotateY(-Math.PI/2);/* yüz batıya; u kuzeyden güneye artar */const m=new T.Mesh(g,yap(0,'vec4 c=texture2D(t,vU);float kn=smoothstep(0.,.05,vU.x)*smoothstep(0.,.05,1.-vU.x);c*=kn;if(c.a<.004)discard;vec3 q=haze(c.rgb/max(c.a,.01),d/L,L*.8);gl_FragColor=temiz(vec4(q*c.a,c.a));'));
  m.position.set(PX,(Y0+Y1)/2,(Z0+Z1)/2);m.renderOrder=40;m.layers.set(1);G.add(m);
  /* şehrin denizdeki uzayan ışığı */
  const g2=new T.PlaneGeometry(300,Z1-Z0).rotateX(-Math.PI/2),y=new T.Mesh(g2,yap(1,`float a=(1.-smoothstep(0.,1.,vU.x*1.02));vec2 q=vec2(1.-vU.y+(texture2D(uNz,vw.xz*vec2(.02,.006)+uT*.01).g-.5)*.012,.03+(1.-vU.x)*.42);a=pow(vU.x,1.6);vec4 c=textureLod(t,vec2(q.x,q.y),3.2)*.6+textureLod(t,vec2(q.x,q.y*.5),4.5)*.4;float kn=smoothstep(0.,.05,q.x)*smoothstep(0.,.05,1.-q.x),r=.35+1.1*texture2D(uNz,vw.xz*vec2(.09,.03)+vec2(uT*.02,0.)).g;float g=a*kn*r*mix(.22,.75,uNight);gl_FragColor=temiz(vec4(c.rgb*g*exp(-L*uHaz.x*.5),c.a*g*.55));`));
  y.position.set(PX-150,SU+.12,(Z0+Z1)/2);y.renderOrder=41;y.layers.set(1);G.add(y);
  let son=-9;const S=new Set(L);
  const cek=()=>{const gz=[],h=U.uHaz.value.clone(),e=ren.getRenderTarget(),n0=U.uLM.value,b0=U.uLmB.value.clone(),k0=U.uKal.value,w0=U.uWet.value,r0=U.uReflK.value,far=U.uFar.value.z,ca=ren.getClearAlpha();
    for(const o of sc.children)if(!o.isLight&&o.visible!==S.has(o)){gz.push(o);o.visible=S.has(o)}
    U.uHaz.value.x=0;U.uHaz.value.z=0;U.uLM.value=lm;U.uLmB.value.copy(lb);U.uKal.value=-1;U.uReflK.value=0;U.uFar.value.z=0;ren.setClearAlpha(0);
    try{ren.setRenderTarget(rt);ren.clear();sc.updateMatrixWorld();ren.render(sc,k)}catch(x){console.warn('ada ufku',x)}
    ren.setClearAlpha(ca);ren.setRenderTarget(e);for(const o of gz)o.visible=!S.has(o);U.uHaz.value.copy(h);U.uLM.value=n0;U.uLmB.value.copy(b0);U.uKal.value=k0;U.uWet.value=w0;U.uReflK.value=r0;U.uFar.value.z=far};
  return{L,saat(n,v){if(Math.abs(v-son)<.22)return;son=v;cek()},birak(){rt.dispose();m.material.dispose();y.material.dispose()}}}
