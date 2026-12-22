// Saves of the castle island: from before it was rebuilt (she stood on what is water, rock or a closed part now, with and
// without the castle's marks), and a game closed at every stage: she must open on open ground she can walk from.
//   SERVE=8830 PORT=9430 node cdp.mjs tests/t-paper-kasteel-save.mjs
const T4 = { snorkel: true, hook: false, potion: true, wings: true, island: true, boat: 'strand', feathers: ['wei', 'bos', 'strand', 'grot'], oars: true };
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  const url = `http://127.0.0.1:${port}/game/?test`;
  await t.go(url); await until('!!window.__p', 20);
  // (the key a story point writes to: the test slot, never one of the girls' games)
  await t.ev(`__p.storyPoint('The castle island')`); await t.sleep(2500); await until('!!window.__p', 20);
  const key = await t.ev(`Object.keys(localStorage).find(k => (localStorage[k] || '').includes('"point":"The castle island"'))`);
  ok(!!key && key.includes('test'), `the test save is ${key}`);
  const base = JSON.parse(await t.ev(`localStorage[${JSON.stringify(key)}]`));
  const CASES = [
    ['old save at the old landing', [120.2, 6], [], 0], ['old save in the old court', [137.7, 1.4], [], 0], ['old save by the old carousel', [146, 4], [], 0],
    ['old save, had been inside, at the old gate', [137.7, -4], ['trap-gezien'], 3], ['old save with keys, at the old lake', [130, 5], ['sleutel-1', 'poort-1'], 3],
    ['old save after the ending', [137.7, 1.4], ['magie', 'feest'], 3], ['closed in the gardens', [136.7, 2.4], ['kk-boog'], 1], ['closed in the west wing', [121.7, -11.6], ['kk-boog', 'kk-hof'], 2]
  ];
  for (const [n, where, marks, lv] of CASES) {
    // (the castle lay 22 steps further west until 2026-12-22: a save from then has no `isle`, a later one names the
    // island's place as it was)
    const sv = { ...base, where, isle: n.startsWith('closed') ? ['kasteel', 137.75, -0.57] : undefined, seen: [...base.seen, ...marks], point: '', gear: { ...base.gear, ...T4 } };
    // (written as the next page starts: the page that is left saves itself over it)
    const { identifier } = await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage[${JSON.stringify(key)}] = ${JSON.stringify(JSON.stringify(sv))}` });
    await t.ev('(location.reload(), 1)');
    await t.sleep(1500); await until('!!window.__p && !!__p.info().girl', 25); await t.sleep(900); await t.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    const r = await t.ev(`(() => { const i = __p.info(), pl = __p.places('kasteel'), o = __p.toy('orde'); return { set: i.set, girl: i.girl.map(v => +v.toFixed(1)), h: i.h, level: o.level, land: __p.canReach(pl.start[0], pl.start[1]), arch: __p.canReach(pl.mill[0], pl.mill[1]) }; })()`);
    ok(r.set === 'kasteel' && r.h !== null && r.level === lv && r.arch, `${n}: ${JSON.stringify(r)}`);
  }
}
