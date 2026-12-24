// The party table on the candy island's square (docs/islands/regenboog-party-plan.md, step 2): a white cloth, and on it what
// the bears have ready for guests they do not know yet. Three small hats, one with a hole in it, just right for a horn.
// The stand is empty until she has made sweets in the sweet works (sweetworks.js): those that came all the way down hop out of the
// bakery after her and onto it, three at most, the newest instead of the oldest (gear.sweets). The balloons are
// the lamb's, once she has helped it down (cloudwood.js). The sheet of wrapping paper comes from the paper works, still to be
// built: it lies there already, and flies to the bear when all three things are there (foldcake.js).
// A tap on a thing: it hops.
import { THREE, paper, slab, card, whiteEdge } from './kit.js';
import { E, P, S as SM, C, U, piece, ink, line } from './cut.js';
import { standCard } from './cardfield.js';
import { drawSweet, outline } from './sweetworks.js';

const DOTS = (g, pts, col) => pts.forEach(([x, y]) => ink(g, col, E(x, y, 4, 4)));
/** a paper party hat; `hole`: the one for a horn */
const hat = (col, dots, hole) => ({
  w: 90,
  h: 116,
  draw(g) {
    piece(
      g,
      col,
      SM([
        [45, 16],
        [58, 52],
        [80, 102],
        [45, 109],
        [10, 102],
        [32, 52]
      ]),
      0.8
    );
    DOTS(
      g,
      hole
        ? [
            [24, 94],
            [45, 99],
            [67, 93]
          ]
        : [
            [44, 46],
            [33, 70],
            [56, 72],
            [24, 94],
            [45, 95],
            [67, 93]
          ],
      dots
    );
    if (hole) {
      piece(g, '#fbf5ea', E(45, 66, 14, 17), 0.3);
      ink(g, '#5a3540', E(45, 66, 10, 13));
    }
    piece(g, '#fbf5ea', E(45, 17, 11, 11), 0.6);
  }
});
/** the three of them, by who they are for: her, her baby (the hole), her sister */
export const HATS = [hat('#4fa3d8', '#ffe08a'), hat('#8fd0c2', '#e98fb0', true), hat('#f2ca62', '#e98fb0')];
/** a stand of three plates, for the sweets she makes in the sweet works */
const SWEETS = {
  w: 170,
  h: 190,
  draw(g) {
    piece(g, '#7fc4b6', C(85, 178, 85, 26, 5, 4), 0.4);
    piece(g, '#7fc4b6', E(85, 178, 34, 6), 0.4);
    for (const [y, r] of [
      [150, 74],
      [96, 52],
      [46, 32]
    ])
      piece(g, '#9ed9cf', E(85, y, r, 9), 0.6);
  }
};
/** one of the sweets she made (sweetworks.js), as it looked there */
const sweetSpec = b => ({
  w: 120,
  h: 70,
  draw(g) {
    const R = 27;
    piece(g, '#f7f1e5', SM(outline(b, R).map(([x, y]) => [60 + x, 36 + y])), 0.5);
    drawSweet(g, b, 60, 36, R);
  }
});
/** three balloons on a wooden stand */
const BALLOONS = {
  w: 170,
  h: 270,
  draw(g) {
    piece(g, '#c79a66', C(85, 262, 85, 176, 6, 5), 0.5);
    piece(g, '#c79a66', E(85, 261, 28, 6), 0.5);
    for (const [x, y, col] of [
      [46, 86, '#f08fa8'],
      [124, 82, '#8fc3e0'],
      [85, 54, '#f2c65c']
    ]) {
      line(g, '#8a6250', 2.6, [
        [x, y + 40],
        [85, 178]
      ]);
      piece(
        g,
        col,
        U(
          E(x, y, 33, 39),
          P([
            [x - 7, y + 47],
            [x + 7, y + 47],
            [x, y + 34]
          ])
        ),
        0.7
      );
      ink(g, 'rgba(255,255,255,.6)', E(x - 12, y - 14, 6, 11, 0.4));
    }
  }
};
/** the wrapping paper: lemon, with mint and pink stars on it */
const STARRY = (g, at) => {
  at.forEach(([x, y, r, c]) =>
    ink(
      g,
      c,
      P(
        Array.from({ length: 10 }, (_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            k = i % 2 ? r * 0.5 : r;
          return [x + Math.cos(a) * k, y + Math.sin(a) * k];
        })
      )
    )
  );
};
const MINT = '#7fc4b6',
  PINK = '#f08fa8',
  LEMON = '#f7dc78';
/** a sheet of it, one corner curling over */
export const SHEET = {
  w: 150,
  h: 120,
  draw(g) {
    piece(
      g,
      LEMON,
      P([
        [14, 22],
        [112, 12],
        [138, 40],
        [132, 108],
        [18, 112]
      ]),
      0.8
    );
    STARRY(g, [
      [38, 42, 10, MINT],
      [76, 36, 9, PINK],
      [58, 72, 10, PINK],
      [98, 66, 11, MINT],
      [34, 94, 9, MINT],
      [78, 96, 9, PINK],
      [116, 94, 9, PINK]
    ]);
    piece(
      g,
      '#fff6d2',
      P([
        [112, 12],
        [138, 40],
        [106, 44]
      ]),
      0.6
    );
  }
};
/** the star wrapped up in it, a bow round its middle */
export const PARCEL = {
  w: 150,
  h: 150,
  frames: 1,
  draw(g) {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        k = i % 2 ? 40 : 68;
      return [75 + Math.cos(a) * k, 80 + Math.sin(a) * k];
    });
    piece(g, LEMON, SM(pts), 0.8);
    for (let i = 0; i < 10; i += 2)
      line(g, '#e6bf4e', 2, [
        [75, 80],
        [75 + (pts[i][0] - 75) * 0.8, 80 + (pts[i][1] - 80) * 0.8]
      ]);
    STARRY(g, [
      [34, 66, 7, MINT],
      [116, 66, 7, MINT],
      [48, 122, 6, MINT],
      [102, 122, 6, MINT]
    ]);
    // a ribbon down its front, tied in a bow at the top
    ink(
      g,
      PINK,
      P([
        [69, 34],
        [81, 34],
        [81, 124],
        [69, 124]
      ])
    );
    for (const s of [-1, 1]) {
      piece(
        g,
        PINK,
        P([
          [75, 44],
          [75 + s * 12, 74],
          [75 + s * 19, 68],
          [75 + s * 25, 70]
        ]),
        0.5
      );
      piece(g, PINK, E(75 + s * 17, 38, 17, 10, s * -0.35), 0.6);
      ink(g, '#d9607f', E(75 + s * 18, 38, 8, 4, s * -0.35));
    }
    piece(g, '#d9607f', E(75, 41, 7, 8), 0.4);
  }
};

const H = 0.6, // the table's top
  W = 1.45, // half its length
  D = 0.36;

/** x, z: its middle (the set's measure) */
export function partyTable(S, x, z, have = { sweets: true, balloons: true, present: true }) {
  const { root, sfx } = S,
    wood = paper('#c79a66'),
    cloth = paper('#fffaf0', { side: THREE.DoubleSide });
  const at = (o, px, py, pz) => {
    o.position.set(x + px, py, z + pz);
    root.add(o);
    return o;
  };
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, H, 0.08), wood);
      leg.castShadow = true;
      at(leg, sx * (W - 0.14), H / 2, sz * (D - 0.08));
    }
  root.add(
    slab(
      [
        [x - W, z - D],
        [x + W, z - D],
        [x + W, z + D],
        [x - W, z + D]
      ],
      H + 0.02,
      0.03,
      cloth,
      whiteEdge
    )
  );
  // the cloth hangs down with a scalloped hem, in front and at both ends
  const hang = (w, n) => {
    const pts = [
      [-w, 0],
      [w, 0]
    ];
    for (let i = 0; i < n; i++)
      for (let k = i ? 1 : 0; k <= 6; k++) {
        const u = (i + k / 6) / n;
        pts.push([w - 2 * w * u, -0.33 - Math.sin((k / 6) * Math.PI) * 0.09]);
      }
    return card(pts, 0.02, cloth, whiteEdge);
  };
  const front = at(hang(W + 0.01, 9), 0, H + 0.01, D + 0.01);
  for (const s of [-1, 1]) at(hang(D, 2), s * (W + 0.01), H + 0.01, 0).rotation.y = Math.PI / 2;

  const things = [];
  let fly = 0;
  const thing = (name, spec, high, px, pz, sound) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.add(standCard(spec, high, 2));
    at(g, px, H + 0.02, pz);
    const q = { g, t: 0, y: H + 0.02, name };
    things.push(q);
    S.tap(
      g,
      () => {
        q.t = 1;
        sound();
      },
      name
    );
  };
  if (have.sweets) thing('feestsnoep', SWEETS, 0.86, 1.05, -0.08, () => sfx.squeak());
  /* ---- the sweets on the stand ---- */
  const stand = have.sweets && things[0].g,
    U1 = 0.86 / 190,
    // (each plate's own height; the widest below)
    SPOTS = [
      [0, 40],
      [0, 94],
      [0, 144]
    ],
    HIGH = 70 * U1 * 1.05;
  let on = [], // { b, m, spot, fly }
    shown = null;
  const lay = (b, spot, fly) => {
    const m = standCard(sweetSpec(b), HIGH, 3),
      q = { b, m, spot, fly, home: [SPOTS[spot][0] * U1, SPOTS[spot][1] * U1 - HIGH * 0.13, 0.02 + spot * 0.004] };
    m.userData.walkIn = true;
    stand.add(m);
    m.position.set(...q.home);
    m.visible = !fly;
    on.push(q);
    return q;
  };
  const off = q => {
    stand.remove(q.m);
    q.m.geometry.dispose();
    q.m.material.map?.dispose();
    on = on.filter(p => p !== q);
  };
  const sweets = {
    /** new ones come out of the bakery at [x, y, z] (the set's measure) */
    bring(list, from) {
      if (!list.length) return;
      const all = [...(S.gear.sweets || [])];
      let n = 0;
      for (const b of list.slice(-3)) {
        // (a free plate, else the oldest one's: the bears have eaten that)
        const spot = [0, 1, 2].find(i => !on.some(q => q.spot === i)) ?? on[0].spot,
          old = on.find(q => q.spot === spot);
        if (old) off(old);
        const at = all.findIndex(q => q.spot === spot);
        if (at >= 0) all.splice(at, 1);
        all.push({ ...b, spot });
        lay(b, spot, { t: -0.7 - n++ * 0.45, from: [from[0] - x - 1.05, from[1] - H - 0.02, from[2] - z + 0.08] });
      }
      S.gear.sweets = shown = all;
      S.save();
    },
    step(dt) {
      // (another game, or a new dream: what that one has)
      if ((S.gear.sweets || null) !== shown) {
        for (const q of [...on]) off(q);
        shown = S.gear.sweets || null;
        for (const b of shown || []) lay(b, b.spot);
      }
      for (const q of on) {
        const f = q.fly;
        if (!f) continue;
        f.t += dt;
        if (f.t < 0) continue;
        if (!q.m.visible) sfx.hop();
        q.m.visible = true;
        const k = Math.min(1, f.t / 0.9);
        q.m.position.set(...[0, 1, 2].map(i => f.from[i] + (q.home[i] - f.from[i]) * k));
        q.m.position.y += Math.sin(k * Math.PI) * 1.5;
        q.m.rotation.z = (1 - k) * 7;
        if (k === 1) {
          q.fly = null;
          things[0].t = 0.6;
          sfx.squeak();
        }
      }
    }
  };
  if (have.balloons) thing('feestballonnen', BALLOONS, 1.5, -1.08, -0.2, () => sfx.squeak());
  // (until the paper works are built: a sheet of its paper lies there already. The bear takes it to wrap the star in)
  if (have.present) thing('pakpapier', SHEET, 0.42, -0.98, 0.14, () => sfx.rustle());
  // (the hats big, at the front edge, the one for a horn in the middle: they say who the party is for)
  thing('feesthoed1', HATS[0], 0.66, -0.58, 0.2, () => sfx.note(523));
  thing('feesthoed3', HATS[1], 0.8, -0.04, 0.24, () => sfx.note(659));
  thing('feesthoed2', HATS[2], 0.66, 0.5, 0.2, () => sfx.note(587));
  // (a tap on the cloth: she comes and stands at its end, never in front of the hats)
  const [ax, az] = S.at([x + W + 0.45, z + 0.62]);
  S.tap(front, () => S.walkThen(ax, az, () => {}, 0.3), 'feesttafel');

  return {
    /** are the hats on it? (at the party they are on three heads) */
    hats(on) {
      for (const q of things) if (q.name.startsWith('feesthoed')) q.g.visible = on;
    },
    state: () => ({
      things: things.length,
      hopping: things.filter(q => q.t > 0).length,
      sweets: on.length,
      flying: on.filter(q => q.fly).length
    }),
    bring: sweets.bring,
    step({ dt }) {
      if (stand) sweets.step(dt);
      // (the balloons are the lamb's from the cloud wood: there once it is down and they have flown here)
      const air = things.find(q => q.name === 'feestballonnen');
      if (air) air.g.visible = !!S.gear.lambDown && !S.shared.balloonsComing;
      const sheet = things.find(q => q.name === 'pakpapier');
      if (sheet) {
        const to = S.shared.paperTo;
        if (to && !S.gear.wrapped) {
          // (it floats over to the bear)
          fly = Math.min(1, fly + dt / 1.5);
          const k = fly * fly * (3 - 2 * fly);
          sheet.g.position.set(
            x - 0.98 + (to[0] - x + 0.98) * k,
            sheet.y + (to[1] - sheet.y) * k + Math.sin(k * Math.PI) * 1.6,
            z + 0.14 + (to[2] - z - 0.14) * k
          );
          sheet.g.rotation.z = Math.sin(k * 9) * 0.25 * (1 - k);
          sheet.g.visible = fly < 1;
          return;
        }
        fly = 0;
        sheet.g.visible = !S.gear.wrapped;
        sheet.g.position.x = x - 0.98;
        sheet.g.position.z = z + 0.14;
        if (!(sheet.t > 0)) sheet.g.position.y = sheet.y;
      }
      for (const q of things)
        if (q.t > 0) {
          q.t = Math.max(0, q.t - dt * 1.3);
          q.g.position.y = q.y + Math.abs(Math.sin(q.t * Math.PI * 2)) * 0.13 * q.t;
          q.g.rotation.z = Math.sin(q.t * 15) * 0.13 * q.t;
        }
    }
  };
}
