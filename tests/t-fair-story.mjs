// The fair's whole story by a finger on the ground and on the things, from the jungle to the boat at the jetty (docs/islands/regenboog-fair-plan.md).
//   node cdp.mjs tests/t-fair-story.mjs                 FROM=ribbon begins at that step (story book), FROM=blast in the boat at the beach; TO=party stops there;
//                                                       PAPER=3 takes another paper on the way; EYES=1 watches the looks up at the star
//                                                       UP=1 a phone upright; FINGER=1 real touches instead of the mouse, each slipping a little
const NAMES = {
    jungle: 'The fair: alone in the jungle',
    square: 'The fair: through the great doors, all white',
    asked: 'The fair: the fairy has asked, the stage door is open',
    paper: 'The fair: the paper is a roll, too big',
    small: 'The fair: the roll is small, to the fairy',
    party: 'The fair: surprise, two parcels',
    ribbon: 'The fair: together again',
    boat: 'The fair: the boat on its rails',
    done: 'The fair: the star is hers, the sea is open'
  },
  STEPS = Object.keys(NAMES),
  UP = !!process.env.UP,
  [W, H] = UP ? [390, 664] : [750, 313];
export default async function (t) {
  if (process.env.FINGER) {
    const f = await (await import('./tools/finger.mjs')).finger(t, { slip: 5 });
    t.click = f.tap;
  }
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0,
    O;
  const ok = (c, m) => (c || bad++, console.log((c ? 'ok   ' : 'FAIL ') + m), !!c),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/story-${UP ? 'up-' : ''}${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      // (the test page's own readout lies over the ground at the foot of the picture)
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    step = async () => (await js(`__p.toy('kermis')`)).step,
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 5; i++) {
        const v = await f();
        if (v) return v;
        await t.sleep(200);
      }
      return null;
    },
    me = async () => {
      const g = (await js('__p.info()')).girl;
      return [g[0] - O[0], g[1] - O[1]];
    },
    screen = (x, y, z) => js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`),
    // along these points by taps on the ground, each as far ahead as is in the picture
    walk = async (way, stop = async () => false) => {
      let taps = 0;
      for (const [x, z] of way) {
        for (let n = 0; n < 14; n++) {
          // (what she came for has begun by itself)
          if (await stop()) return true;
          const [px, pz] = await me();
          if (Math.hypot(px - x, pz - z) < 0.9) break;
          let k = 1,
            s;
          for (; k > 0.15; k -= 0.15) {
            s = await screen(px + (x - px) * k, 0, pz + (z - pz) * k);
            if (s && s[0] > 30 && s[0] < W - (UP ? 60 : 90) && s[1] > 30 && s[1] < H - 25) break;
          }
          if (!s) break;
          if (n > 2) console.log('       again, at', px.toFixed(1), pz.toFixed(1), 'to', x, z, 'on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`), 'busy', (await js('__p.info()')).playing);
          await t.click(s[0], s[1]);
          taps++;
          await t.sleep(1300);
        }
      }
      const [px, pz] = await me(),
        [x, z] = way.at(-1);
      return ok(Math.hypot(px - x, pz - z) < 1.6, `walked to ${x}, ${z} with ${taps} taps (she is at ${px.toFixed(1)}, ${pz.toFixed(1)})`);
    },
    touch = async (x, y, z) => {
      const s = await screen(x, y, z);
      if (!s || s[0] < 0 || s[1] < 0 || s[0] > W || s[1] > H) return ok(false, `a tap outside the picture: ${x}, ${y}, ${z}`);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    },
    reach = async (want, secs) => ok(await until(async () => STEPS.indexOf(await step()) >= STEPS.indexOf(want), secs), `step ${want}`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const from = process.env.FROM || 'jungle',
    to = process.env.TO || 'done';
  // WHO=fenna: the other girl (a story point keeps who is played; at the very start of the game they cannot change places yet)
  if (process.env.WHO && (await js('__p.who()')).girl !== process.env.WHO) {
    await t.ev(`__p.story(${JSON.stringify(NAMES.ribbon)})`);
    await t.sleep(2500);
    await ready();
    await t.ev('__p.swap()');
    ok((await js('__p.who()')).girl === process.env.WHO, 'played by ' + process.env.WHO);
  }
  await t.ev(`__p.story(${JSON.stringify(from === 'blast' ? 'The beach: the boat, the seven rings and the star' : NAMES[from])})`);
  await t.sleep(2500);
  await ready();
  const at = await js(`__p.places ? __p.places('regenboog') : null`);
  O = [155.05, 53.53];
  if (from !== 'blast') console.log('origin', O, 'step', await step(), at ? Object.keys(at).length + ' places' : '');
  // REOPEN=1: the game closed and opened again at every step, and halfway the jungle
  // (at the parcels: only the film. The unwrapping goes on until she does it, and left alone they open by themselves)
  const filmed = () => until(async () => !(await js(`__p.toy('fee')`)).film, 60);
  const free = () => until(async () => !(await js('__p.info()')).playing, 45);
  const reopen = async () => {
    if (!process.env.REOPEN) return;
    await free();
    await t.sleep(900);
    const was = await step(),
      p = await me();
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    await ready();
    const now = await step(),
      q = await me();
    ok(was === now && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5, `opened again at ${now} (was ${was}), from ${p.map(v => v.toFixed(1))} to ${q.map(v => v.toFixed(1))}`);
  };
  const RUN = {
    // from the boat at the beach: past six rings at once, through the seventh, and up in the air
    async blast() {
      const boat = () => js(`__p.toy('boot')`);
      await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
      await t.sleep(1500);
      await t.ev(`__p.tap('boot')`);
      ok(await until(async () => (await boat()).mode === 'sail', 20), 'she sails');
      ok(await until(async () => (await js(`__p.toy('voyage')`)).ringsUp.every(u => u === 1), 20), 'the rings come up');
      const rings = (await js(`__p.toy('voyage')`)).ringsAt;
      await t.ev(`__p.watch('excuse', 6)`);
      await t.ev(`__p.toyDo('voyage', 'pass', 6)`);
      await t.ev(`__p.toyDo('boot', 'goTo', ${rings[6].join(',')})`);
      ok(await until(async () => (await boat()).film, 20), 'the film begins');
      for (let k = 1; process.env.EVERY && k < 60 && !(await js(`__p.toy('voyage')`)).blasts; k++) {
        await t.sleep(+process.env.EVERY);
        if (k % 4 === 0) await shot('film-' + k);
      }
      ok(await until(async () => (await js(`__p.toy('voyage')`)).blasts, 60), 'thrown up');
      for (let k = 1; k < 40 && (await js('__p.info()')).playing; k++) {
        await t.sleep(+(process.env.EVERY || 700));
        await shot('blast-' + k);
      }
      ok(await until(async () => !(await js('__p.info()')).playing, 40), 'she is down');
      await t.sleep(800);
      await shot('landed');
      const i = await js('__p.info()'),
        [x, z] = await me();
      ok(Math.hypot(x - 0.9, z - 46.3) < 1.5, `washed ashore (${x.toFixed(1)}, ${z.toFixed(1)}; height ${i.h})`);
      ok((await js(`__p.toy('kermis')`)).alone, 'alone');
      await free();
      await shot('up');
    },
    async jungle() {
      const doors = () => js(`__p.toy('kermisdeuren')`);
      await free();
      const leaves = () => js(`__p.toy('reuzenbladeren')`);
      // (from the film she is on the shore: along the water and round the corner first)
      if ((await me())[1] > 41) await walk([[-10, 45], [-19, 45.4], [-26.8, 43.2], [-24.6, 37.6]]);
      await walk([[-22.4, 37.6], [-19.6, 38.3], [-16.6, 37.2]]);
      await reopen();
      // (the parrot has his say on the way)
      const met = async () => (await js(`__p.toy('kermispapegaai')`)).met;
      await walk([[-14.2, 35.5]], met);
      ok(await until(met, 6), 'the parrot is there');
      await free();
      // to the leaves by the path: they go apart by themselves when she walks into them
      await walk([[-9.4, 35.2], [-5, 35.2], [-3, 33.4]], async () => (await leaves()).film >= 0);
      ok(await until(async () => (await leaves()).open, 12), 'the leaves are apart');
      await free();
      await reopen();
      // (upright what lies right behind her is under her on the picture: a tap there is for her)
      await walk([[-4.2, UP ? 31 : 29.6]]);
      await t.sleep(1500);
      await shot('doors');
      // (dressing up as a lion has a test of its own, t-fair-disguise.mjs)
      await t.ev(`__p.toyDo('vermomming', 'wear')`);
      await t.sleep(300);
      await touch(-5.88, 1.9, 28.9);
      ok(await until(async () => (await doors()).open, 25), 'the bell, the eyes, the great doors');
      await reach('square', 25);
      await t.sleep(1500);
      await shot('white');
    },
    async square() {
      const fee = () => js(`__p.toy('fee')`),
        quiet = async () => (await step()) === 'square' && !(await fee()).film && !(await fee()).here;
      await shot('square-in');
      // (nothing begins by itself: not where the sheet used to be, and not right before the covers)
      // (COVER=0|1: straight to that one, without the wandering and the waiting)
      const at = [[-4.4, 0.7, 10.4], [-1.6, 0.55, 10.4]],
        only = process.env.COVER;
      if (!only) {
      await walk([[-3.1, 20.1], [-3, 14.6]]);
      ok(await quiet(), 'halfway up the street: nobody, and nothing begins');
      await shot('square-half');
      await walk([[-3, 12]]);
      ok(await quiet(), 'before the covers: nobody, and nothing begins');
      await shot('square-covers');
      ok(await until(async () => (await fee()).stirs.some(Boolean), 45), `one of them stirs (after ${(await fee()).alone})`);
      await shot('square-stirs');
      } else await walk([[-3, 13.4]]);
      await touch(...at[+(only ?? 1)]);
      ok(await until(async () => (await fee()).film === 'vraagt', 6), 'a tap on the cover: the film');
      for (const s of [1.6, 3.5, 4.8]) {
        await until(async () => (await fee()).t >= s, 8);
        await shot('ask-t' + s);
      }
      // (its parts: 1 and 2 the folding screens, 4 her roll, 5 the paper to pull, 6 it is empty)
      for (const s of [1, 2, 3, 4, 5]) {
        await until(async () => (await fee()).part >= s, 20);
        await shot('ask-part' + s);
      }
      await t.click(400, 200);
      ok(await until(async () => (await fee()).part === 6, 4), 'a tap pulls the last paper off the roll');
      await reach('asked', 20);
      await free();
      await t.sleep(3000);
      await shot('asked');
      await walk([[-1.6, 17.6]]);
      await t.sleep(1200);
      await shot('asked-gate');
    },
    async asked() {
      const work = () => js(`__p.toy('werkplaats')`);
      // (by the workshop's gate, through its alley)
      await touch(3.4, 0.9, 17.2);
      ok(await until(async () => (await me())[0] > 8, 15), 'one tap in the gate, and she is in the workshop');
      // no paper yet: she takes a roll from the rack (PAPER=0..5: which one)
      await t.sleep(1300);
      ok(!(await work()).sheet && !(await work()).paper, 'no paper lies ready');
      await shot('no-paper');
      await t.sleep(400);
      await shot('no-paper-2');
      const i = +(process.env.PAPER || 2);
      await touch(20.76 + 0.76 * ((i % 2) + 0.5), 0.12 + 0.76 * (2.5 - (i >> 1)), 13.6);
      ok(await until(async () => (await work()).paper, 4, 30), 'a tap on a roll');
      await t.sleep(170);
      await shot('roll-flies');
      await until(async () => (await work()).sheet > 0.3, 8, 30);
      await shot('roll-out');
      ok(await until(async () => (await work()).sheet === 1, 8), 'and it comes out as her sheet');
      await t.sleep(900);
      await shot('sheet');
      // through the yellow puddle, over the sheet on her painted feet, a shake of the glitter, and the snapper cuts it off
      await touch(9.9, 0, 12.6);
      ok(await until(async () => (await work()).wet, 9), 'wet shoes');
      for (const [x, z] of [[14.3, 15], [17.6, 15.8], [14.7, 14], [17.6, 14.2]]) {
        await touch(x, 0, z);
        await t.sleep(1700);
      }
      if (!process.env.PLAIN) {
        await touch(14.7, 0.6, 18.25);
        await until(async () => (await work()).grains.lie > 50, 9);
        await free();
        await touch(15.2, 0, 16);
        await t.sleep(1300);
        await touch(18.4, 0, 15.9);
        ok(await until(async () => (await work()).glitter > 0, 9), 'glitter');
      }
      await shot('prints');
      ok(await until(async () => (await work()).snap.calling || (await work()).snap.cut, 60), 'the snapper asks for it');
      if (!(await work()).snap.cut) await touch(13.45, 2.02, 12.7);
      ok(await until(async () => (await work()).snap.cut, 9), 'cut');
      await free();
      console.log('     ', JSON.stringify(await work()));
      ok(await until(async () => (await work()).ready, 12), 'the edge curls up');
      const r = (await work()).roll;
      if ((await step()) === 'asked') await touch(r[0], r[1], 15.4);
      await reach('paper', 14);
    },
    async paper() {
      const film = async () => (await js(`__p.toy('werkplaats')`)).film;
      await free();
      await t.sleep(600);
      await shot('roll');
      const r = (await js(`__p.toy('werkplaats')`)).roll;
      await touch(r[0], 0.8, r[2]);
      ok(await until(async () => (await film()) === 'wait', 25), 'too big for the door; the button blinks');
      await shot('stuck-roll');
      for (let i = 0; i < 3; i++) {
        await until(async () => (await film()) === 'wait', 8);
        // (the potion's button blinks, and only that starts it)
        const b = (await js(`(b => b && [b.left + b.width / 2, b.top + b.height / 2])(document.querySelector('#coins .roep')?.getBoundingClientRect())`));
        await t.click(b[0], b[1]);
        await t.sleep(700);
      }
      await reach('small', 16);
      await free();
      await shot('small');
    },
    async small() {
      const fee = () => js(`__p.toy('fee')`);
      // (out through the door and the gate with it, to the fairy on the street)
      ok(!(await fee()).film, 'nothing begins in the workshop');
      await shot('carry');
      // (as a child does it: a tap at the picture's left edge, where the door is, and again, till she is out)
      for (let i = 1; i < 9 && (await me())[0] > 4.5; i++) {
        const y = [70, 110, 90][i % 3];
        console.log('     tap', i, 'on', await t.ev(`JSON.stringify(__p.tapPoint(28, ${y}))`), 'she is at', await me());
        await t.click(28, y);
        await t.sleep(1800);
        await shot('carry-' + i);
      }
      await t.sleep(900);
      await shot('carry-street');
      ok(!(await fee()).film, `nor in the gate (she is at ${await me()})`);
      await touch(-1.9, 0.5, 18.4);
      ok(await until(async () => (await fee()).film === 'krijgt', 10), 'the fairy takes it');
      if (process.env.HAND) {
        await t.sleep(700);
        return shot('hand');
      }
      for (let k = 1; k < 20 && (await fee()).film; k++) {
        await t.sleep(700);
        await shot('surprise-' + k);
      }
      await reach('party', 30);
      await filmed();
      await t.sleep(1200);
      await shot('party');
    },
    async party() {
      await filmed();
      // UNI=1: the unicorn's parcel first
      const order = process.env.UNI ? [-2.15, -4.05] : [-4.05, -2.15];
      for (const x of order) {
        ok(await t.ev(`document.getElementById('who').hidden`), 'no button for the other sister yet');
        await touch(x, 0.6, 20.3);
        await t.sleep(1500);
        await shot(x === order[0] ? 'torn' : 'torn-both');
      }
      await reach('ribbon', 65);
      await free();
      ok(!(await t.ev(`document.getElementById('who').hidden`)), 'the button for the other sister is there');
      await shot('together');
    },
    async ribbon() {
      // (EYES=1: a picture every moment of the two looks up at the star, with where all three of them are)
      let eyes = !!process.env.EYES;
      const watching = (async () => {
        for (let k = 0; eyes; ) {
          await t.sleep(500);
          if (!(await js('__p.info()')).playing) continue;
          await shot('eyes-' + String(++k).padStart(2, '0'));
          console.log('      eyes', k, JSON.stringify(await js(`['girl', 'zus', 'unicorn'].map(n => __p.posOf(n)?.map(v => +v.toFixed(1)))`)));
        }
      })();
      // (once the picture stands still after the film: a tap in the garden's gate, and on through its alley)
      await t.sleep(2500);
      // (upright the gate stands just outside the picture: first some steps to the left)
      if (UP) await walk([[-6.4, 20]]);
      // (and there the mole's window stands before the left half of the gate)
      await touch(UP ? -8.9 : -9.4, 0.9, 17.2);
      ok(await until(async () => (await me())[0] < -11.5, 15), 'one tap in the gate, and she is by the bridge');
      await shot('bridge');
      // (along the wide way)
      await walk([[-16.2, 17], [-20, 16.8], [-25, 17]]);
      await shot('garden');
      // (upright the elephant of the hedge is drawn over the near side of the path)
      await walk([[-30, 16.4], [-35.5, UP ? 15.8 : 16.6], [-40, 17.2], [-44.2, 15.2]]);
      await shot('station');
      await touch(-46, 1.2, 14.6);
      if (!(await until(async () => (await step()) === 'boat', 7))) {
        await free();
        await touch(-46, 1.2, 14.6);
      }
      await reach('boat', 8);
      if (eyes) await t.sleep(6000);
      eyes = false;
      await watching;
    },
    async boat() {
      // (the paper falls open first, and they look up at the star: a tap in that time is for nothing)
      await t.sleep(1500);
      await free();
      // (and the picture is back)
      await t.sleep(1500);
      await touch(-46, 0.9, 14.3);
      const ride = () => js(`__p.toy('achtbaan')`);
      ok(await until(async () => (await ride()).ph === 'round', 8), 'the ride begins');
      for (const s of [30, 60, 90, 120]) {
        await until(async () => (await ride()).s > s, 20);
        await shot('ride-' + s);
      }
      ok(await until(async () => (await ride()).ph === 'swing', 30), 'the dip');
      let n = 0;
      for (; n < 25 && (await ride()).ph === 'swing'; n++) {
        if ((await ride()).v > 0) await t.click(W / 2, H / 2);
        if (n === 3) await shot('swing');
        await t.sleep(700);
      }
      console.log('     ', JSON.stringify(await ride()));
      ok((await ride()).ph !== 'swing', 'up the last hill');
      await shot('top');
      for (let k = 1; k < 22 && (await ride()).ph; k++) {
        const q = await ride();
        console.log('     ', k, q.ph, 't', q.t, 's', q.s, 'y', q.y);
        await shot('drop-' + k);
        await t.sleep(500);
      }
      await reach('done', 16);
      await free();
      await shot('jetty');
      // DOCK=1: closed while they still sit in the boat: opened again on the jetty, the three of them; then into the boat, out to
      // sea and back in at the same jetty
      if (process.env.DOCK) {
        const three = async n => {
          const p = await me(),
            f = await js(`['zus', 'unicorn'].map(n => __p.posOf(n)?.map(v => +v.toFixed(1)))`).catch(() => null);
          await shot(n);
          console.log('     ', n, 'she', p.map(v => v.toFixed(1)).join(' '), 'the others', JSON.stringify(f), 'from', O.join(' '));
          return p;
        };
        await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
        await ready();
        await t.sleep(2500);
        const p = await three('dock-again');
        ok(p[0] < -51.5 && Math.abs(p[1] - 20) < 1, 'opened again after the splash: on the jetty');
        const [bx, bz] = (await js(`__p.toy('boot')`)).boat,
          c = await js(`__p.screenOf(${bx}, 0, ${bz})`);
        await t.click(...c);
        ok(await until(async () => (await js(`__p.toy('boot')`)).mode === 'sail', 12), 'into the boat');
        const q = await js(`__p.toy('boot')`),
          i = q.names.indexOf('regenboog');
        await t.ev(`__p.toyDo('boot', 'goTo', ${q.moors[i][0] - 8}, ${q.moors[i][1]})`);
        await t.sleep(600);
        await t.ev(`__p.toyDo('boot', 'goTo', ${q.moors[i][0] - 2.4}, ${q.moors[i][1]})`);
        ok(await until(async () => !(await js(`__p.toy('boot')`)).mode, 14), 'out on the jetty again');
        await three('dock-out');
        await t.sleep(3000);
        await three('dock-out-2');
      }
      const b = await js(`__p.toy('boot') ?? null`);
      console.log('     boat', JSON.stringify(b).slice(0, 300));
    }
  };
  for (const s of (from === 'blast' ? ['blast', ...STEPS] : STEPS.slice(STEPS.indexOf(from))).filter(s => s !== 'done' && STEPS.indexOf(s) < STEPS.indexOf(to))) {
    console.log('-- ' + s);
    if (s !== 'blast') await reopen();
    await RUN[s]();
    if (STEPS.indexOf(await step()) <= STEPS.indexOf(s)) {
      await shot('stuck');
      break;
    }
  }
  // BOARD=1 FROM=done: into the boat at the fair's jetty by one tap, each time on another spot (metres from the boat: out to
  // sea, towards us, up) and from another place on the planks. SPOTS=on,beyond: only these
  if (process.env.BOARD) {
    const tries = {
      on: [0, 0, 0.3, -53.8],
      behind: [0, -1.3, -0.5, -53.8],
      before: [0, 1.2, -0.5, -53.8],
      beyond: [2.2, 0, -0.5, -53.8],
      end: [0, -1.3, -0.5, -55.6],
      planks: [-1.3, 0, 0, -53.0]
    };
    for (const n of (process.env.SPOTS || Object.keys(tries).join(',')).split(',')) {
      const [out, near, y, x0] = tries[n];
      await t.ev(`__p.story(${JSON.stringify('The fair: the star is hers, the sea is open')})`);
      await t.sleep(2000);
      await ready();
      await t.ev(`__p.placeAt(${O[0] + x0}, ${O[1] + 20})`);
      await t.sleep(1200);
      const b = (await js(`__p.toy('boot')`)).boat,
        s = await js(`__p.screenOf(${b[0] - out}, ${y}, ${b[1] + near})`),
        on = await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`),
        z = await js(`(z => z && [z.out, +(z.x - ${O[0]}).toFixed(1), +(z.z - ${O[1]}).toFixed(1)])(__p.zus?.())`).catch(() => null);
      await shot('board-' + n);
      await t.click(s[0], s[1]);
      let mode = null;
      for (let i = 0; i < 16 && mode !== 'sail'; i++) {
        await t.sleep(500);
        mode = (await js(`__p.toy('boot')`)).mode;
      }
      ok(mode === 'sail', `into the boat by a tap ${n} (at ${s.map(Math.round)}, on ${on}); sister ${JSON.stringify(z)}; she is at ${(await me()).map(v => v.toFixed(1))}`);
    }
  }
  // LAND=bos,wei FROM=done: put down in the boat just off these jetties: it glides in, and all of them step out on the planks
  for (const n of (process.env.LAND || '').split(',').filter(Boolean)) {
    await t.ev(`__p.story('By boat to the castle: on the way')`);
    await t.sleep(2500);
    await ready();
    await t.sleep(1500);
    const b = await js(`__p.toy('boot')`),
      i = b.names.indexOf(n),
      [mx, mz] = b.moors[i],
      [sx, sz] = b.stands[i],
      l = Math.hypot(mx - sx, mz - sz);
    await t.ev(`__p.toyDo('boot', 'goTo', ${mx + ((mx - sx) / l) * 2.4}, ${mz + ((mz - sz) / l) * 2.4})`);
    const out = await until(async () => !(await js(`__p.toy('boot')`)).mode, 12);
    await shot('land-' + n);
    const f = await js(`__p.info().uni`),
      in0 = f && ((f[0] - sx) * (mx - sx) + (f[1] - sz) * (mz - sz)) / l;
    ok(out && in0 < 0, `out at ${n}: she is at ${(await me()).map(v => v.toFixed(1))}, the unicorn ${in0?.toFixed(1)} from where she stepped out (below 0: towards the land)`);
    await t.sleep(2500);
    await shot('land-' + n + '-2');
  }
  // CASTLE=1: on from the splash in the same go, rowed by taps north along the island to the castle's cliff (fair-cliff.js), and
  // there tap after tap until they have thought of flying. (FROM=done: begun in the boat at the story point)
  if (process.env.CASTLE && (await step()) === 'done') {
    const boat = () => js(`__p.toy('boot')`),
      cliff = async () => (await js(`__p.toy('voyage')`)).cliff,
      seen = async () => await t.ev('!!__p.gear().sawMama');
    if (from === 'done') {
      await t.ev(`__p.story('By boat to the castle: on the way')`);
      await t.sleep(2500);
      await ready();
      await t.sleep(1500);
    }
    ok((await boat()).mode === 'sail', 'they lie in the boat');
    for (let i = 0; i < 40 && !(await cliff()).ph; i++) {
      const [x, z] = (await boat()).boat,
        c = await cliff();
      if (i % 5 === 0) {
        console.log('      rowing', x.toFixed(0), z.toFixed(0), JSON.stringify(c).slice(0, 160));
        await shot('row-' + i);
      }
      if (c.view > 0.5) await t.click(...(z > 30 ? [430, 100] : [375, 110]));
      else await t.click(...(z > 66 ? [300, 60] : [375, 30]));
      await t.sleep(1500);
    }
    ok(!!(await cliff()).ph, 'at the cliff');
    let was = '';
    for (let i = 0; i < 260 && ((await cliff()).ph || !(await seen())); i++) {
      const c = await cliff();
      if (c.ph !== was) {
        was = c.ph;
        console.log('      cliff:', was);
        await t.sleep(500);
        await shot('cliff-' + (was || 'free'));
      }
      if (!c.ph) await t.click(375, 70);
      else if (i % 4 === 0) await t.click(W / 2, 160);
      await t.sleep(400);
    }
    ok(await seen(), 'the idea of flying');
    await t.sleep(1500);
    await shot('after');
    const g = await js('({ feathers: __p.gear().feathers, wings: __p.gear().wings, boat: __p.gear().boat })');
    console.log('      after', JSON.stringify(g), (await boat()).mode);
    await t.click(150, 270);
    await t.sleep(3000);
    const [a, b] = (await boat()).boat;
    await t.click(150, 270);
    await t.sleep(3000);
    const [c, d] = (await boat()).boat;
    ok(Math.hypot(a - c, b - d) > 1, 'and they can row on');
  }
  // WITCH=1 (after CASTLE=1): on to the witch, by taps on the parrot and nothing else; with REOPEN=1 the game is closed and opened
  // once in each island they come through
  if (process.env.WITCH && (await t.ev('!!__p.gear().sawMama'))) {
    const at = () => js(`({ set: __p.info().set, mode: __p.toy('boot')?.mode, playing: !!__p.playing(), heks: __p.gear().wingTry ?? null, guide: __p.toy('voyage')?.cliff?.guide ?? null })`),
      been = new Set();
    let there = false,
      said = '';
    for (let i = 0; i < 170 && !there; i++) {
      const a = await at(),
        now = a.set + ' ' + a.mode;
      if (now !== said) {
        console.log('     ', JSON.stringify(a), 'she', (await js('__p.info()')).girl.map(v => +v.toFixed(1)).join(' '));
        await shot('on-' + i);
      }
      said = now;
      if (a.set === 'bos' && a.playing && !a.mode) {
        there = true;
        break;
      }
      if (process.env.REOPEN && !a.mode && ['dorp', 'bos'].includes(a.set) && !been.has(a.set)) {
        been.add(a.set);
        await t.sleep(900);
        const p = (await js('__p.info()')).girl;
        await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
        await ready();
        await t.sleep(3000);
        const q = (await js('__p.info()')).girl,
          b = await at();
        await shot('on-again-' + a.set);
        ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 2 && !!b.guide, `opened again on ${a.set}: in her place, and the parrot is there (${JSON.stringify(b.guide)})`);
        continue;
      }
      if (a.guide && !(a.mode && a.mode !== 'sail')) {
        const [x, y] = await js(`__p.screenOf('kliffpapegaai')`);
        await t.click(Math.max(60, Math.min(690, x)), Math.max(75, Math.min(250, y)));
      }
      await t.sleep(700);
    }
    ok(there, 'at the witch, and her film begins');
    for (let k = 1; k < 14 && (await js('__p.info()')).playing; k++) {
      await t.sleep(900);
      await shot('witch-' + k);
    }
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
