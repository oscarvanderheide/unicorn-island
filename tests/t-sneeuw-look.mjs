// The snow island's characters, each doing its own thing, filmed at 750 x 313 (docs/characters-plan.md, section 3).
// ONLY=nose,...   SERVE=8854 PORT=9454 node cdp.mjs tests/t-sneeuw-look.mjs
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('The snow island')`); await t.sleep(3500);
  const P = await t.ev(`__p.places('sneeuw')`), O = [P.start[0], P.start[1] - 8.6];
  const at = async (x, z, s = 2500) => { await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const tap = n => t.ev(`__p.tap('${n}')`), toy = n => t.ev(`__p.toy('${n}')`), say = async n => console.log(JSON.stringify(await toy(n)));
  const F = n => `__p.dbg.figures.find(f => f.name === '${n}')`;
  const by = async (n, dx, dz) => { const [x, z] = await t.ev(`((f) => [f.x, f.z])(${F(n)})`); await at(x - O[0] + dx, z - O[1] + dz, 2000); };
  // (the same place, with Santa's quest this far: a save that says so)
  const quest = async v => {
    const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']); s.gear = { ...s.gear, santaQuest: '${v}' }; return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test&load=${s}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(4000);
  };
  const reel = (every, n, info = "''") => film(t, { every, n, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info });
  const part = async (name, fn) => { if (!ONLY.length || ONLY.includes(name)) { await fn(); console.log(name, 'done'); } };
  const out = async () => { for (let i = 0; i < 60; i++) { const q = await toy('pinguins'); if (q.family === 'out' && q.modes[3] !== 'walk') break; await t.sleep(300); } };
  const J = "(__p.toy('pinguins').jokes || []).join('|')";
  await part('nonose', async () => { await by('rendier3', 1.5, 0.7); const f = await reel(0.3, 18, "__p.toy('rendier3').mode"); await tap('rendier3'); await t.sleep(2200); await t.shot('tmp-shots/s-nonose.png'); await f.save('tmp-shots/nonose.jpg'); await say('rendier3'); });
  await part('nose', async () => { await quest('delivered'); await by('rendier3', 1.5, 0.7); const f = await reel(0.3, 24, "__p.toy('rendier3').mode"); await tap('rendier3'); await t.sleep(900); await t.shot('tmp-shots/s-nose.png'); await t.sleep(1300); await tap('rendier3'); await f.save('tmp-shots/nose.jpg'); await say('rendier3'); });
  await part('lights', async () => { await by('rendier2', 1.5, 0.8); const f = await reel(0.5, 24, "__p.toy('rendier2').lit"); for (let i = 0; i < 6; i++) { await tap('rendier2'); await t.sleep(900); } await t.sleep(900); await t.shot('tmp-shots/s-lights.png'); await f.save('tmp-shots/lights.jpg'); await say('rendier2'); });
  if (ONLY.includes('evening')) { await quest('delivered'); await t.ev('__p.evening(true)'); await by('rendier3', 1.6, 0.6); await tap('rendier3'); await t.sleep(1300); await t.shot('tmp-shots/s-evening.png'); }
  await part('ice', async () => { await at(-11.4, -0.2); const f = await reel(0.5, 30, "__p.toy('rendier').mode"); await tap('rendier'); for (let i = 0; i < 40 && (await toy('rendier')).mode !== 'flat'; i++) await t.sleep(200); await t.sleep(700); await t.shot('tmp-shots/s-ice.png'); await f.save('tmp-shots/ice.jpg'); await say('rendier'); });
  await part('bowl', async () => { await at(10.4, -2.4); const f = await reel(0.4, 36, "__p.toy('pinguins').game"); await tap('pinguin'); for (let i = 0; i < 50 && (await toy('pinguins')).game !== 'roll'; i++) await t.sleep(150); await t.sleep(700); await t.shot('tmp-shots/s-bowl.png'); await f.save('tmp-shots/bowl.jpg'); await say('pinguins'); });
  await part('pebble', async () => { await by('pinguin2', 1.6, 0.6); const f = await reel(0.5, 36, J);
    for (let k = 0; k < 3; k++) { await tap('pinguin2'); for (let i = 0; i < 60 && (await toy('pinguins')).jokes[1] !== 'offer'; i++) await t.sleep(150); await t.sleep(900); await t.shot(`tmp-shots/s-pebble${k}.png`); await tap('pinguin2'); await t.sleep(1500); await t.shot(`tmp-shots/s-take${k}.png`); await tap('girl'); await t.sleep(2500); }
    await f.save('tmp-shots/pebble.jpg'); await say('pinguins'); });
  await part('shadow', async () => { await by('pinguin3', 1.2, 0.5); const f = await reel(0.5, 30, J); await tap('pinguin3'); await t.sleep(1500); await t.ev(`__p.walkTo(${O[0] + 6.5}, ${O[1] - 3.2})`); await t.sleep(1700); await t.shot('tmp-shots/s-shadow.png'); await t.sleep(3500); await t.shot('tmp-shots/s-sky.png'); await t.ev(`__p.walkTo(${O[0] + 9.6}, ${O[1] - 2.8})`); await f.save('tmp-shots/shadow.jpg'); await say('pinguins'); });
  await part('mum', async () => { await out(); await by('pinguin4', 1.4, 0.8); const f = await reel(0.5, 24, "__p.toy('pinguins').ride"); await tap('pinguin4'); await t.sleep(4500); await t.shot('tmp-shots/s-mum.png'); await f.save('tmp-shots/mum.jpg'); await say('pinguins'); });
  await part('feet', async () => { await out(); await by('pinguinkuiken', 1.4, 0.8); const f = await reel(0.5, 30, "__p.toy('pinguins').ride"); await tap('pinguinkuiken'); await t.sleep(4000); await t.shot('tmp-shots/s-feet.png'); await t.ev(`__p.walkTo(${O[0] + 8.2}, ${O[1] - 3.0})`); await t.sleep(1500); await t.shot('tmp-shots/s-feet2.png'); await t.sleep(2500); await t.ev(`__p.walkTo(${O[0] + 10.8}, ${O[1] - 4.4})`); await f.save('tmp-shots/feet.jpg'); await say('pinguins'); });
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/404/.test(l)).slice(0, 4)));
}
