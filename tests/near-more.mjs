// Only what is nearby (game/nearby.js): ONLY=first (the first flight's look at the castle), glass (the telescope), home (the flight home at the story's end),
// pets (an animal on her head goes along and is put down; the save keeps the others)
import { open, say, flyTo, SAVE } from './near-fly.mjs';
const real = ms => new Promise(r => setTimeout(r, ms));
export default async function (t) {
  const only = process.env.ONLY, pic = n => t.shot(`tmp-shots/more-${only}-${n}.png`), until = async (q, ms) => { for (let i = 0; i < ms / 150; i++) { if (await t.ev(q)) return true; await real(150); } return false; };
  if (only === 'first') {
    await open(t, { ...SAVE, seen: ['ei'], where: [2, 2], isle: ['dorp', 0, 0] });
    await say(t, 'at the start'); console.log('NEAR up', await t.ev('__p.dbg.up()')); await real(1500); await say(t, 'up'); await t.ev('__p.fly(); 1'); await real(3500);
    console.log('NEAR first', await t.ev('__p.fly(true)')); await real(13600); await pic(0); await real(2000); await pic(1); await say(t, 'first flight');
  }
  if (only === 'glass') {
    await open(t, { ...SAVE, where: [0, 0.6], isle: ['boomhut', 0, 0] });
    await say(t, 'treehouse'); console.log('NEAR tap', await t.ev("__p.gfx().sets.find(q => q.name === 'boomhut').figs.find(f => f.name === 'kijker').onTap(); 1"));
    for (let i = 0; i < 9; i++) { await real(2300); await pic(i); await say(t, 'glass ' + i); }
  }
  if (only === 'home') {
    await open(t, { ...SAVE, where: [0, 10], isle: ['kasteel', 0, 0], gear: { ...SAVE.gear, sawMama: true } });
    await say(t, 'castle'); await t.ev('__p.ending(); 1');
    for (let i = 0; i < 6; i++) { await real(5200); await pic(i); await say(t, 'flight home ' + i); }
    await real(6000); await pic(6); await say(t, 'in bed');
  }
  if (only === 'pets') {
    const seats = { 'dorp/kat': { name: 'ground', x: 70, z: 2, y: 0 } };
    await open(t, { ...SAVE, gear: { ...SAVE.gear, petSeats: seats, arranged: [] } });
    const list = () => t.ev("JSON.stringify(__p.petNames())"), saved = () => t.ev("JSON.stringify(JSON.parse(localStorage.getItem('eh-paper-save-1')).gear.petSeats)");
    console.log('NEAR pets', await list()); const who = await t.ev(`(__p.petNames().find(n => /^(eekhoorn|egel)$/.test(n)))`); console.log('NEAR who', who, await t.ev(`__p.onHead('${who}'); 1`)); await real(800); await pic(0); console.log('NEAR saved', await saved());
    await t.ev('__p.dbg.up()'); await real(1000); await flyTo(t, 165, -5); await say(t, 'castle with it'); await pic(1); console.log('NEAR saved', await saved()); console.log('NEAR pets', await list());
    await t.ev('__p.fly(); 1'); await real(4500); await pic(2); await t.ev('__p.dbg.up()'); await real(1000); await flyTo(t, 70, 0); await real(1500); await pic(3); await say(t, 'back'); console.log('NEAR saved', await saved()); console.log('NEAR pets', await list(), 'twice:', await t.ev(`__p.petNames().filter(n => n === '${who}').length`));
  }
}
