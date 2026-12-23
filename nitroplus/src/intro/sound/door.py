#!/usr/bin/env python3
"""Помехи при запуске приставки: glitch.ogg, пока держат ноль. Музыку с логотипом и флешбеком (nitro.ogg) делает music.py. Источники и лицензии в CREDITS.md.
python3 door.py <папка supertuxkart/data> <папка с DS*.wav из freedoom2.wad> <FluidR3_GM.sf2>"""
import os,subprocess,tempfile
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
