// Запуск: node служебное/tests/domino.js — «Домино»: партия против трёх компьютеров до конца (кости не теряются, 28),
// потом по сети на трёх телефонах (хост + два гостя): лобби, «Раздать кости», случайные допустимые ходы до конца партии — итог одинаков у всех.
// Плюс «Японский кроссворд»: картинка дня одинакова, решение касаниями и протяжкой даёт итог с названием картинки; все картинки набора решаются логикой, партия сохраняется.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async n=>{const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.dm.to','50')}catch(e){}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/^\[Intervention\]|^Ignored attempt/.test(m.text()))errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);p.n=n;return p};
const A=await mk('A');
async function move(p,s){const l=s.legal[Math.floor(Math.random()*s.legal.length)];
  if(l.t==='play'){await p.evaluate(id=>document.querySelector(`.dmhand .dmt[data-id="${id}"]`).click(),l.id);await wait(40);
    if(await p.isVisible('.row .btn:has-text("Влево")'))await p.tap(l.side==='L'?'.row .btn:has-text("Влево")':'.row .btn:has-text("Вправо")')}
  else await p.tap(l.t==='draw'?'.row .btn:has-text("Взять")':'.row .btn:has-text("Пропуск")');return l.t}
// против компьютера
await A.evaluate(()=>{store.set('dm.opp',3);store.set('dm.mode','ai');openGame(games.find(g=>g.id==='domino'))});await wait(400);
{let k=0;for(;k<2000;k++){const s=await A.evaluate(()=>cur.dbg());if(s.over)break;if(s.total!==28){errs.push('против компьютера: костей '+s.total);break}
   if(s.rend||s.turn!==s.me||!s.legal.length){await wait(150);continue}await move(A,s);await wait(50)}
 const s=await A.evaluate(()=>cur.dbg());console.log('против 3 компьютеров:',k,'ходов, очки',s.scores.join(':'),'|',await A.textContent('#ovt'));if(!s.over)errs.push('партия против компьютера не закончилась')}
// по сети
const G=[await mk('B'),await mk('C')],all=[A,...G];await A.evaluate(()=>toMenu());
await A.evaluate(()=>showNet());await A.tap('#nHost');
for(let i=0;i<G.length;i++){const g=G[i];
  if(i){await A.evaluate(()=>{document.getElementById('nMy').value=''});await A.tap('#nAdd')}
  await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const offer=await A.inputValue('#nMy');
  await g.evaluate(()=>showNet());await g.tap('#nJoin');await g.keyboard.type(offer,{delay:0});await g.keyboard.press('Enter');
  await g.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await g.inputValue('#nMy');
  await A.keyboard.type(ans,{delay:0});await A.keyboard.press('Enter');await g.waitForFunction(()=>NET.connected,null,{timeout:15000});await wait(400)}
await wait(600);await A.tap('#nGames .ngame:has-text("Домино")');await wait(900);
const lob=await Promise.all(all.map(p=>p.evaluate(()=>cur&&cur.id==='domino'&&cur.dbg().lobby)));console.log('лобби у всех:',lob.join(','));if(!lob.every(Boolean))errs.push('по сети: лобби открылось не у всех');
await A.tap('.dlobby .btn:has-text("Раздать кости")');await wait(600);
{let k=0;const seen=new Set();for(;k<3000;k++){let acted=false;
   for(const p of all){const s=await p.evaluate(()=>cur&&cur.dbg?cur.dbg():null);if(!s||s.lobby||s.over||s.rend||!s.legal.length)continue;seen.add(await move(p,s));acted=true;await wait(60)}
   const h=await A.evaluate(()=>cur.dbg());if(h.total!==28){errs.push('по сети: костей '+h.total);break}
   const ov=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg().over)));if(ov.every(Boolean))break;if(!acted)await wait(300)}
 await wait(400);const S=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg()))),T=await Promise.all(all.map(p=>p.textContent('#ovt')));
 const same=S.every(s=>s.scores.join()===S[0].scores.join()),w=S[0].winner;
 console.log('по сети: партия за',k,'кругов | очки',S[0].scores.join(':'),'| одинаково у всех:',same,'|',T.join(' / '),'| ходы:',[...seen].join(','));
 if(!same||!S.every(s=>s.over)||!S.every((s,i)=>T[i]===(w===s.me?'Победа!':T[i])&&(w===s.me)===(T[i]==='Победа!')))errs.push('по сети: итог разный у игроков')}
// отключение гостя прерывает партию
await A.tap('#ovr').catch(()=>{});await wait(800);if(await A.isVisible('.dlobby .btn:has-text("Раздать кости")'))await A.tap('.dlobby .btn:has-text("Раздать кости")');await wait(600);
await G[1].close();await wait(27000);const ab=await A.evaluate(()=>cur.dbg().over);console.log('гость ушёл — партия прервана:',ab);if(!ab)errs.push('отключение гостя не прервало партию');
// японский кроссворд
const P=await mk('N');await P.evaluate(()=>{store.set('nn.sz',1);store.set('nn.day',true);openGame(games.find(g=>g.id==='nono'))});await wait(300);
const d1=await P.evaluate(()=>cur.dbg());await P.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='nono'))});await wait(300);const d2=await P.evaluate(()=>cur.dbg());
if(d1.seed!==d2.seed||d1.sol.join()!==d2.sol.join())errs.push('кроссворд: картинка дня разная');
{const r=await P.evaluate(()=>{const o=[];for(const N of [5,10,15])NNP[N].forEach((_,i)=>{const q=nnPic(N,i),f=q.g.reduce((x,v)=>x+v,0);if(!nnSolvable(N,q.rows,q.cols)||f<N)o.push(N+':'+q.name)});return [o,[5,10,15].map(N=>NNP[N].length)]});
 console.log('картинки:',r[1].join('/'),'нерешаемых логикой:',r[0].length);if(r[0].length)errs.push('кроссворд: не решаются логикой: '+r[0].join(', '))}
{const bb=await (await P.$('#stage canvas')).boundingBox(),d=d2,pt=(i)=>{const r=(i/d.N)|0,q=i%d.N;return[bb.x+(d.LW+q*d.S+d.S/2)*bb.width/d.W,bb.y+(d.TH+r*d.S+d.S/2)*bb.height/d.H]};
 // первая строка — протяжкой через все клетки (лишние потом стираем касанием), остальное касаниями
 const r0=[...Array(d.N).keys()];const s0=pt(r0[0]),s1=pt(r0[d.N-1]);await P.mouse.move(...s0);await P.mouse.down();await P.mouse.move(...s1,{steps:12});
 const hl=await P.evaluate(()=>cur.dbg().hl);if(!hl||hl.n!==d.N||hl.i!==d.N-1)errs.push('кроссворд: при протяжке не видно длины ('+JSON.stringify(hl)+')');
 await P.mouse.up();if(await P.evaluate(()=>cur.dbg().hl))errs.push('кроссворд: подсветка не пропала после отпускания');
 const st=await P.evaluate(()=>cur.dbg().st);if(st.slice(0,d.N).some(v=>v!==1))errs.push('кроссворд: протяжка не закрасила строку');
 await P.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='nono'))});await wait(300);const st2=await P.evaluate(()=>cur.dbg().st);if(st2.slice(0,d.N).some(v=>v!==1))errs.push('кроссворд: партия не сохранилась');
 for(let i=0;i<d.N*d.N;i++){const want=d.sol[i],have=st2[i]===1?1:0;if(want!==have){const [x,y]=pt(i);await P.mouse.click(x,y)}}
 await wait(400);const fin=await P.evaluate(()=>cur.dbg().done);const early=await P.isVisible('#ov');if(early)errs.push('кроссворд: окно итога закрыло картинку сразу');await P.screenshot({path:'/tmp/nono-pic.png'});await wait(3800);if(!await P.isVisible('#ov'))errs.push('кроссворд: окно итога не появилось');console.log('кроссворд решён:',fin,'| сначала картинка:',!early,'|',await P.textContent('#ovt'));if(!fin)errs.push('кроссворд: решение не засчитано')}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Домино и японский кроссворд: всё в порядке');process.exitCode=errs.length?1:0})();
