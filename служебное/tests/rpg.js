// «Бездна»: все классы и навыки, этажи 1–25 проходимы, боссы с фазами, тайные комнаты, святилища,
// сохранение посреди этажа (здоровье не восстанавливается), регенерация здоровья и маны в бою, ловушки на пути к лестнице, таланты, сумка, осколки после смерти.
// Запуск: node служебное/tests/rpg.js
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const mode of ['monitor','phone']){
const ctx=await b.newContext(mode==='monitor'?{viewport:{width:1366,height:768},hasTouch:true}:{viewport:{width:720,height:290},isMobile:true,hasTouch:true});
await ctx.addInitScript(m=>{try{localStorage.setItem('arc.mode',JSON.stringify(m))}catch(e){}},mode);
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(mode+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=()=>p.evaluate(()=>openGame(games.find(g=>g.id==='rpg')));const d=()=>p.evaluate(()=>cur.dbg());const run=(f,...x)=>p.evaluate(([f,x])=>cur.dbgDo[f](...x),[f,x]);
await p.evaluate(()=>{store.set('rpg.save',null);store.set('rpg.meta',null)});await open();await p.waitForTimeout(200);
const locked=await p.locator('.rp-class:has-text("Некромант")').isDisabled();if(!locked)errs.push(mode+': некромант открыт без осколков');
for(const cls of ['Воин','Маг','Охотник']){await open();await p.waitForTimeout(150);await p.click('.rp-class:has-text("'+cls+'")');await p.waitForTimeout(150);
  let s=await d();if(s.paused||s.floor!==1||!s.reach)errs.push(mode+' '+cls+': этаж не начался '+JSON.stringify(s));
  await p.keyboard.down('Space');for(let i=0;i<6;i++){await p.keyboard.press('KeyD');await p.keyboard.press('KeyK');await p.keyboard.press('KeyL');await p.keyboard.press('ShiftLeft');await p.waitForTimeout(120)}await p.keyboard.up('Space');
  for(const sel of ['.rb.skill2','.rb.dash','.rb.skill']){await p.tap(sel)}
  await run('step',200);s=await d();console.log(mode,cls,'после боя: здоровье',Math.round(s.hp)+'/'+s.mhp,'врагов',s.ents,'ур.',s.lvl)}
await run('god',1);
// этажи 1–25: лестница достижима, миры меняются, боссы на каждом пятом
const worlds=new Set();for(let f=1;f<=25;f++){await run('setFloor',f);const s=await d();worlds.add(s.world);if(!s.reach)errs.push(mode+': этаж '+f+' — лестница недостижима');if((f%5===0)!==s.boss)errs.push(mode+': этаж '+f+' — босс '+s.boss);
  if(f%5===0){const b0=await run('bossHalf');await run('step',60);const b1=await run('boss');if(b1&&b1.ph!==2)errs.push(mode+': этаж '+f+' — босс не перешёл во вторую фазу')}}
// босс убит — лестница открыта, полоска босса пропадает (раньше босс считался «миньоном» и лестница не открывалась)
for(const f of [5,10]){await run('setFloor',f);await run('kill');const s=await d();if(!s.stairsOn||s.boss)errs.push(mode+': этаж '+f+' — после убийства босса лестница закрыта');}
// дар бездны после босса: выбор 1 из 3 отдельной кнопкой
{await run('setFloor',5);await run('gifts',[]);await run('kill');if(!await run('toGift'))errs.push(mode+': после босса нет дара бездны');await run('step',1);await p.keyboard.press('KeyE');await p.waitForTimeout(80);
 const n=await p.locator('.rp-gifts .rp-class').count();await p.click('.rp-gifts .rp-class >> nth=0');await p.click('.rpg-ov .btn:has-text("Взять дар")');const s=await d();
 console.log(mode,'дар бездны: карточек',n,'взят',JSON.stringify(s.gifts));if(n!==3||!s.gifts||s.gifts.length!==1||s.paused)errs.push(mode+': дар бездны не выбрался')}
// опасный спуск: вторая лестница ведёт на этаж с проклятием
{let k=null;for(let t=0;t<20&&!k;t++){await run('setFloor',3);k=await run('toFork')}if(!k)errs.push(mode+': нет опасной лестницы');else{await run('step',1);await p.keyboard.press('KeyE');await p.waitForTimeout(80);await p.click('.rpg-ov .btn:has-text("Спуститься")');const s=await d();
 console.log(mode,'опасный спуск:',k,'-> этаж',s.floor,'проклятие',s.curse);if(s.floor!==4||s.curse!==k||s.stairs2)errs.push(mode+': опасный спуск не сработал')}}
// все дары сразу: бой без ошибок
{await run('setFloor',8);await run('gifts','all');await p.keyboard.down('Space');for(let i=0;i<5;i++){await p.keyboard.press('KeyK');await p.keyboard.press('KeyL');await p.keyboard.press('ShiftLeft');await run('step',10)}await p.keyboard.up('Space');await run('step',60);await run('gifts',[])}
// волна 3: вершины веток и все руны у каждого класса — бой без ошибок; мастерство; наборы; связь легендарок; руна в кнопке; перековка одного свойства
for(const c of ['war','mage','hunt','necro']){await run('cls',c);await run('god',1);await run('setFloor',8);if(!await run('talAll'))errs.push(mode+' '+c+': вершины веток не действуют');await run('runes','all');await run('gifts','all');
  await p.keyboard.down('Space');for(let i=0;i<5;i++){await p.keyboard.press('KeyK');await p.keyboard.press('KeyL');await p.keyboard.press('ShiftLeft');await run('step',12)}await p.keyboard.up('Space');await run('step',60);await run('gifts',[]);await run('runes',[])}
{await run('openTal');const caps=await p.locator('.rp-tn.cap').count(),mast=await p.locator('.rp-mast').count();await p.click('.rp-mast');await p.click('.rpg-ov .btn:has-text("Изучить")');const t=await run('talGet');await run('close');await run('tal',{});
 console.log(mode,'таланты: вершин',caps,'мастерство',t.mast);if(caps!==3||mast!==1||t.mast!==1)errs.push(mode+': вершины веток или мастерство не показаны')}
{const d2=await run('setDelta',0,2),d3=await run('setDelta',0,3),d1=await run('setDelta',7,1);console.log(mode,'наборы: 2 вещи',d2,'3 вещи',d3,'1 вещь',d1);if(d2!==8||d3!==20||d1!==0)errs.push(mode+': бонус набора неверный')}
{const sy=await run('legs','frost','chain');if(!sy.fc||sy.bv)errs.push(mode+': связь легендарок не включилась')}
{await run('runes',[]);const r=await run('runeDrop');await p.waitForTimeout(50);const dots=await p.locator('.rb.rune').count();console.log(mode,'руна:',r,'точек на кнопках',dots);if(r.length!==1||dots!==1)errs.push(mode+': руна не вставилась в навык')}
{await run('gear',8);const n0=await run('affN');await run('smith');await p.click('.rpg-ov .btn:has-text("Одно свойство") >> nth=0');await p.click('.rp-one .btn >> nth=0');const n1=await run('affN');await run('close');
 console.log(mode,'перековка одного свойства:',JSON.stringify(n0),'->',JSON.stringify(n1));if(JSON.stringify(n0)!==JSON.stringify(n1))errs.push(mode+': перековка одного свойства сломала вещь')}
// волна 5: раскладка «под большой палец», прозрачность, большая карта
{await run('openOpts');await p.click('.rpg-ov .btn:has-text("Под большой палец")');await p.click('.rpg-ov .btn:has-text("Полупрозрачные")');await run('close');await p.waitForTimeout(80);
 const th=await p.evaluate(()=>{const r=document.querySelector('.rpg');return{thumb:r.classList.contains('thumb'),full:document.documentElement.classList.contains('full'),bag:!!r.querySelector(':scope>.rb.bag'),pots:r.querySelectorAll('.rpg-pots .rb').length}});
 await p.tap('.rb.skill');await run('step',20);await run('openMap');const mp=await p.locator('.rp-map').count();await run('close');
 await run('openOpts');await p.click('.rpg-ov .btn:has-text("Обычная")');await p.click('.rpg-ov .btn:has-text("Яркие")');await run('close');const back=await p.evaluate(()=>document.querySelector('.rpg').classList.contains('thumb'));
 console.log(mode,'раскладка:',JSON.stringify(th),'карта',mp,'обратно обычная',!back);if((th.full&&(!th.thumb||!th.bag||th.pots!==2))||mp!==1||back)errs.push(mode+': раскладка или карта не работают')}
// волна 6: музыка, эффекты, серия убийств, наезд камеры на босса
{await run('openOpts');await p.click('.rpg-ov .btn:has-text("Тихо")');await p.click('.rpg-ov .btn:has-text("Лёгкие")');await p.click('.rpg-ov .btn:has-text("Полные")');await run('close');
 await run('setFloor',3);const ks=await run('streak');await run('setFloor',5);const cf=await run('bossCam');for(let i=0;i<30;i++)await run('step',1);const mn=await run('musTick');
 await run('openOpts');await p.click('.rpg-ov .btn:has-text("Выкл")');await run('close');
 console.log(mode,'серия',ks,'камера на босса',cf,'нот музыки',mn);if(ks<3||!cf)errs.push(mode+': серия убийств или камера на босса не работают')}
// волна 7: события на этажах — арена из трёх волн, засада у сундука, пленник, игорный стол, раненый торговец
{await run('setFloor',3);await run('ev','arena');await run('toEv');await run('step',3);let e=await run('evSt');const st1=e.st;
 for(let i=0;i<8&&e.st<2;i++){await run('kill');await run('step',3);e=await run('evSt')}
 await run('setFloor',3);await run('ev','bait');await run('toEv');await run('step',1);const n0=(await d()).ents;await p.keyboard.press('KeyE');await run('step',1);const n1=(await d()).ents;
 await run('setFloor',3);await run('ev','pris');await run('toEv');await run('step',1);await p.keyboard.press('KeyE');await p.waitForTimeout(60);await p.click('.rpg-ov .btn:has-text("Взять в отряд")');const al=await run('allies');
 await run('setFloor',3);await run('ev','gamble');await run('gold',5000);await run('toEv');await run('step',1);await p.keyboard.press('KeyE');await p.waitForTimeout(60);for(let i=0;i<3;i++){const b=p.locator('.rpg-ov .btn:has-text("Сыграть")');if(await b.count()&&await b.isEnabled())await b.click();await p.waitForTimeout(30)}const g=await run('evSt');
 await run('setFloor',3);await run('ev','wmer');await run('pot');await run('toEv');await run('step',1);await p.keyboard.press('KeyE');await p.waitForTimeout(60);await p.click('.rpg-ov .btn:has-text("Отдать зелье")');const w=await run('evSt');
 console.log(mode,'события: арена',st1,'->',JSON.stringify(e),'| засада',n0,'->',n1,'| союзник',al,'| стол',g.n,'| торговец',w.st);
 if(st1!==1||e.st!==2||e.n!==3)errs.push(mode+': арена не прошла');if(n1<n0+4)errs.push(mode+': засада не случилась');if(al<1||g.n!==3||w.st!==1)errs.push(mode+': пленник, стол или торговец не работают')}
// волна 8: знак IV даёт боссу третью фазу, реликвии, выбор реликвии перед забегом, знаки на стартовом экране
{await run('mark',4);await run('setFloor',5);const p2=await run('bossHp',.45),p3=await run('bossHp',.2);await run('mark',0);const rl=await run('relic','r_xp');
 await run('setMeta',{markMax:2,mark:1});await p.evaluate(()=>{window.__relic=true});await run('start');const mb=await p.locator('.rpg-ov .btn:has-text("II")').count();
 await p.click('.rp-classes .rp-class:has-text("Воин")');await p.waitForTimeout(60);const rc=await p.locator('.rp-gifts .rp-class').count();await p.click('.rp-gifts .rp-class >> nth=0');const rk=await run('relicK'),s8=await d();
 await p.evaluate(()=>{window.__relic=false});await run('setMeta',{markMax:0,mark:0});
 console.log(mode,'знаки: фазы босса',p2,p3,'| реликвия',JSON.stringify(rl),'| выбор: кнопок знака',mb,'реликвий',rc,'взята',rk);
 if(p2!==2||p3!==3)errs.push(mode+': третья фаза босса со знаком не включилась');if(rl.lvl<2||mb<1||rc!==3||!rk||s8.paused)errs.push(mode+': реликвии или знаки не работают');await run('god',1)}
await run('cls','hunt');await run('god',1);
console.log(mode,'миры:',[...worlds].join(', '));if(worlds.size!==4)errs.push(mode+': миров '+worlds.size);
// тайная комната и святилище
let found=false;for(let t=0;t<15&&!found;t++){await run('setFloor',3);if(await run('toCrack')){await run('step',1);const s=await d();if(s.act==='crack'){await p.keyboard.press('KeyE');await run('step',1);const s2=await d();found=s2.act!=='crack'}}}
if(!found)errs.push(mode+': тайную комнату не удалось открыть');
let sh=null;for(let t=0;t<15&&!sh;t++){await run('setFloor',4);sh=await run('toShrine');if(sh){await run('step',1);const s=await d();if(s.act!=='shrine'){sh=null;continue}await p.keyboard.press('KeyE');await run('step',1);if((await d()).act==='shrine')errs.push(mode+': святилище не сработало')}}
console.log(mode,'тайная комната:',found,'| святилище:',sh);
await run('god',0);
// регенерация: в бою в 5 раз медленнее
await run('setFloor',6);await run('kill');await run('full');await run('hurt',60);const h0=await run('hp');await run('combat',99);await run('step',40);const h1=await run('hp');await run('combat',0);await run('step',40);const h2=await run('hp');
console.log(mode,'регенерация за 2 с: в бою',(h1-h0).toFixed(2),'вне боя',(h2-h1).toFixed(2));if(!(h2-h1>(h1-h0)*3))errs.push(mode+': регенерация в бою не замедляется');
// мана: в бою в 2 раза медленнее, и не быстрее 2,5 в секунду без вещей
await run('kill');await run('mp',0);await run('combat',99);await run('step',40);const m1=await run('mp');await run('mp',0);await run('combat',0);await run('step',40);const m2=await run('mp');
console.log(mode,'мана за 2 с: в бою',m1.toFixed(2),'вне боя',m2.toFixed(2));if(!(m2>m1*1.7)||m2>5)errs.push(mode+': мана восстанавливается слишком быстро или не замедляется в бою');
// ловушки стоят на пути к лестнице
{let onP=0,tot=0;for(let f=2;f<=12;f++){await run('setFloor',f);const s=await d();tot+=s.traps;onP+=s.trapsOnPath;if(!s.trapsOnPath)errs.push(mode+': этаж '+f+' — нет ловушек на пути к лестнице')}
 console.log(mode,'ловушки: всего',tot,'на пути к лестнице',onP)}
// сохранение посреди этажа: здоровье и враги те же
await run('setFloor',7);await run('full');await run('hurt',50);const s0=await d();await p.evaluate(()=>{toMenu()});await open();await p.waitForTimeout(150);await p.click('.rpg-ov .btn:has-text("Продолжить")');await p.waitForTimeout(150);const s1=await d();
console.log(mode,'продолжение: этаж',s0.floor,'->',s1.floor,'здоровье',Math.ceil(s0.hp),'->',Math.ceil(s1.hp),'врагов',s0.ents,'->',s1.ents);
if(s1.floor!==s0.floor||Math.abs(s1.hp-Math.ceil(s0.hp))>4||s1.hp>=s1.mhp||s1.ents!==s0.ents)errs.push(mode+': после «Продолжить» этаж, здоровье или враги изменились');
// таланты
await run('xp',3000);let s=await d();if(s.free<1)errs.push(mode+': нет очков таланта');await p.keyboard.press('KeyT');await p.waitForTimeout(80);await p.click('.rp-tn >> nth=0');await p.click('.rpg-ov .btn:has-text("Изучить")');s=await d();
console.log(mode,'таланты:',JSON.stringify(s.tal),'свободно',s.free);if(!Object.keys(s.tal).length)errs.push(mode+': талант не изучен');await p.click('.rpg-ov .btn:has-text("Закрыть")');
// сумка: хлам продаётся одной кнопкой, быстрая продажа
await run('gear',30);await run('give',12,1);s=await d();const g0=s.gold,n0=s.inv;await p.keyboard.press('KeyI');await p.waitForTimeout(80);const jb=p.locator('.rpg-ov .btn:has-text("Продать хлам")');if(await jb.isEnabled())await jb.click();s=await d();
console.log(mode,'продать хлам: вещей',n0,'->',s.inv,'золото',g0,'->',s.gold);if(s.inv>=n0||s.gold<=g0)errs.push(mode+': «Продать хлам» не сработал');
await run('give',3,1);await p.click('.rpg-ov .btn:has-text("Быстрая продажа")');const q0=await d();await p.click('.rp-cell.q >> nth=-1');const q1=await d();
console.log(mode,'быстрая продажа: вещей',q0.inv,'->',q1.inv);if(q1.inv!==q0.inv-1||q1.gold<=q0.gold)errs.push(mode+': быстрая продажа не сработала');await p.click('.rpg-ov .btn:has-text("Закрыть")');
// смерть: осколки, сохранение стёрто, некромант открывается в алтаре
await run('hurt',1e6);await run('hurt',1e6);s=await d();console.log(mode,'смерть: осколков',s.meta.sh,'|',await p.textContent('#ovs'));if(!s.over||s.meta.sh<=0)errs.push(mode+': за смерть не дали осколков');
await p.evaluate(()=>{const m=store.get('rpg.meta',{});m.sh=200;store.set('rpg.meta',m)});await open();await p.waitForTimeout(150);if(await p.locator('.rpg-ov .btn:has-text("Продолжить")').count())errs.push(mode+': после смерти осталось сохранение');
// летопись и кодекс: забег записан, кто убил — виден, свершения и бестиарий открываются
{const last=await p.textContent('.rpg-ov');if(!/Прошлый раз: .*убил: /.test(last))errs.push(mode+': на старте нет строки о прошлом забеге');
 await p.click('.rpg-ov .btn:has-text("Летопись")');const lg=await p.locator('.rp-offer').count();await p.click('.rpg-ov .btn:has-text("Назад")');
 await p.click('.rpg-ov .btn:has-text("Кодекс")');const ach=await p.locator('.rp-offer:not(.rp-off)').count();await p.click('.rpg-ov .btn:has-text("Бестиарий")');const kn=await p.locator('.rp-offer:not(.rp-off)').count();await p.click('.rpg-ov .btn:has-text("Находки")');await p.click('.rpg-ov .btn:has-text("Назад")');
 console.log(mode,'летопись: строк',lg,'| свершений',ach,'| известных врагов',kn);if(lg<2||ach<1||kn<1)errs.push(mode+': летопись или кодекс пустые')}
await p.click('.rpg-ov .btn:has-text("Алтарь")');await p.click('.rpg-ov .btn:has-text("Открыть за")');await p.click('.rp-offer:has-text("Крепость") .btn');await p.click('.rpg-ov .btn:has-text("Назад")');
await p.click('.rp-class:has-text("Некромант")');await p.waitForTimeout(100);await p.keyboard.press('KeyK');await p.keyboard.press('KeyK');await run('step',2);await p.keyboard.press('KeyL');s=await d();
console.log(mode,'некромант: скелетов',s.allies,'| усиления',JSON.stringify(s.meta.up));if(s.cls!=='necro'||s.allies<1)errs.push(mode+': некромант не поднял скелета');if(!s.meta.up.hp)errs.push(mode+': усиление в алтаре не купилось');
// волна 4: этажи по сиду одинаковы, код результата читается обратно, испытание дня и надгробие друга
{const a1=await run('seedSig',12345,3),a2=await run('seedSig',12345,3),b1=await run('seedSig',777,3),c1=await run('seedSig',12345,7),c2=await run('seedSig',12345,7);
 console.log(mode,'сид: одинаковые',a1===a2&&c1===c2,'разные',a1!==b1);if(a1!==a2||c1!==c2||a1===b1)errs.push(mode+': генерация по сиду не повторяется')
 const e={m:'day',id:20261211,fl:17,t:1234,cls:'mage',nm:'Бенжамин 2'},code=await run('chCode',e),back=await run('chParse',code),bad=await run('chParse',code.slice(0,-1)+((+code.slice(-1)+1)%10));
 console.log(mode,'код результата:',code.length,'цифр',JSON.stringify(back));if(!back||back.fl!==17||back.t!==1234||back.cls!=='mage'||back.nm!=='БЕНЖАМИН 2'||bad)errs.push(mode+': код результата не читается')
 const I=await run('chalInfo','day');await p.evaluate(([id,c])=>{store.set('rpg.ch',[]);const l=store.get('rpg.ch',[]);l.push({m:'day',id,nm:'ДРУГ',cls:'war',fl:2,t:100});store.set('rpg.ch',l)},[I.id]);
 const st=await run('chal','day');await run('god',1);let s=await d();if(st.curse!==I.cu[0]||s.floor!==1)errs.push(mode+': испытание дня не началось '+JSON.stringify(st));
 await run('toStairs');await run('kill');await run('step',2);await p.keyboard.press('KeyE');await run('step',2);s=await d();const gv=await run('graves');if(s.floor===2&&gv!==1)errs.push(mode+': нет надгробия друга');
 await run('god',0);await run('hurt',1e6);await run('hurt',1e6);await p.waitForTimeout(100);
 const L=await run('chList','day',I.id);console.log(mode,'испытание дня: этаж',s.floor,'надгробий',gv,'таблица',JSON.stringify(L.map(x=>x.nm+':'+x.fl)));if(L.length!==2||!L.some(x=>x.me))errs.push(mode+': результат испытания не записан');
 await run('openChal','day');const qr=await p.locator('.rp-qr').count();await p.fill('.rp-cin >> nth=1',code);await p.keyboard.press('Enter');await p.waitForTimeout(50);const L2=await run('chList','day',20261211);
 if(qr!==1||!L2.length)errs.push(mode+': экран испытаний: QR или ввод кода не работают');await run('close');await p.evaluate(()=>store.set('rpg.ch',[]))}
await run('step',200);
await ctx.close()}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Бездна: всё работает');process.exitCode=errs.length?1:0})();
