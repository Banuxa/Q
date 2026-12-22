// Сборка заставки: node build.mjs  (нужны three и esbuild: npm i --no-save three@0.188 esbuild)
// Вставляет готовый блок в ../../nitro.html между <!--INTRO--> и <!--/INTRO--> (или сразу после <body>)
import {readFileSync,writeFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';import {createRequire} from 'node:module';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),mods=process.env.NODE_PATH||join(process.cwd(),'node_modules'),es=createRequire(join(mods,'x.js'))('esbuild');
const r=await es.build({entryPoints:[join(here,'main.js')],bundle:true,minify:true,format:'esm',target:'es2020',write:false,nodePaths:[mods],legalComments:'none',banner:{js:'/* three.js, (c) three.js authors, MIT. Montserrat, SIL OFL 1.1 */'}});
const code=gzipSync(r.outputFiles[0].contents,{level:9}).toString('base64'),block=readFileSync(join(here,'shell.html'),'utf8').trim().replace('CODE',()=>code),f=join(here,'../../nitro.html');
let h=readFileSync(f,'utf8');h=/<!--INTRO-->[\s\S]*<!--\/INTRO-->/.test(h)?h.replace(/<!--INTRO-->[\s\S]*<!--\/INTRO-->/,()=>block):h.replace('<body>',()=>'<body>\n'+block);writeFileSync(f,h);console.log('блок заставки',(block.length/1024).toFixed(0),'КБ, nitro.html',(h.length/1024).toFixed(0),'КБ')
