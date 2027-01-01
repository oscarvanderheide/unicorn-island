// Only what is nearby (game/nearby.js): her game opens at the castle with the squirrel on her head, a penguin on the squirrel and the hedgehog put down on
// the farm; a duck still at home stays away. Then home again: nobody is there twice, and the save says the same
import { open, say, flyTo, SAVE } from './near-fly.mjs';
const real = ms => new Promise(r => setTimeout(r, ms));
export default async function (t) {
  const petSeats = { 'bos/eekhoorn': 'head', 'sneeuw/pinguin': { name: 'hatbos/eekhoorn', pet: 'bos/eekhoorn' }, 'bos/egel': { name: 'ground', x: 72, z: 4, y: 0 }, 'dorp/eend1': { name: 'ground', x: 3, z: 2, y: 0 } };
  await open(t, { ...SAVE, gear: { ...SAVE.gear, petSeats }, where: [0, 10], isle: ['kasteel', 0, 0] });
  for (let i = 0; i < 30 && (await t.ev('!!__p.dbg.nearby().swap || !__p.dbg.nearby().guests')); i++) await real(200);
  const list = () => t.ev("JSON.stringify(['eekhoorn', 'pinguin', 'egel', 'eend1'].map(n => __p.gfx().sets.flatMap(q => q.figs.filter(f => f.name === n && q.name !== 'verkeer').map(f => [n, q.name, Math.round(f.x), Math.round(f.z), f.g.visible]))))");
  const saved = () => t.ev('JSON.stringify(__p.dbg.save().gear.petSeats)');
  await say(t, 'opened'); console.log('NEAR who', await list()); console.log('NEAR saved', await saved()); await t.shot('tmp-shots/guests-0.png');
  await t.ev('__p.dbg.up()'); await real(1000); await flyTo(t, 70, 0); await real(700);
  await say(t, 'home'); console.log('NEAR who', await list()); console.log('NEAR saved', await saved()); await t.shot('tmp-shots/guests-1.png');
}
