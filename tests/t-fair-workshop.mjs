// The fair's workshop by a finger on the ground and on the things: paint, prints, the pogo stick, the roll, stuck in the door, the potion
// (game/fair-workshop.js). A picture of every step.
//   node cdp.mjs tests/t-fair-workshop.mjs            FROM=paper begins with the big roll, FROM=small with it in her arms
//   LAZY=1: she stays on the pogo stick, taps the curled edge from the saddle, and walks up against the big roll
//   BENCH=1: only what stands along the walls: the fairy's parcels, the pots, the coloured rolls
const NAMES = {
    asked: 'The fair: the fairy has asked, the stage door is open',
    paper: 'The fair: the paper is a roll, too big',
    small: 'The fair: the roll is small, to the fairy'
  },
  STAND = { asked: [-4.6, 21.5], paper: [12, 18.6], small: [12, 18.6] },
  W = 750,
  H = 313;
/** the middle of a coloured roll in the rack (fair-barn.js), two in a row, from the top */
const ROLL = i => [20.76 + 0.76 * ((i % 2) + 0.5), 0.12 + 0.76 * (2.5 - (i >> 1)), 13.6];
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0,
    O;
  const ok = (c, m) => (c || bad++, console.log((c ? 'ok   ' : 'FAIL ') + m), !!c),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/shop-${n}.png`),
    toy = () => js(`__p.toy('werkplaats')`),
    step = async () => (await js(`__p.toy('kermis')`)).step,
    until = async (f, secs = 12, every = 120) => {
      for (let i = 0; i < (secs * 1000) / every; i++) {
        if (await f()) return true;
        await t.sleep(every);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    me = async () => {
      const g = (await js('__p.info()')).girl;
      return [g[0] - O[0], g[1] - O[1]];
    },
    screen = (x, y, z) => js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`),
    touch = async (x, y, z) => {
      const s = await screen(x, y, z);
      if (!s) return console.log('     not in the picture:', x, y, z);
      if (s[0] < 0 || s[0] > W || s[1] < 0 || s[1] > H) console.log('     OUTSIDE the picture:', x, y, z, s);
      await t.click(s[0], s[1]);
    },
    walk = async way => {
      for (const [x, z] of way)
        for (let n = 0; n < 12; n++) {
          const [px, pz] = await me();
          if (Math.hypot(px - x, pz - z) < 0.7) break;
          let k = 1,
            s;
          for (; k > 0.15; k -= 0.15) {
            s = await screen(px + (x - px) * k, 0, pz + (z - pz) * k);
            if (s && s[0] > 20 && s[0] < W - 90 && s[1] > 30 && s[1] < H - 15) break;
          }
          await t.click(s[0], s[1]);
          await t.sleep(1100);
        }
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const from = process.env.FROM || 'asked';
  await t.ev(`__p.story(${JSON.stringify(NAMES[from])})`);
  await t.sleep(2500);
  await ready();
  const g = (await js('__p.info()')).girl;
  O = [g[0] - STAND[from][0], g[1] - STAND[from][1]];
  if (process.env.BENCH) {
    // (one tap in the gate: up the alley and in by the door)
    await touch(3.4, 0.9, 17.2);
    ok(await until(async () => (await me())[0] > 7.9 && (await me())[1] > 10, 25), 'through the alley into the workshop');
    await t.sleep(2600);
    await shot('barn-west');
    await walk([[13, 18.4]]);
    await t.sleep(1500);
    await shot('barn');
    for (const x of [9.6, 10.7, 11.8]) {
      await touch(x, 1, 9.3);
      await t.sleep(250);
    }
    ok((await js(`__p.toy('prutspakjes')`)).open === 3, 'the three parcels pop open');
    // (the lowest row of pots, one by one)
    for (let i = 0; i < 7; i++) {
      const q = await screen(9.54 + (3.01 / 7) * (i + 0.5), 2.05, 9.02);
      await t.click(q[0], q[1]);
      ok((await js(`__p.toy('prutspakjes')`)).pot === i, 'pot ' + i + ' hops');
    }
    // (each of the coloured rolls, from the far end of the sheet: none under a button or behind the snapper, and the sheet is of that paper)
    await walk([[18.5, 16.5]]);
    await t.sleep(1500);
    for (let i = 0; i < 6; i++) {
      const s = await screen(...ROLL(i));
      const over = await js(`(e => e && e.tagName !== 'CANVAS' ? e.id || e.className || e.tagName : '')(document.elementFromPoint(${s[0]}, ${s[1]}))`);
      if (!over) await t.click(s[0], s[1]);
      await t.sleep(120);
      const got = [(await js(`__p.toy('prutspakjes')`)).last, (await toy()).paper];
      ok(!over && got[0] === i, `roll ${i} at ${s.map(Math.round).join(',')}: ${over || got.join(' ')}`);
    }
    await t.sleep(250);
    await shot('barn-open');
    await walk([[17, 19.5], [21, 18.4], [21, 14]]);
    await t.sleep(1500);
    await shot('barn-east');
    console.log('     she is at', (await me()).map(v => v.toFixed(1)).join(' '));
    return console.log(bad ? `${bad} FAILED` : 'all well');
  }
  if (from === 'asked') {
    // (through the arch as a tap on the gate does it: the street has tests of its own)
    const go = (x, z) => t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
    await go(5.4, 17);
    await until(async () => (await me())[0] > 5, 12);
    await t.sleep(900);
    await shot('0-door');
    await go(8.4, 17);
    await until(async () => (await me())[0] > 8, 4, 60);
    await t.sleep(500);
    await shot('0-in');
    ok(!(await toy()).sheet, 'no paper lies ready');
    await t.ev(`(__p.toyDo('werkplaats', 'choose', 4), true)`);
    ok(await until(async () => (await toy()).sheet === 1, 8), 'a sheet');
    await touch(9.9, 0, 12.6);
    ok(await until(async () => (await toy()).wet, 8), 'through the yellow puddle: her shoes are wet');
    await t.sleep(700);
    await shot('1-in');
    await walk([[14.5, 16]]);
    await t.sleep(900);
    console.log('     ', JSON.stringify(await toy()));
    ok((await toy()).prints > 0, 'one tap on the sheet: her prints are on it');
    await shot('2-prints');
    // the pogo stick
    // (it hops about by itself till somebody takes it: a tap where it stands)
    for (let n = 0; n < 5 && !(await toy()).riding; n++) {
      let h = [0, 0];
      await until(async () => {
        const a = (await toy()).pogo;
        await t.sleep(60);
        return a[0] === (h = (await toy()).pogo)[0];
      });
      await touch(h[0], 0.25, h[1]);
      await until(async () => (await toy()).riding, 2, 50);
      if (!(await toy()).riding) console.log('     not yet:', h, await me(), (await js('__p.info()')).playing, await screen(h[0], 0.25, h[1]));
    }
    ok((await toy()).riding, 'on the pogo stick');
    await t.sleep(700);
    await shot('3-horse');
    await touch(14.5, 0, 14);
    await t.sleep(1100);
    await shot('4-hop');
    await t.sleep(1800);
    await touch(16.3, 0, 16);
    await t.sleep(1500);
    await shot('5-stars');
    console.log('     ', JSON.stringify(await toy()));
    for (let i = 0; i < 14 && (await toy()).starred < 6; i++) {
      await touch(i % 2 ? 16.4 : 13, 0, 14 + (i % 3));
      await t.sleep(1300);
    }
    ok((await toy()).starred >= 5, 'five stars and more on the sheet');
    // glitter over it, and the jump that cuts it loose (LAZY: straight from the saddle, and no glitter)
    if (!process.env.LAZY) {
      await touch(14.7, 0.6, 18.25);
      ok(await until(async () => (await toy()).grains.lie > 50, 9), 'she shakes a heap of glitter onto the sheet');
      await until(async () => !(await js('__p.info()')).playing, 5);
      await shot('5-heap');
      await walk([
        [15.3, 16],
        [18.4, 15.9]
      ]);
      ok(await until(async () => (await toy()).glitter >= 3, 5), 'and through it: glitter on the sheet');
      await shot('5-glitter');
    }
    {
      // another paper, halfway: what she has painted stays on it
      const had = (await toy()).prints;
      await walk([[18.5, 16.5]]);
      await t.sleep(900);
      await touch(...ROLL(2));
      ok(await until(async () => (await toy()).paper === '#434b82', 4), 'a tap on the dark blue roll: her paper is blue');
      ok((await toy()).prints >= had, 'and her prints are still on it');
      await t.sleep(1000);
      await shot('5-blue');
    }
    ok((await toy()).snap.calling, 'the snapper calls');
    ok(!(await toy()).ready, 'nothing curls up before it is cut');
    await touch(13.45, 2.02, 12.7);
    ok(await until(async () => (await toy()).snap.cut, 9), 'she jumps, and it is cut');
    await shot('5-snap');
    await until(async () => !(await js('__p.info()')).playing, 5);
    ok(await until(async () => (await toy()).ready, 6), 'the edge curls up');
    if (!process.env.LAZY) {
      // over the curled edge and back: still hers to play on
      await walk([
        [17.4, 15.6],
        [20.6, 15.6],
        [17.4, 15.6]
      ]);
      const now = await toy();
      ok(!now.film && (await step()) === 'asked', 'walking over the edge does not roll it up');
    }
    await t.sleep(1000);
    await shot('6-curl');
    const r = await toy();
    console.log('     ', JSON.stringify(r));
    await touch(r.roll[0], r.roll[1], 15.4);
    ok(await until(async () => (await toy()).film === 'rollup', 8), 'she pushes it');
    await t.sleep(900);
    await shot('7-rolling');
    ok(await until(async () => (await step()) === 'paper', 8), 'step paper');
    await t.sleep(900);
    await shot('8-roll');
  }
  if (from !== 'small') {
    if (from === 'paper') await shot('8-roll');
    if (process.env.LAZY) {
      // nobody taps: it rocks, she lends a hand. Then she walks up against it
      await t.sleep(2600);
      await shot('8-hint');
      await walk([[15.9, 15.2]]);
      await touch(14.2, 0, 15.3);
    } else await touch(13.3, 0.8, 15);
    ok(await until(async () => (await toy()).film === 'roll', 8), 'to the door');
    await t.sleep(350);
    await shot('9-a-roll');
    ok(await until(async () => (await toy()).film === 'back', 8), 'up against the door once');
    await shot('9-stuck');
    ok(await until(async () => (await toy()).film === 'sit', 8), 'and once more');
    await t.sleep(500);
    await shot('10-sit');
    ok(await until(async () => (await toy()).film === 'wait', 8), 'the potion');
    await shot('11-potion');
    for (let i = 1; i < 4; i++) {
      await until(async () => (await toy()).film === 'wait', 4, 60);
      const b = await js(`(b => [b.left + b.width / 2, b.top + b.height / 2])(document.querySelector('#coins .roep').getBoundingClientRect())`);
      await t.click(b[0], b[1]);
      if (i < 3) {
        await until(async () => (await toy()).drops === i, 4, 60);
        await t.sleep(700);
        await shot('12-drop' + i);
      }
    }
    ok(await until(async () => (await step()) === 'small', 8), 'step small');
  }
  await t.sleep(900);
  await shot('13-small');
  await t.sleep(700);
  await shot('13-small-later');
  // (out by the door, down the alley, and to the fairy on the street)
  const fee = () => js(`__p.toy('fee')`);
  // (one tap: `walk` goes on tapping, right through her film)
  await touch(8.05, 0.9, 8.95);
  await until(async () => (await js('__p.info()')).girl[0] < O[0] + 3, 25);
  if (!(await fee()).film) await touch(-1.9, 0.5, 18.4);
  ok(await until(async () => (await fee()).film === 'krijgt', 10), 'the fairy takes it');
  await shot('14-given');
  ok(await until(async () => (await step()) === 'party', 20), 'step party');
  await until(async () => !(await fee()).film, 15);
  await t.sleep(1500);
  await shot('16-parcels');
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l) && !/parameter 'color'/.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
