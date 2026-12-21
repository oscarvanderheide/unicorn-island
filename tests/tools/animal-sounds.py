# Makes the sounds of game/animal-sounds.html: python3 tests/tools/animal-sounds.py <outdir> <rawdir>   (numpy, scipy, ffmpeg)
# People, toys and paper doing the animals, all CC0 from freesound.org. <rawdir>/<freesound id>.mp3 is the preview of each,
# not kept in the repository. They are only cut, levelled and faded. Writes list.json (for the page) and CREDITS.md too.
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
OUT, RAW = sys.argv[1:3]; SR = 44100
# animal: (freesound id, by, what it is, from, to)
LIST = {
 'cow': [(272356,'soundguy528','a person mooing',.08,1.5),(53255,'stomachache','someone else, long moo',.04,2.8),(429945,'Julalvr','a happy moo',.04,2.6),(416691,'FunWithSound','a little child',.1,1.4),(873857,'cb9382','moo box toy',.1,.75)],
 'sheep': [(840342,'Imp_sounds','a person bleating',.33,1.75),(443700,'tusapow','studio, big sheep',0,1.26),(443698,'tusapow','studio, small sheep',.1,1.32),(443696,'tusapow','studio, another',.06,1.16)],
 'pig': [(215049,'vumseplutten1709','scissors in thick paper',3.4,4.02),(392036,'rafaelpicoli','a person snorting',.78,1.62),(848090,'CourtCorg','another person',2.42,3.56),(171474,'qubodup','a silly pig voice',.98,1.6)],
 'duck': [(53258,'stomachache','a person quacking',.1,.8),(841321,'Mystycita','one short quack',0,.47),(547601,'martian','quack quack, grumpy',0,1.08),(448208,'florianreichelt','cartoon squeak',.78,1.4)],
 'cat': [(871576,'qubodup','a man being cute',.05,.8),(871574,'qubodup','short and small',0,.5),(871570,'qubodup','cartoon cat',.03,.75),(53254,'stomachache','someone else',0,1.15),(272350,'soundguy528','a third person',0,.85)],
 'dog': [(53264,'stomachache','a small dog',.84,1.36),(53257,'stomachache','two barks',6.25,7.12)],
 'horse': [(53261,'stomachache','a person whinnying',4.27,6.05),(272355,'soundguy528','someone else',1.95,3.6)],
 'owl': [(53262,'stomachache','hoo, hoo',.1,2.25)],
 'frog': [(53259,'stomachache','ribbit',.06,.72)],
 'hen': [(272357,'soundguy528','a person clucking',.0,2.15)]}
def flt(y,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),y)
os.makedirs(OUT,exist_ok=True); page={}; rows=[]
for a, opts in LIST.items():
    page[a]=[]
    for id,by,what,t0,t1 in opts:
        p=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{RAW}/{id}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
        y=flt(np.frombuffer(p,'f4').astype(float),90,'high')[int(t0*SR):int(t1*SR)].copy()
        i,o=int(.012*SR),int(min(.09,.2*(t1-t0))*SR); y[:i]*=np.linspace(0,1,i); y[-o:]*=.5+.5*np.cos(np.linspace(0,np.pi,o))
        h=flt(y,250,'high'); k=int(.02*SR); e=np.sqrt(np.convolve(h*h,np.ones(k)/k,'same')); y*=.12/np.sqrt((e[e>.25*e.max()]**2).mean())
        y=np.where(abs(y)>.5,np.sign(y)*(.5+.3*np.tanh((abs(y)-.5)/.3)),y); y=np.concatenate([y,np.zeros(int(.04*SR))])
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-c:a','aac','-b:a','96k',f'{OUT}/{a}-{id}.m4a'],input=y.astype('f4').tobytes(),check=True)
        page[a].append([f'{a}-{id}',what]); rows.append(f'| {a}-{id} | {by} | https://freesound.org/s/{id}/ |')
json.dump(page,open(f'{OUT}/list.json','w'),indent=1)
open(f'{OUT}/CREDITS.md','w').write('# Animal sounds (a listening board, not in the game yet)\n\nPeople, toys and paper doing the animals. All CC0 (public domain), licence checked on each page on 2026-12-21; cut and\nlevelled by `tests/tools/animal-sounds.py`.\n\n| File | By | Source |\n|---|---|---|\n'+'\n'.join(rows)+'\n')
