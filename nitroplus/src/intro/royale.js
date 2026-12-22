// Сценка 1: королевская битва днём, как в самой игре
import {skin,T,V,sin,cos,PI,floor,exp,abs,max,min,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,boxUV,mesh,std,Particles,boom,muzzle,tracer,sky,look,SMOKE,GLOW,STREAK} from './core.js';
import {run,rifle,rbox,cyl,ball} from './body.js';import {Man} from './man.js';import {PIC,photoSky,ground,cards,FIR,BUSH,CLUMP} from './pics.js';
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
export const pine=(L,x,z,s,seed,y=0)=>L.push({x,y:y-.1*s,z,w:4.4*s,h:8.4*s,c:FIR[(seed&1)],r:hash(seed,3)*3,t:new T.Color().setHSL(.24+.08*hash(seed,4),.12,.72+.22*hash(seed,5))});
export const bush=(L,x,z,s,seed,y=0)=>L.push({x,y:y-.25*s,z,w:3*s,h:3*s,c:BUSH[seed&3],r:hash(seed,3)*3,t:new T.Color().setHSL(.2+.06*hash(seed,4),.3,.8+.15*hash(seed,5))});
export function grass(scene,n,place,col1,col2,time,h=.42){
  const g=[];for(let i=0;i<5;i++){const a=i*1.3,b=new T.BufferGeometry(),w=.016,l=.06*(i-2),H=h*(.65+.4*hash(i,8));b.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,w*.7+l,H*.55,.02,-w,0,0,w*.7+l,H*.55,.02,-w*.7+l,H*.55,.02,-w*.7+l,H*.55,.02,w*.7+l,H*.55,.02,l*2.4,H,.05],3));b.setAttribute('normal',new T.Float32BufferAttribute(Array(9).fill([0,1,0]).flat(),3));const q=paint(b,'#fff',mat((hash(i,1)-.5)*.2,0,(hash(i,2)-.5)*.2,0,a));const N=q.attributes.normal;for(let k=0;k<9;k++)N.setXYZ(k,0,1,0);const C=q.attributes.color,P=q.attributes.position;for(let k=0;k<9;k++){const v=.35+.65*P.getY(k)/h;C.setXYZ(k,v,v,v)}g.push(q)}
  const m=std({side:T.DoubleSide,roughness:.75});m.onBeforeCompile=s=>{s.uniforms.tm=time;s.vertexShader='uniform float tm;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float hh=position.y*position.y*1.6;vec3 ip=instanceMatrix[3].xyz;transformed.x+=hh*(sin(tm*3.+ip.x*.6+ip.z*.4)*.35+.3);transformed.z+=hh*cos(tm*2.6+ip.x*.5)*.25;')
    s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')};
  const o=new T.InstancedMesh(merge(g),m,n),c1=new T.Color(col1),c2=new T.Color(col2),c=new T.Color();for(let i=0;i<n;i++){const [x,y,z,s]=place(i);o.setMatrixAt(i,mat(x,y,z,0,hash(i,5)*6.28,0,s,s*(.7+.7*hash(i,6)),s));o.setColorAt(i,c.lerpColors(c1,c2,hash(i,7)))}
  o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o}
const SOL={1:0xb8781a,3:0xb8842a},GRN={1:0x6f8a58,3:0x5a6648},FOE={1:0xa83a2c,3:0x3c3a38};
export default function(env){
  const s=new T.Scene(),sun=V(-.5,.52,-.8).normalize(),time={value:0},fog=[.6,.72,.86];
  s.fog=new T.FogExp2(new T.Color(...fog).multiplyScalar(.85),.0045);
  const S=photoSky(PIC.sky,{sun,u:.06,k:.95,sat:1.3,hot:.6,gnd:[.3,.34,.26],hor:[.5,.64,.82,.3],sunC:[.8,.7,.5]});s.add(S);s.environment=env(S);s.environmentIntensity=1.1;
  const L=new T.DirectionalLight(new T.Color(1,.9,.72),5.2);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:120});L.shadow.bias=-.0006;L.shadow.normalBias=.03;s.add(L,L.target);const FL=new T.DirectionalLight(new T.Color(.8,.86,1),1.7);FL.position.set(5,7,12);s.add(FL);
  const PL=new T.PointLight(new T.Color(1,.55,.2),0,40,1.6);s.add(PL);const MZ=new T.PointLight(new T.Color(1,.7,.35),0,14,1.8);s.add(MZ);
  const gg=new T.PlaneGeometry(400,400,100,100);gg.rotateX(-PI/2);{const p=gg.attributes.position,c=new Float32Array(p.count*3).fill(1);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);p.setY(i,r>60?(noise(x*.02+9,z*.02+9,64)*22-4)*ss(60,150,r):0)}gg.setAttribute('color',new T.BufferAttribute(c,3));gg.computeVertexNormals()}
  const GA='#465724',GB='#7d6442',gr=mesh(gg,ground({ca:GA,cb:GB,road:'smoothstep(3.3,1.9,abs(wp.x+sin(wp.z*.08)*1.5)+(gm-.38)*7.)*step(length(wp.xz),75.)'}));gr.castShadow=false;s.add(gr);
  const pt={map:PIC.wall,normalMap:PIC.wallN,color:new T.Color(2.1,2.1,2.1)},wd={map:PIC.wood,normalMap:PIC.woodN,color:new T.Color(2.3,2.3,2.3),roughness:.8};
  const AT=[],P=[],D=[],W=[],F=[],C=['#e2ddd0','#cfc8b8','#c4c3bd','#dccbaa'];
  house(P,D,-9,-9,.15,7,6,5.9,C[0],1);house(P,D,9.5,-14,-.2,8,6,3.1,C[3],2);house(P,D,-10,-24,.1,8,7,3.1,C[2],0,1);house(P,D,10,-30,0,7,7,5.9,C[1],1);house(P,D,-13,6,PI/2-.1,8,6,3.1,C[1],2);house(P,D,13,3,-PI/2+.1,7,6,3.1,C[0],1);house(P,D,-2,-46,.3,9,7,5.9,C[3],1,1);house(P,D,-26,-30,.6,8,7,3.1,C[0],2);house(P,D,27,-20,-.4,8,7,3.1,C[2],2);
  for(let i=0;i<14;i++){const a=hash(i,31),z=-4-i*3.1,x=(i%2?4.3:-4.4)+a,cr=(w,y,r)=>{W.push(boxUV(w,w,w,'#b98a58',1/w,x,y,z,0,r));for(const q of[1,-1])for(const e of[1,-1])W.push(box(.07,w+.03,.07,'#7a5534',x+cos(r)*q*w/2+sin(r)*e*w/2,y,z-sin(r)*q*w/2+cos(r)*e*w/2,0,r))};cr(1,.5,a*3);if(i%3==0)cr(.75,1.37,a*5)}
  for(let i=0;i<26;i++)D.push(cyl(.06,.07,1.1,'#4c3b2a',(i%2?5.6:-5.7),.55,-28+i*1.9),box(.05,.12,3.8,'#5a4632',(i%2?5.6:-5.7),.85,-28+i*1.9));
  for(let i=0;i<60;i++){const a=PI*(.02+.96*i/59)+PI,r=34+34*hash(i,40);pine(F,cos(a)*r,sin(a)*r+6,1.1+.8*hash(i,41),i);if(i%2)bush(F,cos(a+.05)*(r-9),sin(a+.05)*(r-9)+6,1.1+.7*hash(i,42),i>>1)}for(const [x,z,k] of[[-5.5,-17,1.2],[6.4,-23,1.3],[15,-6,1.4],[-17,-14,1.5],[-7,-36,1.6],[17,-34,1.7],[7.5,9,1.2]])pine(F,x,z,k*.95,abs(x*7|0));for(const [x,z,k] of[[-6.6,-3,.55],[5.8,-8.5,.6],[-5.2,-21,.8],[6.8,-3.5,.5],[-6,-12.5,.5],[7,-18,.9]])bush(F,x,z,k,abs(x*7|0));
  s.add(mesh(merge(P),std({...pt,roughness:1})),mesh(merge(D),std({side:T.DoubleSide,roughness:.85})),mesh(merge(W),std(wd)));const fl=cards(F,{planes:3,time,gain:2.6});fl.castShadow=true;s.add(fl);
  // живая трава: снимки кустиков вдоль дороги и у домов
  const TF=[];for(let i=0;i<5200;i++){let x=(hash(i,1)-.5)*34,z=hash(i,2)*46-34;const e=x+sin(z*.08)*1.5;if(abs(e)<2.6)x+=(e<0?-1:1)*(1.5+hash(i,3)*4);const k=hash(i,6),d=.55+.6*hash(i,4),q=k<.62?2:k<.8?1:k<.9?0:3;TF.push({x,y:-.03,z,w:d*1.25,h:d*(q==2?.52:.62),c:CLUMP[q],r:hash(i,5)*3,t:new T.Color().setHSL(.14+.07*hash(i,7),.3,.5+.2*hash(i,8))})}
  const gsm=cards(TF,{map:PIC.blades,time,flat:1,wind:.07,test:.3,gain:1.35});s.add(gsm);
  const gg2=rifle(),gm=std({roughness:.4,metalness:.55}),mk=(o,w=0)=>{const r=new Man('sol',w,o),g=mesh(gg2,gm);r.b.ch.add(g);r.gun=g;s.add(r.root);return r},hero=mk(SOL),gun=hero.gun,m1=mk(GRN,1),foes=[mk(FOE),mk(FOE,1)];
  const AG=[],AF=[];for(let i=0;i<46;i++){const a=hash(i,100)*6.28,r=16+hash(i,101)*56,x=cos(a)*r,z=-72+sin(a)*r*.8;if(i<20)AG.push([x,z]);else for(let j=0;j<7;j++)pine(AF,x+hash(j,i)*14-7,z+hash(j,i+1)*14-7,.75+.5*hash(j,i+2),j,1)}for(let i=0;i<420;i++){const a=hash(i,110)*6.28,r=92*Math.sqrt(hash(i,111)),x=4+cos(a)*r,z=-62+sin(a)*r*.9;(i%3?bush:pine)(AF,x,z,i%3?.8+.6*hash(i,112):.6+.4*hash(i,112),i,1+hash(i,113))}
  const AP=[];for(const [i,[x,z]] of AG.entries())house(AP,AT,x*1.05,z,hash(i,102)*3,8,7,i%3?3.1:5.9,C[i%4],i);
  const air=new T.Group(),isle=(()=>{const g=new T.CircleGeometry(150,96,0,PI*2);g.rotateX(-PI/2);const h=new T.RingGeometry(.01,1,120,26);h.rotateX(-PI/2);const p=h.attributes.position,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x),R=100+17*sin(a*3+1)+9*sin(a*7)+5*sin(a*13+2),X=x*R,Z=z*R,k=ss(1,.86,r),q=noise(X*.05+40,Z*.05+40,64),y=k*2.6*q*ss(.95,.5,r)-2.5+2.4*ss(1,.95,r);p.setXYZ(i,X,y,Z*.9);const b=ss(.965,.93,r);c.set([lerp(3.4,1,b),lerp(2.4,1,b),lerp(3.4,1,b)],i*3)}h.setAttribute('color',new T.BufferAttribute(c,3));h.computeVertexNormals();return h})();
  const sea=surf(256,(u,v)=>{const a=fbm(u,v,10,4);return[a,.03,.15,.25,.16]},1.1,60),seaM=mesh((()=>{const g=new T.PlaneGeometry(2400,2400);g.rotateX(-PI/2);return paint(g,'#ffffff')})(),std({...sea,roughness:1,envMapIntensity:.8}),false),land=mesh(isle,ground({ca:'#4a5c26',cb:'#94794e',rep:.09,road:'max(smoothstep(2.6,1.7,abs(wp.x-4.+14.*sin(wp.z*.045)+(gm-.38)*6.)),smoothstep(2.4,1.6,abs(wp.z+58.+11.*sin(wp.x*.05)+(gm-.38)*6.)))'}));seaM.position.set(0,-1.6,-120);land.position.set(4,0,-62);air.add(seaM,land);  air.add(mesh(merge(AP),std({...pt,roughness:1})),mesh(merge(AT),std({side:T.DoubleSide})),cards(AF,{planes:2,time,gain:2.6}));s.add(air);
  // парашюты и самолёт
  const can=(c1,c2)=>{const L=[];for(let i=0;i<14;i++){const g=new T.SphereGeometry(2.6,4,10,i/14*2*PI,2*PI/14,0,PI*.46);L.push(paint(g,i%2?c1:c2,mat(0,3.6,0,0,0,0,1,.78,1)));const a=i/14*2*PI;const x=cos(a)*2.55,z=sin(a)*2.55,l=Math.hypot(x,z,3.6);if(i%2)L.push(paint(new T.CylinderGeometry(.008,.008,l,3),'#ddd',new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(x,3.7,z).normalize())).setPosition(x/2,1.85+.4,z/2)))}return merge(L)};
  const cm=std({side:T.DoubleSide,roughness:.7}),ch=[];cm.emissive=new T.Color(.08,.05,.03);const cg=[can('#8fa046','#ece9dc'),can('#e9b22c','#ece9dc'),can('#c9c4b4','#3d6a98')];
  for(let i=0;i<9;i++){const o=mesh(cg[i?1+i%2:0],cm);s.add(o);ch.push(o)}const jump=[];for(let i=0;i<4;i++){jump.push(mk([SOL,GRN,FOE,FOE][i],i%2))}
  const pl=mesh(merge([paint(new T.CapsuleGeometry(1.7,17,6,16),'#6d7470',mat(0,0,0,PI/2)),box(30,.28,3,'#626965',0,1.2,1),box(10,.22,2,'#626965',0,1,-9.5),box(.25,4,2.6,'#626965',0,2.8,-9.6,-.25),...[-9,-4.6,4.6,9].flatMap(x=>[paint(new T.CapsuleGeometry(.55,2.4,4,10),'#4f5552',mat(x,.95,2.2,PI/2)),cyl(1.7,1.7,.03,'#2b2e2d',x,.95,3.9,PI/2)])]),std({roughness:.5,metalness:.3}));s.add(pl);
  const pa=new Particles(s,{sun,sunCol:[1.9,1.7,1.35],amb:[.42,.46,.54],fog:[.5,.6,.72],fogD:.0045});
  const base=(t,x,z)=>{s.fog.density=.0045;time.value=t;L.target.position.set(x,0,z);L.position.copy(L.target.position).addScaledVector(sun,60);pa.begin();PL.intensity=MZ.intensity=0;
    for(let i=0;i<14;i++){const u=hash(i,60);pa.p(SMOKE,-22+i*3.6+t*.8,2+u*3,-40-u*10,9+u*7,.4,.44,.5,.05,0,i,u)} // дымка
    for(let i=0;i<8;i++)pa.p(SMOKE,-3+t+i*.9,5+i*2.6+t,-44-i,4+i*1.5,.1,.09,.09,.62*(1-i/9),0,i+t*.2,hash(i,61));
    for(let i=0;i<60;i++){const u=hash(i,62),v=hash(i,63);pa.p(GLOW,x-7+u*14+sin(t+i)*.4,.2+((v*4+t*.35*u)%4),z-6+hash(i,64)*11,.02+.02*u,.9,.85,.6,.4,1)}};
  const vis=(a)=>{for(const o of[hero,m1,...foes])o.root.visible=a.includes(o);const c=a==='air';ch.forEach(o=>o.visible=c);jump.forEach(o=>o.root.visible=c);pl.visible=air.visible=c;gr.visible=!c};
  const ex=(l,t)=>{let b=0;for(const [t0,x,y,z,k,sd] of l){const f=boom(pa,t-t0,x,y,z,k,sd);if(f>b){b=f;PL.position.set(x,y+1.6*k,z);PL.intensity=f*230*k}}return b};
  return {scene:s,shots:{
    run:{d:2.15,u(t,cam){const q=t<1.25?t:1.25+(t-1.25)*.62,z=-9+q*6.6;vis([hero,m1,foes[0]]);base(q,0,z);const p=run(q*1.72,{lean:.34,stride:.56});p.gun=[-.1,.12,.27];p.gunR=[.12,.75,.25];p.hyaw=sin(q*2)*.12;p.lean+=.16*exp(-abs(q-1.1)*7);hero.root.position.set(.15,0,z);hero.root.rotation.y=.03;hero.pose(p);
      const p2=run(q*1.65+.35,{lean:.3});p2.gun=[-.1,.12,.27];p2.gunR=[.1,.7,.2];m1.root.position.set(-2.1,0,z-3.1);m1.root.rotation.y=.05;m1.pose(p2);
      const p3=run(q*1.7+.7,{lean:.3});p3.gun=[-.1,.12,.27];p3.gunR=[.1,.7,.2];foes[0].root.position.set(2.3,0,z-7);foes[0].root.rotation.y=-.05;foes[0].pose(p3);
      const n=cam.aspect<.8?.6:1,b=ex([[.28,-4.6*n,0,-13,1.25,3],[.98,3.3*n,0,-4.6,1.35,11],[-.4,7*n,0,-26,1.7,5],[1.55,-3.4*n,0,-1.6,1.1,17]],q);
      for(let i=0;i<11;i++){const k=(q-.05-i*.15)/.16,a=hash(i,70);tracer(pa,V(-9+a*18,3+a*2,-40),V(-3.5+hash(i,71)*7,.7+a,16),k,[9,4.5,1.3],.06,7)}
      for(let i=0;i<8;i++){const v=q-.15-i*.2,x=-1.6+hash(i,72)*3.4,zz=z-1+hash(i,73)*2;if(v>0&&v<.7)for(let j=0;j<4;j++)pa.p(SMOKE,x,.1+j*.28*v*5*(1-v),-9+(.15+i*.2)*6.6+hash(i,73)*2.4,.2+v*.9,.42,.33,.22,(1-v/.7)*.6,0,j+i,hash(j,i))}
      look(cam,[1.05-q*.3,.62+q*.1,z+3.5-q*.25],[-.12,1.12,z-.6],46,-.05,.05+b*.55,q,[[.75-q*.2,.72+q*.1,z+3.6-q*.25],[.08,1.3,z-.6],62]);return{ex:.82,bl:.1,rad:.035+b*.07,lo:[0,.01,.04],hi:[1.04,1,.95],sat:1.14,vig:.45,ctr:[.5,.5]}}},
    fire:{d:1.5,u(t,cam){const q=t*.85;vis([hero,m1]);base(q+4,-1,-6);const n=floor(q/.105),dt=q-n*.105,on=q>.1&&q<1.35,rc=on?exp(-dt*26):0;
      hero.root.position.set(0,0,-6);hero.root.rotation.y=.42;hero.pose({hy:.62,lean:.2,twist:-.12,hp:.06,hyaw:-.08,fL:[.14,.09,.36],fR:[-.13,.1,-.42],pR:.9,gun:[-.06,.33,.25-rc*.045],gunR:[-.12+rc*.03,.1,0]});
      hero.root.updateMatrixWorld(true);const mz=V(0,.01,.76).applyMatrix4(gun.matrixWorld),dr=V(0,0,1).transformDirection(gun.matrixWorld);
      if(on){const k=muzzle(pa,dt,mz.x,mz.y,mz.z,dr.x,dr.y,dr.z,1,n);MZ.position.copy(mz).addScaledVector(dr,.3);MZ.intensity=k*9;tracer(pa,mz,mz.clone().addScaledVector(dr,60),dt/.1,[9,5,1.6],.045,6);
        for(let i=0;i<6;i++){const m=n-i,v=q-m*.105;if(m>0){const a=hash(m,80);pa.p(STREAK,mz.x-dr.x*.75-(1.4+a)*v,mz.y+.05+(1.9+a)*v-4.9*v*v,mz.z-dr.z*.7+.6*v,.022,2.4,1.5,.5,1,.3,0,0,sin(m+v*30)*.06,cos(m+v*30)*.06,.02)}}}
      m1.root.position.set(-2.4,0,-8.6);m1.root.rotation.y=.25;const k2=exp(-((q+.05)%.12)*26);m1.pose({hy:.86,lean:.16,fL:[.15,.09,.25],fR:[-.13,.09,-.25],gun:[-.06,.33,.25-k2*.04],gunR:[-.12,.1,0]});m1.root.updateMatrixWorld(true);{const w=V(0,.01,.76).applyMatrix4(m1.gun.matrixWorld);muzzle(pa,(q+.05)%.12,w.x,w.y,w.z,.35,.05,1,.9,n+50)}
      const b=ex([[.5,cam.aspect<.8?2.4:5.5,1.2,-13.5,2.1,23],[.72,cam.aspect<.8?4:8.5,2,-15,1.8,29],[-.8,-7,0,-22,1.8,9]],q);
      for(let i=0;i<7;i++)tracer(pa,V(14+i,3,26),V(-4+hash(i,75)*7,.6+hash(i,76)*1.6,-18),(q-.1-i*.19)/.16,[2,6,2.2],.06,7);
      const a=.62-q*.22;look(cam,[sin(a)*2.55,.52,-6+cos(a)*2.55],[.1,.98,-6.2],44,.06,.05+b*.6,q,[[sin(a)*3,.6,-6+cos(a)*3],[-.12,1.12,-6.2],58]);return{ex:.82,bl:.1,rad:b*.12,lo:[0,.01,.04],hi:[1.04,1,.95],sat:1.14,vig:.45}}},
    drop:{d:1.6,u(t,cam){vis('air');base(t,0,-10);s.fog.density=.0022;const y=46-t*5;ch.forEach((o,i)=>{const x=i?(hash(i,90)-.5)*52:0,z=i?-14-hash(i,91)*34:0,Y=i?y-9+hash(i,92)*20-t*(1+i*.2):y;o.position.set(x,Y+1.2,z);o.rotation.set(sin(t*1.7+i)*.09,i,cos(t*1.4+i*2)*.1);if(jump[i]){const r=jump[i];r.root.position.set(x,Y,z);r.root.rotation.y=PI+sin(t+i)*.1;r.pose({hy:.93,lean:.05,fL:[.16,.16,.16+sin(t*3)*.08],fR:[-.14,.14,-.06],aL:[.32,.92,.05],aR:[-.32,.92,.05],eL:[1,-.2,-.4],eR:[-1,-.2,-.4],gun:[0,.1,.24],gunR:[1.2,.3,.6],freeL:1,freeR:1,hp:.25})}});
      pl.position.set(-24+t*13,59,-46);pl.rotation.set(0,PI/2,0);L.target.position.set(0,y,0);L.position.set(0,y,0).addScaledVector(sun,60);
      look(cam,[1.9-t*.3,y+3.6,5.6],[.4,y+.9,-3],62,.07-t*.05,.05,t,[[1.3-t*.3,y+3.2,7.4],[.2,y+.9,-3],70]);return{ex:.82,bl:.1,lo:[0,.01,.04],hi:[1.04,1,.95],sat:1.14,vig:.45}}}
  }};
}
