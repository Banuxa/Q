#!/usr/bin/env python3
"""Музыка запуска приставки: варианты с живыми инструментами. Источники и лицензии в CREDITS.md.
python3 music.py <supertuxkart/data> <DS*.wav из freedoom2.wad> <MuseScore_General_Full.sf2> <sonic-pi/samples> <папка с @audio-samples/piano-velocity8 и 12> <папка с @minicut/music-samples-1 и 2> <вариант|all> <куда>
В приставке стоит вариант action2, он лежит в nitro.ogg (ffmpeg -i 2b.wav -c:a libvorbis -q:a 5 nitro.ogg).
Ритм под флешбек: первый кадр на .95 с, 75 ударов в минуту, четыре удара до чёрного экрана на 4.15 с."""
import sys,os,re,glob,struct,subprocess,tempfile
import numpy as np
import kit
from kit import SR,filt
SP,PN,MC,WHAT,OUT=sys.argv[4:9]
T0,B,END=.95,.8,7.1;HIT=T0+4*B;N=int((END+.3)*SR);NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def wav(f,st=True):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).astype(float).reshape(-1,2)
def midi(s):m=re.match(r'([A-G])(#|b)?(-?\d)$',s);return NOTE[m[1]]+{'#':1,'b':-1,None:0}[m[2]]+12*int(m[3])+12
M=lambda s:[midi(q) for q in s.split()]
def f0(x): # высота ноты по автокорреляции
    y=x.mean(1);y=y[int(.25*SR):int(.25*SR)+16384]
    if len(y)<16384:y=np.pad(x.mean(1),(0,16384))[:16384]
    F=np.fft.rfft((y-y.mean())*np.hanning(len(y)),65536);a=np.fft.irfft(abs(F)**1.2);lo,hi=SR//1500,SR//30;p=a[lo:hi];th=.85*p.max();i=int(np.argmax(p>th))
    while i+1<len(p) and p[i+1]>p[i]:i+=1
    return 69+12*np.log2(SR/(i+lo)/440)
class Inst: # набор записей: берём ближайшую ноту и чуть меняем высоту
    def __init__(s,files,rx,fix=None):
        s.f={};off=[]
        for f in sorted(files):
            m=re.search(rx,os.path.basename(f))
            if m:s.f.setdefault(midi(m[1]),f)
        s.c={}
        if fix is None: # у этих библиотек октавы подписаны по-разному, сверяем с настоящей высотой
            for n in list(s.f)[::3]:off.append(round((f0(wav(s.f[n]))-n)/12))
            fix=int(np.median(off))
        s.f={n+12*fix:f for n,f in s.f.items()};s.fix=fix
    def get(s,k,d,rel=.25,cut=0,start=0):
        n=min(s.f,key=lambda q:abs(q-k))
        if n not in s.c:
            x=wav(s.f[n]);e=abs(x).max(1);i=int(np.argmax(e>.02*e.max()));s.c[n]=x[max(0,i-60):]/e.max()
        x=s.c[n][int(start*SR):];r=2**((k-n)/12);L=min(int((len(x)-2)/r),int((d+rel)*SR));p=np.arange(L)*r;i=p.astype(int);q=(p-i)[:,None];y=x[i]*(1-q)+x[i+1]*q
        h=min(L,int(rel*SR));y[L-h:]*=np.linspace(1,0,h)[:,None]**2
        return np.stack([filt(y[:,c],0,cut) for c in(0,1)],1) if cut else y
class Mix:
    def __init__(s,seed=3):s.d=np.zeros((N,2));s.w=np.zeros((N,2));s.r=np.random.default_rng(seed)
    def add(s,x,t,v=1,pan=0,send=.2,fi=0):
        if t<0:x=x[int(-t*SR):];t=0
        i=int(t*SR);x=x[:max(0,N-i)]*v*np.array([min(1,1-pan),min(1,1+pan)])
        if fi:n=min(len(x),int(fi*SR));x[:n]*=np.linspace(0,1,n)[:,None]
        s.d[i:i+len(x)]+=x;s.w[i:i+len(x)]+=x*send
    def play(s,I,k,t,d,v=1,pan=0,send=.2,h=.006,**o):
        for i,n in enumerate(k if isinstance(k,(list,tuple)) else [k]):s.add(I.get(n,d,**o),t+s.r.uniform(0,h)+i*.004,v*s.r.uniform(.93,1.05),pan,send)
    def hit(s,n,t,v=1,rate=1,pan=0,send=.08,dur=None,lo=0,hi=0,rev=False):
        if n not in C:x=wav(f'{SP}/{n}.flac');C[n]=x/abs(x).max()
        x=C[n]
        if rate!=1:p=np.arange(int((len(x)-2)/rate))*rate;x=x[p.astype(int)]
        if dur:L=min(len(x),int(dur*SR));x=x[:L].copy();h=int(.4*L);x[L-h:]*=np.linspace(1,0,h)[:,None]**1.5
        if lo or hi:x=np.stack([filt(x[:,c],lo,hi) for c in(0,1)],1)
        if rev:x=x[::-1];t-=len(x)/SR
        s.add(x,t,v,pan,send)
    def gm(s,prog,notes,v=1,send=.15,pan=0,lo=0,hi=0,drums=False): # партия инструмента из MuseScore General
        ev=sorted([(t,1,k,int(min(127,q))) for k,t,d,q in notes]+[(t+d,0,k,0) for k,t,d,q in notes],key=lambda e:(e[0],e[1]));ch=9 if drums else 0;tr=b'\0\xff\x51\x03\x07\xa1\x20\0'+bytes([0xC0|ch,prog]);last=0
        def vl(n):
            o=[n&127];n>>=7
            while n:o.append(n&127|128);n>>=7
            return bytes(o[::-1])
        for t,on,k,q in ev:tk=round(t*960);tr+=vl(tk-last)+bytes([(0x90 if on else 0x80)|ch,k,q]);last=tk
        tr+=vl(960*2)+b'\xff\x2f\0'
        with tempfile.TemporaryDirectory() as d:
            open(d+'/a.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(tr))+tr);subprocess.run(['fluidsynth','-ni','-q','-g','.7','-R','0','-C','0','-r',str(SR),'-F',d+'/a.wav',sys.argv[3],d+'/a.mid'],check=True);x=wav(d+'/a.wav').copy()
        x/=abs(x).max()
        if lo or hi:x=np.stack([filt(x[:,c],lo,hi) for c in(0,1)],1)
        s.add(x,0,v,pan,send)
    def sub(s,notes,v=.5,dec=1.2): # мягкий низ под бас
        for k,t,d in notes:
            n=int((d+.08)*SR);q=np.arange(n)/SR;f=440*2**((k-69)/12);x=np.sin(2*np.pi*f*q+1.2*np.exp(-q*30))*np.exp(-q/dec);x+=.18*np.sin(4*np.pi*f*q)*np.exp(-q*4);x[:200]*=np.linspace(0,1,200);h=int(.07*SR);x[-h:]*=np.linspace(1,0,h);s.add(np.stack([x,x],1),t,v,0,0)
    def games(s,v): # звуки игр тихо под музыкой, без взрывов
        kit.begin(END,5);p=kit.put;C2=T0+np.array([0,.4,.8,1.2,1.6,1.8,2,2.2,2.4,2.6,2.8,2.9,3.0,3.1])
        [kit.rifle(C2[0]+.02+.1*i,.45,.4*(-1)**i) for i in range(4)];p('sfx/car_accel',C2[1],.8,1.15,-.2,.2,start=1,dur=.4,fo=.08);p('sfx/nitro',C2[1],.4,1.1,.3,.2,start=.6,dur=.4,fo=.1);kit.kick(C2[2]+.13,.8);kit.crowd(C2[2],.4,.5,2.2,fi=.05,fo=.1)
        kit.fire(C2[3],.4,.9);p('sfx/metal_clang',C2[3]+.05,.4,.75,.2,.6,dur=.7,fo=.5);kit.shotgun(C2[4],.45);p('sfx/car_revup',C2[5],.7,1.3,-.3,.15,start=.8,dur=.2,fo=.05);kit.whoosh(C2[6]-.02,.24,.9,.4,1);kit.net(C2[7]+.04,.8);kit.crowd(C2[7],.22,.8,.9,fi=.01,fo=.05)
        kit.fire(C2[8],.2,1);p('sfx/car_accel',C2[9],.7,1.5,0,.1,start=1.4,dur=.2,fo=.04);kit.crowd(C2[10],.1,.8,1.1,fi=.01,fo=.03);kit.whoosh(HIT-.35,.4,.7,0,1.2)
        x=kit.dry+kit.wet*.3;s.add(x/max(1e-6,abs(x).max()),0,v,0,.15)
    def save(s,name,lufs=-14.5,room=2.4,wet=.9):
        L=int(room*1.3*SR);k=np.arange(L)/SR;m=2**int(np.ceil(np.log2(N+L)));x=s.d.copy();r=np.random.default_rng(11)
        for c in(0,1):
            ir=filt(r.standard_normal(L),220,5200)*np.exp(-k*6.9/room)*(1-np.exp(-k*60))+.6*filt(r.standard_normal(L),220,1800)*np.exp(-k*6.9/room/1.3)*(1-np.exp(-k*25));ir=np.roll(ir,int(.018*SR));ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum());x[:,c]+=wet*np.fft.irfft(np.fft.rfft(s.w[:,c],m)*np.fft.rfft(ir,m),m)[:N]
        # общий тон: подтягиваем к обычному балансу, чтобы и на динамике телефона всё было слышно
        x=np.stack([filt(x[:,c],24) for c in(0,1)],1);b=np.array([25,60,120,250,500,1000,2000,4000,8000,16000]);F=np.fft.rfft(x,axis=0);fr=np.fft.rfftfreq(N,1/SR);P=(abs(F)**2).sum(1);have=np.array([10*np.log10(P[(fr>=a)&(fr<c)].sum()/P.sum()) for a,c in zip(b,b[1:])])
        g=np.clip((np.array([-12,-6.5,-7,-7.5,-8.5,-11.5,-14.5,-18,-22])-have)*.62,-7,9);F*=10**(np.interp(np.log(np.maximum(fr,1)),np.log(np.sqrt(b[:-1]*b[1:])),g)/20)[:,None];x=np.fft.irfft(F,N,axis=0);x/=abs(x).max();e=np.sqrt(np.convolve((x**2).mean(1),np.ones(1323)/1323,'same'));x/=(1+1.6*np.clip(e-.12,0,1))[:,None];x=np.tanh(x*1.3) # лёгкое сжатие
        n=int(1.0*SR);x[-n:]*=(np.cos(np.linspace(0,np.pi,n))[:,None]+1)/2;io=['-f','f32le','-ar',str(SR),'-ac','2','-i','-'];raw=x.astype(np.float32).tobytes()
        l=subprocess.run(['ffmpeg','-hide_banner',*io,'-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode();lu=float(l.split('I:')[-1].split('LUFS')[0])
        subprocess.run(['ffmpeg','-v','error','-y',*io,'-af',f'volume={lufs-lu}dB,alimiter=limit=0.89:level=0',f'{OUT}/{name}.wav'],input=raw,check=True);print(name,'готов')
C={}
G=lambda *p:[f for q in p for f in glob.glob(q,recursive=True)]
soft=Inst(G(PN+'/**/*v8.ogg'),r'^([A-G]#?\d)v8',0);hard=Inst(G(PN+'/**/*v12.ogg'),r'^([A-G]#?\d)v12',0)
vln=Inst(G(MC+'/**/VlnEns_susVib_*_v1.wav'),r'susVib_([A-G]#?\d)');cel=Inst(G(MC+'/**/susvib_*_v1_*.wav'),r'susvib_([A-G]#?\d)');spi=Inst(G(MC+'/**/spic_*_v2_RR1*.wav'),r'spic_([A-G]#?\d)');horn=Inst(G(MC+'/**/MOHorn_sus_*_v2_*.wav'),r'sus_([A-G]#?\d)')
print('октавы',vln.fix,cel.fix,spi.fix,horn.fix)
t=lambda beat:T0+beat*B # удар от начала флешбека

def piano(): # тёплый рояль, струнные, щелчки пальцами
    m=Mix();m.play(soft,M('A4'),.12,1,.55,send=.5);m.play(soft,M('E5'),.52,1,.6,.15,send=.5);m.hit('drum_cymbal_soft',T0,.3,send=.3,rev=True)
    for i,(lo,ch) in enumerate([('D2 A2','F#3 C#4 E4'),('B1 F#2','F#3 A3 D4'),('G1 D2','F#3 B3 D4'),('A1 E2','G3 B3 D4')]):m.play(hard,M(lo),t(i),B,.75,-.1,.15);m.play(soft,M(ch),t(i),B*.95,.5,0,.25);m.play(soft,M(ch),t(i)+.6,.2,.3,0,.2)
    for i,k in enumerate('A4 E5 F#5 A5 F#5 D5 E5 F#5 D5 F#5 A5 B5 A5 B5 C#6 E6'.split()):m.play(hard,midi(k),t(i/4),.35,.42+.012*i,.12,.4)
    m.play(hard,M('D1 D2 A2'),HIT,3,.85,-.1,.2);m.play(soft,M('F#3 A3 C#4 E4'),HIT,3,.6,0,.35);m.play(hard,M('F#5 A5 F#6'),HIT,3,.5,.15,.5);m.play(soft,midi('C#6'),HIT+.8,2,.4,.2,.6);m.play(soft,midi('E6'),HIT+1.2,2,.36,.25,.6)
    for k,a,d in(('F#4',0,1.6),('D4',0,1.6),('A4',1.6,1.6),('D4',1.6,1.6),('A4',3.2,2.4),('F#4',3.2,2.4),('D5',3.2,2.4)):m.add(vln.get(midi(k),d,.5),T0+a,.2,.2,.5,fi=.25)
    for k,a,d in(('D3',0,.8),('B2',.8,.8),('G2',1.6,.8),('A2',2.4,.8),('D3',3.2,2.4)):m.add(cel.get(midi(k),d,.4),T0+a,.24,-.2,.4,fi=.12)
    m.sub([(midi('D2'),t(0),.7),(midi('B1'),t(1),.7),(midi('G1'),t(2),.7),(midi('A1'),t(3),.7),(midi('D1')+12,HIT,1.8)],.3)
    for q in(0,1.75,2,3.5):m.hit('drum_bass_soft',t(q),.7,.9)
    for q in(1,3):m.hit('perc_snap',t(q),.5,1,.1,.35);m.hit('drum_snare_soft',t(q),.22,1,0,.3)
    for i in range(16):m.hit('drum_cymbal_closed',t(i/4),(.12,.05,.09,.06)[i%4]*1.2,1.1,.3,.1)
    m.hit('drum_bass_soft',HIT,.9,.8,send=.3);m.hit('drum_cymbal_soft',HIT,.28,.9,send=.4);m.games(.2);m.save('1-royal',room=2.8)

def night(): # ночной город: электропиано, глубокий бас, трэп-ритм
    m=Mix();ch=[('G3 B3 D4 F#4',0),('G3 B3 C#4 F#4',1),('G3 B3 D4 E4',2),('A3 C4 D#4 G4',3)];rh=[(k,t(i)+j*.006,.62,78) for c,i in ch for j,k in enumerate(M(c))]+[(k,t(i)+.6,.16,60) for c,i in ch for k in M(c)]
    rh+=[(k,HIT+j*.03,2.4,84) for j,k in enumerate(M('G3 B3 D4 F#4 A4'))]+[(midi('B4'),.12,.35,60),(midi('F#5'),.52,.4,66)]+[(midi(k),t(q),.3,74) for k,q in(('B4',.5),('D5',.75),('E5',1.25),('F#5',1.5),('D5',2.25),('E5',2.5),('G5',2.75),('F#5',3.25),('D#5',3.5),('B4',3.75),('E5',4.5),('F#5',5),('B5',5.5))]
    m.gm(4,rh,.62,.35,hi=6000);m.sub([(midi('E1')+q,t(a),d) for q,a,d in((0,0,.5),(0,.75,.15),(5,1,.7),(-4+12,2,.55),(-4+12,2.75,.18),(7,3,.45),(3,3.5,.15),(5,3.75,.14),(0,4,1.9))],.62,1.0)
    m.hit('vinyl_hiss',0,.05,dur=6.8)
    for q in(0,.75,1.75,2,2.75,3.5,4):m.hit('bd_klub',t(q),.75,.95,send=.03)
    for q in(1,3):m.hit('perc_snap',t(q),.55,.95,-.1,.3);m.hit('sn_dolf',t(q),.42,1,.05,.22)
    for i in range(26):
        q=i/8
        if i<16 and i%2:continue
        m.hit('drum_cymbal_closed',t(q),(.2 if i%4==0 else .12)*m.r.uniform(.8,1.1),1.35,.25,.05,dur=.07,lo=5000)
    for i in range(6):m.hit('drum_cymbal_closed',t(3.25+i/8),.1+.02*i,1.35+.05*i,-.25,.05,dur=.06,lo=5000)
    m.hit('drum_cymbal_open',t(1.75),.1,1.2,-.2,.1,dur=.2,lo=4000);m.hit('ambi_swoosh',T0,.35,1.6,0,.3,rev=True);m.hit('perc_snap',HIT,.4,.9,0,.6);m.hit('drum_cymbal_soft',HIT,.2,.8,.1,.5);m.games(.2);m.save('2-noch',room=2.0,wet=.8)

def funk(): # живой фанк: бас, гитара, барабаны, медь
    m=Mix(5);e=midi('E1');b=[(0,0,.17,120),(0,.375,.08,90),(12,.5,.1,115),(10,.75,.12,100),(0,1,.1,112),(7,1.25,.1,96),(10,1.5,.1,105),(12,1.75,.12,115),(5,2,.17,120),(5,2.375,.08,90),(17,2.5,.1,112),(15,2.75,.1,100),(5,3,.1,112),(7,3.25,.1,105),(10,3.5,.1,112),(11,3.75,.12,118),(0,4,.5,124),(12,4.75,.1,105),(10,5,.1,96),(12,5.125,1.5,110)]
    m.gm(33,[(e+k,t(q),d,v) for k,q,d,v in b],.8,.05);m.sub([(e+12+k if k<5 else e+k,t(q),d) for k,q,d,v in b if q in(0,1,2,3,4)],.25,.5)
    g=[];[g.extend((k,t(i/8)+(.012 if i%2 else 0),.05 if i%4 else .11,(104 if i%4==2 else 62+8*(i%3))) for k in M('G4 B4 D5' if i<16 else 'G4 C#5 E5')) for i in range(32) if i%8 not in(0,5)];g+=[(k,HIT+j*.012,2.3,100) for j,k in enumerate(M('E3 B3 D4 G4 B4 F#5'))]
    m.gm(27,g,.42,.15,.45,lo=250);m.gm(4,[(k,t(q),d,80) for q,d in((0,.5),(1.5,.15),(3,.3)) for k in M('D4 G4 B4')]+[(k,t(2),.5,80) for k in M('C#4 G4 B4')]+[(k,HIT,2.5,90) for k in M('D4 F#4 G4 B4')]+[(midi('B4'),.12,.2,70),(midi('D5'),.32,.2,76),(midi('E5'),.52,.35,84)],.4,.25,-.35)
    m.gm(61,[(k,t(q),d,v) for q,d,v in((.75,.1,100),(2.75,.1,104),(3.5,.08,108),(3.75,.12,116)) for k in M('B4 D5 G5')]+[(k,HIT,.45,120) for k in M('E4 B4 D5 G5 B5')],.36,.3,lo=180)
    for q in(0,.75,1.25,2,2.375,3.25,4,4.75,5):m.hit('drum_heavy_kick',t(q),.75,1,send=.05)
    for q in(1,3):m.hit('drum_snare_hard',t(q),.62,1,.05,.25)
    for q in(1.625,2.625,3.625,3.75,3.875):m.hit('drum_snare_soft',t(q),.2+.12*(q>3.5),1,.05,.2)
    for i in range(16):m.hit('drum_cymbal_closed',t(i/4),(.26,.14,.2,.15)[i%4],1.05,.3,.08)
    for i in range(4):m.hit('drum_snare_soft',T0-.4+i*.1,.18+.09*i,1,0,.15)
    m.hit('drum_cymbal_open',t(.5),.12,1.1,.3,.1,dur=.18);m.hit('drum_cymbal_open',t(2.5),.12,1.1,.3,.1,dur=.18);m.hit('drum_cymbal_hard',HIT,.35,1,.1,.3);m.hit('drum_snare_hard',HIT,.4,.9,0,.4);m.games(.17);m.save('3-funk',room=1.3,wet=.6)

def strings(): # струнные играют отрывисто, под ними спокойный бит
    m=Mix(9);base=[('D3','A3','D4','F4'),('C3','A3','C4','F4'),('Bb2','F3','D4','F4'),('C3','G3','D4','E4')];pat=(0,2,1,3,2,1,3,2)
    for i in range(32):
        c=base[i//8];
        if i<16 and i%8 in(1,5):continue
        m.play(spi,midi(c[pat[i%8]]),t(i/8),.28,(.62 if i%4==0 else .42)+.006*i,(-.3,.1,-.1,.3)[pat[i%8]],.3,rel=.12)
    for i,c in enumerate(('D2 D1','F1 F2','Bb1 Bb0','C2 C1')):m.play(hard,M(c),t(i),.75,.6,0,.2)
    for k,q,d in(('A5',.5,.5),('C6',1,.7),('F5',2,.5),('G5',2.5,.4),('E5',3,.7)):m.play(soft,midi(k),t(q),d,.5,.15,.6)
    for k,a,d in(('A4',0,1.7),('D5',1.6,1.7),('A4',3.2,2.4),('F5',3.2,2.4)):m.add(vln.get(midi(k),d,.5),T0+a,.24,.2,.5,fi=.3)
    m.play(hard,M('D1 D2 A2'),HIT,2.8,.75,0,.25);m.play(soft,M('F4 A4 C5 E5'),HIT,2.8,.5,.05,.5);m.play(soft,midi('A5'),HIT+.8,2,.4,.2,.6);m.add(cel.get(midi('D3'),2.4,.6),HIT,.35,-.2,.4,fi=.05);m.play(spi,M('D3 A3 D4'),HIT,.4,.7,0,.4)
    m.play(soft,midi('D5'),.12,.8,.45,0,.6);m.play(soft,midi('A5'),.52,.8,.5,.1,.6);m.sub([(k,t(i),.6) for i,k in enumerate(M('D2 F1 Bb1 C2'))]+[(midi('D2'),HIT,1.7)],.42)
    for q in(0,1.5,2,3.25,3.75,4):m.hit('bd_haus',t(q),.7,.9,send=.05)
    for q in(1,3):m.hit('perc_snap2',t(q),.5,1,0,.35);m.hit('sn_dolf',t(q),.28,.95,0,.3)
    for i in range(16):m.hit('drum_cymbal_closed',t(i/4),(.12,.07,.16,.08)[i%4],1.2,.3,.08,dur=.1,lo=3500)
    m.hit('ambi_swoosh',T0,.3,1.6,0,.3,rev=True);m.hit('drum_cymbal_soft',HIT,.25,.8,0,.5);m.games(.18);m.save('4-strunnye',room=2.4)

def action(level): # мотив «ночного города», энергии больше: 1 плотный бит, 2 ломаный бит вдвое быстрее, 3 ещё гитары и рычащий бас
    m=Mix(4);d=Mix(6);ch=[('G3 B3 D4 F#4',0),('G3 B3 C#4 F#4',1),('G3 B3 D4 E4',2),('A3 C4 D#4 G4',3)]
    mot=[(midi(k),t(q),.3,84) for k,q in(('B4',.5),('D5',.75),('E5',1.25),('F#5',1.5),('D5',2.25),('E5',2.5),('G5',2.75),('F#5',3.25),('D#5',3.5),('B4',3.75))];end=[(midi(k),t(q),.5,78) for k,q in(('E5',4.5),('F#5',5),('B5',5.5))]
    rh=[(k,t(i)+j*.005,.5,84) for c,i in ch for j,k in enumerate(M(c))]+[(k,t(i)+.6,.14,72) for c,i in ch for k in M(c)]+[(k,HIT+j*.02,2.9,92) for j,k in enumerate(M('G3 B3 D4 F#4 A4'))]+[(midi('B4'),.12,.35,64),(midi('F#5'),.52,.4,72)]
    m.gm(4,rh+mot+end,.62,.3,hi=7500);m.gm(11,mot+end,.16+.05*level,.45,.15) # мотив подсвечен вибрафоном
    R=[midi('E1'),midi('A1'),midi('C2'),midi('B1')];pat={1:((0,.4),(.75,.15)),2:((0,.18),(.25,.12),(.625,.09),(.75,.17)),3:((0,.18),(.25,.12),(.5,.09),(.625,.09),(.75,.17))}[level];bass=[(R[i]+(12 if q==.625 else 0),t(i+q),l) for i in range(4) for q,l in pat]+[(R[0],HIT,2.6)]
    m.sub(bass,.27,.8);k=[]
    for n,a,l in bass: # середина баса, чтобы он был слышен и на телефоне
        N1=int((l+.05)*SR);q=np.arange(N1)/SR;f=440*2**((n+12-69)/12);w=sum(np.sin(2*np.pi*f*h*q*(1+u)+u*900)/h for h in range(1,14) for u in((0,) if level==1 else (-.004,.004)));w=np.tanh(filt(w,60,420+260*level)*(.8+.5*level))*np.exp(-q/(.35 if a<HIT-.01 else .8));w[:120]*=np.linspace(0,1,120);w[-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));m.add(np.stack([w,np.roll(w,int(.006*SR)*(level>1))],1),a,.13+.05*level,0,.05)
    if level>1: # быстрый перебор по аккорду
        m.gm(28,[(M(ch[i//8][0])[(0,2,1,3,2,3,1,2)[i%8]]+12,t(i/8),.07,96 if i%4==0 else 74) for i in range(32)],.3,.2,.4,lo=300)
    if level>2:
        m.gm(30,[(n+z,t(q),l,112) for i in range(4) for q,l in((i,.3),(i+.625,.08),(i+.75,.14)) for n in(R[i]+12,) for z in(0,7,12)]+[(R[0]+12+z,HIT,1.6,114) for z in(0,7,12)],.36,.15,-.35,lo=140,hi=4200)
    # барабаны
    if level==1:K=(0,.375,.75,1.75,2,2.375,2.75,3.25,3.5,4);S=(1,3)
    else:K=(0,.625,1.25,2,2.625,2.875,3.25,4);S=(.5,1.5,2.5,3.5)
    for q in K:d.hit('bd_klub',t(q),.8,1,send=.03);d.hit('drum_heavy_kick',t(q),.35+.1*level,1,send=.04)
    for q in S:d.hit('sn_dolf',t(q),.5,1,.05,.2);d.hit('drum_snare_hard',t(q),.22+.13*level,1,0,.2);d.hit('perc_snap',t(q),.35,1,-.1,.3)
    for i in range(32):
        if level==1 and i%2 and i<16:continue
        d.hit('drum_cymbal_closed',t(i/8),(.24 if i%4==0 else .15 if i%2==0 else .11)*d.r.uniform(.85,1.1),1.25,.3 if i%2 else .15,.05,dur=.08,lo=4500)
    if level>1:
        for q in(.875,1.125,1.875,2.125,3.125):d.hit('drum_snare_soft',t(q),.2,1.1,-.1,.12)
    for i in range(4 if level==1 else 8):n=4 if level==1 else 8;d.hit('drum_snare_soft' if i<n-2 else 'drum_snare_hard',HIT-.4+.4*i/n,.18+.4*(i+1)/n,1+.03*i,0,.15) # дробь перед чёрным экраном
    d.hit('ambi_swoosh',T0,.5,1.7,0,.3,rev=True);d.hit('drum_cymbal_hard',HIT,.3,1,0,.35,rev=True,dur=.8);d.hit('drum_cymbal_hard',T0,.2+.07*level,1,.15,.25);d.hit('drum_cymbal_hard',HIT,.26+.07*level,.92,-.1,.4);d.hit('bd_boom',HIT,.55,1,0,.2)
    if level>1:d.hit('drum_cymbal_hard',t(2),.2,1.05,-.2,.2)
    if level>2:[d.hit('drum_tom_'+n+'_hard',t(q),.45,1,p,.2) for n,q,p in(('hi',1.75,.3),('mid',1.875,0),('lo',3.75,-.3),('lo',3.875,-.3))]
    q=np.arange(N)/SR;g=np.ones(N) # музыка приседает под каждую бочку, от этого появляется толчок
    for a in K:z=q-t(a);g*=np.where(z>=0,1-(.3+.08*level)*np.exp(-np.maximum(z,0)/.1),1)
    m.d*=g[:,None];m.w*=g[:,None];m.d+=1.35*d.d;m.w+=1.35*d.w;m.games(.2+.07*level);m.save('2'+'abc'[level-1],lufs=-14,room=1.7,wet=.65)

A={'piano':piano,'night':night,'funk':funk,'strings':strings,'action1':lambda:action(1),'action2':lambda:action(2),'action3':lambda:action(3)}
for k in(A if WHAT=='all' else WHAT.split(',')):A[k]()
