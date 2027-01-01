// Only what is nearby (game/nearby.js): what she sees of the far islands from the air and the telescope, and by boat to the fair with the eruption
import { open, say, flyTo, SAVE } from './near-fly.mjs';
const real = ms => new Promise(r => setTimeout(r, ms));
export default async function (t) {
  if (process.env.ONLY !== 'boat') {
    await open(t);
    await t.ev('__p.dbg.up()'); await real(1200);
    await flyTo(t, 112, -4); await real(900); await t.shot('tmp-shots/sea-0.png');
    await flyTo(t, 70, 54); await real(900); await t.shot('tmp-shots/sea-1.png');
    await flyTo(t, 150, -5); await flyTo(t, 128, -12); await real(900); await t.shot('tmp-shots/sea-2.png'); await say(t, 'west of the castle');
    await flyTo(t, 128, 48); await flyTo(t, 128, 75); await flyTo(t, 128, 50); await real(900); await t.shot('tmp-shots/sea-3.png'); await say(t, 'north of the fair');
  } else {
    await open(t, { ...SAVE, gear: { ...SAVE.gear, island: false, fair: null, star: 'seen', wings: false }, where: [0, -6], isle: ['strand', 0, 0] });
    await say(t, 'beach, the fair still under the sea');
    console.log('NEAR launched', await t.ev(`(() => { const b = __p.dbg.shared().boat; b.launch('strand'); return JSON.stringify(b.state()).slice(0, 400); })()`));
    await real(600); await t.shot('tmp-shots/boat-0.png');
    const star = JSON.parse(await t.ev(`JSON.stringify([__p.dbg.shared().seaStar.x, __p.dbg.shared().seaStar.z])`)); console.log('NEAR star', star);
    console.log('NEAR toy', await t.ev('!!__p.dbg.shared().boat.toy')); let was = '';
    for (let i = 0; i < 400; i++) { const q = JSON.parse(await t.ev(`(() => { const g = __p.dbg.girl(), n = __p.dbg.nearby(), b = __p.dbg.shared().boat; const c = __p.toy('voyage').chase; if (n.swap !== 'busy' && !(c && c.t >= 0)) { const k = Math.hypot(${star[0]} - g.x, ${star[1]} - g.z) || 1, m = Math.min(1, 1.2 / k); b.goTo(g.x + (${star[0]} - g.x) * m, g.z + (${star[1]} - g.z) * m); } return JSON.stringify([Math.round(g.x), Math.round(g.z), n.part, n.swap, n.swaps, c && c.t]); })()`));
      const k = q.slice(2, 5).join(); if (k !== was) console.log('NEAR row', JSON.stringify(q)); was = k; if (q[5] >= 0) { console.log('NEAR film begins', JSON.stringify(q)); break; } await real(100); }
    await say(t, 'the film'); await real(5000); await t.shot('tmp-shots/boat-1.png'); await real(9000); await t.shot('tmp-shots/boat-2.png'); await real(7000); await t.shot('tmp-shots/boat-3.png'); await say(t, 'after the film');
  }
}
