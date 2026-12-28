// By boat to the castle (docs/islands/regenboog-fair-plan.md, "By boat to the castle"): they row to mama, and a cliff stands in the
// way. On each other's shoulders: nearly nothing. On the whale's fountain: nearly, and over the edge there is mama. The parrot
// flies over it, as if it were nothing, and back. If only one had wings! He thinks, and has an idea: he teaches them. They flap along, till he laughs a feather loose. The unicorn flaps with that: nothing. So who can fly? The witch.
// Belongs to the sea: voyage.js makes it and calls its step. All in the world's measure.
//   the cliff    only for the boat: folded cards along the castle's shore, up while she rows there, gone otherwise
//   the view     near the castle the camera comes down to the water, so the castle stands before them (`ferry.cine`)
//   the film     `ferry.auto`: { step(dt) => { x, z, a, up, pull, free, after() } }, null when it is over. Where everybody is, is set
//                in `after`, since the boat seats them again every frame. Any tap brings the next step, and each comes by itself too
// Saved: gear.cliff = 'stacked' after the first try; gear.sawMama at the end.
import { THREE, card, paper, whiteEdge, inPoly, WATER_Y } from './kit.js';
import { ORIGIN, kasteelLand } from './lands.js';
import { ANIMALS2 } from './animals2.js';
import { WHALE, whaleFoot, SPOUT } from './whale.js';
import { THINGS } from './things.js';
import { bubbleOver, bubbleOverTwo, THOUGHTS } from './bubble.js';
import { HELI, WITCH_FLYING } from './mamafly.js';
import { MAMA_KEY } from './loststar.js';
import { drawBaby } from './figures.js';
import { drawWing } from './wing.js';
import { mamaSky } from './mamasky.js';
import { come, home, mine } from './sister.js';
import { SEATS } from './boat.js';
import { kidPoints } from './kids.js';
import { E, C, P, piece, ink, line } from './cut.js';

const EDGE = 6.5, // how high the cliff is
  TOP = 7.7, // how high the fountain lifts the boat: over the edge, but two steps away from it
  LOW = 0.55, // where the picture looks with the boat low in it, above the film's lower bar
  FOOT = 2, // the cliff stands this far outside the castle's shore
  STOP = 2.9, // the boat's bow comes no further
  LIE = 4.3, // and here it lies along the cliff
  DROPS = ['#cfeaf0', '#ffffff', '#9fd3e0'],
  GOLD = ['#fff6d0', '#ffe9a8', '#f2c65c'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  // (white paper that stays white on a side turned away from the sun)
  BRIGHT = { extra: { emissive: '#8d8996', emissiveIntensity: 0.6 } },
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k;
/** what she thinks of when she has seen him go over it: herself, with wings that beat, high over the edge */
const WINGED = {
  w: 220,
  h: 184,
  frames: 2,
  size: 0.55,
  film: [0, 1],
  beat: 0.34,
  coat: true,
  draw(g, f) {
    // (a bit of blue sky, so that she and her white wings stand out in the white cloud)
    piece(g, '#8FC3E0', E(110, 92, 106, 82), 0.5);
    // the cliff, as it is here: lilac, with snow over its edge
    g.save();
    g.beginPath();
    E(110, 92, 106, 82)(g);
    g.clip();
    ink(g, '#a99bc8', P([[84, 190], [96, 156], [230, 144], [230, 190]]));
    ink(g, '#f8f4ec', C(98, 157, 230, 145, 8));
    for (let i = 0; i < 6; i++) ink(g, '#f8f4ec', E(106 + i * 22, 163 - i * 2, 11, 9));
    g.restore();
    const y = f ? 1 : -6,
      wing = (dx, under, over) => {
        g.save();
        g.translate(100 + dx, 86 + y);
        g.rotate(f ? -0.55 : 0.7);
        drawWing(g, 0, 0, 60, 1, under, over);
        g.restore();
      };
    // (one wing behind her, one before)
    wing(18, '#A48FD8', '#E4DAF5');
    g.save();
    g.translate(26, 8 + y);
    g.rotate(-0.1);
    g.scale(0.7, 0.7);
    drawBaby(g, 1, false);
    g.restore();
    wing(0, '#BBA6EA', '#FFFDF8');
  }
};
const POSES = ['bootvlap0', 'bootvlap1', 'bootvlap2', 'vlap0', 'vlap1', 'vlap2', 'bootlach', 'bootreik', 'boothoud', 'bootkap', 'bootdenk'];
const BESIDE = 5.4; // the whale's middle lies this far behind the boat's
/** he goes under for a moment at t0 and comes up another way (upright, or lying again): how far up he is; halfway he changes */
const DIP = 0.9,
  dip = (t, t0) => 1 - 0.95 * Math.sin(clamp((t - t0) / DIP) * Math.PI);
/** how far along between a and b is t, eased */
const part = (t, a, b) => ease((t - a) / (b - a));

/* the way on, once they know they want to fly: over the sea to the village's jetty, over the bridge, through the wood to the witch */
const SEA = [
    [151, 19],
    [120, 30],
    [95, 46],
    [74, 62],
    [44, 59],
    [24, 30],
    [13.5, 15]
  ],
  ON = [
    ...SEA,
    [12.3, 12.2],
    // (between the bench by grandma's house and the lantern)
    [10.9, 6.5],
    [10.8, 0],
    [10.2, -6],
    [10.2, -10],
    [10.2, -24],
    // (between the trees as the paths go: the landing glade, the signpost, along to her clearing)
    [8.6, -28.6],
    [5, -34.6],
    [0.8, -38.7],
    [-4.6, -41.8],
    [-13, -42.9],
    [-20.9, -41.4],
    // (so near that she sees them: there her film begins)
    [-25.7, -39.2]
  ],
  // and from the forest's own jetty, if they land there
  WEST = [
    [-26.1, -20.9],
    [-25.4, -22.5],
    [-23.3, -25.1],
    [-21.2, -27.5],
    [-19.5, -30],
    [-21.4, -33.5],
    [-23, -35.3],
    [-24.8, -37.7],
    [-25.7, -39.2]
  ];

export function castleCliff(S, ferry) {
  const { gear, girl, sfx } = S,
    me = {},
    [OX, OZ] = ORIGIN.kasteel,
    RIM = kasteelLand().RIM,
    N = RIM.length;
  // the shore, `off` steps further out (the world's measure)
  const ring = off =>
    RIM.map(([x, z], i) => {
      const [ax, az] = RIM[(i + N - 2) % N],
        [bx, bz] = RIM[(i + 2) % N],
        l = Math.hypot(bx - ax, bz - az) || 1;
      let nx = (bz - az) / l,
        nz = (ax - bx) / l;
      if (inPoly(RIM, x + nx * 0.4, z + nz * 0.4)) ((nx = -nx), (nz = -nz));
      return [OX + x + nx * off, OZ + z + nz * off];
    });
  const WALL = ring(STOP),
    WAY = ring(LIE);
  const nearest = (list, x, z) => {
    let d = 1e9,
      at = 0;
    list.forEach((p, i) => {
      const q = Math.hypot(p[0] - x, p[1] - z);
      if (q < d) ((d = q), (at = i));
    });
    return { d, at };
  };

  /* ---------------- the cliff: tall sheets of card, folded like a screen, leaning over a little at the top ---------------- */
  const cliff = new THREE.Group(),
    tops = [], // (the points along the top of the lowest sheets, where the parrot can sit: [x, y, z, and how high the straight line from end to end is there])
    edge = []; // (and along the cliff's own edge)
  {
    const LILAC = ['#c5b8de', '#b7a9d3', '#cfc3e4', '#bdb1da'],
      MID = ['#b3a5cf', '#ab9dc9', '#b9abd4'],
      DEEP = ['#a497c4', '#9b8fbd'];
    // from the west round the south to the east, up to the island's own mountains
    const line = ring(FOOT)
      .map((p, i) => ({ p, z: RIM[i][1] }))
      .reverse();
    const first = line.findIndex((q, i) => q.z > -4.2 && line[(i + N - 1) % N].z <= -4.2),
      run = [];
    for (let i = 0; i < N; i++) {
      const q = line[(first + i) % N];
      if (q.z <= -4.2) break;
      run.push(q.p);
    }
    const corners = (gap, fold, shift) => {
      const out = [run[0]];
      let s = shift;
      for (let i = 1; i < run.length; i++) {
        const [ax, az] = run[i - 1],
          [bx, bz] = run[i],
          l = Math.hypot(bx - ax, bz - az);
        s += l;
        if (s < gap) continue;
        s -= gap;
        const k = out.length % 2 ? fold : 0;
        out.push([bx - ((bz - az) / l) * k, bz + ((bx - ax) / l) * k]);
      }
      out.push(run.at(-1));
      return out;
    };
    const row = (pts, high, colours, seed, lean, rough = 0.7, extra = null, tops = null) => {
      let was = high + 0.2;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i],
          [bx, bz] = pts[i + 1],
          l = Math.hypot(bx - ax, bz - az);
        if (l < 0.6) continue;
        const h = n => high + (((i * 37 + n * 53 + seed) % 10) / 10 - 0.5) * rough,
          next = h(9),
          sheet = card(
            [
              [-0.25, 0],
              [l + 0.25, 0],
              [l + 0.25, next],
              [l * 0.78, h(1) + 0.1],
              [l * 0.55, h(2) - 0.12],
              [l * 0.3, h(3) + 0.15],
              [-0.25, was]
            ],
            0.12,
            paper(colours[i % colours.length]),
            whiteEdge
          ),
          stand = new THREE.Group();
        const was0 = was;
        was = next;
        for (const [k, y] of [
          [0.3, h(3) + 0.15],
          [0.55, h(2) - 0.12],
          [0.78, h(1) + 0.1]
        ])
          tops?.push([ax + (bx - ax) * k, y - 1, az + (bz - az) * k, was0 + (next - was0) * k - 1]);
        sheet.rotation.x = lean;
        stand.add(sheet);
        extra?.(sheet, l, i, was0, next);
        stand.position.set(ax, 0, az);
        stand.rotation.y = Math.atan2(az - bz, bx - ax);
        cliff.add(stand);
      }
    };
    const SNOW = paper('#f8f4ec', BRIGHT),
      BAND = [paper('#d9cfeb'), paper('#a99bc8')],
      FOAM = paper('#f4faf9', BRIGHT);
    /** a strip of torn paper across a sheet: from height a on the left to b on the right, w wide, its lower edge in scallops or not */
    const strip = (l, a, b, w, mat, deep, seed) => {
      const top = [],
        low = [],
        lobes = Math.max(2, Math.round(l / 0.8)),
        n = lobes * 6;
      for (let i = 0; i <= n; i++) {
        const k = i / n,
          x = -0.25 + (l + 0.5) * k,
          y = a + (b - a) * k,
          q = ((Math.floor(i / 6) * 41 + seed * 17) % 10) / 10;
        if (i % 3 === 0) top.push([x, y + (((i * 7 + seed) % 10) / 10 - 0.5) * 0.08]);
        low.push([x, y - w - deep * (0.45 + q) * Math.sin(((i % 6) / 6) * Math.PI) ** 0.7]);
      }
      return card([...top, ...low.reverse()], 0.05, mat);
    };
    // (the castle's snow hangs over the edge; two bands of other paper run through the sheets, as in a real cliff)
    row(corners(3.1, 0.55, 0), EDGE + 1, LILAC, 3, 0.05, 0.7, (sheet, l, i, a, b) => {
      const cap = strip(l, a + 0.12, b + 0.12, 0.42, SNOW, 0.42, i);
      cap.position.z = 0.12;
      sheet.add(cap);
      if (i % 3 === 1) return;
      const h = 4.6 + ((i * 7) % 5) * 0.22,
        band = strip(l, h, h - 0.35 + ((i * 3) % 4) * 0.2, 0.2 + (i % 2) * 0.12, BAND[i % 2], 0.06, i + 4);
      band.position.z = 0.09;
      sheet.add(band);
    }, edge);
    // (and two lower ones before it, each darker: the foot, where the waves have been)
    row(
      corners(5.2, 0.5, 1.5).map(([x, z]) => [x, z + 0.35]),
      4.2,
      MID,
      11,
      0.03,
      2.6
    );
    row(
      corners(4.3, 0.35, 2).map(([x, z]) => [x, z + 0.8]),
      1.7,
      DEEP,
      7,
      -0.02,
      0.7,
      (sheet, l, i) => {
        // (and foam along its foot)
        const f = strip(l, WATER_Y + 1.14, WATER_Y + 1.14, 0.3, FOAM, 0, i);
        f.position.z = 0.1;
        sheet.add(f);
      },
      tops
    );
    cliff.position.y = -1;
    cliff.visible = false;
    cliff.userData.live = cliff.userData.walkIn = true;
    S.world(cliff);
  }
  const rowed = () => ['in', 'sail', 'dock', 'out'].includes(ferry.state().mode);
  const known = () => gear.fair?.step === 'done';
  ferry.blockers.push((x, z) => cliff.visible && inPoly(WALL, x, z));

  /* ---------------- who comes along ---------------- */
  const whale = S.figure('kliffwalvis', WHALE),
    bird = S.figure('kliffpapegaai', ANIMALS2.papegaai),
    plume = S.figure('kliffveer', THINGS['veer-papegaai']);
  for (const f of [whale, bird, plume]) {
    f.thing = true;
    f.g.visible = false;
  }
  plume.g.scale.setScalar(2.4);
  const sky = mamaSky(S),
    // (the puffs of her thought end at her head, which is at the front of her drawing)
    headOf = {
      get x() {
        return S.uni.x + (S.uni.face || 1) * S.uni.W * 0.3;
      },
      get z() {
        return S.uni.z;
      },
      get y() {
        return S.uni.y || 0;
      },
      get lift() {
        return S.uni.lift || 0;
      }
    },
    mama = bubbleOver(S, 'gedachte-kliffmama', MAMA_KEY, 0, 1.35),
    heli = bubbleOver(S, 'gedachte-kliffheli', HELI, 0, 1.15),
    winged = bubbleOver(S, 'gedachte-kliffvleugels', WINGED, 0, 1.6),
    // (the parrot's head: he is a card made bigger, and the puffs end just over it)
    birdHead = {
      lean: 0,
      get x() {
        return bird.x;
      },
      get z() {
        return bird.z;
      },
      get y() {
        return bird.floatY;
      }
    },
    dotsP = bubbleOver(S, 'gedachte-kliffpuntjes-papegaai', THOUGHTS.dots, 0, 0.9, true),
    dotsA = bubbleOver(S, 'gedachte-kliffpuntjes', THOUGHTS.dots, 0, 0.9, true),
    dotsB = bubbleOver(S, 'gedachte-kliffpuntjes-zus', THOUGHTS.dots, 0, 0.9, true),
    witch = bubbleOver(S, 'gedachte-kliffheks', WITCH_FLYING, 0, 1.25),
    witchBoth = bubbleOverTwo(S, 'gedachte-kliffheks-samen', WITCH_FLYING, 0, 1.25);

  /* ---------------- the fountain: strips of paper under the boat, and a cloud of foam it rests on ---------------- */
  const jet = new THREE.Group(),
    strips = [],
    foam = [];
  {
    const wave = (w, s) => {
      const L = [],
        R = [];
      for (let i = 0; i <= 10; i++) {
        const y = i / 10,
          q = Math.sin(y * 9 + s) * 0.09;
        L.push([-w * (1.25 - 0.35 * y) + q, y]);
        R.unshift([w * (1.25 - 0.35 * y) + q, y]);
      }
      return new THREE.ShapeGeometry(new THREE.Shape([...L, ...R].map(p => new THREE.Vector2(...p))));
    };
    [
      [-0.42, 0.34, '#a9d8e4', -0.12],
      [0.45, 0.32, '#bfe4ec', -0.1],
      [0.02, 0.42, '#d8f0f4', 0],
      [-0.24, 0.17, '#f6fbfa', 0.1],
      [0.3, 0.15, '#f6fbfa', 0.12]
    ].forEach(([x, w, c, z], i) => {
      const m = new THREE.Mesh(wave(w, i * 2.1), paper(c, { side: THREE.DoubleSide, ...BRIGHT }));
      m.position.set(x, 0, z);
      jet.add(m);
      strips.push({ m, x });
    });
    [-1.15, -0.75, -0.3, 0.15, 0.6, 1.05].forEach((x, i) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.34 + (i % 3) * 0.07, 14),
        paper(i % 2 ? '#ffffff' : '#e3f3f6', { side: THREE.DoubleSide, ...BRIGHT })
      );
      m.position.set(x, 0, 0.42 + (i % 2) * 0.05);
      jet.add(m);
      foam.push({ m, x, i });
    });
    jet.visible = false;
    jet.userData.live = jet.userData.walkIn = true;
    S.world(jet);
  }
  const fountain = (x, z, up, time) => {
    jet.visible = up > 0.05;
    if (!jet.visible) return;
    const q = Math.floor(time * 9);
    jet.position.set(x, WATER_Y - 0.1, z);
    strips.forEach(({ m, x: sx }, i) => {
      m.scale.y = up + 0.1;
      m.position.x = sx + Math.sin(q * 1.7 + i * 2) * 0.05;
      m.scale.x = (q + i) % 2 ? 1 : -1;
    });
    for (const { m, x: fx, i } of foam)
      m.position.set(fx + Math.sin(q + i) * 0.05, up - 0.12 + Math.sin(q * 1.3 + i * 1.9) * 0.08, m.position.z);
  };

  /* ---------------- the film ---------------- */
  let ph = null, // which beat, and how long it has been going on
    p = 0,
    was = 0,
    clock = 0,
    tapped = false,
    n = 0, // how high the pile of them is: 1 the unicorn stands up, 2 the girl on her, 3 her sister on top
    since = [0, 0, 0, 0],
    way = null,
    from = null,
    spot = [0, 0],
    up = 0,
    k0 = 0, // how near the view is
    still = 0, // (how long they lie still)
    round = 0, // (how often they have flapped along with the parrot)
    kick = 0, // (a tap while they flap: the boat gets a push)
    perch = [0, 0, 0], // where he sits
    seat = [0, 0, 0],
    looks = 0,
    ahead = -1, // the look ahead to the castle, from the fair: how long it has been going on
    ahead0 = 0,
    sailed = false,
    dry = 0, // (how long she stands about on the fair's jetty)
    night0 = 0, // (was it night when they came)
    aboard = false, // her sister stays in the boat after the idea, till they land
    puffs = 0,
    flap = 0,
    again = false, // (up on his fountain once more, just for the view)
    rest = 0, // (he lies there after the film, waiting for a tap: how far up he is)
    lie = 0, // (how long he lies there already)
    stood = false; // (he stands upright just now)
  const wanted = () => known() && !gear.sawMama && !gear.wings && !!S.uni && !S.uni.away;
  const at = x => was < x && p >= x,
    on = (a, b) => p >= a && p < b;
  const go = name => {
    ph = name;
    p = was = 0;
    tapped = false;
  };
  const splash = (x, z, many = 14, high = 2.6) => {
    sfx.splash();
    S.confetti(x, WATER_Y + 0.25, z, DROPS, many, undefined, high);
  };
  /** puts a figure with its feet at this height, whatever ground it thinks it is on */
  const put = (f, x, y, z, o = {}) => {
    if (!f) return;
    f.x = x;
    f.z = z;
    f.lift = y - (f.y || 0);
    f.lean = 0;
    f.view = 'side';
    Object.assign(f, o);
  };
  const cam = (x, z, o, rate = 1.6) =>
    ferry.cine({
      look: [x, z],
      shot: {
        span: 12,
        tall: 9,
        rise: 0.04,
        riseTall: 0.08,
        ly: 1,
        fy: 0,
        fx: 1,
        fz: 1,
        lag: 1,
        min: 3,
        yaw: 0,
        dof: 0.12,
        range: 9,
        ...o
      },
      rate
    });

  /** the light goes down while they look at mama, and comes up again (whatever hour it was) */
  const evening = k => {
    if (night0 < 0.5) S.sunset(k);
  };

  const begin = () => {
    const b = ferry.boat,
      a = nearest(WAY, b.x, b.z).at,
      // along the south shore, wherever they came to it
      sx = clamp(b.x, OX - 15, OX + 11);
    let e = 0,
      d = 1e9;
    RIM.forEach(([, z], i) => {
      const q = Math.abs(WAY[i][0] - sx);
      if (z > 11 && q < d) ((d = q), (e = i));
    });
    spot = WAY[e];
    // round the corner, if they came to another side of it
    const fwd = (e - a + N) % N,
      dir = fwd <= N / 2 ? 1 : -1,
      steps = Math.min(fwd, N - fwd);
    way = [[b.x, b.z]];
    for (let i = 1; i < steps; i++) way.push(WAY[(a + dir * i + N * 2) % N]);
    way.push(spot);
    let len = 0;
    way = way.map((q, i) => {
      if (i) len += Math.hypot(q[0] - way[i - 1][0], q[1] - way[i - 1][1]);
      return [...q, len];
    });
    from = { x: b.x, z: b.z, a: b.a };
    n = puffs = round = kick = 0;
    up = 0;
    clock = 0;
    aboard = false;
    // the parrot's rock: a high point of the low sheets, to the right of the boat
    const good = ([px, py, pz]) => py - Math.abs(px - spot[0] - 3.8) * 0.5 - Math.max(0, spot[1] - 2.5 - pz) * 0.6;
    perch = tops.reduce((a, q) => (good(q) > good(a) ? q : a)).slice(0, 3);
    // and where he looks over the edge: his feet on its snow (a straight strip, and it leans over a little)
    const top = edge.reduce((a, q) => (Math.abs(q[0] - spot[0] - 1.7) < Math.abs(a[0] - spot[0] - 1.7) ? q : a));
    seat = [top[0], top[3], top[2] + 0.42];
    // (his feather is hers already, from a film that was left halfway: she gets it once more)
    S.feathers.inHair('papegaai', false);
    night0 = S.eve();
    ferry.toy.cinema = true;
    ferry.toy.clearAir = 1;
    sfx.thud();
    S.confetti(b.x + Math.cos(b.a), WATER_Y + 0.2, b.z - Math.sin(b.a), DROPS, 8, undefined, 1.6);
    go(len > 6 ? 'round' : 'foot');
    ferry.auto(film);
  };
  const end = () => {
    // (nor row on to where she tapped before the film)
    S.unsteer();
    ph = null;
    again = stood = false;
    ferry.toy.cinema = false;
    if (night0 < 0.5 && S.eve() > 0.01) S.morning();
    for (const f of [girl, S.uni, S.zus()]) {
      if (!f) continue;
      f.lean = 0;
      f.with = null;
      f.mood = null;
      f.view = 'side';
    }
    if (S.uni) {
      S.uni.strolling = false;
      S.uni.boatPose = null;
    }
    girl.ownMood = false;
    S.feathers.inHair('papegaai', true);
    jet.visible = whale.g.visible = bird.g.visible = plume.g.visible = false;
    sky.set(0, 0, 0);
    winged.hide();
    dotsP.hide();
    return null;
  };

  // what each of them looks like from the seats: only leaning, turning and hopping (the boat has just seated them)
  const FLOOR = WATER_Y + SEATS.floor,
    BENCH = SEATS.bench - 0.01;
  const pile = (b, time) => {
    const u = S.uni,
      z = S.zus(),
      [e1, e2, e3] = [1, 2, 3].map(i => (n >= i ? ease((clock - since[i]) / 0.65) : 0)),
      y0 = FLOOR + up,
      sway = n ? Math.sin(time * 2.1) * 0.03 * n : 0,
      wob = ph === 'wobble' ? Math.sin(p * 9) * 0.05 * (1 + p * 2.6) : 0;
    // the unicorn on her hind legs, her front hooves up against the cliff; before that she tries it, and looks round at them
    const paw = !n && ph === 'try' ? Math.max(0, Math.sin(clamp((p % 1.9) / 0.9) * Math.PI)) * 0.45 : 0,
      turn = mix(paw, 1.12, e1) + (sway + wob) * 0.6,
      hx = 0.33 * u.W,
      ux = mix(b.x + SEATS.uni, b.x + 0.42, e1);
    put(u, ux - hx + hx * Math.cos(turn), mix(WATER_Y + SEATS.floor + up, y0, e1) + hx * Math.sin(turn), b.z + 0.02, {
      lean: turn,
      face: 1
    });
    // (the top of her, as she stands)
    const tx = ux - 0.42,
      ty = y0 + 0.92;
    const arc = (e, h) => Math.sin(e * Math.PI) * h;
    if (e1 > 0 || e2 > 0) {
      const sx = b.x - 0.62; // (the girl makes room for her first)
      put(
        girl,
        mix(mix(b.x + SEATS.girl, sx, e1), tx, e2) + (sway + wob) * 1.2,
        mix(WATER_Y + BENCH, ty, e2) + arc(e2, 0.5) + up,
        b.z + 0.07,
        {
          poseName: e2 > 0.35 ? (e3 > 0.5 ? 'hold' : 'up') : 'boot',
          face: 1,
          lean: -(sway + wob) * 1.2
        }
      );
    }
    if (z && e3 > 0) {
      const g0 = b.x + SEATS.zus;
      put(
        z,
        mix(g0, tx + 0.02, e3) + (sway + wob) * 3.2,
        mix(WATER_Y + BENCH, ty + girl.H * 0.66, e3) + arc(e3, 0.9) + up,
        b.z + 0.12,
        {
          poseName: e3 > 0.3 ? 'up' : 'boot',
          face: 1,
          lean: -(sway + wob) * 2
        }
      );
    }
    u.inBoat = !e1 && !paw;
    u.with = girl;
    if (z) z.with = girl;
  };
  /** all of them down in a heap: the unicorn below, the girl flat on her back over her, her sister on her head on top, legs in the
   *  air (`k`: how far down). And `out`: they scramble back, each to their own seat */
  const tumble = (b, k, out = 0) => {
    const e = ease(out),
      hop = Math.sin(e * Math.PI) * 0.3,
      drop = (f, a, h, seat, pose) =>
        put(
          f,
          mix(mix(b.x + a[0], b.x + h[0], k), b.x + seat[0], e),
          mix(mix(FLOOR + a[1], FLOOR + h[1], k * k) + Math.sin(k * Math.PI) * 0.45 * (1 - e), WATER_Y + seat[1], e) +
            hop,
          b.z + mix(h[3], 0.06, e),
          { lean: mix(h[2] * k, 0, e), poseName: f === S.uni ? null : e > 0.6 ? 'boot' : pose, face: 1 }
        ),
      wag = k >= 1 ? Math.sin(clock * 11) * (1 - e) : 0;
    drop(S.uni, [0.1, 0.3], [-0.42, 0.02, 0.12 + wag * 0.03, 0.02], [SEATS.uni, SEATS.floor]);
    drop(girl, [0, 0.9], [0.55, 0.5, 1.42 + wag * 0.05, 0.12], [SEATS.girl, BENCH], 'up');
    S.uni.inBoat = e > 0.6;
    const z = S.zus();
    if (z) drop(z, [0.1, 1.7], [0.1, 0.62 + z.H, 2.95 + wag * 0.13, 0.2], [SEATS.zus, BENCH], 'up');
  };
  /** heads back, all three: look at that */
  const lookUp = (k = 1) => {
    for (const f of [girl, S.zus(), S.uni]) if (f) f.lean = (f.face || 1) * 0.16 * k;
  };
  const back = () => {
    for (const f of [girl, S.zus(), S.uni]) if (f) f.view = 'back';
  };

  const film = {
    step(dt) {
      was = p;
      p += dt;
      clock += dt;
      const b = ferry.boat,
        u = S.uni,
        z = S.zus(),
        [x, zz] = spot,
        time = clock;
      // (she was called away, or the story jumped on: nothing is lost)
      if (!u || u.away || !ph) return end();
      let after = null,
        shake = 0,
        rock = 0,
        q = { x, z: zz, a: 0, pull: 0, free: true };
      // (`after` runs once the boat has seated them: it shows this moment, also when the next beat has just begun)
      const now = [ph, p, was],
        tap = tapped;
      tapped = false;
      u.strolling = false;

      if (ph === 'glide') {
        // (they are somewhere near: along to him)
        const k = part(p, 0, 1.6);
        let d = -from.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        q = { x: mix(from.x, x, k), z: mix(from.z, zz, k), a: from.a + d * k, pull: 0.5 * (1 - k), free: k >= 1 };
        cam(x - 1, zz, { span: 13.5, ly: 0.8 }, 2);
        // (is he standing up? Then first down, and up again as he lies)
        const lies = !stood || p > DIP / 2;
        whale.setFrame(!lies ? 3 : p > 1 ? 4 : 6);
        whale.floatY = whale.y = WATER_Y + whaleFoot(stood ? dip(p, 0) : 1);
        if (p > 1.7) {
          stood = false;
          go('dive');
        }
      } else if (ph === 'round') {
        // they came to another side: along the foot of the cliff to where the castle is seen best
        const len = way.at(-1)[2],
          T = Math.min(9, len / 4.2),
          s = part(p, 0, T) * len,
          i = Math.max(
            1,
            way.findIndex(w => w[2] >= s)
          ),
          [ax, az, a0] = way[i - 1],
          [bx, bz, b0] = way[i],
          k = clamp((s - a0) / (b0 - a0 || 1));
        let d = Math.atan2(-(bz - az), bx - ax) - b.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        q = { x: mix(ax, bx, k), z: mix(az, bz, k), a: b.a + d * Math.min(1, dt * 3), pull: 0.8, free: false };
        cam(q.x, q.z, { span: 16, ly: 1.6, rise: 0.12 });
        if (p >= T) {
          from = { x: q.x, z: q.z, a: q.a };
          go('foot');
        }
      } else if (ph === 'foot') {
        // softly against it, along it, and they look up: it goes on and on
        const k = part(p, 0, 1.5);
        let d = -from.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        q = { x: mix(from.x, x, k), z: mix(from.z, zz, k), a: from.a + d * k, pull: 0, free: true };
        const high = part(p, 1.8, 3.8) * (1 - part(p, 5.4, 6.6));
        cam(x, zz, { span: 13, ly: LOW + high * 2.4 }, 2);
        if (at(2)) sfx.hum?.(1.6);
        after = () => {
          if (on(1.6, 5.8)) back();
        };
        // (up there is where they want to go: the star is for mama)
        if (at(7)) mama.show(4, headOf, u.H * 0.82, 1);
        if (at(7.2)) sfx.neigh();
        if (p > 11.8) {
          if (gear.cliff === 'stacked') go('whale');
          else {
            n = 0;
            go('try');
          }
        }
      } else if (ph === 'try') {
        // three times: she stands up, the girl climbs on her, her sister on top
        cam(x, zz, { span: 13, ly: LOW + n * 0.2 }, 2);
        if (!n && Math.floor(p / 1.9) !== Math.floor(was / 1.9)) sfx.peep();
        if ((tap && p > 0.55) || p > 5) {
          n++;
          since[n] = clock;
          go('try');
          [sfx.neigh, sfx.hop, sfx.hop][n - 1]();
          if (n === 3) go('reach');
        }
        after = () => pile(b, time);
      } else if (ph === 'reach') {
        // she stretches as far as she can. How much further is it? The picture goes up to see, and comes back down
        const h = part(p, 1.3, 4.2) * (1 - part(p, 6, 7.4));
        cam(x, zz, { span: 13, ly: LOW + 0.6 + h * 1.9 }, 3);
        if (at(0.8) || at(7.4)) sfx.squeeze?.();
        after = () => pile(b, time);
        if (p > 8) go('wobble');
      } else if (ph === 'wobble') {
        cam(x, zz, { span: 13, ly: LOW + 0.6 }, 3);
        if (at(0.2)) sfx.whoosh();
        after = () => pile(b, time);
        if (p > 1.5) {
          go('fall');
          sfx.boing();
        }
      } else if (ph === 'fall') {
        cam(x, zz, { span: 13, ly: LOW + 0.3 }, 3);
        after = () => tumble(b, clamp(p / 0.95));
        if (p > 0.95) {
          n = 0;
          splash(x - 1.2, zz + 0.4, 16, 3);
          splash(x + 1.2, zz + 0.4, 16, 3);
          ferry.bump();
          gear.cliff = 'stacked';
          S.save();
          go('heap');
        }
      } else if (ph === 'heap') {
        cam(x, zz, { span: 13, ly: LOW }, 2);
        shake = 1 - clamp(p / 1.2);
        if (at(0.4) || at(1.3)) sfx.giggle();
        if (at(0.9)) sfx.neigh();
        if (at(2.4)) (sfx.boing(), splash(x, zz + 0.4, 8, 1.6));
        after = () => tumble(b, 1, (p - 2.3) / 0.8);
        if (p > 4.3) go('whale');
      } else if (ph === 'whale') {
        // up he comes beside them and looks at them. Then he stands up out of the water to see how high it is, as whales do, waves:
        // I know! And lies down again and takes a very deep breath
        // (one thing after the other: there he is; up; a wave; down; the breath)
        const STAND = 3.2,
          WAVE = STAND + 2.6,
          DOWN = STAND + 4.6,
          BREATH = DOWN + 1.5,
          w = (p < 1.2 ? ease(p / 1.2) : 1) * dip(p, STAND) * dip(p, DOWN),
          wait = p - BREATH - 1.1,
          full = part(p, BREATH, BREATH + 1.1);
        stood = p > STAND + DIP / 2 && p < DOWN + DIP / 2;
        whale.g.visible = true;
        // (his throat needs room: he backs off a little)
        whale.x = x - BESIDE - 0.55 * full;
        whale.z = zz + 0.25;
        whale.face = 1;
        whale.setFrame(
          stood
            ? p < WAVE
              ? 3
              : 9
            : wait >= 0 && puffs && wait - puffs * 2.3 < 0.7
              ? 1
              : p > BREATH
                ? 4
                : p % 1.2 < 0.6
                  ? 0
                  : 7
        );
        whale.lean = 0;
        whale.floatY = whale.y = WATER_Y + whaleFoot(w) + Math.sin(time * 1.2) * 0.04;
        whale.g.scale.setScalar(1 + full * (0.05 + 0.025 * Math.sin(time * 4)));
        cam(
          x - 2.5,
          zz,
          { span: 15.5, ly: 1.15 + 0.45 * part(p, STAND, STAND + 1) * (1 - part(p, DOWN, DOWN + 1)) },
          1.8
        );
        if (at(0.05)) splash(whale.x + 1, whale.z + 0.4, 26, 3.6);
        if (at(1)) (sfx.whale || sfx.foghorn)();
        if (at(STAND + 0.1) || at(STAND + DIP / 2) || at(DOWN + DIP / 2)) splash(whale.x + 1, whale.z + 0.4, 18, 2.6);
        if (at(WAVE)) sfx.giggle();
        if (at(BREATH)) sfx.sniff?.();
        // a little spray over them, more each time: come on, tap me
        if (wait > 0.6 + puffs * 2.3) {
          puffs++;
          sfx.puff();
          S.confetti(
            whale.x + SPOUT.x,
            WATER_Y + SPOUT.y,
            whale.z + 0.1,
            DROPS,
            6 + puffs * 8,
            undefined,
            1.8 + puffs * 0.7
          );
        }
        after = () => {
          if (p >= 1.2) for (const f of [girl, z, u]) if (f) f.face = on(STAND + 0.9, WAVE) ? 1 : -1;
          if (on(STAND + 0.9, WAVE)) lookUp();
        };
        if ((tap && p > 2.4) || wait > 7) {
          puffs = 0;
          go('dive');
        }
      } else if (ph === 'dive') {
        // under the boat he goes. Bubbles
        whale.setFrame(p > 0.55 ? 2 : stood ? 3 : 4);
        const w = p < 0.5 ? 1 - ease(p / 0.5) : p < 1 ? 0.75 * ease((p - 0.5) / 0.4) : 0.75 * (1 - ease((p - 1) / 0.5));
        whale.lean = 0;
        whale.g.scale.setScalar(1);
        whale.floatY = whale.y = WATER_Y + whaleFoot(w);
        whale.g.visible = p < 1.5;
        cam(x - 1, zz, { span: 13.5, ly: 0.8 }, 1.8);
        if (at(0.05) || at(1.4)) splash(whale.x, whale.z + 0.4, 22, 3);
        shake = part(p, 1.5, 2.4);
        if (p > 1.4 && Math.floor(p * 7) !== Math.floor(was * 7)) {
          S.confetti(x + Math.sin(p * 40) * 1.3, WATER_Y + 0.1, zz + 0.5, DROPS, 5, undefined, 1.8);
          sfx.blub?.();
        }
        if (p > 2.6) {
          stood = false;
          go('lift');
          sfx.fwoop();
          splash(x, zz + 0.4, 30, 4);
        }
      } else if (ph === 'lift') {
        // slowly, then fast, along the cliff and over the edge
        const k = clamp(p / 4.2);
        up = TOP * k * k * (3 - 2 * k);
        shake = 0.35;
        const wide = part(up, EDGE * 0.55, TOP);
        evening(0.35 * wide);
        cam(
          x + wide * 1.1,
          zz,
          { span: mix(12.5, 16, wide), ly: mix(LOW + 0.2, 1.75, wide) + up, rise: mix(0.04, -0.03, wide) },
          4
        );
        if (Math.floor(p * 3) !== Math.floor(was * 3)) sfx.whoosh();
        if (Math.floor(p * 8) !== Math.floor(was * 8))
          S.confetti(x + Math.sin(p * 30) * 0.9, up + WATER_Y, zz + 0.6, DROPS, 3, undefined, 1.4);
        after = () => {
          girl.poseName = p > 1.6 ? 'up' : 'boot';
          if (z) z.poseName = girl.poseName;
          lookUp(1 - part(p, 3, 4.2));
        };
        if (at(1.8)) sfx.cheer();
        if (p > 4.2) go('top');
      } else if (ph === 'top') {
        // there is the castle, and mama in the stars above it, the tip of her horn empty
        // (the first time she is all there is to see for a good while. Then the breath in the air, back in the boat, and only then it splutters)
        const FLY = again ? 4.4 : 6.6,
          PLOP = FLY + 2.8,
          COUGH = again ? 8 : PLOP + 1.4,
          OVER = again ? 7.4 : COUGH + 1.6,
          show = part(p, 0.4, 2) * (1 - part(p, OVER - 0.6, OVER + 0.2)),
          jerk = p > COUGH ? Math.sin(p * 23) * 0.16 * part(p, COUGH, COUGH + 1) : 0;
        up = TOP + Math.sin(p * 1.9) * 0.1 + jerk;
        cam(x + 1.1, zz, { span: 16, ly: TOP + 1.75, rise: -0.03, dof: 0.05 }, 2);
        evening(mix(0.35, 0.8, part(p, 0, 1.5)));
        sky.above(S.camera, S.shared.towerTop || [OX + 3, OZ - 20, 12], 2.2);
        sky.set(0.95 * show, 0, 0.5 + 0.5 * Math.sin(p * 3.6));
        if (at(1.2)) [0, 4, 7].forEach((m, i) => setTimeout(() => sfx.note(523 * 2 ** (m / 12)), i * 220));
        if (at(2.4)) sfx.neigh();
        // the star at her neck answers
        if (p > 2 && p < COUGH && Math.floor(p * 1.6) !== Math.floor(was * 1.6))
          S.confetti(u.x + 0.15, up + WATER_Y + 0.75, u.z + 0.15, GOLD, 3, S.starGeo, 0.9);
        const fly = Math.sin(clamp((p - FLY) / 2.8) * Math.PI);
        after = () => {
          if (on(0.6, FLY - 0.4)) back();
          // she stretches towards mama, and for one breath she hangs in the air by herself
          if (on(FLY, PLOP)) {
            u.lift += fly * 0.62;
            u.x += fly * 0.18;
            u.lean = 0.24 * fly;
            u.strolling = true;
          }
          for (const f of [girl, z]) if (f && on(FLY, PLOP + 0.4)) f.face = -1;
          if (p > COUGH) for (const f of [girl, z]) if (f) f.poseName = 'up';
        };
        if (at(FLY) || at(FLY + 1.2)) sfx.flutter();
        if (at(PLOP)) {
          sfx.thud(0.4);
          ferry.bump();
        }
        if (at(COUGH + 0.2) || at(COUGH + 0.9)) (sfx.burp || sfx.blub)();
        if (p > OVER) go('down');
      } else if (ph === 'down') {
        const k = clamp(p / 1.5);
        up = TOP * (1 - k * k);
        cam(
          x + 1.1 * (1 - k),
          zz,
          { span: mix(16, 13, ease(k)), ly: mix(1.75, LOW + 0.2, k) + up, rise: mix(-0.03, 0.04, k) },
          5
        );
        evening(0.8 - 0.3 * k);
        after = () => {
          girl.poseName = 'up';
          if (z) z.poseName = 'up';
        };
        if (k >= 1) {
          up = 0;
          for (const d of [-1.4, 0, 1.4]) splash(x + d, zz + 0.5, 18, 4);
          sfx.giggle();
          ferry.bump();
          sky.set(0, 0, 0);
          go('wet');
        }
      } else if (ph === 'wet') {
        // the whale coughs, and off he goes
        cam(x - 1.6, zz, { span: 15, ly: 1.1 }, 2);
        shake = 1 - clamp(p);
        evening(0.5 * (1 - part(p, 0, 3.4)));
        const w = part(p, 0.5, 1.2) * (again ? 1 : 1 - part(p, 3, 3.7));
        whale.g.visible = w > 0.01;
        whale.x = x - BESIDE;
        whale.z = zz + 0.25;
        whale.setFrame(on(1.4, 1.8) || on(2.1, 2.5) ? 5 : p < 1.4 ? 0 : p < 3.2 ? 6 : 8);
        whale.floatY = whale.y = WATER_Y + whaleFoot(w);
        whale.lean = on(1.4, 1.8) || on(2.1, 2.5) ? 0.05 : 0;
        if (at(1.4) || at(2.1)) {
          (sfx.sneeze || sfx.puff)();
          S.confetti(whale.x + SPOUT.x, WATER_Y + SPOUT.y, whale.z + 0.1, DROPS, 7, undefined, 1.6);
        }
        if (at(3) && !again) splash(whale.x, whale.z + 0.4, 14, 2);
        if (p > 3.8) {
          if (night0 < 0.5) S.morning();
          if (again) {
            // (he stays up, and so does her sister's place in the bow)
            rest = 1;
            lie = 0;
            aboard = !!(z && z.out);
            return end();
          }
          go('bird');
        }
        // (their drawings for what comes, one at a time)
        if (!again && Math.floor(p * 6) !== Math.floor(was * 6)) {
          const next = POSES[Math.floor(p * 6)];
          for (const f of [girl, z]) if (next) f?.prime?.(0, next);
        }
      } else if (ph === 'bird') {
        // the parrot, from the fair: over their heads without any trouble, and down on a rock beside the boat. He looks at them
        const k = part(p, 0, 3.6),
          A = [x - 8, 1.9, zz + 2.5],
          B = [x - 0.5, 2.8, zz + 1],
          at2 = i => (1 - k) * (1 - k) * A[i] + 2 * k * (1 - k) * B[i] + k * k * perch[i];
        parrot(at2(0), at2(1), at2(2), 1, p < 3.5 && Math.floor(p * 9) % 3 ? 1 : 0);
        if (p > 3.6) bird.face = -1;
        if (p < 3.4 && Math.floor(p * 3) !== Math.floor(was * 3)) sfx.flutter();
        if (at(0.5)) sfx.parrot();
        if (at(4.4)) {
          bird.hopV = 1.3;
          sfx.parrot();
        }
        near(0.35 + 0.35 * part(p, 0.6, 1.6) * (1 - part(p, 2.6, 3.8)));
        after = () => {
          for (const f of [girl, z, u]) if (f) f.face = p < 1.9 ? -1 : 1;
          if (on(0.8, 3.2)) lookUp(part(p, 0.8, 1.3) * (1 - part(p, 2.7, 3.2)));
        };
        if (p > 5.4) go('up');
      } else if (ph === 'up') {
        // up along the cliff he goes, over the edge, and gone! Then he looks over it: easy, isn't it? And down again to them
        const AWAY = 4.4,
          POP = 6.8,
          DOWN = 9.1,
          LAND = 11.8,
          HIGH = [x + 1.1, EDGE + 0.55, RIMZ + 0.3],
          HID = [x + 0.5, EDGE - 1.6, RIMZ - 1.8],
          // (on the snow of the edge, wherever that is just here)
          SEAT = seat,
          curve = (A, B, D, k) => A.map((a, i) => (1 - k) * (1 - k) * a + 2 * k * (1 - k) * B[i] + k * k * D[i]),
          beat = Math.floor(p * 8) % 2;
        if (p < 1.1) parrot(...perch, -1, on(0.4, 0.65) || p > 0.9 ? 1 : 0);
        else if (p < AWAY) parrot(...curve(perch, [x + 3.4, EDGE - 0.6, RIMZ + 1.6], HIGH, part(p, 1.1, AWAY)), -1, beat);
        else if (p < POP) {
          parrot(...curve(HIGH, [x + 0.7, EDGE + 0.7, RIMZ - 1.4], HID, part(p, AWAY, AWAY + 0.9)), -1, beat);
          bird.g.visible = p < AWAY + 0.9;
        } else if (p < DOWN) {
          parrot(
            ...curve([SEAT[0], HID[1], HID[2]], [SEAT[0], EDGE + 1.5, RIMZ - 1.4], SEAT, part(p, POP, POP + 0.6)),
            -1,
            p < POP + 0.6 ? 1 : on(POP + 0.9, POP + 1.9) && Math.floor(p * 6) % 2 ? 2 : 0
          );
          if (p > POP + 0.6) bird.lean = 0.14;
        } else {
          parrot(...curve(SEAT, [x + 3.2, EDGE - 0.6, RIMZ + 2], perch, part(p, DOWN, LAND)), p < LAND - 0.1 ? 1 : -1, p < LAND - 0.15 ? 1 : 0);
        }
        if ((on(1.1, AWAY + 0.5) || on(DOWN, LAND - 0.6)) && Math.floor(p * 3) !== Math.floor(was * 3)) sfx.flutter();
        if (at(POP + 0.1)) sfx.boing();
        if (at(POP + 0.9)) sfx.parrot();
        if (at(LAND + 0.5)) {
          bird.hopV = 1.3;
          sfx.parrot();
        }
        const w = part(p, 0.8, 3.6) * (1 - part(p, DOWN + 0.2, LAND - 0.3));
        cam(x + 1, zz, { span: mix(9.6, 13, w), tall: 10, ly: mix(0.35, EDGE - 0.1, w), rise: 0.05 }, mix(1.8, 4, clamp(p)));
        after = () => {
          for (const f of [girl, z, u]) if (f) f.face = 1;
          if (on(1.9, LAND - 0.9)) back();
          else if (p < 1.9) lookUp(part(p, 1.1, 1.8));
        };
        if (p > LAND + 1.5) go('wings');
      } else if (ph === 'wings') {
        // with wings, that is how! She sees it before her. And she looks round at her own back: none there
        parrot(...perch, -1, 0);
        near(0.62, 10.6);
        if (at(0.9)) u.hopV = 1.5;
        if (at(1.1)) winged.show(4.3, headOf, u.H * 0.82, -1);
        if (at(2)) sfx.neigh();
        if (at(6.9)) sfx.sigh();
        after = () => {
          for (const f of [girl, z]) if (f) f.face = on(1.5, 7.6) ? -1 : 1;
          if (on(5.9, 7.5)) u.boatPose = 'lookBack';
        };
        if (p > 8) go('ponder');
      } else if (ph === 'ponder') {
        // no wings... The parrot looks at them, his head to this side and to that, and thinks. And there it is: he can teach them!
        const AHA = 5.6;
        parrot(...perch, -1, on(AHA, AHA + 1) && Math.floor((p - AHA) / 0.22) % 2 === 0 ? 1 : 0);
        bird.lean = Math.sin(p * 2.6) * 0.13 * part(p, 0.4, 1) * (1 - part(p, 4.6, 5));
        near(0.5, 10);
        if (at(0.9)) dotsP.show(4, birdHead, HEADUP, -1);
        if (at(AHA)) {
          bird.hopV = 2.4;
          sfx.chime();
          S.confetti(perch[0], perch[1] + 1, perch[2] + 0.3, GOLD, 16, S.starGeo, 2);
        }
        if (at(AHA + 0.5)) sfx.parrot();
        if (p > AHA + 1.7) go('show');
      } else if (ph === 'show') {
        // look, like this! Three beats of his wings, each time a bit wilder, and he waits for them. After a while they do it by themselves
        const beats = p % 2.6 < 1.35,
          wild = round * 0.09;
        parrot(...perch, -1, beats && (p % 2.6) % 0.45 < 0.29 ? 1 : 0);
        bird.lean = beats ? Math.sin(p * 9) * wild : 0;
        if (beats && Math.floor(p / 0.45) !== Math.floor(was / 0.45)) {
          sfx.flutter();
          if (round) bird.hopV = 0.7 + round * 0.4;
        }
        if (at(1.4) || at(4)) sfx.parrot();
        near(0.35);
        if ((tap && p > 0.5) || p > 5) {
          kick = 0;
          go('along');
          sfx.hop();
        }
      } else if (ph === 'along') {
        // and they flap along, all three. First sitting down, then bouncing on their benches, then on their feet, round and round
        const T = [2.6, 3, 3.9][round],
          EACH = [0.2, 0.15, 0.115][round],
          r = round,
          // (they stop a moment before the end, and sit)
          go1 = 1 - part(p, T - 0.35, T - 0.05);
        if (tap) {
          kick = 1;
          sfx.hop();
          splash(x + (Math.floor(p * 9) % 2 ? 1.5 : -1.5), zz + 0.45, 7, 1.8);
        }
        kick = Math.max(0, kick - dt * 1.4);
        rock = Math.sin(p * [4.5, 6, 7.4][r]) * ([0.015, 0.045, 0.085][r] + kick * 0.035) * go1 * part(p, 0, 0.5);
        parrot(...perch, -1, go1 > 0.5 && Math.floor(p / 0.2) % 2 === 0 ? 1 : 0);
        if (Math.floor(p / 0.5) !== Math.floor(was / 0.5) && go1 > 0.5) sfx.flutter();
        if (at(0.7)) sfx.giggle();
        if (r && at(1.7)) sfx.neigh();
        if (r === 2 && at(2.4)) sfx.cheer();
        if (r && go1 > 0.5 && Math.floor(p / 0.6) !== Math.floor(was / 0.6))
          splash(x + (Math.floor(p / 0.6) % 2 ? 1.45 : -1.45), zz + 0.45, 4 + r * 4, 1.2 + r * 0.6);
        near(0.35);
        after = () => {
          // (a little further apart, one card before the other: nobody's arm goes over somebody's face)
          const room = part(p, 0, 0.4) * go1;
          girl.z += 0.02 * room;
          u.z += 0.09 * room;
          u.x -= 0.08 * room;
          if (z) {
            z.x += 0.14 * room;
            z.z -= 0.06 * room;
          }
          if (go1 <= 0.5) return;
          const WINGS = [0, 1, 2, 1],
            bounce = i => Math.abs(Math.sin((p / EACH / 4 + i * 0.33) * Math.PI)) * [0, 0.13, 0.17][r] * go1;
          [girl, z].forEach((f, i) => {
            if (!f) return;
            f.poseName = (r === 2 ? 'vlap' : 'bootvlap') + WINGS[Math.floor(p / EACH + i * r) % 4];
            f.lift += bounce(i);
            // (round and round, one after the other)
            if (r === 2 && p > 1) f.face = Math.floor(p / 0.55 + i * 0.5) % 2 ? -1 : 1;
          });
          u.boatPose = Math.floor(p / EACH / 2) % 2 ? 'flapDown' : 'flapUp';
          u.lift += bounce(2);
          u.lean = (u.boatPose === 'flapUp' ? 0.1 : -0.03) + Math.sin(p * 8) * 0.04 * r;
        };
        if (p > T) {
          round++;
          if (r === 2) {
            sfx.boing();
            ferry.bump();
            splash(x - 1.4, zz + 0.45, 12, 2.4);
            splash(x + 1.4, zz + 0.45, 12, 2.4);
          }
          go(r === 2 ? 'laugh' : 'show');
        }
      } else if (ph === 'laugh') {
        // he looks at them for a moment, and then he has to laugh, harder and harder, till a feather comes loose. It goes up, and rocks down
        const LOOSE = 3.9,
          DOWN = 3.9,
          fun = part(p, 1, 3) * (1 - part(p, LOOSE, LOOSE + 0.2)),
          fly = p - LOOSE;
        shake = 0.6 * (1 - clamp(p / 1.2));
        parrot(...perch, -1, fly > 0 ? (fly < 0.35 ? 1 : 0) : p > 1 ? (Math.floor(p * 7) % 2 ? 2 : 0) : 0);
        bird.lean = -0.22 * fun + Math.sin(p * 24) * 0.09 * fun;
        if (at(1) || at(1.9) || at(2.7) || at(3.3)) {
          sfx.giggle();
          bird.hopV = 0.9 + p * 0.25;
        }
        if (at(1.4)) sfx.parrot();
        if (at(LOOSE)) {
          sfx.pop();
          bird.hopV = 1.8;
        }
        if (at(LOOSE + 0.5)) sfx.flutter();
        if (fly >= 0) {
          // (up from his tail, over their heads, and down on the unicorn's back)
          const k = clamp(fly / DOWN),
            [bx, by] = onBack(u),
            sw = Math.sin(fly * 2.4) * (1 - part(k, 0.82, 1));
          feather(
            mix(perch[0] + 0.4, bx, ease(k * 1.18)) + sw * 0.4,
            k < 0.16
              ? mix(perch[1] + 0.35, perch[1] + 0.95, Math.sin((k / 0.16) * 1.57))
              : mix(perch[1] + 0.95, 1.95, part(k, 0.16, 0.5)) + (by - 1.95) * part(k, 0.72, 1),
            mix(perch[2] + 0.1, u.z + 0.05, ease(k * 1.4)),
            mix(-Math.cos(fly * 2.4) * 0.5, REST_AT, part(k, 0.8, 1))
          );
        }
        near(0.35 + 0.4 * part(fly, 0, 0.8) * (1 - part(fly, 2.6, 3.8)));
        after = () => {
          if (on(1.9, LOOSE)) {
            for (const [f, i] of [
              [girl, 0],
              [z, 2]
            ])
              if (f) {
                f.poseName = 'bootlach';
                f.lean = Math.sin(p * 13 + i) * 0.04;
              }
          }
          if (fly > 0.5) {
            lookUp(part(fly, 0.5, 0.9) * (1 - part(fly, 2.4, 3)));
            for (const f of [girl, z]) if (f && fly > 2.5) f.face = -1;
          }
        };
        if (fly >= DOWN) go('wing');
      } else if (ph === 'wing') {
        // there it lies on her back, like a wing! She flaps it: nothing. As hard as she can: nothing at all
        const T1 = 2.9,
          T2 = 5.8,
          OUT = 9;
        parrot(...perch, -1, 0);
        const hard = on(T2, OUT),
          soft = on(T1, T1 + 2.1);
        if (soft && Math.floor((p - T1) / 0.7) !== Math.floor((was - T1) / 0.7)) sfx.flutter();
        if (hard && Math.floor(p / 0.3) !== Math.floor(was / 0.3)) sfx.flutter();
        if (at(0.25)) sfx.peep();
        if (at(1.7)) {
          u.hopV = 1.5;
          sfx.neigh();
        }
        if (at(T2 + 1.2)) sfx.squeeze?.();
        if (at(OUT)) {
          sfx.thud(0.4);
          ferry.bump();
        }
        rock = hard ? Math.sin(p * 15) * 0.008 * part(p, T2, T2 + 1.2) : 0;
        near(0.3, 8.6);
        after = () => {
          u.boatPose = p < 1.5 ? 'freeze' : hard ? 'strain' : p > OUT ? 'phew' : 'nose';
          u.x -= 0.09 * part(p, 0, 0.6);
          for (const f of [girl, z]) if (f) f.face = -1;
          if (on(T2 + 0.5, OUT - 0.2)) for (const f of [girl, z]) if (f) f.lean = 0.07;
          const beat = soft
            ? Math.sin(((p - T1) / 0.7) * Math.PI * 2 - 1.57) * 0.5 + 0.5
            : hard
              ? Math.sin(((p - T2) / mix(0.4, 0.24, part(p, T2, OUT))) * Math.PI * 2 - 1.57) * 0.5 + 0.5
              : 0;
          feather(...onBack(u), p > OUT ? mix(REST_AT, LIMP, part(p, OUT, OUT + 0.5)) : mix(REST_AT, LOW_BEAT, beat));
        };
        if (p > OUT + 1.5) go('sad');
      } else if (ph === 'sad') {
        // so that is not it. Her head hangs. The girl takes the feather from her back, looks at it, and puts it in her own hair
        const TAKE = 3.6,
          HAIR = 5.7;
        parrot(...perch, -1, 0);
        if (at(0.7)) sfx.sigh();
        if (at(TAKE + 0.4)) sfx.whoosh();
        if (at(HAIR + 0.35)) {
          if (!gear.feathers.includes('papegaai')) gear.feathers.push('papegaai');
          S.feathers.inHair('papegaai', true);
          S.save();
          plume.g.visible = false;
          sfx.chime();
        }
        near(0.3, 8.6);
        after = () => {
          u.x -= 0.09 * (1 - part(p, HAIR + 0.6, HAIR + 1.4));
          u.boatPose = p > 0.35 && p < HAIR + 0.8 ? 'sitLow' : p < 0.35 ? 'phew' : 'sit';
          for (const f of [girl, z])
            if (f) {
              f.face = -1;
              if (on(1, TAKE - 0.4)) f.mood = 'sad';
            }
          if (on(TAKE - 0.4, TAKE + 0.4)) girl.poseName = 'bootreik';
          else if (on(TAKE + 0.4, HAIR)) girl.poseName = 'boothoud';
          else if (on(HAIR, HAIR + 0.7)) girl.poseName = 'bootkap';
          if (p < TAKE + 0.4) feather(...onBack(u), LIMP);
          else if (p < HAIR + 0.35) {
            // (from her back into the girl's hand, and in her hand up to her hair)
            const h = girl.point(kidPoints(girl.kid, 'side', girl.poseName).hand),
              k = part(p, TAKE + 0.4, TAKE + 1.1),
              [bx, by, bz] = onBack(u);
            feather(mix(bx, h.x, k), mix(by, h.y - 0.05, k) + Math.sin(k * Math.PI) * 0.3, mix(bz, girl.z - 0.02, k), mix(LIMP, 0.3, k));
          }
        };
        if (p > HAIR + 1.6) go('idea');
      } else if (ph === 'idea') {
        after = idea(x, zz, u, z);
        if (p > IDEA) {
          if (!gear.feathers.includes('papegaai')) gear.feathers.push('papegaai');
          gear.sawMama = true;
          S.save();
          aboard = !!(z && z.out);
          // (off his rock he flies ahead: `guide`)
          Object.assign(G, { on: true, gone: false, x: perch[0], y: perch[1], z: perch[2], wait: 2, call: 0 });
          return end();
        }
      }
      if (!ph) return null;
      fountain(x, zz, up, time);
      return {
        ...q,
        up,
        shake,
        rock,
        after: () => {
          if (u.view === 'back') u.view = 'side';
          u.boatPose = null;
          for (const f of [girl, z]) if (f) f.mood = null;
          girl.ownMood = true;
          for (const f of [girl, z, u]) if (f) f.lean = 0;
          const next = [ph, p, was];
          [ph, p, was] = now;
          after?.();
          // (whoever sits in it goes up and down with its bow and stern)
          if (rock)
            for (const f of [girl, z, u])
              if (f) {
                f.lift += (f.x - x) * rock;
                f.lean = (f.lean || 0) + rock;
              }
          [ph, p, was] = next;
        }
      };
    }
  };
  /* the parrot on his rock and his feather: how it lies on the unicorn's back, how far it goes down when she beats it, and when she gives up */
  const REST_AT = 0.75,
    LOW_BEAT = 1.85,
    LIMP = 2,
    IDEA = 21.5,
    // (how high the top of his head is over his feet, and where the cliff's edge is)
    HEADUP = 0.82,
    RIMZ = OZ + 15.4 + FOOT;
  const parrot = (px, py, pz, face, frame) => {
    bird.g.visible = true;
    bird.g.scale.setScalar(1.6);
    bird.x = px;
    bird.z = pz + 0.12;
    bird.floatY = bird.y = py - 0.03;
    bird.face = face;
    bird.lean = 0;
    bird.setFrame(frame);
  };
  /** the feather, the end of its quill here, turned so far (0: straight up) */
  const feather = (px, py, pz, turn) => {
    plume.g.visible = true;
    plume.g.scale.setScalar(1.75);
    plume.x = px;
    plume.z = pz;
    plume.floatY = plume.y = py;
    plume.lean = turn;
    plume.with = S.uni;
  };
  /** where a wing would be on her */
  const onBack = u => {
    const q = u.point([98, 112]);
    return [q.x, q.y, u.z + 0.05];
  };
  /** the boat with the three of them, and the parrot's rock beside it */
  const near = (ly, span = 9.6) => cam(spot[0] + (span < 9 ? 0.5 : 1), spot[1], { span, tall: 10, ly, rise: 0.05 }, 1.8);
  /** the unicorn thinks of something that flies: a helicopter! The girls have to laugh, and so has she. They think, and think, and: the witch */
  const idea = (x, zz, u, z) => {
    cam(x + 0.7, zz, { span: 11.5, ly: LOW + 0.1, rise: 0.05 }, 1.6);
    parrot(...perch, -1, on(4.6, 6) && Math.floor(p * 6) % 2 ? 2 : 0);
    if (at(0.9)) {
      u.hopV = 1.8;
      sfx.neigh();
    }
    if (at(1.5)) {
      heli.show(5, headOf, u.H * 0.82, -1);
      sfx.whirr();
    }
    // (first they see what she means: then they laugh)
    if (at(3.6) || at(4.6) || at(5.6)) sfx.giggle();
    if (at(5.2) || at(5.9)) u.hopV = 1.4;
    if (at(5.3)) sfx.neigh();
    if (at(8.2)) sfx.note(294);
    if (at(8.8)) sfx.note(247);
    if (at(8.4)) dotsA.show(4.4, girl, null, -1);
    if (at(9.2) && z?.out) dotsB.show(3.6, z, null, 1);
    if (at(13.4)) {
      girl.hopV = 2.6;
      if (z) z.hopV = 2.2;
      sfx.chime();
      S.confetti(girl.x, 1.2, girl.z + 0.2, GOLD, 22, S.starGeo, 2.4);
    }
    if (at(14.3)) z?.out ? witchBoth.show(5.6, girl, z) : witch.show(5.6, girl, null, 1);
    if (at(16.4)) {
      u.hopV = 2;
      sfx.neigh();
    }
    if (at(18.6)) sfx.cheer();
    return () => {
      const kids = [girl, z].filter(Boolean);
      if (on(1.6, 7.2)) for (const f of kids) f.face = -1;
      if (on(3.6, 6.8))
        kids.forEach((f, i) => {
          f.poseName = 'bootlach';
          f.lean = Math.sin(p * 13 + i * 2) * 0.05;
          f.lift += Math.abs(Math.sin(p * 6.5 + i)) * 0.03;
        });
      if (on(7.7, 13.2)) for (const f of kids) f.poseName = 'bootdenk';
      if (on(13.4, 14.1) || on(18.6, 20.4))
        kids.forEach((f, i) => (f.poseName = p < 15 ? 'bootvlap0' : 'bootvlap' + [0, 1, 2, 1][Math.floor(p / 0.17 + i) % 4]));
    };
  };

  /* ---------------- afterwards: he lies there still, glad to see them. A tap, and up they go again, for the view and for fun ---------------- */
  const REST = () => [spot[0] - BESIDE, spot[1] + 0.25];
  const ride = () => {
    if (
      ph ||
      rest < 0.9 ||
      ferry.state().mode !== 'sail' ||
      Math.hypot(ferry.boat.x - spot[0], ferry.boat.z - spot[1]) > 12
    )
      return;
    const b = ferry.boat;
    from = { x: b.x, z: b.z, a: b.a };
    n = puffs = 0;
    up = clock = 0;
    again = true;
    night0 = S.eve();
    ferry.toy.cinema = true;
    ferry.toy.clearAir = 1;
    sfx.sniff?.();
    go('glide');
    ferry.auto(film);
  };
  whale.onTap = () => (ph ? (tapped = true) : ride());
  ferry.friends.push({ f: whale, now: () => rest > 0.9 });
  S.shared.afloat.push(() => (rest > 0.5 && !ph ? [{ x: whale.x, z: whale.z, l: 2.8, r: 0.85 }] : []));
  const resting = (dt, s) => {
    if (ph) return;
    // (the story jumped in here: then where he would have been)
    if (!spot[0]) spot = [151.1, 18.5];
    const wants =
      known() && !!gear.sawMama && s.mode === 'sail' && Math.hypot(ferry.boat.x - spot[0], ferry.boat.z - spot[1]) < 17;
    if (wants && rest < 0.05) {
      // (never up through the boat)
      const [x, z] = REST();
      if (Math.hypot(ferry.boat.x - x, ferry.boat.z - z) < 5) return;
    }
    const was0 = rest;
    rest = clamp(rest + (wants ? dt / 1.2 : -dt / 0.9));
    if (!rest && !was0) return;
    whale.g.visible = rest > 0.01;
    [whale.x, whale.z] = REST();
    whale.face = 1;
    whale.lean = 0;
    whale.g.scale.setScalar(1);
    clock += dt;
    // (glad, his tail over and back; now and then he stands up, looks how high it is, and waves at them)
    lie = was0 ? lie + dt : 0;
    const q = lie % 15;
    stood = q > 9 + DIP / 2 && q < 13 + DIP / 2;
    whale.floatY = whale.y = WATER_Y + whaleFoot(ease(rest) * dip(q, 9) * dip(q, 13)) + Math.sin(clock * 1.2) * 0.04;
    whale.setFrame(stood ? (q < 11.4 ? 3 : 9) : q % 1.8 < 0.9 ? 6 : 8);
    if (q >= 9.4 && q - dt < 9.4) splash(whale.x + 1, whale.z + 0.4, 12, 2.2);
    if (wants && was0 < 0.5 && rest >= 0.5) splash(whale.x + 1, whale.z + 0.4, 16, 2.4);
  };

  /* ---------------- the way on: the parrot knows it. He flies ahead, waits, and calls when they lie still: over the sea, and on land
     too, as far as the witch's clearing ---------------- */
  const wayOf = pts => {
      const legs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])),
        way = {
          long: legs.reduce((a, b) => a + b, 0),
          at: d => {
            let i = 0;
            while (i < legs.length - 1 && d > legs[i]) d -= legs[i++];
            const k = clamp(d / legs[i]);
            return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)];
          },
          // (how far along the way somebody is, and how far off it)
          along: (x, z) => {
            let best = { d: 1e9, s: 0, way },
              s0 = 0;
            legs.forEach((l, i) => {
              const [ax, az] = pts[i],
                [bx, bz] = pts[i + 1],
                k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l)),
                d = Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z);
              if (d < best.d) best = { d, s: s0 + k * l, way };
              s0 += l;
            });
            return best;
          }
        };
      return way;
    },
    onWay = wayOf(ON),
    westWay = wayOf(WEST),
    // (the way round by the village, unless they come in at the forest's own jetty, or walk nearer to the path from there)
    along = (x, z) => {
      const a = onWay.along(x, z),
        b = westWay.along(x, z);
      return (ferry.state().mode ? Math.hypot(x - WEST[0][0], z - WEST[0][1]) < 9 : S.where() === 'bos' && b.d < a.d)
        ? b
        : a;
    },
    eye = new THREE.Vector3();
  /** a spot so high over the ground, brought into the picture if it lies outside it (some rooms' cameras stand still while she
   *  is at the edge), clear of the buttons */
  const inView = (x, y, z) => {
    eye.set(x, y, z).project(S.camera);
    const cx = Math.max(-0.76, Math.min(0.76, eye.x)),
      cy = Math.max(-0.5, Math.min(0.45, eye.y));
    if (eye.z < 1 && cx === eye.x && cy === eye.y) return [x, z];
    if (eye.z >= 1) return [girl.x, girl.z];
    const o = S.camera.position;
    eye.set(cx, cy, 0.5).unproject(S.camera).sub(o);
    const k = (y - o.y) / eye.y;
    return k > 0 && k < 60 / eye.length() ? [o.x + eye.x * k, o.z + eye.z * k] : [girl.x, girl.z];
  };
  // (a tap where he flies is for him, whatever stands behind or before him: paper.js, pickAt)
  bird.leads = true;
  // (her sister in this film's hands: the boat itself leaves her alone meanwhile, set-regenboog.js)
  ferry.taken = () => aboard;
  const G = { on: false, x: 0, y: 0, z: 0, wait: 0, call: 0, gone: false };
  // (a tap on him ashore: after him! At sea it steers that way by itself)
  bird.onTap = () => {
    if (ph) {
      tapped = true;
      return;
    }
    if (!G.on || S.playing()) return;
    const w = along(girl.x, girl.z),
      [x, z] = w.way.at(w.s + 6);
    G.wait = 0;
    G.call = 0;
    bird.hopV = 1.2;
    sfx.flutter();
    S.walkThen(x, z, () => {}, 0.6);
  };
  const guide = (dt, s) => {
    const free =
      !!gear.fair &&
      !!gear.sawMama &&
      !gear.wings &&
      !gear.wingTry &&
      gear.feathers.includes('papegaai') &&
      gear.feathers.length === 1;
    if (!free) G.gone = false;
    const sea = s.mode === 'sail' || s.mode === 'dock' || s.mode === 'out',
      out = sea || ['dorp', 'bos'].includes(S.where()),
      w = along(girl.x, girl.z),
      wants = free && out && !G.gone && !ph && !S.flying() && (sea || w.d < (S.where() === 'bos' ? 20 : 9));
    if (!wants) {
      if (!G.on) return;
      // up and away
      G.y += dt * 2.6;
      G.x -= dt * 3;
      G.on = G.y < 9;
      if (!G.on || !free || !out) {
        G.on = bird.g.visible = false;
        return;
      }
    } else {
      if (!sea && ((w.way.long - w.s < 1.5 && w.d < 2.5) || (S.where() === 'bos' && S.playing()))) {
        G.gone = true;
        sfx.parrot();
        return;
      }
      const near = G.call > 0,
        far = near ? 2.2 : sea ? 6.2 : 4;
      let [tx, tz] = w.way.at(w.s + far);
      // (off the way: he is never further than this from them, on the side they should go)
      const m = Math.hypot(tx - girl.x, tz - girl.z);
      if (m > far) {
        tx = girl.x + ((tx - girl.x) / m) * far;
        tz = girl.z + ((tz - girl.z) / m) * far;
      }
      // (over the whale's back, never before his face)
      let ty = sea
        ? rest > 0 && Math.hypot(G.x - whale.x, G.z - whale.z) < 4.5
          ? 4.4
          : 1.7
        : (S.heightAt(tx, tz) ?? 0) + 1.15;
      if (!sea) {
        [tx, tz] = inView(tx, ty, tz);
        // (close to her: over her head, not before her)
        if (Math.hypot(tx - girl.x, tz - girl.z) < 1.4) ty += 0.9;
      }
      // (far off, however that came: not all that way behind her, but in from the side again)
      if (Math.hypot(G.x - girl.x, G.z - girl.z) > 16) G.on = false;
      if (!G.on) {
        // (down from the cliff's edge, or in from the side)
        G.on = true;
        [G.x, G.z] =
          Math.hypot(girl.x - spot[0], girl.z - spot[1]) < 6
            ? [spot[0] + 1.7, spot[1] + 0.6]
            : [girl.x + 6, girl.z - 3];
        G.y = 6;
        G.wait = 2;
        G.call = 0;
      }
      const dx = tx - G.x,
        dz = tz - G.z,
        l = Math.hypot(dx, dz),
        v = Math.min(l * 1.6, 7) * dt;
      if (l > 0.02) {
        G.x += (dx / l) * v;
        G.z += (dz / l) * v;
      }
      G.y += (ty - G.y) * Math.min(1, dt * 1.8);
      // (they lie still, or go another way: he comes back to them, and calls)
      const still0 = sea ? ferry.boat.v < 0.5 : !girl.walking;
      G.wait = still0 || w.d > 8 ? G.wait + dt : 0;
      G.call = Math.max(0, G.call - dt);
      if (G.wait > 4.5) {
        G.wait = 0;
        G.call = 1.8;
        bird.hopV = 1.4;
        sfx.parrot();
      }
      if (near) bird.face = Math.sign(girl.x - G.x) || 1;
      else {
        const [fx] = w.way.at(w.s + 9);
        if (Math.abs(fx - G.x) > 0.5) bird.face = Math.sign(fx - G.x);
      }
      // (and with the wind behind them, as long as they follow him)
      if (s.mode === 'sail' && w.d < 9 && w.way === onWay) {
        const [ax, az] = w.way.at(w.s + 6),
          b = ferry.boat,
          m = Math.hypot(ax - b.x, az - b.z) || 1,
          same = (Math.cos(b.a) * (ax - b.x) - Math.sin(b.a) * (az - b.z)) / m;
        if (same > 0.7 && b.v > 2.6) {
          b.v = Math.min(5.2, b.v + dt * 4.2);
          G.blow = (G.blow || 0) + dt;
          if (G.blow > 0.5) {
            G.blow = 0;
            S.confetti(
              b.x - Math.cos(b.a) * 1.2,
              WATER_Y + 0.9,
              b.z + Math.sin(b.a) * 1.2,
              ['#ffffff', '#e8505b'],
              1,
              undefined,
              0.5
            );
          }
        }
      }
    }
    flap += dt;
    bird.g.visible = true;
    bird.g.scale.setScalar(1.35);
    bird.x = G.x;
    bird.z = G.z;
    bird.lean = 0;
    bird.floatY = bird.y = G.y + Math.sin(flap * 3) * 0.12;
    bird.setFrame(Math.floor(flap * 8) % 3 ? 1 : 0);
  };

  /* ---------------- taps: while they wait for one, any tap is it (the cliff, the boat, the whale, anybody) ---------------- */
  ferry.toy.touch = () => {
    if (!ph) return false;
    tapped = true;
    return true;
  };
  // (rowing: a finger on the castle or the sky over it means there, though there is no water behind it)
  const ownAim = ferry.toy.aim,
    dir = new THREE.Vector3();
  ferry.toy.aim = (cx, cy) => {
    const own = ownAim?.(cx, cy);
    // (while the picture is up there: that way, round the fair's corner)
    if (ahead > 1.6 && ahead < BACK) return { x: NORTH[0], z: NORTH[1] };
    if (own || k0 < 0.02) return own;
    const r = document.querySelector('canvas').getBoundingClientRect(),
      eye = S.camera.position;
    dir
      .set(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2, 0.5)
      .unproject(S.camera)
      .sub(eye);
    if (dir.y < -0.02 * Math.hypot(dir.x, dir.z)) return own;
    const l = Math.hypot(dir.x, dir.z) || 1;
    return { x: eye.x + (dir.x / l) * 60, z: eye.z + (dir.z / l) * 60 };
  };

  /* ---------------- rowing up to it: the camera comes down to the water, the castle stands before them ---------------- */
  const FAIR = ORIGIN.regenboog;
  let viewed = false;
  const unview = () => {
    viewed = false;
    delete ferry.toy.clearAir;
    ferry.cine(null);
  };
  const view = dt => {
    const b = ferry.boat,
      dx = b.x - OX,
      dz = b.z - (OZ - 4),
      d = nearest(WALL, b.x, b.z).d,
      // from behind the boat towards the castle; straight from the south at the cliff
      near = 1 - part(d, 4, 15),
      // (from the fair's corner it lies far to the east: straight north from there is the meadow)
      yaw = clamp(Math.atan2(dx, Math.max(4, dz)), -0.9, 0.62) * (1 - near),
      // (never with the fair's own hills before the lens: closer behind the boat then)
      clear = span => {
        const far = (span / 2 / Math.tan((S.lensFov() * Math.PI) / 360)) * 0.42;
        return [0.5, 1].every(k => {
          const px = b.x + Math.sin(yaw) * far * k - FAIR[0],
            pz = b.z + Math.cos(yaw) * far * k - FAIR[1];
          return !(px > -60.5 && px < 27 && pz > -1.5 && pz < 44);
        });
      };
    let span = mix(23, 12, near);
    while (span > 11.5 && !clear(span)) span -= 0.5;
    // (far off only once they are past the fair, and the coaster's end in the water)
    const wants = wanted() && d < (b.z < FAIR[1] - 1 ? 62 : 46) && clear(span) && b.z > OZ - 6;
    k0 += ((wants ? 1 : 0) - k0) * Math.min(1, dt * 2);
    if (wants) {
      viewed = true;
      // (plain sky: the painted one ends in the middle of this picture. A number does that, paper.js clearAir)
      ferry.toy.clearAir = 1;
      const ahead = near < 1 ? (1 - near) * 2 : 0;
      ferry.cine({
        look: [b.x - Math.sin(yaw) * ahead, b.z - Math.cos(yaw) * ahead],
        shot: {
          span,
          tall: span * 0.75,
          rise: mix(0.08, 0.04, near),
          riseTall: mix(0.2, 0.08, near),
          // (the boat low in the picture, however wide it is)
          ly: span / 4.8 - 1.7,
          fy: 0,
          fx: 1,
          fz: 1,
          lag: 1,
          min: 3,
          yaw,
          dof: 0.15,
          range: 12,
          haze: 0.7 * (1 - near)
        },
        rate: 1
      });
    } else if (viewed) {
      unview();
    }
  };
  /* ---------------- where to? Nobody says it, but the picture goes there: from the fair's jetty along the water to the north, till the
     castle stands in it with mama in the stars above it, and back to the boat. And whenever they lie still the unicorn looks that way,
     the star at her neck glows, and she thinks of mama ---------------- */
  const NORTH = [93, 46], // (past the fair's corner, clear of the coaster's end in the water: here they row first)
    // (what the picture goes to: the camera is past the coaster's last rails then, so the castle stands free and its hills beside it)
    CASTLE = [103.5, 25],
    BACK = 10.4;
  const glow = (many = 8) => {
    const u = S.uni;
    S.confetti(u.x + (u.face || 1) * 0.15, (u.y || 0) + (u.lift || 0) + 0.55, u.z + 0.15, GOLD, many, S.starGeo, 1.4);
  };
  const lookAhead = () => {
    ahead = 0;
    ahead0 = S.eve();
    still = 0;
    looks++;
  };
  const stopAhead = () => {
    if (ahead < 0) return;
    ahead = -1;
    sky.set(0, 0, 0);
    delete ferry.toy.clearAir;
    ferry.cine(null);
    if (ahead0 < 0.5) S.morning();
    if (S.uni) S.uni.view = 'side';
  };
  const stepAhead = dt => {
    const t0 = ahead,
      hit = x => t0 < x && ahead >= x,
      u = S.uni;
    ahead += dt;
    // (she rows: then back to her, she need not wait)
    if (ahead > 2.6 && ahead < BACK - 1 && ferry.boat.v > 0.9) ahead = BACK - 1;
    u.view = ahead > 0.3 && ahead < BACK + 1.8 ? 'back' : 'side';
    if (hit(0.4)) {
      u.hopV = 2;
      sfx.neigh();
      glow(12);
    }
    const show = part(ahead, 2.6, 4) * (1 - part(ahead, BACK - 0.9, BACK));
    if (ahead > 1.3 && ahead < BACK) {
      ferry.toy.clearAir = 1;
      ferry.cine({
        look: CASTLE,
        shot: {
          span: 25,
          tall: 19,
          rise: 0.05,
          riseTall: 0.12,
          ly: 8.6,
          fy: 0,
          fx: 1,
          fz: 1,
          lag: 1,
          min: 3,
          yaw: -0.84,
          dof: 0.1,
          range: 14,
          haze: 0.5
        },
        rate: 1.5
      });
    } else if (ahead >= BACK && t0 < BACK) {
      delete ferry.toy.clearAir;
      ferry.cine(null);
    }
    if (ahead0 < 0.5) S.sunset(0.86 * part(ahead, 0.8, 3.4) * (1 - part(ahead, BACK - 0.6, BACK + 1.8)));
    sky.above(S.camera, S.shared.towerTop || [OX + 3, OZ - 20, 12], 2.6);
    sky.set(0.95 * show, 0, 0.5 + 0.5 * Math.sin(ahead * 3.6));
    if (hit(3.2)) [0, 4, 7].forEach((m, i) => setTimeout(() => sfx.note(523 * 2 ** (m / 12)), i * 220));
    if (hit(BACK + 1.2)) glow(12);
    if (ahead > BACK + 2.2) stopAhead();
  };
  /** they lie still, or she stands about on the jetty: a hop, a call, and after eight seconds what she thinks of */
  const waiting = (t0, t) => {
    const hit = x => t0 < x && t >= x,
      u = S.uni;
    if (hit(4)) {
      looks++;
      u.hopV = 2;
      sfx.neigh();
      glow();
    }
    if (hit(8)) mama.show(3.8, headOf, u.H * 0.82, u.face || 1);
    if (hit(8.4) || hit(10)) glow(10);
  };
  const pull = (dt, s) => {
    if (!wanted()) {
      stopAhead();
      still = dry = 0;
      return;
    }
    const b = ferry.boat,
      u = S.uni;
    if (s.mode === 'sail') {
      // (just off from the fair's jetty, or splashed down beside it)
      const [mx, mz] = s.moors[s.at];
      // (who has just seen it from the jetty, in the fairy's light, need not see it again: fair-jetty.js)
      if (!sailed && !S.shared.sawStars && s.lies === 'regenboog' && Math.hypot(b.x - mx, b.z - mz) < 4) lookAhead();
      sailed = true;
      if (ahead >= 0) {
        stepAhead(dt);
        return;
      }
      const t0 = still,
        far = k0 < 0.5;
      still = Math.abs(b.v) < 0.4 ? still + dt : 0;
      u.view = still > 2 && still < 7.6 ? 'back' : 'side';
      waiting(t0, still);
      if (still > (far ? 16 : 20)) {
        still = 0;
        if (far && b.z > 40) lookAhead();
      }
      return;
    }
    stopAhead();
    still = 0;
    if (s.mode) return;
    sailed = false;
    const [sx, sz] = s.stands[s.at],
      t0 = dry;
    dry =
      s.lies === 'regenboog' && !S.playing() && !girl.walking && Math.hypot(girl.x - sx, girl.z - sz) < 3
        ? dry + dt
        : 0;
    if (t0 < 4 && dry >= 4) ferry.bump();
    waiting(t0, dry);
    if (dry > 18) dry = 0;
  };

  /** after the idea her sister stays in the bow till they land (the boat's own third seat is only for the way there) */
  let outT = 0;
  const passenger = dt => {
    const z = S.zus(),
      mode = ferry.state().mode,
      b = ferry.boat;
    if (!z || !mode) {
      aboard = false;
      if (z && mine(S, me)) home(S, me, -1);
      return;
    }
    const fx = Math.cos(b.a),
      fz = -Math.sin(b.a);
    if (!mine(S, me)) come(S, me, [b.x + fx * SEATS.zus, b.z + fz * SEATS.zus]);
    z.ownerSet = S.where();
    outT = mode === 'out' ? outT + dt : 0;
    if (mode === 'out') {
      // (out on the jetty beside her, as the boat lets her out on the way there)
      const st = ferry.state(),
        [sx, sz] = st.stands[st.at],
        k = clamp(outT / 0.5);
      put(
        z,
        mix(b.x + fx * SEATS.zus, sx, k),
        mix(WATER_Y + BENCH, z.y || 0, k) + Math.sin(k * Math.PI) * 0.4,
        mix(b.z + fz * SEATS.zus, sz + 0.35, k),
        { poseName: k < 0.5 ? 'boot' : null, face: Math.sign(sx - b.x) || 1 }
      );
      return;
    }
    ferry.onBench(z);
    z.lean = 0;
    if (['lift', 'top', 'down'].includes(ph)) z.poseName = 'up';
  };

  return {
    /** is its whale above the water (the voyage's own stays under meanwhile) */
    whaleUp: () => whale.g.visible,
    /** are they in the waters of the castle's cliff (no dolphin leaps there) */
    near: () => cliff.visible,
    state: () => ({
      ph,
      p: +p.toFixed(1),
      round,
      perch,
      n,
      up: +up.toFixed(2),
      wanted: wanted(),
      cliff: +(cliff.visible ? cliff.scale.y : 0).toFixed(2),
      view: +k0.toFixed(2),
      looks,
      ahead: +ahead.toFixed(1),
      still: +still.toFixed(1),
      dry: +dry.toFixed(1),
      aboard,
      rest: +rest.toFixed(2),
      stood,
      guide: G.on ? [+G.x.toFixed(1), +G.y.toFixed(1), +G.z.toFixed(1)] : null,
      spot
    }),
    step({ dt }) {
      for (const q of [mama, winged, dotsP, heli, dotsA, dotsB, witch, witchBoth]) q.step(dt);
      const s = ferry.state(),
        b = ferry.boat;
      // the cliff comes up out of the sea as they come near, and is there for nobody else
      const d = known() && rowed() ? nearest(WALL, b.x, b.z).d : 99,
        k = 1 - part(d, 40, 54);
      cliff.visible = k > 0.01;
      // (low from afar, so the castle stands over it, and higher and higher the nearer they come)
      cliff.scale.y = Math.max(0.01, k * mix(1, 0.4, part(d, 5, 19)));
      if (aboard) passenger(dt);
      resting(dt, s);
      guide(dt, s);
      if (ph) {
        // (the boat was taken out of the film: the story book, a new round)
        if (s.mode !== 'sail') end();
        return;
      }
      pull(dt, s);
      if (s.mode !== 'sail' || !known() || s.film || ahead >= 0) {
        if (viewed) {
          k0 = 0;
          unview();
        }
        return;
      }
      view(dt);
      if (wanted() && d < 2.1) begin();
    }
  };
}
