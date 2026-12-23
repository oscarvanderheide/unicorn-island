# The roodnoot half of a game test (the Mac half is roodnoot.mjs, which uploads this file with the game and starts it over
# ssh). Two ways in:
#   python3 - check <worktree> <run> < roodnoot-run.py
#                                             may a test start here now? prints "busy <why>", or "ok <start>" after it
#                                             made the run folder: a copy of what this worktree sent last time (same),
#                                             of another worktree's (other), or nothing yet (none)
#   python3 .claude/tools/roodnoot-run.py     inside the run folder: reads one line of JSON {test, env, key, shots} from
#                                             stdin, runs serve.py and cdp.mjs, and passes on what the test prints
# The tunnel to roodnoot passes 5 GB and then stops (2026-12-23: the tests used it up in a day, and Oscar's own ssh went
# with it). So the Mac sends only the files that changed since this worktree's last run (the copy kept in kept/), and the
# pictures go back as small JPEGs (`shots` pixels wide); the full pictures wait in full/<worktree>/ for a day.
# The test runs in a sealed box (bwrap) that holds the run folder, Node, Chromium and the graphics card, and nothing else
# of this machine: no home folder, no patient data, no keys. When the test ends, or when the Mac hangs up (stdin closes),
# the box and everything in it goes, so no Chrome is ever left drawing here.
import fcntl, glob, json, os, re, shutil, signal, subprocess, sys, threading, time

# (v2: copies of this tool from before 2026-12-23 21:40 look for Node one folder up, do not find it, and run on the Mac.
# They sent the whole game for every test)
HOME = '/localscratch/oheide/tmp/unicorn-island/v2'
KEPT, FULL = HOME + '/kept', HOME + '/full'
SLOTS = 5  # tests side by side (five ran at 55 to 60 frames a second, 2026-12-23)
WAIT = 600  # how long a test waits for a free slot, in seconds


def out(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=10).stdout
    except Exception:
        return ''


def check():
    # roodnoot is for Oscar's own work first: stay away while something of that is computing on the card
    for need in (HOME + '/node/bin/node', '/usr/bin/chromium', '/usr/bin/bwrap'):
        if not os.path.exists(need):
            return f'busy {need} is missing there'
    load = os.getloadavg()[0]
    if load > 12:
        return f'busy its processors are at work (load {load:.0f})'
    free = out(['nvidia-smi', '--query-gpu=memory.free', '--format=csv,noheader,nounits']).strip()
    if not free.isdigit():
        return 'busy its graphics card does not answer'
    if int(free) < 6000:
        return f'busy its graphics card has only {free} MB free'
    for l in out(['nvidia-smi', 'pmon', '-c', '2', '-s', 'u']).splitlines():
        a = l.split()
        if len(a) > 3 and a[0].isdigit() and a[2] == 'C' and a[3].isdigit() and int(a[3]) >= 15:
            return f'busy {a[-1]} is computing on its graphics card'
    return 'ok'


def sweep():
    now = time.time()
    # folders of runs whose Mac went away before it could tidy up (and those the first layout left behind)
    for d in glob.glob(HOME + '/runs/*') + glob.glob(os.path.dirname(HOME) + '/runs/*'):
        if now - os.path.getmtime(d) > 7200:
            shutil.rmtree(d, ignore_errors=True)
    # full pictures older than a day, and the kept copy of a worktree that ran nothing for two weeks
    for top, dirs, files in os.walk(FULL, topdown=False):
        for f in files:
            try:
                if now - os.path.getmtime(top + '/' + f) > 86400:
                    os.remove(top + '/' + f)
            except OSError:
                pass
        try:
            if top != FULL and not os.listdir(top):
                os.rmdir(top)
        except OSError:
            pass
    for d in glob.glob(KEPT + '/*/'):
        if now - os.path.getmtime(d) > 14 * 86400:
            shutil.rmtree(d, ignore_errors=True)
    # (what a run that was stopped while it kept its copy left half done)
    for d in glob.glob(KEPT + '/.new-*') + glob.glob(KEPT + '/.old-*'):
        if now - os.path.getmtime(d) > 3600:
            shutil.rmtree(d, ignore_errors=True)


def name(s):
    # a folder name the Mac sent: one name, never a way to somewhere else
    if not re.fullmatch(r'[A-Za-z0-9_][\w.-]{0,80}', s):
        sys.exit('busy a folder name that cannot be used: ' + s[:40])
    return s


def seed(key, run):
    # The run folder starts as a copy of what this worktree sent last time, with the files' times as the Mac has them, so
    # rsync sends only what changed since. A worktree that is new here starts from the last one that ran: nearly the same.
    src, how = KEPT + '/' + key, 'same'
    if not os.path.isdir(src):
        others = sorted(glob.glob(KEPT + '/*/'), key=os.path.getmtime)
        if not others:
            return 'none'
        src, how = others[-1], 'other'
    dst = f'{HOME}/runs/{run}'
    try:
        with open(KEPT + '/lock', 'w') as f:
            fcntl.flock(f, fcntl.LOCK_SH)
            shutil.copytree(src, dst, symlinks=True)
    except Exception:
        shutil.rmtree(dst, ignore_errors=True)
        return 'none'
    return how


def keep(key):
    # what the Mac just sent (the run folder, before the test writes in it) is this worktree's kept copy from now on
    new, old = f'{KEPT}/.new-{os.getpid()}', f'{KEPT}/.old-{os.getpid()}'
    shutil.copytree('.', new, symlinks=True)
    os.utime(new)
    with open(KEPT + '/lock', 'w') as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        if os.path.isdir(f'{KEPT}/{key}'):
            os.rename(f'{KEPT}/{key}', old)
        os.rename(new, f'{KEPT}/{key}')
    shutil.rmtree(old, ignore_errors=True)


# (runs in the box: a small JPEG next to every picture the test made)
SMALL = '''
import os, sys
from PIL import Image
w = int(sys.argv[1])
for top in [d for d in sorted(os.listdir('.')) if d.startswith('tmp-')] + ['tests/tmp']:
    if os.path.islink(top): continue
    for at, dirs, files in os.walk(top):
        for f in files:
            p = os.path.join(at, f)
            if not f.endswith('.png') or os.path.islink(p): continue
            try:
                im = Image.open(p).convert('RGB')
                # (two pictures side by side, as the watchdog makes them: each of them that wide)
                to = w * 2 if im.width > 3.5 * im.height else w
                if im.width > to: im = im.resize((to, max(1, round(im.height * to / im.width))), Image.LANCZOS)
                im.save(p + '.jpg', quality=65, optimize=True)
            except Exception as e:
                print(f'(no small copy of {p}, it comes whole: {e})', flush=True)
'''


def small(key, width):
    subprocess.run(box({'PATH': '/usr/bin', 'HOME': '/tmp'}) + ['python3', '-c', SMALL, str(width)], stdin=subprocess.DEVNULL, timeout=300)
    # the full pictures move out of the run folder, to where `roodnoot.mjs full <picture>` finds them for a day
    for top in [d for d in os.listdir('.') if d.startswith('tmp-')] + ['tests/tmp']:
        if os.path.islink(top):
            continue
        for at, dirs, files in os.walk(top):
            for f in files:
                p = os.path.join(at, f)
                if f.endswith('.png') and os.path.isfile(p + '.jpg') and not os.path.islink(p) and not os.path.islink(p + '.jpg'):
                    to = f'{FULL}/{key}/{p}'
                    os.makedirs(os.path.dirname(to), exist_ok=True)
                    os.replace(p, to)
                    os.utime(to)


def slot():
    t0, said = time.time(), False
    while time.time() - t0 < WAIT:
        for n in range(SLOTS):
            f = open(f'{HOME}/slot-{n}.lock', 'w')
            try:
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return n, f
            except OSError:
                f.close()
        if not said:
            print(f'(roodnoot: {SLOTS} tests are running already; waiting for one to end)', flush=True)
            said = True
        time.sleep(1)
    os._exit(75)


def box(env):
    a = ['bwrap', '--die-with-parent', '--unshare-user', '--unshare-pid', '--unshare-ipc', '--clearenv']
    a += ['--ro-bind', '/usr', '/usr', '--symlink', 'usr/bin', '/bin', '--symlink', 'usr/lib', '/lib', '--symlink', 'usr/lib64', '/lib64']
    # (what Chromium needs of /etc: its fonts and settings, and the way to the web, where the game fetches three.js)
    for f in ('fonts', 'chromium', 'chromium.d', 'alternatives', 'ld.so.cache', 'resolv.conf', 'hosts', 'nsswitch.conf', 'ssl/certs', 'ca-certificates'):
        a += ['--ro-bind-try', '/etc/' + f, '/etc/' + f]
    a += ['--ro-bind', '/sys', '/sys', '--proc', '/proc', '--dev-bind', '/dev', '/dev', '--tmpfs', '/tmp']
    a += ['--ro-bind', HOME + '/node', '/node', '--bind', os.getcwd(), '/game-test', '--chdir', '/game-test']
    # (the card's driver keeps its built shaders here from one test to the next: the world is up about half a second sooner)
    os.makedirs(HOME + '/shaders', exist_ok=True)
    a += ['--bind', HOME + '/shaders', '/shaders']
    for k, v in env.items():
        a += ['--setenv', k, v]
    return a


def main():
    job = json.loads(sys.stdin.readline())
    test, gone = None, threading.Event()

    def stop(*_):
        if test:
            test.kill()
        os._exit(1)

    def hangup():
        while os.read(0, 4096):
            pass
        # (nobody will come for the pictures any more)
        gone.set()
        if os.path.dirname(os.getcwd()) == HOME + '/runs':
            if test:
                test.kill()
            shutil.rmtree(os.getcwd(), ignore_errors=True)
        stop()

    for s in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(s, stop)
    threading.Thread(target=hangup, daemon=True).start()
    key = name(job['key'])
    try:
        keep(key)
    except Exception as e:
        # (the test runs all the same; the next run sends more)
        print(f'(roodnoot kept no copy of this run: {e})', flush=True)
    n, lock = slot()
    env = {'GL': 'gpu', **job['env']}
    env.update(SERVE=str(18860 + n), PORT=str(19460 + n), CHROME='/usr/bin/chromium', ROOD='0', HOME='/tmp', __GL_SHADER_DISK_CACHE='1', __GL_SHADER_DISK_CACHE_PATH='/shaders', LANG='C.UTF-8', PATH='/node/bin:/usr/bin')
    # (cdp.mjs leaves the watchdog's last word in the git folder, for task.sh ship: give it one)
    subprocess.run(['git', 'init', '-q'], stdin=subprocess.DEVNULL)
    both = 'python3 serve.py "$SERVE" >/dev/null 2>&1 & sleep 0.5; node cdp.mjs "$1" 2>&1'
    test = subprocess.Popen(box(env) + ['sh', '-c', both, 'sh', job['test']], stdin=subprocess.DEVNULL)
    code = test.wait()
    if job.get('shots') and not gone.is_set():
        try:
            small(key, int(job['shots']))
        except Exception as e:
            print(f'(no small pictures, they come whole: {e})', flush=True)
    if gone.is_set():
        time.sleep(20)  # (hangup is tidying up, and ends this program when it is done)
    os._exit(code if code >= 0 else 1)


if sys.argv[1:2] == ['check']:
    for d in ('/runs', '/kept', '/full'):
        os.makedirs(HOME + d, mode=0o700, exist_ok=True)
    sweep()
    say = check()
    print(say + ' ' + seed(name(sys.argv[2]), name(sys.argv[3])) if say == 'ok' and len(sys.argv) > 3 else say)
else:
    main()
