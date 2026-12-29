// Tiny Chrome DevTools driver for interaction tests: node cdp.mjs <script.mjs> (or use t.mjs). Renders on the GPU (Metal):
// ten times faster than the software renderer; GL=soft falls back to SwiftShader.
import { spawn, execFileSync } from 'node:child_process';
import { rmSync, readFileSync, mkdirSync } from 'node:fs';
// On Oscar's Mac the test runs on roodnoot (his GPU server), and here only when that cannot be: .claude/tools/roodnoot.mjs.
// ROOD=0 runs it here. Here at most two games run at a time, over all worktrees; the others wait for their turn.
// A run ends after two minutes, whatever LIMIT says. Only a thorough test the owner asked for runs longer: LONG=1 (15 minutes,
// or LIMIT=<seconds>). The wait for a turn does not count. Set here, before the run may go to roodnoot, which gets the same.
const LONG = process.env.LONG === '1', LIMIT = LONG ? +process.env.LIMIT || 900 : Math.min(+process.env.LIMIT || 120, 120);
process.env.LIMIT = String(LIMIT);
if (process.platform === 'darwin') {
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1));
  const { onRoodnoot, macTurn, freePort } = await import('./.claude/tools/roodnoot.mjs');
  const code = process.env.ROOD !== '0' && process.env.GL !== 'soft' ? await onRoodnoot(process.argv[2]) : null;
  if (code !== null) process.exit(code);
  await macTurn();
  // here after all. Without SERVE and PORT it gets a server and a Chrome of its own (two worktrees on the same ports would
  // test each other's game); with SERVE, that server may not be running, since a test on roodnoot does not need it
  process.env.PORT ||= String(await freePort());
  const serve = (process.env.SERVE ||= String(await freePort()));
  if (!(await fetch(`http://127.0.0.1:${serve}/`, { method: 'HEAD' }).catch(() => null))) {
    const srv = spawn('python3', ['serve.py', serve], { stdio: 'ignore' });
    process.on('exit', () => srv.kill());
    await new Promise(r => setTimeout(r, 800));
  }
}
const port = +process.env.PORT || 9333;   // t.mjs gives every test its own port and profile so they can run side by side
mkdirSync('tmp-shots', { recursive: true });   // (a fresh copy on roodnoot has none, and a test's first picture failed)
// A run never outlives its welcome (2026-12-02: two hung runs had drawn the game for 50 minutes and 2½ hours, load 90 on
// Oscar's Mac). A whole run ends after LIMIT seconds (above), and a page that leaves one call unanswered for
// a minute is stuck: either way the run says so and ends, and Chrome with it.
const CALL_LIMIT = 60;
const stuck = why => { console.log(`STUCK ${why}: ending the run`); try { globalThis.__printWatch && globalThis.__printWatch(); } catch {} console.log('--- page logs ---\n' + (globalThis.__cdpLogs || []).slice(-15).join('\n')); process.exit(2); };
setTimeout(() => stuck(`the run took longer than ${LIMIT} s. Look at less in one run (ONLY=, fewer places)${LONG ? '' : '; LONG=1 is only for a thorough test the owner asked for'}`), LIMIT * 1000).unref();
// Sweep up headless Chromes whose driver was killed outright (kill -9 skips the exit handler below): they hang on
// launchd (parent 1) and keep drawing the game. Only ours: headless, with an eh-cdp-profile.
try {
  for (const line of execFileSync('ps', ['-Ao', 'pid=,ppid=,command='], { encoding: 'utf8' }).split('\n')) {
    const m = line.match(/^\s*(\d+)\s+1\s+.*(?:Google Chrome|chrome) --headless.*--user-data-dir=(\/tmp\/eh-cdp-profile-\d+)/);
    if (!m) continue;
    try { process.kill(+m[1], 'SIGKILL'); } catch {}
    try { rmSync(m[2], { recursive: true, force: true, maxRetries: 3 }); } catch {}
    console.log('swept away a left-behind headless Chrome', m[1], m[2]);
  }
} catch {}
// roodnoot (GL=gpu): its Chromium on the NVIDIA card through EGL (Vulkan runs too, but silently draws no shadows).
// Oscar's Mac: Google Chrome on the GPU. Anywhere else (a claude.ai/code cloud session runs Linux, without a GPU):
// the Chromium installed there, with the software renderer and without the sandbox (it runs as root).
const MAC = process.platform === 'darwin';
const CHROME = process.env.CHROME || (MAC ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium');
const SOFT = process.env.GL ? process.env.GL === 'soft' : !MAC;
// (always silent: a headless Chrome plays the game's music out loud on the Mac; SOUND=1 to hear it)
const chrome = spawn(CHROME, ['--headless=new', ...(process.env.SOUND ? [] : ['--mute-audio']), `--remote-debugging-port=${port}`, ...(MAC ? [] : ['--no-sandbox', '--disable-dev-shm-usage']), ...(SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [MAC ? '--use-angle=metal' : '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist']), ...(process.env.FLAGS ? process.env.FLAGS.split(' ') : []), '--window-size=1200,750', '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--user-data-dir=/tmp/eh-cdp-profile-${port}`, 'about:blank'], { stdio: 'ignore' });
// never leave a headless Chrome running the game behind (it slows the real browser down): close it however this script ends
process.on('exit', () => { try { chrome.kill('SIGKILL'); } catch {} try { rmSync(`/tmp/eh-cdp-profile-${port}`, { recursive: true, force: true, maxRetries: 3 }); } catch {} });   // (and its profile: they had grown to 16 GB in /tmp by 2026-12-01)
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1));
const sleep = ms => new Promise(r => setTimeout(r, ms));
// The game's clock runs three times as fast in a test, and the test's pauses (t.sleep) are a third as long, so a walk or a
// film takes a third of the wait (2026-12-21: the village's home walk went from 79 to 45 s). A test that depends on real
// time stays at normal speed: one that holds a finger or a key down, sets the speed itself, reads the clock, or measures
// speed. SPEED=1 (or 2, 3) decides it by hand.
const source = (() => { try { return readFileSync(process.argv[2], 'utf8'); } catch { return ''; } })();
const TIMED = /speed\(|Input\.|\.key\(|performance\.now|Date\.now|setTimeout|\.fps\b/.test(source) || /perf|loadtime|cost/.test(process.argv[2]);
const SPEED = Math.max(1, Math.min(3, +process.env.SPEED || (TIMED ? 1 : 3)));
console.log(`game speed ${SPEED}x` + (TIMED && !process.env.SPEED ? ' (this test depends on real time)' : ''));
let targets; for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch { } await sleep(200); }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = (globalThis.__cdpLogs = []);
ws.onclose = () => stuck('Chrome closed the connection');
chrome.on('exit', () => stuck('Chrome went away'));
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map(a => a.value ?? a.description).join(' ')); if (m.method === 'Network.loadingFailed' && !m.params.canceled) logs.push('NETFAIL ' + m.params.errorText + ' ' + m.params.requestId); if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push('LOG ' + m.params.entry.text + ' ' + (m.params.entry.url || '')); if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); };
const send = (method, params = {}) => new Promise(r => {
  const i = ++id, timer = setTimeout(() => stuck(`${method} got no answer in ${CALL_LIMIT} s`), CALL_LIMIT * 1000);
  pend.set(i, m => { clearTimeout(timer); r(m); }); ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });   // the profile is reused: never test yesterday's modules
// (each page sets its own speed as soon as the game is there, and says so in __spd)
if (SPEED > 1) await send('Page.addScriptToEvaluateOnNewDocument', { source: `{ const i = setInterval(() => { if (window.__p && __p.speed) { window.__spd = __p.speed(${SPEED}); clearInterval(i); } }, 20); }` });
// a pause in game time: shortened only when the page really runs faster (while it loads, a pause stays as it was)
const pause = async ms => {
  if (SPEED === 1) return sleep(ms);
  const r = await send('Runtime.evaluate', { expression: 'window.__spd || 1', returnByValue: true });
  return sleep(ms / (r.result?.result?.value || 1));
};
// The continuity watchdog (game/watch.js) writes down, in a test page, what Oscar would otherwise point out: camera jumps,
// cuts in plain view, figures set down instead of walking, cards cutting into each other, someone in a solid, her hidden.
// Its notes are taken before each page is left and at the end, and printed as CONTINUITY lines with a picture of the frame
// before (left) and after (right, a red ring where it happens) each in tmp-shots/watch/. WATCHDIR=<dir> puts them elsewhere. WATCH=0: not printed, WATCH=all:
// the pop-ins and outs too.
const watched = [];
let watchPage = '';
async function takeWatch() {
  if (process.env.WATCH === '0') return;
  const r = await send('Runtime.evaluate', { expression: `window.__p && __p.watch ? __p.watch('take') : null`, returnByValue: true });
  const w = r.result && r.result.result && r.result.result.value;
  if (w && w.on) for (const e of w.events) watched.push({ ...e, page: watchPage });
}
function printWatch() {
  if (process.env.WATCH === '0') return;
  const fs = require_fs();
  const counted = watched.filter(e => e.counted), seenOnly = watched.length - counted.length;
  console.log(`--- continuity (game/watch.js): ${counted.length} to look at${seenOnly ? `, ${seenOnly} pop-ins/outs noted` : ''} ---`);
  // (what the last watched run found, for task.sh ship to say before it publishes: in this worktree's own git folder)
  try {
    if (watched.length || watchPage) {
      const gd = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { encoding: 'utf8' }).trim();
      fs.writeFileSync(gd + '/watch-last.json', JSON.stringify({ at: Math.floor(Date.now() / 1000), test: process.argv[2], env: ['ONLY', 'SET', 'SETS', 'FROM', 'TO'].filter(k => process.env[k]).map(k => k + '=' + process.env[k]).join(' '), counted: counted.length, lines: counted.slice(0, 12).map(e => `${e.kind} ${e.who}: ${e.what}${e.label ? ` ("${e.label}")` : ''}${e.toy ? ` (${e.toy})` : ''}`) }));
    }
  } catch {}
  if (!watched.length) return;
  const dir = process.env.WATCHDIR || 'tmp-shots/watch';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.png')) fs.rmSync(dir + '/' + f);
  const show = process.env.WATCH === 'all' ? watched : counted;
  show.forEach((e, i) => {
    const n = String(i + 1).padStart(2, '0'), pics = [];
    if (e.pic) { const f = `${dir}/${n}-${e.kind}.png`; fs.writeFileSync(f, Buffer.from(e.pic.split(',')[1], 'base64')); pics.push(f); }
    const where = [e.label && `"${e.label}"`, e.toy && (e.film ? 'film ' : 'toy ') + e.toy, e.set, e.shot && 'shot ' + e.shot].filter(Boolean).join(', ');
    console.log(`CONTINUITY ${e.kind.padEnd(6)} ${String(e.at).padStart(6)} s  ${e.who}: ${e.what}${e.n > 1 ? ` (${e.n}x)` : ''}${e.dur ? `, ${e.dur} s long` : ''}  [${where}; her ${e.her.join(', ')}]${pics.length ? '  ' + pics.join(' ') : ''}`);
  });
}
globalThis.__printWatch = printWatch;   // (a run that gets stuck still says what the pages before it showed)
let fsMod; const require_fs = () => fsMod;
fsMod = await import('node:fs');
const api = {
  sleep: pause, logs, send,
  // nothing is cached, so wait for the world itself; the little python server sometimes resets a connection on a first load, so try again if it never comes
  async go(url) {
    await takeWatch(); watchPage = url;
    for (let attempt = 0; attempt < 3; attempt++) {
      const t0 = Date.now(); await send('Page.navigate', { url }); await sleep(1500); if (!/debug/.test(url)) break;
      let up = false; for (let i = 0; i < 30 && !up; i++) { up = await this.ev(`!!window.__w && performance.timeOrigin > ${t0 - 50}`); if (!up) await sleep(500); }
      if (up) break; logs.push('RETRY load ' + url);
    }
    await sleep(1500);
  },
  async ev(expr) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) return 'ERR ' + JSON.stringify(r.result.exceptionDetails.exception?.description); return r.result.result.value; },
  async click(x, y) { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' }); },
  async key(k, ms = 500) { const code = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 }[k]; await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, windowsVirtualKeyCode: code }); await sleep(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, windowsVirtualKeyCode: code }); },
  async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); (await import('node:fs')).writeFileSync(file, Buffer.from(r.result.data, 'base64')); },
};
try { const mod = await import(process.cwd() + '/' + process.argv[2]); await mod.default(api); }
catch (e) { console.log('TEST ERROR', e); }
finally { try { await takeWatch(); printWatch(); } catch (e) { console.log('(the watchdog\'s notes could not be read: ' + e.message + ')'); } console.log('--- page logs ---\n' + logs.slice(-15).join('\n')); ws.close(); chrome.kill(); process.exit(0); }
