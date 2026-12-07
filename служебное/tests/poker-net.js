// Запуск: node служебное/tests/poker-net.js — «Покер» по сети на трёх телефонах.
// Первое устройство (A) подключает двух гостей, все играют случайными допустимыми действиями кнопками до конца турнира.
// Проверяем: фишки не теряются, чужие карты не видны до вскрытия, у всех один победитель; ушедший игрок сбрасывает карты, игра идёт дальше.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async n=>{const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);p.n=n;return p};
const A=await mk('A'),G=[await mk('B'),await mk('C')],all=[A,...G];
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
  if(t('raise')&&r<.25){await p.tap('.row .btn:has-text("…")');await wait(40);await p.tap('.row .btn:has-text(" · ") >> nth=0').catch(()=>{})}
  else if(t('allin')&&r<allin)await p.tap('.row .btn:has-text("Ва-банк")');
  else if(t('fold')&&r<.4)await p.tap('.row .btn:has-text("Пас")');
  else await p.tap('.row .btn:has-text("Чек"), .row .btn:has-text("Колл")')}
async function play(label,players,maxK,allin){let k=0,hands=0,seen=new Set();
  for(;k<maxK;k++){let acted=false;
    for(const p of players){const s=await dbg(p);if(s.lobby||s.over)continue;
      if(!s.res&&s.hidden){const h=await A.evaluate(()=>cur.dbg());if(!h.res&&h.toAct>=0)errs.push(p.n+': видны чужие карты до вскрытия')}
      if(!s.legal.length)continue;seen.add(s.legal.map(l=>l.t).join('/'));acted=true;await step(p,s,allin);await wait(60)}
    const h=await dbg(A);if(h.sum!==h.n*1000)errs.push(label+': фишек '+h.sum+' вместо '+h.n*1000);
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
const r2=await play('heads-up',[A,G[0]],1500,.5);await wait(400);
const T=await Promise.all([A,G[0]].map(p=>p.textContent('#ovt'))),S=await Promise.all([A,G[0]].map(dbg));
console.log('finished after',r2.k,'rounds,',r2.hands,'hands | winner',S.map(s=>s.winner).join(),'| titles:',T.join(' / '));
if(!S.every(s=>s.over)||S[0].winner!==S[1].winner||S[0].winner<0)errs.push('турнир не закончился или победитель разный');
else if(!S.every((s,i)=>T[i]===(s.winner===s.me?'Победа!':'Ты выбыл')))errs.push('итог турнира показан неверно');
await b.close();console.log(errs.length?'ОШИБКИ:\n'+[...new Set(errs)].join('\n'):'errors: none');process.exitCode=errs.length?1:0})();
