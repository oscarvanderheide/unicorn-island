// More to do on the beach (Oscar: "theres nothing to do on the beach. let us dig holes. use a vlieger. there should be more
// people"; "with the sea lion ... let us kick a ball towards him and he kicks it back to us"):
//   the spade        a tap: she picks it up. With it in her hands, wherever she stops on the sand she digs a hole: a heap of
//                    sand beside it, and now and then something in it (a shell, a starfish). Where the red cross is drawn
//                    in the sand there is a treasure chest, once: in it lie flippers and a snorkel (the story: with them she dives for
//                    the boat's oars under the pier), and coins. A tap on her puts the spade down
//   the seal's ball  a beach ball on the pier's head. Kicked towards the seal on its rock, it flies to him: he catches it on
//                    his nose, balances it, and heads it back to her
//   the ice cream    the ice cream man at his cart: a tap and he scoops her a cone. A tap on her and she eats it; a tap on
//                    her unicorn and it gets it
//   the lifeguard    on her tall chair: a tap and she looks out through her binoculars, then waves and blows her whistle
//   the sunbather    on her towel with a book: a tap and she peeks over it; another while she peeks and she sits up and waves
import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';
import { C, S, P, piece, ink } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { THINGS } from './things.js';
import { CARDS3 } from './cards3.js';
import { ball } from './dog.js';
import { gift, SNORKEL } from './gear.js';

const SAND_D = '#c9a46a',
  SAND_H = '#ecd3a0';

/** the big beach spade, a paper card (Oscar, 2026-11-30: "the shovel itself is also small ... the shovel should stand out a bit
 *  more"): a red T-handle, a yellow shaft, a wide sunny blade with a white rim. It stands upright, blade down */
const SPADE = {
  w: 120,
  h: 300,
  frames: 1,
  size: 0.95,
  thing: true,
  draw(g) {
    piece(g, '#D9534F', C(26, 26, 94, 26, 13), 0.6);
    piece(g, '#D9534F', C(60, 26, 60, 64, 11), 0.6); // the red T-grip
    piece(g, '#F2C65C', C(60, 56, 60, 200, 9), 0.6);
    ink(g, '#E2B04A', C(64, 70, 64, 196, 3)); // the shaft
    const blade = S([
      [22, 196],
      [98, 196],
      [106, 250],
      [60, 292],
      [14, 250]
    ]);
    piece(g, '#F6A23C', blade);
    ink(
      g,
      '#E98B2E',
      S([
        [60, 204],
        [94, 206],
        [98, 248],
        [60, 284]
      ])
    );
    piece(
      g,
      '#D9534F',
      round(
        [
          [48, 186],
          [72, 186],
          [72, 206],
          [48, 206]
        ],
        4
      ),
      0.5
    ); // the collar
  }
};
const round = (pts, r) =>
  S(
    pts.flatMap((p, i) => {
      const n = pts.length,
        to = q => {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            k = Math.min(r, l / 2) / l;
          return [p[0] + dx * k, p[1] + dy * k];
        };
      return [to(pts[(i + n - 1) % n]), p, to(pts[(i + 1) % n])];
    })
  );

/** the spade, the holes, and the treasure under the cross. `sandOk(x, z)`: open sand where a hole may be (the set's measure);
 *  `y`: the sand's height. (Oscar, 2026-11-30: "the whole interaction with the shovel is weird ... shovelling should have a
 *  better mechanic"; and on putting it down: "by clicking on the shovel itself? so clicking on ground it digs then"):
 *    the spade     stands upright in the sand by the sandcastle, a sparkle now and then until she has had it. A tap: she
 *                  picks it up
 *    holding it    a tap on open sand: she walks there and digs one scoop, sand flying. The same spot again: deeper (three
 *                  scoops make a hole as deep as it goes). The stick and the arrows walk without digging. In a deep hole
 *                  now and then something: a crab that scuttles off, a lost sock, a coin. The tide fills the holes in again
 *    the cross     the first scoop there throws up sand, the second shows the top of a chest, the third pops it out
 *    putting down  a tap on her (or on the spade in her hands): she sticks it upright in the sand where she stands. Off the
 *                  beach it is back by the sandcastle the next time (the beach is built again) */
export function digging(S, x, z, y, cross, sandOk) {
  const { girl, sfx } = S,
    me = {},
    spade = S.figure('schep', SPADE);
  spade.thing = true;
  let at = S.at([x, z]),
    held = false,
    digs = 0,
    found = [],
    dig = null,
    treasure = false,
    used = false,
    glint = 0;
  const holes = [],
    present = gift(S, 'duikbril-schat', SNORKEL),
    [ox, oz] = S.at([0, 0]);
  // the cross: two strips of red paper laid in the sand
  const X = new THREE.Group();
  {
    const [cx, cz] = S.at(cross);
    X.position.set(cross[0], y + 0.02, cross[1]);
    X.userData.live = true;
    S.root.add(X);
    for (const a of [0.75, -0.75]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.16), paper('#d9534f'));
      m.rotation.y = a;
      m.receiveShadow = true;
      X.add(m);
    }
    X.userData.at = [cx, cz];
  }
  const down = () => {
    held = false;
    dig = null;
    girl.poseName = null;
    at = [girl.x + girl.face * 0.4, girl.z + 0.12];
    sfx.thud();
    S.confetti(at[0], y + 0.1, at[1], [SAND_H, '#e2c58a'], 6, undefined, 1.2);
  };
  spade.onTap = () => {
    if (S.playing()) return;
    if (held) {
      S.hands.free(me);
      down();
      return;
    }
    S.walkThen(
      at[0] - 0.35,
      at[1] + 0.1,
      () => {
        S.hands.take(me, down);
        held = true;
        used = true;
        girl.face = 1;
        sfx.hop();
      },
      0.9
    );
  };
  // a hole: a ring of darker sand, the pit getting deeper and darker with each scoop, the heap beside it growing
  const hole = (wx, wz) => {
    const g = new THREE.Group();
    g.position.set(wx - ox, y, wz - oz);
    g.userData.live = true;
    S.root.add(g);
    g.add(
      slab(
        circlePts(0.34, 900 + digs, 16).map(([a, b]) => [a * 1.2, b * 0.8]),
        0.012,
        0.012,
        paper(SAND_D),
        whiteEdge
      )
    );
    const pit = slab(
      circlePts(0.22, 950 + digs, 14).map(([a, b]) => [a * 1.2, b * 0.8]),
      0.02,
      0.008,
      paper('#a9844f'),
      paper('#a9844f')
    );
    g.add(pit);
    const heap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), paper(SAND_H));
    heap.scale.set(1.2, 0.55, 0.8);
    heap.position.set(0.58, 0, -0.05);
    heap.castShadow = heap.receiveShadow = true;
    g.add(heap);
    const o = { g, pit, heap, x: wx, z: wz, deep: 0, age: 0 };
    holes.push(o);
    if (holes.length > 9) {
      const q = holes.shift();
      S.root.remove(q.g);
    }
    return o;
  };
  const shape = o => {
    const k = o.deep;
    o.pit.scale.setScalar(0.6 + k * 0.25);
    o.heap.scale.set(0.7 + k * 0.3, 0.3 + k * 0.25, 0.5 + k * 0.2);
    o.g.scale.setScalar(0.85 + k * 0.1);
  };
  // the treasure chest: under the cross, showing a little more with each scoop
  const chestG = new THREE.Group();
  chestG.visible = false;
  chestG.userData.live = true;
  S.root.add(chestG);
  {
    const box = (w, h, d, c, px, py, pz, to = chestG) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c));
      m.position.set(px, py, pz);
      m.castShadow = true;
      to.add(m);
      return m;
    };
    box(0.5, 0.26, 0.32, '#b9875a', 0, 0.13, 0);
    for (const sx of [-0.18, 0.18]) box(0.05, 0.28, 0.34, '#f2c65c', sx, 0.14, 0);
    const lid = new THREE.Group();
    lid.position.set(0, 0.26, -0.16);
    chestG.add(lid);
    box(0.52, 0.1, 0.34, '#9a6e47', 0, 0.05, 0.16, lid);
    chestG.userData.lid = lid;
  }
  let chestT = -1;
  const openChest = ([wx, wz]) => {
    chestT = 0;
    sfx.hello();
    S.confetti(wx, y + 0.6, wz, ['#f2c65c', '#fbf5ea', SAND_H], 18, S.starGeo, 2.2);
    setTimeout(() => {
      if (held) {
        S.hands.free(me);
        down();
      }
      if (!S.gear.snorkel)
        present([wx, y + 0.4, wz], () => {
          S.gear.snorkel = true;
          S.coins.reward('snorkel', girl.x, girl.y + 1.1, girl.z);
          S.coins.earn(wx, y + 0.6, wz, 3);
        });
      else S.coins.earn(wx, y + 0.6, wz, 5);
    }, 1300);
  };
  // one scoop in the hole at (wx, wz): she has walked up to it and faces it
  const scoop = o => {
    o.deep = Math.min(3, o.deep + 1);
    o.age = 0;
    shape(o);
    digs++;
    sfx.thud();
    S.confetti(o.x, y + 0.35, o.z, [SAND_H, '#f7ecd0', '#e2c58a'], 10 + o.deep * 4, undefined, 1.8 + o.deep * 0.3);
    const [cx, cz] = X.userData.at;
    if (!treasure && Math.hypot(o.x - cx, o.z - cz) < 1.0) {
      // under the cross
      chestG.position.set(o.x - ox, y - 0.34 + o.deep * 0.06, o.z - oz);
      chestG.visible = o.deep >= 2;
      X.visible = o.deep < 2;
      if (o.deep === 2) {
        sfx.click();
        S.confetti(o.x, y + 0.3, o.z, ['#f2c65c', '#fbf5ea'], 6, S.starGeo, 1.4);
      } // clonk: there is something down there!
      if (o.deep === 3) {
        treasure = true;
        found.push('schat');
        S.coins.had('schat', true);
        openChest([o.x, o.z]);
      }
      return;
    }
    if (o.deep < 3) return;
    const r = Math.random(); // a deep hole: now and then something in it
    if (r < 0.3) {
      found.push('krab');
      popUp('krab', o);
    } else if (r < 0.45) {
      found.push('sok');
      popUp('sok', o);
    } else if (r < 0.6) {
      found.push('munt');
      S.coins.earn(o.x, y + 0.3, o.z, 1);
    }
  };
  // what comes up out of a hole: a crab that scuttles off sideways, or a lost sock that lies there (a tap: it hops)
  const crab = S.figure('schep-krab', ANIMALS2.krab),
    sock = S.figure('schep-sok', THINGS.sok);
  let up = null;
  for (const f of [crab, sock]) {
    f.g.visible = false;
    f.thing = true;
  }
  sock.g.scale.setScalar(1.6);
  sock.onTap = () => {
    sock.hopV = 2;
    sfx.boing ? sfx.boing() : sfx.hop();
  };
  crab.act = tick => crab.setFrame(up && up.f === crab ? Math.floor(tick / 3) % 3 : 0);
  const popUp = (kind, o) => {
    const f = kind === 'krab' ? crab : sock;
    f.g.visible = true;
    f.x = o.x;
    f.z = o.z + 0.05;
    f.floatY = f.y = y;
    f.hopV = 3;
    up = { f, t: 0, dir: Math.random() < 0.5 ? -1 : 1 };
    kind === 'krab' ? sfx.peep() : sfx.boing();
  };
  // a tap on open sand while she holds it: walk there and dig (the stage asks every set first: S.groundTap)
  S.groundTap((wx, wz) => {
    if (!held || S.playing() || dig) return false;
    const lx = wx - ox,
      lz = wz - oz;
    if (!sandOk(lx, lz)) return false;
    let o = holes.find(q => Math.hypot(q.x - wx, q.z - wz) < 0.45);
    const side = girl.x < wx ? -1 : 1,
      standX = (o ? o.x : wx) + side * 0.55,
      standZ = (o ? o.z : wz) + 0.08;
    S.walkThen(
      standX,
      standZ,
      () => {
        if (!held) return;
        if (!o) o = hole(wx, wz);
        girl.face = -side;
        dig = { o, t: 0 };
      },
      0.25
    );
    return true;
  });
  return {
    state: () => ({
      held,
      digs,
      found,
      treasure,
      holes: holes.length,
      deep: holes.map(o => o.deep),
      at,
      cross: X.userData.at,
      spade: [spade.x, spade.z],
      digging: !!dig
    }),
    step({ dt, time }) {
      if (!treasure && S.gear.snorkel) {
        treasure = true;
        X.visible = false;
      } // (the snorkel is hers already: no cross)
      if (held && !S.playing()) {
        const h = S.hand();
        if (!dig) girl.poseName = 'hold';
        spade.x = h.x + girl.face * 0.05;
        spade.z = h.z + 0.04;
        spade.floatY = spade.y = h.y - 0.55;
        spade.face = girl.face;
        spade.lean = -girl.face * 0.35;
        if (dig) {
          dig.t += dt;
          const k = dig.t;
          girl.poseName = Math.floor(k / 0.2) % 2 ? 'up' : 'hold';
          spade.lean = girl.face * (Math.floor(k / 0.2) % 2 ? -0.2 : -0.9);
          if (Math.floor(k / 0.2) !== Math.floor((k - dt) / 0.2))
            S.confetti(dig.o.x, y + 0.2, dig.o.z, [SAND_H, '#e2c58a'], 3, undefined, 1.4);
          if (k > 0.8) {
            const o = dig.o;
            dig = null;
            girl.poseName = 'hold';
            scoop(o);
          }
        }
      } else if (!held) {
        spade.x = at[0];
        spade.z = at[1];
        spade.floatY = spade.y = y - 0.16;
        spade.lean = 0.08;
        spade.face = 1; // (upright, its blade pushed into the sand)
        if (!used) {
          glint -= dt;
          if (glint <= 0) {
            glint = 1.6;
            S.confetti(at[0], y + spade.H * 0.85, at[1] + 0.05, ['#fff3c4', '#f2c65c', '#fbf5ea'], 4, S.starGeo, 1.2);
          }
        }
      }
      // the tide fills the holes in again, slowly
      for (const o of [...holes]) {
        o.age += dt;
        if (o.age > 40) {
          const k = Math.max(0, 1 - (o.age - 40) / 4);
          o.g.scale.setScalar(k * (0.85 + o.deep * 0.1));
          if (k <= 0) {
            S.root.remove(o.g);
            holes.splice(holes.indexOf(o), 1);
          }
        }
      }
      if (chestT >= 0) {
        chestT += dt;
        chestG.position.y = Math.min(y, chestG.position.y + dt * 0.8);
        chestG.userData.lid.rotation.x = -Math.min(1, Math.max(0, (chestT - 0.6) / 0.4)) * 1.8;
        if (chestT > 30) {
          chestT = -1;
          chestG.visible = false;
        }
      }
      if (up) {
        up.t += dt;
        if (up.f === crab) {
          if (up.t > 0.6) {
            crab.x += up.dir * dt * 1.4;
            crab.face = up.dir;
          }
          if (up.t > 3.4) {
            crab.g.visible = false;
            up = null;
          }
        } else if (up.t > 25) {
          sock.g.visible = false;
          up = null;
        }
      }
    }
  };
}

/** the seal's ball: a beach ball at `ballAt` (the set's measure, height `y`), and the seal it is kicked to */
export function sealBall(S, theSeal, ballAt, y) {
  const { girl, sfx } = S,
    b = ball(S, ballAt[0], y, ballAt[1], undefined, 'strandbal'),
    sf = theSeal.f;
  let kicks = b.kicks,
    mode = null,
    t = 0,
    from = null,
    to = null,
    catches = 0,
    H0 = y;
  const own = sf.act;
  sf.act = tick => {
    if (mode === 'fly' || mode === 'hold') sf.setFrame(mode === 'hold' ? 2 : 0);
    else if (mode === 'back') sf.setFrame(1);
    else own(tick);
  };
  const nose = () => [sf.x + sf.face * sf.W * 0.3, sf.z + 0.05, (sf.y || 0) + sf.H * 0.95];
  return {
    ball: b,
    state: () => ({ mode, catches, kicks: b.kicks, at: [b.x, b.z] }),
    step({ dt }) {
      if (!mode) {
        b.step(dt);
        if (b.kicks !== kicks) {
          kicks = b.kicks;
          const [nx, nz] = nose(),
            dx = nx - b.x,
            dz = nz - b.z,
            d = Math.hypot(dx, dz),
            v = Math.hypot(b.vx, b.vz) || 1;
          if (d < 7 && (b.vx * dx + b.vz * dz) / (v * d) > 0.55) {
            mode = 'fly';
            t = 0;
            from = [b.x, b.z, b.lift + H0];
            sfx.boing();
          }
        } // towards him: it flies to his nose
        return;
      }
      t += dt;
      const f = b.f;
      if (mode === 'fly' || mode === 'back') {
        const T = mode === 'fly' ? 0.9 : 1.1,
          k = Math.min(1, t / T),
          [nx, nz, ny] = nose();
        if (mode === 'fly') to = [nx, nz, ny];
        const x = from[0] + (to[0] - from[0]) * k,
          z = from[1] + (to[1] - from[1]) * k,
          hy = from[2] + (to[2] - from[2]) * k + Math.sin(k * Math.PI) * 1.4;
        f.x = b.x = x;
        f.z = b.z = z;
        f.floatY = H0;
        f.lift = b.lift = hy - H0;
        f.tilt = b.roll -= dt * 9;
        f.g.visible = true;
        if (k >= 1) {
          if (mode === 'fly') {
            mode = 'hold';
            t = 0;
            catches++;
            sfx.bark();
            S.coins.reward('zeehondbal', nx, ny + 0.6, nz);
          } else {
            mode = null;
            f.floatY = undefined;
            b.lift = 0.05;
            b.vx = b.vy = b.vz = 0;
            sfx.thud();
          }
        }
        return;
      }
      if (mode === 'hold') {
        f.g.visible = false;
        sf.hopV = t < 0.1 ? 1.2 : 0; // (his own drawing has the ball on his nose)
        if (t > 1.5) {
          mode = 'back';
          t = 0;
          f.g.visible = true;
          const [nx, nz, ny] = nose();
          from = [nx, nz, ny];
          to = [girl.x + Math.sign(nx - girl.x) * 0.6, girl.z + 0.1, H0];
          sfx.boing();
          sfx.bark();
        }
      }
    }
  };
}

/** somebody at a cart who gives her something to hold (the ice cream man on the beach, the candy floss lady on the rainbow
 *  island): a tap and she walks up, they make it and hold it out, and it is in her hands. A tap on her and she eats it; a tap
 *  on her unicorn and it gets it. `fr`: their frames { rest, make, give, wave } */
export function vendor(S, who, item, x, z, fr) {
  const { girl, sfx, uni } = S,
    f = S.figure(who, CARDS3[who]),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  S.solid({ x: x + 0.5, z, r: 0.7 });
  const it = S.figure(item, CARDS3[item]);
  it.thing = true;
  it.g.visible = false;
  const me = {};
  let mode = null,
    t = 0,
    held = false,
    given = 0,
    eaten = 0;
  const eat = () => {
    held = false;
    it.g.visible = false;
    eaten++;
    girl.poseName = null;
    girl.hopV = 2;
    sfx.chime();
    S.confetti(girl.x, girl.y + 1.1, girl.z, ['#f4a6c4', '#9ed9cf', '#fbf5ea'], 12, S.starGeo, 2);
  };
  S.offer(to => {
    if (!held || to !== uni) return null;
    held = false;
    it.g.visible = false;
    S.hands.free(me);
    girl.poseName = null;
    uni.hopV = 3;
    sfx.neigh();
    S.confetti(uni.x, (uni.y || 0) + 1, uni.z, ['#f4a6c4', '#9ed9cf', '#f8dde4'], 12, undefined, 2.2);
    return item;
  });
  f.onTap = () => {
    if (S.playing() || mode || held) return;
    S.walkThen(
      wx + 1.4,
      wz + 0.9,
      () => {
        girl.face = -1;
        girl.view = 'side';
        mode = 'make';
        t = 0;
        sfx.click();
      },
      0.8
    );
  };
  f.act = () => f.setFrame(fr[mode || 'rest']);
  /** something takes it out of her hands (the gull on the beach: feathers.js): it is gone, and true if she had one */
  const steal = () => {
    if (!held) return false;
    held = false;
    it.g.visible = false;
    S.hands.free(me);
    girl.poseName = null;
    return true;
  };
  return {
    f,
    steal,
    state: () => ({ mode, held, given, eaten, frame: f.frame }),
    step({ dt }) {
      if (mode) {
        t += dt;
        if (mode === 'make' && t > 1.1) {
          mode = 'give';
          t = 0;
          sfx.peep();
        } else if (mode === 'give' && t > 0.6) {
          mode = 'wave';
          t = 0;
          held = true;
          given++;
          S.hands.take(me, eat);
          sfx.hop();
        } else if (mode === 'wave' && t > 1.4) mode = null;
      }
      if (held) {
        if (!S.playing()) {
          girl.poseName = 'hold';
          const h = S.hand();
          it.x = h.x + girl.face * 0.04;
          it.z = h.z + 0.05;
          it.floatY = it.y = h.y - 0.15;
          it.face = girl.face;
          it.g.visible = true;
        } else it.g.visible = false;
      }
    }
  };
}
/** the ice cream man at his cart (`x`, `z`: where he stands, the set's measure) */
export const iceCream = (S, x, z) => vendor(S, 'ijsverkoper', 'ijsje', x, z, { rest: 0, make: 1, give: 2, wave: 3 });

/** the lifeguard on her tall chair, looking out to sea */
export function lifeguard(S, x, z) {
  const { sfx } = S,
    f = S.figure('badmeester', CARDS3.badmeester),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  S.solid({ x, z, r: 0.5 });
  let t = -1,
    looks = 0;
  f.onTap = () => {
    if (t >= 0) return;
    t = 0;
    looks++;
  };
  f.act = () => f.setFrame(t < 0 ? 0 : t < 1.8 ? 1 : 2);
  return {
    f,
    state: () => ({ looks, frame: f.frame }),
    step({ dt }) {
      if (t < 0) return;
      const was = t;
      t += dt;
      if (was < 1.8 && t >= 1.8) {
        sfx.note(1568);
        setTimeout(() => sfx.note(1568), 180);
        f.hopV = 1.2;
      }
      if (t > 3.4) t = -1;
    }
  };
}

/** the sunbather on her towel with her book */
export function sunbather(S, x, z) {
  const { sfx } = S,
    f = S.figure('zonnebader', CARDS3.zonnebader),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = -1;
  S.solid({ x, z, r: 0.55 });
  let mode = null,
    t = 0,
    peeks = 0,
    waves = 0;
  f.onTap = () => {
    if (mode === 'peek' && t > 0.3) {
      mode = 'wave';
      t = 0;
      waves++;
      sfx.hello();
    } else if (!mode) {
      mode = 'peek';
      t = 0;
      peeks++;
      sfx.peep();
    }
  };
  f.act = () => f.setFrame(mode === 'peek' ? 1 : mode === 'wave' ? 2 : 0);
  return {
    f,
    state: () => ({ mode, peeks, waves, frame: f.frame }),
    step({ dt }) {
      if (!mode) return;
      t += dt;
      if (mode === 'peek' && t > 2.2) mode = null;
      if (mode === 'wave' && t > 2.4) mode = null;
    }
  };
}
