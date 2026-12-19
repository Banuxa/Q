// Запуск: node служебное/tests/layout.js — каждая игра помещается в экран монитора (1366×768) и телефона (Pixel 7 и 360×720, портрет и ландшафт):
// поле и кнопки не уходят за нижний край и под панель задач (игры «во весь экран» — за край окна), нет горизонтальной прокрутки, кнопки панели телефона не меньше 44 px.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium,devices}=require('playwright');
const MODES=[['монитор',{viewport:{width:1366,height:768},hasTouch:true},'monitor'],['телефон',{...devices['Pixel 7'],deviceScaleFactor:1},'phone'],['телефон, ландшафт',{...devices['Pixel 7 landscape'],deviceScaleFactor:1},'phone'],
  // реальный телефон пользователя: вкладка 360×720, в ландшафте ≈ 720×290
  ['телефон 360×720',{viewport:{width:360,height:720},isMobile:true,hasTouch:true},'phone'],['телефон 720×290',{viewport:{width:720,height:290},isMobile:true,hasTouch:true},'phone'],
  // телефон 1080×1920 (DPR 3 → 360×640): на весь экран и во вкладке Chrome с адресной строкой
  ['телефон 360×640',{viewport:{width:360,height:640},isMobile:true,hasTouch:true},'phone'],['телефон 360×560',{viewport:{width:360,height:560},isMobile:true,hasTouch:true},'phone'],
  ['телефон 640×360',{viewport:{width:640,height:360},isMobile:true,hasTouch:true},'phone'],['телефон 640×290',{viewport:{width:640,height:290},isMobile:true,hasTouch:true},'phone']].filter(m=>!process.env.ONLY||m[0].includes(process.env.ONLY));
(async()=>{const b=await chromium.launch();const errs=[];
for(const [label,opt,mode] of MODES){const ctx=await b.newContext(opt);await ctx.addInitScript(m=>{try{localStorage.setItem('arc.mode',JSON.stringify(m))}catch(e){}},mode);const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(label+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
  const ids=await p.evaluate(()=>games.filter(g=>g.id!=='freedoom').map(g=>g.id));let bad=0;
  for(const id of ids){await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(350);
    const r=await p.evaluate(m=>{const vh=innerHeight,tb=m==='monitor'?(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tbh'))||60):0;
      const view=document.querySelector('#view').getBoundingClientRect(),st=document.querySelector('#stage').getBoundingClientRect();
      const full=document.documentElement.classList.contains('full'),bottom=full?Math.max(...[...document.querySelectorAll('#stage>*')].map(e=>e.getBoundingClientRect().bottom))-tb:m==='monitor'?view.bottom:st.bottom,small=m==='phone'||full?[...document.querySelectorAll('#view .bar .btn')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.width<44||q.height<44)}).map(e=>e.title||e.textContent):[];
      return{over:Math.round(bottom-(vh-tb)),h:document.documentElement.scrollWidth>innerWidth+1,small}},mode);
    // карточные столы (Косынка, Паук) подгоняются сами и могут выступать на пару пикселей
    const tol=['klondike','spider'].includes(id)?8:2;const pr=[];
    if(r.over>tol)pr.push('уходит за низ экрана на '+r.over+' px');if(r.h)pr.push('горизонтальная прокрутка');if(r.small.length)pr.push('мелкие кнопки: '+r.small.join(', '));
    if(pr.length){bad++;errs.push(label+' · '+id+': '+pr.join('; '))}}
  // домашний экран / рабочий стол после всех игр: длинный список «Продолжить» не должен расширять страницу
  {const w=await p.evaluate(()=>{toMenu();return document.documentElement.scrollWidth-innerWidth});if(w>1)errs.push(label+' · домашний экран шире окна на '+w+' px')}
  console.log(label+': проверено игр',ids.length,'· с проблемами',bad);await ctx.close()}
// «Во весь экран» (игры с full:true): поле на всё окно, кнопки поверх поля; переключатель в меню ⋯ возвращает обычный вид
for(const [label,vp] of [['телефон 720×290',{width:720,height:290}],['телефон 360×720',{width:360,height:720}]]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' · во весь экран: '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 for(const id of ['rpg','blocks']){await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const c=document.querySelector('#stage canvas').getBoundingClientRect(),pad=document.querySelector('.tpad,.rpg-r').getBoundingClientRect();
    return{full:document.documentElement.classList.contains('full'),area:c.width*c.height/(innerWidth*innerHeight),over:pad.top<c.bottom&&pad.bottom>c.top&&pad.left<c.right&&pad.right>c.left}});
  if(!r.full)errs.push(label+' · '+id+': не во весь экран');if(r.area<(id==='rpg'?.95:.25))errs.push(label+' · '+id+': поле занимает только '+Math.round(r.area*100)+'% окна');
  if(vp.width>vp.height&&!r.over)errs.push(label+' · '+id+': кнопки не поверх поля');console.log(label+' · '+id+' во весь экран: поле',Math.round(r.area*100)+'% окна, кнопки поверх поля:',r.over)}
 await p.click('#more');await p.click('#ovl');await p.waitForTimeout(200);const off=await p.evaluate(()=>!document.documentElement.classList.contains('full')&&!!document.querySelector('#view .hint'));
 await p.click('#more');await p.click('#ovl');const on=await p.evaluate(()=>document.documentElement.classList.contains('full'));if(!off||!on)errs.push(label+': переключатель «Игра во весь экран» не работает');
 await p.evaluate(()=>toMenu());if(await p.evaluate(()=>document.documentElement.classList.contains('full')))errs.push(label+': после выхода в меню остался полноэкранный вид');await ctx.close()}
// игры «во весь экран» (full:'phone'): на мониторе открываются окном, на телефоне — во весь экран
for(const [label,opt,mode] of [['монитор',{viewport:{width:1366,height:768}},'monitor'],['телефон 360×720',{viewport:{width:360,height:720},isMobile:true,hasTouch:true},'phone']]){const ctx=await b.newContext(opt);
 await ctx.addInitScript(m=>{try{localStorage.setItem('arc.mode',JSON.stringify(m))}catch(e){}},mode);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' · окно/экран: '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 for(const id of await p.evaluate(()=>games.filter(g=>g.full).map(g=>g.id))){await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(250);
  const full=await p.evaluate(()=>document.documentElement.classList.contains('full'));if(full!==(mode==='phone'))errs.push(label+' · '+id+': '+(full?'во весь экран, а должна окном':'не во весь экран'))}
 console.log(label+': игры с полным экраном '+(mode==='phone'?'во весь экран':'окном')+' — проверено');await ctx.close()}
// «Морской бой» в ландшафте телефона: во время боя поле противника на всю высоту (клетки ≥ 23 px на 720×290), миниатюра своего флота рядом и всё в окне
for(const vp of [{width:720,height:290},{width:640,height:290},{width:640,height:360},{width:863,height:360}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('морской бой '+vp.width+'×'+vp.height+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='sea')));await p.waitForTimeout(400);
 // расстановка вручную: своё поле на всю высоту (клетки ≥ 21 px на 290 px высоты, ≥ 24 px на 360), всё в окне
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('Расставить вручную')).click());await p.waitForTimeout(300);
 const pl=await p.evaluate(()=>{const c=document.querySelector('.sea:not(.enemy) button').getBoundingClientRect().width,b=Math.max(...[...document.querySelectorAll('#stage *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().bottom));return{c,out:b-innerHeight,right:document.documentElement.scrollWidth-innerWidth}});
 if(pl.c<(vp.height<300?21:24))errs.push('морской бой '+vp.width+'×'+vp.height+': при расстановке клетки '+pl.c.toFixed(1)+' px');if(pl.out>0||pl.right>1)errs.push('морской бой '+vp.width+'×'+vp.height+': при расстановке не помещается в окно');
 console.log('морской бой '+vp.width+'×'+vp.height+': расстановка, клетки',pl.c.toFixed(1),'px');
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('↻ Случайно')).click());await p.waitForTimeout(200);
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('В бой!')).click());await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{const e=document.querySelector('.sea.enemy').getBoundingClientRect(),m=document.querySelector('.sea:not(.enemy)').getBoundingClientRect(),c=document.querySelector('.sea.enemy button').getBoundingClientRect().width;
   return{c,out:Math.max(e.bottom,m.bottom)-innerHeight,ovl:m.left<e.right&&m.top<e.bottom,right:document.documentElement.scrollWidth-innerWidth}});
 if(r.c<23)errs.push('морской бой '+vp.width+'×'+vp.height+': клетки поля противника '+r.c.toFixed(1)+' px');if(r.out>0||r.right>1)errs.push('морской бой '+vp.width+'×'+vp.height+': поле не помещается в окно');
 if(r.ovl)errs.push('морской бой '+vp.width+'×'+vp.height+': миниатюра своего флота наезжает на поле противника');console.log('морской бой '+vp.width+'×'+vp.height+': клетки',r.c.toFixed(1),'px');await ctx.close()}
// «Морской бой» в портрете: при ручной расстановке появляется лоток кораблей (hidden снимается) — поле уменьшается и не уходит за низ (до v0.27.12 на 360×720 нижний ряд был за краем)
for(const vp of [{width:360,height:720},{width:360,height:640}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('морской бой '+vp.width+'×'+vp.height+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='sea')));await p.waitForTimeout(400);const bot=()=>p.evaluate(()=>Math.round(Math.max(...[...document.querySelectorAll('#stage *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().bottom))-innerHeight));
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('Расставить вручную')).click());await p.waitForTimeout(300);const o1=await bot();
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('↻ Случайно')).click());await p.waitForTimeout(100);
 await p.evaluate(()=>[...document.querySelectorAll('#stage button')].find(e=>e.textContent===ru('В бой!')).click());await p.waitForTimeout(300);const o2=await bot();
 if(o1>0)errs.push('морской бой '+vp.width+'×'+vp.height+': при ручной расстановке поле уходит за низ на '+o1+' px');if(o2>0)errs.push('морской бой '+vp.width+'×'+vp.height+': в бою поле уходит за низ на '+o2+' px');
 console.log('морской бой '+vp.width+'×'+vp.height+' портрет: расстановка',o1,'в бою',o2,'(≤ 0 — в окне)');await ctx.close()}
// «Четыре в ряд»: касание мимо круглой лунки (угол клетки, промежуток сетки, рамка) бросает фишку в этот столбец
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.c4.mode','"ai"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('четыре в ряд '+vp.width+'×'+vp.height+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='c4')));await p.waitForTimeout(400);
 const pts=await p.evaluate(()=>{const g=document.querySelector('.c4'),B=[...g.querySelectorAll('button')],r=i=>B[i].getBoundingClientRect(),a=r(37),c=r(38),d=r(33),e=r(41);
  return{'промежуток':[(a.right+c.left)/2,a.top+a.height/2,2],'угол клетки':[d.left+1.5,d.top+1.5,5],'рамка':[e.left+e.width/2,g.getBoundingClientRect().bottom-2,6]}});
 for(const [k,[x,y,col]] of Object.entries(pts)){const n0=await p.evaluate(c=>document.querySelectorAll('.c4 .p1[data-c="'+c+'"]').length,col);await p.mouse.click(x,y);await p.waitForTimeout(600);
  const n1=await p.evaluate(c=>document.querySelectorAll('.c4 .p1[data-c="'+c+'"]').length,col);if(n1!==n0+1)errs.push('четыре в ряд '+vp.width+'×'+vp.height+': касание в '+k+' не бросило фишку')}
 // палец ведёт по полю: подсвечены столбец и клетка падения, фишка падает при отпускании туда, где палец; увёл палец с поля — хода нет
 {const cdp=await ctx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const at=c=>p.evaluate(c=>{const r=document.querySelectorAll('.c4 button')[7+c].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},c),cnt=()=>p.evaluate(()=>[...Array(7).keys()].map(c=>document.querySelectorAll('.c4 .p1[data-c="'+c+'"]').length));
  const n0=await cnt();let [x,y]=await at(0);await T('touchStart',x,y);await p.waitForTimeout(80);[x,y]=await at(4);await T('touchMove',x,y);await p.waitForTimeout(80);
  const hl=await p.evaluate(()=>[document.querySelectorAll('.c4 button.col[data-c="4"]').length,document.querySelectorAll('.c4 button.gh1[data-c="4"]').length,document.querySelectorAll('.c4 button.col:not([data-c="4"])').length]);
  if(hl[0]!==6||hl[1]!==1||hl[2])errs.push('четыре в ряд '+vp.width+'×'+vp.height+': под пальцем нет подсветки столбца/клетки падения '+hl);
  await T('touchEnd');await p.waitForTimeout(700);const n1=await cnt();if(n1[4]!==n0[4]+1||n1[0]!==n0[0])errs.push('четыре в ряд '+vp.width+'×'+vp.height+': фишка упала не туда, где отпущен палец '+n0+' → '+n1);
  const tot=()=>p.evaluate(()=>document.querySelectorAll('.c4 .p1,.c4 .p2').length),t0=await tot();[x,y]=await at(3);await T('touchStart',x,y);await p.waitForTimeout(60);const off=await p.evaluate(()=>{const R=document.querySelector('.c4').getBoundingClientRect();return R.top>50?R.top-40:R.bottom+40});await T('touchMove',x,off);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(600);
  if(await tot()!==t0)errs.push('четыре в ряд '+vp.width+'×'+vp.height+': палец уведён с поля, а ход сделан');
  if(await p.evaluate(()=>document.querySelectorAll('.c4 .col,.c4 .gh1,.c4 .gh2').length))errs.push('четыре в ряд '+vp.width+'×'+vp.height+': подсветка осталась после отпускания')}
 console.log('четыре в ряд '+vp.width+'×'+vp.height+': касания мимо лунок, ход по отпусканию — проверено');await ctx.close()}
// «Реверси»: касанием фишка ставится при отпускании; под пальцем видно клетку хода и фишки, что перевернутся; увёл палец с доски — хода нет
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const L='реверси '+vp.width+'×'+vp.height;
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.rv.mode','"two"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='reversi')));await p.waitForTimeout(400);
 const cdp=await ctx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const at=i=>p.evaluate(i=>{const r=document.querySelectorAll('.rvb button')[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},i);
 const hl=()=>p.evaluate(()=>{const B=[...document.querySelectorAll('.rvb button')],f=c=>B.map((e,i)=>e.classList.contains(c)?i:-1).filter(i=>i>=0).join(',');return f('aim')+'/'+f('fl')});
 let [x,y]=await at(0);await T('touchStart',x,y);await p.waitForTimeout(60);let h=await hl();if(h!=='/')errs.push(L+': подсветка на клетке без хода '+h);
 [x,y]=await at(19);await T('touchMove',x,y);await p.waitForTimeout(60);h=await hl();if(h!=='19/27')errs.push(L+': под пальцем на d3 ждали 19/27, а '+h);
 [x,y]=await at(37);await T('touchMove',x,y);await p.waitForTimeout(60);h=await hl();if(h!=='37/36')errs.push(L+': под пальцем на f5 ждали 37/36, а '+h);
 await T('touchEnd');await p.waitForTimeout(300);let d=await p.evaluate(()=>cur.dbg());if(d.b[37]!==1||d.b[36]!==1||d.b[19]!==0||d.turn!==-1)errs.push(L+': фишка встала не там, где отпущен палец');
 if(await hl()!=='/')errs.push(L+': подсветка осталась после отпускания');
 const lg=await p.evaluate(()=>[...document.querySelectorAll('.rvb button')].findIndex(e=>e.classList.contains('tg')));[x,y]=await at(lg);await T('touchStart',x,y);await p.waitForTimeout(60);
 const off=await p.evaluate(()=>{const R=document.querySelector('.rvb').getBoundingClientRect();return R.top>50?R.top-40:R.bottom+40});await T('touchMove',x,off);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(300);
 d=await p.evaluate(()=>cur.dbg());if(d.turn!==-1||d.b[lg]!==0)errs.push(L+': палец уведён с доски, а ход сделан');
 console.log(L+': ход по отпусканию, предпросмотр переворотов — проверено');await ctx.close()}
// Крот и Повтори: касание в промежуток между кнопками или в скруглённый угол засчитывается ближайшей кнопке
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();const L=vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push('крот/повтори '+L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='mole')));await p.waitForTimeout(300);await p.click('#stage .row button');
 for(const k of ['угол норы','промежуток']){const pt=await p.waitForFunction(k=>{const B=[...document.querySelectorAll('.mole button')],i=B.findIndex(b=>b.classList.contains('up')&&!b.classList.contains('bomb'));if(i<0)return null;const R=B[i].getBoundingClientRect(),G=document.querySelector('.mole').getBoundingClientRect();
   if(k==='угол норы')return[R.left+2,R.top+2];return i%3<2?[R.right+3,R.top+R.height/2]:[R.left-3,R.top+R.height/2]},k,{timeout:5000}).then(h=>h.jsonValue());
  const s0=await p.evaluate(()=>+document.querySelector('#score').textContent||0);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(60);const s1=await p.evaluate(()=>+document.querySelector('#score').textContent||0);
  if(s1!==s0+1)errs.push('крот '+L+': касание в '+k+' не засчитано ('+s0+' → '+s1+')')}
 await p.evaluate(()=>openGame(games.find(g=>g.id==='simon')));await p.waitForTimeout(300);
 await p.evaluate(()=>{window.__sq=[];const B=[...document.querySelectorAll('.simon button')];new MutationObserver(ms=>ms.forEach(m=>{if(m.target.classList.contains('lit')&&!m.oldValue?.includes('lit'))window.__sq.push(B.indexOf(m.target))})).observe(document.querySelector('.simon'),{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true})});
 await p.click('#stage .row button');await p.waitForFunction(()=>/: 1$/.test(document.querySelector('#stage .status').textContent),null,{timeout:5000});
 const q=await p.evaluate(()=>{const i=window.__sq[0],R=document.querySelectorAll('.simon button')[i].getBoundingClientRect();return[R.left+2,R.top+2]});await p.mouse.click(q[0],q[1]);await p.waitForTimeout(100);
 if(await p.evaluate(()=>document.querySelector('#stage .status').textContent)!==await p.evaluate(()=>ru('Верно!')))errs.push('повтори '+L+': касание в угол кнопки не засчитано');
 console.log('крот и повтори '+L+': касания мимо кнопок — проверено');await ctx.close()}
// Пары, Крестики-нолики, Пятнашки, Выключи свет: касание в промежуток сетки или в скруглённый угол клетки засчитывается ближайшей клетке
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.ttt.mode','"two"')}catch(e){}});const p=await ctx.newPage();const L=vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push('сетка '+L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 const ST={memory:()=>document.querySelectorAll('.memory .open').length,ttt:()=>document.querySelectorAll('.ttt .x,.ttt .o').length,p15:()=>document.querySelector('#score').textContent,lights:()=>document.querySelector('#score').textContent};
 for(const id of ['memory','ttt','p15','lights']){
  for(const k of ['угол клетки','промежуток']){if(id==='p15'&&k==='промежуток')continue;await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(300);
   const pt=await p.evaluate(([id,k])=>{const B=[...document.querySelectorAll('.tiles.'+id+' button')];let i=0;
     if(id==='p15'){const e=B.findIndex(b=>!b.textContent.trim());i=e%4?e-1:e+1}
     const R=B[i].getBoundingClientRect();return k==='угол клетки'?(id==='p15'&&i>B.findIndex(b=>!b.textContent.trim())?[R.right-1.5,R.bottom-1.5]:[R.left+1.5,R.top+1.5]):[R.right+3,R.top+R.height/2]},[id,k]);
   const tgt=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.tagName},pt);
   const s0=await p.evaluate(f=>eval(f)(),ST[id].toString());await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(80);const s1=await p.evaluate(f=>eval(f)(),ST[id].toString());
   if(s0===s1)errs.push(id+' '+L+': касание в '+k+' ('+tgt+') не засчитано')}}
 console.log('сетки клеток '+L+': касания мимо клеток — проверено');await ctx.close()}
// Сапёр: касание в рамку поля или в промежуток между клетками засчитывается ближайшей клетке, долгое касание туда же ставит флажок
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.mines.lv','0')}catch(e){}});const p=await ctx.newPage();const L='сапёр '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='mines')));await p.waitForTimeout(350);
 const c=await p.evaluate(()=>{const G=document.querySelector('.mines').getBoundingClientRect();return[G.left+2,G.top+2,document.elementFromPoint(G.left+2,G.top+2).tagName]});
 await p.mouse.click(c[0],c[1]);await p.waitForTimeout(80);
 if(!await p.evaluate(()=>document.querySelector('.mines button').classList.contains('op')))errs.push(L+': касание в угол рамки ('+c[2]+') не открыло клетку');
 const g=await p.evaluate(()=>{const B=[...document.querySelectorAll('.mines button')],i=B.findIndex((b,k)=>k%9<8&&!b.classList.contains('op'));const R=B[i].getBoundingClientRect(),x=R.right+.5;return{i,x,y:R.top+R.height/2,t:document.elementFromPoint(x,R.top+R.height/2).tagName}});
 await p.mouse.move(g.x,g.y);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(80);
 const f=await p.evaluate(i=>document.querySelectorAll('.mines button')[i].textContent,g.i);if(f!=='⚑')errs.push(L+': долгое касание в промежуток ('+g.t+') не поставило флажок');
 console.log(L+': касания мимо клеток — проверено ('+c[2]+', '+g.t+')');await ctx.close()}
// Морской бой: касание в рамку поля противника или в промежуток засчитывается ближайшей клетке; Заливка: касание клетки поля берёт её цвет, касание между кнопками цвета — ближайшую
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.sea.mode','"ai"')}catch(e){}});const p=await ctx.newPage();const L='морской бой/заливка '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='sea')));await p.waitForTimeout(350);
 // ручная расстановка касанием: призрак корабля (зелёный — встанет, красный — нельзя), ставится при отпускании, палец уведён с поля — отмена
 {await p.evaluate(()=>{[...document.querySelectorAll('#stage button')].find(x=>/Расставить вручную/.test(x.textContent)).click()});await p.waitForTimeout(100);
  const cdp=await ctx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const at=i=>p.evaluate(i=>{const G=document.querySelector('.sea:not(.enemy)');G.scrollIntoView({block:'center'});const g=G.getBoundingClientRect(),r=G.children[i].getBoundingClientRect();return{x:(r.left+r.right)/2,y:(r.top+r.bottom)/2,out:g.top>60?g.top-40:g.bottom+40}},i);
  const cnt=()=>p.evaluate(()=>{const B=[...document.querySelectorAll('.sea:not(.enemy) button')],n=c=>B.filter(e=>e.classList.contains(c)).length;return{ok:n('gok'),bad:n('gbad'),del:n('gdel'),ship:n('ship')}});
  let c=await at(0);await T('touchStart',c.x,c.y);await p.waitForTimeout(60);let h=await cnt();
  if(h.ok!==4)errs.push(L+': касание клетки при расстановке не показало призрак корабля (зелёных '+h.ok+' из 4)');
  await T('touchMove',c.x,c.out);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(100);h=await cnt();
  if(h.ship||h.ok)errs.push(L+': палец уведён с поля, а корабль поставлен или призрак остался');
  c=await at(0);await T('touchStart',c.x,c.y);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(100);
  if((await cnt()).ship!==4)errs.push(L+': отпускание пальца не поставило корабль');
  c=await at(10);await T('touchStart',c.x,c.y);await p.waitForTimeout(60);h=await cnt();
  if(h.bad!==3||h.ok)errs.push(L+': корабль вплотную к другому не показан красным (красных '+h.bad+' из 3)');
  await T('touchEnd');await p.waitForTimeout(100);if((await cnt()).ship!==4)errs.push(L+': корабль вплотную к другому поставлен');
  c=await at(2);await T('touchStart',c.x,c.y);await p.waitForTimeout(60);if((await cnt()).del!==4)errs.push(L+': касание корабля не подсветило, что уберётся');
  await T('touchEnd');await p.waitForTimeout(100);if((await cnt()).ship)errs.push(L+': отпускание на корабле не убрало его');
  await cdp.detach()}
 await p.evaluate(()=>{const B=[...document.querySelectorAll('#stage button')];(B.find(x=>/Случайно/.test(x.textContent))||{click(){}}).click();B.find(x=>/В бой/.test(x.textContent)).click()});await p.waitForTimeout(150);
 const s=await p.evaluate(()=>{const G=document.querySelector('.sea.enemy');G.scrollIntoView({block:'center'});const R=G.getBoundingClientRect();return[R.left+2,R.top+2,document.elementFromPoint(R.left+2,R.top+2).tagName]});
 await p.mouse.click(s[0],s[1]);await p.waitForTimeout(80);
 if(!await p.evaluate(()=>/hit|miss|sunk/.test(document.querySelector('.sea.enemy button').className)))errs.push(L+': касание в угол рамки моря ('+s[2]+') не выстрелило');
 // касание поля противника: прицел (клетка, строка и столбец), выстрел при отпускании, палец уведён с поля — отмена
 {await p.waitForFunction(()=>!document.querySelector('.sea.enemy').classList.contains('locked'),null,{timeout:15000}).catch(()=>{});
  const cdp=await ctx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const fresh=()=>p.evaluate(()=>{const B=[...document.querySelectorAll('.sea.enemy button')],G=document.querySelector('.sea.enemy').getBoundingClientRect();for(const i of [55,44,66,33,77,22,88]){if(!/hit|miss|sunk/.test(B[i].className)){const r=B[i].getBoundingClientRect();return{i,x:(r.left+r.right)/2,y:(r.top+r.bottom)/2,out:G.top>60?G.top-40:G.bottom+40}}}return null});
  const shots=()=>p.evaluate(()=>document.querySelectorAll('.sea.enemy button.hit,.sea.enemy button.miss,.sea.enemy button.sunk').length);
  let f=await fresh(),n0=await shots();await T('touchStart',f.x,f.y);await p.waitForTimeout(60);
  const hl=await p.evaluate(i=>{const B=[...document.querySelectorAll('.sea.enemy button')];return{aim:B.findIndex(e=>e.classList.contains('aim')),xr:B.filter(e=>e.classList.contains('xr')).length}},f.i);
  if(hl.aim!==f.i||hl.xr!==19)errs.push(L+': касание клетки моря не показало прицел (aim '+hl.aim+' из '+f.i+', строка+столбец '+hl.xr+')');
  await T('touchMove',f.x,f.out);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(100);
  if((await shots())!==n0)errs.push(L+': палец уведён с поля моря, а выстрел сделан');
  if(await p.evaluate(()=>document.querySelectorAll('.sea.enemy .aim,.sea.enemy .xr').length))errs.push(L+': подсветка прицела не снялась');
  await T('touchStart',f.x,f.y);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(100);
  if((await shots())===n0)errs.push(L+': отпускание пальца на клетке моря не выстрелило');}
 await p.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='flood'))});await p.waitForTimeout(350);
 const q=await p.evaluate(()=>{const c=document.querySelector('#stage canvas'),R=c.getBoundingClientRect(),h=R.height/14,B=[...document.querySelectorAll('.flood button')];
  const gaps=B.slice(0,5).map(b=>{const r=b.getBoundingClientRect();return[r.right+1.5,(r.top+r.bottom)/2]});return{cx:R.right-h/2,cy:R.bottom-h/2,h,gaps,t:document.elementFromPoint(gaps[0][0],gaps[0][1]).tagName}});
 const sc=()=>p.evaluate(()=>document.querySelector('#score').textContent);
 let m0=await sc();for(let k=0;k<6&&(await sc())===m0;k++){await p.mouse.click(q.cx-k*q.h,q.cy);await p.waitForTimeout(60)}
 if((await sc())===m0)errs.push(L+': касание клетки поля Заливки не сделало ход');
 m0=await sc();for(const [gx,gy] of q.gaps){if((await sc())!==m0)break;await p.mouse.click(gx,gy);await p.waitForTimeout(60)}
 if((await sc())===m0)errs.push(L+': касание между кнопками цвета ('+q.t+') не сделало ход');
 // касание поля: предпросмотр (+N в счёте, клетки подсвечены), ход при отпускании, палец уведён с поля — отмена
 await p.evaluate(()=>{toMenu();openGame(games.find(g=>g.id==='flood'))});await p.waitForTimeout(350);
 {const cdp=await ctx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const R=await p.evaluate(()=>{const r=document.querySelector('#stage canvas').getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height}});
  const px=await p.evaluate(()=>{const c=document.querySelector('#stage canvas'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data,k=c.width/14,col=i=>{const o=(((i/14|0)*k+k/2|0)*c.width+((i%14)*k+k/2|0))*4;return d[o]+','+d[o+1]+','+d[o+2]};
   for(let i=1;i<196;i++)if(col(i)!==col(0))return i;return 1});
  const cx=R.l+((px%14)+.5)*R.w/14,cy=R.t+((px/14|0)+.5)*R.h/14;
  let m0=await sc();await T('touchStart',cx,cy);await p.waitForTimeout(60);let t=await sc();
  if(!/^\+\d+ · /.test(t))errs.push(L+': касание поля Заливки не показало предпросмотр (счёт «'+t+'»)');
  await T('touchMove',cx,R.t>60?R.t-40:R.t+R.h+40);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(80);
  if((await sc())!==m0)errs.push(L+': палец уведён с поля Заливки, а ход сделан ('+(await sc())+')');
  await T('touchStart',cx,cy);await p.waitForTimeout(60);await T('touchEnd');await p.waitForTimeout(80);t=await sc();
  if(t===m0||/\+/.test(t))errs.push(L+': отпускание пальца на поле Заливки не сделало ход ('+t+')');}
 console.log(L+': касания мимо клеток и по полю — проверено ('+s[2]+', '+q.t+')');await ctx.close()}
// «Слова»: касание в промежуток между клавишами (в ряду и между рядами) печатает ближайшую букву
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();const L='слова '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='words')));await p.waitForTimeout(350);
 const pts=await p.evaluate(()=>{const k=[...document.querySelectorAll('.wkr')][0].querySelectorAll('button'),a=k[0].getBoundingClientRect(),b=k[1].getBoundingClientRect(),c=k[2].getBoundingClientRect();
  const P=[[(a.right+b.left)/2,(a.top+a.bottom)/2,k[0].textContent,k[1].textContent],[(c.left+c.right)/2,c.bottom+1.5,k[2].textContent]];return P.map(q=>[...q,document.elementFromPoint(q[0],q[1]).tagName])});
 const typed=()=>p.evaluate(()=>[...document.querySelectorAll('.wdt')].slice(0,5).map(t=>t.textContent.toLowerCase()).join(''));
 for(const [i,q] of pts.entries()){const before=await typed();await p.mouse.click(q[0],q[1]);await p.waitForTimeout(60);const after=await typed();
  if(after.length!==before.length+1)errs.push(L+': касание '+(i?'между рядами клавиш':'между клавишами')+' ('+q[q.length-1]+') ничего не напечатало');}
 console.log(L+': касания между клавишами — проверено ('+pts.map(q=>q[q.length-1]).join(', ')+')');await ctx.close()}
// «Балда»: касание в промежуток сетки выбирает ближайшую клетку, касание между клавишами ставит ближайшую букву
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.bd.mode','"ai"')}catch(e){}});const p=await ctx.newPage();const L='балда '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='balda')));await p.waitForTimeout(400);
 // промежуток между клетками 6 и 7 (второй ряд, над словом) — должна выбраться одна из них
 const g=await p.evaluate(()=>{const c=[...document.querySelectorAll('.bdgrid button')],A=c[6].getBoundingClientRect(),B=c[7].getBoundingClientRect(),x=(A.right+B.left)/2,y=(A.top+A.bottom)/2;return[x,y,document.elementFromPoint(x,y).className]});
 await p.mouse.click(g[0],g[1]);await p.waitForTimeout(80);
 if(!await p.evaluate(()=>!!document.querySelector('.bdgrid button.new')&&!document.querySelector('.bdkb').hidden))errs.push(L+': касание между клетками ('+g[2]+') не выбрало клетку');
 else{const k=await p.evaluate(()=>{const r=document.querySelector('.bdkb .wkr').querySelectorAll('button'),A=r[0].getBoundingClientRect(),B=r[1].getBoundingClientRect(),x=(A.right+B.left)/2,y=(A.top+A.bottom)/2;return[x,y,document.elementFromPoint(x,y).tagName]});
  await p.mouse.click(k[0],k[1]);await p.waitForTimeout(80);
  if(!await p.evaluate(()=>document.querySelector('.bdgrid button.new').textContent.trim().length===1))errs.push(L+': касание между клавишами ('+k[2]+') не поставило букву')}
 console.log(L+': касания между клетками и клавишами — проверено ('+g[2]+')');await ctx.close()}
// Судоку: касание в рамку поля выбирает ближайшую клетку, касание между кнопками цифр ставит ближайшую цифру
for(const vp of [{width:720,height:290},{width:360,height:720}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.sudoku.lv','0')}catch(e){}});const p=await ctx.newPage();const L='судоку '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 await p.evaluate(()=>openGame(games.find(g=>g.id==='sudoku')));await p.waitForTimeout(350);
 // пустая клетка у края поля: касание в рамку снаружи от неё
 const q=await p.evaluate(()=>{const G=document.querySelector('.sudoku'),D=[...G.children],R=G.getBoundingClientRect();
  let i=D.findIndex((d,k)=>!d.classList.contains('fx')&&(k<9||k%9===0||k%9===8||k>71));const r=D[i].getBoundingClientRect();
  const x=i%9===0?R.left+1:i%9===8?R.right-1:(r.left+r.right)/2,y=i%9===0||i%9===8?(r.top+r.bottom)/2:i<9?R.top+1:i>71?R.bottom-1:(r.top+r.bottom)/2;return{i,x,y,t:document.elementFromPoint(x,y).className||document.elementFromPoint(x,y).tagName}});
 await p.mouse.click(q.x,q.y);await p.waitForTimeout(60);
 if(!await p.evaluate(i=>document.querySelector('.sudoku').children[i].classList.contains('sel'),q.i))errs.push(L+': касание в рамку поля ('+q.t+') не выбрало клетку');
 await p.evaluate(i=>document.querySelector('.sudoku').children[i].click(),q.i);
 const g=await p.evaluate(()=>{const B=[...document.querySelectorAll('#stage .pad button')],a=B[2].getBoundingClientRect(),b=B[3].getBoundingClientRect(),x=(a.right+b.left)/2,y=(a.top+a.bottom)/2;return{x,y,t:document.elementFromPoint(x,y).className}});
 await p.mouse.click(g.x,g.y);await p.waitForTimeout(60);
 const v=await p.evaluate(i=>document.querySelector('.sudoku').children[i].textContent,q.i);if(!/^[34]$/.test(v))errs.push(L+': касание между кнопками цифр ('+g.t+') не поставило цифру ('+v+')');
 console.log(L+': касания мимо клеток и кнопок — проверено ('+q.t+', '+g.t+')');await ctx.close()}
// доски 8×8 (Шашки, Реверси, Шахматы) в ландшафте телефона: клетки ≥ 32,5 px на 290 px высоты, доска не заходит под панель слева и не уходит за край окна
for(const vp of [{width:720,height:290},{width:640,height:290},{width:640,height:360}]){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();const L='доски '+vp.width+'×'+vp.height;p.on('pageerror',e=>errs.push(L+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 for(const id of ['checkers','reversi','chess']){await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{const bd=document.querySelector('.board').getBoundingClientRect(),bar=document.querySelector('#view .bar').getBoundingClientRect();
    return{c:document.querySelector('.board button').getBoundingClientRect().width,left:bd.left-bar.right,out:Math.max(bd.bottom-innerHeight,bd.right-innerWidth,Math.max(...[...document.querySelectorAll('#stage *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().right))-innerWidth)}});
  if(r.c<32.5)errs.push(L+' · '+id+': клетки '+r.c.toFixed(1)+' px');if(r.left<0)errs.push(L+' · '+id+': доска заходит под панель на '+(-r.left).toFixed(0)+' px');if(r.out>0)errs.push(L+' · '+id+': доска не помещается в окно');
  console.log(L+' · '+id+': клетки',r.c.toFixed(1),'px')}await ctx.close()}
// «Слова» на узком телефоне (360×720): клавиши экранной клавиатуры не уже 26 px и клавиатура в окне
{const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('слова 360×720: '+e.message));
 await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);await p.evaluate(()=>openGame(games.find(g=>g.id==='words')));await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const k=[...document.querySelectorAll('.btn.wk:not(.wide)')].map(e=>e.getBoundingClientRect());return{w:Math.min(...k.map(q=>q.width)),l:Math.min(...k.map(q=>q.left)),r:Math.max(...k.map(q=>q.right)),sw:document.documentElement.scrollWidth-innerWidth}});
 if(r.w<25.5)errs.push('слова 360×720: клавиши '+r.w.toFixed(1)+' px');if(r.l<0||r.r>360||r.sw>1)errs.push('слова 360×720: клавиатура не помещается в окно');console.log('слова 360×720: клавиши',r.w.toFixed(1),'px');await ctx.close()}
// панель в ландшафте телефона (колонка 50 px): длинный счёт («10 000» фишек в Покере) виден целиком, без многоточия
{const ctx=await b.newContext({viewport:{width:720,height:290},isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"');localStorage.setItem('arc.full','false')}catch(e){}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('счёт 720×290: '+e.message));
 await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);await p.evaluate(()=>{window.__pkFast=1;openGame(games.find(g=>g.id==='poker'))});await p.waitForTimeout(400);
 const cut=await p.evaluate(()=>['10 000','123 456','1 234 567','12 345 678'].filter(v=>{api.score(v);const e=document.querySelector('#score');return e.scrollWidth>e.parentElement.clientWidth+1||e.scrollWidth>e.clientWidth+1}));
 if(cut.length)errs.push('счёт 720×290: обрезается '+cut.join(', '));console.log('счёт 720×290: длинные числа целиком',!cut.length);
 // длинные подписи над числом («Меньше всего выстрелов», «В / Н / П») переносятся по словам и видны целиком, кнопка ⋯ остаётся в окне
 const lab=await p.evaluate(()=>['Мин осталось','Меньше всего выстрелов','Сброшено: белые : чёрные','В / Н / П','Голубые : Розовые','Лучшая серия'].filter(t=>{const e=document.querySelector('#slabel');e.textContent=ru(t);$('#blabel').textContent=ru(t);
   return [e,$('#blabel')].some(e=>e.scrollWidth>e.clientWidth+.5||e.scrollHeight>e.clientHeight+1||e.getBoundingClientRect().right>$('#stagewrap').getBoundingClientRect().left)||$('#more').getBoundingClientRect().bottom>innerHeight}));
 if(lab.length)errs.push('подпись 720×290: обрезается '+lab.join(', '));console.log('подписи 720×290: длинные подписи целиком',!lab.length);
 // кнопки ≡ и ? на столе Покера: касание попадает в кнопку в квадрате ≥ 44 px (поле стола уменьшено zoom)
 const hit=await p.evaluate(()=>[...document.querySelectorAll('.kico')].map(e=>{const r=e.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;return [[0,-22],[0,22],[-22,0],[22,0]].every(([dx,dy])=>document.elementFromPoint(cx+dx,cy+dy)===e)}));
 if(hit.length!==2||!hit.every(Boolean))errs.push('покер 720×290: кнопки ≡/? ловят касание меньше 44 px '+JSON.stringify(hit));console.log('покер 720×290: зона касания ≡/? ≥ 44 px',hit.every(Boolean));await ctx.close()}
// screen.html: показывает размер окна и открывает аркаду в рамке в нужном режиме
{const ctx=await b.newContext({viewport:{width:1366,height:768}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('screen.html: '+e.message));
 await p.goto('file://'+path.resolve(__dirname,'..','screen.html'));await p.waitForTimeout(1200);const vp=(await p.textContent('#vp')).replace(/\s/g,'');const disp=(await p.textContent('#disp')).replace(/\s/g,'');
 await p.click('#tabs .btn:has-text("ландшафт")');await p.waitForTimeout(1200);const fm=await p.frameLocator('#fr').locator('html').getAttribute('data-mode');
 console.log('screen.html: дисплей',disp,'| вкладка',vp,'| рамка Pixel 7 ландшафт в режиме',fm);if(vp!=='1366×768'||!/^\d+×\d+$/.test(disp)||fm!=='phone')errs.push('screen.html: размер или режим предпросмотра неверны');await ctx.close()}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Все игры помещаются в экран');process.exitCode=errs.length?1:0})();
