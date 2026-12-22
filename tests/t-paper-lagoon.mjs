// The beach's lagoon (Oscar, 2026-12-22): the smooth slope into the water, the crawl, the raft that tips, Ko's landing.
//   SERVE=8766 node cdp.mjs tests/t-paper-lagoon.mjs     (stills: tmp-shots/lagoon-*.png)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (expr, secs) => { for (let i = 0; i < secs * 10; i++) { if ((await t.ev(expr)) === true) return true; await t.sleep(100); } return false; },
    O = [63.65, 33.53], put = (x, z) => t.ev(`__p.placeAt(${x + O[0]}, ${z + O[1]})`),
    her = e => t.ev(`(f => ${e})(__p.dbg.figures.find(f => f.kid))`), raft = () => t.ev(`__p.toy('vlot')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  // the slope: no step in it anywhere along the shore
  for (const [x, z] of [[-14.5, 6.6], [-8.8, 5.6], [-1, 4], [6, 5], [13.4, 2.6]]) {
    const hs = await t.ev(`Array.from({ length: 64 }, (_, i) => __p.ground(${x + O[0]}, ${z + O[1]} + i * 0.05)?.h ?? null)`), d = hs.slice(1).map((h, i) => Math.abs(h - hs[i]));
    ok(!hs.includes(null) && Math.max(...d) < 0.05 && hs[0] > -0.33 && hs[63] < -0.6, `the shore at x ${x}: smooth down into the water (biggest change ${Math.max(...d).toFixed(3)})`);
  }
  // the crawl
  await put(1.5, 8.5); await t.sleep(2200);
  await t.ev(`__p.keys(['a'])`); await t.sleep(900);
  ok((await her('f.poseName')) === 'swim' && (await her('Math.abs(f.lean)')) > 0.9, 'swimming sideways: she lies along the water, the crawl'); await t.shot('tmp-shots/lagoon-crawl.png');
  await t.ev(`__p.keys(['s'])`); await t.sleep(900); ok((await her('f.poseName')) === 'swim' && (await her('Math.abs(f.lean)')) < 0.1, 'towards us: upright, her arms go round');
  await t.ev(`__p.keys([])`); await t.sleep(900); ok(!(await her('f.poseName')) && !(await her('f.lean')), 'still: she treads water'); await t.shot('tmp-shots/lagoon-still.png');
  // from a stroke straight onto the duck, not lying down on it
  const du = await t.ev(`__p.toy('badeend').at`); await t.ev(`__p.placeAt(${du[0] + 2}, ${du[1] + 0.3})`); await t.sleep(1800); await t.ev(`__p.tap('badeend')`);
  ok(await until(`__p.toy('badeend').mode === 'ride'`, 8), 'on the duck'); ok(!(await her('f.lean')), 'and she sits up straight on it'); await t.shot('tmp-shots/lagoon-duck.png');
  await t.ev(`__p.act && __p.act()`);
  // the raft
  await t.go(`http://127.0.0.1:${port}/game/?set=strand`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(1200);
  await put(-4.6, 15); await t.sleep(2400); await t.shot('tmp-shots/lagoon-raft0.png');
  const at = (await raft()).at; await t.click(...(await t.ev(`__p.point(${at[0]}, -0.4, ${at[1]})`)));
  ok(await until(`__p.toy('vlot').mode === 'ride'`, 8), 'a tap on the raft: she swims there and climbs on'); await t.sleep(500);
  let r = await raft(); ok(Math.abs(r.tilt) > 0.03, `it tips under her (${r.tilt.toFixed(2)})`); await t.shot('tmp-shots/lagoon-raft1.png');
  // to and fro in time with it
  let done = false, lean = 0;
  for (let i = 0; i < 90 && !done; i++) { const s = await raft(); if (s.mode !== 'ride') { done = true; break; } if (Math.abs(s.tilt) > lean) { lean = Math.abs(s.tilt); await t.shot('tmp-shots/lagoon-raft2.png'); } await t.ev(`__p.keys([(s => s.u > 0.95 ? 'a' : s.u < -0.95 ? 'd' : s.tilt < 0 ? 'a' : 'd')(__p.toy('vlot'))])`); await t.sleep(90); }
  await t.ev(`__p.keys([])`); r = await raft(); ok(r.most > 0.35, `walking to and fro in time with it rocks it far (${r.most.toFixed(2)}; slid off ${r.slides})`);
  if (!done) { await t.ev(`__p.keys(['a'])`); }
  ok(await until(`!__p.toy('vlot').mode`, 5), 'off it into the water'); await t.ev(`__p.keys([])`); await t.sleep(700);
  ok((await her('!f.lean && !f.lift && !!f.swimming')) === true, 'she swims, upright again'); await t.shot('tmp-shots/lagoon-raft3.png');
  // Ko's landing
  const p = (await t.ev(`__p.places('strand')`)).pier; ok(await t.ev(`__p.canReach(${p[0]}, ${p[1]})`), 'she can walk to the landing');
  await t.ev(`__p.placeAt(${p[0]}, ${p[1] + 0.3})`); await t.sleep(2400); await t.ev(`__p.tap('zeehond')`); await t.sleep(500); ok((await t.ev(`__p.toy('zeehond').mode`)) === 'clap', 'the seal claps'); await t.shot('tmp-shots/lagoon-seal.png');
  // the bar's one music
  await put(0, -3.6); await t.sleep(2200); await t.ev(`__p.tap('salsa')`); ok(await until(`__p.toy('gitarist').playing === true`, 8), 'a tap on a dancer: the guitarist plays'); await t.sleep(1500); await t.shot('tmp-shots/lagoon-bar.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
