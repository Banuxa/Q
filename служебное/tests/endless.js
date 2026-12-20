// Запуск: node служебное/tests/endless.js — бесконечные игры v0.27: Башня, Зигзаг, Колбы, Цветные линии, Три в ряд, Падающие числа, Шарики, Переход, Нарезка.
// Каждую игру играем по-настоящему (касания, свайпы, клавиатура) и проверяем правила: очки, слияния, исчезающие линии, сохранение партии, конец игры.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
const open=async id=>{await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(300)};
const dbg=()=>p.evaluate(()=>{const d=cur.dbg();return JSON.parse(JSON.stringify(d,(k,v)=>typeof v==='function'?undefined:v))});
const rect=()=>p.$eval('#stage canvas',c=>{const r=c.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}});
const at=async(W,H,lx,ly)=>{const r=await rect();return{x:r.x+lx*r.w/W,y:r.y+ly*r.h/H}};
const tap=async(W,H,lx,ly)=>{const q=await at(W,H,lx,ly);await p.mouse.click(q.x,q.y)};
const drag=async(W,H,pts,steps=8)=>{let q=await at(W,H,...pts[0]);await p.mouse.move(q.x,q.y);await p.mouse.down();for(let k=1;k<pts.length;k++){const a0=pts[k-1],a1=pts[k];for(let i=1;i<=steps;i++){q=await at(W,H,a0[0]+(a1[0]-a0[0])*i/steps,a0[1]+(a1[1]-a0[1])*i/steps);await p.mouse.move(q.x,q.y)}}await p.mouse.up()};
const score=async()=>+(await p.textContent('#score'));

// Башня: пять точных попаданий подряд — высота 5, ширина не уменьшилась (после трёх точных — шире)
{await open('stack');await tap(360,560,180,300);const w0=(await dbg()).top.w;
 // ждём точного положения прямо в странице (кадр за кадром), иначе задержка теста даёт промах
 await p.evaluate(()=>new Promise(res=>{let n=0;const f=()=>{const d=cur.dbg();if(d.mv&&Math.abs(d.mv.x-d.top.x)<=3){cur.dbgDrop();n++}if(n>=5||d.dead)return res();requestAnimationFrame(f)};f()}));
 const d=await dbg();ok(d.score===5&&!d.dead&&d.top.w>=w0,'Башня: точные попадания '+JSON.stringify({s:d.score,w:d.top.w,w0}));
 // промах мимо башни — конец
 for(let t=0;t<400;t++){const e=await dbg();if(e.mv&&(e.mv.x+e.mv.w<e.top.x-4||e.mv.x>e.top.x+e.top.w+4)){await p.keyboard.press('Space');break}await p.waitForTimeout(8)}
 await p.waitForTimeout(1000);ok(await p.isVisible('#ov'),'Башня: промах не закончил игру');console.log('Башня: высота',d.score)}

// Зигзаг: автопилот поворачивает перед каждым углом — 25 клеток без падения
{await open('zigzag');await p.keyboard.press('Space');
 // автопилот в странице: поворот, когда шарик прошёл центр угловой клетки, а клетки впереди нет
 const d=await p.evaluate(()=>new Promise(res=>{const f=()=>{const d=cur.dbg();if(d.dead||d.score>=25)return res({score:d.score,dead:d.dead});
   const i=Math.round(d.u),j=Math.round(d.v);if(d.dir?(d.v>=j&&!d.has(i,j+1)):(d.u>=i&&!d.has(i+1,j)))cur.dbgTurn();requestAnimationFrame(f)};f()}));
 ok(d.score>=25&&!d.dead,'Зигзаг: автопилот '+JSON.stringify(d));console.log('Зигзаг: клеток',d.score)}

// Колбы: почти решённый уровень — последний ход завершает его, открывается уровень 2; отмена хода
{const t=[[0,0,0,1],[1,1,1],[2,2,2,2],[0],[]];await p.evaluate(t=>store.set('srt.save',{lvl:1,t,start:t,hist:[],extra:false}),t);await open('sort');
 // колбы в один ряд: тап по низу колбы i (раскладка — из игры; в высоком портрете поле 360×540)
 const L0=(await dbg()).L,H0=(await dbg()).H;ok(H0===540,'Колбы: в портрете 360×720 поле не выше '+H0);
 const tc=i=>tap(360,H0,L0[i].x+L0[i].w/2,L0[i].y+L0[i].h-20);
 await tc(0);await tc(4);let d=await dbg();ok(d.S.t[4].join()==='1'&&d.S.t[0].join()==='0,0,0','Колбы: ход '+JSON.stringify(d.S.t));
 await p.click('#stage button:has-text("↶ Отменить ход")');d=await dbg();ok(d.S.t[0].join()==='0,0,0,1','Колбы: отмена');
 await tc(0);await tc(1);await tc(3);await tc(0);await p.waitForTimeout(1500);
 d=await dbg();ok(d.S.lvl===2,'Колбы: уровень не пройден '+JSON.stringify(d.S.lvl));ok((await score())===2,'Колбы: уровень на панели');
 await p.click('#stage button:has-text("＋ Колба")');d=await dbg();ok(d.S.extra&&d.S.t.filter(x=>!x.length).length===3,'Колбы: + колба');console.log('Колбы: уровень',d.S.lvl,'колб',d.S.t.length)}
// Колбы: 12 колб в два ряда целиком на поле (раньше низ второго ряда уходил за край); касание колбы нижнего ряда выбирает её
{const t=[];for(let k=0;k<10;k++)t.push([k,(k+1)%10,k,(k+2)%10]);t.push([],[]);await p.evaluate(t=>store.set('srt.save',{lvl:8,t,start:t,hist:[],extra:false}),t);await open('sort');
 let d=await dbg();ok(d.L.length===12&&d.L.every(b=>b.y>=20&&b.y+b.h<=d.H),'Колбы: два ряда не помещаются '+JSON.stringify(d.L.map(b=>[Math.round(b.y),Math.round(b.y+b.h)])));
 ok(d.L[0].y+d.L[0].h<d.L[6].y,'Колбы: ряды налезают');
 const b7=d.L[7];await tap(360,d.H,b7.x+b7.w/2,b7.y+b7.h-10);d=await dbg();ok(d.sel===7,'Колбы: касание низа колбы во втором ряду '+d.sel);
 await tap(360,d.H,d.L[1].x+d.L[1].w/2,d.L[1].y+d.L[1].h+d.L[1].hb-3);d=await dbg();ok(d.sel===1||d.sel===-1&&d.S.hist.length===0,'Колбы: касание под колбой первого ряда '+d.sel)}

// Цветные линии: четыре в ряд + пятый шарик подкатывается → линия исчезает, +10
{const g=Array(81).fill(0);for(let q=0;q<4;q++)g[q]=1;g[40]=1;g[80]=2;await p.evaluate(g=>store.set('ln.save',{g,nx:[3,3,3],s:0}),g);await open('lines');
 const cell=i=>[9+(i%9)*38+19,58+Math.floor(i/9)*38+19];await tap(360,58+9*38+10,...cell(40));
 {const d=await p.evaluate(()=>cur.dbg());ok(d.sel===40&&d.reach===81-6,'Цветные линии: не подсвечены доступные клетки '+JSON.stringify(d))}
 await tap(360,58+9*38+10,...cell(40));ok((await p.evaluate(()=>cur.dbg())).sel===-1,'Цветные линии: повторное касание не снимает выбор');
 await tap(360,58+9*38+10,...cell(40));await tap(360,58+9*38+10,...cell(4));await p.waitForTimeout(800);
 const s=await p.evaluate(()=>store.get('ln.save'));ok(s.s===10&&s.g.slice(0,5).every(v=>!v),'Цветные линии: линия не исчезла '+JSON.stringify({s:s.s,row:s.g.slice(0,9)}));
 // путь закрыт — шарик не идёт
 const g2=Array(81).fill(3);g2[0]=1;g2[80]=0;g2[79]=0;await p.evaluate(g=>store.set('ln.save',{g,nx:[3,3,3],s:5}),g2);await open('lines');await tap(360,58+9*38+10,...cell(0));await tap(360,58+9*38+10,...cell(80));ok((await p.evaluate(()=>cur.dbg())).bad===80,'Цветные линии: недоступная клетка не вспыхнула');await p.waitForTimeout(500);
 ok((await p.evaluate(()=>store.get('ln.save'))).g[0]===1,'Цветные линии: шарик прошёл сквозь другие');console.log('Цветные линии: очки',s.s)}

// Три в ряд: свайп по найденному ходу даёт очки; партия сохраняется
{await p.evaluate(()=>store.set('m3.save',null));await open('match3');let d=await dbg();const [i,j]=d.move,cc=k=>[d.GX+(k%d.N)*d.CS+d.CS/2,d.GY+Math.floor(k/d.N)*d.CS+d.CS/2];
 await drag(d.W,d.H,[cc(i),cc(j)],6);await p.waitForTimeout(2500);const s=await score();ok(s>=30,'Три в ряд: очков '+s);
 await open('match3');ok((await score())===s,'Три в ряд: партия не сохранилась');
 console.log('Три в ряд: очки',s)}

// Падающие числа: 2 на 2 → 4, затем 4 рядом → 8
{const g=Array(35).fill(0);g[30]=2;g[31]=4;await p.evaluate(g=>store.set('mg.save',{g,s:0,n:[2,2]}),g);await open('merge');
 await tap(360,70+7*64+12,20+32,300);await p.waitForTimeout(200);let s=await p.evaluate(()=>store.get('mg.save'));
 ok(s.g[30]===8&&!s.g[31]&&!s.g[25]&&s.s===12,'Падающие числа: слияние '+JSON.stringify({b:s.g.slice(25,35),s:s.s}));
 const full=Array(35).fill(0).map((_,i)=>[2,4][(i+Math.floor(i/5))%2]*(1+Math.floor(i/5)));await p.evaluate(g=>store.set('mg.save',{g,s:7,n:[64,64]}),full);await open('merge');await p.waitForTimeout(800);
 ok(await p.isVisible('#ov')&&!(await p.evaluate(()=>store.get('mg.save',null))),'Падающие числа: заполненные столбцы не закончили игру');console.log('Падающие числа: после слияния',s.g[30])}

// Шарики: выстрелы (касание с прицелом и клавиатура), каждые 6 выстрелов — новый ряд
{await open('bubbles');let d=await dbg();const rows0=d.rows;
 for(let k=0;k<3;k++){await drag(d.W,d.H,[[d.W/2,d.H-120],[d.W/2+(k-1)*60,200]],4);await p.waitForTimeout(700)}
 for(let k=0;k<3;k++){await p.keyboard.press('Space');await p.waitForTimeout(700)}
 d=await dbg();ok(d.shots===6,'Шарики: выстрелов '+d.shots);console.log('Шарики: выстрелов',d.shots,'очки',d.score,'рядов',rows0,'→',d.rows)}

// Переход: касание — прыжок вперёд, свайп — в сторону
{await open('cross');let d=await dbg();await tap(d.W,d.H,180,300);await p.waitForTimeout(250);await tap(d.W,d.H,180,300);await p.waitForTimeout(250);
 d=await dbg();ok(d.r===2&&d.score===2,'Переход: прыжки вперёд '+JSON.stringify(d));
 await drag(d.W,d.H,[[150,300],[60,300]],5);await p.waitForTimeout(250);const d2=await dbg();ok(d2.col===d.col-1,'Переход: свайп влево '+d.col+'→'+d2.col);
 await p.tap('.tpad button:text-is("▶")');await p.waitForTimeout(250);ok((await dbg()).col===d.col,'Переход: кнопка ▶');console.log('Переход: ряд',d.r)}

// Нарезка: взмах через летящий плод разрезает его (плод летит в основном вверх-вниз — режем вдоль его пути)
{await open('slice');await drag(360,560,[[20,520],[40,520]],2);let cutN=0;
 for(let t=0;t<200&&cutN<3;t++){const d=await dbg();const o=d.obs.find(o=>!o.bomb&&o.y<460&&o.y>80);if(o){await drag(360,560,[[o.x,Math.max(5,o.y-170)],[o.x,Math.min(555,o.y+170)]],10);cutN++}await p.waitForTimeout(40)}
 const d=await dbg();ok(d.score>=1,'Нарезка: ничего не разрезано '+JSON.stringify({s:d.score,cut:cutN}));console.log('Нарезка: разрезано',d.score)}

// Колбы в ландшафте телефона 720×290: 12 колб — один ряд, поле шире, колбы крупнее, касание колбы работает
{const c2=await b.newContext({viewport:{width:720,height:290},isMobile:true,hasTouch:true});await c2.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
 const q=await c2.newPage();q.on('pageerror',e=>errs.push('ландшафт: '+e.message));await q.goto(PAGE);await q.waitForFunction(()=>window.__ready);
 await q.evaluate(()=>{const t=[];for(let k=0;k<10;k++)t.push([k,(k+1)%10,k,(k+2)%10]);t.push([],[]);store.set('srt.save',{lvl:8,t,start:t,hist:[],extra:false});openGame(games.find(g=>g.id==='sort'))});await q.waitForTimeout(400);
 const r=await q.evaluate(()=>{const c=document.querySelector('#stage canvas').getBoundingClientRect(),d=cur.dbg();return{L:d.L,W:d.W,H:d.H,cw:c.width,ch:c.height,cx:c.x,cy:c.y,vh:innerHeight}});
 ok(r.L.every(o=>o.y===r.L[0].y&&o.y>=20&&o.y+o.h<=r.H),'Колбы ландшафт: не один ряд '+JSON.stringify(r.L.map(o=>Math.round(o.y))));
 const tw=r.L[0].w*r.cw/r.W;ok(tw>=30,'Колбы ландшафт: колбы мелкие '+tw.toFixed(1));ok(r.cy+r.ch<=r.vh,'Колбы ландшафт: поле за краем');
 const b5=r.L[5];await q.mouse.click(r.cx+(b5.x+b5.w/2)*r.cw/r.W,r.cy+(b5.y+b5.h-15)*r.ch/r.H);ok((await q.evaluate(()=>cur.dbg().sel))===5,'Колбы ландшафт: касание колбы');
 await c2.close();console.log('Колбы ландшафт: ширина колбы',tw.toFixed(1),'px')}

await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Бесконечные игры: всё в порядке');process.exitCode=errs.length?1:0})();
