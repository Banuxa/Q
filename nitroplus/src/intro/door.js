// Вход в приставку, потом Nitro+ и меню.
// Самого слова здесь нет, только отпечаток. Сменить: NITRO_WORD=новое node build.mjs
import {Logo} from './logo.js';import {Flash,LEN,ready as warm} from './flash.js';import {Glitch} from './glitch.js';import {Noise} from './noise.js';
const MARK='0875c9e6a2d8ba',HOLD=5,$=i=>document.getElementById(i),clamp=v=>v<0?0:v>1?1:v;
/*MARKFN*/const mark=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let n=0;n<999;n++)for(const c of s+n){const k=c.charCodeAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(16).padStart(14,'0')};/*/MARKFN*/
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,door=$('door'),show=$('show');

// ---------- Nitro+: логотип, позади флешбек, потом чёрный экран, затухание ----------
// время в секундах: когда появляется и пропадает флешбек, когда начинается затухание
const FB=.95,BLACK=FB+LEN,OUT=BLACK+1.9,END=OUT+.8;let on=false;
function nitro(done,snd){if(on)return;on=true;const lg=new Logo(),fb=new Flash(still),w=document.createElement('div');w.className='nw';w.append(lg.el);show.replaceChildren(fb.el,w);lg.el.style.display='block';show.style.opacity=1;show.hidden=false;const t0=performance.now();try{snd=snd||new Noise();snd.play('Nitro')}catch(e){console.warn('Без звука:',e)}
  const f=now=>{const t=Math.max(0,(now-t0)/1000),b=t>=FB&&t<BLACK;fb.el.hidden=!b;w.classList.toggle('dim',b);if(b)fb.draw(t-FB);lg.draw(still?Math.max(t,3.6):t);
    if(t>=OUT){if(done){done();done=null}show.style.opacity=1-clamp((t-OUT)/(END-OUT))}if(t<END)return requestAnimationFrame(f);show.hidden=true;show.replaceChildren();fb.stop();snd?.free();on=false};requestAnimationFrame(f)}
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.id='introAgain';b.type='button';b.textContent='Заставка';b.onclick=()=>nitro();document.querySelector('#home header')?.append(b)});

// ---------- страница ошибки ----------
// не мешаем автотестам (?door=1 показывает и там) и вкладке, которую телефон выгрузил посреди игры
let was=false;try{was=sessionStorage.getItem('nitro.in')==='1'}catch{}
if(!/[?&]door=1/.test(location.search)&&(navigator.webdriver||was&&document.wasDiscarded))door.remove();else start();
function start(){
  const H=document.documentElement,th=document.querySelector('meta[name=theme-color]'),keep=[document.title,H.lang,th.content],dark=matchMedia('(prefers-color-scheme: dark)').matches,pl=/^pl/i.test(navigator.language);
  // страница повторяет ошибку Chrome и говорит на языке телефона: польский или английский
  if(pl){const T={'This site can’t be reached':'Ta witryna jest nieosiągalna',' file could not be found.':' – nie znaleziono pliku.','Try:':'Spróbuj:','Retry':'Ponów próbę','Error':'Błąd','Reload':'Odśwież','Details':'Szczegóły'},w=document.createTreeWalker(door,NodeFilter.SHOW_TEXT);while(w.nextNode())w.currentNode.data=T[w.currentNode.data]||w.currentNode.data}
  let name='';try{name=decodeURIComponent(location.pathname.split('/').pop())}catch{}document.title=name||'nitro.html';H.lang=pl?'pl':'en';th.content=dark?'#202124':'#ffffff';door.hidden=false;
  const under=()=>[...document.body.children].filter(e=>e!==door&&e!==show&&!/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName));addEventListener('DOMContentLoaded',()=>under().forEach(e=>e.inert=true));
  const page=$('doorP'),code=$('doorC'),hit=$('doorH'),inp=$('doorI'),cv=$('doorN'),at=[0,0],OFF=.45;let ready=false,held=false,k=0,z=0,last=0,t=0,raf=0,buzz=0,G=null,N=null;
  $('doorR').onclick=()=>location.reload();
  // клавиатуру открывает любое место внизу экрана, кроме кнопки перезагрузки; поле ввода стоит вверху, чтобы страница не уезжала
  door.onclick=e=>{if(!ready&&!e.target.closest('#doorR')&&(e.target.closest('#doorD')||e.clientY>innerHeight*.6))inp.focus({preventScroll:true})};
  inp.oninput=()=>{const v=inp.value.replace(/\s/g,'').replace(/[‐-―−]/g,'-');for(let i=1;i<=Math.min(12,v.length);i++)if(mark(v.slice(-i))===MARK){inp.value='';inp.blur();inp.disabled=true;ready=true;code.textContent='0';hit.classList.add('z');try{G=new Glitch(cv,page,getComputedStyle(door).backgroundColor);G.arm()}catch(e){console.warn('Без глюков:',e)}try{N=new Noise();warm()}catch(e){console.warn('Без звука:',e)}return}if(v.length>40)inp.value=''};
  hit.oncontextmenu=door.oncontextmenu=e=>e.preventDefault();
  hit.onpointerdown=e=>{if(!ready||e.button)return;e.preventDefault();try{hit.setPointerCapture(e.pointerId)}catch{}held=true;N?.play('Glitch',k*HOLD);at[0]=e.clientX;at[1]=e.clientY;if(!raf){G?.arm();last=performance.now();raf=requestAnimationFrame(frame)}};
  hit.onpointerup=hit.onpointercancel=hit.onlostpointercapture=()=>{if(held&&k<1)N?.stop();held=false};
  // k растёт, пока палец на нуле; отпустили раньше — страница быстро приходит в себя
  function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;if(k<1)k=clamp(k+(held?dt/HOLD:-dt*2.2));else z=Math.min(1,z+dt/OFF);
    if(z>=1)return finish();if(!held&&k<=0){raf=0;cv.style.opacity=0;return}raf=requestAnimationFrame(frame);
    if(G){cv.style.opacity=1;G.draw(t,k,at,z,still?.25:1)}else page.style.transform=k?`translate(${Math.sin(t*50)*14*k}px,0)`:'';
    if(k<1&&k>.1&&t>buzz){buzz=t+.35-.27*k;try{navigator.vibrate?.(8+k*34)}catch{}}}
  function finish(){try{sessionStorage.setItem('nitro.in','1');navigator.vibrate?.(0)}catch{}[document.title,H.lang,th.content]=keep;nitro(()=>under().forEach(e=>e.inert=false),N);door.remove();G?.free()}
}
