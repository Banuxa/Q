// Финал: плоский анимированный логотип Nitro+ и COMING SOON (SVG, всё по времени t)
import {LOGO,LOGO_W,SOON,SOON_W} from './glyphs.js';
const N='http://www.w3.org/2000/svg',el=(n,a,p)=>{const e=document.createElementNS(N,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const d=c=>c.map(([k,...a])=>k+a.map((v,i)=>i%2?-v:v).join(' ')).join(''),cl=v=>v<0?0:v>1?1:v;
const out=v=>1-Math.pow(1-cl(v),4),back=(v,s=1.9)=>{v=cl(v)-1;return 1+v*v*((s+1)*v+s)};
const mid=c=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const [,...q] of c)q.forEach((v,i)=>{if(i%2){e=Math.min(e,-v);f=Math.max(f,-v)}else{a=Math.min(a,v);b=Math.max(b,v)}});return [(a+b)/2,(e+f)/2,b-a]};
const Y='#f2c230';
export class Logo{
  constructor(){const W=LOGO_W,s=this.el=el('svg',{viewBox:`-40 -110 ${W+80} 190`,class:'il',role:'img','aria-label':'Nitro+ coming soon'});
    const f=el('defs',{},s),c=el('clipPath',{id:'ilc'},f);this.clip=el('path',{},c);const c2=el('clipPath',{id:'ils'},f);el('rect',{x:-40,y:20,width:W+80,height:32},c2);
    this.gr=el('linearGradient',{id:'ilg',gradientUnits:'userSpaceOnUse',y1:-22,y2:22},f);for(const [o,k] of[[0,'#fff'],[.42,'#fff'],[.42,Y],[.58,Y],[.58,'#fff'],[1,'#fff']])el('stop',{offset:o,'stop-color':k},this.gr);
    this.ring=[0,1].map(()=>el('circle',{fill:'none',stroke:Y},s));this.li=[-58,-38,-16].map(y=>el('path',{stroke:Y,'stroke-width':4,'stroke-linecap':'round'},s));
    const g=el('g',{'clip-path':'url(#ilc)'},s);this.L=LOGO.slice(0,5).map(q=>el('path',{d:d(q),fill:'url(#ilg)'},g));
    this.pc=mid(LOGO[5]);this.p=el('path',{d:d(LOGO[5]),fill:Y},s);this.dots=[...Array(10)].map(()=>el('circle',{fill:Y},s));
    this.k=W*.8/SOON_W;const h=el('g',{'clip-path':'url(#ils)'},s);this.S=SOON.map(q=>el('path',{d:d(q),fill:'#fff'},h));this.sx=W/2-SOON_W*this.k/2-6}
  draw(t){const W=LOGO_W,[px,py,pw]=this.pc,m=out((t-.5)/.42),cx=W/2+(px-W/2)*m,A=(e,k,v)=>e.setAttribute(k,v);
    // плюс: выскакивает в центре, уезжает вправо, вытягивая за собой буквы, потом щёлкает на четверть оборота
    const inn=back(t/.32),kick=t>.9?Math.exp(-(t-.9)*9)*Math.sin((t-.9)*26)*.16:0,turn=90*back((t-2.95)/.42,2.4),pulse=t>2.95?.14*Math.exp(-(t-2.95)*6):0,sc=Math.max(.001,(1.55-.55*m)*inn*(1+kick+pulse)),rot=-180*(1-out(t/.45))+turn;
    A(this.p,'transform',`translate(${cx} ${py}) skewX(${-12}) rotate(${rot}) scale(${sc}) skewX(${12}) translate(${-px} ${-py})`);
    const e=cx-pw*.32,l=(W/2-10)*(1-m)-50*m;A(this.clip,'d',t<.5?'M0 0':`M${l-12} 40L${Math.max(l,e-12)} 40L${Math.max(l,e+20)} -110L${l+20} -110Z`);
    this.L.forEach((q,i)=>{const u=out((t-.5-(4-i)*.03)/.6);A(q,'transform',`translate(${(1-u)*46} 0) skewX(${(1-u)*-14})`)});
    this.li.forEach((q,i)=>{const u=cl((t-.52-i*.04)/.5),a=out(u*1.3),b=out(u*.8-.05),x0=W/2-30,x1=cx-pw*.6;A(q,'d',`M${x0+(x1-x0)*b} ${[-58,-38,-16][i]}H${x0+(x1-x0)*a}`);A(q,'opacity',u>0&&u<1?(1-u)*.9:0)});
    this.ring.forEach((q,i)=>{const s=i?2.95:.12,u=cl((t-s)/.6),r=out(u);A(q,'cx',cx);A(q,'cy',py);A(q,'r',20+r*(i?46:95));A(q,'stroke-width',Math.max(0,(i?5:9)*(1-r)));A(q,'opacity',t>s&&u<1?1:0)});
    this.dots.forEach((q,i)=>{const u=cl((t-.92)/.55),r=out(u),g=i/10*6.283+.3;A(q,'cx',cx+Math.cos(g)*(16+r*(30+i%3*9)));A(q,'cy',py+Math.sin(g)*(16+r*(30+i%3*9)));A(q,'r',3.2*(1-u));A(q,'opacity',t>.92&&u<1?1:0)});
    const h=-90+(W+180)*cl((t-2)/.8);A(this.gr,'x1',h-60);A(this.gr,'x2',h+60);
    this.S.forEach((q,i)=>{const u=back((t-1.25-i*.04)/.4,1.4);A(q,'transform',`translate(${this.sx} ${46+(1-u)*30}) scale(${this.k})`)})}
}
