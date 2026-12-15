// Запуск: node служебное/tests/smoke.js (нужен Playwright: require('playwright'))
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:768},hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('[Intervention]')&&!m.text().startsWith('Ignored attempt to cancel'))errs.push(m.text())});
await p.goto(PAGE);
const n=await p.$$eval(".ph-app",c=>c.length);
const hold=async(sel,ms)=>{await p.dispatchEvent(sel,'pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true});await p.waitForTimeout(ms);await p.dispatchEvent(sel,'pointerup',{pointerId:1,pointerType:'touch'});};
for(let i=0;i<n;i++){if((await p.textContent(`.ph-app >> nth=${i}`)).includes('Freedoom'))continue;await p.tap(`.ph-app >> nth=${i}`);await p.waitForTimeout(100);const name=await p.textContent('#gname');
 const padBtns=await p.$$('.tpad button');
 for(let k=0;k<12;k++){ if(padBtns.length&&await p.isHidden('#ov')){await padBtns[k%padBtns.length].tap({timeout:3000}).catch(()=>{})} const t=await p.$('#stage canvas, #stage .tiles button, #stage .c4 button, #stage .mines button, #stage .simon button, #stage .mole button, #stage .sudoku div, #stage .flood button, #stage .g2048, #stage .rvb button.tg, #stage .ctab .pcard, #stage .dhand .pcard.ok');
   if(t&&await p.isHidden('#ov')){const bb=await t.boundingBox();if(bb)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2)} await p.waitForTimeout(60)}
 if(name==='Сапёр'){await hold('#stage .mines button:nth-child(81)',600);console.log('  long-press flag:',JSON.stringify(await p.textContent('#stage .mines button:nth-child(81)')))}
 if(name==='Метеориты'){await hold('.tpad button >> nth=2',400)}
 if(name==='Реверси'){await p.waitForTimeout(700);const n=await p.$$eval('.rvb .rv',x=>x.length);console.log('  reversi pieces after moves:',n);if(n<6)errs.push('reversi: ходы не сделаны')}
 if(name==='Нарды'){await p.waitForTimeout(1500);const d=await p.evaluate(()=>cur.dbg());console.log('  nardy:',d.phase,'turn',d.turn,'white off',d.w,'black head',d.p.split(',')[12]);
   for(let t=0;t<60;t++){const s=await p.evaluate(()=>cur.dbg());if(!s.mine){await p.waitForTimeout(300);continue}if(s.phase==='roll'){await p.tap('#stage .row .btn:has-text("Бросить")');continue}
     const o=s.legal[0];const bb=await (await p.$('#stage canvas')).boundingBox();const tp=q=>p.touchscreen.tap(bb.x+q.x*bb.width/s.W,bb.y+q.y*bb.height/s.H);await tp(o.from);await tp(o.to);await p.waitForTimeout(30)}
   const e=await p.evaluate(()=>cur.dbg());console.log('  nardy after play: board',e.p);if(e.p==='15,0,0,0,0,0,0,0,0,0,0,0,-15,0,0,0,0,0,0,0,0,0,0,0')errs.push('nardy: ходы не сделаны')}
 if(name==='Гомоку'){await p.waitForTimeout(500);const n=(await p.evaluate(()=>cur.dbg().b)).replace(/0/g,'').length;console.log('  gomoku stones:',n);if(n<2)errs.push('gomoku: камни не ставятся')}
 const dragMove=async m=>{await p.mouse.move(m.a.x,m.a.y);await p.mouse.down();await p.mouse.move((m.a.x+m.b.x)/2,(m.a.y+m.b.y)/2,{steps:4});await p.mouse.move(m.b.x,m.b.y+6,{steps:4});await p.mouse.up();await p.waitForTimeout(250)};
 if(name==='Косынка'||name==='Паук'){if(await p.isVisible('#ov'))await p.tap('#ovr');await p.waitForTimeout(200);let s=await p.evaluate(()=>cur.dbg());
   for(let k=0;k<30&&!s.legal.length;k++){await p.tap('#stage .ctab .pcard.down >> nth=0').catch(()=>{});await p.evaluate(()=>{const d=cur.dbg();return d});await p.waitForTimeout(150);s=await p.evaluate(()=>cur.dbg())}
   const m0=s.moves;if(s.legal.length){await dragMove(s.legal[0]);const s2=await p.evaluate(()=>cur.dbg());console.log('  drag move:',m0,'->',s2.moves);if(s2.moves<=m0)errs.push(name+': перетаскивание не сработало');
     await p.tap('.row .btn:has-text("Отменить")');await p.waitForTimeout(250);const s3=await p.evaluate(()=>cur.dbg());console.log('  undo: history',s2.hist,'->',s3.hist);if(s3.hist>=s2.hist)errs.push(name+': отмена не сработала')}
   else console.log('  no legal move found')}
 if(name==='Косынка'){await p.evaluate(()=>cur.dbgNearWin());await p.waitForTimeout(8000);const d=await p.evaluate(()=>cur.dbg());console.log('  klondike auto-collect: home',d.home,'| overlay:',await p.textContent('#ovt'));if(d.home!==52)errs.push('klondike: автосбор не собрал карты')}
 if(name==='Дурак'){if(await p.isVisible('#ov'))await p.tap('#ovr');let k=0;
   for(;k<800;k++){const s=await p.evaluate(()=>cur.dbg());if(s.over||await p.isVisible('#ov'))break;if(s.actor!==s.me||!s.legal.length){await p.waitForTimeout(120);continue}
     const l=s.legal[Math.floor(Math.random()*s.legal.length)];
     if(l.t==='play'||l.t==='cover'){await p.tap(`.dhand .pcard[data-id="${l.c}"]`,{position:{x:8,y:24}});await p.waitForTimeout(80);const s2=await p.evaluate(()=>cur.dbg());if(l.t==='cover'&&s2.sel===l.c){await p.tap(`.dtable .pcard[data-t="${l.ti}"]`,{position:{x:8,y:10}})}}
     else await p.tap('.row .btn:has-text("'+({bito:'Бито',take:'Беру',done:'Отдать'})[l.t]+'")').catch(()=>{});
     await p.waitForTimeout(80)}
   console.log('  durak vs computer finished after',k,'actions:',await p.textContent('#ovt'));if(!await p.isVisible('#ov'))errs.push('durak: партия не закончилась')}
 if(name==='Покер'){await p.evaluate(()=>{window.__pkFast=true;store.set('pk.opp',1);store.set('pk.tempo','fast');store.set('pk.save',null);openGame(cur)});await p.waitForTimeout(300);
   {const r=await p.evaluate(()=>cur.dbgRules());console.log('  poker short all-in reopens raise? actions after it:',r[0]);if(r[0]!=='fold/call')errs.push('poker: неполный ва-банк снова открыл рейз');await p.evaluate(()=>openGame(cur));await p.waitForTimeout(200)}
   // ставка кнопками +10/+100/+1000
   for(let i=0;i<40;i++){const s=await p.evaluate(()=>cur.dbg());if(s.legal.some(l=>l.t==='raise'))break;await p.waitForTimeout(80)}
   {const s0=await p.evaluate(()=>cur.dbg()),R=s0.legal.find(l=>l.t==='raise');
    if(R){await p.tap('.row .btn:has-text("…")');await p.tap('.krz .btn:has-text("+100")');await p.tap('.krz .btn:has-text("+10")');const s1=await p.evaluate(()=>cur.dbg());
      const want=Math.min(R.max,R.min+110);console.log('  poker raise: min',R.min,'-> after +100 +10:',s1.rAmt);if(s1.rAmt!==want)errs.push('poker: +100/+10 дали '+s1.rAmt+' вместо '+want);
      await p.tap('.krz .btn:has-text("Поставить")');await p.waitForTimeout(100);const s2=await p.evaluate(()=>cur.dbg());if(s2.rOpen||s2.legal.length&&s2.toAct===0&&s2.street===s0.street)errs.push('poker: ставка не сделана')}
    else errs.push('poker: нет хода с рейзом')}
   // сохранение: выходим и открываем снова — та же раздача и фишки
   for(let i=0;i<40;i++){const s=await p.evaluate(()=>cur.dbg());if(s.legal.length)break;await p.waitForTimeout(80)}
   {const s0=await p.evaluate(()=>cur.dbg());await p.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='poker'))});await p.waitForTimeout(300);const s1=await p.evaluate(()=>cur.dbg());
    console.log('  poker resume: hand',s0.handNo,'->',s1.handNo,'chips',s0.chips.join(' '),'->',s1.chips.join(' '),'hist lines',s1.hist);
    if(s1.handNo!==s0.handNo||s1.chips.join()!==s0.chips.join()||s1.hand!==s0.hand)errs.push('poker: турнир не продолжился после выхода');if(!s1.hist)errs.push('poker: журнал пуст')}
   await p.tap('.kico[title="Журнал раздач"]');if(!await p.isVisible('.kpanel .kln'))errs.push('poker: журнал не открылся');await p.tap('.kph .btn');
   await p.tap('.kico[title="Комбинации"]');if(await p.locator('.kpanel .kcmb').count()!==10)errs.push('poker: таблица комбинаций неполная');await p.tap('.kph .btn');
   const c=(r,s)=>s*20+r,ev=cs=>p.evaluate(cs=>cur.dbgEval(cs).name,cs);
   const names=[await ev([c(14,0),c(13,0),c(12,0),c(11,0),c(10,0),c(2,1),c(3,2)]),await ev([c(14,1),c(2,1),c(3,1),c(4,1),c(5,1),c(9,0),c(9,2)]),await ev([c(9,0),c(9,1),c(9,2),c(5,3),c(5,1),c(5,0),c(2,0)]),await ev([c(14,0),c(2,1),c(3,2),c(4,3),c(5,0),c(9,2),c(11,3)])];
   console.log('  poker hands:',names.join(', '));if(names.join()!=='Роял-флеш,Стрит-флеш,Фулл-хаус,Стрит')errs.push('poker: комбинации определяются неверно');
   let k=0,hands=0;for(;k<600;k++){const s=await p.evaluate(()=>cur.dbg());if(s.sum!==s.n*s.st){errs.push('poker: фишек '+s.sum);break}if(s.over||await p.isVisible('#ov'))break;
     if(s.res){await p.tap('.row .btn:has-text("Дальше")');hands++;continue}if(!s.legal.length){await p.waitForTimeout(120);continue}
     const L=s.legal.map(l=>l.t),r=Math.random();
     if(L.includes('raise')&&r<.2){await p.tap('.row .btn:has-text("…")');await p.tap('.krz .btn:has-text("Поставить")')}
     else if(L.includes('allin')&&r<.5)await p.tap('.row .btn:has-text("Ва-банк")');else await p.tap('.row .btn:has-text("Чек"), .row .btn:has-text("Колл")');await p.waitForTimeout(40)}
   console.log('  poker vs computer:',hands,'hands,',k,'steps:',await p.textContent('#ovt'));if(!await p.isVisible('#ov'))errs.push('poker: турнир не закончился')}
 if(name==='Точки и квадраты'){if(await p.isVisible('#ov'))await p.tap('#ovr');const bb=await (await p.$('#stage canvas')).boundingBox();
   // ход — по отпусканию: палец доводится до другой линии, а уведённый с поля палец ничего не проводит
   {const sc=async e=>p.evaluate(e=>{const d=cur.dbg(),m=d.mid(e);return{x:m.x/d.W,y:m.y/d.W}},e),at=q=>[bb.x+q.x*bb.width,bb.y+q.y*bb.height];
    const f0=(await p.evaluate(()=>cur.dbg().free.length)),q1=await sc(0),q2=await sc(1);
    await p.mouse.move(...at(q1));await p.mouse.down();const mid1=await p.evaluate(()=>cur.dbg().free.length);await p.mouse.move(...at(q2),{steps:4});await p.mouse.up();
    const d1=await p.evaluate(()=>cur.dbg());await p.mouse.move(...at(await sc(2)));await p.mouse.down();await p.mouse.move(bb.x+bb.width/2,bb.y-40,{steps:4});await p.mouse.up();
    const d2=await p.evaluate(()=>cur.dbg());console.log('  dots release:',f0,mid1,d1.free.length,d1.free.includes(1),d1.free.includes(0),'| off-field',d2.free.length);
    if(mid1!==f0||d1.free.length!==f0-1||d1.free.includes(1)||!d1.free.includes(0)||d2.free.length!==d1.free.length)errs.push('dots: ход не по отпусканию пальца')}
   // касания во время хода компьютера пропадают — даём больше попыток и короткую паузу
   for(let k=0;k<400;k++){const q=await p.evaluate(()=>{const d=cur.dbg();if(d.done||!d.free.length)return null;if(d.mode==='ai'&&d.turn!==0)return 'w';const e=d.free[Math.floor(Math.random()*d.free.length)],m=d.mid(e);return{x:m.x/d.W,y:m.y/d.W}});if(!q)break;if(q==='w'){await p.waitForTimeout(150);continue}await p.touchscreen.tap(bb.x+q.x*bb.width,bb.y+q.y*bb.height);await p.waitForTimeout(30)}
   const d=await p.evaluate(()=>cur.dbg());console.log('  dots finished:',d.done,'score',d.sc.join(':'),await p.textContent('#ovt'));if(!d.done||d.sc[0]+d.sc[1]!==25)errs.push('dots: игра не доиграна')}
 const dbg=()=>p.evaluate(()=>cur.dbg());const cbb=async()=>(await p.$('#stage canvas')).boundingBox();
 const holdKey=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k)};
 if(name==='Танчики'){const d0=await dbg();await holdKey('KeyD',500);await holdKey('Space',80);await p.waitForTimeout(60);const d1=await dbg();
   const bb=await cbb();await p.touchscreen.tap(bb.x+bb.width*(1-60/d0.W),bb.y+bb.height*.76);await p.waitForTimeout(60);const d2=await dbg();
   console.log('  tanks: P1 moved',d0.T[0][0],'->',d1.T[0][0],'| shots after keys',d1.shots,'| after right-pad tap',d2.shots);if(d1.T[0][0]<=d0.T[0][0]||d1.shots[0]<=d0.shots[0]||d2.shots[1]<=d1.shots[1])errs.push('tanks: управление не работает')}
 if(name==='Бомбер'){if(await p.isVisible('#ov'))await p.tap('#ovr');await holdKey('Space',60);await p.waitForTimeout(100);const d1=await dbg();await p.waitForTimeout(2600);const d2=await dbg();
   console.log('  bomber: bombs',d1.BM,'-> after 2.7s',d2.BM,'| P1 alive',d2.P[0][2],'| map changed',d1.map!==d2.map);if(d1.BM!==1||d2.BM!==0)errs.push('bomber: бомба не взорвалась')}
 if(name==='Пинбол'){if(await p.isVisible('#ov'))await p.tap('#ovr');await p.waitForTimeout(200);await hold('#stage canvas',700);await p.waitForTimeout(120);const d=await dbg();console.log('  pinball after launch: ball',JSON.stringify(d.ball));if(d.ball.lane&&d.ball.y>450)errs.push('pinball: шарик не запустился')}
 if(name==='Тир'){if(await p.isVisible('#ov'))await p.tap('#ovr');await p.waitForTimeout(300);let s0=await dbg();
   for(let k=0;k<8;k++){const d=await dbg();const t=d.T.find(t=>t.x>30&&t.x<d.W-30&&t.kind!=='bad');if(!t){await p.waitForTimeout(200);continue}const bb=await cbb();await p.touchscreen.tap(bb.x+(t.x+t.vx*.03)*bb.width/d.W,bb.y+t.y*bb.height/d.H);await p.waitForTimeout(60)}
   const d=await dbg();console.log('  shoot: score',d.score,'ammo',d.ammo);if(!d.score)errs.push('shoot: ни одного попадания')}
 if(name==='Три полосы'){if(await p.isVisible('#ov'))await p.tap('#ovr');await p.tap('.tpad button >> nth=0');await p.waitForTimeout(300);const d1=await dbg();await p.waitForTimeout(1500);const d2=await dbg();
   console.log('  lanes: lane',d1.lane,'dist',d1.dist,'->',d2.dist,'over',d2.over);if(d1.lane!==0||d2.dist<=d1.dist&&!d2.over)errs.push('lanes: управление не работает')}
 if(name==='Оборона'){if(await p.isVisible('#ov'))await p.tap('#ovr');const d0=await dbg(),bb=await cbb();const cell=[...Array(96).keys()].find(i=>!d0.road.includes(i)&&i%12>1&&i>=12);
   await p.touchscreen.tap(bb.x+((cell%12)+.5)*40*bb.width/d0.W,bb.y+(Math.floor(cell/12)+.5)*40*bb.height/d0.H);await p.waitForTimeout(100);const d1=await dbg();
   await p.tap('.btn:has-text("Волна")');await p.tap('.btn:has-text("×2")');await p.waitForTimeout(4000);const d2=await dbg();
   console.log('  td: towers',d1.TW,'money',d0.money,'->',d1.money,'-> after wave start',d2.money,'| wave',d2.wave,'enemies',d2.E,'lives',d2.lives);if(d1.TW<=d0.TW||d2.wave!==1||d2.money<=d1.money)errs.push('td: башня или волна не работают');
   const fm=await p.evaluate(()=>[1,3,5,11,21,22].map(games.find(g=>g.id==='td').fmt).join(','));console.log('  td fmt:',fm);if(fm!=='1 волна,3 волны,5 волн,11 волн,21 волна,22 волны')errs.push('td: склонение «волн» неверно')}
 if(name==='Шашки'){const r=await p.evaluate(()=>{const b=Array(64).fill(0);b[56]=2;b[42]=-1;b[26]=-1;const ms=cur.dbgMoves(b,1);return ms.map(m=>m.path.join('-')+'/'+m.caps.length)});
   console.log('  checkers king capture options:',r.join(' '));if(!r.length||r.some(x=>!x.startsWith('35-')||!x.endsWith('/2')))errs.push('checkers: дамка должна вставать на поле, с которого бой продолжается')}
 console.log(i,name,'pad',padBtns.length,'errors',errs.length);
 if(await p.isVisible('#ov'))await p.tap('#ovm');else await p.tap('#back');}
console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Все игры открываются без ошибок');await b.close();process.exitCode=errs.length?1:0})();
