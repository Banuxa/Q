// Заставка Nitro+: монтаж, показ и уборка за собой
import {T,Post,clamp} from './core.js';
import royale from './royale.js';import snow from './snow.js';import race from './race.js';import foot from './football.js';import boss from './boss.js';import {Logo} from './logo.js';
import {Track} from './sound.js';import {people} from './man.js';import {pics} from './pics.js';
const ALL={royale,snow,race,foot,boss},tick=()=>new Promise(r=>setTimeout(r));
export async function make(canvas,only){
  await Promise.all([people(),pics()]);
  const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.setPixelRatio(1);
  const pm=new T.PMREMGenerator(r),env=o=>{if(!o.isScene){const s=new T.Scene(),p=o.parent;s.add(o);const t=pm.fromScene(s,.02,.1,2000).texture;p&&p.add(o);return t}return pm.fromScene(o,.01,.1,200).texture};env.r=r;
  const cam=new T.PerspectiveCamera(50,2,.08,1500),post=new Post(r),S={};for(const k in ALL)if(!only||only.split(',').includes(k)){S[k]=ALL[k](env);await tick()}
  const ps={};for(const k in S)S[k].scene.traverse(x=>{if(x.userData.pa)ps[k]=x.userData.pa});
  return {r,cam,post,S,size(w,h){r.setSize(w,h,false);post.size(w,h);cam.aspect=w/h},
    draw(k,n,t,o={}){const s=S[k],f=s.shots[n].u(t,cam);ps[k].end(cam);post.render(s.scene,cam,{...f,tm:t*7.3,...o})},
    async warm(k,n,t){const s=S[k];s.shots[n].u(t,cam);ps[k].end(cam);try{r.setRenderTarget(post.rt);await r.compileAsync(s.scene,cam)}catch{}},
    free(){for(const k in S)S[k].scene.traverse(x=>{x.userData.free?.();x.geometry?.dispose();for(const m of[].concat(x.material||[])){for(const q in m)m[q]?.isTexture&&m[q].dispose();m.dispose()}});r.dispose();r.forceContextLoss()}};
}
// видеокарты нет, всё рисует процессор: сценки шли бы рывками
const software=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return true;const e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)}catch{return true}};
// ---------- монтаж: [сцена, кадр, начало внутри кадра, длительность]; null — чёрный экран ----------
const cut=[[null,0,0,.9],['royale','run',.08,2.05],['snow','fire',0,1.35],[null,0,0,.5],['race','chase',0,1.95],['race','duel',.05,1.4],[null,0,0,.5],['foot','kick',.1,1.85],['foot','goal',.05,1.05],[null,0,0,.5],['boss','slam',.1,2.15],['boss','roar',.05,1.05],[null,0,0,.55],
  ['royale','drop',.3,.62],['race','jump',.35,.62],['foot','joy',.25,.62],['boss','leap',.35,.62],['snow','bomb',.2,.46],['race','duel',.5,.46],['foot','kick',1.1,.46],['boss','roar',.35,.46],['royale','run',.95,.3],['race','chase',.75,.3],['foot','goal',.22,.3],['boss','slam',1.1,.3],[null,0,0,.55],['logo','logo',0,5.3]];
let tt=0;export const EDL=cut.map(([k,n,s,d])=>{const e={k,n,s,d,t:tt};tt+=d;return e}),TOTAL=tt;
const at=i=>EDL[i].t;
// vol — громкость (0 — без звука), lite — на компьютере без видеокарты и там, где сценки не тянет, показать только логотип
export async function play(box,{done,skip:skipT='Пропустить',hint:hintT='Коснись экрана, чтобы включить звук',vol=1,lite=true}={}){
  const cv=document.createElement('canvas'),ui=document.createElement('div'),skip=document.createElement('button'),hint=document.createElement('p'),plus=document.createElement('b');
  ui.className='iu';skip.type='button';skip.textContent=skipT;hint.textContent=hintT;hint.hidden=true;plus.textContent='+';plus.className='ip';cv.setAttribute('role','img');cv.setAttribute('aria-label','Nitro+');ui.append(hint,skip);const lg=new Logo();box.replaceChildren(cv,lg.el,plus,ui);box.hidden=false;
  let A=null,snd=null,over=false,raf=0,lost=false;
  const wake=()=>{if(snd&&!snd.on)snd.c.resume().catch(()=>{})},key=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();end()}else wake()};
  if(vol>0)try{snd=new Track();snd.out.gain.value=Math.min(1,vol);snd.c.resume().catch(()=>{})}catch{snd=null}
  let q=1,cw=0,ch=0;
  const fit=()=>{if(!A||over)return;const W=box.clientWidth||innerWidth,H=box.clientHeight||innerHeight,a=clamp(W/H,.42,2.5),b=W/H>1.5&&W/H<2.1?2.1:a;let w=W,h=W/b;if(h>H){h=H;w=H*b}cv.style.width=w+'px';cv.style.height=h+'px';
    const k=Math.min(Math.min(devicePixelRatio||1,2),Math.sqrt(1.5e6/(w*h)))*q,x=Math.max(2,Math.round(w*k/2)*2),y=Math.max(2,Math.round(h*k/2)*2);if(x!==cw||y!==ch){cw=x;ch=y;A.size(x,y)}};
  const hide=()=>{if(document.hidden&&snd)snd.stop()};document.addEventListener('visibilitychange',hide);
  function end(){if(over)return;over=true;document.removeEventListener('visibilitychange',hide);cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',key,true);box.style.pointerEvents='none';box.classList.add('out');
    if(snd){try{snd.out.gain.setTargetAtTime(0,snd.c.currentTime,.12)}catch{}setTimeout(()=>snd.c.close().catch(()=>{}),900)}
    setTimeout(()=>{try{A&&A.free()}catch{}box.replaceChildren();box.hidden=true;box.classList.remove('out');box.style.pointerEvents=''},650);done&&done()}
  skip.onclick=e=>{e.stopPropagation();end()};box.onpointerdown=wake;box.onclick=wake;addEventListener('keydown',key,true);addEventListener('resize',fit);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;end()});
  try{
    await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));const still=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now(),late=()=>lite&&performance.now()-t0>12000;let calm=still||lite&&software();
    if(!calm){try{A=await make(cv,'')}catch(e){console.warn('Только логотип:',e);calm=true}if(over){A&&A.free();return}fit()}
    const shots=new Map();if(!calm)for(const e of EDL)if(e.k&&A.S[e.k]&&!shots.has(e.k+e.n))shots.set(e.k+e.n,e);
    for(const e of shots.values()){if(late()){calm=true;break}await A.warm(e.k,e.n,e.s+e.d*.6);if(over)return;A.draw(e.k,e.n,e.s+e.d*.6,{fade:0});await tick();if(over)return}
    // замер: сколько тянет видеочип, под это размер картинки
    const gl=A&&A.r.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);let worst=0;for(const [k,n,t] of calm?[]:[['royale','run',1.3],['foot','kick',1.2],['boss','slam',1.3]]){A.draw(k,n,t,{fade:0});sync();const a=performance.now();A.draw(k,n,t,{fade:0});sync();worst=Math.max(worst,performance.now()-a);await tick();if(over)return}
    if(lite&&worst>90)calm=true;else if(worst>13){q=clamp(Math.sqrt(13/worst),.5,1);fit()}
    if(snd)await Promise.race([snd.ready,new Promise(r=>setTimeout(r,1500))]);if(over)return;let p=calm?EDL.at(-1).t:0,last=performance.now(),slow=0,cnt=0,si=-1;plus.hidden=true;
    const frame=now=>{if(over)return;raf=requestAnimationFrame(frame);const dt=(now-last)/1000;last=now;if(document.hidden)return;p+=Math.min(dt,.1);if(snd){const q=snd.pos();if(q>=0&&Math.abs(q-p)>.05)p=q}if(p>=TOTAL)return end();
      hint.hidden=!snd||snd.on;
      if(snd)snd.sync(p);
      let i=EDL.findIndex(e=>p<e.t+e.d);const e=EDL[i];if(i!==si){si=i;if(cnt>8&&slow/cnt>.024&&q>.42){q*=.82;fit()}slow=cnt=0}else{slow+=dt;cnt++}
      const x=p-e.t;if(e.k==='logo'){lg.el.style.display='block';lg.draw(still?Math.max(x,2.4):x);lg.el.style.opacity=1-clamp((x-4.2)/.75,0,1)}if(!A)return;if(!A.S[e.k]){A.r.setRenderTarget(null);A.r.setClearColor(0,1);A.r.clear();return}
      A.draw(e.k,e.n,e.s+x,{})};
    raf=requestAnimationFrame(frame);
  }catch(e){console.warn('Заставка не показана:',e);end()}
}
