// How long the game takes to come up, and where that time goes: from navigation to the opening's title (cold cache),
// the modules fetched and the functions that ran longest while it loaded.
//   SERVE=8814 PORT=9414 node cdp.mjs tests/t-paper-loadtime.mjs     (PROFILE=1 for the functions; CPU=4 slows the CPU like a phone)
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  if (process.env.CPU) await t.send('Emulation.setCPUThrottlingRate', { rate: +process.env.CPU });
  if (process.env.PROFILE) { await t.send('Profiler.enable'); await t.send('Profiler.setSamplingInterval', { interval: 200 }); await t.send('Profiler.start'); }
  await t.send('Page.navigate', { url: `http://127.0.0.1:${port}/paper/${process.env.Q || ''}` });
  let ready = null;
  for (let i = 0; i < 600 && !ready; i++) { await t.sleep(100); ready = await t.ev(`document.querySelector('#opening.ready') ? performance.now() : null`); }
  const r = await t.ev(`(() => { const e = performance.getEntriesByType('resource'), n = performance.getEntriesByType('navigation')[0];
    const js = e.filter(x => /\\.js/.test(x.name));
    return { n: e.length, js: js.length, bytes: e.reduce((s, x) => s + (x.decodedBodySize || 0), 0), lastJs: Math.max(...js.map(x => x.responseEnd)),
      three: (e.find(x => /three/.test(x.name)) || {}).responseEnd, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd,
      big: e.filter(x => x.decodedBodySize > 150000).map(x => x.name.split('/').pop() + ' ' + (x.decodedBodySize / 1e3).toFixed(0) + 'k @' + x.responseEnd.toFixed(0)) }; })()`);
  console.log('ready (title) at', ready && ready.toFixed(0), 'ms;', JSON.stringify(r, null, 1));
  // the frames after it: the title and the cards should not stutter while pictures are drawn ahead; then a tap on the
  // card (or the play button of a new game) and the frames as the game begins
  const worst = async ms => {
    await t.ev(`(window.__fr = { max: 0, n: 0, last: performance.now(), on: true }, (function f(now) { const q = window.__fr; if (!q.on) return; q.max = Math.max(q.max, now - q.last); q.last = now; q.n++; requestAnimationFrame(f); })(performance.now()), 0)`);
    await t.sleep(ms);
    return t.ev(`(__fr.on = false, Math.round(__fr.max) + ' ms worst of ' + __fr.n + ' frames')`);
  };
  if (ready) {
    console.log('title and cards:', await worst(4000));
    await t.ev(`(document.querySelector('#opening .savecard.cur') || document.querySelector('#opening button')).click()`);
    console.log('after the tap:  ', await worst(3000));
  }
  if (process.env.PROFILE) {
    const { result: { profile: p } } = await t.send('Profiler.stop');
    const self = new Map(), byUrl = new Map(), dt = new Map();
    for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) || 0) + (p.timeDeltas[i] || 0) / 1000);
    for (const nd of p.nodes) { const ms = dt.get(nd.id) || 0, f = nd.callFrame, u = f.url.split('/').pop() || '(' + f.functionName + ')';
      const k = (f.functionName || '(anon)') + ' ' + u + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + ms); byUrl.set(u, (byUrl.get(u) || 0) + ms); }
    const top = m => [...m].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => v.toFixed(0).padStart(6) + '  ' + k).join('\n');
    console.log('--- self time by file ---\n' + top(byUrl) + '\n--- self time by function ---\n' + top(self));
    // and the time spent inside each function, its callees included (each sample counted once per function)
    const parent = new Map(), byId = new Map(p.nodes.map(nd => [nd.id, nd])), incl = new Map();
    for (const nd of p.nodes) for (const c of nd.children || []) parent.set(c, nd.id);
    for (const [id, ms] of dt) {
      const seen = new Set();
      for (let n = id; n !== undefined; n = parent.get(n)) {
        const f = byId.get(n).callFrame, k = (f.functionName || '(anon)') + ' ' + f.url.split('/').pop() + ':' + f.lineNumber;
        if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + ms); }
      }
    }
    console.log('--- time inside, callees included ---\n' + [...incl].filter(([k]) => /paper\/|\.js/.test(k) && !/three/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, +process.env.TOP || 40).map(([k, v]) => v.toFixed(0).padStart(6) + '  ' + k).join('\n'));
  }
}
