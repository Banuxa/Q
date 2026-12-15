// Запуск: node служебное/tests/balda.js — «Балда»: словари грузятся (ru/uk), ход касаниями (клетка → буква → путь → «Готово»),
// неверное слово отклоняется, компьютер отвечает; партия против компьютера доигрывается до конца; вдвоём; по сети — ходы и итог одинаковы у обоих.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async(n,vp)=>{const c=await b.newContext(vp||{viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/^\[Intervention\]|^Ignored attempt/.test(m.text()))errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);return p};
const A=await mk('A');
// словари
const dsz=await A.evaluate(()=>['ru','uk'].map(l=>{const d=bdLoad(l);return [d.bset.size,d.bset.has(l==='ru'?'кот':'кіт'),d.bset.has(l==='ru'?'красный':'червоний')]}));
console.log('словари:',JSON.stringify(dsz));if(!(dsz[0][0]>10000&&dsz[1][0]>15000&&dsz[0][1]&&dsz[1][1]&&!dsz[0][2]&&!dsz[1][2]))errs.push('словари: '+JSON.stringify(dsz));
// ход касаниями: берём ход из перебора и выполняем его через интерфейс
async function humanMove(p){const ms=await p.evaluate(()=>cur.dbg().moves());if(!ms.length){await p.tap('.btn:has-text("Пропустить")');return 'skip'}
  const m=ms[Math.floor(Math.random()*ms.length)];const cells=await p.$$('.bdgrid button');
  await cells[m.i].tap();await wait(30);await p.tap(`.bdkb .btn.wk:text-is("${m.ch}")`);await wait(30);
  for(const k of m.p){await cells[k].tap();await wait(15)}
  const shown=(await p.textContent('.bdword')).toLowerCase();if(shown!==m.w)errs.push('слово на экране '+shown+' ≠ '+m.w);
  await p.tap('.btn:has-text("Готово")');return m.w}
await A.evaluate(()=>{store.set('bd.mode','ai');store.set('bd.lvl',2);store.set('bd.lang','ru');openGame(games.find(g=>g.id==='balda'))});await wait(300);
// неверное слово
{const s=await A.evaluate(()=>cur.dbg());const free=s.b.findIndex((c,i)=>!c&&s.b[i+5]);const cells=await A.$$('.bdgrid button');
 await cells[free].tap();await A.tap('.bdkb .btn.wk:text-is("ъ")');await cells[free].tap();await cells[free+5].tap();await cells[free+6].tap();
 await A.tap('.btn:has-text("Готово")');await wait(100);const t=await A.textContent(".bdword");if(!/словар/.test(t))errs.push("нет сообщения об ошибке: "+t);const s2=await A.evaluate(()=>cur.dbg());
 console.log('неверное слово:',t);if(s2.turn!==0||s2.used.length!==1)errs.push('неверное слово засчитано');await A.tap('.btn:has-text("Сбросить")')}
{let k=0;for(;k<60;k++){const s=await A.evaluate(()=>cur.dbg());if(s.done)break;if(s.turn!==0){await wait(200);continue}await humanMove(A);await wait(100)}
 const s=await A.evaluate(()=>cur.dbg());console.log('против компьютера (Сильный):',s.used.length-1,'слов, счёт',s.sc.join(':'),'|',await A.textContent('#ovt'));
 if(!s.done)errs.push('партия против компьютера не закончилась');if(s.used.length<6)errs.push('слишком мало слов');
 const tot=s.used.slice(1).reduce((x,w)=>x+w.length,0);if(tot!==s.sc[0]+s.sc[1])errs.push('очки не сходятся с длинами слов')}
// вдвоём, украинский
await A.evaluate(()=>{store.set('bd.mode','two');store.set('bd.lang','uk');openGame(games.find(g=>g.id==='balda'))});await wait(300);
{for(let k=0;k<6;k++)await humanMove(A),await wait(60);const s=await A.evaluate(()=>cur.dbg());console.log('вдвоём (укр):',s.used.slice(1).join(' '),'| счёт',s.sc.join(':'));
 if(s.lang!=='uk'||s.used.length!==7)errs.push('вдвоём: ходы не прошли')}
// монитор: помещается
{const M=await mk('M',{viewport:{width:1366,height:768}});await M.evaluate(()=>{setMode('monitor');openGame(games.find(g=>g.id==='balda'))});await wait(400);
 const r=await M.evaluate(()=>{const g=document.querySelector('.bdgrid').getBoundingClientRect();return [g.width,g.bottom,innerHeight]});console.log('монитор: поле',r.join(','));if(r[1]>r[2])errs.push('монитор: поле не помещается')}
// по сети
const B=await mk('B');await A.evaluate(()=>{store.set('bd.lang','ru');toMenu()});
await A.evaluate(()=>showNet());await A.tap('#nHost');await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const offer=await A.inputValue('#nMy');
await B.evaluate(()=>showNet());await B.tap('#nJoin');await B.keyboard.type(offer,{delay:0});await B.keyboard.press('Enter');
await B.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await B.inputValue('#nMy');
await A.keyboard.type(ans,{delay:0});await A.keyboard.press('Enter');await B.waitForFunction(()=>NET.connected,null,{timeout:15000});await wait(600);
await A.tap('#nGames .ngame:has-text("Балда")');await wait(1200);
{const st=await Promise.all([A,B].map(p=>p.evaluate(()=>cur&&cur.id==='balda'?cur.dbg():null)));
 if(!st[0]||!st[1]||st[0].used[0]!==st[1].used[0])errs.push('по сети: начальное слово разное '+JSON.stringify(st.map(s=>s&&s.used)));
 for(let k=0;k<8;k++){const p=k%2?B:A;const s=await p.evaluate(()=>cur.dbg());if(s.done)break;if(s.turn!==s.me){await wait(300);k--;continue}await humanMove(p);await wait(400)}
 await A.tap('.btn:has-text("Пропустить")');await wait(300);await B.tap('.btn:has-text("Пропустить")');await wait(300);await A.tap('.btn:has-text("Пропустить")');await wait(300);await B.tap('.btn:has-text("Пропустить")');await wait(600);
 const S=await Promise.all([A,B].map(p=>p.evaluate(()=>cur.dbg()))),T=await Promise.all([A,B].map(p=>p.textContent('#ovt')));
 const same=S[0].used.join()===S[1].used.join()&&S[0].sc.join()===S[1].sc.join()&&S[0].b.join()===S[1].b.join();
 console.log('по сети:',S[0].used.slice(1).join(' '),'| счёт',S[0].sc.join(':'),'| одинаково:',same,'|',T.join(' / '));
 if(!same)errs.push('по сети: состояние разное');if(!S[0].done||!S[1].done)errs.push('по сети: 4 пропуска не закончили игру')}
await b.close();
if(errs.length){console.log('ОШИБКИ:\n'+errs.join('\n'));process.exit(1)}console.log('balda: всё в порядке')})();
