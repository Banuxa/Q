// Запуск: node служебное/tests/isolate.js — каждая игра в своём <script>: в копию Game.html подкладываем синтаксическую ошибку в одну игру
// и исключение при загрузке в другую. Остальные игры должны открыться, а аркада — показать плашку «Часть игр не загрузилась».
// Плюс запасной путь масштаба без CSS zoom (старый Firefox, ?nozoom=1): поле на месте и не шире экрана.
const path=require('path'),fs=require('fs'),os=require('os');const FILE=path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');
(async()=>{const errs=[];const ok=(c,t)=>{if(!c)errs.push(t)};
  const src=fs.readFileSync(FILE,'utf8');const i=src.indexOf('/* ========== 3. '),j=src.indexOf('/* ========== 10. ');
  ok(i>0&&j>i,'не нашёл блоки игр 3 и 10');
  const bad=src.slice(0,i)+'const x = ;\n'+src.slice(i,j)+'throw new Error("boom");\n'+src.slice(j);
  const tmp=path.join(os.tmpdir(),'arc-isolate.html');fs.writeFileSync(tmp,bad);
  const b=await chromium.launch();
  const total=await (async()=>{const p=await b.newPage();await p.goto('file://'+FILE);await p.waitForFunction(()=>window.__ready);const n=await p.evaluate(()=>[games.length,window.__loadErr||0]);await p.close();return n})();
  ok(total[1]===0,'в целой аркаде есть ошибки загрузки: '+total[1]);
  const p=await b.newPage({viewport:{width:1366,height:768}});await p.goto('file://'+tmp);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});
  const r=await p.evaluate(()=>[typeof games==='undefined'?0:games.length,window.__loadErr||0,[...document.querySelectorAll('body > div')].some(d=>/Часть игр не загрузилась/.test(d.textContent)),document.querySelectorAll('.dk-ic').length]);
  ok(r[0]===total[0]-2,'со сломанными двумя играми загрузилось '+r[0]+' из '+total[0]);ok(r[1]===2,'ошибок загрузки '+r[1]+' вместо 2');ok(r[2],'нет плашки «Часть игр не загрузилась»');ok(r[3]===r[0],'иконок '+r[3]);
  await p.evaluate(()=>openGame(games.find(g=>g.id==='snake')));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector('#stage canvas')),'Змейка не открылась рядом со сломанными играми');
  await p.close();fs.unlinkSync(tmp);
  for(const vp of [{width:1366,height:768,m:'monitor'},{width:720,height:290,m:'phone'},{width:360,height:720,m:'phone'}]){
    const q=await b.newPage({viewport:{width:vp.width,height:vp.height}});q.on('pageerror',e=>errs.push('nozoom: '+e.message));await q.goto('file://'+FILE+'?mode='+vp.m+'&nozoom=1');await q.waitForFunction(()=>window.__ready);
    for(const id of ['sudoku','memory','mines','words']){await q.evaluate(id=>{toMenu();openGame(games.find(g=>g.id===id))},id);await q.waitForTimeout(250);
      const o=await q.evaluate(()=>{const m=[...document.querySelectorAll('#stage>*')].sort((a,b)=>b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight)[0],r=m.getBoundingClientRect();return [r.right<=innerWidth+3&&r.left>=-3,Math.round(r.width)]});
      ok(o[0]&&o[1]>150,'nozoom '+vp.width+': '+id+' поле '+o)}
    await q.close()}
  await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Игры изолированы: сломанная игра не мешает остальным; масштаб без zoom работает');process.exitCode=errs.length?1:0})();
