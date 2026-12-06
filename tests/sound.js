// Запуск: node tests/sound.js — код подключения звуком: первое устройство «звучит», второе слышит его через микрофон.
// Звук передатчика записывается в WAV, к нему добавляются тише громкость, эхо комнаты, шум и провалы,
// и этот WAV подаётся второму браузеру как микрофон (--use-file-for-fake-audio-capture).
const path=require('path'),fs=require('fs'),os=require('os');const PAGE='file://'+path.resolve(__dirname,'..','Game.html');
const {chromium}=require('playwright');
function wav(f32,sr){const n=f32.length,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
  b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,f32[i]))*32767),44+i*2);return b}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
// «комната»: громкость, эхо, шум, гул, провалы (палец закрыл микрофон)
function room(x,sr,o){const y=new Float32Array(x.length),ec=[[.03,.45],[.07,.3],[.15,.15]].map(([d,g])=>[Math.round(d*sr),g]);
  for(let i=0;i<x.length;i++){let v=x[i];ec.forEach(([d,g])=>{if(i>=d)v+=g*x[i-d]});y[i]=v*o.vol+o.noise*gauss()+o.hum*Math.sin(2*Math.PI*120*i/sr)}
  (o.drops||[]).forEach(t=>{const a=Math.round(t*sr);for(let i=a;i<a+Math.round(.06*sr)&&i<y.length;i++)y[i]*=.02});return y}
(async()=>{let errs=0;const fail=m=>{errs++;console.log('  ОШИБКА:',m)};
const A=await chromium.launch();const pa=await A.newPage();pa.on('pageerror',e=>fail(e.message));await pa.goto(PAGE);
await pa.evaluate(()=>{showNet();netHost()});await pa.waitForFunction(()=>$('#nMy').value.length>50,null,{timeout:15000});
const code=await pa.$eval('#nMy',e=>e.value);
const info=await pa.evaluate(c=>{const T=sndFrame(c);return{n:T.length,sec:SND.sync+T.length*SND.sym+SND.gap}},code);
console.log(`код ${code.length} цифр → ${info.n} звуковых символов, один повтор ${info.sec.toFixed(1)} с`);
const sr=44100;
const b64=await pa.evaluate(async([c,sr])=>{const T=sndFrame(c),dur=.8+3*(SND.sync+T.length*SND.sym+SND.gap)+.5;
  const ctx=new OfflineAudioContext(1,Math.ceil(sr*dur),sr),o=sndVoices(ctx,ctx.destination);let t=.8;for(let i=0;i<3;i++)t=sndPass(o,T,t);
  const d=(await ctx.startRendering()).getChannelData(0),u=new Uint8Array(d.buffer);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)},[code,sr]);
const clean=new Float32Array(new Uint8Array(Buffer.from(b64,'base64')).buffer);
// кнопка «Передать звуком» на первом устройстве включает и выключает звук
await pa.click('#nSndTx');const on=await pa.evaluate(()=>!!sndTx&&$('#nSndTx').textContent.includes('Остановить'));await pa.click('#nSndTx');
if(!on||await pa.evaluate(()=>!!sndTx))fail('кнопка «Передать звуком» не включает/выключает звук');
const pass=info.sec,cases=[
  {name:'обычная комната',vol:.3,noise:.01,hum:.02},
  {name:'шумно и эхо',vol:.12,noise:.035,hum:.05},
  {name:'провалы в первом повторе',vol:.2,noise:.02,hum:.03,drops:[2.2,4.3,6.5]}];   // данные первого повтора начинаются с 1,2 с
for(const cs of cases){const f=path.join(os.tmpdir(),'arc-sound-'+cases.indexOf(cs)+'.wav');fs.writeFileSync(f,wav(room(clean,sr,cs),sr));
  const B=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+f,'--autoplay-policy=no-user-gesture-required']});
  const pb=await B.newPage();pb.on('pageerror',e=>fail(e.message));await pb.goto(PAGE);
  await pb.evaluate(()=>{showNet();netJoin()});const t0=Date.now();await pb.click('#nSndRx');
  const got=await pb.waitForFunction(()=>netStep==='guest2'&&$('#nMy').value.length>50&&!!sndTx,null,{timeout:3*pass*1000+8000}).then(()=>true,()=>false);
  const st=await pb.evaluate(()=>[$('#nSndSt').textContent,$('#nErr').textContent,$('#nSndTxSt').textContent]);
  console.log(`${cs.name}: ${got?'код принят за '+((Date.now()-t0)/1000).toFixed(1)+' с, ответ звучит сам':'НЕ ПРИНЯТ'} | ${st.filter(Boolean).join(' | ').slice(0,160)}`);
  if(!got)fail(cs.name+': второе устройство не приняло код');
  await B.close();fs.unlinkSync(f)}
await A.close();console.log(errs?'Есть ошибки: '+errs:'Передача кода звуком работает');process.exit(errs?1:0)})();
