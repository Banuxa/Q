// Запуск: node служебное/tests/daily.js — задания дня (три цели, одинаковые в один день, выполняются игрой), серия дней с прощённым пропуском,
// медали на иконках, код рекорда (кодирование туда-обратно, кнопка на экране итога, QR), «Доска офиса» принимает код со «сканера» (цифры + Enter).
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
for(const mode of ['monitor','phone']){
 const ctx=await br.newContext(mode==='phone'?{viewport:{width:360,height:720},isMobile:true,hasTouch:true}:{viewport:{width:1366,height:768}});
 await ctx.addInitScript(m=>{try{if(!sessionStorage.getItem('i')){localStorage.clear();localStorage.setItem('arc.mode',JSON.stringify(m));sessionStorage.setItem('i','1')}}catch(e){}},mode);
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(mode+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);await p.waitForTimeout(300);
 const L=mode==='phone'?'#phDayL':'#wgDayL';
 ok(await p.locator(L+' .day-t').count()===3,mode+': на главном экране не три задания дня');
 const same=await p.evaluate(()=>JSON.stringify(dayTasks(500))===JSON.stringify(dayTasks(500))&&JSON.stringify(dayTasks(500))!==JSON.stringify(dayTasks(501)));ok(same,'задания дня не зависят только от даты');
 if(mode==='monitor'){
  // задание «сыграй партию»: открываем игру и заканчиваем её через api
  const T=await p.evaluate(()=>dayTasks());
  await p.evaluate(id=>{openGame(games.find(g=>g.id===id))},T[2].g);await p.waitForTimeout(300);
  await p.evaluate(()=>{const a=makeApi(cur);a.over('Тест','')});
  ok((await p.evaluate(()=>dayState().done))[2]===1,'задание «сыграй партию» не засчиталось');
  ok(await p.evaluate(()=>streakNow())===1,'серия не началась');
  // задание «победи компьютер»: рост счётчика побед
  await p.evaluate(g=>{store.set('best.'+g,(store.get('best.'+g,0)||0)+1)},T[1].g);ok((await p.evaluate(()=>dayState().done))[1]===1,'задание «победи компьютер» не засчиталось');
  // задание «набери»
  await p.evaluate(t=>{openGame(games.find(g=>g.id===t.g));makeApi(cur).best(t.v)},T[0]);ok((await p.evaluate(()=>dayState().done))[0]===1,'задание «набери» не засчиталось');
  // серия: вчера и позавчера, пропуск прощается раз в неделю
  const sk=await p.evaluate(()=>{const t=dayNum();store.set('streak',{n:4,last:t-2,fw:-1});const a=streakNow();streakBump();const b=store.get('streak');return [a,b.n]});ok(sk[0]===4&&sk[1]===5,'пропуск дня не прощён: '+sk);
  // код рекорда
  const rt=await p.evaluate(()=>{const c=recCode('mines2',87,345,'Оля');return [c.length,JSON.stringify(recParse(c)),recParse(c.slice(0,-1)+((+c.slice(-1)+1)%10))]});
  ok(rt[1]===JSON.stringify({k:'mines2',v:87,d:345,n:'ОЛЯ'})&&rt[2]===null&&rt[0]<=80,'код рекорда: '+rt);
  // кнопка «Код рекорда» на итоге
  await p.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='snake'));makeApi(cur).finish('Конец игры','x',30)});await p.waitForTimeout(200);
  ok(await p.isVisible('#ovc'),'на экране итога нет «Код рекорда»');await p.click('#ovc');await p.waitForTimeout(200);ok(await p.locator('#arcdlg canvas.rec-qr').count()===1,'нет QR кода рекорда');
  await p.click('#arcdlg .dlg-ok');await p.evaluate(()=>toMenu());await p.waitForTimeout(200);
  ok(await p.locator('.dk-ic .ic-bd .md.m2').count()>=1,'нет медали (серебро) на иконке Змейки');
  // доска офиса: «сканер» печатает цифры и Enter
  const code=await p.evaluate(()=>recCode('snake',41,dayNum(),'Петя'));await p.evaluate(()=>showBoard());await p.waitForTimeout(100);
  await p.locator('#arcdlg .rec-in').first().pressSequentially(code,{delay:5});await p.keyboard.press('Enter');await p.waitForTimeout(300);
  const txt=await p.textContent('#arcdlg');ok(/ПЕТЯ/.test(txt)&&/41/.test(txt)&&/30/.test(txt),'доска офиса не показала код коллеги и свой рекорд');
  await p.locator('#arcdlg .rec-in').first().fill('123456789');await p.waitForTimeout(900);ok(/Код не подошёл/.test(await p.textContent('#arcdlg')),'плохой код не отклонён');
 }else{await p.click('#phMore');await p.click('#shBoard');await p.waitForTimeout(200);ok(await p.isVisible('#arcdlg .rec-in'),'телефон: «Доска офиса» не открылась')}
 await ctx.close()}
await br.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Задания дня, медали, код рекорда, доска офиса: всё в порядке');process.exitCode=errs.length?1:0})();
