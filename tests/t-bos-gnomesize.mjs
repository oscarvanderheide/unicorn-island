// As small as the gnomes (gnomesize.js): the potion's button in their yard, both girls shrink, in at one door and out at
// another with a gnome more each time, the heap, and big again outside. Real taps. PART=shrink|doors|heap|grow (all: in a row)
// pictures: tmp-shots/tiny-*.png     EGG=1: before the unicorn has hatched
export default async function (t) {
  const T = "__p.toy('kabouterklein')",
    st = () => t.ev(T),
    parts = (process.env.PART || 'shrink,doors,heap,grow').split(','),
    ok = (yes, what) => console.log(yes ? 'ok  ' : 'FAIL', what),
    until = async (what, s) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(100);
      }
      return false;
    },
    shot = n => t.shot(`tmp-shots/${process.env.EGG ? 'tinyegg' : 'tiny'}-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/${process.env.EGG ? '?test' : '?set=bos'}`);
  await until(`!!window.__p && !!${T}`, 60);
  await t.sleep(600);
  if (process.env.EGG) {
    // (a jump in the story book loads the page anew)
    await t.ev("window.__old = 1; __p.story('The witch met: nothing found yet')");
    await until(`!window.__old && !!window.__p && !!${T}`, 60);
    await t.sleep(900);
    await until('!__p.info().playing', 20);
  }
  await t.ev("__p.gear({ potion: true, metWitch: true })");
  if (!process.env.EGG) await t.ev('__p.hatched()');
  const { mid, doors } = await st();
  await t.ev(`__p.placeAt(${mid[0] - 0.6}, ${mid[1] + 0.2})`);
  ok(await until(`${T}.asked && !!document.querySelector('.drank.roep')`, 5), 'the button blinks in the yard');
  await t.sleep(1500);
  await t.ev("document.querySelector('.drank').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))");
  ok(await until(`${T}.mode === 'film'`, 6), 'the drop');
  if (parts.includes('shrink')) {
    await until(`${T}.film === 'drop'`, 4);
    await t.sleep(450);
    await shot('1-drop');
    await until(`${T}.film === 'shrink' && ${T}.k < 0.75`, 4);
    await shot('2-shrink');
    await until(`${T}.film === 'drop2'`, 9);
    await shot('3-sister');
    if (process.env.EGG) {
      ok(await until(`${T}.film === 'shrink3' && ${T}.k3 < 0.8`, 9), 'a drop for the egg');
      await shot('3b-egg');
    }
  }
  ok(await until(`${T}.mode === 'small' && !__p.info().playing`, 15), 'both small');
  await t.sleep(1500);
  await shot('4-small');
  const tap = async i => {
    const [x, y] = await t.ev(`__p.point(${doors[i][0]}, 0.12, ${doors[i][1]})`);
    await t.click(x, y);
  };
  const go = async (i, name) => {
    const n = (await st()).runs;
    await tap(i);
    ok(await until(`${T}.runs === ${n + 1}`, 8), `in at door ${i}`);
    if (name) {
      await t.sleep(450);
      await shot(name + 'a');
      await until(`!${T}.going || __p.toy('kabouterklein').going.t > 1.7`, 4);
      await shot(name + 'b');
    }
    ok(await until(`!${T}.going`, 9), 'and out: ' + JSON.stringify((await st()).line));
  };
  if (parts.includes('doors') || parts.includes('heap')) {
    let i = 0;
    for (const n of [5, 6, 7, 8]) {
      await go(i, parts.includes('doors') && (n === 5 || n === 8) ? `${n}-run` : null);
      i = [2, 0, 3, 1][i];
    }
    if (parts.includes('doors')) await shot('9-line');
    if (parts.includes('heap')) {
      await tap(i);
      ok(await until(`${T}.going?.ph === 'shake'`, 9), 'all in there');
      await shot('h0');
      await until(`${T}.going?.ph === 'heap' && ${T}.going.t > 0.55`, 4);
      await shot('h1');
      await until(`${T}.going?.t > 1.7`, 4);
      await shot('h2');
      await until(`${T}.going?.t > 3.4`, 4);
      await shot('h3');
      ok(await until(`!${T}.going && !${T}.line.some(q => q >= 0)`, 5), 'up again, the gnomes go home');
      await t.sleep(400);
      await shot('h4');
    }
  }
  if (parts.includes('grow')) {
    await t.ev(`__p.walkTo(${mid[0] - 2.2}, ${mid[1] + 3})`);
    ok(await until(`${T}.mode === 'grow' && ${T}.k > 0.65`, 12), 'out of the yard: growing');
    await shot('g1');
    ok(await until(`${T}.mode === 'big'`, 5), 'big again');
    await t.sleep(600);
    await shot('g2');
    if (process.env.EGG) {
      const near = '(([a, , b], [x, z]) => Math.hypot(a - x, b - z))(__p.info().egg, __p.info().girl)';
      ok((await st()).k3 === 1 && (await until(`${near} < 1.6`, 6)), 'the egg is big too, and comes along again');
      await shot('g3');
    }
  }
  console.log(JSON.stringify(await st()), 'errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
