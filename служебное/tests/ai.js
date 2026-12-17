// Запуск: node служебное/tests/ai.js — соперники-компьютеры и уровни: Четыре в ряд (4 уровня, «Сильный» обыгрывает случайные ходы и думает быстро),
// Точки против компьютера (партия до конца), Реверси и Гомоку (уровни, ход компьютера допустим и быстрый), Нарды (уровни), Пары 4×4/5×4/6×6,
// Выключи свет (лестница уровней: 4×4 → 5×5, победа открывает следующий), Кирпичи (раскладки уровней).
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
const p=await br.newPage({viewport:{width:1366,height:768}});p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=(id,set)=>p.evaluate(([id,set])=>{for(const k in set)store.set(k,set[k]);toMenu();openGame(games.find(g=>g.id===id))},[id,set]);
// Четыре в ряд: время хода на каждом уровне и победы «Сильного» над случайными ходами
for(const l of [0,1,2,3]){await open('c4',{'c4.mode':'ai','c4.lvl':l});await p.waitForTimeout(100);
  const t=await p.evaluate(()=>{const s=performance.now();const m=cur.dbg().ai();return [performance.now()-s,m]});
  ok(t[1]>=0&&t[1]<7,'c4: недопустимый ход компьютера на уровне '+l);ok(t[0]<1500,'c4: уровень '+l+' думает '+t[0].toFixed(0)+' мс');console.log('  c4 уровень',l,t[0].toFixed(1),'мс');}
{let wins=0;for(let g=0;g<3;g++){await open('c4',{'c4.mode':'ai','c4.lvl':3});
  for(let k=0;k<90;k++){const d=await p.evaluate(()=>cur.dbg());if(d.done)break;if(d.turn!==1){await p.waitForTimeout(150);continue}
    const cols=[...Array(7).keys()].filter(c=>d.b.split('/')[0][c]==='0');await p.locator('.c4 button').nth(cols[Math.floor(Math.random()*cols.length)]).click({timeout:3000}).catch(()=>{});await p.waitForTimeout(80)}
  await p.waitForTimeout(400);const d=await p.evaluate(()=>cur.dbg());if(d.done&&await p.evaluate(()=>/Компьютер выиграл/.test(document.querySelector('#ov').textContent)))wins++}
 ok(wins>=2,'c4: «Сильный» выиграл у случайных ходов только '+wins+' из 3');console.log('  c4 «Сильный» против случайных ходов:',wins,'из 3');}
// Точки: партия против компьютера до конца
for(const l of [0,2]){await open('dots',{'db.mode':'ai','db.lvl':l});await p.waitForTimeout(150);
  for(let k=0;k<200;k++){const d=await p.evaluate(()=>{const d=cur.dbg();return{turn:d.turn,done:d.done,free:d.free}});if(d.done)break;if(d.turn!==0){await p.waitForTimeout(120);continue}
    const e=d.free[Math.floor(Math.random()*d.free.length)];
    const xy=await p.evaluate(e=>{const d=cur.dbg(),m=d.mid(e),r=document.querySelector('#stage canvas').getBoundingClientRect();return[r.left+m.x*r.width/d.W,r.top+m.y*r.height/d.W]},e);
    await p.mouse.move(xy[0],xy[1]);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(40)}
  await p.waitForTimeout(800);const d=await p.evaluate(()=>cur.dbg());ok(d.done,'Точки: партия против компьютера (уровень '+l+') не закончилась');ok(d.sc[1]>d.sc[0],'Точки: компьютер уровня '+l+' проиграл случайным ходам '+d.sc.join(':'));console.log('  Точки уровень',l,'счёт',d.sc.join(':'))}
// Реверси и Гомоку: уровни есть, ход компьютера быстрый
for(const l of [0,3]){await open('reversi',{'rv.mode':'ai','rv.lvl':l});await p.waitForTimeout(100);
  ok(await p.locator('#stage .opt.on, #mopts .opt.on').count()>=2,'Реверси: нет выбора уровня');
  await p.locator('.rvb button.tg').first().click();await p.waitForTimeout(900);const d=await p.evaluate(()=>cur.dbg());ok(d.turn===1&&d.b.filter(v=>v<0).length>=2,'Реверси: компьютер уровня '+l+' не сходил');
  const t=await p.evaluate(()=>{const s=performance.now();cur.dbg().pick();return performance.now()-s});ok(t<1500,'Реверси: долго думает '+t);}
for(const l of [0,3]){await open('gomoku',{'gm.mode':'ai','gm.lvl':l});await p.waitForTimeout(100);
  const xy=await p.evaluate(()=>{const d=cur.dbg(),q=d.pt(112),r=document.querySelector('#stage canvas').getBoundingClientRect();return[r.left+q.x*r.width/d.W,r.top+q.y*r.height/d.W]});
  await p.mouse.click(xy[0],xy[1]);await p.waitForTimeout(600);const d=await p.evaluate(()=>cur.dbg());ok((d.b.match(/2/g)||[]).length===1,'Гомоку: компьютер уровня '+l+' не сходил')}
for(const l of [0,2]){await open('nardy',{'nd.mode':'ai','nd.lvl':l});await p.waitForTimeout(100);ok(await p.locator('.opt.on').count()>=2,'Нарды: нет выбора уровня')}
// Пары: размеры полей
for(const [i,n] of [[0,16],[1,20],[2,36]]){await open('memory',{'mem.sz':i});await p.waitForTimeout(100);const c=await p.locator('.memory button').count();ok(c===n,'Пары: поле '+i+' — '+c+' карточек вместо '+n)}
// Выключи свет: решаем уровень перебором (на 4×4 — 2^16 вариантов) и проверяем, что открылся следующий
await open('lights',{'lt.top':1,'lt.cur':1});await p.waitForTimeout(100);
{ok(await p.locator('.lights button').count()===16,'Выключи свет: на 1-м уровне не 4×4');
 const sol=await p.evaluate(()=>{const on=[...document.querySelectorAll('.lights button')].map(b=>b.classList.contains('lit'));const N=4;
   for(let m=0;m<1<<16;m++){const t=on.slice();for(let i=0;i<16;i++)if(m>>i&1){const r=i>>2,c=i&3;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const R=r+a,C=c+b;if(R>=0&&R<N&&C>=0&&C<N)t[R*N+C]=!t[R*N+C]})}
     if(t.every(v=>!v))return [...Array(16).keys()].filter(i=>m>>i&1)}return null});
 ok(sol&&sol.length<=3,'Выключи свет: уровень 1 не решается за 3 хода');
 for(const i of sol||[])await p.locator('.lights button').nth(i).click();await p.waitForTimeout(300);
 ok(await p.evaluate(()=>store.get('lt.top',1))===2,'Выключи свет: следующий уровень не открылся');
 await open('lights',{'lt.cur':5,'lt.top':5});await p.waitForTimeout(100);ok(await p.locator('.lights button').count()===25,'Выключи свет: на 5-м уровне не 5×5');}
// Кирпичи: открываются без ошибок
await open('breakout',{});await p.waitForTimeout(300);
await br.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Соперники и уровни: всё в порядке');process.exitCode=errs.length?1:0})();
