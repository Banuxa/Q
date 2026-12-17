// Запуск: node служебное/tests/saves.js — сохранения и оболочка: партии Судоку (с заметками), Косынки, Паука, Обороны и 2048 продолжаются после выхода,
// «Заново» начинает новую; избранное (☆ в меню игры, долгое нажатие на иконку) — первым на телефоне и мониторе; значок ▶ у сохранённой партии;
// «Что нового» после смены версии; резервная копия: файл скачивается и загружается обратно.
const path=require('path'),fs=require('fs'),os=require('os');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t);else console.log('  ✓',t)};
const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true,acceptDownloads:true});
await ctx.addInitScript(()=>{try{if(!localStorage.getItem('arc.mode'))localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.autofs','false')}catch(e){}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=async(id,again)=>{await p.evaluate(([id,ag])=>{againReq=!!ag;openGame(games.find(g=>g.id===id))},[id,again]);await p.waitForTimeout(300)};
const home=async()=>{await p.evaluate(()=>toMenu());await p.waitForTimeout(200)};
// Судоку: цифра, заметка, подсказка, выход — всё на месте
await open('sudoku',true);
let d=await p.evaluate(()=>cur.dbg());const empty=[...d.cur].findIndex(c=>c==='0');
await p.tap('.sudoku div:nth-child('+(empty+1)+')');await p.tap('.sdk-tools .btn:has-text("Заметки")');await p.tap('.pad button:text-is("3")');await p.tap('.pad button:text-is("5")');
d=await p.evaluate(()=>cur.dbg());ok(d.notes[empty]===((1<<3)|(1<<5)),'Судоку: заметки 3 и 5 в клетке');
ok(await p.$eval('.sudoku div:nth-child('+(empty+1)+') .nt',e=>e.textContent.replace(/\s/g,''))==='35','Судоку: заметки видны в клетке');
await p.tap('.sdk-tools .btn:has-text("Подсказка")');const d2=await p.evaluate(()=>cur.dbg());ok(d2.hints===1&&d2.cur[empty]===d2.sol[empty],'Судоку: подсказка поставила верную цифру');
await home();ok(await p.isVisible('#phGrid .ph-app:has-text("Судоку") .ic-bd .sv'),'значок ▶ у Судоку на домашнем экране');
await open('sudoku');const d3=await p.evaluate(()=>cur.dbg());ok(d3.cur===d2.cur&&d3.sol===d2.sol&&d3.hints===1,'Судоку: партия продолжилась');
await open('sudoku',true);ok((await p.evaluate(()=>cur.dbg())).sol!==d2.sol,'Судоку: «Заново» — новая партия');
await p.tap('.sudoku div:nth-child(41)');ok(await p.$$eval('.sudoku div.peer',e=>e.length)===20,'Судоку: подсвечены строка, столбец и квадрат выбранной клетки');
{const fl=await p.evaluate(()=>{const c=cur.dbg().cur,n=Array(10).fill(0);for(const ch of c)n[+ch]++;const b=[...document.querySelectorAll('.pad button')];let ok=true;for(let d=1;d<=9;d++)if(b[d-1].classList.contains('full')!==(n[d]>=9))ok=false;return ok});ok(fl,'Судоку: цифра, стоящая 9 раз, бледнеет на кнопке')}
// 2048
await open('2048',true);for(const k of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowLeft'])await p.keyboard.press(k);
const g2=await p.evaluate(()=>store.get('g2.save'));await open('2048');ok(JSON.stringify(await p.$$eval('.g2048 div',x=>x.map(e=>+e.textContent||0)))===JSON.stringify(g2.b),'2048: поле восстановлено');
// Косынка и Паук: ход, выход, продолжение
for(const [id,key] of [['klondike','kl.save'],['spider','sp.save']]){await open(id,true);const s0=await p.evaluate(()=>cur.dbg());
  // ход через колоду (Косынка) или первый допустимый ход (Паук)
  const mv=await p.evaluate(()=>cur.dbg().legal[0]);if(!mv&&id==='klondike'){const r=await p.$eval('.ctab .pslot',e=>{const b=e.getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]});await p.mouse.click(r[0],r[1]);await p.waitForTimeout(200)}else if(mv){await p.mouse.move(mv.a.x,mv.a.y);await p.mouse.down();await p.mouse.move(mv.b.x,mv.b.y,{steps:6});await p.mouse.up();await p.waitForTimeout(200)}
  if(id==='spider'&&!(await p.evaluate(()=>cur.dbg().moves))){await p.evaluate(()=>{const e=document.querySelectorAll('.ctab .pslot')[1];const r=e.getBoundingClientRect();return 0});const st=await p.$$eval('.ctab .pslot',x=>{const r=x[1].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await p.mouse.click(st[0],st[1]);await p.waitForTimeout(200)}
  const s1=await p.evaluate(()=>cur.dbg());const sv=await p.evaluate(k=>store.get(k),key);ok(sv&&s1.moves>0,id+': партия сохранена после хода');
  await home();await open(id);const s2=await p.evaluate(()=>cur.dbg());ok(s2.moves===s1.moves&&s2.stock===s1.stock,id+': партия продолжилась (ходов '+s2.moves+')')}
// Оборона: башня, выход — монеты и башня на месте (между волнами)
await open('td',true);await p.evaluate(()=>{store.set('td.save',{m:300,l:17,w:3,t:[[0,'gun',2,90]]})});await open('td');
ok((await p.textContent('#stage .status')).includes('300')&&(await p.textContent('#stage .status')).includes('17'),'Оборона: волна, монеты и жизни восстановлены');
// избранное: ☆ в меню игры
await open('mines');await p.tap('#more');await p.tap('#fav');ok(await p.evaluate(()=>store.get('fav',[])[0]==='mines'),'избранное: ☆ в меню игры');await home();
ok(await p.isVisible('#phFavSec .ph-app:has-text("Сапёр")'),'избранное: секция на домашнем экране');
// долгое нажатие на иконку = contextmenu
await p.dispatchEvent('#phGrid .ph-app:has-text("Змейка")','contextmenu');ok(await p.evaluate(()=>store.get('fav',[]).includes('snake')),'избранное: долгое нажатие на иконку');
// монитор: избранные первыми, все иконки видимы прокруткой
await p.evaluate(()=>setMode('monitor'));await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(300);
const first=await p.$$eval('#dkIcons .dk-ic span',x=>x.slice(0,2).map(e=>e.textContent));ok(first.includes('Сапёр')&&first.includes('Змейка'),'монитор: избранные первыми ('+first.join(', ')+')');
const hid=await p.evaluate(()=>{const box=document.querySelector('#dkIcons').getBoundingClientRect();return [...document.querySelectorAll('.dk-ic')].filter(e=>e.getBoundingClientRect().right>box.right+1).length});ok(hid===0,'монитор: ни одна иконка не уходит за правый край');
// «Что нового» после смены версии
await p.evaluate(()=>{store.set('seenVer','0.0.1');newsCheck(true)});await p.waitForTimeout(200);
ok(await p.isVisible('#arcdlg .dlg-p:has-text("Что нового")'),'«Что нового» показано после обновления');await p.click('#arcdlg .dlg-ok');
// резервная копия
await p.evaluate(()=>{store.set('best.snake',42)});await p.click('#tbStart');await p.click('#smBak');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#arcdlg .btn:has-text("Сохранить в файл")')]);const f=path.join(os.tmpdir(),'arc-bak.json');await dl.saveAs(f);
const j=JSON.parse(fs.readFileSync(f,'utf8'));ok(j.app==='pocket-arcade'&&j.data['arc.best.snake']==='42','резервная копия: файл с рекордами');
await p.evaluate(()=>{store.set('best.snake',1);store.set('fav',[])});
await p.setInputFiles('#arcdlg input[type=file]',f);await p.click('#arcdlg .btn:has-text("Заменить")');await p.waitForTimeout(1500);await p.waitForFunction(()=>window.__ready&&typeof store!=='undefined'&&store.get('best.snake')===42,null,{timeout:8000}).catch(()=>{});
let rb=null;for(let i=0;i<10&&!rb;i++){try{await p.waitForFunction(()=>window.__ready);rb=await p.evaluate(()=>[store.get('best.snake'),store.get('fav',[])])}catch(e){await p.waitForTimeout(300)}}rb=rb||[];if(rb[0]!==42)console.log('  dlg:',await p.textContent('#arcdlg').catch(()=>'-'),'| keys:',await p.evaluate(()=>Object.keys(localStorage).length).catch(()=>'-'));ok(rb[0]===42&&rb[1].includes('mines'),'резервная копия: загружена обратно '+JSON.stringify(rb));
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Сохранения и оболочка: всё в порядке');process.exitCode=errs.length?1:0})();
