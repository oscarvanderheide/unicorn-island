// A film of the fair as the children see it: at normal speed, from the beat before to the beat after, as a clip and a sheet of stills
// (one a second). Judge the pacing of a film with this, never in a test at three times the speed.
//   ONLY=meet SPEED=1 node cdp.mjs tests/tools/film-clip.mjs      -> tests/tmp/film-meet.webm; then, on the Mac:
//   (UP=1: on a phone held upright, film-meet-up; WHO=fenna: she plays instead of her sister, film-meet-fenna)
//   sh tests/tools/film-sheet.sh meet                              -> tmp-shots/film-meet.mp4 and tmp-shots/film-meet.png
// Every sound that starts meanwhile is written down with its moment (film-<name>.json): node tests/tools/film-sounds.mjs meet lays them out, each
// with the picture as it was just then. That shows whether a sound comes at the right moment, not how it sounds.
// ONLY: mural (the drawing in the egg's cave), land (the last ring to the shore), erupt and sea (its two halves), meet, leaves, bell, ask, give, hug, ride, lift (its beginning), splash (its end), jetty (the fairy there), cart, cliff, whale, feather, berg (the meadow's first look at the mountain, the storm, and back through the waterfall; stenen, stenen2: the stepping stones; the camera of every frame in tests/tmp/berg-cam.json) (several with commas; each begins at a point of the story book)
const [OX, OZ] = [155.05, 53.53];
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tests/tmp', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    rest = ms => new Promise(r => setTimeout(r, ms)),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await rest(100);
      }
      console.log('FAIL waited in vain', String(f));
      return false;
    },
    ready = async () => {
      await until(() => t.ev('!!window.__p'), 30);
      await rest(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    story = async name => {
      const ok = await t.ev(`__p.story(${JSON.stringify(name)})`);
      if (ok !== true) console.log('FAIL no story point', name, ok);
      await rest(1500);
      await ready();
    },
    put = (x, z) => t.ev(`__p.placeAt(${OX + x}, ${OZ + z})`),
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${OX + x}, ${y}, ${OZ + z})`);
      await t.click(s[0], s[1]);
    },
    playing = async () => (await js('__p.info()')).playing,
    free = (secs = 60) => until(async () => !(await playing()), secs),
    toy = n => js(`__p.toy('${n}')`),
    // (the dark and its eyes lie over the game's own picture, in the page: drawn onto it again here)
    start = () =>
      t.ev(`(async () => {
        const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0],
          v = Object.assign(document.createElement('video'), { muted: true, srcObject: c.captureStream(25) }),
          all = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }),
          g = all.getContext('2d'),
          over = [...document.querySelectorAll('body > div')].find(d => d.style.zIndex === '4' && d.firstChild?.tagName === 'CANVAS'),
          k = c.width / innerWidth;
        await v.play();
        clearInterval(window.__draw);
        window.__draw = setInterval(() => {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(v, 0, 0, all.width, all.height);
          const wet = document.querySelector('.watersheet');
          if (wet && wet.style.visibility !== 'hidden') g.drawImage(wet.firstChild, 0, 0, all.width, all.height);
          if (!over || over.style.visibility === 'hidden') return;
          g.drawImage(over.firstChild, 0, 0, all.width, all.height);
          for (const e of over.querySelectorAll('ellipse, circle, polygon')) {
            const m = e.closest('div').style.display === 'none' ? null : e.getScreenCTM();
            if (!m) continue;
            g.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k);
            g.fillStyle = getComputedStyle(e).fill;
            g.beginPath();
            if (e.points) for (const q of e.points) g.lineTo(q.x, q.y);
            else g.ellipse(e.cx.baseVal.value, e.cy.baseVal.value, (e.rx || e.r).baseVal.value, (e.ry || e.r).baseVal.value, 0, 0, 7);
            g.fill();
          }
        }, 40);
        const r = (window.__rec = new MediaRecorder(all.captureStream(25), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1100000 }));
        window.__bits = [];
        r.ondataavailable = e => __bits.push(e.data);
        r.start(500);
        window.__snd = [];
        window.__snd0 = performance.now();
        const x = __p.dbg.sfx;
        for (const n of Object.keys(x)) {
          const was = x[n];
          if (typeof was !== 'function' || was.__logs) continue;
          x[n] = (...a) => (__snd.push([+((performance.now() - __snd0) / 1000).toFixed(2), n, ...a.filter(v => typeof v !== 'object').map(v => (typeof v === 'number' ? +v.toFixed(2) : v))]), was.apply(x, a));
          x[n].__logs = true;
        }
        return c.width + ' x ' + c.height;
      })()`),
    save = async name => {
      const b64 = await t.ev(`new Promise(done => {
        __rec.onstop = () => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob(__bits)); };
        __rec.stop();
      })`);
      fs.writeFileSync(`tests/tmp/film-${name}${process.env.WHO ? '-' + process.env.WHO : ''}${process.env.UP ? '-up' : ''}.webm`, Buffer.from(b64, 'base64'));
      fs.writeFileSync(`tests/tmp/film-${name}.json`, JSON.stringify(await js('__snd')));
      console.log(`ok   film-${name}.webm`, Math.round((b64.length * 0.75) / 1024), 'KB');
    },
    // (from here to when the film is over, and what comes right after it)
    whole = async (name, on, after = 2) => {
      const a = Date.now();
      await until(on, 45);
      const b = Date.now();
      await free();
      console.log(
        `     ${name}: begins at ${((b - a) / 1000).toFixed(1)} s, lasts ${((Date.now() - b) / 1000).toFixed(1)} s`
      );
      await rest(after * 1000);
      await save(name);
    };
  // (up to the great doors: the leaves have to be open before the bell can be reached)
  const doors = async () => {
    await story('The fair: alone in the jungle');
    await free();
    await put(-3.2, 34.7);
    await rest(1500);
    await tap(...(await toy('reuzenbladeren')).at.map((v, i) => v - [OX, 0, OZ][i]));
    await until(async () => (await toy('reuzenbladeren')).film >= 0, 15);
    await free();
    await put(-4.2, 29.8);
    await rest(2500);
  };
  const FILMS = {
    // (the drawing in the egg's cave: from her sister calling her to when she walks out)
    async mural() {
      await story('The drawing on the cave wall: the way to the mountain');
      await until(async () => (await toy('hol')).mural === 'call', 30);
      await start();
      await rest(1500);
      const [x, y] = await js(`__p.screen('muurtekening')`);
      await t.click(x, y);
      await whole('mural', async () => (await toy('hol')).mural === 'film', 3);
    },
    async berg() {
      const at = (x, z) => `${x + 44.15}, ${z + 1.53}`;
      await story('The mountain: the first look at it, and the storm');
      await t.ev(`__p.placeAt(${at(48, 0)})`);
      await rest(2500);
      await start();
      await t.ev(
        `window.__cam = [], (function f() { const c = __p.cam(), q = __p.toy('onweer'); __cam.push([__p.clock(), q.film ? q.t : -1, ...c.pos, ...c.look, __p.info().girl[0] - 44.15]); requestAnimationFrame(f); })(), 1`
      );
      await t.ev(`__p.walkTo(${at(57.4, -1.2)})`);
      await until(async () => (await toy('onweer')).film === 'berg', 20);
      await free();
      // (and straight back through the waterfall, the lamb and her sister ahead)
      await rest(1500);
      await t.ev(`__p.walkTo(${at(46.4, 0)})`);
      await rest(6500);
      await save('berg');
      fs.writeFileSync('tests/tmp/berg-cam.json', JSON.stringify(await js('__cam')));
    },
    // (over the stepping stones: with the egg; with the unicorn beside her, and back on its back)
    async stenen() {
      await story('The mountain: the first look at it, and the storm');
      await t.ev(`__p.placeAt(${37 + 44.15}, 1.73)`);
      await rest(2500);
      await start();
      await t.ev(`__p.walkTo(${47.4 + 44.15}, 1.5)`);
      await rest(7000);
      await save('stenen');
    },
    async stenen2() {
      await t.go(process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test` : t.base + '?set=wei&test');
      await ready();
      // (further south: at 37, 0.2 it is put down across the stream from her)
      await t.ev(`__p.placeAt(${36.2 + 44.15}, 2.73)`);
      await rest(3000);
      await start();
      await t.ev(`__p.walkTo(${47.4 + 44.15}, 1.5)`);
      await rest(6500);
      await t.ev('__p.mount()');
      await rest(1200);
      await t.ev(`__p.walkTo(${36.4 + 44.15}, 1.73)`);
      await rest(6500);
      await save('stenen2');
    },
    async land(name) {
      await story('The beach: the boat, the seven rings and the star');
      const boat = () => toy('boot');
      await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
      await rest(1500);
      await t.ev(`__p.tap('boot')`);
      await until(async () => (await boat()).mode === 'sail', 20);
      await until(async () => (await toy('voyage')).ringsUp.every(u => u === 1), 20);
      const rings = (await toy('voyage')).ringsAt;
      await t.ev(`__p.toyDo('voyage', 'pass', 6)`);
      await t.ev(`__p.toyDo('boot', 'goTo', ${rings[6].join(',')})`);
      await until(async () => (await boat()).film, 20);
      await start();
      // (sail: only the way to the star and the island coming up, till she floats before the shore)
      if (name === 'sail') {
        // (every picture that took long, with the second of the film in which it did)
        await t.ev(`(() => { let w = performance.now(); window.__slow = []; const f = n => { if (n - w > 70) __slow.push([__p.toy('voyage').chase.t, Math.round(n - w)]); w = n; requestAnimationFrame(f); }; requestAnimationFrame(f); })()`);
        await until(async () => (await toy('voyage')).chase.t < 0, 60);
        await rest(3500);
        console.log('slow pictures [second of the film, ms]', JSON.stringify(await js('__slow')));
        return save('sail');
      }
      await whole('land', async () => (await toy('kermis')).alone && (await playing()));
    },
    sail: () => FILMS.land('sail'),
    // (only the island coming up, from the second in which all is still till she is in the sea; and the sea by itself, to where she may walk)
    async erupt() {
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=strand&bay=eruption&test`);
      await until(() => t.ev('!!window.__p'), 30);
      await start();
      await until(async () => (await toy('voyage')).chase.t < 0, 40);
      await rest(2500);
      await save('erupt');
    },
    async sea() {
      // (after `erupt` the page's address still asks for that)
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
      await ready();
      await story('The fair: washed ashore');
      await t.ev(`__p.toyDo('aangespoeld', 'film')`);
      await start();
      await whole('sea', async () => (await toy('aangespoeld')).film > 0.1, 1);
    },
    async meet() {
      await story('The fair: alone in the jungle');
      await free();
      await put(-17.6, 37.6);
      await rest(1500);
      await start();
      await tap(-14.2, 0, 35.5);
      await whole('meet', async () => (await toy('kermispapegaai')).meet >= 0, 3);
    },
    async leaves() {
      await story('The fair: alone in the jungle');
      await free();
      await put(-3.2, 34.7);
      await rest(2500);
      await start();
      await tap(...(await toy('reuzenbladeren')).at.map((v, i) => v - [OX, 0, OZ][i]));
      await whole('leaves', async () => (await toy('reuzenbladeren')).film >= 0, 3);
    },
    async bell() {
      await doors();
      // (dressed up already; how she gets there is a story of its own: disguise)
      await t.ev(`__p.toyDo('vermomming', 'wear')`);
      await rest(800);
      await start();
      await tap(-5.88, 1.9, 28.9);
      await whole('bell', async () => (await toy('kermisdeuren')).film >= 0, 1);
    },
    // in disguise: the lion goes in, she is sent away, the berry, the swing, the round leaves, and the doors open for her
    async disguise() {
      const v = async () => await toy('vermomming');
      await story('The fair: alone in the jungle');
      await free();
      await start();
      await put(-3.2, 33.6);
      await until(async () => (await v()).see > 0, 20);
      await free(60);
      await rest(900);
      await tap(-5.88, 1.9, 28.9);
      await until(async () => (await v()).no >= 0, 10);
      await free(40);
      await rest(1500);
      for (let i = 0; i < 3; i++) {
        await tap(0.95, 0.9, 29.7);
        await rest(i ? 2000 : 3000);
      }
      await until(async () => (await v()).worn === 'n', 8);
      await free();
      await rest(900);
      await tap(-5.88, 1.9, 28.9);
      await until(async () => (await v()).no >= 0, 10);
      await free(40);
      await put(-17.0, 37.3);
      await rest(1800);
      await tap(-18.2, 1.8, 36.55);
      await until(async () => (await v()).pushes !== null, 8);
      for (let i = 0; i < 3; i++) {
        await rest(1300);
        await t.click(560, 190);
      }
      await until(async () => (await v()).worn.includes('s'), 12);
      await free();
      await rest(900);
      await put(-25.4, 36.5);
      await rest(1800);
      await tap(-26.35, 0.6, 35.0);
      await until(async () => (await v()).leaf !== null, 8);
      for (let i = 0; i < 8 && (await v()).leaf !== null && !(await v()).worn.includes('m'); i++) {
        await rest(900);
        if ((await v()).leaf !== null) await tap(-23.6, 3.6, 34.9);
      }
      await until(async () => (await v()).worn === 'msn', 8);
      await free();
      await rest(900);
      await put(-4.2, 29.8);
      await rest(1800);
      await tap(-5.88, 1.9, 28.9);
      await until(async () => (await toy('kermisdeuren')).film >= 0, 10);
      await free(40);
      await rest(1500);
      await save('disguise');
    },
    async ask() {
      await story('The fair: through the great doors, all white');
      await tap(-3, 0, 13.4);
      await rest(3500);
      await start();
      await rest(1500);
      await tap(-1.6, 0.55, 10.4);
      // (the paper waits for a finger)
      until(async () => (await toy('fee')).part === 5, 60).then(() => t.click(400, 200));
      await whole('ask', async () => (await toy('fee')).film === 'vraagt');
    },
    async give() {
      await story('The fair: the roll is small, to the fairy');
      await start();
      await t.ev(`__p.placeAt(155.05 + 1.4, 53.53 + 18.9)`);
      // (on a busy machine the camera is late, and the tap lands beside her)
      for (let i = 0; i < 4 && (await toy('fee')).film !== 'krijgt'; i++) {
        await rest(1500);
        await tap(-1.9, 0.5, 18.4);
        for (let n = 0; n < 40 && (await toy('fee')).film !== 'krijgt'; n++) await rest(100);
      }
      if ((await toy('fee')).film !== 'krijgt') return console.log('FAIL she never got to the fairy');
      await until(async () => !(await toy('fee')).film, 180);
      await rest(1500);
      await save('give');
    },
    async hug() {
      await story('The fair: surprise, two parcels');
      await rest(500);
      await start();
      await rest(1000);
      await tap(-4.1, 0.8, 20.1);
      await until(async () => (await toy('fee')).torn[0] > 2, 12);
      await rest(1500);
      await tap(-2.1, 0.6, 20.1);
      await whole('hug', async () => (await toy('fee')).film === 'samen', 3);
    },
    // (the whole ride: up, down, over their heads, to the star and into the sea)
    async ride() {
      await story('The fair: the boat on its rails');
      await rest(6000);
      await free();
      await rest(2000);
      await start();
      await tap(-52.8, 1.3, 4.5);
      await until(async () => (await toy('kermis')).step === 'done', 150);
      // (they stay in the boat, at the jetty; then the picture goes along the sea to the castle and back)
      await rest(16000);
      await save('ride');
    },
    // (the beginning of the ride: in they hop, up the lift, and down)
    async lift() {
      await story('The fair: the boat on its rails');
      await free();
      await start();
      await tap(-52.8, 1.3, 4.5);
      await until(async () => (await toy('achtbaan')).ph === 'rails', 20);
      const { parts } = await toy('achtbaan'),
        a = Date.now();
      for (const [name, at] of [['lift', parts.lift], ['top', parts.top], ['drop', parts.drop], ['round', parts.round]]) {
        await until(async () => (await toy('achtbaan')).s >= at, 30);
        console.log('    ', name, ((Date.now() - a) / 1000).toFixed(1), 's');
        // (a finger on the way up)
        if (name === 'lift') await t.click(375, 160);
      }
      await save('lift');
    },
    // (the last parcel: from the tap on it till she may go; and then off they go in the boat, and the fairy is at the jetty before them.
    //  Her paper here is not the sample's: mint, with hearts and fishes)
    async parcel() {
      await story('The fair: together again');
      await t.ev(`__p.toyDo('kermis', 'mine', [[0.1,0.1,0.2,3,'#d8576b'],[0.5,0.3,-0.3,7,'#434b82'],[0.8,0.7,0.4,3,'#d8576b'],[0.3,0.8,0.1,7,'#434b82'],[0.7,0.2,0,0,'#e58a4e']], '#aadfc9')`);
      await put(-49.4, 9.6);
      await rest(3500);
      await start();
      await rest(1200);
      await tap(-52.8, 1.4, 4.6);
      await until(playing, 12);
      await whole('parcel', playing, 1.5);
      console.log((await toy('kermis')).step === 'boat' ? 'ok   the boat is out' : 'FAIL no boat');
      await tap(-52.8, 1.2, 4.5);
      console.log((await until(async () => (await toy('achtbaan')).ph === 'rails', 20)) ? 'ok   and off they go' : 'FAIL they do not go');
      console.log((await until(async () => (await toy('steiger')).stays, 12)) ? 'ok   the fairy is at the jetty' : 'FAIL the fairy is not at the jetty');
    },
    // (the end of the first ride: the splash, till they are out of the boat; and then the fairy at the jetty, by itself)
    async splash() {
      await story('The fair: the boat on its rails');
      await free();
      await tap(-52.8, 1.3, 4.5);
      await until(async () => (await toy('achtbaan')).ph === 'rails', 20);
      const { parts } = await toy('achtbaan');
      await t.ev(`__p.toyDo('achtbaan', 'skip', ${parts.launch - 8}, 16)`);
      await until(async () => (await toy('achtbaan')).ph === 'sea', 20);
      await start();
      await until(async () => (await toy('steiger')).t > 5, 25);
      await save('splash');
    },
    async jetty() {
      await story('The fair: the star is hers, the sea is open');
      await t.ev(`__p.toyDo('steiger', 'play')`);
      await start();
      await until(async () => (await toy('steiger')).t > 0, 5);
      await until(async () => (await toy('steiger')).t < 0, 50);
      await rest(2000);
      await save('jetty');
    },
    // (once more, in the ordinary cart: from the last straight, and home under the parasol)
    async cart() {
      await story('The fair: the star is hers, the sea is open');
      await rest(4000);
      await t.ev(`__p.placeAt(${155.05 - 45.46}, ${53.53 + 17.04})`);
      await rest(3000);
      await tap(-52.8, 1.3, 4.4);
      await until(async () => (await toy('achtbaan')).ph === 'rails', 20);
      await rest(300);
      const { parts } = await toy('achtbaan');
      await t.ev(`__p.toyDo('achtbaan', 'skip', ${parts.launch - 8}, 16)`);
      await start();
      await until(async () => !(await toy('achtbaan')).ph, 40);
      await rest(2500);
      await save('cart');
    },
    // (the foot of the cliff and the pile that falls; then the whale, mama and the feather)
    async cliff() {
      await story('By boat to the castle: on the way');
      const c = async () => (await toy('voyage')).cliff;
      for (let i = 0; i < 9 && !(await c()).ph; i++) (await t.click(375, 70), await rest(1400));
      await start();
      await until(async () => (await c()).ph === 'try', 25);
      for (let i = 0; i < 9 && (await c()).ph === 'try'; i++) (await rest(1500), await t.click(375, 156));
      await until(async () => (await c()).ph === 'whale' && (await c()).p > 3, 60);
      await save('cliff');
    },
    async whale() {
      await story('By boat to the castle: the first try is done');
      const c = async () => (await toy('voyage')).cliff;
      for (let i = 0; i < 12 && !(await c()).ph; i++) (await t.click(375, 70), await rest(1400));
      await start();
      await until(async () => (await c()).ph === 'whale' && (await c()).p > 11.5, 40);
      await t.click(150, 170);
      let said = '';
      for (let i = 0; i < 900 && (await c()).ph; i++) {
        const { ph } = await c();
        if (ph !== said) console.log('    ', ((i * 0.12) | 0) + ' s or later:', (said = ph));
        await rest(100);
      }
      await rest(1500);
      await save('whale');
    },
    // (from the splash after the fountain: the parrot shows them how to flap, his feather, and who can fly)
    async feather() {
      await story('By boat to the castle: the first try is done');
      const c = async () => (await toy('voyage')).cliff;
      for (let i = 0; i < 12 && !(await c()).ph; i++) (await t.click(375, 70), await rest(1400));
      await until(async () => (await c()).ph === 'whale' && (await c()).p > 11.5, 40);
      await t.click(150, 170);
      await until(async () => (await c()).ph === 'wet', 60);
      await start();
      let said = '';
      const a = Date.now();
      for (let i = 0; i < 1200 && (await c()).ph; i++) {
        const { ph, p } = await c();
        if (ph !== said) console.log('    ', ((Date.now() - a) / 1000).toFixed(1), 's:', (said = ph));
        if (ph === 'show' && p > 2.2) (await t.click(375, 156), await rest(400));
        await rest(100);
      }
      await rest(3500);
      await save('feather');
    }
  };
  await t.send('Emulation.setDeviceMetricsOverride', { ...(process.env.UP ? { width: 390, height: 660 } : { width: 750, height: 313 }), deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.WHO ? '&who=' + process.env.WHO : ''}`);
  await ready();
  console.log('speed', await t.ev('window.__spd || 1'));
  for (const n of (process.env.ONLY || Object.keys(FILMS).join()).split(',')) await FILMS[n]();
}
