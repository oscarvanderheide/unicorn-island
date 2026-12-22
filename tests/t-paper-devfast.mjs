// Dev mode's 2× button (devbar.js): she walks twice as fast with it on, stops where she was sent, it survives a reload,
// and off is the old speed again.   SERVE=8766 PORT=9401 SPEED=1 node cdp.mjs tests/t-paper-devfast.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, base = `http://127.0.0.1:${port}/game/`, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const up = async () => { for (let i = 0; i < 120 && !(await t.ev('!!(window.__p && __p.info)')); i++) await t.sleep(500); await t.sleep(3000); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(base + '?dev&new'); await up();
  await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(1500); await up();
  const press = () => t.ev(`document.getElementById('devfast').click()`), pressed = () => t.ev(`document.getElementById('devfast').getAttribute('aria-pressed')`);
  // her speed over the ground, in the game's own clock (a slow machine's frames are capped at .05 s): the longest step of
  // a frame at the cap, or of any frame, over that frame's time
  const pace = async () => {
    await t.ev(`__p.placeAt(${START})`); await t.sleep(1500);
    return t.ev(`new Promise(done => { let l = performance.now(), p = __p.info().girl, way = 0, secs = 0, n = 0;
      dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      const f = now => { const q = __p.info().girl, d = Math.hypot(q[0] - p[0], q[1] - p[1]), dt = Math.min(.05, (now - l) / 1000); l = now; p = q;
        if (n++ > 2 && d > 0) { way += d; secs += dt; }
        if (n < 16) requestAnimationFrame(f); else { dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' })); done(way / secs); } };
      requestAnimationFrame(f); })`);
  };
  const START = (await t.ev(`__p.info().girl.slice(0, 2)`)).join(', ');
  ok(await pressed() === 'false', 'off to begin with');
  const slow = await pace(); await press(); const fast = await pace();
  ok(await pressed() === 'true' && fast / slow > 1.8 && fast / slow < 2.2, `twice as fast: ${slow.toFixed(2)} and ${fast.toFixed(2)} steps a second`);
  await t.shot('tmp-shots/dev-fast.png');
  await t.go(base + '?dev'); await up();
  const again = await pace();
  ok(await pressed() === 'true' && again / slow > 1.8, `still so after a reload: ${again.toFixed(2)}`);
  await press(); const off = await pace();
  ok(await pressed() === 'false' && Math.abs(off / slow - 1) < .15, `and off is the old speed: ${off.toFixed(2)}`);
  const err = t.logs.filter(l => /^(EXC|LOG)/.test(l) && !/favicon/.test(l)); ok(!err.length, 'no errors on the page' + (err.length ? ': ' + err.slice(0, 3).join(' | ') : ''));
}
