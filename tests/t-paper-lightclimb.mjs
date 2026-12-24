// The lighthouse, frame by frame: from the tap on it to the walk away from its door (docs/plan/story.md, "The lost star").
// It writes where the camera is every quarter second (tests/tmp/lightclimb/camera.json; the biggest turn and move per
// second are printed) and keeps a small picture every EVERY seconds: tests/tmp/lightclimb/<nn>-<mode>-<second>.png
//   node cdp.mjs tests/t-paper-lightclimb.mjs          SIZE=750x313 (or 900x700, a laptop window)   EVERY=0.8
//   AGAIN=1  the star was seen before: up once more, for the lamp
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/lightclimb',
    [w, h] = (process.env.SIZE || '750x313').split('x').map(Number),
    every = +process.env.EVERY || 0.8,
    again = !!process.env.AGAIN;
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    light = () => t.ev(`__p.toy('vuurtoren')`),
    until = async (fn, n = 400) => {
      for (let i = 0; i < n; i++) {
        const v = await fn();
        if (v) return v;
        await t.sleep(150);
      }
      return null;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'));
  await t.ev(
    `__p.storyPoint(${JSON.stringify(again ? 'The beach: the star seen, Captain Ko waves' : 'The beach: the lighthouse blinks')})`
  );
  await t.sleep(3000);
  await until(() => t.ev('!!window.__p'));
  await t.sleep(1500);
  await t.ev(`__p.placeAt(...__p.places('strand').light)`);
  await t.sleep(3000);
  // the camera written down in the page itself, so no frame is missed
  await t.ev(`(() => {
    window.__cam = [];
    let t0 = 0, last = 0;
    const f = now => {
      if (now - last > 80) {
        last = now;
        t0 ||= now;
        const c = __p.cam(), v = __p.toy('vuurtoren');
        __cam.push([(now - t0) / 1000 * (window.__spd || 1), v.mode, ...c.pos, Math.atan2(c.pos[0] - c.look[0], c.pos[2] - c.look[2])]);
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  })()`);
  await t.ev(`__p.tap('vuurtoren')`);
  let n = 0,
    next = 0,
    began = false,
    tries = 0;
  for (let i = 0; i < 900; i++) {
    const v = await light(),
      at = (await t.ev('__cam.length ? __cam[__cam.length - 1][0] : 0')) || 0;
    if (v.mode) began = true;
    if (at >= next) {
      await t.shot(`${dir}/${String(n++).padStart(2, '0')}-${v.mode || 'out'}-${v.t}.png`);
      next = at + every;
    }
    if (began && !v.mode) break;
    if (v.mode === 'lamp' && v.t > 3) {
      // (first a few clicks anywhere, as a child does; then on the star's place; and once she has thought: anywhere)
      if ((await t.ev('__p.gear().star')) === 'sent' && tries++ > 3) {
        const p = await t.ev(`(z => __p.point(z.x, -0.6, z.z))(__p.toy('zeester'))`);
        await t.click(p[0], p[1]);
      } else await t.click(w * (0.3 + 0.13 * (tries % 4)), h * 0.75);
      await t.sleep(500);
    }
    await t.sleep(120);
  }
  const cam = await t.ev('__cam');
  fs.writeFileSync(`${dir}/camera.json`, JSON.stringify(cam));
  ok(began && !(await light()).mode, 'up, and down again');
  ok((await t.ev('__p.gear().star')) === 'seen', 'the star is seen');
  const by = {};
  for (let i = 4; i < cam.length; i++) {
    const a = cam[i - 4],
      b = cam[i],
      dt = b[0] - a[0] || 1,
      turn = (Math.abs(Math.atan2(Math.sin(b[5] - a[5]), Math.cos(b[5] - a[5]))) * 57.3) / dt,
      go = Math.hypot(b[2] - a[2], b[3] - a[3], b[4] - a[4]) / dt,
      q = (by[b[1] || 'outside'] ||= { turn: 0, go: 0, from: b[0] });
    q.turn = Math.max(q.turn, turn);
    q.go = Math.max(q.go, go);
    q.to = b[0];
  }
  for (const [m, q] of Object.entries(by))
    console.log(
      `${m.padEnd(8)} ${q.from.toFixed(1)}-${q.to.toFixed(1)} s   turns at most ${q.turn.toFixed(0)} deg/s, moves at most ${q.go.toFixed(1)}/s`
    );
}
