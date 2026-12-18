// The forest asleep, and the harpist who plays it awake (Oscar, 2026-12-18: "some sort of way to make forest open up with
// music harp player"; the plan with his answers: docs/islands/bos-harp-plan.md). Where she comes into the forest over the
// village's bridge, the glade is closed: its edge is asleep, low boughs folded down between the trunks, ferns curled, three
// bellflowers hanging shut over the trail at its gate. The harpist sits in the fairy ring with three strings missing from
// his harp. Coming near him plays a little film of his problem (a gust blew them away); she finds the three strings round
// the glade (in a leaf pile, up a pine, round the corner by the shore, under a toadstool, in a curled fern: three of those
// five), brings each to him, and he ties it on and plays a little more of "Vader Jacob". With the third he plays it whole:
// the toadstools sing along, the bells open and wait for her taps, bim bam bom, and the edge wakes: the boughs lift, the
// ferns unroll, and the bluebells along the trail open one by one up to the old beech. From then on the whole forest is
// open (S.gear.forestAwake, saved; once per save: a new round does not close it again).
// Asleep only in a story at its very start (dream, zoek) and only while she is inside the glade: a save that puts her
// anywhere else in the forest, the jetty, a landing from the air, a ?set= link, all find it awake (and wake it, quietly).
// Set coordinates throughout, like set-bos.js; figures think in the world's measure (S.at).
import { THREE, inPoly } from './kit.js';
import { standCard } from './cardfield.js';
import { FERNCARD } from './flora.js';
import { piece, ink, line, E, S as shape, C, U } from './cut.js';
import { bubbleOver } from './bubble.js';
import { come, run, home, mine } from './sister.js';
import { HARP_LOST } from './people2.js';

/* ---------------- drawings ---------------- */
const STRING_NOTE = ['E4', 'G4', 'C5']; // (each string's own note when it is plucked: the red, the blue, the golden one)
/** a lost harp string: a little curl of paper string, frame = which of the three (its colour) */
const SNAAR = {
  w: 130,
  h: 110,
  frames: 3,
  size: 0.38,
  thing: true,
  draw(g, f) {
    const col = HARP_LOST[f][1],
      pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = k * 0.46,
        r = 6 + k * 1.6;
      pts.push([64 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.78]);
    }
    for (let k = 0; k < pts.length - 1; k++) piece(g, col, C(...pts[k], ...pts[k + 1], 4.4), 0.4);
  }
};
/** a bellflower hanging from the gate's boughs: 0 shut (a bud), 1 open (a bell with a flared rim) */
const BELL = {
  w: 100,
  h: 150,
  frames: 2,
  size: 0.42,
  thing: true,
  draw(g, f) {
    piece(g, '#5f8665', C(50, 10, 50, 58, 3.5), 0.3);
    piece(g, '#6f9670', shape([[50, 40], [74, 30], [84, 44], [62, 52]]), 0.4);
    if (!f) {
      piece(g, '#9C86D0', shape([[50, 56], [70, 74], [68, 112], [50, 132], [32, 112], [30, 74]]));
      ink(g, '#BBA6EA', E(44, 90, 6, 22));
      return;
    }
    piece(
      g,
      '#BBA6EA',
      shape([[50, 54], [74, 66], [80, 104], [94, 132], [64, 124], [50, 136], [36, 124], [6, 132], [20, 104], [26, 66]])
    );
    ink(g, '#9C86D0', E(50, 126, 22, 6));
    piece(g, '#F4ECDC', E(50, 134, 4, 6), 0.3);
  }
};
/** a bluebell beside the trail: 0 shut, its head bowed, 1 open, its bells out */
const BLUEBELL = {
  w: 90,
  h: 160,
  frames: 2,
  size: 0.46,
  thing: true,
  draw(g, f) {
    piece(g, '#6f9670', shape([[40, 150], [22, 110], [30, 96], [44, 140]]), 0.4);
    piece(g, '#5f8665', C(46, 150, 46, 36, 3), 0.3);
    if (!f) {
      piece(g, '#5f8665', C(46, 38, 60, 46, 3), 0.3);
      for (const [x, y] of [[62, 56], [60, 82], [56, 106]]) piece(g, '#7E8FC8', E(x, y, 6, 10));
      return;
    }
    piece(g, '#5f8665', C(46, 36, 62, 30, 3), 0.3);
    for (const [x, y, s] of [[64, 40, 1], [26, 70, -1], [64, 92, 1], [28, 118, -1]]) {
      piece(g, '#5f8665', C(46, y - 6, x - s * 6, y - 6, 2), 0.2);
      piece(g, '#8FA6E6', shape([[x - 9, y - 12], [x + 9, y - 12], [x + 12, y + 8], [x + 4, y + 4], [x, y + 10], [x - 4, y + 4], [x - 12, y + 8]]));
    }
  }
};
/** a low bough asleep, folded down between two trunks: a branch with drooping fronds */
const BOUGH = {
  w: 320,
  h: 120,
  draw(g) {
    piece(g, '#7A5A3E', C(10, 30, 310, 34, 6, 6), 0.5);
    for (let i = 0; i < 9; i++) {
      const x = 28 + i * 34,
        y = 34 + Math.sin(i * 1.7) * 3,
        L = 56 + ((i * 37) % 4) * 9;
      piece(
        g,
        i % 2 ? '#4F7A58' : '#5f8665',
        shape([[x - 16, y - 4], [x + 16, y - 4], [x + 14, y + L * 0.5], [x + 6, y + L * 0.8], [x, y + L], [x - 6, y + L * 0.8], [x - 14, y + L * 0.5]])
      );
    }
  }
};
/** the gate: two boughs folded across the trail, crossing over it */
const GATEBOUGHS = {
  w: 300,
  h: 240,
  draw(g) {
    for (const [a, b] of [
      [[14, 222], [286, 36]],
      [[286, 222], [14, 36]]
    ]) {
      piece(g, '#7A5A3E', C(...a, ...b, 8, 5), 0.6);
      for (let k = 1; k < 7; k++) {
        const t = k / 7,
          x = a[0] + (b[0] - a[0]) * t,
          y = a[1] + (b[1] - a[1]) * t;
        piece(g, k % 2 ? '#4F7A58' : '#5f8665', shape([[x - 14, y], [x + 14, y], [x + 10, y + 36], [x, y + 48], [x - 10, y + 36]]));
      }
    }
  }
};
/** ferns asleep: tight green curls on short stems */
const FIDDLE = {
  w: 170,
  h: 120,
  draw(g) {
    for (const [x, h, s] of [[34, 70, 1], [66, 92, -1], [98, 80, 1], [130, 64, -1]]) {
      piece(g, '#5d8649', C(x, 116, x + s * 4, 116 - h, 5, 4), 0.3);
      const cx = x + s * 4 + s * 12,
        cy = 116 - h;
      piece(g, '#6f9a5a', E(cx, cy, 15, 14), 0.5);
      ink(g, '#5d8649', E(cx + s * 2, cy + 1, 7, 6));
      ink(g, '#87ad6c', E(cx + s * 3, cy + 1, 3, 3));
    }
  }
};
/** the harpist's dream in his thought bubble: his harp whole, notes flying, and the gate's boughs lifting */
const DREAM = {
  w: 220,
  h: 170,
  draw(g) {
    harpIn(g, 54, 150, 6);
    for (const [x, y] of [[96, 50], [116, 28], [132, 58]]) noteIn(g, x, y);
    piece(g, '#7A5A3E', C(140, 160, 168, 70, 5, 4), 0.4);
    piece(g, '#7A5A3E', C(206, 160, 178, 70, 5, 4), 0.4);
    piece(g, '#5f8665', shape([[150, 70], [174, 40], [200, 70], [176, 84]]));
  }
};
/** and how they were lost: a gust blowing three little curls of string off his harp */
const BLOWN = {
  w: 220,
  h: 170,
  draw(g) {
    harpIn(g, 54, 150, 3);
    for (const [y, w] of [[54, 1], [84, 0.8], [112, 1]]) line(g, '#A9C6E0', 6, [[70, y], [120, y - 8 * w], [170, y + 4]]);
    HARP_LOST.forEach(([, col], i) => {
      const x = 150 + i * 22,
        y = 44 + i * 34;
      for (let k = 0; k < 10; k++) {
        const a = k * 0.7,
          r = 3 + k * 1.1;
        piece(g, col, E(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6, 2.6), 0.2);
      }
    });
  }
};
function harpIn(g, x, y, strings) {
  piece(g, '#CF9C35', C(x, y, x + 20, y - 120, 7, 5), 0.5);
  piece(g, '#E6B748', C(x + 20, y - 120, x + 76, y - 96, 6, 5), 0.5);
  piece(g, '#E6B748', C(x + 76, y - 96, x + 70, y, 5, 5), 0.5);
  piece(g, '#CF9C35', C(x - 4, y, x + 74, y, 6, 6), 0.5);
  for (let i = 0; i < 6; i++) {
    if (i >= strings) continue;
    const sx = x + 16 + i * 10;
    line(g, i % 2 ? '#D8574F' : '#A9825A', 2, [[sx, y - 4], [sx + 2, y - 100 + i * 4]]);
  }
}
function noteIn(g, x, y) {
  piece(g, '#4B3D3D', E(x, y + 16, 9, 7, -0.4), 0.3);
  piece(g, '#4B3D3D', C(x + 7, y + 14, x + 8, y - 16, 2.2), 0.2);
  piece(g, '#4B3D3D', C(x + 8, y - 16, x + 20, y - 8, 2.2), 0.2);
}

/* ---------------- the glade ---------------- */
// the glade's edge, from the west shore round to the east (docs/islands/bos-harp-plan.md "The landing glade"): along trunks
// that stand there today, the gate where the main trail leaves the glade. Its ends are carried on to the water
const EDGE0 = [
  [0.3, 12.2], [0.45, 11.4], [0.9, 9.4], [0.8, 8.2], [1.0, 6.7], [2.7, 6.5], [4.6, 6.7], [6.2, 5.6], [8.4, 5.4],
  [9.9, 5.3], [11.5, 3.8], [13.3, 3.9], [14.7, 4.0], [16.0, 4.1], [16.4, 5.6], [16.0, 7.1], [16.9, 8.4]
];
const GATE_I = 7;
// the bluebells along the main trail, from the gate up to the beech's ring, on alternate sides
const BLUES = [[5.5, 4.7], [5.3, 3.7], [3.9, 3.0], [3.3, 3.7], [2.1, 2.5], [1.8, 3.3]];

/**
 * o: { harp (the harpist's toy, folk.js musician), wood (woodland.js), leaves (leafpile.js), pileI (which pile hides a string),
 *      trees (the loose pines), ground(x, z), land(x, z), beech [x, z], solidsBefore (how many solids the set had) }
 */
export function forestWake(S, o) {
  const { girl, sfx, root } = S,
    W = p => S.at(p),
    { harp, wood, leaves } = o,
    hf = harp.f;
  const STORY = !new URLSearchParams(location.search).has('set');
  const gear = S.gear;
  const asleepNow = () =>
    !gear.forestAwake && STORY && (S.quest.stage === 'dream' || S.quest.stage === 'zoek');

  /* the edge: snapped to the trunks that stand there, its ends carried on to the water */
  const pines = S.solids.filter(q => Math.abs(q.r - 0.32) < 0.01);
  const EDGE = EDGE0.map(([x, z], i) => {
    if (i === 0 || i === EDGE0.length - 1 || i === GATE_I) return [x, z];
    const t = pines.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
    return Math.hypot(t.x - x, t.z - z) < 0.6 ? [t.x, t.z, true] : [x, z];
  });
  const carry = (a, b) => {
    const dx = a[0] - b[0],
      dz = a[1] - b[1],
      d = Math.hypot(dx, dz);
    let last = a;
    for (let s = 0.3; s < 5; s += 0.3) {
      const p = [a[0] + (dx / d) * s, a[1] + (dz / d) * s];
      if (!o.land(...p)) break;
      last = p;
    }
    return last;
  };
  EDGE.unshift(carry(EDGE[0], EDGE[1]));
  EDGE.push(carry(EDGE[EDGE.length - 1], EDGE[EDGE.length - 2]));
  const gateAt = EDGE.findIndex(p => p[0] === EDGE0[GATE_I][0] && p[1] === EDGE0[GATE_I][1]);
  const GLADE = [...EDGE, [EDGE[EDGE.length - 1][0] + 1, 40], [EDGE[0][0] - 1, 40]];
  const inGlade = (x, z) => inPoly(GLADE, x, z);
  const herIn = () => {
    const [ox, oz] = W([0, 0]);
    return inGlade(girl.x - ox, girl.z - oz);
  };

  // a solid all along it, so she cannot slip between the trunks (and taken away again when it wakes)
  const wall = [];
  for (let i = 0; i < EDGE.length - 1; i++) {
    const [ax, az] = EDGE[i],
      [bx, bz] = EDGE[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.ceil(L / 0.42));
    for (let k = 0; k < n; k++) wall.push(S.solid({ x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n, r: 0.36 }));
    // (the last point too, and past both ends a little way into the water: she must not slip round along the shore)
    if (i === EDGE.length - 2) wall.push(S.solid({ x: bx, z: bz, r: 0.36 }));
  }
  for (const [a, b] of [
    [EDGE[0], EDGE[1]],
    [EDGE[EDGE.length - 1], EDGE[EDGE.length - 2]]
  ]) {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    for (const s of [0.4, 0.8, 1.2])
      wall.push(S.solid({ x: a[0] + ((a[0] - b[0]) / d) * s, z: a[1] + ((a[1] - b[1]) / d) * s, r: 0.36 }));
  }

  /* its cards: boughs between trunks that stand close, curled ferns along the rest; each kind a crowd of one draw */
  const crowd = (D, height, n) => {
    const proto = standCard(D, height),
      m = new THREE.InstancedMesh(proto.geometry, proto.material, n);
    m.customDepthMaterial = proto.customDepthMaterial;
    m.castShadow = true;
    m.frustumCulled = false;
    m.userData.live = true;
    root.add(m);
    const items = [];
    return {
      m,
      items,
      add(x, y, z, sx = 1) {
        const it = { x, y, z, sx, lift: 0, sy: 1, tilt: 0, on: true, wob: 0, at: 0 };
        items.push(it);
        return it;
      },
      draw() {
        const [cx, cz] = S.camAt(),
          ob = new THREE.Object3D();
        ob.rotation.order = 'YXZ';
        items.forEach((it, i) => {
          const [wx, wz] = W([it.x, it.z]);
          ob.position.set(it.x, it.y + it.lift, it.z);
          ob.rotation.set(0, Math.atan2(cx - wx, cz - wz) * 0.85, it.tilt + Math.sin(it.wob * 14) * 0.06 * it.wob);
          ob.scale.set(it.on ? it.sx * (1 - it.lift * 0.3) : 0, it.on ? Math.max(0.001, it.sy) : 0, 1);
          ob.updateMatrix();
          m.setMatrixAt(i, ob.matrix);
        });
        m.count = items.length;
        m.instanceMatrix.needsUpdate = true;
      }
    };
  };
  const boughs = crowd(BOUGH, 0.72, 40),
    curls = crowd(FIDDLE, 0.5, 80),
    ferns = crowd({ w: FERNCARD.w, h: FERNCARD.h, draw: g => FERNCARD.draw(g, 1) }, 0.55, 80);
  const proto = (D, h) => standCard(D, h);
  for (let i = 0; i < EDGE.length - 1; i++) {
    if (i === gateAt - 1 || i === gateAt) continue; // (the gate has boughs of its own)
    const [ax, az, at] = EDGE[i],
      [bx, bz, bt] = EDGE[i + 1],
      L = Math.hypot(bx - ax, bz - az);
    const d = Math.hypot(EDGE0[GATE_I][0] - (ax + bx) / 2, EDGE0[GATE_I][1] - (az + bz) / 2);
    if (at && bt && L < 2.7) {
      const b = boughs.add((ax + bx) / 2, o.ground((ax + bx) / 2, (az + bz) / 2) + 0.12, (az + bz) / 2 + 0.05, (L - 0.3) / ((0.72 * BOUGH.w) / BOUGH.h));
      b.at = d;
    }
    const n = Math.max(1, Math.round(L / 0.7));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n,
        x = ax + (bx - ax) * t,
        z = az + (bz - az) * t + 0.08;
      if (pines.some(q => Math.hypot(q.x - x, q.z - z) < 0.42)) continue;
      const y = o.ground(x, z) + 0.01;
      const c = curls.add(x, y, z, 0.9 + ((k * 7) % 3) * 0.12);
      const f = ferns.add(x, y, z, c.sx);
      f.sy = 0;
      c.at = f.at = d + t * 0.1;
      c.fern = f;
    }
  }
  // the gate: two boughs folded across the trail and three bells hanging shut where they cross
  const [gx, gz] = EDGE0[GATE_I];
  const gate = proto(GATEBOUGHS, 1.75);
  gate.position.set(gx, o.ground(gx, gz), gz + 0.05);
  gate.scale.x = 1.0;
  gate.userData.live = true;
  root.add(gate);
  const bells = [-0.32, 0, 0.32].map((dx, i) => {
    const b = S.figure('klokbloem' + i, BELL);
    [b.x, b.z] = W([gx + dx, gz + 0.12]);
    b.floatY = b.y = 0.95 + (i === 1 ? 0.12 : 0);
    b.face = 1;
    b.ring = 0;
    b.act = () => {
      b.tilt = Math.sin(b.ring * 9 + i) * 0.22 * b.ring;
    };
    return b;
  });
  // (one generous target over the whole gate: a small finger anywhere on it rings the next bell)
  const gateHit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.3), new THREE.MeshBasicMaterial({ visible: false }));
  gateHit.position.set(gx, o.ground(gx, gz) + 0.85, gz + 0.15);
  gateHit.userData.live = true;
  root.add(gateHit);
  S.tap(gateHit, () => bells[Math.min(2, waking ? waking.taps : 1)].onTap(), 'boshek');
  // the bluebells along the main trail (always there: shut while the forest sleeps)
  const blues = BLUES.map(([x, z], i) => {
    const b = S.figure('boshyacint' + i, BLUEBELL);
    [b.x, b.z] = W([x, z]);
    b.face = i % 2 ? -1 : 1;
    b.ring = 0;
    b.act = () => {
      b.tilt = Math.sin(b.ring * 8) * 0.15 * b.ring;
    };
    b.onTap = () => {
      if (b.frame !== 1) return;
      b.ring = 1;
      sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.5);
    };
    return b;
  });

  /* ---------------- the three strings and where they hide ---------------- */
  const [px0, pz0] = o.pileAt;
  const pineT = o.trees.reduce((a, b) => (Math.hypot(b.x - 3.7, b.z - 8.2) < Math.hypot(a.x - 3.7, a.z - 8.2) ? b : a));
  const cap4 = wood.capAt(4) || [14.57, 6.86];
  const spot = (x, z, alt) => (S.heightAt(...W([x, z])) === null ? alt : [x, z]);
  const HIDES = {
    1: { kind: 'pile', at: [px0 + 0.15, pz0 + 0.25] },
    2: { kind: 'pine', at: [pineT.x + 0.45, pineT.z + 0.35], high: [pineT.x + 0.1, o.ground(pineT.x, pineT.z) + pineT.top * 0.72, pineT.z + 0.12] },
    3: { kind: 'corner', at: spot(2.5, 10.6, [3.1, 10.3]) },
    4: { kind: 'toad', at: [cap4[0] + 0.4, cap4[1] + 0.4] },
    5: { kind: 'fern', at: [9.1, 6.05] }
  };
  // the first game ever on this phone hides them at 1, 3 and 4 (none in sight from where she lands); every later new game
  // takes the next three of the five (how many times the forest has woken here, in the browser; the pick is kept in the
  // save, so a game keeps its places)
  const COMBOS = [[1, 3, 4], [2, 4, 5], [1, 2, 5], [3, 4, 5], [1, 2, 3], [2, 3, 4], [1, 4, 5], [1, 3, 5]];
  const ROUNDS = 'eh-paper-bos-wakker';
  const rounds = () => {
    try {
      return +localStorage.getItem(ROUNDS) || 0;
    } catch (e) {
      return 0;
    }
  };
  const chosen = () => {
    if (gear.forestPick === undefined) gear.forestPick = rounds() % COMBOS.length;
    return COMBOS[gear.forestPick % COMBOS.length];
  };
  // the curled fern that holds one: a card of its own, so a finger finds it
  const fern5 = proto(FIDDLE, 0.55);
  fern5.position.set(9.1, o.ground(9.1, 5.5) + 0.01, 5.62);
  fern5.userData.live = true;
  root.add(fern5);
  let fern5open = 0;

  // (what was found and given lives in the save, which is read after the island is built: so asked each time, and laid
  // out on the first frame, `arrange`)
  const given = () => gear.forestStrings || (gear.forestStrings = []),
    foundL = () => gear.forestFound || (gear.forestFound = []);
  const tied = () => given().length;
  const strings = [0, 1, 2].map(i => {
    const f = S.figure('harpsnaar' + i, SNAAR);
    f.fx = true; // (it comes out from under things with a little puff: not a pop the watchdog should count)
    f.g.visible = false;
    f.setFrame && f.setFrame(i);
    f.face = 1;
    return { f, i, place: 0, state: 'hidden', t: 0, from: null };
  });
  // the string with colour i belongs to the i-th chosen place
  const arrange = () => {
    const c = chosen();
    strings.forEach((s, i) => {
      s.place = c[i];
      s.state = given().includes(c[i]) ? 'given' : foundL().includes(c[i]) ? 'found' : 'hidden';
      s.f.g.visible = s.state === 'found';
      s.f.floatY = undefined;
      if (s.state === 'found') put(s, HIDES[s.place].at);
    });
  };
  const put = (s, [x, z]) => {
    [s.f.x, s.f.z] = W([x, z]);
    s.f.y = o.ground(x, z) + 0.02;
    s.f.floatY = s.f.y;
  };
  let held = null,
    lastFind = 0,
    heard = () => !!gear.forestHeard;
  // a found string comes out where she can see it, with a soft pluck of its own note and a puff of glitter
  const reveal = s => {
    if (s.state !== 'hidden' || !heard() || !asleep) return false;
    s.state = 'found';
    foundL().push(s.place);
    S.save();
    lastFind = 0;
    const h = HIDES[s.place];
    put(s, h.at);
    s.f.g.visible = true;
    if (h.kind === 'pine') {
      s.drop = { t: 0, from: h.high };
      [s.f.x, s.f.z] = W([h.high[0], h.high[2]]);
      s.f.floatY = s.f.y = h.high[1];
    } else s.f.hopV = 2.2;
    const [wx, wz] = W(h.at);
    S.confetti(wx, o.ground(...h.at) + 0.3, wz, ['#fff6d8', HARP_LOST[s.i][1], '#f2c65c'], 8, S.starGeo, 1.2);
    sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, 0.7);
    return true;
  };
  const stringAt = place => strings.find(s => s.place === place);
  // the hiding places answer: the pile kicked, the pine shaken, the toadstool sung, the fern tapped, the corner walked into
  pineT.onShake = () => {
    const s = stringAt(2);
    if (s) reveal(s);
  };
  wood.onSing = i => {
    const s = stringAt(4);
    if (i === 4 && s) reveal(s);
  };
  S.tap(fern5, () => {
    sfx.rustle();
    const s = stringAt(5);
    // (it unrolls, sleepily, only to let go of what it holds; else it shivers and stays curled)
    if (s && reveal(s)) fern5open = 0.01;
    else fern5.userData.wob = 1;
  });
  // (the west pile: a tap walks her through it, as walking into it kicks it)
  const pileHit = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  pileHit.scale.set(1.1, 0.5, 0.8);
  pileHit.position.set(px0, o.ground(px0, pz0) + 0.1, pz0);
  pileHit.userData.live = true;
  root.add(pileHit);
  S.tap(pileHit, () => S.walkThen(...W([px0 + 0.1, pz0 + 0.1]), () => {}, 0.3));

  // picking one up, carrying it, putting it down
  const take = s => {
    if (s.state !== 'found') return;
    s.state = 'held';
    held = s;
    sfx.hop();
    S.hands.take(me, () => drop(s));
  };
  const drop = s => {
    if (held !== s) return;
    held = null;
    s.state = 'found';
    const [ox, oz] = W([0, 0]);
    put(s, [girl.x - ox + girl.face * 0.3, girl.z - oz + 0.1]);
    s.dropAt = [girl.x - ox + girl.face * 0.3, girl.z - oz + 0.1];
    if (girl.poseName === 'hold') girl.poseName = null;
  };
  strings.forEach(s => {
    s.f.onTap = () => {
      if (s.state !== 'found' || S.playing()) return;
      S.walkThen(s.f.x, s.f.z + 0.15, () => take(s), 0.5);
    };
  });
  const me = {};

  /* ---------------- the harpist ---------------- */
  // his drawing: strings missing while it sleeps (people2.js: frames 4-15), and a pose of his own in the films
  let pose = null,
    tune = null;
  const act0 = hf.act;
  hf.act = tick => {
    act0(tick);
    const p = pose !== null ? pose : hf.frame % 4,
      t = asleep ? tied() : 3;
    hf.setFrame(p + (t < 3 ? 4 * (t + 1) : 0));
  };
  const listenTap = hf.onTap;
  // (a string in her hands is given to him: she walks up to him and hands it over, paper.js offers)
  S.offer(
    to => {
      if (to !== hf || !held) return false;
      give();
      return 'snaar';
    },
    f => (held && (!f || f === hf) ? 'snaar' : null)
  );
  hf.onGift = k => k === 'snaar';
  hf.onTap = () => {
    if (!asleep) return listenTap();
    if (S.playing() || film) return;
    if (tied() >= 3) return startWaking();
    if (!heard()) return startProblem();
    // (he plays what he can, and the nearest string still hidden answers with its own note)
    brokenTune(1);
    const s = nearestHidden();
    if (s) setTimeout(() => glint(s, true), 1500);
  };
  const broken = () => {
    const t = tied();
    return ['C4 D4 E4', 'C4 D4 E4 C4 C4 D4 E4 C4', 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2'][Math.min(2, t)];
  };
  let tuneT = 0,
    plucking = 0;
  const brokenTune = (vol = 1) => {
    if (tune && tune.stop) tune.stop();
    tune = sfx.tune(broken(), 'harp', 0.38, vol);
    plucking = tune.dur;
    // (and at the gap, a dull pluck of nothing)
    setTimeout(() => asleep && sfx.tune('G2:.4', 'guitar', 0.38, 0.7 * vol), tune.dur * 1000 + 150);
  };

  /* ---------------- films ---------------- */
  // where she stands by him: right of him, before his harp, clear of the toadstools (in front she hid him; left of him a
  // pine stood between her and the waking's wide shot). Her sister comes to the other side
  const SPOT = [14.75, 7.65],
    ZUS = [12.7, 8.05]; // (clear of the pine at (11.48, 8.51), which hid her from the wide shot at (11.9, 7.45))
  let film = null;
  const still = (ax, az, span, rise, ly = 0.4, yaw = 0) => {
    const [x, z] = W([ax, az]);
    return { ax: x, az: z, fx: 0, fz: 0, fy: 1, lag: 1, span, tall: span * 0.75, rise, riseTall: rise + 0.12, ly, yaw, dof: 0.8, range: 2, min: 3 };
  };
  const filmToy = (shot, look, step, lets = null) => ({ cinema: true, rate: 0.9, shot, look: W(look), step, lets });
  const stand = () => {
    girl.walking = false;
    girl.view = 'side';
    girl.face = Math.sign(hf.x - girl.x) || 1;
  };
  const sad = bubbleOver(S, 'harpdroom', DREAM, 0, 1.05),
    blown = bubbleOver(S, 'harpwind', BLOWN, 0, 1.05);
  // his problem, without words (about 13 s): he nods, plays three notes and plucks air at the gap, looks at the gate and
  // dreams of it lifting to his song, then of the gust that blew his strings away, and holds his harp out to her
  const startProblem = () => {
    S.walkThen(
      ...W(SPOT),
      () => {
        if (film || S.playing()) return;
        let t = 0;
        const beats = [];
        const at = (s, fn) => beats.push([s, fn]);
        at(0.6, () => (hf.hopV = 1.4));
        at(1.6, () => brokenTune(1));
        at(5.0, () => {
          pose = 0;
          hf.face = -1;
          sad.show(3.4, hf);
        });
        at(8.8, () => blown.show(3.0, hf));
        at(12.2, () => {
          hf.face = 1;
          pose = 3;
          sfx.hum(0.8);
        });
        at(14.0, () => {
          pose = null;
          gear.forestHeard = true;
          lastFind = 0;
          S.save();
          end();
        });
        // (looking up a little: his thoughts go over his head)
        film = filmToy(still(13.9, 7.1, 9, 0.3, 1.0), [13.9, 7.1], dt => {
          stand();
          t += dt;
          while (beats.length && t >= beats[0][0]) beats.shift()[1]();
        });
        S.play(film);
      },
      0.6
    );
  };
  const end = () => {
    if (S.playing() === film) S.stopPlay();
    film = null;
  };
  // a string given: he ties it on, plucks it, and plays as much of the song as he now can (about 7 s); the wood stirs
  function give() {
    const s = held;
    if (!s) return;
    S.hands.free(me);
    held = null;
    if (girl.poseName === 'hold') girl.poseName = null;
    s.state = 'tying';
    s.t = 0;
    const [hx, hz] = [hf.x, hf.z],
      from = [s.f.x, s.f.y, s.f.z];
    let t = 0,
      done = false,
      played = null;
    const n = tied() + 1;
    const song = ['C4 D4 E4 C4 C4 D4 E4 C4', 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2'][n - 1];
    film = filmToy(still(13.9, 7.0, 6.8, 0.3, 0.6), [13.9, 7.0], dt => {
      stand();
      t += dt;
      const k = Math.min(1, t / 0.7);
      s.f.x = from[0] + (hx + 0.35 - from[0]) * k;
      s.f.z = from[2] + (hz + 0.05 - from[2]) * k;
      s.f.floatY = s.f.y = from[1] + (1.1 - from[1]) * k + Math.sin(k * Math.PI) * 0.5;
      if (k >= 1 && !done) {
        done = true;
        s.state = 'given';
        s.f.g.visible = false;
        given().push(s.place);
        gear.forestFound = foundL().filter(p => p !== s.place);
        S.save();
        hf.hopV = 1.2;
        S.confetti(hx, 1.2, hz, ['#fff6d8', HARP_LOST[s.i][1], '#f2c65c'], 10, S.starGeo, 1.6);
        sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, 1);
        if (n === 3) {
          end();
          return startWaking();
        }
      }
      if (done && !played && t > 1.4) {
        played = sfx.tune(song, 'harp', 0.38, 1);
        plucking = played.dur;
        s.songAt = t;
      }
      if (s.songAt !== undefined) {
        const st = t - s.songAt;
        // after the first, the ring's toadstools hop one by one on the beat; after the second, the gate stretches and
        // its bells swing, muffled, and sag back
        if (n === 1) for (let i = 0; i < 5; i++) if (st > 0.38 * (i + 1) && st - dt <= 0.38 * (i + 1)) wood.hop(i);
        if (n === 2 && st > 3.4 && st - dt <= 3.4) {
          stretch = 1;
          bells.forEach(b => (b.ring = 0.6));
          sfx.tune('C3:.5 G2:.5', 'guitar', 0.38, 0.45);
        }
        if (st > played.dur + 0.6) {
          s.songAt = undefined;
          end();
        }
      }
      // (never longer than this, whatever the sound does: a film that waits for nothing holds her for ever)
      if (t > 14) {
        s.songAt = undefined;
        end();
      }
    });
    S.play(film);
  }
  let stretch = 0;

  // the waking (about 35 s with her taps). W0 the strung harp sparkles, her sister runs in to listen; W1 "Vader Jacob"
  // twice, the toadstools sing along; W2 "slaapt gij nog", paper notes drift to the gate and the boughs stir; W3 "alle
  // klokken luiden": the bells open and wait for her; W4 her taps, bim bam bom: the edge lifts, the ferns unroll, the
  // bluebells open from the gate up to the beech, the camera goes along; W5 the last bim bam bom, a look at the beech
  // in the sun, and back to her. No cut anywhere
  let waking = null;
  function startWaking() {
    const w = { t: 0, phase: 0, taps: 0, wait: 0, glide: 0 };
    waking = w;
    const zus = come(S, me, W([10.5, 12.0]));
    if (zus) zus.onTap = () => {};
    sfx.tune('C4:.25 E4:.25 G4:.25 C5:.25 E5:.25 G5:.25 C6:1', 'harp', 0.3, 1);
    S.confetti(hf.x, 1.4, hf.z, ['#fff6d8', '#f2c65c', '#F4A6C4'], 16, S.starGeo, 2.2);
    const wide = still(9.8, 7.2, 11, 0.34, 0.6),
      at = (s, fn) => w.beats.push([s, fn]);
    w.beats = [];
    at(3, () => (tune = sfx.tune('C4 D4 E4 C4 C4 D4 E4 C4', 'harp', 0.42, 1)));
    for (let i = 0; i < 8; i++) at(3 + i * 0.42, () => wood.hop(i % 5, false));
    at(6.6, () => (tune = sfx.tune('C4 D4 E4 C4 C4 D4 E4 C4', 'harp', 0.42, 1)));
    for (let i = 0; i < 8; i++) at(6.6 + i * 0.42, () => wood.hop(i % 5, true));
    at(10.4, () => (tune = sfx.tune('E4 F4 G4:2 E4 F4 G4:2', 'harp', 0.42, 1)));
    for (let i = 0; i < 6; i++)
      at(10.4 + i * 0.5, () => {
        const k = i / 5,
          [ax, az] = [13.4 + (gx - 13.4) * k, 6.6 + (gz + 0.4 - 6.6) * k];
        const [wx, wz] = W([ax, az]);
        S.confetti(wx, 1.4 + Math.sin(k * 3) * 0.3, wz, ['#4B3D3D', '#fff6d8'], 3, S.starGeo, 0.6);
        boughs.items.forEach(b => (b.wob = Math.max(b.wob, 0.6)));
        stretch = 0.5;
      });
    at(13.6, () => {
      w.phase = 3;
      bells.forEach(b => {
        b.setFrame(1);
        b.ring = 1;
      });
      sfx.tune('G4:.5 G4:.5 G4 F4 E4:2', 'harp', 0.42, 1);
    });
    film = filmToy(
      wide,
      [9.8, 7.2],
      dt => {
        stand();
        w.t += dt;
        while (w.beats.length && w.t >= w.beats[0][0]) w.beats.shift()[1]();
        if (zus && mine(S, me)) {
          if (run(zus, ...W(ZUS), dt)) {
            zus.walking = false;
            zus.face = Math.sign(hf.x - zus.x) || 1;
          }
        }
        if (w.phase === 3) {
          // waiting for her taps: the harp keeps the line going softly, and after a while the next bell sparkles
          w.wait += dt;
          if (w.wait > 6 && w.wait - dt <= 6) hintBell();
          if (w.wait > 12) {
            w.wait = 0;
            sfx.tune('G4:.5 G4:.5 G4 F4 E4:2', 'harp', 0.42, 0.5);
          }
        }
        if (w.phase === 4) {
          // over the gate and up the trail behind the opening bluebells, to the beech in the sun, then back to her
          w.glide += dt;
          const k = Math.min(1, w.glide / 6);
          const bi = Math.floor(k * 6.99);
          blues.forEach((b, i) => {
            if (i <= bi && b.frame !== 1) {
              b.setFrame(1);
              b.ring = 1;
              sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.6);
              const [bx, bz] = BLUES[i];
              S.confetti(...[W([bx, bz])[0], 0.5, W([bx, bz])[1]], ['#8FA6E6', '#fff6d8'], 4, S.starGeo, 0.8);
            }
          });
          const path = [[gx, gz], ...BLUES, o.beech],
            u = Math.min(path.length - 1.001, k * (path.length - 1)),
            j = Math.floor(u),
            f = u - j,
            [lx, lz] = [path[j][0] + (path[j + 1][0] - path[j][0]) * f, path[j][1] + (path[j + 1][1] - path[j][1]) * f];
          if (w.glide < 9) {
            film.shot = still(lx, lz + 1.5, 10, 0.5, 0.5);
            film.look = W([lx, lz + 1.5]);
          } else {
            film.shot = wide;
            film.look = W([9.8, 7.2]);
          }
          if (w.glide > 8.2 && w.glide - dt <= 8.2) {
            sfx.tune('C4 G3 C4:2', 'harp', 0.5, 1);
            bells.forEach(b => (b.ring = 1));
            S.confetti(...[W(o.beech)[0], 3.2, W(o.beech)[1]], ['#fff6d8', '#f2c65c'], 14, S.starGeo, 2.6);
          }
          if (w.glide > 13) finish();
        }
      },
      ob => ob === gateHit || bells.some(b => isIn(ob, b.g))
    );
    S.play(film);
  }
  const isIn = (ob, g) => {
    for (let p = ob; p; p = p.parent) if (p === g) return true;
    return false;
  };
  const hintBell = () => {
    const b = bells[Math.min(2, waking ? waking.taps : 0)];
    S.confetti(b.x, (b.y || 1) + 0.2, b.z, ['#fff6d8', '#f2c65c'], 6, S.starGeo, 0.9);
  };
  // her taps on the bells: bim, bam, bom, whichever bell she taps
  const BIMBAM = ['C4', 'G3', 'C4'];
  bells.forEach(b => {
    b.onTap = () => {
      b.ring = 1;
      if (!waking || waking.phase !== 3) {
        // (asleep: a bell nods with a muffled tok)
        sfx.tune('A2:.3', 'guitar', 0.38, 0.5);
        return;
      }
      const w = waking;
      sfx.tune(BIMBAM[w.taps] + ':2', 'harp', 0.5, 1);
      sfx.tune(BIMBAM[w.taps], 'musicbox', 0.5, 0.6);
      w.taps++;
      w.wait = 0;
      S.confetti(b.x, (b.y || 1) + 0.1, b.z, ['#BBA6EA', '#fff6d8', '#f2c65c'], 8, S.starGeo, 1.4);
      if (w.taps === 1) lift(0.45);
      if (w.taps === 2) {
        lift(1);
        unroll();
      }
      if (w.taps === 3) {
        w.phase = 4;
        w.glide = 0;
        openGate();
      }
    };
  });
  // the edge's wave goes out from the gate: each card a little later the further it is
  let liftTo = 0,
    liftT = -1,
    unrollT = -1,
    gateUp = 0,
    gateTo = 0;
  const lift = to => {
    liftTo = to;
    liftT = 0;
    // (the gate only stretches: it folds away at the third bell, openGate)
    stretch = 1;
  };
  const unroll = () => (unrollT = 0);
  const openGate = () => {
    gateTo = 1;
    sfx.rustle();
  };
  // (the gate folds away over a little over a second)
  function finish() {
    try {
      localStorage.setItem(ROUNDS, String(rounds() + 1));
    } catch (e) {}
    gear.forestAwake = true;
    S.save();
    waking = null;
    end();
    if (mine(S, me)) home(S, me, 1);
    S.confetti(girl.x, 1.4, girl.z, ['#F4A6C4', '#fff6d8', '#f2c65c'], 12, S.heartGeo, 1.6);
    S.coins.reward('bos-wakker', hf.x, 1.6, hf.z);
  }

  /* ---------------- hints, now and then ---------------- */
  // (a string still to bring him: hidden, or found and lying about; where it is, in the set's measure)
  const lying = s => {
    const [ox, oz] = W([0, 0]);
    return s.state === 'hidden' ? HIDES[s.place].at : [s.f.x - ox, s.f.z - oz];
  };
  const nearestHidden = () => {
    const [ox, oz] = W([0, 0]);
    let best = null,
      bd = 1e9;
    for (const s of strings) {
      if (s.state !== 'hidden' && !(s.state === 'found' && !s.drop)) continue;
      const [x, z] = lying(s),
        d = Math.hypot(girl.x - ox - x, girl.z - oz - z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best && { s: best, d: bd };
  };
  const glint = (q, loud = false) => {
    const s = q.s || q,
      h = HIDES[s.place],
      at = lying(s),
      [x, y, z] = h.kind === 'pine' && s.state === 'hidden' ? h.high : [at[0], o.ground(...at) + 0.15, at[1]],
      [wx, wz] = W([x, z]);
    S.confetti(wx, y + 0.1, wz, ['#fff6d8', '#f2c65c'], 3, S.starGeo, 0.5);
    sfx.tune(STRING_NOTE[s.i], 'harp', 0.38, loud ? 0.5 : 0.22);
  };

  /* ---------------- every frame ---------------- */
  let asleep = true,
    passRings = 0,
    outFor = 0,
    laid = false,
    askAt = -9,
    giveAt = -9,
    clock = 0,
    nextGlint = 0,
    nextTune = 2,
    trail = 0,
    hinted25 = false;
  const wakeQuietly = () => {
    gear.forestAwake = true;
    S.save();
  };
  const show = on => {
    for (const s of wall) on ? s.move(s.x, s.z, 0.36) : s.move(s.x, s.z, 0);
    gate.visible = on;
    bells.forEach(b => (b.g.visible = on));
    fern5.visible = on && !fern5open;
    pileHit.visible = true;
  };
  me.step = ({ dt }) => {
    clock += dt;
    sad.step(dt);
    blown.step(dt);
    const was = asleep;
    // (a forest that should no longer sleep: a save loaded, the story moved on, she is somewhere past the edge)
    if (asleep && !waking) {
      if (!asleepNow()) asleep = false;
      else if (S.where() === 'bos' && !herIn() && !S.playing()) {
        // (outside the glade for a moment, not a frame: a step of the way-finding on the bridge's end is not her past it)
        outFor += dt;
        if (outFor > 0.6) {
          wakeQuietly();
          asleep = false;
        }
      } else outFor = 0;
    }
    if (was && !asleep) {
      show(false);
      boughs.items.forEach(b => (b.on = false));
      curls.items.forEach(c => (c.on = false));
      ferns.items.forEach(f => (f.sy = 1));
      blues.forEach(b => b.setFrame(1));
      strings.forEach(s => (s.f.g.visible = false));
      if (held) {
        S.hands.free(me);
        held = null;
      }
    }
    if (!laid) {
      laid = true;
      arrange();
      show(asleep);
      blues.forEach(b => b.setFrame(asleep ? 0 : 1));
      if (!asleep) {
        boughs.items.forEach(b => (b.on = false));
        curls.items.forEach(c => (c.on = false));
        ferns.items.forEach(f => (f.sy = 1));
      }
    }
    // the waking's waves
    if (liftT >= 0) {
      liftT += dt;
      for (const b of boughs.items) {
        const k = Math.max(0, Math.min(1, (liftT - b.at * 0.12) / 1.2));
        const want = liftTo * k;
        if (want > b.lift) b.lift = want;
        b.tilt = -0.2 * b.lift;
        // (they fold up out of the way, to nothing)
        b.sy = Math.max(0.001, 1 - b.lift);
        if (b.lift >= 1) b.on = false;
      }
    }
    if (unrollT >= 0) {
      unrollT += dt;
      for (const c of curls.items) {
        const k = Math.max(0, Math.min(1, (unrollT - c.at * 0.1) / 0.8));
        c.sy = 1 - k;
        if (k >= 1) c.on = false;
        if (c.fern) c.fern.sy = Math.max(c.fern.sy, Math.max(0, k * 1.4 - 0.4));
      }
    }
    if (gateUp < gateTo) gateUp = Math.min(gateTo, gateUp + dt * 0.7);
    if (stretch > 0) stretch = Math.max(0, stretch - dt * 0.7);
    // (opening, the gate folds up into the trees like a page of a pop-up book, its bells with it, until nothing is left)
    const fold = gateUp * gateUp;
    gate.position.y = o.ground(gx, gz) + fold * 1.2 + Math.sin(stretch * Math.PI) * 0.18;
    gate.scale.set(1 - fold * 0.3, Math.max(0.01, 1 - fold), 1);
    bells.forEach((b, i) => {
      b.floatY = b.y = 0.95 + (i === 1 ? 0.12 : 0) + fold * 1.7;
      b.g.scale.setScalar(Math.max(0.01, 1 - fold));
      b.ring = Math.max(0, b.ring - dt * 0.8);
      if (gateUp >= 1) {
        b.fx = true;
        b.g.visible = false;
      }
    });
    if (gateUp >= 1) gate.visible = false;
    // (a hidden thing takes no tap: once the gate is gone her taps there are for the trail again)
    gateHit.visible = asleep && gateUp < 1;
    for (const b of boughs.items) b.wob = Math.max(0, b.wob - dt * 0.6);
    blues.forEach((b, i) => {
      b.ring = Math.max(0, b.ring - dt * 0.9);
      // (open, each rings softly as she walks by: once, until she has gone on a little way)
      const d = Math.hypot(girl.x - b.x, girl.z - b.z);
      if (b.frame === 1 && !waking && girl.walking && d < 0.7 && !b.rang) {
        b.rang = true;
        b.ring = 0.7;
        passRings++;
        sfx.tune(['C5', 'A4', 'G4', 'E4', 'D4', 'C4'][i], 'musicbox', 0.4, 0.3);
      }
      if (d > 1.6) b.rang = false;
    });
    fern5.visible = asleep && fern5open < 1;
    if (fern5open > 0 && fern5open < 1) fern5open = Math.min(1, fern5open + dt);
    fern5.scale.y = Math.max(0.01, 1 - fern5open);
    const fw = (fern5.userData.wob = Math.max(0, (fern5.userData.wob || 0) - dt * 1.5));
    fern5.rotation.z = Math.sin(fw * 18) * 0.08 * fw;
    // a wall that has lifted: she may pass
    if (!asleep && wall[0].r) show(false);
    if (waking && waking.phase === 4 && wall[0].r) for (const s of wall) s.move(s.x, s.z, 0);
    // (a crowd with nothing left standing is not drawn at all: the phone's draws, 2026-12-19)
    for (const c of [boughs, curls]) c.m.visible = c.items.some(i => i.on);
    ferns.m.visible = ferns.items.some(i => i.sy > 0.01);
    boughs.draw();
    curls.draw();
    ferns.draw();
    for (const m of [gate, fern5]) if (m.visible) m.userData.turn(S, m);
    // the strings: one dropping out of the pine, one in her hands, found ones she walks over
    const [ox, oz] = W([0, 0]);
    for (const s of strings) {
      if (s.drop) {
        s.drop.t += dt;
        const k = Math.min(1, s.drop.t / 1.4),
          [hx2, hy, hz2] = s.drop.from,
          [tx, tz] = HIDES[s.place].at;
        [s.f.x, s.f.z] = W([hx2 + (tx - hx2) * k + Math.sin(k * 9) * 0.15 * (1 - k), hz2 + (tz - hz2) * k]);
        s.f.floatY = s.f.y = hy + (o.ground(tx, tz) + 0.02 - hy) * k;
        if (k >= 1) s.drop = null;
      }
      if (s.state === 'found' && !s.drop && !S.playing() && girl.walking) {
        if (Math.hypot(girl.x - s.f.x, girl.z - s.f.z) < 0.4 && !held) take(s);
      }
      if (s.state === 'held') {
        if (S.where() !== 'bos') {
          // (she took it off the island: it waits where she found it)
          S.hands.free(me);
          held = null;
          s.state = 'found';
          put(s, HIDES[s.place].at);
          continue;
        }
        const h = S.hand();
        s.f.x = h.x + girl.face * 0.1;
        s.f.z = h.z + 0.05;
        s.f.floatY = s.f.y = h.y - 0.1;
        if (!S.playing()) girl.poseName = 'hold';
        // (near him with it: she gives it)
        if (!S.playing() && !film && Math.hypot(girl.x - hf.x, girl.z - hf.z) < 1.35 && clock > giveAt + 2) {
          giveAt = clock;
          S.walkThen(...W(SPOT), () => held && !film && give(), 0.5);
        }
      }
    }
    if (!asleep || S.where() !== 'bos') return;
    // the corner: walked into, its string is seen (it lies there all along, caught on a twig)
    const c3 = stringAt(3);
    if (c3 && c3.state === 'hidden' && heard()) {
      const [x, z] = HIDES[3].at;
      if (Math.hypot(girl.x - ox - x, girl.z - oz - z) < 1.6) reveal(c3);
    }
    // the west pile kicked about: what was under it shows
    const c1 = stringAt(1);
    if (c1 && c1.state === 'hidden' && heard() && leaves.heap(o.pileI) < 0.6) reveal(c1);
    // his broken tune now and then, softly from the east, until she has heard him out
    if (!film && !S.playing()) {
      const d = Math.hypot(girl.x - hf.x, girl.z - hf.z);
      // (all three tied but not awake yet: the game was left during the waking. It plays again when she comes to him)
      if (tied() >= 3) {
        if (d < 3.2) startWaking();
        return;
      }
      if (!heard()) {
        nextTune -= dt;
        if (nextTune <= 0 && herIn()) {
          nextTune = 7.5;
          brokenTune(Math.max(0.15, Math.min(0.7, 1.6 / Math.max(1, d))));
        }
        // (coming near him: he looks up and the little film of his problem plays; once she has walked off it asks again)
        if (d < 3.2 && clock > askAt + 3) {
          askAt = clock;
          startProblem();
        }
      }
    }
    if (plucking > 0) {
      plucking -= dt;
      pose = plucking > 0 && !film ? (Math.floor(clock * 4) % 2) : pose;
      if (plucking <= 0 && !film) pose = null;
    }
    // the hints, never from afar: a glint when she is close; after a while he plucks and the nearest answers; after
    // longer, little stars drift from his harp towards it
    if (heard() && !film && !S.playing() && !held && strings.some(s => s.state === 'hidden' || s.state === 'found')) {
      lastFind += dt;
      const q = nearestHidden();
      nextGlint -= dt;
      if (q && q.d < 3 && nextGlint <= 0) {
        nextGlint = 2.4;
        glint(q);
      }
      if (q && lastFind > 25 && !hinted25) {
        hinted25 = true;
        brokenTune(0.6);
        setTimeout(() => glint(q, true), 1500);
      }
      if (q && lastFind > 50) {
        trail -= dt;
        if (trail <= 0) {
          trail = 8;
          const [x, z] = lying(q.s);
          for (let k = 1; k <= 5; k++)
            setTimeout(() => {
              const [wx, wz] = W([13.6 + (x - 13.6) * (k / 5), 6.6 + (z - 6.6) * (k / 5)]);
              S.confetti(wx, 1.3 - k * 0.15, wz, ['#fff6d8', '#f2c65c'], 2, S.starGeo, 0.4);
            }, k * 260);
        }
      }
    } else if (!heard()) lastFind = 0;
    if (lastFind < 1) hinted25 = false;
  };
  me.state = () => ({
    asleep,
    heard: heard(),
    tied: tied(),
    found: [...foundL()],
    places: strings.map(s => [s.place, s.state, +s.f.x.toFixed(2), +s.f.z.toFixed(2)]),
    hides: Object.fromEntries(Object.entries(HIDES).map(([k, h]) => [k, W(h.at).map(v => +v.toFixed(2))])),
    held: held ? held.i : null,
    waking: waking ? { phase: waking.phase, taps: waking.taps, t: +waking.t.toFixed(1) } : null,
    film: !!film,
    bells: bells.map(b => [+b.x.toFixed(2), +(b.y || 0).toFixed(2), +b.z.toFixed(2)]),
    spot: W(SPOT),
    pine: W([pineT.x, pineT.z]),
    fern: W([9.1, 5.62]),
    pile: W([px0, pz0]),
    edge: EDGE.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]),
    inGlade: herIn(),
    passRings
  });
  me.wake = () => {
    // (for tests: the forest awake at once)
    gear.forestAwake = true;
    asleep = false;
    show(false);
  };
  return me;
}
