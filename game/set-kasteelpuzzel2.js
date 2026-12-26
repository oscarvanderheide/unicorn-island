// The tower stair's second room: the theatre of memories (docs/islands/kasteel-plan.md, beat 10). A toy theatre with a red
// curtain, a crank and a tray of wooden figures from the girls' own adventure.
//   the tray     twelve things stand on two steps under the stage. The finger lifts one and puts it anywhere on the stage;
//                a thing put on somebody goes into their hands, on their back (the wings) or into the nest. Out of the
//                theatre it goes back to its place on the step. A tap does it too: onto the boards, by itself
//   the crank    rolls the painted places by behind the stage, both ways, as far as the finger turns it. Every place keeps
//                what she built there
//   the cord     pull it and the curtain falls, three knocks, and up it goes on her own play. What happens is worked out in
//                theaterplay.js from what the things and the place are like, right or silly; after it everything stands as
//                she had it. A pull during the play ends it
//   the playbill over the stage: seven little pictures of what they went through, parts of the paint worn off. What is
//                left of each asks a question. When a play makes that very thing happen, there, the worn paint falls off
//                and the picture shows her own scene. It happened, but in another place: the picture trembles
//   the key      all seven back: the theatre plays her scenes from egg to flight, and at the end the little wooden
//                unicorn flies out of it, over the owl, the squirrel and the chick in their box, with the mint key
// Stuck for a long time: an old picture's worn paint flutters, and the owl looks at it. That is all the help there is.
import { THREE, paper, card, circlePts, clamp } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { standCard } from './cardfield.js';
import { ANIMALS } from './animals.js';
import { carriedKey, keyCard, KEYCOL } from './castlekey.js';
import { keyReward } from './keyreward.js';
import * as play from './theaterplay.js';
import * as art from './theaterart.js';

const { NAMES, THINGS, PLACES, MEMORIES } = play;
const name = 'kasteelpuzzel2';
// the room: its door is in the right part, where she stands; the theatre fills the part left of it
const W = 2,
  WEST = 6.1,
  D = 3.4,
  H = 4.2;
// the theatre, from its own middle: the stage's opening (half its width, the boards, its top), and how deep things stand
const TX = -3.8,
  OPEN = 2.0,
  BOARDS = 1.2,
  TOP = 2.6,
  Z_FRONT = -0.35,
  Z_PLAY = -0.74,
  Z_BACK = -1.2,
  PANEL = 4.4;
const CRANK = [2.62, 1.76, -0.14],
  CORD = [-2.74, 1.62, -0.2],
  R_CRANK = 0.33;
// the tray: who stands where. The figures on the upper step, what they carry on the lower
const STEP2 = { y: 0.48, z: -0.12, s: 0.86 },
  STEP1 = { y: 0.08, z: 0.2, s: 1 };
const TRAY = {};
['anna', 'witch', 'egg', 'pumpkin', 'nest', 'baby', 'fenna'].forEach((n, i) => {
  TRAY[n] = { x: (i - 3) * 0.68, ...STEP2 };
});
['apple', 'feathers', 'wings', 'hen', 'mushroom'].forEach((n, i) => {
  TRAY[n] = { x: (i - 2) * 0.92, ...STEP1 };
});
const PIC = { w: 0.63, h: 0.523, y: 3.04, z: -0.2, gap: 0.7 };
const ease = k => k * k * (3 - 2 * k),
  mix = (a, b, k) => a + (b - a) * k,
  part = (u, a, b) => clamp((u - a) / (b - a), 0, 1),
  arc = u => Math.sin(clamp(u, 0, 1) * Math.PI);

/* ---------------- one wooden thing ---------------- */
const bare = '#8E5E34';
function woodThing(n) {
  const g = new THREE.Group(),
    w = art.widthOf(n),
    h = art.WOOD[n].H,
    map = art.woodTex(n);
  g.userData.live = true;
  const inner = new THREE.Group();
  g.add(inner);
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h / 2 + 0.03, 0);
  const paint = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.72 });
  const front = new THREE.Mesh(geo, paint);
  front.castShadow = true;
  front.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map,
    alphaTest: 0.5,
    side: THREE.DoubleSide
  });
  inner.add(front);
  // the plank's thickness: the same outline in bare wood, three times behind the paint
  const pos = [],
    uv = [],
    nor = [],
    q = geo.toNonIndexed();
  for (const dz of [-0.016, -0.032, -0.048])
    for (let i = 0; i < q.attributes.position.count; i++) {
      pos.push(q.attributes.position.getX(i), q.attributes.position.getY(i), dz);
      uv.push(q.attributes.uv.getX(i), q.attributes.uv.getY(i));
      nor.push(0, 0, 1);
    }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const side = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.9, color: '#A9794C' });
  inner.add(new THREE.Mesh(bg, side));
  // the foot it stands on, and the peg between
  const r = THINGS[n].item ? 0.11 : Math.min(0.2, w * 0.36),
    foot = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.05, 14), paper(bare));
  foot.position.set(0, 0.025, -0.02);
  foot.scale.z = 0.72;
  foot.castShadow = foot.receiveShadow = true;
  g.add(foot);
  let frame = 0;
  return {
    n,
    g,
    inner,
    foot,
    w,
    h,
    at: { x: 0, y: 0, z: 0, s: 1, r: 0 },
    shade(on) {
      front.castShadow = foot.castShadow = on;
    },
    frame(f) {
      if (f === frame) return;
      frame = f;
      const m = art.woodTex(n, f);
      paint.map = side.map = front.customDepthMaterial.map = m;
    }
  };
}

export default {
  name,
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      had = k => S.coins.had(k);
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      westWing: WEST,
      floor: '#D8C2A6',
      boards: '#BFA585',
      wall: '#D6CCDF',
      side: '#C3B6D0',
      dark: '#2e2635',
      skirt: '#c9a46a',
      door: 'puzzel2',
      mat: '#C97A86',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
        S.walkThen(...S.at(HER), () => {});
      }
    });
    // (the room's own walls and board let the light by: their shadows fell across the stage)
    root.traverse(o => {
      if (o.isMesh) o.castShadow = false;
    });
    const HER = [0.12, 0.1];
    const T = new THREE.Group();
    T.position.set(TX, 0, 0);
    root.add(T);
    const on = (m, x, y, z, to = T) => {
      m.position.set(x, y, z);
      to.add(m);
      return m;
    };
    const still = m => {
      m.traverse(o => {
        if (o.isMesh) o.castShadow = false;
      });
      return m;
    };
    const rose = '#C4727F',
      rose2 = '#A95A6B',
      gold = '#E0B252',
      plank = '#C79A66',
      plank2 = '#B4834F';

    /* ---------------- the theatre's body ---------------- */
    // under the stage, and the two steps of the tray in front of it
    on(box(5.06, BOARDS - 0.02, 0.95, rose2), 0, (BOARDS - 0.02) / 2, -0.83);
    on(box(4.98, STEP2.y, 0.36, plank2), 0, STEP2.y / 2, -0.17);
    on(box(4.98, STEP1.y, 0.34, plank), 0, STEP1.y / 2, 0.18);
    on(still(box(4.98, 0.035, 0.03, gold)), 0, STEP2.y - 0.0175, 0.012);
    on(still(box(4.98, 0.035, 0.03, gold)), 0, STEP1.y - 0.0175, 0.352);
    // (a round of darker wood where each thing belongs)
    for (const n of NAMES) {
      const q = TRAY[n],
        r = THINGS[n].item ? 0.13 : 0.17,
        m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), paper('#8F6238'));
      m.rotation.x = -Math.PI / 2;
      m.scale.y = 0.72;
      m.receiveShadow = true;
      on(m, q.x, q.y + 0.004, q.z - 0.02);
    }
    // the boards of the stage, and its lip with a row of paper footlights
    on(box(4.9, 0.06, 0.95, '#D9B684'), 0, BOARDS - 0.03, -0.82);
    for (let i = 0; i < 5; i++) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.004, 0.012), paper('#B98F5C'));
      on(l, 0, BOARDS + 0.003, -0.5 - i * 0.16);
    }
    on(still(box(5.0, 0.07, 0.05, gold)), 0, BOARDS - 0.035, Z_FRONT + 0.03);
    // the two posts, the scalloped cloth over the opening, and the board of the playbill on top
    for (const s of [-1, 1]) {
      const post = on(box(0.56, TOP + 0.02, 0.12, rose), s * (OPEN + 0.27), (TOP + 0.02) / 2, Z_FRONT);
      still(post);
      on(still(box(0.36, 1.1, 0.02, '#D98D97')), s * (OPEN + 0.27), BOARDS + 0.7, Z_FRONT + 0.07);
      on(still(box(0.05, TOP - BOARDS, 0.04, gold)), s * (OPEN + 0.02), (TOP + BOARDS) / 2, Z_FRONT + 0.06);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), paper(gold, { extra: { flatShading: true } }));
      on(knob, s * (OPEN + 0.4), 3.45, Z_FRONT + 0.02);
    }
    on(still(box(5.1, 0.72, 0.1, plank2)), 0, PIC.y - 0.005, Z_FRONT);
    on(still(box(5.18, 0.06, 0.14, gold)), 0, PIC.y + 0.37, Z_FRONT);
    on(still(box(5.18, 0.05, 0.14, gold)), 0, TOP + 0.06, Z_FRONT + 0.01);
    {
      const pts = [
        [-OPEN - 0.05, 0.1],
        [OPEN + 0.05, 0.1]
      ];
      const n = 9,
        w = (2 * OPEN + 0.1) / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j <= 6; j++) {
          const a = (j / 6) * Math.PI;
          pts.push([OPEN + 0.05 - i * w - (w * (1 - Math.cos(a))) / 2, -Math.sin(a) * 0.12]);
        }
      on(still(card(pts, 0.03, P('#A9405A'), P(gold))), 0, TOP - 0.02, Z_FRONT - 0.02);
    }

    /* ---------------- the roll with the painted places ---------------- */
    const VIEW = 4.9,
      rollMap = art.rollTex();
    rollMap.repeat.x = VIEW / PANEL / PLACES.length;
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(VIEW, 1.55),
      new THREE.MeshStandardMaterial({
        map: rollMap,
        emissiveMap: rollMap,
        emissive: '#ffffff',
        emissiveIntensity: 0.34,
        roughness: 0.95
      })
    );
    backdrop.userData.live = true;
    on(backdrop, -0.1, BOARDS + 0.76, Z_BACK);
    // what stands on the stage in a place of its own: the witch's pot, and the clouds one stands on in the sky
    const wood = PLACES.findIndex(q => q.name === 'wood'),
      sky = PLACES.findIndex(q => q.name === 'sky');
    const pot = new THREE.Group(),
      potCard = standCard(art.POT, 0.62);
    pot.userData.live = true;
    pot.add(potCard);
    T.add(pot);
    const POT_X = 0.92;
    const clouds = new THREE.Group();
    clouds.userData.live = true;
    clouds.add(standCard(art.CLOUDS, 0.4));
    T.add(clouds);

    /* ---------------- the curtain ---------------- */
    const halves = [-1, 1].map(s => {
      const n = 13,
        pts = [];
      const g = new THREE.BufferGeometry(),
        pos = [],
        uv = [];
      for (let i = 0; i < n; i++) pts.push([i / (n - 1), i % 2 ? 0.05 : -0.05]);
      const y0 = 0,
        y1 = TOP - BOARDS + 0.06;
      for (let i = 0; i < n - 1; i++) {
        const [a, za] = pts[i],
          [b, zb] = pts[i + 1];
        for (const [x, y, z] of [
          [a, y0, za],
          [b, y0, zb],
          [b, y1, zb],
          [a, y0, za],
          [b, y1, zb],
          [a, y1, za]
        ]) {
          pos.push(x, y, z);
          uv.push(x * 2, y);
        }
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, paper('#B8455F', { side: THREE.DoubleSide }));
      m.userData.live = true;
      m.receiveShadow = true;
      const hem = new THREE.Mesh(g, paper(gold, { side: THREE.DoubleSide }));
      hem.scale.set(1, 0.045, 1.06);
      hem.position.y = 0.05;
      m.add(hem);
      on(m, s * (OPEN + 0.12), BOARDS, Z_FRONT - 0.13);
      return { m, s };
    });

    /* ---------------- the crank and the cord ---------------- */
    on(still(box(0.62, 0.9, 0.1, rose2)), CRANK[0], CRANK[1], Z_FRONT + 0.06);
    on(still(box(0.7, 0.05, 0.14, gold)), CRANK[0], CRANK[1] + 0.46, Z_FRONT + 0.06);
    on(still(box(0.7, 0.05, 0.14, gold)), CRANK[0], CRANK[1] - 0.46, Z_FRONT + 0.06);
    const crank = new THREE.Group();
    crank.userData.live = true;
    on(crank, ...CRANK);
    {
      const holes = [];
      for (let i = 0; i < 4; i++) {
        const a0 = (i / 4) * 6.2832 + 0.2,
          a1 = a0 + 1.17,
          q = [];
        for (let j = 0; j <= 5; j++) q.push([Math.cos(mix(a0, a1, j / 5)) * 0.25, Math.sin(mix(a0, a1, j / 5)) * 0.25]);
        for (let j = 5; j >= 0; j--) q.push([Math.cos(mix(a0, a1, j / 5)) * 0.1, Math.sin(mix(a0, a1, j / 5)) * 0.1]);
        holes.push(q.reverse());
      }
      crank.add(card(circlePts(R_CRANK, 61, 30), 0.05, P(plank), P(bare), holes));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 10), P(gold));
      hub.rotation.x = Math.PI / 2;
      crank.add(hub);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 10), P('#9ED9CF'));
      grip.rotation.x = Math.PI / 2;
      grip.position.set(0, R_CRANK - 0.05, 0.12);
      grip.castShadow = true;
      crank.add(grip);
    }
    const cord = new THREE.Group();
    cord.userData.live = true;
    on(cord, CORD[0], 0, CORD[2]);
    on(still(box(0.36, 0.06, 0.08, gold)), CORD[0] + 0.12, 2.56, CORD[2] - 0.06);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 6), P('#E8D3A0'));
    cord.add(string);
    const tassel = new THREE.Group();
    cord.add(tassel);
    {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 9, 7),
        paper('#C94F5F', { extra: { flatShading: true } })
      );
      ball.castShadow = true;
      tassel.add(ball);
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.13, 0.24, 9),
        paper(gold, { extra: { flatShading: true } })
      );
      skirt.position.y = -0.18;
      skirt.castShadow = true;
      tassel.add(skirt);
    }

    /* ---------------- the playbill ---------------- */
    const pics = MEMORIES.map((m, k) => {
      const g = new THREE.Group();
      g.userData.live = true;
      on(g, (k - 3) * PIC.gap, PIC.y, PIC.z - 0.06);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(PIC.w + 0.05, PIC.h + 0.05, 0.03), P('#EADCC0'));
      g.add(edge);
      const mat = new THREE.MeshStandardMaterial({ map: art.picTex(() => art.oldPic(k, m.at)), roughness: 0.95 }),
        pic = new THREE.Mesh(new THREE.PlaneGeometry(PIC.w, PIC.h), mat);
      pic.position.z = 0.02;
      g.add(pic);
      const wear = new THREE.Mesh(
        new THREE.PlaneGeometry(PIC.w, PIC.h),
        new THREE.MeshStandardMaterial({
          map: art.picTex(() => art.wearPic(k)),
          transparent: true,
          roughness: 0.95
        })
      );
      wear.position.z = 0.03;
      g.add(wear);
      return { k, g, mat, wear, fall: -1, shake: 0, nod: 0, shown: null };
    });
    const paintPic = (k, snap) => {
      const q = pics[k];
      if (q.shown === snap) return;
      q.shown = snap;
      const old = q.mat.map;
      q.mat.map = art.picTex(() => (snap ? art.herPic(k, MEMORIES[k].at, snap) : art.oldPic(k, MEMORIES[k].at)));
      old.dispose();
    };

    /* ---------------- who looks on: the owl, the squirrel and the chick in a box on the wall ---------------- */
    const BOX = [0.24, 1.6, -D / 2 + 0.2];
    put(still(box(1.5, 0.06, 0.4, gold)), BOX[0], BOX[1], BOX[2]);
    put(still(box(1.5, 0.3, 0.05, rose)), BOX[0], BOX[1] + 0.17, BOX[2] + 0.2);
    put(still(box(1.56, 0.05, 0.09, gold)), BOX[0], BOX[1] + 0.34, BOX[2] + 0.2);
    for (const s of [-1, 1])
      put(
        still(
          card(
            [
              [0, 0],
              [0.2, 0.22],
              [0, 0.3],
              [-0.2, 0.22]
            ].map(([x, y]) => [x * 0.5, -y]),
            0.05,
            P(gold)
          )
        ),
        BOX[0] + s * 0.5,
        BOX[1] - 0.03,
        BOX[2] + 0.1
      );
    const crowd = [
      ['uil', 0.52, -0.48, 'hoot'],
      ['kuiken', 0.32, 0.02, 'peep'],
      ['eekhoorn', 0.48, 0.48, 'squeak']
    ].map(([k, h, x, snd], i) => {
      const g = new THREE.Group(),
        spec = ANIMALS[k],
        m = standCard({ w: spec.w, h: spec.h, draw: c => spec.draw(c, 0) }, h);
      g.userData.live = true;
      g.add(m);
      put(g, BOX[0] + x, BOX[1] + 0.12, BOX[2] + 0.02);
      const q = { g, m, x, hop: 0, look: 0, i, base: BOX[1] + 0.2 + (k === 'kuiken' ? 0.1 : 0) };
      // (they are drawn facing right, and the stage is on their left)
      m.scale.x = -1;
      S.tap(
        g,
        () => {
          q.hop = 1;
          sfx[snd]();
        },
        'publiek-' + k
      );
      return q;
    });

    /* ---------------- where she can stand: right of the theatre; a cord on brass posts keeps the front clear ---------------- */
    S.wall((-W / 2 - WEST - 0.86) / 2, 0, (WEST + W / 2 - 0.86) / 2, D / 2);
    for (const z of [0.5, 1.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.6, 8), P(gold));
      post.castShadow = true;
      put(post, -0.92, 0.3, z);
      put(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), P(gold)), -0.92, 0.62, z);
    }
    {
      const line = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.92, 0.54, 0.5),
        new THREE.Vector3(-0.92, 0.3, 1.05),
        new THREE.Vector3(-0.92, 0.54, 1.6)
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(line, 12, 0.03, 6), P('#A9405A')));
    }
    const lampS = S.lamp(0, '#ffe2b6', 7, 1.2),
      lampG = S.lamp(1, '#ffd7a0', 5, 1.4);
    lampS.position.set(TX, 2.2, 0.9);
    lampG.position.set(0.3, 2.9, 0.9);

    /* ---------------- what she built ---------------- */
    let scenes = PLACES.map(() => ({})),
      snaps = MEMORIES.map(() => null),
      roll = 0,
      rollTo = 0,
      cycle = S.gear.cycle || 0,
      loaded = false,
      asked = null;
    const cur = () => ((Math.round(roll) % PLACES.length) + PLACES.length) % PLACES.length,
      settled = () => Math.abs(roll - rollTo) < 0.004 && roll === Math.round(roll),
      scene = () => scenes[cur()],
      allBack = () => snaps.every(Boolean),
      r2 = sc => Object.fromEntries(Object.entries(sc).map(([n, [x, by]]) => [n, [+x.toFixed(2), by]]));
    const save = () => {
      const theater = { c: S.gear.cycle || 0, p: cur(), s: scenes.map(r2), m: snaps.map(q => q && r2(q)) };
      asked = theater;
      S.saveLayout({ ...S.loadLayout(), theater });
    };
    const load = () => {
      const q = S.loadLayout().theater,
        good = q && (q.c || 0) === (S.gear.cycle || 0);
      scenes = PLACES.map((_, i) => play.mend(good && q.s && q.s[i]));
      snaps = MEMORIES.map((_, i) => (good && q.m && q.m[i] ? play.mend(q.m[i]) : null));
      roll = rollTo = good && q.p >= 0 && q.p < PLACES.length ? Math.round(q.p) : 0;
      cycle = S.gear.cycle || 0;
      asked = q;
      loaded = true;
      show = null;
      held = null;
      shut = shutTo = 0;
      pics.forEach((q, k) => {
        paintPic(k, snaps[k]);
        q.fall = -1;
        q.wear.visible = !snaps[k];
      });
      for (const n of NAMES) settle(n, true);
    };

    /* ---------------- the wooden things: one of each for her (in the tray, on the stage or on her finger), and a second
       set for whoever rolls by with the place next door, or comes into the play by itself (the unicorn out of the egg) ---- */
    const main = {},
      extra = {};
    for (const n of NAMES)
      for (const pool of [main, extra]) {
        const q = woodThing(n);
        q.pop = 1;
        q.wig = 0;
        pool[n] = q;
        T.add(q.g);
        q.g.visible = false;
      }
    let held = null,
      show = null,
      shut = 0,
      shutTo = 0,
      time = 0,
      stuck = 0,
      plays = 0,
      clue = null;
    const offsetOf = p => {
      let d = p - roll;
      d -= Math.round(d / PLACES.length) * PLACES.length;
      return d * PANEL;
    };
    const place = (q, x, y, z, s = 1, r = 0, foot = true, sx = 1) => {
      q.g.visible = true;
      q.g.position.set(x, y, z);
      q.g.scale.set(s * sx, s, s);
      q.inner.rotation.z = r;
      q.foot.visible = foot;
    };
    /** put `n` where it belongs at once: on the stage of the place she is at, or on its step of the tray */
    const settle = (n, now) => {
      const q = main[n],
        t = goal(n);
      if (now) Object.assign(q.at, t);
      return t;
    };
    const goal = n => {
      const sc = scene();
      if (sc[n]) {
        const l = art.layoutOf(sc)[n];
        return { x: l.x, y: BOARDS + l.y, z: Z_PLAY + l.z * 1.5, s: 1, foot: !l.on, stage: true };
      }
      const q = TRAY[n];
      return { x: q.x, y: q.y, z: q.z, s: q.s, foot: true, stage: false };
    };

    /* ---------------- the finger ---------------- */
    const v = new THREE.Vector3();
    /** where the finger is on the upright plane at depth z, from the theatre's middle: [x, y] */
    const fingerOn = (cx, cy, z) => {
      const [wx, wz] = S.at([TX, z]);
      const q = S.fingerAt(cx, cy, v.set(wx, 1, wz));
      return q ? [q.x - wx, q.y] : [99, 99];
    };
    const free = () => S.where() === name && !show && !held && loaded && !reward.busy();
    /** which thing on the stage is under the finger: what somebody carries before who carries it */
    const onStage = (cx, cy) => {
      const [x, y0] = fingerOn(cx, cy, Z_PLAY),
        y = y0 - BOARDS,
        sc = scene(),
        lay = art.layoutOf(sc);
      if (Math.abs(x) > OPEN + 0.1 || y < -0.16) return null;
      let best = null,
        bd = 1;
      for (const n of Object.keys(sc)) {
        const l = lay[n],
          hw = Math.max(0.3, main[n].w * 0.45),
          hh = Math.max(0.27, main[n].h / 2 + 0.05),
          dx = Math.abs(x - l.x),
          dy = Math.abs(y - l.y - main[n].h / 2);
        if (dx > hw || dy > hh) continue;
        // (wings are behind who wears them: only where they stick out are they taken off)
        if (n === 'wings' && l.on && dx < Math.min(0.24, main[l.on].w * 0.3)) continue;
        // (the nest under who sits in it: by its lower edge)
        if (n === 'nest' && play.inNest(sc) && y > 0.2) continue;
        const d = Math.max(dx / hw, dy / hh) - (l.on ? 0.45 : 0);
        if (d < bd) {
          bd = d;
          best = n;
        }
      }
      return best;
    };
    const inTray = (cx, cy) => {
      for (const step of [STEP1, STEP2]) {
        const [x, y] = fingerOn(cx, cy, step.z),
          low = step === STEP1 ? -0.1 : STEP2.y - 0.02,
          top = step === STEP1 ? STEP2.y - 0.02 : BOARDS + 0.1;
        if (y < low || y > top) continue;
        let best = null,
          bd = step === STEP1 ? 0.46 : 0.36;
        for (const n of NAMES) {
          if (scene()[n] || (TRAY[n].y === STEP1.y) !== (step === STEP1)) continue;
          const d = Math.abs(x - TRAY[n].x);
          if (d < bd) {
            bd = d;
            best = n;
          }
        }
        if (best) return best;
      }
      return null;
    };
    const VOICE = {
      anna: 'giggle',
      fenna: 'giggle',
      witch: 'hello',
      egg: 'knock',
      baby: 'neigh',
      pumpkin: 'thud',
      nest: 'rustle',
      apple: 'pop',
      mushroom: 'pop',
      feathers: 'flutter',
      hen: 'cluck',
      wings: 'flutter'
    };
    /** who on the stage would take what is on the finger, if she let go here */
    const taker = (x, y) => {
      const n = held.n,
        sc = scene(),
        lay = art.layoutOf(sc);
      let best = null,
        bd = 9;
      for (const h of Object.keys(sc)) {
        if (THINGS[h].item) continue;
        // (a nest let down on somebody: they are in it)
        const fits =
          n === 'nest'
            ? !held.sub[play.inNest(held.sub)] && !sc[h][1]
            : h === 'nest'
              ? n === 'wings' || !play.inNest(sc)
              : THINGS[n].item;
        if (!fits) continue;
        const l = lay[h],
          d = Math.abs(x - l.x);
        if (d < Math.max(0.3, THINGS[h].w / 2 + 0.04) && y - l.y < main[h].h + 0.35 && d - l.y * 0.2 < bd) {
          bd = d - l.y * 0.2;
          best = h;
        }
      }
      return best;
    };
    const back = names => {
      for (const n of names) {
        main[n].slow = 0.5;
        sfx.hop();
      }
    };
    /** let go of what is on the finger at x, y on the stage */
    const letGo = (n, sub, x, h) => {
      const sc = scene();
      if (h && n === 'nest') {
        const hx = sc[h][0];
        back(play.putDown(sc, 'nest', hx));
        if (sc[h]) sc[h] = [hx, 'nest'];
        play.spread(sc, 'nest');
      } else {
        // (whoever has their hands full puts the old thing down first)
        const old = h && h !== 'nest' && n !== 'wings' ? play.heldBy(sc, h) : null;
        if (old) sc[old] = [sc[h][0] + 0.45, 0];
        back(play.putDown(sc, n, x, h || 0));
      }
      for (const m of Object.keys(sub)) if (m !== n) sc[m] = [sc[n][0], sub[m][1]];
      sfx.knock();
      save();
    };
    const lift = {
      start(cx, cy) {
        if (!free()) return false;
        const [cxx, cyy] = fingerOn(cx, cy, CORD[2]);
        if (Math.abs(cxx - CORD[0]) < 0.32 && cyy > 1.05 && cyy < 2.75) return cordDrag.start(cx, cy);
        const [kx, ky] = fingerOn(cx, cy, CRANK[2]);
        if (Math.hypot(kx - CRANK[0], ky - CRANK[1]) < 0.56) return crankDrag.start(cx, cy);
        if (!settled()) return false;
        const [px, py] = fingerOn(cx, cy, PIC.z);
        if (Math.abs(py - PIC.y) < 0.32 && Math.abs(px) < 3.5 * PIC.gap) {
          // (a picture of the playbill: it nods forward a moment, no more)
          pics[clamp(Math.round(px / PIC.gap) + 3, 0, 6)].nod = 1;
          sfx.knock();
          return false;
        }
        const n = onStage(cx, cy) || inTray(cx, cy);
        if (!n) return false;
        held = { n, cx, cy, sx: cx, sy: cy, moved: false, sub: { [n]: [0, 0] }, x: 0, y: 0, to: null };
        return true;
      },
      move(cx, cy) {
        if (doing !== lift) return doing.move(cx, cy);
        if (!held) return;
        held.cx = cx;
        held.cy = cy;
        if (!held.moved && Math.hypot(cx - held.sx, cy - held.sy) > 9) {
          held.moved = true;
          const sc = scene();
          if (sc[held.n]) {
            // (what it holds, wears or has in it comes along)
            const was = play.copy(sc),
              list = play.takeOut(sc, held.n);
            held.sub = {};
            for (const m of list) held.sub[m] = [0, m === held.n ? 0 : was[m][1]];
          }
          sfx.hop();
        }
      },
      end(cx, cy) {
        if (doing !== lift) return doing.end(cx, cy);
        if (!held) return;
        const { n, moved, sub, to } = held,
          q = held;
        held = null;
        if (S.where() !== name) return;
        if (!moved) return touch(n);
        const [x, y] = q.stage || [99, 0];
        if (Math.abs(x) < OPEN + 0.25 && y > -0.22 && y < 1.9) letGo(n, sub, x, to);
        else {
          back(Object.keys(sub));
          save();
        }
      },
      cancel() {
        if (doing !== lift) doing.cancel();
        doing = lift;
        if (held) {
          // (the page went away under the finger: back to the tray with it)
          back(held.moved ? Object.keys(held.sub) : []);
          held = null;
          save();
        }
      }
    };
    /** a tap: from the tray it hops onto the boards, on the stage it answers */
    const touch = n => {
      main[n].wig = 1;
      if (scene()[n]) {
        sfx[VOICE[n]]();
        return;
      }
      // (the widest gap between those who stand there)
      const xs = [-play.REACH - 0.3, ...play.standing(scene()).map(m => scene()[m][0]), play.REACH + 0.3];
      let x = 0,
        w = 0;
      for (let i = 1; i < xs.length; i++) {
        const a = xs[i] - xs[i - 1];
        if (a > w + 0.01) {
          w = a;
          x = (xs[i] + xs[i - 1]) / 2;
        }
      }
      letGo(n, { [n]: [0, 0] }, x, 0);
    };
    let turning = null,
      pulling = null,
      pulled = 0,
      doing = null;
    const crankDrag = {
      start(cx, cy) {
        const [x, y] = fingerOn(cx, cy, CRANK[2]);
        turning = { a: Math.atan2(y - CRANK[1], x - CRANK[0]), sum: 0, from: roll, tick: roll };
        doing = crankDrag;
        return true;
      },
      move(cx, cy) {
        if (!turning) return;
        const [x, y] = fingerOn(cx, cy, CRANK[2]);
        if (Math.hypot(x - CRANK[0], y - CRANK[1]) < 0.06) return;
        const a = Math.atan2(y - CRANK[1], x - CRANK[0]);
        let d = a - turning.a;
        d -= Math.round(d / 6.2832) * 6.2832;
        turning.a = a;
        turning.sum += Math.abs(d);
        turnBy(-d / 6.2832);
      },
      end() {
        doing = lift;
        if (!turning) return;
        const tap = turning.sum < 0.12;
        turning = null;
        rollTo = tap ? Math.round(roll) + 1 : Math.round(roll);
        if (tap) sfx.click();
      },
      cancel() {
        crankDrag.end();
      }
    };
    const cordDrag = {
      start(cx, cy) {
        pulling = { y: fingerOn(cx, cy, CORD[2])[1], far: 0, done: false };
        doing = cordDrag;
        return true;
      },
      move(cx, cy) {
        if (!pulling) return;
        pulling.far = clamp(pulling.y - fingerOn(cx, cy, CORD[2])[1], 0, 0.34);
        if (pulling.far > 0.2 && !pulling.done) {
          pulling.done = true;
          pull();
        }
      },
      end() {
        doing = lift;
        if (!pulling) return;
        const q = pulling;
        pulling = null;
        if (!q.done) {
          pulled = 0.3;
          pull();
        }
      },
      cancel() {
        doing = lift;
        pulling = null;
      }
    };
    doing = lift;
    const drag = {
      start(cx, cy) {
        // (the cord works during a play too: it ends it)
        if (S.where() === name && show && !show.final && loaded) {
          const [x, y] = fingerOn(cx, cy, CORD[2]);
          if (Math.abs(x - CORD[0]) < 0.32 && y > 1.05 && y < 2.75) return cordDrag.start(cx, cy);
        }
        doing = lift;
        return lift.start(cx, cy);
      },
      move: (cx, cy) => lift.move(cx, cy),
      end: (cx, cy) => lift.end(cx, cy),
      cancel: () => lift.cancel()
    };
    // one sheet of nothing in front of the whole theatre takes the finger, and works out what is under it
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 3.8),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })
    );
    glass.userData.live = true;
    on(glass, 0, 1.7, 0.5);
    S.drag(glass, drag);
    // (for a controller, which has no finger: the crank a place on, the cord)
    S.tap(crank, () => free() && !turning && ((rollTo = Math.round(roll) + 1), sfx.ratchet()), 'zwengel');
    S.tap(cord, () => S.where() === name && loaded && pull(), 'gordijn');

    /** the roll moved by `d` places. Past half way the place next door is the one she is at: its things and these change over */
    const turnBy = d => {
      const was = cur();
      roll += d;
      if (turning && Math.abs(roll - turning.tick) > 0.125) {
        turning.tick = roll;
        sfx.tick();
      }
      if (cur() !== was) {
        const now = scene();
        for (const n of NAMES) {
          const inOld = !!scenes[was][n];
          if (now[n]) settle(n, true);
          else if (inOld) {
            settle(n, true);
            main[n].pop = 0;
          }
        }
        save();
      }
    };

    /* ---------------- the play ---------------- */
    const glow = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      r.addColorStop(0, 'rgba(255,240,190,1)');
      r.addColorStop(0.5, 'rgba(255,214,130,.45)');
      r.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })
      );
      m.userData.live = true;
      m.visible = false;
      T.add(m);
      return m;
    })();
    const bubble = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), paper('#DCEBF2'));
    bubble.userData.live = true;
    bubble.visible = false;
    T.add(bubble);
    const mouse = (() => {
      // (nobody on the stage: a mouse of folded grey card runs over it)
      const g = new THREE.Group();
      g.userData.live = true;
      const body = card(
        [
          [-0.16, 0],
          [-0.17, 0.08],
          [-0.08, 0.16],
          [0.06, 0.15],
          [0.2, 0.05],
          [0.2, 0.02],
          [0.12, 0]
        ],
        0.03,
        P('#A8A0AE'),
        P('#EFE6D4')
      );
      g.add(body);
      const ear = card(circlePts(0.05, 5, 12), 0.02, P('#E9B4C0'), P('#EFE6D4'));
      ear.position.set(0.04, 0.16, 0.02);
      g.add(ear);
      const tail = card(
        [
          [-0.15, 0.03],
          [-0.3, 0.1],
          [-0.42, 0.06],
          [-0.42, 0.085],
          [-0.3, 0.13],
          [-0.15, 0.06]
        ],
        0.015,
        P('#E9B4C0')
      );
      g.add(tail);
      const eye = new THREE.Mesh(new THREE.CircleGeometry(0.014, 8), P('#33262e'));
      eye.position.set(0.12, 0.09, 0.02);
      g.add(eye);
      g.visible = false;
      T.add(g);
      return g;
    })();
    const spark = (x, y, cols, n = 10, geo = S.starGeo, up = 1.6, float = false) => {
      const [wx, wz] = S.at([TX + x, Z_PLAY + 0.2]);
      S.confetti(wx, BOARDS + y, wz, cols, n, geo, up, float);
    };
    // (what goes up slowly: the pot's puffs and the hearts. The game's own floating confetti blows off sideways, as seeds do)
    const drift = [],
      puffGeo = new THREE.CircleGeometry(0.09, 14);
    const rise = (x, y, cols, n, geo) => {
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(geo, paper(cols[i % cols.length], { side: THREE.DoubleSide }));
        m.userData.live = true;
        m.visible = false;
        T.add(m);
        drift.push({ m, x: x + (((i * 7) % n) / Math.max(1, n - 1) - 0.5) * 0.4, y, t: -i * 0.17, k: i * 2.1 });
      }
    };
    const stepDrift = dt => {
      for (let i = drift.length - 1; i >= 0; i--) {
        const q = drift[i],
          u = (q.t += dt) / 1.9;
        if (u >= 1 || !show) {
          T.remove(q.m);
          drift.splice(i, 1);
          continue;
        }
        q.m.visible = u > 0;
        q.m.position.set(
          q.x + Math.sin(q.t * 3 + q.k) * 0.06,
          BOARDS + q.y + u * 0.62,
          Z_PLAY + 0.16 + (i % 5) * 0.004
        );
        q.m.scale.setScalar(Math.max(0.01, Math.min(1, u * 5) * (1 - part(u, 0.6, 1)) * (1 + u * 0.5)));
      }
    };
    const HEARTS = ['#F28DB0', '#F4A6C4', '#E98F8F'],
      STARS = ['#F2C65C', '#FBF5EA', '#F4A6C4'],
      LEAVES = ['#6F9A66', '#86AE76', '#A3C486'];

    // Each thing that can happen: how long it takes, its sounds ([when, what]), and what it does to who is in it. o(n) is
    // what is added to where `n` stands: x, y, r (leaning), s (bigger), f (another of its drawings); whoever hangs on `n`
    // moves along. u runs from 0 to 1, t in seconds. `mv`: how much of it is walking to where the play puts them
    const wob = (t, sp, k) => Math.sin(t * sp) * k,
      hops = (t, sp, k) => Math.abs(Math.sin(t * sp)) * k;
    const ACTS = {
      clouds: {
        secs: 1.9,
        cues: [
          [0.12, () => sfx.boing()],
          [0.55, () => sfx.boing()]
        ],
        go: (b, u, t, o) =>
          b.many.forEach((n, i) => {
            const k = THINGS[n].heavy ? -0.12 : 0.26;
            o(n).y = arc((u * 2.2 - i * 0.05) % 1) * k * (1 - u * 0.6);
            o(n).r = wob(t + i, 5, 0.09) * (1 - u);
          })
      },
      take: {
        secs: 1.2,
        mv: 0.6,
        cues: [[0.6, () => sfx.pop()]],
        go: (b, u, t, o) => (o(b.who).y = arc(part(u, 0.6, 1)) * 0.1)
      },
      give: {
        secs: 1.5,
        mv: 0.7,
        cues: [[0.7, () => sfx.hello()]],
        go: (b, u, t, o) => {
          o(b.who).r = -0.16 * arc(part(u, 0.45, 1));
          o(b.to).y = arc(part(u, 0.72, 1)) * 0.12;
        }
      },
      hopin: {
        secs: 1.3,
        mv: 0.75,
        cues: [
          [0.1, () => sfx.hop()],
          [0.75, () => sfx.rustle()]
        ],
        go: (b, u, t, o) => {
          o(b.who).y = arc(part(u, 0, 0.75)) * 0.42;
          o('nest').y = -arc(part(u, 0.72, 0.95)) * 0.03;
        }
      },
      strain: {
        secs: 3.2,
        cues: [
          [0.05, () => sfx.flutter()],
          [0.3, () => sfx.flutter()],
          [0.55, () => sfx.flutter()],
          [0.78, () => sfx.thud()],
          [0.8, b => spark(X(b.who), 0.1, ['#D9C3A0', '#EADCC0'], 10, S.bitGeo, 1.2)]
        ],
        flap: true,
        go: (b, u, t, o) => {
          const y = ease(part(u, 0.1, 0.6)) * 0.24 * (1 - part(u, 0.7, 0.78));
          o(b.who).y = y + (y > 0.02 ? wob(t, 26, 0.012) : 0);
          o(b.who).r = wob(t, 21, 0.05) * (u < 0.75 ? 1 : 0);
          o(b.who).sy = 1 - 0.22 * arc(part(u, 0.77, 0.95));
        }
      },
      bonk: {
        secs: 2.6,
        flap: true,
        cues: [
          [0.08, () => sfx.flutter()],
          [0.4, () => sfx.thud()],
          [
            0.42,
            b => spark(X(b.who), 1.15, here().hides ? ['#9ED9CF', '#BBA6EA', '#7A6E8E'] : LEAVES, 14, S.bitGeo, 0.6)
          ],
          [0.78, () => sfx.boing()]
        ],
        go: (b, u, t, o) => {
          const up = Math.max(0.2, 1.3 - main[b.who].h);
          o(b.who).y = u < 0.4 ? ease(part(u, 0.08, 0.4)) * up : up * (1 - part(u, 0.5, 0.78) ** 2);
          o(b.who).sy = 1 - 0.25 * arc(part(u, 0.38, 0.5)) - 0.2 * arc(part(u, 0.78, 0.9));
          o(b.who).r = u > 0.78 ? wob(t, 16, 0.12) * (1 - u) * 4 : 0;
        }
      },
      flyoff: {
        secs: 3.4,
        flap: true,
        cues: [
          [0.05, () => sfx.flutter()],
          [0.28, () => sfx.flutter()],
          [0.4, () => sfx.whoosh()]
        ],
        go: (b, u, t, o) => {
          const k = part(u, 0.12, 1);
          o(b.who).y = ease(Math.min(1, k * 1.4)) * 0.5 + k * k * 1.5 + wob(t, 7, 0.03);
          o(b.who).x = Math.sin(k * 5) * 0.4;
          o(b.who).r = -Math.cos(k * 5) * 0.2 * (k > 0 ? 1 : 0);
        }
      },
      soar: {
        secs: 5,
        flap: true,
        cues: [
          [0.06, () => sfx.neigh()],
          [0.12, () => sfx.flutter()],
          [0.4, () => sfx.chime()],
          [0.42, b => spark(X(b.who), 0.9, STARS, 16, S.starGeo, 1.6)],
          [0.7, () => sfx.flutter()]
        ],
        go: (b, u, t, o) => {
          const k = ease(part(u, 0.08, 0.3)) * (1 - ease(part(u, 0.78, 0.97))),
            a = part(u, 0.2, 0.86) * 6.2832;
          o(b.who).y = k * (0.46 + Math.sin(a * 2) * 0.14);
          o(b.who).x = (clamp(-X(b.who), -0.5, 0.5) + Math.sin(a) * 0.75) * k;
          o(b.who).r = -Math.cos(a) * 0.24 * k;
        }
      },
      loop: {
        secs: 3.4,
        flap: true,
        cues: [
          [0.08, () => sfx.flutter()],
          [0.3, b => (b.who === 'witch' ? sfx.squeal?.() || sfx.giggle() : sfx.giggle())],
          [0.9, () => sfx.thud()]
        ],
        go: (b, u, t, o) => {
          const k = part(u, 0.08, 0.9),
            a = ease(k) * 6.2832;
          o(b.who).y = ((1 - Math.cos(a)) / 2) * 0.44;
          o(b.who).x = Math.sin(a) * (X(b.who) > 0 ? -0.6 : 0.6);
          o(b.who).r = b.who === 'witch' ? wob(t, 9, 0.35) * arc(k) : Math.sin(a) * 0.3;
          o(b.who).f = b.who === 'witch' ? 2 : 1;
        }
      },
      miss: {
        secs: 2,
        cues: [
          [0.1, () => sfx.hop()],
          [0.45, () => sfx.hop()]
        ],
        go: (b, u, t, o) => {
          o(b.who).y = hops(t, 4.6, 0.2) * (u < 0.85 ? 1 : 0);
          o(b.who).f = 1;
        }
      },
      squash: {
        secs: 2.2,
        mv: 0.95,
        late: 0.45,
        cues: [
          [0.1, () => sfx.squeak()],
          [0.45, () => sfx.boing()],
          [0.92, () => sfx.thud()]
        ],
        go: (b, u, t, o) => {
          o('nest').sy = 1 - 0.62 * (part(u, 0, 0.15) - part(u, 0.42, 0.5)) + 0.25 * arc(part(u, 0.48, 0.7));
          o(b.who).y = -0.06 * (1 - part(u, 0.4, 0.45)) + arc(part(u, 0.45, 0.92)) * 0.6;
          o(b.who).r = -part(u, 0.45, 0.92) * 6.2832;
          o(b.who).mid = true;
        }
      },
      sleep: {
        secs: 3.4,
        cues: [
          [0.15, () => sfx.rustle()],
          [0.4, () => sfx.snore()],
          [0.72, () => sfx.snore()]
        ],
        go: (b, u, t, o) => (o(b.who).nod = true)
      },
      doze: {
        secs: 2.4,
        cues: [[0.3, () => sfx.snore()]],
        go: (b, u, t, o) => {
          o(b.who).r = wob(t, 2.2, 0.12);
          snore(b.who, u);
        }
      },
      warm: {
        secs: 3.2,
        cues: [
          [0.15, () => sfx.harp()],
          [0.6, () => sfx.heart()],
          [0.62, b => rise(X(b.who), 0.7, HEARTS, 5, S.heartGeo)]
        ],
        go: (b, u, t, o) => {
          shine(X(b.who), 0.35, arc(part(u, 0.05, 1.3)) * (0.7 + wob(t, 3.4, 0.2)), 1);
          o(b.who).r = wob(t, 4, 0.1) * part(u, 0.3, 0.5);
        }
      },
      hatch: {
        secs: 5,
        cues: [
          [0.05, () => sfx.heart()],
          [0.18, () => sfx.heart()],
          [0.3, () => sfx.knock()],
          [0.44, () => sfx.knock()],
          [0.6, () => sfx.pop()],
          [0.6, b => spark(X(b.who), 0.5, STARS, 22, S.starGeo, 2.2)],
          [0.66, () => sfx.neigh()]
        ],
        go: (b, u, t, o) => {
          shine(
            X(b.who),
            0.35,
            u < 0.6 ? part(u, 0, 0.55) * (0.7 + wob(t, 5, 0.3)) : 1 - part(u, 0.62, 0.9),
            0.9 + u * 0.5
          );
          o('egg').r =
            wob(t, 15, 0.13) * (arc(part(u, 0.08, 0.2)) + arc(part(u, 0.26, 0.4)) + arc(part(u, 0.44, 0.6)) * 1.4);
          o('egg').f = u < 0.3 ? 0 : u < 0.6 ? 1 : born('baby') ? 3 : 2;
          // (out she comes, if she was not on the stage yet)
          if (born('baby')) {
            o('baby').s = Math.max(0.01, ease(part(u, 0.6, 0.72)));
            o('baby').y = arc(part(u, 0.6, 0.85)) * 0.5;
            o('baby').x = (X('nest') - X('baby')) * (1 - ease(part(u, 0.6, 0.85)));
          }
        }
      },
      tickle: {
        secs: 2.7,
        mv: 0.3,
        cues: [
          [0.3, () => sfx.giggle()],
          [0.62, b => (b.sneeze ? sfx.sneeze() : sfx.giggle())],
          [
            0.64,
            b =>
              spark(
                X(b.who),
                0.5,
                b.item === 'hen' ? ['#C98F5A', '#F4E4C8'] : ['#B88B5C', '#FBF7EE', '#E8505B'],
                8,
                S.bitGeo,
                1.3
              )
          ]
        ],
        go: (b, u, t, o) => {
          const k = part(u, 0.28, 0.34) * (1 - part(u, 0.88, 1));
          if (b.by !== b.who) o(b.by).r = wob(t, 14, 0.12) * k;
          o(b.item).r = wob(t, 22, 0.4) * k;
          o(b.who).r = wob(t, 24, 0.15) * k;
          o(b.who).y = hops(t, 10, 0.09) * k;
          if (b.who === 'witch') o(b.who).f = 2;
          if (b.sneeze) {
            // (and whoever is light tumbles a bit)
            const g = part(u, 0.62, 0.7) * (1 - part(u, 0.8, 1));
            for (const n of Object.keys(show.play.sc))
              if (n !== b.who && n !== b.item && THINGS[n].light && !show.play.sc[n][1]) o(n).r = wob(t, 13, 0.5) * g;
          }
        }
      },
      nopot: {
        secs: 2.4,
        cues: [
          [0.12, () => sfx.sniff()],
          [0.6, () => sfx.nope()]
        ],
        go: (b, u, t, o) => {
          // (she stirs in a pot that is not there, looks, and wonders)
          o(b.who).f = u < 0.5 ? 3 : 2;
          o(b.who).x = u < 0.5 ? wob(t, 7, 0.05) : 0;
          o(b.who).r = u > 0.55 ? wob(t, 5, 0.1) : 0;
        }
      },
      brew: {
        secs: 4,
        mv: 0.2,
        cues: [
          [0.24, () => sfx.splash(0.6)],
          [0.3, () => steam(['#D9C7F2', '#F6D3E2', '#BBA6EA'])],
          [0.45, () => steam(['#D9C7F2', '#F6D3E2', '#BBA6EA'])],
          [0.62, () => sfx.chime()],
          [0.62, () => spark(POT_X, 0.8, STARS, 18, S.starGeo, 2)]
        ],
        go: (b, u, t, o) => {
          intoPot(b.item, u, o);
          o(b.who).f = u < 0.25 ? 1 : u < 0.6 ? 3 : 0;
          if (born('wings') || show.fresh === 'wings') {
            o('wings').s = Math.max(0.01, ease(part(u, 0.62, 0.74)));
            o('wings').x = (POT_X - X('wings')) * (1 - ease(part(u, 0.64, 0.92)));
            o('wings').y = 0.5 * (1 - part(u, 0.8, 0.95)) + arc(part(u, 0.64, 0.9)) * 0.3;
          }
        }
      },
      grow: {
        secs: 3.4,
        mv: 0.2,
        cues: [
          [0.24, () => sfx.splash(0.6)],
          [0.32, () => steam(['#F6C6A8', '#F2B56B', '#E98F6F'])],
          [0.6, () => sfx.boing()],
          [0.92, () => sfx.thud()]
        ],
        go: (b, u, t, o) => {
          if (u < 0.6) intoPot(b.item, u * 1.1, o);
          else {
            o(b.item).s = ease(part(u, 0.6, 0.85));
            o(b.item).y = arc(part(u, 0.58, 0.94)) * 0.5;
            o(b.item).x = (POT_X - X(b.item)) * (1 - ease(part(u, 0.6, 0.94)));
          }
          o(b.who).f = u < 0.25 ? 1 : u < 0.6 ? 3 : 2;
        }
      },
      eat: {
        secs: 2.6,
        cues: [
          [0.15, () => sfx.munch()],
          [0.4, () => sfx.munch()],
          [0.62, () => sfx.yum()],
          [0.64, b => rise(X(b.who), 0.7, HEARTS, 8, S.heartGeo)]
        ],
        go: (b, u, t, o) => {
          o(b.who).r = wob(t, 13, 0.07) * (u < 0.6 ? 1 : 0);
          o(b.who).y = arc(part(u, 0.62, 0.8)) * 0.24 + arc(part(u, 0.8, 0.96)) * 0.16;
          o(b.item).s = u > 0.55 ? 0.001 : u > 0.35 ? 0.55 : u > 0.15 ? 0.8 : 1;
        }
      },
      wobble: {
        secs: 2.2,
        mv: 0.95,
        late: 0.6,
        cues: [
          [0.1, () => sfx.squeak()],
          [0.62, () => sfx.pop()],
          [0.9, () => sfx.knock()]
        ],
        go: (b, u, t, o) => {
          const k = part(u, 0, 0.6) * (1 - part(u, 0.6, 0.66));
          o(b.who).r = wob(t, 7, 0.16) * k;
          o(b.item).x = wob(t, 7, -0.1) * k;
          o(b.item).y = arc(part(u, 0.6, 0.95)) * 0.18;
          o(b.item).r = -part(u, 0.6, 0.95) * 6.2832;
          o(b.item).mid = true;
        }
      },
      shrink: {
        secs: 4,
        mv: 0.2,
        cues: [
          [0.24, () => sfx.splash(0.6)],
          [0.3, () => steam(['#A8D8B4', '#CFEBC6', '#8CC6A0'])],
          [0.5, b => spark(X(b.to), 0.6, ['#A8D8B4', '#CFEBC6', '#FBF5EA'], 14, S.starGeo, 1.4)],
          [0.56, () => sfx.squeak()],
          [0.8, () => sfx.giggle()]
        ],
        go: (b, u, t, o) => {
          intoPot(b.item, u, o);
          o(b.who).f = u < 0.25 ? 1 : u < 0.55 ? 3 : b.to === b.who ? 4 : 0;
          // (until the drops fall it is as big as it was)
          if (b.to !== b.who) {
            o(b.to).s = mix(1 / 0.45, 1, ease(part(u, 0.55, 0.68)));
            o(b.to).r = wob(t, 22, 0.1) * arc(part(u, 0.5, 0.72));
          } else o(b.who).y = arc(part(u, 0.56, 0.7)) * 0.14;
        }
      },
      sniff: {
        secs: 2.2,
        cues: [
          [0.1, () => sfx.sniff()],
          [0.55, () => sfx.ptoo()]
        ],
        go: (b, u, t, o) => {
          o(b.who).r = u < 0.5 ? -0.12 * arc(part(u, 0, 0.5)) : wob(t, 17, 0.12) * (1 - part(u, 0.85, 1));
          o(b.item).x = 0.12 * part(u, 0.55, 0.62);
        }
      },
      hat: {
        secs: 2.2,
        cues: [
          [0.15, () => sfx.pop()],
          [0.5, () => sfx.giggle()]
        ],
        go: (b, u, t, o) => {
          o(b.item).y = arc(part(u, 0.05, 0.3)) * 0.25 - (THINGS[b.who].kid ? 0.14 * part(u, 0.2, 0.3) : 0);
          o(b.who).r = wob(t, 6, 0.12) * part(u, 0.3, 0.4);
          o(b.who).turn = true;
        }
      },
      find: {
        secs: 4,
        mv: 0.45,
        cues: [
          [0.45, () => sfx.chime()],
          [0.5, b => spark(X(b.to), 0.5, STARS, 14, S.starGeo, 1.6)],
          [0.62, () => sfx.hello()],
          [0.8, b => rise(X(b.to), 0.6, HEARTS, 6, S.heartGeo)]
        ],
        go: (b, u, t, o) => {
          shine(X(b.to), 0.3, 0.35 + 0.6 * part(u, 0.4, 0.55), 0.9);
          o(b.who).y = arc(part(u, 0.55, 0.7)) * 0.2 + arc(part(u, 0.72, 0.86)) * 0.14;
          o(b.who).f = u > 0.5 ? 1 : 0;
          o(b.to).r = wob(t, 12, 0.1) * part(u, 0.55, 0.65) * (1 - part(u, 0.9, 1));
        }
      },
      follow: {
        secs: 3.2,
        mv: 0.25,
        cues: [
          [0.3, () => sfx.hop()],
          [0.5, () => sfx.hop()],
          [0.7, () => sfx.hop()]
        ],
        go: (b, u, t, o) => {
          // (off she walks and back again, and the egg hops along behind her)
          const k = Math.sin(part(u, 0.25, 1) * Math.PI) * (X(b.who) > 0 ? -0.5 : 0.5);
          o(b.who).x = k;
          o(b.who).y = hops(t, 9, 0.05) * (u > 0.25 ? 1 : 0);
          o(b.to).x = Math.sin(part(u, 0.32, 1) * Math.PI) * (X(b.who) > 0 ? -0.5 : 0.5);
          o(b.to).y = hops(t, 6.5, 0.2) * (u > 0.3 && u < 0.98 ? 1 : 0);
        }
      },
      hug: {
        secs: 2.6,
        mv: 0.4,
        cues: [
          [0.45, () => sfx.heart()],
          [0.48, b => rise((X(b.who) + X(b.to)) / 2, 0.8, HEARTS, 8, S.heartGeo)]
        ],
        go: (b, u, t, o) => {
          const s = Math.sign(X(b.to) - X(b.who)) || 1,
            k = arc(part(u, 0.4, 1.05));
          o(b.who).r = -s * 0.2 * k;
          o(b.who).x = s * 0.08 * k;
          if (!show.play.sc[b.to][1]) {
            o(b.to).r = s * 0.16 * k;
            o(b.to).x = -s * 0.06 * k;
          }
        }
      },
      dance: {
        secs: 3.2,
        mv: 0.25,
        cues: [[0.25, () => sfx.strum()]],
        go: (b, u, t, o) => {
          const k = part(u, 0.25, 0.3) * (1 - part(u, 0.92, 1));
          for (const [n, s] of [
            [b.who, 1],
            [b.to, -1]
          ]) {
            o(n).y = hops(t, 6, 0.12) * k;
            o(n).r = wob(t, 6, 0.14 * s) * k;
            o(n).f = Math.sin(t * 3) > 0 ? 1 : 0;
          }
        }
      },
      cheer: {
        secs: 2,
        mv: 0.4,
        cues: [[0.45, () => sfx.giggle()]],
        go: (b, u, t, o) => {
          o(b.who).f = u > 0.4 ? 1 : 0;
          o(b.who).y = hops(t, 6, 0.13) * part(u, 0.4, 0.5);
          o(b.to).y = hops(t, 6, 0.08) * part(u, 0.5, 0.6);
        }
      },
      push: {
        secs: 2.6,
        mv: 0.3,
        cues: [
          [0.35, () => sfx.squeak()],
          [0.6, () => sfx.squeak()],
          [0.82, () => sfx.puff()]
        ],
        go: (b, u, t, o) => {
          const s = Math.sign(X(b.to) - X(b.who)) || 1,
            k = part(u, 0.3, 0.4) * (1 - part(u, 0.78, 0.86));
          o(b.who).r = -s * (0.22 + wob(t, 18, 0.03)) * k;
          o(b.to).r = -s * wob(t, 18, 0.015) * k;
          o(b.who).sy = 1 - 0.14 * arc(part(u, 0.8, 1));
        }
      },
      greet: {
        secs: 1.9,
        mv: 0.45,
        cues: [[0.5, () => sfx.hello()]],
        go: (b, u, t, o) => {
          o(b.who).y = arc(part(u, 0.5, 0.75)) * 0.14;
          o(b.to).y = arc(part(u, 0.65, 0.9)) * 0.12;
          if (b.to === 'baby') o(b.to).r = wob(t, 12, 0.08) * part(u, 0.6, 0.7) * (1 - u);
        }
      },
      gasp: {
        secs: 2.5,
        mv: 0.35,
        cues: [
          [0.38, () => sfx.squeak()],
          [0.75, () => sfx.nope()]
        ],
        go: (b, u, t, o) => {
          o(b.who).f = u > 0.36 ? 2 : 0;
          o(b.who).y = arc(part(u, 0.36, 0.5)) * 0.16;
          o(b.who).r = u > 0.6 ? wob(t, 6, 0.08) : 0;
        }
      },
      peer: {
        secs: 2.4,
        mv: 0.4,
        cues: [
          [0.45, () => sfx.sniff()],
          [0.75, () => sfx.knock()]
        ],
        go: (b, u, t, o) => {
          const s = Math.sign(X(b.to) - X(b.who)) || 1;
          o(b.who).r = -s * 0.2 * arc(part(u, 0.4, 0.95));
          o(b.to).r = wob(t, 22, 0.12) * arc(part(u, 0.6, 0.95));
        }
      },
      butt: {
        secs: 2.2,
        mv: 0.35,
        cues: [
          [0.52, () => sfx.thud()],
          [0.8, () => sfx.sneeze()]
        ],
        go: (b, u, t, o) => {
          const s = Math.sign(X(b.to) - X(b.who)) || 1,
            k = part(u, 0.36, 0.46) - part(u, 0.46, 0.53);
          o(b.who).x = -s * 0.22 * k;
          o(b.who).r = -s * 0.2 * arc(part(u, 0.42, 0.62));
          o(b.to).r = -s * 0.2 * arc(part(u, 0.52, 0.85)) * Math.cos(part(u, 0.52, 0.85) * 9);
        }
      },
      nuzzle: {
        secs: 2.2,
        mv: 0.4,
        cues: [
          [0.5, () => sfx.heart()],
          [0.52, b => rise(X(b.to), 0.6, HEARTS, 4, S.heartGeo)]
        ],
        go: (b, u, t, o) => {
          const s = Math.sign(X(b.to) - X(b.who)) || 1;
          o(b.who).r = -s * 0.18 * arc(part(u, 0.4, 0.95));
          o(b.to).r = -s * wob(t, 6, 0.14) * part(u, 0.5, 0.6) * (1 - part(u, 0.9, 1));
        }
      },
      hide: {
        secs: 2.6,
        cues: [
          [0.1, () => sfx.hop()],
          [0.6, () => sfx.giggle()]
        ],
        go: (b, u, t, o) => {
          // (behind the pumpkin, a look over the top, and back again)
          const k = ease(part(u, 0, 0.25)) * (1 - ease(part(u, 0.8, 1)));
          o(b.who).x = (X(b.to) - X(b.who)) * k;
          o(b.who).z = -0.12 * part(u, 0, 0.08) * (1 - part(u, 0.94, 1));
          o(b.who).y = arc(part(u, 0, 0.25)) * 0.12 + arc(part(u, 0.45, 0.72)) * 0.26;
        }
      },
      shiver: {
        secs: 2.2,
        cues: [
          [0.1, () => sfx.rattle()],
          [0.6, () => sfx.rattle()]
        ],
        go: (b, u, t, o) => (o(b.who).x = wob(t, 48, 0.012 * (1 + Math.sin(t * 3))))
      },
      roll: {
        secs: 2.2,
        cues: [[0.1, () => sfx.hop()]],
        go: (b, u, t, o) => {
          const k = Math.sin(u * 6.2832);
          o(b.who).x = k * 0.3;
          o(b.who).r = -k * 0.9;
        }
      },
      stars: {
        secs: 2.8,
        cues: [
          [0.25, () => sfx.ding()],
          [0.28, b => spark(X(b.who), 1.0, ['#FFF0BE', '#FBF5EA'], 7, S.starGeo, 0.5, true)],
          [0.55, () => sfx.ding()]
        ],
        go: (b, u, t, o) => (o(b.who).r = 0.17 * arc(part(u, 0.1, 1)))
      },
      hungry: {
        secs: 2.6,
        cues: [
          [0.15, () => sfx.rumble(0.35)],
          [0.5, () => sfx.sniff()]
        ],
        go: (b, u, t, o) => {
          // (her belly rumbles; she stretches up to the trees and cannot reach)
          o(b.who).sy =
            1 - 0.07 * Math.abs(Math.sin(t * 14)) * (1 - part(u, 0.32, 0.36)) + 0.14 * arc(part(u, 0.45, 0.9));
          o(b.who).y = arc(part(u, 0.55, 0.7)) * 0.12;
        }
      },
      prance: {
        secs: 2.2,
        cues: [[0.1, () => sfx.neigh()]],
        go: (b, u, t, o) => {
          o(b.who).y = hops(t, 7, 0.13) * (u < 0.92 ? 1 : 0);
          o(b.who).x = Math.sin(u * 6.2832) * 0.22;
        }
      },
      peek: {
        secs: 2,
        cues: [[0.2, () => sfx.sniff()]],
        go: (b, u, t, o) => {
          o(b.who).r = Math.sin(u * 6.2832) * 0.16;
          o(b.who).x = Math.sin(u * 6.2832) * -0.14;
        }
      },
      twirl: {
        secs: 2,
        cues: [[0.15, () => sfx.giggle()]],
        go: (b, u, t, o) => {
          o(b.who).turn = u < 0.9;
          o(b.who).y = arc(part(u, 0.1, 0.8)) * 0.1;
        }
      },
      stir: {
        secs: 2.4,
        cues: [
          [0.1, () => sfx.blub()],
          [0.5, () => sfx.blub()],
          [0.55, () => steam(['#D9E8D2', '#CFEBC6'])]
        ],
        go: (b, u, t, o) => {
          o(b.who).f = 3;
          o(b.who).x = wob(t, 6, 0.05);
        }
      },
      sit: {
        secs: 1.8,
        cues: [[0.3, () => sfx.thud()]],
        go: (b, u, t, o) => (o(b.who).sy = 1 - 0.1 * arc(part(u, 0.3, 0.6)))
      },
      empty: {
        secs: 1.8,
        cues: [[0.2, () => sfx.rustle()]],
        go: (b, u, t, o) => {
          o(b.who).r = wob(t, 10, 0.05) * (1 - u);
        }
      },
      lone: {
        secs: 1.8,
        cues: [[0.2, () => sfx.squeak()]],
        go: (b, u, t, o) => (o(b.who).r = -part(u, 0.15, 0.7) * 6.2832)
      },
      mouse: {
        secs: 4.2,
        cues: [
          [0.05, () => sfx.squeak()],
          [0.5, () => sfx.squeak()],
          [0.56, () => sfx.giggle()]
        ],
        go: (b, u, t) => {
          // (across the boards, a bow in the middle, and off)
          mouse.visible = true;
          const k = u < 0.4 ? part(u, 0, 0.4) * 0.5 : u < 0.62 ? 0.5 : 0.5 + part(u, 0.62, 1) * 0.5;
          mouse.position.set(mix(-2.3, 2.3, k), BOARDS + (u < 0.4 || u > 0.62 ? hops(t, 15, 0.035) : 0), Z_PLAY + 0.1);
          mouse.rotation.z = -0.5 * arc(part(u, 0.44, 0.6));
        }
      }
    };
    ACTS.sleep.go = (b, u, t, o) => {
      snore(b.who, (u * 2) % 1);
      o('nest').r = wob(t, 2, 0.02);
    };
    // what makes the box laugh, and what makes it hold its breath
    const FUN = new Set(
        'strain bonk flyoff squash tickle nopot grow wobble shrink sniff hat loop gasp push butt hide lone mouse'.split(
          ' '
        )
      ),
      WOW = new Set('soar hatch brew find eat warm'.split(' '));
    const here = () => PLACES[cur()];
    const X = n => (show && show.lay[n] ? show.lay[n].x : 0);
    const born = n => !!show && !show.first[n];
    const shine = (x, y, k, s) => {
      glow.visible = k > 0.02;
      glow.material.opacity = clamp(k, 0, 1) * 0.85;
      glow.position.set(x, BOARDS + y, Z_PLAY - 0.1);
      glow.scale.setScalar(s);
    };
    const snore = (n, u) => {
      bubble.visible = true;
      const l = show.lay[n];
      bubble.position.set(l.x + 0.14, BOARDS + l.y + main[n].h * 0.6, Z_PLAY + 0.12);
      bubble.scale.setScalar(0.3 + arc(u) * 0.9);
    };
    const steam = cols => rise(POT_X, 0.6, cols, 7, puffGeo);
    /** a thing out of the witch's hand, in an arc, into the pot */
    const intoPot = (n, u, o) => {
      const l = show.lay[n];
      if (!l) return;
      const k = ease(part(u, 0.12, 0.27));
      o(n).x = (POT_X - l.x) * k;
      o(n).y = (0.5 - l.y) * k + arc(k) * 0.35;
      o(n).s = u > 0.27 ? 0.001 : 1;
      if (show.beat && show.lay[show.beat.who]) o(n).loose = true;
    };

    /** the curtain falls; three knocks; and it goes up on the scene she built. o: until (a memory's `what`: the play ends
     *  when that has happened), p and sc (another place and scene than hers), then (what comes after) */
    const start = (o = {}) => {
      show = {
        phase: 'close',
        t: 0,
        p: o.p ?? cur(),
        scene: play.copy(o.sc || scene()),
        until: o.until,
        fast: o.fast,
        final: o.final,
        then: o.then,
        play: null,
        beat: null,
        lay: {},
        was: {},
        first: {},
        events: []
      };
      shutTo = 1;
      sfx.swish(2);
      glow.visible = bubble.visible = mouse.visible = false;
    };
    const pull = () => {
      sfx.click();
      if (show) {
        // (again: down with the curtain, it is over)
        if (!show.final && show.phase === 'play') endPlay();
        return;
      }
      if (!free() || !settled()) return;
      plays++;
      girl.face = -1;
      girl.view = 'side';
      start();
    };
    const endPlay = () => {
      show.phase = 'fall';
      show.t = 0;
      shutTo = 1;
      sfx.swish(2);
    };
    const curtainUp = () => {
      if (show.p !== cur()) roll = rollTo = show.p;
      show.play = play.playOf(show.p, show.scene);
      show.first = play.copy(show.scene);
      show.lay = show.was = art.layoutOf(show.play.sc);
      show.phase = 'open';
      show.t = 0;
      shutTo = 0;
      sfx.swish(1);
    };
    const nextBeat = () => {
      if (show.until && show.events.includes(show.until)) return endPlay();
      show.was = show.lay;
      const wings = show.play.sc.wings && !show.play.flags.wings?.gone;
      const b = show.play.next();
      if (!b || show.count >= 12) return endPlay();
      show.count = (show.count || 0) + 1;
      show.fresh = b.do === 'brew' && !wings ? 'wings' : null;
      show.lay = art.layoutOf(show.play.sc);
      show.beat = b;
      show.t = 0;
      show.cue = 0;
      if (b.what) show.events.push(b.what);
    };
    const crowdDo = (k, wide = 1) => {
      crowd.forEach((q, i) => {
        q.hop = Math.max(q.hop, k * wide + i * 0.12);
      });
    };

    /* what comes of a play, when the curtain is down */
    const judge = () => {
      const { back, near } = play.remembered(show.p, show.events),
        fresh = back.filter(k => !snaps[k]);
      for (const k of back) {
        snaps[k] = play.copy(show.scene);
        paintPic(k, snaps[k]);
      }
      if (back.length) save();
      fresh.forEach((k, i) => {
        pics[k].fall = -i * 0.5;
      });
      for (const k of near) if (!snaps[k]) pics[k].shake = 1.6;
      if (near.some(k => !snaps[k])) sfx.rustle();
      if (fresh.length) stuck = 0;
      return fresh.length;
    };

    /* the whole adventure, from egg to flight, out of her own scenes; and then the little unicorn is off with the key */
    let home = 0;
    const adventure = (k = 0) => {
      if (k === 0) home = cur();
      const m = MEMORIES[k];
      start({
        p: m.at,
        sc: snaps[k],
        until: m.what,
        fast: 1.45,
        final: true,
        then: () => (k + 1 < MEMORIES.length ? adventure(k + 1) : flyOut())
      });
    };
    const flyKey = keyCard(KEYCOL[2]);
    flyKey.visible = false;
    flyKey.scale.setScalar(0.9);
    T.add(flyKey);
    const PATH = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, BOARDS, Z_PLAY),
      new THREE.Vector3(-0.35, BOARDS + 0.55, -0.1),
      new THREE.Vector3(0.1, 1.75, 0.9),
      new THREE.Vector3(1.7, 1.95, 0.8),
      new THREE.Vector3(3.1, 1.95, -0.5),
      new THREE.Vector3(4.0, 1.9, -0.9),
      new THREE.Vector3(4.35, 1.75, -0.1),
      new THREE.Vector3(3.1, 1.7, 0.75)
    ]);
    const BACKWAY = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.1, 1.7, 0.75),
      new THREE.Vector3(1.6, 1.9, 0.8),
      new THREE.Vector3(0.3, 1.7, 0.2),
      new THREE.Vector3(0, BOARDS, Z_PLAY)
    ]);
    const flyOut = () => {
      roll = rollTo = MEMORIES[6].at;
      show = {
        phase: 'out',
        t: 0,
        final: true,
        gave: false,
        p: cur(),
        scene: {},
        lay: {},
        was: {},
        first: {},
        events: []
      };
      shutTo = 0;
      sfx.swish(1);
    };
    const stepOut = dt => {
      show.t += dt;
      const t = show.t,
        go = 7.5,
        backT = 3;
      const u = part(t, 1.2, 1.2 + go),
        w = part(t, 1.2 + go, 1.2 + go + backT),
        at = w > 0 ? BACKWAY.getPoint(ease(w)) : PATH.getPoint(ease(u)),
        ahead = w > 0 ? BACKWAY.getPoint(ease(Math.min(1, w + 0.02))) : PATH.getPoint(ease(Math.min(1, u + 0.02))),
        s = 1 + 0.25 * clamp((at.z - Z_PLAY) / 1.6, 0, 1),
        r = clamp(-(ahead.x - at.x) * 2.2, -0.3, 0.3),
        y = at.y + wob(time, 5, 0.03) * part(t, 1.2, 2);
      place(main.baby, at.x, y, at.z, s, r, t < 1.25 || w >= 1);
      main.baby.frame(0);
      main.wings.frame(0);
      place(main.wings, at.x, y + 0.16 * s, at.z - 0.05, s, r, false, 0.85 + Math.sin(time * 15) * 0.25);
      if (t - dt < 0.9 && t >= 0.9) {
        sfx.neigh();
        sfx.flutter();
      }
      if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4) && u < 1) sfx.flutter();
      if (u > 0 && u < 1 && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) {
        const [wx, wz] = S.at([TX + at.x, at.z]);
        S.confetti(wx, y + 0.2, wz, STARS, 1, S.starGeo, 0.4, true);
      }
      // (over their heads: they duck, and then they jump for joy)
      if (u > 0.55 && u < 0.7) crowd.forEach(q => (q.duck = 1));
      if (u >= 0.75 && !show.cheer) {
        show.cheer = true;
        crowdDo(3);
        sfx.cheer();
      }
      flyKey.visible = !show.gave && !had('sleutel-2') && !had('poort-2');
      flyKey.position.set(at.x + 0.02, y - 0.06 * s, at.z + 0.07);
      flyKey.rotation.z = -1.57 + wob(time, 6, 0.2);
      if (u >= 1 && !show.gave) {
        show.gave = true;
        flyKey.visible = false;
        reward.give([TX + at.x, y, at.z]);
      }
      if (w >= 1) {
        shutTo = 1;
        if (shut >= 1) {
          show = null;
          roll = rollTo = home;
          for (const n of NAMES) settle(n, true);
          shutTo = 0;
          sfx.swish(1);
        }
      }
    };

    const stepShow = dt => {
      if (!show) return;
      if (show.phase === 'out') return stepOut(dt);
      const was = show.t;
      show.t += dt * (show.phase === 'play' ? show.fast || 1 : 1);
      const { t } = show;
      if (show.phase === 'close') {
        if (shut < 1) {
          show.t = 0;
          return;
        }
        if (show.final) {
          if (t > 0.35) curtainUp();
          return;
        }
        for (const k of [0.35, 0.8, 1.25]) if (was < k && t >= k) sfx.knock();
        if (t > 1.7) curtainUp();
      } else if (show.phase === 'open') {
        if (shut <= 0.02 && t > 0.9) {
          show.phase = 'play';
          nextBeat();
        }
      } else if (show.phase === 'play') {
        const a = ACTS[show.beat.do],
          u = t / a.secs;
        while (show.cue < (a.cues || []).length && u >= a.cues[show.cue][0]) a.cues[show.cue++][1](show.beat);
        if (was < a.secs * 0.62 && t >= a.secs * 0.62) {
          if (FUN.has(show.beat.do)) {
            crowdDo(1.2);
            sfx.giggle();
          } else if (WOW.has(show.beat.do)) crowdDo(1.6);
        }
        if (t > a.secs + 0.28) {
          glow.visible = bubble.visible = mouse.visible = false;
          nextBeat();
        }
      } else if (show.phase === 'fall') {
        if (shut < 1) {
          show.t = 0;
          return;
        }
        if (was === 0 || !show.judged) {
          show.judged = true;
          glow.visible = bubble.visible = mouse.visible = false;
          if (show.then) return show.then();
          show.wait = 0.7 + judge() * 1.5;
          sfx.clap();
          crowdDo(1.4);
        }
        if (t > show.wait) {
          show = null;
          for (const n of NAMES) settle(n, true);
          if (allBack() && !had('sleutel-2') && !had('poort-2')) adventure();
          else {
            shutTo = 0;
            sfx.swish(1);
          }
        }
      }
    };

    /* ---------------- everything drawn where it is, every frame ---------------- */
    const O = {},
      off = n =>
        O[n] ||
        (O[n] = { x: 0, y: 0, z: 0, r: 0, s: 1, sy: 1, f: null, turn: false, mid: false, loose: false, nod: false });
    const drawShow = () => {
      for (const n in O) delete O[n];
      const { lay, was, first } = show,
        pl = show.play,
        b = show.phase === 'play' ? show.beat : null,
        a = b && ACTS[b.do],
        u = b ? Math.min(1, show.t / a.secs) : 1,
        // (who has further to go sets off at once and is there in time for what they came for)
        late = a ? a.late || 0 : 0,
        m = b ? ease(part(u, late, late + ((a.mv || 0.35) - late || 0.35))) : 1;
      if (b) a.go(b, u, show.t, off);
      const base = n => {
        const q = lay[n],
          p0 = was[n] || q;
        return {
          x: mix(p0.x, q.x, m),
          y: mix(p0.y, q.y, m),
          z: mix(p0.z, q.z, m),
          go: Math.abs(p0.x - q.x) > 0.03 && m < 1 && !q.on
        };
      };
      const from = (n, depth = 0) => {
        // (who hangs on somebody moves with them)
        const q = lay[n],
          d = off(n);
        if (!q || !q.on || d.loose || depth > 3) return { x: d.x, y: d.y, z: d.z };
        const h = from(q.on, depth + 1);
        return { x: d.x + h.x, y: d.y + h.y, z: d.z + h.z };
      };
      for (const n of NAMES) {
        const mine = !!first[n],
          q = mine ? main[n] : extra[n];
        if (!lay[n] || (pl.flags[n]?.gone && !(b && [b.item, b.who, ...(b.gone || [])].includes(n)))) {
          if (mine) q.g.visible = false;
          continue;
        }
        // (in the play already, but not yet: the unicorn before the egg opens)
        const bs = base(n),
          d = off(n),
          mv = from(n),
          fl = pl.flags[n] || {},
          t = time;
        let s = d.s,
          r = d.r,
          y = bs.y + mv.y;
        if (fl.small && n !== 'witch') s *= 0.45;
        if (fl.big) s *= b && b.do === 'grow' && u < 0.6 ? 1 : 2.1;
        if (fl.asleep) {
          r += 0.3 + wob(t, 1.8, 0.03);
        }
        if (bs.go) {
          y += hops(show.t, 10, 0.05);
          r += wob(show.t, 10, 0.07);
        }
        let f = d.f;
        if (f === null) {
          f = art.frameOf(pl.sc, n);
          if (n === 'egg' && fl.open) f = born('baby') ? 3 : 2;
          if (n === 'witch' && fl.small) f = 4;
          if (
            (n === 'anna' || n === 'fenna') &&
            (fl.asleep || (play.heldBy(pl.sc, n) && pl.flags[play.heldBy(pl.sc, n)]?.gone))
          )
            f = 0;
        }
        q.frame(f);
        const flap = n === 'wings' && a && a.flap && b.item === 'wings' ? 0.85 + Math.sin(t * 17) * 0.25 : 1,
          turn = d.turn ? Math.cos(show.t * 6) : 1;
        place(
          q,
          bs.x + mv.x + offsetOf(show.p),
          BOARDS + Math.max(-0.12, y),
          Z_PLAY + (bs.z + mv.z) * 1.5,
          s,
          r,
          !lay[n].on && y < 0.03,
          flap * (Math.abs(turn) < 0.12 ? 0.12 : Math.abs(turn))
        );
        q.g.scale.y = s * d.sy;
        if (d.mid) {
          // (turning over as a wheel does: round its middle, not its foot)
          const h = q.h * s * 0.5;
          q.inner.position.set(Math.sin(r) * h, h - Math.cos(r) * h, 0);
        } else q.inner.position.set(0, 0, 0);
      }
    };
    const draw = dt => {
      const k = 1 - Math.exp(-dt * 13);
      for (const n of NAMES) {
        extra[n].g.visible = false;
        main[n].inner.position.set(0, 0, 0);
      }
      const busyShow = show && show.play;
      if (busyShow) drawShow();
      const sc = scene(),
        shift = offsetOf(cur());
      if (held && held.moved) {
        const [fx, fy] = fingerOn(held.cx, held.cy, 0.42),
          [sx, sy] = fingerOn(held.cx, held.cy, Z_PLAY);
        held.x = fx;
        held.y = fy;
        held.stage = [sx, sy - BOARDS];
        held.to = Math.abs(sx) < OPEN + 0.25 && sy > BOARDS - 0.22 ? taker(sx, sy - BOARDS) : null;
      }
      const lift = held && held.moved ? art.layoutOf(held.sub) : null;
      for (const n of NAMES) {
        const q = main[n];
        if (busyShow && show.first[n]) continue;
        if (show && show.phase === 'out') {
          // (the unicorn is flying, see stepOut; whoever else stands on this stage waits in the wings)
          if (n === 'baby' || n === 'wings') continue;
          if (scene()[n]) {
            q.g.visible = false;
            continue;
          }
        }
        q.wig = Math.max(0, q.wig - dt * 1.6);
        q.shade(true);
        q.pop = Math.min(1, q.pop + dt * 4);
        if (lift && lift[n]) {
          // on her finger: a bit above it, so she sees what she has
          q.at.x += (held.x + lift[n].x - q.at.x) * Math.min(1, dt * 26);
          q.at.y += (held.y - 0.14 + lift[n].y - q.at.y) * Math.min(1, dt * 26);
          q.at.z = 0.42 + lift[n].z;
          q.at.s += (1 - q.at.s) * k;
          q.slow = 0;
          q.shade(false);
          q.frame(art.frameOf(held.sub, n));
          place(q, q.at.x, q.at.y, q.at.z, q.at.s, wob(time, 5, 0.05), !lift[n].on);
          continue;
        }
        // (during a play the tray stands still; whoever is only in the play has a wooden double)
        const g = busyShow && !show.first[n] ? { ...TRAY[n], foot: true, stage: false } : goal(n),
          kk = q.slow > 0 ? 1 - Math.exp(-dt * 6) : k;
        q.slow = Math.max(0, (q.slow || 0) - dt);
        const far = Math.hypot(q.at.x - g.x, q.at.y - g.y);
        for (const a of ['x', 'y', 's']) q.at[a] += (g[a] - q.at[a]) * kk;
        // (forwards at once, backwards only when it is nearly there: it never goes through the step or the curtain)
        if (g.z > q.at.z || far < 0.35) q.at.z += (g.z - q.at.z) * kk;
        q.frame(g.stage ? art.frameOf(sc, n) : 0);
        const lean = held && held.to === n ? wob(time, 13, 0.07) : 0;
        place(
          q,
          q.at.x + (g.stage ? shift : 0),
          q.at.y + arc(1 - q.wig) * (q.wig > 0 ? 0.12 : 0) + (lean ? hops(time, 7, 0.03) : 0),
          q.at.z,
          q.at.s * Math.max(0.01, ease(q.pop)),
          lean + Math.sin(q.wig * 18) * q.wig * 0.16,
          g.foot
        );
        // (rolled out of sight behind the posts)
        if (g.stage && Math.abs(q.at.x + shift) > OPEN + 0.62) q.g.visible = false;
      }
      // the place next door, coming in as the roll turns
      if (!busyShow && Math.abs(shift) > 0.02) {
        const p = (cur() + (shift > 0 ? -1 : 1) + PLACES.length) % PLACES.length,
          o = offsetOf(p),
          lay = art.layoutOf(scenes[p]);
        for (const n of Object.keys(lay)) {
          const q = extra[n],
            l = lay[n];
          if (Math.abs(l.x + o) > OPEN + 0.62) continue;
          q.frame(art.frameOf(scenes[p], n));
          place(q, l.x + o, BOARDS + l.y, Z_PLAY + l.z * 1.5, 1, 0, !l.on);
        }
      }
      rollMap.offset.x = (roll - (VIEW / PANEL - 1) / 2 - 0.1 / PANEL) / PLACES.length;
      crank.rotation.z = -roll * 6.2832;
      for (const [g, p, x, z] of [
        [pot, wood, POT_X, Z_PLAY - 0.2],
        [clouds, sky, 0, Z_PLAY + 0.2]
      ]) {
        const o = offsetOf(p);
        g.visible = Math.abs(o) < PANEL * 0.98;
        g.position.set(x + o, BOARDS - (g === clouds ? 0.14 : 0), z);
        if (g === clouds) g.visible = g.visible && Math.abs(o) < 0.7 * PANEL;
        // (slid out past the stage's posts it is gone: it hung on the wall beside the theatre)
        else g.visible = g.visible && Math.abs(x + o) < OPEN + 0.62;
      }
      // the curtain: gathered at the posts, or drawn across
      for (const { m, s } of halves) m.scale.x = -s * mix(0.4, OPEN + 0.14, ease(shut));
      const far = pulling ? pulling.far : pulled;
      pulled = Math.max(0, pulled - dt * 1.4);
      const ty = CORD[1] - far;
      tassel.position.y = ty;
      tassel.rotation.z = wob(time, 1.3, 0.03);
      string.position.y = (2.54 + ty) / 2;
      string.scale.y = 2.54 - ty;
    };

    const stepPics = dt => {
      for (const q of pics) {
        q.shake = Math.max(0, q.shake - dt);
        const flutter = clue && clue.k === q.k ? arc(clue.t / 2.4) : 0;
        q.g.rotation.z = Math.sin(q.shake * 26) * Math.min(1, q.shake) * 0.05;
        q.nod = Math.max(0, q.nod - dt * 1.8);
        q.g.rotation.x = arc(1 - q.nod) * 0.3;
        q.g.scale.setScalar(1 + arc(1 - q.nod) * 0.05);
        if (q.fall > -9 && q.wear.visible && (q.fall > -1 || q.fall < -1) && snaps[q.k]) {
          const was = q.fall;
          q.fall += dt;
          if (was <= 0.2 && q.fall > 0.2) {
            sfx.chime();
            const [wx, wz] = S.at([TX + q.g.position.x, PIC.z + 0.1]);
            S.confetti(wx, PIC.y, wz, STARS, 12, S.starGeo, 1.4);
          }
          const k = Math.max(0, q.fall - 0.3);
          // (the old paint comes loose at the top, tips over and falls)
          q.wear.rotation.x = Math.min(1.1, k * 2.4);
          q.wear.position.set(Math.sin(k * 7) * 0.06, -k * k * 1.9, 0.03 + Math.min(0.5, k * 0.9));
          q.g.scale.setScalar(1 + 0.12 * arc(part(q.fall, 0.1, 0.7)));
          if (k > 1.25) {
            q.wear.visible = false;
            q.fall = -1;
          }
        } else {
          q.wear.rotation.set(flutter * (0.34 + 0.2 * Math.sin(time * 19)), 0, 0);
          q.wear.position.set(0, 0, 0.03 + flutter * 0.1);
        }
      }
    };

    const reward = keyReward(S, 2),
      carried = carriedKey(S, name);
    let parked = false,
      inside = false;
    return {
      start: [0, D / 2 - 0.95],
      uni: [0.7, D / 2 - 0.8],
      shadow: { follow: 20 },
      step({ dt }) {
        const at = S.where() === name;
        // her unicorn stays at the bottom of the stair: not in here
        if (at && uni) {
          parked = true;
          uni.away = true;
          uni.busy = true;
        } else if (parked && uni) {
          parked = false;
          uni.away = false;
          uni.busy = false;
        }
        // (a new story round, or another save: the theatre is new, or as it was left)
        if ((S.gear.cycle || 0) !== cycle) loaded = false;
        if (at && (!inside || !loaded || (S.loadLayout().theater !== asked && !held && !show && isOther()))) load();
        // (put down on the mat, as a page that opens here does: on to her place beside the theatre, as from the door)
        if (at && !inside && girl.z > S.at(HER)[1] + 0.4) S.walkThen(...S.at(HER), () => {});
        inside = at;
        reward.step(dt);
        carried.step(reward.busy());
        if (!at) {
          // (she left in the middle: the play is over, nothing on the finger, the curtain open)
          if (show || held || turning) {
            show = held = turning = pulling = null;
            glow.visible = bubble.visible = mouse.visible = flyKey.visible = false;
            loaded = false;
          }
          return;
        }
        time += dt;
        lampS.intensity += (3.4 - lampS.intensity) * Math.min(1, dt * 3);
        lampG.intensity += (1.5 - lampG.intensity) * Math.min(1, dt * 3);
        if (!turning && roll !== rollTo) {
          const d = rollTo - roll,
            st = Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.25, Math.min(1.1, Math.abs(d) * 5)));
          turnBy(Math.abs(d) < 0.004 ? d : st);
          if (Math.abs(rollTo - roll) < 0.0045) {
            roll = rollTo;
            sfx.click();
          }
        }
        const s = Math.sign(shutTo - shut) * Math.min(Math.abs(shutTo - shut), dt / (show && show.final ? 0.6 : 0.95));
        shut += s;
        stepShow(dt);
        stepDrift(dt);
        // (all of it back, and she went away before the unicorn came out with the key: it plays again)
        if (!show && !held && !reward.busy() && allBack() && !had('sleutel-2') && !had('poort-2')) {
          stuck += dt;
          if (stuck > 1.6) {
            stuck = 0;
            adventure();
          }
        }
        draw(dt);
        stepPics(dt);
        // the only help: after a long while with nothing new, the old paint of a picture flutters and the owl looks that way
        if (!allBack() && !show && !held) stuck += dt;
        if (stuck > 170 && plays >= 3 && !clue) {
          const left = pics.filter(q => !snaps[q.k]);
          clue = { k: left[Math.floor(time) % left.length].k, t: 0 };
          sfx.rustle();
          stuck = 100;
        }
        if (clue && (clue.t += dt) > 2.4) clue = null;
        crowd.forEach((q, i) => {
          q.hop = Math.max(0, q.hop - dt * 1.7);
          q.duck = Math.max(0, (q.duck || 0) - dt * 1.4);
          q.g.position.y = q.base + Math.abs(Math.sin(q.hop * Math.PI)) * 0.13 - q.duck * 0.16;
          q.g.rotation.z = clue && i === 0 ? 0.22 * arc(clue.t / 2.4) : Math.sin(q.hop * 9) * 0.05;
        });
      },
      toys: {
        puzzel2: {
          state: () => ({
            place: PLACES[cur()].name,
            roll: +roll.toFixed(3),
            scene: r2(scene()),
            scenes: scenes.map(r2),
            back: snaps.map(Boolean),
            show: show ? show.phase : null,
            final: !!(show && show.final),
            beat: show && show.phase === 'play' && show.beat ? show.beat.do : null,
            events: show ? [...show.events] : [],
            shut: +shut.toFixed(2),
            held: held ? held.n : null,
            shaking: pics.filter(q => q.shake > 0).map(q => q.k),
            stuck: +stuck.toFixed(1),
            plays,
            clue: clue ? clue.k : null,
            key: had('sleutel-2'),
            flier:
              show && show.phase === 'out' && main.baby.g.visible
                ? main.baby.g.position.toArray().map(q => +q.toFixed(2))
                : null,
            reward: reward.busy()
          }),
          /** (for tests) where a thing is on the screen (its middle), the crank, the cord, or a spot on the boards */
          where(n) {
            const w = (x, y, z) => {
              const [wx, wz] = S.at([TX + x, z]);
              return S.onScreen(wx, y, wz);
            };
            if (n === 'crank') return w(...CRANK);
            if (n === 'grip') return w(CRANK[0], CRANK[1] + R_CRANK, CRANK[2]);
            if (n === 'cord') return w(...CORD);
            if (typeof n === 'number') return w(n, BOARDS + 0.15, Z_PLAY);
            const q = main[n];
            // (wings somebody wears: where they stick out)
            const dx = n === 'wings' && scene().wings?.[1] ? 0.3 : 0;
            return w(q.at.x + dx, q.at.y + q.h * q.at.s * 0.45, q.at.z);
          },
          /** (for tests) long enough stuck for the clue */
          wait(s = 170) {
            stuck = s;
            plays = Math.max(plays, 3);
          },
          /** (for looks) this scene in this place, at once */
          set(p, sc) {
            roll = rollTo = PLACES.findIndex(q => q.name === p);
            scenes[cur()] = play.mend(sc);
            for (const n of NAMES) settle(n, true);
            save();
          },
          pull
        }
      },
      shots: [
        {
          // (the room's front edge and its mat, the way out, are in the picture)
          ...roomShot(name, 9.7, 7.8),
          ax: TX + 0.68,
          az: -0.3,
          fx: 0,
          fy: 0,
          fz: 0,
          ly: 0.82,
          rise: 0.23,
          riseTall: 0.25,
          min: 5,
          dof: 0.35,
          range: 2.4
        }
      ],
      spots: { theater: [TX, BOARDS + 0.5, Z_FRONT] },
      places: { start: [0, D / 2 - 0.95], middle: HER }
    };
    function isOther() {
      const q = S.loadLayout().theater;
      return JSON.stringify(q) !== JSON.stringify(asked);
    }
  }
};
