// The roller coaster, looked at: pictures of its main moments one after the other as they happen, or strips of one part of it for a check frame by frame.
//   node cdp.mjs tests/tools/ride-views.mjs                            each moment, the world nearly standing still: tmp-shots/ride-<name>.png
//   MOMENTS=top,loop2 node cdp.mjs ...                                  only these
//   STRIP=loop node cdp.mjs ...                                         a strip from there on: N pictures (20), EVERY seconds (0.12): tmp-shots/ride-strip-<name>.jpg
//   WHOLE=1 node cdp.mjs ...                            the whole ride on three sheets, a picture every EVERY seconds (0.5): the quickest look. FROM=fly only from there on
//   UP=1: a phone held upright. CART=1: the ordinary cart, later. FAST=1: jump from moment to moment
import { film } from '../film.mjs';
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('achtbaan')`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    UP = process.env.UP,
    name = UP ? 'up-' : process.env.CART ? 'cart-' : '';
  await t.send('Emulation.setDeviceMetricsOverride', { width: UP ? 390 : 750, height: UP ? 700 : 313, deviceScaleFactor: +(process.env.SHARP || 1), mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(process.env.CART ? 'The fair: the star is hers, the sea is open' : 'The fair: the boat on its rails')})`);
  await t.sleep(2500);
  await ready();
  const [OX, OZ] = [155.05, 53.53];
  if (process.env.CART) {
    await t.ev(`__p.placeAt(${OX - 45.46}, ${OZ + 17.04})`);
    await t.sleep(4000);
  }
  const at = await js(`__p.screenOf(${OX - 47.2}, 1.3, ${OZ + 13.6})`);
  await t.shot(`tmp-shots/ride-${name}0-station.png`);
  await t.click(at[0], at[1]);
  for (let i = 0; i < 80 && (await toy()).ph !== 'rails'; i++) await t.sleep(200);
  if (process.env.WHOLE) {
    const every = +(process.env.EVERY || 0.5);
    for (let k = process.env.FROM ? 1 : 0; k < 3; k++) {
      if (process.env.FROM && k === 1) {
        const { parts } = await toy();
        await t.ev(`__p.toyDo('achtbaan', 'skip', ${parts.launch - 2}, 17)`);
      }
      const f = await film(t, { every, n: +(process.env.N || 36), cols: 6, crop: UP ? [0, 0, 390, 700] : [40, 0, 670, 313], scale: UP ? 0.5 : 0.5,
        info: `(o => o.ph + ' s' + o.s + ' q' + o.q + ' v' + o.v + ' f' + o.fov)(__p.toy('achtbaan'))` });
      await f.save(`tmp-shots/ride-whole-${name}${k + 1}.jpg`);
    }
    for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 700));
    return;
  }
  const { parts: P, top, wet } = await toy();
  if (!P) return console.log('FAIL the ride does not begin', JSON.stringify(await toy()));
  // (name: where on the rails, or how far into the flight, or how long in the water or under the parasol)
  const ALL = {
      start: ['rails', 5], shore: ['rails', 14], lift: ['rails', P.lift + 6], high: ['rails', P.top - 12], faces: ['rails', P.top - 1.5], over: ['rails', P.drop + 1.5],
      down: ['rails', P.drop + 14], plunge: ['rails', wet[0] + 0.6], under1: ['rails', wet[0] + 10], under2: ['rails', wet[1] - 11], out: ['rails', wet[1] + 2.5], loop1: ['rails', P.loop + 14], loop2: ['rails', P.loop + 25], loop3: ['rails', P.loop + 36],
      round: ['rails', P.round + 14], hills: ['rails', P.hills + 8], twist: ['rails', P.twist + 8], hills2: ['rails', P.zigzag - 8],
      zig1: ['rails', P.zigzag + 8], zig2: ['rails', P.zigzag + 21], launch: ['rails', P.launch + 9], burst: ['rails', P.launch + 16], ramp: ['rails', P.ramp + 11],
      fly1: ['fly', 0.3], fly2: ['fly', 1.1], fly3: ['fly', top - 0.7], star: ['fly', top], take: ['fly', top + 0.3], neck: ['fly', top + 0.85], fall1: ['fly', top + 1.4],
      fall2: ['fly', top + 2.4], fall3: ['fly', top + 3.0],
      ...(process.env.CART ? { drift1: ['drift', 1], drift2: ['drift', 5], drift3: ['drift', 9.6] } : { sea1: ['sea', 0.15], sea2: ['sea', 0.7], sea3: ['sea', 2], sea4: ['sea', 5], sea5: ['sea', 10] })
    },
    now = o => (o.ph === 'rails' ? o.s : o.ph === 'fly' ? o.q : o.t),
    ORDER = ['rails', 'fly', 'sea', 'drift'],
    past = (o, [ph, x]) => ORDER.indexOf(o.ph) > ORDER.indexOf(ph) || (o.ph === ph && now(o) >= x),
    strip = process.env.STRIP,
    list = strip ? [strip] : (process.env.MOMENTS || Object.keys(ALL).join(',')).split(',');
  await t.ev(`__p.watch('excuse', 90)`);
  for (const n of list) {
    const m = ALL[n];
    if (process.env.FAST || strip) {
      const o = await toy();
      if (m[0] === 'rails' && o.ph === 'rails' && m[1] - o.s > 12) await t.ev(`__p.toyDo('achtbaan', 'skip', ${m[1] - 6}, ${m[1] < P.drop ? 6 : 20})`);
      if (m[0] === 'fly' && (o.ph === 'rails' || m[1] - o.q > 0.6)) await t.ev(`__p.toyDo('achtbaan', 'soar', ${Math.max(0, m[1] - 0.45)})`);
      if ((m[0] === 'sea' || m[0] === 'drift') && (o.ph === 'rails' || o.ph === 'fly')) await t.ev(`__p.toyDo('achtbaan', 'soar', ${m[0] === 'sea' ? top + 2.6 : top - 0.3})`);
    }
    if (!strip) await t.ev('__p.speed(0.8)');
    let o;
    for (let i = 0; i < 2500 && !past((o = await toy()), m) && o.ph; i++) await t.sleep(10);
    if (strip) {
      const f = await film(t, { every: +(process.env.EVERY || 0.12), n: +(process.env.N || 20), cols: 5, crop: UP ? [0, 0, 390, 700] : [75, 0, 600, 313], scale: 0.62,
        info: `(o => o.ph + ' s' + o.s + ' q' + o.q + ' v' + o.v + ' f' + o.fov)(__p.toy('achtbaan'))` });
      await f.save(`tmp-shots/ride-strip-${name}${n}.jpg`);
      break;
    }
    await t.ev('__p.speed(0.02)');
    await t.shot(`tmp-shots/ride-${name}${n}.png`);
    console.log(n, JSON.stringify({ ...o, parts: undefined }), 'set', (await js('__p.info()')).set ?? '');
  }
  await t.ev('__p.speed(3)');
  if (process.env.END) {
    let o;
    for (let i = 0; i < 200 && (o = await toy()).ph; i++) await t.sleep(300);
    await t.sleep(1500);
    console.log((await js(`__p.toy('kermis')`)).step === 'done' ? 'ok   the ride is over, and the story goes on' : 'FAIL not over', JSON.stringify((await js('__p.info()')).girl));
    await t.shot(`tmp-shots/ride-${name}end.png`);
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 700));
}
