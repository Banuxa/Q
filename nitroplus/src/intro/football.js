// Сценка 3: футбол, вечерний стадион, удар и гол
import {skin,T,V,sin,cos,PI,floor,exp,abs,max,min,pow,lerp,clamp,ss,hash,noise,fbm,surf,paint,mat,merge,box,mesh,std,glow,Particles,sky,look,SMOKE,GLOW,STREAK,CHUNK} from './core.js';
import {bodyParts,Rig,run,rbox,cyl,ball,limb,TH,SH,U} from './body.js';import {grass} from './royale.js';
const tint=(g,f)=>{const p=g.attributes.position,c=g.attributes.color,q=new T.Color();for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,k=f(x,y,z);if(k){q.set(k);for(let j=0;j<3;j++)c.setXYZ(i+j,q.r,q.g,q.b)}}return g};
// форма: футболка, шорты, гетры; no — цифра на спине и груди из полосок
const kit=(shirt,shorts,sock,sk,hair,o={})=>bodyParts({bare:1,face:1,cloth:shirt,sleeve:o.long||sk,pants:shorts,skin:sk,glove:o.glove||sk,boot:o.boot||'#e8e8e8',vest:sock,extra(p){
  if(o.stripe)tint(p.ch[0],(x,y)=>y>-.1&&floor((x+1)/.062)%2?o.stripe:0);
  if(!o.long)p.up.push(limb(U,[[0,.5],[.047,.52],[.046,.9],[.044,1.03],[0,1.06]],sk),limb(U,[[.05,.02],[.076,.08],[.078,.5],[.05,.56]],shirt));
  p.th.splice(0,1,limb(TH,[[0,-.1],[.085,-.07],[.094,.1],[.08,.55],[.06,.95],[0,1.04]],sk),limb(TH,[[.06,-.12],[.1,-.05],[.112,.2],[.118,.52],[.09,.54]],shorts));
  p.sh.splice(0,3,limb(SH,[[0,-.07],[.056,-.03],[.06,.15],[.05,.3],[0,.4]],sk),limb(SH,[[.05,.16],[.064,.2],[.068,.34],[.05,.72],[.045,.95],[0,1]],sock),limb(SH,[[.066,.2],[.071,.22],[.071,.27],[.066,.29]],o.stripe||shorts));
  p.ch.push(rbox(.17,.02,.14,o.stripe||shorts,.008,0,.44,0));
  for(const z of[.128,-.126]){const n=(w,h,x,y)=>p.ch.push(box(w,h,.012,o.num||'#15161a',x,y,z,z>0?-.12:.16));if(z<0){n(.13,.03,0,.31);n(.13,.03,0,.22);n(.13,.03,0,.13);n(.03,.1,-.055,.265);n(.03,.1,.055,.265);n(.03,.1,-.055,.175)}else n(.05,.05,.075,.3)}
  p.he.push(ball(.11,hair,0,.168,-.018,0,0,0,.9,1.02,1.0));if(o.bun)p.he.push(ball(.045,hair,0,.25,-.07));}});
export default function(env){
  const s=new T.Scene(),fg=[.035,.06,.13];s.fog=new T.FogExp2(new T.Color(...fg),.0085);
  const S=sky({top:[.006,.012,.045],mid:[.02,.035,.1],hor:[.16,.12,.2],gnd:[.02,.05,.02],sunC:[.1,.1,.2],cloudL:[.14,.1,.18],cloudD:[.012,.018,.05],sun:V(.3,.3,-1),cov:.45,stars:.6});s.add(S);
  const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50),new T.MeshBasicMaterial({color:new T.Color(.06,.09,.16),side:T.BackSide})));
  const eb=(x,y,z,w,h,d,r,g,b)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(r,g,b)}));m.position.set(x,y,z);e.add(m)};
  for(const x of[-1,1])for(const z of[-1,1])eb(x*16,17,z*16,7,4,4,13,14,16);eb(0,-12,0,60,.5,60,.06,.2,.03);s.environment=env(e);s.environmentIntensity=.8;
  const back=V(-.5,.75,-1).normalize(),K=new T.DirectionalLight(new T.Color(.92,.97,1),5.2);K.castShadow=true;K.shadow.mapSize.set(2048,2048);Object.assign(K.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:70});K.shadow.bias=-.0006;K.shadow.normalBias=.025;s.add(K,K.target);
  const F=new T.DirectionalLight(new T.Color(1,.93,.82),2.1);F.position.set(6,8,14);s.add(F);
  // поле: полосы стрижки, разметка, живая трава у камеры
  const gt=surf(256,(u,v)=>{const a=fbm(u,v,8,3),b=fbm(u,v,64,2);return[b*.6,.55+.45*b*a*1.6,.6+.4*b*a*1.6,.5+.3*b,.9]},1.2);
  const G=[],W=[],LN=16;for(let i=0;i<18;i++){const g=new T.PlaneGeometry(52,5,1,1);g.rotateX(-PI/2);const uv=g.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,uv.getX(k)*26,uv.getY(k)*2.5);G.push(paint(g,i%2?'#4c9a28':'#3a7f1e',mat(0,0,-46+i*5)))}
  const ln=(w,d,x,z)=>W.push(box(w,.012,d,'#e9efe6',x,.004,z));ln(44,.13,0,LN);ln(.13,60,-21,LN-30);ln(.13,60,21,LN-30);ln(17,.13,0,LN-11);ln(.13,11,-8.5,LN-5.5);ln(.13,11,8.5,LN-5.5);ln(9.5,.13,0,LN-4.5);ln(.13,4.5,-4.75,LN-2.25);ln(.13,4.5,4.75,LN-2.25);ln(42,.13,0,-14);for(let i=0;i<48;i++){const a=i/48*2*PI;W.push(box(.86,.012,.13,'#e9efe6',cos(a)*6.4,.004,-14+sin(a)*6.4,0,-a+PI/2))}
  // мокрый блеск под низким углом выбеливает траву, поэтому гасим его
  const matte=m=>{const f=m.onBeforeCompile;m.customProgramCacheKey=()=>'matte'+f;m.onBeforeCompile=q=>{f.call(m,q);q.fragmentShader=q.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.12;')};return m};
  s.add(mesh(merge(G),matte(std({...gt,roughness:1}))),mesh(merge(W),std({roughness:.9})));const time={value:0};
  const gs=grass(s,14000,i=>{const g=i%3?0:13.2;return[(hash(i,1)-.5)*(i%3?7:9),0,g-3+hash(i,2)*(i%3?7.5:6),.34+.26*hash(i,4)]},'#46901f','#74b83c',time,.13);matte(gs.material);
  // трибуны: ряды, болельщики, крыша, борта с надписями
  const D=[],L=[],pos=[];
  const stand=(cx,cz,ry,len,rows,step)=>{const m=mat(cx,0,cz,0,ry),A=(l,g)=>l.push(g.applyMatrix4(m));for(let r=0;r<rows;r++)A(D,box(len,.62,1,'#1c2536',0,1.6+r*.58,-r*.95));A(D,box(len,1.7,.3,'#141b2a',0,.85,.6));A(D,box(len+2,.35,rows*.95+4,'#202a3c',0,4.6+rows*.58+3,-rows*.5));A(D,box(len+2,rows*.6+7,.4,'#111827',0,rows*.3+2,-rows*.95-.6));
    A(L,box(len,.16,.2,new T.Color(3.6,3.9,4.6),0,4.3+rows*.58+3,1.5));for(let x=-len/2;x<=len/2;x+=9)A(D,cyl(.12,.12,rows*.58+7.5,'#39465c',x,(rows*.58+7.5)/2,-rows*.95+.2));
    for(let r=0;r<rows;r++)for(let x=-len/2+.4;x<len/2-.3;x+=step){const i=pos.length;if(hash(x*7+r,cz)<.07)continue;const p=V(x+(hash(i,2)-.5)*.3,1.95+r*.58,-r*.95+.1).applyMatrix4(m);pos.push([p.x,p.y,p.z,ry])}};
  stand(0,-37.5,0,64,20,.7);stand(-28,-8,PI/2,62,12,.8);stand(28,-8,-PI/2,62,12,.8);
  const fan=merge([box(.42,.62,.28,'#ffffff',0,.33,0),paint(new T.IcosahedronGeometry(.14,0),'#c98f6c',mat(0,.8,0)),box(.1,.5,.1,'#e8c9b0',.24,.72,.02,0,0,-.25),box(.1,.5,.1,'#e8c9b0',-.24,.72,.02,0,0,.25)]),fm=std({roughness:.95});
  fm.onBeforeCompile=q=>{q.uniforms.tm=time;q.vertexShader='uniform float tm;\n'+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec3 ip=instanceMatrix[3].xyz;float ph=fract(sin(dot(ip.xz,vec2(12.9,78.2)))*437.5);transformed.y+=abs(sin(tm*(7.+ph*3.)+ph*6.3))*.24*step(.25,ph);transformed.x+=sin(tm*5.+ph*9.)*.07*position.y;')};
  const im=new T.InstancedMesh(fan,fm,pos.length),FC=['#f2b21c','#f2b21c','#f5c542','#e8e8ea','#23262c','#3a6fd0','#d9dde4','#e07b1a'].map(c=>new T.Color(c)),c=new T.Color();pos.forEach(([x,y,z,r],i)=>{im.setMatrixAt(i,mat(x,y,z,0,r,0,1,.92+.2*hash(i,3),1));im.setColorAt(i,c.copy(FC[floor(hash(i,4)*8)]).multiplyScalar(.5+.4*hash(i,5)))});im.frustumCulled=false;s.add(im);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=64;const x2=cv.getContext('2d');[['#f2c230','#17140a','NITRO+'],['#101828','#7fd4ff','NITRO RACE'],['#b3121d','#ffffff','NITRO ROYALE'],['#0e5a34','#ffffff','FOOTBALL']].forEach(([b,f,t],i)=>{x2.fillStyle=b;x2.fillRect(i*256,0,256,64);x2.fillStyle=f;x2.font='italic 900 34px Roboto,Arial,sans-serif';x2.textAlign='center';x2.textBaseline='middle';x2.fillText(t,i*256+128,34,230)});
  const at=new T.CanvasTexture(cv);at.colorSpace=T.SRGBColorSpace;at.wrapS=T.RepeatWrapping;at.anisotropy=8;const am=new T.MeshBasicMaterial({map:at,color:new T.Color(1.25,1.25,1.25)});
  for(const [x,z,r,l] of[[0,-36.5,0,48],[-24,-8,PI/2,56],[24,-8,-PI/2,56]]){const g=new T.PlaneGeometry(l,1),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*l/18);const m=new T.Mesh(g,am);m.position.set(x,.55,z);m.rotation.y=r;s.add(m)}
  const lamp=[[-10.5,27,-46],[10.5,27,-46],[-33,24,6],[33,24,6]];for(const [x,y,z] of lamp){D.push(cyl(.3,.5,y,'#2c3546',x,y/2,z));for(let i=0;i<12;i++)L.push(box(1.1,.9,.3,new T.Color(11,12,14),x+(i%4-1.5)*1.4,y+(floor(i/4)-1)*1.2,z+.3,0,z>0?-Math.sign(x)*1.2:0))}
  s.add(mesh(merge(D),std({roughness:.8}),false),mesh(merge(L),glow(),false));
  // ворота с сеткой: задняя стенка прогибается от мяча
  const GW=3.1,GH=2.35,GD=1.9,post='#f4f6f8';s.add(mesh(merge([cyl(.06,.06,GH,post,-GW,GH/2,LN),cyl(.06,.06,GH,post,GW,GH/2,LN),cyl(.06,.06,GW*2+.12,post,0,GH,LN,0,0,PI/2),...[-1,1].flatMap(q=>[cyl(.025,.025,GD,post,q*GW,.03,LN+GD/2,PI/2),cyl(.025,.025,GH,post,q*GW,GH/2,LN+GD)]),cyl(.025,.025,GW*2,post,0,GH,LN+GD,0,0,PI/2)]),std({roughness:.35})));
  const nt=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,k=x<6||y<6;d[i]=d[i+1]=d[i+2]=255;d[i+3]=k?235:0}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
  const nm=std({map:nt,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.8,emissive:new T.Color(.16,.17,.2)}),net=(w,h,a,b)=>{const g=new T.PlaneGeometry(w,h,a,b),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/.13,u.getY(i)*h/.13);return paint(g,'#ffffff')};
  const bk=mesh(net(GW*2,GH,46,20),nm,false),bp=bk.geometry.attributes.position,b0=bp.array.slice();bk.position.set(0,GH/2,LN+GD);const tp=mesh(net(GW*2,GD,1,1),nm,false);tp.rotation.x=-PI/2;tp.position.set(0,GH,LN+GD/2);s.add(bk,tp);for(const q of[1,-1]){const m=mesh(net(GD,GH,1,1),nm,false);m.rotation.y=PI/2;m.position.set(q*GW,GH/2,LN+GD/2);s.add(m)}
  const bulge=(hx,hy,k,t)=>{for(let i=0;i<bp.count;i++){const x=b0[i*3],y=b0[i*3+1],ex=(1-pow(abs(x)/GW,4))*(1-pow(abs(y)/(GH/2),4)),d=(x-hx)**2+(y-hy+GH/2)**2;bp.setZ(i,(k*(exp(-d*1.5)*1.05+exp(-d*.25)*.28)+.05*sin(x*3+t*9+y*2))*ex)}bp.needsUpdate=true;bk.geometry.computeVertexNormals()};
  // мяч: тёмные пятиугольники по вершинам икосаэдра
  const ic=new T.IcosahedronGeometry(1,0).attributes.position,dir=[];for(let i=0;i<ic.count;i++){const v=V(ic.getX(i),ic.getY(i),ic.getZ(i)).normalize();if(!dir.some(d=>d.distanceTo(v)<.1))dir.push(v)}
  const BL=mesh(tint(paint(new T.IcosahedronGeometry(.115,14),'#f2f3f5'),(x,y,z)=>{const v=V(x,y,z).normalize(),m=dir.map(d=>d.dot(v)).sort((a,b)=>b-a);return m[0]>.945?'#14161a':m[0]-m[1]<.02&&m[0]<.9?'#9aa0a8':0}),std({roughness:.32}));s.add(BL);
  const cl=skin({roughness:.72},{amt:.22,sc:3}),mk=(...a)=>{const r=new Rig(kit(...a),cl);r.root.rotation.order='YXZ';s.add(r.root);return r};
  const A=mk('#f5a80c','#15161a','#f5a80c','#c08a66','#2a1a10',{boot:'#e8412a'}),A2=mk('#f5a80c','#15161a','#f5a80c','#6d452e','#0d0a08',{}),A3=mk('#f5a80c','#15161a','#f5a80c','#d2a27e','#7a5427',{bun:1}),B1=mk('#eef1f5','#1f55c4','#eef1f5','#c99772','#1c1410',{stripe:'#2a62d6',num:'#101a30'}),B2=mk('#eef1f5','#1f55c4','#eef1f5','#5d3a26','#0c0908',{stripe:'#2a62d6',num:'#101a30'}),KP=mk('#1fae5a','#12402a','#1fae5a','#c99772','#1c1410',{long:'#1fae5a',glove:'#f4f4f4',num:'#eafff0'}),all=[A,A2,A3,B1,B2,KP];
  const vis=a=>all.forEach(o=>o.root.visible=a.includes(o)),at3=(o,x,z,r,p,y=0,rx=0,rz=0)=>{o.root.position.set(x,y,z);o.root.rotation.set(rx,r,rz);o.pose(p)};
  const pa=new Particles(s,{sun:back,sunCol:[1.5,1.6,1.8],amb:[.3,.34,.42],fog:fg,fogD:.0085});
  const base=(t,z)=>{pa.begin();time.value=t;K.target.position.set(0,0,z);K.position.copy(back).multiplyScalar(35).add(K.target.position);
    for(const [i,[x,y,Z]] of lamp.entries()){pa.p(GLOW,x,y,Z+1,26,.8,.92,1.25,1,1);pa.p(GLOW,x,y,Z+1,8,3,3.3,3.9,1,1);if(i<2)for(let j=0;j<3;j++)pa.p(SMOKE,x*.8+j*5-5+t,y-7-j*3,Z+4,15,.5,.6,.85,.1,0,j,hash(j,i))}
    for(let i=0;i<34;i++){const k=(t*1.7+hash(i,30))%1,b=floor(t*1.7+hash(i,30)),h=pos[floor(hash(i,31+b)*pos.length)];if(k<.14)pa.p(GLOW,h[0],h[1]+.7,h[2]+.4,1.5,6,6.5,8,1-k*7,1)} // вспышки на трибунах
    for(const [x,z] of[[-15,-41],[17,-43]])for(let i=0;i<12;i++){const u=(i/12+t*.16)%1;pa.p(SMOKE,x+u*7+(hash(i,3)-.5)*2,5+u*9,z+2,2+u*7,1.5,.72,.16,.34*(1-u),0,i+t*.3,hash(i,6))}
    for(let i=0;i<26;i++)pa.p(GLOW,(hash(i,40)-.5)*9+sin(t+i),.2+((hash(i,41)*4+t*.3)%4),z-5+hash(i,42)*8,.03,.9,1,1.2,.5,1)};
  const key=(t,K)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i],k=ss(a[0],b[0],t);return a[1].map((v,j)=>lerp(v,b[1][j],k))};
  const FX={ex:1.02,bl:.15,lo:[.0,.02,.08],hi:[1.02,1,1],sat:1.08,vig:.6,th:1.15},HIT=.9,HX=1.2;
  const W0=t=>t<.95?t*.85:t<1.55?.8075+(t-.95)*.35:1.0175+(t-1.55)*1.2;
  return {scene:s,shots:{
    kick:{d:1.95,u(t,cam){const w=W0(t),d=w-HIT;base(t,0);bulge(0,0,0,t);vis([A,A2,B1,B2]);
      const z=d<0?-.3+d*4.3:-.3+.55*(1-exp(-d*5)),g=ss(.58,.76,w),p=run(w*1.75+.27,{lean:.2,stride:.52}),fl=[.13,.09,clamp(.02-z,-.5,.62)],fr=key(w,[[.6,[-.12,.35,-.5]],[.78,[-.17,.66,-.62]],[HIT,[-.12,.15,.42]],[1.03,[.06,.86,.86]],[1.4,[.12,.8,.72]]]);
      p.fL=p.fL.map((v,i)=>lerp(v,fl[i],g));p.fR=p.fR.map((v,i)=>lerp(v,fr[i],g));p.pL=lerp(p.pL,0,g);p.pR=lerp(p.pR,w<HIT?1.15:.75,g);p.hy=lerp(p.hy,.86+.06*ss(HIT,1.1,w),g);p.lean=lerp(p.lean,key(w,[[.6,[.12]],[.8,[-.06]],[HIT,[.24]],[1.2,[.1]]])[0],g);p.twist=lerp(p.twist,key(w,[[.6,[-.1]],[.8,[-.5]],[1.05,[.45]],[1.4,[.3]]])[0],g);
      p.aL=p.aL.map((v,i)=>lerp(v,key(w,[[.6,[.4,.3,.2]],[.8,[.58,.42,.22]],[1.05,[.42,.2,-.25]],[1.4,[.5,.2,-.1]]])[i],g));p.aR=p.aR.map((v,i)=>lerp(v,key(w,[[.6,[-.4,.2,0]],[.8,[-.5,.25,-.2]],[1.05,[-.52,.35,.22]],[1.4,[-.5,.3,.1]]])[i],g));p.hp=.28-.2*ss(HIT,1.05,w);p.roll=.1*g;at3(A,0,z,.06,p);
      const q=z-2.0,r1=run(w*1.7+.6,{lean:.34});r1.aL=[.4,.4,.3];at3(B1,1.25,q+.1,-.22,r1);at3(B2,-1.9,q-1.7,.2,run(w*1.75+.1,{lean:.3}));at3(A2,3.2,q-4,-.05,run(w*1.6+.4,{lean:.26}));
      const f=max(0,d),bx=-.1+f*3.6,by=.115+f*5.2-4.9*f*f*.4,bz=.4+f*20;BL.visible=true;BL.position.set(bx,by,bz);BL.rotation.set(f*26,.6,.4+f*8);
      if(d>0){const k=exp(-d*16);pa.p(GLOW,-.08,.16,.42,.9,1.8,1.9,2.2,k,1);for(let i=0;i<46;i++){const u=hash(i,9),a=(hash(i,8)-.5)*2.6,v=1.4+3.6*u,X=-.1+sin(a)*v*d,Z=.35+cos(a)*v*d*1.5,Y=.05+(1.3+2.8*hash(i,7))*d-4.9*d*d;if(Y>0)pa.p(i%3?CHUNK:SMOKE,X,Y,Z,i%3?.018+.03*u:.05+d*.5,i%3?.2:.8,i%3?.42:.85,i%3?.08:.9,i%3?1:.4*exp(-d*5),0,a+d*20*u,u)}
        for(let i=1;i<9;i++){const h=max(0,f-i*.007);if(f>.01)pa.p(GLOW,-.1+h*3.6,.115+h*5.2-1.96*h*h,.4+h*20,.24,1.1,1.15,1.3,.5*(1-i/9),1)}}
      const sh=exp(-pow(d*9,2))*(d>0?1:0);look(cam,[.95-t*.12,.42,3.7],[-.02,.86,-.3],43,-.05,.03+sh*.35,t,[[.55-t*.1,.36,4.0],[-.04,1.12,-.4],48]);return{...FX,rad:.02+sh*.1,ctr:[.5,.42]}}},
    goal:{d:1.25,u(t,cam){base(t+4,LN-2);vis([KP,A,B1,A2]);const h=t-.3,k=h<0?0:min(1,h/.05)*(exp(-h*2.2)*.85+.15)*(1+.25*sin(h*22)*exp(-h*5));bulge(HX,1.62,k,t);
      const bx=lerp(-.4,HX,clamp(1+h*1.2)),by=1.62+(h<0?h*1.6:-pow(max(0,h-.22),2)*5),bz=h<0?LN+GD+h*22:LN+GD+.95*k-.1;BL.visible=true;BL.position.set(bx,max(.12,by),bz);BL.rotation.set(t*20,t*5,0);if(h<0)for(let i=1;i<10;i++)pa.p(GLOW,bx-i*.012,by-i*.02,bz-i*.28,.26,1.2,1.25,1.4,.5*(1-i/10),1);
      const j=ss(-.15,.5,t),y=.12+.75*sin(PI*min(1,j*.8));at3(KP,-.35+.95*j,LN-.55,PI,{hy:.88,lean:.05,fL:[.16,.14,-.2-.2*j],fR:[-.2,.2+.2*j,.1],pL:.6,pR:.5,aL:[.12+.05*j,.62+.28*j,.24],aR:[-.1,.6+.32*j,.24],eL:[1,-.2,-.3],eR:[-1,-.2,-.3],hyaw:-.4},y-.05*j,0,1.12*j);
      at3(A,-1.7,3.5+t*1.6,.1,{...run(t*1.4,{lean:.12}),aL:[.5,.72+.1*sin(t*9),.1],aR:[-.5,.75,.1]});at3(B1,1.6,6.6+t,.1,run(t*1.3+.4,{lean:.2}));at3(A2,-4.2,6+t*2,.3,run(t*1.6,{lean:.2}));
      if(h>0)for(let i=0;i<30;i++){const a=hash(i,14)*6.28,v=.6+2*hash(i,15);pa.p(SMOKE,HX+cos(a)*v*h,1.62+sin(a)*v*h-h*h*3,LN+GD+.5*k+.4*h,.04+h*.18,1,1.05,1.15,.4*exp(-h*5),0,a,hash(i,16))}
      const q=h>0?exp(-h*7):0;look(cam,[.35+t*.25,1.12,LN+GD+3.1-t*.25],[.55,1.3,LN-2],50,.05,.04+q*.5,t,[[.6+t*.2,.95,LN+GD+3.1-t*.3],[.85,1.5,LN-2],55]);return{...FX,rad:q*.06,ctr:[.55,.5]}}},
    joy:{d:1.2,u(t,cam){base(t+7,2);bulge(0,0,0,t);vis([A,A2,A3,B2]);BL.visible=false;const z=.4+1.9*(1-exp(-t*1.6)),u=.05*sin(t*11);at3(A,0,z,.08,{hy:.5,lean:-.24,hp:-.12,fL:[.22,.1,-.42],fR:[-.22,.1,-.42],pL:1.5,pR:1.5,kn:.25,aL:[.56,.72+u,.12],aR:[-.56,.74-u,.12],eL:[.8,-.5,-.3],eR:[-.8,-.5,-.3]});
      const up=(i,o)=>({...run(t*1.7+i*.3,{lean:.14}),aL:[.34,.86+.06*sin(t*13+i),.12],aR:[-.36,.84,.14],...o});at3(A2,1.35,-1.6+t*2.4,-.35,up(0));at3(A3,-1.45,-2.1+t*2.4,.35,up(1));at3(B2,4.4,-5,2.4,{hy:.9,lean:.35,hp:.4});
      for(let i=0;i<16;i++)for(const q of[1,-1]){const a=hash(i,5),k=(i/16+t*1.6)%1;pa.p(SMOKE,q*(.22+a*.3*k),.05+k*.4*a,z+.15-k*1.6,.1+k*.6,.75,.9,.7,.32*(1-k),0,i,a);if(i%2)pa.p(CHUNK,q*(.2+a*.7*k),.04+k*.7*a*(1-k)*2,z+.3-k*1.1,.03,.2,.42,.08,1,0,i+t*9,a)}
      for(let i=0;i<190;i++){const a=hash(i,50),y=(hash(i,51)*6+9-t*(1.3+a))%6,cc=[[2.2,1.3,.12],[1.9,1.9,1.9],[.2,.65,2.2],[2.1,.3,.15]][i%4];pa.p(CHUNK,(hash(i,52)-.5)*7+sin(t*3+i)*.25,y,z-5+hash(i,53)*7.2,.045+.03*a,...cc,1,0,t*7*(a-.5)+i,a)}
      look(cam,[.5-t*.3,.62,z+2.9],[0,.86,z-.5],46,.05,.05,t,[[.4-t*.3,.5,z+3.2],[0,1.12,z-.5],53]);return{...FX,rad:.02}}}
  }};
}
