// Inside the castle: the great hall, a room of its own far beside the world, in through the castle's gate. The end of the
// story (paper/plan/story.md "The castle: the end of the story"):
//   the hall     the castle's people live here, each with a few funny things to do, one more at every tap (Oscar: "some
//                sort of hall with some characters with funny/cute interactions (like a knight, a jester, a lady)")
//     knight     salutes; then his visor clangs shut and he stumbles about blind; then he bows and his plume flops over
//     jester     juggles three balls; then a cartwheel and he walks about on his hands; then a bow, tongue out
//     lady       curtsies (and she curtsies back); then she blows her a kiss, a heart floats over; then she giggles behind her fan
//     paintings  a tap and a portrait swings crooked, and back
//   the door     the golden door at the back opens when she comes near: the treasure room (set-schatkamer.js), and from
//                there the tower's stair (set-kasteeltrap.js) up to the magic at the top (set-kasteeltoren.js)
//   the film     (Oscar: "the feast and the party and the brining home can just be one single movie") back from the tower it all
//                plays by itself: they come flying in, land, sit a moment and hop down; the hall unfolds; the party; sleep and
//                the flight home. Coming back to an awake hall later (a story point), the music box starts the party, as below
//   the party    (2026-12-03, Oscar: "combining the feast and the dance ... the food and tables should just remain ... everyone
//                just dances") back from the tower the hall unfolds like a pop-up book: colour, two long tables with food,
//                and everybody from the islands pops up where they will dance, behind the tables or on the floor beside
//                them, never inside one. The music plays and everybody dances where they stand; in the middle the girls,
//                the two unicorns, the witch by the table. Then the solos ("each have their own moment of breakdance where
//                they move to the front n center"): the girl two flips, her sister a headspin, the witch twirls up in
//                stars and cartwheels down, everybody cheering. In the film all three in one dance; with the music box one
//                a dance, and a freeze when the music stops; three dances, then yawns, the candles go low, the girls fall
//                asleep, and the unicorn flies them home to bed (paper.js goHome)
//   mama         the baby's mama (the grown unicorn) flew down from the tower with them: she stands beside the king, the guest
//                of honour, dances in the middle with them, and when the girls get sleepy they sit down at her feet, lean on
//                each other and fall asleep, her head bent over them, the baby beside them; the camera rises slowly up and
//                away over the sleepy hall (Oscar: "i dont like how right now there appear like red beds all of a sudden and
//                the fallping asleep is looking wierd ... we could even play with camera")
//   out          walking down off the front of the hall, over the mat
import { THREE, paper, slab, card, blob, circlePts, PAPER } from './kit.js';
import { standCard } from './cardfield.js';
import { E, P as P2, piece, ink } from './cut.js';

/** one piece of card of one paper all round (its cut edge too), too small to cast a shadow: one draw, not three */
const oneCard = m => {
  m.geometry.clearGroups();
  m.material = Array.isArray(m.material) ? m.material[0] : m.material;
  m.castShadow = false;
  return m;
};
/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};
import { roomShell, roomShot } from './rooms.js';
import { cutout, FIGS } from './figures.js';
import { ANIMALS2 } from './animals2.js';
import { ANIMALS } from './animals.js';
import { PEOPLE, PROPS } from './people.js';
import { PEOPLE2 } from './people2.js';
import { STORY } from './story.js';
import { THINGS } from './things.js';
import { CARDS3 } from './cards3.js';
import { CARDS6 } from './cards6.js';

const W = 9.6,
  D = 4.8,
  H = 4.0;
const GOLD = '#e3b04b',
  GOLD2 = '#c9a46a';
/** a picture of a card drawing as a flat texture (the portraits) */
const tex = spec => {
  const t = new THREE.CanvasTexture(cutout(spec.w, spec.h, c => spec.draw(c, 0), PAPER, 1));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const MID = [0, 0.45]; // the middle of the dance

export default {
  name: 'kasteelzaal',
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      had = k => S.coins.had(k),
      mark = k => S.coins.had(k, true);
    let awakeK = 0,
      unfolding = -1,
      movie = false,
      feastT = -1; // 0 the hall as it is, 1 the feast's colours; `movie`: back from the tower the feast, the dance, sleep and the flight home play as one film (Oscar: "the feast and the party and the bringing home can just be one single movie")
    const { put, box, rect, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#ece4dc',
      wall: '#f0e6da',
      side: '#e4d6c6',
      dark: '#3a2f3a',
      skirt: '#d9c3a8',
      windows: [
        [-3.6, 2.9, 0.7, 1.0],
        [3.6, 2.9, 0.7, 1.0]
      ],
      openings: [[0, 1.4, 2.5]],
      sky: '#bfe3ea',
      frame: GOLD2,
      door: 'kasteelzaal',
      mat: '#d9534f',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    const local = () => {
      const [ox, oz] = S.at([0, 0]);
      return [girl.x - ox, girl.z - oz];
    };
    const lerpMat = (m, a, b) => ({ m, a: new THREE.Color(a), b: new THREE.Color(b) });
    const fades = [];
    // the tiles and the carpet: soft at first, pink and red at the feast
    const tileM = paper('#e8dde2');
    fades.push(lerpMat(tileM, '#e8dde2', '#f4c9d4'));
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 8; j++)
        if ((i + j) % 2)
          root.add(
            slab(
              rect(
                -W / 2 + (i * W) / 16,
                -D / 2 + (j * D) / 8,
                -W / 2 + ((i + 1) * W) / 16,
                -D / 2 + ((j + 1) * D) / 8
              ),
              0.004,
              0.004,
              tileM,
              tileM
            )
          );
    const rugM = paper('#c98480');
    fades.push(lerpMat(rugM, '#c98480', '#c9433f'));
    root.add(slab(rect(-0.62, -D / 2 + 0.5, 0.62, D / 2 - 0.1), 0.012, 0.008, P(GOLD), P(GOLD)));
    root.add(slab(rect(-0.52, -D / 2 + 0.5, 0.52, D / 2 - 0.1), 0.02, 0.008, rugM, rugM));
    for (const [x, c] of [
      [-2.2, '#5f86b0'],
      [2.2, '#9a5fb0'],
      [-4.4, '#e98f8f'],
      [4.4, '#9ed9a0']
    ]) {
      const m = paper(c);
      put(
        card(
          [
            [-0.3, 0],
            [0.3, 0],
            [0.3, -1.6],
            [0, -1.3],
            [-0.3, -1.6]
          ],
          0.02,
          m
        ),
        x,
        3.85,
        -D / 2 + 0.08
      );
      put(new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), P('#f2c65c')), x, 3.15, -D / 2 + 0.11);
    }

    /* ---------------- the golden door to the treasure room: it opens when she comes near ---------------- */
    put(
      card(
        [
          [-0.85, 0],
          [-0.85, 2.55],
          [-0.4, 2.95],
          [0, 3.05],
          [0.4, 2.95],
          [0.85, 2.55],
          [0.85, 0]
        ],
        0.06,
        P(GOLD),
        P(GOLD2),
        [
          [
            [-0.7, 0.02],
            [0.7, 0.02],
            [0.7, 2.5],
            [0, 2.85],
            [-0.7, 2.5]
          ].reverse()
        ]
      ),
      0,
      0,
      -D / 2 + 0.07
    );
    put(
      new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3), new THREE.MeshBasicMaterial({ color: '#7a5a2e' })),
      0,
      1.4,
      -D / 2 - 0.6
    ); // (behind the door: the warm gold of the treasure room)
    const leaves = [-1, 1].map(s => {
      const g = new THREE.Group();
      g.position.set(s * 0.7, 0, -D / 2 + 0.1);
      g.userData.live = true;
      root.add(g);
      g.add(
        card(
          [
            [0, 0.02],
            [-s * 0.7, 0.02],
            [-s * 0.7, 2.48],
            [0, 2.48]
          ],
          0.05,
          P('#d9a43e'),
          P(GOLD2)
        )
      );
      for (const y of [0.6, 1.5]) {
        const p = card(
          [
            [-s * 0.12, y],
            [-s * 0.58, y],
            [-s * 0.58, y + 0.7],
            [-s * 0.12, y + 0.7]
          ],
          0.02,
          P('#f2c65c')
        );
        p.position.z = 0.04;
        g.add(p);
      }
      const knob = oneCard(card(circlePts(0.05, 1190 + s, 10), 0.03, P('#fbf5ea')));
      knob.position.set(-s * 0.58, 1.2, 0.06);
      g.add(knob);
      return { g, s };
    });
    let doorOpen = 0;
    S.door('schatkamer', [-0.6, -D / 2 + 0.02, 0.6, -D / 2 + 0.4], [0, -D / 2 + 1.1], [0, -1], false, () => {
      girl.lift = 0;
      girl.poseName = null;
    });
    // back from the tower's top, after the magic: a cut straight to here, and the hall unfolds (the door's zone is nowhere: only S.through gets here)
    S.door('feest', [-90, -90, -89, -89], [-0.3, 1.35], [0, -1], false, () => {
      girl.lift = 0;
      girl.poseName = null;
      if (S.shared.unfoldNext && unfolding < 0) {
        S.shared.unfoldNext = false;
        unfold();
      }
    });

    /* ---------------- the king on his throne, on a dais in the back right (Oscar: "lets also have a king on a chair"). A
       tap on him: he waves; again: he laughs; again: he dozes off, little z's, until the next tap wakes him. Beside the dais
       her own little chair: a tap, she climbs up and sits; a fanfare, the king waves to her, and the castle's people turn to
       her and bow. At the feast the throne stands at the head of the hall between the two tables, and he watches the dance
       (clapping, laughing) and dozes off with everybody at the end ---------------- */
    const TX = 2.75,
      TZ0 = -D / 2 + 0.7,
      throne = new THREE.Group();
    throne.position.set(TX, 0, TZ0);
    throne.userData.live = true;
    root.add(throne); // (live: it moves to the head of the hall at the feast)
    {
      const add = (m, x, y, z) => {
        m.position.set(x, y, z);
        throne.add(m);
        return m;
      };
      add(box(1.9, 0.14, 1.2, '#d9c3a8'), 0, 0.07, 0.1);
      add(box(1.4, 0.14, 0.95, '#e8d5b0'), 0, 0.21, 0.05);
      add(box(0.9, 0.42, 0.7, '#c9433f'), 0, 0.49, 0);
      add(box(0.96, 0.1, 0.76, GOLD), 0, 0.73, 0);
      for (const s2 of [-1, 1]) {
        add(box(0.12, 0.35, 0.7, GOLD), s2 * 0.48, 0.9, 0);
        add(oneCard(card(circlePts(0.08, 1192 + s2, 12), 0.04, P('#f2c65c'))), s2 * 0.48, 1.1, 0.33);
      }
      add(
        card(
          [
            [-0.5, 0],
            [0.5, 0],
            [0.5, 1.3],
            [0.3, 1.5],
            [0, 1.75],
            [-0.3, 1.5],
            [-0.5, 1.3]
          ],
          0.08,
          P(GOLD),
          P(GOLD2)
        ),
        0,
        0.7,
        -0.36
      );
      add(
        card(
          [
            [-0.36, 0],
            [0.36, 0],
            [0.36, 1.05],
            [0, 1.3],
            [-0.36, 1.05]
          ],
          0.04,
          P('#c9433f')
        ),
        0,
        0.82,
        -0.3
      );
      add(
        card(
          [
            [-0.13, 0],
            [-0.16, 0.2],
            [-0.07, 0.11],
            [0, 0.26],
            [0.07, 0.11],
            [0.16, 0.2],
            [0.13, 0]
          ],
          0.03,
          P('#f2c65c')
        ),
        0,
        2.28,
        -0.3
      );
    }
    const throneWall = S.wall(TX, TZ0, 0.95, 0.62),
      FEAST_AT = [0, -D / 2 + 0.5];
    const king = S.figure('koning', CARDS6.koning);
    king.face = -1;
    let kingHow = null,
      kingT = 0,
      throneAt = null,
      kingTaps = 0,
      kingFrame = 0;
    king.act = () => king.setFrame(kingFrame);
    const kingDo = how => {
      kingHow = how;
      kingT = 0;
      if (how === 'wave') {
        sfx.hello();
        king.hopV = 1.2;
      }
      if (how === 'laugh') {
        sfx.giggle();
        king.hopV = 1.6;
      }
      if (how === 'doze') sfx.yawn ? sfx.yawn() : sfx.peep();
    };
    king.onTap = () => {
      if (movie || dancing || sleepy >= 0) return;
      if (kingHow === 'doze') {
        kingHow = null;
        king.hopV = 2.4;
        sfx.hello();
        return;
      }
      kingDo(['wave', 'laugh', 'doze'][kingTaps++ % 3]);
    };
    // her own little chair beside the dais: red velvet, a golden back
    const CX = TX - 1.4,
      CZ = TZ0 + 0.2,
      SEAT = 0.55,
      chair = new THREE.Group();
    chair.position.set(CX, 0, CZ);
    chair.userData.live = true;
    root.add(chair);
    {
      const add = (m, x, y, z) => {
        m.position.set(x, y, z);
        chair.add(m);
        return m;
      };
      add(box(0.55, 0.4, 0.5, '#c9433f'), 0, 0.2, 0);
      add(box(0.6, 0.08, 0.55, GOLD), 0, 0.44, 0);
      for (const lx of [-0.24, 0.24]) add(box(0.06, 0.1, 0.5, GOLD), lx, 0.54, 0);
      add(
        card(
          [
            [-0.3, 0],
            [0.3, 0],
            [0.3, 0.7],
            [0, 0.88],
            [-0.3, 0.7]
          ],
          0.05,
          P(GOLD),
          P(GOLD2)
        ),
        0,
        0.4,
        -0.24
      );
      add(
        card(
          [
            [-0.2, 0],
            [0.2, 0],
            [0.2, 0.5],
            [0, 0.62],
            [-0.2, 0.5]
          ],
          0.03,
          P('#c9433f')
        ),
        0,
        0.5,
        -0.2
      );
    }
    S.solid({ x: CX, z: CZ, r: 0.32 });
    const [tx, tz] = S.at([CX, CZ]);
    let sits = 0;
    const sitToy = {
      look: [tx - 0.5, tz + 1.3],
      mode: 'on',
      t: 0,
      step(dt, inp) {
        const q = sitToy;
        q.t += dt;
        if (uni && !uni.away) {
          uni.busy = true;
          const [ux, uz] = S.at([CX - 1.1, CZ + 0.9]);
          uni.x += (ux - uni.x) * Math.min(1, dt * 3);
          uni.z += (uz - uni.z) * Math.min(1, dt * 3);
          uni.face = 1;
        } // (her unicorn stands by the dais, not in front of it)
        if (q.mode === 'on') {
          const k = Math.min(1, q.t / 0.45);
          girl.x = tx;
          girl.z = tz + 1.0 - 0.8 * k;
          girl.lift = SEAT * k + Math.sin(k * Math.PI) * 0.3;
          girl.poseName = k > 0.6 ? 'sit' : null;
          girl.view = k > 0.6 ? 'front' : 'back';
          if (k >= 1) {
            q.mode = 'sit';
            q.t = 0;
            sits++;
            sfx.song('fanfare', 'trumpet');
            S.coins.reward('troon', tx, 2.4, tz);
            S.confetti(tx, 1.8, tz, ['#f2c65c', '#fbf5ea', '#f4a6c4'], 18, S.starGeo, 2);
            kingDo('wave');
            for (const p of folk)
              if (!p.how) {
                p.how = 'homage';
                p.t = 0;
              }
          }
          return;
        }
        if (q.mode === 'sit') {
          girl.lift = SEAT;
          girl.poseName = 'sit';
          girl.view = 'front';
          girl.x = tx;
          girl.z = tz + 0.2;
          if (q.t > 0.6 && (inp.act || inp.x || inp.y)) {
            q.mode = 'off';
            q.t = 0;
          }
          return;
        }
        const k = Math.min(1, q.t / 0.4);
        girl.z = tz + 0.2 + 0.8 * k;
        girl.lift = SEAT * (1 - k) + Math.sin(k * Math.PI) * 0.25;
        girl.poseName = null;
        girl.view = 'front';
        if (k >= 1) {
          girl.lift = 0;
          S.stopPlay();
        }
      }
    };
    S.tap(
      chair,
      () => {
        if (S.playing() || feast.visible) return;
        S.walkThen(
          tx,
          tz + 1.0,
          () => {
            if (S.playing()) return;
            sitToy.mode = 'on';
            sitToy.t = 0;
            S.play(sitToy);
          },
          0.5
        );
      },
      'troon'
    );
    S.tap(throne, () => king.onTap(), 'koning');

    /* ---------------- the portraits: a tap swings one crooked, and back ---------------- */
    const paints = [FIGS.grown, ANIMALS2.draakje, ANIMALS2.pauw].map((spec, i) => {
      const x = [-3.5, -2.35, -1.2][i],
        g = new THREE.Group();
      g.position.set(x, 2.0, -D / 2 + 0.1);
      g.userData.live = true;
      root.add(g);
      g.add(
        card(
          [
            [-0.42, -0.42],
            [0.42, -0.42],
            [0.42, 0.42],
            [-0.42, 0.42]
          ],
          0.05,
          P(GOLD2),
          P(GOLD2),
          [
            [
              [-0.34, -0.34],
              [-0.34, 0.34],
              [0.34, 0.34],
              [0.34, -0.34]
            ]
          ]
        )
      );
      const k = Math.min(0.66 / spec.w, 0.66 / spec.h),
        pic = new THREE.Mesh(
          new THREE.PlaneGeometry(spec.w * k, spec.h * k),
          new THREE.MeshStandardMaterial({ map: tex(spec), alphaTest: 0.5, roughness: 0.95 })
        );
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), P(['#cfe8ee', '#f6e3c8', '#e2f0d8'][i]));
      bg.position.z = 0.01;
      g.add(bg);
      pic.position.z = 0.02;
      g.add(pic);
      const q = { g, sw: 0 };
      S.tap(
        g,
        () => {
          q.sw = 1;
          sfx.click();
        },
        'schilderij' + i
      );
      return q;
    });

    /* ---------------- the castle's people ---------------- */
    const FOLK = [
      ['ridder', -1.35, -1.55, 1],
      ['nar', 1.55, 0.75, -1],
      ['jonkvrouw', -3.1, 0.05, 1]
    ];
    const folk = FOLK.map(([n, x, z, face]) => {
      const f = S.figure(n, CARDS6[n]);
      [f.x, f.z] = S.at([x, z]);
      f.face = face;
      f.floatY = f.y = 0;
      const q = { n, f, home: [x, z], face, taps: 0, how: null, t: 0, frame: 0, dx: 0 };
      f.act = () => f.setFrame(q.frame);
      return q;
    });
    const [knight, jester, lady] = folk;
    // the jester's three balls, and the lady's heart
    const balls = ['#f2c65c', '#bba6ea', '#9ed9cf'].map(c => {
      // (round cards of paper, a lighter dot of shine on each)
      const m = oneCard(card(circlePts(0.085, 1200, 14), 0.02, P(c)));
      const shine = oneCard(card(circlePts(0.028, 1201, 8), 0.01, P('#fbf5ea')));
      shine.position.set(-0.03, 0.03, 0.012);
      m.add(shine);
      m.visible = false;
      m.userData.live = true;
      m.castShadow = true;
      root.add(m);
      return m;
    });
    const heartM = card(
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return [
          0.012 * 16 * Math.sin(a) ** 3,
          0.012 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        ];
      }),
      0.02,
      P('#f4a6c4')
    );
    heartM.visible = false;
    heartM.userData.live = true;
    root.add(heartM);
    const near = q => {
      const [hx, hz] = q.base || q.home,
        s = hx > 0 ? -1 : 1;
      return S.at([hx + s * 0.95, hz + 0.45]);
    };
    const DO = {
      ridder: ['salute', 'clang', 'bow'],
      nar: ['juggle', 'flip', 'bow'],
      jonkvrouw: ['curtsy', 'kiss', 'giggle']
    };
    const begin = q => {
      const how = DO[q.n][q.taps % 3];
      q.taps++;
      q.how = how;
      q.t = 0;
      if (how === 'salute') {
        sfx.hello();
      }
      if (how === 'clang') {
        sfx.clang();
      }
      if (how === 'bow') {
        sfx[q.n === 'nar' ? 'giggle' : 'hello']();
        if (q.n === 'nar') sfx.jingle();
      }
      if (how === 'juggle') {
        sfx.jingle();
      }
      if (how === 'flip') {
        q.f.hopV = 4.2;
        sfx.boing();
        sfx.jingle();
      }
      if (how === 'curtsy') {
        sfx.hello();
      }
      if (how === 'kiss') {
        sfx.chime();
      }
      if (how === 'giggle') {
        sfx.giggle();
      }
    };
    for (const q of folk)
      q.f.onTap = () => {
        if (q.how || S.playing() || dancing || sleepy >= 0) return;
        begin(q);
        if (Math.hypot(girl.x - q.f.x, girl.z - q.f.z) > 2.6)
          S.walkThen(
            ...near(q),
            () => {
              girl.face = Math.sign(q.f.x - girl.x) || 1;
            },
            0.5
          );
      };
    const stepFolk = (dt, time) => {
      const [ox0, oz0] = S.at([0, 0]);
      for (const q of folk) {
        const f = q.f;
        if (dancing) {
          // (the dance puts them where they dance; from there they walk back after)
          q.how = null;
          q.base = [f.x - ox0, f.z - oz0];
          continue;
        }
        // where they stand: their own spot by day, their spot of the party at the feast; they walk there, hopping a little
        // (the continuity watchdog: no jumping across the hall in plain view)
        {
          const to = feast.visible ? FOLK_PARTY[q.n] || q.home : q.home;
          if (!q.base) q.base = [...to];
          const d = Math.hypot(to[0] - q.base[0], to[1] - q.base[1]);
          if (d > 0.01) {
            const k = Math.min(1, (dt * 1.3) / d);
            q.base[0] += (to[0] - q.base[0]) * k;
            q.base[1] += (to[1] - q.base[1]) * k;
            if (Math.abs(to[0] - q.base[0]) > 0.05) f.face = Math.sign(to[0] - q.base[0]);
            q.hop = (q.hop || 0) + dt;
            if (q.hop > 0.36) {
              q.hop = 0;
              f.hopV = 1.1;
            }
            if (k >= 1) f.face = q.face;
          }
        }
        if (unfolding >= 0) {
          q.how = null;
          [f.x, f.z] = S.at(q.base);
          continue;
        }
        if (!q.how) {
          q.frame = 0;
          f.lean *= Math.exp(-dt * 6);
          [f.x, f.z] = S.at(q.base);
          continue;
        }
        q.t += dt;
        const t = q.t;
        if (q.how === 'salute') {
          q.frame = 1;
          if (t > 1.6) q.how = null;
        } else if (q.how === 'clang') {
          q.frame = 2; // blind: he stumbles left and right, arms out, and finds his way back
          const s = Math.sin(t * 3.2);
          q.dx = s * 0.45;
          f.lean = Math.sin(t * 7) * 0.12;
          f.face = Math.cos(t * 3.2) > 0 ? 1 : -1;
          if (t > 0.8 && Math.floor(t * 2.4) !== Math.floor((t - dt) * 2.4)) sfx.thud();
          if (t > 2.6) {
            q.dx *= 0.8;
          }
          if (t > 3.0) {
            q.how = null;
            q.dx = 0;
            f.face = q.face;
            f.hopV = 2.2;
            sfx.clang();
          }
        } else if (q.how === 'bow') {
          q.frame = 3;
          if (q.n === 'nar' && t < 0.1) S.confetti(f.x, 1.6, f.z, ['#f4a6c4', '#9ed9cf', '#f2c65c'], 8, S.starGeo, 1.4);
          if (t > 1.6) q.how = null;
        } else if (q.how === 'juggle') {
          q.frame = 1;
          balls.forEach((b, i) => {
            const ph = (t * 1.6 + i / 3) % 1,
              side = Math.floor(t * 1.6 + i / 3) % 2 ? 1 : -1;
            b.visible = true;
            const [ox, oz] = S.at([0, 0]);
            b.position.set(
              f.x - ox + (ph - 0.5) * 0.5 * side + f.face * 0.12,
              1.25 + Math.sin(ph * Math.PI) * 0.75,
              f.z - oz + 0.1
            );
          });
          if (t > 3.2) {
            q.how = null;
            for (const b of balls) b.visible = false;
          }
        } else if (q.how === 'flip') {
          // a cartwheel up, then he walks on his hands, then over again onto his feet
          if (t < 0.55) {
            q.frame = 0;
            f.lean = -(t / 0.55) * Math.PI * 2 * q.face;
          } else if (t < 2.6) {
            q.frame = 2;
            f.lean = 0;
            q.dx = Math.sin((t - 0.55) * 2.2) * 0.5;
            if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) sfx.jingle();
          } else if (t < 2.62) {
            f.hopV = 4.2;
            sfx.boing();
          } else if (t < 3.2) {
            q.frame = 0;
            f.lean = -((t - 2.62) / 0.58) * Math.PI * 2 * q.face;
          } else {
            f.lean = 0;
            q.dx = 0;
            q.how = null;
            S.confetti(f.x, 1.2, f.z, ['#f4a6c4', '#9ed9cf'], 8, S.starGeo, 1.4);
          }
        } else if (q.how === 'curtsy') {
          q.frame = 1;
          if (t > 0.35 && t - dt <= 0.35 && Math.hypot(girl.x - f.x, girl.z - f.z) < 3.2) {
            girl.hopV = 1.4;
            girl.face = Math.sign(f.x - girl.x) || 1;
          }
          if (t > 1.8) q.how = null;
        } else if (q.how === 'kiss') {
          q.frame = 2;
          const k = Math.min(1, Math.max(0, (t - 0.3) / 1.4)),
            [ox, oz] = S.at([0, 0]);
          heartM.visible = t > 0.3 && k < 1;
          heartM.position.set(
            f.x - ox + (girl.x - f.x) * k,
            1.4 + Math.sin(k * Math.PI) * 0.5 + (girl.y + 0.9 - 1.4) * k,
            f.z - oz + (girl.z - f.z) * k + 0.1
          );
          heartM.scale.setScalar(1 + Math.sin(t * 9) * 0.15);
          if (k >= 1 && t - dt < 1.7) {
            girl.hopV = 2.8;
            sfx.chime();
            S.confetti(girl.x, girl.y + 1.1, girl.z, ['#f4a6c4', '#f8dde4', '#e8505b'], 12, S.starGeo, 1.6);
          }
          if (t > 2.4) {
            q.how = null;
            heartM.visible = false;
          }
        } else if (q.how === 'homage') {
          f.face = Math.sign(girl.x - f.x) || 1;
          q.frame = t > 0.5 && t < 2.2 ? (q.n === 'jonkvrouw' ? 1 : 3) : 0;
          if (t > 0.5 && t - dt <= 0.5) f.hopV = 1.2;
          if (t > 2.6) {
            q.how = null;
            f.face = q.face;
          }
        } else if (q.how === 'giggle') {
          q.frame = 3;
          f.lean = Math.sin(t * 14) * 0.05;
          if (t > 1.8) {
            q.how = null;
            f.lean = 0;
          }
        }
        if (!q.how) q.frame = 0;
        const [x, z] = S.at([q.base[0] + q.dx, q.base[1]]);
        f.x = x;
        f.z = z;
      }
    };
    S.solid({ x: knight.home[0], z: knight.home[1], r: 0.35 });
    S.solid({ x: lady.home[0], z: lady.home[1], r: 0.35 });
    S.solid({ x: jester.home[0], z: jester.home[1], r: 0.35 });

    /* ---------------- the feast: the table, the food, everybody ---------------- */
    const feast = new THREE.Group();
    feast.visible = false;
    root.add(feast);
    // two long tables, the red carpet running between them to the golden door (the treasure room stays open at the feast)
    const TZ = -1.0,
      table = new THREE.Group();
    table.position.set(0, 0, TZ);
    feast.add(table);
    for (const s of [-1, 1]) {
      const cx = s * 2.2,
        top = box(2.6, 0.08, 0.9, '#fbf5ea');
      top.position.set(cx, 0.78, 0);
      table.add(top);
      const hem = box(2.62, 0.2, 0.92, '#f4a6c4');
      hem.position.set(cx, 0.68, 0);
      table.add(hem);
      for (const sx of [-1.2, 1.2])
        for (const sz of [-0.35, 0.35]) {
          const l = box(0.08, 0.7, 0.08, '#9a6e47');
          l.position.set(cx + sx, 0.35, sz);
          table.add(l);
        }
    }
    // the cake: cut from paper (Oscar, 2026-12-01: "make everything but the world itself paper style"), three tiers with
    // icing and a cherry on a card standing on the table
    {
      const cake = standCard(
        {
          w: 118,
          h: 100,
          draw(g) {
            for (const [x0, x1, y0, y1, c] of [
              [9, 109, 68, 96, '#f8dde4'],
              [21, 97, 44, 68, '#fbf5ea'],
              [34, 84, 22, 44, '#f4a6c4']
            ]) {
              piece(
                g,
                c,
                P2([
                  [x0, y1],
                  [x1, y1],
                  [x1, y0],
                  [x0, y0]
                ]),
                0.7
              );
              const n = Math.round((x1 - x0) / 10);
              for (let i = 0; i < n; i++) {
                const cx = x0 + ((i + 0.5) * (x1 - x0)) / n;
                ink(g, c === '#fbf5ea' ? '#f4a6c4' : '#fbf5ea', E(cx, y0 + 3, (x1 - x0) / n / 2, 4 + (i % 2) * 2));
              }
            }
            piece(g, '#e8505b', E(59, 14, 8, 8), 0.7);
            ink(g, 'rgba(255,255,255,.5)', E(56, 11, 2.5, 2));
          }
        },
        0.8
      );
      cake.position.set(2.2, 0.82, 0.05);
      table.add(cake);
    }
    const tableWalls = [S.wall(-2.2, TZ, 0, 0.5), S.wall(2.2, TZ, 0, 0.5)]; // (no walls until the tables are there)
    const FOOD = [
      ['broodje', PROPS.broodje],
      ['appel', THINGS.appel],
      ['peer', THINGS.peer],
      ['ijsje', CARDS3.ijsje],
      ['spin', CARDS3.spin],
      ['appel', THINGS.appel]
    ];
    const food = FOOD.map(([n, spec], i) => {
      const f = S.figure('feest-' + n + i, spec);
      f.thing = true;
      f.g.visible = false;
      const x = [-3.1, -2.4, -1.7, -1.1, 1.3, 3.1][i];
      [f.x, f.z] = S.at([x, TZ + 0.2]);
      f.floatY = f.y = 0.82;
      f.face = 1;
      const q = { f, x, gone: 0 };
      f.onTap = () => {
        if (q.gone > 0 || dancing || movie) return;
        S.walkThen(
          ...S.at([x, TZ + 0.95]),
          () => {
            q.gone = 6;
            f.g.visible = false;
            sfx.munch();
            girl.hopV = 2;
            S.confetti(f.x, 1.1, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 8, S.starGeo, 1.6);
          },
          0.9
        );
      };
      return q;
    });
    /* everybody from the islands: [name, drawing, x, z, frame to stand in, frame to cheer in]. The feast and the dance are
       one party (Oscar: "the food and tables should just remain ... everyone just dances. make sure they dont get like
       inside of the table"): each pops up where they dance, behind the tables or on the floor in front of them and at the
       sides, never in a table's depth (z -1.45 to -0.55 where |x| is 0.9 to 3.5), and far enough from each other that no
       two cards stand in one another. The middle and the front are the dancers' */
    const GUESTS = [
      ['bakker', PEOPLE.bakker, -2.7, -1.75, 2, 0],
      ['winkelier', PEOPLE.winkelier, -1.8, -1.75, 2, 0],
      ['heks', STORY.heks, -1.35, -0.2, 3, 2],
      ['harpist', PEOPLE2.harpist, 3.0, 0.05, 0, 1],
      ['schilder', PEOPLE.schilder, 1.55, -1.75, 3, 0],
      ['ijsverkoper', CARDS3.ijsverkoper, 2.85, -1.75, 3, 0],
      ['fluitist', PEOPLE2.fluitist, -3.85, -1.95, 0, 1],
      ['trompetter', PEOPLE2.trompetter, 3.85, -1.95, 0, 1],
      ['gitarist', PEOPLE2.gitarist, -4.15, 0.25, 0, 1],
      ['suikerspin', CARDS3.suikerspin, 4.0, -0.3, 2, 1],
      ['kind', CARDS3.kind, -2.55, 0.75, 3, 0],
      ['muzikant', PEOPLE.muzikant, 3.1, 1.25, 0, 1],
      ['hond', ANIMALS.hond, -2.6, 1.7, 0, 0],
      ['pauw', ANIMALS2.pauw, 2.7, 2.25, 0, 0],
      ['draakje', ANIMALS2.draakje, 1.45, 1.95, 0, 0],
      ['lam', ANIMALS2.lam, -1.95, 2.2, 0, 0],
      ['alpaca', CARDS3.alpaca, -4.1, 1.6, 0, 3],
      ['eend', ANIMALS.eend, -3.3, 2.15, 0, 0]
    ];
    const guests = GUESTS.map(([n, spec, x, z, rest, dance], i) => {
      const f = S.figure('feest-' + n, spec);
      f.g.visible = false;
      [f.x, f.z] = S.at([x, z]);
      f.face = x > 0 ? -1 : 1;
      f.thing = false;
      const q = { n, f, rest, dance, pop: -1, ph: i * 0.37, seat: [x, z], ring: null };
      f.act = tick => f.setFrame(dancing && !frozen ? (Math.floor((tick + i * 3) / 4) % 2 ? q.dance : q.rest) : q.rest);
      f.onTap = () => {
        f.hopV = 2.4;
        sfx.hello();
      };
      return q;
    });
    const witch = guests.find(q => q.n === 'heks');
    const garland = new THREE.Group();
    garland.scale.x = 0.01;
    feast.add(garland);
    for (let i = 0; i < 18; i++) {
      const x = -4.3 + i * 0.5;
      const c = card(
        [
          [-0.16, 0],
          [0.16, 0],
          [0, -0.34]
        ],
        0.01,
        P(['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'][i % 4]),
        null
      );
      c.position.set(x, 3.55 - Math.sin((i / 17) * Math.PI) * 0.3, -D / 2 + 0.3);
      garland.add(c);
    }
    // the ring for the dance: everybody (the castle's people too) round the middle, in two rows, open towards the camera
    const ringers = [
      ...guests.filter(q => q !== witch).map(q => ({ f: q.f, q })),
      ...folk.map(q => ({ f: q.f, folk: q }))
    ];
    // (the guests dance where they stand; the castle's people go to a free spot of their own, the knight to the witch's
    // place behind the table, the jester and the lady to the sides)
    const FOLK_PARTY = { ridder: [-1.2, -1.8], nar: [3.95, 0.8], jonkvrouw: [-3.1, 0.05] };
    ringers.forEach((r, i) => {
      r.at = r.q ? r.q.seat : FOLK_PARTY[r.folk.n] || r.folk.home;
      r.ph = i * 0.41;
    });

    /* ---------------- the music box: dance mode ---------------- */
    const gram = new THREE.Group();
    gram.position.set(4.25, 0, 1.6);
    root.add(gram);
    {
      const b = box(0.55, 0.35, 0.45, '#9a6e47');
      b.position.y = 0.55;
      gram.add(b);
      // (folded card: a six-sided foot, a six-sided horn, a round card record that spins)
      const leg = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.12, 0.18, 0.38, 6)), P('#7a5a3e'));
      leg.position.y = 0.19;
      gram.add(leg);
      const horn = new THREE.Mesh(
        facet(new THREE.ConeGeometry(0.32, 0.7, 6, 1, true)),
        P(GOLD, { side: THREE.DoubleSide })
      );
      horn.position.set(0.15, 1.05, -0.05);
      horn.rotation.z = -0.9;
      horn.castShadow = true;
      gram.add(horn);
      const disc = oneCard(card(circlePts(0.2, 1210, 24), 0.02, P('#33262E')));
      disc.geometry.rotateX(-Math.PI / 2);
      const label = oneCard(card(circlePts(0.07, 1211, 12), 0.01, P('#e98f8f')));
      label.geometry.rotateX(-Math.PI / 2);
      label.position.set(0.02, 0.012, 0);
      disc.add(label);
      disc.position.y = 0.74;
      disc.userData.live = true;
      gram.add(disc);
      gram.userData.disc = disc;
    }
    S.solid({ x: 4.25, z: 1.6, r: 0.35 });
    let girls = [],
      bravo = -1,
      wasHere = false,
      ended = false,
      dancing = false,
      frozen = false,
      round = 0,
      dt0 = 0,
      song = null,
      sleepy = -1,
      tidyIn = 0,
      upHere = false,
      dances = 0,
      gather = 0,
      plain = null,
      songLeft = 0,
      roundLen = 9,
      soloPlan = [],
      solo = null;
    /* the solos (Oscar: "the girls and the witch each have their own moment of breakdance where they move to the front n
       center and do some cool trick"): after a while of everybody dancing, one by one they come to the front, and do
       their trick while everybody cheers, and go back. In the film all three in the one dance; with the music box one a
       dance, in turn. The tricks are ours: the girl two flips, her sister a headspin, the witch twirls up into the air and
       cartwheels down */
    const SOLO_AT = [0, 2.0],
      LEAD = 3.4,
      SOLO_T = 5.6,
      GAP = 1.2;
    const startRound = () => {
      round++;
      frozen = false;
      dt0 = 0;
      song = sfx.song('dans', 'guitar');
      songLeft = song.dur;
      const z = S.zus(),
        all = ['girl', 'zus', 'witch'].filter(w => w !== 'zus' || (z && z.out));
      soloPlan = movie ? all : [all[(round - 1) % all.length]];
      roundLen = LEAD + soloPlan.length * (SOLO_T + GAP) + 2.4;
      if (round > 1) {
        sfx.cheer();
        S.confetti(
          ...S.at(MID).flatMap((v, j) => (j ? [2.2, v] : [v])),
          ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
          18,
          S.starGeo,
          2.4
        );
      }
    };
    const startDance = () => {
      dancing = true;
      round = 0;
      dances++;
      gather = 0;
      for (const r of ringers) {
        r.from = [r.f.x, r.f.z];
      }
      witch.from = [witch.f.x, witch.f.z];
      for (const q of folk) {
        q.how = null;
        q.dx = 0;
        q.f.lean = 0;
        for (const b of balls) b.visible = false;
        heartM.visible = false;
      }
      const z = S.zus();
      girls = [[girl, [MID[0] - 0.7, MID[1] + 0.35]], z && z.out ? [z, [MID[0] + 0.7, MID[1] + 0.35]] : null]
        .filter(Boolean)
        .map(([f, to]) => ({ f, to, from: [f.x, f.z] }));
      // (they walk to their places in the middle as everybody gathers, in a film and out of one: they were put there in one
      // frame when she set the music box going, across the hall)
      sfx.cheer();
      startRound();
    };
    /** a sister who is not dancing her solo cheers for whoever is: turned to her, arms up on the beat, little hops */
    const cheerFor = (f, time, dt) => {
      const beat = Math.floor(time * 2.2);
      f.view = 'side';
      f.face = Math.sign(solo.f.x - f.x) || 1;
      f.poseName = beat % 2 ? 'up' : null;
      if ((time * 2.2) % 1 < dt * 2.2) f.hopV = 1.4;
      f.lean = 0;
    };
    const endSolo = () => {
      if (!solo) return;
      const f = solo.f;
      if (!solo.skip) {
        [f.x, f.z] = solo.base;
        f.lean = 0;
        f.lift = 0;
        f.walking = false;
        if (solo.who !== 'witch') {
          f.poseName = null;
          f.view = 'front';
        }
      }
      solo = null;
    };
    /** the solo now due in this round (dt0 is the time since the round began) */
    const stepSolos = dt => {
      if (frozen || gather < 1) return;
      const u = dt0 - LEAD,
        i = Math.floor(u / (SOLO_T + GAP)),
        s = u - i * (SOLO_T + GAP),
        who = u >= 0 && i < soloPlan.length && s < SOLO_T ? soloPlan[i] : null;
      if (solo && solo.who !== who) endSolo();
      if (!who) return;
      if (!solo) {
        const z = S.zus(),
          f = who === 'girl' ? girl : who === 'zus' ? z : witch.f;
        // (with the music box, she dances her own solo only while nobody is steering her)
        const skip = !f || (f === girl && !movie && (S.playing() || girl.walking));
        solo = { who, f, skip, base: f ? [f.x, f.z] : null, s: 0 };
        if (!skip) sfx.cheer();
      }
      if (!solo.skip) stepSolo(solo, s, dt);
    };
    const lerp = (a, b, k) => a + (b - a) * k;
    /** one solo: to the front and centre, the trick, back. `s` the time since it began */
    const stepSolo = (o, s, dt) => {
      const f = o.f,
        was = o.s,
        kid = o.who !== 'witch',
        [sx, sz] = S.at(SOLO_AT),
        [bx, bz] = o.base,
        c = (f.H || 1.2) / 2,
        IN = 1.1,
        OUT = SOLO_T - 1.1,
        at = a => was < a && s >= a;
      o.s = s;
      let x = sx,
        z = sz,
        lift = 0,
        lean = 0;
      if (s < IN || s >= OUT) {
        // walking out to the front (the witch floats over everyone's heads), and back
        const k = ease(s < IN ? s / IN : (s - OUT) / (SOLO_T - OUT)),
          [ax, az, tx, tz] = s < IN ? [bx, bz, sx, sz] : [sx, sz, bx, bz];
        x = lerp(ax, tx, k);
        z = lerp(az, tz, k);
        if (kid) {
          f.walking = k < 0.98;
          f.dirX = tx - ax;
          f.dirZ = tz - az;
          f.poseName = null;
          if (Math.abs(tx - ax) > 0.05) f.face = Math.sign(tx - ax);
        } else {
          lift = Math.sin(k * Math.PI) * 1.5;
          f.face = Math.sign(tx - ax) || f.face;
          if (Math.floor(s * 6) !== Math.floor((s - dt) * 6))
            S.confetti(f.x, lift + 0.4, f.z, ['#bba6ea', '#e2d8f4', '#fff3c4'], 2, S.starGeo, 0.7);
        }
        if (at(OUT)) sfx.clap();
      } else {
        const t = s - IN;
        if (kid) f.walking = false;
        if (at(IN)) {
          f.hopV = 2.4;
          S.confetti(sx, 0.3, sz + 0.1, ['#fff3c4', '#f4a6c4', '#9ed9cf'], 10, S.starGeo, 1.6);
        }
        /** a turn all the way round about her middle, `k` 0..1, in the air */
        const flip = (k, dir, high) => {
          const e = ease(k),
            th = dir * Math.PI * 2 * e;
          lean = th;
          x += c * Math.sin(th);
          lift = Math.sin(k * Math.PI) * high + c * (1 - Math.cos(th));
        };
        if (o.who === 'girl') {
          // two flips, one each way, and a pose
          f.view = t < 0.45 || t > 2.5 ? 'front' : 'side';
          f.poseName = 'up';
          if (t >= 0.45 && t < 1.25) {
            f.face = 1;
            flip((t - 0.45) / 0.8, 1, 0.7);
          } else if (t >= 1.55 && t < 2.35) {
            f.face = -1;
            flip((t - 1.55) / 0.8, -1, 0.7);
          } else if (t >= 2.5) lean = Math.min(0.3, (t - 2.5) * 1.5) * (Math.floor(t * 2) % 2 ? 1 : -1);
          if (at(IN + 0.45) || at(IN + 1.55)) sfx.whoosh();
          if (at(IN + 1.25)) sfx.thud();
          if (at(IN + 2.35)) {
            sfx.thud();
            sfx.chime();
            S.confetti(sx, 1.2, sz + 0.1, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 18, S.starGeo, 2.2);
          }
        } else if (o.who === 'zus') {
          // over onto her head, a headspin, and back up onto her feet
          f.poseName = 'up';
          if (t < 0.45) f.view = 'front';
          else if (t < 0.8) {
            f.view = 'side';
            f.face = 1;
            const k = (t - 0.45) / 0.35;
            lean = Math.PI * k;
            x += c * Math.sin(lean);
            lift = c * (1 - Math.cos(lean)) + Math.sin(k * Math.PI) * 0.3;
          } else if (t < 2.5) {
            const n = Math.floor((t - 0.8) / 0.08);
            f.view = ['front', 'side', 'back', 'side'][n % 4];
            f.face = n % 4 === 3 ? -1 : 1;
            lean = Math.PI;
            lift = 2 * c;
            if (Math.floor(t * 8) !== Math.floor((t - dt) * 8))
              S.confetti(sx, 0.15, sz + 0.1, ['#fff3c4', '#9ed9cf'], 2, S.starGeo, 1.2);
          } else if (t < 2.85) {
            f.view = 'side';
            f.face = 1;
            const k = (t - 2.5) / 0.35;
            lean = Math.PI * (1 + k);
            x += c * Math.sin(lean);
            lift = c * (1 - Math.cos(lean)) + Math.sin(k * Math.PI) * 0.4;
          } else {
            f.view = 'front';
            lean = Math.min(0.3, (t - 2.85) * 1.5);
          }
          if (at(IN + 0.45)) sfx.whoosh();
          if (at(IN + 0.8)) sfx.jingle();
          if (at(IN + 2.85)) {
            sfx.thud();
            sfx.chime();
            S.confetti(sx, 1.2, sz + 0.1, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 18, S.starGeo, 2.2);
          }
        } else {
          // the witch: she twirls, faster and faster, up into the air in a swirl of stars, and cartwheels down
          if (t < 0.3) lift = 0;
          else if (t < 1.9) {
            const k = (t - 0.3) / 1.6,
              n = Math.floor((t - 0.3) * (4 + k * 10));
            f.face = n % 2 ? 1 : -1;
            lift = ease(k) * 1.1;
            if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) {
              const a = t * 9;
              S.confetti(
                sx + Math.cos(a) * 0.7,
                lift + 0.8 + Math.sin(a * 0.5) * 0.4,
                sz + Math.sin(a) * 0.3,
                ['#bba6ea', '#e2d8f4', '#fff3c4', '#9ed9cf'],
                2,
                S.starGeo,
                0.8
              );
            }
          } else if (t < 2.7) {
            const k = (t - 1.9) / 0.8;
            f.face = 1;
            flip(k, -1, 0);
            lift += 1.1 * (1 - ease(k));
          } else lean = Math.min(0.25, (t - 2.7) * 1.2) * -f.face;
          if (at(IN + 0.3)) sfx.jingle();
          if (at(IN + 1.9)) sfx.whoosh();
          if (at(IN + 2.7)) {
            sfx.thud();
            sfx.chime();
            S.confetti(sx, 1.0, sz + 0.1, ['#bba6ea', '#e2d8f4', '#fff3c4'], 22, S.starGeo, 2.4);
          }
        }
        if (at(IN + 2.9)) sfx.cheer();
      }
      f.x = x;
      f.z = z;
      f.lift = lift;
      f.lean = lean;
      f.floatY = undefined;
    };
    S.tap(
      gram,
      () => {
        if (sleepy >= 0 || movie) return;
        if (!awake()) {
          if (!plain) {
            plain = sfx.song('twinkle', 'musicbox');
            setTimeout(() => {
              plain = null;
            }, 9000);
            jester.f.hopV = 2;
          }
          return;
        }
        if (!dancing) startDance();
        else if (frozen) startRound();
      },
      'muziekdoos'
    );

    /* ---------------- the chandelier ---------------- */
    const ch = new THREE.Group();
    ch.position.set(0, 3.4, 0.2);
    root.add(ch);
    const flame = new THREE.MeshStandardMaterial({
      color: '#ffd98a',
      emissive: '#ffb84d',
      emissiveIntensity: 1.4,
      roughness: 0.8
    });
    {
      // (a flat ring of gold card with twelve sides, flames cut from card that glow)
      const gon = (r, n = 12) =>
        [...Array(n)].map((_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);
      ch.add(slab(gon(0.76), 0.03, 0.06, P(GOLD), P(GOLD2), [gon(0.64).reverse()]));
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), P(GOLD2));
      chain.position.y = 0.5;
      ch.add(chain);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2,
          c = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6)), P('#fbf5ea'));
        c.position.set(Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7);
        ch.add(c);
        const f = oneCard(
          card(
            [
              [0, 0.11],
              [0.026, 0.05],
              [0.034, 0.02],
              [0.02, 0],
              [-0.02, 0],
              [-0.034, 0.02],
              [-0.026, 0.05]
            ],
            0.01,
            flame
          )
        );
        f.position.set(Math.cos(a) * 0.7, 0.18, Math.sin(a) * 0.7);
        ch.add(f);
      }
    }
    const light = S.lamp(0, '#ffcf8a', 10, 1.3);
    light.position.set(0, 3.2, 0.2);
    let candles = 1,
      swing = 0;
    S.tap(
      ch,
      () => {
        swing = 1;
        sfx.jingle();
        S.confetti(
          ...S.at([0, 0.2]).flatMap((v, j) => (j ? [3.3, v] : [v])),
          ['#ffd98a', '#fbf5ea'],
          10,
          S.starGeo,
          1.2
        );
      },
      'kroonluchter'
    );
    // falling asleep: the camera starts close and low by the girls and rises slowly up and away over the whole sleepy hall
    const sleepToy = {
      mama: true,
      look: S.at([MID[0], MID[1] + 0.4]),
      rate: 0.35,
      shot: { span: 4.6, tall: 3.4, rise: 0.2, riseTall: 0.3, ly: 0.45, fx: 1, fz: 1, lag: 1, dof: 1.1, range: 1.6 },
      step() {}
    };
    /* her unicorn's mama: beside the king at the feast (the guest of honour), in the middle at the dance, over the girls as they fall asleep */
    const mama = S.mama(),
      HONOUR = [MID[0] + 1.85, MID[1]],
      MAMA_DANCE = HONOUR,
      MAMA_SLEEP = [MID[0] + 0.15, MID[1] - 0.35]; // (on the floor in front of the right table: she is a guest of the party, and never has to go through a table)
    let mamaTo = null;
    const mamaWalk = (to, dt, speed = 1.4) => {
      const [tx, tz] = S.at(to),
        d = Math.hypot(tx - mama.x, tz - mama.z);
      if (d > 0.04) {
        const st = Math.min(d, speed * dt);
        mama.dirX = (tx - mama.x) / d;
        mama.dirZ = (tz - mama.z) / d;
        mama.x += mama.dirX * st;
        mama.z += mama.dirZ * st;
        mama.strolling = true;
        if (Math.abs(tx - mama.x) > 0.05) mama.face = Math.sign(tx - mama.x);
        return false;
      }
      mama.strolling = false;
      return true;
    };

    /* ---------------- waking: the pop-up unfolding, after the tower's magic ---------------- */
    const awake = () => had('magie');
    const unfoldToy = {
      look: S.at([0, -0.3]),
      rate: 0.8,
      shot: { span: 10.5, tall: 7.4, rise: 0.3, riseTall: 0.42, fx: 1, fz: 1, lag: 1 },
      step() {}
    };
    const unfold = () => {
      // (the feast is at night: they come down from the stars, Oscar: "the feast and dance should be at night too")
      S.night(true);
      unfolding = 0;
      movie = true;
      feastT = -1;
      [girl.x, girl.z] = S.at([-0.3, 1.35]);
      girl.face = 1;
      if (uni && !uni.away) [uni.x, uni.z] = S.at([-1.05, 2.1]);
      [mama.x, mama.z] = S.at([1.75, 1.45]);
      mama.face = -1;
      mama.view = 'side';
      mamaTo = null;
      Object.assign(unfoldToy.shot, { span: 10.5, tall: 7.4, rise: 0.3, riseTall: 0.42, ly: 0 });
      unfoldToy.look = S.at([0, -0.3]);
      S.play(unfoldToy);
      sfx.whoosh();
      sfx.neigh();
      const z = S.zus();
      if (z) z.out = true;
    }; // (in front of the table, where she sees it all happen)
    /* they come flying in: down from the front of the hall, the baby with her on its back, mama with her sister, and land.
       They sit a moment, then hop down in an arc to the floor beside their unicorn, the girl first (Oscar: "when they hop
       off in the castle room its also like instantly/flashy") */
    const FLY = 3.2,
      OFF = FLY + 0.55,
      OFF_T = 0.75,
      OFF_LAG = 0.4,
      FLY_DONE = OFF + OFF_LAG + OFF_T + 0.1,
      LANDS = () => [
        [uni, [-1.05, 2.1], girl, [-0.3, 1.35], 0],
        [mama, [1.75, 1.45], S.zus(), [0.7, 1.4], OFF_LAG]
      ];
    const stepFlyIn = (u, dt) => {
      const k = ease(Math.min(1, u / FLY));
      for (const [un, at, f, stand, lag] of LANDS()) {
        if (!un || (un === uni && uni.away)) continue;
        const [x1, z1] = S.at(at),
          face = un === mama ? -1 : 1;
        un.busy = true;
        un.flapping = k < 0.97;
        un.view = 'side';
        un.face = face;
        un.x = x1 - face * (1 - k) * 3.2;
        un.z = z1 + (1 - k) * 3.4;
        un.floatY = un.y = 0;
        un.lift = (1 - k) * 3.6 + Math.sin(k * Math.PI) * 0.4;
        if (!f) continue;
        if (f !== girl) {
          f.out = true;
          f.g.visible = true;
        }
        const st = S.seat(un),
          sx = un.x - un.face * st[3],
          sz = un.z + 0.06,
          h = Math.min(1, Math.max(0, (u - OFF - lag) / OFF_T));
        f.floatY = f.y = 0;
        f.walking = false;
        if (h <= 0) {
          // on its back: flying in, and a moment after landing
          f.x = sx;
          f.z = sz;
          f.lift = un.lift + st[0];
          f.poseName = 'ride';
          f.view = 'side';
          f.face = un.face;
          f.hopV = 0;
          f.hop = 0;
        } else if (h < 1) {
          // down she hops, in an arc to the floor beside it
          const [tx, tz] = S.at(stand),
            e = ease(h);
          f.x = sx + (tx - sx) * e;
          f.z = sz + (tz - sz) * e;
          f.lift = st[0] * (1 - e) + Math.sin(h * Math.PI) * 0.5;
          f.poseName = h < 0.3 ? 'ride' : 'up';
          f.view = 'side';
          f.face = Math.sign(tx - sx) || f.face;
        } else if (f.poseName === 'up' || f.lift > 0) {
          [f.x, f.z] = S.at(stand);
          f.lift = 0;
          f.floatY = undefined;
          f.poseName = null;
          f.view = 'front';
          f.hopV = 1.4;
          un.hopV = 1.6;
          sfx.hop();
        }
      }
      if (u < FLY && Math.floor(u * 5) !== Math.floor((u - dt) * 5))
        S.confetti(mama.x + 1, mama.lift + 1, mama.z, ['#fff3c4', '#e2d8f4'], 2, S.starGeo, 0.8);
      if (u >= FLY && u - dt < FLY) {
        sfx.thud();
        sfx.song('fanfare', 'trumpet');
        for (const [un] of LANDS()) {
          if (!un) continue;
          un.flapping = false;
          un.lift = 0;
        }
        S.confetti(
          ...S.at([0, 1.5]).flatMap((v, j) => (j ? [0.4, v] : [v])),
          ['#fff3c4', '#e2d8f4', '#bba6ea'],
          16,
          S.starGeo,
          2.2
        );
      }
    };
    const setAwake = k => {
      awakeK = k;
      for (const q of fades) q.m.color.lerpColors(q.a, q.b, k);
    };
    setAwake(0);
    const ease = k => k * k * (3 - 2 * k);

    return {
      start: [0, D / 2 - 0.95],
      uni: [-0.9, D / 2 - 0.85],
      shadow: { follow: 20 },
      step({ dt, time }) {
        // a new beginning (the story starts again after the flight home, paper.js goHome): no feast, everybody back in place
        if (!awake() && awakeK > 0 && unfolding < 0) {
          setAwake(0);
          feast.visible = false;
          table.scale.y = 0.01;
          garland.scale.x = 0.01;
          for (const q of guests) {
            q.f.g.visible = false;
            q.pop = -1;
            [q.f.x, q.f.z] = S.at(q.seat);
          }
          for (const q of food) q.f.g.visible = false;
          dancing = false;
          frozen = false;
          sleepy = -1;
        }
        // the golden door opens when she comes near it
        const [lx, lz] = local(),
          open = Math.hypot(lx, lz + D / 2) < 2.4 && !dancing ? 1 : 0;
        doorOpen += (open - doorOpen) * Math.min(1, dt * 3);
        for (const l of leaves) l.g.rotation.y = l.s * doorOpen * 1.5;
        for (const q of paints) {
          q.sw = Math.max(0, q.sw - dt * 0.7);
          q.g.rotation.z = Math.sin(q.sw * 14) * q.sw * 0.35;
        }
        stepFolk(dt, time);
        for (const w of tableWalls) w[2] = feast.visible && table.scale.y > 0.5 ? 1.35 : 0;
        // the throne: in the back right by day, at the head of the hall at the feast; the king on its seat; her chair only by day
        {
          const [tx, tz] = feast.visible ? FEAST_AT : [TX, TZ0],
            ts = feast.visible ? 0.9 : 1;
          // (it slides there, the king on it, as the feast unfolds: no jump in plain view; it is simply there when she comes in)
          if (!throneAt || S.where() !== 'kasteelzaal') throneAt = [tx, tz, ts];
          else {
            const d = Math.hypot(tx - throneAt[0], tz - throneAt[1]),
              k = d > 0 ? Math.min(1, (dt * 1.6) / d) : 1;
            throneAt[0] += (tx - throneAt[0]) * k;
            throneAt[1] += (tz - throneAt[1]) * k;
            throneAt[2] += (ts - throneAt[2]) * Math.min(1, dt * 2);
          }
          const [bx, bz, bs] = throneAt,
            [wx, wz] = S.at([bx, bz]);
          throne.position.set(bx, 0, bz);
          throne.scale.setScalar(bs);
          throneWall[0] = wx;
          throneWall[1] = wz;
          throneWall[2] = feast.visible ? 0.85 : 0.95;
          king.x = wx;
          // (in front of the seat's front edge, z 0.38 on the throne: further back the seat box hid his lap and legs, Oscar: "the
          // king ... is like inside of the chair")
          king.z = wz + 0.42 * bs;
          king.floatY = king.y = bs * 0.78 - 0.45;
          chair.visible = !feast.visible;
        } // (the king's seat: where his card's hips are, a quarter up from its foot)
        // what the king does: waves, laughs, dozes; at the feast he claps along to the dance and dozes off at the end
        kingT += dt;
        if (sleepy > 3) kingFrame = 3;
        else if (dancing) kingFrame = frozen ? 0 : Math.floor(time * 2.2) % 2 ? 1 : 2;
        else if (bravo >= 0) kingFrame = Math.floor(time * 2.6) % 2 ? 1 : 2;
        else if (kingHow === 'wave') {
          kingFrame = 1;
          if (kingT > 2) kingHow = null;
        } else if (kingHow === 'laugh') {
          kingFrame = 2;
          if (Math.floor(kingT * 5) !== Math.floor((kingT - dt) * 5)) king.hopV = 0.9;
          if (kingT > 2.2) kingHow = null;
        } else if (kingHow === 'doze') kingFrame = 3;
        else kingFrame = 0;
        if (kingHow === 'doze' && Math.floor(kingT / 1.6) !== Math.floor((kingT - dt) / 1.6))
          S.confetti(king.x - 0.1, 2.0, king.z, ['#bfd6ee'], 1, S.starGeo, 0.4);
        // the unfolding: colour, the table, the garland, everybody popping up, one by one
        if (unfolding >= 0 && unfolding < FLY) {
          unfolding += dt;
        } else if (unfolding >= 0) {
          unfolding += dt;
          const u = unfolding - FLY;
          setAwake(Math.min(1, u / 3));
          feast.visible = true;
          const tk = Math.min(1, Math.max(0, (u - 1.0) / 1.0));
          table.scale.set(1, Math.max(0.01, tk * (1 + Math.sin(tk * Math.PI) * 0.15)), 1);
          garland.scale.x = Math.max(0.01, Math.min(1, (u - 2.0) / 1.2));
          guests.forEach((q, i) => {
            const at = 3.4 + i * 0.42;
            if (u > at && q.pop < 0) {
              q.pop = 0;
              q.f.g.visible = true;
              [q.f.x, q.f.z] = S.at(q.seat);
              q.f.hopV = 3;
              sfx.click();
              S.confetti(q.f.x, 1.2, q.f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 6, S.starGeo, 1.4);
            }
          });
          if (u > 3.4 + guests.length * 0.42 + 0.4)
            food.forEach(q => {
              q.f.g.visible = q.gone <= 0;
            });
          const z = S.zus();
          if (z && unfolding > FLY_DONE) {
            [z.x, z.z] = S.at([0.7, 1.4]);
            z.face = -1;
          }
          if (u > 3.4 + guests.length * 0.42 + 1.2) {
            unfolding = -1;
            mark('feest');
            sfx.chime();
            feastT = 0;
          }
        } // (and on, into the feast: the film does not stop)
        else if (awake() && awakeK < 1 && !S.shared.unfoldNext) {
          setAwake(1);
          feast.visible = true;
          table.scale.y = 1;
          garland.scale.x = 1;
          for (const q of guests) q.f.g.visible = true;
          // (the feast is simply on as she comes in: the castle's people already at their party spots)
          for (const q of folk) q.base = null;
          food.forEach(q => {
            q.f.g.visible = true;
          });
          const z = S.zus();
          if (z && S.where() === 'kasteelzaal') {
            z.out = true;
            [z.x, z.z] = S.at([0.7, 1.4]);
          }
        }
        for (const q of food)
          if (q.gone > 0) {
            q.gone -= dt;
            if (q.gone <= 0 && !dancing) {
              q.f.g.visible = true;
              q.f.hopV = 1.2;
            }
          }
        // mama: in the hall once it has woken (she came down from the tower with them)
        if (S.where() === 'kasteelzaal' && (awake() || unfolding >= 0)) {
          mama.keep = true;
          mama.g.visible = true;
          mama.busy = true;
          mama.floatY = undefined;
          mama.lift = 0;
          {
            const [hx, hz] = S.at(HONOUR);
            if (Math.hypot(mama.x - hx, mama.z - hz) > 12) {
              mama.x = hx;
              mama.z = hz;
              mama.face = -1;
              mama.view = 'side';
            }
          } // (not in the hall yet: a story point straight to the feast; she is simply there)
          if (!dancing && sleepy < 0) {
            if (unfolding < 0 && !mamaTo && !dancing) mamaTo = HONOUR;
            if (mamaTo && mamaWalk(mamaTo, dt)) {
              mama.face = -1;
              mama.view = 'side';
              mama.lean *= Math.exp(-dt * 3);
            }
          }
          if (dancing) {
            mamaTo = null;
            const a = time * 1.3 + 2,
              [ux, uz] = S.at([
                MAMA_DANCE[0] + (frozen ? 0 : Math.cos(a) * 0.22),
                MAMA_DANCE[1] + (frozen ? 0 : Math.sin(a) * 0.12)
              ]);
            if (!frozen) {
              mama.x += (ux - mama.x) * Math.min(1, dt * 3);
              mama.z += (uz - mama.z) * Math.min(1, dt * 3);
              if ((time * 2.2 + 0.5) % 1 < dt * 2.2) mama.hopV = 1.8;
              mama.face = Math.floor(time * 1.1) % 2 ? -1 : 1;
            }
          }
        }
        if (unfolding >= 0 && unfolding <= FLY_DONE) stepFlyIn(unfolding, dt);
        /* the party in the film: the hall has unfolded, a breath, and the music box plays by itself: everybody dances
           where they stand, round the tables full of food (Oscar: "the girls dont go to the table to eat but the dance
           starts") */
        if (feastT >= 0) {
          const was = feastT;
          feastT += dt;
          if (was < 0.4 && feastT >= 0.4) kingDo('laugh');
          if (feastT >= 1.4) {
            feastT = -1;
            const z0 = S.zus();
            for (const f of [girl, z0])
              if (f) {
                f.walking = false;
                f.view = 'front';
              }
            gram.userData.disc.rotation.y += 0.5;
            startDance();
          }
        }
        // the film's camera at the dance: a little lower and nearer, on the middle
        if (movie && dancing) {
          const sh = unfoldToy.shot,
            k = Math.min(1, dt * 1.5);
          sh.span += (8.6 - sh.span) * k;
          sh.tall += (6.2 - sh.tall) * k;
          sh.ly += (0.2 - sh.ly) * k;
          const on = solo && !solo.skip,
            [mx, mz] = S.at(on ? [SOLO_AT[0], SOLO_AT[1] - 0.5] : [MID[0], MID[1] - 0.2]);
          if (on) {
            sh.span += (7.4 - sh.span) * k;
            sh.tall += (5.4 - sh.tall) * k;
          }
          unfoldToy.look = [
            unfoldToy.look[0] + (mx - unfoldToy.look[0]) * k,
            unfoldToy.look[1] + (mz - unfoldToy.look[1]) * k
          ];
        }
        // dance mode: the table folds away, everybody makes a ring and cheers, the girls, the witch and her unicorn dance in the middle
        const z = S.zus();
        if (dancing) {
          dt0 += dt;
          gather = Math.min(1, gather + dt / 2.2);
          const g = ease(gather);
          gram.userData.disc.rotation.y += frozen ? 0 : dt * 4;
          // (the tune goes round again while the dance lasts)
          if (!frozen && (songLeft -= dt) <= 0) {
            song = sfx.song('dans', 'guitar');
            songLeft = song.dur;
          }
          stepSolos(dt);
          if (!frozen && dt0 > roundLen) {
            frozen = true;
            dt0 = 0;
            endSolo();
            if (song && song.stop) song.stop();
          } else if (frozen && dt0 > 2.8) {
            if (round >= (movie ? 1 : 3)) {
              dancing = false;
              frozen = false;
              bravo = 0;
              sfx.cheer();
              S.confetti(
                ...S.at(MID).flatMap((v, j) => (j ? [2.4, v] : [v])),
                ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
                30,
                S.starGeo,
                2.8
              );
            } else startRound();
          }
          // the ring: everybody walks to their place, then cheers on the beat (hops, sways), and freezes when the music stops
          for (const r of ringers) {
            const f = r.f;
            if (!f.g.visible && r.q) continue;
            const [tx, tz] = S.at(r.at);
            f.x = r.from[0] + (tx - r.from[0]) * g;
            f.z = r.from[1] + (tz - r.from[1]) * g;
            const [mx, mz] = S.at(MID);
            if (gather >= 1 && !frozen) {
              const b = (time * 2.2 + r.ph) % 1;
              if (b < dt * 2.2 && !(f.hop > 0)) f.hopV = 1.6 + (r.ph % 1) * 1.2;
              f.lean = Math.sin(time * 4.4 + r.ph * 6) * 0.1;
              f.face = Math.sign(mx - f.x) || 1;
              if (r.folk)
                r.folk.frame =
                  Math.floor(time * 2.2 + r.ph) % 2 ? (r.folk.n === 'nar' ? 1 : r.folk.n === 'ridder' ? 1 : 3) : 0;
            } else if (gather < 1) f.face = Math.sign(tx - r.from[0]) || f.face;
          }
          if (!frozen && gather >= 1 && Math.floor(time / 2.6) !== Math.floor((time - dt) / 2.6)) {
            Math.floor(time / 2.6) % 2 ? sfx.clap() : sfx.cheer();
          }
          // the witch: she dances at her place in front of the table (the middle is the girls'), the front is for her solo
          if (!(solo && solo.f === witch.f)) {
            const f = witch.f,
              [tx, tz] = S.at(witch.seat);
            f.x = witch.from[0] + (tx - witch.from[0]) * g;
            f.z = witch.from[1] + (tz - witch.from[1]) * g;
            if (!frozen && gather >= 1) {
              const b = (time * 2.2 + 0.25) % 1;
              if (b < dt * 2.2) f.hopV = 2.6;
              f.face = Math.floor(time * 1.1) % 2 ? 1 : -1;
              f.lean = Math.sin(time * 4.4) * 0.16;
            }
          }
          // her unicorn: in the middle, prancing round
          if (uni && !uni.away) {
            uni.busy = true;
            const a = time * 1.3,
              [ux, uz] = S.at([
                MID[0] - 1.6 + (frozen ? 0 : Math.cos(a) * 0.25),
                MID[1] + 0.1 + (frozen ? 0 : Math.sin(a) * 0.15)
              ]);
            if (!frozen) {
              // (from wherever it was, at a trot: never faster than 3 a second, it was jumping a whole step a frame)
              const ud = Math.hypot(ux - uni.x, uz - uni.z),
                uk = Math.min(1, dt * 4, ud > 0 ? (dt * 3) / ud : 1);
              uni.x += (ux - uni.x) * uk;
              uni.z += (uz - uni.z) * uk;
              if ((time * 2.2) % 1 < dt * 2.2) uni.hopV = 2.4;
              uni.face = Math.floor(time * 1.1 + 0.5) % 2 ? 1 : -1;
            }
          }
          for (const q of girls) {
            if (solo && solo.f === q.f) continue;
            const [tx, tz] = S.at(q.to);
            q.f.x = q.from[0] + (tx - q.from[0]) * g;
            q.f.z = q.from[1] + (tz - q.from[1]) * g;
            q.f.walking = gather < 1;
            if (gather < 1) {
              q.f.face = Math.sign(tx - q.from[0]) || 1;
              q.f.view = 'side';
            }
          }
          // (out of a film she is free again once she is there: to dance on her own or walk off)
          if (!movie && gather >= 1 && girls.length) {
            for (const q of girls) {
              q.f.walking = false;
              q.f.hopV = 3;
            }
            girls = [];
          }
          const soloOn = solo && !solo.skip;
          if (soloOn && solo.f !== girl && (movie || !S.playing()) && !girl.walking) cheerFor(girl, time, dt);
          else if (!(soloOn && solo.f === girl) && (movie || !S.playing()) && !girl.walking) {
            if (!frozen) {
              const beat = Math.floor(time * 2.2);
              girl.view = ['front', 'side', 'front', 'back'][beat % 4];
              girl.poseName = beat % 2 ? 'up' : null;
              upHere = true;
              if ((time * 2.2) % 1 < dt * 2.2) girl.hopV = 2;
            } else {
              girl.poseName = 'up';
              upHere = true;
            }
          }
          if (z && z.out && !z.walking && soloOn && solo.f !== z) cheerFor(z, time, dt);
          else if (z && z.out && !z.walking && !(soloOn && solo.f === z)) {
            if (!frozen) {
              const beat = Math.floor(time * 2.2 + 0.5);
              z.view = ['side', 'front', 'back', 'front'][beat % 4];
              z.poseName = beat % 2 ? null : 'up';
              if ((time * 2.2 + 0.5) % 1 < dt * 2.2) z.hopV = 2;
            } else z.poseName = 'up';
          }
        } else {
          // (only her arms the dance put up: the beach's spade puts them up too, and this set steps after it)
          if (upHere && (movie || !S.playing()) && sleepy < 0) {
            if (girl.poseName === 'up') girl.poseName = null;
            upHere = false;
          }
          if (girls.length) {
            for (const q of girls) q.f.walking = false;
            girls = [];
          }
          for (const q of guests) q.f.lean *= Math.exp(-dt * 4);
        }
        // her sister comes along to the feast, and goes home to bed when she leaves the castle (not when the unicorn flies them both)
        const here = S.where() === 'kasteelzaal';
        if (z && wasHere && !here && !ended) {
          z.out = false;
          z.poseName = null;
        }
        if (wasHere && !here) {
          movie = false;
          feastT = -1;
        }
        if (wasHere && !here && dancing) {
          dancing = false;
          frozen = false;
          gather = 0;
          if (song && song.stop) song.stop();
          if (uni) uni.busy = false;
          table.scale.y = 1; // (she walked out in the middle of a dance: it stops, and everybody goes back to the table)
          for (const q of guests) [q.f.x, q.f.z] = S.at(q.seat);
          for (const q of folk) {
            // (she is not here to see it: they are simply back at their spots)
            q.base = null;
            q.f.face = q.face;
          }
        }
        if (here && !wasHere) {
          ended = false;
          if (z && awake() && !S.shared.unfoldNext && unfolding < 0) {
            z.out = true;
            z.dozing = false;
            z.poseName = null;
            [z.x, z.z] = S.at([0.7, 1.4]);
            z.face = -1;
          }
        }
        wasHere = here;
        // the last dance done: the ring claps and cheers for them a while (the girls bow), and only then it gets sleepy
        if (bravo >= 0) {
          const was = bravo;
          bravo += dt;
          const [mx] = S.at(MID);
          for (const r of ringers) {
            if ((time * 2.6 + r.ph) % 1 < dt * 2.6) r.f.hopV = 1.2;
            r.f.face = Math.sign(mx - r.f.x) || 1;
          }
          if (Math.floor(bravo / 1.1) !== Math.floor(was / 1.1)) sfx.clap();
          if (was < 0.6 && bravo >= 0.6) {
            girl.poseName = null;
            girl.view = 'front';
            girl.hopV = 2;
            if (z && z.out) {
              z.poseName = null;
              z.view = 'front';
              z.hopV = 2;
            }
          }
          if (was < 4 && bravo >= 4) {
            bravo = -1;
            sleepy = 0;
          }
        }
        /* sleepy: the candles go low, a lullaby; the girls yawn and stretch. Mama walks into the middle; the girls go and sit
           down at her feet, side by side, lean on each other and close their eyes; she bends her head over them and the baby
           lies close by. The camera, close and low at first, rises slowly up and away over the whole hall, where everybody
           nods off. Then home (paper.js goHome). Slow on purpose (Oscar: "make sure it doesnt feel rushed") */
        if (sleepy >= 0) {
          const was = sleepy;
          sleepy += dt;
          candles = Math.max(0.16, 1 - sleepy / 10);
          const [gx0, gz0] = S.at([MID[0] - 0.28, MID[1] + 0.55]),
            [zx0, zz0] = S.at([MID[0] + 0.28, MID[1] + 0.55]),
            lerp = (a, b, k) => a + (b - a) * k;
          if (was < 0.3 && sleepy >= 0.3) {
            S.night();
            sfx.song('twinkle', 'musicbox');
            for (const r of ringers) r.f.lean = 0;
            witch.f.lean = 0;
            S.play(sleepToy);
          }
          if (sleepy > 1.2 && sleepy < 3.2) {
            girl.view = 'front';
            girl.poseName = 'up';
            if (z && z.out) {
              z.view = 'front';
              z.poseName = sleepy > 1.7 ? 'up' : null;
            }
          } // (a big yawn and a stretch)
          if (sleepy >= 1.2) {
            mamaTo = null;
            if (mamaWalk(MAMA_SLEEP, dt, 1.0)) {
              mama.face = -1;
              mama.view = 'side';
            }
          } // mama into the middle
          // the girls go and sit at her feet, side by side
          if (sleepy >= 3.2) {
            const k = Math.min(1, (sleepy - 3.2) / 1.4);
            girl.x = lerp(girl.x, gx0, Math.min(1, dt * 3));
            girl.z = lerp(girl.z, gz0, Math.min(1, dt * 3));
            girl.poseName = 'sit';
            girl.view = 'front';
            girl.lift = 0.1; // (sitting on the carpet from the front: her short legs show in front of her)
            if (z) {
              z.out = true;
              z.x = lerp(z.x, zx0, Math.min(1, dt * 3));
              z.z = lerp(z.z, zz0, Math.min(1, dt * 3));
              z.floatY = undefined;
              z.lift = 0.1;
              z.poseName = 'sit';
              z.view = 'front';
            }
          }
          // heavy eyes: their heads nod, and they lean together, asleep
          if (sleepy >= 5.6) {
            const k = Math.min(1, (sleepy - 5.6) / 2.4),
              nod = sleepy < 8 ? Math.sin((sleepy - 5.6) * 3.2) * 0.05 * (1 - k) : 0;
            girl.asleep = true;
            girl.lean = -0.17 * k + nod;
            if (z) {
              z.dozing = true;
              z.lean = 0.17 * k - nod;
            }
          }
          if (was < 5.6 && sleepy >= 5.6) sfx.yawn ? sfx.yawn() : sfx.peep();
          // mama bends her head over them; her baby comes and lies down close by
          if (sleepy >= 6.5) mama.lean = Math.min(0.15, (sleepy - 6.5) * 0.08);
          if (uni && !uni.away && sleepy > 4) {
            uni.busy = true;
            const [ux, uz] = S.at([MID[0] - 1.05, MID[1] + 0.5]),
              d = Math.hypot(ux - uni.x, uz - uni.z);
            if (d > 0.05) {
              const st = Math.min(d, 1.1 * dt);
              uni.x += ((ux - uni.x) / d) * st;
              uni.z += ((uz - uni.z) / d) * st;
              uni.strolling = d > 0.1;
              uni.face = 1;
            } else {
              uni.strolling = false;
              uni.face = 1;
              uni.lean = sleepy > 8 ? Math.min(0.12, (sleepy - 8) * 0.08) : 0;
            }
          }
          if (sleepy > 1) witch.f.face = 1; // (the witch stays at her place by the table: the girls have the middle)
          // everybody in the ring nods off too, one by one
          if (sleepy > 6)
            ringers.forEach((r, i) => {
              const k = Math.min(1, Math.max(0, (sleepy - 6 - i * 0.18) / 1.5));
              r.f.lean = (k * 0.14 + Math.sin(time * 0.8 + r.ph) * 0.03) * (i % 2 ? 1 : -1);
            });
          if (sleepy > 8 && Math.floor(sleepy / 1.7) !== Math.floor(was / 1.7))
            S.confetti(
              ...S.at([MID[0], MID[1] + 0.5]).flatMap((v, j) => (j ? [1.6, v] : [v])),
              ['#bfd6ee', '#fbf5ea'],
              1,
              S.starGeo,
              0.35
            ); // little z's of stars
          // the camera: close and low by the sleepers, then slowly up and away until the whole hall lies below in the candle light
          {
            const k = Math.max(0, Math.min(1, (sleepy - 7.5) / 9)),
              e = k * k * (3 - 2 * k),
              sh = sleepToy.shot;
            sh.span = lerp(4.6, 15, e);
            sh.tall = lerp(3.4, 11, e);
            sh.rise = lerp(0.2, 0.78, e);
            sh.riseTall = lerp(0.3, 0.86, e);
            sh.ly = lerp(0.45, 1.2, e);
            sh.dof = lerp(1.1, 0.2, e);
            sh.range = lerp(1.6, 6, e);
            sleepToy.look = S.at([MID[0] + 0.05, MID[1] + 0.4 - e * 0.5]);
          }
          if (was < 18.5 && sleepy >= 18.5) {
            sleepy = -1;
            ended = true;
            movie = false;
            S.ending();
            // (the hall is tidied once the picture is dark: done at once, the jester and the king were seen jumping back to
            // their places as the flight home began; the continuity watchdog saw it, 2026-12-04)
            tidyIn = 0.75;
          }
        }
        if (tidyIn > 0 && (tidyIn -= dt) <= 0) {
          candles = 1;
          table.scale.y = 1;
          if (uni) {
            uni.strolling = false;
            uni.lean = 0;
          }
          mama.lean = 0;
          for (const r of ringers) r.f.lean = 0;
          for (const q of folk) {
            q.base = [...q.home];
            [q.f.x, q.f.z] = S.at(q.home);
            q.f.face = q.face;
          }
          girl.lean = 0;
          if (z) z.lean = 0;
        }
        swing = Math.max(0, swing - dt * 0.35);
        ch.rotation.z = Math.sin(time * 3.2) * swing * 0.22;
        ch.rotation.x = Math.cos(time * 2.6) * swing * 0.1;
        light.intensity += (candles * (2.1 + swing * 1.2) - light.intensity) * Math.min(1, dt * 3);
        flame.emissiveIntensity = (1.2 + Math.sin(time * 11) * 0.15) * candles;
      },
      toys: {
        zaal: {
          sleep: () => {
            if (sleepy < 0 && awake()) {
              dancing = false;
              bravo = -1;
              sleepy = 0;
            }
          },
          state: () => ({
            door: doorOpen > 0.5,
            awake: awake(),
            unfolding: unfolding >= 0,
            movie,
            feast: feastT >= 0,
            dancing,
            frozen,
            round,
            sleepy: sleepy >= 0,
            dances,
            guests: guests.filter(q => q.f.g.visible).length,
            folk: folk.map(q => [q.n, q.taps, q.how]),
            gather: +gather.toFixed(2),
            solo: solo && !solo.skip ? solo.who : null,
            // (for tests: whoever stands inside a table's depth with their card across it; the tables only while the feast is out)
            inTable: feast.visible
              ? [girl, S.zus(), uni, mama, ...guests.map(q => q.f), ...folk.map(q => q.f)]
                  .filter(f => f && f.g.visible)
                  .filter(f => {
                    const [ox, oz] = S.at([0, 0]),
                      x = f.x - ox,
                      z = f.z - oz,
                      w = (f.W || 1) / 2;
                    return (f.lift || 0) < 0.78 && Math.abs(z - TZ) < 0.47 && x + w > 0.9 && x - w < 3.5
                      ? true
                      : (f.lift || 0) < 0.78 && Math.abs(z - TZ) < 0.47 && x - w < -0.9 && x + w > -3.5;
                  })
                  .map(f => f.name)
              : []
          })
        }
      },
      shots: [{ ...roomShot('kasteelzaal', 9.4, 7.2), rise: 0.55, riseTall: 0.7, fx: 0.55 }], // (from higher up: the hall's floor shows, Oscar: "maybe lift the camera a bit higher")
      spots: {
        door: [0, 1.2, -D / 2 + 0.1],
        paint0: [-3.5, 2.0, -D / 2 + 0.1],
        paint1: [-2.35, 2.0, -D / 2 + 0.1],
        paint2: [-1.2, 2.0, -D / 2 + 0.1],
        muziekdoos: [4.25, 0.7, 1.6]
      },
      places: {
        throne: [CX, CZ + 1.0],
        start: [0, D / 2 - 0.95],
        door: [0, -D / 2 + 1.1],
        knight: [-0.4, -1.1],
        jester: [0.75, 1.1],
        lady: [-2.15, 0.5],
        musicbox: [3.6, 2.0]
      }
    };
  }
};
