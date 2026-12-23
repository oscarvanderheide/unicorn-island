// Runs a game test on roodnoot instead of on Oscar's Mac (Oscar, 2026-12-23: the tests drained his battery and heated the
// laptop). cdp.mjs calls this by itself on the Mac, so the command stays `node cdp.mjs tests/<test>.mjs`. It uploads this
// worktree's game and tests, runs the test on roodnoot's graphics card (roodnoot-run.py) and brings the pictures (tmp-*/,
// tests/tmp/) back to the same places here. Returns the test's exit code, or null when the test should run on the Mac after
// all: roodnoot is out of reach or busy with Oscar's own work, or the test needs something only the Mac has.
// ROOD=0 runs it on the Mac, ROOD=1 never falls back to the Mac.
// On 2026-12-23 the tunnel to roodnoot got stuck: thirty tests waited on it without end, and the ones that gave up all
// started on the Mac together (load 300). So every step has a time limit, the tests have ssh connections of their own (not
// the shared one Oscar works over), one failure keeps the others away for a while, and the Mac runs MAC_RUNS games at a time.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import {
  existsSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  rmSync,
  copyFileSync,
  mkdtempSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { relative, isAbsolute, resolve, join } from 'node:path';

const HOST = 'roodnoot',
  RUNS = '/localscratch/oheide/tmp/unicorn-island/runs',
  RUNNER = '.claude/tools/roodnoot-run.py';
// PAUSED 2026-12-23 17:10: only ROOD=1 goes to roodnoot, everything else runs on the Mac. The tunnel to roodnoot stopped
// passing anything on, and each failed try restarts it under Oscar's own work. Before this goes back to false: the tunnel
// works, and a test uploads only what changed (the tunnel service allows 5 GB in 30 days; a whole upload is 9 MB).
const PAUSED = true;
const MAC_RUNS = 2,
  LINE = 47391, // the first of the ports that stand for a turn on the Mac
  DOWN = '/tmp/eh-roodnoot-down',
  DOWN_FOR = 180;
const SSH = [
  'ControlMaster=no',
  'ControlPath=none',
  'BatchMode=yes',
  'ConnectTimeout=8',
  'ServerAliveInterval=10',
  'ServerAliveCountMax=3'
].flatMap(o => ['-o', o]);

// whatever still runs when this program ends goes with it (the whole group: rsync has an ssh of its own)
const live = new Set();
const end = p => {
  // (asked to stop, not killed: Oscar's tunnel script has a lock to put away)
  try {
    process.kill(-p.pid, 'SIGTERM');
  } catch {}
};
process.on('exit', () => live.forEach(end));

// runs a command to its end, or for `limit` seconds at most (then its code is 124); its output comes back, or with `show`
// goes straight to the screen
const run = (cmd, args, { input = '', show, hold, limit = 20 } = {}) =>
  new Promise(done => {
    const to = show ? 'inherit' : 'pipe';
    const p = spawn(cmd, args, { stdio: ['pipe', to, to], detached: true });
    let out = '',
      err = '';
    const finish = (code, why) => {
      clearTimeout(timer);
      live.delete(p);
      done({ code, out, err: why || err });
    };
    const timer = setTimeout(() => {
      end(p);
      finish(124, `no answer in ${limit} s`);
    }, limit * 1000);
    live.add(p);
    if (!show) {
      p.stdout.on('data', d => (out += d));
      p.stderr.on('data', d => (err += d));
    }
    p.stdin.on('error', () => {});
    // (`hold`: stdin stays open for as long as this program lives. When it closes, roodnoot stops the test)
    if (hold) p.stdin.write(input);
    else p.stdin.end(input);
    p.on('error', e => finish(255, String(e)));
    p.on('close', code => finish(code ?? 255));
  });
const lastLine = s => s.trim().split('\n').pop();

// a port nobody uses
export const freePort = () =>
  new Promise((done, fail) => {
    const srv = createServer();
    srv.once('error', fail);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => done(port));
    });
  });

// A turn on the Mac: MAC_RUNS games at a time over all worktrees, the others wait. A turn is a port held open, so it is free
// again the moment its holder ends, however it ends.
export async function macTurn() {
  const hold = port =>
    new Promise(done => {
      const srv = createServer();
      srv.once('error', () => done(false));
      srv.listen({ port, host: '127.0.0.1' }, () => {
        srv.unref();
        done(true);
      });
    });
  const t0 = Date.now();
  for (let next = 0; ;) {
    for (let n = 0; n < MAC_RUNS; n++) if (await hold(LINE + n)) return;
    const waited = Math.floor((Date.now() - t0) / 60000);
    if (waited >= next) {
      console.log(`(waiting for a turn on the Mac, where ${MAC_RUNS} games run at a time; ${waited} min so far)`);
      next = waited + 1;
    }
    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));
  }
}

export async function onRoodnoot(script) {
  const no = why => {
    if (process.env.ROOD === '1') {
      console.log(`not run: ${why} (ROOD=1: not on the Mac either)`);
      return 3;
    }
    console.log(`on the Mac, not on roodnoot: ${why}`);
    return null;
  };
  if (!script || !existsSync(script)) return no('no such test file');
  if (PAUSED && process.env.ROOD !== '1') return no('roodnoot is paused, its tunnel is stuck');
  const test = relative(process.cwd(), resolve(script));
  if (test.startsWith('..') || !['game', 'tests', 'serve.py', RUNNER].every(f => existsSync(f)))
    return no('the test is not in this worktree, or this is not its root');
  const src = readFileSync(test, 'utf8');
  if (/execSync|execFile|spawn\(/.test(src)) return no('this test uses programs of the Mac');
  if (/127\.0\.0\.1:\d/.test(src)) return no('this test has a port of its own written in it');
  // the settings the tests read (ONLY, SETS, ...), and nothing else of this Mac's surroundings
  const own = ['SERVE', 'PORT', 'CHROME', 'ROOD', 'HOME', 'PATH'],
    env = {};
  const files = [
    'cdp.mjs',
    test,
    ...readdirSync('tests')
      .filter(f => f.endsWith('.mjs'))
      .map(f => 'tests/' + f)
  ];
  for (const f of files)
    for (const [, n] of readFileSync(f, 'utf8').matchAll(/process\.env\.([A-Z_]+)/g))
      if (!own.includes(n) && process.env[n] !== undefined) env[n] = process.env[n];
  if (Object.values(env).some(v => isAbsolute(v))) return no('a setting names a folder on this Mac');

  const down = why => {
    writeFileSync(DOWN, why);
    return no(`${why} (all tests stay away from it for ${DOWN_FOR / 60} minutes)`);
  };
  const since = existsSync(DOWN) ? (Date.now() - statSync(DOWN).mtimeMs) / 1000 : Infinity;
  if (since < DOWN_FOR) return no(`it did not answer ${Math.round(since)} s ago`);
  const check = await run('ssh', [...SSH, HOST, 'python3 - check'], { input: readFileSync(RUNNER) });
  if (check.code) return down('it cannot be reached: ' + lastLine(check.err));
  if (check.out.trim() !== 'ok') return no(check.out.trim().replace(/^busy /, '') || 'no answer');

  const dir = `${RUNS}/${Date.now()}-${process.pid}`,
    e = ['-e', 'ssh ' + SSH.join(' ')];
  const tidy = () => run('ssh', [...SSH, HOST, `rm -rf ${dir}`]);
  const skip = ['--exclude=/tests/tmp', '--exclude=.DS_Store'];
  const what = ['game', 'tests', 'cdp.mjs', 'serve.py', RUNNER, test].map(f => './' + f);
  const up = await run('rsync', ['-azR', ...e, ...skip, ...what, `${HOST}:${dir}/`], { limit: 120 });
  if (up.code) {
    await tidy();
    return no('the upload failed: ' + lastLine(up.err));
  }
  console.log('on roodnoot (ROOD=0 for the Mac)');
  const job = JSON.stringify({ test, env }) + '\n';
  const r = await run('ssh', [...SSH, HOST, `cd ${dir} && exec python3 ${RUNNER}`], {
    input: job,
    show: true,
    hold: true,
    limit: (+process.env.LIMIT || 900) + 660
  });

  // the pictures, and the watchdog's last word for task.sh ship
  const got = mkdtempSync(join(tmpdir(), 'eh-rood-'));
  try {
    const want = ['/tmp-*/', '/tmp-*/**', '/tests/', '/tests/tmp/', '/tests/tmp/**', '/.git/', '/.git/watch-last.json'];
    const pick = [...want.map(f => '--include=' + f), '--exclude=*'];
    const back = await run('rsync', ['-az', ...e, ...pick, `${HOST}:${dir}/`, got + '/'], { limit: 120 });
    if (back.code) console.log('the pictures could not be fetched from roodnoot: ' + lastLine(back.err));
    const last = join(got, '.git/watch-last.json');
    if (existsSync(last)) {
      const git = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { encoding: 'utf8' }).trim();
      copyFileSync(last, join(git, 'watch-last.json'));
    }
    // (the watchdog's folder holds one run's pictures: the last run's go, as on the Mac)
    const watch = env.WATCHDIR || 'tmp-shots/watch';
    if (existsSync(join(got, watch)) && existsSync(watch))
      for (const f of readdirSync(watch)) if (f.endsWith('.png')) rmSync(join(watch, f));
    for (const d of readdirSync(got)) {
      if (d === '.git') continue;
      mkdirSync(d, { recursive: true });
      await run('rsync', ['-a', `${got}/${d}/`, d + '/']);
    }
  } finally {
    rmSync(got, { recursive: true, force: true });
    await tidy();
  }
  if (r.code === 255 || r.code === 124) return down('the connection broke during the test');
  if (r.code === 75) return no('it is full of other tests');
  return r.code;
}
