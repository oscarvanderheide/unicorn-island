// What she holds is in her hand, and what she does not hold does not float (Oscar, 2026-12-23: "on starting area i still
// see floating flower in front of her": a tulip dragged to her with the finger hung beside her, her arms down). Real fingers
// on the glass, taps and drags, because the test door __p.holdFlower goes past the ways a child picks something up.
//   ONLY=drag|play|fall|save|kinds|things|sweet node cdp.mjs tests/t-paper-holding.mjs     WHO=fenna: with her sister     SET=, KINDS= for kinds
// Pictures: tmp-shots/holding-*.png. The parts do not depend on each other: run them side by side.
import assert from 'node:assert/strict';
export default async function (t) {
  const only = process.env.ONLY || 'drag',
    who = process.env.WHO || 'anna',
    port = process.env.SERVE || 8765;
  let bad = 0;
  const ok = (c, m, more = '') => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'FAIL ') + m + (c || !more ? '' : ' ' + JSON.stringify(more)));
  };
  const G = `__p.dbg.figures.find(f => f.name === 'girl')`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async (set, q = '') => {
    await t.go(`http://127.0.0.1:${port}/game/?test&set=${set}&who=${who}${q}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    // (on the open lawn, clear of her door)
    if (set === 'dorp') await t.ev('__p.placeAt(-10.4, -9.4)');
    await t.sleep(2500);
    ok((await t.ev(`__p.who().girl`)) === who, `${set}: she is ${who}`);
  };
  /** what the picture shows: everything loose that is drawn near her, and whether it is in her hand, on something, on the
   *  ground or in the air. Taken from the drawn meshes, not from what the game says about them */
  const look = () =>
    t.ev(`(() => {
      const g = ${G}, out = { pose: g.drawnPose, view: g.view, hand: [], float: [], ground: [] };
      const hp = __p.dbg.handOf(), fist = __p.dbg.handOf('hand');
      // (the flower glued to her card: a point of its stem lies in her fist)
      for (const c of g.mesh.children) if (c.userData.card && c.visible) {
        c.updateWorldMatrix(true, false);
        let d = 9;
        for (let k = 0; k <= 20; k++) d = Math.min(d, c.localToWorld(g.mesh.position.clone().set(0, (c.userData.h * k) / 20, 0)).distanceTo(fist));
        out.hand.push(+d.toFixed(3));
      }
      const at = Object.fromEntries((__p.toy('playTable')?.attached || []));
      for (const f of __p.dbg.figures) {
        if (!/^pluk\\d/.test(f.name) && !__p.dbg.fallen.some(o => o.f === f)) continue;
        // (coins lie about on their own places, some on top of things)
        if (!f.g.visible || f === g || __p.dbg.fallen.some(o => o.f === f && o.kind === 'munt')) continue;
        const p = f.g.position, near = Math.hypot(p.x - g.x, p.z - g.z), low = __p.dbg.heightAt(p.x, p.z);
        const mid = f.mesh.localToWorld(g.mesh.position.clone().set(0, f.H * 0.4, 0)), d = Math.hypot(mid.x - hp.x, mid.y - hp.y, mid.z - hp.z);
        const e = [f.name, at[f.name] || null, +(p.y - (low ?? 0)).toFixed(2), +d.toFixed(2)];
        if (at[f.name] && at[f.name] !== 'hand') out.ground.push(e);
        else if (low !== null && p.y - low < 0.08) out.ground.push(e);
        else if (g.drawnPose === 'hold' && d < 0.2) out.hand.push(e);
        else out.float.push(e);
      }
      return out;
    })()`);
  const right = async (label, holds) => {
    const q = await look();
    ok(!q.float.length, `${label}: nothing floats`, q);
    if (holds) {
      ok(q.pose === 'hold', `${label}: her arms are out`, q);
      ok(
        q.view === 'back' || (q.hand.length === 1 && (Array.isArray(q.hand[0]) || q.hand[0] < 0.05)),
        `${label}: one thing, in her hand`,
        q
      );
    } else ok(!q.hand.length, `${label}: her hands are empty`, q);
    return q;
  };
  const touch = (type, q) => t.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  const tap = async q => {
    await touch('touchStart', q);
    await t.sleep(50);
    await touch('touchEnd');
  };
  const drag = async (a, b, end = 'touchEnd') => {
    // (a finger this quick is a jump to the watchdog)
    await t.ev(`__p.watch('excuse', 1.5)`);
    await touch('touchStart', a);
    await t.sleep(200);
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', [a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8]);
      await t.sleep(40);
    }
    await t.sleep(150);
    await touch(end);
    await t.sleep(400);
  };
  const flower = (kind, near = false) =>
    t.ev(`import('./cardfield.js').then(m => {
      const g = ${G}, o = [];
      for (const f of m.FIELDS) for (const c of f.cards) if (c.pick && !c.gone && f.piece() && (!${JSON.stringify(kind)} || c.kind === ${JSON.stringify(kind)})) {
        const x = c.x + f.origin[0], z = c.z + f.origin[1], y = c.y, q = __p.point(x, y + c.H * 0.72, z);
        if (q[0] > 150 && q[0] < 540 && q[1] > 30 && q[1] < 285) {
          const hit = __p.dbg.pickAt(q[0], q[1]);
          if (hit?.card === c) o.push([Math.hypot(x - g.x, z - g.z), q[0], q[1], x, z, c]);
        }
      }
      o.sort((a, b) => a[0] - b[0]);
      window.__card = o[0]?.[5];
      return o[0] ? o[0].slice(1, 5) : null;
    })`);
  const hand = () => t.ev(`(() => { const h = __p.dbg.handOf(); return __p.point(h.x, h.y, h.z); })()`);
  const self = () => t.ev(`(g => __p.point(g.x, g.g.position.y + g.H * 0.75, g.z))(${G})`);
  const shot = n => t.shot(`tmp-shots/holding-${n}-${who}.png`);
  const table = () => t.ev(`__p.toy('playTable')`);

  if (only === 'drag') {
    await open('dorp');
    let f = await flower('tulip');
    await drag(f, await hand());
    await right('a tulip dragged to her hand', true);
    await shot('drag');
    await drag(
      await flower('tulip'),
      await self().then(async () => t.ev(`(g => __p.point(g.x + 0.44 * g.face, g.g.position.y + 0.25, g.z))(${G})`))
    );
    await right('a second one dragged in front of her', true);
    await t.sleep(4200);
    await right('and the first has come down', true);
    await t.key('ArrowLeft', 500);
    await right('walking left with it', true);
    await t.key('ArrowDown', 500);
    await right('walking to us with it', true);
    await t.key('ArrowUp', 400);
    await right('walking away with it', true);
    await t.key('ArrowRight', 300);
    await t.sleep(400);
    // out of her hand again, onto the grass; and a drag broken off
    const h0 = await t.ev(
      `(g => { const c = g.mesh.children.find(q => q.userData.card && q.visible); if (!c) return null; const p = c.localToWorld(g.mesh.position.clone().set(0, c.userData.h * 0.75, 0)); return __p.point(p.x, p.y, p.z); })(${G})`
    );
    await drag(h0, [h0[0] + 70, h0[1] + 50], 'touchCancel');
    await right('a drag out of her hand broken off: still hers', true);
    await drag(h0, [h0[0] + 75, h0[1] + 60]);
    await right('dragged out of her hand onto the grass', false);
    const stem = (await table()).items[0];
    ok(!!stem, 'it stands there', await table());
    await shot('grass');
    if (stem) {
      await tap(await t.ev(`__p.point(${stem.x}, ${stem.y + 0.35}, ${stem.z})`));
      await t.sleep(2500);
      await right('tapped where it stands: in her hand again', true);
    }
    await tap(await self());
    await t.sleep(4200);
    await right('a tap on her: put down', false);
  }
  if (only === 'play') {
    await open('dorp');
    for (let k = 0; k < 3; k++) {
      const f = await flower('tulip');
      await tap(f);
      await t.sleep(3500);
      await right(`tulip ${k + 1} picked with a tap`, true);
    }
    // (a tap on a flower with one in her hand, broken off by walking)
    await tap(await flower('tulip'));
    await t.sleep(250);
    await t.key('ArrowLeft', 500);
    await right('on her way to another she walks off', true);
    await t.ev(`void __p.swap()`);
    await t.sleep(2500);
    const q = await look();
    ok(!q.float.length && (q.hand.length === 0 || q.pose === 'hold'), 'after the sisters change places', q);
    await shot('swap');
    await t.ev(`void __p.swap()`);
    await t.sleep(2500);
    if (!(await look()).hand.length) (await tap(await flower('tulip')), await t.sleep(4000));
    // into the house and out again
    await t.ev('__p.placeAt(-10.5, -11.6)');
    await t.sleep(1500);
    await t.key('ArrowUp', 1500);
    await t.sleep(3500);
    ok((await t.ev('__p.info()')).set === 'huis', 'she is indoors', (await t.ev('__p.info()')).girl);
    const inn = await look();
    ok(!inn.float.length && (!inn.hand.length || inn.pose === 'hold'), 'indoors with it', inn);
    await shot('indoors');
    await tap(await self());
    await t.sleep(4200);
    await shot('indoors-down');
    await right('put down indoors', false);
    await t.key('ArrowDown', 2500);
    await t.sleep(3000);
    const o = await look();
    ok(!o.float.length && (!o.hand.length || o.pose === 'hold'), 'out again', o);
  }
  if (only === 'fall') {
    await open('dorp');
    for (const kind of ['appel', 'denappel', 'sok', 'laars']) {
      const has = () =>
        t.ev(
          `__p.dbg.fallen.filter(o => o.kind === '${kind}').map(o => ({ mode: o.mode, x: o.x, y: o.y, z: o.z, h: o.f.H }))`
        );
      await t.ev(`__p.drop('${kind}')`);
      await t.sleep(2500);
      const [o] = await has();
      if (!o) {
        ok(false, kind + ' fell');
        continue;
      }
      await drag(await t.ev(`__p.point(${o.x}, ${o.y + o.h * 0.5}, ${o.z})`), await hand());
      const m = (await has())[0];
      ok(m?.mode === 'held', `${kind} dragged to her hand: held`, m);
      await right(kind, true);
      await shot(kind);
      await t.key('ArrowLeft', 350);
      await right(kind + ', walking', true);
      await t.key('ArrowRight', 350);
      // (her hands are full: a flower brought to them flies off and plants itself, as one picked with a tap does)
      await drag(await flower('tulip'), await hand());
      await right(`a tulip brought to her while she holds the ${kind}`, true);
      ok((await has())[0]?.mode === 'held', `the ${kind} stays`);
      await tap(await self());
      await t.sleep(300);
      ok((await has())[0]?.mode !== 'held', `a tap on her: the ${kind} is put down or eaten`);
      await t.sleep(3500);
      await t.ev(`__p.dbg.fallen.slice().forEach(o => (o.age = 1e3, o.mode = 'lie'))`);
      await t.sleep(200);
    }
  }
  if (only === 'save') {
    // a game kept while a flower still hung beside her, as the play table did until now
    await open('dorp');
    const p = (await t.ev('__p.info()')).girl;
    await t.ev(
      `localStorage.setItem('eh-paper-play', JSON.stringify({ arranged: [null,null,null,null,null,null,null,{ x: ${p[0] + 0.44}, z: ${p[1]}, y: ${p[2] + 0.22}, flower: ['tulip', 0], seat: 'hand' }], petSeats: {} }))`
    );
    await open('dorp', '&again');
    await right('a flower kept in an old game', true);
    await t.ev(`localStorage.removeItem('eh-paper-play')`);
  }
  if (only === 'kinds') {
    for (const set of (process.env.SET || 'dorp,bos,wei,strand,kasteel,regenboog').split(',')) {
      await open(set);
      const mine = `m.FIELDS.filter(f => f.piece()?.parent === __p.dbg.set.root && f.nearest() < Infinity)`;
      const kinds = await t.ev(`import('./cardfield.js').then(m => [...new Set(${mine}.flatMap(f => f.kinds()))])`);
      console.log('     ' + set + ': ' + kinds.join(' '));
      for (const kind of kinds) {
        // (she stands beside one, so it is in the picture; the first that a finger can reach and that comes along with it)
        let q = null;
        for (let n = 0; n < 10 && !q; n++) {
          await t.ev(`import('./cardfield.js').then(m => {
            const L = ${mine}.flatMap(f => f.cards.filter(c => c.pick && !c.gone && c.kind === '${kind}').map(c => [c.x + f.origin[0], c.z + f.origin[1]])),
              [x, z] = L[Math.floor((${n} * L.length) / 10)],
              D = [[-1.1, 0], [1.1, 0], [0, -1.2], [-0.8, -0.8], [0.8, -0.8], [0, 1.4]];
            for (let k = 0; k < 6; k++) {
              const [dx, dz] = D[(k + ${n}) % 6], h = __p.dbg.heightAt(x + dx, z + dz);
              if (h !== null && __p.dbg.dryFree(x + dx, z + dz, h)) return __p.placeAt(x + dx, z + dz);
            }
          })`);
          await t.sleep(1800);
          // (put down beside a door she may walk in: back out, and another one)
          if ((await t.ev('__p.info().set')) !== set) {
            console.log(`     ${kind}: she went in at a door, another one`);
            await open(set);
            continue;
          }
          const f = await flower(kind);
          if (!f) continue;
          const had = (await look()).ground.map(e => e[0]);
          await drag(f, await hand());
          q = await look();
          // (not lifted, or it landed on the unicorn standing right behind her hands: another one. What floats is never let by)
          if (!q.float.length && q.pose !== 'hold') {
            const went = q.ground.filter(e => !had.includes(e[0]));
            const hit = await t.ev(
              `(h => h && (h.card === __card ? 'it' : h.fig?.name || (h.card ? 'another flower' : '?')))(__p.dbg.pickAt(${f[0]}, ${f[1]}))`
            );
            console.log(
              `     ${kind}: ${went.length ? 'landed on ' + (went[0][1] || 'the ground') : 'did not come along (now under the finger: ' + hit + ')'}, another one`
            );
            ok(went.length || !(await t.ev('!!__card.gone')), `${set} ${kind}: it has not vanished`, q);
            q = null;
          }
        }
        if (!q) {
          ok(false, `${set} ${kind}: no finger could reach one`);
          continue;
        }
        await right(`${set} ${kind} dragged`, true);
        await shot(`${set}-${kind}`);
        await tap(await self());
        await t.sleep(300);
      }
    }
  }
  if (only === 'sweet') {
    // the sweet for the gummy bear in the cake
    await open('taart');
    await t.ev(`import('./cake-lift.js').then(m => m.cakeLink.gummy.give(2))`);
    await t.sleep(900);
    const q = await t.ev(`(() => {
      const h = __p.dbg.handOf(), g = ${G};
      const L = __p.dbg.figures.filter(f => f !== g && f.g.visible && f.H < 0.6).map(f => {
        const p = f.mesh.worldToLocal(h.clone());
        return [f.name, +Math.hypot(Math.max(0, Math.abs(p.x) - f.W / 2), Math.max(0, -p.y, p.y - f.H), p.z).toFixed(2)];
      });
      return { pose: g.drawnPose, near: L.filter(a => a[1] < 0.2) };
    })()`);
    ok(q.pose === 'hold', 'a sweet: her arms are out', q);
    ok(q.near.length === 1, 'a sweet: it is at her hands', q);
    await shot('sweet');
    await t.ev('__p.dbg.letGo()');
    await t.sleep(400);
    ok((await t.ev(G + '.drawnPose')) !== 'hold', 'a sweet put down: her arms come down');
  }
  if (only === 'things') {
    // everything on an island that a tap can put in her hands: each figure is tapped with her beside it, and when that fills
    // her hands, her arms must be out and something must be drawn there
    const set = process.env.SET || 'dorp';
    await open(set);
    await t.ev('__p.speed(3)');
    const names = await t.ev(
      `__p.dbg.figures.filter(f => f.onTap && f.homeSet === __p.dbg.set && f.g.visible).map(f => f.name)`
    );
    console.log('     ' + names.length + ' to tap');
    let found = 0;
    for (const n of names) {
      const F = `__p.dbg.figures.find(f => f.name === ${JSON.stringify(n)} && f.homeSet?.name === '${set}')`;
      if (
        !(await t.ev(`(() => {
        const f = ${F};
        if (!f || !f.g.visible || !f.onTap || __p.info().playing || __p.info().set !== '${set}') return false;
        for (const [dx, dz] of [[-0.8, 0.3], [0.8, 0.3], [0, 0.9], [-1.2, 0.8], [1.2, 0.8]]) {
          const h = __p.dbg.heightAt(f.x + dx, f.z + dz);
          if (h !== null && __p.dbg.dryFree(f.x + dx, f.z + dz, h)) { __p.placeAt(f.x + dx, f.z + dz); return true; }
        }
        return false;
      })()`))
      )
        continue;
      await t.sleep(250);
      await t.ev(`void ${F}.onTap()`);
      for (let i = 0; i < 7 && !(await t.ev('__p.dbg.holding()')); i++) await t.sleep(200);
      if (await t.ev('__p.dbg.holding()')) {
        found++;
        await t.sleep(700);
        const q = await t.ev(`(() => {
          const g = ${G}, h = __p.dbg.handOf(), near = [];
          for (const f of __p.dbg.figures) {
            if (f === g || !f.g.visible || !f.pose.visible) continue;
            // (how far the drawing is from her hands, on the flat of the card)
            const p = f.mesh.worldToLocal(h.clone()), dx = Math.max(0, Math.abs(p.x) - f.W / 2), dy = Math.max(0, -p.y, p.y - f.H);
            const d = Math.hypot(dx, dy, p.z);
            if (d < 0.4) near.push([f.name, +d.toFixed(2)]);
          }
          return { pose: g.drawnPose, holding: __p.dbg.holding(), playing: __p.info().playing, near };
        })()`);
        if (q.holding && !q.playing) {
          ok(!!q.pose && q.pose !== 'walk', `${set} ${n}: her arms are out (${q.pose})`, q);
          // (a kite is up in the air: its string ends in her hands)
          if (!/vlieger|viskite/.test(n))
            ok(q.near.length > 0, `${set} ${n}: it is at her hands (${q.near.map(a => a.join(' ')).join(', ')})`, q);
          await shot(`thing-${set}-${n}`);
        }
        await t.ev('__p.dbg.letGo()');
        await t.sleep(300);
        if (!(await t.ev('__p.dbg.holding()')))
          ok((await t.ev(G + '.poseName')) !== 'hold', `${set} ${n}: put down, her arms come down`);
      }
      // (a toy or a film a tap began: played on until it lets her go, or the page is opened afresh)
      for (let i = 0; i < 12 && (await t.ev('__p.info().playing')); i++) await t.sleep(600);
      if ((await t.ev('__p.info()')).playing || (await t.ev('__p.info()')).set !== set) {
        await open(set);
        await t.ev('__p.speed(3)');
      }
    }
    // (none is no fault: on some islands a tap alone puts nothing in her hands. It is no proof either)
    console.log(`     ${set}: ${found} things in her hands` + (found ? '' : ', NOTHING CHECKED'));
  }
  assert(!t.logs.some(l => l.startsWith('EXC')), t.logs.filter(l => l.startsWith('EXC')).join('\n'));
  console.log(bad ? `FAIL ${bad} things wrong` : 'ok   all of it');
}
