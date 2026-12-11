// Запуск: node служебное/tests/mosaic.js — «Мозаика»: фигура ставится перетаскиванием и с клавиатуры, полный ряд исчезает и даёт очки,
// партия сохраняется и продолжается, «Ещё раз» начинает заново, когда фигуры некуда ставить — конец игры; лоток справа в ландшафте телефона.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
for(const [label,vp] of [['телефон 360×720',{width:360,height:720}],['телефон 720×290',{width:720,height:290}]]){
 const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+': '+e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
 const open=()=>p.evaluate(()=>openGame(games.find(g=>g.id==='mosaic')));
 await open();await p.waitForTimeout(300);
 const land=vp.width>vp.height;const ar=await p.$eval('#stage canvas',c=>{const r=c.getBoundingClientRect();return r.width/r.height});const cw=ar>1?560:360;
 ok(land?ar>1.4:ar<0.8,label+': раскладка лотка не та (пропорции холста '+ar.toFixed(2)+')');
 // перетаскивание первой фигуры на поле мышью
 const bb=await p.$eval('#stage canvas',c=>{const r=c.getBoundingClientRect();return{x:r.x,y:r.y,k:r.width/(r.width>r.height?560:360)}});
 const sl=land?{x:456,y:4+344/6}:{x:60,y:438},to={x:140,y:land?240:330};
 await p.mouse.move(bb.x+sl.x*bb.k,bb.y+sl.y*bb.k);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move(bb.x+(sl.x+(to.x-sl.x)*i/12)*bb.k,bb.y+(sl.y+(to.y-sl.y)*i/12)*bb.k);await p.mouse.up();await p.waitForTimeout(200);
 const s1=await p.evaluate(()=>store.get('mz.save'));ok(s1&&s1.s>0&&s1.g.some(v=>v)&&!s1.t[0],label+': фигура не встала перетаскиванием '+JSON.stringify(s1&&{s:s1.s,t:s1.t}));
 // ряд из 7 клеток + квадратик 1×1 с клавиатуры → ряд исчезает, +11 очков
 const g=Array(64).fill(0);for(let q=0;q<7;q++)g[q]=1;g[63]=1;
 await p.evaluate(g=>store.set('mz.save',{g,t:[{k:0,col:1},null,{k:9,col:2}],s:100,c:0}),g);await open();await p.waitForTimeout(200);
 await p.keyboard.press('Digit1');for(let i=0;i<3;i++)await p.keyboard.press('ArrowUp');for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(200);
 const s2=await p.evaluate(()=>store.get('mz.save'));ok(s2.s===111&&s2.g.filter(v=>v).length===1,label+': ряд не убрался или очки неверны: '+s2.s);
 ok((await p.textContent('#score'))==='111',label+': счёт на панели');
 // продолжение партии и «Ещё раз»
 await open();await p.waitForTimeout(200);ok((await p.textContent('#score'))==='111',label+': партия не продолжилась');
 await p.evaluate(()=>{againReq=true;openGame(cur)});await p.waitForTimeout(200);ok((await p.textContent('#score'))==='0',label+': «Ещё раз» не начал заново');
 // конец игры: свободна одна клетка, а в лотке квадрат 2×2
 const full=Array(64).fill(3);full[10]=0;await p.evaluate(g=>store.set('mz.save',{g,t:[{k:9,col:0},null,null],s:50,c:0}),full);await open();await p.waitForTimeout(900);
 ok(await p.isVisible('#ov')&&/Ходов больше нет|Ходів більше немає/.test(await p.textContent('#ovt')),label+': нет конца игры');ok(!(await p.evaluate(()=>store.get('mz.save',null))),label+': сохранение не стёрто после конца');
 console.log(label+': ширина холста',cw,'· очки после ряда',s2.s);await ctx.close()}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Мозаика: всё в порядке');process.exitCode=errs.length?1:0})();
