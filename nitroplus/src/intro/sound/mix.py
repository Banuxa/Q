#!/usr/bin/env python3
"""Дорожка заставки: живые записи плюс оркестр. Источники и лицензии в CREDITS.md.
python3 mix.py <папка supertuxkart/data> <папка с DS*.wav из freedoom2.wad> <FluidR3_GM.sf2> <выход.wav>"""
import sys,subprocess,struct,os,tempfile
import numpy as np
STK,FD,SF,OUT=sys.argv[1:5];SR=44100;TOTAL=27.17;N=int((TOTAL+.4)*SR);rng=np.random.default_rng(7)
D=[.9,2.05,1.35,.5,1.95,1.4,.5,1.85,1.05,.5,2.15,1.05,.55]+[.62]*4+[.46]*4+[.3]*4+[.55,5.3]
T=np.concatenate([[0],np.cumsum(D)]);dry=np.zeros((N,2));wet=np.zeros((N,2));C={}
def load(n):
    if n not in C:
        f=f'{FD}/DS{n[3:]}.wav' if n.startswith('fd:') else f'{STK}/{n}.ogg'
        r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
        x=np.frombuffer(r,np.float32).astype(float);C[n]=x/max(1e-6,abs(x).max())
    return C[n]
def filt(x,lo=0,hi=0): # плавный срез: lo убирает низ, hi убирает верх
    n=len(x)+2048;F=np.fft.rfft(x,n);f=np.fft.rfftfreq(n,1/SR)
    if lo:F*=1/(1+(lo/np.maximum(f,1))**4)
    if hi:F*=1/(1+(f/hi)**4)
    return np.fft.irfft(F,n)[:len(x)]
def put(n,t,v=1,rate=1,pan=0,rev=.25,start=0,dur=None,fi=.003,fo=.06,lo=0,hi=0,bend=None):
    x=load(n) if isinstance(n,str) else n;x=x[int(start*SR):]
    L=int((dur or len(x)/SR/rate)*SR);r=np.linspace(rate,bend or rate,L);p=np.cumsum(r)-r[0];p=p[p<len(x)-1];x=np.interp(p,np.arange(len(x)),x)
    if lo or hi:x=filt(x,lo,hi)
    a,b=int(fi*SR),min(len(x),int(fo*SR));x=x.copy();x[:a]*=np.linspace(0,1,a)[:len(x)];x[len(x)-b:]*=np.linspace(1,0,b)**1.5
    i=int(t*SR);x=x[:max(0,N-i)];s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*v*1.3
    dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rev
def sub(t,v=1,f0=95,f1=32,d=1.1): # низ, которого нет у старых записей
    k=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-k*9);put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k*3.6),t,v,rev=.05,fi=.002)
def blast(t,v=1,pan=0,r=1): put('sfx/explosion',t,.8*v,r,pan,.5,fo=.5);put('fd:RXPLOD',t,.5*v,.8*r,pan,.5,hi=2600,dur=1.8,fo=1);put('sfx/thunder',t+.03,.35*v,1.1*r,-pan,.5,fo=.8);sub(t,.8*v)
def rifle(t,v=1,pan=0): r=rng.uniform(.94,1.07);put('fd:PISTOL',t,.62*v,r,pan,.35,dur=.3,fo=.2);put('sfx/explosion',t,.3*v,1.9*r,pan,.2,dur=.16,fo=.13,lo=300);sub(t,.22*v,130,55,.16)
def shotgun(t,v=1): put('fd:DSHTGN',t,.75*v,.92,.1,.5,fo=.3);put('sfx/explosion',t,.6*v,1.35,.1,.4,dur=.6,fo=.5);sub(t,.7*v,120,40,.5);put('fd:SGCOCK',t+.3,.45*v,1.05,.15,.2)
def crowd(t,d,v=1,st=3.5,fi=.15,fo=.4): put('sfx/goal_scored',t,.8*v,1,-.5,.3,start=st,dur=d,fi=fi,fo=fo,lo=150);put('sfx/goal_scored',t,.7*v,.93,.5,.3,start=st+.12,dur=d,fi=fi,fo=fo,lo=150) # трибуны: две копии с разной высотой, чтобы шире
def kick(t,v=1): put('fd:PUNCH',t,.95*v,.95,0,.25,fo=.1);put('sfx/hammer',t,.35*v,1.3,0,.2,dur=.12,fo=.1,hi=1800);sub(t,.75*v,150,55,.22);whoosh(t+.03,.42,.8*v,-.2,1.5)
def net(t,v=1): put('sfx/parachute',t,.65*v,1.9,.3,.25,dur=.4,fi=.004,fo=.3);sub(t,.3*v,110,60,.15)
def whoosh(t,d,v=.6,p0=-.6,r=1):
    x=filt(load('sfx/nitro')[SR:int((1+d*r+.1)*SR)],500);n=int(d*SR);x=np.interp(np.arange(n)*r,np.arange(len(x)),x)*np.sin(np.pi*np.linspace(0,1,n)**1.7)**2;put(x,t,v,pan=p0,rev=.4)
def roar(t,d,v=1): put('fd:CYBSIT',t,.7*v,.95,-.1,.6,dur=d,fi=.02,fo=.35);put('fd:BRSSIT',t,.85*v,.58,.1,.6,dur=d,fi=.02,fo=.4,bend=.5);put('fd:BOSSIT',t,.5*v,.7,0,.6,dur=d,fi=.03,fo=.4)
def fire(t,d,v=.6): put('sfx/nitro',t,.5*v,.62,0,.3,start=.5,dur=d,fi=.05,fo=.25,hi=3200);put('fd:FLAMST',t,.5*v,.8,0,.4)
# ---------- события ----------
q=T[1];[blast(q+d,v,p) for d,v,p in[(.2,.75,-.4),(.9,1,.4),(1.47,.6,-.3)]];[rifle(q+.06+i*.19+rng.uniform(0,.05),.3,.8*(-1)**i) for i in range(10)]
for i in range(9): put('sfx/swatter',q+.05+i*.2,.13,rng.uniform(1.7,2.3),.8*(-1)**i,.15,dur=.14)
q=T[2];[rifle(q+.1235*i,.8,-.12) for i in range(1,12)];blast(q+.59,.9,.3);blast(q+.85,.8,.5,.9)
q=T[4];put('sfx/car_accel',q,.75,.95,-.1,.15,start=.15,dur=1.98,fo=.12,bend=1.35);put('sfx/car_revup',q,.4,1.05,.5,.15,start=.3,dur=1.9,fo=.2);put('sfx/nitro',q+.45,.55,1.05,0,.3,dur=1.5,fi=.02,fo=.25);sub(q+.45,.6);whoosh(q+.05,.45,.5,-.8);whoosh(q+.85,.5,.6,.8)
q=T[5];put('sfx/car_accel',q,.6,1.25,-.4,.15,start=.9,dur=1.4,fo=.2);put('sfx/car_revup',q,.45,1.15,.4,.15,start=.6,dur=1.4,fo=.2);put('sfx/metal_clang',q+.44,.8,1.05,0,.5,dur=1,fo=.5);put('sfx/hammer',q+.44,.55,.8,0,.4);put('sfx/skid',q+.4,.2,.9,.2,.35,dur=1.0,fi=.03,fo=.35);sub(q+.44,.5)
q=T[7];crowd(q,1.15,.32);kick(q+1.114);crowd(q+1.1,.95,.5,2.2,fo=.2)
q=T[8];net(q+.25);crowd(q+.18,1.55,1.05,.55,fi=.06,fo=.75)
q=T[10];put('sfx/dark',q-.2,.35,.7,0,.5,dur=1.4,fi=.4,fo=.4);fire(q,2,.45);put('fd:HOOF',q+.05,.6,.7,0,.6);put('fd:VILSIT',q+.1,.7,.55,0,.6,dur=.95,fo=.3);whoosh(q+.6,.45,1.1,0,.7);blast(q+1.02,1.15);put('sfx/metal_clang',q+1.03,.7,.75,.2,.6,dur=1.1,fo=.6);put('sfx/hammer',q+1.03,.6,.6,.2,.5)
q=T[11];roar(q,1.2,1);fire(q+.1,1.05,1.1)
# быстрый монтаж
q=T[13];put('sfx/parachute',q,.4,1,0,.3,dur=.6);whoosh(q,.62,.6,0,.8)
q=T[14];put('sfx/car_accel',q,.7,1.3,0,.2,start=1,dur=.62,fo=.1);put('sfx/nitro',q,.45,1.1,0,.2,start=.5,dur=.62,fo=.1)
q=T[15];crowd(q,.75,.95,1.0,fi=.02,fo=.2)
q=T[16];whoosh(q+.05,.45,1,.3,.9);put('sfx/metal_clang',q+.3,.35,1.5,.2,.6,dur=.4)
q=T[17];put('sfx/clock',q,.9,1,0,.3,dur=.46);put('sfx/hammer',q+.02,.35,.7,0,.6,dur=.4,fo=.3);whoosh(q+.1,.36,.5,.4,1.2)
q=T[18];put('sfx/car_revup',q,.5,1.3,-.3,.1,start=.8,dur=.46);put('sfx/metal_clang',q,.6,1.15,0,.3,dur=.46);put('sfx/skid',q,.18,1,.2,.2,dur=.45)
q=T[19];kick(q+.114);crowd(q,.5,.5,2.2,fi=.02,fo=.1)
q=T[20];roar(q,.6,.8);fire(q,.5,1)
blast(T[21],.7,-.2);put('sfx/car_accel',T[22],.7,1.4,0,.1,start=1.2,dur=.3);net(T[23]+.08,1);crowd(T[23],.4,1,.9,fi=.02,fo=.12);blast(T[24],1.2)
q=T[26];whoosh(q-.02,.3,.35,0,1.2);put('sfx/hammer',q+.1,.25,.7,0,.6);whoosh(q+.48,.46,.8,-.5,1.1);put('sfx/explosion',q+.9,.5,.7,0,.6,fo=.7);sub(q+.9,.9);whoosh(q+2,.7,.18,-.3,1.4);put('sfx/hammer',q+3.05,.2,.8,.3,.7)
# ---------- оркестр: MIDI на лету, играет FluidR3 ----------
ev=[]
CH={'str':0,'trem':1,'brass':2,'horn':3,'choir':4,'timp':5,'taiko':6,'bass':7,'tub':8,'kit':9,'trb':10,'pizz':11}
PR={'str':48,'trem':44,'brass':61,'horn':60,'choir':52,'timp':47,'taiko':116,'bass':43,'tub':14,'trb':57,'pizz':45}
def note(c,k,t,d,v): ev.append((max(0,t),1,CH[c],k,int(min(127,v))));ev.append((max(0,t+d),0,CH[c],k,0))
def slam(t,v=1,root=38,d=.8):
    for k in(root-12,root):note('taiko',k+12,t,.5,120*v);note('timp',k+0,t,.8,118*v)
    note('kit',36,t,.3,120*v);note('kit',49,t,1.5,82*v);note('kit',41,t,.4,115*v)
    for k in(root-2+2,root+7,root+12):note('trb',k,t,d,112*v);note('horn',k+12,t,d,100*v)
    for k in(root-12,root):note('bass',k,t,d,120*v)
    for k in(root+24,root+27,root+31):note('str',k,t,d*.8,96*v)
def drive(a,b,step,root,v=1,pat=(0,0,12,0,0,10,0,7)): # струнное остинато и барабаны
    i=0;t=a
    while t<b-.03:
        n=root+pat[i%len(pat)];g=(1 if i%4==0 else .78)*v
        note('str',n+12,t,step*.7,112*g);note('str',n,t,step*.7,112*g);note('bass',n-12,t,step*.7,110*g);note('taiko',38 if i%4 else 31,t,.2,(110 if i%4==0 else 62+10*(i%2))*v)
        if i%4==2:note('kit',41,t,.2,88*v)
        i+=1;t+=step
def pad(t,d,ks,v,ins=('trem',)):
    for c in ins:
        for k in ks:note(c,k,t,d,v)
for t,v in((.1,62),(.32,46)):note('timp',38,t,.5,v);note('taiko',26,t,.5,v)
S=.1537
slam(T[1],.95);drive(T[1]+S,T[3],S,38,.85);pad(T[1],T[3]-T[1],(62,65),84);slam(T[2],.7,36,.5)
slam(T[4],.95,40);drive(T[4]+S,T[6],S*.94,40,.9,(0,12,0,10,0,12,7,10));pad(T[4],T[6]-T[4],(64,67,71),80);slam(T[5],.75,43,.5)
pad(T[7],1.85,(50,57,62,66),66,('trem',));[note('timp',38,T[7]+i*.2785,.2,58+5*i) for i in range(4)];slam(T[7]+1.114,.75,38,.5);slam(T[8]+.25,1,38,.8);pad(T[8]+.25,1.0,(62,66,69,74),92,('horn','trem','choir'));drive(T[8]+.25+S,T[9],S,38,.85,(0,12,7,12,4,12,7,12))
pad(T[10],1.0,(38,45,50,53),84,('choir','trem'));[note('timp',38,T[10]+i*.07,.1,45+5*i) for i in range(14)];slam(T[10]+1.02,1.05,36,1.1);slam(T[11],.8,35,.9);pad(T[11],1.05,(59,62,65,71),98,('choir','trem'))
R=[38,38,41,43,45,45,46,46,48,48,49,49]
for i in range(12):slam(T[13+i],.8+.02*i,R[i]-(12 if R[i]>45 else 0),D[13+i]*.8);pad(T[13+i],D[13+i],(R[i]+24,R[i]+27,R[i]+31),80+3*i,('choir','trem','horn'))
drive(T[13]+.155,T[17],.155,38,.8);drive(T[17]+.115,T[21],.115,45-12,.9);drive(T[21],T[25],.075,37,.95,(0,12))
q=T[26];note('timp',38,q+.02,1,90);note('taiko',26,q+.02,1,110);[note('kit',59 if i%2 else 51,q+.45+i*.045,.2,30+6*i) for i in range(10)]
slam(q+.9,1,38,1.2);note('kit',57,q+.9,3,110)
for k in(38,45,50,57,62,66,69):note('horn',k,q+.9,2.5,96);note('choir',k+12 if k<62 else k,q+.9,2.8,100);note('str',k+12,q+.9,2.8,92)
for k in(26,38):note('bass',k,q+.9,2.8,112);note('trb',k+12,q+.9,1.8,108)
note('timp',38,q+3.0,1,72);note('taiko',31,q+3.0,.6,80)
ev.sort(key=lambda e:(e[0],e[1]));tr=b'\0\xff\x51\x03\x07\xa1\x20'
def vl(n):
    o=[n&127];n>>=7
    while n:o.append(n&127|128);n>>=7
    return bytes(o[::-1])
for n,p in PR.items():tr+=b'\0'+bytes([0xC0|CH[n],p])
last=0
for t,on,c,k,v in ev:
    tk=round(t*960);tr+=vl(tk-last)+bytes([(0x90 if on else 0x80)|c,k,v]);last=tk
tr+=b'\0\xff\x2f\0'
with tempfile.TemporaryDirectory() as d:
    open(d+'/a.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(tr))+tr)
    subprocess.run(['fluidsynth','-ni','-q','-g','.6','-r',str(SR),'-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.polyphony=512','-F',d+'/a.wav',SF,d+'/a.mid'],check=True)
    r=subprocess.run(['ffmpeg','-v','error','-i',d+'/a.wav','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
mu=np.frombuffer(r,np.float32).astype(float).reshape(-1,2)[:N];mu=np.pad(mu,((0,N-len(mu)),(0,0)));mu/=abs(mu).max()
# ---------- зал, сведение ----------
L=int(2.2*SR);k=np.arange(L)/SR;M=2**int(np.ceil(np.log2(N+L)))
for c in(0,1):
    ir=filt(rng.standard_normal(L)*np.exp(-k*3.4),180,4200);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());wet[:,c]=np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir,M),M)[:N]
fx=dry+wet*.9;e=np.sqrt(np.convolve((fx**2).mean(1),np.ones(2205)/2205,'same'));duck=1/(1+.8*np.clip(e/.3,0,1)) # музыка уступает взрывам
x=fx*.62+mu*2.1*duck[:,None];x=np.tanh(x*1.15);n=int(.35*SR);x[-n:]*=np.linspace(1,0,n)[:,None]
raw=x.astype(np.float32).tobytes();io=['-f','f32le','-ar',str(SR),'-ac','2','-i','-'] # громкость одним множителем, чтобы удары остались ударами
m=subprocess.run(['ffmpeg','-hide_banner',*io,'-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode();lu=float(m.split('I:')[-1].split('LUFS')[0])
subprocess.run(['ffmpeg','-v','error','-y',*io,'-af',f'volume={-13.5-lu}dB,alimiter=limit=0.89:level=0','-ar','48000',OUT],input=raw,check=True)
