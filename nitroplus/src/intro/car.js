// Спорткар из плавных сечений кузова
import {T,V,sin,cos,PI,lerp,pow,abs,max,min,ss,paint,mat,merge,box,mesh,std,glow} from './core.js';
import {cyl,rbox} from './body.js';
const curve=(k,z)=>{for(let i=1;i<k.length;i++)if(z<=k[i][0]){const a=k[i-1],b=k[i],t=(z-a[0])/(b[0]-a[0]);return a.map((v,j)=>lerp(v,b[j],t*t*(3-2*t)*.5+t*.5))}return k[k.length-1]};
function loft(sec,n,z0,z1,c){const P=[],I=[];let m=0;for(let i=0;i<=n;i++){const z=lerp(z0,z1,i/n),r=sec(z);m=r.length;for(const p of r)P.push(p[0],p[1],p[2]??z)}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,d=a+m,e=d+1;I.push(a,d,b,b,d,e)}
  const cap=(o,f)=>{const s=P.length/3;let x=0,y=0,z=P[o*3+2];for(let j=0;j<m;j++)y+=P[(o+j)*3+1]/m;P.push(0,y,z);for(let j=0;j<m-1;j++)f?I.push(s,o+j,o+j+1):I.push(s,o+j+1,o+j)};cap(0,0);cap(n*m,1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return paint(g,c)}
const sym=h=>[...h.map(p=>[-p[0],p[1]]).reverse(),...h.slice(1)]; // слева направо через верх
const WZ=[-1.38,1.36];
function body(z){ // полуширина, низ, плечо, верх
  const [,w,lo,sh,tp]=curve([[-2.3,.84,.38,.72,.86],[-2.1,.92,.3,.74,.95],[-1.4,.99,.2,.72,.93],[-.6,.9,.17,.62,.84],[.3,.88,.17,.58,.78],[1.3,.97,.18,.6,.73],[1.9,.92,.2,.5,.58],[2.28,.72,.24,.4,.44]],z);
  let b=0;for(const q of WZ)b=max(b,1-abs(z-q)/.62);b=ss(0,1,b);
  return sym([[0,tp-b*.02],[w*.42,tp-.01],[w*.72,tp+b*.035],[w*.88,lerp(tp,sh,.35)+b*.05],[w*.975,lerp(tp,sh,.8)+b*.02],[w,sh-.06],[w*(.955+b*.04),lerp(lo,sh,.45)],[w*(.985),lo+.07],[w*.93,lo],[0,lo]].map(p=>[p[0],p[1]]))}
function cab(z){const [,w,tp]=curve([[-1.75,.42,.9],[-1.1,.62,1.07],[-.45,.68,1.17],[.05,.68,1.165],[.6,.68,.98],[1.12,.66,.73]],z);return sym([[0,tp],[w*.5,tp-.008],[w*.8,tp-.045],[w*.93,tp-.12],[w*1.12,.7],[w*1.14,.6]])}
function strip(z){const c=cab(z),k=4;return sym(c.slice(5).slice(0,3).map(([x,y])=>[x*.98,y+.012]))}
export function carGeo(col,neon,o={}){
  const B=[loft(body,46,-2.3,2.28,col)],K=[],E=[],dk='#0a0b0d';
  B.push(loft(strip,14,-1.62,.1,col));
  K.push(loft(cab,26,-1.75,1.12,'#06080b'));
  for(const s of[1,-1])for(const z of WZ){K.push(cyl(.405,.405,.12,'#020203',s*.945,.36,z,0,0,PI/2));}
  K.push(rbox(1.5,.04,.4,dk,.02,0,.2,2.12),rbox(1.86,.06,2.1,dk,.02,0,.16,0),rbox(1.5,.05,4.2,dk,.02,0,.165,0),rbox(1.5,.18,.3,dk,.04,0,.32,-2.2),box(.6,.13,.1,dk,0,.33,2.2),box(.34,.11,.1,dk,.56,.36,2.06,0,.35),box(.34,.11,.1,dk,-.56,.36,2.06,0,-.35));
  for(let i=-3;i<4;i++)K.push(box(.02,.16,.34,'#15171a',i*.18,.27,-2.28));
  for(const s of[1,-1]){K.push(box(.05,.26,.1,dk,s*.55,1.02,-2.02),box(.03,.2,.42,dk,s*.94,1.17,-2.12));B.push(rbox(.2,.1,.14,col,.04,s*.86,.9,.52),box(.42,.004,.6,dk,s*.33,.752,1.45));K.push(box(.02,.16,.4,'#030304',s*.93,.55,-.62,0,s*.1));
    E.push(box(.4,.035,.04,'#fff',s*.62,.52,2.08,.3,s*.42,s*-.1),box(.03,.12,.04,'#fff',s*.82,.46,1.98));K.push(cyl(.075,.085,.2,'#55585c',s*.3,.34,-2.33,PI/2))}
  B.push(rbox(1.92,.035,.36,col,.015,0,1.2,-2.12,-.12));
  const R=[box(1.6,.045,.05,'#ff1408',0,.72,-2.29),box(.05,.16,.05,'#ff1408',.8,.67,-2.26),box(.05,.16,.05,'#ff1408',-.8,.67,-2.26)];
  const w=[];w.push(cyl(.36,.36,.25,'#0b0b0c',0,0,0,0,0,PI/2),paint(new T.TorusGeometry(.262,.022,8,28),'#c8ccd2',mat(.12,0,0,0,PI/2)));for(let i=0;i<10;i++){const a=i/10*2*PI;w.push(box(.03,.25,.032,'#aeb3ba',.118,cos(a)*.135,sin(a)*.135,a))}w.push(cyl(.05,.05,.03,'#e8b52a',.13,0,0,0,0,PI/2));
  return {B:merge(B),K:merge(K),E:merge(E),R:merge(R),W:merge(w),neon}}
export class Car{
  constructor(scene,g,m){this.g=new T.Group();this.b=new T.Group();this.g.add(this.b);this.b.add(mesh(g.B,m.paint),mesh(g.K,m.dark),mesh(g.E,m.head,false),mesh(g.R,m.tail,false));this.w=[];
    for(const s of[1,-1])for(const z of WZ){const h=new T.Group(),q=mesh(g.W,m.wheel);h.position.set(s*.9,.36,z);if(s<0)h.rotation.y=PI;h.add(q);this.g.add(h);this.w.push([h,q,s,z])}
    const u=new T.Mesh(new T.PlaneGeometry(3.4,6),m.under);u.rotation.x=-PI/2;u.position.y=.03;this.g.add(u);this.u=u;scene.add(this.g)}
  set(x,y,z,ry,roll,pitch,dist,steer=0){this.g.position.set(x,y,z);this.g.rotation.set(pitch,ry,0,'YXZ');this.b.rotation.z=roll;for(const [h,q,s,wz] of this.w){q.rotation.x=dist/.36*s;h.rotation.y=(s<0?PI:0)+(wz>0?steer:0)}}
}
