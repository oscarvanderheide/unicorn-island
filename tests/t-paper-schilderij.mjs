// The tower stair's first room, the enchanted paintings (game/set-kasteelpuzzel1.js, its rules in game/paintings.js):
//   SERVE=<port> PORT=<cdp port> node cdp.mjs tests/t-paper-schilderij.mjs       (ONLY=<part> for one of them)
//   search   every arrangement she can reach, with the game's own rules: none is a dead end; without changing something
//            inside a painting the castle is out of reach; no arrangement of the first paintings wins without moving them again
//   play     the whole of it with real touches: a wrong slide first, then turned, slid, to the key; then a reload of the save
//   pond     the other way round for the apple: over the meadow's pond
//   odd      the finger lets go halfway, the paintings that do not fit, the occupied one carried off, the clue after a long wait
//   after    the key won: still a toy, and no second key
import * as R from '../game/paintings.js';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    part = n => !only || only === n;

  if (part('search')) {
    const all = R.search(),
      still = R.search({ acts: false });
    ok(all.stuck.length === 0 && all.wins > 0, `${all.states} states, half-way walks and all: from every one of them the castle can still be reached`);
    ok(still.wins === 0, `${still.states} states with nothing changed inside a painting: none reaches the castle`);
    const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])));
    let one = 0;
    for (const slots of perms(R.KINDS))
      for (let f = 0; f < 16; f++) {
        const flip = Object.fromEntries(R.KINDS.map((k, i) => [k, !!((f >> i) & 1)]));
        if (R.rest({ ...R.fresh(), slots, flip }).won) one++;
      }
    ok(one === 0, 'none of the 384 ways to hang them wins by itself: something inside must change, and then they must move again');
    ok(!R.solve(R.fresh(), m => m.turn) && !R.solve(R.fresh(), m => m.slide), 'turning alone or sliding alone is not enough');
    console.log('     a shortest way: ' + JSON.stringify(R.solve()));
    const dry = R.solve(R.fresh(), (m, s) => {
      const n = R.apply(s, m);
      return !R.pairs(n).some(q => q.water && [q.l[0], q.r[0]].includes('weide'));
    });
    ok(!!dry, 'and one without the pond: ' + JSON.stringify(dry));
    if (only) return;
  }

  const st = () => t.ev(`__p.toy('puzzel1')`),
    until = async (expr, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        const v = await t.ev(`(()=>{const p=__p.toy('puzzel1');return ${expr}})()`);
        if (typeof v === 'string' && v.startsWith('ERR')) {
          console.log('FAIL the page threw: ' + v);
          return false;
        }
        if (v) return true;
        await new Promise(r => setTimeout(r, 100));
      }
      return false;
    },
    wait = ms => new Promise(r => setTimeout(r, ms)),
    shot = n => t.shot(`tmp-shots/z-schilderij-${n}.png`),
    touch = (type, x, y) => t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (x0, y0, x1, y1, stop = 0) => {
    await touch('touchStart', x0, y0);
    for (let i = 1; i <= 10; i++) {
      await touch('touchMove', x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10);
      await wait(18);
    }
    if (stop) await wait(stop);
    await touch('touchEnd');
  };
  const tap = async (x, y) => {
    await touch('touchStart', x, y);
    await wait(40);
    await touch('touchEnd');
  };
  const PLACE = [];
  const slide = async (k, i) => {
      const s = await st();
      if (!PLACE.length) s.slots.forEach((q, n) => (PLACE[n] = s.at2[q][0]));
      await drag(s.at2[k][0] + 12, s.at2[k][1] + 25, PLACE[i] + 12, s.at2[k][1] + 25);
      return until('p.loose.length === 0', 4);
    },
    turn = async k => {
      const s = await st();
      await tap(...s.knobs[k]);
      return until('p.loose.length === 0', 4);
    };
  const load = async (q, again = false) => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await t.go(`http://127.0.0.1:${port}/game/?${q}`);
    for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await wait(500);
    await wait(1800);
    await t.ev('__p.speed(3)');
  };
  const NEW = 'new&test&set=kasteelpuzzel1';

  if (part('play')) {
    // (from the story book, so that it is a game with a save to come back to)
    await load('test&new');
    ok(await t.ev(`__p.storyPoint('A puzzle room: the paintings')`), 'from the story book');
    await wait(2500);
    await t.ev('__p.speed(3)');
    ok(await until(`p.me.k === 'weide' && p.at2 && p.slots[0] === 'berg'`, 10), 'the unicorn paces in the meadow');
    await shot('a');
    await slide('berg', 2);
    const moved = (await st()).slots.join() === 'rivier,weide,berg,bos';
    ok(moved, 'a slide: the mountain next to the meadow, the others moved over');
    if (!moved) return shot('b');
    await wait(2500);
    ok((await st()).me.k === 'weide', 'low path against rock: it stays where it is');
    await shot('b');
    await slide('berg', 0);
    await turn('bos');
    ok(await until(`p.tree`, 14), 'the forest turned: the path goes on, the birch is pushed over the ravine');
    await shot('c');
    await slide('rivier', 3);
    ok(await until(`p.apple !== 'tree'`, 20), 'the orchard behind the forest: over the birch, over the edge, and an apple falls in the river');
    await shot('d');
    let s = await st();
    console.log('     ' + s.slots.join(' ') + ' ' + JSON.stringify(s.flip) + ' ' + JSON.stringify(s.me));
    // the mountain turned, its tarn against the river's end
    await slide('berg', 3);
    await turn('berg');
    ok(await until(`p.fed`, 20), 'the tarn against the river: the apple floats in and the goat comes down for it');
    await wait(700);
    await shot('e');
    ok(!(await st()).won, 'and still the castle is not reached');
    // the game closed and opened again
    const before = await st();
    await load('test');
    await wait(800);
    s = await st();
    ok(s && s.slots.join() === before.slots.join() && s.fed && s.tree && JSON.stringify(s.flip) === JSON.stringify(before.flip) && s.me.k === before.me.k, 'the game closed and opened again: everything hangs as it did');
    await turn('berg');
    ok(await until(`p.me.k === 'kasteel'`, 20), 'the mountain turned back: up the ledge and over into the castle');
    await wait(1500);
    await shot('f');
    // the game closed at the worst moment: won, and the key still on its way to her
    ok(await until(`p.won && !p.key`, 20), 'the key comes out through the paper');
    await load('test');
    ok(await until(`p.key`, 25), 'the game closed while it flew: opened again, the unicorn brings it once more');
    await wait(400);
    await shot('g');
    const at = async () => (await t.ev(`__p.info()`)).set,
      walk = async (key, to) => {
        await t.ev(`__p.keys(['${key}'])`);
        for (let i = 0; i < 40 && (await at()) !== to; i++) await wait(100);
        await t.ev(`__p.keys([])`);
        await wait(1200);
        return (await at()) === to;
      };
    const hung = (await st()).slots.join();
    ok(await walk('s', 'kasteeltrap'), 'with the key out to the stair');
    ok(await walk('w', 'kasteelpuzzel1'), 'and in again by the door');
    s = await st();
    ok(s.slots.join() === hung && s.won && !s.reward, 'everything hangs as she left it, and no second key');
    await t.ev(`__p.gear({ cycle: 1 })`);
    await wait(500);
    ok((await st()).slots.join() === 'berg,rivier,weide,bos', 'a new dream: the paintings hang as at first');
  }

  if (part('pond')) {
    await load(NEW);
    let s = R.rest(R.fresh());
    for (const m of R.solve()) {
      if (m.turn) await turn(m.turn);
      else await slide(...m.slide);
      s = R.rest(R.apply(s, m));
      const same = await until(`p.at[0] === '${s.at[0]}' && p.tree === ${s.tree} && p.apple === '${s.apple}' && p.fed === ${s.fed} && p.won === ${s.won}`, 26);
      ok(same, 'the shortest way, touch by touch: ' + JSON.stringify(m) + ' and the paintings do what the rules say');
      if (!same) console.log('     ' + JSON.stringify(await st()) + ' wanted ' + JSON.stringify(s));
      await shot('p-' + (m.turn ? 'turn' : 'slide') + '-' + (m.turn || m.slide[0]));
    }
    ok(await until(`p.key`, 14), 'the key');
  }

  if (part('odd')) {
    await load(NEW);
    // a painting half turned and let go: it swings back
    let s = await st();
    const [kx, ky] = s.knobs.weide;
    await drag(kx, ky, kx + 14, ky);
    await until('p.loose.length === 0', 4);
    ok(!(await st()).flip.weide, 'the key turned only a little: the painting swings back');
    await drag(kx, ky, kx - 80, ky + 4, 250);
    ok(await until('p.loose.length === 0 && p.flip.weide', 4), 'turned well over by a drag: it goes on round, the unicorn with it');
    ok((await st()).me.k === 'weide', 'nobody lost');
    // the occupied painting carried off, held in the air, and put down somewhere else
    s = await st();
    const [mx, my] = s.at2.weide;
    await touch('touchStart', mx, my + 20);
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', mx - i * 24, my + 20);
      await wait(20);
    }
    await wait(500);
    await shot('held');
    ok((await st()).loose.includes('weide'), 'the painting with the unicorn in it, in her hand');
    await touch('touchEnd');
    await until('p.loose.length === 0', 4);
    ok((await st()).slots.indexOf('weide') < 2 && (await st()).me.k === 'weide', 'put down two places on, the unicorn still in it');
    // the river with no water beside it
    await slide('rivier', 3);
    await wait(700);
    ok((await st()).pours, 'the river against the castle: it runs out of its frame');
    await shot('pour');
    await wait(2500);
    ok(!(await st()).pours, 'and after a while it stops');
    await turn('rivier');
    await slide('berg', 2);
    await wait(1500);
    await shot('pour2');
    // a drag off the wall altogether, and a finger lifted outside
    s = await st();
    await drag(s.at2.bos[0], s.at2.bos[1], -40, 330);
    ok(await until('p.loose.length === 0', 4), 'dragged off the edge of the glass: it hangs at the end of the rail');
    await t.ev(`__p.toyDo('puzzel1','wait',33.8)`);
    ok(await until('p.hint', 5), 'after a long wait something stirs');
    const was = JSON.stringify((await st()).slots);
    await wait(3000);
    ok(!(await st()).hint && JSON.stringify((await st()).slots) === was, 'and is still again; nothing was moved for her');
  }

  if (part('after')) {
    let s;
    await load(NEW);
    await t.ev(`__p.toyDo('puzzel1','put',{slots:['weide','bos','rivier','berg'],flip:{weide:false,bos:false,rivier:false,berg:false},at:['rivier','b'],tree:true,apple:'eaten',fed:true})`);
    ok(await until(`p.key`, 30), 'all in its place: it walks to the castle and brings the key');
    await wait(800);
    await slide('berg', 0);
    s = await st();
    await t.ev('__p.speed(1)');
    await tap(...s.knobs.rivier);
    await wait(120);
    await shot('turning');
    await t.ev('__p.speed(3)');
    await until('p.loose.length === 0', 4);
    ok((await st()).won, 'taken apart again: won stays won');
    await slide('berg', 3);
    ok(await until(`p.me.k !== 'kasteel'`, 25), 'the way made again: out of the castle it comes, for a walk');
    await shot('after');
    ok(!(await st()).reward, 'and no second key');
    await t.ev(`__p.keys(['s'])`);
    await wait(1500);
    await t.ev(`__p.keys([])`);
    await wait(1200);
    ok((await t.ev(`__p.info()`)).set === 'kasteeltrap', 'down off the front of the room: she is on the stair');
  }

  if (part('sizes')) {
    await load(NEW);
    for (const [n, width, height] of [['staand', 390, 844], ['tablet', 1024, 768]]) {
      // (the window itself changes size here: the camera's jump is the test's, not the game's)
      await t.ev(`__p.watch('excuse', 4)`);
      await t.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
      await wait(2500);
      await shot(n);
      const s = await st();
      ok(Object.values(s.at2).every(([x, y]) => x > 15 && x < width - 15 && y > 0 && y < height), n + ': every painting in the picture');
    }
  }
}
