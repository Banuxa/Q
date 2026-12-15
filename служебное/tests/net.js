// Запуск: node служебное/tests/net.js (нужен Playwright: require('playwright'))
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
// Два «устройства» (две вкладки) соединяются по WebRTC, код вводится имитацией сканера; доигрываются все сетевые игры.
const {chromium}=require('playwright');
const URL=PAGE;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const errs=[];
const mk=async n=>{const c=await b.newContext({viewport:{width:1366,height:768},hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});await p.goto(URL);return p};
const A=await mk('A'),B=await mk('B');
/* gate when not connected */
await A.tap('.ph-app:has-text("Крестики-нолики")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');console.log('gate shown without connection:',await A.isVisible('.netgate'));
await A.tap('.netgate .btn');console.log('gate button opens net screen:',await A.isVisible('#netv'));
/* connect */
await A.fill('#nName','Аня');await A.press('#nName','Enter');
await A.tap('#nHost');await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});
const offer=await A.inputValue('#nMy');console.log('offer code length:',offer.length,'| QR drawn:',await A.evaluate(()=>document.getElementById('nQr').width>100));
// короткий код = крупный QR; старый полный формат кода по-прежнему читается; IPv4-адреса переносятся без потерь
if(offer.length>400)errs.push('код слишком длинный для сканеров: '+offer.length+' цифр');
{const r=await A.evaluate(async()=>{const sdp='v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=ice-ufrag:abcd\r\na=mid:0\r\n';const raw=new TextEncoder().encode('a'+sdp);
   const st=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));const buf=new Uint8Array(await new Response(st).arrayBuffer());let hex='1';buf.forEach(b=>{hex+=b.toString(16).padStart(2,'0')});
   const old=await netUnpack(BigInt('0x'+hex).toString(10));
   const fp=Array(32).fill(0).map((_,i)=>(i*7&255).toString(16).padStart(2,'0').toUpperCase()).join(':');
   const src={type:'answer',sdp:'m=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=candidate:0 1 UDP 2122187007 192.168.1.23 50123 typ host\r\na=candidate:1 1 TCP 2105458943 192.168.1.23 9 typ host tcptype active\r\na=ice-ufrag:ab+/\r\na=ice-pwd:0123456789abcdef01234567\r\na=fingerprint:sha-256 '+fp+'\r\na=setup:active\r\na=mid:0\r\n'};
   const back=await netUnpack(await netPack(src));
   return{old:old.type==='answer'&&old.sdp===sdp,ip:back.type==='answer'&&back.sdp.includes(' 192.168.1.23 50123 typ host')&&!back.sdp.includes('TCP')&&back.sdp.includes('a=fingerprint:sha-256 '+fp)&&back.sdp.includes('a=setup:active')&&back.sdp.includes('a=ice-ufrag:ab+/')}});
 console.log('legacy code still decodes:',r.old,'| compact code keeps IPv4 candidate, keys and role:',r.ip);if(!r.old||!r.ip)errs.push('формат кода соединения сломан')}
await B.tap('#phNet');await B.fill('#nName','Боря');await B.press('#nName','Enter');await B.tap('#nJoin');await B.keyboard.type(offer,{delay:0});await B.keyboard.press('Enter');
await B.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const answer=await B.inputValue('#nMy');console.log('answer code length:',answer.length);
await A.keyboard.type(answer,{delay:0});await A.keyboard.press('Enter');
await A.waitForFunction(()=>NET.connected,null,{timeout:15000});await B.waitForFunction(()=>NET.connected,null,{timeout:15000});
console.log('connected: A',await A.textContent('#netStTxt'),'| B',await B.textContent('#netStTxt'));
// схема подключения: на обоих видно два устройства, «Ты» — у хоста первое, у гостя второе
{const nv=async p=>p.evaluate(()=>({n:document.querySelectorAll('#nViz .nv-dev').length,me:(document.querySelector('#nViz .nv-me .num')||{}).textContent,flow:document.querySelectorAll('#nViz .nv-fl').length}));
 const va=await nv(A),vb=await nv(B);console.log('viz A',JSON.stringify(va),'| B',JSON.stringify(vb));
 if(va.n!==2||vb.n!==2||va.me!=='1'||vb.me!=='2'||!va.flow||!vb.flow)errs.push('схема подключения показывает не то: '+JSON.stringify([va,vb]))}
// имена: каждый видит имя другого, смена имени во время соединения доходит до хоста
{const lbl=p=>p.$$eval('#nViz .lb',x=>x.map(e=>e.textContent).join(', '));await wait(500);
 let la=await lbl(A),lb=await lbl(B);console.log('names A:',la,'| B:',lb);
 if(!la.includes('Боря')||!la.includes('Аня · ты')||!lb.includes('Аня')||!lb.includes('Боря · ты'))errs.push('имена игроков не передались: '+la+' / '+lb);
 await B.fill('#nName','Вова');await B.press('#nName','Enter');await wait(600);la=await lbl(A);console.log('after rename A:',la);
 if(!la.includes('Вова'))errs.push('новое имя не дошло до хоста: '+la)}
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
await A.tap('#back');await A.tap('.ph-app:has-text("Четыре в ряд")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('C4 on B:',await gname(B));
const c4=async(p,c)=>{await p.tap(`.c4 button[data-c="${c}"] >> nth=0`);await wait(200)};
for(const [p,c] of [[A,0],[B,1],[A,0],[B,1],[A,0],[B,1],[A,0]])await c4(p,c);
console.log('C4 result A:',await A.textContent('#ovt'),'| B:',await B.textContent('#ovt'));
/* Checkers */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Шашки")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('Checkers on B:',await gname(B),'| B board flipped:',await B.evaluate(()=>document.querySelector('.ckb').classList.contains('flip')));
const ckMove=async p=>{await p.tap('.ckb .can >> nth=0');await p.tap('.ckb .tg >> nth=0');await wait(300)};
await ckMove(A);await ckMove(B);await ckMove(A);
const sig=p=>p.$$eval('.ckb button',x=>x.map(b=>b.firstChild?b.firstChild.className:'').join('|'));
console.log('Checkers boards identical after 3 moves:',(await sig(A))===(await sig(B)),'| A status:',await A.textContent('#stage .status'));
/* Chess */
await A.tap('#back');await A.tap('.ph-app:has-text("Шахматы")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);
await A.tap('.chb button >> nth=52');await A.tap('.chb button >> nth=36');await wait(300);
await B.tap('.chb button >> nth=12');await B.tap('.chb button >> nth=28');await wait(300);
const csig=p=>p.$$eval('.chb .pc',x=>x.map(b=>b.textContent).join(''));
console.log('Chess e4 e5 synced:',(await csig(A))===(await csig(B)),'| A status:',await A.textContent('#stage .status'));
// ничья (отказ), отмена хода с согласия соперника, сдача; затем хост выбирает чёрных
{const hl=p=>p.$$eval('.chhist b',x=>x.length);
 await B.tap('#stage .btn:has-text("ничью")');await wait(300);const dr=await A.isVisible('.chask');await A.tap('.chask .btn:has-text("Отказаться")');await wait(200);
 await B.tap('#stage .btn:has-text("Попросить отменить")');await wait(300);await A.tap('.chask .btn:has-text("Разрешить")');await wait(300);
 const ha=await hl(A),hb=await hl(B),same=(await csig(A))===(await csig(B));console.log('chess draw offer shown:',dr,'| undo by consent: moves',ha,hb,'synced',same);
 if(!dr||ha!==1||hb!==1||!same)errs.push('шахматы по сети: ничья/отмена не работают');
 await A.tap('#stage .btn:has-text("Сдаться")');await A.tap('#stage .btn:has-text("Точно")');await wait(300);
 const ra=await A.textContent('#ovt'),rb=await B.textContent('#ovt');console.log('chess resign A:',ra,'| B:',rb);if(!rb.includes('сдался'))errs.push('шахматы по сети: сдача не дошла');
 await A.tap('#ovm');await A.tap('.ph-app:has-text("Шахматы")');await A.tap('#more');await A.tap('#mopts .btn:has-text("Я — чёрные")');await wait(600);
 const fa=await A.evaluate(()=>document.querySelector('.chb').classList.contains('flip')),fb=await B.evaluate(()=>document.querySelector('.chb').classList.contains('flip'));
 await B.tap('.chb button >> nth=52');await B.tap('.chb button >> nth=36');await wait(300);const s2=(await csig(A))===(await csig(B));
 console.log('chess host as black: A flipped',fa,'| B flipped',fb,'| B moved first, synced',s2,'| A status:',await A.textContent('#stage .status'));
 if(!fa||fb||!s2)errs.push('шахматы по сети: выбор цвета не работает');
 await A.evaluate(()=>store.set('ch.col','w'))}
/* Sea battle */
await A.tap('#back');await A.tap('.ph-app:has-text("Морской бой")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);
await A.tap('.btn:has-text("В бой!")');await wait(200);console.log('A waits for B:',await A.textContent('#stage .status'));
await B.tap('.btn:has-text("В бой!")');await wait(300);console.log('sea started: A',await A.textContent('#stage .status'),'| B',await B.textContent('#stage .status'));
let shots=0;for(;shots<400;shots++){if(await A.isVisible('#ov')||await B.isVisible('#ov'))break;
  for(const p of [A,B]){if(await p.evaluate(()=>document.querySelector('#stage .status').textContent==='Твой выстрел')){const free=await p.$$('.sea.enemy button:not(.hit):not(.miss):not(.sunk)');if(free.length){await free[Math.floor(Math.random()*free.length)].tap();await wait(60)}}}}
await wait(400);console.log('sea finished after',shots,'rounds: A',await A.textContent('#ovt'),'| B',await B.textContent('#ovt'));
console.log('sea: loser sees winner fleet revealed:',await (await A.textContent('#ovt')==='Победа!'?B:A).$$eval('.sea.enemy .ship, .sea.enemy .sunk',x=>x.length));
/* Pong */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Пинг-понг")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(9000);
console.log('Pong scores A:',await A.textContent('#score'),'| B:',await B.textContent('#score'));
/* Reversi */
await A.tap('#back');await A.tap('.ph-app:has-text("Реверси")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('Reversi on B:',await gname(B));
await B.tap('.rvb .tg >> nth=0').catch(()=>{});await wait(200);console.log('Reversi: B cannot move first, pieces on B:',await B.$$eval('.rvb .rv',x=>x.length));
for(let k=0;k<10;k++){const p=k%2?B:A;const t=await p.$('.rvb .tg');if(!t)break;await t.tap();await wait(250)}
const rsig=p=>p.$$eval('.rvb button',x=>x.map(b=>b.firstChild?b.firstChild.className:'-').join('|'));
console.log('Reversi boards identical after 10 moves:',(await rsig(A))===(await rsig(B)),'| score A',await A.textContent('#score'),'B',await B.textContent('#score'));
/* Gomoku */
await A.tap('#back');await A.tap('.ph-app:has-text("Гомоку")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('Gomoku on B:',await gname(B));
const gm=async(p,i)=>{const bb=await (await p.$('#stage canvas')).boundingBox();const q=await p.evaluate(i=>{const d=cur.dbg();const r=d.pt(i);return{x:r.x/d.W,y:r.y/d.W}},i);for(let k=0;k<2;k++)await p.touchscreen.tap(bb.x+q.x*bb.width,bb.y+q.y*bb.height);await wait(250)};
for(const [p,i] of [[A,112],[B,0],[A,113],[B,1],[A,114],[B,2],[A,115],[B,3],[A,116]])await gm(p,i);
console.log('Gomoku boards identical:',(await A.evaluate(()=>cur.dbg().b))===(await B.evaluate(()=>cur.dbg().b)),'| result A:',await A.textContent('#ovt'),'| B:',await B.textContent('#ovt'));
/* Nardy */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Нарды")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('Nardy on B:',await gname(B),'| B status:',await B.textContent('#stage .status'));
let turns=0,steps=0;for(let it=0;it<200&&turns<12;it++){for(const p of [A,B]){const s=await p.evaluate(()=>cur.dbg());if(!s.mine)continue;
  if(s.phase==='roll'){await p.tap('#stage .row .btn:has-text("Бросить")');turns++;await wait(150);continue}
  const o=s.legal[Math.floor(Math.random()*s.legal.length)];const bb=await (await p.$('#stage canvas')).boundingBox();const tp=q=>p.touchscreen.tap(bb.x+q.x*bb.width/s.W,bb.y+q.y*bb.height/s.H);await tp(o.from);await tp(o.to);steps++;await wait(150)}}
const na=await A.evaluate(()=>cur.dbg()),nb=await B.evaluate(()=>cur.dbg());
console.log('Nardy after',turns,'rolls,',steps,'steps: boards identical:',na.p===nb.p&&na.turn===nb.turn&&na.phase===nb.phase,'| head A/B:',na.p.split(',')[0],na.p.split(',')[12]);
/* Air hockey */
await A.tap('#back');await A.tap('.ph-app:has-text("Аэрохоккей")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(1500);
{const bb=await (await B.$('#stage canvas')).boundingBox();await B.dispatchEvent('#stage canvas','pointerdown',{pointerId:2,pointerType:'touch',isPrimary:true,clientX:bb.x+bb.width*.2,clientY:bb.y+bb.height*.15,buttons:1});await wait(1200);
 const ha=await A.evaluate(()=>cur.dbg()),hb=await B.evaluate(()=>cur.dbg());console.log('Hockey: B gets puck state:',hb.tp,'| B mallet on host moved to top:',ha.R[1]<100,'(y='+Math.round(ha.R[1])+', x='+Math.round(ha.R[0])+')');}
await wait(6000);console.log('Hockey scores A:',await A.textContent('#score'),'| B:',await B.textContent('#score'));
/* Durak */
await A.tap('#back');await A.tap('.ph-app:has-text("Дурак")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(800);
await A.tap('.dlobby .btn:has-text("Раздать")');await wait(800);
{const da=await A.evaluate(()=>cur.dbg()),db=await B.evaluate(()=>cur.dbg());console.log('Durak on B:',await gname(B),'| dealt to both:',!da.lobby&&!db.lobby&&da.n===2&&db.n===2&&da.me!==db.me,'| same table:',da.deck===db.deck&&da.att===db.att&&JSON.stringify(da.cnt)===JSON.stringify(db.cnt),'| deck',da.deck);
 let k=0;for(;k<600;k++){let acted=false;for(const p of [A,B]){const s=await p.evaluate(()=>cur.dbg());if(s.over||!s.legal.length)continue;
   const l=s.legal[Math.floor(Math.random()*s.legal.length)];acted=true;
   if(l.c!=null){await p.tap(`.dhand .pcard[data-id="${l.c}"]`,{position:{x:6,y:20}}).catch(()=>{});await wait(60);const s2=await p.evaluate(()=>cur.dbg());
     if(l.t==='cover'&&s2.sel===l.c)await p.tap(`.dtable .pcard[data-t="${l.ti}"]`,{position:{x:6,y:8}}).catch(()=>{});
     if(l.t==='trans'&&s2.sel===l.c)await p.tap('.row .btn:has-text("Перевести")').catch(()=>{})}
   else await p.tap('.row .btn:has-text("'+({bito:'Бито',take:'Беру',done:'Отдать'})[l.t]+'")').catch(()=>{});await wait(120)}
  if((await A.evaluate(()=>cur.dbg().over))&&(await B.evaluate(()=>cur.dbg().over)))break;if(!acted)await wait(300)}
 const ta=await A.textContent('#ovt'),tb=await B.textContent('#ovt'),sa=await A.evaluate(()=>cur.dbg()),sb=await B.evaluate(()=>cur.dbg());
 console.log('Durak finished after',k,'rounds: A',ta,'| B',tb,'| same loser:',sa.loser===sb.loser,'| cards:',sa.total,'| consistent:',(ta==='Ничья'&&tb==='Ничья')||(ta==='Победа!'&&tb==='Ты остался дураком')||(tb==='Победа!'&&ta==='Ты остался дураком'));}
/* Dots and boxes */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Точки и квадраты")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(400);console.log('Dots on B:',await gname(B));
{const tapE=async p=>{if(await p.isVisible('#ov'))return await wait(150);const bb=await (await p.$('#stage canvas')).boundingBox();const q=await p.evaluate(()=>{const d=cur.dbg(),e=d.free[Math.floor(Math.random()*d.free.length)],m=d.mid(e);return{x:m.x/d.W,y:m.y/d.W}});await p.touchscreen.tap(bb.x+q.x*bb.width,bb.y+q.y*bb.height);await wait(120)};
 await tapE(B);console.log('Dots: B cannot move first, free edges on A:',(await A.evaluate(()=>cur.dbg().free.length)));
 for(let k=0;k<200;k++){const da=await A.evaluate(()=>cur.dbg());if(da.done||await B.evaluate(()=>!!(cur&&cur.dbg().done)))break;await tapE(da.turn===0?A:B)}
 await wait(300);const da=await A.evaluate(()=>cur.dbg()),db=await B.evaluate(()=>cur.dbg());
 console.log('Dots finished: A',await A.textContent('#ovt'),da.sc.join(':'),'| B',await B.textContent('#ovt'),db.sc.join(':'),'| same score:',da.sc.join()===db.sc.join());}
/* Tanks */
await A.tap('#ovm');await A.tap('.ph-app:has-text("Танчики")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(1200);console.log('Tanks on B:',await gname(B));
{const a0=await A.evaluate(()=>cur.dbg());await B.keyboard.down('KeyD');await wait(600);await B.keyboard.up('KeyD');await B.keyboard.down('Space');await wait(120);await B.keyboard.up('Space');
 await A.keyboard.down('Space');await wait(120);await A.keyboard.up('Space');await wait(300);
 const a1=await A.evaluate(()=>cur.dbg()),b1=await B.evaluate(()=>cur.dbg());
 const moved=a1.T[1][0]>a0.T[1][0],sync=Math.abs(a1.T[0][0]-b1.T[0][0])<3&&Math.abs(a1.T[1][0]-b1.T[1][0])<3;
 console.log('Tanks: guest tank moved on host',a0.T[1][0],'->',a1.T[1][0],'| shots on host',a1.shots,'| positions synced:',sync,'| map on B',b1.map);
 if(!moved||a1.shots[1]<1||a1.shots[0]<1||!sync||b1.map!==a1.map)errs.push('tanks: сетевая игра не работает')}
/* Bomber */
await A.tap('#back');await A.tap('.ph-app:has-text("Бомбер")');await A.tap('#more');await A.tap('#mopts .btn:has-text("По сети")');await wait(1200);console.log('Bomber on B:',await gname(B));
{const a0=await A.evaluate(()=>cur.dbg()),b0=await B.evaluate(()=>cur.dbg());// гость ставит бомбу касанием кнопки справа (по сети: джойстик слева, кнопка справа)
 {const r=await B.evaluate(()=>{const q=document.querySelector('#stage canvas').getBoundingClientRect();return{x:q.right-q.width*.05,y:q.top+q.height*.64}});await B.touchscreen.tap(r.x,r.y)}await wait(300);
 const a1=await A.evaluate(()=>cur.dbg()),b1=await B.evaluate(()=>cur.dbg());
 if(process.env.SHOT)await B.screenshot({path:process.env.SHOT});
 console.log('Bomber: same map at start:',a0.map===b0.map,'| bombs on host',a1.BM,'on guest',b1.BM);await wait(2600);
 const a2=await A.evaluate(()=>cur.dbg()),b2=await B.evaluate(()=>cur.dbg());
 console.log('Bomber after blast: host map',a2.map===a0.map?'same':'changed','| maps synced:',a2.map===b2.map,'| players alive A/B:',a2.P.map(q=>q[2]).join(),b2.P.map(q=>q[2]).join());
 if(a0.map!==b0.map||a1.BM!==1||b1.BM!==1||a2.map!==b2.map)errs.push('bomber: сетевая игра не работает')}
/* Bezdna: network race — same dungeon for everyone, only floor and death are sent */
await A.tap('#back');await A.tap('.ph-app:has-text("Бездна")');await wait(300);await A.tap('.btn:has-text("Гонка по сети")');await wait(1000);
console.log('Bezdna on B:',await gname(B),'| lobby A/B:',await A.isVisible('.rp-class'),await B.isVisible('.rp-class'));
if(process.env.SHOT3)await B.screenshot({path:process.env.SHOT3});await B.tap('.rp-class:has-text("Охотник")');await wait(200);await A.tap('.rp-class:has-text("Воин")');await wait(800);
{const ra=await A.evaluate(()=>cur.dbgDo.race()),rb=await B.evaluate(()=>cur.dbgDo.race()),cb=await B.evaluate(()=>cur.dbg().cls);
 console.log('race started A/B:',ra.ch,rb.ch,'| same seed:',ra.seed===rb.seed,'| same map:',ra.sig===rb.sig,'| B class',cb,'| standings on B',JSON.stringify(rb.st));
 if(ra.ch!=='race'||rb.ch!=='race'||ra.seed!==rb.seed||ra.sig!==rb.sig||cb!=='hunt')errs.push('гонка: подземелье у игроков разное или гонка не началась');
 await A.evaluate(()=>cur.dbgDo.setFloor(4));await wait(600);const rb2=await B.evaluate(()=>cur.dbgDo.race()),sb=await B.evaluate(()=>cur.dbgDo.setFloor(4)||cur.dbgDo.race().sig),sa=await A.evaluate(()=>cur.dbgDo.race().sig);
 console.log('B sees A on floor',rb2.st[0]&&rb2.st[0].fl,'| floor 4 same map:',sa===sb);if(!(rb2.st[0]&&rb2.st[0].fl===4)||sa!==sb)errs.push('гонка: этаж соперника не дошёл или этажи разные');
 await B.evaluate(()=>cur.dbgDo.die());await wait(600);const ra3=await A.evaluate(()=>cur.dbgDo.race());console.log('A sees B dead:',JSON.stringify(ra3.st[1]),'| race save kept off:',!ra3.save);
 if(process.env.SHOT2)await A.screenshot({path:process.env.SHOT2});if(!(ra3.st[1]&&ra3.st[1].dead===1&&ra3.st[1].fl===4))errs.push('гонка: смерть соперника не дошла');
 await A.evaluate(()=>cur.dbgDo.setFloor(10));await wait(800);const ta=await A.textContent('#ovt'),tb=await B.textContent('#ovt'),tx=await B.textContent('#ovs').catch(()=>'');
 console.log('race over: A',ta,'| B',tb,'|',tx);if(!/Победа/.test(ta)||!/Аня/.test(tb))errs.push('гонка: итог не показан у обоих');
 if(process.env.SHOT)await B.screenshot({path:process.env.SHOT})}
await A.tap('#ovm');await wait(300);
/* leave */
await B.tap('#back');await wait(400);console.log('A toast after B left:',await A.textContent('#toast'));
console.log('errors:',errs.join('\n')||'none');await b.close();process.exitCode=errs.length?1:0})();
