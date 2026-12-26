// A finger on a phone's glass instead of the mouse: real touch events, and a page that thinks it is a phone (a pretend one: the
// browser says so, the machine is still this one).   const f = await finger(t); await f.tap(x, y); await f.drag([[x, y], ...]);
// `slip`: how far a tap slides before the finger comes up, as a child's does
export async function finger(t, { slip = 0 } = {}) {
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const send = (type, pts) => t.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id, radiusX: 14, radiusY: 14 })) });
  const f = {
    down: (x, y) => send('touchStart', [[x, y]]),
    move: (x, y) => send('touchMove', [[x, y]]),
    up: () => send('touchEnd', []),
    async tap(x, y) {
      await f.down(x, y);
      if (slip) await f.move(x + slip, y + slip * 0.6);
      await t.sleep(90);
      await f.up();
    },
    /** along these points, `ms` for each stretch between two */
    async drag(pts, ms = 500, each = async () => {}) {
      await f.down(...pts[0]);
      for (let i = 1; i < pts.length; i++)
        for (let k = 1; k <= 10; k++) {
          await f.move(...pts[i].map((v, j) => pts[i - 1][j] + ((v - pts[i - 1][j]) * k) / 10));
          await t.sleep(ms / 10);
          if (k === 10) await each(i);
        }
      await f.up();
    }
  };
  return f;
}
