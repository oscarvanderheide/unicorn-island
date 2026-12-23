// The accordion man: PART=plain (one tap: the whole song and his cap), fast (hurried until it wheezes, folds, and slowly again),
// DOG=1 with her dog beside her, which howls along. Every song that is started is written down: from where, how fast, stopped when.
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'fast';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.sleep(1500);
  const st = () => t.ev(`__p.toy('muzikant')`), until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.ev(`{ const s = __p.dbg.sfx, was = s.song; window.__songs = []; s.song = (...a) => { const q = was(...a), e = { name: a[0], speed: a[2], from: a[3], dur: q.dur, at: __p.clock(), end: null }; __songs.push(e); return { dur: q.dur, stop: f => { e.end = __p.clock(); q.stop(f); } }; }; }`);
  if (process.env.DOG) { await t.ev(`__p.placeAt(-0.5, 2.4)`); await t.sleep(1500); await t.ev(`__p.tap('hond')`); await t.sleep(1000); await t.ev(`__p.walkTo(3.6, -1.6)`); await t.sleep(5000); }
  else { await t.ev(`__p.placeAt(3.6, -1.6)`); await t.sleep(3000); }
  const m = await t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === 'muzikant'))`);
  const at = () => t.ev(`__p.point(${m[0]}, 1.0, ${m[1]})`), p = await at(); // (the camera glides: looked up again for every tap)
  const info = `(s => (s.mode || '-') + ' ' + s.gear + ' ' + __p.toy('dog').mode + __p.toy('dog').frame)(__p.toy('muzikant'))`;
  const crop = [Math.max(0, Math.round(p[0]) - 150), 20, 290, 220];
  if (part === 'plain') {
    const a = await film(t, { every: 0.6, n: 24, cols: 6, crop, info }); await t.click(...p); await a.save(`tmp-shots/acc-plain${process.env.DOG || ''}.jpg`);
    ok(await until(`!__p.toy('muzikant').mode`), 'the song ends by itself'); const s = await st(), l = await t.ev('__songs'); ok(l.length === 1 && l[0].speed === 1 && !l[0].from && s.plays === 1 && !s.wheezes, 'one song, whole ' + JSON.stringify(l)); console.log(JSON.stringify(s));
    return;
  }
  const a = await film(t, { every: 0.5, n: 42, cols: 7, crop, info });
  await t.click(...p); await t.sleep(3000);
  for (let i = 0; i < 4; i++) { await t.click(...(await at())); await t.sleep(i < 3 ? 2000 : 300); }
  await t.click(...(await at())); await a.save(`tmp-shots/acc-fast${process.env.DOG || ''}.jpg`);
  const s = await st(); ok(s.wheezes === 1, 'it wheezed'); ok(s.speed < 1 && s.playing, 'and he plays again, slowly ' + JSON.stringify(s));
  const l = await t.ev('__songs'); ok(l.every((q, i) => i === l.length - 1 || q.end !== null), 'never two songs at once'); console.log(JSON.stringify(l));
  ok(await until(`!__p.toy('muzikant').mode`, 30), 'and tips his cap at the end'); console.log(JSON.stringify(await t.ev(`__p.toy('dog')`)));
}
