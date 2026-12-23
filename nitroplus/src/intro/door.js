// Вход в приставку, потом Nitro+ и меню.
// Самого слова здесь нет, только отпечаток. Сменить: NITRO_WORD=новое node build.mjs
import {Logo} from './logo.js';import {Flash,LEN} from './flash.js';
const MARK='0875c9e6a2d8ba',HOLD=5,$=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),clamp=v=>v<0?0:v>1?1:v;
/*MARKFN*/const mark=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let n=0;n<999;n++)for(const c of s+n){const k=c.charCodeAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(16).padStart(14,'0')};/*/MARKFN*/
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,door=$('door'),show=$('show');

// ---------- Nitro+: логотип, позади флешбек, потом чёрный экран, затухание ----------
// время в секундах: когда появляется и пропадает флешбек, когда начинается затухание
const FB=.95,BLACK=FB+LEN,OUT=BLACK+1.9,END=OUT+.8;let on=false;
function nitro(done){if(on)return;on=true;const lg=new Logo(),fb=new Flash(),w=document.createElement('div');w.className='nw';w.append(lg.el);show.replaceChildren(fb.el,w);lg.el.style.display='block';show.style.opacity=1;show.hidden=false;const t0=performance.now();
  const f=now=>{const t=Math.max(0,(now-t0)/1000),b=t>=FB&&t<BLACK;fb.el.hidden=!b;w.classList.toggle('dim',b);if(b)fb.draw(t-FB);lg.draw(still?Math.max(t,3.6):t);
    if(t>=OUT){if(done){done();done=null}show.style.opacity=1-clamp((t-OUT)/(END-OUT))}if(t<END)return requestAnimationFrame(f);show.hidden=true;show.replaceChildren();on=false};requestAnimationFrame(f)}
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.id='introAgain';b.type='button';b.textContent='Заставка';b.onclick=()=>nitro();document.querySelector('#home header')?.append(b)});

// ---------- страница ошибки ----------
// не мешаем автотестам (?door=1 показывает и там) и вкладке, которую телефон выгрузил посреди игры
let was=false;try{was=sessionStorage.getItem('nitro.in')==='1'}catch{}
if(!/[?&]door=1/.test(location.search)&&(navigator.webdriver||was&&document.wasDiscarded))door.remove();else start();
function start(){
  const H=document.documentElement,th=document.querySelector('meta[name=theme-color]'),keep=[document.title,H.lang,th.content],dark=matchMedia('(prefers-color-scheme: dark)').matches;
  document.title='404 – Nie znaleziono strony';H.lang='pl';th.content=dark?'#202124':'#ffffff';door.hidden=false;
  const under=()=>[...document.body.children].filter(e=>e!==door&&e!==show&&!/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName));addEventListener('DOMContentLoaded',()=>under().forEach(e=>e.inert=true));
  const page=$('doorP'),code=$('doorC'),inp=$('doorI'),cv=$('doorN'),x=cv.getContext('2d');let ready=false,held=false,k=0,last=0,step=0,raf=0,G=[],texts=[],inv=0;
  $('doorR').onclick=()=>location.reload();
  // поле ввода стоит вверху, чтобы страница не уезжала
  $('doorB').onclick=()=>inp.focus({preventScroll:true});
  inp.oninput=()=>{const v=inp.value.replace(/\s/g,'').replace(/[‐-―−]/g,'-');for(let i=1;i<=Math.min(12,v.length);i++)if(mark(v.slice(-i))===MARK){inp.value='';inp.blur();inp.disabled=true;ready=true;code.textContent='0';code.classList.add('z');return}if(v.length>40)inp.value=''};
  code.oncontextmenu=door.oncontextmenu=e=>e.preventDefault();
  code.onpointerdown=e=>{if(!ready||e.button)return;e.preventDefault();try{code.setPointerCapture(e.pointerId)}catch{}held=true;if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
  code.onpointerup=code.onpointercancel=code.onlostpointercapture=()=>{held=false};
  // две цветные копии страницы для разрывов и список букв, которые портятся
  const arm=()=>{if(G.length)return;G=['a','b'].map(c=>{const g=page.cloneNode(true);g.removeAttribute('id');g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));g.className='dp dg '+c;g.setAttribute('aria-hidden','true');door.insertBefore(g,cv);return g});
    texts=[...page.querySelectorAll('h1,p,button')].map((e,i)=>[e,e.textContent,G.map(g=>g.querySelectorAll('h1,p,button')[i])])};
  const calm=()=>{G.forEach(g=>g.remove());G=[];texts.forEach(([e,s])=>e.textContent=s);texts=[];page.style.cssText='';door.style.filter='';x.clearRect(0,0,cv.width,cv.height);raf=0;k=0};
  const bad='█▓▒░#/\\|01%&$?<>';
  function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;k=clamp(k+(held?dt/HOLD:-dt*2.5));if(k>=1)return finish();if(!held&&k<=0)return calm();raf=requestAnimationFrame(frame);
    // картинка меняется рывками: сначала изредка, к концу почти постоянно
    if(now<step)return;step=now+rnd(30,70)+(1-k)*rnd(20,260);arm();const q=k*k,hit=Math.random()<.25+k*.75,j=still?.25:1;
    page.style.transform=hit?`translate(${rnd(-1,1)*26*q*j}px,${rnd(-1,1)*14*q*j}px) skewX(${rnd(-1,1)*12*q*j}deg)`:'';page.style.opacity=k>.45&&Math.random()<.2?.35:1;
    G.forEach((g,i)=>{const y=rnd(0,92),h=rnd(2,6+k*26);g.style.visibility=hit?'visible':'hidden';g.style.clipPath=`inset(${y}% 0 ${Math.max(0,100-y-h)}% 0)`;g.style.transform=`translate(${(i?1:-1)*rnd(3,10+90*k)*j}px,${rnd(-4,4)*k}px)`});
    for(const [e,s,c] of texts){const t=[...s].map(a=>a!==' '&&Math.random()<q*.55?bad[Math.random()*bad.length|0]:a).join('');e.textContent=t;c.forEach(o=>o.textContent=t)}
    // помехи и полосы
    const W=cv.width=90,HH=cv.height=Math.max(40,Math.round(90*innerHeight/innerWidth));if(hit){for(let i=rnd(0,3+k*22)|0;i--;){x.fillStyle=['#000','#fff','#0ff','#f0f','#ff0','#24f'][Math.random()*6|0];x.globalAlpha=rnd(.35,1);x.fillRect(rnd(-20,W)|0,rnd(0,HH)|0,rnd(3,12+k*60)|0,rnd(1,1+k*5)|0)}
      const n=q*W*HH*.12|0;for(let i=0;i<n;i++){const c=Math.random()*255|0;x.fillStyle=`rgb(${c},${c},${c})`;x.globalAlpha=.8;x.fillRect(Math.random()*W|0,Math.random()*HH|0,1,1)}}
    // негатив на весь экран не чаще двух раз в секунду, чтобы не было опасного мигания
    if(!still&&k>.55&&now>inv&&Math.random()<k*.5){inv=now+900;door.style.filter='invert(1) hue-rotate(90deg)'}else if(now>inv-600)door.style.filter='';
    if(hit&&k>.15)try{navigator.vibrate?.(8+k*30)}catch{}}
  function finish(){try{sessionStorage.setItem('nitro.in','1');navigator.vibrate?.(0)}catch{}[document.title,H.lang,th.content]=keep;nitro(()=>under().forEach(e=>e.inert=false));door.remove()}
}
