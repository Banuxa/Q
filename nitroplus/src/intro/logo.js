// Финал: металлический логотип Nitro+ и COMING SOON
import {T,V,sin,cos,PI,exp,max,min,pow,lerp,clamp,ss,hash,surf,fbm,noise,floor,Particles,sparks,SMOKE,GLOW,STREAK,FIRE} from './core.js';
import {LOGO,LOGO_W,SOON,SOON_W} from './glyphs.js';
const shapes=cmd=>{const p=new T.ShapePath();for(const [k,...a] of cmd){if(k==='M')p.moveTo(...a);else if(k==='L')p.lineTo(...a);else if(k==='C')p.bezierCurveTo(...a);else if(k==='Q')p.quadraticCurveTo(...a)}return p.toShapes(true)};
export default function(env){
  const s=new T.Scene();s.background=new T.Color(0,0,0);
  const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50),new T.MeshBasicMaterial({color:new T.Color(.03,.035,.045),side:T.BackSide})));const eb=(x,y,z,w,h,d,...c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(...c)}));m.position.set(x,y,z);e.add(m)};
  eb(0,16,8,34,1,5,7,7.4,8);eb(0,3,24,40,1.2,1,2.6,2.8,3.2);eb(-20,0,8,1,14,4,1,1.8,3);eb(20,-2,8,1,14,4,6,3,.6);eb(0,-14,10,30,1,3,2.6,1.3,.25);s.environment=env(e);
  const tx=surf(256,(u,v)=>{const a=fbm(u,v,6),b=noise(floor(u*4),v*256,256)*.6+noise(1,v*128,128)*.4;return[b*.5+a*.3,.7+.2*a+.06*b,.71+.2*a+.06*b,.75+.2*a+.06*b,.22+.14*b+.1*a]},.05);for(const k in tx)tx[k].repeat.set(.02,.02);
  const G=new T.Group(),K=.05;s.add(G);const steel=new T.MeshStandardMaterial({...tx,metalness:1,roughness:1,emissive:new T.Color(1,.22,.03),emissiveIntensity:0}),gold=new T.MeshStandardMaterial({color:'#f2b81c',metalness:.55,roughness:.3,emissive:new T.Color(1,.42,.015),emissiveIntensity:0}),L=[];
  LOGO.forEach((c,i)=>{const g=new T.ExtrudeGeometry(shapes(c),{depth:16,bevelEnabled:true,bevelSize:1.5,bevelThickness:2.6,bevelSegments:3,curveSegments:14});g.translate(-LOGO_W/2,-35,-8);const m=new T.Mesh(g,i===5?gold:steel);G.add(m);g.computeBoundingBox();const b=g.boundingBox;L.push({m,cx:(b.min.x+b.max.x)/2,cy:(b.min.y+b.max.y)/2})});G.scale.setScalar(K);
  const S=new T.Group();s.add(S);const sm=[];SOON.forEach(c=>{const g=new T.ShapeGeometry(shapes(c),8);g.translate(-SOON_W/2,0,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(1.5,1.45,1.35),transparent:true}));S.add(m);sm.push(m)});
  S.scale.setScalar(K*.92);S.position.set(-.35,-3.35,.3);
  const l1=new T.PointLight(new T.Color(1,.95,.85),0,60,1.2),l2=new T.PointLight(new T.Color(1,.55,.1),0,60,1.2);s.add(l1,l2);
  const pa=new Particles(s,{sun:V(0,.2,-1),sunCol:[1.7,.8,.22],amb:[.05,.05,.07]});
  return {scene:s,shots:{logo:{d:4.6,u(t,cam){
    pa.begin();const I=.16,a=t-I,z=t<I?lerp(9,0,pow(t/I,2)):0,h=a>0?exp(-a*5):0;G.position.set(0,.35,z);G.rotation.set(-.04,lerp(-.2,.13,ss(0,4.6,t)),0);
    steel.emissiveIntensity=a>0?1.9*exp(-a*2.1):2;const p=a-.62,on=p>0?1:0,pl=L[5];gold.emissiveIntensity=on*(.32+3.4*exp(-p*4.5)+.06*sin(t*5));gold.color.setRGB(...(on?[.95,.42,.015]:[.07,.065,.06]));pl.m.scale.setScalar(1+(on?.2*exp(-p*9):0));const k=pl.m.scale.x-1;pl.m.position.set(-pl.cx*k,-pl.cy*k,0);
    sm.forEach((m,i)=>{const q=clamp((a-1.25-i*.055)/.3);m.material.opacity=q*q;m.position.x=(1-q)*(i-5)*2;m.position.y=0;m.visible=q>0});
    l1.position.set(lerp(-12,12,ss(.9,2.3,t)),3.2,5);l1.intensity=90*sin(PI*clamp((t-.9)/1.4))+40*h;l2.position.set(pl.cx*K,.8,2.2);l2.intensity=on*(9+70*exp(-p*5));
    if(a>0){pa.p(GLOW,0,.3,-3,26*(1+a*.3),2,.95,.25,exp(-a*3.2)*.8,1);
      for(let i=0;i<150;i++){const g=hash(i,1)*6.283,u=hash(i,2),v=5+17*u,lf=.7+1.5*hash(i,3);if(a>lf)continue;const d=exp(-1.7*a),q=(1-d)/1.7,X=cos(g)*v*1.35,Y=sin(g)*v*.7+1.5,Z=(hash(i,4)-.3)*9,f=1-a/lf;pa.p(STREAK,(hash(i,5)-.5)*9+X*q,.3+Y*q-2.4*a*a,-.8+Z*q,.045,9*f,3.8*f,.7*f,1,1,0,0,X*d*.05,(Y*d-4.8*a)*.05,Z*d*.05)}
      for(let i=0;i<34;i++){const g=hash(i,6)*6.283,u=hash(i,7),r=(1-exp(-1.6*a))*(4+5*u);pa.p(SMOKE,cos(g)*r*1.5,.2+sin(g)*r*.5+a*.15,-3.5-u*3,3+u*3+a*.9,.34,.33,.36,ss(0,.15,a)*(.06+.4*exp(-a*.9)),0,g+a*.12,u)}
      for(let i=0;i<70;i++){const u=hash(i,8),y=((hash(i,9)*8+a*(.4+u*.8))%8)-4;pa.p(GLOW,(hash(i,10)-.5)*20+sin(a+i)*.4,y,-3+hash(i,11)*6,.045+.05*u*u,4,1.7,.3,ss(.2,1,a)*.8,1)}}
    if(on){const x=pl.cx*K,y=pl.cy*K+.35;pa.p(GLOW,x,y,.8,4+3*exp(-p*6),1.2,.5,.05,.14+exp(-p*5),1);sparks(pa,p,x,y,.6,0,2.5,1.5,p<.9?46:0,77,1,[9,4.6,.8],1.6)}
    const W=LOGO_W*K*1.24,f=36*PI/180,as=cam.aspect,D=max(W/2/(Math.tan(f/2)*as),6.4/2/Math.tan(f/2)*1.12),sh=h*.5;cam.fov=36;cam.position.set(sin(t*61)*sh*.4+lerp(.5,-.3,t/4.6),-.55+cos(t*53)*sh*.4,D-t*.12);cam.up.set(0,1,0);cam.lookAt(0,-.55,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    return{ex:1.1,bl:.17,rad:h*.16+(t<I?.12:0),ca:.004+h*.02,vig:.45,lo:[0,.02,.05],ctr:[.5,.5],fl:0}}}}};
}
