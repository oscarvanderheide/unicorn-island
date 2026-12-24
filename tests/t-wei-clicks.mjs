// Real mouse clicks in the meadow's east. PART=ledges: from each ledge a grid of clicks over the whole picture, and what each
// one makes of it (a letter map: w walk here, B over the bridge, P the pillars, U up, D down, . nothing, t something there that
// answers by itself). It fails when a click at or above her feet means down. PART=gorge: clicks near the stones and on the
// waterfall take her along, all the way.
//   PART=ledges SIZE=1150x820 WATCH=0 node cdp.mjs tests/t-wei-clicks.mjs
export default async function (t) {
  const [w, h] = (process.env.SIZE || '1150x820').split('x').map(Number),
    part = process.env.PART || 'ledges';
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const put = (x, z) => t.ev(`__p.placeAt(${x + 44.15}, ${z + 1.53})`),
    ok = (c, m) => console.log(c ? 'ok  ' : 'FAIL', m),
    info = async () => {
      const i = await t.ev(`(i => [i.girl[0] - 44.15, i.girl[1] - 1.53, i.girl[2], i.playing, i.shot])(__p.info())`);
      return i;
    };
  if (part === 'ledges') {
    const SPOTS = { ledge1w: [51.0, -7.0], ledge1e: [56.9, -6.9], ledge2e: [58.9, -10.2], ledge2w: [52.2, -11.0], ledge3: [50.4, -13.2], top: [51.6, -14.9] };
    const kind = (g, y) => {
      if (!g) return '.';
      const [x, z] = [g[0] - 44.15, g[1] - 1.53],
        n = (a, b, r = 0.35) => Math.hypot(x - a, z - b) < r;
      if (y > 3 && y < 4) return n(50.2, -5.95, 0.3) ? 'D' : n(58, -8.35, 0.5) ? 'U' : n(52.7, -7.5) || n(56.8, -7.5) ? 'B' : 'w';
      if (y > 6 && y < 7) return n(58, -9.45, 0.4) ? 'D' : n(51, -11.45, 0.4) ? 'U' : n(52.6, -11.6) || n(57.4, -11.45) ? 'P' : 'w';
      if (y > 9 && y < 10) return n(51, -12.6, 0.3) ? 'D' : n(52.2, -13, 0.4) ? 'U' : 'w';
      return n(52.2, -14.15, 0.3) ? 'D' : 'w';
    };
    for (const [name, [x, z]] of Object.entries(SPOTS)) {
      await put(x, z);
      await t.sleep(4000);
      const feet = await t.ev(`(i => __p.screenOf(i[0], i[2], i[1]))(__p.info().girl)`),
        y = (await info())[2],
        rows = [];
      let bad = 0;
      // (all at once, between two frames: the camera and she stay where they are)
      const goals = await t.ev(`(() => {
        const cv = document.querySelector('canvas'), out = [], g = __p.info().girl;
        cv.setPointerCapture = () => {};
        for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) {
          const o = { clientX: (c + 0.5) * ${w} / 16, clientY: (r + 0.5) * ${h} / 12, pointerId: 7, bubbles: true };
          __p.placeAt(g[0], g[1]);
          cv.dispatchEvent(new PointerEvent('pointerdown', o));
          out.push(__p.info().playing ? 't' : __p.goal());
          cv.dispatchEvent(new PointerEvent('pointercancel', o));
        }
        __p.placeAt(g[0], g[1]);
        return out;
      })()`);
      if (typeof goals === 'string') throw goals;
      for (let r = 0; r < 12; r++) {
        let row = '';
        for (let c = 0; c < 16; c++) {
          const g = goals[r * 16 + c],
            cx = ((c + 0.5) * w) / 16,
            cy = ((r + 0.5) * h) / 12,
            k = Math.hypot(cx - feet[0], cy - feet[1] + 40) < 30 ? 'O' : g === 't' ? 't' : kind(g, y);
          if (k === 'D' && cy < feet[1]) bad++;
          row += k;
        }
        rows.push(row);
      }
      ok(!bad, `${name} (feet at row ${((feet[1] / h) * 12).toFixed(1)}, column ${((feet[0] / w) * 16).toFixed(1)}): clicks above her feet that mean down: ${bad}\n${rows.join('\n')}`);
    }
    return;
  }
  const go = async (x, z, click, want, name, secs = 30) => {
    if (x !== null) {
      await put(x, z);
      await t.sleep(5000);
    }
    const at = await t.ev(click);
    await t.click(...at);
    let i;
    for (let k = 0; k < secs * 2; k++) {
      await t.sleep(500);
      i = await info();
      if (want(i)) break;
    }
    await t.sleep(700);
    i = await info();
    ok(want(i), `${name}: click ${at.map(Math.round)} -> x ${i[0].toFixed(1)} z ${i[1].toFixed(1)} (${i[4]})`);
  };
  const S = (x, y, z) => `__p.screenOf(${x + 44.15}, ${y}, ${z + 1.53})`,
    off = (s, dx, dy) => `(p => [p[0] + ${dx}, p[1] + ${dy}])(${s})`,
    u = h / 820;
  await go(32.2, 0.4, S(33.4, 0.1, 0.4), i => Math.abs(i[0] - 33.4) < 0.4, 'onto the first stone');
  await go(null, 0, off(S(38.4, 0.1, -0.2), 40 * u, -14 * u), i => i[0] > 36.4, 'beside a stone further on');
  await go(null, 0, off(`__p.screenOf('girl')`, 130 * u, -110 * u), i => i[0] > 37.4, 'on the rock wall ahead');
  await go(null, 0, S(45.9, 2.4, -0.5), i => i[0] > 50.8, 'on the waterfall from halfway');
  await go(44.4, -0.7, S(45.9, 1.2, 0.1), i => i[0] > 50.8, 'on the waterfall from the last stones');
  await go(46.4, -0.5, `[${w * 0.55}, ${h * 0.3}]`, i => i[0] > 50.8, 'on the sky beyond it from the stone in the water');
  await go(50.2, -0.8, S(45.9, 1.5, -0.4), i => i[0] < 43, 'back in by the waterfall');
  await go(null, 0, off(`__p.screenOf('girl')`, 0, -130 * u), i => i[0] < 40.6, 'further back along the stones');
  await go(null, 0, `[${w * 0.5}, ${h * 0.12}]`, i => i[0] < 31, 'all the way back to the farm');
}
