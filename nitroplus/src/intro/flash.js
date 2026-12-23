// Флешбек игр позади логотипа: готовое видео из flashback.mjs (вертикальное или горизонтальное, по экрану), лежит в <template>
export const LEN=3.2;
const url={},src=k=>url[k]=url[k]||URL.createObjectURL(new Blob([Uint8Array.from(atob(document.getElementById('introFlash'+k).content.textContent.trim()),c=>c.charCodeAt(0))],{type:'video/webm'}));
let warm=null;
const make=()=>{const k=innerWidth>innerHeight?'H':'V';if(warm&&warm.k===k)return warm;const v=document.createElement('video');v.className='fb';v.muted=v.playsInline=true;v.disableRemotePlayback=true;v.preload='auto';v.src=src(k);v.load();return warm={k,v}};
export const ready=()=>make(); // заранее, пока держат ноль: чтобы первый кадр не опоздал
export class Flash{
  constructor(still){this.el=make().v;warm=null;this.still=still;this.on=false;if(still)this.el.currentTime=.25}
  draw(t){const v=this.el;if(this.still)return;if(!this.on){this.on=true;v.play().catch(()=>{})}else if(!v.seeking&&!v.ended&&v.readyState>2&&Math.abs(v.currentTime-t)>.2)v.currentTime=Math.min(LEN-.05,t+.05)}
  stop(){this.el.pause();this.el.removeAttribute('src');this.el.load()}
}
