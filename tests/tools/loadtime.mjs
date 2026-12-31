// How long the game takes to start: node tests/tools/loadtime.mjs <url> [visits]
// Opens the game's title in a headless Chrome of its own (silent, an empty cache), and again with the cache kept. A line per
// visit, in ms since the start: the files (how many asked for, KB over the line, when the last code was in), when the cards
// to play are there, and what lies between: the world being built. SLOW=1: a phone's line (40 ms away, 20 Mbit/s) and a
// processor half as fast. PROFILE=1: which
// functions the time went to, up to the cards (with all they call; and by themselves). SAVE=1 puts a saved game there first. The other games on this machine count too: do it more than once.
import { spawn } from 'node:child_process';
import { rmSync, readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, visits = 2] = process.argv.slice(2),
  sleep = ms => new Promise(r => setTimeout(r, ms)),
  profile = mkdtempSync(join(tmpdir(), 'unicorn-load-')),
  port = 9700 + Math.floor(Math.random() * 200),
  bin = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium'),
  chrome = spawn(bin, ['--headless=new', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--use-angle=metal', '--window-size=750,313', 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => {
  chrome.kill('SIGKILL');
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
});
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));
setTimeout(() => { console.log('took longer than two minutes: stopped'); process.exit(2); }, 120000).unref();
let page;
for (let i = 0; i < 50 && !page; i++) {
  await sleep(200);
  page = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null);
}
const ws = new WebSocket(page.webSocketDebuggerUrl), pend = new Map();
await new Promise(r => (ws.onopen = r));
let id = 0, wire = 0, asked = 0, same = 0;
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m.result); pend.delete(m.id); }
  if (m.method === 'Network.loadingFinished') wire += m.params.encodedDataLength;
  if (m.method === 'Network.responseReceived') { if (!m.params.response.fromDiskCache && !m.params.response.url.startsWith('data:') && !m.params.response.url.startsWith('blob:')) asked++; }
  if (m.method === 'Network.responseReceivedExtraInfo' && m.params.statusCode === 304) same++;
};
const send = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }),
  ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
await send('Page.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
if (process.env.SLOW) {
  await send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 2.5e6, uploadThroughput: 1e6 });
  await send('Emulation.setCPUThrottlingRate', { rate: 2 });
}
if (process.env.SAVE) {
  const save = readFileSync(new URL('./safari/save.json', import.meta.url), 'utf8');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.getItem('eh-paper-save-1') || localStorage.setItem('eh-paper-save-1', ${JSON.stringify(save)}); } catch (e) {}` });
}
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `performance.setResourceTimingBufferSize(3000);
  { const i = setInterval(() => { if (document.querySelector('.op-picks .savecard, .op-play')) { window.__cards = performance.now(); clearInterval(i); } }, 20); }`
});
for (let v = 1; v <= +visits; v++) {
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(1500);
  wire = asked = same = 0;
  if (process.env.PROFILE) {
    await send('Profiler.enable');
    await send('Profiler.setSamplingInterval', { interval: 500 });
    await send('Profiler.start');
  }
  await send('Page.navigate', { url });
  let r;
  for (let i = 0; i < 400; i++) {
    await sleep(250);
    r = await ev(`window.__cards ? (() => { const js = performance.getEntriesByType('resource').filter(e => /\\.js|esm|three/.test(e.name)), n = performance.getEntriesByType('navigation')[0];
      return { html: n.responseEnd, js: js.length, last: Math.max(...js.filter(e => e.startTime < __cards).map(e => e.responseEnd)), cards: __cards, marks: performance.getEntriesByType('mark').filter(m => /^start:/.test(m.name)).map(m => m.name.slice(6) + ' ' + Math.round(m.startTime)) }; })() : null`);
    if (r) break;
  }
  if (!r) { console.log(`visit ${v}: no cards`); continue; }
  console.log(`visit ${v}: page ${Math.round(r.html)}, code in ${Math.round(r.last)} (${r.js} files, ${asked} asked for, ${same} the same as before, ${Math.round(wire / 1024)} KB), cards ${Math.round(r.cards)}, between ${Math.round(r.cards - r.last)} ${r.marks.join(', ')}`);
  if (process.env.PROFILE) {
    const { profile: p } = await send('Profiler.stop'),
      by = new Map(p.nodes.map(n => [n.id, n])),
      up = new Map(p.nodes.flatMap(n => (n.children || []).map(c => [c, n.id]))),
      own = new Map(),
      all = new Map(),
      add = (m, k, ms) => m.set(k, (m.get(k) || 0) + ms),
      name = n => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
    p.samples.forEach((s, i) => {
      const ms = p.timeDeltas[i] / 1000,
        had = new Set();
      add(own, name(by.get(s)), ms);
      for (let n = s; n !== undefined; n = up.get(n)) had.add(name(by.get(n)));
      for (const k of had) add(all, k, ms);
    });
    for (const [what, m] of [['with all they call', all], ['by themselves', own]])
      console.log(`--- ${what} ---\n` + [...m].sort((a, b) => b[1] - a[1]).slice(0, +process.env.TOP || 60).map(([k, v]) => v.toFixed(0).padStart(6) + '  ' + k).join('\n'));
    // WHO=<function>: who called it, and for how long
    if (process.env.WHO) {
      const who = new Map();
      p.samples.forEach((s, i) => {
        if (by.get(s).callFrame.functionName === process.env.WHO) add(who, [up.get(s), up.get(up.get(s))].map(n => by.get(n) && name(by.get(n))).join(' < '), p.timeDeltas[i] / 1000);
      });
      console.log(`--- who calls ${process.env.WHO} ---\n` + [...who].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => v.toFixed(0).padStart(6) + '  ' + k).join('\n'));
    }
  }
  await sleep(1500);
}
process.exit(0);
