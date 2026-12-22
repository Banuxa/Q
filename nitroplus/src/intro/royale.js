// Сценка 1: королевская битва на закате
import {skin,T,V,sin,cos,PI,floor,exp,abs,max,min,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,boxUV,mesh,std,Particles,boom,muzzle,tracer,sky,look,SMOKE,GLOW,STREAK} from './core.js';
import {bodyParts,Rig,run,rifle,rbox,cyl,ball} from './body.js';
const WHITE=new T.Color('#e8eef4');
export function house(P,D,x,z,ry,w,d,h,col,seed=0,ruin=0,tiles=['#7c3f2c','#8a4933','#6f3a2a']){
  const m=mat(x,0,z,0,ry),A=(L,g)=>L.push(g.applyMatrix4(m)),fr='#4a3b2c',dk='#0c0d0f';
  A(P,boxUV(w,h,d,col,.25,0,h/2,0));A(P,boxUV(w+.12,.45,d+.12,'#8a8378',.4,0,.22,0));
  const win=(X,Y,Z,r)=>{A(D,box(1.05,1.25,.1,fr,X,Y,Z,0,r));A(D,box(.88,1.06,.13,dk,X,Y,Z,0,r));A(D,box(.05,1.06,.15,fr,X,Y,Z,0,r));A(D,box(.88,.05,.15,fr,X,Y+.12,Z,0,r));A(D,box(1.25,.09,.26,'#9b9386',X,Y-.68,Z,0,r))};
  for(const s of[1,-1]){const n=floor(w/2.3);for(let i=0;i<n;i++){const X=(i-(n-1)/2)*2.2;for(let f=0;f*2.9+2<h;f++){if(f==0&&i==(seed%n)&&s>0){A(D,box(1.15,2.25,.12,fr,X,1.12,s*d/2));A(D,box(.95,2.1,.15,'#1a1511',X,1.05,s*d/2))}else win(X,1.6+f*2.9,s*d/2,0)}}
    const q=floor(d/2.6);for(let i=0;i<q;i++)for(let f=0;f*2.9+2<h;f++)win(s*w/2,1.6+f*2.9,(i-(q-1)/2)*2.4,PI/2)}
  const rh=w*.26,L=Math.hypot(w/2+.5,rh+.25);if(!ruin){for(const s of[1,-1]){const a=Math.atan2(rh+.1,w/2+.4);for(let i=0;i<7;i++)A(D,box(L/7+.09,.07,d+.9,tiles[(i+seed)%3],s*(w/2+.45)*(i+.5)/7,h+rh*(1-(i+.5)/7)+.08+.02*(i%2),0,0,0,-s*(a-.05)))}
    const t=new T.BufferGeometry();for(const s of[1,-1]){const g=new T.BufferGeometry();const v=s>0?[-w/2,h,d/2-.01,w/2,h,d/2-.01,0,h+rh,d/2-.01]:[w/2,h,-d/2+.01,-w/2,h,-d/2+.01,0,h+rh,-d/2+.01];g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,w*.25,0,w*.12,rh*.25],2));g.computeVertexNormals();A(P,paint(g,col))}
    A(P,boxUV(.6,1.5,.6,'#8d6a55',.5,w*.22,h+rh*.75,d*.2))}
  else for(let i=0;i<16;i++){const k=hash(i,seed),e=i%2;A(P,boxUV(e?.35:w/8,.5+k*1.3,e?d/8:.35,col,.25,e?(i%4<2?-1:1)*(w/2-.17):(k-.5)*w*.9,h+.2+k*.4,e?(hash(i,9)-.5)*d*.9:(i%4?-1:1)*(d/2-.17)))}
}
export function pine(L,x,z,s,seed,snow=0){L.push(paint(new T.CylinderGeometry(.09*s,.2*s,2.2*s,7),'#3a2a1d',mat(x,1.1*s,z)));
  for(let j=0;j<9;j++){const k=j/8,g=new T.ConeGeometry((1.75-1.5*k)*s,1.35*s,13,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),Y=p.getY(i);if(Y<0){const r=.72+.5*hash(i%13,seed+j);p.setXYZ(i,X*r,Y-.22*s*hash(i%13,seed+j+3),Z*r)}}
    g.computeVertexNormals();const c=new T.Color().setHSL(.29+.03*hash(j,seed),.32,.13+.07*k);if(snow)c.lerp(WHITE,snow*(.45+.5*hash(j,seed+5)));L.push(paint(g,c,mat(x+.06*s*(hash(j,seed)-.5),(1.35+j*.66)*s,z,.05*(hash(j,seed+7)-.5),j*1.3)))}}
export function grass(scene,n,place,col1,col2,time,h=.42){
  const g=[];for(let i=0;i<5;i++){const a=i*1.3,b=new T.BufferGeometry(),w=.016,l=.06*(i-2),H=h*(.65+.4*hash(i,8));b.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,w*.7+l,H*.55,.02,-w,0,0,w*.7+l,H*.55,.02,-w*.7+l,H*.55,.02,-w*.7+l,H*.55,.02,w*.7+l,H*.55,.02,l*2.4,H,.05],3));b.setAttribute('normal',new T.Float32BufferAttribute(Array(9).fill([0,1,0]).flat(),3));const q=paint(b,'#fff',mat((hash(i,1)-.5)*.2,0,(hash(i,2)-.5)*.2,0,a));const N=q.attributes.normal;for(let k=0;k<9;k++)N.setXYZ(k,0,1,0);const C=q.attributes.color,P=q.attributes.position;for(let k=0;k<9;k++){const v=.35+.65*P.getY(k)/h;C.setXYZ(k,v,v,v)}g.push(q)}
  const m=std({side:T.DoubleSide,roughness:.75});m.onBeforeCompile=s=>{s.uniforms.tm=time;s.vertexShader='uniform float tm;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float hh=position.y*position.y*1.6;vec3 ip=instanceMatrix[3].xyz;transformed.x+=hh*(sin(tm*3.+ip.x*.6+ip.z*.4)*.35+.3);transformed.z+=hh*cos(tm*2.6+ip.x*.5)*.25;')
    s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')};
  const o=new T.InstancedMesh(merge(g),m,n),c1=new T.Color(col1),c2=new T.Color(col2),c=new T.Color();for(let i=0;i<n;i++){const [x,y,z,s]=place(i);o.setMatrixAt(i,mat(x,y,z,0,hash(i,5)*6.28,0,s,s*(.7+.7*hash(i,6)),s));o.setColorAt(i,c.lerpColors(c1,c2,hash(i,7)))}
  o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o}
const SOL={cloth:'#3d6486',sleeve:'#3d6486',pants:'#4a4a3c',vest:'#32372d',pouch:'#464b38',helmet:'#46503d',pack:'#5a5138',scarf:'#8a7a55'},FOE={cloth:'#6b5c42',pants:'#3a3a36',vest:'#26282a',helmet:'#35383a',scarf:'#4a1f1a',pack:'#3d3a30'};
export default function(env){
  const s=new T.Scene(),sun=V(-.42,.2,-1).normalize(),time={value:0},fog=[.62,.36,.22];
  s.fog=new T.FogExp2(new T.Color(...fog).multiplyScalar(.8),.008);
  const S=sky({top:[.045,.11,.27],mid:[.2,.24,.36],hor:[.95,.45,.2],gnd:[.3,.2,.13],sunC:[5,2.6,1],cloudL:[1.15,.55,.3],cloudD:[.12,.12,.2],sun,cov:.56});s.add(S);s.environment=env(S);s.environmentIntensity=.75;
  const L=new T.DirectionalLight(new T.Color(1,.62,.32),6.5);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:120});L.shadow.bias=-.0006;L.shadow.normalBias=.03;s.add(L,L.target);
  const PL=new T.PointLight(new T.Color(1,.55,.2),0,40,1.6);s.add(PL);const MZ=new T.PointLight(new T.Color(1,.7,.35),0,14,1.8);s.add(MZ);
  const gt=surf(256,(u,v)=>{const a=fbm(u,v,6),b=fbm(u,v,48,2);return[a*.5+b*.35,.4+.4*b*a,.38+.4*b*a,.26+.3*a*b,.95]},1.6,40);
  const gg=new T.PlaneGeometry(400,400,100,100);gg.rotateX(-PI/2);{const p=gg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);p.setY(i,r>60?(noise(x*.02+9,z*.02+9,64)*22-4)*ss(60,150,r):0);const k=ss(5,2.2,abs(x+sin(z*.08)*1.5)+noise(x,z,64)*1.5);c.set([lerp(.52,.95,k),lerp(.58,.72,k),lerp(.26,.46,k)],i*3)}gg.setAttribute('color',new T.BufferAttribute(c,3));gg.computeVertexNormals()}
  const gr=mesh(gg,std({...gt,roughness:1}));gr.castShadow=false;s.add(gr);
  const pt=surf(256,(u,v)=>{const a=fbm(u,v,4),b=fbm(u,v,32,3),k=ss(.6,.64,a),br=(v*16%1<.12||((u*8+(floor(v*16)%2)*.5)%1)<.06)?0:1;return[k?.1+br*.25:.7+b*.25,lerp(.72+.28*a-.1*b,.36+.16*br,k),lerp(.7+.28*a-.1*b,.25+.08*br,k),lerp(.66+.28*a-.1*b,.2+.05*br,k),.92]},1.5);
  const AT=[],P=[],D=[],C=['#d8c9a6','#c9b9a0','#b9b3a2','#d2b48c'];
  house(P,D,-9,-9,.15,7,6,5.9,C[0],1);house(P,D,9.5,-14,-.2,8,6,3.1,C[3],2);house(P,D,-10,-24,.1,8,7,3.1,C[2],0,1);house(P,D,10,-30,0,7,7,5.9,C[1],1);house(P,D,-13,6,PI/2-.1,8,6,3.1,C[1],2);house(P,D,13,3,-PI/2+.1,7,6,3.1,C[0],1);house(P,D,-2,-46,.3,9,7,5.9,C[3],1,1);house(P,D,-26,-30,.6,8,7,3.1,C[0],2);house(P,D,27,-20,-.4,8,7,3.1,C[2],2);
  for(let i=0;i<14;i++){const a=hash(i,31),z=-4-i*3.1;D.push(rbox(.9,.8,.9,'#6d4f30',.03,(i%2?4.3:-4.4)+a,.4,z,0,a*3));if(i%3==0)D.push(rbox(.7,.6,.7,'#7a5a36',.03,(i%2?4.3:-4.4)+a,1.1,z,0,a*5))}
  for(let i=0;i<26;i++)D.push(cyl(.06,.07,1.1,'#4c3b2a',(i%2?5.6:-5.7),.55,-28+i*1.9),box(.05,.12,3.8,'#5a4632',(i%2?5.6:-5.7),.85,-28+i*1.9));
  for(let i=0;i<34;i++){const a=PI*(.02+.96*i/33)+PI,r=44+30*hash(i,40);pine(D,cos(a)*r,sin(a)*r+6,1.5+1.3*hash(i,41),i)}for(const [x,z,k] of[[-5.5,-17,1.2],[6.4,-23,1.3],[15,-6,1.4],[-17,-14,1.5],[-7,-36,1.6],[17,-34,1.7],[7.5,9,1.2]])pine(D,x,z,k,x*7|0);
  s.add(mesh(merge(P),std({...pt,roughness:1})),mesh(merge(D),std({side:T.DoubleSide,roughness:.85})));
  grass(s,11000,i=>{let x=(hash(i,1)-.5)*30,z=hash(i,2)*44-32;const e=x+sin(z*.08)*1.5;if(abs(e)<2.3)x+=(e<0?-1:1)*(1.6+hash(i,3)*4);return[x,0,z,.6+.8*hash(i,4)]},'#6f7a2e','#c0a552',time);
  const cl=skin({roughness:.82},{amt:.45,camo:.55,sc:1.6}),hero=new Rig(bodyParts(SOL),cl),gun=mesh(rifle(),std({roughness:.4,metalness:.55}));hero.b.ch.add(gun);hero.gun=gun;s.add(hero.root);
  const mk=(o)=>{const r=new Rig(bodyParts(o),cl),g=mesh(gun.geometry,gun.material);r.b.ch.add(g);r.gun=g;s.add(r.root);return r},m1=mk({...SOL,cloth:'#5c6b48',sleeve:'#5c6b48'}),foes=[mk(FOE),mk(FOE)];
  const AG=[];for(let i=0;i<46;i++){const a=hash(i,100)*6.28,r=16+hash(i,101)*56,x=cos(a)*r,z=-72+sin(a)*r*.8;if(i<20)AG.push([x,z]);else for(let j=0;j<7;j++)pine(AT,x+hash(j,i)*14-7,z+hash(j,i+1)*14-7,1.5+1.2*hash(j,i+2),j)}
  const AP=[];for(const [i,[x,z]] of AG.entries())house(AP,AT,x*1.05,z,hash(i,102)*3,8,7,i%3?3.1:5.9,C[i%4],i);
  const air=new T.Group(),isle=(()=>{const g=new T.CircleGeometry(150,96,0,PI*2);g.rotateX(-PI/2);const h=new T.RingGeometry(.01,1,120,26);h.rotateX(-PI/2);const p=h.attributes.position,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x),R=100+17*sin(a*3+1)+9*sin(a*7)+5*sin(a*13+2),X=x*R,Z=z*R,k=ss(1,.86,r),q=noise(X*.05+40,Z*.05+40,64),y=k*2.6*q*ss(.95,.5,r)-2.5+2.4*ss(1,.95,r);p.setXYZ(i,X,y,Z*.9);const b=ss(.965,.93,r);c.set([lerp(1,.34+.3*q,b),lerp(.86,.62+.2*q,b),lerp(.58,.2+.1*q,b)],i*3)}h.setAttribute('color',new T.BufferAttribute(c,3));h.computeVertexNormals();return h})();
  const sea=surf(256,(u,v)=>{const a=fbm(u,v,10,4);return[a,.12,.4,.5,.2]},2.2,60),seaM=mesh((()=>{const g=new T.PlaneGeometry(2400,2400);g.rotateX(-PI/2);return paint(g,'#ffffff')})(),std({...sea,roughness:1}),false),land=mesh(isle,std({map:gt.map,roughness:1}));seaM.position.set(0,-1.6,-120);land.position.set(4,0,-62);air.add(seaM,land);  air.add(mesh(merge(AP),std({...pt,roughness:1})),mesh(merge(AT),std({side:T.DoubleSide})));s.add(air);
  // парашюты и самолёт
  const can=(c1,c2)=>{const L=[];for(let i=0;i<14;i++){const g=new T.SphereGeometry(2.6,4,10,i/14*2*PI,2*PI/14,0,PI*.46);L.push(paint(g,i%2?c1:c2,mat(0,3.6,0,0,0,0,1,.78,1)));const a=i/14*2*PI;const x=cos(a)*2.55,z=sin(a)*2.55,l=Math.hypot(x,z,3.6);if(i%2)L.push(paint(new T.CylinderGeometry(.008,.008,l,3),'#ddd',new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(x,3.7,z).normalize())).setPosition(x/2,1.85+.4,z/2)))}return merge(L)};
  const cm=std({side:T.DoubleSide,roughness:.7}),ch=[];cm.emissive=new T.Color(.08,.05,.03);const cg=[can('#e8b52a','#2a2d30'),can('#d9d2c0','#8a3a2c'),can('#c9c4b4','#3d5a78')];
  for(let i=0;i<9;i++){const o=mesh(cg[i?1+i%2:0],cm);s.add(o);ch.push(o)}const jump=[];for(let i=0;i<4;i++){jump.push(mk(i?FOE:SOL))}
  const pl=mesh(merge([paint(new T.CapsuleGeometry(1.7,17,6,16),'#6d7470',mat(0,0,0,PI/2)),box(30,.28,3,'#626965',0,1.2,1),box(10,.22,2,'#626965',0,1,-9.5),box(.25,4,2.6,'#626965',0,2.8,-9.6,-.25),...[-9,-4.6,4.6,9].flatMap(x=>[paint(new T.CapsuleGeometry(.55,2.4,4,10),'#4f5552',mat(x,.95,2.2,PI/2)),cyl(1.7,1.7,.03,'#2b2e2d',x,.95,3.9,PI/2)])]),std({roughness:.5,metalness:.3}));s.add(pl);
  const pa=new Particles(s,{sun,sunCol:[2.6,1.35,.62],amb:[.34,.3,.36],fog:[.5,.29,.18],fogD:.008});
  const base=(t,x,z)=>{s.fog.density=.008;time.value=t;L.target.position.set(x,0,z);L.position.copy(L.target.position).addScaledVector(sun,60);pa.begin();PL.intensity=MZ.intensity=0;
    for(let i=0;i<14;i++){const u=hash(i,60);pa.p(SMOKE,-22+i*3.6+t*.8,2+u*3,-40-u*10,9+u*7,.3,.25,.24,.13,0,i,u)} // дымка
    for(let i=0;i<8;i++)pa.p(SMOKE,-3+t+i*.9,5+i*2.6+t,-44-i,4+i*1.5,.1,.09,.09,.62*(1-i/9),0,i+t*.2,hash(i,61));
    for(let i=0;i<60;i++){const u=hash(i,62),v=hash(i,63);pa.p(GLOW,x-7+u*14+sin(t+i)*.4,.2+((v*4+t*.35*u)%4),z-6+hash(i,64)*11,.025+.03*u,1.6,.9,.4,.8,1)}};
  const vis=(a)=>{for(const o of[hero,m1,...foes])o.root.visible=a.includes(o);const c=a==='air';ch.forEach(o=>o.visible=c);jump.forEach(o=>o.root.visible=c);pl.visible=air.visible=c;gr.visible=!c};
  const ex=(l,t)=>{let b=0;for(const [t0,x,y,z,k,sd] of l){const f=boom(pa,t-t0,x,y,z,k,sd);if(f>b){b=f;PL.position.set(x,y+1.6*k,z);PL.intensity=f*420*k}}return b};
  return {scene:s,shots:{
    run:{d:2.15,u(t,cam){const q=t<1.25?t:1.25+(t-1.25)*.62,z=-9+q*6.6;vis([hero,m1,foes[0]]);base(q,0,z);const p=run(q*1.72,{lean:.34,stride:.56});p.gun=[-.1,.12,.27];p.gunR=[.12,.75,.25];p.hyaw=sin(q*2)*.12;p.lean+=.16*exp(-abs(q-1.1)*7);hero.root.position.set(.15,0,z);hero.root.rotation.y=.03;hero.pose(p);
      const p2=run(q*1.65+.35,{lean:.3});p2.gun=[-.1,.12,.27];p2.gunR=[.1,.7,.2];m1.root.position.set(-2.1,0,z-3.1);m1.root.rotation.y=.05;m1.pose(p2);
      const p3=run(q*1.7+.7,{lean:.3});p3.gun=[-.1,.12,.27];p3.gunR=[.1,.7,.2];foes[0].root.position.set(2.3,0,z-7);foes[0].root.rotation.y=-.05;foes[0].pose(p3);
      const n=cam.aspect<.8?.6:1,b=ex([[.28,-4.6*n,0,-13,1.25,3],[.98,3.3*n,0,-4.6,1.35,11],[-.4,7*n,0,-26,1.7,5],[1.55,-3.4*n,0,-1.6,1.1,17]],q);
      for(let i=0;i<11;i++){const k=(q-.05-i*.15)/.16,a=hash(i,70);tracer(pa,V(-9+a*18,3+a*2,-40),V(-3.5+hash(i,71)*7,.7+a,16),k,[9,4.5,1.3],.06,7)}
      for(let i=0;i<8;i++){const v=q-.15-i*.2,x=-1.6+hash(i,72)*3.4,zz=z-1+hash(i,73)*2;if(v>0&&v<.7)for(let j=0;j<4;j++)pa.p(SMOKE,x,.1+j*.28*v*5*(1-v),-9+(.15+i*.2)*6.6+hash(i,73)*2.4,.2+v*.9,.42,.33,.22,(1-v/.7)*.6,0,j+i,hash(j,i))}
      look(cam,[1.05-q*.3,.62+q*.1,z+3.5-q*.25],[-.12,1.12,z-.6],46,-.05,.05+b*.55,q,[[.75-q*.2,.72+q*.1,z+3.6-q*.25],[.08,1.3,z-.6],62]);return{ex:.95,bl:.13,rad:.035+b*.07,lo:[-.02,.04,.12],hi:[1.05,1,.93],sat:1.12,ctr:[.5,.5]}}},
    fire:{d:1.5,u(t,cam){const q=t*.85;vis([hero,m1]);base(q+4,-1,-6);const n=floor(q/.105),dt=q-n*.105,on=q>.1&&q<1.35,rc=on?exp(-dt*26):0;
      hero.root.position.set(0,0,-6);hero.root.rotation.y=.42;hero.pose({hy:.62,lean:.2,twist:-.12,hp:.06,hyaw:-.08,fL:[.14,.09,.36],fR:[-.13,.1,-.42],pR:.9,gun:[-.06,.33,.25-rc*.045],gunR:[-.12+rc*.03,.1,0]});
      hero.root.updateMatrixWorld(true);const mz=V(0,.01,.76).applyMatrix4(gun.matrixWorld),dr=V(0,0,1).transformDirection(gun.matrixWorld);
      if(on){const k=muzzle(pa,dt,mz.x,mz.y,mz.z,dr.x,dr.y,dr.z,1,n);MZ.position.copy(mz).addScaledVector(dr,.3);MZ.intensity=k*9;tracer(pa,mz,mz.clone().addScaledVector(dr,60),dt/.1,[9,5,1.6],.045,6);
        for(let i=0;i<6;i++){const m=n-i,v=q-m*.105;if(m>0){const a=hash(m,80);pa.p(STREAK,mz.x-dr.x*.75-(1.4+a)*v,mz.y+.05+(1.9+a)*v-4.9*v*v,mz.z-dr.z*.7+.6*v,.022,2.4,1.5,.5,1,.3,0,0,sin(m+v*30)*.06,cos(m+v*30)*.06,.02)}}}
      m1.root.position.set(-2.4,0,-8.6);m1.root.rotation.y=.25;const k2=exp(-((q+.05)%.12)*26);m1.pose({hy:.86,lean:.16,fL:[.15,.09,.25],fR:[-.13,.09,-.25],gun:[-.06,.33,.25-k2*.04],gunR:[-.12,.1,0]});m1.root.updateMatrixWorld(true);{const w=V(0,.01,.76).applyMatrix4(m1.gun.matrixWorld);muzzle(pa,(q+.05)%.12,w.x,w.y,w.z,.35,.05,1,.9,n+50)}
      const b=ex([[.5,cam.aspect<.8?2.4:5.5,1.2,-13.5,2.1,23],[.72,cam.aspect<.8?4:8.5,2,-15,1.8,29],[-.8,-7,0,-22,1.8,9]],q);
      for(let i=0;i<7;i++)tracer(pa,V(14+i,3,26),V(-4+hash(i,75)*7,.6+hash(i,76)*1.6,-18),(q-.1-i*.19)/.16,[2,6,2.2],.06,7);
      const a=.62-q*.22;look(cam,[sin(a)*2.55,.52,-6+cos(a)*2.55],[.1,.98,-6.2],44,.06,.05+b*.6,q,[[sin(a)*3,.6,-6+cos(a)*3],[-.12,1.12,-6.2],58]);return{ex:.95,bl:.13,rad:b*.12,lo:[-.02,.04,.12],hi:[1.05,1,.93],sat:1.12}}},
    drop:{d:1.6,u(t,cam){vis('air');base(t,0,-10);s.fog.density=.0042;const y=46-t*5;ch.forEach((o,i)=>{const x=i?(hash(i,90)-.5)*52:0,z=i?-14-hash(i,91)*34:0,Y=i?y-9+hash(i,92)*20-t*(1+i*.2):y;o.position.set(x,Y+1.2,z);o.rotation.set(sin(t*1.7+i)*.09,i,cos(t*1.4+i*2)*.1);if(jump[i]){const r=jump[i];r.root.position.set(x,Y,z);r.root.rotation.y=PI+sin(t+i)*.1;r.pose({hy:.93,lean:.05,fL:[.16,.16,.16+sin(t*3)*.08],fR:[-.14,.14,-.06],aL:[.32,.92,.05],aR:[-.32,.92,.05],eL:[1,-.2,-.4],eR:[-1,-.2,-.4],gun:[0,.1,.24],gunR:[1.2,.3,.6],freeL:1,freeR:1,hp:.25})}});
      pl.position.set(-24+t*13,59,-46);pl.rotation.set(0,PI/2,0);L.target.position.set(0,y,0);L.position.set(0,y,0).addScaledVector(sun,60);
      look(cam,[1.9-t*.3,y+3.6,5.6],[.4,y+.9,-3],62,.07-t*.05,.05,t,[[1.3-t*.3,y+3.2,7.4],[.2,y+.9,-3],70]);return{ex:.95,bl:.13,lo:[-.02,.04,.12],hi:[1.05,1,.93],sat:1.12}}}
  }};
}
