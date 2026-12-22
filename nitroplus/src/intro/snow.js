// Сценка: снежный перевал, стрельба с колена, дымовая граната и бомба
import {skin,T,V,sin,cos,PI,floor,exp,abs,max,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,mesh,std,glow,Particles,boom,muzzle,tracer,sky,look,SMOKE,GLOW,STREAK} from './core.js';
import {bodyParts,Rig,run,rifle,rbox,cyl} from './body.js';import {house,pine} from './royale.js';
const WIN={cloth:'#cdd5da',sleeve:'#cdd5da',pants:'#8d989f',vest:'#39434a',pouch:'#4b565d',helmet:'#dde4e8',pack:'#5b666c',scarf:'#b5432e',boot:'#23262a'};
export default function(env){
  const s=new T.Scene(),sun=V(.5,.3,-1).normalize(),fog=[.56,.68,.84];s.fog=new T.FogExp2(new T.Color(...fog).multiplyScalar(.8),.011);
  const S=sky({top:[.1,.26,.58],mid:[.3,.5,.8],hor:[.86,.86,.9],gnd:[.7,.76,.85],sunC:[4,3.3,2.4],cloudL:[1.2,1.15,1.1],cloudD:[.4,.48,.62],sun,cov:.5});s.add(S);s.environment=env(S);s.environmentIntensity=.6;
  const L=new T.DirectionalLight(new T.Color(1,.86,.68),4.4);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:110});L.shadow.bias=-.0006;L.shadow.normalBias=.03;s.add(L,L.target);
  const PL=new T.PointLight(new T.Color(1,.55,.2),0,40,1.6),MZ=new T.PointLight(new T.Color(1,.7,.35),0,14,1.8);s.add(PL,MZ);
  const st=surf(256,(u,v)=>{const a=fbm(u,v,5),b=fbm(u,v,40,2);return[a*.9+b*.2,.8+.12*a,.84+.12*a,.92+.08*a,.75]},1.5,40);
  const gg=new T.PlaneGeometry(400,400,110,110);gg.rotateX(-PI/2);{const p=gg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z+10),h=ss(44,150,r)*(14+82*pow(fbm(x*.004+.3,z*.004+.6,4,4),1.3)+noise(x*.09,z*.09,64)*9);p.setY(i,h+.25*noise(x*.2+5,z*.2+5,64)*ss(4,12,abs(x)));const k=h>10?ss(.56,.7,noise(x*.13+3,z*.13+8,64)):0;c.set([lerp(1,.3,k),lerp(1,.34,k),lerp(1,.42,k)],i*3)}gg.setAttribute('color',new T.BufferAttribute(c,3));gg.computeVertexNormals()}
  s.add(mesh(gg,std({...st,roughness:1})));
  const P=[],D=[],tl=['#e6edf3','#dbe4ec','#eef3f7'],pt=surf(128,(u,v)=>{const a=fbm(u,v,4),b=fbm(u,v,32,2);return[b*.4,.6+.4*a,.6+.4*a,.6+.4*a,.9]},.4);
  for(const [x,z,r,w,d,h,c] of[[-8.5,-13,.2,7,6,3.1,'#7a5a3e'],[8.5,-17,-.25,8,6,3.1,'#8a6a48'],[-9,-28,.1,8,7,5.9,'#8b8f94'],[11,-31,-.1,8,7,3.1,'#6e5138'],[0,-46,.2,9,7,5.9,'#8b8f94'],[12,2,-1.4,7,6,3.1,'#7a5a3e']])house(P,D,x,z,r,w,d,h,c,x*x|0,0,tl);
  for(let i=0;i<48;i++){const a=PI+PI*(.02+.96*(i/47)),r=30+34*hash(i,1);pine(D,cos(a)*r,sin(a)*r+4,1.5+1.4*hash(i,2),i,1)}for(const [x,z,k] of[[-5,-8,1.2],[5.6,-10,1.35],[-4.6,-20,1.4],[4,-25,1.3],[-13,-4,1.5],[8,-4,1.1]])pine(D,x,z,k,x*7+99|0,1);
  for(let i=0;i<10;i++){const a=hash(i,31);D.push(rbox(.9,.7,.9,'#6a4d30',.03,(i%2?3.4:-3.5)+a,.35,-9-i*2.7,0,a*3),rbox(.94,.12,.94,'#eaf0f5',.05,(i%2?3.4:-3.5)+a,.74,-9-i*2.7,0,a*3))}
  for(let i=0;i<6;i++)D.push(rbox(.6,.2,.34,['#8a8468','#7c775e'][i%2],.09,-1.5+i*.56,.09,-5.05,0,.1*sin(i*3)),rbox(.56,.05,.3,'#eaf0f5',.025,-1.5+i*.56,.2,-5.05,0,.1*sin(i*3)));
  s.add(mesh(merge(P),std({...pt,roughness:1})),mesh(merge(D),std({side:T.DoubleSide,roughness:.85})));
  // бомба: заряды, плата, табло
  const bz=9,bomb=new T.Group();bomb.add(mesh(merge([rbox(.62,.05,.44,'#3b3d38',.02,0,.05,0),...[-.2,0,.2].map(x=>rbox(.17,.13,.36,'#8d7a4a',.03,x,.14,0)),rbox(.6,.02,.05,'#15171a',.005,0,.2,.1),rbox(.6,.02,.05,'#15171a',.005,0,.2,-.1),rbox(.32,.06,.2,'#1b1e22',.015,0,.235,0),cyl(.006,.006,.34,'#c02a1c',.12,.24,.09,0,0,1.2),cyl(.006,.006,.34,'#2a6fd0',-.12,.24,.1,0,0,-1.1),cyl(.008,.008,.2,'#222',.14,.34,-.07)]),std({roughness:.5})));
  const seg=[];const dg=(n,x)=>{const M=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f][n],h=.034,Q=[[0,h,1],[h/2,h/2,0],[h/2,-h/2,0],[0,-h,1],[-h/2,-h/2,0],[-h/2,h/2,0],[0,0,1]];Q.forEach(([a,b,f],i)=>{if(M>>i&1)seg.push(box(f?h*.8:.007,.004,f?.007:h*.8,new T.Color(9,.5,.25),x+a,.268,-b))})};dg(0,-.1);dg(0,-.045);dg(0,.045);dg(7,.1);bomb.add(mesh(merge(seg),glow(),false));bomb.position.set(0,0,bz);bomb.rotation.y=.35;s.add(bomb);
  const RL=new T.PointLight(new T.Color(1,.08,.04),0,5,1.6);RL.position.set(.05,.45,bz);s.add(RL);
  const cl=skin({roughness:.82},{amt:.35,camo:.5,sc:1.6}),gm=std({roughness:.4,metalness:.55}),gg2=rifle(),mk=o=>{const r=new Rig(bodyParts(o),cl),g=mesh(gg2,gm);r.b.ch.add(g);r.gun=g;s.add(r.root);return r},A=mk(WIN),B=mk({...WIN,cloth:'#aeb8be',sleeve:'#aeb8be',scarf:'#37566e'});
  const pa=new Particles(s,{sun,sunCol:[1.7,1.45,1.15],amb:[.5,.58,.7],fog:[.45,.55,.68],fogD:.011});
  const base=(t,z)=>{pa.begin();PL.intensity=MZ.intensity=RL.intensity=0;L.target.position.set(0,0,z);L.position.copy(L.target.position).addScaledVector(sun,55);
    for(let i=0;i<230;i++){const v=.7+hash(i,20)*.9;pa.p(GLOW,((hash(i,21)*14+t*1.6+sin(t*2+i)*.2)%14)-7,(hash(i,22)*6+12-t*v)%6,z-8+hash(i,23)*13,.035+.05*hash(i,24),1.5,1.55,1.7,.85,.55)}
    for(let i=0;i<12;i++)pa.p(SMOKE,-18+i*3.4+t*1.5,1+hash(i,25)*3,-34-hash(i,26)*8,9,.6,.66,.75,.13,0,i,hash(i,27))};
  const FX={ex:.82,bl:.12,lo:[0,.02,.08],hi:[1.02,1,.98],sat:1.12,vig:.5,th:1.4};
  return {scene:s,shots:{
    fire:{d:1.5,u(t,cam){const q=t*.85;base(q+2,-6);bomb.visible=false;A.root.visible=B.root.visible=true;const n=floor(q/.105),dt=q-n*.105,on=q>.1&&q<1.35,rc=on?exp(-dt*26):0;
      A.root.position.set(0,0,-6);A.root.rotation.y=.42;A.pose({hy:.62,lean:.2,twist:-.12,hp:.06,hyaw:-.08,fL:[.14,.09,.36],fR:[-.13,.1,-.42],pR:.9,gun:[-.06,.33,.25-rc*.045],gunR:[-.12+rc*.03,.1,0]});A.root.updateMatrixWorld(true);const mz=V(0,.01,.76).applyMatrix4(A.gun.matrixWorld),dr=V(0,0,1).transformDirection(A.gun.matrixWorld);
      if(on){const k=muzzle(pa,dt,mz.x,mz.y,mz.z,dr.x,dr.y,dr.z,1,n);MZ.position.copy(mz).addScaledVector(dr,.3);MZ.intensity=k*9;tracer(pa,mz,mz.clone().addScaledVector(dr,60),dt/.1,[9,5,1.6],.045,6);
        for(let i=0;i<6;i++){const m=n-i,v=q-m*.105;if(m>0){const a=hash(m,80);pa.p(STREAK,mz.x-dr.x*.75-(1.4+a)*v,mz.y+.05+(1.9+a)*v-4.9*v*v,mz.z-dr.z*.7+.6*v,.022,2.4,1.5,.5,1,.3,0,0,sin(m+v*30)*.06,cos(m+v*30)*.06,.02)}}}
      const p=run(q*1.5+.2,{lean:.36,stride:.5});p.gun=[-.1,.12,.27];p.gunR=[.12,.75,.25];B.root.position.set(-2.1-q*.4,0,-11.5+q*4.2);B.root.rotation.y=.1;B.pose(p);
      const tl2=cam.aspect<.8,X=tl2?2.3:5,b=boom(pa,q-.5,X,.6,-13,1.9,23,0);if(q>.5){const w=q-.5;PL.position.set(X,2.4,-13);PL.intensity=b*260;for(let i=0;i<44;i++){const a=hash(i,60)*6.28,u=hash(i,61),v=4+8*u,Y=(5+6*hash(i,62))*w-7*w*w;if(Y>-.2)pa.p(SMOKE,X+cos(a)*v*w,.3+Y,-13+sin(a)*v*w*.8,.35+w*2.2*u+.3,1,1.05,1.15,.75*exp(-w*1.3),0,a+w,u)}}
      const gx=tl2?-2.4:-4.6;for(let i=0;i<24;i++){const u=(i/24+t*.35)%1;pa.p(SMOKE,gx+sin(i*2.1)*u*1.6+u*.8,.2+u*3.4,-14+cos(i*1.7)*u*1.5,.7+u*2.8,.95,1,1.08,.6*(1-u)*ss(0,.08,u),0,i+t*.4,hash(i,63))}
      for(let i=0;i<7;i++)tracer(pa,V(14+i,3,26),V(-4+hash(i,75)*7,.6+hash(i,76)*1.6,-18),(q-.1-i*.19)/.16,[7,2.2,1],.06,7);
      const a=.62-q*.22;look(cam,[sin(a)*2.55,.52,-6+cos(a)*2.55],[.1,.98,-6.2],44,.06,.05+b*.6,q,[[sin(a)*3,.6,-6+cos(a)*3],[-.12,1.1,-6.2],54]);return{...FX,rad:b*.12}}},
    bomb:{d:1.2,u(t,cam){base(t+6,bz-3);bomb.visible=true;A.root.visible=true;B.root.visible=true;const bl=exp(-((t*5)%1)*5);RL.intensity=9*bl;pa.p(GLOW,.02,.3,bz,.5,5*bl,.35*bl,.2*bl,1,1);pa.p(GLOW,.12,.45,bz-.05,.09,20*bl+1,1.4*bl,.8*bl,1,1);
      const f=(o,x,z,ph,r)=>{const p=run(t*1.75+ph,{lean:.36});p.gun=[-.1,.12,.27];p.gunR=[.12,.75,.25];o.root.position.set(x,0,z-t*5.2);o.root.rotation.y=PI+r;o.pose(p)};f(A,-.35,bz-1.7,.1,.05);f(B,.75,bz-3.2,.6,-.08);
      look(cam,[.32-t*.12,.5,bz+.98-t*.1],[.0,.42,bz-.6],52,.06,.05,t,[[.24-t*.1,.55,bz+1.15-t*.1],[.02,.55,bz-.6],56]);return{...FX}}}
  }};
}
