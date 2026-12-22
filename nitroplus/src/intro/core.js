// Общие инструменты заставки: шум, текстуры, частицы, небо, постобработка
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {T};
export const {sin,cos,abs,min,max,floor,PI,exp,pow,sqrt,hypot,atan2}=Math;
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export const hash=(i,s=0)=>{let x=sin(i*127.1+s*311.7+.71)*43758.5453;return x-floor(x)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);

// ---------- шум ----------
const G=new Float32Array(4096);for(let i=0;i<4096;i++)G[i]=hash(i,3.3);
export function noise(x,y,p){ // значения 0..1, период p
  const xi=floor(x),yi=floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const m=(a)=>((a%p)+p)%p,h=(a,b)=>G[(m(a)*57+m(b)*131+p*17)&4095];
  return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v);
}
export function fbm(x,y,p,o=5){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x*p,y*p,p);n+=a;a*=.5;p*=2}return s/n}
// fn(u,v) -> [высота, r,g,b, шероховатость]
export function surf(size,fn,bump=2,rep=1){
  const n=size*size,H=new Float32Array(n),C=new Uint8Array(n*4),N=new Uint8Array(n*4),Q=new Uint8Array(n*4);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const r=fn(x/size,y/size);H[i]=r[0];
    C[i*4]=clamp(r[1])*255;C[i*4+1]=clamp(r[2])*255;C[i*4+2]=clamp(r[3])*255;C[i*4+3]=255;Q[i*4+1]=clamp(r[4]??.9)*255;Q[i*4+3]=255}
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const dx=(H[y*size+(x+1)%size]-H[y*size+(x+size-1)%size])*bump*size/64,dy=(H[(y+1)%size*size+x]-H[(y+size-1)%size*size+x])*bump*size/64,l=1/hypot(dx,dy,1);
    N[i*4]=(-dx*l*.5+.5)*255;N[i*4+1]=(-dy*l*.5+.5)*255;N[i*4+2]=(l*.5+.5)*255;N[i*4+3]=255}
  const mk=(d,srgb)=>{const t=new T.DataTexture(d,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
  return {map:mk(C,true),normalMap:mk(N),roughnessMap:mk(Q)};
}

// ---------- геометрия ----------
const _c=new T.Color();
export function paint(g,color,m){ // цвет в вершины + перенос
  g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);
  _c.set(color);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=_c.r;a[i*3+1]=_c.g;a[i*3+2]=_c.b}
  g.setAttribute('color',new T.BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
  for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
  return g;
}
const _o=new T.Object3D();
export const mat=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{_o.position.set(x,y,z);_o.rotation.set(rx,ry,rz);_o.scale.set(sx,sy,sz);_o.updateMatrix();return _o.matrix.clone()};
export const merge=a=>mergeGeometries(a);
export const box=(w,h,d,c,...m)=>paint(new T.BoxGeometry(w,h,d),c,mat(...m));
// коробка, у которой текстура ложится в метрах
export function boxUV(w,h,d,c,s,...m){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal;
  for(let i=0;i<u.count;i++){const X=abs(n.getX(i))>.5,Y=abs(n.getY(i))>.5;u.setXY(i,u.getX(i)*(X?d:w)*s,u.getY(i)*(Y?d:h)*s)}return paint(g,c,mat(...m))}
export const mesh=(g,m,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;return o};
export const std=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,...o});
// ткань, кожа, металл: грязь, потёртости, камуфляж и кровь по координатам детали
export function skin(o={},{amt=.5,sc=2.2,camo=0,blood=0}={}){const m=std(o);m.customProgramCacheKey=()=>'skin';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sTex:{value:puff()},sP:{value:new T.Vector4(amt,sc,camo,blood)}});
  s.vertexShader='varying vec3 vOP,vON;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position+color*.7;vON=normal;');
  s.fragmentShader='varying vec3 vOP,vON;uniform sampler2D sTex;uniform vec4 sP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 sw=abs(vON);sw/=sw.x+sw.y+sw.z;vec3 sq=vOP*sP.y;vec3 sn=texture2D(sTex,sq.yz).rgb*sw.x+texture2D(sTex,sq.xz).rgb*sw.y+texture2D(sTex,sq.xy).rgb*sw.z;vec3 sm=texture2D(sTex,sq.yz*3.7).rgb*sw.x+texture2D(sTex,sq.xz*3.7).rgb*sw.y+texture2D(sTex,sq.xy*3.7).rgb*sw.z;
  diffuseColor.rgb*=mix(1.,(.25+1.5*sn.r)*(.45+1.1*sm.b),sP.x);diffuseColor.rgb*=1.-sP.z*(.45*smoothstep(.5,.52,sn.g)+.3*smoothstep(.56,.58,sn.r));float sb=sP.w*smoothstep(.58,.68,sn.r+(sm.r-.5)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.004,.002),sb);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(sm.r-.5)*sP.x*.7-sb*.25,.08,1.);')};return m}
export const glow=(o={})=>new T.MeshBasicMaterial({vertexColors:true,...o});

// ---------- частицы: дым, огонь, свечение, искры ----------
let puffTex;
function puff(){if(puffTex)return puffTex;const n=256,d=new Uint8Array(n*n*4);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const u=x/n,v=y/n;d[i]=fbm(u,v,4,5)*255;d[i+1]=fbm(u+.37,v+.11,6,4)*255;d[i+2]=(1-abs(fbm(u,v,5,5)*2-1))*255;d[i+3]=255}
  puffTex=new T.DataTexture(d,n,n);puffTex.wrapS=puffTex.wrapT=T.RepeatWrapping;puffTex.magFilter=T.LinearFilter;puffTex.minFilter=T.LinearMipmapLinearFilter;puffTex.generateMipmaps=true;puffTex.needsUpdate=true;return puffTex}
export const SMOKE=0,FIRE=1,GLOW=2,STREAK=3,CHUNK=4;
const F=16;
export class Particles{
  constructor(scene,{sun=V(0,1,0),sunCol=[1,1,1],amb=[.2,.2,.25],fog=[0,0,0],fogD=0,cap=1600}={}){
    this.cap=cap;this.q=new Float32Array(cap*F);this.n=0;this.buf=new Float32Array(cap*F);
    const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);
    const ib=this.ib=new T.InstancedInterleavedBuffer(this.buf,F,1);ib.setUsage(T.DynamicDrawUsage);
    g.setAttribute('a',new T.InterleavedBufferAttribute(ib,4,0));g.setAttribute('b',new T.InterleavedBufferAttribute(ib,4,4));g.setAttribute('c',new T.InterleavedBufferAttribute(ib,4,8));g.setAttribute('d',new T.InterleavedBufferAttribute(ib,4,12));
    this.u={tex:{value:puff()},sun:{value:sun.clone().normalize()},sunCol:{value:V(...sunCol)},amb:{value:V(...amb)},fog:{value:V(...fog)},fogD:{value:fogD}};
    const m=new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec4 a,b,c,d;varying vec4 vB;varying vec4 vD;varying vec2 vUv;varying float vZ;varying vec3 vS;uniform vec3 sun;
      void main(){vB=b;vD=d;vUv=position.xy;vec4 mv=modelViewMatrix*vec4(a.xyz,1.);vec3 ax=(modelViewMatrix*vec4(c.xyz,0.)).xyz;
      if(d.y>2.5&&d.y<3.5){vec3 s=normalize(cross(ax,mv.xyz)+1e-6);mv.xyz+=ax*position.y+s*position.x*a.w;}
      else{float q=c.w,k=cos(q),s=sin(q);mv.xy+=mat2(k,s,-s,k)*position.xy*a.w;vec3 l=(viewMatrix*vec4(sun,0.)).xyz;vS=vec3(mat2(k,-s,s,k)*l.xy,l.z);}
      vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying vec4 vB;varying vec4 vD;varying vec2 vUv;varying float vZ;varying vec3 vS;uniform sampler2D tex;uniform vec3 sunCol,amb,fog;uniform float fogD;
      void main(){vec2 p=vUv*2.;float r=length(p),al=0.;vec3 c=vB.rgb;float add=vD.x;
      if(vD.y<.5||vD.y>3.5){vec4 n=texture2D(tex,vUv*.42+vD.z);float k=vD.y>3.5?step(max(abs(p.x),abs(p.y)*1.3),.6+.3*n.r):smoothstep(1.,.25,r+(n.r-.5)*1.1+(n.b-.5)*.35);al=k*vB.a;
        vec3 N=normalize(vec3(p+(vec2(n.g,n.r)-.5)*1.7,sqrt(max(.05,1.-r*r))));float l=clamp(dot(N,vS)*.6+.4,0.,1.);c*=amb+sunCol*l*(.55+.75*n.b);}
      else if(vD.y<1.5){vec4 n=texture2D(tex,vUv*.45+vD.z);float k=smoothstep(1.,.1,r+(n.r-.5)*1.3+(n.b-.55)*.7);float h=k*k*(.35+1.5*n.b*n.g*1.6);c*=h*vec3(1.,mix(.55,1.05,h),mix(.25,.9,h*h));al=k*vB.a;}
      else if(vD.y<2.5){float k=max(0.,1.-r);al=k*k*vB.a;c*=1.;}
      else{al=smoothstep(1.,0.,abs(p.x))*smoothstep(1.,.2,abs(p.y))*vB.a;}
      float f=1.-exp(-vZ*fogD);c=mix(c,fog,f*(1.-add));if(add>.5)al*=1.-f*.8;al*=smoothstep(.15,.9,vZ);
      if(al<.003)discard;gl_FragColor=vec4(c*al,al*(1.-add));}`});
    this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=10;this.m.userData.pa=this;scene.add(this.m);this.idx=[];this.o=[];
  }
  begin(){this.n=0}
  // add: 1 светится, 0 обычный; axis для искр
  p(kind,x,y,z,size,r,g,b,al,add=0,rot=0,seed=0,ax=0,ay=0,az=0){if(this.n>=this.cap||al<=.003)return;const q=this.q,o=this.n++*F;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=size;q[o+4]=r;q[o+5]=g;q[o+6]=b;q[o+7]=al;q[o+8]=ax;q[o+9]=ay;q[o+10]=az;q[o+11]=rot;q[o+12]=add;q[o+13]=kind;q[o+14]=seed;q[o+15]=0}
  end(cam){const n=this.n,q=this.q,e=cam.matrixWorld.elements,D=this.o,I=this.idx;I.length=n;
    for(let i=0;i<n;i++){I[i]=i;const o=i*F;D[i]=(q[o]-e[12])*e[8]+(q[o+1]-e[13])*e[9]+(q[o+2]-e[14])*e[10]}
    I.sort((a,b)=>D[a]-D[b]);for(let i=0;i<n;i++)this.buf.set(q.subarray(I[i]*F,I[i]*F+F),i*F);
    this.ib.needsUpdate=true;this.g.instanceCount=n}
}
// Взрыв как чистая функция времени: можно мотать вперёд и назад
export function boom(P,t,x,y,z,s=1,seed=0,dirt=1){
  if(t<0||t>5)return 0;const E=1-exp(-5.5*t);
  if(t<.35)P.p(GLOW,x,y+s*.6,z,s*8*(1+t*2),2,1.05,.4,exp(-t*13)*1.3,1);
  for(let i=0;i<30;i++){const a=hash(i,seed)*6.283,u=hash(i,seed+1),e=hash(i,seed+2)*1.4,R=s*(.6+2.1*u)*E,l=.35+.55*hash(i,seed+3),k=t/l;if(k>1)continue;
    const X=x+cos(a)*cos(e)*R,Z=z+sin(a)*cos(e)*R,Y=y+.3*s+sin(e)*R*1.15+t*s*.9,h=pow(1-k,1.6)*4.6;
    P.p(FIRE,X,Y,Z,s*(1.1+1.7*u+t*1.6),h*1.25,h*.62,h*.22,(1-k)*.95,k<.55?1:0,a+t*u*2,hash(i,seed+4))}
  for(let i=0;i<26;i++){const a=hash(i,seed+5)*6.283,u=hash(i,seed+6),e=hash(i,seed+7)*1.45,R=s*(.8+2.6*u)*(1-exp(-3.2*t)),l=1.6+2.4*hash(i,seed+8),k=t/l;if(k>1)continue;
    const g=.16+.16*u;P.p(SMOKE,x+cos(a)*cos(e)*R+t*.5,y+.4*s+sin(e)*R*1.2+t*s*(.5+u*.7),z+sin(a)*cos(e)*R,s*(1.4+1.6*u+t*1.5),g,g*.93,g*.86,ss(0,.12,t)*(1-k)*.85,0,a+t*.3,u)}
  if(dirt)for(let i=0;i<34;i++){const a=hash(i,seed+9)*6.283,u=hash(i,seed+10),v=s*(5+7*u),e=.75+.75*hash(i,seed+11),X=cos(a)*cos(e)*v,Z=sin(a)*cos(e)*v,Y=sin(e)*v*1.25,yy=y+Y*t-9*t*t;if(yy<y-.2||t>2.4)continue;
    P.p(CHUNK,x+X*t,yy,z+Z*t,s*(.07+.16*u*u),.2,.15,.1,1,0,a+t*9*(u-.5),u);
    if(i<12)P.p(SMOKE,x+X*t*.55,y+max(.1,(Y*t-9*t*t)*.62),z+Z*t*.55,s*(.5+t*1.6),.36,.28,.19,ss(0,.05,t)*exp(-t*1.7)*.6,0,a,u)}
  for(let i=0;i<46;i++){const a=hash(i,seed+12)*6.283,u=hash(i,seed+13),e=-.1+1.5*hash(i,seed+14),v=s*(7+13*u),l=.5+u*.9,k=t/l;if(k>1)continue;const d=exp(-1.6*t),q=(1-d)/1.6,X=cos(a)*cos(e)*v,Y=sin(e)*v,Z=sin(a)*cos(e)*v;
    P.p(STREAK,x+X*q,y+.3+Y*q-4.5*t*t,z+Z*q,.05*s**.5,7*(1-k),3*(1-k),.7,1,1,0,0,X*d*.05,(Y*d-9*t)*.05,Z*d*.05)}
  return exp(-t*5)*(t<.03?t/.03:1);
}
export function sparks(P,t,x,y,z,dx,dy,dz,n,seed,s=1,col=[8,4,1.2],sp=.6){ // поток искр от точки
  for(let i=0;i<n;i++){const l=.25+.45*hash(i,seed),k=((t/l+hash(i,seed+1))%1),b=floor(t/l+hash(i,seed+1)),q=k*l,r=j=>hash(i*7+j,seed+b*.37)-.5;if(q>t)continue;
    const X=dx+r(1)*sp*hypot(dx,dy,dz)*1.4,Y=dy+r(2)*sp*hypot(dx,dy,dz)*1.2,Z=dz+r(3)*sp*hypot(dx,dy,dz);
    P.p(STREAK,x+X*q,max(.03,y+Y*q-5*q*q),z+Z*q,.028*s,col[0]*(1-k),col[1]*(1-k),col[2]*(1-k),1,1,0,0,X*.035,(Y-10*q)*.035,Z*.035)}
}
export function muzzle(P,t,x,y,z,dx,dy,dz,s=1,seed=0){ // вспышка выстрела, t с момента выстрела
  if(t<0||t>.5)return 0;const k=exp(-t*38);if(k>.02){P.p(GLOW,x,y,z,1.15*s,1.7,.9,.35,k,1);
    for(let i=0;i<5;i++){const q=.08+i*.1;P.p(FIRE,x+dx*q*s,y+dy*q*s,z+dz*q*s,s*(.3-.04*i),9*k,5*k,1.8*k,k,1,hash(i,seed)*6,hash(i,seed+1))}
    for(let i=0;i<4;i++){const a=hash(i,seed+2)*6.28;P.p(STREAK,x+dx*.1,y+dy*.1,z+dz*.1,.07*s,9*k,5*k,2*k,k,1,0,0,(cos(a)*.6+dx*.5)*s*.7,sin(a)*.7*s*.7,(dz*.5-cos(a)*dx*.6)*s*.7)}}
  for(let i=0;i<3;i++)P.p(SMOKE,x+dx*(.2+t*(1+i)),y+dy*.2+t*.4,z+dz*(.2+t*(1+i)),s*(.2+t*1.3),.5,.5,.5,.25*(1-t*2),0,i*2,hash(i,seed+3));
  return k}
export function tracer(P,a,b,k,col=[9,5,1.6],w=.05,len=5){const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=hypot(x,y,z);if(k<0||k>1)return;P.p(STREAK,a.x+x*k,a.y+y*k,a.z+z*k,w,...col,1,1,0,0,x/l*len,y/l*len,z/l*len)}

// ---------- небо ----------
export function sky(o){const u={};for(const k of['top','mid','hor','gnd','sunC','cloudL','cloudD'])u[k]={value:V(...(o[k]||[0,0,0]))};
  u.sun={value:o.sun.clone().normalize()};u.cov={value:o.cov??.5};u.tex={value:puff()};u.sp={value:o.sp??400};u.stars={value:o.stars??0};
  const m=new T.Mesh(new T.SphereGeometry(900,48,32),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,gnd,sunC,cloudL,cloudD,sun;uniform float cov,sp,stars;uniform sampler2D tex;
    float f(vec2 p){return texture2D(tex,p).r*.6+texture2D(tex,p*2.3+.3).r*.28+texture2D(tex,p*6.1).g*.12;}
    void main(){vec3 n=normalize(d);float h=n.y;vec3 c=h<0.?mix(hor,gnd,smoothstep(0.,-.12,h)):mix(mix(hor,mid,smoothstep(0.,.22,h)),top,smoothstep(.15,.75,h));
    float s=max(0.,dot(n,sun));c+=sunC*(pow(s,sp)*3.+pow(s,40.)*.22+pow(s,6.)*.1);
    if(stars>0.&&h>0.){vec2 q=n.xz/(h+.3)*70.;vec2 i=floor(q);float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);c+=stars*step(.985,r)*smoothstep(.25,0.,length(fract(q)-.5));}
    if(h>.0){vec2 q=n.xz/(h+.14)*.09;float a=f(q),b=f(q+sun.xz*.018);float k=smoothstep(1.-cov,1.-cov+.22,a)*smoothstep(0.,.13,h);float l=clamp((a-b)*5.+.45,0.,1.);vec3 cc=mix(cloudD,cloudL,l)+sunC*pow(s,9.)*.35*(1.-k*.5);c=mix(c,cc,k*.92);}
    gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;return m}

// ---------- постобработка: свечение, размытие скорости, плёнка ----------
export class Post{
  constructor(r){this.r=r;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new T.Scene();this.sc.add(this.q);
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,fs,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,...o});
    this.down=M({t:{value:null},px:{value:new T.Vector2()},th:{value:0}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);
      c+=min(texture2D(t,v+px*vec2(-1.,-1.)).rgb,vec3(24.));c+=min(texture2D(t,v+px*vec2(1.,-1.)).rgb,vec3(24.));c+=min(texture2D(t,v+px*vec2(-1.,1.)).rgb,vec3(24.));c+=min(texture2D(t,v+px).rgb,vec3(24.));c*=.25;
      float l=max(c.r,max(c.g,c.b));c*=th>0.?smoothstep(th*.6,th*2.2,l):1.;gl_FragColor=vec4(c,1.);}`);
    this.up=M({t:{value:null},px:{value:new T.Vector2()},k:{value:1}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;
      c+=(texture2D(t,v+px*vec2(1.,0.)).rgb+texture2D(t,v-px*vec2(1.,0.)).rgb+texture2D(t,v+px*vec2(0.,1.)).rgb+texture2D(t,v-px*vec2(0.,1.)).rgb)*2.;
      c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`,{blending:T.AdditiveBlending,transparent:true});
    this.fin=M({t:{value:null},b:{value:null},ex:{value:1},bl:{value:.5},rad:{value:0},ca:{value:.0015},vig:{value:.5},gr:{value:.05},tm:{value:0},fade:{value:1},lo:{value:V(0,0,0)},hi:{value:V(1,1,1)},sat:{value:1},fl:{value:0},ctr:{value:new T.Vector2(.5,.5)},asp:{value:1}},
      `varying vec2 v;uniform sampler2D t,b;uniform float ex,bl,rad,ca,vig,gr,tm,fade,sat,fl,asp;uniform vec3 lo,hi;uniform vec2 ctr;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 A(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 d=v-ctr,e=v-.5;vec3 c;float r2=dot(e,e);
      if(rad>0.){c=vec3(0.);float j=h(gl_FragCoord.xy+tm);float R=rad*smoothstep(.02,.3,dot(d,d)*2.);for(int i=0;i<10;i++){float k=1.-R*(float(i)+j)/10.;c+=min(texture2D(t,ctr+d*k).rgb,vec3(20.));}c/=10.;}else c=texture2D(t,v).rgb;
      vec2 o=e*r2*ca*8.;if(rad<=0.){c.r=mix(c.r,texture2D(t,v+o).r,.8);c.b=mix(c.b,texture2D(t,v-o).b,.8);}
      c+=texture2D(b,v).rgb*bl;c=c*ex*hi+lo*.05;c+=fl;c=A(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c+lo*(1.-l)*.12,c,l);
      c*=1.-vig*smoothstep(.1,.75,dot(e*vec2(mix(1.,asp,.35),1.),e*vec2(mix(1.,asp,.35),1.))*1.9);
      c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy*.7+fract(tm)*91.)-.5)*gr*(1.-l*.5);gl_FragColor=vec4(c*fade,1.);}`);
    this.rt=null}
  size(w,h){if(this.rt)this.rt.dispose(),this.m.forEach(x=>x.dispose());
    this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});this.m=[];for(let i=0,a=w,b=h;i<5;i++){a=max(2,a>>1);b=max(2,b>>1);this.m.push(new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false}))}this.fin.uniforms.asp.value=w/h}
  pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
  render(scene,cam,f){const r=this.r,m=this.m,D=this.down.uniforms,U=this.up.uniforms,u=this.fin.uniforms;
    r.setRenderTarget(this.rt);r.render(scene,cam);r.autoClear=false;
    let s=this.rt;m.forEach((t,i)=>{D.t.value=s.texture;D.px.value.set(.5/s.width*2*.5,.5/s.height*2*.5);D.th.value=i?0:(f.th??1);this.pass(this.down,t);s=t});
    for(let i=4;i>0;i--){U.t.value=m[i].texture;U.px.value.set(1/m[i].width,1/m[i].height);U.k.value=.9;this.pass(this.up,m[i-1])}
    u.t.value=this.rt.texture;u.b.value=m[0].texture;u.ex.value=f.ex??1;u.bl.value=f.bl??.35;u.rad.value=f.rad??0;u.ca.value=(f.ca??.004)*.3;u.vig.value=f.vig??.6;u.gr.value=f.gr??.028;u.fade.value=f.fade??1;u.sat.value=f.sat??1;u.fl.value=f.fl??0;u.tm.value=(f.tm??0)%17;
    u.lo.value.set(...(f.lo||[0,0,0]));u.hi.value.set(...(f.hi||[1,1,1]));u.ctr.value.set(...(f.ctr||[.5,.5]));this.pass(this.fin,null);r.autoClear=true}
}
// Камера с дрожанием; tall = [место, цель, угол] для вертикального экрана
export function look(cam,p,q,fov,roll=0,sh=0,t=0,tall){const up=tall&&cam.aspect<.8;if(up)[p,q,fov]=tall;cam.position.set(...p);if(sh){cam.position.x+=(noise(t*13,1,64)-.5)*sh;cam.position.y+=(noise(t*15,9,64)-.5)*sh}
  cam.up.set(sin(roll),cos(roll),0);cam.lookAt(q[0]+(sh?(noise(t*17,20,64)-.5)*sh:0),q[1]+(sh?(noise(t*16,30,64)-.5)*sh:0),q[2]);
  if(cam.up.x)cam.up.set(0,1,0);
  // на узком экране держим ширину кадра, на широком высоту
  const a=cam.aspect,v=fov*PI/180;cam.fov=(a>1.6||up?v:2*Math.atan(Math.tan(v/2)*pow(1.6/a,.62)))*180/PI;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
