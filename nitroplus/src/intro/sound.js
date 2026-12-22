// Готовая дорожка (sound/track.ogg) лежит в nitro.html текстом; держим её вровень с картинкой
export class Track{
  constructor(){const A=window.AudioContext||window.webkitAudioContext;this.c=new A();this.out=this.c.createGain();this.out.connect(this.c.destination);
    const e=document.getElementById('introSnd'),b=Uint8Array.from(atob(e?(e.content||e).textContent.trim():''),c=>c.charCodeAt(0));this.ready=this.c.decodeAudioData(b.buffer).then(x=>{this.b=x}).catch(e=>console.warn('Звук заставки не открылся:',e))}
  get on(){return this.c.state==='running'}
  // картинка идёт за звуком: pos() — где сейчас дорожка, sync(p) запускает её с нужного места
  pos(){return this.s&&this.on?this.c.currentTime-this.t0:-1}
  sync(p){if(this.s||!this.b||!this.on||p>=this.b.duration-.1)return;const t=this.c.currentTime;
    const s=this.s=this.c.createBufferSource(),g=this.g=this.c.createGain();s.buffer=this.b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.03);s.connect(g);g.connect(this.out);s.start(t,Math.max(0,p));this.t0=t-p}
  stop(){if(!this.s)return;const t=this.c.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,.01);this.s.stop(t+.06);this.s=null}
}
