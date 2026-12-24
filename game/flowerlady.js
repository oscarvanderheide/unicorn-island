// The flower lady of the village's market garden. Oscar, 2026-12-22: "I think there should be a flower lady. So who will
// sort of hint at you giving her flowers, and then she will make a bouquet. And then, a sort of hint that we can decorate a
// house with it would be nice. So the lady that's now next to the cart with the basket, she could be the flower lady
// instead. And she needs to be in a different position, like near the flower or the flower area maybe. The cart, you know
// what? Get rid of the cart."
//   she stands    in front of the bed of flowers to pick, right of where the lane ends, and holds an open cone of wrapping
//                 paper. No basket and no pails (Oscar, 2026-12-23: "the flower lady should not have the basket ... right
//                 now flower lady is very confusing"): what she is making is in her hands, and one can see what it still lacks
//   thoughts      only when somebody does something with her (Oscar, 2026-12-23: "flower lady should only show the thinking
//                 bubble when interacting with her"). A tap: she thinks of a bouquet of three flowers
//   a flower      the cone is empty at first. A flower given to her flies over into it. With three she ties a ribbon round
//                 it, and the bouquet goes over into the girl's hands, in under a second
//   the hint      as the girl has it, she thinks of a house with bare window boxes, and of the same house with flowers in
//                 them. Five seconds later she has a new empty cone
//   window boxes  under the windows of the four houses on the square hang boxes with only leaves in them. While the girl has
//                 a bouquet, those of the houses near her stir by turns: the box hops and its leaves reach up. Nothing goes
//                 in by itself. A tap on a house, a window or a box: she walks up to it and throws the three flowers into
//                 one box (the tapped one if it is still open, else the next). Given to a neighbour they fly into one of
//                 theirs. The first bouquet in a box pays three coins. Kept in S.gear.tuin.boxes, by house and box
//   a new petal   with each bouquet there is a new petal on the flower table (S.gear.tuin.shapes); it shows there by itself
//                 the next time (it used to whirl over to the greenhouse: one thing too many to understand about her)
import { THREE, paper } from './kit.js';
import { PEOPLE3 } from './people3.js';
import { bubbleOver } from './bubble.js';
import { kidPoints } from './kids.js';
import { gripOf } from './props.js';
import { holdOf, posy, flowersIn, drawPosy } from './cardfield.js';
import { flowerFrom, headOf, paperOf, PETALS, FIRST } from './ownflower.js';
import { SKIN } from './people2.js';
import { piece, ink, line, E, P, S as SM, U } from './cut.js';

const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** a card on material pair m, w by h, standing on its foot (or about its middle) */
const flat = (m, w, h, foot = true) => {
  const q = new THREE.Mesh(
    foot ? new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0) : new THREE.PlaneGeometry(w, h),
    m.mat
  );
  q.castShadow = true;
  q.customDepthMaterial = m.depth;
  q.userData.live = true;
  return q;
};
const MANY = 3; // (flowers in a bouquet)
const PAY = 3; // (coins, the first time a window box gets a bouquet)
const BACK = 1.9; // (how far before the doorstep she stands to throw them)
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const P3 = new THREE.Vector3();

/** her thoughts, two little stories: frame 0 a flower, 1 that flower in a bouquet; frame 2 a house with bare window
 *  boxes, 3 the same house with flowers in them and a heart */
const blossom = (g, x, y, k, col, heart) => {
  const at = Array.from({ length: 6 }, (_, i) => (i / 6) * 6.283 + 0.3);
  piece(g, col, U(...at.map(a => E(x + Math.cos(a) * 17 * k, y + Math.sin(a) * 17 * k, 13 * k, 13 * k))));
  ink(g, heart, E(x, y, 10 * k, 10 * k));
};
const THINKS = {
  w: 220,
  h: 190,
  frames: 4,
  draw(g, f) {
    if (f === 0) {
      line(g, '#86A466', 9, [
        [110, 70],
        [110, 182]
      ]);
      for (const m of [-1, 1])
        piece(
          g,
          '#86A466',
          SM([
            [110, 158],
            [110 + m * 20, 132],
            [110 + m * 46, 126],
            [110 + m * 30, 150]
          ]),
          0.5
        );
      blossom(g, 110, 62, 1.7, '#F4A6C4', '#F2C65C');
      return;
    }
    if (f === 1) {
      const F = [
        [62, 66, '#F2C65C', '#A9713F'],
        [158, 66, '#BBA6EA', '#F2C65C'],
        [110, 44, '#F4A6C4', '#F2C65C']
      ];
      for (const [x, y] of F)
        line(g, '#86A466', 6, [
          [x, y],
          [110, 130]
        ]);
      for (const [x, y, c, h] of F) blossom(g, x, y, 1.12, c, h);
      piece(
        g,
        '#E9D9B8',
        P([
          [62, 98],
          [158, 98],
          [117, 180],
          [103, 180]
        ])
      );
      ink(
        g,
        '#D8574F',
        P([
          [89, 142],
          [131, 142],
          [126, 153],
          [94, 153]
        ])
      );
      return;
    }
    // (a house as on the square, with a stepped gable and shutters: with an orange pointed roof it was her shed)
    piece(
      g,
      '#DDB0B4',
      P([
        [40, 184],
        [40, 78],
        [62, 78],
        [62, 54],
        [84, 54],
        [84, 30],
        [136, 30],
        [136, 54],
        [158, 54],
        [158, 78],
        [180, 78],
        [180, 184]
      ])
    );
    for (const x of [53, 103, 117, 167])
      piece(
        g,
        '#6FA08F',
        P([
          [x - 7, 96],
          [x + 7, 96],
          [x + 7, 134],
          [x - 7, 134]
        ]),
        0.4
      );
    for (const x of [78, 142]) {
      piece(
        g,
        '#9CC7DA',
        P([
          [x - 17, 98],
          [x + 17, 98],
          [x + 17, 132],
          [x - 17, 132]
        ]),
        0.5
      );
      piece(
        g,
        '#FCF8F1',
        P([
          [x - 25, 142],
          [x + 25, 142],
          [x + 22, 157],
          [x - 22, 157]
        ]),
        0.5
      );
      // (one bouquet fills one box)
      if (f === 2 || x > 110) continue;
      blossom(g, x - 15, 136, 0.48, '#F4A6C4', '#F2C65C');
      blossom(g, x + 15, 136, 0.48, '#BBA6EA', '#F2C65C');
      blossom(g, x, 131, 0.52, '#F2C65C', '#A9713F');
    }
    if (f === 2) return;
    piece(
      g,
      '#E98F8F',
      U(
        E(102, 56, 9, 9),
        E(118, 56, 9, 9),
        P([
          [94, 60],
          [126, 60],
          [110, 77]
        ])
      ),
      0.5
    );
  }
};

const WANT = [1],
  HOUSE = [2, 3],
  BEAT = 1.7; // (how long each picture of a thought stays)

/** o: { at: [x, z] where she stands, y: the ground, bunch: the island's bouquet, houses, skip, thanks, mail(key): a letter
 *  in the girl's hands goes to that house, caller(): the postman } */
export function flowerLady(S, o) {
  const { girl, sfx } = S,
    { bunch, y } = o;

  /* ---------------- flowers on their way: out of one hand into another, or into a window box ---------------- */
  const flights = [];
  /** card `m` on its way for `secs`, after `wait`; then done(). at(e): where it is on the way, e from 0 to 1 ([x, y, z] in
   *  the world, and how it is turned: yaw, or as the camera sees it, and tilt). size: how big it is at the end */
  const fly = (m, at, { secs = 0.8, wait = 0, size = 1, start, done }) => {
    m.userData.live = true;
    m.visible = false;
    S.root.add(m);
    flights.push({ m, at, secs, size, start, done, t: -wait });
  };
  const flying = dt => {
    const [ox, oz] = S.at([0, 0]),
      [cx, cz] = S.camAt();
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.t += dt;
      if (f.t < 0) continue;
      if (f.start) f.start();
      f.start = null;
      const u = Math.min(1, f.t / f.secs),
        e = u * u * (3 - 2 * u),
        [x, h, z, yaw = null, tilt = 0] = f.at(e),
        cam = Math.atan2(cx - x, cz - z) * 0.85;
      f.m.visible = true;
      f.m.position.set(x - ox, h, z - oz);
      // (it ends turned exactly as what it becomes: no jump when that takes its place)
      f.m.rotation.set(0, yaw === null ? cam : cam + (yaw - cam) * e, tilt);
      f.m.scale.setScalar(1 + (f.size - 1) * e);
      if (u < 1) continue;
      flights.splice(i, 1);
      f.m.removeFromParent();
      f.m.geometry.dispose();
      f.done();
    }
  };
  /** from a over to b() in an arc `high` above the straight line */
  const arc = (a, b, high) => e => {
    const q = b();
    return [0, 1, 2].map(k => a[k] + (q[k] - a[k]) * e + (k === 1 ? Math.sin(e * Math.PI) * high : 0));
  };
  const herHand = () => {
    const h = S.hand();
    return [h.x, h.y, h.z + 0.1];
  };

  /* ---------------- she, and the cone of paper in her hands ---------------- */
  const [kx, kz] = S.at(o.at),
    keeper = S.figure('plukster', PEOPLE3.plukster);
  Object.assign(keeper, { x: kx, z: kz, y, face: -1 });
  S.solid({ x: o.at[0], z: o.at[1], r: 0.26, of: ['plukster'] });
  let given = [],
    mode = 'wait', // wait | take (a flower is on its way) | tie | offer | hand (the bouquet is on its way) | rest
    t = 0,
    glad = 0,
    ties = 0,
    handed = 0,
    asked = 0,
    filled = 0,
    stirs = 0,
    whole = null,
    // (the thought she is having: its pictures, and how long it shows)
    story = null,
    told = 0,
    reach = 0;
  const thinks = bubbleOver(S, 'denkt-boeket', THINKS, 0, 1.3, 'pick');
  const cone = new THREE.Group(),
    HIGH = 0.8, // (the cone with its flowers)
    HELD = 0.13; // (how far up it her hand is)
  cone.userData.live = true;
  S.root.add(cone);
  const coneCard = (list, tied) =>
    flat(
      paperOf((tied ? 'bos|' : 'open|') + posy(list), { w: 300, h: 330, draw: g => drawPosy(g, list, tied) }),
      (HIGH * 300) / 330,
      HIGH
    );
  // (her thumb over the paper)
  const thumb = flat(
    paperOf('plukhand', { w: 40, h: 40, draw: g => piece(g, SKIN.brown[0], E(20, 20, 11, 10)) }),
    0.17,
    0.17,
    false
  );
  thumb.position.set(0, HELD, 0.012);
  let inCone = null;
  const show = tied => {
    if (inCone) {
      inCone.removeFromParent();
      inCone.geometry.dispose();
    }
    cone.add((inCone = coneCard(given, tied)), thumb);
    S.tap(inCone, () => cone.userData.tapped());
  };
  const conePos = () => [
    kx + keeper.face * (0.24 + reach * 0.03),
    y + 0.29 + reach * 0.05 + (keeper.hop || 0),
    kz + 0.06
  ];
  const place = () => {
    const [ox, oz] = S.at([0, 0]),
      [cx, cz] = S.camAt(),
      [x, h, z] = conePos();
    cone.position.set(x - ox, h, z - oz);
    cone.rotation.y = Math.atan2(cx - kx, cz - kz) * 0.85;
    cone.rotation.z = -keeper.face * 0.1;
  };
  keeper.act = () => keeper.setFrame(glad > 0 ? 1 : 0);
  const think = (pics, times) => {
    story = pics;
    told = 0;
    thinks.show(BEAT * pics.length * times, keeper, null, 1, pics[0]);
  };
  const ask = () => {
    asked++;
    keeper.hopV = 1.6;
    think(WANT, 2);
  };
  const handCard = (kind, v, h) => {
    const D = holdOf(kind);
    if (!D) return null;
    const own = flowerFrom(kind) || flowersIn(kind);
    return flat(
      own ? paperOf('hand|' + kind, D) : paperOf('hand|' + kind + '|' + v, { w: D.w, h: D.h, draw: c => D.draw(c, v) }),
      (h * D.w) / D.h,
      h
    );
  };
  /** a flower's height in the cone, and how far up it its foot stands (as drawPosy draws it, cardfield.js) */
  const inPaperSize = kind => {
    const D = holdOf(kind),
      q = Math.min(200 / Math.max(D.w, 130), 285 / D.h),
      px = HIGH / 330;
    return { h: D.h * q * px, foot: (30 + Math.max(0, 205 - D.h * q)) * px };
  };
  /** `from`: { at, h, tilt } the flower as it was in the girl's hand (props.js) */
  const put = (list, from = null) => {
    if (mode !== 'wait' || !list.length) return false;
    const more = list.slice(0, MANY - given.length);
    mode = 'take';
    thinks.hide();
    glad = 2;
    more.forEach(([kind, v], i) => {
      // (as big as it was in her hand, and smaller all the way over into the paper)
      const end = inPaperSize(kind),
        start = (from && from.h) || 0.6,
        over = arc(
          (from && from.at) || herHand(),
          () => conePos().map((q, k) => q + [0, end.foot, -0.02][k]),
          0.45
        ),
        tilt = (from && from.tilt) || 0;
      fly(handCard(kind, v, start), e => [...over(e), null, tilt * (1 - e)], {
        wait: i * 0.5,
        secs: 1,
        size: end.h / start,
        done() {
          given = [...given, [kind, v]];
          show(false);
          cone.scale.setScalar(1.18);
          keeper.hopV = 1.8;
          sfx.pop();
          sfx.rustle();
          if (i < more.length - 1) return;
          mode = given.length >= MANY ? 'tie' : 'wait';
          t = 0;
        }
      });
    });
    return true;
  };
  keeper.onGift = kind => {
    if (kind !== 'bloem') return false;
    const q = S.shared.gave,
      list = whole || (q ? [[q.kind, q.v || 0]] : []);
    // (a single one comes straight out of her hand)
    const from = !whole && q;
    whole = null;
    return put(list, from);
  };
  const inPaper = kind => {
    const D = holdOf(kind),
      m = paperOf('hand|' + kind, D);
    return {
      kind,
      v: 0,
      card(big) {
        const h = D.size * big,
          w = (h * D.w) / D.h,
          q = new THREE.Group();
        q.add(flat(m, w, h));
        Object.assign(q.userData, { h, w, card: true });
        return q;
      }
    };
  };
  /** the bouquet over to the girl, who stands beside her */
  const hand = () => {
    if (mode !== 'offer') return;
    mode = 'hand';
    const kind = posy(given);
    S.faceTo(kx, kz);
    glad = 3;
    // (she holds out her hands first, `behave` keeps them out; then it hops over in a low arc and stops in her fist just
    //  as she will hold it: props.js inFist)
    girl.poseName = 'hold';
    const LEAN = 0.5,
      BIG = holdOf(kind).size * 1.15,
      grip = gripOf((BIG * 300) / 330, BIG),
      away = arc(
        conePos(),
        () => {
          const { w, h, W, H } = girl,
            [px, py] = kidPoints(girl.kid, girl.view, 'hold', 0).hand;
          girl.g.updateMatrixWorld(true);
          const q = girl.point([px - ((Math.sin(LEAN) * grip) / W) * w, py + ((Math.cos(LEAN) * grip) / H) * h], 0.02);
          return [q.x, q.y, q.z];
        },
        0.22
      );
    let shed = 0;
    fly(
      coneCard(given, true),
      e => {
        const [x, h, z] = away(e);
        if (e * 6 > shed + 1) {
          shed++;
          S.confetti(x, h + 0.5, z, ['#f4a6c4', '#f2c65c', '#fcf8f1'], 3, undefined, 0.8);
        }
        return [x, h, z, null, -girl.face * LEAN * e + keeper.face * -0.1 * (1 - e)];
      },
      {
        wait: 0.35,
        secs: 0.9,
        size: BIG / HIGH,
        // (till then it stays in the lady's hands)
        start: () => (cone.visible = false),
        done() {
          handed++;
          bunch.add(girl.x, girl.y || y, girl.z, inPaper(kind), { there: true });
          sfx.chime();
          const n = (S.gear.tuin && S.gear.tuin.shapes) || 0;
          if (n < PETALS.length - FIRST) {
            S.gear.tuin = { ...(S.gear.tuin || {}), shapes: n + 1 };
            S.save();
          }
          mode = 'rest';
          t = 0;
          // the hint: what it is for
          think(HOUSE, 2);
        }
      }
    );
  };
  const come = () => S.walkThen(kx + keeper.face * 0.95, kz + 0.3, hand, 0.7);
  const tapped = () => {
    if (S.playing()) return;
    if (mode === 'offer') return void come();
    if (mode === 'wait') return void ask();
    keeper.hopV = 1.6;
    if (mode === 'rest') think(HOUSE, 2);
  };
  keeper.onTap = tapped;
  cone.userData.tapped = () => {
    if (!S.give(keeper)) tapped();
  };
  show(false);
  place();

  /* ---------------- the window boxes on the square ---------------- */
  const boxes = {};
  const headFor = (kind, v) => {
    if (flowerFrom(kind)) return [paperOf('kop|' + kind, headOf(kind), 1.4), 0.34, 0.34];
    const D = holdOf(kind);
    if (!D) return null;
    const h = 0.42;
    return [paperOf('hand|' + kind + '|' + v, { w: D.w, h: D.h, draw: q => D.draw(q, v) }), (h * D.w) / D.h, h];
  };
  for (const [key, hh] of Object.entries(o.houses)) {
    const list = [];
    S.root.updateMatrixWorld(true);
    for (const w of hh.wins) {
      if (w.h < 0.4 || (o.skip[key] || []).includes(hh.wins.indexOf(w))) continue;
      const b = new THREE.Group(),
        green = new THREE.Group(),
        [ux, uz] = hh.out,
        // (where somebody leans out, her arms lie across it: that box is deeper, and its flowers stand before her arms)
        lady = hh.leaves(w.i).length > 0,
        // (deep enough that the flowers stand clear of a shutter folded back beside them: the post office's low windows)
        deep = lady ? 0.28 : 0.19,
        off = 0.16 + deep / 2;
      b.position.set(w.at[0] + ux * off, w.at[1] - w.h / 2 - 0.13, w.at[2] + uz * off);
      b.rotation.y = Math.atan2(ux, uz);
      const trough = mesh(new THREE.BoxGeometry(w.w + 0.1, 0.13, deep), '#f6efe2');
      b.add(trough);
      for (let i = 0; i < 6; i++) {
        const l = mesh(new THREE.CircleGeometry(0.055 + (i % 3) * 0.012, 7), i % 2 ? '#7f9d5e' : '#93b071', {
          side: THREE.DoubleSide
        });
        l.position.set(-w.w / 2 + 0.02 + ((w.w - 0.04) * i) / 5, (i % 2) * 0.02, 0.03);
        green.add(l);
      }
      green.position.set(0, 0.075, deep / 2 - 0.07);
      green.userData.live = b.userData.live = trough.userData.live = true;
      b.add(green);
      const live = new THREE.Group();
      live.userData.live = true;
      // (in the window somebody looks out of they stay small, or they hide her face)
      const low = new THREE.Group();
      if (lady) low.scale.setScalar(0.62);
      low.position.set(0, lady ? 0.04 : 0, deep / 2 - 0.07);
      low.add(live);
      b.add(low);
      S.root.add(b);
      const e = { w, b, green, live, now: null, t: 9, stir: 9, dip: 9, y: b.position.y };
      S.tap(b, () => {
        if ((o.mail && o.mail(key)) || toHouse(key, e)) return;
        e.stir = 0;
        sfx.rustle();
      });
      list.push(e);
    }
    boxes[key] = { list, hh };
  }
  const away = m => {
    m.removeFromParent();
    m.geometry.dispose();
  };
  /** one box's flowers, at most three. `keep`: the ones that stood there stay for now, each as `old` of the one that takes
   *  its place. Gives the new cards */
  const plant = (e, flowers, pop, keep) => {
    e.now = flowers;
    const old = [...e.live.children],
      put = [],
      n = flowers ? Math.min(MANY, flowers.length) : 0;
    old.splice(keep ? n : 0).forEach(away);
    e.t = pop ? 0 : 9;
    for (let i = 0; i < n; i++) {
      const [kind, v] = flowers[i],
        H = headFor(kind, v);
      if (!H) continue;
      const own = !!flowerFrom(kind),
        m = flat(H[0], H[1], H[2], !own);
      // (inside the box, behind its front board and its leaves: a hair further out their stems stuck out before the wood)
      m.position.set((i - (n - 1) / 2) * (e.w.w / MANY) * 1.05, own ? 0.17 + (i % 2) * 0.05 : 0.02, i * 0.012 - 0.02);
      m.userData.old = old[i];
      e.live.add(m);
      put.push(m);
    }
    return put;
  };
  /** the flowers saved for box i of a house (an older save has one list for the whole house) */
  const saved = (b, i) => (Array.isArray(b) ? b : b && b[i]) || null;
  let seen;
  const load = () => {
    seen = S.gear.tuin;
    const b = (seen && seen.boxes) || {};
    for (const [key, q] of Object.entries(boxes))
      q.list.forEach((e, i) => {
        if (e.now !== saved(b[key], i)) plant(e, saved(b[key], i), false);
      });
  };
  /** a box without a whole bouquet in it */
  const open = e => !e.now || e.now.length < MANY;
  /** the one box of a house that the flowers go into: the one tapped, if it is still open; else an empty one; else the tapped one */
  const boxFor = (key, tapped) => {
    const { list } = boxes[key];
    if (tapped && open(tapped)) return tapped;
    return list.find(e => !e.now) || list.find(open) || tapped || list[0];
  };
  /** flowers into one window box of house `key` (`at`, or the next open one). `from()` ([x, y, z] in the world): they fly
   *  there from it, one after another; gone(): the last has left, then(): the last is in. Without `from` (tests) every box
   *  of the house has them at once */
  const fill = (key, flowers, from, then, gone, thrown, at) => {
    if (!boxes[key]) return false;
    filled++;
    const { hh, list } = boxes[key],
      [ux, uz] = hh.out,
      into = from ? [at || boxFor(key)] : list,
      kept = (S.gear.tuin && S.gear.tuin.boxes) || {},
      now = Object.fromEntries(list.map((e, i) => [i, saved(kept[key], i)]).filter(([, v]) => v));
    // (the first bouquet in a box is paid for, once)
    let pay = false;
    if (from && flowers.length >= MANY) pay = !S.coins.had(`bak-${key}-${list.indexOf(into[0])}`, true);
    const all = into.flatMap(e => {
      now[list.indexOf(e)] = flowers;
      return plant(e, flowers, !from, !!from).map(m => ({ e, m }));
    });
    if (from) {
      all.forEach(({ e, m }, n) => {
        m.visible = false;
        const c = new THREE.Mesh(m.geometry.clone(), m.material);
        c.castShadow = true;
        c.customDepthMaterial = m.customDepthMaterial;
        // Thrown up out of the hands, clear of the wall, the shutters and whoever stands at the door; then from above down into
        // the box, behind its front board. (Straight across it went through the house's parts.)
        let a = null;
        const way = k => {
          m.getWorldPosition(P3);
          const b = [P3.x, P3.y, P3.z],
            // (from the wall itself, a neighbour's gift, first well away from it)
            near = Math.max(0, 1 - ((a[0] - b[0]) * ux + (a[2] - b[2]) * uz)),
            p1 = [
              a[0] + (b[0] - a[0]) * 0.3 + ux * near,
              Math.max(a[1], b[1]) + 0.9,
              a[2] + (b[2] - a[2]) * 0.3 + uz * near
            ],
            p2 = [b[0] + ux * 0.35, b[1] + 0.75, b[2] + uz * 0.35],
            j = 1 - k;
          return [0, 1, 2].map(
            q => j * j * j * a[q] + 3 * j * j * k * p1[q] + 3 * j * k * k * p2[q] + k * k * k * b[q]
          );
        };
        fly(c, k => [...way(k), Math.atan2(ux, uz), Math.sin(k * Math.PI * 2) * 0.2], {
          wait: 0.2 + n * 0.28,
          secs: 1.4,
          size: e.live.parent.scale.x,
          start() {
            a = from();
            if (thrown && n % 3 === 0) girl.hopV = 1.5;
            if (n === all.length - 1 && gone) gone();
          },
          done() {
            m.visible = true;
            if (m.userData.old) away(m.userData.old);
            m.userData.old = null;
            e.dip = 0;
            sfx.pop();
            sfx.note && sfx.note(NOTES[n % NOTES.length]);
            if (n !== all.length - 1) return;
            if (pay) {
              m.getWorldPosition(P3);
              S.coins.earn(P3.x, P3.y + 0.2, P3.z, PAY);
            }
            if (then) then();
          }
        });
      });
    }
    S.gear.tuin = { ...(S.gear.tuin || {}), boxes: { ...kept, [key]: now } };
    seen = S.gear.tuin;
    S.save();
    if (!from) sfx.chime();
    return true;
  };
  const LIVES = { oma: 'oma', muzikant: 'muzikant', postbode: 'post', 'raam-raam': 'raam', 'raam-raam-armen': 'raam' };
  S.shared.bunchTo = (who, flowers) => {
    // (a whole bunch back to her: she ties it anew)
    if (who === keeper) whole = flowers;
    const key = LIVES[who.name];
    if (key) fill(key, flowers, () => [who.x, (who.y || 0) + 0.7, who.z + 0.15]);
  };
  /** a tap on house `key` with a flower or a bunch in her hand: she brings it to the door. True when it was for that */
  const toHouse = (key, tapped) => {
    if (!bunch.holds() || !boxes[key] || S.playing()) return false;
    if (flights.length) return true;
    const { hh, list } = boxes[key];
    const into = boxFor(key, tapped),
      low = list.reduce((a, b) => (b.y < a.y ? b : a)).w.at;
    let [dx, dz] = hh.doorAt;
    const [ux, uz] = hh.out;
    // (she stays a few steps back and throws them from there: Oscar, 2026-12-23, "we now move like very very close to it")
    dx += ux * BACK;
    dz += uz * BACK;
    // (somebody at the door, the postman on his round: she stands to the side of him without the low window, or she hides him)
    const him = o.caller();
    if (him && him.g.visible && Math.hypot(him.x - hh.doorAt[0], him.z - hh.doorAt[1]) < 1) {
      const side = Math.sign((low[0] - dx) * uz - (low[2] - dz) * ux) || 1;
      dx -= uz * side * 0.95;
      dz += ux * side * 0.95;
    }
    S.walkThen(
      dx,
      dz,
      () => {
        const f = bunch.holds();
        if (!f || flights.length) return;
        // (side on, so the bouquet is seen in her hands)
        S.faceTo(into.w.at[0], into.w.at[2]);
        throwing = true;
        fill(
          key,
          flowersIn(f.kind) || [[f.kind, f.v || 0]],
          herHand,
          () => {
            sfx.chime();
            if (o.thanks) o.thanks(key);
          },
          // (the paper stays in her hand until the last flower is out of it)
          () => bunch.holds() === f && bunch.takeOut(),
          true,
          into
        );
      },
      0.7
    );
    return true;
  };

  /* ---------------- the hint at a house: its bare boxes stir while she has a bouquet ---------------- */
  /** her unicorn steps out from between her and us while she throws (it had come up behind her and hid her) */
  let throwing = false;
  const aside = dt => {
    const { uni } = S;
    if (!throwing) return;
    if (!flights.length || S.playing() || uni.away || uni.busy) {
      throwing = uni.strolling = false;
      return;
    }
    const [cx, cz] = S.camAt(),
      far = Math.hypot(cx - girl.x, cz - girl.z) || 1,
      fx = (cx - girl.x) / far,
      fz = (cz - girl.z) / far,
      dx = uni.x - girl.x,
      dz = uni.z - girl.z,
      near = dx * fx + dz * fz,
      side = dx * fz - dz * fx,
      to = Math.abs(side) > 0.3 ? Math.sign(side) : -girl.face;
    uni.stay = 2;
    uni.strolling = near > 0 && near < 2.5 && side * to < 1;
    if (!uni.strolling) return;
    uni.x += fz * to * dt * 2;
    uni.z -= fx * to * dt * 2;
    uni.face = to;
  };
  let stir = 1;
  const hintHouse = dt => {
    const f = !S.playing() && bunch.holds();
    if (!f || !flowersIn(f.kind) || flights.length) {
      stir = 1;
      return;
    }
    stir -= dt;
    if (stir > 0) return;
    const near = Object.values(boxes)
        .map(q => ({ q, d: Math.hypot(q.hh.doorAt[0] - girl.x, q.hh.doorAt[1] - girl.z) }))
        .filter(({ d }) => d < 9)
        .sort((a, b) => a.d - b.d),
      bare = near.filter(({ q }) => q.list.some(open)),
      list = bare.length ? bare : near;
    stir = 1.5;
    if (!list.length) return;
    // (the nearest first, then the next, by turns)
    const { q } = list[stirs++ % Math.min(3, list.length)];
    (bare.length ? q.list.filter(open) : q.list).forEach((e, k) => (e.stir = -k * 0.14));
    sfx.rustle();
  };

  /* ---------------- what she does ---------------- */
  const behave = dt => {
    t += dt;
    if (mode === 'hand' && !S.playing()) girl.poseName = 'hold';
    const dx = girl.x - kx,
      d = Math.hypot(dx, girl.z - kz),
      f = bunch.holds(),
      flower = f && !flowersIn(f.kind) ? f : null;
    // (she looks at the girl)
    if (d < 7 && Math.abs(dx) > 0.35 && mode !== 'take' && mode !== 'hand') keeper.face = dx < 0 ? -1 : 1;
    // (and holds the cone up to a flower, or the bouquet out)
    const want = mode === 'offer' || mode === 'take' || (mode === 'wait' && flower && d < 5) ? 1 : 0;
    reach += (want - reach) * Math.min(1, dt * 5);
    if (mode === 'tie') {
      if (t < 0.7) return;
      show(true);
      cone.scale.setScalar(1.25);
      ties++;
      glad = 2.4;
      keeper.hopV = 2.4;
      sfx.chime();
      const [x, h, z] = conePos();
      S.confetti(x, h + 0.6, z + 0.1, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#fcf8f1'], 14, undefined, 2);
      mode = 'offer';
      t = 0;
    } else if (mode === 'offer') {
      // (from behind her, or before her, the girl comes round to her side first: there both are seen)
      if (t > 1.2 && d < 2.4 && !S.playing() && !girl.walking) {
        t = 0;
        if (Math.abs(dx) > 0.6 && Math.abs(girl.z - kz) < 0.8) hand();
        else come();
      }
    } else if (mode === 'rest' && t > 5) {
      // (a new sheet of paper)
      given = [];
      show(false);
      cone.visible = true;
      cone.scale.setScalar(0.3);
      sfx.rustle();
      mode = 'wait';
      t = 0;
    }
  };

  return {
    toHouse,
    fill,
    give: (kind, v = 0) => put(flowersIn(kind) || [[kind, v]]),
    take: tapped,
    /** (tests) a bouquet of `list` straight into the girl's hands */
    hold: list => bunch.add(girl.x, girl.y || y, girl.z, inPaper(posy(list)), { there: true }),
    ask,
    state: () => ({
      mode,
      asked,
      given: given.length,
      ties,
      handed,
      filled,
      stirs,
      // (where each house's first box hangs)
      hangs: Object.fromEntries(
        Object.entries(boxes).map(([k, q]) => [k, q.list[0].b.getWorldPosition(new THREE.Vector3()).toArray()])
      ),
      flying: flights.length,
      thinking: thinks.on(),
      shapes: (S.gear.tuin && S.gear.tuin.shapes) || 0,
      // (how many of each house's boxes have flowers, and how many it has)
      boxes: Object.fromEntries(Object.entries(boxes).map(([k, q]) => [k, q.list.filter(e => e.now).length])),
      places: Object.fromEntries(Object.entries(boxes).map(([k, q]) => [k, q.list.length]))
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      glad = Math.max(0, glad - dt);
      thinks.step(dt);
      if (S.gear.tuin !== seen) load();
      behave(dt);
      if (thinks.on() && story) {
        told += dt;
        const fr = story[Math.floor(told / BEAT) % story.length];
        if (thinks.fig.frame !== fr) thinks.fig.setFrame(fr);
      }
      place();
      hintHouse(dt);
      flying(dt);
      aside(dt);
      cone.scale.setScalar(cone.scale.x + (1 - cone.scale.x) * Math.min(1, dt * 7));
      for (const q of Object.values(boxes))
        for (const e of q.list) {
          // (a hop, and its leaves reach up)
          if (e.stir < 1) {
            e.stir += dt;
            const u = Math.max(0, Math.min(1, e.stir)),
              up = Math.sin(u * Math.PI);
            e.b.position.y = e.y + Math.abs(Math.sin(u * Math.PI * 2)) * 0.09 * (1 - u);
            e.b.rotation.z = Math.sin(u * Math.PI * 4) * 0.09 * (1 - u);
            e.green.scale.set(1 + 0.25 * up, 1 + 1.5 * up, 1);
          }
          // (one more in it: the box gives a little)
          if (e.dip < 0.3) {
            e.dip += dt;
            e.b.position.y = e.y - Math.sin(Math.min(1, e.dip / 0.3) * Math.PI) * 0.035;
          }
          if (e.t < 1) {
            e.t += dt;
            const u = Math.max(0, Math.min(1, e.t / 0.5));
            e.live.scale.setScalar(Math.max(0.001, u + 0.3 * Math.sin(u * Math.PI)));
          }
        }
    }
  };
}
