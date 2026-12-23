// Runs a game test on roodnoot instead of on Oscar's Mac (Oscar, 2026-12-23: the tests drained his battery and heated the
// laptop). cdp.mjs calls this by itself on the Mac, so the command stays `node cdp.mjs tests/<test>.mjs`. It uploads this
// worktree's game and tests, runs the test on roodnoot's graphics card (roodnoot-run.py) and brings the pictures (tmp-*/,
// tests/tmp/) back to the same places here. Returns the test's exit code, or null when the test should run on the Mac after
// all: roodnoot is out of reach or busy with Oscar's own work, or the test needs something only the Mac has.
// ROOD=0 runs it on the Mac, ROOD=1 never falls back to the Mac.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, mkdirSync, rmSync, copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { relative, isAbsolute, resolve, join } from 'node:path';

const HOST = 'roodnoot',
  RUNS = '/localscratch/oheide/tmp/unicorn-island/runs',
  RUNNER = '.claude/tools/roodnoot-run.py';
const SSH = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=5', '-o', 'ServerAliveInterval=10', '-o', 'ServerAliveCountMax=3'];

// runs a command to its end; its output comes back, or with `show` goes straight to the screen
const run = (cmd, args, { input = '', show, hold } = {}) =>
  new Promise(done => {
    const to = show ? 'inherit' : 'pipe';
    const p = spawn(cmd, args, { stdio: ['pipe', to, to] });
    let out = '',
      err = '';
    if (!show) {
      p.stdout.on('data', d => (out += d));
      p.stderr.on('data', d => (err += d));
    }
    p.stdin.on('error', () => {});
    // (`hold`: stdin stays open for as long as this program lives. When it closes, roodnoot stops the test)
    if (hold) p.stdin.write(input);
    else p.stdin.end(input);
    p.on('error', e => done({ code: 255, out, err: String(e) }));
    p.on('close', code => done({ code: code ?? 255, out, err }));
  });
const lastLine = s => s.trim().split('\n').pop();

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
  const test = relative(process.cwd(), resolve(script));
  if (test.startsWith('..') || !['game', 'tests', 'serve.py', RUNNER].every(f => existsSync(f)))
    return no('the test is not in this worktree, or this is not its root');
  const src = readFileSync(test, 'utf8');
  if (/execSync|execFile|spawn\(/.test(src)) return no('this test uses programs of the Mac');
  if (/127\.0\.0\.1:\d/.test(src)) return no('this test has a port of its own written in it');
  // the settings the tests read (ONLY, SETS, ...), and nothing else of this Mac's surroundings
  const own = ['SERVE', 'PORT', 'CHROME', 'ROOD', 'HOME', 'PATH'],
    env = {};
  const files = ['cdp.mjs', test, ...readdirSync('tests').filter(f => f.endsWith('.mjs')).map(f => 'tests/' + f)];
  for (const f of files)
    for (const [, n] of readFileSync(f, 'utf8').matchAll(/process\.env\.([A-Z_]+)/g))
      if (!own.includes(n) && process.env[n] !== undefined) env[n] = process.env[n];
  if (Object.values(env).some(v => isAbsolute(v))) return no('a setting names a folder on this Mac');

  const check = await run('ssh', [...SSH, HOST, 'python3 - check'], { input: readFileSync(RUNNER) });
  if (check.code) return no('it cannot be reached');
  if (check.out.trim() !== 'ok') return no(check.out.trim().replace(/^busy /, '') || 'no answer');

  const dir = `${RUNS}/${Date.now()}-${process.pid}`,
    e = ['-e', 'ssh ' + SSH.join(' ')];
  const tidy = () => run('ssh', [...SSH, HOST, `rm -rf ${dir}`]);
  const skip = ['--exclude=/tests/tmp', '--exclude=.DS_Store'];
  const what = ['game', 'tests', 'cdp.mjs', 'serve.py', RUNNER, test].map(f => './' + f);
  const up = await run('rsync', ['-azR', ...e, ...skip, ...what, `${HOST}:${dir}/`]);
  if (up.code) {
    await tidy();
    return no('the upload failed: ' + lastLine(up.err));
  }
  console.log('on roodnoot (ROOD=0 for the Mac)');
  const job = JSON.stringify({ test, env }) + '\n';
  const r = await run('ssh', [...SSH, HOST, `cd ${dir} && exec python3 ${RUNNER}`], { input: job, show: true, hold: true });

  // the pictures, and the watchdog's last word for task.sh ship
  const got = mkdtempSync(join(tmpdir(), 'eh-rood-'));
  try {
    const want = ['/tmp-*/', '/tmp-*/**', '/tests/', '/tests/tmp/', '/tests/tmp/**', '/.git/', '/.git/watch-last.json'];
    const pick = [...want.map(f => '--include=' + f), '--exclude=*'];
    const down = await run('rsync', ['-az', ...e, ...pick, `${HOST}:${dir}/`, got + '/']);
    if (down.code) console.log('the pictures could not be fetched from roodnoot: ' + lastLine(down.err));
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
  if (r.code === 255) return no('the connection broke during the test');
  if (r.code === 75) return no('it is full of other tests');
  return r.code;
}
