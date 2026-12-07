// Запуск: node служебное/tests/layout.js — каждая игра помещается в экран монитора (1366×768) и телефона (Pixel 7 и 360×720, портрет и ландшафт):
// поле и кнопки не уходят за нижний край и под панель задач, нет горизонтальной прокрутки, кнопки панели телефона не меньше 44 px.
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
      const bottom=m==='monitor'?view.bottom:st.bottom,small=m==='phone'?[...document.querySelectorAll('#view .bar .btn')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.width<44||q.height<44)}).map(e=>e.title||e.textContent):[];
      return{over:Math.round(bottom-(vh-tb)),h:document.documentElement.scrollWidth>innerWidth+1,small}},mode);
    // карточные столы (Косынка, Паук) подгоняются сами и могут выступать на пару пикселей
    const tol=['klondike','spider'].includes(id)?8:2;const pr=[];
    if(r.over>tol)pr.push('уходит за низ экрана на '+r.over+' px');if(r.h)pr.push('горизонтальная прокрутка');if(r.small.length)pr.push('мелкие кнопки: '+r.small.join(', '));
    if(pr.length){bad++;errs.push(label+' · '+id+': '+pr.join('; '))}}
  // домашний экран / рабочий стол после всех игр: длинный список «Продолжить» не должен расширять страницу
  {const w=await p.evaluate(()=>{toMenu();return document.documentElement.scrollWidth-innerWidth});if(w>1)errs.push(label+' · домашний экран шире окна на '+w+' px')}
  console.log(label+': проверено игр',ids.length,'· с проблемами',bad);await ctx.close()}
// screen.html: показывает размер окна и открывает аркаду в рамке в нужном режиме
{const ctx=await b.newContext({viewport:{width:1366,height:768}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('screen.html: '+e.message));
 await p.goto('file://'+path.resolve(__dirname,'..','screen.html'));await p.waitForTimeout(1200);const vp=(await p.textContent('#vp')).replace(/\s/g,'');const disp=(await p.textContent('#disp')).replace(/\s/g,'');
 await p.click('#tabs .btn:has-text("ландшафт")');await p.waitForTimeout(1200);const fm=await p.frameLocator('#fr').locator('html').getAttribute('data-mode');
 console.log('screen.html: дисплей',disp,'| вкладка',vp,'| рамка Pixel 7 ландшафт в режиме',fm);if(vp!=='1366×768'||!/^\d+×\d+$/.test(disp)||fm!=='phone')errs.push('screen.html: размер или режим предпросмотра неверны');await ctx.close()}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Все игры помещаются в экран');process.exitCode=errs.length?1:0})();
