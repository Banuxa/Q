// Быстрая проверка Game.html перед коммитом (секунды, без браузера):
//   node служебное/check.js
// синтаксис каждого <script>, версия выросла относительно origin/main, у игр нет повторяющихся id,
// у каждой игры есть иконка в ICO, в словаре UK нет повторяющихся ключей.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),FILE=path.join(ROOT,'Game.html');
const src=fs.readFileSync(FILE,'utf8');const bad=[];const ok=m=>console.log('✓ '+m);
// 1. синтаксис
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,n=0;const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'arc-check-'));
while((m=re.exec(src))){if(/src=/.test(m[1]))continue;n++;const line=src.slice(0,m.index).split('\n').length;const f=path.join(tmp,'s'+n+'.js');
  fs.writeFileSync(f,m[2]);try{execFileSync(process.execPath,['--check',f],{stdio:'pipe'})}catch(e){bad.push('синтаксис <script> со строки '+line+':\n'+String(e.stderr).split('\n').slice(0,6).join('\n'))}}
fs.rmSync(tmp,{recursive:true,force:true});ok('скриптов проверено: '+n);
// 2. версия
const ver=(src.match(/ARC_VER='([\d.]+)'/)||[])[1];const cmp=(a,b)=>{a=a.split('.').map(Number);b=b.split('.').map(Number);for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const git=f=>{try{return execFileSync('git',['show','origin/main:'+f],{cwd:ROOT,stdio:['ignore','pipe','ignore'],maxBuffer:1<<26}).toString()}catch(e){return null}};
if(!ver)bad.push('нет window.ARC_VER');else{const old=git('Game.html'),base=old&&(old.match(/ARC_VER='([\d.]+)'/)||[])[1];
  if(old!=null&&old!==src&&base&&cmp(ver,base)<=0)bad.push('Game.html изменён, а версия '+ver+' не выше, чем в origin/main ('+base+'): подними ARC_VER');
  else ok('версия '+ver+(base?' (в origin/main '+base+')':''))}
// 3. id игр и иконки
const ids=[...src.matchAll(/reg\(\{id:'([^']+)'/g)].map(x=>x[1]);const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
if(dup.length)bad.push('повторяются id игр: '+dup.join(', '));else ok('игр: '+ids.length+', id без повторов');
const icoAt=src.indexOf('const ICO={');const icoTxt=src.slice(icoAt,src.indexOf('\n};',icoAt)>0?src.indexOf('\n};',icoAt):icoAt+200000);
const noIco=ids.filter(id=>!new RegExp("(^|[{,\\s])'?"+id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"'?\\s*:\\s*\\[").test(icoTxt));
if(noIco.length)bad.push('нет иконки в ICO: '+noIco.join(', '));else ok('у всех игр есть иконка');
// 4. словарь UK
const ukAt=src.indexOf('const UK={');const ukEnd=src.indexOf('\n};',ukAt);const ukTxt=src.slice(ukAt+10,ukEnd);
const keys=[...ukTxt.matchAll(/(?:^|,|\n)\s*"((?:[^"\\]|\\.)*)"\s*:/g)].map(x=>x[1]);const seen=new Set(),dk=new Set();keys.forEach(k=>{if(seen.has(k))dk.add(k);seen.add(k)});
if(dk.size)bad.push('повторяются ключи UK: '+[...dk].slice(0,20).join(' | '));else ok('UK: ключей '+keys.length+', без повторов');
if(bad.length){console.log('\n✗ '+bad.join('\n✗ '));process.exit(1)}console.log('Всё в порядке');
