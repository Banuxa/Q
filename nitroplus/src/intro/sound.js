// Звук заставки, целиком синтез
export class Sound{
  constructor(){const A=window.AudioContext||window.webkitAudioContext;this.c=new A();const c=this.c;this.out=c.createGain();this.out.gain.value=.44;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;k.attack.value=.002;k.release.value=.18;this.out.connect(k);k.connect(c.destination);
    const n=c.sampleRate;this.nb=c.createBuffer(1,n*3,n);const d=this.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=c.createBuffer(2,n*2.4,n);for(let q=0;q<2;q++){const x=ir.getChannelData(q);let l=0;for(let i=0;i<x.length;i++){const e=Math.pow(1-i/x.length,3.2);l+=((Math.random()*2-1)-l)*(.12+.5*e);x[i]=l*e}}this.rv=c.createConvolver();this.rv.buffer=ir;const g=c.createGain();g.gain.value=.55;this.rv.connect(g);g.connect(this.out);
    const w=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;w[i]=Math.tanh(x*3.5)}this.cv=w}
  get on(){return this.c.state==='running'}
  bus(v,rev,pan=0){const g=this.c.createGain();g.gain.value=v;let o=g;if(pan&&this.c.createStereoPanner){o=this.c.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(this.out);if(rev){const r=this.c.createGain();r.gain.value=rev;o.connect(r);r.connect(this.rv)}return g}
  env(p,t,pts){p.setValueAtTime(Math.max(pts[0][1],1e-4),t);for(const [x,v] of pts.slice(1))p.exponentialRampToValueAtTime(Math.max(v,1e-4),t+x)}
  noise(o,t,d,type,f,q,g){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;b.type=type;b.Q.value=q;this.env(b.frequency,t,f);this.env(a.gain,t,g);s.connect(b);b.connect(a);a.connect(o);s.start(t,Math.random()*2);s.stop(t+d)}
  osc(o,t,d,type,f,g,lp,dist){const c=this.c,s=c.createOscillator(),a=c.createGain();s.type=type;this.env(s.frequency,t,f);this.env(a.gain,t,g);let x=s;if(dist){const w=c.createWaveShaper();w.curve=this.cv;x.connect(w);x=w}if(lp){const b=c.createBiquadFilter();b.type='lowpass';b.Q.value=2;this.env(b.frequency,t,lp);x.connect(b);x=b}x.connect(a);a.connect(o);s.start(t);s.stop(t+d)}
  thump(t){const o=this.bus(.9,.2);for(const [q,v] of[[0,1],[.2,.6]])this.osc(o,t+q,.4,'sine',[[0,70],[.25,34]],[[0,.001],[.012,v],[.36,.001]])}
  hit(t,v=1,n=37){const o=this.bus(v,.6);this.osc(o,t,1.6,'sine',[[0,120],[.12,48],[1.4,30]],[[0,.001],[.006,1.1],[1.5,.001]]);this.noise(o,t,.5,'lowpass',[[0,5000],[.4,180]],.6,[[0,.9],[.45,.001]]);
    for(const m of[1,1.006,1.498,2.01])this.osc(o,t,1.7,'sawtooth',[[0,n*m*2],[1.6,n*m*1.96]],[[0,.001],[.02,.2],[.5,.12],[1.6,.001]],[[0,1400],[1.2,140]],1)}
  boom(t,v=1,p=0){const o=this.bus(v,.5,p);this.noise(o,t,1.8,'lowpass',[[0,2600],[.15,700],[1.6,70]],.7,[[0,1.3],[.12,.8],[1.7,.001]]);this.osc(o,t,.9,'sine',[[0,95],[.7,26]],[[0,1],[.85,.001]])}
  gun(t,v=.5,p=0){const o=this.bus(v,.25,p);this.noise(o,t,.16,'bandpass',[[0,2600],[.1,600]],.6,[[0,1.5],[.13,.001]]);this.osc(o,t,.12,'triangle',[[0,240],[.09,60]],[[0,1],[.11,.001]])}
  shotgun(t){const o=this.bus(1,.5);this.noise(o,t,.6,'lowpass',[[0,7000],[.3,500]],.5,[[0,1.6],[.08,.8],[.55,.001]]);this.osc(o,t,.3,'sine',[[0,150],[.25,40]],[[0,1.2],[.28,.001]]);for(const q of[.3,.42])this.noise(this.bus(.35),t+q,.06,'bandpass',[[0,2400],[.05,1500]],4,[[0,1],[.05,.001]])}
  whoosh(t,d=.6,v=.5,p=0){this.noise(this.bus(v,.2,p),t,d,'bandpass',[[0,250],[d*.6,2400],[d,400]],1.2,[[0,.001],[d*.6,1],[d,.001]])}
  zip(t,p){this.noise(this.bus(.3,.1,p),t,.16,'bandpass',[[0,5200],[.15,1500]],6,[[0,.001],[.03,1],[.15,.001]])}
  engine(t,d,a,b,v=.32,p=0){if(d<.1)return;const o=this.bus(v,.12,p);for(const [m,w] of[[1,.6],[1.01,.5],[.5,.7],[2.02,.22]])this.osc(o,t,d,'sawtooth',[[0,a*m],[d*.32,(a+b)/2*m],[d*.36,b*.72*m],[d,b*m]],[[0,.001],[.05,w],[Math.max(.06,d-.06),w],[d,.001]],[[0,900],[d,2300]],1);this.noise(o,t,d,'bandpass',[[0,900],[d,1900]],.8,[[0,.001],[.05,.35],[d-.02,.3],[d,.001]])}
  nitro(t,d){const o=this.bus(.6,.3);this.noise(o,t,d,'highpass',[[0,700],[.12,2600],[d,1500]],.8,[[0,.001],[.04,.9],[d*.8,.4],[d,.001]]);this.osc(o,t,.4,'sine',[[0,140],[.35,45]],[[0,1],[.38,.001]])}
  skid(t,d){const o=this.bus(.14,.3);for(const f of[1180,1235,1610])this.osc(o,t,d,'sawtooth',[[0,f],[d*.5,f*1.07],[d,f*.86]],[[0,.001],[.05,.5],[d,.001]],[[0,3000],[d,1800]])}
  clang(t){const o=this.bus(.3,.6);for(const f of[523,811,1370,2210,3170])this.osc(o,t,.7,'square',[[0,f],[.6,f*.99]],[[0,.28],[.6,.001]],[[0,6000],[.5,900]]);this.noise(o,t,.5,'highpass',[[0,3200],[.4,5200]],1,[[0,1],[.45,.001]])}
  flare(t,d){const o=this.bus(.4,.3);this.noise(o,t,d,'highpass',[[0,1500],[.1,3600],[d,3000]],.7,[[0,.001],[.02,1.3],[.2,.5],[d,.001]])}
  growl(t,d,f=70,v=.35,p=0){const c=this.c,o=this.bus(v,.5,p),s=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),a=c.createGain(),w=c.createWaveShaper();w.curve=this.cv;s.type='sawtooth';this.env(s.frequency,t,[[0,f],[d*.3,f*1.6],[d,f*.7]]);l.frequency.value=23+Math.random()*14;lg.gain.value=f*.45;l.connect(lg);lg.connect(s.frequency);s.connect(w);
    for(const [q,k] of[[520,1],[1150,.7],[2500,.25]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=q*(.85+Math.random()*.3);b.Q.value=4;const g=c.createGain();g.gain.value=k*2;w.connect(b);b.connect(g);g.connect(a)}this.env(a.gain,t,[[0,.001],[d*.2,1],[d*.7,.7],[d,.001]]);a.connect(o);s.start(t);l.start(t);s.stop(t+d);l.stop(t+d)}
  drone(t,d,f=36.7,v=.3){const o=this.bus(v,.4);for(const m of[1,1.5,2.01,3.02])this.osc(o,t,d,'sawtooth',[[0,f*m],[d,f*m*1.03]],[[0,.001],[d*.4,.3/m],[d*.9,.4/m],[d,.001]],[[0,160],[d,700]])}
  riser(t,d){const o=this.bus(.5,.4);this.noise(o,t,d,'bandpass',[[0,300],[d,6500]],1.5,[[0,.001],[d*.95,1],[d,.001]]);for(const m of[1,1.01,1.5])this.osc(o,t,d,'sawtooth',[[0,73*m],[d,294*m]],[[0,.001],[d*.95,.3],[d,.001]],[[0,300],[d,5000]])}
  chord(t){const o=this.bus(.4,.9);for(const f of[73.4,110,146.8,220,293.7,440,587.3])this.osc(o,t,4.2,'sawtooth',[[0,f*.997],[4,f*1.003]],[[0,.001],[.05,.5],[1.4,.32],[4.1,.001]],[[0,3600],[1,1200],[4,350]])}
  ping(t){const o=this.bus(.25,.9);for(const [f,g] of[[1174.7,1],[1762,.5],[2349,.35]])this.osc(o,t,2,'sine',[[0,f],[1.8,f]],[[0,.001],[.008,g],[1.9,.001]]);this.nitro(t,.7)}
}
