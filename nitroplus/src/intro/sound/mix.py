#!/usr/bin/env python3
"""Дорожка заставки: живые записи плюс оркестр. Источники и лицензии в CREDITS.md.
python3 mix.py <папка supertuxkart/data> <папка с DS*.wav из freedoom2.wad> <FluidR3_GM.sf2> <выход.wav>"""
import sys
import numpy as np
import kit
from kit import *
D=[.9,2.05,1.35,.5,1.95,1.4,.5,1.85,1.05,.5,2.15,1.05,.55]+[.62]*4+[.46]*4+[.3]*4+[.55,5.3]
T=np.concatenate([[0],np.cumsum(D)]);kit.begin(27.17);rng=kit.rng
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
# ---------- оркестр ----------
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
kit.finish(sys.argv[4])
