// Люди, зомби и чудовище: части тела плюс обратная кинематика
import {T,V,paint,mat,merge,box,mesh,sin,cos,PI,lerp,ss,clamp,max,min,sqrt,pow,abs,hash} from './core.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const rbox=(w,h,d,c,r,...m)=>paint(new RoundedBoxGeometry(w,h,d,2,r),c,mat(...m));
export const ball=(r,c,...m)=>paint(new T.SphereGeometry(r,14,10),c,mat(...m));
export const lathe=(pts,c,...m)=>paint(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),14),c,mat(...m));
export const cyl=(a,b,h,c,...m)=>paint(new T.CylinderGeometry(a,b,h,12),c,mat(...m));
export const limb=(L,pts,c)=>lathe(pts.map(([r,y])=>[r,-y*L]).reverse(),c);
export const U=.29,A=.27,TH=.46,SH=.45;
// набор геометрий по костям
export function bodyParts(o){
  const c={cloth:'#4d5a45',pants:'#45443a',vest:'#2c3029',skin:'#b98a68',boot:'#1c1814',glove:'#23211d',...o};
  const up=[limb(U,[[0,-.12],[.05,-.1],[.068,.05],[.06,.4],[.05,.85],[.047,1.03],[0,1.08]],c.cloth)];
  const fo=[limb(A,[[0,-.08],[.046,-.05],[.052,.2],[.04,.8],[.036,.95],[0,1]],c.sleeve||c.cloth),rbox(.062,.1,.075,c.glove,.022,0,-A-.035,.008),rbox(.028,.06,.03,c.glove,.012,.03,-A-.02,.03,0,0,.5)];
  const th=[limb(TH,[[0,-.1],[.085,-.07],[.095,.1],[.08,.55],[.062,.95],[0,1.04]],c.pants)];
  const sh=[limb(SH,[[0,-.07],[.058,-.03],[.066,.22],[.05,.7],[.048,.92],[0,.98]],c.pants),rbox(.1,.13,.06,c.vest,.02,0,-.01,.045),lathe([[.05,-.12],[.058,-.03],[.057,.06],[.05,.1]],c.boot,0,-SH+.04,0)];
  const ft=[rbox(.1,.09,.17,c.boot,.03,0,-.035,.0),rbox(.098,.07,.17,c.boot,.03,0,-.045,.1)];
  const ch=[lathe([[0,-.14],[.15,-.12],[.158,0],[.15,.1],[.178,.28],[.185,.36],[.15,.43],[.07,.47],[.055,.56],[0,.57]],c.cloth,0,0,0,0,0,0,1,1,.66),lathe([[0,-.2],[.13,-.19],[.16,-.09],[.15,.02]],c.pants,0,0,0,0,0,0,1,1,.7)];
  ch.push(ball(.075,c.cloth,.2,.39,0,0,0,0,1,.95,1),ball(.075,c.cloth,-.2,.39,0,0,0,0,1,.95,1));
  if(!o.bare){ch.push(rbox(.33,.31,.27,c.vest,.05,0,.21,0),rbox(.35,.07,.28,'#191a17',.02,0,-.05,0));
    for(let i=-1;i<2;i++)ch.push(rbox(.085,.12,.05,c.pouch||'#3a3d31',.015,i*.1,.1,.15));ch.push(rbox(.07,.1,.05,'#15161a',.012,-.11,.3,.145),rbox(.05,.2,.02,c.vest,.008,.1,.42,.05,-.5),rbox(.05,.2,.02,c.vest,.008,-.1,.42,.05,-.5))}
  const he=[ball(.105,c.skin,0,.13,.01,0,0,0,.86,1.12,.98),rbox(.1,.07,.09,c.skin,.03,0,.045,.04),rbox(.026,.05,.03,c.skin,.01,0,.12,.115),cyl(.05,.055,.12,c.skin,0,0,-.01)];
  if(!o.bare&&!o.face)he.push(rbox(.16,.045,.05,'#0b0c0e',.02,0,.15,.1));
  if(o.face)he.push(ball(.013,'#15100d',.036,.15,.103),ball(.013,'#15100d',-.036,.15,.103),rbox(.045,.012,.02,'#2b1c12',.004,.037,.172,.1,0,0,-.12),rbox(.045,.012,.02,'#2b1c12',.004,-.037,.172,.1,0,0,.12));
  if(o.pack)ch.push(rbox(.31,.4,.17,o.pack,.05,0,.2,-.23),rbox(.24,.16,.08,o.pack,.03,0,.14,-.34),lathe([[0,-.19],[.06,-.18],[.06,.18],[0,.19]],'#5f5a45',0,.43,-.23,0,0,PI/2));
  if(o.helmet)he.push(paint(new T.SphereGeometry(.137,18,10,0,6.3,0,PI*.56),o.helmet,mat(0,.15,-.005,-.08,0,0,.95,1.04,1.08)),rbox(.05,.05,.04,'#17181a',.01,0,.25,.12),rbox(.02,.12,.02,'#191a17',.006,.1,.07,.03,.3),rbox(.02,.12,.02,'#191a17',.006,-.1,.07,.03,.3));
  if(o.scarf)he.push(lathe([[.05,-.06],[.095,-.05],[.1,.02],[.088,.08],[.05,.09]],o.scarf,0,.02,.012));
  o.extra&&o.extra({up,fo,th,sh,ft,ch,he});
  const m={up:merge(up),fo:merge(fo),th:merge(th),sh:merge(sh),ft:merge(ft),ch:merge(ch),he:merge(he)};return m;
}
const KEYS=['ch','he','upL','upR','foL','foR','thL','thR','shL','shR','ftL','ftR'];
const DN=V(0,-1,0),a=V(),b=V(),e=V(),pv=V(),q=new T.Quaternion(),X=V(),Y=V(),Z=V(),M=new T.Matrix4();
function orient(o,from,to,fwd){Y.copy(from).sub(to).normalize();X.crossVectors(Y,fwd).normalize();Z.crossVectors(X,Y);M.makeBasis(X,Y,Z);o.quaternion.setFromRotationMatrix(M);o.position.copy(from)}
function ik(u,l,S,Tg,A1,A2,pole,out){a.copy(Tg).sub(S);let d=a.length();const m=(A1+A2)*.999;if(d>m){a.multiplyScalar(m/d);d=m}d=max(d,.05);a.normalize();
  const k=(A1*A1-A2*A2+d*d)/(2*d),h=sqrt(max(0,A1*A1-k*k));pv.copy(pole).addScaledVector(a,-pole.dot(a)).normalize();e.copy(S).addScaledVector(a,k).addScaledVector(pv,h);
  b.copy(S).addScaledVector(a,d);const f=out?pv.clone().negate():pv.clone();orient(u,S,e,f);orient(l,e,b,f);return b}
export class Rig{
  constructor(parts,mt,meshes=true){this.root=new T.Group();this.b={};for(const k of KEYS){const o=meshes?mesh(parts[k.slice(0,2)],mt):new T.Object3D();this.b[k]=o;(k==='he'||k.startsWith('up')||k.startsWith('fo')?this.b.ch:this.root).add(o)}this.sw=.2;this.hw=.1;
    this.gun=null}
  pose(p){const B=this.b,hy=p.hy??.93,c=B.ch;c.position.set(p.hx||0,hy+.13,p.hz||0);c.rotation.set(p.lean||0,p.twist||0,p.roll||0,'YXZ');
    B.he.position.set(0,.5,.01);B.he.rotation.set((p.hp||0)-(p.lean||0)*.7,(p.hyaw||0)-(p.twist||0)*.8,p.hr||0,'YXZ');
    if(this.gun&&p.gun){this.gun.position.set(...p.gun);this.gun.rotation.set(...(p.gunR||[0,0,0]),'YXZ');this.gun.updateMatrix();
      if(!p.freeR)p.aR=V(0,-.07,-.03).applyMatrix4(this.gun.matrix).toArray();if(!p.freeL)p.aL=V(.0,-.035,.31).applyMatrix4(this.gun.matrix).toArray()}
    for(const [s,k,t] of [[1,'L',p.aL],[-1,'R',p.aR]]){ // +x у модели слева от неё
      const S=V(s*this.sw,.385,0),tg=V(...(t||[s*.26,-.1,.05]));const pol=p['e'+k]?V(...p['e'+k]):V(s*.7,-.6,-.45);
      ik(B['up'+k],B['fo'+k],S,tg,U,A,pol,1)}
    for(const [s,k,t,fp] of [[1,'L',p.fL,p.pL],[-1,'R',p.fR,p.pR]]){const S=V(s*this.hw+(p.hx||0),hy,p.hz||0),tg=V(...(t||[s*.12,.09,0]));
      const w=ik(B['th'+k],B['sh'+k],S,tg,TH,SH,V(s*(p.kn||.12),0,1)).clone();const f=B['ft'+k];f.position.copy(w);f.rotation.set(fp||0,s*.12,0)}
  }
}
// бег: ph в циклах
export function run(ph,o={}){const st=o.stride??.5,li=o.lift??.42,leg=(p,s)=>{p=((p%1)+1)%1;if(p<.38){const k=p/.38;return [[s*.085,.09+.07*pow(k,4),lerp(st*.85,-st,k)],lerp(-.15,.75,k*k*k)]}const u=(p-.38)/.62,k=ss(0,1,u);return [[s*.085,.12+li*pow(sin(PI*pow(u,.75)),1.3),lerp(-st,st*.85,k)],lerp(1.1,-.25,ss(0,.8,u))]};
  const [fL,pL]=leg(ph,1),[fR,pR]=leg(ph+.5,-1),sw=sin(ph*2*PI);const r={fL,pL,fR,pR,hy:(o.hy??.9)+.045*abs(sin(ph*2*PI+.4)),lean:o.lean??.28,twist:sw*-.16,roll:cos(ph*2*PI)*.05,hx:cos(ph*2*PI)*.02,
    aL:[.24,.13-sw*.1,-sw*.3+.1],aR:[-.24,.13+sw*.1,sw*.3+.1]};
  // для Man: пока эти поля не тронуты, бежит готовое движение
  return Object.assign(r,{ph,fast:o.fast??1,_fL:fL,_aL:r.aL,_aR:r.aR,_lean:r.lean})}
export function rifle(){const k='#1d1f22',g=[rbox(.05,.085,.3,k,.012,0,0,.06),rbox(.045,.06,.26,'#2a2c2b',.012,0,.0,.32),cyl(.011,.011,.26,'#0f1011',0,.008,.56,PI/2),cyl(.018,.018,.07,'#0b0b0c',0,.008,.71,PI/2),rbox(.036,.1,.05,k,.012,0,-.075,-.035,.35),rbox(.036,.16,.06,'#26282a',.01,0,-.11,.13,-.18),rbox(.04,.07,.2,k,.015,0,-.02,-.2),rbox(.045,.12,.04,k,.012,0,-.035,-.3),cyl(.022,.022,.14,'#101114',0,.075,.06,PI/2),box(.02,.03,.05,k,0,.05,.06)];return merge(g)}
export function shotgun(){const k='#1b1c1e',w='#4a2c18';return merge([rbox(.05,.08,.24,k,.012,0,0,.06),cyl(.015,.015,.52,'#141517',0,.018,.42,PI/2),cyl(.015,.015,.44,'#141517',0,-.016,.38,PI/2),rbox(.055,.055,.17,w,.02,0,-.02,.33),rbox(.04,.1,.05,w,.015,0,-.06,-.05,.5),rbox(.042,.085,.27,w,.02,0,-.045,-.2,-.12)])}
// Толпа: один скелет, много копий
export class Crowd{
  constructor(scene,parts,mt,n){this.n=n;this.r=new Rig(parts,null,false);this.im={};for(const k of KEYS){const m=this.im[k]=new T.InstancedMesh(parts[k.slice(0,2)],mt,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m)}
    const c=new T.Color();for(let i=0;i<n;i++){const v=.55+.75*hash(i,2);c.setRGB(v,v*(.9+.2*hash(i,4)),v*(.85+.3*hash(i,5)));for(const k of KEYS)this.im[k].setColorAt(i,c)}}
  set(i,x,y,z,ry,s,pose,rx=0){const r=this.r;r.root.position.set(x,y,z);r.root.rotation.set(rx,ry,0,'YXZ');r.root.scale.setScalar(s);r.pose(pose);r.root.updateMatrixWorld(true);for(const k of KEYS)this.im[k].setMatrixAt(i,r.b[k].matrixWorld)}
  end(n=this.n){for(const k of KEYS){this.im[k].count=n;this.im[k].instanceMatrix.needsUpdate=true}}
}
