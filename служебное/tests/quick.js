// Запуск: node служебное/tests/quick.js [id …] — быстрая проверка (десятки секунд) только изменённых игр.
// Без аргументов берёт игры, чьи строки в Game.html отличаются от origin/main (git diff); если изменена оболочка — ещё меню рабочего стола и телефона и пять случайных игр.
// Каждую игру: открыть на мониторе 1366×768, телефоне 360×720 и 720×290, потыкать в поле и экранные кнопки, «Заново» — без ошибок, поле не шире экрана.
// Перед заливкой большой правки всё равно запускай полный набор (smoke, i18n, layout и тест самой игры).
const path=require('path'),fs=require('fs'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'..','..'),FILE=path.join(ROOT,'Game.html'),PAGE='file://'+FILE;
const {chromium}=require('playwright');
function changed(){
  const src=fs.readFileSync(FILE,'utf8').split('\n'),blocks=[];
  src.forEach((l,i)=>{const m=/^reg\(\{id:'([^']+)'/.exec(l);if(m)blocks.push([i+1,m[1]])});
  let diff='';
  try{diff=cp.execSync('git diff -U0 origin/main -- Game.html',{cwd:ROOT,encoding:'utf8',maxBuffer:1<<26})}catch(e){console.log('  git diff не сработал:',e.message.split('\n')[0])}
  const ids=new Set();let shell=false;const first=blocks.length?blocks[0][0]:1e9;
  for(const m of diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)){
    const a=+m[1],n=m[2]==null?1:+m[2];
    for(let l=a;l<a+Math.max(1,n);l++){
      if(l<first){shell=true;continue}
      let id=null;for(const [s,g] of blocks){if(s<=l)id=g;else break}
      if(id)ids.add(id)}}
  return{ids:[...ids],shell}}
(async()=>{
  let ids=process.argv.slice(2),shell=false;
  if(!ids.length){const c=changed();ids=c.ids;shell=c.shell}
  if(!ids.length&&!shell){console.log('Изменённых игр нет');return}
  const b=await chromium.launch();const errs=[];
  const ctxs=[['монитор',{viewport:{width:1366,height:768},hasTouch:true},'monitor'],
    ['телефон 360×720',{viewport:{width:360,height:720},isMobile:true,hasTouch:true},'phone'],
    ['телефон 720×290',{viewport:{width:720,height:290},isMobile:true,hasTouch:true},'phone']];
  for(const [nm,opt,mode] of ctxs){
    const ctx=await b.newContext(opt);
    await ctx.addInitScript(m=>{try{localStorage.setItem('arc.mode',JSON.stringify(m))}catch(e){}},mode);
    const p=await ctx.newPage();
    p.on('pageerror',e=>errs.push(nm+': '+e.message));
    p.on('console',m=>{if(m.type()==='error'&&!/^\[Intervention\]|^Ignored attempt to cancel/.test(m.text()))errs.push(nm+': '+m.text())});
    await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);
    const list=ids.slice();
    if(shell){
      const all=await p.evaluate(()=>games.map(g=>g.id).filter(i=>typeof games.find(g=>g.id===i).start==='function'));
      for(let k=0;k<5;k++){const r=all[Math.floor(Math.random()*all.length)];if(!list.includes(r))list.push(r)}
      if(mode==='phone'){await p.click('#phMore');await p.waitForTimeout(150);await p.click('#shClose')}
      else{await p.click('#tbStart');await p.waitForTimeout(150);await p.click('#tbStart')}}
    for(const id of list){
      const ok=await p.evaluate(id=>{const g=games.find(x=>x.id===id);if(!g)return false;if(typeof g.start!=='function')return 'skip';toMenu();openGame(g);return true},id);
      if(ok==='skip')continue;if(!ok){errs.push('нет игры '+id);continue}
      await p.waitForTimeout(250);
      const pads=await p.$$('.tpad button');
      for(let k=0;k<10;k++){
        if(pads.length&&await p.isHidden('#ov'))await pads[k%pads.length].tap({timeout:2000}).catch(()=>{});
        const t=await p.$('#stage canvas, #stage button:not(.opt)');
        if(t&&await p.isHidden('#ov')){const bb=await t.boundingBox();if(bb)await p.touchscreen.tap(bb.x+bb.width*(.2+.6*Math.random()),bb.y+bb.height*(.2+.6*Math.random())).catch(()=>{})}
        await p.waitForTimeout(50)}
      const out=await p.evaluate(()=>{const st=document.querySelector('#stage');if(!st)return '';
        return [...st.children].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+4||r.left<-4)}).map(e=>e.className||e.tagName).join(',')});
      if(out)errs.push(nm+': '+id+' — элемент шире экрана: '+out);
      await p.evaluate(()=>{const r=document.querySelector('#again');if(r)r.click()});await p.waitForTimeout(200);
      console.log('  ',nm,id,'ok')}
    await ctx.close()}
  await b.close();
  console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Быстрая проверка: '+(ids.join(', ')||'—')+(shell?' + оболочка':'')+' — без ошибок');
  process.exitCode=errs.length?1:0})();
