// Запуск: node служебное/tests/blocks.js — «Блоки»: карман (⇄, клавиша C) откладывает фигуру, второй раз за ту же фигуру не меняет (отложенная фигура бледная, пока карман занят), касание кармана на поле работает.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
const ctx=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
await p.evaluate(()=>openGame(games.find(g=>g.id==='blocks')));await p.waitForTimeout(300);
// карман рисуется на холсте: сравниваем картинку области кармана до и после
const shot=()=>p.$eval('#stage canvas',c=>{const k=c.width/364,x=c.getContext('2d').getImageData(256*k,270*k,100*k,70*k).data;let s=0;for(let i=0;i<x.length;i+=16)s+=x[i]*3+x[i+1]*5+x[i+2]*7;return s});
const e0=await shot();await p.tap('.tpad button:text-is("⇄")');await p.waitForTimeout(150);const e1=await shot();
ok(e1!==e0,'после ⇄ в кармане ничего не появилось');
await p.keyboard.press('KeyC');await p.waitForTimeout(150);ok(await shot()===e1,'карман сработал дважды за одну фигуру');
await p.keyboard.press('Space');await p.waitForTimeout(150);const e3=await shot();ok(e3!==e1,'после падения фигуры карман снова не доступен (фигура в кармане осталась бледной)');
const bb=await p.$eval('#stage canvas',c=>{const r=c.getBoundingClientRect();return[r.x+r.width*290/364,r.y+r.height*290/480]});await p.touchscreen.tap(bb[0],bb[1]);await p.waitForTimeout(150);
ok(await shot()!==e3,'касание кармана на поле не сработало');
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Блоки: карман работает');process.exitCode=errs.length?1:0})();
