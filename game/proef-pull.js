// The king's beard is the rope. It is tied to the top of the great tower, runs over the castle's back and round the old stone
// post on the court, and there he stands and pulls, and everybody he can find behind him. Alone it comes up a hand high and
// flops. With each friend a little further. With all of them it hangs in the air, till the smallest one takes hold.
import { THREE, slab, blob, paper, whiteEdge } from './kit.js';
import { TRY } from './proef-cards.js';
import { DOORZ, TALL } from './proef-land.js';
import { beard } from './proef-beard.js';
import { standCard } from './cardfield.js';
import { piece, S as Sm, E, P as Po, line } from './cut.js';
import { P, FRIENDS, soft, mix, chapter, reach } from './proef-kit.js';

const FLAT = 1.5708,
  POST = [-4.3, -4.3],
  // (the great tower's top on the castle's card: how far to the side, how high)
  TIP = [2.67, 17.3];
const postCard = { w: 150, h: 210, draw: g => {
  piece(g, '#cbbf9f', Po([[34, 206], [42, 62], [108, 62], [116, 206]]));
  piece(g, '#dcd2b6', Sm([[26, 60], [30, 22], [75, 6], [120, 22], [124, 60], [75, 72]]), 0.8);
  piece(g, '#b9ac8a', Po([[28, 188], [122, 188], [128, 208], [22, 208]]), 0.5);
  for (const [x, y, w] of [[52, 90, 20], [80, 124, 18], [50, 150, 22]]) line(g, 'rgba(110,96,68,.35)', 4, [[x, y], [x + w, y]]);
  line(g, 'rgba(255,255,255,.5)', 5, [[48, 34], [78, 22]]);
} };

export function pulling(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    { princess, queen } = I,
    B = beard(S, 0.32),
    post = standCard(postCard, 1.25);
  post.position.set(POST[0], 0, POST[1]);
  S.root.add(post);
  S.solid({ x: POST[0], z: POST[1], r: 0.42 });
  let carried = null,
    slack = 1,
    idle = 0,
    said = 0,
    tries = 0,
    busy = false;
  const tip = () => {
    const a = L.house.lean;
    return [TIP[0], L.house.g.position.y + Math.cos(a) * TIP[1] + 0.07, DOORZ - Math.sin(a) * TIP[1]];
  };
  const chin = () => [I.up.x - 0.1 + I.up.face * 0.12, 0.83 + (I.up.hop || 0), I.up.z + 0.06];
  /** the beard as it runs now */
  const rope = () => {
    const c = chin(),
      pts = [];
    if (carried && !me.tied) {
      // from his chin over the puppies' backs to the last one, or to the one that runs off with the end of it
      pts.push([...c, 1], [c[0] + 0.3, 0.5, c[2], 1]);
      const run = me.runner;
      if (run) {
        // round the post, over the threshold and up over the castle's back
        const p = run,
          onIt = p.z < DOORZ + 0.6;
        pts.push([mix(c[0], POST[0], 0.6), 0.3, c[2] + 0.1, 0.6], [POST[0] - 0.42, 0.45, POST[1] + 0.2, 1], [POST[0] - 0.36, 0.45, POST[1] - 0.34, 1]);
        const from = [POST[0] + 0.3, POST[1] - 1];
        const to = onIt ? [-3.2, DOORZ + 0.4] : [p.x, p.z];
        for (let i = 0; i <= 6; i++) pts.push([mix(from[0], to[0], i / 6), 0.07, mix(from[1], to[1], i / 6), 0]);
        if (onIt) for (let i = 1; i <= 16; i++) pts.push([mix(to[0], p.x, i / 16), 0.2, mix(to[1], p.z, i / 16), 0]);
        else pts.push([p.x, 0.3, p.z, 1]);
      } else
        for (const p of carried) {
          pts.push([p.x - 0.35, 0.44 + (p.bob || 0), p.z + 0.05, 1], [p.x + 0.1, 0.56 + (p.bob || 0), p.z + 0.05, 1], [p.x + 0.55, 0.36, p.z + 0.05, 1]);
        }
      return B.draw(pts);
    }
    if (!me.tied) return B.draw([]);
    // tight along the row, round the post, and to the tower's top
    const [tx, ty, tz] = tip(),
      k = soft(FLAT - 0.02, FLAT - 0.16, L.house.lean),
      s = slack * 0.36;
    pts.push([...c, 1]);
    for (let i = 1; i <= 4; i++) pts.push([mix(c[0], POST[0] + 0.3, i / 5), mix(c[1], 0.7, i / 5) - Math.sin((i / 5) * Math.PI) * s, mix(c[2], POST[1] + 0.34, i / 5), 1]);
    pts.push([POST[0] + 0.05, 0.62, POST[1] + 0.4, 1], [POST[0] - 0.42, 0.6, POST[1] + 0.12, 1], [POST[0] - 0.36, 0.6, POST[1] - 0.3, 1], [POST[0] + 0.1, 0.58, POST[1] - 0.42, 1]);
    const [px, py, pz] = [POST[0] + 0.1, 0.58, POST[1] - 0.42];
    for (let i = 1; i <= 34; i++) {
      const q = i / 34,
        z = mix(pz, tz, q),
        x = mix(px, tx, q) + Math.sin(q * 21) * 0.24 * slack * (1 - k),
        // (over the castle's back, however high that has come)
        low = z > DOORZ ? 0.07 : L.house.g.position.y + (DOORZ - z) / Math.tan(L.house.lean) + 0.1 + (L.house.lean > 1.56 ? I.M.bubble?.over(x, z) || 0 : 0),
        air = mix(py, ty, q);
      pts.push([x, mix(Math.max(low, i < 4 ? mix(py, low, i / 4) : low), Math.max(low, air), k), z, k * 0.8]);
    }
    B.draw(pts);
  };

  /** who can pull, in their order, each with a way of standing at the beard */
  const pose = (f, on) => {
    if (f.kid) f.poseName = on ? 'hold' : null;
    if (f === I.up) f.show = on ? 4 : 0;
  };
  const hold = (who, k) => {
    slack = 1 - Math.min(1, k * 1.6);
    for (const f of who) {
      f.face = -1;
      f.view = 'side';
      pose(f, true);
      f.lean = -0.2 * k;
    }
  };
  /** a beat of a film: they pull; the castle comes up so far, hangs there and trembles, and down it flops */
  const trial = (who, high, secs) => [
    secs + 0.7,
    (dt, t, first) => {
      const list = typeof who === 'function' ? who() : who;
      if (first) sfx.heave?.() ?? sfx.door(true);
      const upK = soft(0, secs * 0.55, t),
        drop = t > secs ? (t - secs) / 0.34 : 0;
      if (t <= secs) {
        hold(list, Math.min(1, t * 2.4));
        L.house.set(FLAT - high * upK - (upK > 0.95 ? Math.sin(t * 34) * 0.0016 : 0));
        if (K.every(0.7, t, dt, first)) sfx.creak?.() ?? sfx.door(false);
      } else {
        L.house.set(Math.min(FLAT, FLAT - high * (1 - drop * drop)));
        slack = Math.min(1, drop);
        if (K.at(secs + 0.34, t, dt)) {
          L.house.set(FLAT);
          sfx.thud(1.4);
          sfx.rumble?.(0.4);
          for (let i = 0; i < 4; i++) confetti(-6 + i * 4, 0.2, DOORZ - 6, ['#e6dccb', '#d4bb8e', '#fcf8f1'], 6, undefined, 2);
          list.forEach((f, i) => {
            pose(f, false);
            f.lean = 0;
            f.hopV = 2.2 + (i % 2) * 0.6;
          });
        }
      }
    }
  ];

  /** everybody who is at the beard already, in their order */
  const row = () => {
    const l = [I.up];
    if (P.had.koningin) l.push(queen);
    if (P.had.ridders) l.push(...I.M.snails.knights);
    if (P.had.nar) l.push(I.M.mattress.jester);
    if (P.had.spook) l.push(I.M.washing.ghost);
    return l;
  };
  const spots = () => {
    const S1 = I.SLOT,
      x = n => I.place(0)[0] + n,
      z = I.place(0)[1],
      l = P.had.koning ? [[I.up, x(S1.koning), z]] : [];
    if (P.had.koningin) l.push([queen, x(S1.koningin), z - 0.02]);
    if (P.had.ridders) I.M.snails.knights.forEach((f, i) => l.push([f, x(S1.ridders + i), z - i * 0.02]));
    if (P.had.nar) l.push([I.M.mattress.jester, x(S1.nar), z]);
    if (P.had.spook) l.push([I.M.washing.ghost, x(S1.spook), z]);
    return l;
  };
  /** who is still missing, as the king thinks of them: the queen, the knights, the jester, the ghost */
  const miss = () => {
    const i = FRIENDS.slice(1).findIndex(f => !P.had[f]);
    if (i < 0) return;
    said = 0;
    I.who.show(4, I.up, I.up.H * 0.98, 1, i);
  };

  /** they take hold with whoever is there. Not all of them yet: a little further than last time, and flop */
  const tryIt = () => {
    if (K.film() || I.stage !== 'tuin' || busy) return;
    const z = K.sis(),
      n = row().length,
      all = FRIENDS.every(f => P.had[f]);
    if (S.riding()) return void S.walkThen(5, -2.6, tryIt);
    if (all) return void together();
    const x0 = I.place(0)[0],
      zz = I.place(0)[1],
      list = [...row(), princess, z, girl, uni];
    tries++;
    K.play({ rate: 1.5 }, [
      [null, (dt, t, first) => {
        if (first) K.look(1.6, -7.6, { span: 27, tall: 18, rise: 0.33, ly: 0.9, dof: 0 });
        return [K.go(princess, x0 + I.SLOT.prinses, zz, dt, 3), K.go(z, x0 + I.SLOT.zus, zz, dt, 3.4), K.go(girl, x0 + I.SLOT.girl, zz, dt, 3.4), K.go(uni, x0 + I.SLOT.uni, zz, dt, 3.4)].every(Boolean);
      }],
      trial(list, 0.1 + 0.055 * n, 3.4),
      [1.4, (dt, t, first) => first && (sfx.giggle(), K.look(1.6, -4, { span: 16, tall: 11, rise: 0.2, ly: 0.9, dof: 0.4 }))]
    ], () => {
      slack = 1;
      K.lineUp([z, uni]);
      miss();
    });
  };

  /* ---------------- all of them ---------------- */
  const together = () => {
    const z = K.sis(),
      mouse = I.M.mattress.mouse,
      [x0, zz] = I.place(0),
      list = [...row(), princess, z, girl, uni];
    busy = true;
    let om = 0;
    K.play({ rate: 1.4 }, [
      [null, (dt, t, first) => {
        if (first) {
          K.look(2.6, -4.4, { span: 17, tall: 12, rise: 0.2, ly: 0.9, dof: 0.3 });
          P.had.koningin && spots().forEach(([f, x, zz2]) => K.put(f, x, zz2));
        }
        return [K.go(princess, x0 + I.SLOT.prinses, zz, dt, 3), K.go(z, x0 + I.SLOT.zus, zz, dt, 3.4), K.go(girl, x0 + I.SLOT.girl, zz, dt, 3.4), K.go(uni, x0 + I.SLOT.uni, zz, dt, 3.4)].every(Boolean);
      }],
      // the whole row, from the first to the last
      [2.6, (dt, t, first) => {
        if (first) sfx.drum?.() ?? sfx.clap?.();
        hold(list, 0.3);
      }]
    ], heaving);
    /** every tap is one heave of all of them */
    function heaving() {
      let n = 0,
        want = 0,
        have = 0,
        pullK = 0,
        wait = 0;
      const toy = {
        rate: 1.4,
        look: [1.8, -6.6],
        shot: { span: 26, tall: 18, rise: 0.27, ly: 1.4, fy: 0, fx: 1, fz: 1, lag: 1, yaw: 0, dof: 0, range: 3 },
        touch() {
          this.heave();
          return true;
        },
        heave() {
          if (want >= 0.62 || pullK > 0.45) return;
          n++;
          wait = 0;
          want = Math.min(0.62, want + 0.125);
          pullK = 1;
          sfx.thud?.(0.6);
          sfx.door(n % 2 > 0);
        },
        step(dt, q) {
          uni.busy = true;
          if (q?.act) this.heave();
          wait += dt;
          if (wait > 4.5) this.heave();
          pullK = Math.max(0, pullK - dt * 1.3);
          have += (want - have) * Math.min(1, dt * 2.4);
          L.house.set(FLAT - have - Math.sin(K.time() * 31) * 0.0018 * Math.min(1, have * 5));
          hold(list, 0.45 + 0.55 * Math.sin(Math.min(1, pullK * 1.2) * Math.PI * 0.5));
          const k = have / 0.62;
          this.shot = { ...this.shot, span: mix(26, 33, k), ly: mix(1.4, 3.6, k), rise: mix(0.27, 0.2, k) };
          if (want >= 0.62 && have > 0.6) hangs();
        }
      };
      S.play(toy);
    }
    /** it hangs. Nobody can any more */
    function hangs() {
      const tremble = (dt, k = 1) => {
        hold(list, k);
        for (const [i, f] of list.entries()) f.lean += Math.sin(K.time() * 23 + i) * 0.018;
        L.house.set(FLAT - 0.62 + Math.sin(K.time() * 27) * 0.006);
        slack = 0;
      };
      S.stopPlay();
      om = 0;
      const last = x0 + I.SLOT.uni + 1.25;
      K.play({ rate: 1.6, clearAir: true }, [
        [3, (dt, t, first) => {
          tremble(dt);
          if (first) K.look(1, -6, { span: 30, tall: 20, rise: 0.22, ly: 3, dof: 0 });
          if (K.every(0.8, t, dt, first)) sfx.door(true);
        }],
        // somebody small wakes up from all that creaking
        [null, (dt, t, first) => {
          tremble(dt);
          if (first) {
            mouse.g.visible = true;
            mouse.floatY = undefined;
            mouse.show = 0;
            K.put(mouse, last + 6.5, zz + 0.1);
            K.look(last - 0.6, zz, { span: 10, tall: 8, rise: 0.17, ly: 0.5, dof: 0.5 });
          }
          return K.go(mouse, last, zz + 0.05, dt, 1.25);
        }],
        [1.8, (dt, t, first) => {
          tremble(dt);
          if (first) {
            K.stand(mouse, null, -1);
            sfx.yawn?.() ?? sfx.sigh();
          }
          mouse.lean = -0.22 * soft(0.9, 1.5, t);
        }],
        // pik. One little paw
        [0.9, (dt, t, first) => {
          tremble(dt);
          if (first) sfx.note(1320);
        }],
        [null, (dt, t, first) => {
          if (first) {
            K.look(0.6, -7, { span: 40, tall: 26, rise: 0.17, ly: 7.4, dof: 0 });
            K.film().rate = 3;
            sfx.whoosh();
            sfx.cheer?.();
            om = -0.35;
          }
          hold(list, 1);
          om -= dt * 1.5;
          L.house.set(Math.max(0, L.house.lean + om * dt));
          list.forEach((f, i) => (f.x += dt * 0.9));
          mouse.x += dt * 0.9;
          return L.house.lean <= 0;
        }],
        [2.6, (dt, t, first) => {
          if (first) {
            L.house.set(0);
            L.house.up();
            me.tied = false;
            B.draw([]);
            sfx.boom();
            sfx.rumble?.(1);
            for (let i = 0; i < 7; i++) confetti(-7.5 + i * 2.5, 0.3, DOORZ + 0.6, ['#e6dccb', '#d4bb8e', '#fcf8f1'], 9, undefined, 3);
            // over they go, one after the other
            list.forEach((f, i) => {
              pose(f, false);
              f.lean = 0;
              setTimeout(() => {
                f.hopV = 3.4;
                sfx.pop();
              }, i * 90);
            });
          }
          // (it sways once, forward and back)
          L.house.set(0.03 * Math.exp(-t * 2.2) * Math.abs(Math.sin(t * 7)));
          list.forEach((f, i) => (f.lean = -1.35 * soft(i * 0.09, i * 0.09 + 0.3, t) * soft(2.5, 2, t)));
        }],
        [2.4, (dt, t, first) => {
          if (first) {
            L.house.set(0);
            list.forEach(f => (f.lean = 0));
            sfx.giggle();
            sfx.cheer?.();
          }
          if (K.every(0.7, t, dt, first)) list.forEach((f, i) => (f.hopV = 1.8 + (i % 3) * 0.4));
        }],
        // and then it grows: storey upon storey, the great tower, through the clouds
        [7.2, (dt, t, first) => {
          if (first) {
            sfx.rumble?.(1);
            [princess, z, girl].forEach(f => K.stand(f, 'back'));
          }
          const k = soft(0.3, 5.2, t);
          I.L.grow(k);
          K.look(0.6, -7, { span: mix(40, 46, k), tall: 26, rise: mix(0.17, -0.06, k), ly: mix(7.4, 21, k), dof: 0 });
          if (t < 5 && K.every(0.62, t, dt, first)) sfx.thud(0.8);
          if (K.at(5.2, t, dt)) {
            sfx.chime();
            confetti(2.7, 30, DOORZ + 0.4, ['#f2c65c', '#fbf5ea', '#c9bbea'], 26, S.starGeo, 4);
          }
        }],
        [2.2, (dt, t, first) => first && I.tower.show(2.1, uni, uni.H)],
        // the door of the castle: open
        [3, (dt, t, first) => {
          if (first) {
            K.look(1.6, DOORZ + 4, { span: 16.5, tall: 11, rise: 0.17, ly: 1.5, dof: 0.2 });
            K.film().rate = 1.8;
          }
          if (K.at(1.1, t, dt)) {
            L.openDoor(true);
            I.M.flag?.hoist();
            sfx.door(true);
            confetti(0, 2, DOORZ + 0.4, ['#f2c65c', '#fbf5ea'], 10, S.starGeo, 1.6);
          }
        }]
      ], () => {
        busy = false;
        reach('staat');
        list.forEach(f => (f.lean = 0));
        K.buttons(false);
        K.lineUp([z, uni]);
        I.to('staat');
      });
    }
  };

  /** once the castle stands: who waits where, clear of the door; null: goes in */
  const posts = () => [
      [I.up, -6.2, -6.8],
      [queen, -8.6, -4.6],
      [I.M.snails.knights[0], -2.7, DOORZ + 1.5],
      [I.M.snails.knights[1], 2.7, DOORZ + 1.5],
      [I.M.washing.ghost, 9.6, -6.9],
      [princess, null],
      [I.M.mattress.jester, null]
    ],
    enter = () => {
      if (busy) return;
      busy = true;
      sfx.door(true);
      chapter(S, 'zaal');
    };
  S.tap(L.doorway, () => I.stage === 'staat' && S.walkThen(0, DOORZ + 1.5, enter));
  const me = {
    tied: false,
    runner: null,
    tip: () => [TIP[0], DOORZ - TIP[1]],
    /** the puppies carry it */
    carry(list) {
      carried = list;
    },
    rope,
    trial,
    row,
    tryIt,
    miss,
    settle() {
      for (const [f, x, zz] of spots()) if (f !== I.up || P.had.koning) K.put(f, x, zz);
      if (I.P.at === 'staat') for (const [f, x, z] of posts()) x === null ? (f.g.visible = false) : K.put(f, x, z);
      if (I.P.at === 'staat' || I.P.at === 'feest') {
        me.tied = false;
        L.grow(1);
        L.openDoor(true);
      }
    },
    shots: [[-12, -8.6, 14, 1.6, { name: 'hof', span: 20, tall: 12, rise: 0.3, ly: 0.7, ahead: 0.7 }]],
    info: () => ({ tied: me.tied, tries, row: row().length, idle: +idle.toFixed(1) }),
    step(dt) {
      if (I.stage === 'staat') {
        if (S.playing()) return;
        // (up the steps and in at the door)
        if (girl.z < DOORZ + 2 && Math.abs(girl.x) < 1.3) enter();
        // the others step aside, out of the way of the door; the princess and the jester go in, ahead of her
        for (const [f, x, z] of posts()) {
          if (!f.g.visible) continue;
          if (x === null) {
            f.way ??= [[0.5, DOORZ + 1.9], [0.1, DOORZ + 0.5]];
            if (!f.way.length) f.g.visible = false;
            else if (K.go(f, ...f.way[0], dt, 2.6)) f.way.shift();
          } else if (Math.hypot(f.x - x, f.z - z) > 0.1) K.go(f, x, z, dt, 2.4);
          else K.stand(f, null, x < 0 ? 1 : -1);
        }
        return;
      }
      if (!['om', 'tuin'].includes(I.stage) || K.film()) return;
      // they stand there with the beard in their hands and look round for the others
      for (const [f, x, z] of spots()) {
        if (f.parade) continue;
        if (Math.hypot(f.x - x, f.z - z) > 0.1) K.go(f, x, z, dt, 2.8);
        else if (f.goes) K.stand(f, null, -1);
      }
      if (I.stage !== 'tuin') return;
      const d = Math.hypot(girl.x - 2, girl.z + 4.3);
      idle = d < 8 && !S.flying() ? idle + dt : 0;
      said += dt;
      if (FRIENDS.every(f => P.had[f])) {
        // all there: as soon as she comes to the beard they start
        if (d < 7.5 && !S.riding() && !S.playing() && idle > 1.2) together();
      } else if (d < 8 && said > 16 && !S.riding()) miss();
    }
  };
  void slab;
  void blob;
  void paper;
  void whiteEdge;
  void THREE;
  void E;
  void TALL;
  void TRY;
  return me;
}
