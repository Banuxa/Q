// Готовые модели из models.bin: сглаживание сетки, кости и движения
import {T,paint} from './core.js';
import bin from './models.bin';
const u8=bin.byteOffset%4?bin.slice():bin,hl=new DataView(u8.buffer,u8.byteOffset).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+hl))),arr=(A,[o,n])=>new A(u8.buffer,u8.byteOffset+4+hl+o,n);
// деление треугольников по Лупу: угловатая модель становится округлой; soft 0..1 — сила сглаживания
function loop(m,soft){const {P,J,W,C,I}=m,n=C.length,key=new Map(),w=new Int32Array(n);{let k=0;const s=new Map();for(let i=0;i<n;i++){const q=P[i*3].toFixed(3)+P[i*3+1].toFixed(3)+P[i*3+2].toFixed(3);if(!s.has(q))s.set(q,k++);w[i]=s.get(q)}}
  const E=new Map(),ek=(a,b)=>a<b?a*65536+b:b*65536+a,rep=[];for(let i=0;i<n;i++)rep[w[i]]??=i;const nb=rep.map(()=>new Set()),bd=rep.map(()=>[]);
  for(let f=0;f<I.length;f+=3)for(let e=0;e<3;e++){const a=w[I[f+e]],b=w[I[f+(e+1)%3]],c=w[I[f+(e+2)%3]],k=ek(a,b);(E.get(k)||E.set(k,[a,b]).get(k)).push(c);nb[a].add(b);nb[b].add(a)}
  for(const [a,b,...c] of E.values())if(c.length!==2){bd[a].push(b);bd[b].push(a)}
  const g=(i,c)=>P[rep[i]*3+c],nP=[],nJ=[],nW=[],nC=[],nI=[];
  for(let i=0;i<n;i++){const v=w[i],B=bd[v],N=[...nb[v]];for(let c=0;c<3;c++){const p=g(v,c);let q=p;if(B.length===2)q=p*.75+(g(B[0],c)+g(B[1],c))*.125;else if(!B.length&&N.length>2){const b=N.length===3?3/16:3/(8*N.length);q=p*(1-N.length*b)+b*N.reduce((s,k)=>s+g(k,c),0)}nP.push(p+(q-p)*soft)}for(let c=0;c<4;c++){nJ.push(J[i*4+c]);nW.push(W[i*4+c])}nC.push(C[i])}
  const mid=(a,b)=>{const k=ek(a,b);let r=key.get(k);if(r!==undefined)return r;const x=w[a],y=w[b],[,,...o]=E.get(ek(x,y));for(let c=0;c<3;c++){const l=(g(x,c)+g(y,c))/2,q=o.length===2?l*.75+(g(o[0],c)+g(o[1],c))*.125:l;nP.push(l+(q-l)*soft)}
    const s=new Map();for(const i of[a,b])for(let c=0;c<4;c++)if(W[i*4+c])s.set(J[i*4+c],(s.get(J[i*4+c])||0)+W[i*4+c]);const t=[...s].sort((p,q)=>q[1]-p[1]).slice(0,4),z=t.reduce((q,v)=>q+v[1],0);for(let c=0;c<4;c++){nJ.push(t[c]?t[c][0]:0);nW.push(t[c]?t[c][1]/z:0)}nC.push(C[a]);r=nC.length-1;key.set(k,r);return r};
  for(let f=0;f<I.length;f+=3){const[a,b,c]=[I[f],I[f+1],I[f+2]],x=mid(a,b),y=mid(b,c),z=mid(c,a);nI.push(a,x,z,x,b,y,z,y,c,x,y,z)}return {P:nP,J:nJ,W:nW,C:nC,I:nI}}
// cols: материал -> цвет (массив [r,g,b] или '#rrggbb'); pick — оставить только эти материалы
export function geo(name,{sub=0,soft=1,cols={},pick,drop}={}){const h=H.find(x=>x.name===name),p=arr(Uint16Array,h.p);let m={P:Array.from(p,(v,i)=>v*h.sc+h.box[0][i%3]),J:[...arr(Uint8Array,h.j)],W:Array.from(arr(Uint8Array,h.w),v=>v/255),C:[...arr(Uint8Array,h.c)],I:[...arr(Uint16Array,h.i)]};
  while(sub-->0)m=loop(m,soft);if(pick||drop){const ok=h.mats.map(q=>pick?pick.includes(q[0]):!drop.includes(q[0]));const I=[];for(let f=0;f<m.I.length;f+=3)if(ok[m.C[m.I[f]]])I.push(m.I[f],m.I[f+1],m.I[f+2]);m.I=I}
  const g=new T.BufferGeometry(),n=m.C.length,c=new Float32Array(n*3),q=h.mats.map(([k,v])=>{const o=cols[k]??v;return Array.isArray(o)?o:new T.Color(o).toArray()});for(let i=0;i<n;i++)c.set(q[m.C[i]],i*3);
  g.setAttribute('position',new T.Float32BufferAttribute(m.P,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(m.J,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(m.W,4));g.setIndex(m.I);
  // общие нормали на стыках материалов
  g.computeVertexNormals();const N=g.attributes.normal,s=new Map(),K=i=>m.P[i*3].toFixed(3)+m.P[i*3+1].toFixed(3)+m.P[i*3+2].toFixed(3);for(let i=0;i<n;i++){const k=K(i),v=s.get(k)||s.set(k,new T.Vector3()).get(k);v.x+=N.getX(i);v.y+=N.getY(i);v.z+=N.getZ(i)}for(const v of s.values())v.normalize();for(let i=0;i<n;i++){const v=s.get(K(i));N.setXYZ(i,v.x,v.y,v.z)}return g}
const A=new T.Quaternion(),B=new T.Quaternion();
export class Model{ // одна фигура: root, кости b[имя], pose(движение, время)
  constructor(name,...meshes){const h=this.h=H.find(x=>x.name===name);this.root=new T.Group();this.b={};this.bones=h.bones.map(([n,p])=>{const b=new T.Bone();b.name=n;this.b[n.replace(/[^\w]/g,'')]=b;return b});h.bones.forEach(([,p],i)=>(p<0?this.root:this.bones[p]).add(this.bones[i]));
    const e=arr(Float32Array,h.b),sk=new T.Skeleton(this.bones,this.bones.map((_,i)=>new T.Matrix4().fromArray(e,i*16)));this.rest();
    for(const [g,m,sh=true] of meshes){const o=new T.SkinnedMesh(g,m);o.castShadow=o.receiveShadow=sh;o.frustumCulled=false;o.bind(sk,new T.Matrix4());this.root.add(o)}}
  // место для добавок на кости: оси как у всей фигуры в исходной позе
  mount(n){const g=new T.Group(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();this.root.updateMatrixWorld(true);const r=new T.Matrix4().copy(this.root.matrixWorld).invert().multiply(this.b[n].matrixWorld);r.decompose(p,q,s);g.quaternion.copy(q.invert());g.scale.setScalar(1/s.x);this.b[n].add(g);return g}
  rest(){this.h.bones.forEach((d,i)=>{const b=this.bones[i];b.position.fromArray(d,2);b.quaternion.fromArray(d,5);b.scale.fromArray(d,9)})}
  // mix<1 — подмешать к уже стоящей позе
  pose(clip,t,loop=true,mix=1){const c=this.h.clips[clip],k=(loop?((t/c.d)%1+1)%1:Math.min(1,Math.max(0,t/c.d)))*(c.n-1),f=Math.min(c.n-2,Math.floor(k)),u=k-f,q=arr(Int16Array,c.q),v=arr(Float32Array,c.v);if(mix===1)this.rest();
    c.r.forEach((b,i)=>{const o=(i*c.n+f)*4;A.fromArray(q,o).normalize();B.fromArray(q,o+4).normalize();A.slerp(B,u);this.bones[b].quaternion.slerp(A,mix)});
    c.x.forEach((b,i)=>{const o=(i*c.n+f)*3,p=this.bones[b].position;for(let a=0;a<3;a++){const x=v[o+a]+(v[o+3+a]-v[o+a])*u;p.setComponent(a,p.getComponent(a)+(x-p.getComponent(a))*mix)}});return this}
}
