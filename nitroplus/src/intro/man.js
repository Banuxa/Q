// Люди для сценок: готовые модели из ../people с теми же командами, что у Rig (руки, ноги и корпус задаются точками)
import {T,V,skin,mesh,lerp} from './core.js';
// форма игрока: воротник и манжеты, полосы; место на ткани берём из позы, в которой модель сделана
const kit=(m,{trim,stripe})=>{const f=m.onBeforeCompile;m.customProgramCacheKey=()=>'kit'+!!stripe;m.onBeforeCompile=q=>{f.call(m,q);q.uniforms.kT={value:new T.Color(trim)};q.uniforms.kS={value:new T.Color(stripe||0)};q.vertexShader='attribute float zone;varying vec4 kp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkp=vec4(position,abs(zone-1.));');
  q.fragmentShader='varying vec4 kp;uniform vec3 kT,kS;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nfloat kz=step(kp.w,.02);`).replace('#include <roughnessmap_fragment>',`float ka=abs(kp.x),kl=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));${stripe?'float ks=ka<.2?abs(fract(kp.x*8.+.5)-.5):abs(fract(kp.z*8.+.5)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,kS*kl*1.15,kz*smoothstep(.27,.24,ks));':''}diffuseColor.rgb=mix(diffuseColor.rgb,kT*max(kl,.3),kz*max(smoothstep(.396,.4,ka),smoothstep(1.523,1.528,kp.y)*step(ka,.13)));\n#include <roughnessmap_fragment>`)};return m};
import {loadPeople} from '../people/people.js';
import sol from './soldier.bin';import ath from './athlete.bin';import s0 from '../people/soldier0.webp';import s1 from '../people/soldier1.webp';import a0 from '../people/athlete0.webp';
// обратно к mix из models.mjs
const col=(b,o,n,w,z)=>{const r=new Uint8Array(n*w*z),v=new DataView(r.buffer);let k=o;for(let c=0;c<w;c++){let p=0;for(let i=0;i<n;i++){p+=z===2?b[k+i]|b[k+n+i]<<8:b[k+i];z===2?v.setUint16((i*w+c)*2,p&65535,true):r[i*w+c]=p&255}k+=n*z}b.set(r,o)};
const unmix=u=>{const b=u.slice(),n=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),w=3+h.bones.length*4;for(const c of Object.values(h.clips))col(b,4+n+c.off*2,c.n,w,2);let e=4+n+(h.anim+3&~3);for(const m of h.models){const l=m.lod[0];col(b,e,l.v,28,1);col(b,e+l.v*28,l.i/3,3,2);e+=l.v*28+(l.i*2+3&~3)}return b};
const PK={};export const people=async()=>{if(!PK.sol){const[a,b]=await Promise.all([loadPeople(unmix(sol),[s0,s1]),loadPeople(unmix(ath),[a0])]);b.long=true;PK.sol=a;PK.ath=b}};
const E=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o)),I=new T.Quaternion(),RZ={L:E(0,0,Math.PI/2),R:E(0,0,-Math.PI/2)},SEG={up:'upperarm_',fo:'lowerarm_',th:'thigh_',sh:'calf_',ft:'foot_'};
const MT=new Map();
export class Man{
  // kind: 'sol' боец, 'ath' спортсмен; body: 0 мужчина, 1 женщина; col: цвета из ../people/README.md; dirt: сила потёртостей
  constructor(kind,body=0,col={},{dirt=.25,rough=.8,armor,trim,stripe}={}){const pk=this.pk=PK[kind],p=this.p=pk.make(body,col),k=[kind,body,dirt,rough,trim,stripe].join();let m=MT.get(k);if(!m){m=skin({roughness:rough,map:pk.mats[body].map},{amt:dirt,sc:2});if(trim!==undefined)kit(m,{trim,stripe});MT.set(k,m)}if(trim!==undefined)p.mesh.geometry.setAttribute('zone',new T.BufferAttribute(p.M.lod[0].t,1));p.mesh.material=m;p.mesh.frustumCulled=false;this.root=p.g;this.J=p.M.J;this.b={ch:new T.Group(),he:new T.Group()};
    for(const s of 'LR')for(const k in SEG)this.b[k+s]=new T.Group();for(const k in this.b){this.root.add(this.b[k]);if(armor){const[a,mt]=armor,g=a[k.slice(0,2)];if(g)this.b[k].add(mesh(g,mt))}}
    this.neck=this.J[pk.I.upperarm_l].y-.385}
  clip(n){return this.pk.long?{idle:'Idle_Loop',sprint:'Sprint_Loop',jog:'Jog_Fwd_Loop'}[n]:n}
  chest(){const p=this.p,i=this.pk.I.spine_03,c=this.b.ch;c.quaternion.copy(p.R[i]);c.position.set(0,this.neck,-.05).sub(this.J[i]).applyQuaternion(p.R[i]).add(p.P[i]);c.updateMatrix();return c}
  pose(o){const p=this.p,X=this.pk.I,R=p.R,run=o.ph!==undefined,legs=!run||o.fL!==o._fL,hy=o.hy??.93;
    p.mix([[this.clip(run?o.fast?'sprint':'jog':'idle'),run?o.ph+(o.fast?.0:0):.2,1]]);
    if(legs){const C=E(o.lean||0,o.twist||0,o.roll||0);p.P[0].set(o.hx||0,hy+.02,(o.hz||0)-.04);[['pelvis',.25],['spine_01',.5],['spine_02',.8],['spine_03',1],['neck_01',1],['Head',1]].forEach(([n,k])=>R[X[n]].copy(I).slerp(C,k));
      for(const s of 'lr')for(const n of['clavicle_','upperarm_','lowerarm_','hand_'])R[X[n+s]].premultiply(C)}
    else if(o.lean!==o._lean)R[X.spine_03].premultiply(E(o.lean-o._lean,0,0));
    if(legs||o.hyaw||o.hp){const c=R[X.spine_03],h=c.clone().multiply(E((o.hp||0)-(legs?(o.lean||0)*.7:.25),(o.hyaw||0)-(legs?(o.twist||0)*.8:0),o.hr||0));R[X.Head].copy(h);R[X.neck_01].copy(c).slerp(h,.5)}
    p.fk();const c=this.chest();if(o.sho)for(const s of 'lr')p.turn('clavicle_'+s,E(0,0,(s==='l'?1:-1)*o.sho));
    if(this.gun&&o.gun){this.gun.position.set(...o.gun);this.gun.rotation.set(...(o.gunR||[0,0,0]),'YXZ');this.gun.updateMatrix()}
    for(const k of 'LR'){const s=k==='L'?1:-1,l=k.toLowerCase();let t=o['a'+k],rot;
      if(this.gun&&o.gun&&!o['free'+k]){t=V(...(k==='R'?[-.015,-.05,-.11]:[.035,-.05,.2])).applyMatrix4(this.gun.matrix);rot=c.quaternion.clone().multiply(this.gun.quaternion).multiply(k==='R'?this.HR:this.HL)}else if(run&&t===o['_a'+k])continue;
      t=t?t.toArray?t:V(...t):V(s*.26,-.1,.05);const e=o['e'+k];p.reach('hand_'+l,t.clone().applyMatrix4(c.matrix),{pole:(e?V(...e):V(s*.7,-.6,-.45)).applyQuaternion(c.quaternion),rot});
      if(legs);}
    if(legs)for(const k of 'LR'){const s=k==='L'?1:-1,f=o['f'+k]||[s*.12,.09,0];p.reach('foot_'+k.toLowerCase(),V(f[0],f[1],f[2]-.05),{pole:V(s*(o.kn||.12),0,1),rot:E(o['p'+k]||0,s*.12,0)})}
    p.flush();const h=this.b.he;h.position.copy(p.P[X.Head]);h.quaternion.copy(R[X.Head]);
    for(const k of 'LR')for(const n in SEG){const g=this.b[n+k];if(!g.children.length)continue;const i=X[SEG[n]+k.toLowerCase()];g.position.copy(p.P[i]);g.quaternion.copy(R[i]);if(n==='up'||n==='fo')g.quaternion.multiply(RZ[k])}
  }
}
// кисти на оружии: ладонь правой на рукояти, левой под цевьём
Man.prototype.HR=E(0,Math.PI/2,0);Man.prototype.HL=E(0,-Math.PI/2,0);
