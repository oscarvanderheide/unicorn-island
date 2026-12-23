// One dig on the beach as a strip of pictures (Oscar, 2026-12-23: the shoveling, the pile and the hole). WHO=fenna: her sister digs.
// AT=x,z (the set's measure): where; FROM=x,z: where she stands first; EVERY, N, COLS, SCALE, CROP=w,h: the strip; TAG its name;
// AGAIN=1 a second dig beside it, WALK=1 she walks through the hole and over the heap afterwards.
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, num = s => s.split(',').map(Number), tag = process.env.TAG || process.env.WHO || 'anna';
  const until = async (e, s = 20) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e) === true) return true; await t.sleep(100); } console.log('FAIL waited for', e); return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: +(process.env.DPR || 2), mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test${process.env.WHO ? '&who=' + process.env.WHO : ''}`); await until('!!window.__p && !!__p.toy("schep")'); await t.sleep(1500);
  const s0 = await t.ev(`__p.toy('schep')`), [ox, oz] = [s0.spade[0] + 2.0, s0.spade[1] - 3.75], W = ([x, z]) => [x + ox, z + oz], Y = -0.32;
  await t.ev(`__p.placeAt(${s0.spade[0] + .5}, ${s0.spade[1] + .5})`); await t.sleep(1200);
  await t.ev(`__p.tap('schep')`); await until(`__p.toy('schep').held`);
  const at = W(num(process.env.AT || '1.5,4.3')), from = W(num(process.env.FROM || '0.2,4.4')); await t.ev(`__p.placeAt(${from[0]}, ${from[1]})`); await t.sleep(2500);
  const tap = async ([x, z]) => { const p = await t.ev(`__p.point(${x}, ${Y}, ${z})`); await t.click(p[0], p[1]); return p; };
  const p = await t.ev(`__p.point(${at[0]}, ${Y}, ${at[1]})`), [w, h] = num(process.env.CROP || '260,170'), clampTo = (v, m) => Math.max(0, Math.min(m, v));
  const crop = [clampTo(p[0] - w / 2, 750 - w), clampTo(p[1] - h * .72, 313 - h), w, h];
  const strip = async (name, n = +(process.env.N || 48)) => film(t, { every: +(process.env.EVERY || 0.1), n, cols: +(process.env.COLS || 6), crop, scale: +(process.env.SCALE || 1.4), info: `(s => s.scoop + ' ' + s.lean)(__p.toy('schep'))` });
  await t.shot(`tmp-shots/dig-${tag}-0.png`);
  await tap(at); await until(`__p.toy('schep').digging`); const a = await strip(tag); await a.save(`tmp-shots/dig-${tag}.jpg`);
  await until(`!__p.toy('schep').digging`); await t.sleep(700); await t.shot(`tmp-shots/dig-${tag}-1.png`);
  if (process.env.AGAIN) { await tap([at[0] + 0.9, at[1] + 0.35]); await until(`__p.toy('schep').digging`); await until(`!__p.toy('schep').digging`); await t.sleep(700); await t.shot(`tmp-shots/dig-${tag}-2.png`); }
  if (process.env.WALK) { const b = await strip(tag, 48); await t.ev(`__p.walkTo(${at[0] + 1.3}, ${at[1] + .05})`); await t.sleep(2600); await t.ev(`__p.walkTo(${at[0] - 1.9}, ${at[1] + .05})`); await b.save(`tmp-shots/dig-${tag}-walk.jpg`); await t.shot(`tmp-shots/dig-${tag}-3.png`); }
  console.log(JSON.stringify(await t.ev(`__p.toy('schep')`))); console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
