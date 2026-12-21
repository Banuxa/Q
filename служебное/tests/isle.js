// Запуск: node служебное/tests/isle.js — «Остров»: 40 островов строятся и связны, бои ботов доходят до конца на всех уровнях,
// управление касаниями (высадка, джойстик, стрельба, слот оружия), потом сеть на трёх телефонах: одинаковый остров, движение гостя,
// урон, добыча, конец боя с одинаковым итогом и отключение гостя (его боец становится ботом).
const path=require('path');const PAGE='file://'+path.resolve(__dirname,'..','..','Game.html');
const {chromium}=require('playwright');const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[],need=(v,t)=>{console.log((v?'✓ ':'✗ ')+t);if(!v)errs.push(t)};
const mk=async n=>{const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true});await c.addInitScript(()=>{try{localStorage.setItem('arc.mode','"phone"')}catch(e){}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/^\[Intervention\]|^Ignored attempt|ERR_|Failed to load/.test(m.text()))errs.push(n+' console: '+m.text())});await p.goto(PAGE);await p.waitForFunction(()=>window.__ready);return p};
const A=await mk('A'),open=()=>openGame(games.find(g=>g.id==='isle'));
// острова
const isl=await A.evaluate(()=>{const o=[];for(let s=1;s<=40;s++){const w=islWorld(s*7919);const h=w.H.filter(h=>{for(let r=h.r+1;r<h.r+h.h-1;r++)for(let q=h.q+1;q<h.q+h.w-1;q++)if(w.okT[r*ISL_N+q])return true;return false}).length;o.push([w.H.length,h,w.reach.length,w.L.length])}return o});
need(isl.every(v=>v[0]>=9&&v[1]===v[0]&&v[2]>1500&&v[3]>70),'40 островов: домов '+Math.min(...isl.map(v=>v[0]))+'–'+Math.max(...isl.map(v=>v[0]))+', во все можно войти, добычи от '+Math.min(...isl.map(v=>v[3])));
// боты
await A.evaluate(()=>store.set('isl.mode','ai'));
for(const n of [12,20])for(let lvl=0;lvl<3;lvl++){const r=[];for(let k=0;k<5;k++){await A.evaluate(([l,n])=>{store.set('isl.lvl',l);store.set('isl.n',n);openGame(games.find(g=>g.id==='isle'));cur.dbgDo.pick(1100,1100);cur.dbgDo.auto();cur.dbgDo.run(320)},[lvl,n]);r.push(await A.evaluate(()=>{const d=cur.dbg();return{o:d.over,t:Math.round(d.t),k:Math.max(...d.E.map(e=>e.k)),pl:new Set(d.E.map(e=>e.pl)).size}}))}
  need(r.every(v=>v.o&&v.pl===n),n+' бойцов, уровень '+lvl+': бои '+r.map(v=>v.t+' с').join(', ')+', больше всего убил один боец: '+Math.max(...r.map(v=>v.k)))}
// касания
await A.evaluate(()=>{store.set('isl.n',8);store.set('isl.lvl',0);openGame(games.find(g=>g.id==='isle'))});await wait(300);
const tapU=async(p,i)=>{const [d,bb]=[await p.evaluate(()=>cur.dbg()),await (await p.$('#stage canvas')).boundingBox()],u=d.ui[i];await p.touchscreen.tap(bb.x+(u[0]+u[2]/2)*bb.width/d.HW,bb.y+(u[1]+u[3]/2)*bb.height/d.HH)};
await tapU(A,0);await A.waitForFunction(()=>cur.dbg().ph==='play',null,{timeout:15000});
const touch=async(p,type,id,fx,fy)=>p.evaluate(([type,id,fx,fy])=>{const c=document.querySelector('#stage canvas'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+fx*r.width,clientY:r.top+fy*r.height}))},[type,id,fx,fy]);
const me=p=>p.evaluate(()=>{const d=cur.dbg();return d.E[d.me]});
const go=async(p,ms)=>{let far=0;for(const [dx,dy] of [[.12,0],[-.12,0],[0,.08],[0,-.08]]){const m0=await me(p);await touch(p,'pointerdown',21,.2,.6);await touch(p,'pointermove',21,.2+dx,.6+dy);await wait(ms);await touch(p,'pointerup',21,.2+dx,.6+dy);const m1=await me(p);far=Math.max(far,Math.hypot(m1.x-m0.x,m1.y-m0.y))}return far};
{const f=await go(A,500);need(f>25,'джойстик ведёт бойца: '+Math.round(f))}
await A.evaluate(()=>{const e=cur.dbgDo.E();e.forEach((o,i)=>{if(i)o.b.th=1e9});cur.dbgDo.give(1)});await wait(80);
{const m0=await me(A);await touch(A,'pointerdown',22,.8,.6);await touch(A,'pointermove',22,.95,.6);await wait(700);await touch(A,'pointerup',22,.95,.6);const m1=await me(A);need(m1.mg[m1.s]<m0.mg[m0.s]||m1.w[0]!==1,'правый джойстик стреляет: '+m0.mg[0]+' → '+m1.mg[0])}
// сеть
const G=[await mk('B'),await mk('C')],all=[A,...G];await A.evaluate(()=>{toMenu();store.set('isl.n',8);store.set('isl.lvl',0);showNet()});await A.tap('#nHost');
for(let i=0;i<G.length;i++){const g=G[i];if(i){await A.evaluate(()=>{document.getElementById('nMy').value=''});await A.tap('#nAdd')}
  await A.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const offer=await A.inputValue('#nMy');await g.evaluate(()=>showNet());await g.tap('#nJoin');await g.keyboard.type(offer,{delay:0});await g.keyboard.press('Enter');
  await g.waitForFunction(()=>document.getElementById('nMy').value.length>50,null,{timeout:15000});const ans=await g.inputValue('#nMy');await A.keyboard.type(ans,{delay:0});await A.keyboard.press('Enter');await g.waitForFunction(()=>NET.connected,null,{timeout:15000});await wait(400)}
await wait(500);await A.tap('#nGames .ngame:has-text("Остров")');await wait(900);
need((await Promise.all(all.map(p=>p.evaluate(()=>cur&&cur.id==='isle'&&cur.dbg().ph==='lobby')))).every(Boolean),'лобби открылось у всех трёх');
await tapU(A,0);await wait(400);const sd=await Promise.all(all.map(p=>p.evaluate(()=>cur.dbg())));need(sd.every(d=>d.seed===sd[0].seed&&d.E.length===8)&&new Set(sd.map(d=>d.me)).size===3,'один остров, 8 бойцов, у каждого свой');
for(const p of all)await tapU(p,0);
for(const p of all)await p.waitForFunction(()=>cur.dbg().ph==='play',null,{timeout:15000});
await A.evaluate(()=>cur.dbgDo.E().forEach(e=>{if(e.b)e.b.th=1e9;e.hp=100}));
{const f=await go(G[0],600);await wait(300);const [h,g]=[await A.evaluate(()=>cur.dbg().E[1]),await me(G[0])];need(f>25&&Math.hypot(h.x-g.x,h.y-g.y)<12,'гость идёт ('+Math.round(f)+'), хост видит его там же (расхождение '+Math.round(Math.hypot(h.x-g.x,h.y-g.y))+')')}
// гость стреляет в хоста
const hp=await A.evaluate(()=>{const E=cur.dbgDo.E(),w=cur.dbgDo.w();let P=null;for(const i of w.reach){const x=i%ISL_N,r=(i/ISL_N)|0;let ok=true;for(let q=-1;q<=4;q++)for(let y=-1;y<=1;y++){const j=(r+y)*ISL_N+x+q;if(!w.okT[j]||w.obj[j]||w.hid[j]>=0)ok=false}if(ok){P=[(x+.5)*ISL_T,(r+.5)*ISL_T];break}}
  E[1].x=P[0];E[1].y=P[1];E[0].x=P[0]+90;E[0].y=P[1];E[0].hp=100;E[0].arm=0;cur.dbgDo.give(4,1);return 100});await wait(500);
await touch(G[0],'pointerdown',22,.75,.6);await touch(G[0],'pointermove',22,.9,.6);await wait(700);await touch(G[0],'pointerup',22,.9,.6);await wait(200);
{const s=await A.evaluate(()=>cur.dbg().E.slice(0,2)),g=await G[0].evaluate(()=>cur.dbg().E.slice(0,2));need(s[0].hp<hp,'гость попал в хоста: '+hp+' → '+s[0].hp+', у гостя видно '+g[0].hp);need(g[1].w.join()===s[1].w.join()&&Math.abs(g[1].mg[g[1].s]-s[1].mg[s[1].s])<2,'оружие и магазин гостя совпадают')}
// гость ушёл: его боец — бот
await G[1].evaluate(()=>netClose());await wait(1500);need(await A.evaluate(()=>cur.dbg().E[2].seat===-1),'отключившийся игрок стал ботом');
await A.screenshot({path:'/tmp/isle-host.png'});await G[0].screenshot({path:'/tmp/isle-guest.png'});
// конец боя
await A.evaluate(()=>{const E=cur.dbgDo.E();E.forEach((e,i)=>{if(i!==1&&i!==3){e.zd=0;e.hp=0.01;e.x=20;e.y=20;}});});
await A.evaluate(()=>{const E=cur.dbgDo.E();E.forEach(e=>{if(e.b){e.b.th=0}});for(let i=0;i<9000&&!cur.dbg().over;i++){cur.dbgDo.frame(.05)}});await wait(2800);
{const S=await Promise.all([A,G[0]].map(p=>p.evaluate(()=>({o:cur.dbg().over,r:cur.dbg().res})))),T=await Promise.all([A,G[0]].map(p=>p.textContent('#ovt')));need(S.every(s=>s.o)&&JSON.stringify(S[0].r)===JSON.stringify(S[1].r),'итог одинаков у хоста и гостя: '+T.join(' / '))}
await b.close();console.log(errs.length?'ОШИБКИ:\n'+errs.join('\n'):'Остров: всё в порядке');process.exit(errs.length?1:0)})();
