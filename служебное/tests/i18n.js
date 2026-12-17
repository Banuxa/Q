// Запуск: node служебное/tests/i18n.js — украинский язык: переключатель РУС/УКР работает, в меню и во всех играх
// (текст страницы, подсказки и надписи на canvas) не остаётся русских букв ы, э, ъ, ё. Нашлась — добавь строку в словарь UK.
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
// одиночная буква (клетки «Балды» и «Слов») не считается непереведённой, даже если такой ключ есть в UK («Г» у Точек)
const RU=/[ыэъёЫЭЪЁ]/;let total=0;
(async()=>{const b=await chromium.launch();const errs=[],bad=new Map();
const note=(where,t,known)=>{t=t.trim().replace(/\s+/g,' ');total++;if((RU.test(t)||known)&&!bad.has(t))bad.set(t,where)};
for(const mode of ['monitor','phone']){
  const ctx=await b.newContext(mode==='phone'?{viewport:{width:412,height:839},hasTouch:true,isMobile:true}:{viewport:{width:1366,height:768},hasTouch:true});
  await ctx.addInitScript(m=>{try{localStorage.setItem('arc.mode',JSON.stringify(m));if(!localStorage.getItem('arc.lang'))localStorage.setItem('arc.lang','"ru"')}catch(e){}
    window.__cv=new Set();const P=CanvasRenderingContext2D.prototype,f=P.fillText,s=P.strokeText;
    P.fillText=function(t,...r){window.__cv.add(String(t));return f.call(this,t,...r)};P.strokeText=function(t,...r){window.__cv.add(String(t));return s.call(this,t,...r)}},mode);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(mode+': '+e.message));
  await p.goto(PAGE);
  if(await p.evaluate(()=>LANG)!=='ru')errs.push('по умолчанию язык не русский');
  // переключаем язык кнопкой
  if(mode==='phone'){await p.tap('#phMenuBtn');await p.waitForTimeout(500);await Promise.all([p.waitForEvent('load'),p.tap('#shLang')])}
  else{await p.click('#tbStart');await p.waitForTimeout(300);await Promise.all([p.waitForEvent('load'),p.click('#smLang')])}
  await p.waitForFunction(()=>window.__ready&&window.LANG==='uk',null,{timeout:15000}).catch(()=>{});
  if(await p.evaluate(()=>window.LANG)!=='uk'){errs.push(mode+': язык не переключился ('+p.url()+' '+await p.evaluate(()=>localStorage.getItem('arc.lang')+' '+sessionStorage.getItem('arc.relang')+' '+document.readyState+' '+(document.querySelector('#phsheet')||{}).hidden)+')');await ctx.close();continue}
  const scan=async where=>{const r=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
      while((n=w.nextNode())){if(n.nodeType===3){const e=n.parentElement;if(e&&!/^(SCRIPT|STYLE)$/.test(e.tagName))o.push(n.nodeValue)}else for(const a of ['title','placeholder','aria-label'])if(n.getAttribute(a))o.push(n.getAttribute(a))}
      o.push(...window.__cv);window.__cv.clear();o.push(document.title);return o.map(t=>[t,t.trim().length>1&&i18nHas(t.trim())])});r.forEach(([t,k])=>note(mode+' · '+where,t,k))};
  await scan('главный экран');
  if(mode==='phone'){await p.tap('#phMenuBtn');await scan('быстрые настройки');await p.tap('#shClose')}else{await p.click('#tbStart');await scan('Пуск');await p.click('#tbStart')}
  await p.evaluate(()=>showNet());await scan('игра по сети');
  const ids=await p.evaluate(()=>games.filter(g=>!/Freedoom/.test(g.name)).map(g=>g.id));
  for(const id of ids){await p.evaluate(id=>openGame(games.find(g=>g.id===id)),id);await p.waitForTimeout(150);
    const t=await p.$('#stage canvas, #stage button');
    for(let k=0;k<6;k++){if(t&&await p.isHidden('#ov')){const bb=await t.boundingBox().catch(()=>null);if(bb)await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2).catch(()=>{})}await p.waitForTimeout(80)}
    if(mode==='phone'&&await p.isVisible('#more')){await p.tap('#more').catch(()=>{});await scan(id);await p.tap('#more').catch(()=>{})}else await scan(id)}
  await ctx.close()}
await b.close();
for(const [t,w] of bad)console.log('  русский текст ['+w+']: '+t.slice(0,160));
errs.forEach(e=>console.log('ОШИБКА',e));
if(bad.size||errs.length){console.log('Найдено русских строк:',bad.size);process.exit(1)}
console.log('Украинский: все экраны и игры переведены, проверено строк:',total);})();
