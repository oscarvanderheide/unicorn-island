// Prints in the village's sand (walkfx.js prints): her shoes along the whole shore, and the bouncy ball's, on the shore and in the playground.
//   PART=shore (SIDE=south: only there) | ball  node cdp.mjs tests/t-dorp-prints.mjs      pictures tmp-shots/prints-*.png, close round her
import fs from 'node:fs';
export default async function (t) {
  const part = process.env.PART || 'shore',
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=dorp&test`);
  for (let i = 0; i < 100 && (await t.ev('!!window.__p && !!__p.toy("swing")')) !== true; i++) await t.sleep(250);
  const near = async n => {
    const [x, y] = await t.ev(`__p.screen('girl')`),
      clip = { x: Math.max(0, Math.min(430, x - 160)), y: Math.max(0, Math.min(153, y - 70)), width: 320, height: 160, scale: 1.6 },
      r = await t.send('Page.captureScreenshot', { format: 'png', clip });
    fs.writeFileSync(`tmp-shots/prints-${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const prints = async k => (await t.ev(`__p.toy('sporen')`))[k];
  if (part === 'shore') {
    // on every side of the island the place nearest to this one where she has some steps of open sand along the shore
    for (const [n, x, z, dx, dz, keys] of [['west', -36.8, -7, 0, -1, ['w']], ['south', 2.6, 28.5, 1, 0, ['d']], ['east', 16.5, 2, 0, -1, ['w']], ['north', -20, -14, -1, 0, ['a']]]) {
      if (process.env.SIDE && process.env.SIDE !== n) continue;
      const at = await t.ev(`(() => {
        const sand = (x, z) => Math.abs((__p.dbg.heightAt(x, z) ?? 9) + 0.32) < 0.03; let best = null;
        for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) {
          const x = ${x} + i * 0.12, z = ${z} + j * 0.12; let good = true;
          for (let k = -0.2; k < 2 && good; k += 0.2) for (const w of [-0.2, 0, 0.2]) good &&= sand(x + ${dx} * k + ${dz} * w, z + ${dz} * k + ${dx} * w);
          const d = Math.hypot(i, j); if (good && (!best || d < best[2])) best = [x, z, d];
        }
        return best; })()`);
      if (!Array.isArray(at)) {
        ok(false, n + ': no open sand ' + at);
        continue;
      }
      await t.ev(`__p.placeAt(${at[0]}, ${at[1]})`);
      await t.sleep(700);
      const a = await prints('shore');
      await t.ev(`__p.keys(${JSON.stringify(keys)})`);
      await t.sleep(750);
      await t.ev('__p.keys([])');
      await t.sleep(300);
      const b = await prints('shore');
      ok(b.feet >= a.feet + 3, `${n}, from ${at[0].toFixed(1)}, ${at[1].toFixed(1)}: ${b.feet - a.feet} steps in the sand`);
      await near(n);
    }
  }
  if (part === 'ball') {
    for (const [n, x, z, keys] of [['play', -23.5, -5.9, ['a']], ['beach', 0.4, 28.5, ['d']]]) {
      await t.ev(`__p.placeAt(${x}, ${z})`);
      await t.sleep(700);
      const k = n === 'play' ? 'play' : 'shore',
        a = await prints(k);
      await t.ev(`__p.toyDo('skippybal', 'bring')`);
      await t.ev(`__p.toyDo('skippybal', 'tap')`);
      await t.sleep(600);
      await t.ev(`__p.keys(${JSON.stringify(keys)})`);
      await t.sleep(n === 'play' ? 2300 : 1700);
      await t.ev('__p.keys([])');
      await t.sleep(400);
      const b = await prints(k);
      ok(b.balls >= a.balls + 3 && b.feet === a.feet, `${n}: ${b.balls - a.balls} prints of the ball, ${b.feet - a.feet} of her shoes`);
      await near('ball-' + n);
      await t.ev(`__p.toyDo('skippybal', 'tap')`);
      await t.sleep(900);
    }
  }
}
