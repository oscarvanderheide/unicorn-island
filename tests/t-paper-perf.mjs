// Where the frame time goes: per island, the frame rate and a CPU profile of a few seconds of standing still, summed by
// function and by file. Size of a MacBook window at x2 by default (W, H, DPR to change it; SETS=dorp,wei picks the
// islands; Q='&shadows=0' adds to the address; SECS=5 the length of each profile).
//   SERVE=8872 PORT=9472 node cdp.mjs tests/t-paper-perf.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const W = +process.env.W || 1470,
    H = +process.env.H || 900,
    D = +process.env.DPR || 2,
    SECS = +process.env.SECS || 5,
    Q = process.env.Q || '';
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
  await t.send('Profiler.enable');
  await t.send('Profiler.setSamplingInterval', { interval: 200 });
  for (const name of (process.env.SETS || 'dorp,wei,strand,bos,kasteel').split(',')) {
    await t.go(`http://127.0.0.1:${port}/game/?set=${name}&fps${/hz=/.test(Q) ? '' : '&hz=0'}${Q}`);
    for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(+(process.env.WAIT || 4) * 1000);
    // frame times straight from rAF, over the same window as the profile
    await t.ev(`window.__ft = []; (function f(n){ (window.__ftp && __ft.push(n - __ftp)); window.__ftp = n; if (__ft.length < 2000) requestAnimationFrame(f); })(performance.now())`);
    await t.send('Profiler.start');
    await t.sleep(SECS * 1000);
    const { result } = await t.send('Profiler.stop');
    const s = await t.ev('__p.stats()');
    const ft = (await t.ev('__ft')).slice(5).sort((a, b) => a - b);
    const pct = p => ft[Math.floor(ft.length * p)]?.toFixed(1);
    const prof = result.profile;
    const dts = prof.timeDeltas;
    const self = new Map();
    const byId = new Map(prof.nodes.map(n => [n.id, n]));
    for (let i = 0; i < prof.samples.length; i++) {
      const n = byId.get(prof.samples[i]);
      self.set(n.id, (self.get(n.id) || 0) + (dts[i] || 0));
    }
    const total = dts.reduce((a, b) => a + b, 0);
    const byFn = new Map(),
      byFile = new Map();
    for (const [id, us] of self) {
      const cf = byId.get(id).callFrame;
      const file = (cf.url || '').split('/').pop() || cf.functionName || '?';
      const fn = `${cf.functionName || '(anon)'} ${file}:${cf.lineNumber + 1}`;
      byFn.set(fn, (byFn.get(fn) || 0) + us);
      byFile.set(file, (byFile.get(file) || 0) + us);
    }
    const top = (m, k) =>
      [...m]
        .sort((a, b) => b[1] - a[1])
        .slice(0, k)
        .map(([n, us]) => `   ${((100 * us) / total).toFixed(1).padStart(5)}%  ${n}`)
        .join('\n');
    console.log(
      `\n== ${name}: ${s.fps?.toFixed(0)} fps (slowest ${s.worst?.toFixed(0)}), frame ms p50 ${pct(0.5)} p90 ${pct(0.9)} p99 ${pct(0.99)}; ${s.calls} draws, ${(s.tris / 1000).toFixed(0)}k tris, ${(s.px / 1e6).toFixed(1)}M px at x${s.dpr.toFixed(2)}`
    );
    // inclusive time: a node and everything under it, summed by function (what each part of the frame costs)
    const incl = new Map();
    const kids = new Map(prof.nodes.map(n => [n.id, n.children || []]));
    const tot = id => (self.get(id) || 0) + kids.get(id).reduce((a, c) => a + tot(c), 0);
    const seen = new Map();
    const walk = (id, stack) => {
      const cf = byId.get(id).callFrame;
      const key = `${cf.functionName || '(anon)'} ${(cf.url || '').split('/').pop()}:${cf.lineNumber + 1}`;
      if (!stack.has(key)) incl.set(key, (incl.get(key) || 0) + (self.get(id) || 0));
      const s2 = new Set(stack); s2.add(key);
      for (const c of kids.get(id)) walk(c, s2);
      // (self time is added once per distinct ancestor key below)
    };
    // simpler: for each sample, add its time to every distinct function on its stack
    const parent = new Map();
    for (const n of prof.nodes) for (const c of n.children || []) parent.set(c, n.id);
    const inc = new Map();
    for (const [id, us] of self) {
      const keys = new Set();
      for (let q = id; q !== undefined; q = parent.get(q)) {
        const cf = byId.get(q).callFrame;
        keys.add(`${cf.functionName || '(anon)'} ${(cf.url || '').split('/').pop()}:${cf.lineNumber + 1}`);
      }
      for (const k of keys) inc.set(k, (inc.get(k) || 0) + us);
    }
    const busy = total - (byFile.get('(idle)') || 0);
    console.log(' inclusive (of busy time, ' + ((100 * busy) / total).toFixed(0) + '% busy):\n' +
      [...inc].filter(([k]) => !/^\(root\)|^\(anon\) :0/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, +process.env.INCL || 30)
        .map(([n, us]) => `   ${((100 * us) / busy).toFixed(1).padStart(5)}%  ${n}`).join('\n'));
    console.log(' warm queue now: ' + JSON.stringify(await t.ev('(({later, warm}) => ({later, warm}))(__p.stats())')) + ', max frame ' + ft[ft.length - 1]?.toFixed(1) + ' ms, frames over 20 ms: ' + ft.filter(x => x > 20).length + ' of ' + ft.length);
    // hitches: runs of busy samples (no idle between) longer than 20 ms, and what was on the stack during them
    {
      let run = [], runs = [];
      const flush = () => { const ms = run.reduce((a, r) => a + r.us, 0) / 1000; if (ms > 20) runs.push({ ms, run }); run = []; };
      for (let i = 0; i < prof.samples.length; i++) {
        const n = byId.get(prof.samples[i]);
        if (n.callFrame.functionName === '(idle)') flush();
        else run.push({ id: n.id, us: dts[i] || 0 });
      }
      flush();
      for (const { ms, run } of runs.slice(0, 8)) {
        const m = new Map();
        for (const { id, us } of run) {
          const keys = new Set();
          for (let q = id; q !== undefined; q = parent.get(q)) {
            const cf = byId.get(q).callFrame;
            if (cf.url && !/three/.test(cf.url)) keys.add(`${cf.functionName || '(anon)'} ${cf.url.split('/').pop()}:${cf.lineNumber + 1}`);
          }
          for (const k of keys) m.set(k, (m.get(k) || 0) + us);
        }
        const sf = new Map();
        for (const { id, us } of run) { const cf = byId.get(id).callFrame; const k = `${cf.functionName || '(anon)'}:${(cf.url || '').split('/').pop()}`; sf.set(k, (sf.get(k) || 0) + us); }
        console.log(`   self: ` + [...sf].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, us]) => `${k} ${(us / 1000).toFixed(0)}`).join(' | '));
        console.log(` hitch ${ms.toFixed(0)} ms: ` + [...m].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, us]) => `${k} ${(us / 1000).toFixed(0)}`).join(' | '));
      }
    }
    console.log(' by file:\n' + top(byFile, 12));
    console.log(' by function:\n' + top(byFn, 25));
  }
}
