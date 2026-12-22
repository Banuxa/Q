// Заставка Nitro+: монтаж, показ и уборка за собой
import {T,Post,clamp} from './core.js';
import royale from './royale.js';import race from './race.js';import zombie from './zombie.js';import boss from './boss.js';import logo from './logo.js';
import {Sound} from './sound.js';
const ALL={royale,race,zombie,boss,logo},tick=()=>new Promise(r=>setTimeout(r));
export async function make(canvas,only){
  const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.setPixelRatio(1);
  const pm=new T.PMREMGenerator(r),env=o=>{if(!o.isScene){const s=new T.Scene(),p=o.parent;s.add(o);const t=pm.fromScene(s,.02,.1,2000).texture;p&&p.add(o);return t}return pm.fromScene(o,.01,.1,200).texture};
  const cam=new T.PerspectiveCamera(50,2,.08,1500),post=new Post(r),S={};for(const k in ALL)if(!only||only.split(',').includes(k)){S[k]=ALL[k](env);await tick()}
  const ps={};for(const k in S)S[k].scene.traverse(x=>{if(x.userData.pa)ps[k]=x.userData.pa});
  return {r,cam,post,S,size(w,h){r.setSize(w,h,false);post.size(w,h);cam.aspect=w/h},
    draw(k,n,t,o={}){const s=S[k],f=s.shots[n].u(t,cam);ps[k].end(cam);post.render(s.scene,cam,{...f,tm:t*7.3,...o})},
    async warm(k,n,t){const s=S[k];s.shots[n].u(t,cam);ps[k].end(cam);try{r.setRenderTarget(post.rt);await r.compileAsync(s.scene,cam)}catch{}},
    free(){for(const k in S)S[k].scene.traverse(x=>{x.geometry?.dispose();for(const m of[].concat(x.material||[])){for(const q in m)m[q]?.isTexture&&m[q].dispose();m.dispose()}});r.dispose();r.forceContextLoss()}};
}
// ---------- монтаж: [сцена, кадр, начало внутри кадра, длительность]; null — чёрный экран ----------
const cut=[[null,0,0,.9],['royale','run',.08,2.05],['royale','fire',0,1.35],[null,0,0,.5],['race','chase',0,1.95],['race','duel',.05,1.4],[null,0,0,.5],['zombie','flare',.05,1.85],['zombie','rush',0,1.05],[null,0,0,.5],['boss','slam',.1,2.15],['boss','roar',.05,1.05],[null,0,0,.55],
  ['royale','drop',.3,.62],['race','jump',.35,.62],['zombie','rush',.7,.62],['boss','leap',.35,.62],['royale','fire',.48,.46],['race','duel',.5,.46],['zombie','flare',1.05,.46],['boss','roar',.35,.46],['royale','run',.95,.3],['race','chase',.75,.3],['zombie','rush',1.15,.3],['boss','slam',1.1,.3],[null,0,0,.55],['logo','logo',0,4.6]];
let tt=0;export const EDL=cut.map(([k,n,s,d])=>{const e={k,n,s,d,t:tt};tt+=d;return e}),TOTAL=tt;
const at=i=>EDL[i].t;
// ---------- партитура: [время, длина (0 — разовый звук), функция] ----------
export function score(a){const E=[],one=(t,f)=>E.push([t,0,f]),bed=(t,d,f)=>E.push([t,d,f]);
  one(.12,t=>a.thump(t));
  let q=at(1);one(q,t=>a.hit(t,.75));for(const [d,v,p] of[[.2,.9,-.5],[.92,1,.5],[1.55,.7,-.4]])one(q+d,t=>a.boom(t,v,p));for(let i=0;i<11;i++)one(q+.02+i*.16,t=>a.zip(t,i%2?.7:-.7));for(let i=0;i<9;i++)one(q+.1+i*.21,t=>a.gun(t,.13,i%2?.8:-.6));
  q=at(2);for(let i=1;i<12;i++)one(q+i*.1235,t=>a.gun(t,.5,-.15));one(q+.59,t=>a.boom(t,1,.4));one(q+.85,t=>a.boom(t,.9,.6));
  q=at(4);one(q,t=>a.hit(t,.7,41));bed(q,1.95,(t,d)=>a.engine(t,d,95,250));bed(q+.45,1.4,(t,d)=>a.nitro(t,d));one(q+.1,t=>a.whoosh(t,.5,.5,-.8));one(q+.9,t=>a.whoosh(t,.5,.5,.8));
  q=at(5);bed(q,1.4,(t,d)=>a.engine(t,d,170,270,.26,-.3));bed(q,1.4,(t,d)=>a.engine(t,d,150,235,.2,.4));one(q+.45,t=>a.clang(t));bed(q+.42,.8,(t,d)=>a.skid(t,d));
  q=at(7);bed(q,1.8,(t,d)=>a.drone(t,d));one(q+.27,t=>a.hit(t,.5,33));bed(q+.27,1.55,(t,d)=>a.flare(t,d));for(let i=0;i<5;i++)one(q+.35+i*.28,t=>a.growl(t,.7,58+i*9,.22,i%2?.6:-.6));
  q=at(8);one(q+.12,t=>a.shotgun(t));one(q+.78,t=>a.shotgun(t));for(let i=0;i<4;i++)one(q+.05+i*.25,t=>a.growl(t,.5,85+i*14,.28,i%2?.5:-.5));
  q=at(10);bed(q,1,(t,d)=>a.drone(t,d,30,.4));one(q+.05,t=>a.growl(t,1,38,.6));one(q+.68,t=>a.whoosh(t,.36,1));one(q+1.02,t=>{a.boom(t,1.2);a.hit(t,1,31)});one(q+1.04,t=>a.clang(t));
  q=at(11);one(q+.03,t=>a.growl(t,1.05,46,1));bed(q+.1,.95,(t,d)=>a.flare(t,d));
  for(let i=13;i<25;i++){const v=i<17?.62:.5;one(at(i),t=>a.hit(t,v,i%4===3?33:37))}
  bed(at(13),at(25)-at(13),(t,d)=>a.riser(t,d));one(at(14)+.05,t=>a.whoosh(t,.5,.5));one(at(15)+.1,t=>a.shotgun(t));one(at(15)+.3,t=>a.growl(t,.5,95,.4));one(at(16)+.1,t=>a.whoosh(t,.4,.7));for(let i=0;i<3;i++)one(at(17)+.03+i*.124,t=>a.gun(t,.4));one(at(18)+.02,t=>a.clang(t));one(at(20),t=>a.growl(t,.5,48,.7));one(at(24)+.02,t=>a.boom(t,1));
  q=at(26);one(q+.14,t=>{a.hit(t,1.1,36.7);a.boom(t,.9);a.chord(t)});one(q+.78,t=>a.ping(t));one(q+1.4,t=>a.whoosh(t,.8,.25));
  return E.sort((x,y)=>x[0]-y[0])}
const lateBed=(e,p,t)=>e[1]&&p<e[0]+e[1]-.15&&t>=e[0];

export async function play(box,{done}={}){
  const cv=document.createElement('canvas'),ui=document.createElement('div'),skip=document.createElement('button'),hint=document.createElement('p'),plus=document.createElement('b');
  ui.className='iu';skip.type='button';skip.textContent='Пропустить';hint.textContent='Коснись экрана, чтобы включить звук';hint.hidden=true;plus.textContent='+';plus.className='ip';cv.setAttribute('role','img');cv.setAttribute('aria-label','Заставка Nitro+');ui.append(hint,skip);box.replaceChildren(cv,plus,ui);box.hidden=false;
  let A=null,snd=null,sc=null,over=false,raf=0,lost=false;
  const wake=()=>{if(snd&&!snd.on)snd.c.resume().catch(()=>{})},key=e=>{if(e.key==='Escape'){e.preventDefault();end()}else wake()};
  try{snd=new Sound();snd.c.resume().catch(()=>{});sc=score(snd)}catch{snd=null}
  let q=1,cw=0,ch=0;
  const fit=()=>{if(!A||over)return;const W=box.clientWidth||innerWidth,H=box.clientHeight||innerHeight,a=clamp(W/H,.8,2.5),b=W/H>1.5&&W/H<2.1?2.1:a;let w=W,h=W/b;if(h>H){h=H;w=H*b}cv.style.width=w+'px';cv.style.height=h+'px';
    const k=Math.min(Math.min(devicePixelRatio||1,2),Math.sqrt(1.5e6/(w*h)))*q,x=Math.max(2,Math.round(w*k/2)*2),y=Math.max(2,Math.round(h*k/2)*2);if(x!==cw||y!==ch){cw=x;ch=y;A.size(x,y)}};
  function end(){if(over)return;over=true;cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',key,true);box.style.pointerEvents='none';box.classList.add('out');
    if(snd){try{snd.out.gain.setTargetAtTime(0,snd.c.currentTime,.12)}catch{}setTimeout(()=>snd.c.close().catch(()=>{}),900)}
    setTimeout(()=>{try{A&&A.free()}catch{}box.replaceChildren();box.hidden=true;box.classList.remove('out');box.style.pointerEvents=''},650);done&&done()}
  skip.onclick=e=>{e.stopPropagation();end()};box.onpointerdown=wake;box.onclick=wake;addEventListener('keydown',key,true);addEventListener('resize',fit);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;end()});
  try{
    await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    A=await make(cv,calm?'logo':'');if(over){A.free();return}fit();
    const shots=new Map();for(const e of EDL)if(e.k&&A.S[e.k]&&!shots.has(e.k+e.n))shots.set(e.k+e.n,e);
    for(const e of shots.values()){await A.warm(e.k,e.n,e.s+e.d*.6);if(over)return;A.draw(e.k,e.n,e.s+e.d*.6,{fade:0});await tick();if(over)return}
    // замер: сколько тянет видеочип, под это размер картинки
    const gl=A.r.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);let worst=0;for(const [k,n,t] of calm?[['logo','logo',.8]]:[['royale','run',1.3],['zombie','flare',1.2],['boss','slam',1.3]]){A.draw(k,n,t,{fade:0});sync();const a=performance.now();A.draw(k,n,t,{fade:0});sync();worst=Math.max(worst,performance.now()-a);await tick();if(over)return}
    if(worst>13){q=clamp(Math.sqrt(13/worst),.5,1);fit()}
    let p=calm?at(26):0,prev=p-1e-3,last=performance.now(),slow=0,cnt=0,si=-1,was=false;plus.hidden=true;
    const frame=now=>{if(over)return;raf=requestAnimationFrame(frame);const dt=(now-last)/1000;last=now;if(document.hidden)return;p+=Math.min(dt,.1);if(p>=TOTAL)return end();
      hint.hidden=!snd||snd.on;
      if(snd&&snd.on){const t=snd.c.currentTime+.01;for(const e of sc)if(e[0]>prev&&e[0]<=p)e[1]?e[2](t,e[1]):e[2](t);else if(!was&&lateBed(e,p,p))e[2](t,e[0]+e[1]-p);was=true}prev=p;
      let i=EDL.findIndex(e=>p<e.t+e.d);const e=EDL[i];if(i!==si){si=i;if(cnt>8&&slow/cnt>.024&&q>.42){q*=.82;fit()}slow=cnt=0}else{slow+=dt;cnt++}
      if(!e.k){A.r.setRenderTarget(null);A.r.setClearColor(0,1);A.r.clear();return}
      const x=p-e.t;A.draw(e.k,e.n,e.s+x,{})};
    raf=requestAnimationFrame(frame);
  }catch(e){console.warn('Заставка не показана:',e);end()}
}
