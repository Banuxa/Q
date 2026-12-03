// Запуск: node tests/smoke.js (нужен Playwright: require('playwright'))
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:768},hasTouch:true});await ctx.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(PAGE);
const n=await p.$$eval(".ph-app",c=>c.length);
const hold=async(sel,ms)=>{await p.dispatchEvent(sel,'pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true});await p.waitForTimeout(ms);await p.dispatchEvent(sel,'pointerup',{pointerId:1,pointerType:'touch'});};
for(let i=0;i<n;i++){if((await p.textContent(`.ph-app >> nth=${i}`)).includes('Freedoom'))continue;await p.tap(`.ph-app >> nth=${i}`);await p.waitForTimeout(100);const name=await p.textContent('#gname');
 const padBtns=await p.$$('.tpad button');
 for(let k=0;k<12;k++){ if(padBtns.length&&await p.isHidden('#ov')){await padBtns[k%padBtns.length].tap()} const t=await p.$('#stage canvas, #stage .tiles button, #stage .c4 button, #stage .mines button, #stage .simon button, #stage .mole button, #stage .sudoku div, #stage .flood button, #stage .g2048, #stage .rvb button.tg');
   if(t&&await p.isHidden('#ov')){const bb=await t.boundingBox();if(bb)await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2)} await p.waitForTimeout(60)}
 if(name==='Сапёр'){await hold('#stage .mines button:nth-child(81)',600);console.log('  long-press flag:',JSON.stringify(await p.textContent('#stage .mines button:nth-child(81)')))}
 if(name==='Метеориты'){await hold('.tpad button:nth-child(3)',400)}
 if(name==='Реверси'){await p.waitForTimeout(700);const n=await p.$$eval('.rvb .rv',x=>x.length);console.log('  reversi pieces after moves:',n);if(n<6)errs.push('reversi: ходы не сделаны')}
 if(name==='Нарды'){await p.waitForTimeout(1500);const d=await p.evaluate(()=>cur.dbg());console.log('  nardy:',d.phase,'turn',d.turn,'white off',d.w,'black head',d.p.split(',')[12]);
   for(let t=0;t<60;t++){const s=await p.evaluate(()=>cur.dbg());if(!s.mine){await p.waitForTimeout(300);continue}if(s.phase==='roll'){await p.tap('#stage .row .btn:has-text("Бросить")');continue}
     const o=s.legal[0];const bb=await (await p.$('#stage canvas')).boundingBox();const tp=q=>p.touchscreen.tap(bb.x+q.x*bb.width/s.W,bb.y+q.y*bb.height/s.H);await tp(o.from);await tp(o.to);await p.waitForTimeout(30)}
   const e=await p.evaluate(()=>cur.dbg());console.log('  nardy after play: board',e.p);if(e.p==='15,0,0,0,0,0,0,0,0,0,0,0,-15,0,0,0,0,0,0,0,0,0,0,0')errs.push('nardy: ходы не сделаны')}
 if(name==='Гомоку'){await p.waitForTimeout(500);const n=(await p.evaluate(()=>cur.dbg().b)).replace(/0/g,'').length;console.log('  gomoku stones:',n);if(n<2)errs.push('gomoku: камни не ставятся')}
 console.log(i,name,'pad',padBtns.length,'errors',errs.length);
 if(await p.isVisible('#ov'))await p.tap('#ovm');else await p.tap('#back');}
console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Все игры открываются без ошибок');await b.close();process.exitCode=errs.length?1:0})();
