// Готовит модели для заставки: node models.mjs  ->  models.bin (нужны three и сеть не нужна)
// Из .glb берутся только нужные движения, вершины и повороты костей сжимаются до 16 бит
import {readFileSync,writeFileSync} from 'node:fs';import {createRequire} from 'node:module';import {dirname,join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),mods=process.env.NODE_PATH||join(process.cwd(),'node_modules'),q=createRequire(join(mods,'x.js')),imp=p=>import(pathToFileURL(join(mods,'three',p)).href);
const T=await imp('build/three.module.js'),{GLTFLoader}=await imp('examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await imp('examples/jsm/libs/meshopt_decoder.module.js');
// столбцы вместо строк и разности: так gzip жмёт заметно лучше; обратно собирает unmix в man.js
const mix=(b,o,n,w,z)=>{const r=Buffer.alloc(n*w*z);let k=0;for(let c=0;c<w;c++)for(let y=0;y<z;y++){const S=[];for(let i=0;i<n;i++)S.push(z===2?b.readInt16LE(o+(i*w+c)*2):b[o+i*w+c]);for(let i=0;i<n;i++){const d=(S[i]-(i?S[i-1]:0))&(z===2?65535:255);r[k++]=y?d>>8:d&255}}r.copy(b,o)};
const FPS=15,LIST=[
  {name:'dragon',file:'../monsters/wyvern.glb',clips:{fly:'Dragon_Flying',bite:'Dragon_Attack',roar:'Dragon_Attack2'}},
  {name:'bones',file:'../monsters/skeleton.glb',clips:{hit:'Skeleton_Attack',run:'Skeleton_Running',idle:'Skeleton_Idle'}}];
const out=[],head=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-off%4)%4;if(pad){out.push(Buffer.alloc(pad));off+=pad}out.push(b);const o=[off,a.length];off+=b.length;return o};
for(const L of LIST){
  const b=readFileSync(join(here,L.file)),ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);const g=await ld.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const S=g.scene;S.updateMatrixWorld(true);const nodes=[];S.traverse(o=>{if(!o.isMesh&&!(o.isGroup&&o.children.length&&o.children.every(c=>c.isMesh)))nodes.push(o)});
  const id=new Map(nodes.map((n,i)=>[n,i])),up=n=>{while(n&&!id.has(n))n=n.parent;return n?id.get(n):-1},inv=nodes.map(n=>n.matrixWorld.clone().invert()),M=new Map(),P=[],J=[],W=[],C=[],mats=[],tri=[];let cnt=0;
  S.traverse(o=>{if(!o.isSkinnedMesh)return;const K=o.skeleton;if(!M.has(K)){const w=K.bones[0].matrixWorld.clone().multiply(K.boneInverses[0]);K.bones.forEach((k,i)=>inv[id.get(k)]=K.boneInverses[i].clone().multiply(w.clone().invert()));M.set(K,w)}});
  S.traverse(o=>{if(!o.isMesh)return;const G=o.geometry,p=G.attributes.position,sk=o.isSkinnedMesh,m=sk?M.get(o.skeleton):o.matrixWorld,v=new T.Vector3();const mn=sk?o.material.name:o.name+':'+o.material.name;let mi=mats.findIndex(x=>x[0]===mn);if(mi<0)mi=mats.push([mn,'#'+o.material.color.getHexString()])-1;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(sk)v.applyMatrix4(o.bindMatrix);v.applyMatrix4(m);P.push(v.x,v.y,v.z);C.push(mi);
      if(sk){const a=G.attributes.skinIndex,w=G.attributes.skinWeight,s=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)||1;for(const c of['getX','getY','getZ','getW']){J.push(w[c](i)>0?id.get(o.skeleton.bones[a[c](i)]):0);W.push(Math.round(w[c](i)/s*255))}}else{J.push(up(o),0,0,0);W.push(255,0,0,0)}}
    const I=G.index?.array;for(let i=0,n=I?I.length:p.count;i<n;i++)tri.push(cnt+(I?I[i]:i));cnt+=p.count});
  // склеиваем вершины с одним местом и материалом
  const key=new Map(),re=[],use=[];for(let i=0;i<cnt;i++){const k=[0,1,2].map(a=>P[i*3+a].toFixed(4)).join()+C[i];if(!key.has(k)){key.set(k,use.length);use.push(i)}re.push(key.get(k))}
  const tr=[];for(let i=0;i<tri.length;i+=3){const[a,c,d]=[re[tri[i]],re[tri[i+1]],re[tri[i+2]]];if(a!==c&&c!==d&&a!==d)tr.push(a,c,d)}
  const bb=new T.Box3().setFromArray(use.flatMap(i=>P.slice(i*3,i*3+3))),z=bb.getSize(new T.Vector3()),sc=Math.max(z.x,z.y,z.z)/65534;
  const h={name:L.name,mats,box:[bb.min.toArray(),bb.max.toArray()],sc,bones:nodes.map(n=>[n.name,n===S?-1:up(n.parent),...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray()].map(x=>typeof x==='number'?+x.toPrecision(6):x)),
    p:put(new Uint16Array(use.flatMap(i=>[0,1,2].map(a=>(P[i*3+a]-bb.min.getComponent(a))/sc)))),j:put(new Uint8Array(use.flatMap(i=>J.slice(i*4,i*4+4)))),w:put(new Uint8Array(use.flatMap(i=>W.slice(i*4,i*4+4)))),c:put(new Uint8Array(use.map(i=>C[i]))),i:put(new Uint16Array(tr)),b:put(new Float32Array(inv.flatMap(m=>m.elements))),clips:{}};
  const mx=new T.AnimationMixer(S);for(const [k,n] of Object.entries(L.clips)){const a=g.animations.find(a=>a.name.split('|').pop()===n);if(!a)throw Error(L.name+' '+n);const N=Math.max(2,Math.round(a.duration*FPS)+1),ac=mx.clipAction(a).play(),R=[],X=[];ac.setLoop(T.LoopOnce);ac.clampWhenFinished=true;
    for(let f=0;f<N;f++){ac.time=Math.min(a.duration*f/(N-1),a.duration-1e-5);mx.update(0);R.push(nodes.map(n=>n.quaternion.toArray()));X.push(nodes.map(n=>n.position.toArray()))}
    // хранятся только те кости, что двигаются
    const mv=(A,e)=>nodes.map((_,i)=>i).filter(i=>A.some(f=>f[i].some((v,c)=>Math.abs(v-A[0][i][c])>e))||A[0][i].some((v,c)=>Math.abs(v-h.bones[i][(A===R?5:2)+c])>e)),r=mv(R,2e-3),x=mv(X,2e-3);
    for(let f=1;f<N;f++)for(const i of r)if(R[f][i].reduce((s,v,c)=>s+v*R[f-1][i][c],0)<0)R[f][i]=R[f][i].map(v=>-v);
    h.clips[k]={d:a.duration,n:N,r,x,q:put(new Int16Array(r.flatMap(i=>R.flatMap(f=>f[i].map(v=>Math.round(v*32767)))))),v:put(new Float32Array(x.flatMap(i=>X.flatMap(f=>f[i]))))};ac.stop();mx.uncacheAction(a)}
  head.push(h);console.log(L.name,'вершин',use.length,'треугольников',tr.length/3,'костей',nodes.length,'всего',off)}
const H=Buffer.from(JSON.stringify(head)),n=Buffer.alloc(4);n.writeUInt32LE(H.length);const pad=Buffer.alloc((4-H.length%4)%4,32);n.writeUInt32LE(H.length+pad.length);writeFileSync(join(here,'models.bin'),Buffer.concat([n,H,pad,...out]));console.log('models.bin',4+H.length+pad.length+off);
// люди из ../people: для ролика хватает подробной модели и пары движений
for(const [src,out,clips,who] of [['soldier','soldier.bin',['idle','sprint','jog'],[0,1]],['athlete','athlete.bin',['Idle_Loop','Sprint_Loop','Jog_Fwd_Loop'],[0]]]){
  const b=readFileSync(join(here,'../people',src+'.bin')),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),st=(3+h.bones.length*4)*2,A=[],B=[],C={},M=[];let o=0,q=4+n+(h.anim+3&~3);
  for(const k of clips){const c=h.clips[k];C[k]={...c,off:o/2};A.push(b.subarray(4+n+c.off*2,4+n+c.off*2+c.n*st));o+=c.n*st}
  h.models.forEach((m,i)=>m.lod.forEach((l,j)=>{const s=l.v*28+(l.i*2+3&~3);if(who.includes(i)&&!j){B.push(b.subarray(q,q+s));M.push({...m,lod:[l]})}q+=s}));
  let H=Buffer.from(JSON.stringify({...h,clips:C,models:M,anim:o}));H=Buffer.concat([H,Buffer.alloc((4-H.length%4)%4,32)]);const L=Buffer.alloc(4);L.writeUInt32LE(H.length);const r=Buffer.concat([L,H,...A,Buffer.alloc((4-o%4)%4),...B]);let e=4+H.length;for(const k of clips){mix(r,e,C[k].n,st/2,2);e+=C[k].n*st}e=4+H.length+(o+3&~3);for(const m of M){const l=m.lod[0];mix(r,e,l.v,28,1);mix(r,e+l.v*28,l.i/3,3,2);e+=l.v*28+(l.i*2+3&~3)}writeFileSync(join(here,out),r);console.log(out,r.length)}
