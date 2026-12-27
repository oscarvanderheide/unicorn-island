// Her face at the fair (fair.js `mood`): glad, except while she thinks of the two she has lost (washed ashore) and while the
// fairy hides something from her; the first is looked at here, the second in the film `ask` of tests/tools/film-clip.mjs.
// Every chapter opened from the story book, a still picture at a phone's size: node cdp.mjs tests/t-fair-mood.mjs
// The drawings themselves on one sheet: tests/t-faces.mjs
const O = [155.05, 53.53],
  WANT = [
    ['ashore', 'The fair: washed ashore', 'sad', null],
    ['jungle', 'The fair: alone in the jungle', null, [-11, 35.0]],
    ['square', 'The fair: through the great doors, all white', null, [-3, 21.6]],
    ['small', 'The fair: the roll is small, to the fairy', null, null],
    ['party', 'The fair: surprise, two parcels', null, null],
    ['ribbon', 'The fair: together again', null, null]
  ];
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(1800);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    is = async (want, what) => {
      const d = await js('__p.doll()');
      console.log(`${d.mood === want ? 'ok   ' : 'FAIL '}${what}: ${d.who} looks ${d.mood ?? 'glad'}`);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  for (const [n, name, want, at] of WANT) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(n)) continue;
    await t.ev(`__p.story(${JSON.stringify(name)})`);
    await t.sleep(2000);
    await ready();
    if (n === 'ashore') {
      // (glad in the sea, sad at the thought, glad again when she may walk)
      const film = async () => (await js(`__p.toy('aangespoeld')`)).film;
      await t.ev(`__p.toyDo('aangespoeld', 'film')`);
      await t.sleep(5000);
      await is(null, 'in the sea');
      for (let i = 0; i < 200 && (await film()) < 27; i++) await t.sleep(300);
      await is('sad', 'she thinks of them');
      await t.shot('tmp-shots/mood-ashore.png');
      for (let i = 0; i < 60 && (await film()) > 0; i++) await t.sleep(300);
      await is(null, 'and on she goes');
      continue;
    }
    if (at) {
      for (let i = 0; i < 40 && (await js('__p.info()')).playing; i++) await t.sleep(300);
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${O[0] + at[0]}, ${O[1] + at[1]})`);
      await t.sleep(1200);
    }
    await is(want, n);
    await t.shot(`tmp-shots/mood-${n}.png`);
    if (n !== 'party') continue;
    for (const i of [0, 1]) {
      for (let k = 0; k < 3; k++) await t.ev(`__p.toyDo('fee', 'tear', ${i})`);
      await t.sleep(250);
      await is(null, i ? 'both out' : 'her sister out');
    }
    await t.sleep(700);
    await t.shot('tmp-shots/mood-both.png');
  }
}
