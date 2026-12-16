// Запуск: node служебное/tests/words.js — «Слова»: словарь цел, оценка букв с повторами, ввод с экранной и обычной клавиатуры,
// неизвестное слово не принимается, угаданное слово дня сохраняется, «Ещё раз» после него — тренировка с новым словом;
// русские слова: по умолчанию при русском интерфейсе, своя клавиатура и словарь, слово дня отдельно от украинского.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=()=>p.evaluate(()=>openGame(games.find(g=>g.id==='words')));
await open();await p.waitForTimeout(300);
const ruKb=await p.evaluate(()=>[...document.querySelectorAll('.wk')].map(b=>b.textContent).join(''));
ok(ruKb.includes('ы')&&ruKb.includes('э')&&!ruKb.includes('ї'),'по умолчанию не русская клавиатура: '+ruKb);
await p.evaluate(()=>{store.set('wd.lang','uk');openGame(cur)});await p.waitForTimeout(300);
const info=await p.evaluate(()=>({all:wdLoad('uk').set.size,ans:wdLoad('uk').list.length,bad:['uk','ru'].flatMap(l=>wdLoad(l).list.filter(w=>!wdLoad(l).set.has(w)||w.length!==5)),
  ruAll:wdLoad('ru').set.size,ruAns:wdLoad('ru').list.length,
  s1:wdScore('сосна','колос').join(''),s2:wdScore('аабвг','бвгаа').join(''),s3:wdScore('книга','книга').join(''),keys:document.querySelectorAll('.wk').length,
  target:JSON.parse(localStorage.getItem('arc.wd.day')||'null')}));
console.log('Украинский словарь:',info.all,'слов, загадок:',info.ans,'· русский:',info.ruAll,'слов, загадок:',info.ruAns);
ok(info.all>4000&&info.ans>300&&info.ruAll>4000&&info.ruAns>300&&!info.bad.length,'словарь: '+JSON.stringify(info.bad.slice(0,5)));
ok(info.s1==='12000'&&info.s2==='11111'&&info.s3==='22222','оценка: '+[info.s1,info.s2,info.s3]);
ok(info.keys===35,'кнопок клавиатуры '+info.keys);
// касание клавиши: над ней всплывает увеличенная буква, после отпускания пропадает
{const k=await p.$('.wkr:nth-child(2) .wk:nth-child(3)'),R=await k.boundingBox(),ch=(await k.textContent()).trim(),cdp=await ctx.newCDPSession(p);
 const pt=[{x:R.x+R.width/2,y:R.y+R.height/2}];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt});await p.waitForTimeout(80);
 const tip=await p.evaluate(()=>{const t=document.querySelector('.kbtip');if(!t||t.hidden)return null;const r=t.getBoundingClientRect();return{tx:t.textContent,w:r.width,b:r.bottom,cx:r.left+r.width/2}});
 ok(tip&&tip.tx===ch&&tip.w>=44&&tip.b<=R.y&&Math.abs(tip.cx-(R.x+R.width/2))<R.width,'увеличенная буква над клавишей: '+JSON.stringify(tip));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(80);
 ok(await p.evaluate(()=>document.querySelector('.kbtip').hidden),'увеличенная буква не пропала');
 await p.waitForTimeout(300);for(let i=0;i<5;i++)await p.tap('.wk[title="Стереть"]')}
const tapWord=async w=>{for(const ch of w)await p.tap(`.wk:text-is("${ch}")`);await p.tap('.wk[title="Проверить слово"]');await p.waitForTimeout(950)};
// неизвестное слово
await tapWord('ааааа');ok(/нет в словаре/.test(await p.textContent('.wdm')),'неизвестное слово принято');
for(let i=0;i<5;i++)await p.tap('.wk[title="Стереть"]');
// слово дня: узнаём его из состояния игры, первая попытка — другое слово, вторая — с клавиатуры (физические клавиши ЙЦУКЕН)
const day=await p.evaluate(()=>JSON.parse(localStorage.getItem('arc.wd.day')).w);
const other=day==='книга'?'вікно':'книга';await tapWord(other);
ok(await p.$$eval('.wdr:first-child .wdt',t=>t.every(e=>/s[012]/.test(e.className))),'первая строка не раскрашена');
const PH={'й':'KeyQ','ц':'KeyW','у':'KeyE','к':'KeyR','е':'KeyT','н':'KeyY','г':'KeyU','ш':'KeyI','щ':'KeyO','з':'KeyP','х':'BracketLeft','ї':'BracketRight','ф':'KeyA','і':'KeyS','в':'KeyD','а':'KeyF','п':'KeyG','р':'KeyH','о':'KeyJ','л':'KeyK','д':'KeyL','ж':'Semicolon','є':'Quote','я':'KeyZ','ч':'KeyX','с':'KeyC','м':'KeyV','и':'KeyB','т':'KeyN','ь':'KeyM','б':'Comma','ю':'Period','ґ':'Backslash'};
for(const ch of day)await p.keyboard.press(PH[ch]);await p.keyboard.press('Enter');await p.waitForTimeout(2200);
ok(await p.isVisible('#ov'),'после угаданного слова нет итога');ok(/Угадано/.test(await p.textContent('#ovt')),'итог: '+await p.textContent('#ovt'));
const sv=await p.evaluate(()=>JSON.parse(localStorage.getItem('arc.wd.day')));ok(sv.done==='win'&&sv.g.length===2,'слово дня не сохранено');
// повторное открытие: доска на месте
await open();await p.waitForTimeout(300);ok(await p.$$eval('.wdr',rs=>rs.filter(r=>[...r.querySelectorAll('.wdt')].every(t=>t.classList.contains('s2'))).length)===1,'угаданная строка не восстановилась');   // считаем целиком зелёные строки: в первой попытке тоже бывают буквы на месте
// «Ещё раз» → тренировка
await p.evaluate(()=>{againReq=true;openGame(cur)});await p.waitForTimeout(300);
const fr=await p.evaluate(()=>({m:store.get('wd.mode'),f:store.get('wd.free',null)}));ok(fr.m==='free'&&fr.f&&!fr.f.g.length,'не перешли в тренировку');
// подсказка: открывает букву на её месте (пустая клетка с буквой, клавиша зелёная), не больше двух, сохраняется
await p.tap('.wdh .btn');await p.tap('.wdh .btn');await p.tap('.wdh .btn').catch(()=>{});
const hn=await p.evaluate(()=>{const f=store.get('wd.free'),hs=[...document.querySelectorAll('.wdr:first-child .wdt.hn')];
  return{h:f.h,ok:hs.length===2&&hs.every(t=>{const i=[...t.parentElement.children].indexOf(t);return f.h.includes(i)&&t.textContent===f.w[i]}),keys:f.h.every(i=>[...document.querySelectorAll('.wk.k2')].some(k=>k.textContent===f.w[i])),dis:document.querySelector('.wdh .btn').disabled}});
ok(hn.h&&hn.h.length===2&&hn.ok&&hn.keys&&hn.dis,'подсказка: '+JSON.stringify(hn));
await p.evaluate(()=>openGame(cur));await p.waitForTimeout(300);ok(await p.$$eval('.wdr:first-child .wdt.hn',t=>t.length)===2,'подсказки не сохранились');
// русские слова: своя клавиатура, слово дня отдельно, русское слово принимается, украинское — нет
await p.evaluate(()=>{store.set('wd.lang','ru');store.set('wd.mode','day');openGame(cur)});await p.waitForTimeout(300);
const ru1=await p.evaluate(()=>({d:JSON.parse(localStorage.getItem('arc.wd.day.ru')),uk:JSON.parse(localStorage.getItem('arc.wd.day')).done,n:document.querySelectorAll('.wk').length}));
ok(ru1.d&&!ru1.d.g.length&&ru1.uk==='win'&&ru1.n===34,'русское слово дня: '+JSON.stringify(ru1));
await tapWord('ёжики'.replace('ё','е'));ok(/нет в словаре/.test(await p.textContent('.wdm')),'не слово принято');
for(let i=0;i<5;i++)await p.tap('.wk[title="Стереть"]');
const ruOther=ru1.d.w==='книга'?'лодка':'книга';await tapWord(ruOther);
ok(await p.$$eval('.wdr:first-child .wdt',t=>t.every(e=>/s[012]/.test(e.className))),'русское слово не принято');
for(const ch of ru1.d.w)await p.tap(`.wk:text-is("${ch}")`);await p.tap('.wk[title="Проверить слово"]');await p.waitForTimeout(2200);
ok(await p.isVisible('#ov')&&JSON.parse(await p.evaluate(()=>localStorage.getItem('arc.wd.day.ru'))).done==='win','русское слово дня не угадано');
await p.screenshot({path:path.join(__dirname,'..','..','words-test.png')}).catch(()=>{});
await b.close();const fs=require('fs');try{fs.unlinkSync(path.join(__dirname,'..','..','words-test.png'))}catch(e){}
console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Слова: всё в порядке');process.exitCode=errs.length?1:0})();
