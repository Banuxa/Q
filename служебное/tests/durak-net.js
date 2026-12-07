// Запуск: node служебное/tests/durak-net.js — «Дурак» по сети на нескольких телефонах.
// Первое устройство (A) подключает трёх гостей по очереди (обмен кодами, как сканером), все играют случайными допустимыми ходами
// до конца партии: подкидной (подкидывают все) и переводной (подкидывает только ходивший). Проверяем, что все видят одно и то же,
// карты не теряются (36), а при отключении игрока партия прерывается у всех.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const mk=async n=>{const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);p.n=n;return p};
const A=await mk('A'),G=[await mk('B'),await mk('C'),await mk('D')],all=[A,...G];
// подключение: первый гость — обычным путём, следующие — кнопкой «＋ Подключить ещё игрока»
await A.evaluate(()=>showNet());await A.tap('#nHost');
for(let i=0;i<G.length;i++){const g=G[i];
  if(i){await A.evaluate(()=>{document.getElementById('nMy').value=''});await A.tap('#nAdd')}
  await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const offer=await A.inputValue('#nMy');
  await g.evaluate(()=>showNet());await g.tap('#nJoin');await g.keyboard.type(offer,{delay:0});await g.keyboard.press('Enter');
  await g.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await g.inputValue('#nMy');
  await A.keyboard.type(ans,{delay:0});await A.keyboard.press('Enter');await g.waitForFunction(()=>NET.connected,null,{timeout:15000});await wait(400)}
await wait(600);
const st=await Promise.all(all.map(p=>p.textContent('#netStTxt')));console.log('statuses:',st.join(' | '));
if(!/игроков: 4/.test(st[0])||!/игрок 4 из 4/.test(st[3]))errs.push('статус подключения нескольких игроков неверный');
console.log('A players line:',await A.textContent('#nPlayers'));
// игра
async function play(label){let k=0;const seen=new Set();
  for(;k<3000;k++){let acted=false;
    for(const p of all){const s=await p.evaluate(()=>cur&&cur.dbg?cur.dbg():null);if(!s||s.lobby||s.over||!s.legal.length)continue;
      const l=s.legal[Math.floor(Math.random()*s.legal.length)];seen.add(l.t);acted=true;
      if(l.t==='bito'||l.t==='take'||l.t==='done')await p.tap('.row .btn:has-text("'+({bito:'Бито',take:'Беру',done:'Отдать'})[l.t]+'")').catch(()=>{});
      else{await p.tap(`.dhand .pcard[data-id="${l.c}"]`,{position:{x:6,y:20}}).catch(()=>{});await wait(40);const s2=await p.evaluate(()=>cur.dbg());
        if(l.t==='cover'&&s2.sel===l.c)await p.tap(`.dtable .pcard[data-t="${l.ti}"]`,{position:{x:6,y:8}}).catch(()=>{});
        if(l.t==='trans'&&s2.sel===l.c)await p.tap('.row .btn:has-text("Перевести")').catch(()=>{})}
      await wait(70)}
    const h=await A.evaluate(()=>cur.dbg());if(h.total!==36)errs.push(label+': карт '+h.total+' вместо 36');
    const ov=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg().over)));if(ov.every(Boolean))break;if(!acted)await wait(400)}
  await wait(300);const S=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg())));const T=await Promise.all(all.map(p=>p.textContent('#ovt')));
  const same=S.every(s=>s.loser===S[0].loser),dur=S[0].loser;
  console.log(label+': finished after',k,'rounds | loser seat',dur,'| same on all:',same,'| titles:',T.join(' / '),'| moves seen:',[...seen].join(','));
  const ok=same&&S.every((s,i)=>T[i]===(dur===-1?'Ничья':dur===s.me?'Ты остался дураком':'Победа!'));if(!ok||!S.every(s=>s.over))errs.push(label+': итог партии разный у игроков')}
await A.tap('#nGames .ngame:has-text("Дурак")');await wait(800);
console.log('lobby on D:',await G[2].textContent('#stage .status'),'| players on A:',await A.$$eval('.dlobby .dpl',x=>x.length));
await A.tap('.dlobby .btn:has-text("Раздать")');await wait(800);
{const S=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg())));console.log('dealt: n',S.map(s=>s.n).join(),'| seats',S.map(s=>s.me).join(),'| hands',S.map(s=>s.hand.split(',').length).join(),'| deck',S[0].deck,'| rules',JSON.stringify(S[1].rules));
 if(S.some(s=>s.n!==4)||new Set(S.map(s=>s.me)).size!==4||S[0].deck!==12)errs.push('раздача на 4 игроков неверная')}
await play('podkidnoy, all throw');
// переводной, подкидывает только ходивший: правила меняет первое устройство через меню
await A.evaluate(()=>{store.set('dk.tr',true);store.set('dk.thr','att');openGame(cur)});await wait(900);
{const S=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg())));console.log('restart with same players deals at once:',S.every(s=>!s.lobby&&s.n===4),'| rules on C:',JSON.stringify(S[2].rules));
 if(!S.every(s=>!s.lobby)){await A.tap('.dlobby .btn:has-text("Раздать")');await wait(800)}}
await play('perevodnoy, attacker only');
// отключение игрока посреди партии
await A.tap('#ovr');await wait(900);
for(let i=0;i<4;i++){const s=await G[0].evaluate(()=>cur.dbg());if(s.legal.length){const l=s.legal[0];if(l.c!=null)await G[0].tap(`.dhand .pcard[data-id="${l.c}"]`,{position:{x:6,y:20}}).catch(()=>{});}await wait(200)}
await G[2].context().close();await wait(1500);// телефон пропал без «до свидания»: ждём 25 с запаса на восстановление связи
await A.waitForFunction(()=>NET.peers.filter(p=>p.on).length===2,null,{timeout:40000}).catch(()=>{});await wait(1500);
const ab=await Promise.all([A,G[0],G[1]].map(p=>p.isVisible('#ov').then(v=>v?p.textContent('#ovs'):'(нет окна)')));console.log('after D left:',ab.join(' | '));
if(!ab.every(t=>/отключился/.test(t)))errs.push('отключение игрока не прервало партию у всех');
console.log('A status after D left:',await A.textContent('#netStTxt'));
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'errors: none');process.exitCode=errs.length?1:0})();
