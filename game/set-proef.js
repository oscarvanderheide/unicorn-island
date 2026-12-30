// The new castle island, whole, to be tried (docs/islands/kasteel-nieuw-plan.md). A world of its own, ?set=proef; the game
// itself never comes here. ?set=proef&deel=<part> starts at one of the parts in proef-kit.js.
//   proef-land.js      the ground, the ways, the mountains, the planting, and the castle that falls over
//   proef-fly.js       the flight in, low between two mountains, down to the one round of grass
//   proef-mist.js      on that grass, and through the mist after the music, up to the castle's door
//   proef-begin.js     the front door that sticks, whoomp (as it was; to be thought out again)
//   proef-king.js      the king in his tree and his beard          proef-lake.js      the queen in her tub, and what lives in the lake
//   proef-snails.js    the snails' race                            proef-mattress.js  the hill of mattresses
//   proef-washing.js   the smallest ghost and the washing          proef-pull.js      everybody pulls the castle upright
//   proef-dance.js     the dance by night                      proef-bubble.js   the air under the flat castle, and who lives behind its windows
//   proef-flag.js      the castle's flag, to be painted            proef-pig.js      the treasurer, who hiccups coins
// Inside the castle, its tower, the ride and home are sets of their own.
import { mistMap, MIST_FOOT } from './mist.js';
import { bubbleOver } from './bubble.js';
import { run } from './sister.js';
import { TRY } from './proef-cards.js';
import { land, AT, SPOT, ROUND, DOORZ } from './proef-land.js';
import { kit, P, past, reach, keep, soft, mix, clamp, FRIENDS, chapter } from './proef-kit.js';
import { beginning } from './proef-begin.js';
import { flyingIn, WEI } from './proef-fly.js';
import { throughMist } from './proef-mist.js';
import { kingTree } from './proef-king.js';
import { lake } from './proef-lake.js';
import { snails } from './proef-snails.js';
import { mattresses } from './proef-mattress.js';
import { washing } from './proef-washing.js';
import { pulling } from './proef-pull.js';
import { airBubble } from './proef-bubble.js';
import { flagYard } from './proef-flag.js';
import { moneyPig } from './proef-pig.js';
import { gardens, inWood } from './proef-gardens.js';
import { dance } from './proef-dance.js';

export default {
  name: 'proef',
  build(S) {
    const { girl, uni, sfx } = S,
      K = kit(S),
      L = land(S, K);

    /* ---------------- who is there ---------------- */
    const thing = (name, spec, x, z) => {
        const f = S.figure(name, { ...spec, thing: true });
        f.x = x;
        f.z = z;
        return f;
      },
      princess = K.folk('prinses', TRY.princess, { bob: 0.07, sway: 0.07 }),
      queen = K.folk('koningin', TRY.queen, { bob: 0.1, sway: 0.05, pace: 1.3 }),
      king = K.folk('koning', TRY.king, { show: 1 }),
      quails = [0, 1, 2].map(i => K.folk('kwartel' + i, TRY.quail)),
      hut = thing('huisje', TRY.hut, ...AT.hut),
      knob = thing('knop', { ...TRY.knob, sole: false }, 0, 0);
    for (const f of [princess, queen, king, ...quails, knob]) f.g.visible = false;
    hut.act = () => hut.setFrame(hut.open ? 1 : 0);
    S.solid({ x: AT.hut[0], z: AT.hut[1], r: 0.85 });

    /* ---------------- the mist ---------------- */
    // blown: how far from the castle's middle it is gone already (0: all of it lies there)
    let blown = 0;
    const FINE = 128;
    const BOX = [-58, -57, 116, 22],
      MID = [0, -19],
      top = (x, z) => {
        const d = Math.hypot(x - SPOT[0], z - SPOT[1]),
          // (everywhere, up to the mountains in the south, but for one small round hole)
          bank = soft(ROUND - 0.7, ROUND + 1.2, d) * soft(51, 47, z + 0.004 * x * x),
          // (just over their heads round the hole, so that its grass shows from the air; piled up round the castle, so that only its roofs look out)
          high = 2.5 + 2.4 * soft(5, 11, d) * (1 - 0.6 * soft(-1, 6, z - SPOT[1])) + 1.4 * soft(13, 20, Math.abs(x)) + 4.7 * soft(20, 9, Math.hypot(x, (z - DOORZ + 3) * 0.9)) + 1.4 * soft(-24, -40, z) +
          // (seen from the air nothing looks out of it but the castle: higher over the gardens at both sides, the woods and the clipped tree)
          3.2 * soft(9, -3, z) * soft(12, 20, Math.abs(x)) + 2.2 * soft(11, 4, Math.hypot(x - AT.tree[0], z - AT.tree[1])) + 1.8 * soft(7, 2, Math.hypot(x - AT.green[0], z - AT.green[1]));
        let v = (high - MIST_FOOT) * bank;
        if (blown > 0) {
          // (it goes in a ring, piled up at its front)
          const far = Math.hypot(x - MID[0], z - MID[1]);
          v *= soft(blown - 7, blown + 1, far);
          v += 4 * bank * soft(blown - 4, blown + 1, far) * soft(blown + 10, blown + 2, far);
        }
        return [v, 0, 0, 0];
      },
      cloud = { map: mistMap(top, BOX, FINE), box: BOX, sure: true, k: [1, 0, 0, 0], at: S.at([0, 0]), time: 0, clear: 0, her: null },
      repaint = () => {
        const m = mistMap(top, BOX, FINE);
        cloud.map.image.data.set(m.image.data);
        cloud.map.needsUpdate = true;
        m.dispose();
      };

    /* ---------------- the island's own say in everything ---------------- */
    const I = {
      S,
      K,
      L,
      P,
      princess,
      queen,
      king,
      quails,
      hut,
      knob,
      cloud,
      stage: 'start',
      met: false,
      M: {},
      door: bubbleOver(S, 'proef-deur', TRY.door, 0, 1.05),
      tower: bubbleOver(S, 'proef-toren', TRY.tower, 0, 1.15),
      who: bubbleOver(S, 'proef-wie', TRY.missing, 0, 1.1, 'pick'),
      /** the picture of the round of grass, for a film */
      wei: () => ({ near: 0, side: 0, lag: 0, yaw: 0, ...WEI }),
      to(s) {
        I.stage = s;
      },
      /** the ring of mist this far on its way; `all`: gone for good */
      blow(far, all) {
        if (all) {
          cloud.k[0] = 0;
          return;
        }
        if (blown > 105) return;
        blown = far;
        repaint();
      },
      /** where everybody stands on the court, at the beard, one behind the other: king, queen, two knights, jester, ghost, princess, sisters, unicorn */
      place: i => [-2.3 + i * 1.22, -4.3],
      SLOT: { koning: 0, koningin: 1.12, ridders: 2.3, nar: 4.4, spook: 5.4, prinses: 6.3, zus: 7.2, girl: 8.1, uni: 9.3 },
      /** somebody has been helped: it is remembered, and he goes to the court */
      helped(name) {
        P.had[name] = true;
        if (FRIENDS.every(f => P.had[f])) reach('trek');
        else if (P.had.koning) reach('tuin');
        else keep();
      },
      settle: () => {
        // (where they all are once the castle lies flat)
        for (const f of [queen, king, ...quails]) f.g.visible = true;
        quails[0].g.visible = P.at === 'feest';
        // (the dance has a place of its own for them)
        if (P.at !== 'feest') {
          K.put(quails[1], -4.6, -6.4);
          K.put(quails[2], 4.4, -6.2);
        }
        for (const m of Object.values(I.M)) m.settle?.();
      }
    };
    const M = I.M;
    M.king = kingTree(S, K, L, I);
    M.lake = lake(S, K, L, I);
    M.snails = snails(S, K, L, I);
    M.mattress = mattresses(S, K, L, I);
    M.washing = washing(S, K, L, I);
    M.pull = pulling(S, K, L, I);
    M.dance = dance(S, K, L, I);
    M.begin = beginning(S, K, L, I);
    M.fly = flyingIn(S, K, L, I);
    M.mist = throughMist(S, K, L, I);
    M.gardens = gardens(S, K, L, I);
    M.bubble = airBubble(S, K, L, I);
    M.flag = flagYard(S, K, L, I);
    M.pig = moneyPig(S, K, L, I);
    L.later.visible = false;

    /* ---------------- taps ---------------- */
    princess.onTap = () => {
      princess.hopV = 2.8;
      sfx.giggle();
    };
    for (const q of quails)
      q.onTap = () => {
        q.hopV = 2.6;
        sfx.cluck();
      };
    hut.onTap = () => {
      hut.open = !hut.open;
      sfx.door(hut.open);
    };

    /* ---------------- where a part starts ---------------- */
    const at = (x, z) => {
        const s = K.sister(x - 0.9, z + 0.5);
        K.put(girl, x, z);
        K.put(s, x - 0.9, z + 0.5);
        K.put(princess, x + 0.9, z + 0.6);
        K.put(uni, x - 2.5, z + 0.8);
        princess.g.visible = true;
      },
      open = () => {
        // (the mist is gone, the ways are there)
        S.shared.castleMist = null;
        cloud.k[0] = 0;
        L.later.visible = true;
        I.met = true;
        I.settle();
        K.buttons(true);
      },
      flat = () => {
        L.house.down();
        L.house.set(1.5708);
        open();
        if (P.had.koning) return;
        M.king.sit();
        M.king.roll(1);
      },
      starts = {
        vlieg: () => M.fly.go(() => (reach('begin'), M.mist.arrive())),
        begin: () => (L.grow(1), M.mist.arrive()),
        mist: () => (at(1, SPOT[1] - ROUND - 1), (princess.g.visible = false), L.grow(1), M.mist.begin()),
        deur: () => (at(0.6, DOORZ + 6), M.mist.settle(), M.begin.begin()),
        om: () => (at(0, DOORZ + 2.4), flat(), I.to('om')),
        tuin: () => (at(1, -1), flat(), I.to('tuin')),
        trek: () => (at(8, -2.4), flat(), I.to('tuin')),
        staat: () => (at(1.4, -3), open(), I.to('staat')),
        feest: () => (at(0, 0), open(), I.to('feest'))
      };

    const flatNow = () => ['om', 'tuin', 'staat'].includes(I.stage);
    /** her sister keeps by her: on foot, and faster when they ride; left behind by a flight she comes running from out of the picture */
    const party = dt => {
      const z = K.sis();
      uni.busy = false;
      if (!z.out || S.playing() || z.held) return;
      const side = girl.x > z.x ? -1.15 : 1.15,
        x = girl.x + side,
        // (a little before her: behind her walks the unicorn)
        zz = girl.z + 0.6,
        d = Math.hypot(z.x - x, z.z - zz);
      if (S.flying()) {
        z.g.visible = d < 14;
        return K.walks(z, false);
      }
      if (d > 15) {
        K.put(z, girl.x + side * 6, Math.min(girl.z + 7, 28));
        if (!S.dry(...S.at([z.x, z.z]))) K.put(z, x, zz);
      }
      z.g.visible = true;
      if (d > (z.follows ? 0.1 : 0.9)) z.follows = !run(z, x, zz, dt, d > 5 ? 6.4 : S.riding() ? 5 : 3.1);
      else {
        z.follows = false;
        K.walks(z, false);
      }
    };

    const box = (x0, z0, x1, z1, o) => ({ zone: [x0, z0, x1, z1], haze: 0.6, dof: 0.4, range: 2, when: flatNow, ...o }),
      own = Object.values(M).flatMap(m => (m.shots || []).map(([x0, z0, x1, z1, o]) => box(x0, z0, x1, z1, o))),
      // (a picture is kept as long as she is in its zone, and the general one's zone is the whole island: so it has to let go of
      //  her itself where a garden begins. On her way out of one the picture is chosen for where she will be a moment later:
      //  `leaving` is the same general one, for the last steps inside)
      inside = m => own.some(({ zone: q }) => girl.x > q[0] + m && girl.z > q[1] + m && girl.x < q[2] - m && girl.z < q[3] - m),
      between = () => flatNow() && !inside(0),
      leaving = () => flatNow() && inside(0) && !inside(4.2),
      general = { zone: [-60, -60, 60, 40], span: 19, tall: 11, rise: 0.29, ly: 0.7, haze: 0.6, dof: 0.4, range: 2 };
    return {
      start: [0.2, 22.6],
      uni: [-1.3, 23.1],
      back: -56,
      leads: { near: 0.4 },
      shadow: { follow: 17 },
      shots: [
        // on the meadow, low and with a wide lens, so that the castle's tips stand over the mist
        { name: 'wei', zone: [-30, 0, 30, 60], ...WEI, when: () => I.stage === 'wei' },
        ...own,
        { ...general, name: 'open', when: between },
        { ...general, name: 'uit', when: leaving },
        { name: 'wit', span: 12, tall: 9, rise: 0.4, ly: 0.35, dof: 0.4, range: 2, ahead: 0.4 }
      ],
      places: { rand: [1, SPOT[1] - 2], huisje: [AT.hut[0] - 2.8, AT.hut[1] + 1.8], deur: [0.4, DOORZ + 4.6], hof: [2, -2], meer: [-22, 6.6], koning: [24.4, -10.6], slakken: [-26, -20.6], matras: [22, -25.8], was: [21, 17.4], gras: [-19, 18.4] },
      mayLand: (x, z) => !S.waterAt(x, z) && !inWood(x, z),
      info: () => Object.assign({ stage: I.stage, at: P.at, had: Object.keys(P.had).join(), lean: +L.house.lean.toFixed(3), blown: +blown.toFixed(1), clear: +cloud.clear.toFixed(1), soaps: K.soaps(), film: !!K.film(), playing: !!S.playing() }, ...Object.entries(M).map(([n, m]) => (m.info ? { [n]: m.info() } : {}))),
      step({ dt }) {
        dt = Math.min(dt, 0.05);
        cloud.time += dt;
        K.step(dt);
        for (const b of [I.door, I.tower, I.who]) b.step(dt);
        if (I.stage === 'start') {
          if (['vlieg', 'begin', 'mist', 'deur'].includes(P.at)) S.shared.castleMist = cloud;
          (starts[P.at] || starts.begin)();
          return;
        }
        if (cloud.k[0] === 0 && S.shared.castleMist === cloud) S.shared.castleMist = null;
        if (knob.g.visible) {
          K.put(knob, princess.x + princess.face * 0.46, princess.z + 0.06);
          knob.floatY = 0.44 + (princess.hop || 0);
        }
        if (I.stage === 'deur') M.begin.step(dt);
        if (['wei', 'mist'].includes(I.stage)) M.mist.step(dt);
        if (['vlieg', 'begin', 'mist'].includes(P.at)) M.mist.always(dt);
        if (flatNow()) party(dt);
        for (const m of Object.values(M)) if (m !== M.begin && m !== M.mist) m.step?.(dt);
        void past;
        void mix;
        void clamp;
        void chapter;
      }
    };
  }
};
