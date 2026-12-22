// Сценка 2: ночные гонки по мокрому неоновому шоссе
import {T,V,sin,cos,PI,floor,exp,abs,max,min,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,boxUV,mesh,std,glow,Particles,sparks,sky,look,SMOKE,GLOW,STREAK,FIRE} from './core.js';
import {cyl,rbox} from './body.js';import {carGeo,Car} from './car.js';
const radial=(r,g,b)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:V(r,g,b)}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;void main(){float k=max(0.,1.-dot(v,v));gl_FragColor=vec4(c*k*k,1.);}'});
export default function(env){
  const s=new T.Scene(),fogC=new T.Color(.05,.03,.1);s.fog=new T.FogExp2(fogC,.0062);
  const S=sky({top:[.006,.008,.03],mid:[.09,.025,.17],hor:[.42,.1,.46],gnd:[.02,.01,.03],sunC:[.1,.1,.2],cloudL:[.16,.06,.2],cloudD:[.02,.015,.05],sun:V(.3,.5,1),cov:.5,stars:.7});s.add(S);
  // отражения для краски: неоновые полосы вокруг машины
  const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50),new T.MeshBasicMaterial({color:new T.Color(.025,.02,.06),side:T.BackSide})));
  const eb=(x,y,z,w,h,d,r,g,b)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(r,g,b)}));m.position.set(x,y,z);e.add(m)};
  eb(-12,5,0,.5,1,40,9,1,6);eb(12,6,0,.5,1,40,.6,5,11);eb(0,14,6,14,.4,1.6,9,9,11);eb(0,14,-8,14,.4,1.6,8,8,10);eb(0,12,18,20,.6,.6,10,3,9);eb(-10,11,-14,3,3,1,11,6,1.4);eb(11,3,-12,1,2,6,10,2,1);eb(8,12,14,3,3,1,1,7,10);eb(0,4,-25,30,2,1,1.4,.5,2.6);
  s.environment=env(e);s.environmentIntensity=1.15;
  const mir=new T.Group();mir.scale.y=-1;s.add(mir);
  const rt=surf(256,(u,v)=>{const a=fbm(u,v,3),b=fbm(u,v,64,2),w=ss(.42,.6,a);return[lerp(.3,b*.8,w),.055+.05*b,.055+.05*b,.065+.05*b,lerp(.3,.9,w)]},.8);
  for(const k in rt)rt[k].repeat.set(3,120);
  const Z0=-80,LEN=760,road=mesh((()=>{const g=new T.PlaneGeometry(26,LEN);g.rotateX(-PI/2);return paint(g,'#fff',mat(0,0,Z0+LEN/2))})(),std({...rt,roughness:1,alphaMap:rt.roughnessMap,transparent:true,opacity:1.05,envMapIntensity:.6}));road.castShadow=false;s.add(road);
  const wt=(()=>{const n=128,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const cx=x>>3,cy=y>>3,i=(y*n+x)*4,h=hash(cx+cy*16,5),on=h>.52,ix=x&7,iy=y&7,k=on&&ix>0&&ix<7&&iy>1&&iy<7?.35+.65*hash(cx*3+cy*31,6):.018,w=hash(cx+cy*16,7);d[i]=255*k*(w>.3?1:.55);d[i+1]=255*k*(w>.3?.8:.75);d[i+2]=255*k*(w>.3?.5:1);d[i+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t})();
  const B=[],N=[],D=[],hdr=(r,g,b)=>new T.Color(r,g,b),NC=[[5,.25,2.4],[.2,2.4,5],[4.6,2,.25],[2,.35,5],[.2,3.6,2.6]];
  for(let i=0;i<112;i++){const sd=i%2?1:-1,z=Z0+(i>>1)*13.6,h=16+52*pow(hash(i,1),1.6),w=11+5*hash(i,2),x=sd*(19+w/2+8*hash(i,3)*(i%3));B.push(boxUV(w,h,12.4,'#fff',.045,x,h/2,z));const c=hdr(...NC[floor(hash(i,4)*5)]),X=x-sd*(w/2+.25);
    if(hash(i,5)>.35){const q=5+8*hash(i,6);N.push(box(.3,q,1.1+hash(i,7)*1.6,c,X,6+q/2+hash(i,8)*4,z+(hash(i,9)-.5)*6))}
    if(hash(i,10)>.45)N.push(box(.3,.35,11.5,hdr(...NC[floor(hash(i,11)*5)]),X,4.6,z));if(hash(i,12)>.6)N.push(box(.3,h*.8,.25,c,X,h*.45,z+5.8))
    if(hash(i,13)>.7)N.push(box(.4,3.4,6,c.clone().multiplyScalar(.45),X-sd*.5,9+hash(i,14)*9,z))}
  for(let i=0;i<38;i++){const z=Z0+i*20;for(const q of[1,-1]){D.push(cyl(.09,.13,8.5,'#24262c',q*12.4,4.25,z),box(2.6,.1,.16,'#24262c',q*11.3,8.4,z));N.push(box(1.5,.09,.34,hdr(9,7.2,4.8),q*10.6,8.32,z))}
    if(i%3==1){const c=hdr(...NC[(i/3|0)%5]);N.push(box(25.6,.28,.28,c,0,10.6,z),box(.28,10.6,.28,c,12.9,5.3,z),box(.28,10.6,.28,c,-12.9,5.3,z))}}
  for(const q of[1,-1]){D.push(box(.35,.75,LEN,'#3a3c44',q*12.7,.38,Z0+LEN/2));N.push(box(.06,.09,LEN,q>0?hdr(.4,3.4,6):hdr(6,.5,3.4),q*12.5,.72,Z0+LEN/2))}
  const mk=[];for(let i=0;i<95;i++)for(const x of[-4.2,4.2])mk.push(box(.16,.012,3.6,'#b9bcc4',x,.008,Z0+i*8));for(const x of[-11.6,11.6])mk.push(box(.2,.012,LEN,'#b9bcc4',x,.008,Z0+LEN/2));
  // набережная и река в конце улицы: трамплин, чёрная вода, мост
  const RZ=682,WY=-5;for(let i=0;i<26;i++){const q=i%2?1:-1,x=q*(24+(i>>1)*15+4*hash(i,60)),h=22+46*pow(hash(i,61),1.4),c=hdr(...NC[i%5]);B.push(boxUV(12,h,12,'#fff',.045,x,h/2,RZ-14-10*hash(i,62)));N.push(box(12.2,.35,.3,c,x,h*.98,RZ-7.6),box(.3,h*.7,.3,c,x+q*5.9,h*.45,RZ-7.6))}
  D.push(box(420,8,3,'#1b1e2a',0,-4.1,RZ+.2),box(420,.8,.5,'#2a2e3a',0,.5,RZ+1.4));N.push(box(420,.14,.12,hdr(.4,3.4,6),0,.98,RZ+1.5));
  D.push(box(9,.3,12.5,'#20222b',0,.95,RZ-5,-.17));for(let i=0;i<4;i++)for(const q of[1,-1])N.push(box(3.4,.06,.5,hdr(7,3.6,.4),q*1.5,.62+i*.44,RZ-8.6+i*2.6,-.17,q*.5));for(const q of[1,-1])N.push(box(.14,.2,12.5,hdr(7,3.6,.4),q*4.5,1.08,RZ-5,-.17));
  for(const x of[-30,34]){D.push(box(11,1.2,150,'#1d2130',x,4,RZ+70));for(const q of[1,-1]){N.push(box(.16,.2,150,hdr(...NC[x>0?3:1]),x+q*5.6,4.8,RZ+70));for(const z of[22,86]){D.push(box(1,34,1.6,'#262b3c',x+q*5,12,RZ+z));N.push(box(.2,24,.2,hdr(...NC[x>0?0:2]),x+q*5.6,17,RZ+z));for(let i=1;i<7;i++)for(const e of[1,-1])D.push(box(.12,.12,Math.hypot(i*5,24-i*2.6),'#4a5270',x+q*5,(29+4+i*0)/2+1.5-i*1.3,RZ+z+e*i*2.5,e*Math.atan2(24-i*2.6,i*5)))}}}
  const bm=std({map:null,roughness:.35,metalness:.2,color:'#0e1018',emissive:new T.Color(1,1,1),emissiveMap:wt,emissiveIntensity:.75,vertexColors:false}),ng=merge(N),nm=glow();
  const bl=mesh(merge(B),bm,false);s.add(bl,mesh(ng,nm,false),mesh(merge(D),std({roughness:.5,metalness:.4}),false),mesh(merge(mk),std({roughness:.6,emissive:new T.Color(.05,.05,.06)}),false));mir.add(mesh(ng,nm,false),mesh(bl.geometry,bm,false));
  const pm=c=>new T.MeshPhysicalMaterial({vertexColors:true,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.04}),dark=std({roughness:.3,metalness:0}),wheel=std({roughness:.35,metalness:.7}),head=new T.MeshBasicMaterial({color:new T.Color(5,5.6,7)}),tail=new T.MeshBasicMaterial({color:new T.Color(7,.25,.12)}),P=pm();
  const g1=carGeo('#f0a800'),g2=carGeo('#0b3fd0'),g3=carGeo('#c4101c'),M=u=>({paint:P,dark,wheel,head,tail,under:u}),cars=[[g1,radial(2.6,1.3,.1)],[g2,radial(.1,1.2,3)],[g3,radial(3,.1,.6)]].map(([g,u])=>[new Car(s,g,M(u)),new Car(mir,g,M(u))]);cars.forEach(c=>c[1].u.visible=false);
  const beam=radial(1.1,1.25,1.6),beams=cars.map(c=>{const b=new T.Mesh(new T.PlaneGeometry(5,17),beam);b.rotation.x=-PI/2;b.position.set(0,.04,9.5);c[0].g.add(b);return b});
  const wn=surf(128,(u,v)=>{const a=fbm(u,v,7,4);return[a,.02,.03,.06,.12]},1.6,26),wat=mesh(paint(new T.PlaneGeometry(420,170).rotateX(-PI/2),'#fff',mat(0,WY,RZ+85)),std({...wn,roughness:1,envMapIntensity:1.3}),false);s.add(wat);
  for(let i=0;i<30;i++){const c=NC[i%5],m=new T.Mesh(new T.PlaneGeometry(4+5*hash(i,70),46+20*hash(i,71)),radial(c[0]*.26,c[1]*.26,c[2]*.26));m.rotation.x=-PI/2;m.position.set((i-14.5)*7.5+4*hash(i,72),WY+.05+i*.002,RZ+20);s.add(m)}
  // обычные машины на дороге
  const sedan=c=>{const P=[rbox(1.8,.5,4.3,c,.16,0,.58,0),rbox(1.56,.5,2.2,c,.2,0,1.05,-.15),rbox(1.6,.34,1.9,'#07090d',.1,0,1.06,-.15),rbox(1.4,.36,2.28,'#07090d',.1,0,1.05,-.15)];for(const q of[1,-1])for(const z of[-1.35,1.35])P.push(cyl(.33,.33,.24,'#08080a',q*.82,.33,z,0,0,PI/2));P.push(box(.6,.12,.05,'#8a8d92',0,.55,-2.16));const g=new T.Group();g.add(mesh(merge(P),dark2));const l=[];for(const q of[1,-1])l.push(box(.42,.13,.06,hdr(5,.18,.1),q*.62,.68,-2.15),box(.36,.13,.06,hdr(5,5,4.4),q*.62,.62,2.15));g.add(mesh(merge(l),glow(),false));s.add(g);return g},dark2=std({roughness:.28,metalness:.25}),cab=[sedan('#c9ccd2'),sedan('#e0a512'),sedan('#3b5f8a')];
  const moon=new T.DirectionalLight(new T.Color(.5,.55,1),.9);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:60});moon.shadow.bias=-.001;s.add(moon,moon.target);
  const L1=new T.PointLight(new T.Color(1,.15,.6),160,30,1.7),L2=new T.PointLight(new T.Color(.15,.6,1),160,30,1.7),L3=new T.PointLight(new T.Color(1,.6,.25),0,24,1.7);s.add(L1,L2,L3);
  const pa=new Particles(s,{sun:V(0,1,.3),sunCol:[.5,.35,.6],amb:[.16,.12,.24],fog:[.05,.03,.1],fogD:.0062});
  const set=(i,...a)=>{cars[i][0].set(...a);cars[i][1].set(...a)},road3=(...L)=>cab.forEach((g,i)=>{const q=L[i];g.visible=!!q;if(q)g.position.set(q[0],0,q[1])}),show=a=>cars.forEach((c,i)=>c.forEach(o=>o.g.visible=a.includes(i)));
  const base=(z,t)=>{pa.begin();S.position.set(0,0,0);L1.position.set(-9,4,z+2+10*sin(t*9));L2.position.set(9,4,z+3-10*sin(t*9));L3.intensity=0;moon.target.position.set(0,0,z);moon.position.set(6,24,z-8);
    for(let i=0;i<70;i++){const v=hash(i,50);pa.p(STREAK,(hash(i,51)-.5)*24,((hash(i,52)*9-t*11)%9+9)%9,z-8+v*42,.014,.5,.55,.8,.5,1,0,0,.0,-.55,-.5)}};
  const nitro=(i,k,t)=>{if(k<=0)return;const c=cars[i][0].g;c.updateMatrixWorld(true);for(const q of[1,-1]){for(let j=0;j<16;j++){const u=(j/16+t*7)%1,p=V(q*.3,.35+u*.03,-2.45-u*2.5*k).applyMatrix4(c.matrixWorld),f=(1-u);pa.p(FIRE,p.x+(hash(j,1)-.5)*.12*u,p.y+(hash(j,2)-.5)*.12*u,p.z,(.24+.26*u)*k,(u<.3?1.6:8)*f,(u<.3?3.6:3.2)*f,(u<.3?10:.9)*f,f,1,j+t*20,hash(j,3))}const p=V(q*.3,.35,-2.6).applyMatrix4(c.matrixWorld);pa.p(GLOW,p.x,p.y,p.z,1.3*k*(1+.15*sin(t*90)),.6,.9,2.2,.7,1)}const p=V(0,.7,-3.4).applyMatrix4(c.matrixWorld);L3.position.copy(p);L3.intensity=130*k*(1+.25*sin(t*70))};
  const spray=(x,z,t,v,a=.3,w=.8,sm=0)=>{for(let j=0;j<22;j++){const u=(j/22+t*2.6)%1;for(const q of[1,-1])pa.p(SMOKE,x+q*(w+u*.7)+(hash(j,4)-.5)*.6*u,.14+u*(.55+sm*1.2)*hash(j,5),z-1.4-u*(5+sm*2),.3+u*(1.5+sm*1.6),.6+sm*.5,.58+sm*.45,.72+sm*.5,a*(1-u)*(1-u),0,j,hash(j,6))}};
  const FX={ex:1,bl:.17,lo:[.03,-.02,.14],hi:[1,.97,1.06],sat:1.2,th:1.1};
  return {scene:s,shots:{
    chase:{d:1.95,u(t,cam){show([0,1,2]);road3([.98,41.5+t*25],[-5.6,66+t*24],[5.4,112+t*22]);const n=ss(.45,.75,t),z=20+t*62+n*max(0,t-.5)*16;base(z,t);const w=sin(t*2.4+.4)*.5;
      set(0,-1.25+w,0,z,.05*cos(t*2.4+.4),-.05*cos(t*2.4),-.02*n,z,.03);const z2=33+t*62;set(1,3.1-ss(.6,1.5,t)*.35,0,z2,-.03,.03,0,z2);const z3=60+t*57;set(2,-4.6+t*.5,0,z3,.04,0,0,z3);
      nitro(0,n*(1.05+.15*sin(t*60)),t);nitro(1,.35,t+.3);spray(-1.25+w,z,t,1,.34);spray(3,z2,t+.2,1,.34);spray(-4.4,z3,t+.4,1,.3);
      if(t>.95)sparks(pa,t-.95,.6+w*.3,.22,z-.6,.6,1.8,-15,46,7,1.2);
      look(cam,[-2.2+w*.7,1.02-n*.12,z-6.1-n*.6],[.2+w*.4,.92,z+5],50+n*15,.05*sin(t*2.4),.05+n*.09,t,[[-1.0+w*.7,1.5-n*.2,z-6.4-n*.6],[-.75+w*.8,1.75,z+5],66+n*10]);return{...FX,rad:.07+n*.13,ctr:[.5,.52],ca:.005+n*.008}}},
    duel:{d:1.6,u(t,cam){show([0,1]);road3(0,0,[5.8,128+t*18]);const z=70+t*58,h=exp(-pow((t-.62)*5,2)),c=ss(.1,.6,t)*.42;base(z,t+2);set(0,-1.45+c-h*.02,0,z,.05*h+.02,-.05+h*.06,0,z,-.06);set(1,1.45-c*.55,0,z+.75,-.06*h,.04-h*.05,0,z,.07);
      spray(-1.1,z,t,1,.3);spray(1.2,z+.7,t+.3,1,.3);if(t>.5){sparks(pa,t-.5,-.02,.5,z+.6,1.2,3.4,-11,95,31,1.5,[10,5.5,1.8],.75);const f=exp(-(t-.5)*3);pa.p(GLOW,-.02,.55,z+.6,1.8,2.2,1.2,.4,f*(.7+.3*sin(t*80)),1);L3.position.set(0,.8,z+1.6);L3.intensity=90*f}
      const a=-.42+t*.34;look(cam,[sin(a)*5.6,.46+t*.1,z+cos(a)*5.7+.4],[0,.62,z+.6],43,-.07+t*.03,.05+h*.16,t,[[sin(a)*8,1.15+t*.2,z+cos(a)*8+.4],[.05,1.55,z+.6],58]);return{...FX,ex:1.05,rad:.045+h*.08,ctr:[.5,.45]}}},
    jump:{d:1.4,u(t,cam){show([0,2]);road3();const q=t*.6,z=RZ+3.5+q*30,y=2.6+q*7-q*q*6.5;base(z,q+4);set(0,-.6,y,z,.08,-.1+q*.12,-.24+q*.42,z*1.2);set(2,2.9,1.9+q*4.4-q*q*3,z-9.5,-.05,.05,-.2,z);cars.forEach(c=>c[1].g.visible=false);nitro(0,1.25,q*2.2);sparks(pa,q+.4,-.6,y-.1,z-2.2,.4,-1,-9,46,41,1.2);
      for(let i=0;i<30;i++){const a=hash(i,80),k=(a+q*1.5)%1;pa.p(SMOKE,-.6+(hash(i,81)-.5)*7,WY+.2+k*1.4,z-6+hash(i,82)*9,.8+k*2,.35,.3,.5,.16*(1-k),0,i,a)}
      look(cam,[-4.6+q*1.2,y-.9+q*.5,z+7.2-q*2.6],[.3,y+.1,z-1],44,.1,.05,t,[[-3.6+q*1.2,y-.7+q*.5,z+8.2-q*2.6],[.15,y-.15,z-1],60]);return{...FX,rad:.045,ctr:[.5,.55]}}}
  }};
}
