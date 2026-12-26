// The fair on a phone, as far as this machine can pretend to be one (tests/tools/finger.mjs): held upright (UP=1) or lying down, touched by a finger.
//   UP=1 ONLY=looks,jar,hands node cdp.mjs tests/t-fair-phone.mjs      looks: every place of the fair, at the step of the story she comes there (AT=party: only that step)
//     jar: the glitter jar dragged by a finger, let go over the paper, over the edge of the floor, and the touch broken off by the phone
//     hands: a tap that slips, a finger held down that leads her, a second finger that lands meanwhile
//   ONLY=speed node cdp.mjs tests/t-fair-phone.mjs                      the pace on a slow processor (SLOW=4: four times as slow as this one): the garden, the ball pit, the ride with its
//     fireworks, and the village and the beach to compare with. Only the processor is slowed down, not the graphics chip: for that it prints how much is drawn
const O = [155.05, 53.53],
  UP = !!process.env.UP,
  [W, H] = UP ? [390, 664] : [750, 313],
  LOOKS = {
    jungle: ['The fair: alone in the jungle', { landing: 0, snake: [-13.4, 35.4], path: [-9.4, 35.2], doors: [-4.2, 29.6] }],
    square: ['The fair: through the great doors, all white', { inside: 0, street: [-3, 12.4], hall: [-3, 9], gate: [0.6, 19.4] }],
    asked: ['The fair: the fairy has asked, the stage door is open', { asked: 0, paint: [10, 16.4], sheet: [15, 18.6], bench: [10.6, 11.4], rack: [20, 15.4] }],
    party: ['The fair: surprise, two parcels', { parcels: 0 }],
    ribbon: ['The fair: together again, along the ribbon', { bridge: [-11.6, 17], garden: [-18, 17], swings: [-31, 9.4], cups: [-40, 9.6], station: [-43, 15.6] }],
    done: ['The fair: the star is hers, the sea is open', { jetty: 0, pit: [-31.6, 25], pole: [-20.6, 25.4], wheel: [-19.4, 12.4], theatre: [-39, 21.6], square: [-3, 21] }]
  };
export default async function (t) {
  const fs = await import('node:fs'),
    f = await (await import('./tools/finger.mjs')).finger(t);
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const only = (process.env.ONLY || 'looks,jar,hands').split(','),
    ok = (c, m) => (c || bad++, console.log((c ? 'ok   ' : 'FAIL ') + m), !!c),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/phone-${UP ? 'up' : 'flat'}-${n}.png`),
    until = async (g, secs = 12) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await g()) return true;
        await t.sleep(200);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    story = async name => {
      await t.ev(`__p.story(${JSON.stringify(name)})`);
      await t.sleep(2500);
      await ready();
      await until(async () => !(await js('__p.info()')).playing, 14);
    },
    // (past the bridge they look up at the star first)
    put = async (x, z, ms = 2200) => {
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(ms);
      if (!(await js('__p.info()')).playing) return;
      await until(async () => !(await js('__p.info()')).playing, 40);
      await t.sleep(2000);
    },
    me = async () => (await js('__p.info()')).girl.map((v, i) => +(v - O[i]).toFixed(1)).slice(0, 2),
    screen = (x, y, z) => js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: only.includes('speed') ? 3 : 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${only.includes('speed') ? '&watch=0' : ''}`);
  await ready();
  if (only.includes('looks'))
    for (const [n, [name, spots]] of Object.entries(LOOKS)) {
      if (process.env.AT && !process.env.AT.split(',').includes(n)) continue;
      await story(name);
      for (const [k, at] of Object.entries(spots)) {
        if (at) await put(...at);
        await shot(`${n}-${k}`);
        const p = await js(`__p.screen('girl')`);
        ok(p[0] > 15 && p[0] < W - 15 && p[1] > 20 && p[1] < H - 5, `${n}, ${k}: she is in the picture (${p.map(Math.round)}; at ${await me()}, ${(await js('__p.info()')).shot})`);
      }
    }
  if (only.includes('jar')) {
    await story(LOOKS.asked[0]);
    await put(13.2, 18.8);
    const work = () => js(`__p.toy('werkplaats')`),
      home = [14.7, 0.6, 18.25];
    const at = async (x, z) => screen(x, 0, z);
    console.log('     the jar on the screen', (await screen(...home)).map(Math.round), 'grains', JSON.stringify((await work()).grains));
    await shot('jar-0');
    const go = async (n, to, x, z) => {
      const was = (await work()).grains,
        a = await screen(...home);
      await f.drag([a, to], 700, async () => (await t.sleep(300), await shot(`jar-${n}-held`)));
      await t.sleep(700);
      await shot(`jar-${n}-pours`);
      await t.sleep(1800);
      await shot(`jar-${n}-heap`);
      const now = (await work()).grains;
      ok(now.lie + now.stuck > was.lie + was.stuck, `${n}: a heap ${x ? `at about ${x}, ${z}` : 'where it may lie'} (${JSON.stringify(was)} to ${JSON.stringify(now)})`);
    };
    await go('floor', await at(12.6, 19.4), 12.6, 19.4);
    await go('paper', await at(16.3, 15), 16.3, 15);
    await go('edge', [W - 6, H - 6]);
    // (the phone breaks the touch off: a message slides in, the palm lands on the glass)
    const a = await screen(...home);
    await f.down(...a);
    await f.move(a[0] - 40, a[1] - 20);
    await t.sleep(300);
    await t.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await t.sleep(1500);
    await shot('jar-broken');
    // (she walks through the heap on the floor)
    const s = await at(12.4, 19.5);
    await f.tap(...s);
    await t.sleep(1800);
    await shot('jar-walked');
    console.log('      she is at', await me(), JSON.stringify((await work()).grains));
    // (and the jar can still be taken)
    await go('again', await at(12.6, 18), 12.6, 18);
  }
  if (only.includes('hands')) {
    await story(LOOKS.done[0]);
    await put(-18, 17);
    const [x0, z0] = await me();
    // (a tap that slips 14 points)
    let s = await screen(x0 - 3, 0, z0 + 0.4);
    await f.drag([s, [s[0] + 14, s[1] + 8]], 90);
    await t.sleep(2200);
    let p = await me();
    ok(p[0] < x0 - 1.6, `a tap that slips: she walks there (${p}, from ${x0}, ${z0})`);
    // (held down, a finger leads her)
    s = await screen(p[0] - 2, 0, p[1]);
    await f.down(...s);
    await t.sleep(700);
    await f.move(W - 70, s[1]);
    await t.sleep(1500);
    const q = await me();
    await f.up();
    await t.sleep(500);
    const r = await me();
    ok(q[0] > p[0] - 0.5, `held down and led the other way: she turns with it (${p} to ${q}, and let go ${r})`);
    ok(Math.hypot(q[0] - r[0], q[1] - r[1]) < 1.2, 'let go: she stops');
    // (one finger rests on the glass, another taps)
    const a = await screen(r[0] + 0.5, 0, r[1] + 1),
      b = await screen(r[0] - 2.4, 0, r[1] + 0.3),
      pts = (...l) => l.map(([x, y], id) => ({ x, y, id }));
    await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(a) });
    await t.sleep(900);
    await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(a, b) });
    await t.sleep(100);
    await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: pts(a) });
    await t.sleep(1800);
    const u = await me();
    await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await t.sleep(400);
    ok(u[0] < r[0] - 1.2, `a finger rests on the glass and another taps: the tap counts (${r} to ${u})`);
    s = await screen(u[0] + 2, 0, u[1]);
    await f.tap(...s);
    await t.sleep(1800);
    ok((await me())[0] > u[0] + 1, 'and after that one finger works as before');
  }
  // a tap on her sister: high on her she only dances; low on her, with the ground under the finger a way off, the girl walks there too
  if (only.includes('sister')) {
    await story(LOOKS.ribbon[0]);
    await put(-21, 17, 4000);
    await put(-21, 17, 4000);
    for (const [n, high, walks] of [['low on her', 0.35, true], ['high on her', 1.1, false]]) {
      await put(-20, 17, 4000);
      // (her sister walks close behind her, so she is set down a few steps off: as when she lingered somewhere)
      await t.ev(`__p.watch('excuse', 4); (z => { z.x = ${O[0] - 24}; z.z = ${O[1] + 17.6}; })(__p.dbg.figures.find(f => f.name === 'zus'))`);
      await t.sleep(120);
      const p = await js(`__p.posOf('zus')`),
        g = await me(),
        d = Math.hypot(g[0] - (p[0] - O[0]), g[1] - (p.at(-1) - O[1]));
      const s = await js(`__p.screenOf(${p[0]}, ${high}, ${p.at(-1)})`),
        on = await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`),
        a = await me();
      await f.tap(...s);
      await shot('sister-' + high);
      await t.sleep(3500);
      const b = await me(),
        there = Math.hypot(b[0] - (p[0] - O[0]), b[1] - (p.at(-1) - O[1]));
      ok(there < 2 === walks, `${n}: she ${walks ? 'walks there' : 'stays'} (apart ${d.toFixed(1)}; ${a} to ${b}, now ${there.toFixed(1)} from there; on ${on})`);
    }
  }
  if (only.includes('speed')) {
    const slow = +process.env.SLOW || 4;
    const pace = async (n, secs = 6, during = async () => {}) => {
      await t.send('Emulation.setCPUThrottlingRate', { rate: slow });
      await t.sleep(1500);
      await t.ev(`window.__on = 1; window.__ft = []; window.__fp = 0; (function f(n) { if (window.__fp) __ft.push(n - __fp); window.__fp = n; if (window.__on) requestAnimationFrame(f); })(performance.now())`);
      const a = performance.now();
      await during();
      await t.sleep(Math.max(0, secs * 1000 - (performance.now() - a)));
      const g = (await js('(window.__on = 0, __ft)')).slice(1).sort((x, y) => x - y),
        s = await js('__p.stats()');
      await t.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const all = g.reduce((x, y) => x + y, 0);
      console.log(
        `${n.padEnd(22)} ${((g.length * 1000) / all).toFixed(0).padStart(3)} pictures a second; frame p50 ${g[g.length >> 1].toFixed(0)}, p95 ${g[(g.length * 0.95) | 0].toFixed(0)}, worst ${g.at(-1).toFixed(0)} ms; over 50 ms: ${g.filter(v => v > 50).length} of ${g.length}; ${s.calls} draws, ${(s.tris / 1000).toFixed(0)}k triangles, ${(s.px / 1e6).toFixed(1)}M pixels`
      );
    };
    const about = async pts => {
      for (const [x, z] of pts) {
        const s = await screen(x, 0, z);
        if (s) await f.tap(Math.max(20, Math.min(W - 20, s[0])), Math.max(20, Math.min(H - 20, s[1])));
        await t.sleep(1500);
      }
    };
    const PARTS = {
      async others() {
        for (const [n, name] of [['the village', 'dorp'], ['the beach', 'strand'], ['the meadow', 'wei']]) {
          await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&watch=0&set=${name}`);
          await ready();
          await t.sleep(2000);
          await pace(n);
        }
      },
      async garden() {
        await story(LOOKS.done[0]);
        await put(-18, 17);
        await pace('the garden, still');
        await pace('the garden, walking', 8, () => about([[-21, 16.6], [-24, 17], [-27, 16.6], [-30, 17]]));
        await put(-31.6, 25);
        await pace('the ball pit, still');
        await pace('through the balls', 9, () => about([[-31.6, 23], [-33, 22.4], [-30.4, 23.4], [-32.6, 23.8], [-31, 22.6]]));
        await put(-3, 20.6);
        await pace('the street', 6);
      },
      async ride() {
        await story('The fair: the boat on its rails');
        await t.sleep(6000);
        await until(async () => !(await js('__p.info()')).playing, 45);
        await t.sleep(1500);
        await f.tap(...(await screen(-46, 0.9, 14.3)));
        const ride = () => js(`__p.toy('achtbaan')`);
        ok(await until(async () => (await ride()).ph === 'round', 10), 'the ride begins');
        await pace('round on the rails', 12);
        ok(await until(async () => (await ride()).ph === 'swing', 60), 'the dip');
        await pace('swinging, fireworks', 20, async () => {
          for (let i = 0; i < 24 && (await ride()).ph === 'swing'; i++) {
            if ((await ride()).v > 0) await f.tap(W / 2, H / 2);
            await t.sleep(600);
            if (i === 5) await shot('speed-swing');
          }
        });
        await pace('down and the splash', 10);
        await shot('speed-end');
      }
    };
    for (const p of (process.env.PART || 'others,garden,ride').split(',')) await PARTS[p]();
  }
  for (const l of t.logs) if (/EXC|error/i.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
