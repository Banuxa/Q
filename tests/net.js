// Запуск: node tests/net.js (нужен Playwright: require('playwright'))
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','index.html');
// Два «устройства» (две вкладки) соединяются по WebRTC, код вводится имитацией сканера; доигрываются все сетевые игры.
const {chromium}=require('playwright');
const URL=PAGE;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const errs=[];
const mk=async n=>{const c=await b.newContext({viewport:{width:1366,height:768},hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});await p.goto(URL);return p};
const A=await mk('A'),B=await mk('B');
/* gate when not connected */
await A.tap('.ph-app:has-text("Крестики-нолики")');await A.tap('.row .btn:has-text("По сети")');console.log('gate shown without connection:',await A.isVisible('.netgate'));
await A.tap('.netgate .btn');console.log('gate button opens net screen:',await A.isVisible('#netv'));
/* connect */
await A.tap('#nHost');await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});
const offer=await A.inputValue('#nMy');console.log('offer code length:',offer.length,'| QR drawn:',await A.evaluate(()=>document.getElementById('nQr').width>100));
await B.tap('#phNet');await B.tap('#nJoin');await B.keyboard.type(offer,{delay:0});await B.keyboard.press('Enter');
await B.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const answer=await B.inputValue('#nMy');console.log('answer code length:',answer.length);
await A.keyboard.type(answer,{delay:0});await A.keyboard.press('Enter');
await A.waitForFunction(()=>NET.connected,null,{timeout:15000});await B.waitForFunction(()=>NET.connected,null,{timeout:15000});
console.log('connected: A',await A.textContent('#netStTxt'),'| B',await B.textContent('#netStTxt'));
await wait(2500);console.log('ping shown:',await A.textContent('#netPing'));
await B.evaluate(()=>{document.getElementById('nChat').open=true});await B.fill('#nMsg','привет');await B.tap('#nSend');await wait(300);console.log('chat on A:',await A.textContent('#nLog'));
const gname=p=>p.textContent('#gname');
/* TTT */
await A.tap('#nGames .ngame:has-text("Крестики-нолики")');await wait(400);console.log('TTT auto-opened on B:',await gname(B),'| B status:',await B.textContent('#stage .status'));
const tt=async(p,i)=>{await p.tap(`.ttt button >> nth=${i}`);await wait(250)};
await tt(B,4);console.log('B cannot move first, cells filled on B:',await B.$$eval('.ttt .x,.ttt .o',x=>x.length));
await tt(A,0);await tt(B,3);await tt(A,1);await tt(B,4);await tt(A,2);
console.log('TTT result A:',await A.textContent('#ovt'),'| B:',await B.textContent('#ovt'));
await A.tap('#ovr');await wait(500);console.log('restart synced, B board empty:',await B.$$eval('.ttt .x,.ttt .o',x=>x.length)===0,'| B overlay hidden:',await B.isHidden('#ov'));
/* Connect four */
await A.tap('#back');await A.tap('.ph-app:has-text("Четыре в ряд")');await A.tap('.row .btn:has-text("По сети")');await wait(400);console.log('C4 on B:',await gname(B));
const c4=async(p,c)=>{await p.tap(`.c4 button[data-c="${c}"] >> nth=0`);await wait(200)};
for(const [p,c] of [[A,0],[B,1],[A,0],[B,1],[A,0],[B,1],[A,0]])await c4(p,c);
console.log('C4 result A:',await A.textContent('#ovt'),'| B:',await B.textContent('#ovt'));
/* Checkers */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Шашки")');await A.tap('.row .btn:has-text("По сети")');await wait(400);console.log('Checkers on B:',await gname(B),'| B board flipped:',await B.evaluate(()=>document.querySelector('.ckb').classList.contains('flip')));
const ckMove=async p=>{await p.tap('.ckb .can >> nth=0');await p.tap('.ckb .tg >> nth=0');await wait(300)};
await ckMove(A);await ckMove(B);await ckMove(A);
const sig=p=>p.$$eval('.ckb button',x=>x.map(b=>b.firstChild?b.firstChild.className:'').join('|'));
console.log('Checkers boards identical after 3 moves:',(await sig(A))===(await sig(B)),'| A status:',await A.textContent('#stage .status'));
/* Chess */
await A.tap('#back');await A.tap('.ph-app:has-text("Шахматы")');await A.tap('.row .btn:has-text("По сети")');await wait(400);
await A.tap('.chb button >> nth=52');await A.tap('.chb button >> nth=36');await wait(300);
await B.tap('.chb button >> nth=12');await B.tap('.chb button >> nth=28');await wait(300);
const csig=p=>p.$$eval('.chb button',x=>x.map(b=>b.textContent).join(''));
console.log('Chess e4 e5 synced:',(await csig(A))===(await csig(B)),'| A status:',await A.textContent('#stage .status'));
/* Sea battle */
await A.tap('#back');await A.tap('.ph-app:has-text("Морской бой")');await A.tap('.row .btn:has-text("По сети")');await wait(400);
await A.tap('.btn:has-text("В бой!")');await wait(200);console.log('A waits for B:',await A.textContent('#stage .status'));
await B.tap('.btn:has-text("В бой!")');await wait(300);console.log('sea started: A',await A.textContent('#stage .status'),'| B',await B.textContent('#stage .status'));
let shots=0;for(;shots<400;shots++){if(await A.isVisible('#ov')||await B.isVisible('#ov'))break;
  for(const p of [A,B]){if(await p.evaluate(()=>document.querySelector('#stage .status').textContent==='Твой выстрел')){const free=await p.$$('.sea.enemy button:not(.hit):not(.miss):not(.sunk)');if(free.length){await free[Math.floor(Math.random()*free.length)].tap();await wait(60)}}}}
await wait(400);console.log('sea finished after',shots,'rounds: A',await A.textContent('#ovt'),'| B',await B.textContent('#ovt'));
console.log('sea: loser sees winner fleet revealed:',await (await A.textContent('#ovt')==='Победа!'?B:A).$$eval('.sea.enemy .ship, .sea.enemy .sunk',x=>x.length));
/* Pong */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Пинг-понг")');await A.tap('.row .btn:has-text("По сети")');await wait(9000);
console.log('Pong scores A:',await A.textContent('#score'),'| B:',await B.textContent('#score'));
/* leave */
await B.tap('#back');await wait(400);console.log('A toast after B left:',await A.textContent('#toast'));
console.log('errors:',errs.join('\n')||'none');await b.close();process.exitCode=errs.length?1:0})();
