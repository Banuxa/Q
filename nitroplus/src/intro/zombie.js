// Сценка 3: ночь, туман, орда и красный фальшфейер
import {skin,T,V,sin,cos,PI,floor,exp,abs,max,min,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,boxUV,mesh,std,Particles,muzzle,sparks,sky,look,SMOKE,GLOW,STREAK,FIRE} from './core.js';
import {bodyParts,Rig,Crowd,run,shotgun,rbox,cyl,ball,limb} from './body.js';import {house} from './royale.js';import {carGeo} from './car.js';
export default function(env){
  const s=new T.Scene(),fg=[.035,.06,.075];s.fog=new T.FogExp2(new T.Color(...fg),.045);
  const S=sky({top:[.008,.014,.03],mid:[.02,.035,.055],hor:[.06,.1,.12],gnd:[.01,.015,.02],sunC:[.25,.35,.45],cloudL:[.1,.14,.18],cloudD:[.01,.015,.025],sun:V(.3,.42,-1),cov:.62,sp:900});s.add(S);s.environment=env(S);s.environmentIntensity=.8;
  const back=V(.25,.42,-1).normalize(),K=new T.DirectionalLight(new T.Color(.5,.75,1),4.6);K.castShadow=true;K.shadow.mapSize.set(2048,2048);Object.assign(K.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:70});K.shadow.bias=-.0008;K.shadow.normalBias=.03;K.position.copy(back).multiplyScalar(35);s.add(K,K.target);
  const FL=new T.PointLight(new T.Color(1,.09,.035),0,26,1.5),MZ=new T.PointLight(new T.Color(1,.72,.4),0,22,1.5),FB=new T.PointLight(new T.Color(1,.45,.14),60,20,1.6);FB.position.set(-5.6,1.7,-9);s.add(FL,MZ,FB);
  const rt=surf(256,(u,v)=>{const a=fbm(u,v,4),b=fbm(u,v,64,2),c=abs(fbm(u+.3,v,6,4)-.5)<.012?1:0,w=ss(.5,.42,a);return[b*.5*(1-w)-c*.4,.13+.08*b-.08*c,.13+.08*b-.08*c,.125+.08*b-.08*c,lerp(.85,.12,w)]},.35,14);
  const gr=mesh((()=>{const g=new T.PlaneGeometry(120,120);g.rotateX(-PI/2);return paint(g,'#fff')})(),std({...rt,roughness:1}));s.add(gr);
  const P=[],D=[],pt=surf(128,(u,v)=>{const a=fbm(u,v,4),b=fbm(u,v,32,2);return[b*.4,.5+.4*a,.5+.4*a,.48+.4*a,.9]},.3);
  for(let i=0;i<5;i++){house(P,D,-11,-22+i*8.6,PI/2,8,7,i%2?8.8:5.9,'#6d7072',i,i%2);house(P,D,11,-20+i*8.6,-PI/2,8,7,i%2?5.9:8.8,'#6a6660',i+1,(i+1)%2)}
  house(P,D,1,-34,0,12,7,11.7,'#5d6264',2,1);
  for(const z of[-14,-3,8])for(const q of[1,-1])D.push(cyl(.06,.1,6.4,'#2a2d30',q*6.2,3.2,z+q),box(1.5,.09,.14,'#2a2d30',q*5.5,6.35,z+q));
  for(let i=0;i<60;i++){const a=hash(i,2);D.push(rbox(.15+a*.5,.1+a*.22,.15+hash(i,3)*.5,'#55585a',.02,(hash(i,4)<.5?-1:1)*(3+hash(i,5)*4),.06,-18+hash(i,6)*26,a*2,a*9))}
  D.push(cyl(.33,.31,.9,'#4b3322',-5.6,.45,-9));for(let i=0;i<3;i++)D.push(box(2.6,.3,.12,'#7a7264',3.6-i*.2,.95-i*.3,-10.6,0,.3),box(.12,1.1,.12,'#4a4238',2.6+i,.5,-10.7,.2,.3));
  s.add(mesh(merge(P),std({...pt,roughness:1})),mesh(merge(D),std({side:T.DoubleSide,roughness:.8})));
  const cg=carGeo('#4a4f50'),rust=std({roughness:.62,metalness:.35,color:'#a08a78'}),dk=std({roughness:.5});for(const [x,z,r,k] of[[4.3,-5.2,.7,.05],[-4.7,-13,-.5,-.04],[4.9,3.5,-2.5,0]]){const g=new T.Group();g.add(mesh(cg.B,rust),mesh(cg.K,dk));for(const q of[1,-1])for(const w of[-1.38,1.36]){const h=mesh(cg.W,dk);h.position.set(q*.9,.36,w);g.add(h)}g.position.set(x,-.02,z);g.rotation.set(0,r,k);g.scale.setScalar(1.05);s.add(g)}
  const Zp=bodyParts({bare:1,cloth:'#4d5148',sleeve:'#77806a',pants:'#3a3c40',skin:'#7d8a6c',glove:'#7d8a6c',boot:'#23201c',vest:'#3a3c40',extra(p){p.ch.push(rbox(.2,.13,.05,'#4a1410',.02,.05,.2,.1),rbox(.09,.2,.05,'#36100d',.02,-.08,.07,.085),ball(.05,'#7d8a6c',.1,.36,.08),...[...Array(14)].map((_,i)=>{const a=i/14*6.283,l=.1+.13*hash(i,8);return box(.075,l,.012,'#4d5148',sin(a)*.165,-.12-l/2,cos(a)*.115,.12*cos(a),a,(hash(i,9)-.5)*.3)}),...[...Array(5)].map((_,i)=>rbox(.2,.012,.03,'#a89c84',.005,.02,.12+i*.028,.106)));p.he.push(rbox(.075,.055,.03,'#1a0503',.012,0,.055,.098),rbox(.085,.02,.05,'#6d7a5c',.008,0,.02,.09),rbox(.05,.03,.03,'#1a120e',.012,.036,.137,.09),rbox(.05,.03,.03,'#1a120e',.012,-.036,.137,.09),rbox(.13,.03,.05,'#66735a',.012,0,.165,.085,.3),ball(.1,'#241d18',0,.17,-.025,0,0,0,.9,1,.95),...[0,1,2,3,4,5,6].map(i=>box(.02,.09+.05*hash(i,1),.012,'#241d18',(i-3)*.025,.21,-.06,-.9,0,(i-3)*.2)));for(let i=0;i<3;i++)p.fo.push(rbox(.012,.075,.014,'#5f6b52',.005,-.02+i*.02,-.35,.02,-.35))}});
  const N=64,cr=new Crowd(s,Zp,skin({roughness:.92},{amt:1,sc:1.5,blood:.9}),N),h2=V(),cl=skin({roughness:.75},{amt:.55});
  const hero=new Rig(bodyParts({cloth:'#6a4a2c',sleeve:'#6a4a2c',pants:'#30353d',vest:'#292b2c',face:1,pouch:'#3b3528',skin:'#c19272',pack:'#4a4433',extra(p){p.he.push(ball(.108,'#2b1c12',0,.165,-.02,0,0,0,.93,1.05,1.02),rbox(.09,.04,.03,'#2b1c12',.012,0,.055,.1),rbox(.19,.035,.2,'#2f3a2c',.015,0,.235,.02))}}),cl),sg=mesh(shotgun(),std({roughness:.42,metalness:.35}));hero.b.ch.add(sg);hero.gun=sg;s.add(hero.root);
  const fl=mesh(merge([cyl(.018,.018,.26,'#8a1c14',0,0,0)]),cl);hero.b.foL.add(fl);fl.position.set(0,-.31,.06);fl.rotation.set(PI/2-.5,0,0);
  const pa=new Particles(s,{sun:back,sunCol:[.35,.5,.6],amb:[.05,.075,.09],fog:fg,fogD:.045});
  const zp=(i,ph,re)=>{const a=hash(i,20),b=hash(i,21),p=run(ph,{lean:.38+.34*a,stride:.44,lift:.26+.1*b,hy:.86});p.hr=(a-.5)*.9;p.hp=-.15+b*.3;p.hyaw=(b-.5)*.7;p.roll+=(b-.5)*.3;const w=sin(ph*6.3+a*9)*.12;p.aL=[.14+a*.12,.22+re*.24+w,.24+re*.3];p.aR=[-.14-b*.12,.2+re*.26-w,.22+re*.32];p.eL=[.8,-.3,-.3];p.eR=[-.8,-.3,-.3];if(i%5==0)p.aL=[.24,-.12,.05];return p};
  const eyes=(k)=>{const M=cr.r.b.he.matrixWorld;for(const q of[1,-1]){h2.set(q*.036,.138,.115).applyMatrix4(M);pa.p(GLOW,h2.x,h2.y,h2.z,.075,1.3*k,.55*k,.1*k,1,1);pa.p(GLOW,h2.x,h2.y,h2.z,.022,8*k,4.5*k,1*k,1,1)}};
  const base=(t,zc)=>{pa.begin();MZ.intensity=FL.intensity=0;FB.intensity=55*(.8+.4*noise(t*9,2,64));K.target.position.set(0,0,zc);K.position.copy(back).multiplyScalar(35).add(K.target.position);
    for(let i=0;i<26;i++){const u=hash(i,30);pa.p(SMOKE,(hash(i,31)-.5)*17+t*.5,.3+u*1.2,-20+i*.95,3.2+u*3,.7,.78,.8,.17,0,i+t*.05,u)}
    pa.p(GLOW,1.2,3.4,-21,17,.75,1.05,1.25,1,1);pa.p(GLOW,-2.6,2.6,-20,9,.5,.75,.95,1,1);for(let i=0;i<14;i++){const u=(i/14+t*1.3)%1;pa.p(FIRE,-5.6+(hash(i,32)-.5)*.35,.9+u*1.1,-9+(hash(i,33)-.5)*.35,.55*(1-u*.5),5*(1-u),2.2*(1-u),.5*(1-u),1-u,1,i+t*3,hash(i,34))}
    for(let i=0;i<46;i++)pa.p(STREAK,(hash(i,35)-.5)*12,((hash(i,36)*6-t*8)%6+6)%6,zc-7+hash(i,37)*12,.009,.3,.42,.5,.4,1,0,0,-.03,-.4,0)};
  const FX={ex:1.25,bl:.17,lo:[.0,.04,.09],hi:[.98,1,1.04],sat:1.1,vig:.75};
  return {scene:s,shots:{
    flare:{d:1.95,u(t,cam){base(t,-2);hero.root.visible=true;sg.visible=true;const on=t-.32,k=on<0?0:clamp(on*9)*(1+.5*exp(-on*6))*(.86+.28*noise(t*26,4,64)),up=ss(.3,.95,t);
      hero.root.position.set(0,0,0);hero.root.rotation.y=.1-.22*ss(.7,1.8,t);hero.pose({hy:.89,lean:.08,twist:-.1,hyaw:.35-.8*ss(.8,1.3,t),hp:-.05,fL:[.2,.09,.2],fR:[-.2,.09,-.16],gun:[-.2,.06,.22],gunR:[.12,.2,0],freeL:1,aL:[lerp(.26,.52,up),lerp(.2,.8,up),lerp(.38,.12,up)],eL:[1,-.4,-.1]});
      hero.root.updateMatrixWorld(true);const f=V(0,.15,0).applyMatrix4(fl.matrixWorld);FL.position.copy(f);FL.position.y+=.12;FL.intensity=k*19;
      if(on>0){pa.p(GLOW,f.x,f.y,f.z,1.15*k,1.5,.12,.05,.8,1);pa.p(GLOW,f.x,f.y,f.z,.3,14*k,6*k,4*k,1,1);sparks(pa,on,f.x,f.y,f.z,.2,1.5,.5,60,5,.5,[10,2.6,1.2],1.1);for(let i=0;i<14;i++){const u=(i/14+t*.8)%1;pa.p(SMOKE,f.x+u*.5+(hash(i,1)-.5)*.3*u,f.y+u*1.5,f.z-u*.3,.15+u*1.1,2.2,.35,.25,.3*(1-u),0,i+t,hash(i,3))}}
      for(let i=0;i<N;i++){const row=floor(i/8),a=(i%8-3.5)/8*(2+row*.5)+(hash(i,40)-.5)*.2,r=max(1.75,3.1+row*1.45+hash(i,41)*.8-t*(1.15+.5*hash(i,42))),x=sin(a)*r*1.15,z=-cos(a)*r;cr.set(i,x,0,z,atan(-x,-z)+(hash(i,43)-.5)*.4,.95+.14*hash(i,44),zp(i,t*1.25+hash(i,45),clamp(1.6-r*.22)));eyes(.35+.65*clamp(k))}cr.end();
      look(cam,[.75-t*.38,1.12+t*.1,2.75-t*.22],[-.02,1.42,-1],50,-.04,.03,t,[[.55-t*.3,1.12+t*.1,3.35-t*.25],[.08,1.55,-1],60]);return{...FX,fl:0}}},
    rush:{d:1.5,u(t,cam){const q=t;base(t+3,-4);hero.root.visible=false;const cz=3.4+q*1.6;for(const [a,x,y] of[[.12,.34,1.02],[.78,.3,1.0]]){const w=t-a,k=muzzle(pa,w,x,y,cz-1.35,-.1,.03,-1,1.35,a*50);MZ.intensity+=k*30;MZ.position.set(x,y+.2,cz-1.6);if(w>0&&w<.5)for(let i=0;i<9;i++)tr(pa,w,x,y,cz-1.4,(hash(i,a*70)-.5)*.35-.08,(hash(i,a*71)-.5)*.2+.03)}
      for(let i=0;i<N;i++){const row=floor(i/7),x0=(i%7-3)*1.15+(hash(i,50)-.5)*.9,sp=4.3+1.5*hash(i,51);let z=-2.2-row*1.7+hash(i,52)*1.2+q*sp*.95,x=x0*(1-.12*q),y=0,rx=0,p=zp(i,q*1.75+hash(i,53),clamp(.25+(z+4)*.14));
        if(i===3){z=min(-.6+q*2.6,cz-.95+max(0,q-1.05)*.5);x=-.35+q*.2;const j=ss(.75,1.2,q);y=.45*sin(PI*j*.6);p.lean=.35+.25*j;p.aL=[.2,.42+.12*j,.5];p.aR=[-.22,.36+.2*j,.52];p.hp=-.35*j;p.hr=.25}
        const hit=(i===4||i===2)&&q>(i===4?.14:.8)?q-(i===4?.14:.8):-1;if(hit>=0){z-=hit*5.4;rx=-min(1.45,hit*3.8);y=max(0,.5*sin(min(PI,hit*5)));if(hit<.5)for(let j=0;j<8;j++)pa.p(SMOKE,x+(hash(j,i)-.5)*hit*2.4,1.15+hash(j,3)*.8*hit*2-hit*hit*4,z-hit*2,.12+hit*1.1,.3,.03,.025,.6*(1-hit*2),0,j,hash(j,2))}
        cr.set(i,x,y,z,(hash(i,54)-.5)*.3-x*.05,.96+.13*hash(i,55),p,rx);eyes(1)}cr.end();
      look(cam,[.02,1.32,cz],[-.12,1.22,cz-5],56,.05*sin(q*5),.06+.16*exp(-pow((t-.14)*9,2))+.16*exp(-pow((t-.8)*9,2)),t,[[.02,1.4,cz+.2],[-.1,1.3,cz-5],66]);return{...FX,rad:.05,ex:1.3}}}
  }};
}
const atan=Math.atan2,tr=(P,w,x,y,z,dx,dy)=>{const k=w/.12;if(k<1)P.p(STREAK,x+dx*k*9,y+dy*k*9,z-k*9,.02,8,5,2,1,1,0,0,dx*1.6,dy*1.6,-1.6)};
