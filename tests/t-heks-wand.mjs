// The room in the witch's hut and its wand (game/set-heksenkamer.js): in by the hut's door, every thing an animal and back, her
// sister and she herself a frog, and out again as she was.   node cdp.mjs tests/t-heks-wand.mjs   -> tmp-shots/wand-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(400);
  console.log(await t.ev(`__p.storyPoint('The witch met: nothing found yet')`));
  await t.sleep(2500);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(4000);
  const taps = ['toverpot', 'toverkruk', 'toverklok', 'toverpompoen', 'zus', 'toverboek'];
  const st = () => t.ev(`(() => { const s = __p.toy('toverstaf'); return s && JSON.stringify({ ...s, at: __p.stats().set }); })()`);
  const until = async (js, s = 10) => { for (let i = 0; i < s * 10; i++) { if ((await t.ev(js)) === true) return true; await t.sleep(100); } return false; };
  const ok = (w, q, ...a) => console.log(q ? 'ok  ' : 'FAIL', w, ...a);
  await t.shot('tmp-shots/wand-0-outside.png');
  await t.ev(`__p.tap('heksendeur')`);
  ok('in by the door', await until(`__p.toy('toverstaf').inHand`, 25), await st());
  await t.sleep(1500);
  await t.shot('tmp-shots/wand-1-in.png');
  const at = n => t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === '${n}'); return __p.point(f.x, f.y + f.H * 0.5, f.z); })()`);
  for (const n of taps) {
    await t.click(...(await at(n)));
    if (n === 'toverklok') { await t.sleep(160); await t.shot('tmp-shots/wand-2-spark.png'); }
    await t.sleep(1300);
  }
  console.log('all of them', await st());
  await t.sleep(1500);
  await t.shot('tmp-shots/wand-3-animals.png');
  await t.ev(`__p.tap('toverspiegel')`);
  ok('a frog herself', await until(`__p.toy('toverstaf').me`, 6));
  const g = await t.ev(`__p.places('heksenkamer').spiegel`);
  await t.click(...(await t.ev(`__p.point(${g[0]}, 0, ${g[1]} + 0.4)`)));
  await t.sleep(500);
  await t.shot('tmp-shots/wand-4-frog.png');
  await t.sleep(1500);
  for (const n of taps.toReversed()) { await t.click(...(await at(n === 'zus' ? 'kikker-zus' : n))); await t.sleep(1500); }
  console.log('back again', await st());
  await t.shot('tmp-shots/wand-5-back.png');
  const m = await t.ev(`__p.places('heksenkamer').start`);
  const mat = await t.ev(`__p.point(${m[0]}, 0, ${m[1]} + 0.72)`);
  // (the test's own readout lies over the mat: away with it)
  await t.ev(`(() => { const e = document.elementFromPoint(${mat[0]}, ${mat[1]}); const b = e && e.closest('body > *'); if (b && b.querySelector('button') && !b.querySelector('canvas')) b.style.display = 'none'; })()`);
  await t.click(...mat);
  ok('out again', await until(`__p.stats().set === 'bos'`, 12), await st());
  await t.sleep(1500);
  await t.shot('tmp-shots/wand-6-out.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /EXC|Uncaught|Error/i.test(l)).slice(0, 5)));
}
