# The roodnoot half of a game test (the Mac half is roodnoot.mjs, which uploads this file with the game and starts it over
# ssh). Two ways in:
#   python3 - check < roodnoot-run.py         may a test start here now? prints "ok" or "busy <why>"
#   python3 .claude/tools/roodnoot-run.py     inside an uploaded run folder: reads one line of JSON {test, env} from stdin,
#                                             runs serve.py and cdp.mjs, and passes on what the test prints
# The test runs in a sealed box (bwrap) that holds the run folder, Node, Chromium and the graphics card, and nothing else
# of this machine: no home folder, no patient data, no keys. When the test ends, or when the Mac hangs up (stdin closes),
# the box and everything in it goes, so no Chrome is ever left drawing here.
import fcntl, glob, json, os, shutil, signal, subprocess, sys, threading, time

HOME = '/localscratch/oheide/tmp/unicorn-island'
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
    # folders of runs whose Mac went away before it could tidy up
    for d in glob.glob(HOME + '/runs/*'):
        if time.time() - os.path.getmtime(d) > 7200:
            shutil.rmtree(d, ignore_errors=True)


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
    n, lock = slot()
    env = {'GL': 'gpu', **job['env']}
    env.update(SERVE=str(18860 + n), PORT=str(19460 + n), CHROME='/usr/bin/chromium', ROOD='0', HOME='/tmp', __GL_SHADER_DISK_CACHE='1', __GL_SHADER_DISK_CACHE_PATH='/shaders', LANG='C.UTF-8', PATH='/node/bin:/usr/bin')
    # (cdp.mjs leaves the watchdog's last word in the git folder, for task.sh ship: give it one)
    subprocess.run(['git', 'init', '-q'], stdin=subprocess.DEVNULL)
    both = 'python3 serve.py "$SERVE" >/dev/null 2>&1 & sleep 0.5; node cdp.mjs "$1" 2>&1'
    test = subprocess.Popen(box(env) + ['sh', '-c', both, 'sh', job['test']], stdin=subprocess.DEVNULL)
    code = test.wait()
    if gone.is_set():
        time.sleep(20)  # (hangup is tidying up, and ends this program when it is done)
    os._exit(code if code >= 0 else 1)


if sys.argv[1:] == ['check']:
    os.makedirs(HOME + '/runs', mode=0o700, exist_ok=True)
    sweep()
    print(check())
else:
    main()
