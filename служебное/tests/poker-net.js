// Запуск: node служебное/tests/poker-net.js — «Покер» по сети на трёх телефонах.
// Первое устройство (A) подключает двух гостей, все играют случайными допустимыми действиями кнопками до конца турнира.
// Проверяем: фишки не теряются, чужие карты не видны до вскрытия, у всех один победитель; ушедший игрок сбрасывает карты, игра идёт дальше,
// а вернувшийся с тем же именем садится на своё место; кто не походил за отведённое время — чек или пас сами (таймер укорочен до 6 с).
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async(n,name)=>{const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(nm=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.pk.tempo','"fast"');if(nm)localStorage.setItem('arc.net.name',JSON.stringify(nm))}catch(e){}},name||'');
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);p.n=n;return p};
const A=await mk('A'),G=[await mk('B'),await mk('C','Света')],all=[A,...G];await A.evaluate(()=>{window.__pkTurn=6000});
await A.evaluate(()=>showNet());await A.tap('#nHost');
for(let i=0;i<G.length;i++){const g=G[i];
  if(i){await A.evaluate(()=>{document.getElementById('nMy').value=''});await A.tap('#nAdd')}
  await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const offer=await A.inputValue('#nMy');
  await g.evaluate(()=>showNet());await g.tap('#nJoin');await g.keyboard.type(offer,{delay:0});await g.keyboard.press('Enter');
  await g.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await g.inputValue('#nMy');
  await A.keyboard.type(ans,{delay:0});await A.keyboard.press('Enter');await g.waitForFunction(()=>NET.connected,null,{timeout:15000});await wait(400)}
await wait(600);
await A.tap('#nGames .ngame:has-text("Покер")');await wait(800);
console.log('lobby on C:',await G[1].textContent('#stage .status'));
await A.tap('.dlobby .btn:has-text("Раздать")');await wait(800);
{const S=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg())));console.log('dealt: n',S.map(s=>s.n).join(),'| seats',S.map(s=>s.me).join(),'| hands',S.map(s=>s.hand).join(' / '));
 if(S.some(s=>s.n!==3||s.lobby)||new Set(S.map(s=>s.me)).size!==3||S.some(s=>s.hand.split(',').length!==2))errs.push('раздача на 3 игроков неверная')}
const dbg=p=>p.evaluate(()=>cur.dbg());
// одно случайное действие игрока, чей ход (кнопками)
async function step(p,s,allin){const L=s.legal,t=x=>L.find(l=>l.t===x),r=Math.random();
  if(t('raise')&&r<.25){await p.tap('.row .btn:has-text("…")');await wait(40);for(const k of ['+10','+100','+1000'])if(Math.random()<.5)await p.tap('.krz .btn:has-text("'+k+'")').catch(()=>{});await p.tap('.krz .btn:has-text("Поставить"), .krz .btn.kok').catch(()=>{})}
  else if(t('allin')&&r<allin)await p.tap('.row .btn:has-text("Ва-банк")');
  else if(t('fold')&&r<.4)await p.tap('.row .btn:has-text("Пас")');
  else await p.tap('.row .btn:has-text("Чек"), .row .btn:has-text("Колл")')}
async function play(label,players,maxK,allin){let k=0,hands=0,seen=new Set();
  for(;k<maxK;k++){let acted=false;
    for(const p of players){const s=await dbg(p);if(s.lobby||s.over)continue;
      if(!s.res&&s.hidden){const h=await A.evaluate(()=>cur.dbg());if(!h.res&&h.toAct>=0)errs.push(p.n+': видны чужие карты до вскрытия')}
      if(!s.legal.length)continue;seen.add(s.legal.map(l=>l.t).join('/'));acted=true;await step(p,s,allin);await wait(60)}
    const h=await dbg(A);if(h.sum!==h.n*h.st)errs.push(label+': фишек '+h.sum+' вместо '+h.n*h.st);
    if(h.res&&!h.over){hands++;await A.tap('.row .btn:has-text("Дальше")').catch(()=>{});await wait(150);continue}
    const ov=await Promise.all(players.map(p=>dbg(p).then(s=>s.over)));if(ov.every(Boolean))break;if(!acted)await wait(300)}
  return{k,hands}}
// несколько раздач без ва-банка, потом отключение C и турнир до конца
const r1=await play('start',all,25,0);
{const S=await Promise.all(all.map(dbg));console.log('after',r1.k,'rounds,',r1.hands,'hands: chips',S.map(s=>s.chips.join(' ')).join(' | '),'| same on all:',S.every(s=>s.chips.join()===S[0].chips.join()&&s.handNo===S[0].handNo))
 if(!S.every(s=>s.chips.join()===S[0].chips.join()&&s.handNo===S[0].handNo))errs.push('фишки или номер раздачи разные у игроков')}
await G[1].context().close();
await A.waitForFunction(()=>NET.peers.filter(p=>p.on).length===1,null,{timeout:40000}).catch(()=>{});await wait(1500);
{const s=await dbg(A);console.log('after C left: A sees',s.n,'seats, over:',s.over,'| status:',await A.textContent('#stage .status'));if(s.over)errs.push('уход одного из трёх игроков закончил турнир')}
// таймер: игрок, чей ход, ничего не делает — через 6 с за него чек или пас
{let p0=null,s0=null;for(let i=0;i<60&&!p0;i++){for(const p of [A,G[0]]){const s=await dbg(p);if(s.legal.length){p0=p;s0=s;break}}if(!p0){const h=await dbg(A);if(h.res&&!h.over)await A.tap('.row .btn:has-text("Дальше")').catch(()=>{});await wait(200)}}
 if(!p0)errs.push('таймер: не дождались хода');else{await wait(7500);const h=await dbg(A),last=h.last[s0.me]||'',hs=h.hist;
   console.log('timer: seat',s0.me,'idle 7.5 s ->',JSON.stringify(last),'| hand',s0.handNo,'->',h.handNo);if(!/время/.test(last)&&h.handNo===s0.handNo)errs.push('таймер не сработал: '+last)}}
// C возвращается (то же имя) — садится на своё место
const C2=await mk('C2','Света');
await A.evaluate(()=>{document.getElementById('nMy').value='';netHost(true)});await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});
{const offer=await A.inputValue('#nMy');await C2.evaluate(()=>showNet());await C2.tap('#nJoin');await C2.keyboard.type(offer,{delay:0});await C2.keyboard.press('Enter');
 await C2.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await C2.inputValue('#nMy');
 await A.evaluate(a=>netApply(a),ans);await C2.waitForFunction(()=>NET.connected,null,{timeout:15000})}
await C2.waitForFunction(()=>window.cur&&cur.id==='poker'&&cur.dbg&&!cur.dbg().lobby,null,{timeout:15000}).catch(()=>{});
{const h=await dbg(A),c=await C2.evaluate(()=>cur&&cur.dbg?cur.dbg():null);console.log('C back: gone on A',h.gone.join(),'| C2 seat',c&&c.me,'of',c&&c.n,'chips',c&&c.chips.join(' '));
 if(h.gone[2]||!c||c.me!==2||c.n!==3)errs.push('вернувшийся игрок не сел на своё место')}
const r2=await play('back',[A,G[0],C2],1500,.5);await wait(400);
const T=await Promise.all([A,G[0],C2].map(p=>p.textContent('#ovt'))),S=await Promise.all([A,G[0],C2].map(dbg));
console.log('finished after',r2.k,'rounds,',r2.hands,'hands | winner',S.map(s=>s.winner).join(),'| titles:',T.join(' / '));
if(!S.every(s=>s.over)||S.some(s=>s.winner!==S[0].winner)||S[0].winner<0)errs.push('турнир не закончился или победитель разный');
else if(!S.every((s,i)=>T[i]===(s.winner===s.me?'Победа!':'Ты выбыл')))errs.push('итог турнира показан неверно');
await b.close();console.log(errs.length?'ОШИБКИ:\n'+[...new Set(errs)].join('\n'):'errors: none');process.exitCode=errs.length?1:0})();
