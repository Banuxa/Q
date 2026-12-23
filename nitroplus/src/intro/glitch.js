// Глюки страницы ошибки: снимок страницы рвётся, плывёт и рассыпается в шейдере. k от 0 до 1 — насколько всё сломано, z от 0 до 1 — экран гаснет, как старый телевизор
import {LOGO,LOGO_W} from './glyphs.js';
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D P,L;uniform float t,k,z,asp,m;uniform vec2 f,px;uniform vec3 bg;
float h(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sn(float x){float i=floor(x),a=fract(x);return mix(h(i),h(i+1.),a*a*(3.-2.*a));}
float st(float a,float b){return smoothstep(a,b,k)*m;}
vec2 warp(vec2 u){
  float k1=st(0.,.3),k2=st(.15,.6),k3=st(.4,.85),k4=st(.5,.95),k5=st(.75,1.);
  // волны расходятся от пальца, под конец всё закручивается к нему
  vec2 a=(u-f)*vec2(asp,1.);float d=length(a);vec2 n=a/(d+1e-3);
  float an=k5*k5*5.5*exp(-d*2.2)*(1.+.25*sin(t*7.));a=mat2(cos(an),sin(an),-sin(an),cos(an))*a;a*=1.+k5*.5*sin(t*5.-d*6.);
  a+=n*sin(d*34.-t*17.)*.016*(k1*.5+k2)*exp(-d*2.4);u=f+a/vec2(asp,1.);
  // дрожание и волны по всей странице
  u.x+=sin(u.y*8.+t*3.3)*.035*k2+sin(u.y*61.-t*23.)*.005*k2+(sn(t*31.)-.5)*.03*k2;u.y+=(sn(t*27.+9.)-.5)*.02*k2+sin(u.x*7.-t*4.1)*.022*k3;
  // полосы едут вверх и вниз, каждая со своей скоростью, и рвут картинку вбок
  for(int i=0;i<4;i++){float q=float(i),y=u.y*(4.+q*q*4.)+t*(mod(q,2.)*2.-1.)*(.7+q*.8),b=floor(y),s=t*(2.2+q*1.7)+h(b+q*9.)*20.,e=fract(s),on=step(1.-(.1+.42*k)*m,h(b*7.3+floor(s)*3.1+q));
    u.x+=on*(h(b*1.7+floor(s))-.5)*(.05+.5*k*k)*sin(e*3.1416)*step(.01,k);}
  // полоса, как на старой кассете
  float by=fract(t*.45)*1.5-.25,w=exp(-pow((u.y-by)*13.,2.));u.x+=w*k2*(.2*sn(t*19.+u.y*90.)-.06);u.y+=w*k2*.03*sin(t*40.);
  // куски страницы съезжают со своих мест и возвращаются
  vec2 c=floor(u*vec2(5.,11.)+vec2(0.,sin(t*.8)));float s=t*(1.4+1.6*h2(c))+h2(c+3.)*9.,e=sin(fract(s)*3.1416);if(h2(c+floor(s))<k3*.62)u+=(vec2(h2(c+floor(s)+1.),h2(c+floor(s)+2.))-.5)*e*vec2(.7,.4)*k3;
  // всё стекает вниз столбиками
  float g=floor(u.x*52.);u.y-=k4*k4*.55*pow(sn(g*.63+t*.35),2.)*smoothstep(-.1,1.,u.y+.35)*(.75+.25*sin(t*3.+g));
  return u;}
vec3 page(vec2 u){u=mix(clamp(u,0.,1.),fract(u),step(.55,k));return texture2D(P,u).rgb;}
void main(){vec2 v0=v;float glow=0.;
  if(z>0.){float a=max(.004,pow(1.-min(z*1.7,1.),2.2)),b=max(.001,1.-pow(clamp((z-.5)*2.,0.,1.),2.));vec2 q=(v-vec2(.5))/vec2(b,a);glow=z*1.6;if(abs(q.x)>.5||abs(q.y)>.5){float l=exp(-abs(v.y-.5)*90.)*step(abs(v.x-.5),b*.5)*(1.-z);gl_FragColor=vec4(vec3(.75,.9,1.)*l,1.);return;}v0=q+.5;}
  vec2 u=warp(v0);float K=k*m,sp=(.004+.03*K*K)*step(.02,k)*(.35+1.3*sn(t*9.))+.02*K*step(.8,sn(t*6.+4.));vec2 o=vec2(sp,sp*.25*sin(t*8.));
  vec3 c=vec3(page(u+o).r,page(u).g,page(u-o).b);
  // след: картинка тянется вбок
  float sm=st(.3,.8)*step(.62,sn(v0.y*26.+t*5.));for(int i=1;i<5;i++)c=mix(c,min(c,page(u+vec2(float(i)*.022*sm,0.))),sm*.8);
  // цветные полосы и негатив только в отдельных полосах, без мигания всего экрана
  float r1=floor(v0.y*34.+t*7.),s1=floor(t*9.+h(r1)*5.);if(h(r1+s1*1.3)<.13*K*K){vec3 q=vec3(step(.5,h(r1+s1)),step(.5,h(r1+s1+1.)),step(.5,h(r1+s1+2.)));float x0=h(r1*3.+s1),x1=x0+.1+.5*h(r1+5.);if(fract(v0.x+t*.6*(h(r1)-.5))>x0&&fract(v0.x)<x1)c=mix(c,q,.85);}
  float r2=floor(v0.y*6.-t*1.3);if(h(r2+floor(t*1.7)*2.)<.3*st(.5,.9))c=1.-c;
  // сквозь разрывы видно Nitro+
  float r3=floor(v0.y*17.+t*3.),s3=floor(t*2.8+h(r3)*3.);float op=step(1.-st(.62,1.)*.8,h(r3*2.1+s3));if(op>0.){vec2 q=v0+vec2((h(r3+s3)-.5)*.22*(1.2-k),0.);vec3 lg=vec3(texture2D(L,q+o*1.5).r,texture2D(L,q).g,texture2D(L,q-o*1.5).b);c=mix(c,lg,op);}
  // снег, строки, края
  float gr=h2(floor(v*px/3.)+floor(t*24.)*17.),bn=smoothstep(.55,.9,sn(v0.y*7.-t*4.));c=mix(c,vec3(gr),K*K*(.1+.75*bn)*step(.35,gr+K*.4));
  c*=1.-.22*K*(.5+.5*sin(v.y*px.y*1.05));c*=1.-.55*K*dot(v-.5,v-.5)*2.;c+=glow*vec3(.7,.85,1.);gl_FragColor=vec4(c,1.);}`;
const BAD='█▓▒░#/\\|01%&$?<>';
export class Glitch{
  constructor(cv,page,bg){this.cv=cv;this.page=page;const g=this.g=cv.getContext('webgl',{alpha:false,antialias:false});if(!g)throw Error('нет WebGL');
    const p=g.createProgram();for(const [t,s] of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    this.u=n=>g.getUniformLocation(p,n);this.bg=bg;this.c=document.createElement('canvas');this.x=this.c.getContext('2d');this.T=[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const [k,v] of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t});g.uniform1i(this.u('P'),0);g.uniform1i(this.u('L'),1);this.U={};for(const n of['t','k','z','asp','m','f','px'])this.U[n]=this.u(n);this.next=0}
  put(i){const g=this.g;g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,this.c)}
  // запомнить, где на странице какие слова, и нарисовать Nitro+ для разрывов
  arm(){const W=this.W=innerWidth,H=this.H=innerHeight,d=this.d=Math.min(devicePixelRatio||1,2),x=this.x;this.cv.width=this.c.width=Math.round(W*d);this.cv.height=this.c.height=Math.round(H*d);this.g.viewport(0,0,this.cv.width,this.cv.height);
    this.btn=[];this.pic=[];this.words=[];const rg=document.createRange(),tw=document.createTreeWalker(this.page,NodeFilter.SHOW_TEXT);
    for(const e of this.page.querySelectorAll('button')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);this.btn.push([r.x,r.y,r.width,r.height,s.backgroundColor,parseFloat(s.borderRadius)||0])}
    for(const e of this.page.querySelectorAll('svg')){const r=e.getBoundingClientRect(),b=e.viewBox.baseVal;this.pic.push([r.x,r.y,r.width/b.width,r.height/b.height,getComputedStyle(e).fill,new Path2D(e.firstElementChild.getAttribute('d'))])}
    while(tw.nextNode()){const n=tw.currentNode,s=getComputedStyle(n.parentElement);for(const w of n.data.matchAll(/\S+/g)){rg.setStart(n,w.index);rg.setEnd(n,w.index+w[0].length);const r=rg.getBoundingClientRect();this.words.push([w[0],r.x,r.y+r.height/2,`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,s.color,s.letterSpacing])}}
    x.setTransform(d,0,0,d,0,0);x.fillStyle='#000';x.fillRect(0,0,W,H);const w=Math.min(W*.86,620),q=w/LOGO_W;x.translate(W/2-w/2,H/2+36*q);x.scale(q,-q);LOGO.forEach((l,i)=>{x.fillStyle=i===5?'#f2c230':'#fff';x.beginPath();for(const [c,...a] of l)c==='M'?x.moveTo(...a):c==='L'?x.lineTo(...a):c==='Q'?x.quadraticCurveTo(...a):c==='C'?x.bezierCurveTo(...a):x.closePath();x.fill()});this.put(1);this.text(0);this.next=0}
  text(k){const x=this.x,d=this.d;x.setTransform(d,0,0,d,0,0);x.fillStyle=this.bg;x.fillRect(0,0,this.W,this.H);for(const [a,b,w,h,c,r] of this.btn){x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}for(const [a,b,w,h,c,p] of this.pic){x.save();x.translate(a,b);x.scale(w,h);x.fillStyle=c;x.fill(p);x.restore()}x.textBaseline='middle';for(const [s,X,Y,f,c,l] of this.words){x.font=f;x.fillStyle=c;x.letterSpacing=l==='normal'?'0px':l;x.fillText(k>.12?[...s].map(a=>Math.random()<k*k*.7?BAD[Math.random()*BAD.length|0]:a).join(''):s,X,Y+1)}this.put(0)}
  draw(t,k,f,z=0,m=1){const g=this.g,U=this.U;if(k>.12&&t>this.next){this.next=t+.13-.07*k;this.text(k)}g.uniform1f(U.t,t);g.uniform1f(U.k,k);g.uniform1f(U.z,z);g.uniform1f(U.m,m);g.uniform1f(U.asp,this.W/this.H);g.uniform2f(U.f,f[0]/this.W,f[1]/this.H);g.uniform2f(U.px,this.W,this.H);g.drawArrays(g.TRIANGLES,0,3)}
  free(){this.g.getExtension('WEBGL_lose_context')?.loseContext()}
}
