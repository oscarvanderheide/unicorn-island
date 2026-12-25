// Under the village's duck pond, seen from the side, as the beach's dive is (Oscar, 2026-12-22: "there is gonna be a
// diving, like a 2D diving thing that we also have at the beach, and we get some sort of secret reward"; the golden crown
// was agreed with them). A pond, not a sea: brown-green water, lily stems, the ducks' bellies and paddling feet above,
// tadpoles, a frog, an old boot in the mud.
//   swimming   as under the bay: stick, arrows, or a finger beside her
//   the weeds  a curtain of them in front of the carp: swim into it or tap it, and it bends aside
//   the carp   big and fast asleep. A tap tickles it (it wakes, wriggles), a second and it swims off, laughing
//   the crown  what it lay on. A tap: she takes it, holds it up, and it goes onto her baby unicorn's head for good. Then up
// Swimming up before that is fine: the next leap into the pond comes down here again (pondsecret.js).
import { THREE, paper, card, edgeMat } from './kit.js';
import { E, S as Sh, C, U, P, piece, ink, line, eye } from './cut.js';

const SURF = 3.6,
  X0 = -5.4,
  X1 = 5.4,
  SPEED = 1.8;
const SHOT = {
  name: 'vijverduik',
  span: 11,
  tall: 7.5,
  rise: 0.03,
  riseTall: 0.05,
  ly: 1.75,
  dof: 0.25,
  range: 5,
  fx: 1,
  fz: 1,
  lag: 1,
  min: 6
};
/** the old carp, facing right: 0 asleep, 1 awake and giggling, 2 the same, its tail the other way */
const KARPER = {
  w: 320,
  h: 180,
  frames: 3,
  size: 0.95,
  draw(g, f) {
    const c = '#e9975a',
      c2 = '#cf7a45',
      k = f === 2 ? -16 : 0;
    piece(
      g,
      c2,
      Sh([
        [70, 100],
        [14, 52 + k],
        [34, 100],
        [16, 148 + k],
        [74, 112]
      ])
    );
    piece(
      g,
      c2,
      Sh([
        [120, 56],
        [160, 24],
        [206, 58]
      ])
    );
    piece(g, c, E(174, 104, 116, 58));
    piece(g, '#f6dfb4', E(186, 128, 80, 28), 0.5);
    for (const [x, y] of [
      [118, 90],
      [146, 76],
      [144, 110],
      [172, 94],
      [116, 118]
    ])
      line(g, c2, 3, [
        [x, y - 12],
        [x + 11, y],
        [x, y + 12]
      ]);
    piece(
      g,
      c2,
      Sh([
        [176, 126],
        [150, 164],
        [204, 140]
      ]),
      0.5
    );
    if (f === 0) {
      line(g, '#33262e', 3.4, [
        [236, 88],
        [245, 94],
        [255, 88]
      ]);
      line(g, '#33262e', 3, [
        [264, 122],
        [286, 120]
      ]);
    } else {
      eye(g, 246, 88, 8);
      piece(g, '#8c3f3f', E(274, 120, 13, 9), 0.3);
    }
    ink(g, 'rgba(240,120,150,.45)', E(236, 112, 13, 8));
    // two whiskers: an old fish
    piece(g, c2, C(280, 126, 300, 150, 3.4), 0.3);
    piece(g, c2, C(266, 130, 270, 156, 3.4), 0.3);
  }
};
export const KROON = {
  w: 110,
  h: 84,
  frames: 1,
  size: 0.32,
  thing: true,
  draw(g) {
    piece(
      g,
      '#f2c65c',
      P([
        [14, 70],
        [10, 22],
        [34, 44],
        [55, 10],
        [76, 44],
        [100, 22],
        [96, 70]
      ])
    );
    piece(g, '#e6b748', E(55, 66, 42, 9), 0.4);
    piece(g, '#e98fb0', E(55, 50, 8, 9), 0.4);
    ink(g, 'rgba(255,255,255,.8)', E(52, 47, 3, 3));
  }
};
const DIKKOP = {
  w: 90,
  h: 50,
  frames: 1,
  size: 0.16,
  draw(g) {
    piece(
      g,
      '#4b4636',
      Sh([
        [42, 25],
        [6, 12],
        [16, 26],
        [8, 40]
      ])
    );
    piece(g, '#4b4636', E(58, 25, 24, 17));
    ink(g, '#fcf8f1', E(68, 20, 6, 6));
    eye(g, 69, 20, 3.4);
  }
};
/** a duck seen from under the water: its round belly on the surface, two orange feet paddling (frames 0 and 1) */
const EENDBUIK = {
  w: 200,
  h: 130,
  frames: 2,
  size: 0.62,
  thing: true,
  draw(g, f) {
    const sw = f === 1 ? 20 : -20;
    for (const [x, s] of [
      [82, sw],
      [128, -sw]
    ]) {
      piece(g, '#cf7a45', C(x, 40, x + s * 0.6, 92, 6));
      piece(
        g,
        '#e2803e',
        P([
          [x + s * 0.6, 84],
          [x + s - 26, 120],
          [x + s, 110],
          [x + s + 26, 120]
        ])
      );
    }
    piece(
      g,
      '#f6efe2',
      Sh([
        [12, 6],
        [188, 6],
        [166, 36],
        [104, 56],
        [44, 40]
      ])
    );
  }
};

export default {
  name: 'vijverduik',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]);
    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };
    const rect = (x0, y0, x1, y1) => [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1]
    ];
    const wavy = (top, seed, amp, bottom = -3) => {
      const pts = [[-16, bottom]];
      for (let i = 0; i <= 40; i++) {
        const x = -16 + i * 0.8;
        pts.push([x, top + Math.sin(i * 0.7 + seed) * amp + Math.sin(i * 0.31 + seed * 2) * amp * 0.6]);
      }
      pts.push([16, bottom]);
      return pts;
    };
    const disc = (rx, ry, n = 20) =>
      [...Array(n)].map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [Math.cos(a) * rx, Math.sin(a) * ry];
      });

    /* ---------------- the pond, layer behind layer ---------------- */
    put(card(rect(-16, SURF, 16, 9), 0.05, paper('#f6efe2')), 0, 0, -3.4);
    put(card(rect(-16, -3, 16, SURF), 0.05, paper('#b4d3ae')), 0, 0, -3.3);
    put(card(wavy(2.5, 1, 0.16), 0.05, paper('#8fbb9a'), edgeMat), 0, 0, -3.1);
    put(card(wavy(1.3, 4, 0.14), 0.05, paper('#6f9e86'), edgeMat), 0, 0, -2.9);
    put(card(wavy(0.62, 7, 0.1), 0.05, paper('#8d7a58'), edgeMat), 0, 0, -2.0); // the mud far back
    const surf = put(
      card(
        [
          [-16, SURF - 0.06],
          [16, SURF - 0.06],
          [16, SURF + 0.05],
          [-16, SURF + 0.05]
        ],
        0.03,
        paper('#e2f4ea')
      ),
      0,
      0,
      0.95
    );
    // lily pads on the surface, their long stems down to the mud
    for (const [x, z, w, lean] of [
      [-4.2, -1.5, 0.6, 0.3],
      [-2.9, -1.8, 0.42, -0.25],
      [0.6, -1.7, 0.5, 0.2],
      [4.6, -1.4, 0.66, -0.3]
    ]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([x + Math.sin((i / 8) * Math.PI) * lean + 0.03, (SURF * i) / 8]);
      for (let i = 8; i >= 0; i--) pts.push([x + Math.sin((i / 8) * Math.PI) * lean - 0.03, (SURF * i) / 8]);
      put(card(pts, 0.02, paper('#6f8f55')), 0, 0, z);
      put(card(disc(w, 0.09), 0.04, paper('#7fa86a'), edgeMat), x, SURF, z + 0.05);
    }
    put(card(disc(0.17, 0.15, 10), 0.05, paper('#f4a6c4'), edgeMat), 4.6, SURF + 0.18, -1.3); // a water lily's flower
    put(card(wavy(0.24, 3, 0.07), 0.3, paper('#b59a6c'), edgeMat), 0, 0, 0.8); // the mud in front
    for (const [x, rx, ry, c] of [
      [-4.6, 0.5, 0.3, '#a8a290'],
      [-3.9, 0.3, 0.18, '#bdb6a2'],
      [5.0, 0.6, 0.35, '#a8a290']
    ])
      put(card(disc(rx, ry), 0.2, paper(c), edgeMat), x, 0.2, -0.9);
    {
      // an old boot lies here too
      const boot = [
        [0, 0],
        [0.6, 0],
        [0.6, 0.18],
        [0.3, 0.24],
        [0.28, 0.55],
        [0, 0.55]
      ];
      const b = put(card(boot, 0.1, paper('#9a6a4a'), edgeMat), -2.4, 0.18, -0.6);
      b.rotation.z = -0.25;
    }

    /* ---------------- the ducks above, the tadpoles ---------------- */
    const ducks = [-1.8, 2.6].map((dx, i) => {
      const f = S.figure('eendbuik' + i, EENDBUIK);
      f.x = ox + dx;
      f.z = oz - 1.0;
      f.floatY = f.y = SURF - 0.6;
      const d = { f, x0: dx, kick: 0, ph: i * 2.4 };
      f.onTap = () => {
        d.kick = 2;
        sfx.quack();
      };
      return d;
    });
    const poles = [...Array(5)].map((_, i) => {
      const f = S.figure('dikkop' + i, DIKKOP);
      f.z = oz - 0.7 - (i % 2) * 0.15;
      f.fx = true;
      const q = { f, x: -3.6 + i * 0.3, y: 1.5 + (i % 3) * 0.35, ph: i * 1.7, dart: 0 };
      f.onTap = () => {
        for (const p of poles) p.dart = 1;
        sfx.splash();
      };
      return q;
    });

    /* ---------------- the carp on the crown, behind the weeds ---------------- */
    const HOME = 1.5; // (near enough to where she comes down to be in the picture at once)
    const carp = S.figure('karper', KARPER);
    carp.x = ox + HOME;
    carp.z = oz + 0.2;
    carp.floatY = carp.y = 0.3;
    carp.face = -1;
    const crown = S.figure('kroon-duik', KROON);
    crown.x = ox + HOME;
    // (it lies on the crown: only a glint of it shows under its belly until it has swum off)
    crown.z = oz + 0.1;
    crown.floatY = crown.y = 0.22;
    crown.thing = true;
    crown.fx = true;
    const weeds = [];
    for (let i = 0; i < 7; i++) {
      const x = -0.15 + i * 0.16,
        h = 1.5 + ((i * 5) % 4) * 0.22,
        pts = [];
      for (let k = 0; k <= 8; k++) pts.push([0.07 * (1 - k / 9) + Math.sin(k * 0.9 + i) * 0.08, (h * k) / 8]);
      for (let k = 8; k >= 0; k--) pts.push([-0.07 * (1 - k / 9) + Math.sin(k * 0.9 + i) * 0.08, (h * k) / 8]);
      const g = new THREE.Group();
      g.position.set(x, 0.18, 0.55 + (i % 2) * 0.06);
      g.userData.live = true;
      root.add(g);
      g.add(card(pts, 0.03, paper(i % 2 ? '#7fa86a' : '#618a4e'), edgeMat));
      // (all of them bend left, away from the carp and what it lies on)
      const w = { g, x, ph: i * 1.1, aside: 0, open: false };
      weeds.push(w);
      S.tap(g, () => part(), 'wier' + i);
    }
    const part = () => {
      if (weeds[0].open) return;
      for (const w of weeds) w.open = true;
      sfx.rustle();
      S.confetti(ox + 0.35, 1.0, oz + 0.6, ['#e2f4ea', '#b4d3ae'], 10, undefined, 1.4, true);
    };

    let tickles = 0,
      swim = -1,
      wake = 0,
      zzz = 0,
      got = -1,
      clock = 0,
      x = 0,
      h = SURF - 0.3,
      vx = 0,
      vh = 0,
      intro = 0,
      down = false,
      goal = null,
      bub = 0,
      leaving = 0,
      done = false,
      rise = 0;
    carp.onTap = () => {
      if (swim >= 0) return;
      part();
      tickles++;
      wake = 1.8;
      carp.hopV = 1.8;
      sfx.carp();
      S.confetti(carp.x - 0.5, carp.y + 0.7, carp.z + 0.1, ['#e2f4ea', '#fbf7ee'], 9, undefined, 1.3, true);
      if (tickles >= 2) swim = 0;
    };
    const free = () => swim > 0.6;
    crown.onTap = () => {
      if (got >= 0 || S.gear.crown) return;
      if (!free()) {
        part();
        carp.onTap();
        return;
      }
      goal = {
        x: HOME - 0.3,
        h: 0.7,
        then: () => {
          got = 0;
          sfx.hello();
          sfx.chime();
          S.confetti(crown.x, crown.y + 0.3, crown.z, ['#fbf7ee', '#f2c65c'], 12, S.starGeo, 1.6);
        }
      };
    };

    const mine = new Set([carp.g, crown.g, ...weeds.map(w => w.g), ...ducks.map(d => d.f.g), ...poles.map(q => q.f.g)]);
    // a finger above the water: up she swims, and out
    const air = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    air.position.set(0, SURF + 2.85, 0.9);
    air.userData.live = true;
    root.add(air);
    S.tap(
      air,
      () => {
        goal = { x, h: SURF, then: () => {} };
      },
      'boven'
    );
    mine.add(air);
    const lamp = S.lamp(0, '#f0fbe8', 14, 1.1);
    lamp.position.set(0, SURF + 0.5, 1.5); // (down here it is light at night too)

    const out = () => {
      leaving = 1;
      S.stopPlay();
      uni.busy = false;
      uni.lean = 0;
      girl.lean = 0;
      girl.poseName = null;
      sfx.splash();
      S.through('vijverduik');
    };
    const toy = {
      mask: true,
      look: [ox, oz],
      shot: SHOT,
      rate: 1.4,
      lets: o => {
        for (let p = o; p; p = p.parent) if (mine.has(p)) return true;
        return false;
      },
      step(dt, inp) {
        intro = Math.max(0, intro - dt);
        clock += dt;
        if (inp.act && !intro) {
          if (!S.gear.crown && got < 0) {
            if (!free()) carp.onTap();
            else crown.onTap();
          } else goal = { x, h: SURF, then: () => {} };
        }
        let mx = inp.x || 0,
          my = -(inp.y || 0);
        if (done) {
          // with the crown on its head, up they go by themselves, after a moment to look
          rise += dt;
          mx = my = 0;
          if (rise > 2.2) goal = { x, h: SURF + 0.2, then: () => {} };
        }
        if (got >= 0 && !done) mx = my = 0;
        if (mx || my) goal = null;
        if (goal) {
          const dx = goal.x - x,
            dy = goal.h - h,
            d = Math.hypot(dx, dy);
          if (d < 0.3) {
            const g2 = goal;
            goal = null;
            g2.then();
          } else {
            mx = dx / d;
            my = dy / d;
          }
        }
        if (intro > 0) {
          mx = 0;
          my = -0.7;
        }
        const l = Math.hypot(mx, my);
        if (l > 1) {
          mx /= l;
          my /= l;
        }
        vx += (mx * SPEED - vx) * Math.min(1, dt * 3.5);
        vh += (my * SPEED * 0.85 - vh) * Math.min(1, dt * 3.5);
        x = Math.max(X0, Math.min(X1, x + vx * dt));
        h = Math.max(0.55, Math.min(SURF - 0.3, h + vh * dt + Math.sin(clock * 2.2) * 0.002));
        if (h < SURF - 1.2) down = true;
        if (down && !leaving && h >= SURF - 0.34 && my > 0.1) {
          out();
          return;
        }
        const sp = Math.hypot(vx, vh);
        if (Math.abs(vx) > 0.2) girl.face = Math.sign(vx);
        const want =
          sp > 0.35 ? -girl.face * Math.max(0.25, Math.PI / 2 - Math.atan2(vh, Math.abs(vx))) : -girl.face * 0.3;
        girl.lean = (girl.lean || 0) + (Math.max(-1.45, Math.min(1.45, want)) - (girl.lean || 0)) * Math.min(1, dt * 5);
        girl.view = 'side';
        girl.poseName = Math.abs(girl.lean || 0) > 0.8 ? 'duik' : 'up'; // (lying along, she looks ahead)
        girl.x = ox + x;
        girl.z = oz;
        girl.lift = h;
        if (!uni.away) {
          // her baby paddles after her; to be crowned it comes close, in front of her
          const near = got >= 0;
          const ux = girl.x + (near ? 1.0 : -girl.face * 1.0),
            uh = near ? Math.max(0.5, h - 0.2) : Math.max(0.4, h - 0.25);
          uni.busy = true;
          uni.view = 'side';
          uni.walking = true;
          uni.face = near ? Math.sign(girl.x - uni.x) || 1 : girl.face;
          uni.x += (ux - uni.x) * Math.min(1, dt * 2.2);
          uni.z = oz - 0.2;
          uni.lift = (uni.lift || 0) + (uh - (uni.lift || 0)) * Math.min(1, dt * 2.2);
          uni.lean = near ? 0 : -girl.face * 0.22;
        }
        // the crown: held up in her hand a moment, then over to the unicorn's head
        if (got >= 0 && !done) {
          got += dt;
          const hand = S.hand(),
            k = uni.away ? 0 : Math.max(0, Math.min(1, (got - 1.2) / 0.9)),
            to = uni.point([136, 47], 0.02);
          crown.x = hand.x + (to.x - hand.x) * k;
          crown.floatY = crown.y = hand.y + (to.y - hand.y) * k + Math.sin(k * Math.PI) * 0.6;
          crown.z = oz + 0.5;
          if (got > 2.1) {
            done = true;
            crown.g.visible = false;
            S.wearCrown();
            uni.hopV = 2.2;
            sfx.chime();
            S.confetti(to.x, to.y + 0.2, to.z + 0.1, ['#f2c65c', '#fbf7ee'], 14, S.starGeo, 1.8);
            S.coins.reward('vijver-kroon', to.x, to.y + 0.6, oz);
          }
        }
        bub -= dt;
        if (bub <= 0) {
          bub = sp > 0.3 ? 0.35 : 0.8;
          const top = S.head();
          S.confetti(top.x + girl.face * 0.1, top.y, top.z + 0.1, ['#f6efe2', '#e2f4ea'], 2, undefined, 0.9, true);
        }
        if (Math.abs(x - 0.35) < 0.7 && h < 2.2) part(); // (swum into the weeds: they bend aside)
        toy.look = [girl.x, oz];
      }
    };
    const begin = () => {
      x = -2.4;
      h = SURF - 0.3;
      vx = vh = 0;
      intro = 1.1;
      down = false;
      goal = null;
      leaving = 0;
      tickles = 0;
      swim = -1;
      wake = 0;
      got = -1;
      done = false;
      rise = 0;
      for (const w of weeds) {
        w.open = false;
        w.aside = 0;
      }
      carp.g.visible = true;
      carp.x = ox + HOME;
      carp.face = -1;
      carp.floatY = carp.y = 0.3;
      crown.g.visible = !S.gear.crown;
      crown.x = ox + HOME;
      crown.z = oz + 0.1;
      crown.floatY = crown.y = 0.22;
      girl.g.visible = true;
      girl.lean = 0;
      if (!uni.away) {
        uni.x = girl.x - 1;
        uni.lift = h;
      }
      S.play(toy);
      sfx.splash();
    };
    S.floor(0, rect(-6, -0.6, 6, 0.6));
    // (the way back up to the village: never walked into, only S.through)
    S.door('vijverduik', [-6, 0.4, -5.8, 0.6], [0, 0], [0, 1], false, begin, null, () => false);

    return {
      // (seen flat from the side: its ground is an upright card, footing.js)
      sideOn: true,
      start: [0, 0],
      uni: [-1, 0],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (leaving) leaving = Math.max(0, leaving - dt);
        else if (S.where() === 'vijverduik' && !S.playing()) begin(); // (here by a test's jump: dive at once)
        surf.position.x = Math.sin(time * 0.6) * 0.12;
        lamp.intensity += (1.4 - lamp.intensity) * Math.min(1, dt * 4);
        for (const [i, w] of weeds.entries()) {
          w.aside += ((w.open ? 1 : 0) - w.aside) * Math.min(1, dt * 4);
          w.g.rotation.z = Math.sin(time * 1.1 + w.ph) * 0.06 + w.aside * (1.05 + (i % 3) * 0.12);
        }
        for (const d of ducks) {
          d.kick = Math.max(0, d.kick - dt);
          d.f.setFrame(Math.floor(time * (d.kick ? 9 : 2) + d.ph) % 2);
          d.f.x = ox + d.x0 + Math.sin(time * 0.3 + d.ph) * (0.6 + d.kick * 0.3);
        }
        for (const q of poles) {
          q.dart = Math.max(0, q.dart - dt * 0.6);
          const px = q.x + Math.sin(time * 0.7 + q.ph) * 0.45 + q.dart * Math.cos(q.ph * 3) * 1.4,
            py = q.y + Math.sin(time * 1.3 + q.ph) * 0.12 + q.dart * Math.sin(q.ph * 3) * 0.7;
          q.f.face = Math.cos(time * 0.7 + q.ph) >= 0 ? 1 : -1;
          q.f.x = ox + px;
          q.f.floatY = q.f.y = py;
        }
        wake = Math.max(0, wake - dt);
        if (swim >= 0) {
          // off it goes, laughing, up and away to the right
          swim += dt;
          const k = Math.min(1, swim / 2.4);
          carp.x = ox + HOME + k * k * 7;
          carp.face = 1;
          carp.floatY = carp.y = 0.3 + Math.sin((Math.min(1, k * 2) * Math.PI) / 2) * 1.5;
          carp.setFrame(1 + (Math.floor(swim * 7) % 2));
          if (k >= 1) carp.g.visible = false;
          if (got < 0) crown.z = oz + 0.45;
        } else {
          carp.setFrame(wake > 0 ? 1 + (Math.floor(wake * 8) % 2) : 0);
          zzz -= dt;
          if (zzz <= 0 && !wake && S.where() === 'vijverduik') {
            zzz = 1.2;
            S.confetti(carp.x - 0.55, carp.y + 0.8, carp.z + 0.1, ['#e2f4ea'], 1, S.circleGeo, 0.4, true);
          }
        }
      },
      toys: {
        vijverdiep: {
          state: () => ({
            x,
            h,
            tickles,
            open: weeds[0].open,
            carpGone: swim > 2.4,
            crown: !!S.gear.crown,
            done,
            playing: S.playing() === toy
          })
        },
        karper: { f: carp, state: () => ({ tickles }) }
      },
      shots: [SHOT],
      places: { start: [0, 0] }
    };
  }
};
