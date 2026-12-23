// Звук запуска: помехи, пока держат ноль, и дорожка с ударом и флешбеком. Записи (sound/door.py и sound/music.py) лежат в <template>
export class Noise{
  constructor(){this.now=null;const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;this.c=new C();this.b={};for(const k of['Glitch','Nitro'])this.b[k]=this.c.decodeAudioData(Uint8Array.from(atob(document.getElementById('introSnd'+k).content.textContent.trim()),c=>c.charCodeAt(0)).buffer);
    for(const k in this.b)this.b[k].catch(e=>console.warn('Без звука:',e));this.hide=()=>{if(document.hidden)this.stop(.02)};document.addEventListener('visibilitychange',this.hide)}
  play(k,at=0){if(!this.c)return;this.stop(.04);const c=this.c,t0=performance.now(),me=this.now={};if(c.state!=='running')c.resume().catch(()=>{});
    this.b[k].then(b=>{const o=at+(performance.now()-t0)/1000;if(this.now!==me||o>=b.duration)return;const s=me.s=c.createBufferSource(),g=me.g=c.createGain();s.buffer=b;s.connect(g).connect(c.destination);g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+(o>.05?.05:.003));s.start(0,o)},()=>{})}
  // отпустили: звук сползает вниз, как плёнка, и стихает
  stop(d=.3){const n=this.now;this.now=null;if(!n?.s)return;const t=this.c.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setTargetAtTime(0,t,d/4);if(d>.1)n.s.playbackRate.setTargetAtTime(.3,t,d/2);n.s.stop(t+d*1.5)}
  free(){this.stop(.02);document.removeEventListener('visibilitychange',this.hide);setTimeout(()=>this.c?.close().catch(()=>{}),200)}
}
