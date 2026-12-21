# Makes the sounds of game/animal-sounds.html: python3 tests/tools/animal-sounds.py <outdir>, needs numpy, scipy, ffmpeg.
# The recordings are read from raw/ (fs/<freesound id>.mp3, one/<opengameart file>), not kept here: see CREDITS.md.

import numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt
SR=44100; R=np.random.default_rng(7); OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
def curve(pts,n):
    t=np.linspace(0,1,n); x,y=zip(*pts); y=np.interp(t,x,y); k=max(3,n//25); w=np.hanning(k); w/=w.sum()
    return np.convolve(np.pad(y,k,mode='edge'),w,'same')[k:-k]
def slow(n,hz):   # slow random wander, about -1..1
    m=max(4,int(n/SR*hz)+4); return np.interp(np.linspace(0,m-1,n),np.arange(m),R.normal(size=m)*.6)
def reson(x,f,bw):  # one moving formant (two-pole), unity gain near its peak
    r=np.exp(-np.pi*bw/SR); w=2*np.pi*f/SR; a1=2*r*np.cos(w); a2=-r*r; g=(1-r)*np.sqrt(1-2*r*np.cos(2*w)+r*r)
    y=np.zeros(len(x)); p=q=0.
    for i in range(len(x)):
        v=g[i]*x[i]+a1[i]*p+a2*q; q=p; p=v; y[i]=v
    return y
def call(dur,f0,forms,amp,breath=.1,jit=.01,trem=(0,0),vib=0,sub=0,tilt=1.0,sharp=6):
    """voice box (pulses with wander, breath, roughness) through a moving mouth (formants)"""
    n=int(dur*SR); t=np.arange(n)/SR
    ph=np.cumsum(R.normal(size=n)*0)+0
    wob=np.sin(2*np.pi*trem[0]*t+slow(n,4)*.7) if trem[0] else np.zeros(n)
    f=curve(f0,n)*(1+jit*slow(n,45)+jit*.8*slow(n,9)+vib*wob); ph=np.cumsum(f)/SR; c=ph%1
    src=np.exp(-sharp*c)*np.sin(np.pi*np.minimum(1,c*8))-.13
    if sub: src=src*(1-sub*(np.floor(ph)%2))*(1+sub*.4*slow(n,90))
    nz=R.normal(size=n)*(.35+.65*np.exp(-3*c)); s=src+breath*nz
    s=sosfilt(butter(1,2200*tilt,fs=SR,output='sos'),s)
    y=sum(reson(s,curve(F,n),bw)*g for F,bw,g in forms)
    return y*curve(amp,n)*(1+trem[1]*wob)
def join(*parts):
    n=max(int(at*SR)+len(p) for at,p in parts); y=np.zeros(n)
    for at,p in parts: i=int(at*SR); y[i:i+len(p)]+=p
    return y
def tone(freq,dur,typ,vol,slide=0,vib=0):   # the game's own tone(), same recipe
    n=int((dur+.05)*SR); t=np.arange(n)/SR; f=freq*(slide or 1)**np.minimum(t/dur,1)
    if vib: f=f+freq*.06*np.sin(2*np.pi*vib*t)
    c=(np.cumsum(f)/SR)%1
    w={'sine':np.sin(2*np.pi*c),'triangle':1-4*abs(c-.5),'sawtooth':2*c-1,'square':np.where(c<.5,1.,-1.)}[typ]
    return w*np.where(t<.02,vol*t/.02,vol*(.001/vol)**np.clip((t-.02)/(dur-.02),0,1))
def finish(y,name,lo=70,fi=.006,fo=.05,cut=9000):
    y=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),y); y=sosfilt(butter(2,cut,fs=SR,output='sos'),y)
    a,b=int(fi*SR),int(fo*SR); y[:a]*=np.linspace(0,1,a); y[-b:]*=.5+.5*np.cos(np.linspace(0,np.pi,b))
    # equal loudness: what a phone speaker gives (above 250 Hz), over the loud part only
    h=sosfilt(butter(2,250,'high',fs=SR,output='sos'),y); k=int(.02*SR); e=np.sqrt(np.convolve(h*h,np.ones(k)/k,'same'))
    y=y*(.13/np.sqrt((e[e>.25*e.max()]**2).mean())); pk=abs(y).max(); lim=.8
    if pk>lim: y=np.where(abs(y)>.55,np.sign(y)*(.55+.25*np.tanh((abs(y)-.55)/.25)),y)
    y=np.concatenate([y,np.zeros(int(.04*SR))])
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a','96k',f'{OUT}/{name}.m4a'],input=y.astype('f4').tobytes(),check=True)
    print(name.ljust(10),'%.2fs peak %.2f'%(len(y)/SR,abs(y).max()))
def clip(f,a,b,name,lo=70,**k):
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    finish(np.frombuffer(p,'f4').astype(float)[int(a*SR):int(b*SR)].copy(),name,lo,**k)
# --- now in the game
finish(join((0,tone(150,.9,'sawtooth',.045,.85,5)),(0,tone(300,.7,'sine',.02,.85))),'cow-now',cut=16000)
finish(tone(560,.45,'triangle',.05,.92,14),'sheep-now',cut=16000)
finish(join((0,tone(180,.16,'sawtooth',.06,.8,30)),(.22,tone(200,.14,'sawtooth',.05,.8,30))),'pig-now',cut=16000)
Q=tone  # the later quack in sfx is the one that counts: see below
finish(join((0,Q(520,.12,'square',.05,.6)),(.15,Q(500,.14,'square',.05,.55))),'duck-now',cut=16000)
finish(tone(760,.35,'triangle',.045,.7,6),'cat-now',cut=16000)
finish(join((0,tone(420,.09,'square',.06,.7)),(0,tone(210,.1,'sawtooth',.04,.8))),'dog-now',cut=16000)
# --- made: 1 as real as it gets, 2 rounder and softer
def cow(p,d,br,j): return call(d,[(0,92*p),(.25,118*p),(.6,132*p),(.85,120*p),(1,88*p)],[([(0,230),(.25,300),(.5,520),(.85,430),(1,280)],90,1),([(0,650),(.3,800),(.55,1050),(1,750)],130,.7),([(0,2100),(1,2300)],260,.22)],[(0,0),(.08,.35),(.3,.6),(.55,1),(.85,.8),(1,0)],br,j,sharp=7)
finish(cow(1,1.55,.12,.012),'cow-made1',fo=.12); finish(cow(1.35,1.15,.05,.005),'cow-made2',fo=.12,cut=2600)
def sheep(p,d,br,tr): return call(d,[(0,205*p),(.12,235*p),(.7,225*p),(1,185*p)],[([(0,450),(.15,720),(.8,680),(1,520)],110,1),([(0,1300),(.2,1750),(1,1550)],160,.8),([(0,2700),(1,2650)],260,.45)],[(0,0),(.07,.8),(.3,1),(.75,.8),(1,0)],br,.012,(8.5,tr),.035,sharp=9,tilt=1.4)
finish(sheep(1,.95,.14,.5),'sheep-made1',fo=.09); finish(sheep(1.75,.7,.06,.38),'sheep-made2',fo=.09,cut=4200)
def oink(p,d,br,sb): return call(d,[(0,75*p),(.4,115*p),(1,70*p)],[([(0,380),(.5,620),(1,420)],140,1),([(0,1100),(.5,1500),(1,1150)],220,.8),([(0,2500),(1,2700)],350,.4)],[(0,0),(.15,.8),(.5,1),(1,0)],br,.05,(27,.35),.05,sb,sharp=8,tilt=1.3)
finish(join((0,oink(1,.2,.55,.6)),(.29,oink(1.12,.26,.5,.6))),'pig-made1'); finish(join((0,oink(1.9,.15,.25,.3)),(.24,oink(2.2,.2,.22,.3))),'pig-made2',cut=3600)
def quack(p,d,br): return call(d,[(0,235*p),(.2,262*p),(1,190*p)],[([(0,900),(.25,1250),(1,950)],150,1),([(0,1900),(.3,2250),(1,1800)],220,.8),([(0,3200),(1,3000)],350,.4)],[(0,0),(.1,1),(.5,.85),(1,0)],br,.015,sub=.18,sharp=11,tilt=1.8)
finish(join((0,quack(1.05,.22,.12)),(.3,quack(1,.17,.12)),(.52,quack(.95,.15,.12))),'duck-made1'); finish(join((0,quack(1.45,.15,.05)),(.22,quack(1.35,.16,.05))),'duck-made2',cut=4000)
def meow(p,d,br): return call(d,[(0,480*p),(.25,690*p),(.5,660*p),(1,430*p)],[([(0,480),(.35,1050),(.6,950),(1,520)],170,1),([(0,2500),(.35,1900),(.7,1500),(1,1000)],240,.7),([(0,3600),(1,3300)],400,.3)],[(0,0),(.12,.5),(.35,1),(.7,.65),(1,0)],br,.006,sharp=5,tilt=1.6)
finish(meow(1,.85,.05),'cat-made1',lo=200,fo=.1); finish(meow(1.35,.5,.03),'cat-made2',lo=200,fo=.1,cut=4500)
def woof(p,d,br): return call(d,[(0,260*p),(.25,430*p),(1,210*p)],[([(0,480),(.3,820),(1,480)],160,1),([(0,1100),(.3,1450),(1,1000)],230,.8),([(0,2600),(1,2400)],400,.35)],[(0,0),(.1,1),(.4,.7),(1,0)],br,.03,sub=.2,sharp=6,tilt=1.2)
finish(join((0,woof(1,.17,.35)),(.33,woof(1.04,.16,.35))),'dog-made1'); finish(woof(1.5,.14,.12),'dog-made2',cut=3500)
# --- recordings (all CC0)
F='raw/fs/%s.mp3'
clip(F%401636,2.55,3.85,'cow-real1',fi=.12,fo=.12); clip(F%700379,.85,2.24,'cow-real2',fi=.12,fo=.18)
clip(F%677221,0,1.25,'sheep-real1',lo=120,fo=.1); clip(F%692899,2.2,3.75,'sheep-real2',lo=150,fi=.03,fo=.2)
clip(F%510974,0,1.25,'pig-real1',lo=90,fo=.08); clip(F%233173,.72,1.65,'pig-real2',lo=90,fi=.02,fo=.25)
clip(F%517792,.1,.95,'duck-real1',lo=200,fo=.2); clip(F%719115,0,1.25,'duck-real2',lo=200,fo=.1)
clip('raw/one/kitten_mew-1.wav',.02,.86,'cat-real1',lo=250,fo=.14); clip('raw/one/cat_softmew.wav',.55,1.2,'cat-real2',lo=250,fi=.03,fo=.15)
clip(F%630648,.7,1.15,'dog-real1',lo=120,fo=.2); clip(F%270586,.2,1.15,'dog-real2',lo=120,fo=.15)
