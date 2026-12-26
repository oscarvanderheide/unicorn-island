// The fair's workshop by a finger on the ground and on the things: paint, prints, the pogo stick, the roll, stuck in the door, the potion
// (game/fair-workshop.js). A picture of every step.
//   node cdp.mjs tests/t-fair-workshop.mjs            FROM=paper begins with the big roll, FROM=small with it in her arms
//   LAZY=1: she stays on the pogo stick, taps the curled edge from the saddle, walks up against the big roll, and does nothing when the potion comes
//   BENCH=1: only what stands along the walls: the fairy's parcels, the buckets and the tub, the coloured rolls
const NAMES = {
    asked: 'The fair: the fairy has asked, the stage door is open',
    paper: 'The fair: the paper is a roll, too big',
    small: 'The fair: the roll is small, to the fairy'
  },
  STAND = { asked: [-4.6, 21.5], paper: [12, 18.6], small: [12, 18.6] },
  W = 750,
  H = 313;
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
    const go = (x, z) => t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
    await go(5.4, 17);
    await until(async () => (await me())[0] > 5, 12);
    await t.sleep(900);
    await shot('steeg');
    await go(8.4, 17);
    await until(async () => (await me())[0] > 8, 6);
    await t.sleep(2600);
    await shot('barn-west');
    await walk([[13, 18.4]]);
    await t.sleep(1500);
    await shot('barn');
    for (const x of [8.5, 9.6, 10.7]) {
      await touch(x, 2.05, 9.1);
      await t.sleep(250);
    }
    ok((await js(`__p.toy('prutspakjes')`)).open === 3, 'the three parcels pop open');
    // the buckets one by one, each into an empty tub, and two together
    const kuip = () => js(`__p.toy('verfkuip')`),
      EMMER = [8.22, 9.15, 10.08, 11.01],
      still = async () => until(async () => !(await kuip()).busy, 6),
      drain = async () => {
        await touch(11.05, 0.22, 12.7);
        return until(async () => !(await kuip()).col, 5);
      };
    await until(async () => (await kuip()).col, 6);
    await still();
    ok((await kuip()).has[2] === 1, 'one bucket has gone by itself');
    ok(await drain(), 'the plug empties the tub');
    for (let i = 0; i < 4; i++) {
      await touch(EMMER[i], 1.15, 9.4);
      ok(await until(async () => (await kuip()).has[i] === 1, 4, 60), 'bucket ' + i + ' pours');
      await still();
      if (!(await drain())) ok(false, 'emptied after bucket ' + i);
    }
    await touch(EMMER[1], 1.15, 9.4);
    await touch(EMMER[2], 1.15, 9.4);
    ok(await until(async () => (await kuip()).col === '#74be6e', 5), 'yellow and blue, tapped one right after the other: green');
    await still();
    await shot('barn-tub');
    // (each of the rolls: under a button of the game or not. The lowest on the left is behind the snapper's head: a tap there is a jump)
    for (let k = 0; k < 3; k++)
      for (let i = k ? 0 : 1; i < 4; i++) {
        const s = await screen(18.75 + 0.8 * (i + 0.5), 0.52 + k * 0.86, 9.4);
        const over = await js(`(e => e && e.tagName !== 'CANVAS' ? e.id || e.className || e.tagName : '')(document.elementFromPoint(${s[0]}, ${s[1]}))`);
        if (!over && s[1] > 0 && s[0] < W) await t.click(s[0], s[1]);
        console.log('     roll', k, i, s.map(Math.round).join(','), over || ((await js(`__p.toy('prutspakjes')`)).last === k * 4 + i ? 'answers' : 'NO ANSWER ' + (await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`))));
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
    ok(await until(async () => (await js(`__p.toy('verfkuip')`)).col, 6), 'a bucket pours itself into the tub');
    await shot('0-pours');
    await until(async () => !(await js(`__p.toy('verfkuip')`)).busy, 5);
    await touch(9.7, 0.15, 11.7);
    ok(await until(async () => (await toy()).wet, 8), 'a tap on the tub: her shoes are wet');
    await t.sleep(700);
    await shot('1-in');
    await walk([[13, 16]]);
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
    await touch(13.2, 0, 14);
    await t.sleep(1100);
    await shot('4-hop');
    await t.sleep(1800);
    await touch(15, 0, 16);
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
      await touch(17.3, 0.6, 18.3);
      ok(await until(async () => (await toy()).glitter >= 4, 9), 'glitter on the sheet');
      await until(async () => !(await js('__p.info()')).playing, 5);
      await shot('5-glitter');
    }
    ok((await toy()).snap.calling, 'the snapper calls');
    ok(!(await toy()).ready, 'nothing curls up before it is cut');
    await touch(12.4, 1.2, 12.9);
    ok(await until(async () => (await toy()).snap.cut, 9), 'she jumps, and it is cut');
    await shot('5-snap');
    await until(async () => !(await js('__p.info()')).playing, 5);
    ok(await until(async () => (await toy()).ready, 6), 'the edge curls up');
    if (!process.env.LAZY) {
      // over the curled edge and back: still hers to play on
      await walk([
        [16.4, 15.4],
        [19.3, 15.4],
        [16.4, 15.4]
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
      await walk([[14.6, 15.2]]);
      await touch(12.9, 0, 15.3);
    } else await touch(12, 0.8, 15);
    ok(await until(async () => (await toy()).film === 'roll', 8), 'to the door');
    await t.sleep(350);
    await shot('9-a-roll');
    ok(await until(async () => (await toy()).film === 'round', 8, 40), 'round to its far end');
    await shot('9-b-round');
    ok(await until(async () => (await toy()).film === 'back', 8), 'stuck once');
    await shot('9-stuck');
    ok(await until(async () => (await toy()).film === 'sit', 8), 'stuck twice');
    await t.sleep(500);
    await shot('10-sit');
    ok(await until(async () => (await toy()).film === 'wait', 8), 'the potion');
    await shot('11-potion');
    for (let i = 1; i < 4; i++) {
      await until(async () => (await toy()).film === 'wait', 4, 60);
      if (!process.env.LAZY) await t.click(420, 150);
      if (i < 3) {
        await until(async () => (await toy()).drops === i, process.env.LAZY ? 12 : 4, 60);
        await t.sleep(500);
        await shot('12-drop' + i);
      }
    }
    ok(await until(async () => (await step()) === 'small', 8), 'step small');
  }
  await t.sleep(900);
  await shot('13-small');
  await t.sleep(700);
  await shot('13-small-later');
  // (the fairy waits just inside the stage door, and takes it by herself)
  const fee = () => js(`__p.toy('fee')`);
  // (one tap: `walk` goes on tapping, right through her film)
  if (!(await fee()).film) await touch(9.8, 0, 16.9);
  ok(await until(async () => (await fee()).film === 'krijgt', 10), 'the fairy takes it');
  await shot('14-given');
  ok(await until(async () => (await step()) === 'party', 20), 'step party');
  await until(async () => !(await fee()).film, 15);
  await t.sleep(1500);
  await shot('16-parcels');
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l) && !/parameter 'color'/.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
