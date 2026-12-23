#!/usr/bin/env python3
"""Звук запуска приставки: glitch.ogg (пока держат ноль) и nitro.ogg (удар с логотипом, флешбек игр, чёрный экран). Источники и лицензии в CREDITS.md.
python3 door.py <папка supertuxkart/data> <папка с DS*.wav из freedoom2.wad> <FluidR3_GM.sf2>"""
import os,re,subprocess,tempfile
import numpy as np
import kit
from kit import *
HERE=os.path.dirname(os.path.abspath(__file__))
def save(name,lufs,music=2.1):
    with tempfile.TemporaryDirectory() as d:kit.finish(d+'/a.wav',lufs,music);subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/a.wav','-c:a','libvorbis','-q:a','3',f'{HERE}/{name}.ogg'],check=True)

# ---------- помехи: 5 секунд удержания (HOLD в door.js) и .45 с, пока гаснет экран (OFF) ----------
HOLD,OFF=5,.45
kit.begin(HOLD+OFF);rng=kit.rng
def air(a,d,lo,hi,seed): # эфир старого радио, рваный: чем дальше, тем чаще и громче
    x=filt(load('sfx/static-radio')[int(a*SR):int((a+d)*SR)],lo,hi);n=len(x);t=np.arange(n)/SR;k=np.clip(t/HOLD,0,1);r=np.random.default_rng(seed);g=np.zeros(n);p=0
    while p<n/SR:
        q=k[min(n-1,int(p*SR))];L=r.uniform(.03,.22-.13*q);g[int(p*SR):int((p+L)*SR)]=r.uniform(.2,1) if r.random()<.35+.55*q else .1;p+=L
    return x*np.convolve(g,np.ones(90)/90,'same')*(.05+.95*k**1.5)
put(air(65,HOLD+.1,120,5000,1),0,1.5,pan=-.35,rev=.12,fo=.1);put(air(12,HOLD+.1,250,7000,2),0,1.3,pan=.45,rev=.12,fo=.1)
put('sfx/dark',.2,.9,.55,0,.4,dur=4.8,fi=3.4,fo=.1,bend=1.1);put('sfx/forcefield',3.2,.35,.35,0,.5,dur=1.8,fi=1.4,fo=.08,bend=.8)
def shred(n,a,t,d,v,c,rate=1,pan=0): # обрывок записи заедает, как пластинка: один кусочек повторяется
    x=load(n)[int(a*SR):int((a+c)*SR)].copy();e=int(.002*SR);x[:e]*=np.linspace(0,1,e);x[-e:]*=np.linspace(1,0,e);put(np.tile(x,max(1,round(d*rate/c))),t,v,rate,pan,.2,fi=.002,fo=.01)
J=[('sfx/thunder',.05),('sfx/car_accel',1.2),('sfx/goal_scored',1.0),('sfx/explosion',.02),('fd:CYBSIT',.2),('sfx/metal_clang',.0),('sfx/skid',.3),('sfx/nitro',1.0)]
t=.35;i=0
while t<HOLD-.12: # сквозь помехи прорываются игры
    k=t/HOLD;n,a=J[i%len(J)];c=rng.uniform(.03,.085);d=c*rng.integers(2,5);shred(n,a+rng.uniform(0,.15),t,min(d,HOLD-t),.12+.75*k**1.4,c,rng.uniform(.6,1.15),rng.uniform(-.8,.8))
    if k>.45 and i%3==0:put('sfx/hammer',t,.5*k,rng.uniform(.45,.7),-rng.uniform(-.5,.5),.3,dur=.25,fo=.2);sub(t,.5*k,80,34,.3)
    t+=d+rng.uniform(.12,.62)*(1.12-k);i+=1
for p in(-1,1):put('sfx/car_revup',2.6,.32,.35+.02*p,.6*p,.3,start=.6,dur=2.4,fi=2,fo=.03,bend=1.5) # всё разгоняется к концу
put('sfx/metal_clang',HOLD,.8,.6,0,.1,dur=.3,fo=.25);put('sfx/nitro',HOLD,.9,1.6,0,.1,start=1,dur=OFF,fi=.004,fo=.3,bend=.12);sub(HOLD,.8,170,24,.42) # экран схлопнулся
save('glitch',-17)

# ---------- удар, флешбек (длины кадров из flashback.mjs), чёрный экран ----------
CUT=[float(x) for x in re.findall(r"\['\w+','\w+',[\d.]+,[\d.]+,([\d.]+)\]",open(HERE+'/../flashback.mjs').read())]
FB=.95;T=FB+np.concatenate([[0],np.cumsum(CUT)]);B=T[-1];kit.begin(B+2.75);rng=kit.rng
whoosh(0,.3,.5,0,1.2);put('sfx/hammer',.1,.35,.7,0,.6);whoosh(.46,.46,1,-.5,1.1);blast(FB-.05,.75)
q=T[0];[rifle(q+.06+.1*i,.7,.5*(-1)**i) for i in range(4)];blast(q+.24,.9,-.5)
q=T[1];put('sfx/car_accel',q,.9,1.15,0,.2,start=1,dur=.38,fo=.06);put('sfx/nitro',q,.6,1.1,.2,.2,start=.6,dur=.38,fo=.08)
q=T[2];kick(q+.12,1.1);crowd(q,.36,.7,2.2,fi=.02,fo=.06)
q=T[3];put('fd:VILSIT',q,.6,.6,0,.5,dur=.32,fo=.08);put('sfx/metal_clang',q+.06,.9,.75,.2,.6,dur=.9,fo=.6);sub(q+.05,.8)
q=T[4];shotgun(q+.03,.9);q=T[5];put('sfx/car_revup',q,.8,1.3,-.3,.15,start=.8,dur=.26,fo=.05);put('sfx/skid',q,.35,1.1,.3,.2,dur=.25)
q=T[6];whoosh(q-.03,.28,1,.4,1);put('sfx/parachute',q,.6,1.4,0,.3,dur=.24)
q=T[7];net(q+.05,1.1);crowd(q,.24,1,.9,fi=.01,fo=.05);q=T[8];roar(q,.42,1);q=T[9];put('sfx/car_accel',q,.9,1.5,0,.1,start=1.4,dur=.17,fo=.03);put('sfx/metal_clang',q+.05,.6,1.2,0,.3,dur=.4)
crowd(T[10],.16,1.1,1.1,fi=.01,fo=.03);fire(T[11],.16,1.4);put('sfx/nitro',T[12],.9,1.5,0,.1,start=1,dur=.13,fo=.02);rifle(T[13],1);rifle(T[13]+.05,1)
blast(B,1.25);put('sfx/metal_clang',B,.5,.55,0,.8,dur=1.8,fo=1.4);put('sfx/dark',B+.1,.35,.6,0,.5,dur=2.3,fi=.2,fo=1.6)
R=[38,38,41,41,43,43,45,45,46,46,48,48,49,50]
for i,d in enumerate(CUT):slam(T[i],.8+.02*i,R[i]-(12 if R[i]>45 else 0),d*.85);pad(T[i],d,(R[i]+24,R[i]+27,R[i]+31),84+3*i,('choir','trem','horn'))
drive(T[0]+.1,T[4],.1,38,.85);drive(T[4],B,.075,43,.95,(0,12))
[note('kit',59 if i%2 else 51,.5+i*.045,.2,30+6*i) for i in range(10)];slam(B,1.1,38,1.3);note('kit',57,B,2.6,112)
for k in(38,45,50,57,62,66,69):note('horn',k,B,2,98);note('choir',k+12 if k<62 else k,B,2.4,102);note('str',k+12,B,2.3,94)
for k in(26,38):note('bass',k,B,2.3,114);note('trb',k+12,B,1.5,110)
save('nitro',-13.5,1.3)
print('флешбек',round(B-FB,2),'с, черный экран с',round(B,2))
