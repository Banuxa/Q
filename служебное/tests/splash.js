// Запуск: node служебное/tests/splash.js — заставка: логотип и автор → напоминание про обновления → меню; касание пропускает
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const fail=m=>{errs.push(m);console.log('  ОШИБКА:',m)};
const open=async(q,vp)=>{const ctx=await b.newContext({viewport:vp||{width:1366,height:768},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>fail(e.message));await p.goto(PAGE+q);return p};
// 1. обычное открытие под автотестом — заставки нет (чтобы не мешать остальным тестам)
let p=await open('');if(await p.$('#splash'))fail('заставка показана под автотестом');
// 2. полный показ сам по себе
for(const vp of [{width:1366,height:768},{width:360,height:720},{width:720,height:290}]){
  p=await open('?splash=1',vp);const t0=Date.now();
  const word=await p.evaluate(()=>[...document.querySelectorAll('.sp-word span')].map(e=>e.textContent).join('')),by=await p.textContent('.sp-by');
  if(word!=='ARCADE')fail('логотип: '+word);
  const ver=await p.evaluate(()=>window.ARC_VER),vt=await p.textContent('.sp-ver'),beta=await p.textContent('.sp-beta');
  if(!/^\d+\.\d+\.\d+$/.test(ver||''))fail('нет версии ARC_VER: '+ver);if(!vt.includes(ver))fail('на заставке нет версии: '+vt);if(beta!=='БЕТА')fail('нет пометки бета: '+beta);if(!/Created by\s*BenClod/.test(by))fail('подпись: '+by);
  await p.waitForTimeout(1600);const bb=await p.locator('.sp-word').boundingBox();
  if(!bb||bb.x<0||bb.x+bb.width>vp.width)fail('логотип не помещается в '+vp.width+'×'+vp.height+': '+JSON.stringify(bb));
  await p.waitForSelector('#splash.sp-2',{timeout:6500});const msg=await p.textContent('.sp-msg');
  if(!/проверять обновления/.test(msg))fail('текст: '+msg);if(!msg.includes(ver))fail('во втором экране нет версии: '+msg);
  const bt=await p.locator('.sp-beta').boundingBox();if(!bt||bt.x<0||bt.x+bt.width>vp.width||bt.y<0)fail('метка БЕТА за краем: '+JSON.stringify(bt));
  await p.waitForSelector('#splash',{state:'detached',timeout:6000});
  const dt=(Date.now()-t0)/1000;if(dt<8)fail('заставка слишком короткая: '+dt.toFixed(1)+' с');
  const home=await p.evaluate(()=>!document.querySelector('#desk').hidden||!document.querySelector('#phome').hidden);
  const tag=await p.evaluate(()=>[...document.querySelectorAll('.ver-tag .js-ver')].map(e=>e.textContent));if(!tag.length||tag.some(t=>t!==ver))fail('версия в меню: '+tag);
  if(!home)fail('после заставки нет меню');
  console.log(`${vp.width}×${vp.height}: заставка шла ${((Date.now()-t0)/1000).toFixed(1)} с, логотип ${Math.round(bb.width)}×${Math.round(bb.height)}, меню открыто: ${home}`);
}
// 3. касание пропускает
p=await open('?splash=1',{width:360,height:720});await p.waitForTimeout(300);
await p.touchscreen.tap(180,360);await p.waitForTimeout(800);if(await p.$('#splash.sp-2'))fail('первый экран пропустился касанием');
await p.waitForSelector('#splash.sp-2',{timeout:6000});
await p.touchscreen.tap(180,360);await p.waitForSelector('#splash',{state:'detached',timeout:1500}).catch(()=>fail('второе касание не закрыло заставку'));
console.log('пропуск касанием: ок');
// 4. телефон: первое касание разворачивает во весь экран (браузер разрешает только после действия пользователя)
const fsOn=await p.evaluate(()=>!!document.fullscreenElement);if(!fsOn)fail('после касания на телефоне нет полного экрана');
console.log('весь экран после первого касания:',fsOn);
await b.close();console.log(errs.length?'Есть ошибки: '+errs.length:'Заставка работает');process.exit(errs.length?1:0)})();
