// The last characters that only hopped, each filmed at 750 x 313: the mother unicorn at the feast, the chicks in the corn, the
// sea turtle beside the boat, the stable's foal.   ONLY=mama,kuiken,schildpad,veulen   Q='&px=.3&msaa=0&dof=0' on a slow machine
//   SERVE=8854 PORT=9454 node cdp.mjs tests/t-paper-lasthop.mjs
import { mkdirSync } from 'node:fs';
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean),
  Q = process.env.Q || '',
  HOST = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?`;
export default async function (t) {
  mkdirSync('tmp-shots', { recursive: true });
  const part = n => !ONLY.length || ONLY.includes(n),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (x, s = 60) => {
      for (let i = 0; i < s * 4; i++) {
        if (await t.ev(`!!window.__p && !!(${x})`)) return true;
        await t.sleep(250);
      }
      console.log('never: ' + x);
      return false;
    },
    wait = async s => {
      const t0 = await t.ev('__p.clock()');
      await until(`__p.clock() > ${t0 + s}`, 200);
    },
    put = async (x, z) => {
      await t.ev(`__p.watch('excuse', 2)`);
      await t.ev(`__p.placeAt(${x}, ${z})`);
      await wait(2);
    },
    fig = n => `__p.dbg.figures.find(f => f.name === '${n}')`,
    at = n => t.ev(`(f => [f.x, f.z])(${fig(n)})`),
    open = async q => {
      await t.go(HOST + q + '&test' + Q);
      await until('true');
      await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });

  if (part('mama')) {
    await open('x');
    await t.ev(`__p.story('The feast: the music box for the dance')`);
    await until(`__p.toy('zaal') && ${fig('mama')}?.g.visible`);
    await wait(4);
    const Z = `__p.toy('zaal').care`,
      [mx, mz] = await at('mama');
    await put(mx - 0.6, mz + 1.5);
    const r = await film(t, { every: 0.7, n: 28, cols: 5, crop: [150, 0, 450, 313], scale: 0.8, info: `${Z}.mode` });
    await t.ev(`__p.tap('mama')`);
    ok((await t.ev(`${Z}.mode`)) === 'call', 'tapped: she calls her baby');
    ok(await until(`${Z}.mode === 'nuzzle' && ${Z}.t > 1.5`), 'it stands before her, she strokes its mane');
    await t.shot('tmp-shots/lh-mama1.png');
    await t.ev(`__p.tap('mama')`);
    ok(await until(`${Z}.mode === 'cover' && ${Z}.t > 2`), 'again: under her wing');
    await t.shot('tmp-shots/lh-mama2.png');
    await wait(1);
    await t.ev(`__p.tap('mama')`);
    ok(await until(`!${Z}.mode`), 'and out again');
    await r.save('tmp-shots/lh-mama.jpg');
    ok(!(await t.ev(`${fig('unicorn')}.busy`)), 'the baby is free again');
    // (the music box in the middle of it: everybody dances)
    await t.ev(`__p.tap('mama')`);
    await until(`${Z}.mode === 'nuzzle'`);
    await t.ev(`__p.tap('mama')`);
    await until(`${Z}.mode === 'cover'`);
    await t.ev(`__p.tap('muziekdoos')`);
    ok(await until(`__p.toy('zaal').dancing`, 20), 'the music box: they dance');
    ok(!(await t.ev(`${Z}.mode`)) && !(await t.ev(`${Z}.wing`)), 'no wing left out in the dance');
    await wait(1.5);
    await t.shot('tmp-shots/lh-mama3.png');
  }

  if (part('kuiken')) {
    const save = {
      v: 1,
      who: 'anna',
      stage: process.env.NOUNI ? 'zoek' : 'baby',
      gear: { oars: true, island: true },
      seen: ['ei', 'eiland', 'buiten'],
      where: [50.6, 0.6],
      isle: ['wei', 44.15, 1.53]
    };
    await open('load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
    await until(fig('mais-kip'));
    await wait(1);
    const [hx, hz] = await at('mais-kip');
    await put(hx + (+process.env.DX || 1.2), hz + (+process.env.DZ || 0.35));
    await wait(4.5);
    const r = await film(t, { every: 0.45, n: 24, cols: 5, crop: [150, 0, 450, 313], scale: 0.8 });
    await t.ev(`__p.tap('mais-kuiken2')`);
    await wait(5.2);
    await t.shot('tmp-shots/lh-kuiken.png');
    const in_ = await t.ev(`[1,2,3].map(i => (f => +Math.hypot(f.x - ${hx}, f.z - ${hz}).toFixed(2))(${fig('mais-kuiken').replace("'mais-kuiken'", "'mais-kuiken' + i")}))`);
    ok(in_.every(d => d < 0.45), 'all three under her: ' + in_);
    await t.ev(`__p.tap('mais-kip')`);
    await wait(3.5);
    await r.save('tmp-shots/lh-kuiken.jpg');
    const out = await t.ev(`[1,2,3].map(i => (f => [+Math.hypot(f.x - ${hx}, f.z - ${hz}).toFixed(2), f.lift || 0])(${fig('mais-kuiken').replace("'mais-kuiken'", "'mais-kuiken' + i")}))`);
    ok(out.every(d => d[0] > 0.3 && !d[1]), 'and out again: ' + JSON.stringify(out));
  }

  if (part('schildpad')) {
    await open('set=strand&bay=voyage');
    await until(`__p.toy('boot')`);
    await t.ev(`__p.tap('boot')`);
    await until(`__p.toy('boot').mode === 'sail'`);
    const V = `__p.toy('voyage').turtle`,
      q = await t.ev(`${V}.round`);
    await t.ev(`__p.sail(${q[0] - 5}, ${q[1] - 1})`);
    await until(`Math.hypot(__p.toy('boot').boat[0] - ${q[0] - 5}, __p.toy('boot').boat[1] - ${q[1] - 1}) < 2.5`, 150);
    await wait(1);
    await t.shot('tmp-shots/lh-schildpad0.png');
    const r = await film(t, { every: 0.6, n: 28, cols: 4, crop: [0, 0, 750, 313], scale: 0.55, info: `${V}.mode` });
    // (a real finger on her: from the boat every other tap steers)
    const p = await t.ev(`(f => { const v = f.point([110, 60]); return __p.point(v.x, v.y, v.z); })(${fig('zeeschildpad')})`);
    console.log('finger at', JSON.stringify(p));
    const [px, py] = Array.isArray(p) ? p : [p.x, p.y];
    await t.click(px, py);
    ok(await until(`${V}.mode !== 'round'`, 4), 'a finger on her from the boat: she dives');
    ok(await until(`${V}.mode === 'along'`, 60), 'up beside the boat');
    await wait(1);
    await t.shot('tmp-shots/lh-schildpad.png');
    await t.ev(`__p.sail(${q[0] + 3}, ${q[1] - 4})`);
    ok(await until(`${V}.mode === 'round'`, 120), 'and back to her round');
    await r.save('tmp-shots/lh-schildpad.jpg');
  }

  if (part('veulen')) {
    await open('x');
    await t.ev(`__p.storyPoint('The castle island: over the bridge')`);
    await until(`__p.toy('stallen')`);
    await wait(3);
    const o = (await t.ev(`__p.places('kasteel')`)).find?.(q => q.name === 'oldhorse') || (await t.ev(`__p.toy('stallen').spots.oud`));
    console.log('old horse', JSON.stringify(o));
    const F = `__p.toy('stallen').foal`,
      f0 = await at('stalveulen');
    await put(f0[0] - 2.2, f0[1] + 1.9);
    ok(await until(`${F}.tame && ${F}.mode === 'bij'`, 120), 'tame, and with her');
    await until(`${F}.met > 0 && ${F}.mode === 'bij'`, 90);
    await wait(1.5);
    const r = await film(t, { every: 0.35, n: 30, cols: 6, crop: [150, 0, 450, 313], scale: 0.7 });
    for (const i of [1, 2, 3]) {
      await t.ev(`__p.tap('stalveulen')`);
      await wait(0.9);
      ok(Math.abs(await t.ev(`${fig('stalveulen')}.lean`)) > 0.25, 'rears ' + i);
      if (i === 3) await t.shot('tmp-shots/lh-veulen.png');
      await wait(2.6);
    }
    await r.save('tmp-shots/lh-veulen.jpg');
    ok(!(await t.ev(`${fig('stalveulen')}.lean || ${fig('stalveulen')}.lift`)), 'on its four legs again');
  }
}
