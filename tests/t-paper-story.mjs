// The story's new parts (2026-11-28): the hatching on the hill (the nest, the sun put to bed, the look up at the castle), the
// pumpkin and the witch's shrinking potion, the feathers' episodes.   SERVE=8766 node cdp.mjs tests/t-paper-story.mjs   ONLY=hatch
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `the story point "${name}"`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); await t.sleep(1500); };
  if (!only || only === 'hatch') {
    await point('The meadow: the egg to the nest on the hill');
    const w = await t.ev(`__p.places('wei')`), nest = () => t.ev(`__p.toy('nest')`);
    ok(await t.ev(`__p.quest().stage === 'ei'`), 'the egg is with her'); await t.shot('tmp-shots/h-0-land.png');
    await t.ev(`__p.placeAt(${w.top[0] + 1.6}, ${w.top[1] + .6})`); await t.sleep(2600); await t.shot('tmp-shots/h-1-nest-glows-land.png');
    await t.ev(`__p.tap('nest')`); ok(await until(`__p.toy('nest').inNest`, 8), 'a tap on the nest: the egg hops in'); await t.sleep(1500); await t.shot('tmp-shots/h-2-in-nest-land.png');
    for (let i = 0; i < 3; i++) { await t.ev(`__p.tap('zon')`); await t.sleep(1400); if (i === 0) await t.shot('tmp-shots/h-3-sun-land.png'); }
    ok(await until(`__p.toy('nest').hatching`, 6), 'three taps put the sun to bed: night, and the egg begins to hatch'); await t.sleep(2600); await t.shot('tmp-shots/h-4-glow-land.png');
    ok(await until(`__p.quest().stage === 'baby'`, 6), 'it hatches: the baby unicorn'); await t.sleep(600); await t.shot('tmp-shots/h-5-hatched-land.png');
    await t.sleep(2600); await t.shot('tmp-shots/h-6-sky-land.png'); await t.sleep(2500); await t.shot('tmp-shots/h-7-wag-land.png'); await t.sleep(2200); await t.shot('tmp-shots/h-8-fly-land.png'); await t.sleep(1100); await t.shot('tmp-shots/h-9-plop-land.png');
    ok(await until(`__p.toy('nest').looked`, 8), 'the look up is over'); await t.sleep(4000); await t.shot('tmp-shots/h-10-after-land.png');
  }
}
