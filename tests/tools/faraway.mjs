// Writes game/faraway.js: what the game has to know of an island that is not there (nearby.js), and makes its flat picture, game/far-<island>.webp.
// Run it after an island's outline, its jetty or its look from afar has changed:   ROOD=0 node cdp.mjs tests/tools/faraway.mjs   (PICS_ONLY=1, DATA_ONLY=1)
import { writeFileSync, readFileSync } from 'node:fs';
const OUT = ['dorp', 'bos', 'wei', 'strand', 'sneeuw', 'raket', 'palm', 'duikboot', 'verkeer', 'ziekenhuis', 'regenboog', 'kasteel'];
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.GAME || 8941}/game/?test&watch=0`);
  for (let i = 0; i < 150 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
  await t.sleep(1500);
  await t.ev('__p.gear({ island: true }); __p.rise(true); __p.evening(false); 1');
  await t.sleep(2500);
  const d = JSON.parse(
    await t.ev(`(() => {
      const r = v => Math.round(v * 100) / 100, out = {}, { jetties = [], towerTop, keepAt } = __p.dbg.shared();
      for (const name of ${JSON.stringify(OUT)}) {
        const s = __p.setOf(name), L = (x, z) => [r(x - s.ox), r(z - s.oz)], a = s.seaAsk, j = jetties.find(q => q.name === name);
        out[name] = { box: [...L(s.box[0], s.box[1]), ...L(s.box[2], s.box[3])], back: s.back, sky: s.sky };
        if (a) out[name].sea = { wavesUnderLand: a.wavesUnderLand, fine: a.fine, land: a.all.map(p => p.map(q => L(...q))), x0: r(a.x0 - s.ox), x1: r(a.x1 - s.ox), z0: r(a.z0 - s.oz), z1: r(a.z1 - s.oz), deep: [a.deep[0], a.deep[1], r(a.deep[2] - s.ox), r(a.deep[3] - s.oz)] };
        if (j) out[name].jetty = { stand: L(...j.stand), moor: L(...j.moor), long: r(j.long) };
        if (name === 'dorp') out[name].spots = { door: [...L(s.spots.door[0], s.spots.door[2]), r(s.spots.door[1])] };
        if (name === 'kasteel') out[name].spots = { towerTop: [...L(towerTop[0], towerTop[1]), r(towerTop[2])], keepAt: [...L(keepAt[0], keepAt[1]), r(keepAt[2])] };
      }
      return JSON.stringify(out); })()`)
  );
  console.log('FAR', Object.entries(d).map(([n, q]) => n + ' ' + JSON.stringify(q).length).join(', '));
  let old = {};
  try {
    old = JSON.parse(readFileSync('game/faraway.js', 'utf8').match(/FAR = ([\s\S]*);/)[1]);
  } catch {}
  for (const n in d) d[n].picture = old[n]?.picture;
  if (!process.env.DATA_ONLY)
    for (const name of ['dorp', 'bos', 'sneeuw', 'verkeer', 'regenboog', 'kasteel']) {
      const q = JSON.parse(await t.ev(`__p.dbg.portrait('${name}')`));
      writeFileSync(`game/far-${name}.webp`, Buffer.from(q.webp.split(',')[1], 'base64'));
      d[name].picture = { w: q.w, h: q.h, low: q.low };
      console.log('FAR picture', name, q.px, Math.round(q.webp.length * 0.75 / 1024) + ' kB');
    }
  writeFileSync('game/faraway.js', '// Made by tests/tools/faraway.mjs, never by hand: the islands as they are known while they are not there (nearby.js), in their own measure\nexport const FAR = ' + JSON.stringify(d) + ';\n');
}
