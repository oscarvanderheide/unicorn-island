// Wrapping whoever she likes in her own paper (once her sister and the unicorn are unwrapped: docs/islands/regenboog-fair-plan.md, "After the splash").
// The workshop goes on (fair-workshop.js): a fresh sheet, painted, cut, shrunk by the potion, and the roll is in her arms. With it, a tap on somebody:
//   wrapped    the roll flies round them, twice, and there they stand in her paper, in their own shape, horn, tail, legs and all, with a bow on top
//   inside     they stand stiff; they wriggle; they hop about blindly. They go on doing what they always do, only in paper
//   out        a sneeze; or a spin like a top; or three hiccups (the fairy). The paper flies off in the colours of her prints, and the bow stays on their
//              head for a while. A tap on a parcel: it goes on to the next bit at once
// The roll grows thinner each time and is used up after ROUNDS of them. Then a next sheet waits in the workshop.
// Everybody on the island can be wrapped without doing anything for it: `S.figure` is listened to, so whoever is made there after `wrapping(S, fair)` counts, if
// it is alive (no `thing`, or `thing` with `wrap: {}`: the lion). A spec may say `wrap: false` (not this one), or `wrap: { bow: [x, y] }` (where the bow sits, in its own drawing's measure;
// without it: on top of its middle) and `wrap: { out: 'sneeze' | 'spin' | 'hiccup' }`.
import { THREE, paper } from './kit.js';
import { E, S as SM, piece } from './cut.js';
import { partCard } from './cardfield.js';
import { drawKid } from './kids.js';
import { FIGS } from './figures.js';
import { drawPrints, SAMPLE } from './paperworks.js';

const WHITE = '#fbf8f0',
  VIOLET = '#8a5fd0',
  ROUNDS = 5,
  // when it does what, in seconds
  STIFF = 1,
  WRIGGLE = 2.6,
  HOPS = 4.8,
  OUT = 6.6;
const NOT = /^(fee-|laken|lapje|pakje|pogo|gedachte)/;
const lerp = (a, b, k) => a + (b - a) * k,
  ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};
/** a purple bow, its knot at (x, y) */
const bow = (g, x, y, k) => {
  for (const s of [-1, 1]) {
    piece(g, VIOLET, SM([[x, y + k], [x + s * 10 * k, y + 14 * k], [x + s * 18 * k, y + 32 * k], [x + s * 29 * k, y + 25 * k], [x + s * 19 * k, y + 9 * k]]), 0.6);
    piece(g, VIOLET, E(x + s * 25 * k, y - 5 * k, 25 * k, 15 * k, -s * 0.38), 0.8);
    piece(g, '#6E46B4', E(x + s * 26 * k, y - 4 * k, 13 * k, 6 * k, -s * 0.38), 0);
  }
  piece(g, '#A07BE0', E(x, y, 10 * k, 9 * k), 0.7);
};
const BOW = { w: 124, h: 74, draw: g => bow(g, 62, 30, 1.05) };

/** `spec` ({ w, h, size, draw, front, back, ... }) with all its drawings wrapped up tight in the prints of `list`: the same shape a little larger, the pieces it
 *  is made of still to be felt under the paper. `base`: the colour of the paper itself */
export function wrapped(spec, list, base = WHITE) {
  const { w, h } = spec,
    RES = 2,
    r = h * 0.035,
    pad = Math.ceil(h * 0.17),
    foot = Math.ceil(r + 6),
    W = w + 2 * pad,
    H = h + pad + foot,
    made = new Map();
  const drawing = (draw, key, f) => {
    let c = made.get(key + f);
    if (c) return c;
    const at = c2 => {
      const g = c2.getContext('2d');
      g.scale(RES, RES);
      return g;
    };
    // the figure itself in white paper: only the shadows of its pieces are left
    const bare = canvas(W * RES, H * RES),
      b = at(bare);
    b.translate(pad, pad);
    b.fillStyle = b.strokeStyle = WHITE;
    for (const k of ['fillStyle', 'strokeStyle']) Object.defineProperty(b, k, { get: () => WHITE, set() {} });
    // (and those a good deal darker than on the figure: they are all there is to see of it)
    const shade = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowColor');
    Object.defineProperty(b, 'shadowColor', { get: () => shade.get.call(b), set: () => shade.set.call(b, 'rgba(84,66,112,.62)') });
    b.colour = true;
    draw(b, f);
    // its outline, grown
    c = canvas(W * RES, H * RES);
    const g = at(c);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      for (const q of [1, 0.5]) g.drawImage(bare, Math.cos(a) * r * q, Math.sin(a) * r * q, W, H);
    }
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = WHITE;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(bare, 0, 0, W, H);
    // her prints over it
    const over = canvas(W * RES, H * RES),
      o = at(over);
    o.fillStyle = base;
    o.fillRect(0, 0, W, H);
    drawPrints(o, list, 0, 0, W, H, (1.7 * h) / spec.size);
    o.globalCompositeOperation = 'destination-in';
    o.drawImage(c, 0, 0, W, H);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(over, 0, 0, W, H);
    // where the bow sits: on top of its middle, or where the drawing says
    const alpha = c.getContext('2d').getImageData(0, 0, c.width, c.height).data,
      topOf = x => {
        const px = Math.round(x * RES);
        for (let y = 0; y < c.height; y++) if (alpha[(y * c.width + px) * 4 + 3] > 200) return y / RES;
        return null;
      };
    let bx = pad + (spec.wrap?.bow?.[0] ?? w / 2),
      by = spec.wrap?.bow ? pad + spec.wrap.bow[1] : topOf(bx);
    for (let d = 6; by === null && d < w / 2; d += 6) {
      const x = [bx + d, bx - d].find(q => topOf(q) !== null);
      if (x !== undefined) [bx, by] = [x, topOf(x)];
    }
    by ??= pad;
    // folds that run to the bow, and the ribbon round it
    g.globalCompositeOperation = 'source-atop';
    g.lineCap = 'round';
    for (const a of [0.55, 1.05, 2.1, 2.6])
      for (const [col, d] of [['rgba(130,120,155,.4)', 0], ['rgba(255,255,255,.75)', h * 0.009]]) {
        g.strokeStyle = col;
        g.lineWidth = h * 0.009;
        g.beginPath();
        g.moveTo(bx + Math.cos(a) * h * 0.09 + d, by + Math.sin(a) * h * 0.09 + d);
        g.lineTo(bx + Math.cos(a) * h * 0.24 + d, by + Math.sin(a) * h * 0.24 + d);
        g.stroke();
      }
    g.fillStyle = VIOLET;
    g.fillRect(bx - h * 0.028, 0, h * 0.056, H);
    g.globalCompositeOperation = 'source-over';
    g.colour = true;
    bow(g, bx, by, h / 260);
    made.set(key + f, c);
    return c;
  };
  const of = (draw, key) => draw && ((g, f) => g.drawImage(drawing(draw, key, f), 0, 0, W, H));
  return { ...spec, w: W, h: H, size: (spec.size * H) / h, draw: of(spec.draw, 's'), front: of(spec.front, 'f'), back: of(spec.back, 'b'), kid: undefined, bare: undefined };
}

export function wrapping(S, fair) {
  const { girl, sfx } = S,
    crowd = []; // everybody who can be wrapped: { f, stand (a parcel that goes about in somebody's place), of }
  const own = S.figure;
  S.figure = (name, spec) => {
    const f = own(name, spec);
    if ((!f.thing || spec.wrap) && spec.wrap !== false && !NOT.test(name)) crowd.push({ f, out: spec.wrap?.out });
    return f;
  };

  /* ---------------- the roll in her arms ---------------- */
  const sheet = canvas(512, 512),
    map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const ends = []; // (the paper seen from its end)
  const roll = new THREE.Group(),
    body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.7, 24, 1, true), new THREE.MeshStandardMaterial({ map, roughness: 0.93 }));
  body.castShadow = true;
  roll.add(body);
  for (const e of [-1, 1])
    for (const [q, c] of [[1, '#efe9dc'], [0.62, '#cbb892'], [0.5, '#efe9dc'], [0.2, '#8a7450']]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(q, 22), paper(c));
      d.position.y = e * (0.35 + (1 - q) * 0.004);
      d.rotation.x = (-e * Math.PI) / 2;
      if (c === '#efe9dc') ends.push(d);
      roll.add(d);
    }
  roll.userData.live = roll.userData.walkIn = true;
  roll.visible = false;
  S.root.add(roll);
  let list = null, // the prints on the roll in her arms
    base = WHITE, // and its paper
    left = 0,
    cols = [],
    flight = null, // it is on its way round somebody
    held = false,
    call = 0,
    next = null, // whom she is on her way to
    rounds = 0;
  const V = new THREE.Vector3();
  /** a roll for her: its prints, and the colour of its paper as it is now (the next sheet may have another) */
  const got = (prints, col = WHITE) => {
    base = col;
    for (const d of ends) d.material = paper(col === WHITE ? '#efe9dc' : col);
    list = prints.length ? prints : SAMPLE;
    left = ROUNDS;
    cols = [...new Set([...list.map(p => p[4]), base])];
    const g = sheet.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    drawPrints(g, list, 0, 0, 512, 512, 860);
    map.needsUpdate = true;
  };
  const inArms = () => {
    const h = S.hand(),
      [cx, cz] = S.camAt(),
      a = Math.atan2(cx - h.x, cz - h.z),
      d = girl.view === 'back' ? -0.14 : 0.17,
      [ox, oz] = S.at([0, 0]);
    V.set(h.x - ox + Math.sin(a) * d, h.y - 0.05, h.z - oz + Math.cos(a) * d);
    roll.rotation.set(0, a, Math.PI / 2 + 0.18 * (girl.view === 'side' ? girl.face : 1));
    return V;
  };
  const thick = () => 0.09 + 0.022 * left;

  /* ---------------- who is in paper now ---------------- */
  const parcels = []; // { who, f (what is seen), spec, t, out, n, bow }
  const bows = Array.from({ length: 4 }, () => {
    const m = partCard(BOW, 0.34, 2);
    m.userData.walkIn = true;
    m.visible = false;
    S.root.add(m);
    return { m, f: null, t: 0 };
  });
  /** her sister and the unicorn are drawn by the stage itself: a parcel of theirs walks about in their place */
  const mates = [
    { get: () => (S.zus()?.out ? S.zus() : null), out: 'spin' },
    { get: () => (S.uni && !S.uni.away ? S.uni : null), out: 'sneeze' }
  ].map((m, i) => {
    const f = own('meepakje-' + i, FIGS.baby);
    f.g.visible = false;
    const q = { ...m, f, stand: true };
    f.onTap = () => nudge(q);
    return q;
  });
  const kidSpec = z => {
    const F = FIGS[z.kid],
      wear = { ...z.wear },
      view = v => (g, f) => drawKid(g, z.kid, { view: v, pose: f ? 'walk' : 'stand', f, wear });
    return { ...F, draw: view('side'), front: view('front'), back: view('back') };
  };
  const inPaper = q => parcels.find(p => p.who === q);
  const nudge = q => {
    const p = inPaper(q);
    if (!p) return false;
    p.t = p.t < STIFF ? STIFF : p.t < WRIGGLE ? WRIGGLE : p.t < HOPS ? HOPS : p.t;
    return true;
  };
  const wrapUp = q => {
    const src = q.stand ? q.get() : q.f;
    if (!src) return;
    const spec = q.stand && src.kid ? kidSpec(src) : src.spec;
    parcels.push({ who: q, f: q.f, src, spec, t: 0, n: 0, list, cols, out: q.out || ['sneeze', 'spin'][rounds % 2] });
    q.f.become(wrapped(spec, list, base));
    if (q.stand) {
      src.mesh.visible = false;
      q.f.g.visible = true;
      follow(q.f, src);
    }
    rounds++;
  };
  const follow = (f, src) => {
    f.x = src.x;
    f.z = src.z;
    f.y = src.y;
    f.lift = src.lift || 0;
    f.face = src.face;
    if (f.view !== src.view || f.frame !== src.frame) f.setFrame(src.frame <= 12 ? src.frame : 0, src.view);
  };
  const free = p => {
    const { f, src } = p;
    parcels.splice(parcels.indexOf(p), 1);
    f.lean = 0;
    f.pose.scale.set(1, 1, 1);
    if (p.who.stand) {
      f.g.visible = false;
      src.mesh.visible = true;
    } else f.become(p.spec);
  };
  const burst = p => {
    const { src } = p,
      y = (src.y || 0) + (src.lift || 0);
    free(p);
    for (const k of [0.3, 0.6, 0.9]) S.confetti(src.x, y + src.H * k, src.z + 0.1, [...p.cols, WHITE], 13, k > 0.5 ? S.starGeo : undefined, 2.6);
    src.hopV = 2.8;
    sfx.tearOpen();
    sfx.pop();
    setTimeout(() => sfx.giggle(), 260);
    const b = bows.reduce((a, c) => (c.t < a.t ? c : a));
    b.f = src;
    b.t = 6;
  };

  /* ---------------- a tap on somebody, with the roll in her arms ---------------- */
  const round = q => {
    const src = q.stand ? q.get() : q.f,
      place = () => [src.x, src.z];
    // (from the front of them, or as near as she can get: the flamingos stand in the water)
    // beside them, on the side she comes from and a little further back, so that she does not stand before them
    const [x, z] = place(),
      side = girl.x < x ? -1 : 1,
      w = src.W * 0.35 + 0.75,
      spots = [w, w + 0.6, w + 1.2, w + 2, w + 2.8].flatMap(r =>
        [[side, -0.12], [-side, -0.12], [side * 0.86, 0.5], [-side * 0.86, 0.5], [0, 1]].map(([a, b]) => [x + a * r, z + b * r])
      );
    const to = spots.find(p => S.room(...p)) || [girl.x, girl.z];
    next = q.stand ? null : src;
    S.walkThen(
      ...to,
      () => {
        if (S.playing() || !list || inPaper(q)) return;
        const at = [girl.x, girl.z];
        let t = 0,
          done = false;
        const from = inArms().clone();
        S.play({
          touch: () => true,
          step(dt) {
            t += dt;
            [girl.x, girl.z] = at;
            girl.view = 'side';
            girl.face = src.x < girl.x ? -1 : 1;
            girl.poseName = t < 1.5 ? 'up' : 'hold';
            // there, twice round them from their feet to their head, and back
            const k = Math.min(1, Math.max(0, (t - 0.25) / 1.15)),
              a = k * Math.PI * 4 + Math.PI / 2,
              R = src.W * 0.5 + 0.12,
              [ox, oz] = S.at([0, 0]),
              c = [src.x - ox + Math.cos(a) * R, (src.y || 0) + (src.lift || 0) + src.H * (0.12 + 0.75 * k), src.z - oz + Math.sin(a) * 0.4],
              go = ease(t / 0.25) - ease((t - 1.4) / 0.3),
              home = t > 1 ? inArms() : from;
            flight = [lerp(home.x, c[0], go), lerp(home.y, c[1], go) + Math.sin(go * Math.PI) * 0.2, lerp(home.z, c[2], go)];
            if (Math.floor(t / 0.16) !== Math.floor((t - dt) / 0.16) && t < 1.4) {
              sfx.crumple(0.8);
              S.confetti(flight[0] + ox, flight[1], flight[2] + oz, [WHITE, ...cols], 2, undefined, 1);
            }
            if (!done && k > 0.55) {
              done = true;
              left--;
              wrapUp(q);
            }
            if (t < 1.75) return;
            flight = null;
            next = null;
            girl.poseName = null;
            S.stopPlay();
            sfx.chime();
            if (left <= 0) {
              // (used up: the last bit goes up in snippets)
              S.confetti(girl.x, 0.8, girl.z, [WHITE, ...cols], 12, undefined, 2);
              list = null;
            }
          }
        });
      },
      0.35
    );
  };
  const tapped = q => {
    if (nudge(q)) return true;
    if (!list || S.playing() || S.where() !== 'regenboog') return false;
    round(q);
    return true;
  };
  /** before their own answer to a tap comes this one */
  const listen = (f, q) => {
    if (f.onTap === q.mine && q.mine) return;
    const before = f.onTap;
    q.mine = hit => tapped(q) || before?.(hit);
    q.before = before;
    f.onTap = q.mine;
  };

  fair.parts.gotRoll = got;
  /** is somebody in paper at (x, z), or about to be? Her sister does not go and stand before them (fair-along.js) */
  fair.parts.wrapsAt = (x, z) =>
    [next, ...parcels.filter(p => !p.who.stand).map(p => p.src)].some(f => f && Math.abs(f.x - x) < 0.95 && z - f.z > -0.5 && z - f.z < 1.3);
  return {
    step({ dt, time }) {
      const here = S.where() === 'regenboog',
        [ox, oz] = S.at([0, 0]);
      for (const q of crowd) listen(q.f, q);
      for (const q of mates) {
        const src = q.get();
        if (!src) continue;
        // (only as long as there is something to do: what a tap on them does else is not ours)
        if (here && (list || inPaper(q))) {
          if (src.onTap !== q.mine || !q.mine) {
            q.before = src.onTap;
            q.mine = hit => tapped(q) || q.before?.(hit);
            src.onTap = q.mine;
          }
        } else if (q.mine && src.onTap === q.mine) {
          src.onTap = q.before;
          q.mine = null;
        }
      }
      /* the roll */
      if (next && !S.playing() && !girl.walking && Math.hypot(next.x - girl.x, next.z - girl.z) > 4) next = null;
      const show = here && !!list && (!S.playing() || !!flight);
      if (show && !flight && !girl.poseName) girl.poseName = 'hold';
      if (held && !show && girl.poseName === 'hold' && !S.playing()) girl.poseName = null;
      held = show;
      roll.visible = show;
      if (show) {
        const r = thick();
        roll.scale.set(r, 1, r);
        if (flight) {
          roll.position.set(...flight);
          roll.rotation.set(0.25, time * 3, 0.2);
        } else {
          roll.position.copy(inArms());
          // whoever stands near looks forward to it: a small hop, a glint on the roll
          call += dt;
          if (call > 2.4) {
            call = 0;
            S.confetti(ox + roll.position.x, roll.position.y + 0.15, oz + roll.position.z, cols, 3, S.starGeo, 1.3);
            const near = crowd
              .filter(q => !inPaper(q) && q.f.g.visible)
              .map(q => [Math.hypot(q.f.x - girl.x, q.f.z - girl.z), q.f])
              .sort((a, b) => a[0] - b[0])[0];
            if (near && near[0] < 4.5) near[1].hopV = 1.6;
          }
        }
      }
      /* the parcels */
      for (const p of [...parcels]) {
        const { f, src } = p,
          was = p.t;
        if (!here || (p.who.stand && !p.who.get())) {
          free(p);
          continue;
        }
        p.t += dt;
        const t = p.t,
          each = (from, every, fn) => {
            if (t > from && Math.floor((t - from) / every) !== Math.floor((was - from) / every)) fn();
          };
        if (p.who.stand) {
          src.mesh.visible = false;
          follow(f, src);
        }
        f.lean = 0;
        let sx = 1,
          sy = 1;
        if (t < STIFF) {
          // (stiff with surprise)
        } else if (t < WRIGGLE) {
          f.lean = Math.sin(t * 24) * 0.09;
          each(STIFF, 0.5, () => sfx.crumple(0.6));
        } else if (t < HOPS) {
          each(WRIGGLE, 0.55, () => {
            f.hopV = 2.3;
            sfx.boing();
          });
          f.lean = Math.sin(t * 5.7) * 0.16;
        } else if (p.out === 'sneeze') {
          // it swells, and swells, and
          const k = ease((t - HOPS) / (OUT - HOPS - 0.25));
          sx = 1 + 0.34 * k + Math.sin(t * 40) * 0.012 * k;
          sy = 1 + 0.14 * k;
          if (was < HOPS + 0.1 && t >= HOPS + 0.1) sfx.sniff();
          if (was < HOPS + 0.9 && t >= HOPS + 0.9) sfx.sniff();
          if (t > OUT) sfx.sneeze();
        } else if (p.out === 'hiccup') {
          each(HOPS, 0.55, () => {
            f.hopV = 1.6 + ++p.n * 0.5;
            sfx.squeak();
            S.confetti(f.x, f.g.position.y + src.H * 0.8, f.z, [WHITE, ...p.cols], 5, undefined, 2);
          });
        } else {
          // like a top, faster and faster, the paper coming loose
          const k = (t - HOPS) / (OUT - HOPS);
          sx = Math.cos(k * k * Math.PI * 10);
          each(HOPS, 0.14, () => S.confetti(f.x, f.g.position.y + src.H * (0.2 + 0.7 * Math.random()), f.z, [WHITE, ...p.cols], 2, undefined, 1.4));
        }
        f.pose.scale.set(Math.abs(sx) < 0.05 ? 0.05 : sx, sy, 1);
        if (t > OUT) burst(p);
      }
      /* the bows that are left on their heads */
      for (const b of bows) {
        b.t = Math.max(0, b.t - dt);
        b.m.visible = here && b.t > 0 && !parcels.some(p => p.src === b.f);
        if (!b.m.visible) continue;
        const f = b.f,
          spec = f.spec,
          at = spec.wrap?.bow || (f.kid ? [f.w / 2, f.h * 0.2] : [f.w / 2, bowTop(f)]),
          v = f.point(at, 0.03);
        b.m.position.set(v.x - ox, v.y - 0.17 + (b.t < 0.4 ? (0.4 - b.t) * 1.5 : 0), v.z - oz + 0.03);
        b.m.rotation.z = Math.sin(time * 2) * 0.06;
        b.m.scale.setScalar(Math.min(1, b.t / 0.3));
      }
    },
    toys: {
      inpakken: {
        state: () => ({
          left: list ? left : 0,
          crowd: crowd.map(q => q.f.name),
          parcels: parcels.map(p => [p.src.name, +p.t.toFixed(2), p.out]),
          bows: bows.filter(b => b.t > 0).length
        }),
        // (for tests: the roll in her arms, with these prints or the sample)
        give: (prints, col) => got(prints || SAMPLE, col)
      }
    }
  };
}
/** how far down somebody's own drawing begins in its middle */
const tops = new WeakMap();
function bowTop(f) {
  if (!tops.has(f.spec)) {
    const { w, h, draw } = f.spec,
      c = canvas(w, h),
      g = c.getContext('2d');
    g.colour = false;
    draw(g, 0);
    const d = g.getImageData(Math.round(w / 2), 0, 1, h).data;
    let y = 0;
    while (y < h - 1 && d[y * 4 + 3] < 128) y++;
    tops.set(f.spec, y < h - 1 ? y : h * 0.2);
  }
  return tops.get(f.spec);
}
