# Makes the sounds of game/animal-sounds.html out of real recordings (CC0, see game/animal-sounds/CREDITS.md):
#   uv run --with numpy,scipy,pyworld,"setuptools<80" python tests/tools/animal-sounds.py <outdir> <rawdir>     (needs ffmpeg)
# <rawdir> holds the recordings (fs/<freesound id>.mp3, one/<opengameart file>); they are not kept in the repository.
#   real    the recording, trimmed          warm    same voice, hiss and harsh highs off, soft start, a small soft room
#   smooth  taken apart into pitch, mouth and breath (WORLD vocoder), the wobble and rasp smoothed out, put together again
#           (grunts and barks have no steady pitch: those are only filtered)
#   story   smooth, and a little higher, rounder and gentler: a picture-book animal
import numpy as np, subprocess, os, sys, pyworld as pw
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.ndimage import gaussian_filter1d, median_filter
SR = 44100; OUT, RAW = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
F = 'fs/%s.mp3'
# name: file, from, to, lowest and highest pitch to look for, how much higher the story one is, start and end fade
SRC = {
 'cow-1':   (F%401636, 2.55, 3.85, 70, 420, 1.12, .12, .15), 'cow-2':   (F%700379, .85, 2.24, 70, 420, 1.12, .12, .22),
 'sheep-1': (F%677221, 0, 1.25, 110, 700, 1.12, .03, .15),  'sheep-2': (F%692899, 2.2, 3.75, 150, 900, 1.06, .05, .2),
 'pig-1':   (F%510974, 0, 1.25, 60, 500, 1.2, .01, .08),    'pig-2':   (F%233173, .72, 1.65, 60, 500, 1.25, .02, .25),
 'duck-1':  (F%517792, .1, .95, 120, 700, 1.0, .01, .2),    'duck-2':  (F%719115, 0, 1.25, 120, 700, 1.0, .01, .1),
 'cat-1':   ('one/kitten_mew-1.wav', .02, .86, 300, 1400, .92, .04, .16), 'cat-2': ('one/cat_softmew.wav', .55, 1.2, 200, 1200, 1.05, .04, .15),
 'dog-1':   (F%630648, .7, 1.15, 120, 900, 1.12, .01, .2),  'dog-2':   (F%270586, .2, 1.15, 120, 900, 1.12, .01, .15)}
def flt(y, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), y)
def load(f, a, b, lo):
    # the quiet hiss of the place goes first (over the whole file, so it can learn it), then the cut
    p = subprocess.run(['ffmpeg','-v','error','-i',f'{RAW}/{f}','-af',f'highpass=f={lo},afftdn=nr=14:nf=-38:tn=1','-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True, check=True).stdout
    return np.frombuffer(p,'f4').astype(float)[int(a*SR):int(b*SR)].copy()
def fade(y, i, o):
    a, b = int(i*SR), int(o*SR); y = y.copy()
    y[:a] *= .5-.5*np.cos(np.linspace(0,np.pi,a)); y[-b:] *= .5+.5*np.cos(np.linspace(0,np.pi,b)); return y
def tame(y, k):
    # evens out jumps in loudness (k: 0 none, 1 flat), so nothing barks at you
    e = np.sqrt(gaussian_filter1d(y*y, .025*SR))+1e-9; top = e.max(); return y*np.maximum(e/top, .06)**(-k)*np.minimum(1,(e/top)/.06)
def mellow(y, cut, body):
    y = y + body*flt(flt(y, 260, 'high', 1), 900, 'low', 1)          # the chest: where a phone still sounds warm
    harsh = sosfiltfilt(butter(1,[2300,4200],'band',fs=SR,output='sos'), y); y = y - .5*harsh
    return flt(y, cut, 'low', 2)
IR = None
def room(y, wet):
    global IR
    if IR is None:
        n = int(.45*SR); t = np.arange(n)/SR; r = np.random.default_rng(3).normal(size=n)*np.exp(-t/.085)*np.minimum(1,t/.012)
        IR = flt(flt(r, 1800, 'low', 1), 200, 'high', 1); IR /= np.sqrt((IR**2).sum())
    y = np.concatenate([y, np.zeros(int(.4*SR))]); return y + wet*fftconvolve(y, IR)[:len(y)]
def vocode(y, lo, hi, pitch, steady, breath, blur, mouth=1.0):
    f0, t = pw.harvest(y, SR, f0_floor=lo, f0_ceil=hi, frame_period=5); f0 = pw.stonemask(y, f0, t, SR)
    sp = pw.cheaptrick(y, f0, t, SR, fft_size=2048); ap = pw.d4c(y, f0, t, SR, fft_size=2048)
    v = f0 > 0; share = v.mean()
    if v.sum() > 4:
        # one unbroken line for the pitch, its jitter ironed out
        l = np.interp(np.arange(len(f0)), np.where(v)[0], np.log(f0[v])); l = gaussian_filter1d(median_filter(l, 9, mode='nearest'), steady)
        f0 = np.where(gaussian_filter1d(v.astype(float), 3) > .25, np.exp(l)*pitch, 0)
    sp = np.exp(gaussian_filter1d(gaussian_filter1d(np.log(sp+1e-16), blur, axis=0), 6, axis=1))   # the mouth moves smoothly
    if mouth != 1:   # a smaller animal: the whole mouth a little shorter
        k = np.arange(sp.shape[1]); sp = np.array([np.interp(k/mouth, k, r) for r in sp])
    ap = np.clip(gaussian_filter1d(ap, blur, axis=0)*breath, 1e-3, 1)
    return pw.synthesize(f0, np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, 5)[:len(y)], share, np.median(f0[f0>0]) if (f0>0).any() else 0
def save(y, name):
    y = flt(y, 80, 'high'); h = flt(y, 250, 'high'); k = int(.02*SR); e = np.sqrt(np.convolve(h*h, np.ones(k)/k, 'same'))
    y = y*(.12/np.sqrt((e[e>.25*e.max()]**2).mean())); y = np.where(abs(y)>.5, np.sign(y)*(.5+.3*np.tanh((abs(y)-.5)/.3)), y)
    y = fade(np.concatenate([y, np.zeros(int(.04*SR))]), .003, .04)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a','96k',f'{OUT}/{name}.m4a'], input=y.astype('f4').tobytes(), check=True)
    s = abs(np.fft.rfft(y))**2; q = np.fft.rfftfreq(len(y),1/SR); return (s*q).sum()/s.sum()
for n, (f, a, b, lo, hi, up, i, o) in SRC.items():
    y = load(f, a, b, 70 if 'cow' in n else 110 if n[:3] in ('pig','dog','she') else 200); y /= abs(y).max(); cat = n.startswith('cat')
    c = [save(fade(y, .006, o), n+'-real')]
    c.append(save(room(mellow(fade(tame(y,.25), i, o), 3400 if not cat else 4200, .7), .22), n+'-warm'))
    s, share, p = vocode(y, lo, hi, 1, 5, .45, 3)
    # a grunt or a bark has hardly any pitch to hold on to: taken apart it comes back as a whisper, so it stays whole
    rough = share < .6
    if rough: s = flt(y, 2400, 'low', 1)
    c.append(save(room(mellow(fade(tame(s,.35), i, o), 3000 if not cat else 3800, .8), .25), n+'-smooth'))
    if rough: s = flt(np.interp(np.arange(0, len(y)-1, up), np.arange(len(y)), y), 1700, 'low', 1)   # a little smaller animal
    else: s, _, _ = vocode(y, lo, hi, up, 9, .2, 5, 1.08 if not cat else 1.0)
    c.append(save(room(mellow(fade(tame(s,.45), max(i,.03), o*1.2), 2300 if not cat else 3000, 1.0), .32), n+'-story'))
    print(n.ljust(8), 'voiced %3d%%  pitch %4d  brightness'%(100*share, p), *['%5d'%x for x in c])
