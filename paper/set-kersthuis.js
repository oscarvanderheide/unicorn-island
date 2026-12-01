// Inside Santa's house on the snow island (Oscar: "let me enter santas home and let me use his toilet"). A room of its own
// far beside the world; the green door of his red workshop (snow.js) is a cut to here. Warm and cosy:
//   the fire        at the left, three stockings on the mantel: a tap and it flares up, the stockings swing
//   his armchair    big and red, his spare hat on it; beside it a little table with milk and cookies: a tap and she eats
//                   one (munch), the last one gone and the plate fills up again
//   the bathroom    at the right, behind a low wall: blue tiles, a striped mat, and Santa's toilet, white with a red velvet
//                   seat and a rim of white fur, a little golden bell for the flush. A tap: she hops up and sits; any tap,
//                   key or step and she hops down, the bell jingles and it flushes (a swirl in the bowl, a whoosh, a few
//                   snowflakes). The paper on its roll is red and white like a candy cane: a tap unrolls a long strip down
//                   to the floor, the next tap rolls it back up
//   out             walking down off the front of the room, over the mat
import { THREE, paper, slab, card, blob, whiteEdge } from './kit.js';
import { roomShell, roomShot } from './rooms.js';

const W = 6.4,
  D = 3.3,
  H = 2.7;
const RED = '#c9433f',
  RED2 = '#a8352f',
  FUR = '#fbf7f0',
  GOLD = '#e6b748',
  WHITE = '#f7f4ee',
  TILE = '#cfe6ee',
  TILE2 = '#b9d8e3';
const PX = 1.1; // the low wall between the room and the bathroom

export default {
  name: 'kersthuis',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root;
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#c9a27a',
      boards: '#a9845c',
      wall: '#e9d2b0',
      side: '#dcc29c',
      dark: '#2e2630',
      skirt: '#f4ecdc',
      windows: [[-0.25, 1.6, 0.9, 0.8]],
      sky: '#2f3d63',
      frame: '#fcf8f1',
      door: 'kersthuis',
      mat: RED
    });
    const mesh = (geo, c) => {
      const m = new THREE.Mesh(geo, typeof c === 'string' ? P(c) : c);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    // (nothing smooth and round: Oscar, 2026-12-01, "make everything but the world itself paper style". Round things here
    // are folded with six sides, or flat card)
    const hexPts = (r, turn = 0) =>
      [...Array(6)].map((_, i) => [Math.cos(turn + (i * Math.PI) / 3) * r, Math.sin(turn + (i * Math.PI) / 3) * r]);
    /** a flat ring of card, six-sided, lying down (its hole six-sided too) */
    const hexRing = (r0, r1, t, col) => {
      const m = card(hexPts(r1, Math.PI / 6), t, P(col), P(col), [hexPts(r0, Math.PI / 6).reverse()]);
      m.rotation.x = -Math.PI / 2;
      return m;
    };
    /** a sprig of fir or holly: a leaf of card with a spiky edge */
    const sprig = (l, w) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([-l / 2 + (i * l) / 6, (i % 2 ? 1 : 0.55) * w]);
      for (let i = 6; i >= 0; i--) pts.push([-l / 2 + (i * l) / 6, -(i % 2 ? 1 : 0.55) * w]);
      pts[0][1] = pts[pts.length - 1][1] = 0;
      return pts;
    };
    // the night outside the window: snow falling past a moon
    put(new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), P('#f6efc8')), 0.05, 1.82, -D / 2 - 0.12);
    for (let i = 0; i < 12; i++)
      put(
        new THREE.Mesh(new THREE.CircleGeometry(0.025, 6), P('#ffffff')),
        -0.62 + ((i * 0.37) % 0.78),
        1.27 + ((i * 0.53) % 0.68),
        -D / 2 - 0.11
      );
    put(box(1.05, 0.1, 0.2, FUR), -0.25, 1.15, -D / 2 + 0.1); // snow on the sill
    // a garland of fir along the top of the back wall, with red bows
    for (let i = 0; i < 15; i++) {
      const b = card(sprig(0.34, 0.09), 0.03, P(i % 2 ? '#3f7f5a' : '#4f8a63'));
      b.rotation.z = (i % 2 ? 0.35 : -0.35) + Math.sin(i * 2.3) * 0.2;
      put(
        b,
        -W / 2 + 0.25 + (i * (W - 0.5)) / 14,
        H - 0.18 - Math.sin((i / 14) * Math.PI * 4) ** 2 * 0.1,
        -D / 2 + 0.12
      );
    }
    for (const x of [-2.6, -0.25, 2.1]) put(box(0.16, 0.12, 0.05, RED), x, H - 0.2, -D / 2 + 0.22);

    /* ---------------- the fire, with three stockings ---------------- */
    const hearth = new THREE.Group();
    hearth.position.set(-2.2, 0, -D / 2 + 0.3);
    root.add(hearth);
    {
      const bricks = ['#b65e4f', '#c46b58', '#a95546'];
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 4; i++) {
          const y = 0.1 + r * 0.2,
            x = -0.6 + i * 0.4 + (r % 2) * 0.2;
          if (x > 0.65) continue;
          if (y < 0.85 && Math.abs(x) < 0.38) continue;
          const s = box(0.38, 0.18, 0.3, bricks[(r + i) % 3]);
          s.position.set(x, y, 0);
          hearth.add(s);
        }
      const back = box(0.76, 0.85, 0.05, '#2f2628');
      back.position.set(0, 0.42, -0.12);
      hearth.add(back);
      const shelf = box(1.6, 0.1, 0.44, '#7a4a3a');
      shelf.position.set(0, 1.08, 0.08);
      hearth.add(shelf);
      for (const [x, rot] of [
        [-0.12, 0.3],
        [0.12, -0.3]
      ]) {
        const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 6), '#7a5a3e');
        l.rotation.set(Math.PI / 2, 0, rot + Math.PI / 2);
        l.position.set(x, 0.08, 0.02);
        hearth.add(l);
      }
      // on the mantel: a candle and a little wooden reindeer
      const cdl = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 6), FUR);
      cdl.position.set(0.55, 1.23, 0.1);
      hearth.add(cdl);
      // the candle's flame: a drop of glowing card
      const fl = card(
        [
          [0, -0.04],
          [0.028, -0.01],
          [0.018, 0.025],
          [0, 0.05],
          [-0.018, 0.025],
          [-0.028, -0.01]
        ],
        0.01,
        new THREE.MeshStandardMaterial({ color: '#ffd37a', emissive: '#ffbf6e', emissiveIntensity: 1.2 })
      );
      fl.position.set(0.55, 1.37, 0.1);
      hearth.add(fl);
      const deer = card(
        [
          [-0.12, 0],
          [-0.1, 0.1],
          [-0.14, 0.14],
          [-0.1, 0.16],
          [0.1, 0.12],
          [0.12, 0.16],
          [0.14, 0.22],
          [0.16, 0.14],
          [0.12, 0],
          [0.08, 0],
          [0.08, 0.08],
          [-0.06, 0.08],
          [-0.06, 0]
        ],
        0.03,
        P('#b9875a')
      );
      deer.position.set(-0.55, 1.13, 0.1);
      hearth.add(deer);
    }
    const flames = [
      ['#f2b56b', 0.32, 0],
      ['#f2c65c', 0.24, 0.07],
      ['#fbe7a6', 0.14, -0.05]
    ].map(([c, h, dx]) => {
      const f = card(
        [
          [-h * 0.5, 0],
          [-h * 0.3, h * 0.6],
          [0, h * 1.5],
          [h * 0.25, h * 0.7],
          [h * 0.5, 0]
        ],
        0.01,
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.9 })
      );
      f.position.set(dx, 0.12, 0.05);
      f.userData.live = true;
      hearth.add(f);
      return f;
    });
    // the stockings: red with a white cuff, each hanging from its own hook so it can swing
    const socks = [
      [-0.5, RED],
      [0, '#4f8a63'],
      [0.5, RED]
    ].map(([x, c]) => {
      const s = new THREE.Group();
      s.position.set(x, 1.02, 0.3);
      s.userData.live = true;
      hearth.add(s);
      const leg = card(
        [
          [-0.09, 0],
          [0.09, 0],
          [0.09, -0.34],
          [0.2, -0.4],
          [0.21, -0.5],
          [0.12, -0.54],
          [-0.05, -0.52],
          [-0.09, -0.44]
        ],
        0.03,
        P(c)
      );
      s.add(leg);
      const cuff = card(
        [
          [-0.11, -0.1],
          [0.11, -0.1],
          [0.11, 0.02],
          [-0.11, 0.02]
        ],
        0.04,
        P(FUR)
      );
      cuff.position.z = 0.01;
      s.add(cuff);
      return { s, sw: 0, ph: x * 3 };
    });
    S.wall(-2.2, -D / 2 + 0.3, 0.82, 0.26);
    const fire = S.lamp(0, '#ffb070', 6, 1.4);
    fire.position.set(-2.2, 0.8, -D / 2 + 0.9);
    let flare = 0,
      flares = 0;
    S.tap(
      hearth,
      () => {
        flare = 1;
        flares++;
        sfx.whoosh();
        for (const q of socks) q.sw = 1;
        S.confetti(
          ...S.at([-2.2, -D / 2 + 0.55]).flatMap((v, i) => (i ? [0.6, v] : [v])),
          ['#f2b56b', '#f2c65c', '#fbe7a6'],
          10,
          S.starGeo,
          1.6
        );
      },
      'haard'
    );

    /* ---------------- his armchair, and milk and cookies ---------------- */
    const chair = new THREE.Group();
    chair.position.set(-0.9, 0, -0.55);
    chair.rotation.y = 0.25;
    root.add(chair);
    {
      const add = (m, x, y, z) => {
        m.position.set(x, y, z);
        chair.add(m);
        return m;
      };
      add(box(0.95, 0.42, 0.75, RED), 0, 0.21, 0);
      add(box(0.85, 0.14, 0.65, '#d65a52'), 0, 0.49, 0.04);
      add(box(0.95, 1.0, 0.2, RED), 0, 0.7, -0.3);
      for (const sx of [-0.42, 0.42]) add(box(0.16, 0.32, 0.72, RED2), sx, 0.58, 0);
      for (const sx of [-0.4, 0.4])
        for (const sz of [-0.3, 0.3])
          add(mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.08, 8), '#5a3a2e'), sx, 0.04, sz);
      // his spare hat lying on the seat: cut from card, flopped over, a band of fur and a pompom
      {
        const hat = new THREE.Group();
        hat.position.set(0.05, 0.56, 0.1);
        hat.rotation.y = -0.25;
        chair.add(hat);
        const h = card(
          [
            [-0.2, 0.06],
            [0.17, 0.06],
            [0.1, 0.19],
            [0.2, 0.13],
            [0.26, 0.15],
            [0.16, 0.27],
            [0.02, 0.34],
            [-0.11, 0.26]
          ],
          0.04,
          P(RED),
          P(RED2)
        );
        hat.add(h);
        const band = card(
          [
            [-0.23, 0],
            [0.21, 0],
            [0.22, 0.09],
            [-0.22, 0.09]
          ],
          0.05,
          P(FUR)
        );
        band.position.z = 0.01;
        hat.add(band);
        const pom = card(hexPts(0.06), 0.05, P(FUR));
        pom.position.set(0.27, 0.13, 0.02);
        hat.add(pom);
      }
    }
    S.solid({ x: -0.9, z: -0.55, r: 0.55 });
    const table = new THREE.Group();
    table.position.set(0.2, 0, -0.9);
    root.add(table);
    {
      const top = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6), '#9a6e47');
      top.position.y = 0.58;
      table.add(top);
      const leg = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.56, 6), '#7a5a3e');
      leg.position.y = 0.29;
      table.add(leg);
      const foot = mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 6), '#7a5a3e');
      foot.position.y = 0.02;
      table.add(foot);
      const plate = mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.02, 6), WHITE);
      plate.rotation.y = Math.PI / 6;
      plate.position.set(-0.06, 0.62, 0.06);
      table.add(plate);
      const glass = mesh(
        new THREE.CylinderGeometry(0.055, 0.05, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: '#fbfbf8', roughness: 0.5 })
      );
      glass.position.set(0.17, 0.7, -0.07);
      table.add(glass);
    }
    const cookies = [
      [-0.12, 0.02],
      [0, 0.1],
      [-0.02, -0.04]
    ].map(([x, z], i) => {
      const c = new THREE.Group();
      c.position.set(-0.06 + x, 0.64 + i * 0.012, 0.06 + z);
      c.userData.live = true;
      table.add(c);
      const b = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 6), '#d9a463');
      b.rotation.y = i;
      c.add(b);
      for (const [cx, cz] of [
        [0.02, 0.02],
        [-0.03, 0.01],
        [0, -0.03]
      ]) {
        const ch = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 6), '#5a3a2e');
        ch.position.set(cx, 0.012, cz);
        c.add(ch);
      }
      return c;
    });
    S.solid({ x: 0.2, z: -0.9, r: 0.32 });
    let eaten = 0;
    const [cx, cz] = S.at([0.2, -0.25]);
    const eat = () => {
      if (S.playing()) return;
      S.walkThen(
        cx,
        cz,
        () => {
          girl.view = 'back';
          const left = cookies.filter(c => c.visible);
          if (!left.length) {
            for (const c of cookies) c.visible = true;
            sfx.chime();
            return;
          }
          left[left.length - 1].visible = false;
          eaten++;
          sfx.munch();
          girl.hopV = 1.6;
          const [tx, tz] = S.at([0.14, -0.84]);
          S.confetti(tx, 0.7, tz, ['#d9a463', '#c08a4c', '#f2d3a0'], 6, undefined, 1.0);
        },
        0.5
      );
    };
    S.tap(table, eat, 'koekjes');

    /* ---------------- the bathroom: a low wall, tiles, the toilet ---------------- */
    // the low wall: from the back wall to the middle of the room (turned a quarter, the card's x runs to -z), with a red-and-white striped edge on top
    {
      const pw = card(
        [
          [-0.1, 0],
          [D / 2, 0],
          [D / 2, 1.4],
          [-0.1, 1.4]
        ],
        0.1,
        P('#e9d2b0'),
        P('#d8bf98')
      );
      pw.rotation.y = Math.PI / 2;
      put(pw, PX, 0, 0);
      for (let i = 0; i < 9; i++) {
        const s = box(0.14, 0.07, (D / 2 + 0.1) / 9, i % 2 ? RED : FUR);
        put(s, PX - 0.02, 1.43, -D / 2 + ((i + 0.5) * (D / 2 + 0.1)) / 9);
      }
    }
    S.wall(PX - 0.02, (-D / 2 + 0.1) / 2, 0.07, (D / 2 + 0.1) / 2);
    // tiles on the back wall and the floor of the bathroom
    {
      const x0 = PX + 0.08,
        x1 = W / 2;
      for (let r = 0; r < 6; r++)
        for (let i = 0; i < 9; i++) {
          const w = (x1 - x0) / 9,
            tx = x0 + (i + 0.5) * w;
          const t = box(w - 0.02, 0.2, 0.02, (r + i) % 2 ? TILE : TILE2);
          put(t, tx, 0.12 + r * 0.22, -D / 2 + 0.07);
        }
      root.add(slab(blob(2.15, 0.35, 0.8, 0.42, 991, 30, 0.04), 0.018, 0.018, P(RED), whiteEdge));
      for (let i = 0; i < 4; i++)
        root.add(
          slab(
            [
              [1.6 + i * 0.3, 0.1],
              [1.72 + i * 0.3, 0.1],
              [1.72 + i * 0.3, 0.6],
              [1.6 + i * 0.3, 0.6]
            ],
            0.03,
            0.01,
            P(FUR),
            P(FUR)
          )
        );
    }
    // a little window high up in the bathroom, and a towel on a hook
    put(box(0.34, 0.34, 0.04, '#2f3d63'), 2.6, 1.85, -D / 2 + 0.07);
    put(
      card(
        [
          [-0.21, -0.21],
          [0.21, -0.21],
          [0.21, 0.21],
          [-0.21, 0.21]
        ],
        0.03,
        P('#fcf8f1'),
        P('#fcf8f1'),
        [
          [
            [-0.16, -0.16],
            [-0.16, 0.16],
            [0.16, 0.16],
            [0.16, -0.16]
          ]
        ]
      ),
      2.6,
      1.85,
      -D / 2 + 0.09
    );
    {
      const towel = card(
        [
          [-0.18, 0],
          [0.18, 0],
          [0.18, -0.55],
          [-0.18, -0.55]
        ],
        0.03,
        P('#9ed9cf')
      );
      put(towel, 1.45, 1.55, -D / 2 + 0.12);
      for (let i = 0; i < 3; i++) put(box(0.36, 0.03, 0.035, FUR), 1.45, 1.1 + i * 0.05, -D / 2 + 0.14);
      put(card(hexPts(0.035), 0.03, P(GOLD)), 1.45, 1.57, -D / 2 + 0.12);
    }

    // the toilet
    const TX = 2.15,
      TZ = -1.05,
      SEAT = 0.44,
      loo = new THREE.Group();
    loo.position.set(TX, 0, TZ);
    root.add(loo);
    const add = (m, x, y, z, to = loo) => {
      m.position.set(x, y, z);
      to.add(m);
      return m;
    };
    const bowl = add(mesh(new THREE.CylinderGeometry(0.25, 0.17, 0.38, 6), WHITE), 0, 0.19, 0.1);
    bowl.rotation.y = Math.PI / 6;
    bowl.scale.z = 1.2;
    add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 6), WHITE), 0, 0.025, 0.08).rotation.y = Math.PI / 6;
    const water = add(
      new THREE.Mesh(
        new THREE.CircleGeometry(0.2, 6, Math.PI / 6),
        new THREE.MeshStandardMaterial({ color: '#8fcbe0', roughness: 0.3 })
      ),
      0,
      0.37,
      0.1
    );
    water.rotation.x = -Math.PI / 2;
    water.scale.y = 1.2;
    // the swirl of the flush: a spiral of lighter water that turns, only while it flushes
    const swirl = new THREE.Group();
    swirl.position.set(0, 0.375, 0.1);
    swirl.scale.set(1, 1, 1.2);
    swirl.visible = false;
    swirl.userData.live = true;
    loo.add(swirl);
    {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 4,
          r = 0.02 + (i / 40) * 0.16;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      swirl.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.012, 4), P('#e6f6fb')));
    }
    // the seat: a six-sided ring of red velvet card on a rim of white fur; the lid, a six-sided card with a fur edge, stands up
    // against the cistern
    const ring = add(hexRing(0.17, 0.27, 0.04, RED), 0, 0.425, 0.1);
    ring.scale.y = 1.2;
    const fur = add(hexRing(0.2, 0.3, 0.03, FUR), 0, 0.395, 0.1);
    fur.scale.y = 1.18;
    const lid = add(card(hexPts(0.25, Math.PI / 6), 0.04, P(RED), P(RED2)), 0, 0.66, -0.15);
    lid.rotation.x = -0.12;
    {
      const lf = add(card(hexPts(0.28, Math.PI / 6), 0.03, P(FUR)), 0, 0.66, -0.175);
      lf.rotation.x = -0.12;
    }
    // the cistern, with a golden bell for the flush
    add(box(0.56, 0.52, 0.2, WHITE), 0, 0.68, -0.3);
    add(box(0.62, 0.06, 0.24, WHITE), 0, 0.96, -0.3);
    const bell = new THREE.Group();
    bell.position.set(-0.2, 0.86, -0.18);
    bell.userData.live = true;
    loo.add(bell);
    {
      // a bell cut from gold card, its clapper and a red bow
      const b = card(
        [
          [-0.07, -0.1],
          [0.07, -0.1],
          [0.055, -0.08],
          [0.045, -0.03],
          [0.03, 0],
          [0, 0.01],
          [-0.03, 0],
          [-0.045, -0.03],
          [-0.055, -0.08]
        ],
        0.03,
        P(GOLD),
        P('#cf9c35')
      );
      bell.add(b);
      const k = card(hexPts(0.02), 0.02, P('#b8862f'));
      k.position.set(0, -0.105, -0.005);
      bell.add(k);
      const bow = card(
        [
          [0, 0],
          [-0.045, 0.03],
          [-0.045, -0.02],
          [0, 0],
          [0.045, -0.02],
          [0.045, 0.03]
        ],
        0.02,
        P(RED)
      );
      bow.position.set(0, 0.01, 0.02);
      bell.add(bow);
      S.glue(bell);
    }
    // a sprig of holly on the cistern's lid
    for (const [x, c] of [
      [0.12, '#3d6b52'],
      [0.19, '#4a7a5e']
    ]) {
      const l = card(sprig(0.11, 0.035), 0.02, P(c));
      l.rotation.z = x < 0.15 ? 0.5 : -0.5;
      add(l, x, 1.02, -0.26);
    }
    for (const x of [0.14, 0.17]) add(card(hexPts(0.022), 0.02, P('#d9443f')), x, 1.03, -0.24);
    S.solid({ x: TX, z: TZ - 0.05, r: 0.3 });

    // the paper: on a golden holder on the wall at the toilet's right, red and white like a candy cane
    const stripes = (() => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = FUR;
      g.fillRect(0, 0, 64, 256);
      g.fillStyle = RED;
      for (let y = -64; y < 256; y += 40) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(64, y + 24);
        g.lineTo(64, y + 40);
        g.lineTo(0, y + 16);
        g.closePath();
        g.fill();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapT = THREE.RepeatWrapping;
      return t;
    })();
    const RX = 2.72,
      RY = 0.72,
      RZ = -D / 2 + 0.2,
      holder = new THREE.Group();
    holder.position.set(RX, RY, RZ);
    root.add(holder);
    {
      const arm = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), GOLD);
      arm.rotation.z = Math.PI / 2;
      holder.add(arm);
      for (const sx of [-0.13, 0.13]) {
        const p = mesh(new THREE.BoxGeometry(0.02, 0.02, 0.14), GOLD);
        p.position.set(sx, 0, -0.06);
        holder.add(p);
      }
    }
    const roll = mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.2, 6),
      new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.95 })
    );
    roll.rotation.z = Math.PI / 2;
    holder.add(roll);
    // the strip that hangs from it: a paper card whose length grows as it unrolls
    const stripMat = new THREE.MeshStandardMaterial({ map: stripes.clone(), roughness: 0.95, side: THREE.DoubleSide });
    stripMat.map.wrapT = THREE.RepeatWrapping;
    stripMat.map.needsUpdate = true;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 1), stripMat);
    strip.castShadow = true;
    strip.userData.live = true;
    strip.position.set(0, 0, 0.09);
    holder.add(strip);
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 1), stripMat);
    tail.rotation.x = -Math.PI / 2;
    tail.userData.live = true;
    tail.castShadow = false;
    root.add(tail);
    let unroll = 0.06,
      want = 0.06,
      unrolls = 0; // how far the strip hangs down (from the roll)
    const MAXDROP = RY + 0.05; // down to the floor, and the rest lies along it
    const tapRoll = () => {
      if (S.playing()) return;
      const long = want > 0.3;
      want = long ? 0.06 : 1.5;
      if (!long) unrolls++;
      sfx.whirr();
      roll.userData.spin = long ? -1 : 1;
    };
    S.tap(holder, tapRoll, 'wcpapier');

    /* ---------------- sitting on it, and the flush ---------------- */
    const [lx, lz] = S.at([TX, TZ]);
    let sits = 0,
      flushes = 0,
      flushT = -1;
    const flush = () => {
      flushes++;
      flushT = 0;
      swirl.visible = true;
      sfx.jingle();
      setTimeout(() => {
        sfx.whoosh();
        sfx.splash();
      }, 260);
      bell.userData.ring = 1;
      S.confetti(lx, 0.7, lz + 0.1, ['#ffffff', '#e6f6fb', '#cfe6ee'], 12, S.starGeo, 1.6);
      if (flushes === 1) S.coins.reward('kerstwc', lx, 1.6, lz);
    };
    const sitToy = {
      look: [lx, lz + 1.4],
      mode: 'on',
      t: 0,
      step(dt, inp) {
        const q = sitToy;
        q.t += dt;
        if (uni && !uni.away) uni.busy = true;
        if (q.mode === 'on') {
          const k = Math.min(1, q.t / 0.45);
          girl.x = lx;
          girl.z = lz + 0.95 - 0.7 * k;
          girl.lift = SEAT * k + Math.sin(k * Math.PI) * 0.3;
          girl.poseName = k > 0.6 ? 'sit' : null;
          girl.view = k > 0.6 ? 'front' : 'back';
          if (k >= 1) {
            q.mode = 'sit';
            q.t = 0;
            sits++;
            sfx.giggle();
          }
          return;
        }
        if (q.mode === 'sit') {
          girl.lift = SEAT;
          girl.poseName = 'sit';
          girl.view = 'front';
          girl.x = lx;
          girl.z = lz + 0.25;
          if (q.t > 0.7 && (inp.act || inp.x || inp.y)) {
            q.mode = 'off';
            q.t = 0;
            flush();
          }
          return;
        }
        const k = Math.min(1, q.t / 0.4);
        girl.z = lz + 0.25 + 0.7 * k;
        girl.lift = SEAT * (1 - k) + Math.sin(k * Math.PI) * 0.25;
        girl.poseName = null;
        girl.view = 'front';
        if (k >= 1) {
          girl.lift = 0;
          S.stopPlay();
        }
      }
    };
    const sit = () => {
      if (S.playing()) return;
      S.walkThen(
        lx,
        lz + 0.95,
        () => {
          if (S.playing()) return;
          sitToy.mode = 'on';
          sitToy.t = 0;
          S.play(sitToy);
        },
        0.5
      );
    };
    S.tap(loo, sit, 'wc');

    const light = S.lamp(1, '#ffd9a0', 6, 1.5);
    light.position.set(1.0, 2.2, 0.4);
    return {
      start: [-0.6, D / 2 - 0.95],
      uni: [-1.6, D / 2 - 0.85],
      shadow: { follow: 20 },
      step({ dt, time }) {
        flare = Math.max(0, flare - dt * 0.7);
        light.intensity = 1.1;
        fire.intensity +=
          (1.5 + Math.sin(time * 9) * 0.15 + Math.sin(time * 13.7) * 0.1 + flare * 1.2 - fire.intensity) *
          Math.min(1, dt * 8);
        flames.forEach((f, i) => {
          const k = 1 + flare * 0.7 + Math.sin(time * (7 + i * 2.3) + i) * 0.12;
          f.scale.set(1 + Math.sin(time * 5 + i) * 0.06, k, 1);
        });
        for (const q of socks) {
          q.sw = Math.max(0, q.sw - dt * 0.5);
          q.s.rotation.z = Math.sin(time * 6 + q.ph) * 0.35 * q.sw;
        }
        // the flush: the swirl turns and shrinks, the water dips and comes back, the bell swings
        if (flushT >= 0) {
          flushT += dt;
          const k = flushT / 1.8;
          swirl.rotation.y = -flushT * 9;
          swirl.scale.set(1 - k * 0.7, 1, (1 - k * 0.7) * 1.2);
          water.position.y = 0.37 - Math.sin(Math.min(1, k) * Math.PI) * 0.08;
          if (k >= 1) {
            flushT = -1;
            swirl.visible = false;
            water.position.y = 0.37;
          }
        }
        if (bell.userData.ring) {
          bell.userData.ring = Math.max(0, bell.userData.ring - dt * 0.8);
          bell.rotation.z = Math.sin(time * 18) * 0.5 * bell.userData.ring;
        }
        // the paper unrolling: the roll turns, the strip hangs down to the floor and the rest lies along it towards us
        if (Math.abs(want - unroll) > 0.001) {
          const d = want - unroll,
            s = Math.sign(d) * Math.min(Math.abs(d), dt * (d > 0 ? 1.6 : 2.6));
          unroll += s;
          roll.rotation.x += s * 11;
        }
        const drop = Math.min(unroll, MAXDROP),
          lie = Math.max(0, unroll - MAXDROP);
        strip.scale.y = drop;
        strip.position.y = -drop / 2;
        stripMat.map.repeat.set(1, drop * 1.6);
        tail.visible = lie > 0.01;
        if (tail.visible) {
          tail.scale.y = lie;
          tail.position.set(RX, 0.012, RZ + 0.09 + lie / 2);
        }
      },
      toys: {
        kersthuis: {
          state: () => ({
            sitting: S.playing() === sitToy ? sitToy.mode : null,
            sits,
            flushes,
            flushing: flushT >= 0,
            unroll: +unroll.toFixed(2),
            unrolls,
            eaten,
            cookies: cookies.filter(c => c.visible).length,
            flares
          })
        }
      },
      shots: [roomShot('kersthuis', 8.6, 6.2)],
      spots: {
        wc: [TX, 0.5, TZ + 0.1],
        wcpapier: [RX, RY, RZ + 0.05],
        koekjes: [0.14, 0.66, -0.84],
        haard: [-2.2, 0.5, -D / 2 + 0.3]
      },
      places: { start: [-0.6, D / 2 - 0.95], wc: [TX, TZ + 0.95], table: [0.2, -0.25], hearth: [-2.2, -0.4] }
    };
  }
};
