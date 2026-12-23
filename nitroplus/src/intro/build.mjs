// Сборка запуска приставки: node build.mjs  (нужны three и esbuild: npm i --no-save three@0.188 esbuild)
// Вставляет блок в ../../nitro.html (между <!--INTRO--> и <!--/INTRO-->): вход из door.html и door.js, видео флешбека flash-v.webm и flash-h.webm (их делает flashback.mjs), звук sound/glitch.ogg (sound/door.py) и sound/nitro.ogg (sound/music.py).
// NITRO_FILM=1 node build.mjs — вместо входа прежний ролик (main.js, shell.html)
// NITRO_WORD=слово node build.mjs — сменить слово для входа; само слово в файлы не попадает
import {readFileSync,writeFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';import {createRequire} from 'node:module';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),mods=process.env.NODE_PATH||join(process.cwd(),'node_modules'),es=createRequire(join(mods,'x.js'))('esbuild'),E=process.env,read=f=>readFileSync(join(here,f),'utf8').trim();
if(E.NITRO_WORD){const s=read('door.js'),fn=/\/\*MARKFN\*\/([\s\S]*?)\/\*\/MARKFN\*\//.exec(s)[1],m=new Function(fn+'return mark')()(E.NITRO_WORD);writeFileSync(join(here,'door.js'),s.replace(/MARK='[0-9a-f]*'/,()=>`MARK='${m}'`)+'\n')}
const full=read('full.html'),opt={bundle:true,minify:true,target:'es2020',write:false,nodePaths:[mods],legalComments:'none'};
async function film(){
// модели и картинки кладутся рядом с кодом как есть: base64 внутри сжатого кода жмётся хуже
const bins=[],raw={name:'raw',setup(b){b.onLoad({filter:/\.(bin|webp)$/},a=>({contents:`export default globalThis.__nitroBin[${bins.push(readFileSync(a.path))-1}]`,loader:'js'}))}};
const r=await es.build({...opt,plugins:[raw],entryPoints:[join(here,'main.js')],format:'esm',banner:{js:'/* three.js, (c) three.js authors, MIT. Montserrat, SIL OFL 1.1 */'}});
const LOAD=`let mod=null;const load=()=>mod=mod||(async()=>{const b=Uint8Array.from(atob(document.getElementById('introCode').content.textContent.trim()),c=>c.charCodeAt(0)),d=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),v=new DataView(d),n=v.getUint32(0,true),L=[];let o=4+4*n;for(let i=0;i<n;i++){const l=v.getUint32(4+4*i,true);L.push(new Uint8Array(d,o,l));o+=l}const u=URL.createObjectURL(new Blob([L.pop()],{type:'text/javascript'}));globalThis.__nitroBin=L;try{return await import(u)}finally{URL.revokeObjectURL(u);delete globalThis.__nitroBin}})();`;
const parts=[...bins,Buffer.from(r.outputFiles[0].contents)],hd=Buffer.alloc(4+4*parts.length);hd.writeUInt32LE(parts.length);parts.forEach((p,i)=>hd.writeUInt32LE(p.length,4+4*i));
const code=gzipSync(Buffer.concat([hd,...parts]),{level:9}).toString('base64'),snd=readFileSync(join(here,'sound/track.ogg')).toString('base64');
return read('shell.html').replace(/<!--\/?CSS-->/g,'').replace('\nFULL\n',()=>'\n'+full+'\n').replace('LOAD',()=>LOAD).replace('>SOUND<',()=>'>'+snd+'<').replace('>CODE<',()=>'>'+code+'<')}
async function door(){const r=await es.build({...opt,entryPoints:[join(here,'door.js')],format:'iife'});
const b64=f=>readFileSync(join(here,f)).toString('base64');
return '<!--INTRO-->\n'+read('door.html').replace(/<!--FILE (\S+)-->/g,(_,f)=>b64(f)).replace('DOOR</script>',()=>r.outputFiles[0].text.trim()+'</script>')+'\n'+full+'\n<!--/INTRO-->'}
const put=(file,tag,block,before)=>{const f=join(here,file),re=new RegExp(`<!--${tag}-->[\\s\\S]*<!--/${tag}-->`);let h=readFileSync(f,'utf8');h=re.test(h)?h.replace(re,()=>block):before(h,block);writeFileSync(f,h);console.log(file,'блок',(block.length/1024).toFixed(0),'КБ, файл',(h.length/1024).toFixed(0),'КБ')};
put('../../nitro.html','INTRO',await(E.NITRO_FILM?film():door()),(h,b)=>h.replace('<body>',()=>'<body>\n'+b));
