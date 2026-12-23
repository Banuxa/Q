"""Общие кирпичики звука: живые записи, оркестр, зал и сведение. Источники и лицензии в CREDITS.md."""
import sys,subprocess,struct,os,tempfile
import numpy as np
STK,FD,SF=sys.argv[1:4];SR=44100;C={};rng=np.random.default_rng(7)
def begin(total,seed=7): # пустая дорожка заданной длины
    global N,dry,wet,ev,rng
    N=int((total+.4)*SR);dry=np.zeros((N,2));wet=np.zeros((N,2));ev=[];rng=np.random.default_rng(seed)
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
# ---------- оркестр: MIDI на лету, играет FluidR3 ----------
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
def finish(out,lufs=-13.5,music=2.1): # оркестр по нотам, зал, громкость, wav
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
    mu=np.frombuffer(r,np.float32).astype(float).reshape(-1,2)[:N];mu=np.pad(mu,((0,N-len(mu)),(0,0)));mu/=max(1e-6,abs(mu).max());music*=bool(ev) # без нот оркестра нет
    # ---------- зал, сведение ----------
    L=int(2.2*SR);k=np.arange(L)/SR;M=2**int(np.ceil(np.log2(N+L)))
    for c in(0,1):
        ir=filt(rng.standard_normal(L)*np.exp(-k*3.4),180,4200);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());wet[:,c]=np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir,M),M)[:N]
    fx=dry+wet*.9;e=np.sqrt(np.convolve((fx**2).mean(1),np.ones(2205)/2205,'same'));duck=1/(1+.8*np.clip(e/.3,0,1)) # музыка уступает взрывам
    x=fx*.62+mu*music*duck[:,None];x=np.tanh(x*1.15);n=int(.35*SR);x[-n:]*=np.linspace(1,0,n)[:,None]
    raw=x.astype(np.float32).tobytes();io=['-f','f32le','-ar',str(SR),'-ac','2','-i','-'] # громкость одним множителем, чтобы удары остались ударами
    m=subprocess.run(['ffmpeg','-hide_banner',*io,'-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode();lu=float(m.split('I:')[-1].split('LUFS')[0])
    subprocess.run(['ffmpeg','-v','error','-y',*io,'-af',f'volume={lufs-lu}dB,alimiter=limit=0.89:level=0','-ar','48000',out],input=raw,check=True)
