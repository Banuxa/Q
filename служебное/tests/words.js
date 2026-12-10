// Запуск: node служебное/tests/words.js — «Слова»: словарь цел, оценка букв с повторами, ввод с экранной и обычной клавиатуры,
// неизвестное слово не принимается, угаданное слово дня сохраняется, «Ещё раз» после него — тренировка с новым словом.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=()=>p.evaluate(()=>openGame(games.find(g=>g.id==='words')));
await open();await p.waitForTimeout(300);
const info=await p.evaluate(()=>({all:WD_SET.size,ans:WD_LIST.length,bad:WD_LIST.filter(w=>!WD_SET.has(w)||w.length!==5),
  s1:wdScore('сосна','колос').join(''),s2:wdScore('аабвг','бвгаа').join(''),s3:wdScore('книга','книга').join(''),keys:document.querySelectorAll('.wk').length,
  target:JSON.parse(localStorage.getItem('arc.wd.day')||'null')}));
console.log('Словарь:',info.all,'слов, загадок:',info.ans);
ok(info.all>4000&&info.ans>300&&!info.bad.length,'словарь: '+JSON.stringify(info.bad.slice(0,5)));
ok(info.s1==='12000'&&info.s2==='11111'&&info.s3==='22222','оценка: '+[info.s1,info.s2,info.s3]);
ok(info.keys===35,'кнопок клавиатуры '+info.keys);
const tapWord=async w=>{for(const ch of w)await p.tap(`.wk:text-is("${ch}")`);await p.tap('.wk[title="Проверить слово"]');await p.waitForTimeout(950)};
// неизвестное слово
await tapWord('ааааа');ok(/нет в словаре/.test(await p.textContent('.wdm')),'неизвестное слово принято');
for(let i=0;i<5;i++)await p.tap('.wk[title="Стереть"]');
// слово дня: узнаём его из состояния игры, первая попытка — другое слово, вторая — с клавиатуры (физические клавиши ЙЦУКЕН)
const day=await p.evaluate(()=>{const d=wdToday(),N=WD_LIST.length;return WD_LIST[((d%N)*137+59)%N]});
const other=day==='книга'?'вікно':'книга';await tapWord(other);
ok(await p.$$eval('.wdr:first-child .wdt',t=>t.every(e=>/s[012]/.test(e.className))),'первая строка не раскрашена');
const PH={'й':'KeyQ','ц':'KeyW','у':'KeyE','к':'KeyR','е':'KeyT','н':'KeyY','г':'KeyU','ш':'KeyI','щ':'KeyO','з':'KeyP','х':'BracketLeft','ї':'BracketRight','ф':'KeyA','і':'KeyS','в':'KeyD','а':'KeyF','п':'KeyG','р':'KeyH','о':'KeyJ','л':'KeyK','д':'KeyL','ж':'Semicolon','є':'Quote','я':'KeyZ','ч':'KeyX','с':'KeyC','м':'KeyV','и':'KeyB','т':'KeyN','ь':'KeyM','б':'Comma','ю':'Period','ґ':'Backslash'};
for(const ch of day)await p.keyboard.press(PH[ch]);await p.keyboard.press('Enter');await p.waitForTimeout(2200);
ok(await p.isVisible('#ov'),'после угаданного слова нет итога');ok(/Угадано/.test(await p.textContent('#ovt')),'итог: '+await p.textContent('#ovt'));
const sv=await p.evaluate(()=>JSON.parse(localStorage.getItem('arc.wd.day')));ok(sv.done==='win'&&sv.g.length===2,'слово дня не сохранено');
// повторное открытие: доска на месте
await open();await p.waitForTimeout(300);ok(await p.$$eval('.wdt.s2',t=>t.length)===5,'угаданная строка не восстановилась');
// «Ещё раз» → тренировка
await p.evaluate(()=>{againReq=true;openGame(cur)});await p.waitForTimeout(300);
const fr=await p.evaluate(()=>({m:store.get('wd.mode'),f:store.get('wd.free',null)}));ok(fr.m==='free'&&fr.f&&!fr.f.g.length,'не перешли в тренировку');
await p.screenshot({path:path.join(__dirname,'..','..','words-test.png')}).catch(()=>{});
await b.close();const fs=require('fs');try{fs.unlinkSync(path.join(__dirname,'..','..','words-test.png'))}catch(e){}
console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Слова: всё в порядке');process.exitCode=errs.length?1:0})();
