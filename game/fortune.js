// The fortune-teller cat (Oscar, 2026-11-30: the baby gave a hint at every tap, "too easy"; instead "a small house that you
// can enter" on the starting island, with "a fun character" who gives hints, "so you really have to go back to the starting
// island to get the hints", like the telephone booths in Link's Awakening). In the village, past the duck pond in a
// ring of pines, stands a little six-sided hut of lavender card with a pointed roof and a golden star on top. Inside sits a
// ginger cat in a starry robe and a headscarf behind a round table with a crystal ball.
//   the cat, the ball   a tap: she comes to the table; the cat lifts her paws over the ball, it glows and sparkles, and a
//                       picture of what is next comes up out of it (the same pictures the baby used to think of, and before
//                       the egg hatches: the egg, then the night). Then the cat purrs.
// The room is set-kat.js; the hint itself is the stage's (paper.js S.hint).
import { THREE, paper, card, edgeMat, facet, PAPER, lazyTex } from './kit.js';
import { cutout, E, S as SM, C, U, P, piece, ink, line } from './cut.js';

const FUR = '#F0A35E',
  FUR2 = '#D9824A',
  MUZZLE = '#FBF3E6',
  PINK = '#F4A6C4',
  ROBE = '#6E58A8',
  ROBE2 = '#5A4790',
  SCARF = '#C0577A',
  GOLD = '#F2C65C',
  DARK = '#33262E';
const star = (cx, cy, r, n = 5) =>
  P(
    [...Array(n * 2)].map((_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / n,
        q = i % 2 ? r * 0.45 : r;
      return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
    })
  );
const arc = (cx, cy, r, a0, a1, n = 8) =>
  [...Array(n + 1)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** the egg's cave as it stands in the forest: three slabs of pale rock with a dark mouth, two pines, a bit of moss. What
 *  the ball shows while the egg is still to be found (Oscar, of the signpost: the cave, not the egg) */
export const CAVE = {
  w: 220,
  h: 190,
  frames: 1,
  size: 1,
  draw(g) {
    for (const [x, y, h, c] of [
      [34, 168, 132, '#5E8A63'],
      [190, 168, 116, '#6F9A6E']
    ]) {
      piece(g, '#8D6A48', C(x, y - 14, x, y, 5, 5), 0.4);
      for (const [k, w] of [
        [0, 30],
        [0.26, 25],
        [0.52, 18]
      ])
        piece(
          g,
          c,
          P([
            [x - w, y - 12 - h * k],
            [x, y - 12 - h * (k + 0.46)],
            [x + w, y - 12 - h * k]
          ]),
          0.5
        );
    }
    const rock = (c, pts) => piece(g, c, SM(pts), 0.7);
    rock('#A9A2B8', [
      [56, 120],
      [64, 66],
      [88, 40],
      [118, 46],
      [146, 62],
      [168, 78],
      [174, 120]
    ]);
    rock('#BDB6C9', [
      [44, 172],
      [40, 124],
      [66, 88],
      [104, 82],
      [140, 76],
      [172, 96],
      [186, 132],
      [182, 172]
    ]);
    ink(
      g,
      '#CBC5D6',
      SM([
        [64, 118],
        [80, 96],
        [108, 86],
        [98, 100],
        [80, 112]
      ])
    );
    piece(
      g,
      '#3E3850',
      SM([
        [80, 172],
        [82, 136],
        [96, 112],
        [114, 106],
        [132, 112],
        [146, 136],
        [148, 172]
      ]),
      0.5
    );
    piece(g, '#7FA676', E(112, 174, 98, 10), 0.5);
  }
};

/** her purple hut on its islet, among its pines: what the drawbridge's keeper thinks of (drawbridge.js) */
export const PURPLEHUT = {
  w: 200,
  h: 200,
  frames: 1,
  size: 1,
  draw(g) {
    for (const [x, h] of [
      [28, 104],
      [172, 92]
    ]) {
      piece(g, '#8D6A48', C(x, 166, x, 180, 4, 4), 0.4);
      for (const k of [0, 0.28, 0.56])
        piece(
          g,
          '#50688C',
          P([
            [x - 24 * (1 - k * 0.6), 168 - h * k],
            [x, 168 - h * (k + 0.46)],
            [x + 24 * (1 - k * 0.6), 168 - h * k]
          ]),
          0.4
        );
    }
    piece(
      g,
      '#B5A2E2',
      P([
        [58, 96],
        [142, 96],
        [142, 180],
        [58, 180]
      ])
    );
    piece(
      g,
      '#6A62AE',
      P([
        [44, 104],
        [78, 62],
        [108, 22],
        [126, 64],
        [156, 104]
      ])
    );
    piece(g, GOLD, star(110, 22, 19), 0.6);
    piece(
      g,
      '#4B3D6A',
      SM([
        [82, 180],
        [82, 142],
        [100, 124],
        [118, 142],
        [118, 180]
      ]),
      0.4
    );
    ink(g, GOLD, star(70, 122, 8));
    ink(g, GOLD, star(130, 122, 8));
    piece(g, '#87A69A', E(100, 182, 92, 10), 0.5);
  }
};

/** frames: 0 waiting (eyes open, paws on the table), 1 the magic (paws up over the ball, eyes shut), 2 a purr (happy eyes) */
export const KAT = {
  w: 260,
  h: 330,
  frames: 3,
  size: 1.55,
  draw(g, f) {
    // her tail, curling up behind
    piece(g, FUR, U(C(206, 318, 238, 270, 13, 11), C(238, 270, 236, 226, 11, 10)));
    ink(g, FUR2, C(237, 246, 236, 232, 9, 8));
    // the robe: deep purple with golden stars
    piece(
      g,
      ROBE,
      SM([
        [40, 330],
        [62, 236],
        [96, 194],
        [130, 186],
        [164, 194],
        [198, 236],
        [220, 330]
      ])
    );
    for (const [x, y, r] of [
      [78, 290, 9],
      [122, 256, 7],
      [170, 300, 10],
      [190, 246, 6],
      [104, 318, 6],
      [150, 226, 5]
    ])
      ink(g, GOLD, star(x, y, r));
    // arms: down to the table, or up over the ball
    if (f === 1) {
      piece(g, ROBE2, U(C(92, 214, 60, 150, 18, 15), C(168, 214, 200, 150, 18, 15)));
      piece(g, FUR, E(58, 140, 17, 15), 0.6);
      piece(g, FUR, E(202, 140, 17, 15), 0.6);
      for (const x of [50, 58, 66]) ink(g, MUZZLE, E(x, 130, 3.4, 3));
      for (const x of [194, 202, 210]) ink(g, MUZZLE, E(x, 130, 3.4, 3));
    } else {
      piece(g, ROBE2, U(C(92, 214, 100, 262, 18, 15), C(168, 214, 160, 262, 18, 15)));
      piece(g, FUR, E(100, 270, 17, 13), 0.6);
      piece(g, FUR, E(160, 270, 17, 13), 0.6);
    }
    // ears, poking out of the headscarf
    for (const s of [-1, 1]) {
      piece(
        g,
        FUR,
        P([
          [130 + s * 52, 98],
          [130 + s * 46, 34],
          [130 + s * 14, 74]
        ])
      );
      ink(
        g,
        PINK,
        P([
          [130 + s * 44, 86],
          [130 + s * 42, 48],
          [130 + s * 22, 74]
        ])
      );
    }
    // the head
    piece(g, FUR, E(130, 124, 64, 56));
    for (const s of [-1, 1])
      ink(
        g,
        FUR2,
        P([
          [130 + s * 60, 126],
          [130 + s * 44, 122],
          [130 + s * 60, 134]
        ])
      ); // stripes on her cheeks
    // the headscarf, knotted at the side, a star brooch on it
    piece(
      g,
      SCARF,
      SM([
        [70, 106],
        [80, 76],
        [130, 62],
        [180, 76],
        [190, 106],
        [130, 92]
      ]),
      0.5
    );
    piece(g, SCARF, U(E(194, 100, 12, 9), C(196, 104, 214, 130, 6, 4)), 0.4);
    for (const [x, y] of [
      [100, 84],
      [130, 76],
      [160, 84]
    ])
      ink(g, '#E98FAE', E(x, y, 4, 4));
    piece(g, GOLD, star(130, 84, 11), 0.4);
    // the face
    piece(g, MUZZLE, U(E(116, 146, 20, 15), E(144, 146, 20, 15)), 0.2);
    ink(g, 'rgba(240,120,140,.35)', E(86, 140, 11, 7));
    ink(g, 'rgba(240,120,140,.35)', E(174, 140, 11, 7));
    if (f === 1) {
      line(g, DARK, 3.4, arc(106, 120, 9, 0.15 * Math.PI, 0.85 * Math.PI, 6));
      line(g, DARK, 3.4, arc(154, 120, 9, 0.15 * Math.PI, 0.85 * Math.PI, 6));
    } else if (f === 2) {
      line(g, DARK, 3.4, arc(106, 126, 9, 1.15 * Math.PI, 1.85 * Math.PI, 6));
      line(g, DARK, 3.4, arc(154, 126, 9, 1.15 * Math.PI, 1.85 * Math.PI, 6));
    } else {
      for (const x of [106, 154]) {
        ink(g, '#5E8A4A', E(x, 120, 10, 12));
        ink(g, DARK, E(x, 121, 4.5, 9));
        ink(g, '#fff', E(x + 3, 115, 2.6, 2.6));
      }
    }
    ink(
      g,
      PINK,
      P([
        [122, 136],
        [138, 136],
        [130, 145]
      ])
    );
    if (f === 1) ink(g, '#8A3D4C', E(130, 156, 5, 6));
    else
      line(g, DARK, 2.4, [
        [118, 152],
        [124, 156],
        [130, 151],
        [136, 156],
        [142, 152]
      ]);
    for (const s of [-1, 1])
      for (const dy of [-5, 4])
        line(g, '#BCA58E', 1.8, [
          [130 + s * 30, 148 + dy * 0.4],
          [130 + s * 62, 144 + dy * 1.6]
        ]);
  }
};

/** her face alone, as it shows in the round window over the door (f 1: a blink) */
function peeper(g, f) {
  for (const s of [-1, 1]) {
    piece(
      g,
      FUR,
      P([
        [60 + s * 44, 58],
        [60 + s * 42, 8],
        [60 + s * 10, 36]
      ])
    );
    ink(
      g,
      PINK,
      P([
        [60 + s * 37, 48],
        [60 + s * 36, 20],
        [60 + s * 18, 38]
      ])
    );
  }
  piece(g, FUR, E(60, 66, 48, 38));
  piece(g, MUZZLE, U(E(51, 84, 13, 10), E(69, 84, 13, 10)), 0.2);
  for (const x of [41, 79])
    if (f) line(g, DARK, 4, arc(x, 60, 9, 0.15 * Math.PI, 0.85 * Math.PI, 6));
    else {
      ink(g, '#7FB35E', E(x, 62, 11, 13));
      ink(g, DARK, E(x, 63, 6, 10));
      ink(g, '#fff', E(x + 3, 57, 3, 3));
    }
  ink(
    g,
    PINK,
    P([
      [54, 76],
      [66, 76],
      [60, 83]
    ])
  );
}

/** the hut outside, in the village: six panels of purple card, a pointed roof, a star on top, an arched door that opens when
 *  she comes near. Walking into the door, or a tap on the hut, takes her in (S.door 'kat') */
export function hut(S, x, y, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const R = 0.92,
    A = R * Math.cos(Math.PI / 6),
    HW = 1.75,
    wall = paper('#B5A2E2'),
    wall2 = paper('#A08CD4'),
    trim = paper('#FBF5EA'),
    DW = 0.25;
  const door = [
    [-DW, 0.02],
    [DW, 0.02],
    ...arc(0, 0.86, DW, 0, Math.PI, 10).slice(1, -1),
    [-DW, 0.86]
  ].reverse();
  // the round window over the door, out of which the cat keeps an eye on the bridge
  const PEEP = [0, 1.41, 0.19],
    peephole = arc(PEEP[0], PEEP[1], PEEP[2], 0, Math.PI * 2, 20).slice(0, -1).reverse();
  const starWin = [...Array(10)]
    .map((_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? 0.08 : 0.18;
      return [Math.cos(a) * q, 0.95 + Math.sin(a) * q];
    })
    .reverse();
  for (let i = 0; i < 6; i++) {
    const th = (i * Math.PI) / 3,
      front = i === 0,
      side = i === 1 || i === 5;
    const pts = [
        [-R / 2 - 0.005, 0],
        [R / 2 + 0.005, 0],
        [R / 2 + 0.005, HW],
        [-R / 2 - 0.005, HW]
      ],
      p = card(pts, 0.05, i % 2 ? wall2 : wall, edgeMat, front ? [door, peephole] : side ? [starWin] : []);
    p.position.set(Math.sin(th) * A, 0, Math.cos(th) * A);
    p.rotation.y = th;
    g.add(p);
    if (side) {
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.4),
        new THREE.MeshStandardMaterial({ color: '#3b3a45', emissive: '#ffcf7a', emissiveIntensity: 0.7 })
      );
      glow.position.set(Math.sin(th) * (A - 0.06), 0.95, Math.cos(th) * (A - 0.06));
      glow.rotation.y = th;
      g.add(glow);
    }
  }
  // inside, seen through the open door: the room's floor and its far walls (without them the island's grass showed)
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 6), paper('#6a5a8c'));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.018;
  g.add(floor);
  for (const i of [2, 3, 4]) {
    const th = (i * Math.PI) / 3,
      inner = new THREE.Mesh(new THREE.PlaneGeometry(R - 0.05, HW), paper('#4d3f78'));
    inner.position.set(Math.sin(th) * (A - 0.04), HW / 2, Math.cos(th) * (A - 0.04));
    inner.rotation.y = th + Math.PI;
    g.add(inner);
  }
  // the roof: night-blue card in two folds, its tip bent over like an old hat, a golden star at the end; stars cut out of
  // gold paper on its sides
  const night = paper('#6A62AE'),
    night2 = paper('#786FBE'),
    R0 = R + 0.3,
    R1 = 0.5,
    H0 = 0.62,
    H1 = 0.98,
    LEAN = -0.2;
  const brim = new THREE.Mesh(facet(new THREE.CylinderGeometry(R1, R0, H0, 6, 1, true)), night);
  brim.rotation.y = Math.PI / 6;
  brim.position.y = HW + H0 / 2 - 0.03;
  brim.castShadow = true;
  g.add(brim);
  const hat = new THREE.Group();
  hat.position.y = HW + H0 - 0.05;
  hat.rotation.z = LEAN;
  g.add(hat);
  const tip = new THREE.Mesh(facet(new THREE.ConeGeometry(R1 + 0.06, H1, 6)), night2);
  tip.rotation.y = Math.PI / 6;
  tip.position.y = H1 / 2;
  tip.castShadow = true;
  hat.add(tip);
  const starCard = (r, m) =>
    card(
      [...Array(10)].map((_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? r * 0.45 : r;
        return [Math.cos(a) * q, Math.sin(a) * q];
      }),
      0.03,
      m
    );
  const top = starCard(0.2, paper(GOLD));
  top.position.y = H1 + 0.1;
  hat.add(top);
  const slope = Math.atan2((R0 - R1) * Math.cos(Math.PI / 6), H0);
  for (const [i, u, v, r] of [
    [0, -0.26, 0.42, 0.1],
    [0, 0.2, 0.24, 0.07],
    [1, 0.05, 0.36, 0.09],
    [5, -0.05, 0.3, 0.09]
  ]) {
    const th = (i * Math.PI) / 3,
      out = (R0 + ((R1 - R0) * v) / H0) * Math.cos(Math.PI / 6) + 0.02,
      s = starCard(r, paper(GOLD));
    s.position.set(
      Math.sin(th) * out + Math.cos(th) * u,
      HW - 0.03 + v,
      Math.cos(th) * out - Math.sin(th) * u
    );
    s.rotation.set(-slope, th, 0, 'YXZ');
    g.add(s);
  }
  // paper stars on threads from the corners of the eaves; they turn a little in the wind
  const hangers = [-1, 1, -3, 3].map((c, i) => {
    const a = (c * Math.PI) / 6,
      h = new THREE.Group(),
      long = [0.34, 0.24, 0.28, 0.4][i],
      th = new THREE.Mesh(new THREE.BoxGeometry(0.014, long, 0.014), trim),
      s = starCard(0.1, paper('#F6E7AD', { extra: { emissive: '#F2C65C', emissiveIntensity: 0.45 } }));
    h.userData.live = h.userData.walkIn = true;
    h.position.set(Math.sin(a) * (R0 - 0.05), HW, Math.cos(a) * (R0 - 0.05));
    th.position.y = -long / 2;
    s.position.y = -long - 0.07;
    h.add(th, s);
    g.add(h);
    return h;
  });
  // the cat's face in the lit round window: she watches who comes over the bridge, blinks, and is down at her table by the
  // time anybody is at the door
  const lit = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 18),
    new THREE.MeshStandardMaterial({ color: '#7a5a3e', emissive: '#ffcf7a', emissiveIntensity: 0.75 })
  );
  lit.position.set(PEEP[0], PEEP[1], A - 0.12);
  g.add(lit);
  const faces = [0, 1].map(f => {
    const map = lazyTex(() => cutout(120, 110, c => peeper(c, f), PAPER, 2, 3));
    map.colorSpace = THREE.SRGBColorSpace;
    // (lit from the room: against the bright window she was a dark shape with eyes)
    return new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      roughness: 0.9,
      emissive: '#fff0d8',
      emissiveMap: map,
      emissiveIntensity: 0.5
    });
  });
  const puss = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.33), faces[0]);
  puss.userData.live = true;
  g.add(puss);
  let up = 1;
  const rim = card(arc(0, 0, 0.23, 0, Math.PI * 2, 20).slice(0, -1), 0.03, paper(GOLD), undefined, [
    arc(0, 0, PEEP[2] - 0.005, 0, Math.PI * 2, 20).slice(0, -1).reverse()
  ]);
  rim.position.set(PEEP[0], PEEP[1], A + 0.03);
  g.add(rim);
  {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.3), paper('#d9c6a2'));
    st.position.set(0, 0.03, A + 0.14);
    st.receiveShadow = true;
    g.add(st);
  }
  // the door: rose red, with a round window and a golden knob; it swings in
  const dGroup = new THREE.Group();
  dGroup.position.set(-DW, 0, A - 0.01);
  dGroup.userData.live = true;
  g.add(dGroup);
  dGroup.add(
    card(
      [[0, 0.02], [DW * 2, 0.02], ...arc(DW, 0.86, DW, 0, Math.PI, 10).slice(1, -1), [0, 0.86]],
      0.04,
      paper('#EBA3B8'),
      edgeMat
    )
  );
  {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), paper('#e2b04a'));
    k.position.set(0.41, 0.5, 0.04);
    dGroup.add(k);
    // a crescent moon on the door
    const w = card(
      [...arc(0, 0, 0.12, -Math.PI / 2, Math.PI / 2, 10), ...arc(-0.05, 0, 0.13, 1.18, -1.18, 10)],
      0.02,
      paper(GOLD)
    );
    w.position.set(DW - 0.04, 0.82, 0.03);
    dGroup.add(w);
  }
  S.solid({ x, z, r: R + 0.05 });
  S.door('kat', [x - 0.3, z + A + 0.05, x + 0.3, z + A + 0.4], [x, z + A + 0.95], [0, -1]).byTap = 0.3;
  const [sx, sz] = S.at([x, z + A + 0.3]);
  let open = 0,
    want = 0,
    visits = 0;
  const enter = () => {
    if (S.playing()) return;
    S.walkThen(
      sx,
      sz + 0.35,
      () => {
        visits++;
        S.through('kat');
      },
      0.5
    );
  };
  S.tap(g, enter, 'kathuis');
  return {
    state: () => ({ door: want, visits }),
    places: { front: S.at([x, z + A + 0.95]) },
    step({ dt, time }) {
      const far = Math.hypot(girl.x - sx, girl.z - sz);
      up += ((far > 2.1 ? 1 : 0) - up) * Math.min(1, dt * 5);
      puss.position.set(PEEP[0] + Math.sin(time * 0.5) * 0.03, PEEP[1] - 0.05 - (1 - up) * 0.42, A - 0.08);
      puss.visible = up > 0.05;
      const f = time % 3.7 < 0.16 ? 1 : 0;
      if (puss.material !== faces[f]) puss.material = faces[f];
      hangers.forEach((h, i) => (h.rotation.z = Math.sin(time * 1.1 + i * 1.7) * 0.07));
      const near = Math.hypot(girl.x - sx, girl.z - sz) < 1.3 ? 1 : 0;
      if (near !== want) {
        want = near;
        sfx.door(near);
      }
      open += (want - open) * Math.min(1, dt * 6);
      dGroup.rotation.y = open * 1.5;
    }
  };
}
