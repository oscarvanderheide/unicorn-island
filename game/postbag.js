// What else is in the postman's bag, once all his letters are home and his cap is hers (docs/islands/dorp-characters-plan.md, round 3;
// the idea is Claude's). A tap on him:
//   the first     one more letter, right at the bottom, for her. It opens into a drawing the whole village made: her and her
//                 sister, and her unicorn; in the days without a unicorn there is an open spot beside them. She sees it big, then
//                 it flies home over the roofs, and she thinks of her own house: there it hangs from now on, above her door. Once she has
//                 a unicorn, it has been drawn in there while she was out (S.gear.tekening: { uni: which coat, or null }).
//   after that    something sillier each time: a fish that jumps back in, a boot full of water, a string of sausages. Those hang out
//                 of his bag as he walks on, and the dog trots after him for them, until he gives in.
import { THREE } from './kit.js';
import { matOf } from './gifts.js';
import { PEOPLE3 } from './people3.js';
import { PROPS } from './people.js';
import { PLEIN } from './pleincards.js';
import { coatIndex } from './figures.js';

const FINDS = ['vis', 'laars', 'worst'];

/** o: { f (the postman), dog (dog.js), home: { x, y, z } where the drawing hangs, think(secs) her thought of her own house } */
export function postBag(S, o) {
  const { f, dog } = o,
    { sfx, girl } = S,
    hand = [PEOPLE3.postbode.feet + 58, 100], // (his hand, held up: people3.js, frames 4 and 6)
    bag = [PEOPLE3.postbode.feet + 50, 214];
  const card = (name, spec) => {
    const c = S.figure('tas-' + name, spec);
    c.thing = true;
    c.g.visible = false;
    c.with = f;
    return c;
  };
  const items = {
      vis: card('vis', { ...PROPS.vis, size: 0.34 }),
      laars: card('laars', { ...PROPS.laars, size: 0.44 }),
      worst: card('worst', PLEIN.worst)
    },
    letter = card('feestbrief', PLEIN.feestbrief),
    sheet = card('tekening', PLEIN.tekening);
  letter.with = sheet.with = girl;
  letter.bubble = sheet.bubble = true; // (held up before her: that is no cutting into her, watch.js)
  // where it hangs: a card on the wall, under a little nail
  const D = PLEIN.tekening,
    HANG = 0.6,
    hung = new THREE.Mesh(new THREE.PlaneGeometry((HANG * D.w) / D.h, HANG), matOf('tekening0', D, 0));
  hung.position.set(o.home.x, o.home.y, o.home.z);
  hung.rotation.z = -0.03;
  hung.castShadow = true;
  hung.userData.live = true;
  hung.visible = false;
  S.root.add(hung);
  const [ox, oz] = S.at([0, 0]);
  const drawn = () => (S.gear.tekening && S.gear.tekening.uni != null ? S.gear.tekening.uni + 1 : 0);
  let act = null, // { kind: 'brief' | 'vis' | 'laars' | 'worst', ph, t }
    fly = null, // the letter, on its way to her, before her, and home: { ph, t, from }
    trail = null, // the sausages out of his bag, the dog behind him: { t, given }
    digs = 0,
    shown = -1,
    lastStep = 0;
  const put = (c, p, dy, z = 0.03) => {
    c.x = p.x;
    c.z = p.z + z;
    c.floatY = c.y = p.y + dy;
  };
  const at = (c, x, y, z) => {
    c.x = x;
    c.z = z;
    c.floatY = c.y = y;
  };
  const next = ph => {
    act.ph = ph;
    act.t = 0;
  };
  const over = () => {
    act = null;
  };
  const uniHere = () => S.uni && !S.uni.away;
  const ease = k => k * k * (3 - 2 * k);

  /** the sausages: the dog, if it is free, comes along behind him until he gives them */
  const callDog = () => {
    if (!dog || Math.hypot(dog.f.x - f.x, dog.f.z - f.z) > 13) return false;
    let munch = 0;
    return dog.errand({
      name: 'worst',
      food: true,
      secs: 40,
      step(dt, h) {
        if (!trail) return true;
        if (trail.given) {
          // (its own: sits down and eats)
          h.show(3);
          const was = munch;
          munch += dt;
          for (const k of [0.5, 1.2, 1.9]) if (was < k && munch >= k) sfx.munch();
          if (was < 2.5 && munch >= 2.5) {
            h.hearts();
            h.bark();
          }
          return munch > 3;
        }
        // a step behind the bag, nose up; when he stops it sits and looks
        const there = h.run(f.x - f.face * 1.15, f.z + 0.14, 2.6, 0.22);
        if (there) {
          h.f.face = Math.sign(f.x - h.f.x) || 1;
          h.show(3);
        }
        trail.near = there || Math.hypot(h.f.x - f.x, h.f.z - f.z) < 1.5;
        return false;
      },
      end() {
        // (called away: he tucks them in again)
        if (trail) {
          trail = null;
          items.worst.g.visible = false;
        }
      }
    });
  };

  const tap = () => {
    if (act || fly || trail) return;
    f.hopV = 1;
    if (!S.gear.tekening) {
      act = { kind: 'brief', ph: 'dig', t: 0 };
      // (kept from here on: whatever happens to the game now, it hangs there)
      S.gear.tekening = { uni: uniHere() ? coatIndex(S.gear.coat || 0) : null };
      fly = { ph: 'bag', t: 0 };
      S.save();
      return;
    }
    act = { kind: FINDS[digs++ % FINDS.length], ph: 'dig', t: 0 };
  };

  return {
    tap,
    /** he is standing still for it */
    busy: () => !!act || !!(trail && trail.given),
    trailing: () => !!trail,
    state: () => ({
      act: act && act.kind + ' ' + act.ph,
      fly: fly && fly.ph,
      trail: trail && { near: !!trail.near, given: !!trail.given },
      hangs: hung.visible,
      drawn: S.gear.tekening ? drawn() : null
    }),
    /** gives back the drawing he shows (people3.js), or null. `still`: he stands at a door, or on his doorstep */
    step({ dt, eve }, still) {
      const now = performance.now(),
        gone = now - lastStep > 1500; // (she has been off the island, or indoors)
      lastStep = now;
      let frame = null;
      const sheetFrame = drawn();
      if (S.gear.tekening) {
        const far = Math.hypot(girl.x - ox - o.home.x, girl.z - oz - o.home.z) > 12;
        if (S.gear.tekening.uni == null && uniHere() && !fly && (gone || far)) {
          S.gear.tekening.uni = coatIndex(S.gear.coat || 0);
          S.save();
        }
        if (shown !== drawn()) {
          shown = drawn();
          hung.material = matOf('tekening' + shown, D, shown);
        }
      }
      hung.visible = !!S.gear.tekening && !fly;
      if (act) {
        act.t += dt;
        const t = act.t,
          past = s => t >= s && t - dt < s,
          it = act.kind === 'brief' ? letter : items[act.kind],
          p = f.point(hand);
        if (act.ph === 'dig') {
          // deep down into it, papers rustling
          frame = 5;
          f.lean = Math.sin(t * 13) * 0.025;
          for (const s of [0.15, 0.65, 1.15])
            if (past(s)) {
              if (act.kind === 'brief') sfx.letter();
              else sfx.rustle();
              const b = f.point(bag);
              S.confetti(b.x, b.y, b.z + 0.1, ['#fcf8f1', '#f4ecdc', '#b4d99e', '#f2a8bc'], 4, undefined, 1.4);
            }
          if (t > 1.7) {
            f.lean = 0;
            f.hopV = 1.4;
            it.g.visible = true;
            it.setFrame(0);
            it.lean = 0;
            if (act.kind === 'brief') sfx.chime();
            else sfx.pop();
            next('up');
          }
        }
        if (act.ph === 'up') {
          frame = act.kind === 'brief' ? 4 : 6;
          if (act.kind === 'brief') {
            put(it, p, -0.04);
            if (t > 1.1) {
              fly = { ph: 'to', t: 0, from: [it.x, it.y, it.z] };
              over();
            }
          } else if (act.kind === 'vis') {
            // it wriggles, harder and harder, and with one leap it is back in the bag
            // (beside his nose, not before it)
            p.x += 0.13 * f.face;
            put(it, p, -0.03);
            it.lean = Math.sin(t * 24) * (0.15 + t * 0.22);
            if (past(0.5) || past(1.2)) sfx.splash(0.5);
            if (Math.floor(t * 6) !== Math.floor((t - dt) * 6))
              S.confetti(p.x, p.y + 0.1, p.z + 0.1, ['#cfe6ee', '#9cc3db'], 2, S.circleGeo, 1);
            if (t > 1.8) {
              sfx.boing();
              act.from = [it.x, it.y, it.z];
              next('leap');
            }
          } else if (act.kind === 'laars') {
            // he looks at it, turns it over, and out comes the water
            // (turned round its sole, it hangs down from there: a bit higher then)
            put(it, p, -0.05 + 0.4 * Math.min(1, Math.max(0, (t - 1) * 3)));
            it.lean = t < 1 ? 0 : -Math.min(2.5, (t - 1) * 7);
            if (past(1.3)) sfx.splash(0.8);
            if (t > 1.3 && t < 2.2)
              S.confetti(
                p.x + f.face * 0.12,
                p.y + 0.02,
                p.z + 0.1,
                ['#cfe6ee', '#9cc3db', '#7fb4d2'],
                1,
                S.circleGeo,
                0.5
              );
            if (t > 2.7) {
              act.from = [it.x, it.y, it.z];
              next('leap');
            }
          } else {
            put(it, p, -0.42);
            it.lean = Math.sin(t * 5) * 0.12;
            if (past(0.8)) act.dog = callDogLater();
            if (act.dog && t > 1.6) {
              f.hopV = 1;
              it.with = f;
              trail = { t: 0, hand: [it.x, it.y, it.z] };
              if (!callDog()) trail = null;
              if (trail) over();
              else act.dog = false;
            } else if (!act.dog && t > 1.9) {
              // (nobody comes for them: down they go again)
              act.from = [it.x, it.y, it.z];
              next('leap');
            }
          }
        } else if (act.ph === 'leap') {
          // in a bow back into the open bag; and he laughs
          const b = f.point(bag),
            k = Math.min(1, t / 0.55),
            [x, y, z] = act.from;
          frame = 3;
          at(
            it,
            x + (b.x - x) * k,
            y + (b.y - 0.1 - y) * k + Math.sin(k * Math.PI) * (act.kind === 'vis' ? 0.55 : 0.2),
            z
          );
          it.lean += dt * (act.kind === 'vis' ? 9 : 2);
          if (k >= 1) {
            it.g.visible = false;
            it.lean = 0;
            if (act.kind === 'brief') sfx.letter();
            else sfx.rustle();
            next('laugh');
          }
        } else if (act.ph === 'laugh') {
          frame = 4;
          if (past(0.05)) sfx.hello();
          if (t > 1.2) over();
        }
      }
      if (trail) {
        const it = items.worst,
          p = f.point([bag[0] + 14, bag[1]]);
        trail.t += dt;
        // (he turns round: the bag swings to his other side, and they swing after it)
        trail.off = trail.off === undefined ? p.x - f.x : trail.off + (p.x - f.x - trail.off) * Math.min(1, dt * 9);
        p.x = f.x + trail.off;
        if (!trail.given) {
          put(it, p, -0.38, 0.05);
          // (out of his hand and over the edge of the bag)
          const k = ease(Math.min(1, trail.t / 0.5));
          if (k < 1)
            at(
              it,
              trail.hand[0] + (it.x - trail.hand[0]) * k,
              trail.hand[1] + (it.y - trail.hand[1]) * k,
              trail.hand[2] + (it.z - trail.hand[2]) * k
            );
          it.lean = Math.sin(trail.t * 6) * (still ? 0.05 : 0.2);
          // a stretch with the dog close behind him; then he stops, looks round and gives in
          if (trail.near) trail.close = (trail.close || 0) + dt;
          if (trail.near && (trail.close > 3.2 || eve > 0.72)) {
            it.with = dog.f;
            trail.given = true;
            trail.t = 0;
            trail.from = [it.x, it.y, it.z];
            sfx.yum();
          }
        } else {
          const d = dog.f,
            k = Math.min(1, trail.t / 0.4),
            m = d.point([164, 84]),
            [x, y, z] = trail.from;
          if (trail.t < 1.6) {
            frame = 4;
            f.face = Math.sign(d.x - f.x) || f.face;
          }
          // (shorter with every bite)
          it.g.scale.setScalar(trail.t > 2.4 ? 0.001 : trail.t > 1.7 ? 0.35 : trail.t > 1 ? 0.65 : 1);
          at(
            it,
            x + (m.x - x) * k,
            y + (m.y - it.H * 0.8 * it.g.scale.y - y) * k + Math.sin(k * Math.PI) * 0.2,
            z + (m.z + 0.04 - z) * k
          );
          it.lean = 0;
          if (trail.t > 2.4) it.g.visible = false;
          if (trail.t > 3.2) {
            trail = null;
            it.g.scale.setScalar(1);
          }
        }
      }
      if (fly && fly.ph !== 'bag') {
        fly.t += dt;
        const t = fly.t,
          // (before her and a little above her head, nearer the camera than she is)
          hx = girl.x,
          hy = (girl.y || 0) + (girl.lift || 0) + girl.H * 1.02,
          hz = girl.z + 0.9;
        if (fly.ph === 'to') {
          const k = ease(Math.min(1, t / 0.9)),
            [x, y, z] = fly.from;
          at(letter, x + (hx - x) * k, y + (hy - y) * k + Math.sin(k * Math.PI) * 0.4, z + (hz - z) * k);
          if (k >= 1 && t > 1.2) {
            letter.setFrame(1);
            sfx.flutter();
            sheet.setFrame(sheetFrame);
            sheet.g.visible = true;
            sheet.lean = 0;
            fly = { ph: 'open', t: 0 };
          }
        } else if (fly.ph === 'open') {
          // out of the envelope it comes, and grows until she can see everything on it
          const k = ease(Math.min(1, t / 0.9)),
            s = 0.4 + k * 1.7;
          at(letter, hx, hy, hz);
          letter.g.visible = k < 0.75;
          sheet.g.scale.setScalar(s);
          at(sheet, hx, hy + 0.1 * k, hz + 0.05);
          if (t - dt < 0.9 && t >= 0.9) {
            sfx.chime();
            S.confetti(hx, hy + 0.7, hz, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 16, S.heartGeo, 2.2);
          }
          sheet.lean = Math.sin(t * 1.6) * 0.025;
          if (t > 6) {
            fly = { ph: 'home', t: 0, from: [sheet.x, sheet.y, sheet.z], puff: 0 };
            sfx.whoosh();
            o.think(5);
          }
        } else if (fly.ph === 'home') {
          // small again, and off over the roofs with a trail of hearts
          const k = Math.min(1, t / 4),
            e = k * (0.55 + 0.45 * k),
            [x, y, z] = fly.from,
            tx = o.home.x + ox,
            tz = o.home.z + oz + 0.05;
          sheet.g.scale.setScalar(Math.max(1, 2.1 - t * 0.9));
          at(
            sheet,
            x + (tx - x) * e,
            y + (o.home.y - HANG / 2 - y) * e + Math.sin(k * Math.PI) * 2.6,
            z + (tz - z) * e
          );
          sheet.lean = Math.sin(t * 5) * 0.22 * (1 - k);
          if ((fly.puff -= dt) <= 0) {
            fly.puff = 0.1;
            S.confetti(sheet.x, sheet.y + 0.2, sheet.z, ['#f4a6c4', '#f2c65c', '#f8dde4'], 1, S.heartGeo, 0.4);
          }
          if (k >= 1) {
            sheet.g.visible = false;
            sheet.g.scale.setScalar(1);
            fly = null;
          }
        }
      }
      return frame;
      function callDogLater() {
        return (
          !!dog &&
          ['wait', 'home', 'follow', 'roll', 'errand'].includes(dog.state().mode) &&
          Math.hypot(dog.f.x - f.x, dog.f.z - f.z) < 13
        );
      }
    }
  };
}
