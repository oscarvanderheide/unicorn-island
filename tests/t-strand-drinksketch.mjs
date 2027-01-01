// The sketches of making drinks at the beach bar (tests/beachdrinks/sketch.js): ONLY=make|who -> tmp-shots/beachdrinks-<name>.png
// `who` draws over tmp-shots/look-strand-captain.png: first  SETS=strand PLACES=captain node cdp.mjs tests/t-paper-placelook.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 610, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/bubbles-none.html`);
  for (const n of (process.env.ONLY || 'make,who').split(',')) {
    console.log(n, await t.ev(`(async () => { try {
      document.open(); document.write('<body style="margin:0;background:#222"></body>'); document.close();
      const { draw } = await import('/tests/beachdrinks/sketch.js'); const c = await draw('${n}'); c.style.width = '750px'; c.style.display = 'block'; document.body.append(c); return 'ok';
    } catch (e) { return 'ERR ' + e.stack; } })()`));
    await t.sleep(500);
    await t.shot(`tmp-shots/beachdrinks-${n}.png`);
  }
}
